import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "vite --bypass-lock --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
  },
});
