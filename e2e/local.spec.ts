import { expect, test, type Page } from "@playwright/test";
import {
  DEMO_RECOVERY_EVALUATION,
  DEMO_RECOVERY_MISSION,
} from "../src/lib/clutterbug/demo-recovery";

test("demo desk earns one bug and keeps Busy Bee ready after reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?demo=true");
  await page.evaluate(
    (record) => {
      localStorage.setItem(
        "clutterbug-demo-save-v2",
        JSON.stringify({
          version: 2,
          mode: "demo",
          name: "Explorer",
          draft: null,
          missions: [record],
        }),
      );
    },
    {
      id: "desk",
      discoveryRules: "paced",
      completedAt: "2026-12-01T12:00:00Z",
      elapsedSeconds: 120,
      mission: DEMO_RECOVERY_MISSION,
      evaluation: DEMO_RECOVERY_EVALUATION,
      bugs: [7, 20],
    },
  );
  await page.goto("/bug-dex?demo=true");
  await expect(page.getByRole("button", { name: /Entry 002, Desk Beetle/ })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Entry 007, undiscovered/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Ready!");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Entry 003, undiscovered/ }).click();
  await expect(page.getByRole("dialog")).toContainText("1 / 2");
});

async function enter(page: Page) {
  const button = page.getByRole("button", { name: "Enter Clutterbug" });
  await expect(button).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.locator(".welcome-bug")).toHaveCSS("animation-name", "welcome-bug");
  await button.click();
}

test("welcome supports immediate keyboard entry and reduced motion in demo mode", async ({
  page,
}) => {
  await page.goto("/?demo=true");
  const enterButton = page.getByRole("button", { name: "Enter Clutterbug" });
  await enterButton.waitFor();
  await page.keyboard.press("Tab");
  await expect(enterButton).toBeFocused();
  await expect(enterButton).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(enterButton).toBeVisible();
  const welcome = page.locator(".welcome-screen");
  expect(await welcome.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("demo phone preview toggles the mobile frame", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/?demo=true");
  await enter(page);

  const toggle = page.getByRole("button", { name: "Show phone preview" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator(".phone-preview-mode")).toBeVisible();
  await expect(page.getByRole("button", { name: "Exit phone preview" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page.locator(".phone-preview-mode").evaluate((el) => el.getBoundingClientRect().width),
  ).toBeLessThan(450);

  await page.getByRole("button", { name: "Exit phone preview" }).click();
  await expect(page.locator(".phone-preview-mode")).toHaveCount(0);
});

test("returning player, camera, failed inspection, refresh and isolated resets", async ({
  page,
}) => {
  await page.goto("/");
  await enter(page);
  await expect(page.getByText("0 XP", { exact: true })).toBeVisible();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Edit player name").click();
  await page.getByLabel("Player name", { exact: true }).fill("Robin");
  await button("Save name").click();
  await expect(button("Edit player name")).toContainText("Robin");
  await page.reload();
  await enter(page);
  await expect(button("Edit player name")).toContainText("Robin");
  await page.getByRole("link", { name: "Start Mission" }).click();
  await button("Start mission").click();
  await page.getByText("Take before photo", { exact: true }).click();
  await expect(page.locator(".camera-visitor")).toHaveCount(2);
  await expect(page.getByText(/Desk Beetle & Paper Muncher/)).toBeVisible();
  await button("Zoom in").click();
  await expect(page.getByLabel("Camera zoom")).toHaveValue("1.5");
  await button("Show upcoming bugs").click();
  await expect(page.locator(".camera-visitor")).toHaveCount(0);
  await button("Show upcoming bugs").click();
  await button("Capture photo").click();
  const preview = page.getByAltText("Your space before tidying");
  const original = await preview.evaluate((img: HTMLImageElement) => img.src);
  await button("Retake").click();
  await button("Capture photo").click();
  await expect(preview).not.toHaveAttribute("src", original);
  const replacement = page.waitForEvent("filechooser");
  await button("Replace before photo").click();
  await (await replacement).setFiles("public/samples/bedroom-before.jpg");
  await expect(preview).toHaveJSProperty("naturalWidth", 547);
  await button("Analyse space").click();
  await expect(button("Retry analysis")).toBeVisible();
  await expect(page.getByText(/previously analysed/i)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Ready for inspection" })).toBeVisible();
  await expect(page.getByRole("img", { name: /before tidying/i })).toBeVisible();

  await page.goto("/missions?demo=true");
  await button("Start mission").click();
  await page
    .getByLabel("Upload mission photograph")
    .setInputFiles("public/samples/bedroom-before.jpg");
  await expect(button("Analyse space")).toBeVisible();
  await button("Local data settings").click();
  await button("Reset Demo").click();
  await enter(page);
  await expect(page.getByText("225 XP", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start Mission" })).toBeVisible();
  await button("Local data settings").click();
  await button("Exit Demo").click();
  await enter(page);
  await expect(button("Edit player name")).toContainText("Robin");
  await page.getByRole("link", { name: "Continue Mission" }).click();
  await expect(page.getByRole("img", { name: /before tidying/i })).toBeVisible();
  await button("Local data settings").click();
  await button("Clear Local Data").click();
  await enter(page);
  await expect(button("Edit player name")).not.toContainText("Robin");
  await expect(page.getByRole("link", { name: "Start Mission" })).toBeVisible();
  await page.goto("/tidy-album");
  await expect(page.getByText("Start your first mission")).toBeVisible();
  await page.goto("/tidy-album?demo=true");
  await expect(page.getByRole("article")).toHaveCount(2);
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1280, 600],
  [1440, 900],
] as const) {
  test(`before photo controls at ${width} × ${height}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.goto("/missions?demo=true");
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    await button("Start mission").click();
    await expect(page.getByText("STEP 1 OF 4")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: testInfo.outputPath("empty.png"), fullPage: true });
    await expect(button("Take before photo")).toBeInViewport({ ratio: 1 });
    const chooser = page.waitForEvent("filechooser");
    await button("Upload photo").click();
    await (await chooser).setFiles("public/samples/bedroom-before.jpg");
    await page
      .getByAltText("Your space before tidying")
      .evaluate((img: HTMLImageElement) => img.decode());
    await page.screenshot({ path: testInfo.outputPath("preview.png"), fullPage: true });
    await expect(button("Analyse space")).toBeInViewport({ ratio: 1 });
    await expect(button("Retake")).toBeVisible();
    await expect(page.getByText("Google Gemini checks photos on request")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

for (const [name, width, height, path] of [
  ["phone", 390, 844, "/"],
  ["tablet", 768, 1024, "/tidy-album?demo=true"],
  ["desktop", 1440, 900, "/bug-dex?demo=true"],
  ["short", 1280, 600, "/missions"],
] as const) {
  test(`${name} layout at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    if (name === "short") {
      await page.getByRole("button", { name: "Start mission" }).click();
      await expect(page.getByText("Show us the space")).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    if (name === "tablet") await expect(page.getByRole("article")).toHaveCount(2);
    if (name === "desktop")
      await expect(page.getByText("Lady Tidy", { exact: true }).first()).toBeVisible();
    if (name === "phone") await expect(page.getByText("Enter Clutterbug")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode()));
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(page).toHaveScreenshot(`${name}.png`, {
      animations: "disabled",
      fullPage: name === "short",
    });
  });
}
