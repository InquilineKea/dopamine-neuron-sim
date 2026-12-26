"use strict";

const assert = require("node:assert/strict");
const {D, M, F, balanced, csv} = require("../assay.cjs");
const {schedules, ms} = require("./geometry.json");

const base = M.defaults("D1", "circuit");
const presets = {
  base: {}, store: {vmat:2}, clear: {aldh:2}, dual: {vmat:2,aldh:2},
  buffer: {vmat:2,aldh:2,gsh:2}, lowTH: {vmat:2,aldh:2,gsh:2,th:0.5},
  highTH: {vmat:2,aldh:2,gsh:2,th:2}, gst: {gst:2},
  lowGSH: {gsh:0.1}, lowTrapping: {gsh:0.1,gst:0.1}, limited: {gsh:0.1,gst:0.1,vmat:0.75},
  lowTrappingDual: {gsh:0.1,gst:0.1,vmat:2,aldh:2}
};
const legacy = M.nqoCapacity({nrf2:0},{...base,variant:"P187S"});
const capacities = [1,0.75,0.5,0.25,legacy,0.02,0];
const count = F.settings().sites, molecules = 602.2 * 729 / count;
const activity = (a,p) => M.nqoCapacity(a,p);

function meter(a,p,dt,arrive) {
  const before = a.x.quinoneAdduct + a.x.dopalAdduct, atp = a.atp;
  const r = D.advance(a,p,arrive ? 1/dt : 0,activity(a,p),dt,false);
  // Adduct formation precedes first-order turnover. Count formation even
  // if the modified protein is later removed. Oxidation proxy is excluded.
  const formed = (a.x.quinoneAdduct+a.x.dopalAdduct)*Math.exp(Math.LN2*a.options.repair*atp*dt/21600)-before;
  assert(formed>=-1e-13);
  return {formed,r};
}
function assay(name,scale,competition,seconds,quantum) {
  const {vmat=1,aldh=1,gsh=1,th=1,gst=1}=presets[name];
  const p={...base,vmat,aldh,th,nqo1:scale};
  const initial=D.create({profile:"striatal",competition,gsh,gst});
  initial.quanta=F.settings({quantum});
  let covalent=0,acExposure=0;
  for(let i=0;i<seconds*200;i++) {
    const before=initial.x.dopalAdduct+initial.x.quinoneAdduct,atp=initial.atp;
    D.advance(initial,p,4,activity(initial,p),.005,false);
    covalent+=(initial.x.dopalAdduct+initial.x.quinoneAdduct)*Math.exp(Math.LN2*atp*.005/21600)-before;
    acExposure+=initial.x.aminochrome*.005;
  }
  assert(covalent <= D.damage(initial)+initial.repaired+1e-10);
  const shared={name,competition,scale,seconds,quantum,th,vmat,aldh,gsh,gst,store:initial.x.vda,
    cyt:initial.x.cda,acExposure,covalent,retainedDopal:initial.x.dopalAdduct,
    retainedQ:initial.x.quinoneAdduct,oxidized:initial.oxidized,cap:activity(initial,p),preBalance:balanced(initial)};
  return schedules.map(({name:schedule,arrivals,atpNa})=>{
    const a=structuredClone(initial), events=[];
    let formed=0;
    for(let t=1;t<=ms;t++) {
      const spike=arrivals[events.length]===t;
      const packet=Math.round(quantum*Math.min(1,a.x.vda/81));
      const v=meter(a,p,.001,spike);
      formed+=v.formed;
      if(spike) events.push({packet,prob:Math.min(1,a.quanta.probability*v.r.fusion)});
    }
    const da=(a.released-initial.released)*molecules;
    assert(Math.abs(da-events.reduce((n,e)=>n+e.packet*e.prob,0))<1e-6);
    const load=(a.packed-initial.packed)*molecules;
    const uptake=(a.recycled-initial.recycled)*molecules;
    const transport=0.6*load+(2/3)*uptake;
    return {...shared,schedule,arrivals:arrivals.length,da,load,uptake,transport,atpNa,
      trialAdducts:formed*molecules,trialAC:a.x.aminochrome,remaining:a.x.vda,balance:balanced(a),
      packets:events.map(e=>e.packet).join(";"),probs:events.map(e=>e.prob).join(";")};
  });
}
const [branch, time, packet] = process.argv.slice(2);
const rows=[];
for(const name of Object.keys(presets)) {
  for(const scale of capacities) rows.push(...assay(name,scale,branch,+time,+packet));
}
csv(rows);
