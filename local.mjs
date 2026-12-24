import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";
const pg = new EmbeddedPostgres({
  databaseDir: ".pg",
  user: "postgres",
  password: "local",
  port: 55432,
  persistent: true,
});
if (!existsSync(".pg/PG_VERSION")) await pg.initialise();
await pg.start();
