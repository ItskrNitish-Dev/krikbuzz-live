import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";
import pino from "pino";
import { db, env } from "./db";
export const log = pino();
export const app = express(),
  api = express.Router();
export function check(
  ok: unknown,
  status = 422,
  message = "VALIDATION_ERROR",
): asserts ok {
  if (!ok) throw Object.assign(Error(message), { status });
}
export function send(r: Response, data: unknown, status = 200) {
  r.status(status).json({ success: true, message: "OK", data });
}
app.use(
  helmet(),
  cors({ origin: env.ORIGIN, credentials: true }),
  cookieParser(),
  express.json({ limit: "32kb" }),
);
app.use("/api/v1", api);
api.use((q, r, next) => {
  check(!q.headers.origin || q.headers.origin === env.ORIGIN, 403, "FORBIDDEN");
  next();
});
api.use(rateLimit({ windowMs: 60000, limit: 600 }));
api.get("/health/live", (_, r) => send(r, true));
api.get("/health/ready", async (_, r) => {
  await db.query("select 1 from matches");
  send(r, true);
});
app.use((_, r) => sendError(r, 404, "NOT_FOUND"));
function sendError(r: Response, status: number, code: string) {
  const requestId = crypto.randomUUID();
  if (status >= 500) log.error({ requestId, code });
  r.status(status).json({ success: false, message: code, code, requestId });
}
app.use((e: any, q: Request, r: Response, n: NextFunction) => {
  if (e instanceof ZodError) return sendError(r, 422, "VALIDATION_ERROR");
  if (e.code === "23505") return sendError(r, 409, "DUPLICATE");
  if (e.code === "23503") return sendError(r, 422, "INVALID_REFERENCE");
  sendError(
    r,
    e.status || 500,
    e.status && /^[A-Z_]+$/.test(e.message) ? e.message : "REQUEST_FAILED",
  );
});
