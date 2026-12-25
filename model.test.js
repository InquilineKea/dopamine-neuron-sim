"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./model.js");
const Nigra = require("./nigra.js");
const sncTrace = require("./sources/nigra-trace.js");
const { anatomy, ions, systems } = M.cable;

function run(sim, ms) {
  for (let i = 0; i < ms; i++) M.tick(sim);
  return sim;
}

function setup(type, changes = {}) {
  return M.create({ ...M.defaults(type), ...changes });
}

function circuit(type = "D1", changes = {}) {
  return M.create({ ...M.defaults(type, "circuit"), current: 0, glut: 0, gaba: 0, ...changes });
}

test("Mouse SNc retains the axon-bearing dendrite, paces autonomously and drives a delayed terminal", () => {
  const { sections, ais, axon } = Nigra.reconstruct();
  assert.equal(sncTrace.paths.flat().length, 7930);
  assert.equal(sections[sections[ais].parent].branch, 57);
  assert.ok(sections.every((x, i) => x.parent < i && x.cap > 0 && (!i || x.link > 0)));
  const s = circuit("D1", { tonic: 0 }), cell = s.snc;
  while (!cell.arrivals && s.time < 500) {
    assert.equal(cell.released, 0);
    M.tick(s, false, 0);
  }
  assert.equal(cell.arrivals, 1);
  assert.ok(cell.nodes[ais].last < cell.nodes[axon].last);
  assert.ok(Math.abs(cell.lastArrival - cell.nodes[axon].last - 8) < 1e-8);
  assert.ok(cell.released > 0);
  run(s, 1500);
  const tonic = cell.spikes.length, before = cell.arrivals, ready = s.t.ready;
  assert.ok(tonic >= 1 && tonic <= 8);
  M.fire(s, "burst");
  run(s, 310);
  assert.ok(cell.arrivals - before > tonic * 0.31 && s.t.ready < ready);
  assert.ok(cell.nodes.every(x => Number.isFinite(x.v) && x.ca >= 0));
});

test("No prescribed DA floor: sodium, projection, terminal calcium and fusion block at distinct stages", () => {
  for (const setting of [{ sncNa: 0 }, { connected: false }, { pq: 0, nType: 0 }, { snare: 0 }]) {
    const s = circuit("D1", { tonic: 20, ...setting });
    M.fire(s, "burst");
    run(s, 220);
    assert.equal(s.snc.nodes[s.snc.axon].spikes > 0, setting.sncNa !== 0);
    assert.equal(s.snc.arrivals > 0, setting.sncNa !== 0 && setting.connected !== false);
    assert.equal(s.snc.calcium > 0, setting.snare === 0);
    assert.equal(s.snc.released, 0);
    assert.ok(s.t.da < 25);
  }
});

test("MSN voltage and calcium respond to local conductances, with balanced ion pools", () => {
  function probe(settings) {
    const s = circuit("D1", settings), x = s.c.nodes[7];
    let peak = -100, ca = 0;
    for (let t = 0; t < 140; t++) {
      if (t === 35) M.volley(s, 7, false);
      M.tick(s, false, t > 15 && t < 25 ? 950 : 0);
      peak = Math.max(peak, x.peak);
      ca = Math.max(ca, x.ca);
    }
    ions.totals(s.c).forEach((v, i) => assert.ok(Math.abs(v / s.c.initialIons[i] - 1) < 1e-10));
    return { peak, ca };
  }
  const normal = probe({});
  assert.ok(probe({ kv4: 0 }).peak > normal.peak);
  assert.ok(probe({ dendNa: 0 }).peak < normal.peak);
  assert.ok(probe({ cav13: 0, cav3: 0 }).ca < normal.ca);
});

