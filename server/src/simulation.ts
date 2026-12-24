import { api, check, send, log } from "./app";
import { jobEvents, db, transaction } from "./db";
import {
  applyDelivery,
  declare,
  startInnings,
  canFollowOn,
  type State,
} from "./domain/cricket/engine";
import { open, settle, finishQuestions } from "./predictions";
import { command } from "../../packages/contracts";
import { z } from "zod";
type Command = {
  uid: string;
  key: string;
  action: string;
  expectedVersion: number;
  speed?: number;
};
export async function advance(id: string, cmd?: Command) {
  const result = await transaction(async (c) => {
    const m = (
      await c.query(
        "select *,due<=clock_timestamp() ready from matches where id=$1 for update",
        [id],
      )
    ).rows[0];
    check(m, 404, "NOT_FOUND");
    const payload = cmd
      ? { version: cmd.expectedVersion, speed: cmd.speed ?? null }
      : null;
    if (cmd) {
      const previous = (
        await c.query("select * from commands where uid=$1 and key=$2", [
          cmd.uid,
          cmd.key,
        ])
      ).rows[0];
      if (previous) {
        check(
          previous.match === id &&
            previous.action === cmd.action &&
            (!previous.payload ||
              (previous.payload.version === payload?.version &&
                previous.payload.speed === payload?.speed)),
          409,
          "KEY_CONFLICT",
        );
        return previous.response;
      }
      check(cmd.expectedVersion === m.version, 409, "VERSION_CONFLICT");
    } else if (!m.running || !m.ready) return;
    let s: State = m.state;
    const action = cmd?.action ?? "tick";
    if (action === "cancel") {
      check(["UPCOMING", "LIVE", "INNINGS_BREAK"].includes(s.status));
      s.status = "CANCELLED";
      m.running = false;
      await settle(c, id, 0, false);
    } else if (action === "declare") {
      check(
        s.status === "LIVE" && s.format === "TEST" && s.innings.length < 4,
        409,
        "INVALID_MATCH_STATE",
      );
      s = declare(s);
      m.running = false;
      await settle(c, id, 0, false);
    } else if (
      action === "start" ||
      action === "next-innings" ||
      action === "follow-on"
    ) {
      check(
        s.status === (action === "start" ? "UPCOMING" : "INNINGS_BREAK"),
        409,
        "INVALID_MATCH_STATE",
      );
      if (action === "start")
        await c.query(
          "update questions set closes=least(closes,clock_timestamp()) where match=$1 and kind<>'OVER' and result is null",
          [id],
        );
      if (action !== "start") {
        check(
          action !== "follow-on" || canFollowOn(s),
          409,
          "INVALID_MATCH_STATE",
        );
        s = startInnings(s, action === "follow-on");
      }
      s.status = "LIVE";
      m.running = true;
      await open(c, id, s);
    } else {
      check(s.status === "LIVE", 409, "INVALID_MATCH_STATE");
      switch (action) {
        case "pause":
          check(m.running);
          m.running = false;
          break;
        case "resume":
          check(!m.running);
          m.running = true;
          break;
        case "speed":
          check(cmd?.speed);
          m.speed = cmd.speed;
          break;
        case "tick":
        case "next-ball": {
          check(!cmd || (!m.running && action === "next-ball"));
          const locked = (
            await c.query(
              "select 1 from questions where match=$1 and result is null and closes>clock_timestamp()",
              [id],
            )
          ).rowCount;
          check(!locked, 409, "WINDOW_OPEN");
          const { nextState, ball } = applyDelivery(s);
          s = nextState;
          await c.query(
            "insert into deliveries(match,seq,ball) values($1,$2,$3)",
            [id, m.version + 1, ball],
          );
          if (ball.endOver || s.status !== "LIVE") {
            await settle(c, id, s.innings.at(-1)!.runs, ball.endOver);
            if (s.status === "LIVE") await open(c, id, s);
            else m.running = false;
          }
          break;
        }
        default:
          check(false);
      }
    }
    if (
      m.state.status !== s.status ||
      action === "start" ||
      action === "cancel" ||
      action === "next-innings"
    )
      await c.query(
        "insert into notifications(uid,match,title) select uid,$1,$2 from saved join users on users.id=uid where match=$1 and kind='followed-matches' and alerts",
        [id, s.result || s.status],
      );
    if (s.status === "COMPLETED" || s.status === "CANCELLED")
      await finishQuestions(c, id, s, m.a);
    const response = {
      version: m.version + 1,
      status: s.status,
      running: m.running,
    };
    await c.query(
      "update matches set failures=0,version=version+1,state=$2,running=$3,speed=$4,due=greatest(clock_timestamp()+interval '4 seconds'/$4::int,(select max(closes) from questions where match=$1 and result is null)) where id=$1",
      [id, s, m.running, m.speed],
    );
    await c.query("insert into outbox(match,version) values($1,$2)", [
      id,
      response.version,
    ]);
    if (cmd)
      await c.query(
        "insert into commands(uid,key,match,action,response,payload) values($1,$2,$3,$4,$5,$6)",
        [cmd.uid, cmd.key, id, action, response, payload],
      );
    return response;
  });
  if (cmd) jobEvents.emit("simulation:committed");
  return result;
}
api.post("/admin/simulation/:id/:action", async (q, r) =>
  send(
    r,
    await advance(z.uuid().parse(q.params.id), {
      ...command.parse(q.body),
      uid: r.locals.user.id,
      key: z.string().min(1).max(128).parse(q.get("Idempotency-Key")),
      action: q.params.action,
    }),
  ),
);
export async function tick() {
  const due = await db.query(
    "select id,version from matches where running and due<=now() order by due limit 20",
  );
  for (const { id, version } of due.rows)
    try {
      await advance(id);
    } catch {
      log.error({ id }, "Delivery failed");
      await db.query(
        "update matches set failures=failures+1,running=failures<4,due=now()+interval '1 second'*power(2,failures) where id=$1 and version=$2 and running and due<=now()",
        [id, version],
      );
    }
}
