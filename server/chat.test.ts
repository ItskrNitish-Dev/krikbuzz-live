import { test, expect } from "vitest";
import request from "supertest";
test.skipIf(!process.env.TEST_DB)(
  "chat retries, reports, mute, suspension and moderation",
  async () => {
    const { app } = await import("./src/app");
    await import("./src/fans");
    await import("./src/community");
    const { db } = await import("./src/db");
    const c = request(app),
      base = "/api/v1";
    async function register(name: string) {
      const reg = await c
        .post(base + "/auth/register")
        .send({
          email: crypto.randomUUID() + "@example.org",
          password: crypto.randomUUID(),
          fullName: name,
        })
        .expect(200);
      return {
        id: reg.body.data.user.id,
        headers: { Authorization: "Bearer " + reg.body.data.accessToken },
      };
    }
    const fan = await register("Test Fan"),
      mod = await register("Test Mod");
    try {
      await db.query("update users set role='ADMIN' where id=$1", [mod.id]);
      const match = (
        await db.query("select id from matches order by scheduled limit 1")
      ).rows[0].id;
      const room = base + "/chat/rooms/" + match + "/messages";
      const message = {
        body: crypto.randomUUID(),
        clientMessageId: crypto.randomUUID(),
      };
      const post = () => c.post(room).set(fan.headers).send(message);
      await post().expect(201);
      await post().expect(201);
      const messages = async () =>
        (await c.get(room).set(fan.headers).expect(200)).body.data.filter(
          (x: any) => x.body === message.body,
        );
      const records = await messages();
      expect(records).toHaveLength(1);
      const path = base + "/chat/messages/" + records[0].id;
      await c
        .post(path + "/reactions")
        .set(mod.headers)
        .send({ emoji: "👏" })
        .expect(200);
      expect((await messages())[0].likes).toBe(1);
      const report = await c
        .post(path + "/reports")
        .set(mod.headers)
        .send({ reason: "test" })
        .expect(201);
      const url =
        base + "/admin/moderation/" + report.body.data.id + "/resolve";
      await c.post(url).set(fan.headers).send({ action: "hide" }).expect(403);
      await c.post(url).set(mod.headers).send({ action: "hide" }).expect(200);
      expect(await messages()).toHaveLength(0);
      const user = base + "/admin/users/" + fan.id;
      await c
        .post(user + "/mute")
        .set(mod.headers)
        .send({ durationSeconds: 60 })
        .expect(200);
      await post().expect(403);
      for (const active of [false, true])
        await c
          .patch(user + "/status")
          .set(mod.headers)
          .send({ active })
          .expect(200);
      await post().expect(401);
    } finally {
      await db.query("delete from reports where reporter=$1", [mod.id]);
      await db.query("delete from reactions where uid=$1", [mod.id]);
      await db.query("delete from messages where uid=$1", [fan.id]);
      await db.query("delete from sessions where uid in ($1,$2)", [
        mod.id,
        fan.id,
      ]);
      await db.query("delete from users where id in ($1,$2)", [mod.id, fan.id]);
      await db.end();
    }
  },
  60000,
);