for (const type of ["D1", "D2"]) {
  test(`${type}: paired SNc current changes a tagged contact and its next EPS conductance`, () => {
    const s = run(circuit(type), 200), branch = s.c.nodes[7];
    const i = branch.sites.find(i => s.c.sites[i].type === 1);
    const site = s.c.sites[i], neighbor = s.c.sites[branch.sites[0]];
    const control = structuredClone(s), ref = control.c.sites[i];
    for (let t = 0; t < 1600; t++) {
      if (t < 100 && t % 20 === 0) {
        for (const arm of [s, control]) M.fire(arm, "eps", 7, 1, i);
      }
      if (t === 400) {
        assert.equal(site.efficacy, ref.efficacy);
        M.fire(s, type === "D1" ? "burst" : "dip");
      }
      M.tick(control, false, 0);
      M.tick(s, false, 0);
    }
    assert.ok(site.head > ref.head && site.resistance < ref.resistance);
    assert.ok(site.mol.tag > neighbor.mol.tag && site.efficacy > neighbor.efficacy);
    for (const a of [site, ref, neighbor]) {
      for (const pool of [a.mol.a12, a.mol.a23, a.mol.nmda]) {
        assert.ok(Math.min(pool.recycling, pool.surface, pool.psd) >= 0);
        assert.ok(Math.abs(pool.recycling + pool.surface + pool.psd - pool.total) < 1e-8);
      }
    }
    M.fire(control, "eps", 7, 1, i);
    M.fire(s, "eps", 7, 1, i);
    assert.ok(site.ampa > ref.ampa);
  });
}

for (const [type, control, bath] of [["D1", 334.9, 315.2], ["D2", 246.9, 264.9]]) {
  test(`${type}: 2 s current steps bracket both Planert calibration endpoints`, () => {
    const p = M.defaults(type);
    for (const [da, target] of [[25, control], [60000, bath]]) {
      const m = M.membrane(p, M.steady(p, da));
      assert.equal(M.step(p, m, Math.floor(target)).length, 0);
      assert.ok(M.step(p, m, Math.ceil(target)).length > 0);
      assert.equal(M.sweep(p, m), Math.ceil(target));
    }
  });

  test(`${type}: a live DA burst modulates quiet excitability in the expected direction`, () => {
    const x = setup(type, { glut: 0, gaba: 0, current: 0 });
    const before = M.sweep(x.p, x.m);
    M.fire(x, "burst");
    run(x, 500);
    assert.ok(x.t.da > 25);
    const after = M.sweep(x.p, x.m);
    assert.ok(type === "D1" ? after < before : after > before);
    assert.equal(x.spikes.length, 0);
    run(x, 8000);
    assert.ok(Math.abs(x.t.da - 25) < 2);
  });

  test(`${type}: GABA changes polarity, and strong inhibition suppresses discharge`, () => {
    const { p, m } = setup(type);
    assert.ok(M.psp(p, m, "eps").peak > 0);
    assert.ok(M.psp(p, m, "ips").peak < 0);
    assert.ok(M.psp(p, m, "ips", m.rest).peak > 0);
    const balanced = run(setup(type), 2000);
    const inhibited = run(setup(type, { gaba: 79, ips: 27 }), 2000);
    assert.ok(inhibited.spikes.length < balanced.spikes.length);
  });

  test(`${type}: paired growth requires an effective, well-timed cue and NMDA`, () => {
    const x = setup(type);
    const reference = structuredClone(x);
    const untouched = structuredClone(x.t);
    const result = M.remodel(x, 10);
    assert.ok(x.p.stubby > reference.p.stubby && x.p.mushroom > reference.p.mushroom);
    assert.ok(x.m.gain > reference.m.gain && x.m.cd > reference.m.cd);
    assert.deepEqual(x.t, untouched);
    assert.ok(M.remodel(setup(type, { delay: 3 }), 10).ltp < result.ltp * 0.1);
    for (const off of [{ cue: "none" }, { nmda: 0 }, { camk: 0 }, { pka: 0 },
      { [type.toLowerCase()]: 0 }, { cue: type === "D1" ? "dip" : "burst" }]) {
      assert.equal(M.remodel(setup(type, off), 10).ltp, 0);
    }
    for (const loss of [{ age: 1 }, { injury: 1 }]) {
      const y = setup(type, { ...loss, practice: 0 });
      M.remodel(y, 10);
      assert.ok(y.p.stubby < 400 && y.p.mushroom < 600);
    }
  });
}

