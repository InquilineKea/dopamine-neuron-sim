"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");
const { csv } = require("./assay.cjs");

function read(file) {
  const [keys, ...lines] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map(line => line.split(","));
  assert(lines.length, `Empty file: ${file}`);
  return lines.map(values => Object.fromEntries(keys.map((k,i) => [k, isNaN(+values[i]) ? values[i] : +values[i]])));
}
function median(v) {
  const sorted = [...v].sort((a,b) => a-b);
  const i = Math.floor(v.length/2);
  return v.length%2 ? sorted[i] : (sorted[i-1]+sorted[i])/2;
}
const mean = v => v.reduce((a,b) => a+b,0)/v.length;
const rows = process.argv.slice(2).flatMap(read);
const lookup = new Map(rows.map(r => [[r.name,r.pattern,r.seed,r.train].join(),r]));
assert.equal(rows.length,lookup.size);
const pairs = rows.filter(r => r.train).map(r => {
  const arm = (pattern, train) => lookup.get([r.name,pattern,r.seed,train].join());
  const ctrl = arm(r.pattern,0), tonic = arm("tonic",1), rest = arm("tonic",0);
  const diff = k => (r[k]-ctrl[k]) - (tonic[k]-rest[k]);
  return { name:r.name, pattern:r.pattern, seed:r.seed, arrivals:r.arrivals, fusions:r.fusions,
    damage:r.damage, acute:r.acute, pka:r.pka, gatedPKA:r.pka-ctrl.pka, ampa:r.ampa,
    test_mv:r.test_mv, pkaChange:diff("pka"), ampaChange:diff("ampa"), nsChange:diff("test_ns"),
    mvChange:diff("test_mv"), pairedVsTrain:r.test_mv-tonic.test_mv, released:r.released };
});
if (process.env.PAIRS) csv(pairs);
else {
  const results = [];
  for (const group of new Set(pairs.map(r=>[r.name,r.pattern].join()))) {
    const selection = pairs.filter(r=>[r.name,r.pattern].join()===group);
    const series = key => selection.map(r=>r[key]);
    const pos = key => series(key).filter(v=>v>0).length;
    const entry = {name:selection[0].name,pattern:selection[0].pattern,n:selection.length};
    for (const k of ["damage","acute","gatedPKA","ampa","test_mv","pkaChange","ampaChange","nsChange","mvChange","pairedVsTrain","released"])
      entry[k]=median(series(k));
    entry.efficiency = median(selection.map(r=>r.gatedPKA/r.damage));
    entry.positivePKA = pos("pkaChange");
    entry.positiveAMPA = pos("ampaChange");
    entry.positiveVoltage = pos("mvChange");
    entry.meanVoltageChange = mean(series("mvChange"));
    results.push(entry);
  }
  csv(results);
}
