import { test, expect } from "vitest";
import request from "supertest";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
test.skipIf(!process.env.TEST_DB)(
  "favorite ownership, password rotation, reset expiry and replay",
  async () => {
    const { app } = await import("./src/app");
    await import("./src/community");
    const { db } = await import("./src/db");
    const folder = await mkdtemp("/tmp/mail-");
    process.env.DEV_MAIL_DIR = folder;
    const client = request(app),
      prefix = "/api/v1";
    const email = crypto.randomUUID() + "@example.org",
      password = crypto.randomUUID();
    const reg = await client
      .post(prefix + "/auth/register")
      .send({ email, password, fullName: "Demo Fan" })
      .expect(200);
    const token = "Bearer " + reg.body.data.accessToken,
      uid = reg.body.data.user.id;
    try {
      const player = (await client.get(prefix + "/players").expect(200)).body
        .data[0];
      const url = prefix + "/me/favorite-players";
      await client.put(url + "/" + player.id).expect(401);
      await client
        .put(url + "/" + player.id)
        .set("Authorization", token)
        .expect(200);
      expect(
        (await client.get(url).set("Authorization", token)).body.data[0].id,
      ).toBe(player.id);
      await client
        .delete(url + "/" + player.id)
        .set("Authorization", token)
        .expect(200);
      await client
        .post(prefix + "/me/change-password")
        .set("Authorization", token)
        .send({ currentPassword: password, newPassword: crypto.randomUUID() })
        .expect(200);
      await client
        .get(prefix + "/auth/me")
        .set("Authorization", token)
        .expect(401);
      const forgot = () =>
        client
          .post(prefix + "/auth/forgot-password")
          .send({ email })
          .expect(200);
      await forgot();
      const link = async (file: string) =>
        (await readFile(folder + "/" + file, "utf8")).split("#")[1];
      const first = (await readdir(folder))[0];
      const reset = async (file: string, status: number) =>
        client
          .post(prefix + "/auth/reset-password")
          .send({ password, token: await link(file) })
          .expect(status);
      await db.query("update resets set expires=now() where uid=$1", [uid]);
      await reset(first, 422);
      await forgot();
      const second = (await readdir(folder)).find((f) => f !== first)!;
      await reset(second, 200);
      await reset(second, 422);
      await client
        .post(prefix + "/auth/login")
        .send({ email, password })
        .expect(200);
    } finally {
      await db.query("delete from sessions where uid=$1", [uid]);
      await db.query("delete from users where id=$1", [uid]);
      await db.end();
      await rm(folder, { recursive: true });
    }
  },
  30000,
);
