import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
for (const width of [375, 820, 1440]) {
  test("Install, examples and theme at " + width, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("header")).toHaveCSS("position", "relative");
    const install = page.locator("#install");
    await expect(install).toBeInViewport();
    await expect(page.locator("dialog")).toHaveCount(0);
    await install.getByText("macOS & Linux").click();
    await install.getByRole("button", { name: "Copy code" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "curl -fsSL https://lumenjs.org/install.sh | bash",
    );
    await install.getByText("Windows", { exact: true }).click();
    await install.getByRole("button", { name: "Copy code" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'powershell -NoProfile -c "irm https://lumenjs.org/install.ps1 | iex"',
    );
    await page.getByRole("button", { name: "Use dark theme" }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: "Use light theme" })).toBeVisible();
    if (width < 800) await page.getByLabel("Toggle navigation").click();
    await page.getByText("Examples", { exact: true }).click();
    await expect(page.locator("#examples .hljs-keyword").first()).toBeVisible();
    await page.getByText("Timers").click();
    await expect(page.locator("#examples pre")).toContainText("queueMicrotask");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
for (const [platform, script] of [
  ["macOS & Linux", "install.sh"],
  ["Windows", "install.ps1"],
]) {
  test("the hero links directly to " + script, async ({ page, request }) => {
    await page.goto("/");
    await page.getByRole("button", { name: platform, exact: true }).click();
    const link = page.getByRole("link", { name: "View install script" });
    await expect(link).toHaveAttribute("href", "/" + script);
    const response = await request.get("/" + script);
    expect(response.status()).toBe(200);
    expect(await response.text()).toBe(readFileSync("public/" + script, "utf8"));
  });
}
