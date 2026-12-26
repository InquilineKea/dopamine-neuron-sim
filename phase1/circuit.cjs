"use strict";

const assert = require("node:assert/strict");
const { M, T, F, D, N, condition, parameters, profiles, patterns, duration, gross, balanced, csv } = require("./assay.cjs");

const source = M.create(M.defaults("D1", "circuit"));
for (let i = 0; i < 200; i++) M.tick(source);
const index = source.c.nodes[7].sites.find(i => source.c.sites[i].type === 1);
assert.equal(source.c.sites[index].id, 10636);
const soma = source.snc;
// Verify the two replayed simulator protocols against the actual SNc cable.
for (const key of ["tonic", "snc"]) {
  const n = structuredClone(soma), observed = [];
  for (let t = 0; t < duration; t++) {
    const count = n.arrivals;
    N.advance(n, source.p, key === "snc" && t >= 400 && t < 680 ? 300 : 0);
    if (n.arrivals > count) observed.push(t + 1);
  }
  assert.deepEqual(observed, patterns[key]);
}

function prepare(name) {
  const params = profiles[name];
  const sim = T.start(source, index, { dataset: "native", parameters: parameters(params) });
  sim.snc = null; // replay terminal arrivals instead of counting a second axon
  sim.pathway = condition(params);
  sim.t.da = 1000 * D.external(sim.pathway);
  sim.s = M.steady(sim.p, sim.t.da);
  sim.m = M.membrane(sim.p, sim.s);
  for (let i = 0; i < 10000; i++) T.signaling(sim);
  return sim;
}

function trial(start, name, pattern, seed, train) {
  const s = structuredClone(start), a = s.pathway, site = s.c.sites[index];
  const times = patterns[pattern], before = gross(a), store = a.x.vda, released = a.released;
  a.field = F.create({ ...a.quanta, seed }, D.profiles.striatal.volume, D.external(a));
  let arrivals = 0, peak = 0, pka = 0, camp = 0;
  const hooks = {
    terminal(cell) {
      const term = cell.pathway;
      const rates = D.advance(term, cell.p, 0, M.nqoCapacity(term, cell.p), .001, true, arrivals);
      cell.t.da = D.external(term) * 1000;
      return rates;
    },
    signaling: T.signaling
  };
  const tick = cell => M.tick(cell, false, 0, null, null, hooks);
  for (let i = 0; i < duration; i++) {
    if (train && i < 100 && i % 20 === 0) M.fire(s, "eps", site.node, 1, index);
    if (i + 1 === times[arrivals]) arrivals++;
    tick(s);
    peak = Math.max(peak, a.field.local * 1000);
    pka += .001 * site.mol.local.pka;
    camp += .001 * site.mol.local.camp;
  }
  assert(site.alive && arrivals === times.length && a.field.events.length === arrivals);
  const row = { name, pattern, seed, train, arrivals, fusions: a.field.fusions, released: a.released - released,
    peak, pka, camp, s845: site.mol.local.s845, ampa: site.efficacy * 100, head: site.head,
    damage: gross(a), acute: gross(a) - before, store, finalStore: a.x.vda, atp: a.atp, balance: balanced(a) };
  // Each measurement is relative to a simultaneous no-test clone, as in Trace dopamine.
  const reference = structuredClone(s), prior = site.ampa;
  M.fire(s, "eps", site.node, 1, index);
  row.test_ns = site.ampa - prior;
  row.test_mv = 0;
  for (let i = 0; i < 50; i++) {
    tick(s); tick(reference);
    row.test_mv = Math.max(row.test_mv, s.c.v - reference.c.v);
  }
  return row;
}

const [name, keys, from, to] = process.argv.slice(2);
const start = prepare(name), out = [];
for (let trialId = +from; trialId <= +to; trialId++) {
  // Use widely spaced seeds outside the exploratory 1..8 range.
  const seed = trialId <= 8 ? trialId : (Math.imul(2654435761, trialId) >>> 0);
  for (const pattern of keys.split(",")) {
    const control = trial(start, name, pattern, seed, 0);
    const train = trial(start, name, pattern, seed, 1);
    for (const k of ["fusions", "released", "peak", "damage"]) assert.equal(train[k], control[k]);
    out.push(control, train);
  }
}
csv(out);
