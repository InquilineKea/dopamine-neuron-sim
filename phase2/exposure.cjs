"use strict";

const assert = require("node:assert/strict");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");
const {response,train} = require("../burst-protocol.js");

const sum = xs => xs.reduce((a,b)=>a+b,0);
const mean = (a,key) => sum(a.map(s=>s[key]))/a.length;

function expose(p,dat,seconds,dtMs,kernel) {
  const records=[];
  const job=train(p,X.program(p.high),seconds,dtMs,kernel,(t,cells)=>
    records.push([t/1000,mean(cells,"dQ"),mean(cells,"dD"),mean(cells,"gsh")]));
  let step;
  do { step=job.next(); } while(!step.done);
  const {cells,released,net,relativeError,tau,tauTotal,postNadir}=step.value;
  for(const a of cells) {
    const check=B.audit(a);
    assert(Math.abs(check.atp)/a.spent<1e-9 && Math.abs(check.costs)/a.spent<1e-9);
    assert(Math.abs(check.thiol)/Math.max(1,a.startGsh)<1e-9 && Math.abs(check.cofactor)<1e-7);
    assert(Math.abs(check.cysteine)/Math.max(1,a.startCys)<1e-9);
    assert(Math.abs(check.reducing)/Math.max(1,a.replenished)<1e-9);
    if(a.domains) assert(Math.max(Math.abs(check.proteinSites),Math.abs(check.intracellular),check.localFlux)<1e-9);
  }
  const minGsh=Math.min(...cells.map(a=>a.gsh));
  return {cells,records,summary:{
    regime:p.regime,holo:p.holo,wt:p.wt,dat,seconds,dtMs,ellDAT:Math.sqrt(X.D*X.km/(4.5*dat)),
    bathNM:kernel.bath*1000,ambientTurnover:kernel.ambientPerSecond*seconds,
    competition:p.competition,turnoverHours:p.turnoverHours,kmGcl:p.kmGcl,cysteine:p.cysteine,
    importCap:p.cys*p.cysteineCap,reoxidation:p.reoxidation,rearrange:p.rearrange,
    da:released,atp:sum(cells.map(a=>a.spent))*B.units,postNadir,
    D_DOPAL:mean(cells,"dD"),D_quinone:mean(cells,"dQ"),minGsh,
    tauGsh_s:tau,tauTotalGsh_s:tauTotal,conjugated:mean(cells,"conjugated"),newGsh:mean(cells,"newGsh"),
    finalGsh:mean(cells,"gsh"),totalThiol:mean(cells,"gsh")+2*mean(cells,"gssg"),
    basalLoss:mean(cells,"basalLoss"),finalCys:mean(cells,"freeCys"),importedCys:mean(cells,"importedCys"),
    gsDA:mean(cells,"gsDA"),gsAC:mean(cells,"gsAC"),cysDA:mean(cells,"cysteinyl"),
    reducedQ:mean(cells,"reducedQ"),reducedAC:mean(cells,"reducedAC"),
    cyclized:mean(cells,"cyclized"),reoxidized:mean(cells,"reoxidized"),rearranged:mean(cells,"rearranged"),
    peakThiolError:Math.max(...cells.map(a=>Math.abs(B.audit(a).thiol))),
    peakCysError:Math.max(...cells.map(a=>Math.abs(B.audit(a).cysteine))),
    nqoTurnover:mean(cells,"nqo"),cycle:mean(cells,"cycle"),peakQ:Math.max(...cells.map(a=>a.peakQ)),
    saturation:Math.max(...cells.map(a=>a.peakQ))/p.kmQ,Da:mean(cells,"keff")*.35**2/p.dq,
    terminalFill:mean(cells,"ves")/B.capacity,relativeError,netMolecules:net,tailFraction:kernel.tail
  }};
}
function compare(wt,variant) {
  assert(wt.records.length===variant.records.length && wt.summary.holo===1);
  let tDiv=null,peakRatio=0;
  const checkpoints=[];
  for(let i=0;i<wt.records.length;i++) {
    const [t,q]=wt.records[i], [u,v,d,g]=variant.records[i];
    assert.equal(t,u);
    if(q<=0) continue;
    peakRatio=Math.max(peakRatio,v/q);
    if(tDiv===null && v>=2*q) tDiv=t;
    if([60,300,900,1800,3600,7200,10800,14400,28800,43200].includes(t))
      checkpoints.push({t,D_quinone:v,D_DOPAL:d,gsh:g,ratio:v/q});
  }
  return {...variant.summary,tDiv,peakRatio,ratio5min:checkpoints.find(r=>r.t===300)?.ratio,
    ratioEnd:variant.summary.D_quinone/wt.summary.D_quinone,checkpoints};
}
if(require.main===module) {
  const [regime,dtMs=20,dat=1,seconds=14400]=process.argv.slice(2).map(Number);
  // Only the pre-specified matched pilot. No automatic fit or matrix launch.
  assert([1,2,7].includes(regime));
  const kernel=response(dat,dtMs);
  const run=holo=>expose(B.config(regime,{holo}),dat,seconds,dtMs,kernel);
  const wt=run(1);
  console.log(JSON.stringify(compare(wt,wt)));
  console.log(JSON.stringify(compare(wt,run(.05))));
}
module.exports={response,expose,compare};
