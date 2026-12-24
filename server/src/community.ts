import { api, send, check } from "./app";
import { db } from "./db";
import { auth } from "./auth";
import { z } from "zod";
api.get("/players", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select p.*,t.name club from players p join teams t on p.team=t.id order by t.name,position,p.name",
      )
    ).rows,
  ),
);
for (const [resource, field] of [
  ["teams", "team"],
  ["players", "player"],
]) {
  api.get("/" + resource + "/:id", async (q, r) => {
    const row = (
      await db.query("select * from " + resource + " where id=$1", [
        z.uuid().parse(q.params.id),
      ])
    ).rows[0];
    check(row, 404, "NOT_FOUND");
    send(r, row);
  });
  const path = "/me/favorite-" + resource;
  api.get(path, auth, async (_, r) =>
    send(
      r,
      (
        await db.query(
          "select x.* from favorite_" +
            resource +
            " f join " +
            resource +
            " x on x.id=f." +
            field +
            " where uid=$1 order by name",
          [r.locals.user.id],
        )
      ).rows,
    ),
  );
  for (const method of ["put", "delete"] as const)
    api[method](path + "/:id", auth, async (q, r) => {
      await db.query(
        method === "put"
          ? "insert into favorite_" +
              resource +
              " values($1,$2) on conflict do nothing"
          : "delete from favorite_" +
              resource +
              " where uid=$1 and " +
              field +
              "=$2",
        [r.locals.user.id, z.uuid().parse(q.params.id)],
      );
      send(r, true);
    });
}
api.patch("/me/preferences", auth, async (q, r) => {
  const { theme, alerts, bio } = z
    .object({
      theme: z.enum(["light", "dark"]),
      alerts: z.boolean(),
      bio: z.string().trim().max(300),
    })
    .parse(q.body);
  await db.query("update users set theme=$1,alerts=$2,bio=$3 where id=$4", [
    theme,
    alerts,
    bio,
    r.locals.user.id,
  ]);
  send(r, true);
});
api.get("/me/notifications", auth, async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select * from notifications where uid=$1 order by created desc limit 100",
        [r.locals.user.id],
      )
    ).rows,
  ),
);
api.patch("/me/notifications/:id/read", auth, async (q, r) => {
  const result = await db.query(
    "update notifications set read_at=coalesce(read_at,now()) where id=$1 and uid=$2",
    [z.uuid().parse(q.params.id), r.locals.user.id],
  );
  check(result.rowCount, 404, "NOT_FOUND");
  send(r, true);
});
api.post("/me/notifications/read-all", auth, async (_, r) => {
  await db.query(
    "update notifications set read_at=now() where uid=$1 and read_at is null",
    [r.locals.user.id],
  );
  send(r, true);
});
api.get(["/admin/dashboard", "/admin/analytics"], async (_, r) =>
  send(
    r,
    (
      await db.query(`
select (select count(*) from users where active) accounts,
(select count(*) from matches where running) running,
(select count(*) from deliveries) deliveries,
(select count(*) from messages where not hidden) messages,
(select count(*) from reports where action is null) reports,
(select count(*) from picks) predictions,
(select coalesce(sum(delta),0) from points) points`)
    ).rows,
  ),
);
api.get("/admin/predictions", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select q.id,q.kind,m.venue,q.innings,q.idx+1 as over_number,q.closes,q.result,count(p.id) picks from questions q join matches m on m.id=q.match left join picks p on p.question=q.id group by q.id,m.venue order by q.closes desc limit 100",
      )
    ).rows,
  ),
);
api.get("/admin/leaderboard/:id/ledger", async (q, r) =>
  send(
    r,
    (
      await db.query(
        "select l.created,q.match,q.innings,q.idx+1 as over_number,p.choice,l.delta from points l join picks p on p.id=l.pick join questions q on p.question=q.id where p.uid=$1 order by l.created desc",
        [z.uuid().parse(q.params.id)],
      )
    ).rows,
  ),
);
api.get("/news/:id", async (q, r) => {
  const article = (
    await db.query("select * from news where published and id=$1", [
      z.uuid().parse(q.params.id),
    ])
  ).rows[0];
  check(article, 404, "NOT_FOUND");
  send(r, article);
});
api.get("/search", async (q, r) => {
  const query = z.string().trim().min(1).max(80).parse(q.query.q);
  send(
    r,
    (
      await db.query(
        `select * from (select id,name,'teams' kind from teams union all select id,name,'players' from players union all select id,title,'news' from news where published union all select m.id,a.name||' v '||b.name||' · '||venue,'matches' from matches m join teams a on a.id=m.a join teams b on b.id=m.b) results where strpos(lower(name),lower($1))>0 order by name,id limit 50`,
        [query],
      )
    ).rows,
  );
});

import { env } from "./db";
api.get("/admin/settings", async (_, r) =>
  send(r, {
    seconds:
      (await db.query("select window_seconds from settings where id=1")).rows[0]
        ?.window_seconds ?? env.WINDOW_SECONDS,
  }),
);
api.patch("/admin/settings", async (q, r) => {
  const seconds = z.number().int().min(5).max(120).parse(q.body.seconds);
  await db.query(
    "insert into settings(id,window_seconds) values(1,$1) on conflict(id) do update set window_seconds=excluded.window_seconds,changed=now()",
    [seconds],
  );
  send(r, { seconds });
});
