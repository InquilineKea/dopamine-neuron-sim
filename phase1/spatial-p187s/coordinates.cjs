"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const M = require("../../model.js");
const T = require("../../pulse-trace.js");
const N = require("../../nigra.js");

function checked(name, digest) {
  const bytes = fs.readFileSync(path.resolve(__dirname, "../..", name));
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), digest);
  return bytes.toString();
}
checked("sources/nigra-trace.js", "b0bcd8fa9fc098f26d759adbba7401d6e0285d5d50e50410bf745c66e2ea5447");
checked("sources/traces.js", "17c5c12c111f951904a40b295afc0f46cdbac433f009e730bd4c3536620fdddf");
// Keep the original metering hook pinned; compare against the live unbraked solver below.
const code = checked("phase1/model/nigra.js", "fd61e109ac039037a0fadbd57f0dcd7b1489904896c3dfe3854d4adae55783f1");
// Observe each solved 0.1 ms voltage, not the 1 ms trace or the explicit pre-solve current.
const hook = "      x.v = v;";
assert.equal(code.split(hook).length, 2);
const metered = vm.runInThisContext(`(function(NigraTrace,ActiveChannels,module){
${code.replace(hook, `      if (cell.counting) {
        const sodium = p.sncNa * (x.branch >= 58 ? 90 : 28) * x.gates.m ** 3 * x.gates.h;
        const leak = x.branch >= 58 ? 0 : 0.021 * p.pace * (1 - 0.25 * cell.d2);
        cell.charge += dt * x.cap * (sodium * (55 - v) - leak * v);
      }
${hook}`)}
return Nigra;})`)(require("../../sources/nigra-trace.js"), require("../../channels.js"));
const p = M.defaults("D1", "circuit");
const ms = 1600;
function pace(name, current, onset, duration) {
  const cell = metered.create(), plain = N.create(), arrivals = [];
  cell.charge = 0;
  for (let t = -200; t < ms; t++) {
    const stimulus = t >= onset && t < onset + duration ? current : 0;
    const old = cell.arrivals;
    cell.counting = t >= 0;
    metered.advance(cell, p, stimulus);
    N.advance(plain, p, stimulus);
    assert.equal(cell.arrivals, plain.arrivals);
    if (t >= 0 && cell.arrivals > old) arrivals.push(t + 1);
  }
  assert.deepEqual(cell.nodes, plain.nodes);
  assert(cell.charge > 0 && arrivals.length <= 8);
  return {name, current, onset, duration, arrivals, atpNa: cell.charge * 1e-15 / (3 * 1.602176634e-19)};
}
const schedules = [pace("tonic",0,0,ms),pace("steady",2,0,ms),pace("cue400",125,400,150),pace("cue700",125,700,150)];
const source = M.create(p);
for (let t=0; t<200; t++) M.tick(source);
const distance = (a,b) => Math.hypot(...a.map((x,i) => x-b[i]));
const offset = (s, gap) => s.tip.map((x,i) => x+gap*(x-s.foot[i])/distance(s.tip,s.foot));
const mushroom = source.c.sites.filter(s=>s.type===1 && s.alive && distance(s.tip,s.foot)>1);
// Same-segment pairs near the requested Euclidean separation; sites are
// hypothetical extensions along each neck, not an observed synaptic pairing.
const used = new Set();
const pairs = [];
for (const target of [1.5, 4, 8]) {
  const options = [];
  for (const a of mushroom) for (const b of mushroom) {
    if (a.i>=b.i || a.node!==b.node || distance(a.foot,b.foot)<0.5) continue;
    const gap = distance(a.tip,b.tip);
    if (Math.abs(target-gap)>0.65) continue;
    options.push({a,b,gap});
  }
  options.sort((u,v)=>Math.abs(u.gap-target)-Math.abs(v.gap-target));
  let n=0;
  for (const {a,b,gap} of options) {
    if (used.has(a.node)) continue;
    const spikes = [a,b].map(s=>offset(s,1));
    if (distance(...spikes)<0.8) continue;
    pairs.push({target, gap, node:a.node, ids:[a.id,b.id], feet:[a.foot,b.foot], probes:[a.tip,b.tip],
      sources:spikes, radii:spikes.map(v=>[distance(v,a.tip),distance(v,b.tip)])});
    used.add(a.node);
    if (++n===4) break;
  }
  assert.equal(n,4);
}

// Both readouts receive the same NMDA calcium replay. Cortical input alone
// cannot reveal which source was active, even without sensor noise.
const index = 474;
const calcium = [];
for (const train of [false,true]) {
  const s = T.start(source,index,{dataset:"native",chemistry:{profile:"striatal"}});
  s.snc = null;
  const site = s.c.sites[index], values = [];
  const hooks = {
    terminal(cell) { cell.t.da=20; return {release:0}; },
    signaling(cell) {
      T.signaling(cell);
      values.push(site.mol.local.ca);
    }
  };
  for (let t=0; t<ms; t++) {
    if (train && t<100 && t%20===0) M.fire(s,"eps",site.node,1,index);
    M.tick(s,false,0,null,null,hooks);
  }
  assert(site.alive && values.length===ms && values.every(Number.isFinite));
  calcium.push(values);
}
assert(Math.max(...calcium[1])>Math.max(...calcium[0]));
console.log(JSON.stringify({ms,schedules,pairs,calcium,calciumSite:source.c.sites[index].id,
  compartments:N.reconstruct().sections.length}));
