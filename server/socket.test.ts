import { test, expect } from "vitest";
import { createServer } from "node:http";
import { io } from "socket.io-client";
import request from "supertest";
test.skipIf(!process.env.TEST_DB)(
  "socket subscriptions check session, role, logout and reconnect",
  async () => {
    const { attach } = await import("./src/realtime");
    const { db } = await import("./src/db");
    const { app } = await import("./src/app");
    const http = createServer(app),
      server = attach(http);
    await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
    const address = http.address();
    if (!address || typeof address === "string") throw Error();
    const url = "http://127.0.0.1:" + address.port;
    const user = await request(app)
      .post("/api/v1/auth/register")
      .send({
        email: crypto.randomUUID() + "@example.org",
        fullName: "Socket fan",
        password: crypto.randomUUID(),
      })
      .expect(200);
    const {
      user: { id },
      accessToken,
    } = user.body.data;
    const matchId = (
      await db.query("select id from matches order by scheduled limit 1")
    ).rows[0].id;
    const guest = io(url, { autoConnect: false }),
      fan = io(url, { autoConnect: false, auth: { token: accessToken } });
    try {
      for (const socket of [guest, fan]) {
        await new Promise<void>((resolve, reject) => {
          socket.once("connect", resolve).once("connect_error", reject);
          socket.connect();
        });
        expect(
          (await socket.timeout(3000).emitWithAck("matches:subscribe", {}))
            .success,
        ).toBe(true);
        expect(
          (
            await socket
              .timeout(3000)
              .emitWithAck("admin:simulation:subscribe", { matchId })
          ).success,
        ).toBe(false);
        expect(
          (
            await socket
              .timeout(3000)
              .emitWithAck("chat:join", { roomId: matchId })
          ).success,
        ).toBe(socket === fan);
      }
      fan.disconnect();
      await new Promise<void>((resolve) => {
        fan.once("connect", resolve);
        fan.connect();
      });
      expect(
        (await fan.timeout(3000).emitWithAck("chat:join", { roomId: matchId }))
          .success,
      ).toBe(true);
      await request(app)
        .post("/api/v1/auth/logout")
        .set("Cookie", user.headers["set-cookie"][0].split(";")[0])
        .expect(200);
      expect(
        (await fan.timeout(3000).emitWithAck("chat:join", { roomId: matchId }))
          .success,
      ).toBe(false);
    } finally {
      fan.close();
      guest.close();
      await server.close();
      await db.query("delete from sessions where uid=$1", [id]);
      await db.query("delete from users where id=$1", [id]);
      await db.end();
    }
  },
  60000,
);
