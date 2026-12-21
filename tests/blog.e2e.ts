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
