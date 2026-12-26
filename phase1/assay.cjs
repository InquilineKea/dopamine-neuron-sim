"use strict";

// Standalone analysis. Only load the reviewed, local public simulator (27830fa).
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "model");
const modules = ["public-cells", "channels", "nigra", "spine-dynamics", "anatomy", "homeostasis",
  "systems", "cable", "model", "sources/pathway-data", "release-field", "dopamine-pathway", "pulse-trace"];
const src = modules.map(n => fs.readFileSync(path.join(root, n + ".js"), "utf8")).join("\n;\n");
assert.equal(crypto.createHash("sha256").update(src).digest("hex"),
  "d85a5748cf2e0a76e47c197d7a6209c9de52a57aeca9733e3ec73b15ef5a9146");
const [M, T, F, D, N] = vm.runInThisContext(`(function(module){${src}
return [Striatum,PulseTrace,ReleaseField,DopaminePathway,Nigra]})()`);

const defaults = { th: 1, vmat: 1, aldh: 1, gsh: 1, nqo1: 1 };
const profiles = {
  reference: defaults,
  storage: { ...defaults, vmat: 2 },
  dual: { ...defaults, vmat: 2, aldh: 2 },
  combined: { ...defaults, vmat: 2, aldh: 2, gsh: 2, nqo1: 2 },
  highTH: { ...defaults, th: 2, vmat: 2, aldh: 2, gsh: 2, nqo1: 2 },
  lowTH: { ...defaults, th: 0.5, vmat: 2, aldh: 2, gsh: 2, nqo1: 2 }
};
const patterns = {
  tonic: [214, 471, 714, 958, 1202, 1446],
  early3: [214, 264, 314, 958, 1202, 1446],
  mid3: [214, 450, 500, 550, 1202, 1446],
  late3: [214, 664, 714, 764, 1202, 1446],
  mid5: [400, 450, 500, 550, 600, 1446],
  spaced9: [214, 368, 522, 676, 830, 984, 1138, 1292, 1446],
  snc: [214, 413, 441, 481, 533, 588, 644, 1132, 1356]
};
const duration = 1600;
const gross = a => D.damage(a) + a.repaired;
function balanced(a) {
  const err = Math.max(...Object.values(D.residuals(a)).map(Math.abs));
  assert(err < 1e-7 && Object.values(a.x).every(x => Number.isFinite(x) && x >= 0));
  return err;
}
function parameters(settings) {
  const {th, vmat, aldh, nqo1} = settings;
  return { th, vmat, aldh, nqo1 };
}
function condition(settings, seconds = 300, competition = "lab", dt = .005, pattern = null) {
  const p = { ...M.defaults("D1", "circuit"), ...parameters(settings) };
  const a = D.create({ profile: "striatal", gsh: settings.gsh, competition });
  a.quanta = F.settings();
  const pulses = pattern && new Set(pattern.map(ms => Math.round(ms / (dt * 1000))));
  const period = Math.round(duration / (dt * 1000));
  for (let i = 1; i <= Math.round(seconds / dt); i++) {
    const hz = pulses ? (pulses.has(i % period) ? 1 / dt : 0) : 4;
    D.advance(a, p, hz, M.nqoCapacity(a, p), dt, false);
  }
  balanced(a);
  return a;
}
function summary(a) {
  return { formed: gross(a), retained: D.damage(a), dopalAdduct: a.x.dopalAdduct,
    quinoneAdduct: a.x.quinoneAdduct, oxidized: a.oxidized, atp: a.atp, vesicle: a.x.vda,
    cytosol: a.x.cda, synthesis: a.th, released: a.released, balance: balanced(a) };
}
function csv(rows) {
  const keys = Object.keys(rows[0]);
  console.log(keys.join(","));
  for (const r of rows) {
    assert(keys.every(k => typeof r[k] === "string" || Number.isFinite(r[k])));
    console.log(keys.map(k => r[k]).join(","));
  }
}
module.exports = { M, T, F, D, N, condition, summary, parameters, profiles, patterns, duration, gross, balanced, csv };
