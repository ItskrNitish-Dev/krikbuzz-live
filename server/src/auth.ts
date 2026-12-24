import { api, send, check } from "./app";
import { db, env, transaction } from "./db";
import { credentials, name } from "../../packages/contracts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { rateLimit } from "express-rate-limit";
import type { PoolClient } from "pg";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const cookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/v1/auth",
};
async function issue(
  c: PoolClient,
  uid: string,
  family = String(crypto.randomUUID()),
) {
  const token = randomBytes(32).toString("hex");
  await c.query("insert into sessions(token,uid,family) values($1,$2,$3)", [
    hash(token),
    uid,
    family,
  ]);
  const user = (
    await c.query(
      "select id,name,email,role,theme,bio,alerts from users where id=$1 and active",
      [uid],
    )
  ).rows[0];
  check(user, 401, "AUTH_REQUIRED");
  return {
    token,
    data: {
      user,
      accessToken: jwt.sign({ uid, family }, env.JWT_SECRET, {
        expiresIn: 900,
      }),
      expiresIn: 900,
    },
  };
}
function finish(r: Response, result: Awaited<ReturnType<typeof issue>> | null) {
  check(result, 401, "AUTH_REQUIRED");
  r.cookie("refresh", result.token, { ...cookie, maxAge: 604800000 });
  send(r, result.data);
}
api.use("/auth", rateLimit({ windowMs: 60000, limit: 30 }));
api.post(["/auth/register", "/auth/login"], async (q, r) => {
  const { email, password } = credentials.parse(q.body);
  let uid;
  if (q.path.endsWith("register")) {
    uid = (
      await db.query(
        "insert into users(email,name,hash) values($1,$2,$3) returning id",
        [email, name.parse(q.body.fullName), await bcrypt.hash(password, 12)],
      )
    ).rows[0].id;
  } else {
    const u = (await db.query("select * from users where email=$1", [email]))
      .rows[0];
    check(u && (await bcrypt.compare(password, u.hash)), 401, "AUTH_REQUIRED");
    uid = u.id;
  }
  finish(r, await transaction((c) => issue(c, uid)));
});
api.post("/auth/refresh", async (q, r) =>
  finish(
    r,
    await transaction(async (c) => {
      const token = hash(q.cookies.refresh || "");
      const s = (
        await c.query(
          "select * from sessions where token=$1 and expires>now() for update",
          [token],
        )
      ).rows[0];
      if (!s) return null;
      if (s.used) {
        await c.query("delete from sessions where family=$1", [s.family]);
        return null;
      }
      await c.query("update sessions set used=true where token=$1", [token]);
      return issue(c, s.uid, s.family);
    }),
  ),
);
api.post("/auth/logout", async (q, r) => {
  await db.query(
    "delete from sessions where family=(select family from sessions where token=$1)",
    [hash(q.cookies.refresh || "")],
  );
  r.clearCookie("refresh", cookie);
  send(r, true);
});
export async function identity(token: string) {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
  } catch {
    check(false, 401, "AUTH_REQUIRED");
  }
  const u = (
    await db.query(
      "select id,name,email,role,theme,bio,alerts from users where active and id=$1 and exists(select 1 from sessions where family=$2 and uid=$1 and not used and expires>now())",
      [payload.uid, payload.family],
    )
  ).rows[0];
  check(u, 401, "AUTH_REQUIRED");
  return u;
}
export async function auth(q: Request, r: Response, next: NextFunction) {
  const header = q.get("authorization");
  check(header?.startsWith("Bearer "), 401, "AUTH_REQUIRED");
  r.locals.user = await identity(header!.slice(7));

  next();
}
api.use("/admin", auth, (_, r, next) => {
  check(r.locals.user.role === "ADMIN", 403, "FORBIDDEN");
  next();
});
api.get("/auth/me", auth, (_, r) => send(r, r.locals.user));

import { writeFile } from "node:fs/promises";
import { z } from "zod";
api.post("/auth/forgot-password", async (q, r) => {
  const email = credentials.shape.email.parse(q.body?.email);
  const folder = process.env.DEV_MAIL_DIR;
  check(
    process.env.NODE_ENV !== "production" && folder,
    503,
    "MAIL_UNAVAILABLE",
  );
  const token = randomBytes(32).toString("hex");
  const row = await db.query(
    "insert into resets(uid,token,expires) select id,$2,now()+interval '20 minutes' from users where email=$1 and active on conflict(uid) do update set token=excluded.token,expires=excluded.expires returning uid",
    [email, hash(token)],
  );
  if (row.rowCount)
    await writeFile(
      folder + "/" + crypto.randomUUID() + ".txt",
      email + "\n" + env.ORIGIN + "/reset-password#" + token,
      { mode: 0o600, flag: "wx" },
    );
  send(r, true);
});
async function replacePassword(c: PoolClient, uid: string, password: string) {
  await c.query("update users set hash=$1 where id=$2", [
    await bcrypt.hash(password, 12),
    uid,
  ]);
  await c.query("delete from resets where uid=$1", [uid]);
  await c.query("delete from sessions where uid=$1", [uid]);
}
api.post("/auth/reset-password", async (q, r) => {
  const token = z.string().length(64).parse(q.body?.token);
  const password = credentials.shape.password.parse(q.body?.password);
  await transaction(async (c) => {
    const row = await c.query(
      "delete from resets where token=$1 and expires>clock_timestamp() returning uid",
      [hash(token)],
    );
    check(row.rowCount, 422, "RESET_EXPIRED");
    await replacePassword(c, row.rows[0].uid, password);
  });
  send(r, true);
});
api.post("/me/change-password", auth, async (q, r) => {
  const uid = r.locals.user.id;
  const old = credentials.shape.password.parse(q.body?.currentPassword),
    password = credentials.shape.password.parse(q.body?.newPassword);
  await transaction(async (c) => {
    const row = await c.query("select hash from users where id=$1 for update", [
      uid,
    ]);
    check(await bcrypt.compare(old, row.rows[0].hash), 422, "WRONG_PASSWORD");
    await replacePassword(c, uid, password);
  });
  send(r, true);
});
api.get("/me/sessions", auth, async (_, r) =>
  send(
    r,
    (
      await db.query(
        "select family,expires from sessions where uid=$1 and not used and expires>now() order by expires desc",
        [r.locals.user.id],
      )
    ).rows,
  ),
);
api.delete("/me/sessions/:family", auth, async (q, r) => {
  await db.query("delete from sessions where uid=$1 and family=$2", [
    r.locals.user.id,
    z.uuid().parse(q.params.family),
  ]);
  send(r, true);
});
