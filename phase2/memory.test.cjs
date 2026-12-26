"use strict";

const assert=require("node:assert/strict");
const test=require("node:test");
const M=require("../memory-assay.js");
const P=require("../memory-pathways.js");
const A=require("../target-assay.js");
const F=require("../target-field.js");
const input=M.calcium(),base={trials:32,dose:300,stabilize:.5};
const near=(x,y,eps=1e-8)=>assert(Math.abs(x-y)<eps,`${x} vs ${y}`);

test("unlabelled D1 dwell integrals match the particle experiment exactly, including background",()=>{
  const ctx=M.prepare(base,input);
  for(let i=0;i<8;i++) {
    const {field,counts,prior}=M.expose(ctx,i);
    const r=F.trial(ctx.field,ctx.g,ctx.src,i,ctx.labels[i]);
    assert.deepEqual(r,field);
    for(let j=0;j<4;j++) {
      let dwell=0;
      for(let t=0;t<F.end;t+=ctx.o.stepMs) dwell+=counts[(P.before+t)*4/ctx.o.stepMs+j]*ctx.o.stepMs;
      near(dwell,r.response[j]);
      assert(prior[j]>=0 && prior[j]<=60);
    }
    assert(counts.every(x=>x>=0 && x<=60));
  }
});

test("changing the hidden label cannot change the biochemical trajectory or the late responses",()=>{
  const ctx=M.prepare(base,input),h=M.expose(ctx,0),first=M.decision(ctx,0,h,true);
  ctx.labels[0]=(ctx.labels[0]+1)%4;
  const second=M.decision(ctx,0,h,true);
  assert.deepEqual(first.trace,second.trace);
  assert.deepEqual(first.epochs,second.epochs);
  assert.deepEqual(first.codes,second.codes);
  assert.deepEqual(first.values,second.values);
  const codes=Array(64).fill(4);
  near(A.evaluate(A.targets({...base,trials:64,seed:5}),codes,5).stats.bits,0);
});

test("GRK and arrestin ablations remove the corresponding fluxes without changing ligand histories",()=>{
  const [full,off,noArr]=M.runBatch(M.design("pathways",base).slice(0,3),input,undefined,true);
  assert(full.summary.trafficGTP>0);
  assert.equal(off.summary.trafficGTP,0);
  assert.equal(noArr.summary.trafficGTP,0);
  for(const r of [off,noArr]) {
    assert.deepEqual(r.scores.level,full.scores.level);
    assert.deepEqual(r.scores.change,full.scores.change);
    assert.equal(r.summary.hits,full.summary.hits);
    assert.equal(r.summary.preATP,full.summary.preATP);
  }
  assert(full.summary.tonic<off.summary.tonic);
  assert.throws(()=>M.runBatch([base,{...base,dose:600}],input),/Unmatched/);
});

test("pooled cAMP, zero kinase localization and missing calcium give interpretable limits",()=>{
  const {trace}=M.replay({...base,split:false,akap:0},input,3);
  for(let i=0;i<trace.length;i++) {
    const p=trace[i];
    near(p.fast,p.slow);
    near(p.pka,trace[i-i%4].pka);
    assert(p.grk+p.arrestin+p.internal<=1);
    for(const k of ["s831","s845","t34","t75","camk","tag","pp1","pka"]) assert(p[k]>=0 && p[k]<=1);
  }
  const nullArm=M.run({...base,glutamate:false},input);
  assert(nullArm.summary.peakPKA>0);
  assert.equal(nullArm.summary.writeOn,0);
  assert(nullArm.budgets.every(b=>!b.made && !b.scaffold));
});

test("fixed gain freezes the equilibrated regulators, not the ligand or the fast cAMP response",()=>{
  const [dynamic,fixed]=["none","all"].map(clamp=>M.replay({...base,clamp},input,0));
  assert.deepEqual(dynamic.values.level,fixed.values.level);
  for(const k of ["grk","arrestin","internal","pde4","t34","t75"]) {
    const v=fixed.trace[0][k];
    assert(v>0 && fixed.trace.every(t=>t[k]===v));
    assert(dynamic.trace.some(t=>Math.abs(t[k]-v)>1e-6));
  }
  assert(fixed.trace.some(t=>t.fast!==fixed.trace[0].fast));
  assert(fixed.row.trafficATP>0 && fixed.row.phosphoATP>0);
});

