"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const N = require("../molecular-noise.js");
const B = require("../bouton.js");
const K = require("../redox-kinetics.js");

const near = (v,w,tol=1e-9)=>assert(Math.abs(v-w)<tol,`${v} vs ${w}`);
const bath = {bulk:1400,near:1400,cys:50,cytP:100,cytH:60,imsH:0,imsG:1400,nnt:.8,
  repair:.8,delivery:0,oxidation:2,dopal:0};

test("single-particle absorption agrees with a dilute pulse in the time-stepped radial field",()=>{
  for (const sourceBias of [-1,0,1]) {
    const p=B.config(7,{defense:{arm:"D"},sourceBias});
    const f=N.sites(p,N.stream(21,0,0),0,1);
    const a=B.create(p), dose=1e-8;
    a.domains.sites.set(f.m.sites);
    a.domains.surfaceSites=f.m.surfaceSites;
    const prob=N.probabilities(f,p,bath,0);
    let q=0;
    for(let i=0;i<60;i++) {
      K.compete(a,p,q,i===0?dose:0,0,0,1,130,.0002);
      q=a.domains.mean;
    }
    near(q/dose,0);
    near(a.domains.surfaceAdduct/dose,prob.surface);
    near(a.domains.bulkAdduct/dose,prob.protein);
    near(a.reducedQ/dose,prob.reduce);
    near(a.gsDA/dose,prob.near+prob.bulk);
    assert.equal(N.probabilities(N.sites(p,N.stream(1,0,0),0,0),p,bath,0).reduce,0);
  }
});

test("Poisson enzyme placements are nested, with the expected count and empty-terminal probability",()=>{
  const p=B.config(7,{defense:{arm:"D"}});
  let empty=0,total=0;
  const trials=2048;
  for(let i=0;i<trials;i++) {
    const [wt,mid,low]=N.activities.map(h=>N.sites(p,N.stream(9,i,3),10,h));
    assert(wt.m.enzyme.every((e,j)=>e>=mid.m.enzyme[j] && mid.m.enzyme[j]>=low.m.enzyme[j]));
    total+=wt.active;
    if(!low.active) empty++;
  }
  near(total/trials,10,.35);
  near(empty/trials,Math.exp(-.5),.04);
});

test("independent arrival clock gives the Poisson mean, variance and no-arrival frequency",()=>{
  const o=N.settings({seconds:1,trials:2048});
  const d={o,p:B.config(7,{defense:{}}),bins:Array(5).fill(bath),reference:{quinone:1,meanSS:0},
    startGSH:10623,v:.1,imsV:.02};
  const counts=Array.from({length:o.trials},(_,i)=>N.simulate(d,i,1).oxidized);
  const mean=counts.reduce((a,b)=>a+b)/o.trials;
  near(mean,2,.14);
  near(counts.reduce((x,y)=>x+(y-mean)**2,0)/(o.trials-1),2,.24);
  near(counts.filter(x=>!x).length/o.trials,Math.exp(-2),.03);
});

test("replay preserves integer inventories, exact dwell times and paired input counts",()=>{
  const d=N.drive({seconds:64,copies:10,trials:16});
  const rows=[];
  for(let i=0;i<16;i++) {
    for(const holo of N.activities) rows.push(N.simulate(d,i,holo));
  }
  const trace=[],r=N.simulate(d,0,1,trace);
  assert.deepEqual(r,rows[0]);
  assert.notDeepEqual(rows[0],rows[3]);
  assert.equal(trace.at(-1).seconds,64);
  let zero=0,area=0;
  for(let i=1;i<trace.length;i++) {
    const last=trace[i-1],dt=trace[i].seconds-last.seconds;
    assert(dt>0);
    assert([last.ss,last.g,last.h,last.mp,last.unrepaired,last.quinone].every(x=>Number.isSafeInteger(x)&&x>=0));
    area+=last.ss*dt;
    if(!last.ss) zero+=dt;
  }
  near(area/64,r.meanSS);
  near(zero/64,r.zeroFraction);
  assert(r.zeroFraction>0 && r.zeroFraction<1 && r.firstLow===null);
  assert.equal(r.g+2*r.ss+r.loss,r.startGSH+r.imported);
  assert.equal(r.gr+r.ss,r.gpx+r.lipidSafe);
  assert.equal(r.oxidized,r.reducedQ+r.quinone-r.acAdduct+r.near+r.bulk+r.cys+r.asc+r.cyclized);
  const results=N.summarize(rows);
  assert.equal(results[0].changed.hits,0);
  assert(results[0].depleted.hi>0 && results[0].depleted.lo<1e-12);
  assert.equal(N.csv(rows).split("\r\n").length,49);
  rows[1].hIn++;
  assert.throws(()=>N.summarize(rows),/Unmatched/);
});

test("depletion criterion requires uninterrupted low reduced GSH, not absent GSSG",()=>{
  const d=N.drive({seconds:4,binMs:100});
  // A synthetic small, closed matrix tests the duration gate independently
  // of the regular, large GSH pool.
  d.startGSH=2;
  d.p.defense.grMatrix=0;
  for(const b of d.bins) b.imsH=10000;
  const r=N.simulate(d,0,1);
  assert(r.firstLow!==null && r.longestLow>=1);
  near(r.firstLow+r.longestLow,4);
  d.bins=d.bins.slice(0,10);
  d.o.seconds=1;
  const short=N.simulate(d,0,1);
  assert(short.longestLow>0 && short.longestLow<1 && short.firstLow===null);
});

test("the same deterministic exposure is integrated at fine and coarse boundary resolutions",()=>{
  const a=N.drive({seconds:16,binMs:20}),b=N.drive({seconds:16,binMs:200});
  assert.deepEqual(a.reference,b.reference);
  const integral=(d,k)=>d.bins.reduce((s,x)=>s+x[k],0)*d.o.binMs/1000;
  for(const k of ["oxidation","dopal","imsH"]) near(integral(a,k),integral(b,k));
  near(integral(b,"dopal"),b.reference.dopal);
  assert.throws(()=>N.settings({binMs:50,dtMs:20}),RangeError);
  assert.throws(()=>N.settings({seed:-1}),RangeError);
});
