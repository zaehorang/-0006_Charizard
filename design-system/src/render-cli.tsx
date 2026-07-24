import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { assertReviewedDeck } from "./deck-contract";
import { renderDeck } from "./renderDeck";

function shell(slides: string, css: string, title: string): string {
  const safeTitle = title.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char] ?? char);
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle}</title>
<style>${css}
html,body{height:100%}
body{display:flex;align-items:center;justify-content:center;overflow:hidden;background:#151515}
.stage{width:1280px;height:720px;transform:scale(var(--fit,1));transform-origin:center}
.deck{position:relative;width:1280px;height:720px;box-shadow:var(--shadow-slide)}
.deck>.slide{display:none}
.deck>.slide.active{display:block}
.deck>.slide--cover.active,.deck>.slide--divider.active,.deck>.slide--statement.active{display:flex}
.cover__headline{white-space:pre-line}
.progress{position:absolute;top:0;left:0;z-index:20;height:5px;background:var(--color-brand)}
@media print{
  @page{size:1280px 720px;margin:0}
  body{display:block;overflow:visible;background:#fff}
  .stage{width:1280px;height:auto;transform:none}
  .deck{height:auto;box-shadow:none}
  .progress{display:none}
  .deck>.slide{position:relative;display:block!important;page-break-after:always}
  .deck>.slide--cover,.deck>.slide--divider,.deck>.slide--statement{display:flex!important}
}
</style></head><body>
<div class="stage"><main class="deck"><div class="progress"></div>${slides}</main></div>
<script>
const slides=[...document.querySelectorAll('.deck>.slide')];let index=0;
const progress=document.querySelector('.progress');
function fit(){document.documentElement.style.setProperty('--fit',Math.min(innerWidth/1280,innerHeight/720))}
function show(next){index=Math.max(0,Math.min(slides.length-1,next));slides.forEach((s,i)=>s.classList.toggle('active',i===index));progress.style.width=((index+1)/slides.length*100)+'%'}
addEventListener('resize',fit);addEventListener('keydown',event=>{if(['ArrowRight','ArrowDown',' ','PageDown'].includes(event.key)){show(index+1);event.preventDefault()}if(['ArrowLeft','ArrowUp','PageUp'].includes(event.key)){show(index-1);event.preventDefault()}});
document.querySelector('.deck').addEventListener('click',event=>{const box=event.currentTarget.getBoundingClientRect();show(index+((event.clientX-box.left)/box.width>.35?1:-1))});
fit();show(0);
</script></body></html>`;
}

function notesMarkdown(deck: import("./deck-contract").ReviewedDeck): string {
  const sections = deck.slides
    .sort((a, b) => a.order - b.order)
    .map((slide) => [
      `## ${slide.order}. ${slide.headline}`,
      "",
      ...slide.speaker_notes.map((note) => `- ${note.text} <!-- ${note.source_claim_ids.join(",")} -->`)
    ].join("\n"));
  return [`# ${deck.metadata.title} — 발표자 노트`, "", ...sections].join("\n\n");
}

const [, , inputArg, outputArg] = process.argv;
if (!inputArg || !outputArg) {
  throw new Error("사용법: npm run render:deck -- <reviewed-deck.json> <output-directory>");
}

const inputPath = resolve(inputArg);
const outputDir = resolve(outputArg);
const raw = JSON.parse(readFileSync(inputPath, "utf8")) as unknown;
assertReviewedDeck(raw);

const slides = renderToStaticMarkup(<>{renderDeck(raw)}</>);
const css = [
  readFileSync(resolve(process.cwd(), "src/styles/tokens.css"), "utf8"),
  readFileSync(resolve(process.cwd(), "src/styles/components.css"), "utf8").replace('@import "./tokens.css";', "")
].join("\n");

mkdirSync(outputDir, { recursive: true });
writeFileSync(resolve(outputDir, "index.html"), shell(slides, css, raw.metadata.title), "utf8");
writeFileSync(resolve(outputDir, "notes.md"), notesMarkdown(raw), "utf8");
writeFileSync(resolve(outputDir, "render-report.json"), JSON.stringify({
  schema_version: "1.0",
  status: "pass",
  slide_count: raw.slides.length + 2,
  errors: []
}, null, 2), "utf8");

process.stdout.write(JSON.stringify({
  html: resolve(outputDir, "index.html"),
  notes: resolve(outputDir, "notes.md"),
  report: resolve(outputDir, "render-report.json")
}));
