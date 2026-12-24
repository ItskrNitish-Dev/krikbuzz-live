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
    "insert into questions(match,innings,idx,baseline,closes) values($1,$2,$3,$4,clock_timestamp()+$5*interval '1 second')",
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
      "select * from questions where match=$1 and result is null for update",
      [id],
    )
  ).rows[0];
  if (!question) return;
  const delta = runs - question.baseline;
  const result = complete
    ? choices[delta < 6 ? 0 : delta < 10 ? 1 : 2]
    : "Cancelled";
  await c.query("update questions set result=$1 where id=$2", [
    result,
    question.id,
  ]);
  await c.query(
    "insert into notifications(uid,match,title) select p.uid,$1,concat('Over prediction · ',$2::text,case when p.choice=$2 then ' · +10 points' else '' end) from picks p join users u on p.uid=u.id where p.question=$3 and u.alerts",
    [id, result, question.id],
  );
  if (complete)
    await c.query(
      "insert into points(pick,delta) select id,10 from picks where question=$1 and choice=$2 on conflict do nothing",
      [question.id, result],
    );
}
api.post("/predictions/:id/submissions", auth, async (q, r) => {
  const id = z.uuid().parse(q.params.id),
    choice = z.enum(choices).parse(q.body.optionId);
  await transaction(async (c) => {
    await c.query("select id from questions where id=$1 for update", [id]);
    const row = await c.query(
      "insert into picks(question,uid,choice) select id,$2,$3 from questions where id=$1 and result is null and closes>clock_timestamp()",
      [id, r.locals.user.id, choice],
    );
    check(row.rowCount, 409, "PREDICTION_LOCKED");
  });
  send(r, { choice }, 201);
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
api.get("/leaderboard", async (q, r) =>
  send(
    r,
    (
      await db.query(
        "select u.id,u.name,sum(delta)::int points from points l join picks p on p.id=l.pick join users u on u.id=p.uid where ($1::text is null or l.created>=date_trunc($1,now(),'UTC')) group by u.id order by points desc,u.id limit 100",
        [z.enum(["week", "month"]).optional().parse(q.query.period)],
      )
    ).rows,
  ),
);
