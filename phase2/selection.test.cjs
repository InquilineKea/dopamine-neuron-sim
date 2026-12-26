"use strict";

const assert=require("node:assert/strict");
const test=require("node:test");
const S=require("../selection-assay.js");
const R=require("../renewal-branch.js");
const A=require("../renewal-assay.js");
const M=require("../memory-assay.js");
const {audit}=require("./selection.cjs");

const base={seed:187,patterns:32,columns:128,bank:32,days:1,slots:8};
const input=M.calcium(),cache=new Map();
const basal=A.library(base,input).basal;
function run(edits) {
  const r=S.run({...base,...edits},input,cache,undefined,true);
  audit(r);
  assert.equal(r.events.reduce((a,e)=>a+e.DA,0),r.summary.DA);
  return r;
}
function make(edits={}) {
  const o={...A.settings(base),...S.settings({...base,...edits})};
  const b=R.create(o,input.p,basal,2);
  R.track(b);
  return b;
}
function pulse(b,paired=true) {
  for(const z of b.zones) {
    if(paired) z.episode=[1,0,0,0];
    R.stimulate(z,[1,0,0,0],[1,0,0,0],600,4);
  }
  R.tick(b);
}

test("reversal task changes outcomes, not the input code; quiet cues disappear only from teaching",()=>{
  const {passes,cues}=S.task(S.settings(base));
  assert.equal(new Set(cues.map(c=>c.features.slice().sort().join("/"))).size,32);
  for(const [i,c] of cues.entries()) {
    assert.equal(c.original!==c.target,c.group==="changed");
    for(const [pass,order] of passes.entries())
      assert.equal(order.includes(i),c.group!==(pass<2?"new":"quiet"));
  }
  const r=run({});
  assert.equal(r.probes.filter(q=>q.current===q.final).length,r.summary.correct);
  assert.equal(r.probes.filter(q=>q.group==="changed" && q.final===q.original).length,r.summary.obsolete*8);
});

test("local confidence needs paid coincidences on separate ticks; replay alone does not write D1 evidence",()=>{
  const b=make(),s=b.zones[0].sites[0];
  pulse(b); assert.equal(s.repeat,0);
  const first=s.confidence;
  pulse(b); assert(s.repeat>0 && s.confidence>first);
  assert.equal(b.zones[0].sites[1].confidence,0);
  const old=s.evidence;
  S.replay(b,[0],[1,0,0,0]); R.tick(b);
  assert(s.evidence<old && s.lastPair===0);
  const dry=make({supply:0});
  pulse(dry); pulse(dry);
  assert.equal(dry.zones[0].sites[0].confidence,0);
  assert.equal(dry.book.policyEq,0);
});

test("six clearance routes charge real local work and conserve the labelled and recycled pools",()=>{
  const b=make({forgetting:"all",intensity:4,selectivity:1,gate:"local"});
  for(let i=0;i<48;i++) pulse(b);
  R.mark(b);
  b.sleep=true;
  for(let i=0;i<400;i++) {
    if(i<60) {
      for(const z of b.zones) z.arc=1;
      R.stimulate(b.zones[0],[0,0,0,0],[.8,0,0,0],300,1);
    }
    R.tick(b);
    const v=R.snapshot(b);
    assert.equal(v.delivered,v.ampa+v.removedAMPA+b.zones.reduce((sum,z)=>sum+z.recycle,0));
    assert(v.old<=v.marked && v.forgetEq<=v.traffic);
  }
  const s=b.book;
  for(const k of ["arcEvents","homerEvents","calcEvents","upsEvents","lysEvents","reused"]) assert(s[k]>0,k);
  assert.equal(s.forgetEq,23*s.arcEvents+19*s.homerEvents+12*s.calcEvents+65*s.upsEvents+92*s.lysEvents+240*s.pruneEvents);
});

