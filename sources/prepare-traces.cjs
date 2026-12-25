"use strict";

// Optional data preparation only. Read the four pinned ModelDB text records
// from a local directory, never load model scripts or evaluate text as code.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");

const sources = [
  ["237653/5c19f4229b9db5cf4c9a1fef702a3abd2a03c84a/latest_WT-P270-20-14ak.swc", "b427083591a3b2908e29fe52c8b5d23d4d9e8d7ce7e949dc0f9e21ac0d6ebd8d"],
  ["168858/e815b11f5fe1166b706b19c8329641badb263c18/HHmodel/ModelFiles/Feb27n/Feb27n_all.swc", "b4dbfab935dc9d4151fcdea47639e64ed782793cfb79102f5870a77e47ca8a2d"],
  ["168858/e815b11f5fe1166b706b19c8329641badb263c18/HHmodel/ModelFiles/Feb27n/Feb27n_spines.txt", "b0d7e1d961a6e3f15774ffa213e4d078d70c9f5bd41681580212fb3ba6aa901f"],
  ["168858/e815b11f5fe1166b706b19c8329641badb263c18/HHmodel/EmpiricalData/PhysiologyAndMorphology.csv", "d1df591198f5ab183c6fee2dab5ff3d1a99ba5570dd502e8d0ab5ce4438ee83f"]
];
function read([file, digest]) {
  const bytes = process.argv[2] === "--fetch"
    ? execFileSync(process.platform === "win32" ? "C:/Windows/System32/curl.exe" : "curl",
      ["-fsS", "--max-time", "30", "https://raw.githubusercontent.com/ModelDBRepository/" + file], { maxBuffer: 2000000 })
    : fs.readFileSync(path.join(process.argv[2], path.basename(file)));
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), digest);
  return bytes.toString("utf8").trim().split(/[\n\r]+/).filter(s => s.trim() && !s.startsWith("#"));
}
function numbers(values) {
  const row = values.map(Number);
  assert.ok(row.every(Number.isFinite));
  return row;
}
function swc(lines) {
  const seen = new Set([-1]);
  return lines.map(line => {
    const r = numbers(line.trim().split(/\s+/));
    assert.equal(r.length, 7);
    assert.ok(!seen.has(r[0]) && seen.has(r[6]) && r[5] > 0 && [1, 2, 3, 4].includes(r[1]));
    seen.add(r[0]);
    return r;
  });
}
const [msn, prefrontal, sites, responses] = sources.map(read);
const l3 = swc(prefrontal);
const spines = sites.slice(1).map(line => {
  const r = line.trim().split(/\s+/);
  const type = ["stubby", "mushroom", "thin"].indexOf(r[10]);
  assert.ok(type >= 0 && l3[r[13] - 1][0] === +r[13]);
  return numbers([r[0], r[13], type, ...r.slice(4, 8), r[8] === "N/A" ? 0 : r[8], ...r.slice(15, 18)]);
});
const physiology = responses.find(line => line.startsWith("Feb27n-all,")).split(",");
const data = { msn: swc(msn), l3, spines, rest: +physiology[7], threshold: +physiology[10], spikes: numbers(physiology.slice(15)) };
const text = `"use strict";\n// Numeric records only; see prepare-traces.cjs and evidence.md.\nconst CellTraces = ${JSON.stringify(data)};\nif (typeof module !== "undefined") module.exports = CellTraces;\n`;
fs.writeFileSync(path.join(__dirname, "traces.js"), text);
console.log(data.msn.length, l3.length, spines.length, data.rest, data.threshold, data.spikes);
