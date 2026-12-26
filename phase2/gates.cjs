"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");

function read(name,folder="calibrated") {
  return fs.readFileSync(path.join(__dirname,folder,`${name}.ndjson`),"utf8")
    .trim().split(/\r?\n/).map(JSON.parse);
}
function steady(oxidation) {
  const arms=[1,2].map(vmat=>{
    const p=B.config(1,{damage:false,oxidation,vmat});
    return {p,cell:B.create(p)};
  });
  // Slow depletion can outlast the original one-hour rest. Keep the original
  // 1e-6 uM / 600 s criterion and compare both arms at the same elapsed time.
  for(let seconds=600;seconds<=86400;seconds+=600) {
    for(const a of arms) {
      const before=a.cell.atp;
      for(let i=0;i<60000;i++) B.step(a.cell,a.p,.01);
      a.drift=a.cell.atp-before;
      if(seconds===3600) a.hour={atp_uM:a.cell.atp,drift_uM:a.drift};
    }
    if(seconds>=3600 && arms.every(a=>Math.abs(a.drift)<1e-6))
      return arms.map(({p,cell,hour,drift})=>{
        assert(cell.mitoDamage===0);
        return {vmat:p.vmat,oxidation,seconds,hour,atp_uM:cell.atp,drift_uM:drift,
          leakATP_uM:seconds*p.leakH*p.vmat/2.5,pumpATP_uM:cell.pumpCost,proteinATP_uM:cell.maintenance};
      });
  }
  throw Error("Resting ATP did not stabilize within one day");
}
function median(values) {
  const a=values.slice().sort((x,y)=>x-y);
  return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2;
}
function preflight() {
  const rows=Array.from({length:8},(_,i)=>read(`control-${9+2*i}`,"results")).flat();
  const seeds=[...new Set(rows.map(r=>r.seed))];
  assert.equal(seeds.length,16);
  assert.equal(rows.length,64);
  const pairs={};
  for(const name of ["spaced9","snc"]) {
    pairs[name]=seeds.map(seed=>{
      const match=train=>rows.find(r=>r.pattern===name && r.seed===seed && r.train===train);
      const rest=match(0), active=match(1);
      return {...active,pka:active.pka-rest.pka,camk:active.camk-rest.camk,
        delta10:active.ampa10-rest.ampa10,delta30:active.ampa30-rest.ampa30};
    });
  }
  return Object.fromEntries(["pka","camk","ampa","withoutCalcineurin","gain","fixedNs","fixedMv",
    "nativeNs","nativeMv","ampa10","ampa30","delta10","delta30"].map(key=>{
    const burst=pairs.snc.map(a=>a[key]), spaced=pairs.spaced9.map(a=>a[key]);
    assert([...burst,...spaced].every(Number.isFinite));
    return [key,{spaced:median(spaced),burst:median(burst),higher:burst.filter((v,i)=>v>spaced[i]).length,
      maxAbs:Math.max(...[...burst,...spaced].map(Math.abs))}];
  }));
}
function stress(name) {
  const [wt,low]=read(name);
  assert(wt.holo===1 && low.holo===.05 && wt.wt===low.wt && wt.dat===low.dat &&
    wt.regime===low.regime && wt.seconds===low.seconds && wt.seconds===14400 && low.dtMs===wt.dtMs);
  const p=B.config(low.regime);
  for(const arm of [wt,low]) {
    assert(arm.competition===p.competition && arm.bathNM===1000*X.tonic &&
      arm.turnoverHours===p.turnoverHours && arm.importCap===p.cysteineCap*p.cys);
    assert(Math.abs(arm.totalThiol+arm.conjugated+arm.basalLoss-arm.newGsh-2000*p.thiol)<1e-7);
  }
  assert(Math.abs(low.ratioEnd-low.D_quinone/wt.D_quinone)<1e-12);
  return {regime:low.regime,dtMs:low.dtMs,ratio5min:low.ratio5min,ratio4h:low.ratioEnd,
    maxRatio:low.peakRatio,tDiv_s:low.tDiv,tauGsh_s:low.tauGsh_s,
    wtDq:wt.D_quinone,lowDq:low.D_quinone,wtDopal:wt.D_DOPAL,lowDopal:low.D_DOPAL,
    meanExport_uM_s:low.conjugated/low.seconds,cap_uM_s:low.importCap,
    initialGsh:2000*p.thiol,finalGsh:low.finalGsh,totalThiol:low.totalThiol,
    exportedFractionOfInitial:low.conjugated/(2000*p.thiol),
    netReplacedFraction:(low.newGsh-low.basalLoss)/low.conjugated,
    wtReducedAC:wt.reducedAC,lowReducedAC:low.reducedAC,wtReducedQ:wt.reducedQ,lowReducedQ:low.reducedQ};
}
const phase1Historical=preflight(), energy=steady(B.config(1).oxidation);
const withoutOxidation=steady(0);
const regimes=[1,2,7].map(i=>stress(`regime-${i}`));
const refined=stress("refined-7");
const rows=read("timing");
const blank=rows.find(r=>r.delay===null);
const delays=rows.filter(r=>!r.blocked && r.delay!==null)
  .map(r=>({delayMs:r.delay,delta10:r.ampa10-blank.ampa10,delta30:r.ampa30-blank.ampa30}));
const timing={delays,peakMs:delays.reduce((a,b)=>a.delta30>b.delta30?a:b).delayMs,
  publishedSpineGrowthPeakMs:600,
  blocked:rows.filter(r=>r.blocked).map(r=>({blocked:r.blocked,scaffold30:r.scaffold30}))};
const direct=[1,7].flatMap(r=>[[.5,1],[1,1],[2,1],[1,.5]].map(([dat,dx])=>{
  const [row]=read(`pde-${r}-${dat}-${dx}`);
  assert(row.regime===r && row.dx===dx && row.dat===dat && row.bathNM===X.tonic*1000 &&
    row.probes[0].median>=X.tonic && Math.abs(row.massErrorMolecules)<1e-9);
  const {bathNM,ellDAT,peakTonic,rD1,rD2,Da,gateContrast,pkaContrast,camkContrast,S10,S30,kernelL1,massErrorMolecules}=row;
  return {r,dat,dx,bathNM,medianNM:1000*row.probes[0].median,ellDAT,peakTonic,rD1,rD2,Da,gateContrast,
    pkaContrast,camkContrast,S10,S30,kernelL1,massErrorMolecules};
}));
// Explicit numerical screens, not biological definitions of equivalence or LTP.
const similar=x=>Math.abs(x-1)<=.05;
const delayed=r=>similar(r.ratio5min) && r.tDiv_s!==null && r.tDiv_s>300 && r.ratio4h>=2;
const gates={
  damageFreeATP:energy.every(a=>Math.abs(a.drift_uM)<1e-6) && energy[1].atp_uM<energy[0].atp_uM &&
    withoutOxidation[1].atp_uM<withoutOxidation[0].atp_uM,
  baseline:similar(regimes[0].ratio5min)&&similar(regimes[0].ratio4h),
  aged:delayed(regimes[1]),highDuty:delayed(regimes[2])&&delayed(refined),
  persistentContrast:direct.every(r=>r.S10>1e-6 && r.S30>1e-6),
  captureControls:timing.blocked.length===4 && timing.blocked.every(r=>r.scaffold30===0)
};
console.log(JSON.stringify({gates,hold:!Object.values(gates).every(Boolean),energy,withoutOxidation,
  timing,regimes,refined,direct,phase1Historical},null,2));
