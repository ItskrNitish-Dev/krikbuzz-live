import { project } from "./domain/cricket/projections";
import { api, send, check } from "./app";
import { db } from "./db";
import { z } from "zod";
import {
  chase,
  remaining,
  canFollowOn,
  overs,
  type State,
} from "./domain/cricket/engine";
const query =
  "select m.id,m.series_id,m.venue_id,m.version,m.venue,m.scheduled,m.running,m.failures>=5 as interrupted,m.speed,m.state-'seed' as state,to_jsonb(a.*) as home,to_jsonb(b.*) as away from matches m join teams a on m.a=a.id join teams b on m.b=b.id";
export function summarize(m: any) {
  const s: State = m.state,
    i = s.innings.at(-1)!,
    left = remaining(s);
  const target = chase(s);
  const need = target ? Math.max(0, target - i.runs) : null;
  for (const t of [m.home, m.away]) {
    const squad = m.state.squads?.find((x: any) => x.teamId === t.id);
    if (squad) {
      t.xi = squad.names;
      t.captain = squad.captain;
      t.keeper = squad.keeper;
    }
  }
  return {
    ...m,
    isSimulated: true,
    canFollowOn: canFollowOn(s),
    session:
      s.format === "TEST"
        ? Math.min(15, 1 + Math.floor((s.limit - left) / 180))
        : null,
    winner:
      s.winner === m.home.id
        ? m.home.name
        : s.winner === m.away.id
          ? m.away.name
          : null,
    target,
    need,
    left,
    crr: i.balls ? ((i.runs * 6) / i.balls).toFixed(2) : null,
    rrr: need !== null && left ? ((need * 6) / left).toFixed(2) : null,
    innings: s.innings.map((x) => ({ ...x, overs: overs(x.balls) })),
  };
}
api.get("/matches", async (q, r) =>
  send(
    r,
    (
      await db.query(
        query +
          " where ($1::text is null or state->>'status'=$1) order by running desc, scheduled desc limit 100",
        [z.string().optional().parse(q.query.status)],
      )
    ).rows.map(summarize),
  ),
);
api.get(["/matches/:id", "/matches/:id/:view"], async (q, r) => {
  const id = z.uuid().parse(q.params.id);
  const m = (await db.query(query + " where m.id=$1", [id])).rows[0];
  check(m, 404, "NOT_FOUND");
  const snapshot = summarize(m);
  const balls = (
    await db.query(
      "select seq,ball,created from deliveries where match=$1 and seq<=$2 order by seq desc",
      [id, m.version],
    )
  ).rows.map((x) => ({ ...x.ball, seq: x.seq, created: x.created }));
  const question = (
    await db.query(
      "select id,closes,idx from questions where match=$1 and result is null",
      [id],
    )
  ).rows[0];
  send(r, {
    ...snapshot,
    balls,
    question,
    scorecard: m.state.innings.map((i: any, n: number) => {
      const team = m.home.id === i.team ? m.home : m.away,
        other = m.home.id === i.team ? m.away : m.home;
      const events = balls.filter((x) => x.inning === n + 1);
      const projection = project([...events].reverse(), team.xi);
      return {
        ...projection,
        extras: events.reduce((a, x) => a + x.extra, 0),
        batting: team.xi.map((name: string, j: number) => {
          const b = events.filter((x) => x.striker === j);
          return {
            name,
            runs: b.reduce((a, x) => a + x.bat, 0),
            fours: b.filter((x) => x.bat === 4).length,
            sixes: b.filter((x) => x.bat === 6).length,
            balls: b.filter((x) => x.code !== "Wd").length,
            out: b.some((x) => x.wicket),
          };
        }),
        bowling: other.xi.slice(6).map((name: string, j: number) => {
          const b = events.filter((x) => x.bowler === j + 6);
          return {
            name,
            maidens: projection.summary.filter(
              (x) => x.bowler === j + 6 && x.balls === 6 && x.charged === 0,
            ).length,
            wides: b.filter((x) => x.code === "Wd").length,
            noBalls: b.filter((x) => x.code === "Nb").length,
            overs: overs(b.filter((x) => x.legal).length),
            runs: b.reduce(
              (a, x) => a + (["B", "Lb"].includes(x.code) ? 0 : x.total),
              0,
            ),
            wickets: b.filter((x) => x.code === "W").length,
          };
        }),
      };
    }),
  });
});
