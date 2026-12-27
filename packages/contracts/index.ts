import { z } from "zod";
export const credentials = z.object({
  email: z.email().toLowerCase(),
  password: z
    .string()
    .min(10)
    .max(72)
    .refine((p) => new TextEncoder().encode(p).length <= 72),
});
export const name = z.string().trim().min(2).max(80);
export const team = z.object({
  name,
  xi: z
    .array(name)
    .length(11)
    .refine((a) => new Set(a).size === 11),
});
export const fixture = z
  .object({
    a: z.uuid(),
    b: z.uuid(),
    venue: name,
    scheduled: z.iso.datetime(),
    format: z.enum(["T20", "ODI", "TEST"]),
    first: z.uuid(),
    winner: z.uuid().optional(),
    decision: z.enum(["BAT", "BOWL"]).optional(),
    seriesId: z.uuid().optional(),
    venueId: z.uuid().optional(),
    oversPerInnings: z.number().int().min(1).optional(),
  })
  .refine(
    (v) =>
      v.a !== v.b &&
      [v.a, v.b].includes(v.first) &&
      (!v.oversPerInnings ||
        (v.format !== "TEST" &&
          v.oversPerInnings <= (v.format === "ODI" ? 50 : 20))) &&
      ((!v.winner && !v.decision) ||
        (!!v.winner &&
          !!v.decision &&
          [v.a, v.b].includes(v.winner) &&
          (v.winner === v.first) === (v.decision === "BAT"))),
  );
export const playingXI = z
  .object({
    teamId: z.uuid(),
    battingOrder: z
      .array(z.uuid())
      .length(11)
      .refine((ids) => new Set(ids).size === 11),
    captainId: z.uuid(),
    keeperId: z.uuid(),
  })
  .refine(
    (x) =>
      x.battingOrder.includes(x.captainId) &&
      x.battingOrder.includes(x.keeperId),
  );
export const choices = ["0–5", "6–9", "10+"] as const;
export const command = z.object({
  expectedVersion: z.number().int().nonnegative(),
  speed: z
    .union([z.literal(1), z.literal(2), z.literal(5), z.literal(10)])
    .optional(),
});

export const assistantRequest = z.strictObject({
  message: z.string().trim().min(1).max(600),
  matchId: z.uuid().optional(),
  threadId: z.uuid().optional(),
});
