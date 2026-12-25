import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 120000,
  workers: 1,
  use: { baseURL: "http://localhost:3107", channel: "msedge" },
  webServer: {
    command: "npm run start -- -p 3107 -H 127.0.0.1",
    url: "http://localhost:3107",
    timeout: 120000,
  },
});
