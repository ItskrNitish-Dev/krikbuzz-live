import { EventEmitter } from "node:events";
export const jobEvents = new EventEmitter();
import "dotenv/config";
import { Pool, type PoolClient } from "pg";
import { z } from "zod";
export const env = z
  .object({
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string().min(32),
    ORIGIN: z
      .url({ protocol: /^https?$/ })
      .refine((value) => {
        const u = new URL(value);
        return (
          !u.username &&
          !u.password &&
          u.pathname === "/" &&
          !u.search &&
          !u.hash &&
          (process.env.NODE_ENV !== "production" || u.protocol === "https:")
        );
      })
      .transform((value) => new URL(value).origin),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(2).default(0),
    SERVE_CLIENT: z.enum(["true", "false"]).default("false"),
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
