import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";

const distDir = path.resolve("dist");
const indexPath = path.join(distDir, "index.html");

async function openBuiltDeck(page: Page, query = "") {
  const html = fs.readFileSync(indexPath, "utf8");
  const scriptRef = html.match(/src="([^"]+\.js)"/)?.[1];
  const styleRef = html.match(/href="([^"]+\.css)"/)?.[1];
  if (!scriptRef || !styleRef) throw new Error("Vite asset references were not found");

  await page.goto(`${pathToFileURL(indexPath).toString()}${query}`);
  await page.addStyleTag({ content: fs.readFileSync(path.resolve(distDir, styleRef), "utf8") });
  await page.addScriptTag({
    content: fs.readFileSync(path.resolve(distDir, scriptRef), "utf8"),
    type: "module"
  });
}

test("all catalog examples fit the 1280x720 slide frame", async ({ page }) => {
  await openBuiltDeck(page);
  const slides = page.locator(".slide");
  await expect(slides).toHaveCount(12);

  for (let index = 0; index < 12; index += 1) {
    const dimensions = await slides.nth(index).evaluate((element) => ({
      clientWidth: element.clientWidth,
      clientHeight: element.clientHeight,
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight
    }));
    expect(dimensions.clientWidth).toBe(1280);
    expect(dimensions.clientHeight).toBe(720);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    expect(dimensions.scrollHeight).toBeLessThanOrEqual(dimensions.clientHeight);
  }
});

test("chart examples render exactly one canvas", async ({ page }) => {
  await openBuiltDeck(page);
  await expect(page.locator('[data-component="ChartFocus"] canvas')).toHaveCount(1);
});

test("over-capacity content becomes an explicit error", async ({ page }) => {
  await openBuiltDeck(page, "?overflow=1");
  await expect(page.locator("[data-overflow-error]")).toBeVisible();
  await expect(page.locator("[data-overflow-error]")).toContainText("BulletList");
  await expect(page.locator(".slide")).toHaveCount(0);
});