test("Tonic DA is stable; protein perturbations affect the appropriate pools", () => {
  const pool = changes => {
    const x = setup("D1", changes);
    M.condition(x, 120);
    return x.t;
  };
  const base = pool({});
  assert.ok(Math.abs(base.da - 25) < 1e-6);
  assert.ok(pool({ dat: 0 }).da > base.da);
  assert.ok(pool({ auto: 0 }).da > base.da);
  assert.ok(pool({ th: 0 }).da < base.da);
  assert.ok(pool({ aadc: 0 }).l > base.l);
  assert.ok(pool({ vmat: 0 }).ves < base.ves);
  assert.ok(pool({ aldh: 0 }).dopal > base.dopal);
  assert.ok(pool({ comt: 0 }).mt < base.mt);
  assert.ok(pool({ maoA: 0, maoB: 0 }).dopal < base.dopal);
  assert.ok(pool({ snare: 0 }).da < 0.01);
});

test("Internal chemistry transfers conserve mass apart from known sources and sinks", () => {
  const sum = t => t.l + t.cyt + t.ves + t.da + t.dopal + t.dopac + t.mt + t.hva + t.quinone + t.reduced;
  for (const variant of M.variants) {
    const { t, p } = setup("D2", { dat: 1.5, comt: 0.1, th: 2, maoB: 2, stress: 1, variant });
    for (let i = 0; i < 1000; i++) {
      const before = sum(t);
      const loss = 0.62 * t.da + 0.1 * t.dopac + 0.12 * t.mt + 0.18 * t.hva
        + 0.05 * t.quinone + 0.2 * t.reduced;
      const { synthesis } = M.chemistry(t, p, 30, 10);
      assert.ok(Math.abs(sum(t) - before - 0.01 * (synthesis - loss)) < 1e-9);
    }
  }
});

test("NQO1 trials isolate loss of active protein from R139W splicing and preserve live state", () => {
  const x = setup("D1", { stress: 0.5 });
  const original = structuredClone(x);
  const [wt, p187s, r139w] = M.compareVariants(x);
  assert.deepEqual(x, original);
  assert.ok(p187s.quinone > r139w.quinone && r139w.quinone > wt.quinone);
  assert.ok(p187s.atp < wt.atp && p187s.gradient < wt.gradient);
  x.p.fullLength = 1;
  const [normal, , full] = M.compareVariants(x);
  assert.equal(normal.quinone, full.quinone);
  x.p.fad = 0;
  for (const trial of M.compareVariants(x)) assert.equal(trial.capacity, 0);
});

test("D2 feedback changes terminal PKA before Ser40; TH is separate from MSN PKA", () => {
  const x = setup("D1"), y = setup("D2", { pka: 0 });
  for (const s of [x, y]) { M.fire(s, "burst"); run(s, 280); }
  assert.ok(x.t.prePKA < x.t.ser40 && x.t.ser40 < 0.5);
  assert.deepEqual(x.t, y.t);
  assert.ok(run(x, 600).t.ser40 < y.t.ser40);
  const synthesis = (ser40, cyt) => M.rates({ ...x.t, ser40, cyt }, x.p, 4).synthesis;
  assert.ok(synthesis(0, 900) < synthesis(0, 450));
  assert.ok(synthesis(1, 900) > synthesis(0, 900));
  x.p.thBrake = 0;
  assert.equal(synthesis(0, 900), synthesis(1, 450));
});

test("Retrograde energy stress recruits delayed nuclear support and ATP-dependent vesicle loading", () => {
  const low = setup("D1", { respiration: 0.5 });
  M.condition(low, 2);
  assert.ok(low.t.atp < 0.7 && low.t.ampk > low.t.pgc && low.t.pgc > low.t.tfam);
  const early = low.t.atp;
  M.condition(low, 90);
  const blocked = setup("D1", { respiration: 0.5, pgc: 0 });
  M.condition(blocked, 92);
  assert.ok(low.t.atp > early && low.t.gradient > blocked.t.gradient);
  assert.equal(blocked.t.tfam, 0);
  const noPower = setup("D1", { respiration: 0, stress: 1, nqo1: 0 });
  M.condition(noPower, 180);
  assert.ok(noPower.t.gradient < 0.01 && noPower.t.ready < 5);
  assert.ok(Object.values(noPower.t).every(v => Number.isFinite(v) && v >= 0));
  const noResponse = setup("D1", { nrf2: 0, stress: 0.5 });
  const adaptive = setup("D1", { stress: 0.5 });
  for (const s of [noResponse, adaptive]) M.condition(s, 90);
  assert.ok(adaptive.t.nrf2 > 0 && adaptive.t.quinone < noResponse.t.quinone);
});

