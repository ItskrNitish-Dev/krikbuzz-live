import "./auth";
import { api, send, check } from "./app";
import { db } from "./db";
import { fixture, team, name } from "../../packages/contracts";
import { initial } from "./domain/cricket/engine";
import { z } from "zod";
api.get("/teams", async (_, r) =>
  send(r, (await db.query("select * from teams order by name")).rows),
);
api.post("/admin/teams", async (q, r) => {
  const { name, xi } = team.parse(q.body);
  send(
    r,
    (
      await db.query("insert into teams(name,xi) values($1,$2) returning *", [
        name,
        xi,
      ])
    ).rows[0],
    201,
  );
});
api.post("/admin/matches", async (q, r) => {
  const input = fixture.parse(q.body);
  const { a, b, venue, scheduled, format, first, venueId, seriesId } = input;
  if (seriesId)
    check(
      (
        await db.query(
          "select 1 from series where id=$1 and format=$2 and $3::timestamptz::date between starts and ends",
          [seriesId, format, scheduled],
        )
      ).rowCount,
      422,
      "INVALID_SERIES",
    );
  if (venueId)
    check(
      (
        await db.query("select 1 from venues where id=$1 and name=$2", [
          venueId,
          venue,
        ])
      ).rowCount,
      422,
      "INVALID_VENUE",
    );
  const state = initial(
    first,
    first === a ? b : a,
    format,
    crypto.getRandomValues(new Uint32Array(1))[0],
  );
  if (input.oversPerInnings) state.limit = input.oversPerInnings * 6;
  Object.assign(state, {
    toss: { winner: input.winner ?? first, decision: input.decision ?? "BAT" },
  });
  send(
    r,
    (
      await db.query(
        "insert into matches(a,b,venue,scheduled,state,series_id,venue_id) values($1,$2,$3,$4,$5,$6,$7) returning id",
        [a, b, venue, scheduled, state, seriesId, venueId],
      )
    ).rows[0],
    201,
  );
});
api.get("/news", async (_, r) =>
  send(
    r,
    (await db.query("select * from news where published order by created desc"))
      .rows,
  ),
);
api.get("/admin/news", async (_, r) =>
  send(r, (await db.query("select * from news order by created desc")).rows),
);
api.post("/admin/news", async (q, r) => {
  const { title, content } = z
    .object({ title: name, content: z.string().trim().min(10).max(8000) })
    .parse(q.body);
  send(
    r,
    (
      await db.query(
        "insert into news(title,content) values($1,$2) returning id",
        [title, content],
      )
    ).rows[0],
    201,
  );
});
api.post("/admin/news/:id/:action", async (q, r) => {
  const action = z.enum(["publish", "unpublish"]).parse(q.params.action);
  const updated = await db.query("update news set published=$1 where id=$2", [
    action === "publish",
    z.uuid().parse(q.params.id),
  ]);
  check(updated.rowCount, 404, "NOT_FOUND");
  send(r, true);
});
