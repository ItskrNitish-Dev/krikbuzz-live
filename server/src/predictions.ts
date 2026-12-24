import type { PoolClient } from "pg";
import { z } from "zod";
import { api, check, send } from "./app";
import { auth } from "./auth";
import { db, env, transaction } from "./db";
import { choices } from "../../packages/contracts";
import type { State } from "./domain/cricket/engine";
export async function open(c: PoolClient, id: string, s: State) {
  const i = s.innings.at(-1)!;
  await c.query(
    "insert into questions(match,innings,idx,baseline,closes) values($1,$2,$3,$4,clock_timestamp()+coalesce((select window_seconds from settings where id=1),$5::int)*interval '1 second')",
    [id, s.innings.length, i.balls / 6, i.runs, env.WINDOW_SECONDS],
  );
}
export async function settle(
  c: PoolClient,
  id: string,
  runs: number,
  complete: boolean,
) {
  const question = (
    await c.query(
      "select * from questions where match=$1 and kind='OVER' and result is null for update",
      [id],
    )
  ).rows[0];
  if (!question) return;
  const delta = runs - question.baseline;
  const result = complete
    ? choices[delta < 6 ? 0 : delta < 10 ? 1 : 2]
    : "Cancelled";
  await evaluate(c, id, question, result);
}
async function evaluate(
  c: PoolClient,
  id: string,
  question: { id: string; kind: string },
  result: string,
) {
  await c.query(
    "update questions set result=$1,evaluated=clock_timestamp() where id=$2",
    [result, question.id],
  );
  await c.query(
    "insert into notifications(uid,match,title) select p.uid,$1,concat('Prediction · ',$2::text,case when p.choice=$2 then ' · +10 points' else '' end) from picks p join users u on p.uid=u.id where p.question=$3 and u.alerts",
    [id, result, question.id],
  );
  if (result !== "Cancelled")
    await c.query(
      "insert into points(pick,delta) select id,10 from picks where question=$1 and choice=$2 on conflict do nothing",
      [question.id, result],
    );
}
api.post("/predictions/:id/submissions", auth, async (q, r) => {
  const id = z.uuid().parse(q.params.id),
    choice = z.string().min(1).max(100).parse(q.body?.optionId);
  const submission = await transaction(async (c) => {
    const question = (
      await c.query("select options from questions where id=$1 for update", [
        id,
      ])
    ).rows[0];
    check(question, 404, "NOT_FOUND");
    check(question.options.includes(choice));

    const row = await c.query(
      "insert into picks(question,uid,choice) select id,$2,$3 from questions where id=$1 and result is null and closes>clock_timestamp() returning id,submitted",
      [id, r.locals.user.id, choice],
    );
    check(row.rowCount, 409, "PREDICTION_LOCKED");
    return row.rows[0];
  });
  send(
    r,
    {
      ...submission,
      predictionId: id,
      optionId: choice,
      choice,
      status: "SUBMITTED",
    },
    201,
  );
});
api.get("/me/predictions", auth, async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select q.*,p.choice,coalesce(l.delta,0) points from picks p join questions q on q.id=p.question left join points l on l.pick=p.id where uid=$1 order by closes desc",
        [r.locals.user.id],
      )
    ).rows,
  ),
);
api.get(["/leaderboard", "/admin/leaderboard"], async (q, r) => {
  const period = z.enum(["week", "month"]).optional().parse(q.query.period),
    match = z.uuid().optional().parse(q.query.matchId);
  const rows = await db.query(
    `select u.id,u.name,coalesce(sum(l.delta),0)::int points,count(l.delta)::int correct,count(*)::int evaluated,
round(100.0*count(l.delta)/count(*),1) accuracy from picks p join questions q on q.id=p.question join users u on u.id=p.uid left join points l on l.pick=p.id
where q.result is not null and q.result<>'Cancelled' and ($1::text is null or q.evaluated>=date_trunc($1,now(),'UTC')) and ($2::uuid is null or q.match=$2)
group by u.id order by points desc,correct desc,u.id limit 100`,
    [period, match],
  );
  send(r, rows.rows);
});
const bands = ["Under 150", "150–199", "200+"];
api.post("/admin/predictions", async (q, r) => {
  const { matchId, type, closesAt } = z
    .object({
      matchId: z.uuid(),
      type: z.enum(["WINNER", "FINAL_SCORE"]),
      closesAt: z.iso.datetime(),
    })
    .parse(q.body);
  const question = await transaction(async (c) => {
    const match = (
      await c.query("select state from matches where id=$1 for update", [
        matchId,
      ])
    ).rows[0];
    check(match?.state.status === "UPCOMING", 409, "INVALID_MATCH_STATE");
    const winner = type === "WINNER";
    const result = await c.query(
      `insert into questions(match,kind,innings,idx,baseline,closes,options) select $1,$2,0,$3,0,$4,$5 where $4::timestamptz>clock_timestamp()+interval '5 seconds' returning *`,
      [
        matchId,
        type,
        winner ? -1 : -2,
        closesAt,
        winner ? ["Home", "Away", "Tie", "Draw"] : bands,
      ],
    );
    check(result.rowCount);
    return result.rows[0];
  });
  send(r, question, 201);
});
api.post("/admin/predictions/:id/cancel", async (q, r) => {
  const reason = z.string().trim().min(2).max(200).parse(q.body.reason);
  await transaction(async (c) => {
    const row = (
      await c.query(
        "update questions set cancellation=$1 where id=$2 and result is null returning *",
        [reason, z.uuid().parse(q.params.id)],
      )
    ).rows[0];
    check(row, 409, "PREDICTION_LOCKED");
    await evaluate(c, row.match, row, "Cancelled");
  });
  send(r, true);
});
api.get("/predictions/:id", async (q, r) => {
  const row = (
    await db.query(
      "select id,kind,match,options,closes,result from questions where id=$1",
      [z.uuid().parse(q.params.id)],
    )
  ).rows[0];
  check(row, 404, "NOT_FOUND");
  send(r, row);
});
export async function finishQuestions(
  c: PoolClient,
  id: string,
  state: State,
  home: string,
) {
  const rows = await c.query(
    "select * from questions where match=$1 and result is null for update",
    [id],
  );
  const runs = state.innings.at(-1)!.runs;
  for (const q of rows.rows) {
    const result =
      state.status === "CANCELLED" || q.kind === "OVER"
        ? "Cancelled"
        : q.kind === "WINNER"
          ? state.winner
            ? state.winner === home
              ? "Home"
              : "Away"
            : state.result
          : bands[runs < 150 ? 0 : runs < 200 ? 1 : 2];
    await evaluate(c, id, q, result);
  }
}