test("PSD-95 changes AMPA retention and plasticity, not baseline NMDA conductance or TH", () => {
  const normal = setup("D1"), reduced = setup("D1", { psd95: 0 });
  for (const s of [normal, reduced]) M.fire(s, "eps");
  assert.ok(reduced.c.ampa > 0 && reduced.c.ampa < normal.c.ampa);
  assert.equal(reduced.c.nmda, normal.c.nmda);
  assert.equal(reduced.flux.synthesis, normal.flux.synthesis);
  assert.ok(M.remodel(reduced, 10).ltp < M.remodel(normal, 10).ltp);
});

test("A burst drains release-ready DA before the reserve pool and replenishment restores it", () => {
  const x = setup("D1");
  const before = M.filling(x.t);
  M.fire(x, "burst");
  run(x, 280);
  const after = M.filling(x.t);
  assert.ok(x.t.da > 100 && after.ready < before.ready - 0.1);
  assert.ok(after.reserve > after.ready);
  run(x, 9700);
  assert.ok(M.filling(x.t).ready > after.ready + 0.1);
  const blocked = setup("D1", { refill: 0 });
  M.condition(blocked, 60);
  assert.ok(M.filling(blocked.t).ready < 0.01 && M.filling(blocked.t).reserve > 0.9);
});

test("VMAT2 blockade spares preloaded DA initially but attenuates later bursts", () => {
  const x = setup("D1", { vmat: 0 });
  const original = structuredClone(x);
  const [control, blocked] = M.compareLoading(x);
  assert.deepEqual(x, original);
  assert.ok(blocked.ves < control.ves / 10 && blocked.cyt > control.cyt);
  assert.ok(blocked.rise < control.rise / 10);
  M.fire(x, "burst");
  run(x, 280);
  assert.ok(x.t.da - 25 > control.rise * 0.9);
  x.p.vmat = 2;
  const [normal, high] = M.compareLoading(x);
  assert.ok(high.ves > normal.ves && high.rise > normal.rise);
});

test("V-ATPase, proton exchange and leak independently affect storage", () => {
  const off = setup("D1", { pump: 0 });
  const noExchange = setup("D1", { pump: 0, vmat: 0 });
  M.condition(off, 10);
  M.condition(noExchange, 10);
  assert.ok(off.t.gradient < noExchange.t.gradient);
  assert.ok(off.flux.pack < 134.4);
  M.condition(off, 60);
  assert.ok(off.t.ves < 100);
  off.p.pump = 1;
  M.condition(off, 60);
  assert.ok(off.t.gradient > 0.6 && off.t.ves > 2000);
  const leaky = setup("D1", { leak: 3 });
  M.condition(leaky, 60);
  assert.ok(leaky.t.ves < 3600 && leaky.t.cyt > 450);
});

test("Storage and gradient stay finite when release or loading stops", () => {
  for (const p of [{ vmat: 2, pump: 2, refill: 2, leak: 0, snare: 0 }, { vmat: 0, pump: 0, tonic: 20 }]) {
    const x = setup("D2", p);
    for (let i = 0; i < 12000; i++) {
      M.chemistry(x.t, x.p, x.p.tonic, 10);
      const fill = M.filling(x.t);
      for (const f of [fill.ready, fill.reserve, x.t.gradient]) assert.ok(f >= 0 && f <= 1 + 1e-12);
    }
  }
});

test("D2 trimer requires all three partners and cortical activity", () => {
  const x = run(setup("D2", { trimer: 1 }), 2000);
  const y = run(setup("D2"), 2000);
  assert.ok(x.s.tri > 0 && x.s.gi < y.s.gi && x.s.camp > y.s.camp);
  for (const key of ["d2", "a2a", "m5", "glut"]) {
    assert.equal(run(setup("D2", { trimer: 1, [key]: 0 }), 2000).s.tri, 0);
  }
});

