import { api, check, send } from "./app";
import { auth } from "./auth";
import { db } from "./db";
import { z } from "zod";
import { name } from "../../packages/contracts";
api.use("/me", auth);
api.patch("/me/profile", async (q, r) => {
  await db.query("update users set name=$1 where id=$2", [
    name.parse(q.body.fullName),
    r.locals.user.id,
  ]);
  send(r, true);
});
api.get("/me/dashboard", async (_, r) =>
  send(
    r,
    (
      await db.query("select match,kind from saved where uid=$1", [
        r.locals.user.id,
      ])
    ).rows,
  ),
);
api.route("/me/:kind/:id").put(save).delete(save);
async function save(
  q: import("express").Request,
  r: import("express").Response,
) {
  const kind = z.enum(["bookmarks", "followed-matches"]).parse(q.params.kind);
  await db.query(
    q.method === "PUT"
      ? "insert into saved values($1,$2,$3) on conflict do nothing"
      : "delete from saved where uid=$1 and match=$2 and kind=$3",
    [r.locals.user.id, z.uuid().parse(q.params.id), kind],
  );
  send(r, true);
}
api.get("/chat/rooms/:id/messages", auth, async (q, r) =>
  send(
    r,
    (
      await db.query(
        "select m.id,u.name,body,created from messages m join users u on m.uid=u.id where match=$1 and not hidden order by created desc limit 50",
        [z.uuid().parse(q.params.id)],
      )
    ).rows,
  ),
);
api.post("/chat/rooms/:id/messages", auth, async (q, r) => {
  const { clientMessageId, body } = z
    .object({
      clientMessageId: z.uuid(),
      body: z.string().trim().min(1).max(500),
    })
    .parse(q.body);
  await db.query(
    "insert into messages(uid,match,nonce,body) values($1,$2,$3,$4) on conflict do nothing",
    [r.locals.user.id, z.uuid().parse(q.params.id), clientMessageId, body],
  );
  q.app.get("socket")?.emit("chat:invalidate");
  send(r, true, 201);
});
api.delete("/admin/messages/:id", async (q, r) => {
  await db.query("update messages set hidden=true where id=$1", [
    z.uuid().parse(q.params.id),
  ]);
  q.app.get("socket")?.emit("chat:invalidate");
  send(r, true);
});
api.get("/admin/users", async (_, r) =>
  send(r, (await db.query("select id,name,active,role from users")).rows),
);
api.patch("/admin/users/:id/status", async (q, r) => {
  const result = await db.query(
    "update users set active=$1 where id=$2 and role='FAN'",
    [z.boolean().parse(q.body.active), z.uuid().parse(q.params.id)],
  );
  check(result.rowCount);
  send(r, true);
});
api.get("/admin/activity-logs", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select action,match,created from commands order by created desc limit 100",
      )
    ).rows,
  ),
);
