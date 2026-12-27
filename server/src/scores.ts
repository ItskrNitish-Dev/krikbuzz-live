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
const bounds = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(100),
  page: z.coerce.number().int().min(1).max(100000).default(1),
});
api.get("/matches", async (q, r) => {
  const {
    limit,
    page,
    status,
    format,
    teamId,
    seriesId,
    venueId,
    from,
    to,
    q: term,
  } = bounds
    .extend({
      status: z.string().optional(),
      format: z.enum(["TEST", "T20", "ODI"]).optional(),
      teamId: z.uuid().optional(),
      seriesId: z.uuid().optional(),
      venueId: z.uuid().optional(),
      from: z.iso.datetime().optional(),
      to: z.iso.datetime().optional(),
      q: z.string().max(100).optional(),
    })
    .parse(q.query);
  const matches = await db.query(
    query +
      ` where ($1::text is null or state->>'status'=$1)
and ($2::text is null or state->>'format'=$2)
and ($3::uuid is null or $3 in (m.a,m.b))
and ($4::uuid is null or series_id=$4) and ($5::uuid is null or venue_id=$5)
and ($6::timestamptz is null or scheduled>=$6) and ($7::timestamptz is null or scheduled<$7)
and ($8::text is null or strpos(lower(a.name||' '||b.name||' '||venue),lower($8))>0)
order by running desc, scheduled desc,m.id limit $9 offset $10`,
    [
      status,
      format,
      teamId,
      seriesId,
      venueId,
      from,
      to,
      term,
      limit,
      (page - 1) * limit,
    ],
  );
  send(r, matches.rows.map(summarize));
});
api.get(["/matches/:id", "/matches/:id/:view"], async (q, r) => {
  const id = z.uuid().parse(q.params.id);
  const m = (await db.query(query + " where m.id=$1", [id])).rows[0];
  check(m, 404, "NOT_FOUND");
  const view = z
    .enum([
      "overview",
      "live",
      "scorecard",
      "commentary",
      "squads",
      "highlights",
      "stats",
      "predictions",
    ])
    .optional()
    .parse(q.params.view);
  const snapshot = summarize(m);
  if (view === "commentary" || view === "highlights") {
    const { limit, cursor, filter, innings } = bounds
      .extend({
        cursor: z.coerce.number().int().positive().optional(),
        filter: z.enum(["wickets", "boundaries", "extras"]).optional(),
        innings: z.coerce.number().int().min(1).max(4).optional(),
      })
      .parse(q.query);
    const rows = await db.query(
      `select seq,ball,created from deliveries where match=$1 and seq<=$2 and ($3::int is null or seq<$3)
 and ($4::int is null or (ball->>'inning')::int=$4)
 and ($5::text is null or case $5 when 'wickets' then (ball->>'wicket')::boolean when 'boundaries' then (ball->>'bat')::int>=4 when 'extras' then (ball->>'extra')::int>0 end)
 and ($6::boolean=false or (ball->>'wicket')::boolean or (ball->>'bat')::int>=4)
 order by seq desc limit $7`,
      [
        id,
        m.version,
        cursor,
        innings,
        filter,
        view === "highlights",
        limit + 1,
      ],
    );
    const balls = rows.rows
      .slice(0, limit)
      .map((x) => ({ ...x.ball, seq: x.seq, created: x.created }));
    return send(r, {
      ...snapshot,
      balls,
      nextCursor: rows.rows.length > limit ? balls.at(-1)?.seq : null,
    });
  }
  if (view === "squads" || view === "overview") return send(r, snapshot);

  const balls = (
    await db.query(
      "select seq,ball,created from deliveries where match=$1 and seq<=$2 order by seq desc",
      [id, m.version],
    )
  ).rows.map((x) => ({ ...x.ball, seq: x.seq, created: x.created }));
  const question = (
    await db.query(
      "select id,closes,idx,kind,options from questions where match=$1 and kind='OVER' and result is null",
      [id],
    )
  ).rows[0];
  send(r, {
    ...snapshot,
    balls,
    question,
    specials: (
      await db.query(
        "select id,closes,kind,options,result from questions where match=$1 and kind<>'OVER' order by idx",
        [id],
      )
    ).rows,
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

import { assistantRequest } from "../../packages/contracts";
import { answer } from "./assistant";

async function assistantSnapshot(id: string) {
  const m = (await db.query(query + " where m.id=$1", [id])).rows[0];
  check(m, 404, "NOT_FOUND");
  const s = summarize(m);
  const innings = s.innings.map(
    (i: State["innings"][number] & { overs: string }) => ({
      team: i.team === s.home.id ? s.home.name : s.away.name,
      runs: i.runs,
      wickets: i.wickets,
      overs: i.overs,
    }),
  );
  const deliveries = (
    await db.query(
      "select ball from deliveries where match=$1 and seq<=$2 order by seq desc limit 4000",
      [id, m.version],
    )
  ).rows;
  const scores = new Map<string, number>();
  const recent: string[] = [];
  let latestWicket;
  for (const { ball: b } of deliveries) {
    const team = s.innings[b.inning - 1].team === s.home.id ? s.home : s.away;
    const name = team.xi[b.striker];
    const key = b.inning + " · " + team.name + " · " + name;
    scores.set(key, (scores.get(key) ?? 0) + b.bat);
    const line =
      "Innings " + b.inning + " " + b.label + " " + name + " " + b.code;
    if (b.wicket && !latestWicket) latestWicket = line;
    if (recent.length < 16) recent.unshift(line);
  }
  return {
    teams: [s.home.name, s.away.name],
    format: m.state.format,
    status: m.state.status,
    result: m.state.result,
    innings,
    target: s.target,
    runsNeeded: s.need,
    ballsLeft: s.left,
    requiredRate: s.rrr,
    currentRate: s.crr,
    latestWicket,
    recent,
    leadingBattersByInnings:
      deliveries.length < 4000
        ? [...scores].sort((a, b) => b[1] - a[1]).slice(0, 5)
        : undefined,
  };
}
api.post("/ai/chat", async (q, r) => {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const key = geminiKey || process.env.OPENAI_API_KEY?.trim();
  check(key, 503, "AI_UNAVAILABLE");
  const request = assistantRequest.parse(q.body);
  const time = new Date().toISOString();
  const snapshot = request.matchId
    ? await assistantSnapshot(request.matchId)
    : null;
  const result = await answer(
    key,
    request,
    snapshot,
    time,
    geminiKey ? "gemini" : "openai",
  ).catch(() => null);
  check(result, 503, "AI_UNAVAILABLE");
  send(r, result);
});
