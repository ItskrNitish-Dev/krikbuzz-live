import { test, expect } from "vitest";
import request from "supertest";
test.skipIf(!process.env.TEST_DB)(
  "admin completes a Test match with declarations, pause and a winning delivery",
  async () => {
    const { app } = await import("./src/app");
    await import("./src/catalog");
    await import("./src/simulation");
    await import("./src/scores");
    await import("./src/community");
    await import("./src/setup");
    const { db } = await import("./src/db");
    const api = request(app),
      p = "/api/v1";
    const {
      body: { data },
    } = await api
      .post(p + "/auth/register")
      .send({
        email: crypto.randomUUID() + "@example.org",
        fullName: "Test Manager",
        password: crypto.randomUUID(),
      })
      .expect(200);
    const headers = { Authorization: "Bearer " + data.accessToken };
    let id: string | undefined;
    try {
      await db.query("update users set role='ADMIN' where id=$1", [
        data.user.id,
      ]);
      const [a, b] = (await api.get(p + "/teams")).body.data;
      id = (
        await api
          .post(p + "/admin/matches")
          .set(headers)
          .send({
            a: a.id,
            b: b.id,
            first: a.id,
            venue: "Test Ground",
            format: "TEST",
            scheduled: new Date().toISOString(),
          })
          .expect(201)
      ).body.data.id;
      let version = 0;
      const players = (await api.get(p + "/players")).body.data;
      const teams = [a, b].map((t) => {
        const battingOrder = players
          .filter((x: any) => x.team === t.id && x.position)
          .map((x: any) => x.id);
        return {
          teamId: t.id,
          battingOrder,
          captainId: battingOrder[0],
          keeperId: battingOrder[1],
        };
      });
      const setup = (action: string, body: any, key = crypto.randomUUID()) =>
        api
          .put(p + "/admin/matches/" + id + "/" + action)
          .set(headers)
          .set("Idempotency-Key", key)
          .send(body);
      await setup("playing-xi", {
        teams: [teams[0], teams[0]],
        expectedVersion: 0,
      }).expect(422);
      await setup("playing-xi", { teams, expectedVersion: 0 }).expect(200);
      await setup("toss", {
        winnerId: crypto.randomUUID(),
        decision: "BAT",
        expectedVersion: 1,
      }).expect(422);
      const key = crypto.randomUUID();
      for (let j = 0; j < 2; j++)
        await setup(
          "toss",
          { winnerId: b.id, decision: "BOWL", expectedVersion: 1 },
          key,
        ).expect(200);
      version = 2;
      async function command(action: string, status = 200) {
        const row = await api
          .post(p + "/admin/simulation/" + id + "/" + action)
          .set(headers)
          .set("Idempotency-Key", crypto.randomUUID())
          .send({ expectedVersion: version })
          .expect(status);
        if (status === 200) expect(row.body.data.version).toBe(++version);
      }
      for (const [type, optionId] of [
        ["WINNER", "Away"],
        ["FINAL_SCORE", "Under 150"],
      ]) {
        const question = (
          await api
            .post(p + "/admin/predictions")
            .set(headers)
            .send({
              type,
              matchId: id,
              closesAt: new Date(Date.now() + 120000).toISOString(),
            })
            .expect(201)
        ).body.data;
        await api
          .post(p + "/predictions/" + question.id + "/submissions")
          .set(headers)
          .send({ optionId })
          .expect(201);
      }
      await command("start");
      for (let j = 0; j < 3; j++) {
        await command("declare");
        await command("next-innings");
      }
      await command("pause");
      await command("next-ball", 409);
      await db.query("update questions set closes=now() where match=$1", [id]);
      await db.query(
        "update matches set state=jsonb_set(state,'{seed}','37') where id=$1",
        [id],
      );
      for (let k = 0; k < 6; k++) {
        await command("next-ball");
        const m = (await api.get(p + "/matches/" + id).expect(200)).body.data;
        if (m.state.status === "COMPLETED") {
          expect(m.innings).toHaveLength(4);
          expect(m.winner).toBe(b.name);
          expect(m.scorecard[3].partnerships[0].runs).toBe(m.innings[3].runs);
          expect(m.question).toBeUndefined();
          expect(
            (
              await db.query(
                "select count(*)::int n from outbox where match=$1",
                [id],
              )
            ).rows[0].n,
          ).toBe(version);
          await command("resume", 409);
          const leaderboard = (
            await api.get(p + "/leaderboard?matchId=" + id).expect(200)
          ).body.data;
          expect(leaderboard[0]).toMatchObject({
            id: data.user.id,
            correct: 2,
            points: 20,
          });
          const inbox = (
            await api
              .get(p + "/me/notifications")
              .set(headers)
              .expect(200)
          ).body.data;
          expect(inbox).toHaveLength(2);
          const commentary = (
            await api
              .get(p + "/matches/" + id + "/commentary?limit=1")
              .expect(200)
          ).body.data;
          expect(commentary.balls).toHaveLength(1);
          await api
            .get(p + "/matches/" + id + "/commentary?limit=101")
            .expect(422);
          return;
        }
      }
      throw Error("chase did not finish");
    } finally {
      await db.query(
        "delete from points where pick in (select id from picks where uid=$1)",
        [data.user.id],
      );
      await db.query("delete from picks where uid=$1", [data.user.id]);
      for (const table of ["questions", "commands", "deliveries", "outbox"])
        await db.query("delete from " + table + " where match=$1", [id]);
      await db.query("delete from matches where id=$1", [id]);
      await db.query("delete from sessions where uid=$1", [data.user.id]);
      await db.query("delete from users where id=$1", [data.user.id]);
      await db.end();
    }
  },
  60000,
);
