"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const N=require("../nigra.js");
const S=require("../braking-assay.js");
const A=require("../propagation-assay.js");
const C=require("../consolidation-assay.js");
const R=require("./report.cjs");
const {training}=require("./credit.cjs");

const archive=file=>fs.readFileSync(path.join(__dirname,file+".ndjson"),"utf8").trim().split("\n").map(JSON.parse);
const near=(a,b,tol=1e-9)=>assert(Math.abs(a-b)<tol,`${a} != ${b}`);

test("passive tracing preserves the original distal train, pump work and adducts",()=>{
  const reference=S.protocol(S.prepare("Both"),400,200,1000);
  const {row,events}=A.simulate("Shared Na",{current:400},true);
  assert.equal(row.DA,reference.DA);
  assert.equal(row.adducts,reference.adducts);
  assert.equal(row.initial,reference.aisSpikes);
  assert.equal(row.soma,reference.spikes);
  assert.equal(events.filter(e=>e.node===N.reconstruct().axon-N.reconstruct().ais && e.ms>=0 && e.ms<1000).length,row.tipSpikes);
  assert.deepEqual(row,archive("axon").find(x=>x.current===400 && x.arm==="Shared Na"));
});

test("axial refinement preserves capacitance, resistance and the original topology",()=>{
  const original=N.reconstruct();
  const a=A.prepare({}),b=A.prepare({refine:true});
  const total=(p,key)=>p.meta.reduce((sum,m)=>sum+m[key],0);
  near(total(a,"resistance"),total(b,"resistance"));
  near(total(a,"length"),total(b,"length"));
  near(a.cell.nodes.reduce((s,x)=>s+x.cap,0),b.cell.nodes.reduce((s,x)=>s+x.cap,0));
  assert.equal(a.cell.nodes.length,original.sections.length);
  assert.equal(b.tip-b.ais,2*(a.tip-a.ais));
  assert.equal(N.create().nodes.length,original.sections.length);
});

test("front tracking follows both arms, detects a collision and never jumps an unobserved site",()=>{
  const prep={ais:0,meta:[-1,0,1,2,1,4].map(parent=>({parent})),tip:3,fork:1,side:5,cutAt:Infinity};
  const run=order=>A.fronts(order.map((i,k)=>({i,t:450+.1*k,sample:450+.1*k})),prep).summary;
  const wave=run([0,1,4,2,5,3]);
  assert.equal(wave.fromAIS,1);
  assert.equal(wave.mainSilent+wave.sideSilent+wave.sideUnlinked,0);
  assert.equal(run([0,1,2,3]).sideSilent,1);
  assert.equal(run([0,1,3]).fromAIS,0);
  assert.equal(run([0,4,1,2,3]).ambiguous,1);
  assert.equal(run([3,2,1,0]).back,1);
});

test("isolating the projection removes somatic drive but not the independent distal stimulus",()=>{
  const silence=A.simulate("Isolated"),pulses=A.simulate("Distal control");
  assert.equal(silence.DA,0);
  assert.equal(silence.initial,pulses.initial);
  assert.equal(pulses.tipSpikes,10);
  assert.equal(pulses.fromAIS,0);
  const cut=A.simulate("Cut mid-step",{fine:true,refine:true});
  assert(cut.tipSpikes>0 && cut.afterTransit===0);
});

test("the local ATP ledger pays each compartment separately and flags exhausted reserves",()=>{
  const {row,segments}=A.simulate("Fork",{},true);
  assert(row.funded && row.minLocal>0 && row.minLocal<2500 && row.atFork>0);
  assert(segments.some(x=>x.daughter && x.cost>0));
  near(segments.reduce((s,x)=>s+x.cost,0),row.pumpDemand,.001);
  assert(segments.every(x=>x.residual<.001 && x.generated>0));
  const exhausted=A.simulate("Low supply");
  assert(!exhausted.funded && exhausted.deficit>0 && exhausted.minLocal===0);
});

test("each cue has equal left and right opportunities; action and value labels are crossed",()=>{
  const d=C.design({noise:2,rival:1});
  for(const value of [0,1]) for(const side of [0,1])
    assert.equal(d.cues.filter(c=>c.action===side && c.reward===value).length,4);
  for(const cue of d.cues) {
    const trials=d.trials.filter(t=>t.tags[0].input===cue.input);
    assert.equal(trials.length,48);
    for(const side of [0,1]) {
      const chosen=trials.filter(t=>t.tags[0].offset===200 && t.tags[0].sign===2*side-1);
      assert.equal(chosen.length,12);
      assert(chosen.every(t=>t.outcome===+(side===cue.action)));
      assert.equal(chosen.filter(t=>t.shuffled).length,6);
    }
    const value=trials.filter(t=>!t.tags[0].offset);
    assert(value.every(t=>t.outcome===cue.reward));
    assert.equal(value.filter(t=>t.shuffled).length,12);
  }
});

test("probe labels cannot rewrite storage; inverting future actions affects only the action score",()=>{
  const d=C.design(),chem=C.release(d,"Cascade",150);
  const run=()=>C.simulate(d,"Cascade",1,150,chem,true)[0];
  const a=run();
  for(const c of d.cues) c.action=1-c.action;
  const b=run();
  near(a.actionAccuracy+b.actionAccuracy,1);
  for(const key of ["rewardAccuracy","rewardBits","identityBound","identityHit","ampa","latent","ATP","DA"])
    assert.equal(a[key],b[key]);
  const inert=C.probe(new Float64Array(400),d.cues);
  assert.equal(inert.rewardAccuracy,.5);
  assert.equal(inert.actionAccuracy,.5);
  assert.equal(inert.identityHit,1/32);
  assert.equal(inert.identityBound,0);
});

test("fast-forwarded rest agrees with explicit transport and slow states can repopulate surface memory",()=>{
  const pools=[0,0,.5,.1,.04].map(x=>Float64Array.of(x,-x));
  const fast=C.rest(pools,"Cascade",7200);
  for(let j=0;j<3600;j++) C.relax(pools,"Cascade");
  for(let i=0;i<5;i++) for(let j=0;j<2;j++) near(pools[i][j],fast[i][j]);
  assert(fast[1][0]>0 && fast[1][1]<0);
});

test("changing the lifetime changes credit without changing terminal chemistry; archived studies replay",()=>{
  const rows=C.sweep({seed:3433,delay:100,noise:0,rival:0});
  assert.deepEqual(rows,archive("validation").slice(0,rows.length));
  for(const dose of C.doses) {
    const same=rows.filter(x=>x.dose===dose);
    assert(same[0].falseCredit<same.at(-1).falseCredit);
    assert(same.every(x=>x.adducts===same[0].adducts && x.DA===1024*dose));
  }
  const conditions=C.compare({seed:3433});
  assert.deepEqual(conditions,archive("memory").slice(0,conditions.length));
  assert(conditions.filter(r=>r.arm==="No DA").every(r=>r.falseCredit===null && r.DA===0));
});

test("the selection policy rejects empty feasible sets, inverted predictors and over-budget candidates",()=>{
  const rows=training.flatMap(seed=>C.windows.flatMap(tau=>C.doses.map(dose=>({
    seed,tau,dose,adducts:dose,rewardAccuracy:tau===4?.1:.8,falseCredit:.7,rewardPerM:tau*dose
  }))));
  assert.equal(R.choose(rows),null);
  for(const row of rows) row.falseCredit=.1;
  assert.deepEqual(R.choose(rows),{tau:2,dose:150,score:300});
});