test("history shuffle preserves all post-pulse occupancy, the earlier population and bath-free outputs",()=>{
  const contexts=M.design("history",base).map(o=>M.prepare(o,input));
  let changed=false;
  // The identity permutation is a valid draw for any single decision.
  for(let i=0;i<8;i++) {
    const history=M.expose(contexts[0],i);
    const [a,b]=contexts.map(ctx=>M.decision(ctx,i,history,true));
    for(let j=0;j<a.trace.length;j+=4) {
      const group=x=>x.trace.slice(j,j+4).map(t=>t.bound);
      if(a.trace[j].ms>0) assert.deepEqual(group(a),group(b));
      else {
        changed||=group(a).some((v,k)=>v!==group(b)[k]);
        assert.deepEqual(group(a).sort(),group(b).sort());
      }
    }
  }
  assert(changed);
  const [local,shuffled]=M.runBatch(M.design("history",{...base,bath:0}),input);
  assert.deepEqual(local.scores,shuffled.scores);
  assert.deepEqual(local.budgets,shuffled.budgets);
});

test("protein survival, PSD counts, and energy ledgers agree at every age",()=>{
  const o=M.settings(base),s={write:.05,tag:1};
  let stable=0,labile=0;
  for(let i=0;i<64;i++) {
    const epochs=P.retain(o,s,i,0),short=P.retain({...o,stabilize:0},s,i,0);
    for(const [j,e] of epochs.entries()) {
      assert.equal(e.made,short[j].made);
      assert.equal(e.made,e.lost+e.soluble+e.scaffold);
      assert(e.stable<=e.scaffold && e.ampa<=100 && e.filaments<=100);
      assert(e.strength>0 && e.neck>0);
      if(j) assert(e.lost>=epochs[j-1].lost);
    }
    stable+=epochs[2].stable;
    labile+=short[2].scaffold;
  }
  assert(stable>100 && labile<5);
  const [normal,blocked]=M.runBatch([base,{...base,translation:0}],input);
  for(const r of [normal,blocked]) for(const b of r.budgets) {
    near(b.atp,b.activeATP+b.upkeepATP,1e-6);
    near(b.gtp,b.activeGTP+b.upkeepGTP,1e-6);
    near(b.equivalents,b.atp+b.gtp+b.translationAA+b.turnoverAA,1e-6);
    near(b.translationAA,b.made*300);
    assert(b.activeGTP>=2*b.translationAA && b.upkeepGTP>=2*b.turnoverAA);
  }
  assert.equal(blocked.budgets[2].translationAA,0);
  assert.deepEqual(normal.scores.write,blocked.scores.write);
  assert(normal.budgets[2].activeEq>blocked.budgets[2].activeEq);
});

test("replaying a held-out trial reproduces only its recorded observations and cost windows",()=>{
  const r=M.run(base,input,undefined,true),i=21,d=M.replay(r.summary,input,i);
  assert.equal(r.rows[i].split,"test");
  for(const metric of M.metrics) {
    for(let j=0;j<4;j++) near(r.rows[i][`${metric}_S${j+1}`],d.values[metric][j]);
    assert(r.rows[i][metric+"_guess"]>0 && r.rows[0][metric+"_guess"]===null);
    assert.equal(r.scores[metric].matrix.flat().reduce((a,b)=>a+b),base.trials/2);
  }
  for(const [j,h] of M.labels.entries()) {
    near(d.costs[j].atp,r.rows[i]["atp_"+h]);
    const score=r.scores["strength"+h];
    near(score.perATP*r.budgets[j].atp,score.bits);
    near(score.perConsumed*r.summary.converted,score.bits);
    near(score.perHit*r.summary.hits,score.bits);
  }
  const rows=M.exportRows(r);
  assert(rows.every(x=>Object.keys(x).length===Object.keys(rows[0]).length));
  assert.equal(rows[0].perATP,null);
  assert.deepEqual(rows.filter(x=>x.metric.startsWith("strength")).map(r=>r.seconds),[1800,14400,86400]);
  assert.throws(()=>M.settings({stepMs:0}));
  assert.throws(()=>M.settings({stabilize:1.1}));
});

test("silent trial has no per-release ratio; TH and recapture change only the presynaptic account",()=>{
  const silent=M.run({...base,dose:0},input);
  assert.equal(silent.scores.strength24h.perDA,null);
  const [a,b,c]=M.runBatch([base,{...base,returnDA:false},{...base,th:2}],input);
  assert(a.summary.converted>b.summary.converted);
  assert(c.summary.synthesized>a.summary.synthesized);
  for(const other of [b,c]) for(const metric of M.metrics)
    assert.equal(a.scores[metric].bits,other.scores[metric].bits);
});
