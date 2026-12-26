"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const T=require("../terminal-population.js");
const A=require("../defense-assay.js");
const B=require("../bouton.js");

const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,`${x} vs ${y}`);

test("alignment preserves every marginal and a held family changes no other trait",()=>{
  const independent=T.population(),aligned=T.population({design:"aligned"});
  const held=T.population({hold:"storage"});
  const rank=(xs,key)=>xs.map(x=>x[key]).sort((a,b)=>a-b);
  for(const k of T.traits) {
    assert.deepEqual(rank(independent,k),rank(aligned,k));
    assert.equal(new Set(rank(independent,k)).size,independent.length);
  }
  const weak=aligned.reduce((a,b)=>a.reserve<b.reserve?a:b);
  assert.equal(weak.vesicleLeak,rank(aligned,"vesicleLeak").at(-1));
  assert.equal(weak.replacement,rank(aligned,"replacement")[0]);
  for(const x of independent) assert.deepEqual(held[x.profile],{...x,vmat:1,vesicleLeak:1});
  assert.deepEqual(T.population({spread:0}),T.population({design:"uniform"}));
  assert.throws(()=>T.settings({profiles:0}),RangeError);
  assert.throws(()=>T.settings({hold:"unknown"}),RangeError);
});

test("focal DAT subtraction and self-return reconstruct the original WT high-duty exposure",()=>{
  const context=T.prepare({profiles:2,seconds:32,design:"uniform"});
  const p=B.config(7,{defense:{}}),a=B.create(p),ring=new Float64Array(context.kernel.length);
  for(let j=0;j<context.ap.length;j++) {
    if(context.fusion[j]) {
      const q=B.release(a);
      context.kernel.forEach((w,k)=>{ring[(j+k)%ring.length]+=w*q;});
    }
    B.step(a,p,.02,context.neighbor[j]+ring[j%ring.length],context.ap[j]);
    ring[j%ring.length]=0;
  }
  near(a.dQ*B.units,context.reference.quinone);
  near(a.dD*B.units,context.reference.dopal);
  near(a.net.pools[3].g*B.units,context.reference.finalGSH);
  assert(A.check([a])<1e-9);
});

test("profile feedback changes future energy and release, not the random seed or starting capacity",()=>{
  const c=T.prepare({profiles:4,design:"aligned",seconds:300});
  const weak=c.cohort.reduce((a,b)=>a.occupancy<b.occupancy?a:b).profile;
  const off=T.run(c,weak,0,.05,false),on=T.run(c,weak,0,.05,true);
  const second=T.run(c,weak,1,.05,true),wt=T.run(c,weak,0,1,true);
  assert.deepEqual(T.run(c,weak,0,.05,true),on);
  for(const key of T.traits) for(const other of [off,second,wt])
    assert.equal(other.row[key],on.row[key]);
  near(wt.row.effectiveNQO1,20*on.row.effectiveNQO1);
  assert.notEqual(second.row.oxidized,on.row.oxidized);
  assert(on.row.respirationRemaining<1 && on.row.minGPX4<=1);
  assert.notEqual(off.row.released,on.row.released);
  assert.notEqual(off.row.meanATP,on.row.meanATP);
  assert(on.row.residual<1e-9);
  assert.equal(on.timeline.at(-1).hits,on.row.quinone);
  near(on.row.gpx4Remaining,on.row.gpx4Active);
  const x=on.row;
  assert.equal(x.respiration+x.hits+x.mitofilin+x.chaperones+x.parkin+x.gcase,x.quinone+x.dopal);
});

test("repeatability and paired estimates use profiles as units and reject incomplete pairings",()=>{
  const c=T.prepare({profiles:2,seconds:4});
  const rows=[...T.block(c,0),...T.block(c,1)].map(x=>x.row);
  for(const x of rows) x.quinone=100+20*x.profile+2*x.repeat+3*x.feedback+(x.holo===.05?4*x.feedback:0);
  const summary=T.summarize(rows.reverse());
  assert.equal(summary.interaction.mean,4);
  assert.equal(summary.interaction.se,0);
  const low=summary.groups.at(-1);
  near(low.within,2);
  near(low.between,199);
  near(low.repeatability,199/201);
  near(low.vsOff.mean,7);
  assert.throws(()=>T.summarize(rows.slice(1)),/Incomplete/);
  rows[0].occupancy=0;
  assert.throws(()=>T.summarize(rows),/Mismatched/);
});
