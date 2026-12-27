import { readFileSync } from "node:fs";
import { test, expect } from "vitest";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path: string) => readFileSync(root + path, "utf8");
const railway = JSON.parse(read("railway.json"));
const dockerfile = read(railway.build.dockerfilePath);

test("Railway build does not require Docker mount support", () => {
  expect(railway.build.builder).toBe("DOCKERFILE");
  expect(dockerfile).not.toMatch(/--mount(?:=|\s)/i);
  expect(dockerfile).not.toContain("network_ca");
});

test("Railway runs the API stage and includes the hosted startup script", () => {
  const stage = dockerfile.split(/^FROM /m).at(-1)!;
  expect(stage).toMatch(/^server AS railway/m);
  expect(stage).toContain('CMD ["sh","scripts/start-hosted.sh"]');
  const start = read("scripts/start-hosted.sh");
  expect(start).toMatch(
    /npm run db[\s\S]+exec node --import tsx server\/src\/server.ts/,
  );
  expect(railway.deploy.healthcheckPath).toBe("/api/v1/health/ready");
});

import { resolveHosting, readEnvironment } from "./src/environment";
const host = {
  NODE_ENV: "production",
  RAILWAY_PUBLIC_DOMAIN: "demo.up.railway.app",
};
test("Railway refreshes stale origins and serves the bundled UI", () => {
  for (const vars of [
    {},
    { ORIGIN: "https://old.up.railway.app" },
    { SERVE_CLIENT: "true", ORIGIN: "http://old.invalid/path" },
  ])
    expect(resolveHosting({ ...host, ...vars })).toEqual({
      ORIGIN: "https://demo.up.railway.app",
      SERVE_CLIENT: "true",
    });
});
test("split and custom hosts use canonical HTTPS origins", () => {
  expect(
    resolveHosting({
      ...host,
      SERVE_CLIENT: "false",
      ORIGIN: "https://ui.vercel.app/",
    }),
  ).toEqual({ ORIGIN: "https://ui.vercel.app", SERVE_CLIENT: "false" });
  expect(resolveHosting({ ...host, PUBLIC_ORIGIN: "example.org" }).ORIGIN).toBe(
    "https://example.org",
  );
  expect(resolveHosting({ ORIGIN: "http://localhost:5173" }).ORIGIN).toBe(
    "http://localhost:5173",
  );
});
test("invalid deployment values are rejected without echoing credentials", () => {
  for (const ORIGIN of [
    "https://secret@example.org",
    "http://example.org",
    "https://example.org/path",
  ])
    expect(() =>
      resolveHosting({ ...host, SERVE_CLIENT: "false", ORIGIN }),
    ).toThrow(
      /^Invalid ORIGIN\. Use one HTTPS origin without a path or credentials\.$/,
    );
  expect(() =>
    readEnvironment({ ...host, JWT_SECRET: "private", DATABASE_URL: "bad" }),
  ).toThrow(/DATABASE_URL, JWT_SECRET\./);
});
