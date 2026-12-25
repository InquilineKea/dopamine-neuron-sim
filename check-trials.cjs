"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const trials = require("./trials.js");

// Run the actual UI protocols, including the electrical solve during slow trials.
const results = {};
for (const [key, protocol] of Object.entries(trials.protocols)) {
  const job = trials.run(key);
  let step = job.next();
  while (!step.done) step = job.next();
  const result = results[key] = step.value;
  const rows = result.samples;
  assert.equal(rows[0][0], 0);
  assert.deepEqual(rows[0][1], rows[0][2]);
  assert.equal(rows.at(-1)[0], protocol.duration);
  for (const [t, ref, changed] of rows) {
    assert.equal(ref.length, protocol.metrics.length);
    assert.equal(changed.length, ref.length);
    assert.ok([...ref, ...changed].every(Number.isFinite), `${key} at ${t} ms`);
  }
  console.log(protocol.title, result.section, result.contact?.id ?? "");
  console.table(protocol.metrics.map(([name, unit, mode = "end"], i) => ({
    name, unit, mode, control: result.summary[i][0], altered: result.summary[i][1]
  })));
}

const { mito, energy, spine, genes, glia, ions } = results;
assert.ok(mito.summary[1][0] > 0 && mito.summary[1][1] === 0);
assert.ok(mito.summary[0][1] > mito.summary[0][0]);
assert.ok(energy.summary[0][1] < energy.summary[0][0] && energy.summary[1][1] > energy.summary[1][0]);
assert.ok(energy.summary[2][1] < energy.summary[2][0]);
assert.ok(spine.contact && !spine.contact.assumed);
assert.ok(spine.summary[0][1] > spine.summary[0][0] && spine.summary[2][1] < spine.summary[2][0]);
const early = genes.samples.find(row => row[0] === 1000);
assert.ok(early[2][2] < early[2][1] && early[2][0] > genes.summary[0][1]);
assert.ok(genes.summary[1][1] < genes.summary[1][0] && genes.summary[0][1] < genes.summary[0][0]);
assert.ok(glia.summary[1][1] > glia.summary[1][0] && glia.summary[3][1] > glia.summary[3][0]);
assert.ok(ions.samples.every(([, a, b]) => Math.abs(a[4] - 100) < 1e-9 && b[1] === 100));
assert.ok(ions.summary[3][0] > 0 && ions.summary[3][1] === 0);
console.log("Six paired L3 trials passed.");

if (process.argv[2] === "--csv") {
  fs.writeFileSync(process.argv[3], trials.csv(Object.values(results)), { flag: "wx" });
}
