"use strict";

const assert=require("node:assert/strict");
const test=require("node:test");
const A=require("../renewal-assay.js");
const R=require("../renewal-branch.js");
const M=require("../memory-assay.js");

const base={bank:32,days:1,patterns:32,columns:128},input=M.calcium(),lib=A.library(base,input);
const branch=opts=>R.create(A.settings({...base,...opts}),input.p,lib.basal,2);
const run=opts=>A.run({...base,...opts},input.p,lib,undefined,true);
const strong=z=>R.stimulate(z,[1,0,0,0],[1,0,0,0],1800,40);

test("zero dose cannot reveal a label through a finite background library",()=>{
  const silent={...base,dose:0},bank=A.library(silent,input);
  for(const packets of bank.packets) assert.deepEqual(packets,bank.packets[0]);
  const trial=linked=>A.run({...silent,linked},input.p,bank,undefined,true);
  const a=trial(true),b=trial(false);
  assert.deepEqual(a.history,b.history);
  assert.deepEqual(a.sites,b.sites);
  assert.equal(a.summary.perDA,null);
});

test("post-training perturbations leave pre-chase observations and energy untouched",()=>{
  const [quiet,normal,busy]=A.design("background",base).map(run);
  for(const arm of [quiet,busy,run({withdraw:true})])
    assert.deepEqual(arm.history.slice(0,-1),normal.history.slice(0,-1));
  const off=run({disconnect:"all"});
  assert.deepEqual(off.history.slice(0,-1),normal.history.slice(0,-1));
  assert(off.summary.translated<normal.summary.translated);
  assert(busy.summary.signaling>quiet.summary.signaling);
  assert.equal(normal.sites.length,base.columns*4);
  assert.equal(normal.sites.reduce((a,v)=>a+v.ampa,0),normal.summary.ampa);
  assert.equal(normal.sites.reduce((a,v)=>a+v.labelledAMPA,0),normal.summary.oldAMPA);
});

test("the readout uses only three cue inputs, never labels, dopamine or mutable state",()=>{
  const b=branch({}),cues=[{features:[0,0,0,1],label:3}];
  b.zones[0].sites[2].ampa=6;
  b.zones[1].sites[3].ampa=14;
  const before=JSON.stringify(b),result=A.observe(b,cues);
  assert.equal(result[0].guess,2);
  assert.equal(JSON.stringify(b),before);
  cues[0].label=1; cues[0].features[3]=0;
  assert.deepEqual(A.observe(b,cues),result);
  const y=Array.from({length:256},(_,i)=>i%4);
  assert(A.score(y,y,5).bits>1.9);
  assert.equal(A.score(y,y.map(()=>1),5).bits,0);
});

test("matched spacing moves identical packets, and probes neither retrain nor consume DA",()=>{
  const a=run({}),b=run({spread:true}),c=run({second:false});
  assert.deepEqual(a.probes.map(r=>r.inputs),b.probes.map(r=>r.inputs));
  assert.equal(a.summary.DA,32*2*4*600);
  assert.equal(a.summary.DA,b.summary.DA);
  assert(Math.abs(a.summary.preATP-b.summary.preATP)<1e-6);
  assert.equal(a.summary.additionalDA,0);
  assert.equal(b.summary.additionalDA,a.summary.DA/2);
  assert.equal(a.summary.day,b.summary.day);
  assert.equal(c.summary.packets,a.summary.packets/2);
  assert.deepEqual(a.history.slice(0,3),c.history.slice(0,3));
  assert.equal(a.probes.filter(r=>r.target===r.final).length,a.summary.correct);
  assert.equal(a.probes.filter(r=>r.target===r.final && r.target===r.afterB).length,a.summary.still);
  assert(Math.abs(a.summary.perEq*a.summary.energy-a.summary.totalBits)<1e-10);
  assert.throws(()=>run({dose:300}),/Mismatched/);
});

