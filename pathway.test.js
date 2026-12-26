"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./model.js");
const D = require("./dopamine-pathway.js");
const F = require("./release-field.js");
const T = require("./pulse-trace.js");
const data = require("./sources/pathway-data.js");

const sinks = { vmax: 0, km: 0.21, comt: 0, kCOMT: 3, loss: 0 };
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const balanced = s => Object.values(D.residuals(s)).forEach(v => near(v, 0, 1e-7));

test("Lean-linked rate identities, Best basal fluxes and zero-rate boundary", () => {
  const p = M.defaults("D1", "circuit"), s = D.create(), r = D.rates(s, p, 4);
  near(r.release, 81 / 3600, 0.00002);
  near(r.th, 27.3 / 3600, 0.00001);
  near(r.recycle, r.th, 0.000001);
  for (const x of [0.01, 1, 100, 1000]) {
    near(D.si(2, 46, 160, x), D.si(2, 46, 160, 46 * 160 / x));
    assert.ok(D.mm(4.1, 0.21, x) < 4.1);
    assert.ok(D.hill(1, x, 4) > D.hill(1, 2 * x, 4));
  }
  p.th = p.qdpr = p.dat = p.aadc = p.vmat = p.aldh = 0;
  for (let i = 0; i < 500; i++) D.advance(s, p, 0, 0);
  assert.equal(s.x.bh4, data.initial.bh4);
  assert.equal(s.made, 0);
  balanced(s);
});

test("DAQ competition matches the pinned detox network at pH 7.4; pH changes branching", () => {
  const s = D.create({ competition: "qc" }), b = D.branches(s);
  const total = Object.values(b).reduce((a, x) => a + x);
  near(0.693 / total, 0.00005758173564055233, 1e-11);
  near(b.g / total, 0.664724, 5e-7);
  near(b.protein / total, 0.032810 + 0.000558, 1e-6);
  s.options.ph = 5.6;
  assert.ok(D.branches(s).g < b.g / 10);
});

test("damage persists, responds to ALDH and NQO1, and influences packaging only via enabled feedback", () => {
  function simulate(aldh, feedback, nqo = 1, dt = 0.005) {
    const p = { ...M.defaults("D1", "circuit"), aldh };
    const s = D.create({ feedback });
    for (let i = 0; i < 120 / dt; i++) D.advance(s, p, 4, nqo, dt);
    balanced(s);
    assert.ok(Object.values(s.x).every(v => v >= 0 && Number.isFinite(v)));
    return s;
  }
  const base = simulate(1, 1), blocked = simulate(0, 1), noNqo = simulate(1, 1, 0);
  assert.ok(blocked.x.dopalAdduct > base.x.dopalAdduct && blocked.atp < base.atp);
  assert.ok(blocked.x.vda < base.x.vda && noNqo.x.aminochrome > base.x.aminochrome);
  near(simulate(0, 0).x.vda, simulate(1, 0).x.vda);
  const refined = simulate(0, 1, 1, 0.0025);
  near(D.damage(blocked) / D.damage(refined), 1, 0.001);
});

test("one vesicle diffuses symmetrically, conserves molecules and label, and reaches a distant probe later", () => {
  const f = F.create({ sites: 1, probability: 1, distance: 4 }, 0.21, 0);
  let first, max = 0, peak = 0;
  for (let ms = 1; ms <= 100; ms++) {
    const r = F.step(f, 1, 1, 81, 40.5, sinks);
    if (ms === 1) first = f.center;
    near(r.remaining * F.molecules, 3000);
    near(r.taggedRemaining * F.molecules, 1500);
    near(f.da[F.middle - 1], f.da[F.middle + F.side]);
    if (f.local > max) { max = f.local; peak = ms; }
    assert.ok(Math.min(...f.da) >= 0);
  }
  assert.equal(f.fusions, 1);
  assert.ok(first > max * 10 && peak > 1);
  assert.ok(Math.max(...f.da) - Math.min(...f.da) < 0.00001);
});

test("identical random attempts replay across spatial and mixed modes; no arrivals means no events", () => {
  function trial(mode, seed, fusion = 1) {
    const f = F.create({ mode, seed }, 0.21, 0);
    F.step(f, 0, 1, 81, 0, sinks);
    assert.equal(f.events.length, 0);
    const r = F.step(f, 3, fusion, 81, 0, sinks);
    near(r.remaining, r.release);
    return f;
  }
  const a = trial("spatial", 42), b = trial("quantal", 42);
  assert.deepEqual(a.events, b.events);
  assert.notEqual(a.local, b.local);
  assert.notDeepEqual(a.events, trial("spatial", 43).events);
  assert.equal(trial("spatial", 42, 0).fusions, 0);
  assert.equal(F.step(F.create({ probability: 1 }, 0.21, 0), 1, 1, 0, 0, sinks).release, 0);
});

