import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const [, , htmlArg, reportArg] = process.argv;
if (!htmlArg || !reportArg) {
  throw new Error("사용법: npm run qa:deck -- <index.html> <render-report.json>");
}

const htmlPath = resolve(htmlArg);
const reportPath = resolve(reportArg);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(pathToFileURL(htmlPath).href);

const slides = await page.locator(".deck > .slide").evaluateAll((elements) =>
  elements.map((element, index) => {
    const node = element;
    const previous = node.getAttribute("style");
    node.style.display = node.classList.contains("slide--cover")
      || node.classList.contains("slide--divider")
      || node.classList.contains("slide--statement") ? "flex" : "block";
    const isSystem = index === 0 || index === elements.length - 1;
    const result = {
      index: index + 1,
      component: node.getAttribute("data-component") || "unknown",
      overflowX: node.scrollWidth > node.clientWidth,
      overflowY: node.scrollHeight > node.clientHeight,
      evidenceCount: node.querySelectorAll(".source-item").length,
      emptyBody: !isSystem
        && !node.classList.contains("slide--statement")
        && !node.classList.contains("slide--divider")
        && node.querySelectorAll(".source-item, table tbody tr").length === 0
    };
    if (previous == null) node.removeAttribute("style");
    else node.setAttribute("style", previous);
    return result;
  })
);

await browser.close();

const errors = slides.flatMap((slide) => [
  ...(slide.overflowX ? [`슬라이드 ${slide.index}(${slide.component}): 가로 오버플로`] : []),
  ...(slide.overflowY ? [`슬라이드 ${slide.index}(${slide.component}): 세로 오버플로`] : []),
  ...(slide.emptyBody ? [`슬라이드 ${slide.index}(${slide.component}): 화면 근거 없음`] : [])
]);

const report = {
  schema_version: "1.0",
  status: errors.length ? "fail" : "pass",
  slide_count: slides.length,
  errors,
  slides
};
writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
process.stdout.write(JSON.stringify(report));
if (errors.length) process.exitCode = 1;
