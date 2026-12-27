import { test, expect, vi, afterEach } from "vitest";
import request from "supertest";
import { answer } from "./src/assistant";
import { assistantRequest } from "../packages/contracts";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function provider() {
  const mock = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({
      status: "completed",
      output: [
        {
          type: "message",
          content: [{ type: "output_text", text: "Example answer" }],
        },
      ],
    }),
  );
  vi.stubGlobal("fetch", mock);
  return mock;
}
test("only bounded questions, match and thread IDs are allowed", () => {
  for (const body of [
    { message: " " },
    { message: "a".repeat(601) },
    { message: "Hi", snapshot: {} },
    { message: "Hi", matchId: "bad" },
  ])
    expect(assistantRequest.safeParse(body).success).toBe(false);
});
test("follow-ups use the same context only on the same match", async () => {
  const mock = provider();
  const first = await answer(
    "fake",
    { message: "first", matchId: "a" },
    null,
    "now",
  );
  for (const matchId of ["a", "b"])
    await answer(
      "fake",
      { message: "second", threadId: first.threadId, matchId },
      null,
      "later",
    );
  expect(mock.mock.calls[1][1].body).toContain("first");
  expect(mock.mock.calls[2][1].body).not.toContain("first");
  expect(JSON.parse(String(mock.mock.calls[0][1].body)).store).toBe(false);
});
test.skipIf(!process.env.TEST_DB)(
  "AI route grounds replies and hides provider errors",
  async () => {
    const { app } = await import("./src/app");
    await import("./src/scores");
    const client = request(app);
    const post = (body: object) => client.post("/api/v1/ai/chat").send(body);
    vi.stubEnv("OPENAI_API_KEY", "");
    await post({ message: "Hi" }).expect(503);
    vi.stubEnv("OPENAI_API_KEY", "fake");
    const mock = provider();
    await post({ message: "" }).expect(422);
    const matchId = (await client.get("/api/v1/matches")).body.data[0].id;
    const result = await post({ message: "Score?", matchId }).expect(200);
    expect(result.body.data.answer).toBe("Example answer");
    const input = JSON.parse(String(mock.mock.calls[0][1].body)).input;
    const context = JSON.parse(input.at(-1).content);
    expect(context.snapshot.innings.length).toBeGreaterThan(0);
    expect(context.contextAsOf).toBe(result.body.data.contextAsOf);
    expect(JSON.stringify(context)).not.toContain("seed");
    mock.mockResolvedValueOnce(new Response("private error", { status: 401 }));
    const failure = await post({ message: "Hi" }).expect(503);
    expect(failure.body.code).toBe("AI_UNAVAILABLE");
    expect(failure.text).not.toContain("private error");
  },
);
