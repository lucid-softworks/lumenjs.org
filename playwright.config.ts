import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.e2e.ts",
  use: {
    baseURL: "http://localhost:4178",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: { command: "pnpm preview --port 4178 --strictPort", url: "http://localhost:4178" },
});
