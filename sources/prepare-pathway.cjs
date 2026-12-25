"use strict";

// Optional, one-time data import. Never import or evaluate the upstream JS.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const lean = "03b7759f9185ed35e3bc0b3f18b71fc594846eb8";
const lab = "befc658245b2d9b208db178d16963587fa6d6e1f";
const geometry = "8699886f1ffc158e135e22d46674de12946241ab";
function read(file, rev, sha) {
  const bytes = execFileSync("gh", ["api", `repos/InquilineKea/dopamine-lab/contents/${file}?ref=${rev}`,
    "-H", "Accept: application/vnd.github.raw+json"]);
  assert.equal(crypto.createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex"), sha);
  return bytes.toString("utf8");
}
const params = JSON.parse(read("dopamine-lean/data/params.json", lean, "04f24b1f139f88152ff042e1c6efd806e4c05660"));
const raw = read("src/spines.js", lab, "29ae387adce76476e1a3b1363c7f27799c95ae9a");
assert(raw.includes(`export const spineRev="${geometry}"`));
const spines = JSON.parse(raw.match(/^export const spines=(\{.*\});$/m)[1]);
const numbers = rows => Object.fromEntries(rows.map(([key, value]) => {
  assert(/^[a-z][a-zA-Z0-9]*$/.test(key) && Number.isFinite(value) && value >= 0);
  return [key, value];
}));
const rates = numbers(params.params.map(p => [p.key, p.value]));
const initial = numbers(Object.entries(params.initial).filter(([key]) => key !== "_source"));
const basis = Object.fromEntries(params.params.map(({ key, source }) => {
  assert(["model", "estimate", "measured", "derived"].includes(source));
  return [key, source];
}));
for (const [key, count] of [["h01", 451], ["microns", 525]]) {
  assert.equal(spines[key].length, count);
  assert(spines[key].every(r => r.length === 8 && r.every(n => Number.isFinite(n) && n > 0) && r[7] <= 1));
}
const data = { lean, lab, geometry, rates, initial, basis, h01: spines.h01, microns: spines.microns };
fs.writeFileSync(path.join(__dirname, "pathway-data.js"),
  `// Numeric extract; see sources/pathway.md and prepare-pathway.cjs.\nconst PathwayData = ${JSON.stringify(data)};\n` +
  `if (typeof module !== "undefined") module.exports = PathwayData;\n`, { flag: "wx" });
