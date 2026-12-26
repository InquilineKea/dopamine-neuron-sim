"use strict";

const assert = require("node:assert/strict");
const B = require("./terminal.cjs");

// Resting, one-factor diagnostics. Keep GSH reserve fixed when changing the
// import cap: scaling both down together also reduces baseline GCL demand.
const scenarios = [{}, {turnoverHours:11}, {turnoverHours:15}, {cysteine:25},
  {cysteine:100}, {cys:.5}, {gcl:1.5}, {reoxidation:0}, {reoxidation:.1}];
for(const change of scenarios) {
  const p=B.config(1,{...change,damage:false}), a=B.create(p);
  for(let i=0;i<180000;i++) B.step(a,p,.02);
  const audit=B.audit(a);
  assert(Math.abs(audit.thiol)<1e-7 && Math.abs(audit.cysteine)<1e-7);
  assert(Math.abs(audit.carbon)<1e-7 && Math.abs(audit.costs/a.spent)<1e-9);
  console.log(JSON.stringify({seconds:3600,dtMs:20,change,initialGsh:a.startGsh,
    finalGsh:a.gsh,finalCys:a.freeCys,importedCys:a.importedCys,newGsh:a.newGsh,
    basalLoss:a.basalLoss,gshATP:a.gshCost,gsDA:a.gsDA,gsAC:a.gsAC,cysDA:a.cysteinyl,
    cyclized:a.cyclized,reoxidized:a.reoxidized,reducedQ:a.reducedQ,reducedAC:a.reducedAC,
    D_quinone:a.dQ,D_DOPAL:a.dD}));
}
