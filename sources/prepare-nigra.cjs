"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

// Offline build input only. Read the reviewed coordinate records as text;
// never import, source or execute HOC. Parent indices transcribed from topol().
const url = "https://raw.githubusercontent.com/ModelDBRepository/235320/ff95fa9400295bec18d37b552a1334d85b07147c/dopaminergic.hoc";
const data = process.argv[2] === "--fetch"
  ? execFileSync(process.platform === "win32" ? "C:/Windows/System32/curl.exe" : "curl",
    ["-fsS", "--max-time", "30", url], { maxBuffer: 400000 })
  : fs.readFileSync(process.argv[2]);
assert.equal(crypto.createHash("sha256").update(data).digest("hex"),
  "54d29a7b6cabc0c8cf76a3ad579e2cb84dfdd4e99c9e5ad02cb9ea6f4a11de42");

// -1 denotes the soma here, 0..56 are source dend[] indices.
const dendParents = [
  -1, 0, 0, -1, 3, 3, 5, 5, 7, 8, 8, 7, -1, 12, 13, 13, 12, 16, 16, 18,
  18, 20, 21, 21, 20, -1, 25, 26, 27, 28, 28, 26, 31, 31, 25, 34, 35, 36,
  37, 38, 38, 40, 40, 37, 43, 43, 45, 45, 36, 35, 49, 49, 51, 52, 52, 51, 34
];
const parents = [-1, ...dendParents.map(i => i + 1), 57, 58];
const paths = parents.map(() => []);
let section, count = 0;
for (const line of data.toString("ascii").split("\n")) {
  const start = line.match(/^\s*(soma|dend|ais|axon)(?:\[(\d+)\])?\s*\{/);
  if (start) section = start[1] === "dend" ? 1 + Number(start[2] || 0) : { soma: 0, ais: 58, axon: 59 }[start[1]];
  const point = line.match(/pt3dadd\(([^)]+)\)/);
  if (!point) continue;
  const row = point[1].split(",").map(Number);
  assert.ok(row.length === 4 && row.every(Number.isFinite) && row[3] > 0);
  paths[section].push(row);
  count++;
}
assert.equal(count, 7930);
assert.ok(paths.every((points, i) => points.length >= 2 && parents[i] < i));
const text = `"use strict";\n// Meza et al., ModelDB 235320; numeric coordinates only. See evidence.md.\n` +
  `const NigraTrace = ${JSON.stringify({ parents, paths })};\nif (typeof module !== "undefined") module.exports = NigraTrace;\n`;
fs.writeFileSync(path.join(__dirname, "nigra-trace.js"), text);
