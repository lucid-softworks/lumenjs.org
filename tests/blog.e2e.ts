import { expect, test } from "@playwright/test";

test("read an engine post from the mobile menu and return to the blog", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByLabel("Toggle navigation").click();
  await page.getByRole("link", { name: "Blog" }).click();
  await page.getByRole("link", { name: /three execution tiers/ }).click();
  await expect(page.locator("article pre").first()).toContainText("point.x");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("One property read");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.getByRole("link", { name: "All posts" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("article").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("jump to Deno support and follow the package manager link", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/blog/bun");
  await page.locator("summary", { hasText: "In this article" }).click();
  await page
    .getByRole("navigation", { name: "Article sections" })
    .getByText("Where Deno fits")
    .click();
  await expect(page.locator("#where-deno-fits")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole("link", { name: "Lumen’s package manager", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Inside Lumen’s package manager");
});

test("desktop posts give prose and code more room alongside section links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/blog/bun/");
  const prose = page.locator(".prose");
  const sections = page.getByRole("navigation", { name: "Article sections" });
  await expect(sections).toBeVisible();
  expect(await prose.evaluate((el) => el.clientWidth)).toBeGreaterThan(850);
  expect(
    await prose
      .locator("pre")
      .first()
      .evaluate((el) => el.clientWidth),
  ).toBeGreaterThan(800);
  await sections.getByText("Where Deno fits").click();
  await expect(page.locator("#where-deno-fits")).toBeInViewport();
  await expect(sections).toBeInViewport();
});
