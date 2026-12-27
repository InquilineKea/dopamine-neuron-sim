"use strict";

const assert=require("node:assert/strict");
const test=require("node:test");
const I=require("../interference-assay.js");
const C=require("../coincidence-assay.js");
const M=require("../memory-assay.js");
const S=require("../braking-assay.js");
const N=require("../nigra.js");
const F=require("./calibration.cjs");
const U=require("./sensitivity.cjs");

test("fixed-margin information expectation matches exhaustive binary relabeling",()=>{
  let total=0;
  for(let i=0;i<6;i++) for(let j=0;j<i;j++) {
    const k=+(i<3)+ +(j<3);
    total+=I.information(6,2,[3,3],[k,2-k]).bits;
  }
  assert(Math.abs(total)<1e-12);
  assert.equal(I.information(10,5,[10],[5]).bits,0);
  assert.equal(I.information(10,5,[5,5],[5,0]).raw,1);
});

test("shuffling exactly balances salience without changing exposure or cortical input",()=>{
  const d=I.task({seed:173,patterns:32,overlap:8});
  for(const cue of d.cues) {
    assert.equal(new Set(cue.input).size,40);
    const events=d.events.filter(e=>e.input===cue.input);
    assert.equal(events.filter(e=>e.shuffled).length*2,events.length);
    assert(cue.tests.every(v=>v.filter(j=>cue.input.includes(j)).length===30));
  }
  const arm=name=>I.run(d,name).at(-1);
  const phasic=arm("Phasic"),shuffled=arm("Shuffled"),uniform=arm("Uniform");
  assert.equal(shuffled.coincidence,0);
  assert.equal(phasic.DA,shuffled.DA);
  assert.equal(phasic.spikes,shuffled.spikes);
  assert.equal(phasic.DA,arm("Tonic matched").DA);
  assert.equal(arm("No DA").bitsPerDA,null);
  assert.equal(uniform.accuracy,.5);
  for(const key of ["weightBits","patternBound","snr","bits"]) assert.equal(uniform[key],0);
  for(const r of [phasic,shuffled]) {
    assert.equal(r.adducts,r.quinone+r.dopal);
    assert(Math.abs(r.bitsPerATP*r.ATP-r.retained)<1e-12);
  }
  // Relabeling the probe can invert accuracy but cannot change stored weights.
  for(const c of d.cues) c.reward=1-c.reward;
  const flipped=arm("Phasic");
  assert.equal(phasic.patternBound,flipped.patternBound);
  assert.equal(phasic.weightBits,flipped.weightBits);
  assert.equal(phasic.accuracy+flipped.accuracy,1);
});

test("timing control replays identical PKA, Thr34 ablation preserves kinase input, no calcium cannot write",()=>{
  const rows=C.run({trials:32,seed:539,stepMs:5,full:true},M.calcium());
  const pick=(arm,t=600)=>rows.find(r=>r.arm===arm && r.delay===t);
  const paired=pick("Eligibility"),replay=pick("PKA replay",5000),ko=pick("Thr34 KO");
  assert.equal(paired.DA,replay.DA);
  assert.equal(paired.peak,replay.peak);
  assert.equal(ko.peak,paired.peak);
  assert.equal(ko.t34,0);
  assert.equal(ko.pp1,1);
  assert.equal(pick("No Ca").write,0);
  assert.equal(pick("No DA").DA,0);
  assert(pick("Trace 0.5s").eligibility<paired.eligibility);
  assert(paired.eligibility<pick("Trace 2s").eligibility);
  assert(paired.eligibility>replay.eligibility);
  assert.equal(pick("Eligibility",-500).eligibility,0);
});

test("passive metering preserves unbraked voltages, axon arrivals and charge balance",()=>{
  const a=N.create(),b=S.prepare("Original",{},0),p=b.meter.brake;
  for(let t=0;t<600;t++) {
    const drive=t<200?0:300;
    assert.equal(N.advance(a,p,drive),N.advance(b,p,drive));
    assert.equal(a.arrivals,b.arrivals);
  }
  assert.deepEqual(a.nodes.map(x=>x.v),b.nodes.map(x=>x.v));
  assert.equal(b.meter.katp,0);
  assert(b.nodes.every(x=>x.slow===1));
  const active=S.prepare("Both"),initial=active.arrivals,r=S.protocol(active,400,200,1000);
  assert(r.minSlow<1 && r.katp>active.meter.katp && r.residual<1e-6);
  assert(r.arrivals>=r.linked && r.peakATP<=r.pumpATP);
  assert.equal(r.DA,r.arrivals*S.defaults.packet);
  assert.equal(active.arrivals,initial);
});

test("fit recovers a known voltage time constant and rejects a dominated candidate",()=>{
  const trace=Array.from({length:500},(_,i)=>-65-3*(1-Math.exp(-(i+1)/72)));
  const fit=F.exponential(trace,-65,-10);
  assert.equal(fit.tau,72);
  assert(Math.abs(fit.resistance-300)<1e-7);
  const rows=[[1,1],[0,2],[2,1]].map(errors=>({arm:"Both",tau:1,rebound:1,isi:1,errors,loss:1}));
  assert.deepEqual(F.pareto(rows),rows.slice(0,2));
});

test("Saltelli hybrids recover known first/total effects and preserve inactive axes",()=>{
  const rows=U.design(1024,731),keys=Object.keys(U.ranges);
  assert.equal(keys.length,20);
  const pairs=[];
  for(const {p,pair,column} of rows) {
    const block=pairs[pair]??=[];
    if(column!=="A"&&column!=="B") {
      const a=rows[22*pair].p,b=rows[22*pair+1].p;
      assert.deepEqual(p,{...a,[column]:b[column]});
    }
    block.push(p.sncNa+2*p.sncK);
  }
  const result=U.indices(pairs,pairs.map((_,i)=>i));
  for(const k of ["total","first"]) {
    assert(Math.abs(result[0][k]-.2)<.08);
    assert(Math.abs(result[1][k]-.8)<.08);
    assert(result.slice(2).every(x=>x[k]===0));
  }
});
