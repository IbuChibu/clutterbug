import { expect, test, type Page } from "@playwright/test";
import manifest from "../package.json" with { type: "json" };

const { version } = manifest;

async function upload(page: Page, room: string, side: "before" | "after") {
  const chooser = page.waitForEvent("filechooser");
  await page.getByText("Upload photo", { exact: true }).click();
  await (await chooser).setFiles(`public/samples/${room}-${side}.jpg`);
}

async function inspect(page: Page, action: string) {
  const response = page.waitForResponse((r) => r.request().method() === "POST", { timeout: 90000 });
  await page.getByRole("button", { name: action }).click();
  const result = await response;
  expect(result.status()).toBe(200);
  expect(result.headers()["x-clutterbug-version"]).toBe(version);
  expect(result.headers()["x-request-id"]).toBeTruthy();
  expect(result.headers()["cache-control"]).toContain("no-store");
}

test("two consecutive live Gemini missions on Render", async ({ page, baseURL }) => {
  test.setTimeout(360000);
  const external = new Set<string>();
  let errors = 0;
  page.on("pageerror", () => errors++);
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["http:", "https:"].includes(url.protocol) && url.origin !== baseURL)
      external.add(url.origin);
  });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const tab = (name: string) => page.getByRole("navigation").getByRole("link", { name });
  let total = 225;
  let lastAward = 0;
  let entries = 2;
  for (const [room, width, height] of [
    ["bedroom", 390, 844],
    ["kitchen", 1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    const home = await page.goto("/?demo=true", { timeout: 90000 });
    expect(home?.headers()["x-clutterbug-version"]).toBe(version);
    await button("Enter Clutterbug").click();
    await expect(page.getByText(`${total} XP`, { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Start Mission" }).click();
    await button("Start mission").click();
    await upload(page, room, "before");
    await expect(page.getByText("Google Gemini checks photos on request")).toBeVisible();
    await inspect(page, "Analyse space");
    await expect(button("Start timer")).toBeVisible();
    await expect(page.getByText(/previously analysed/i)).toHaveCount(0);
    const mission = await page.getByRole("heading", { level: 1 }).textContent();
    const maxXP = parseInt(await page.getByLabel("Mission summary").getByText(/XP/).innerText());
    await button("Start timer").click();
    const timer = page.getByRole("timer");
    await expect(timer).toBeVisible();
    await expect(timer).not.toHaveText(await timer.innerText());
    await page.getByRole("checkbox").click();
    await expect(page.getByText(/1\/\d+ steps done/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/1\/\d+ steps done/)).toBeVisible();
    await button("Finish tidying").click();
    await upload(page, room, "after");
    await inspect(page, "Score transformation");
    await button("See my score").or(button("Finish quest")).first().waitFor();
    if (await button("See my score").isVisible()) await button("See my score").click();
    await expect(button("Finish quest")).toBeVisible();
    await expect(page.getByText(/previously analysed/i)).toHaveCount(0);
    const improvement = parseInt(
      await page.getByRole("heading", { name: /% less clutter/ }).innerText(),
    );
    expect(improvement).toBeGreaterThan(0);
    expect(improvement).toBeLessThanOrEqual(100);
    await expect(page.getByLabel(/[1-5] out of 5 stars/)).toBeVisible();
    lastAward = parseInt(await page.getByText(/^\+\d+ XP$/).innerText());
    expect(lastAward).toBeGreaterThan(0);
    expect(lastAward).toBeLessThanOrEqual(maxXP);
    total += lastAward;
    entries++;
    await button("Finish quest").click();
    await tab("Bug Dex").click();
    await expect(page.getByRole("button", { name: /Entry 007, Busy Bee/ })).toBeVisible();
    await tab("Tidy Album").click();
    await expect(page.getByRole("article")).toHaveCount(entries);
    await page.reload();
    const latest = page.getByRole("article").first();
    await expect(latest.getByRole("heading")).toHaveText(mission ?? "");
    await expect(latest.getByText(`+${lastAward} XP`)).toBeVisible();
    for (const alt of ["Before tidying", "After tidying"]) {
      await latest
        .getByAltText(alt, { exact: true })
        .evaluate((img: HTMLImageElement) => img.decode());
    }
    await latest.getByRole("button", { name: "Show before photo" }).click();
    await expect(latest.getByRole("button", { name: "Show after photo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await tab("Home").click();
    await expect(page.getByText(`${total} XP`, { exact: true })).toBeVisible();
    console.log(
      `${room}: ${improvement}% improvement, ${lastAward}/${maxXP} XP, ${total} cumulative XP`,
    );
  }

  // Confirm the preview against the remaining game in this disposable browser.
  await tab("Tidy Album").click();
  await page.getByRole("article").first().getByRole("heading").getByRole("button").click();
  await button("Delete mission & photos").click();
  await expect(page.getByText(`${total} → ${total - lastAward} XP`)).toBeVisible();
  await button("Keep this memory").click();
  await button("Delete mission & photos").click();
  await button("Delete permanently").click();
  await expect(page.getByRole("article")).toHaveCount(entries - 1);
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(entries - 1);
  await tab("Home").click();
  await expect(page.getByText(`${total - lastAward} XP`, { exact: true })).toBeVisible();
  expect([...external]).toEqual([]);
  expect(errors).toBe(0);
});
