"use strict";

const assert = require("node:assert/strict");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");
const {response, expose, compare} = require("./exposure.cjs");

const profiles = {
  surface:{}, rim:{sourceBias:-.6}, uniform:{sourceBias:0,surfaceFraction:0},
  enriched:{nqoNear:8}, mixed:{microdomains:false}
};

function diagnose(cells,p) {
  if(!p.microdomains) return null;
  const fields=cells.map(a=>a.domains);
  const mean=key=>fields.reduce((v,m)=>v+m[key],0)/fields.length;
  const ratio=(a,b)=>b>0?a/b:null;
  const maxError=Math.max(...cells.flatMap(a=>{
    const e=B.audit(a);
    return [Math.abs(e.proteinSites),Math.abs(e.intracellular),e.localFlux];
  }));
  assert(maxError<1e-9);
  return {shells:p.shells,dq:p.dq,sourceBias:p.sourceBias,surfaceFraction:p.surfaceFraction,
    nqoNear:p.nqoNear,initialSites:p.proteinSites,surfaceAdduct:mean("surfaceAdduct"),
    bulkAdduct:mean("bulkAdduct"),nearReduction:mean("nearReduction"),
    surfaceOverMean:ratio(mean("surfaceArea"),mean("meanArea")),rimOverMean:ratio(mean("rimArea"),mean("meanArea")),
    localPeak:Math.max(...fields.map(m=>m.peak)),maxError};
}

// Short, fully coupled solver with actual one-ms return to each bouton.
function direct(regime,profile,holo,shells=20) {
  const p=B.config(regime,{microdomains:true,...profiles[profile],shells,holo});
  const cells=X.sites.map(()=>B.create(p));
  const r=X.cycle(X.cube(1,1,X.tonic),cells,p,X.program(p.high));
  const massError=r.error+cells.reduce((s,a)=>s+B.audit(a).carbon,0);
  assert(Math.abs(massError)<1e-9);
  const target=cells[6];
  return {regime,profile,holo,seconds:1.6,dtMs:1,dat:1,massError,domains:diagnose(cells,p),
    target:{D_quinone:target.dQ,D_DOPAL:target.dD,reducedQ:target.reducedQ,peakQ:target.peakQ,
      profile_uM:target.domains?Array.from(target.domains.q):null}};
}

if(require.main===module) {
  const [name,mode="surface",step="20"]=process.argv.slice(2);
  if(name==="direct") {
    for(const n of [10,20,40,80]) console.log(JSON.stringify(direct(7,"surface",1,n)));
    for(const profile of ["mixed","uniform","rim","enriched"])
      console.log(JSON.stringify(direct(7,profile,1)));
  } else {
    const regime=Number(name), dtMs=Number(step);
    assert([1,2,7].includes(regime) && Object.hasOwn(profiles,mode) && [10,20].includes(dtMs));
    const kernel=response(1,dtMs);
    function run(holo) {
      const p=B.config(regime,{microdomains:true,holo,...profiles[mode]});
      const trial=expose(p,1,14400,dtMs,kernel);
      Object.assign(trial.summary,{profile:mode,domains:diagnose(trial.cells,p)});
      return trial;
    }
    const wt=run(1);
    console.log(JSON.stringify(compare(wt,wt)));
    console.log(JSON.stringify(compare(wt,run(.05))));
  }
}
module.exports={direct};
