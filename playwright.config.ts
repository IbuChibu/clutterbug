import { defineConfig } from "@playwright/test";

const live = process.env["CLUTTERBUG_LIVE"] === "1";
const local = "http://127.0.0.1:4782";

export default defineConfig({
  testDir: "./e2e",
  testMatch: live ? "release.spec.ts" : "local.spec.ts",
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: "list",
  updateSnapshots: "none",
  use: {
    actionTimeout: 15000,
    baseURL: live ? "https://clutterbug.onrender.com" : local,
    locale: "en-GB",
    timezoneId: "Europe/London",
    launchOptions: {
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
  },
  webServer: live
    ? []
    : {
        command: "npm start",
        url: local,
        env: { HOST: "127.0.0.1", PORT: "4782", GEMINI_API_KEY: "" },
      },
});
