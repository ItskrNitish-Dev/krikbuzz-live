import { api, send, check } from "./app";
import "./auth";
import { db } from "./db";
import { name } from "../../packages/contracts";
import { z } from "zod";

export const resources = {
  venues: z.object({
    name,
    city: name,
    country: name,
    timezone: name.refine((t) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: t });
        return true;
      } catch {
        return false;
      }
    }),
  }),
  series: z
    .object({
      name,
      format: z.enum(["T20", "ODI", "TEST"]),
      starts: z.iso.date(),
      ends: z.iso.date(),
    })
    .refine((v) => v.starts <= v.ends),
  players: z.object({
    team: z.uuid(),
    name,
    role: z.enum(["Batter", "Keeper", "Bowler", "All-rounder"]),
  }),
  news: z.object({ title: name, content: z.string().trim().min(10).max(8000) }),
  teams: z.object({ name }),
};
for (const [table, schema] of Object.entries(resources)) {
  const root = "/admin/" + table;
  if (table !== "news")
    api.get(root, async (_, r) =>
      send(
        r,
        (await db.query("select * from " + table + " order by name")).rows,
      ),
    );
  if (["venues", "series"].includes(table))
    api.get("/" + table, async (_, r) =>
      send(
        r,
        (await db.query("select * from " + table + " order by name")).rows,
      ),
    );
  api.get(root + "/:id", async (q, r) => {
    const row = (
      await db.query("select * from " + table + " where id=$1", [
        z.uuid().parse(q.params.id),
      ])
    ).rows[0];
    check(row, 404, "NOT_FOUND");
    send(r, row);
  });
  // Keys are exclusively taken from stripped Zod objects. Values always use bindings.
  if (!["news", "teams"].includes(table))
    api.post(root, async (q, r) => {
      const input = schema.parse(q.body),
        keys = Object.keys(input);
      const result = await db.query(
        "insert into " +
          table +
          "(" +
          keys.join(",") +
          ") values(" +
          keys.map((_, i) => "$" + (i + 1)).join(",") +
          ") returning *",
        Object.values(input),
      );
      send(r, result.rows[0], 201);
    });
  const guard =
    table === "players"
      ? " and position is null and not exists(select 1 from matches where a=players.team or b=players.team)"
      : table === "news"
        ? " and not published"
        : table === "teams"
          ? " and not exists(select 1 from matches where a=teams.id or b=teams.id)"
          : " and not exists(select 1 from matches where " +
            (table === "series" ? "series_id" : "venue_id") +
            "=" +
            table +
            ".id)";
  api.patch(root + "/:id", async (q, r) => {
    const id = z.uuid().parse(q.params.id);
    const input = schema.parse(q.body);
    const result = await db.query(
      "update " +
        table +
        " set " +
        Object.keys(input)
          .map((k, i) => k + "=$" + (i + 2))
          .join(",") +
        " where id=$1" +
        guard +
        " returning *",
      [id, ...Object.values(input)],
    );
    check(result.rowCount, 409, "RESOURCE_IN_USE");
    send(r, result.rows[0]);
  });
  if (table !== "teams")
    api.delete(root + "/:id", async (q, r) => {
      const result = await db.query(
        "delete from " + table + " where id=$1" + guard,
        [z.uuid().parse(q.params.id)],
      );
      check(result.rowCount, 409, "RESOURCE_IN_USE");
      r.sendStatus(204);
    });
}
