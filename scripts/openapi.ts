import { writeFileSync, readFileSync } from "node:fs";
import { z } from "zod";
import { api } from "../server/src/app";
import { resources } from "../server/src/management";
import "../server/src/setup";
import "../server/src/fans";
import "../server/src/catalog";
import "../server/src/community";
import "../server/src/scores";
import "../server/src/simulation";
import {
  credentials,
  assistantRequest,
  command,
  team,
  fixture,
  name,
  playingXI,
} from "../packages/contracts";
const paths: Record<string, Record<string, unknown>> = {};
const variants: Record<string, string[]> = {
  "/admin/simulation/:id/:action": [
    "start",
    "pause",
    "resume",
    "next-ball",
    "next-innings",
    "speed",
    "cancel",
    "declare",
    "follow-on",
  ],
  "/matches/:id/:view": [
    "overview",
    "live",
    "scorecard",
    "commentary",
    "squads",
    "highlights",
    "stats",
    "predictions",
  ],
  "/admin/matches/:id/:action": ["toss", "playing-xi", "schedule"],
  "/admin/news/:id/:action": ["publish", "unpublish"],
  "/me/:kind/:id": ["bookmarks", "followed-matches"],
};
const version = command.pick({ expectedVersion: true });
const bodies: Record<string, z.ZodType> = {
  "/ai/chat": assistantRequest,
  "/auth/register": credentials.extend({ fullName: name }),
  "/auth/login": credentials,
  "/auth/forgot-password": credentials.pick({ email: true }),
  "/auth/reset-password": credentials
    .pick({ password: true })
    .extend({ token: z.string().length(64) }),
  "/me/change-password": z.object({
    currentPassword: credentials.shape.password,
    newPassword: credentials.shape.password,
  }),
  "/admin/teams": team,
  "/admin/matches": fixture,
  "/admin/settings": z.object({ seconds: z.number().int().min(5).max(120) }),
  "/admin/matches/:id/toss": version.extend({
    winnerId: z.uuid(),
    decision: z.enum(["BAT", "BOWL"]),
  }),
  "/admin/matches/:id/playing-xi": version.extend({
    teams: z.array(playingXI).length(2),
  }),
  "/admin/matches/:id/schedule": version.extend({
    scheduled: z.iso.datetime(),
    venue: name,
  }),
  "/chat/rooms/:id/messages": z.object({
    clientMessageId: z.uuid(),
    body: z.string().min(1).max(500),
  }),
  "/me/preferences": z.object({
    theme: z.enum(["light", "dark"]),
    bio: z.string().max(300),
    alerts: z.boolean(),
  }),
  "/me/profile": z.object({ fullName: name }),
  "/admin/users/:id/status": z.object({ active: z.boolean() }),
  "/admin/users/:id/mute": z.object({
    durationSeconds: z.number().int().min(1).max(604800),
  }),
  "/admin/moderation/:id/resolve": z.object({
    action: z.enum(["hide", "dismiss"]),
  }),
  "/admin/predictions": z.object({
    matchId: z.uuid(),
    type: z.enum(["WINNER", "FINAL_SCORE"]),
    closesAt: z.iso.datetime(),
  }),
  "/admin/predictions/:id/cancel": z.object({
    reason: z.string().min(2).max(200),
  }),
  "/predictions/:id/submissions": z.object({ optionId: z.string() }),
  "/chat/messages/:id/reactions": z.object({ emoji: z.literal("👏") }),
  "/chat/messages/:id/reports": z.object({
    reason: z.string().min(2).max(300),
  }),
};
for (const [key, value] of Object.entries(resources)) {
  bodies["/admin/" + key] ??= value;
  bodies["/admin/" + key + "/:id"] = value;
}
const ref = (name: string) => ({ $ref: "#/components/responses/" + name });
const content = (schema: unknown) => ({ "application/json": { schema } });
for (const layer of api.stack as any[]) {
  if (!layer.route) continue;
  for (const source of [layer.route.path].flat() as string[])
    for (const method of Object.keys(layer.route.methods)) {
      for (const v of variants[source] ?? [""]) {
        const raw = source.replace(/:(action|view|kind)/, v);
        const path = raw.replace(/:(\w+)/g, "{$1}");
        const admin = path.startsWith("/admin/"),
          secure =
            admin ||
            /^\/(me|chat)\//.test(path) ||
            path === "/auth/me" ||
            path.endsWith("/submissions");
        const params: unknown[] = Array.from(
          raw.matchAll(/:(\w+)/g),
          ([, key]) => ({
            name: key,
            in: "path",
            required: true,
            schema:
              key === "emoji"
                ? { type: "string" }
                : { type: "string", format: "uuid" },
          }),
        );
        const queries: Record<string, string[]> = {
          "/matches": [
            "format",
            "status",
            "q",
            "teamId",
            "seriesId",
            "venueId",
            "from",
            "to",
            "page",
            "limit",
          ],
          "/matches/:id/commentary": ["cursor", "limit", "innings", "filter"],
          "/chat/rooms/:id/messages": ["cursor", "limit"],
          "/search": ["q"],
          "/leaderboard": ["period", "matchId"],
        };
        if (method === "get")
          for (const name of queries[raw] ?? [])
            params.push({
              name,
              in: "query",
              required: raw === "/search",
              schema: { type: "string" },
            });
        const sim = raw.startsWith("/admin/simulation/");
        if (sim || source === "/admin/matches/:id/:action")
          params.push({
            name: "Idempotency-Key",
            in: "header",
            required: true,
            schema: { type: "string", maxLength: 128 },
          });
        const body = sim
          ? v === "speed"
            ? command.required()
            : version
          : bodies[raw];
        const create =
          method === "post" &&
          (/^\/admin\/(matches|players|teams|news|series|venues|predictions)$/.test(
            raw,
          ) ||
            /\/(messages|reports|submissions)$/.test(raw));
        const empty =
          method === "delete" && admin && !raw.includes("/messages/");
        const operation = {
          security: secure
            ? [{ bearer: [] }]
            : path === "/auth/refresh"
              ? [{ refresh: [] }]
              : [],
          tags: [admin ? "ADMIN" : secure ? "Authenticated" : "Public"],
          parameters: params,
          ...(body && ["post", "patch", "put"].includes(method)
            ? {
                requestBody: {
                  required: true,
                  content: content(z.toJSONSchema(body, { io: "input" })),
                },
              }
            : {}),
          responses: {
            ...(path === "/ai/chat"
              ? { 200: ref("Success"), 503: ref("Error") }
              : empty
                ? { 204: { description: "Deleted" } }
                : { [create ? 201 : 200]: ref("Success") }),
            default: ref("Error"),
          },
        };
        (paths[path] ??= {})[method] = operation;
      }
    }
}
const success = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.unknown(),
});
const failure = z.object({
  success: z.literal(false),
  message: z.string(),
  code: z.string(),
  requestId: z.uuid(),
});
const document = {
  openapi: "3.1.0",
  info: { title: "Krikbuzz Live", version: "1.0.0" },
  servers: [{ url: "/api/v1" }],
  paths,
  components: {
    securitySchemes: {
      bearer: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      refresh: { type: "apiKey", name: "refresh", in: "cookie" },
    },
    responses: {
      Success: {
        description: "Request successful",
        content: content(z.toJSONSchema(success)),
      },
      Error: {
        description: "Request failed",
        content: content(z.toJSONSchema(failure)),
      },
    },
  },
};
const output = JSON.stringify(document, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync("openapi.yaml", "utf8") !== output)
    throw Error("Run npm run contracts to synchronize the API inventory");
} else writeFileSync("openapi.yaml", output);
console.log(
  Object.values(paths).reduce((n, x) => n + Object.keys(x).length, 0),
  "HTTP operations",
);
