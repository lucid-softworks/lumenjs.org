import { expect, test } from "@playwright/test";

test("all docs routes load directly with valid internal links", async ({ page }) => {
  await page.goto("/docs");
  await expect(page.locator("#chapters a")).toHaveCount(13);
  const routes = await page
    .locator("#chapters a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  expect(routes).toHaveLength(13);
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(
      (await page.locator("[aria-current=page]").innerText()).trim(),
    );
    await expect(page.locator("main pre")).not.toHaveCount(0);
    const targets = await page
      .locator('main a[href^="/docs"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    for (const link of targets) expect(routes).toContain(link);
    expect(
      await page
        .locator('aside a[href^="#"]')
        .evaluateAll((links) => links.every((a) => document.getElementById(a.hash.slice(1)))),
    ).toBe(true);
  }
});
test("find, copy and navigate between guides", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("link", { name: "Read the docs" }).click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(page.getByRole("heading", { name: "Welcome to Lumen" })).toBeVisible();
  await page.locator("#article button").first().click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("lumenjs.org/install.sh");
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await input.fill("not-present-in-an-article");
  await expect(page.getByText("No matching pages.", { exact: false })).toBeVisible();
  await input.fill("HTTP server");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/docs\/http$/);
  await page.locator("aside").getByText("Test the routes").click();
  await expect(page).toHaveURL(/#test-the-routes$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Test the routes" })).toBeInViewport();
  await page.getByLabel("Adjacent pages").getByText("Fetch").click();
  await expect(page.locator("h1")).toHaveText("Fetch");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("HTTP server");
  await page.goto("/docs/not-a-page");
  await expect(page.getByText("Page not found")).toBeVisible();
});
test("browse guides on mobile in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/docs");
  await page.locator("[aria-controls=chapters]").click();
  await page.getByLabel("Documentation", { exact: true }).getByText("Embedding in Rust").click();
  await expect(page.locator("h1")).toHaveText("Embedding in Rust");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(16, 15, 18)");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("copy version-specific install commands", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/installation");
  for (const command of [
    'iex "& {$(irm https://lumenjs.org/install.ps1)} -Version 1.2.3"',
    "curl -fsSL https://lumenjs.org/install.sh | LUMEN_RELEASE=v1.2.3 bash",
  ]) {
    const block = page.locator("#article pre").filter({ hasText: command });
    await block.locator("..").getByRole("button").click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(command);
  }
});
