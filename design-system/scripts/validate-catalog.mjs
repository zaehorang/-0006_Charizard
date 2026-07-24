import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));
const tokens = JSON.parse(fs.readFileSync(path.join(root, "tokens.json"), "utf8"));
const patterns = JSON.parse(fs.readFileSync(path.join(root, "analysis/patterns.json"), "utf8"));

const errors = [];
if (!Array.isArray(catalog.components) || catalog.components.length > 12) {
  errors.push("catalog.components must contain at most 12 entries");
}

const names = new Set();
for (const component of catalog.components ?? []) {
  for (const field of ["name", "category", "when", "not_when", "capacity", "props", "example"]) {
    if (component[field] == null) errors.push(`${component.name ?? "unknown"}: missing ${field}`);
  }
  if (component.overflow_behavior !== "error") {
    errors.push(`${component.name}: overflow_behavior must be error`);
  }
  if (names.has(component.name)) errors.push(`${component.name}: duplicate component name`);
  names.add(component.name);
}

if (
  !Array.isArray(catalog.selection_priority) ||
  catalog.selection_priority.length !== names.size ||
  catalog.selection_priority.some((name) => !names.has(name))
) {
  errors.push("selection_priority must contain every component exactly once");
}
if (tokens.slide?.width !== 1280 || tokens.slide?.height !== 720) {
  errors.push("tokens.slide must be 1280x720");
}
if (!Array.isArray(patterns.patterns) || patterns.patterns.length > 12 || !patterns.coverage) {
  errors.push("patterns analysis is incomplete");
}
const classified = patterns.patterns?.flatMap((pattern) => pattern.slide_indices) ?? [];
const expected = Array.from({ length: patterns.source?.slide_count ?? 0 }, (_, index) => index + 1);
if (
  classified.length !== new Set(classified).size ||
  expected.some((index) => !classified.includes(index) && !patterns.unclassified_indices.includes(index))
) {
  errors.push("every source slide must be classified or explicitly unclassified exactly once");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`validated ${catalog.components.length} components, ${patterns.patterns.length} patterns`);
