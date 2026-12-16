import { expect, test, type Page } from "@playwright/test";

async function enter(page: Page) {
  const button = page.getByRole("button", { name: "Enter Clutterbug" });
  await expect(button).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.locator(".welcome-bug")).toHaveCSS("animation-name", "welcome-bug");
  await button.click();
}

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
  await button("Capture photo").click();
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