test("D3, D4 and D5 coupling and the optional D1/D2 branch are functional", () => {
  const p = M.defaults("D1");
  const base = M.steady(p, 100);
  for (const key of ["d3", "d4"]) assert.ok(M.steady({ ...p, [key]: 1 }, 100).camp < base.camp);
  assert.ok(M.steady({ ...p, d5: 1 }, 100).camp > base.camp);
  assert.equal(M.steady({ ...p, dimer: 1 }, 100).pair, 0);
  const mixed = { ...p, d2: 0.5 };
  assert.ok(M.steady({ ...mixed, dimer: 1 }, 100).plc > M.steady(mixed, 100).plc);
});

test("DA depletion adds selective D2 loss, not generic D1 pruning", () => {
  for (const type of ["D1", "D2"]) {
    const x = setup(type, { practice: 0, snare: 0 });
    M.condition(x, 180);
    M.remodel(x, 10);
    assert.equal(x.p.mushroom < 600, type === "D2");
  }
});

test("High-drive and low-clearance settings stay bounded over the test window", () => {
  const x = setup("D2", { dat: 0, tonic: 20, cav: 2, snare: 2, glut: 100, gaba: 100,
    eps: 30, ips: 40, stubby: 1000, mushroom: 1500, ampa: 2, nmda: 2, current: 600 });
  M.condition(x, 60);
  const physiological = v => v >= -95 - 1e-9 && v <= 32 + 1e-9;
  for (let i = 0; i < 4000; i++) {
    M.tick(x);
    assert.ok(physiological(x.c.v) && physiological(x.c.dend));
    assert.ok(Object.values(x.t).every(v => Number.isFinite(v) && v >= 0));
    assert.ok(Object.values(x.s).every(v => Number.isFinite(v) && v >= 0));
  }
});

function quiet(changes = {}) {
  return setup("D1", { current: 0, glut: 0, gaba: 0, ...changes });
}

test("The current clamp's symmetry reduction agrees with the unsimplified tree", () => {
  const x = quiet();
  const small = M.cable.create(x.m, true);
  for (let ms = 0; ms < 80; ms++) {
    for (const c of [small, x.c]) {
      for (let i = 0; i < 10; i++) M.cable.integrate(c, x.p, x.m, 415);
      M.cable.metabolism(c, x.p, 0, 0);
    }
    assert.ok(Math.abs(x.c.v - small.v) < 1e-6);
  }
  assert.ok(small.nodes[1].spikes > 0);
});

test("A distal cluster is more local than the same proximal input; GABA shunts locally", () => {
  const trial = (id, inhibit) => {
    const x = quiet();
    M.volley(x, id, false);
    let local = -100, soma = -100;
    for (let t = 0; t < 75; t++) {
      if (t === 4 && inhibit) M.fire(x, "ips", id);
      M.tick(x);
      local = Math.max(local, x.c.nodes[id].v);
      soma = Math.max(soma, x.c.v);
    }
    return { local, soma, nodes: x.c.nodes };
  };
  const near = trial(4), far = trial(7), shunted = trial(7, true);
  assert.ok(far.local > near.local && far.soma < near.soma);
  assert.ok(far.nodes[7].ca > far.nodes[14].ca && far.nodes[7].atp < far.nodes[14].atp);
  assert.ok(shunted.local < far.local && shunted.soma < far.soma);
});

test("Axonal propagation and calcium-dependent GABA output are distinct from a dopamine burst", () => {
  const trial = changes => {
    const x = quiet(changes);
    M.volley(x, 7, true);
    return run(x, 120);
  };
  const x = trial(), blocked = trial({ nav: 0 });
  const [soma, ais, shaft, bouton] = x.c.nodes;
  assert.ok(ais.lastAP < soma.lastAP && ais.lastAP < shaft.lastAP && shaft.lastAP < bouton.lastAP);
  assert.ok(x.c.released > 0.01 && x.c.ready < 1);
  assert.equal(blocked.c.nodes[3].spikes, 0);
  assert.ok(blocked.c.released < 0.001);
  assert.deepEqual(blocked.t, x.t);
  const silent = quiet({ vdcc: 0 });
  for (let i = 0; i < 40; i++) M.tick(silent, false, i < 10 ? 950 : 0);
  assert.ok(silent.c.nodes[3].spikes > 0);
  assert.equal(silent.c.released, 0);
});