test("complement requires sustained vulnerability; a pruned site cannot be restimulated",()=>{
  const b=make({forgetting:"prune",intensity:4});
  for(let i=0;i<48;i++) pulse(b);
  R.mark(b);
  b.o.initiation=0;
  const z=b.zones[0],s=z.sites[0];
  assert(s.captured>0);
  R.tick(b); assert.equal(b.book.pruneEvents,0);
  z.forget=()=>.00001;
  for(let i=0;i<1500 && s.alive;i++) R.tick(b);
  assert(!s.alive && b.book.pruneEvents>0);
  pulse(b);
  assert.equal(s.ampa+s.psd+s.zeta+s.iota,0);
  R.snapshot(b);
});

test("selection and replay use identical acquisition; sleep does not teach the target or consume free DA",()=>{
  const [none,random,priority,mismatch,small,full,retaught]=S.design("sleep",base).map(run);
  for(const r of [random,priority,mismatch,small,full,retaught,run({gate:"local",forgetting:"all",docking:"tag"})])
    assert.deepEqual(r.history.slice(0,2),none.history.slice(0,2));
  const sleep=r=>r.events.filter(e=>e.kind==="sleep");
  assert.equal(sleep(priority).length,sleep(random).length);
  assert.equal(priority.summary.DA,none.summary.DA);
  assert(sleep(priority).every(e=>e.source===e.cue && e.reward===null && e.DA===0));
  assert(sleep(mismatch).every(e=>e.source!==e.cue));
  assert.equal(small.summary.sleepDA*2,full.summary.sleepDA);
  assert.equal(retaught.summary.sleepDA,full.summary.sleepDA);
  assert.deepEqual(priority,run({replay:"priority",arm:"Priority"}));
});

test("priority sees margin deterioration but no labels; risk can skip a strong response",()=>{
  const b=make(),t={features:[0],peak:.95,visits:2};
  const p=S.prediction(b,t.features);
  assert(S.risk(t,p)>S.risk({...t,peak:0},p));
  const certain={margin:.91,probability:.98};
  assert.equal(S.dose("risk",certain,t,0),0);
  assert.equal(S.dose("risk",p,t,1),600);
  assert(S.dose("error",certain,t,0)>S.dose("error",certain,t,1));
  const poison=()=>{ throw Error("Read test answer"); };
  const traces=[t,{...t,peak:0}].map(x=>Object.defineProperty(x,"label",{get:poison}));
  assert.equal(S.rank(b,traces,0,false)[0],traces[0]);
});

test("shuffled controls preserve packet counts within each pass, not just the cumulative dose",()=>{
  for(const [policy,yoke] of [["error","yoked"],["risk","riskYoke"]]) {
    const a=run({policy}),b=run({policy:yoke});
    for(const [i,h] of a.history.entries()) for(const key of ["small","skips","medium","large","DA"])
      assert.equal(h[key],b.history[i][key]);
    assert.notDeepEqual(a.events.map(e=>e.DA),b.events.map(e=>e.DA));
  }
});

test("zero dopamine across both phases makes the address inert and undefined ratios explicit",()=>{
  const zero={initialDose:0,dose:0,replay:"priority"};
  const a=run(zero),b=run({...zero,linked:false});
  assert.deepEqual(a.history,b.history);
  assert.deepEqual(a.sites,b.sites);
  assert.equal(a.summary.bitsPerDA,null);
  assert.equal(a.summary.DA,0);
});

test("opposite tether controls use the same mitochondrial mass and change tagged occupancy",()=>{
  const a=run({docking:"tag"}),b=run({docking:"reverse"});
  assert(a.summary.tagProximity>b.summary.tagProximity);
  for(const r of [a,b]) {
    assert(r.summary.dockEq>0 && r.summary.dockEq<=r.summary.traffic);
    for(let i=0;i<r.sites.length;i+=8) assert.equal(r.sites[i].near+r.sites[i+4].near,1);
  }
});
