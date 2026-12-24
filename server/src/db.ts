import "dotenv/config";
import { Pool, type PoolClient } from "pg";
import { z } from "zod";
export const env = z
  .object({
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string().min(32),
    ORIGIN: z.string().url(),
    WINDOW_SECONDS: z.coerce.number().int().min(5).default(15),
    PORT: z.coerce.number().default(3000),
  })
  .parse(process.env);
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
