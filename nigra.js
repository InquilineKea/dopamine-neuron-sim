"use strict";

function makeNigra() {
  const trace = typeof module === "undefined" ? NigraTrace : require("./sources/nigra-trace.js");
  const channels = typeof module === "undefined" ? ActiveChannels : require("./channels.js");
  let geometry;

  // Preserve the measured paths (x,y,z,diameter in um) and the axon-bearing
  // dendrite. Integrate axial resistance and lateral area along each taper.
  function reconstruct() {
    if (geometry) return geometry;
    const sections = [], ends = [];
    for (const [branch, path] of trace.paths.entries()) {
      let start = 0, length = 0, resistance = 0, area = 0;
      let parent = ends[trace.parents[branch]] ?? -1;
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1], b = path[j];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        length += d;
        area += Math.PI * d * (a[3] + b[3]) / 2;
        resistance += d / (523.6 * a[3] * b[3]);
        if (j !== path.length - 1 && (branch === 0 || length < (branch === 59 ? 40 : 70))) continue;
        if (!length) continue;
        const link = parent < 0 ? 0 : 2 / (resistance + sections[parent].resistance);
        sections.push({ branch, parent, link, resistance, length, cap: area * 0.01,
          points: path.slice(start, j + 1) });
        parent = sections.length - 1;
        start = j;
        length = area = resistance = 0;
      }
      ends.push(parent);
    }
    geometry = { sections, ais: ends[58], axon: ends[59] };
    return geometry;
  }

  function create(brake) {
    const { sections, ais, axon } = reconstruct();
    const nodes = sections.map(({ branch, parent, link, cap }) => ({
      branch, parent, link, cap, v: -63, peak: -63, gates: channels.gates(-63),
      ca: 0.12, g: 0, rhs: 0, iNa: 0, iK: 0, iCa: 0, spikes: 0, last: -10000
    }));
    const cell = { nodes, ais, axon, time: 0, spikes: [], pending: [], arrivals: 0, lastArrival: -10000,
      localDA: 0, d2: 0, calcium: 0, drive: 0, released: 0, stimulus: 0 };
    if (brake) {
      const slow = Float64Array.from({length:2601}, (_, i) =>
        1 / (1 + Math.exp((brake.halfNa - (i / 10 - 140)) / 3)));
      for (const x of nodes) x.slow = 1;
      cell.meter = { brake, slow, atp:2500, katp:0, cost:0, generated:0, ca:0 };
    }
    return cell;
  }

  function integrate(cell, p, current) {
    const { nodes, meter } = cell;
    const dt = cell.fine ? .05 : .1;
    const b = meter?.brake, leak = .034 * (b?.leak ?? 1), capacitive = (b?.cm ?? 1) / dt;
    if (meter) {
      const ratio = meter.atp / (3000 - meter.atp);
      meter.katp = b.katp / (1 + (ratio / b.halfATP) ** 4);
    }
    for (const x of nodes) {
      const y = x.gates, axonal = x.branch >= 58;
      const v = x.v, c = x.cap, f = channels.step(x, axonal, cell.fine);
      y.hcn += (f.hcn - y.hcn) * (cell.fine ? 1 - Math.sqrt(1 - .00067) : .00067);
      if (b?.slowNa) {
        const depol = meter.slow[Math.max(0,Math.min(2600,Math.round(1400 + 10 * v)))];
        x.slow += dt * ((1 - depol) * (1 - x.slow) / (x.nav?.recovery ?? b.recovery) - depol * x.slow / b.inactivation);
      }
      const na = p.sncNa * (x.nav?.density ?? (axonal ? 90 : 28)) * y.m ** 3 * y.h * (x.slow ?? 1);
      const k = p.sncK * (axonal ? 38 : 18) * y.k ** 4;
      const a = axonal ? 0 : 1.1 * y.a ** 3 * y.b * (b?.aType ?? 1);
      const ca = axonal ? 0 : 0.045 * p.sncCa * y.l ** 2;
      const sk = axonal ? 0 : 0.14 * p.sncSK * x.ca ** 3 / (0.015625 + x.ca ** 3);
      const ih = axonal ? 0 : p.hcn * 0.025 * y.hcn;
      const girk = axonal ? 0 : 0.027 * cell.d2;
      const leakNa = axonal ? 0 : 0.021 * p.pace * (1 - 0.25 * cell.d2);
      const gK = k + a + sk + girk + (meter && (axonal || !x.branch) ? x.local?.katp ?? meter.katp : 0);
      x.iNa = c * na * (55 - v);
      x.iK = c * gK * (-90 - v);
      x.iCa = c * ca * (115 - v);
      x.ca += dt * (ca * (115 - v) * 0.019 - x.ca / (b?.caTau ?? 95));
      if (meter) { x.gNa = na; x.gPace = leakNa; x.gCa = ca; }
      x.g = c * (capacitive + leak + na + gK + ca + ih + leakNa) + x.link;
      x.rhs = c * (v / dt * (b?.cm ?? 1) - leak * 67 + 55 * na - 90 * gK + 115 * ca - 35 * ih);
    }
    nodes[0].rhs += current;
    if (cell.axonInput) nodes[cell.axonInput.index].rhs += cell.axonInput.current;
    for (let i = nodes.length - 1; i > 0; i--) {
      const x = nodes[i], up = nodes[x.parent], w = x.link / x.g;
      up.g += w * (x.g - x.link);
      up.rhs += w * x.rhs;
    }
    cell.time += dt;
    let sodium = 0, calcium = 0;
    for (let i = 0; i < nodes.length; i++) {
      const x = nodes[i];
      const v = (x.rhs + (i ? x.link * nodes[x.parent].v : 0)) / x.g;
      if (v >= -5 && x.v < -5 && cell.time - x.last > 2) {
        x.last = cell.time;
        x.spikes++;
        if (!i) {
          cell.localDA += 1;
          cell.spikes.push(cell.time);
        }
        // Only a propagated distal crossing can drive the virtual projection.
        if (i === cell.axon && p.connected) cell.pending.push(cell.time + 8);
      }
      if (meter) {
        const inward = x.cap * Math.max(0, x.gNa * (55 - v) - x.gPace * v);
        // Local pumps replace, rather than duplicate, the global axonal debit.
        if (!x.local) sodium += inward;
        if (cell.projection && i >= cell.ais) cell.projection.step(i, x, v, cell.time, dt, inward);
        calcium += x.cap * Math.max(0, x.gCa * (115 - v));
      }
      x.v = v;
      x.peak = Math.max(x.peak, v);
    }
    if (meter) {
      // Solved pA ms -> elementary charges. Charge 1 ATP per 3 Na or 1 Ca.
      const charges = dt * 1e-15 / 1.602176634e-19;
      const cost = charges * (sodium / 3 + calcium / 2);
      const generation = dt * (3000 - meter.atp) / b.refuel;
      meter.cost += cost;
      meter.ca += charges * calcium / 2;
      meter.generated += generation * b.volume * 602.2;
      meter.atp += generation - cost / (b.volume * 602.2);
      if (!(meter.atp > 0 && meter.atp < 3000)) throw Error("SNc ATP out of bounds");
    }
  }

  function advance(cell, p, stimulus) {
    cell.stimulus = stimulus + p.sncCurrent;
    cell.localDA *= 0.995;
    cell.d2 += (p.sncD2 * cell.localDA / (2 + cell.localDA) - cell.d2) / 140;
    for (const x of cell.nodes) x.peak = -Infinity;
    for (let j = 0; j < (cell.fine ? 20 : 10); j++) integrate(cell, p, cell.stimulus);
    while (cell.spikes[0] <= cell.time - 1000) cell.spikes.shift();
    if (!p.connected) cell.pending.length = 0;
    // Ca decays over 12 ms; the cubic fusion drive from an isolated impulse
    // integrates to one spike equivalent. Do not add prescribed tonic input.
    cell.calcium *= Math.exp(-1 / 12);
    while (cell.pending[0] <= cell.time + 1e-7) {
      cell.lastArrival = cell.pending.shift();
      cell.arrivals++;
      cell.calcium += 0.6 * p.pq + 0.4 * p.nType;
    }
    cell.drive = 1000 * (1 - Math.exp(-1 / 4)) * Math.min(2, cell.calcium ** 3);
    return cell.drive;
  }
  return { reconstruct, create, advance };
}
const Nigra = makeNigra();
if (typeof module !== "undefined") module.exports = Nigra;