test("D2: a blocked projection cannot release tagged dopamine, and a measured contact balances Ca", () => {
  const p = { ...M.defaults("D2", "circuit"), connected: false };
  const s = T.start(M.create(p), 400, { dataset: "microns", row: 262 });
  near(s.c.sites[400].resistance, 1.5 * 27.89);
  s.pathway.field = F.create(s.pathway.quanta, 1, D.external(s.pathway));
  M.fire(s, "burst");
  M.fire(s, "eps", s.c.sites[400].node, 1, 400);
  for (let i = 0; i < 210; i++) T.tick(s);
  assert.equal(s.snc.arrivals, 0);
  assert.equal(s.pathway.released, 0);
  assert.ok(s.c.sites[400].mol.local.pre < 1);
  M.cable.ions.totals(s.c).forEach((v, i) => near(v / s.c.initialIons[i], 1));
  balanced(s.pathway);
});

test("tonic supply and loss balance outside the projection and preserve tracer in all release modes", () => {
  for (const mode of ["mean", "spatial", "quantal"]) {
    const p = M.defaults("D1", "circuit");
    const a = D.create({ profile: "striatal", tonicNM: 10.2, competition: "qc" });
    if (mode !== "mean") {
      a.quanta = F.settings({ mode, probability: 1 });
      a.field = F.create(a.quanta, 0.21, D.external(a), 0, a.bath);
    }
    D.advance(a, p, 0, 1);
    near(D.external(a), 0.0102);
    near(a.recycled, 0);
    assert.ok(a.ambientTurnover > 0);
    for (let i = 0; i < 200; i++) D.advance(a, p, 4, 1, 0.001, true, i >= 100 ? 1 : 0);
    assert.ok(a.recycled > 0 && a.taggedRelease > 0 && D.external(a) > 0.0102);
    balanced(a);
  }
});

test("matched probe displacement acts through local signaling, AMPA and voltage, not through different release", () => {
  const source = M.create(M.defaults("D1", "circuit"));
  const job = T.run(source, 400, { dataset: "h01", row: 225,
    chemistry: { profile: "striatal", competition: "qc", tonicNM: 10.2, holo: 0.05, microdomains: true },
    release: { sites: 1, distance: 0, probability: 1, seed: 42 } });
  let step;
  do { step = job.next(); } while (!step.done);
  const r = step.value;
  const [rest, train, cue, paired, far] = r.arms;
  assert.equal(source.time, 0);
  assert.equal(source.c.sites[400].efficacy, 1);
  assert.deepEqual(rest.events, train.events);
  assert.deepEqual(cue.events, paired.events);
  assert.deepEqual(paired.events, far.events);
  assert.equal(r.slices.length, paired.rows.length);
  assert.equal(r.profiles.length, paired.rows.length);
  assert.ok(r.profiles.every(q => q.length === 20 && q.every(x => x >= 0 && Number.isFinite(x))));
  assert.ok(paired.before.mito_DAQ_uM > paired.before.rim_DAQ_uM);
  near(paired.before.mito_thiol_adduct_uM, far.before.mito_thiol_adduct_uM);
  assert.equal(paired.before.mean_DA_nM, far.before.mean_DA_nM);
  assert.ok(paired.before.tagged_release_uM > 0 && paired.peakDA > far.peakDA);
  assert.ok(Math.abs(paired.before.Ser845 - far.before.Ser845) > 1e-8);
  assert.ok(Math.abs(paired.next - far.next) > 1e-8);
  assert.ok(Math.abs(paired.soma - far.soma) > 1e-8);
  for (const arm of r.arms) {
    near(arm.next, arm.gain * arm.fixed.conductance);
    assert.ok(Number.isFinite(arm.fixed.soma) && arm.pkaArea > 0 && arm.camkArea > 0);
    assert.equal(arm.ten.seconds, 600);
    assert.equal(arm.thirty.seconds, 1800);
    assert.ok(arm.medianDA >= 10.2 && arm.peakTonic >= 1);
    assert.ok(Number.isFinite(arm.ten.ampa) && Number.isFinite(arm.thirty.ampa));
    if (arm === rest || arm === cue) near(arm.thirty.scaffold, 0);
  }
  assert.ok(paired.thirty.scaffold > 0 && paired.thirty.ampa > cue.thirty.ampa);
  const csv = T.csv(r);
  assert.ok(csv.includes("DAQ_uM_5nm_from_mito") && csv.includes("DAQ_uM_195nm_from_mito"));
  assert.ok(csv.includes("voxel_indices_xyz_flat") && csv.includes(data.lean) && !csv.includes("NaN"));
});
