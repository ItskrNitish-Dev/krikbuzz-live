import { test, expect } from "@playwright/test";
test.use({ launchOptions: { executablePath: process.env.CHROMIUM } });
test("simulated cricket on desktop and mobile", async ({ page }) => {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("http://localhost:5173/");
    await expect(page.locator("h1")).toBeVisible();
    await page.screenshot({ path: "test-results/home-" + width + ".png" });
    await page.locator(".track .card").first().click();
    await expect(page.locator("h2").last()).toHaveText("Ball by ball");
    await page.screenshot({ path: "test-results/match-" + width + ".png" });
    for (const view of [
      "overview",
      "scorecard",
      "live",
      "squads",
      "stats",
      "highlights",
      "commentary",
      "prediction",
    ]) {
      await page.locator("nav a").getByText(view, { exact: true }).click();
      await expect(page.locator("section").first()).toBeVisible();
    }
    await page.getByLabel("Theme").click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("authenticated dashboards", async ({ page }) => {
  test.skip(!process.env.ADMIN_EMAIL);
  await page.goto("http://localhost:5173/login");
  await page.getByPlaceholder("Email").fill(process.env.ADMIN_EMAIL!);
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByText("Continue").click();
  await expect(page.getByText("Operations · dashboard")).toBeVisible();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("http://localhost:5173/admin/simulation");
    await expect(page.getByText("Operations · simulation")).toBeVisible();
    await page.screenshot({ path: "test-results/admin-" + width + ".png" });
  }
  await page.getByText("Sign out").click();
  await expect(page.getByText("Sign In")).toBeVisible();
  await page.goto("http://localhost:5173/register");
  await page.getByPlaceholder("Full name").fill("Demo Fan");
  await page
    .getByPlaceholder("Email")
    .fill(crypto.randomUUID() + "@example.org");
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(crypto.randomUUID());
  await page.getByText("Continue").click();
  await expect(page.getByText("Saved matches")).toBeVisible();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.screenshot({ path: "test-results/fan-" + width + ".png" });
  }
});
test("two independent fans exchange a room message", async ({ browser }) => {
  const tabs = await Promise.all([browser.newPage(), browser.newPage()]);
  await Promise.all(
    tabs.map(async (page, j) => {
      await page.goto("http://localhost:5173/register");
      await page.getByPlaceholder("Full name").fill("Fan " + j);
      await page
        .getByPlaceholder("Email")
        .fill(crypto.randomUUID() + "@example.org");
      await page
        .getByPlaceholder("Password · 10+ characters")
        .fill(crypto.randomUUID());
      await page.getByText("Continue").click();
      await expect(page.getByText("Saved matches")).toBeVisible();
      await page.goto("http://localhost:5173/chat");
      await page.locator("section nav a").first().click();
      await expect(page.getByPlaceholder("Message")).toBeVisible();
    }),
  );
  const body = "Over watch " + crypto.randomUUID();
  await tabs[0].getByPlaceholder("Message").fill(body);
  await tabs[0].getByText("Send", { exact: true }).click();
  await expect(tabs[1].getByText(body, { exact: false })).toBeVisible();
  await Promise.all(tabs.map((page) => page.close()));
});
