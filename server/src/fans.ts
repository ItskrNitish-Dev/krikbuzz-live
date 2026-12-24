import { api, check, send } from "./app";
import { auth } from "./auth";
import { db, transaction } from "./db";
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
        "select m.id,u.name,body,created,(select count(*)::int from reactions where message=m.id) likes,exists(select 1 from reactions where message=m.id and uid=$2) liked from messages m join users u on m.uid=u.id where match=$1 and not hidden and ($3::uuid is null or (m.created,m.id)<(select created,id from messages where id=$3 and match=$1)) order by created desc,m.id desc limit $4",
        [
          z.uuid().parse(q.params.id),
          r.locals.user.id,
          z.uuid().optional().parse(q.query.cursor),
          z.coerce
            .number()
            .int()
            .min(1)
            .max(100)
            .default(50)
            .parse(q.query.limit),
        ],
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
  await transaction(async (c) => {
    const u = (
      await c.query(
        "select muted_until>clock_timestamp() muted from users where id=$1 and active for update",
        [r.locals.user.id],
      )
    ).rows[0];
    check(u && !u.muted, 403, "CHAT_MUTED");
    await c.query(
      "insert into messages(uid,match,nonce,body) values($1,$2,$3,$4) on conflict do nothing",
      [r.locals.user.id, z.uuid().parse(q.params.id), clientMessageId, body],
    );
  });
  await invalidate(q);
  send(r, true, 201);
});
api.delete("/admin/messages/:id", async (q, r) => {
  await db.query("update messages set hidden=true where id=$1", [
    z.uuid().parse(q.params.id),
  ]);
  await invalidate(q);
  send(r, true);
});
api.get("/admin/users", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select id,name,active,role,muted_until>now() muted from users",
      )
    ).rows,
  ),
);
api.patch("/admin/users/:id/status", async (q, r) => {
  const result = await db.query(
    "with changed as (update users set active=$1 where id=$2 and role='FAN' returning id,active), revoked as (delete from sessions where uid in (select id from changed where not active)) select id from changed",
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
        "select action,status,actor,created from audit order by created desc limit 100",
      )
    ).rows,
  ),
);
api.post("/chat/messages/:id/reactions", auth, async (q, r) => {
  const emoji = z.literal("👏").parse(q.body.emoji);
  await db.query(
    "insert into reactions(message,uid,emoji) select id,$2,$3 from messages where id=$1 and not hidden on conflict do nothing",
    [z.uuid().parse(q.params.id), r.locals.user.id, emoji],
  );
  await invalidate(q);
  send(r, true);
});
api.delete("/chat/messages/:id/reactions/:emoji", auth, async (q, r) => {
  await db.query(
    "delete from reactions where message=$1 and uid=$2 and emoji=$3",
    [z.uuid().parse(q.params.id), r.locals.user.id, q.params.emoji],
  );
  await invalidate(q);
  send(r, true);
});
api.post("/chat/messages/:id/reports", auth, async (q, r) => {
  const row = await db.query(
    "insert into reports(message,reporter,reason) select id,$2,$3 from messages where id=$1 and not hidden returning id",
    [
      z.uuid().parse(q.params.id),
      r.locals.user.id,
      z.string().trim().min(2).max(300).parse(q.body.reason),
    ],
  );
  check(row.rowCount, 404, "NOT_FOUND");
  send(r, row.rows[0], 201);
});
api.get("/admin/moderation", async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select p.id,p.reason,p.action,m.body,u.name from reports p join messages m on m.id=p.message join users u on u.id=m.uid order by p.created desc limit 100",
      )
    ).rows,
  ),
);
api.post("/admin/moderation/:id/resolve", async (q, r) => {
  const action = z.enum(["hide", "dismiss"]).parse(q.body.action);
  await transaction(async (c) => {
    const report = await c.query(
      "update reports set action=$1,reviewer=$2 where id=$3 and action is null returning message",
      [action, r.locals.user.id, z.uuid().parse(q.params.id)],
    );
    check(report.rowCount, 409, "ALREADY_REVIEWED");
    if (action === "hide")
      await c.query("update messages set hidden=true where id=$1", [
        report.rows[0].message,
      ]);
  });
  await invalidate(q);
  send(r, true);
});
api.post(["/admin/users/:id/mute", "/admin/users/:id/unmute"], async (q, r) => {
  const duration = q.path.endsWith("/mute")
    ? z.number().int().min(1).max(604800).parse(q.body.durationSeconds)
    : 0;
  const row = await db.query(
    "update users set muted_until=now()+$1*interval '1 second' where id=$2 and role='FAN'",
    [duration, z.uuid().parse(q.params.id)],
  );
  check(row.rowCount, 404, "NOT_FOUND");
  send(r, true);
});

async function invalidate(q: import("express").Request) {
  const io = q.app.get("socket");
  if (!io) return;
  const roomId = q.path.includes("/rooms/")
    ? q.params.id
    : (
        await db.query(
          q.path.includes("/moderation/")
            ? "select match from messages join reports on message=messages.id where reports.id=$1"
            : "select match from messages where id=$1",
          [q.params.id],
        )
      ).rows[0]?.match;
  if (roomId) io.to("chat:" + roomId).emit("chat:invalidate");
}
