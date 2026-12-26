"use strict";

const assert = require("node:assert/strict");
const {replay,readout} = require("../spine-assay.js");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");
const {response} = require("./exposure.cjs");

const labels=["target","untagged","off2","off4","off8"];
const sum=a=>a.reduce((u,v)=>u+v,0);
function quantile(a,p) {
  const v=a.slice().sort((x,y)=>x-y);
  return v[Math.ceil(p*v.length)-1];
}

function checkKernel(spatial,dat) {
  // Same real releases as in the direct PDE. Compare predicted shell
  // transfers over time, not just the nearly conserved final sum.
  const {out}=response(dat,1,8000,spatial.bath);
  let error=0;
  for(let t=0;t<spatial.ledger.length;t++) {
    const predicted=new Float64Array(8);
    for(const {t:start,id,q} of spatial.packetsSent) {
      if(start>t+1) break;
      for(let j=0;j<8;j++) predicted[j]+=q*out[t+1-start][j^id];
    }
    for(let j=0;j<8;j++) error+=Math.abs(predicted[j]-spatial.ledger[t][j]);
  }
  return error/sum(spatial.removed);
}
function spatialPilot(regime,dat,dx,seed=42,bathNM=X.tonic*1000) {
  const p=B.config(regime), cells=X.sites.map(()=>B.create(p)), events=X.program(p.high,seed);
  const bath=bathNM/1000;
  const cube=X.cube(dat,dx,bath);
  const r=X.cycle(cube,cells,p,events);
  const massErrorMolecules=r.error+sum(cells.map(a=>B.audit(a).carbon));
  assert(Math.abs(massErrorMolecules)<1e-9);
  const kernelL1=checkKernel(r,dat);
  const input=replay(), tonicDrive=new Float64Array(1600).fill(bath/(1.5+bath));
  const zero=[false,true].map(train=>readout(input,train,tonicDrive,bath));
  const probes=r.sensors.map((sensor,i)=>{
    const tag=i!==1, raw=readout(input,tag,sensor.trace,bath), blank=zero[+tag];
    const delta=Object.fromEntries(Object.keys(raw).map(key=>[key,raw[key]-blank[key]]));
    const median=quantile(sensor.concentration,.50),p995=quantile(sensor.concentration,.995);
    return {name:labels[i],xyz:X.probes[i],tag,peak:sensor.peak,peakD1:sensor.peakD1,peakD2:sensor.peakD2,
      p995,median,peakTonic:median>0?p995/median:null,raw,delta};
  });
  const contrast=key=>probes[0].delta[key]-Math.max(...probes.slice(1).map(s=>s.delta[key]));
  const S10=contrast("ampa10"),S30=contrast("ampa30");
  const target=cells[6];
  const firstLocal=r.packetsSent.find(e=>e.id===6);
  const after=firstLocal?r.history.filter(row=>row[0]>=firstLocal.t && row[0]<firstLocal.t+120):[];
  const maxReturn=after.reduce((best,row)=>!best||row[4]>best[4]?row:best,null);
  return {regime,dat,dx,seed,seconds:1.6,holo:p.holo,wt:p.wt,ellDAT:Math.sqrt(X.D*X.km/(4.5*dat)),
    bathNM,ambientTurnover:r.ambientTurnover,tonicD1:bath/(1.5+bath),tonicD2:bath/(.02+bath),
    ellAtBath:Math.sqrt(X.D/(4.5*dat*X.km))*(X.km+bath),
    rD1:r.rD1,rD2:r.rD2,peakTonic:probes[0].peakTonic,peakQ:Math.max(...cells.map(a=>a.peakQ)),
    saturation:Math.max(...cells.map(a=>a.peakQ))/p.kmQ,Da:sum(cells.map(a=>a.keff))/8*.35**2/p.dq,
    tauGsh_s:null,tDiv:null,da:sum(r.released),atp:sum(cells.map(a=>a.spent))*B.units,
    targetATP:{pump:target.pumpCost,dat:target.datCost,ap:target.apCost,pmca:target.pmca,
      ncx:target.ncx,serca:target.serca,gsh:target.gshCost,protein:target.maintenance},
    targetPeakReturnMs:maxReturn?.[0]??null,targetPeakReturn:maxReturn?.[4]??null,
    targetATPAtPeakReturn:maxReturn?.[6]??null,
    D_DOPAL:sum(cells.map(a=>a.dD))/8,D_quinone:sum(cells.map(a=>a.dQ))/8,
    postNadir:Math.min(...r.history.filter(a=>a[0]>=(p.high?689:505)&&a[0]<=900).map(a=>a[6])),
    S10,S30,gateContrast:contrast("gate"),pkaContrast:contrast("pka"),camkContrast:contrast("camk"),
    information:null,paretoEligible:false,kernelL1,massErrorMolecules,packets:r.packetsSent,probes};
}
if(require.main===module) {
  const [regime,dat,dx,seed,bathNM]=process.argv.slice(2).map(Number);
  console.log(JSON.stringify(spatialPilot(regime,dat,dx,seed,bathNM)));
}
module.exports={spatialPilot,readout,replay};
