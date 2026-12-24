import EmbeddedPostgres from "embedded-postgres";
const pg = new EmbeddedPostgres({
  databaseDir: ".pg",
  user: "postgres",
  password: "local",
  port: 55432,
  persistent: true,
});
await pg.initialise();
await pg.start();
