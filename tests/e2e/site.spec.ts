import { test, expect } from "@playwright/test";
test.use({
  baseURL: process.env.E2E_ORIGIN ?? "http://localhost:5173",
  launchOptions: { executablePath: process.env.CHROMIUM },
});
test("simulated cricket on desktop and mobile", async ({ page }) => {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page
        .locator("header > div")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    if (width < 820) {
      const menu = page.getByRole("button", { name: "Menu", exact: true });
      await menu.click();
      await expect(
        page.getByRole("navigation", { name: "Mobile navigation" }),
      ).toBeVisible();
      await menu.press("Escape");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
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
      await page.locator("main nav a").getByText(view, { exact: true }).click();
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
  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(process.env.ADMIN_EMAIL!);
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByText("Continue").click();
  await expect(page.getByText("Operations · dashboard")).toBeVisible();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/admin/simulation");
    await expect(page.getByText("Operations · simulation")).toBeVisible();
    await page.screenshot({ path: "test-results/admin-" + width + ".png" });
  }
  await page.getByText("Sign out").click();
  await expect(page.getByText("Sign In")).toBeVisible();
  await page.goto("/register");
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
      await page.goto("/register");
      await page.getByPlaceholder("Full name").fill("Fan " + j);
      await page
        .getByPlaceholder("Email")
        .fill(crypto.randomUUID() + "@example.org");
      await page
        .getByPlaceholder("Password · 10+ characters")
        .fill(crypto.randomUUID());
      await page.getByText("Continue").click();
      await expect(page.getByText("Saved matches")).toBeVisible();
      await page.goto("/chat");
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
test("account settings, favourite players, global search and access controls", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByPlaceholder("Full name").fill("Fan Verification");
  await page
    .getByPlaceholder("Email")
    .fill(crypto.randomUUID() + "@example.org");
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(crypto.randomUUID());
  await page.getByText("Continue").click();
  await expect(page.getByText("Saved matches")).toBeVisible();
  await page.goto("/players");
  await page.getByRole("button", { name: "Add favourite" }).first().click();
  await expect(page.getByText("Remove favourite")).toBeVisible();
  await page.goto("/fan/favourite-players");
  await expect(page.getByText("Remove favourite")).toBeVisible();
  await page.goto("/fan/settings");
  await page.getByPlaceholder("About me").fill("Following the series");
  await page.getByText("Save settings").click();
  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(page.getByPlaceholder("About me")).toHaveValue(
    "Following the series",
  );
  await page.goto("/admin/settings");
  await expect(page.getByText(/Administrator access required/)).toBeVisible();
  await page.goto("/search");
  await page.getByRole("searchbox").fill("Mumbai Waves");
  await expect(
    page.getByRole("link", { name: "Mumbai Waves", exact: true }),
  ).toBeVisible();
});
test("admin tools open and fixture setup loads valid squad options", async ({
  page,
}) => {
  test.skip(!process.env.ADMIN_EMAIL);
  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(process.env.ADMIN_EMAIL!);
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByText("Continue").click();
  await expect(page.getByText("Operations · dashboard")).toBeVisible();
  for (const pageName of [
    "players",
    "venues",
    "series",
    "settings",
    "moderation",
    "analytics",
    "news",
    "predictions",
    "users",
    "matches",
  ]) {
    await page.locator("main nav").getByText(pageName, { exact: true }).click();
    await expect(page.getByText("Operations · " + pageName)).toBeVisible();
  }
  await page.locator("summary").first().click();
  await expect(
    page.getByRole("button", { name: "Save playing XIs" }).first(),
  ).toBeEnabled();
});
test("admin starts a one-over match and a separate fan sees their prediction settle", async ({
  page,
  browser,
}) => {
  test.skip(!process.env.ADMIN_EMAIL);
  test.setTimeout(100000);
  const fan = await browser.newPage();
  await fan.goto("/register");
  await fan.getByPlaceholder("Full name").fill("Match Fan");
  await fan
    .getByPlaceholder("Email")
    .fill(crypto.randomUUID() + "@example.org");
  await fan
    .getByPlaceholder("Password · 10+ characters")
    .fill(crypto.randomUUID());
  await fan.getByText("Continue").click();
  await expect(fan.getByText("Saved matches")).toBeVisible();
  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(process.env.ADMIN_EMAIL!);
  await page
    .getByPlaceholder("Password · 10+ characters")
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByText("Continue").click();
  await expect(page.getByText("Operations · dashboard")).toBeVisible();
  await page.goto("/admin/matches");
  const venue = "Test " + crypto.randomUUID().slice(0, 8);
  await page.locator('select[name="b"]').selectOption({ index: 1 });
  await page.getByPlaceholder("Venue").fill(venue);
  await page.locator("input[name=scheduled]:visible").fill("2030-06-10T16:00");
  await page.locator("input[name=oversPerInnings]").fill("1");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  const fixture = page.locator("article").filter({ hasText: venue });
  await expect(fixture).toHaveCount(1);
  const href = await fixture.locator("a.card").getAttribute("href");
  await fan.goto(href!.replace("/live", "/prediction"));
  await expect(fan.getByText("No open question")).toBeVisible();
  await fixture.getByRole("button", { name: "start", exact: true }).click();
  await fan.getByRole("button", { name: "6–9" }).click();
  await expect(fan.getByText("Your call · 6–9")).toBeVisible();
  await fixture.getByRole("button", { name: "10×", exact: true }).click();
  await expect(fixture.getByText("next-innings")).toBeVisible({
    timeout: 40000,
  });
  await fan.goto("/fan/notifications");
  await expect(fan.getByText(/Prediction ·/)).toBeVisible();
  await fixture.getByText("next-innings").click();
  await expect(fixture.getByText(/COMPLETED/)).toBeVisible({ timeout: 40000 });
  await fan.close();
});

test("Ask AI handles retry, minimize and clear on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  let count = 0;
  await page.route("**/api/v1/ai/chat", (route) =>
    route.fulfill(
      ++count === 1
        ? { status: 503, json: { code: "AI_UNAVAILABLE" } }
        : {
            json: {
              data: {
                answer: "Rate example",
                contextAsOf: new Date().toISOString(),
              },
            },
          },
    ),
  );
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Ask AI").click();
  await button("How is required run rate calculated?").click();
  await button("Retry").click();
  await expect(page.getByText("Rate example")).toBeVisible();
  await button("Minimize").click();
  await button("Ask AI").click();
  await expect(page.getByText("Rate example")).toBeVisible();
  await button("Close and clear chat").click();
  await button("Ask AI").click();
  await expect(page.getByText("Rate example")).toHaveCount(0);
});
