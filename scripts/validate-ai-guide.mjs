import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import ts from "typescript";

const require = createRequire(import.meta.url);
const Module = require("node:module");
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith("@/")) request = resolve("src", request.slice(2));
  return originalResolve.call(this, request, parent, isMain, options);
};
require.extensions[".ts"] = (module, filename) => {
  const source = readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};

const {
  parseDiagram,
} = require("../src/components/ui/components/diagram/parser/parseDiagram.ts");
const {
  extendedKinds,
} = require("../src/components/ui/components/charts/internal/chartModels.ts");
const { examples } = require("../src/features/studio/examples.ts");
const { loadDocs } = require("../src/features/docs/content.ts");
const guide = readFileSync("public/llms-full.txt", "utf8").replace(
  /\r\n/g,
  "\n",
);
const expected = new Set([
  "flowchart",
  "dfd",
  "sequence",
  "class",
  "state",
  "activity",
  "usecase",
  "er",
  "deployment",
  "mindmap",
  "gantt",
  "pie",
  "xy",
  ...extendedKinds,
]);
const actual = new Set();
const dfdLevels = new Set();
let guideCount = 0;
let outer = null;
let source = null;
for (const line of guide.split("\n")) {
  if (source !== null) {
    if (line === "```") {
      const model = parseDiagram(source.join("\n"));
      actual.add(model.kind);
      if (model.kind === "dfd") dfdLevels.add(model.level);
      guideCount++;
      source = null;
    } else {
      source.push(line);
    }
    continue;
  }
  if (outer) {
    if (line === outer) outer = null;
    continue;
  }
  if (line === "```diagram") {
    source = [];
    continue;
  }
  const fence = /^((?:`{3,}|~{3,}))[^\s]*.*$/.exec(line);
  if (fence) outer = fence[1];
}
assert.equal(source, null, "Unclosed diagram fence");
assert.equal(outer, null, "Unclosed other fence");
assert.deepEqual(actual, expected, "Guide must cover every current family");
assert.deepEqual(
  dfdLevels,
  new Set([0, 1, 2]),
  "Guide must demonstrate DFD levels",
);
for (const preset of examples) parseDiagram(preset.source);
const docPages = await loadDocs();
let docCount = 0;
for (const page of docPages) {
  for (const section of page.sections) {
    if (section.example) {
      parseDiagram(section.example);
      docCount++;
    }
  }
}
assert.equal(
  examples.filter((preset) => parseDiagram(preset.source).kind === "dfd")
    .length,
  3,
);
console.log(
  "PASS:",
  guideCount,
  "guide diagrams/charts across",
  actual.size,
  "families;",
  examples.length,
  "studio presets;",
  docCount,
  "documentation examples",
);
console.log("Guide size:", Buffer.byteLength(guide, "utf8"), "bytes");
