import "./setup";
import "./management";
import "./community";
import "./fans";
import { createServer } from "node:http";
import { attach } from "./realtime";
import { app, log } from "./app";
import "./catalog";
import "./scores";
import { tick } from "./simulation";
import { jobEvents, db, env } from "./db";
const http = createServer(app);
const io = attach(http);
app.set("socket", io);
let stop = false,
  busy = false,
  notified = false;
let timer: ReturnType<typeof setTimeout> | undefined;
// Commands can commit while the worker is deciding when to sleep.
function wake() {
  if (stop) return;
  if (busy) {
    notified = true;
    return;
  }
  clearTimeout(timer);
  void loop();
}
jobEvents.on("simulation:committed", wake);
async function loop() {
  busy = true;
  notified = false;
  let delay: number | null = 5000;
  try {
    await tick();
    const pending = (
      await db.query("select * from outbox order by id limit 100")
    ).rows;
    for (const row of pending) {
      io.to("matches:public")
        .to("match:" + row.match)
        .emit("match:updated", {
          type: "match:updated",
          streamId: "match:" + row.match,
          sequence: row.version,
          occurredAt: new Date().toISOString(),
          eventId: row.id,
          matchId: row.match,
          version: row.version,
        });
      await db.query("delete from outbox where id=$1", [row.id]);
    }
    const next = await db.query(
      "select ceil(extract(epoch from (min(due)-clock_timestamp()))*1000)::int as ms from matches where running",
    );
    delay = pending.length === 100 ? 0 : next.rows[0].ms;
  } catch {
    log.error("Worker retrying");
  }
  busy = false;
  if (!stop && (notified || delay !== null))
    timer = setTimeout(wake, notified ? 0 : Math.max(10, delay ?? 0));
}
http.listen(env.PORT, () => {
  log.info("API listening");
  void loop();
});
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    stop = true;
    clearTimeout(timer);
    io.close(() => {
      void db.end();
    });
  });
