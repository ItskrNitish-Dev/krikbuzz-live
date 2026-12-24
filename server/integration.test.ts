import { test, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
test.skipIf(!process.env.TEST_DB)(
  "fan access, rotation, commands, deadline, concurrency and points",
  async () => {
    const { app } = await import("./src/app");
    await import("./src/catalog");
    const { advance } = await import("./src/simulation");
    const { db } = await import("./src/db");
    const client = request(app),
      prefix = "/api/v1";
    const u = await client
      .post(prefix + "/auth/register")
      .send({
        fullName: "Test Fan",
        email: randomUUID() + "@example.org",
        password: randomUUID(),
      })
      .expect(200);
    const uid = u.body.data.user.id;
    let id;
    try {
      await client
        .get(prefix + "/admin/news")
        .set("Authorization", "Bearer " + u.body.data.accessToken)
        .expect(403);
      const cookie = u.headers["set-cookie"][0].split(";")[0];
      const rotated = await client
        .post(prefix + "/auth/refresh")
        .set("Cookie", cookie)
        .expect(200);
      const bearer = "Bearer " + rotated.body.data.accessToken;
      await db.query("update users set role='ADMIN' where id=$1", [uid]);
      const [a, b] = (await db.query("select id from teams limit 2")).rows;
      const fixture = await client
        .post(prefix + "/admin/matches")
        .set("Authorization", bearer)
        .send({
          a: a.id,
          b: b.id,
          first: a.id,
          format: "T20",
          scheduled: new Date().toISOString(),
          venue: "Testing",
        })
        .expect(201);
      id = fixture.body.data.id;
      const cmd = {
        uid,
        key: randomUUID(),
        action: "start",
        expectedVersion: 0,
      };
      const results = await Promise.all([advance(id, cmd), advance(id, cmd)]);
      expect(results[0]).toEqual(results[1]);
      await expect(advance(id, { ...cmd, expectedVersion: 1 })).rejects.toThrow(
        "KEY_CONFLICT",
      );
      const question = (
        await db.query("select id from questions where match=$1", [id])
      ).rows[0].id;
      const pick = () =>
        client
          .post(prefix + "/predictions/" + question + "/submissions")
          .set("Authorization", bearer)
          .send({ optionId: "10+" });
      await pick().expect(201);
      await pick().expect(409);
      await db.query("update questions set closes=now() where match=$1", [id]);
      await pick().expect(409);
      for (let j = 0; j < 25; j++) {
        await db.query("update matches set due=now() where id=$1", [id]);
        await Promise.all([advance(id), advance(id)]);
        const count = (
          await db.query(
            "select count(*)::int n from deliveries where match=$1",
            [id],
          )
        ).rows[0].n;
        expect(count).toBe(j + 1);
        const result = (
          await db.query("select result from questions where id=$1", [question])
        ).rows[0].result;
        if (result) {
          const points = (
            await db.query(
              "select * from points l join picks p on p.id=l.pick where p.uid=$1",
              [uid],
            )
          ).rows;
          expect(points.length).toBe(result === "10+" ? 1 : 0);
          break;
        }
        if (j === 24) throw Error("Incomplete over");
      }
      await client
        .post(prefix + "/auth/refresh")
        .set("Cookie", cookie)
        .expect(401);
      await client
        .get(prefix + "/auth/me")
        .set("Authorization", bearer)
        .expect(401);
    } finally {
      await db.query(
        "delete from points where pick in(select id from picks where uid=$1)",
        [uid],
      );
      await db.query("delete from picks where uid=$1", [uid]);
      for (const table of ["questions", "commands", "deliveries", "outbox"])
        await db.query("delete from " + table + " where match=$1", [id]);
      await db.query("delete from matches where id=$1", [id]);
      await db.query("delete from sessions where uid=$1", [uid]);
      await db.query("delete from users where id=$1", [uid]);
      await db.end();
    }
  },
  20000,
);
