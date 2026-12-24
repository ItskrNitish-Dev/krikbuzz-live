import { Server } from "socket.io";
import type { Server as Http } from "node:http";
import { z } from "zod";
import { env, db } from "./db";
import { identity } from "./auth";
import { check } from "./app";
export function attach(http: Http) {
  const io = new Server(http, {
    cors: { origin: env.ORIGIN },
    allowRequest: (req, next) =>
      next(null, !req.headers.origin || req.headers.origin === env.ORIGIN),
  });
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (token) socket.data.user = await identity(token);
      next();
    } catch {
      next(Error("AUTH_REQUIRED"));
    }
  });
  io.on("connection", (socket) => {
    const token = socket.handshake.auth.token;
    if (socket.data.user) socket.join("user:" + socket.data.user.id);
    const timer = token
      ? setInterval(async () => {
          try {
            await identity(token);
          } catch {
            socket.emit("user:session-revoked");
            socket.disconnect(true);
          }
        }, 30000)
      : null;
    socket.on("disconnect", () => {
      if (timer) clearInterval(timer);
    });
    for (const stream of [
      "match",
      "matches",
      "leaderboard",
      "chat",
      "admin:simulation",
    ]) {
      for (const join of [true, false]) {
        const event =
          stream +
          ":" +
          (stream === "chat"
            ? join
              ? "join"
              : "leave"
            : join
              ? "subscribe"
              : "unsubscribe");
        socket.on(event, async (input, reply) => {
          const ack = typeof reply === "function" ? reply : () => {};
          try {
            const privateRoom =
              stream === "chat" || stream === "admin:simulation";
            if (privateRoom && join) {
              const u = await identity(token);
              check(stream === "chat" || u.role === "ADMIN", 403, "FORBIDDEN");
            }
            const isPublic = ["matches", "leaderboard"].includes(stream);
            const id = isPublic
              ? "public"
              : z
                  .uuid()
                  .parse(stream === "chat" ? input?.roomId : input?.matchId);
            const room = stream + ":" + id;
            if (join) {
              check(socket.rooms.size < 32, 429, "RATE_LIMITED");
              if (!isPublic)
                check(
                  (await db.query("select 1 from matches where id=$1", [id]))
                    .rowCount,
                  404,
                  "NOT_FOUND",
                );
              await socket.join(room);
            } else await socket.leave(room);
            ack({ success: true, data: { room } });
          } catch (e: any) {
            ack({
              success: false,
              code: e.status ? e.message : "VALIDATION_ERROR",
            });
          }
        });
      }
    }
  });
  return io;
}