test("Local pumps, ER stores and energy recover without borrowing ATP from the DA terminal", () => {
  const x = quiet({ fuel: 0 });
  M.volley(x, 7, false);
  run(x, 1400);
  const { atp, sodium, er } = x.c.nodes[7];
  assert.ok(atp < 0.1 && x.t.atp === 1);
  x.p.fuel = 1;
  run(x, 2200);
  const tip = x.c.nodes[7];
  assert.ok(tip.atp > 0.9 && tip.sodium < sodium && tip.er > er);
  const blocked = run(quiet({ serca: 0, translation: 0 }), 3200);
  assert.ok(blocked.c.nodes[7].er < 0.1);
  assert.ok(blocked.c.protein < x.c.protein && blocked.c.nodes[7].weight < tip.weight);
  const matched = structuredClone(x);
  matched.c.protein = blocked.c.protein;
  assert.ok(M.remodel(matched, 10).ltp < M.remodel(x, 10).ltp);
});

function specimen(key, changes = {}) {
  return M.create({ ...M.defaults("D1", key), current: 0, glut: 0, gaba: 0, ...changes });
}

test("Traces retain dendritic length, branching and all Feb27n contact classes", () => {
  for (const [key, length, branches] of [["msn", 4206.5, 8], ["l3", 8419.74, 11]]) {
    const { c } = specimen(key);
    const g = anatomy.geometry(key);
    assert.ok(Math.abs(g.length - length) < 0.02);
    assert.equal(c.primary.length, branches);
    for (const n of c.nodes.slice(4)) {
      assert.ok(n.parent < n.id && n.link > 0 && n.cap > 0);
      assert.deepEqual(g.paths[n.id][0], g.paths[n.parent].at(-1));
      for (const i of n.sites) assert.equal(c.sites[i].node, n.id);
    }
    assert.ok(c.sites.every(s => s.observed === (key === "l3")));
    if (key === "l3") {
      assert.deepEqual(c.counts, [3607, 1273, 625]);
      assert.deepEqual(new Set(c.sites.map(s => c.nodes[s.node].kind)), new Set([3, 4]));
      assert.equal(new Set(c.sites.map(s => s.id)).size, 5505);
    }
  }
});

test("L3 uses the recorded rest and adapting discharge, not the MSN sweep", () => {
  const s = specimen("l3");
  assert.equal(s.c.v, -62.14);
  assert.equal(s.m.threshold, -44);
  const times = M.step(s.p, s.m, 230);
  assert.ok(times.length > 5 && times.at(-1) - times.at(-2) > times[1] - times[0]);
  assert.equal(s.time, 0);
  assert.equal(s.c.released, 0);
  for (let i = 0; i < 50; i++) M.tick(s, false, i < 10 ? 950 : 0);
  assert.ok(s.c.nodes[3].spikes > 0 && s.c.released > 0.01);
});

test("Increasing an annotated neck resistance isolates the head and delays calcium escape", () => {
  function trial(neck) {
    const s = specimen("l3", { neck }), x = s.c.nodes[78];
    const i = x.sites.find(i => s.c.sites[i].resistance > 70);
    M.fire(s, "eps", x.id, 1, i);
    M.tick(s);
    const head = s.c.sites[i];
    const drop = Math.abs(x.v - x.v * head.fraction);
    const shaft = x.v;
    run(s, 74);
    assert.ok(x.sites.every(j => j === i || s.c.sites[j].calcium === 0));
    return { shaft, drop, calcium: head.calcium };
  }
  const open = trial(0.1), narrow = trial(3);
  assert.ok(narrow.drop > open.drop && narrow.shaft < open.shaft && narrow.calcium > open.calcium);
});

test("Four species balance across membrane flux, glia, stores, diffusion and contact loss", () => {
  for (const key of ["msn", "l3"]) {
    const s = specimen(key), { c } = s;
    c.nodes[7].tracer = 100;
    M.volley(s, 7, true);
    for (let i = 0; i < 160; i++) {
      if (i === 9) M.fire(s, "ips", 7);
      if (i === 14) anatomy.remove(c, c.sites[c.nodes[7].sites[0]]);
      M.tick(s, false, i < 10 ? 950 : 0);
    }
    assert.ok(c.nodes[c.nodes[7].parent].tracer > 0 && c.nodes[7].tracer < 100);
    assert.ok(Math.abs(c.nodes.reduce((t, n) => t + n.tracer, 0) - 100) < 1e-8);
    assert.ok(c.nodes.every(n => [...n.ions, ...n.outside, n.buffer, n.erPool, n.mitoPool].every(v => v >= 0)));
    assert.ok(ions.totals(c).every((v, i) => Math.abs(v / c.initialIons[i] - 1) < 1e-10));
  }
});

