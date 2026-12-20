import { expect, test } from "@playwright/test";

const background = { light: "rgb(255, 251, 244)", dark: "rgb(16, 15, 18)" };
for (const system of ["light", "dark"] as const) {
  const opposite = system === "dark" ? "light" : "dark";
  test(`first paint follows ${system} mode and respects a saved override before React loads`, async ({
    page,
  }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.emulateMedia({ colorScheme: system });
    for (const saved of [null, opposite]) {
      if (saved) await page.evaluate((theme) => localStorage.setItem("theme", theme), saved);
      for (const path of ["/", "/docs/http"]) {
        await page.goto(path);
        const mode = saved ?? system;
        await expect(page.locator("body")).toHaveCSS("background-color", background[mode]);
        await expect(
          page.getByRole("button", {
            name: mode === "dark" ? "Use light theme" : "Use dark theme",
          }),
        ).toBeVisible();
        if (path === "/")
          await expect(page.locator("html")).toHaveCSS(
            "--art",
            new RegExp(mode === "dark" ? "dusk" : "dawn"),
          );
      }
    }
  });
}
test("theme follows system changes and remains switchable with storage blocked", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("body")).toHaveCSS("background-color", background.dark);
  await page.getByRole("button", { name: "Use light theme" }).click();
  await expect(page.locator("body")).toHaveCSS("background-color", background.light);
});
