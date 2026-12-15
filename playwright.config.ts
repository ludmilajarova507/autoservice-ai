import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3110",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "node tests/start-e2e-server.mjs",
    url: "http://127.0.0.1:3110/api/content",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      DATABASE_URL: "",
      PGLITE_DATA_DIR: ".pglite-test",
      MOCK_AI: "true",
      MOCK_TELEGRAM: "true",
      ADMIN_PASSWORD: "e2e-admin-password",
      ADMIN_SESSION_SECRET: "e2e-session-secret-key",
      TELEGRAM_BOT_TOKEN: "123456:e2e-bot-token",
      TELEGRAM_ADMIN_CHAT_ID: "777888",
      TELEGRAM_MINI_APP_URL: "https://apeks.example.com",
      TELEGRAM_WEBHOOK_SECRET: "e2e-webhook-secret",
    },
  },
});