test("disjoint and shared cohorts preserve initial training, do not encode labels in feature choices",()=>{
  const a=A.patterns(A.settings({overlap:0})),b=A.patterns(A.settings({overlap:4}));
  assert.deepEqual(a.slice(0,128),b.slice(0,128));
  assert.deepEqual(a.map(c=>c.label),b.map(c=>c.label));
  const first=new Set(a.slice(0,128).flatMap(c=>c.features));
  assert(a.slice(128).every(c=>c.features.every(i=>!first.has(i))));
  assert(b.slice(128).some(c=>c.features.every(i=>first.has(i))));
  assert.equal(new Set(b.map(c=>c.features.slice().sort().join(":"))).size,256);
});

test("turnover cannot create labels, synthesize without ribosomes or bypass local energy",()=>{
  for(const opts of [{ribosomes:0},{supply:0},{mrna:0}]) {
    const b=branch(opts);
    for(let t=0;t<24;t++) { strong(b.zones[0]); R.tick(b); }
    const s=R.snapshot(b);
    assert.equal(s.translated,0);
    assert.equal(s.incorporated,0);
    if(!opts.supply && "supply" in opts) {
      assert(s.unfunded>0);
      assert(s.eq<=s.initial+1e-6);
    }
  }
  const x=run({background:0}),chase=x.history.at(-2),day=x.history.at(-1);
  assert.equal(chase.old,chase.total);
  assert(day.old<chase.old && day.replacements>0);
  assert.equal(day.translated,day.expired+day.incorporated+day.moving);
  assert(day.error<1e-8 && day.energy>chase.energy && day.damage>chase.damage);
});

test("stalled ribosomes retain their transcript and resume a paid chain only once",()=>{
  const b=branch({ribosomes:1,initiation:1,elongation:75,position:"near",stress:0});
  const z=b.zones[0];
  strong(z);
  for(let i=0;i<24 && !z.ribosomes[0].job;i++) { strong(z); R.tick(b); }
  const job=z.ribosomes[0].job;
  assert.equal(job.aa,75);
  b.o.supply=0;
  R.tick(b);
  assert.equal(job.aa,75); assert(job.t.busy);
  b.o.supply=1;
  for(let t=0;t<3;t++) R.tick(b);
  assert.equal(job.aa,300); assert(!job.t.busy);
  assert.equal(R.snapshot(b).translated,1);
});

test("subunit swaps alone cannot amplify T286; a binding-disabled arm has no complexes",()=>{
  const b=branch({exchange:4,auto:0,inter:0,gluN2B:false});
  const [a,d]=b.zones[0].sites[0].rings;
  a.p=12;
  let prev=12;
  for(let t=0;t<30;t++) {
    R.tick(b);
    assert(a.p+d.p<=prev);
    assert(a.p>=0 && a.p<=12 && d.p>=0 && d.p<=12);
    prev=a.p+d.p;
  }
  const s=R.snapshot(b);
  assert(s.exchanges>0 && s.phosphorylated===0 && !s.bindings);
});

test("a tag without induction needs access to donor proteins",()=>{
  const results=A.design("capture",base).slice(0,4).map(job=>run(job).summary);
  const [alone,near,far,privateDonor]=results;
  assert.equal(alone.capture4h,0); assert.equal(privateDonor.capture4h,0);
  assert(near.capture4h>far.capture4h && near.imports>0);
});

test("complex V capacity, calcium buffering and movement affect supply without creating ATP",()=>{
  const a=branch({position:"mobile"}),b=branch({oxphos:0,buffer:0,position:"near"});
  for(let t=0;t<100;t++) for(const x of [a,b]) { strong(x.zones[0]); R.tick(x); }
  const x=R.snapshot(a),y=R.snapshot(b);
  assert(x.production>y.production && x.oxATP>0 && y.oxATP===0);
  assert(x.moves>0 && y.moves===0 && x.buffered>0 && y.buffered===0);
  for(const s of [x,y]) assert(s.store>=0 && s.error<1e-8);
});
