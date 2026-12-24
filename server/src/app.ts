import { fileURLToPath } from "node:url";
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
app.set("trust proxy", env.TRUST_PROXY_HOPS);
app.use(
  helmet(),
  cors({ origin: env.ORIGIN, credentials: true }),
  cookieParser(),
  express.json({ limit: "32kb" }),
);
app.use("/api", (_, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
app.use("/api/v1", api);
api.use((q, r, next) => {
  check(!q.headers.origin || q.headers.origin === env.ORIGIN, 403, "FORBIDDEN");
  next();
});
const limit = (max: number) =>
  rateLimit({
    windowMs: 60000,
    limit: max,
    handler: (_, r) => sendError(r, 429, "RATE_LIMITED"),
  });
api.use(limit(600));
api.use(
  [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
  ],
  limit(30),
);
api.use(["/auth/refresh", "/auth/logout"], limit(90));
api.use("/ai", limit(10));
const writes = limit(60);
api.use(["/chat", "/admin", "/predictions"], (q, r, next) =>
  q.method === "GET" ? next() : writes(q, r, next),
);
api.post("/ai/chat", (_, r) => sendError(r, 503, "AI_UNAVAILABLE"));
api.use("/admin", (q, r, next) => {
  if (q.method !== "GET") {
    const action = q.method + " " + q.path.slice(0, 180);
    r.once("finish", () => {
      if (r.locals.user?.role === "ADMIN")
        void db
          .query("insert into audit(actor,action,status) values($1,$2,$3)", [
            r.locals.user.id,
            action,
            r.statusCode,
          ])
          .catch(() => log.error("Audit write failed"));
    });
  }
  next();
});
api.get("/health/live", (_, r) => send(r, true));
api.get("/health/ready", async (_, r) => {
  try {
    await db.query("select 1 from matches,settings limit 1");
    send(r, true);
  } catch {
    sendError(r, 503, "DATABASE_UNAVAILABLE");
  }
});
if (env.SERVE_CLIENT === "true") {
  const root = fileURLToPath(new URL("../../client/dist/", import.meta.url));
  app.use("/api", (_, r) => sendError(r, 404, "NOT_FOUND"));
  app.use(express.static(root, { index: false }));
  app.get("/{*path}", (req, res, next) => {
    if (!req.accepts("html") || req.path.startsWith("/assets/")) return next();
    res.sendFile("index.html", {
      root,
      headers: { "Cache-Control": "no-cache" },
    });
  });
}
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
