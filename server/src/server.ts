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
import { db, env } from "./db";
const http = createServer(app);
const io = attach(http);
app.set("socket", io);
let stop = false;
async function loop() {
  try {
    await tick();
    for (const row of (
      await db.query("select * from outbox order by id limit 100")
    ).rows) {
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
  } catch {
    log.error("Worker retrying");
  }
  if (!stop) setTimeout(loop, 250);
}
http.listen(env.PORT, () => {
  log.info("API listening");
  void loop();
});
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    stop = true;
    io.close(() => {
      void db.end();
    });
  });
