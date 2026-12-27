import { readEnvironment } from "./environment";
import { EventEmitter } from "node:events";
export const jobEvents = new EventEmitter();
import "dotenv/config";
import { Pool, type PoolClient } from "pg";

export const env = readEnvironment(process.env);
export const db = new Pool({ connectionString: env.DATABASE_URL });
export async function transaction<T>(run: (c: PoolClient) => Promise<T>) {
  const c = await db.connect();
  try {
    await c.query("begin");
    const value = await run(c);
    await c.query("commit");
    return value;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
