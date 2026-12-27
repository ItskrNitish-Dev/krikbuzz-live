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
