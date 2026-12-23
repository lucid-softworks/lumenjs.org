import { expect, test } from "@playwright/test";

test.describe("Prerendered pages", () => {
  test.use({ javaScriptEnabled: false });
  test("all public pages have content and a distinct social card without JS", async ({
    page,
    request,
  }) => {
    await page.goto("/docs");
    const links = await page
      .locator("#chapters a")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
    expect(links).toHaveLength(13);
    await page.goto("/blog");
    const articles = await page
      .locator("article h2 a")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
    expect(articles.length).toBeGreaterThanOrEqual(6);
    links.push("/blog", ...articles);
    const images = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of ["/", ...links]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
      if (path !== "/blog") await expect(page.locator("main pre").first()).toBeVisible();
      const meta = async (key: string) => {
        const element = page.locator(`meta[property="${key}"],meta[name="${key}"]`);
        await expect(element).toHaveCount(1);
        const value = await element.getAttribute("content");
        expect(value).toBeTruthy();
        return value!;
      };
      const url = "https://lumenjs.org" + path;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
      expect(await meta("og:url")).toBe(url);
      const title = await meta("og:title");
      const description = await meta("og:description");
      const image = await meta("og:image");
      expect(title).toBe(await page.title());
      expect(description).toBe(await meta("description"));
      expect(await meta("twitter:card")).toBe("summary_large_image");
      expect(await meta("twitter:title")).toBe(title);
      expect(await meta("twitter:description")).toBe(description);
      expect(await meta("twitter:image")).toBe(image);
      expect(await meta("og:image:alt")).toBe(title);
      expect(await meta("og:image:width")).toBe("1200");
      expect(await meta("og:image:height")).toBe("630");
      const card =
        path === "/"
          ? "/home"
          : path === "/docs"
            ? "/docs/overview"
            : path === "/blog"
              ? "/blog/index"
              : path;
      expect(image).toBe("https://lumenjs.org/og" + card + ".png");
      const asset = await request.get(new URL(image).pathname);
      expect(asset.headers()["content-type"]).toContain("image/png");
      const body = await asset.body();
      expect(body.readUInt32BE(16)).toBe(1200);
      expect(body.readUInt32BE(20)).toBe(630);
      images.add(image);
      titles.add(title);
      descriptions.add(description);
    }
    for (const values of [images, titles, descriptions]) expect(values.size).toBe(links.length + 1);
  });
});

test("React hydrates the homepage and a guide without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of ["/", "/docs/http"]) {
    await page.goto(path);
    await page.getByRole("button", { name: /Use (dark|light) theme/ }).click();
    if (path === "/") await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    else await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  }
  expect(errors).toEqual([]);
});

test.describe("Windows visitors", () => {
  test.use({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" });
  test("homepage switches to the PowerShell installer after hydration", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Windows" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#install")).toContainText("lumenjs.org/install.ps1");
    await page.getByRole("button", { name: "macOS & Linux" }).click();
    await expect(page.locator("#install pre")).toContainText("lumenjs.org/install.sh");
  });
});
