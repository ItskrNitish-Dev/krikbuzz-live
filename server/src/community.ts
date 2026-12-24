import { api, send, check } from "./app";
import { db } from "./db";
import { auth } from "./auth";
import { z } from "zod";
api.get("/players", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select p.*,t.name club from players p join teams t on p.team=t.id order by t.name,position",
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
