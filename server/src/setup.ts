import { api, send, check } from "./app";
import "./auth";
import { jobEvents, transaction } from "./db";
import { z } from "zod";
import { playingXI, command } from "../../packages/contracts";
import { innings } from "./domain/cricket/engine";
const version = command.pick({ expectedVersion: true });
const setup = z.discriminatedUnion("action", [
  version.extend({
    action: z.literal("playing-xi"),
    teams: z.array(playingXI).length(2),
  }),
  version.extend({
    action: z.literal("toss"),
    winnerId: z.uuid(),
    decision: z.enum(["BAT", "BOWL"]),
  }),
  version.extend({
    action: z.literal("schedule"),
    scheduled: z.iso.datetime(),
    venue: z.string().trim().min(2).max(80),
  }),
]);
api.put("/admin/matches/:id/:action", async (q, r) => {
  const id = z.uuid().parse(q.params.id),
    uid = r.locals.user.id,
    key = z.string().min(1).max(128).parse(q.get("Idempotency-Key"));
  const payload = setup.parse({ ...q.body, action: q.params.action });
  send(
    r,
    await transaction(async (c) => {
      const m = (
        await c.query("select * from matches where id=$1 for update", [id])
      ).rows[0];
      check(m, 404, "NOT_FOUND");
      const old = (
        await c.query(
          "select response,match=$3 and payload=$4::jsonb same from commands where uid=$1 and key=$2",
          [uid, key, id, payload],
        )
      ).rows[0];
      if (old) {
        check(old.same, 409, "KEY_CONFLICT");
        return old.response;
      }
      check(m.version === payload.expectedVersion, 409, "VERSION_CONFLICT");
      check(m.state.status === "UPCOMING", 409, "INVALID_MATCH_STATE");
      if (payload.action === "playing-xi") {
        const squads = [];
        for (const teamId of [m.a, m.b]) {
          const squad = payload.teams.find((x) => x.teamId === teamId);
          check(squad, 422, "INVALID_XI");
          const order = squad.battingOrder;
          const rows = (
            await c.query(
              "select name,role from players where team=$1 and id=any($2::uuid[]) order by array_position($2::uuid[],id) for share",
              [teamId, order],
            )
          ).rows;
          check(
            rows.length === 11 &&
              rows
                .slice(6)
                .every((p) => ["All-rounder", "Bowler"].includes(p.role)),
            422,
            "INVALID_XI",
          );
          squads.push({
            teamId,
            names: rows.map((p) => p.name),
            order,
            captain: order.indexOf(squad.captainId),
            keeper: order.indexOf(squad.keeperId),
          });
        }
        m.state.squads = squads;
      } else if (payload.action === "toss") {
        const { winnerId: winner, decision } = payload;
        check([m.a, m.b].includes(winner), 422, "INVALID_TOSS");
        const other = m.a === winner ? m.b : m.a;
        m.state.toss = { winner, decision };
        m.state.first = decision === "BAT" ? winner : other;
        m.state.second = decision === "BAT" ? other : winner;
        m.state.innings = [innings(m.state.first)];
      } else {
        if (m.series_id)
          check(
            (
              await c.query(
                "select 1 from series where id=$1 and $2::timestamptz::date between starts and ends",
                [m.series_id, payload.scheduled],
              )
            ).rowCount,
            422,
            "INVALID_SERIES",
          );
        m.scheduled = payload.scheduled;
        if (m.venue !== payload.venue) m.venue_id = null;
        m.venue = payload.venue;
      }
      const response = { version: m.version + 1, commandId: key };
      await c.query(
        "update matches set state=$1,scheduled=$2,venue=$3,venue_id=$4,version=version+1 where id=$5",
        [m.state, m.scheduled, m.venue, m.venue_id, id],
      );
      await c.query(
        "insert into commands(uid,key,match,action,payload,response) values($1,$2,$3,$4,$5,$6)",
        [uid, key, id, payload.action, payload, response],
      );
      await c.query("insert into outbox(match,version) values($1,$2)", [
        id,
        response.version,
      ]);
      return response;
    }),
  );
  jobEvents.emit("simulation:committed");
});
