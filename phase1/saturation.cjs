"use strict";

const assert = require("node:assert/strict");
const { M, D, F, condition, parameters, profiles, patterns, duration, gross, balanced, csv } = require("./assay.cjs");

// Check whether changing chemistry changes either dopamine input to the MSN,
// including during the voltage probe, not just peak or total release.
const starts = Object.fromEntries(["combined","dual","lowTH","highTH"].map(k => [k,condition(profiles[k])]));
const rows = [];
for (let id = 9; id <= 24; id++) {
  const seed = Math.imul(2654435761, id) >>> 0;
  for (const pattern of ["tonic","mid3","snc","spaced9"]) {
    const times = patterns[pattern];
    let expected;
    for (const [name, initial] of Object.entries(starts)) {
      const s = structuredClone(initial), p = {...M.defaults("D1","circuit"),...parameters(profiles[name])};
      s.field = F.create({...s.quanta,seed},.21,D.external(s));
      const trace = [s.field.local];
      let arrivals = 0, minVes = s.x.vda, cost;
      for (let t = 1; t <= duration + 50; t++) {
        if (times[arrivals] === t) arrivals++;
        D.advance(s,p,0,M.nqoCapacity(s,p),.001,true,arrivals);
        minVes = Math.min(minVes,s.x.vda);
        trace.push(s.field.local,D.external(s));
        if (t === duration) cost = gross(s);
      }
      if (!expected) expected = trace;
      const maxDifference = trace.reduce((mx,x,i)=>Math.max(mx,Math.abs(x-expected[i])),0);
      assert(Number.isFinite(maxDifference));
      rows.push({name,pattern,seed,minVes,damage:cost,maxDifference,balance:balanced(s)});
    }
  }
}
csv(rows);