// Isolate the slower processes without integrating 10 voltage solves per ms.
function slow(sim, ms) {
  for (let i = 0; i < ms; i++) {
    sim.c.ms++;
    systems.advance(sim.c, sim.p, 0.35);
  }
  return sim.c;
}

test("Mitochondrial material is retained through transit and division, and lost via tagging", () => {
  const s = specimen("msn");
  const mass = c => c.organelles.reduce((t, a) => t + a.mass, 0);
  const before = mass(s.c);
  const c = slow(s, 3500);
  assert.ok(c.turnover.moves && c.turnover.fissions && c.turnover.fusions);
  assert.equal(mass(c), before);
  s.p.mfn = 0;
  s.p.pink1 = 0;
  c.organelles[0].damage = 0.95;
  slow(s, 1000);
  assert.equal(c.turnover.cleared, 0);
  s.p.pink1 = 1;
  slow(s, 1000);
  assert.ok(c.turnover.cleared > 0);
  assert.equal(mass(c) + c.turnover.removedMass, before);
});

test("Respiratory blockade backs up NADH, lowers local ATP and preserves the TCA carrier pool", () => {
  const normal = slow(specimen("msn"), 5000);
  const s = specimen("msn", { civ: 0 }), c = slow(s, 5000);
  assert.ok(normal.atp > 0.8 && c.atp < 0.2 && s.t.atp === 1);
  assert.ok(normal.nodes[0].bio.nadh < c.nodes[0].bio.nadh);
  for (const x of c.nodes) {
    const b = x.bio;
    assert.ok(Object.values(b).every(v => v >= 0 && Number.isFinite(v)));
    assert.ok(Math.abs(b.citrate + b.alphaKG + b.succinate + b.malate + b.oaa - 0.3) < 1e-9);
  }
});

test("Gene-specific expression and transport alter local AMPA support, not the incoming DA terminal", () => {
  const normal = slow(specimen("msn"), 7500);
  const s = specimen("msn", { gria1: 0 }), c = slow(s, 7500);
  assert.ok(c.genes[0].rna < 0.02 && c.genes[1].rna > 0.8);
  assert.ok(c.nodes[7].weight < normal.nodes[7].weight / 2 && s.t.da === 25);
  const stalled = slow(specimen("msn", { trafficking: 0 }), 7500);
  assert.ok(stalled.genes[0].cargo > normal.genes[0].cargo && stalled.nodes[7].weight < normal.nodes[7].weight);
});

test("EAAT reduces spillover; sustained damage prunes contacts only with microglial response", () => {
  const trial = (eaat, microglia) => {
    const { c, p } = specimen("msn", { eaat, microglia, injury: 1 });
    c.nodes[7].glutamate = 1;
    for (let i = 0; i < 2200; i++) {
      c.ms++;
      ions.advance(c, p, 0);
    }
    return c;
  };
  const a = trial(1, 1), b = trial(0, 0);
  assert.ok(a.glia.glutamate < b.glia.glutamate && a.glia.pruned > 0 && !b.glia.pruned);
  assert.equal(a.sites.filter(s => !s.alive).length, a.glia.pruned);
});

test("Nearby but disconnected arbors share extracellular solute, not intracellular tracer", () => {
  const s = specimen("l3");
  const { nodes } = s.c;
  const pair = s.c.neighbors.find(({ i, j }) => nodes[i].branch !== nodes[j].branch &&
    nodes[i].depth > 1 && nodes[j].depth > 1);
  nodes[pair.i].tracer = nodes[pair.i].glutamate = 1;
  M.tick(s);
  assert.ok(nodes[pair.j].glutamate > 0);
  assert.equal(nodes[pair.j].tracer, 0);
});
