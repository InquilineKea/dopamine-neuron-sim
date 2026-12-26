"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const W=require("../waveform-assay.js");
const X=require("../striatal-field.js");
const S=require("../spine-assay.js");

const base=W.settings({source:"fresh"}),shapes=W.sources(base);
const near=(x,y,eps=1e-8)=>assert(Math.abs(x-y)<eps,`${x} vs ${y}`);

test("radial solver recovers the free 3D Green function and retains injected mass",()=>{
  const f=W.field({...base,dat:0});
  for(let t=0;t<4000;t++) f.advance(t?0:1000,.005);
  for(const d of W.distances) near(f.sample(d)/X.green(1000,d,.02),1,.004);
  near(f.mass()+f.summary.escapedDA,1000);
  assert.equal(f.summary.datDA,0);
});

test("no stimulated DA means no incremental DAT flux or receptor activation over tonic",()=>{
  const {sensors,row}=W.exposure({...base,dose:0},shapes[0]);
  near(row.datDA,0);
  for(const s of sensors) for(const b of s.binding) {
    near(b.peak,0);
    near(b.auc,0);
    near(b.ms.at(-1),b.k.rest);
  }
});

test("equal dose with unequal pore peaks has equal exposure area under linear transport",()=>{
  const pair=shapes.map(src=>W.exposure({...base,uptake:"linear"},src));
  const [a,b]=pair;
  assert(a.row.fluxPeak>2*b.row.fluxPeak);
  for(const x of pair) {
    near(x.row.injected,base.dose);
    near(x.row.datDA+x.row.remainingDA+x.row.escapedDA,base.dose,1e-6);
    assert(x.sensors[0].peakMs<x.sensors[3].peakMs);
    near(x.row.blockedDA,0,1e-6);
  }
  for(let j=0;j<4;j++) near(a.sensors[j].auc/b.sensors[j].auc,1,.00003);
});

test("saturable DAT removes less near the source; pulse trains conserve every dose",()=>{
  const o={...base,dose:5000,count:5},src=shapes[0];
  const linear=W.exposure({...o,uptake:"linear"},src);
  const {row,sensors}=W.exposure(o,src,.9);
  near(row.injected,25000);
  near(row.error,0,1e-5);
  assert(row.farDAT>linear.row.farDAT && row.blockedDA>0);
  for(const s of sensors) for(const b of s.binding) {
    assert(b.peak>0 && b.peak+b.k.rest<=1);
    assert(b.ms.every(x=>x>=0 && x<=1));
  }
});

test("paired glutamate replay engages both receptor families and persistent D1 capture",()=>{
  const input=S.replay(),[sharp,broad]=W.run(base,input,shapes);
  for(const {row:r} of [sharp,broad]) {
    assert(r.target_D1_camp>0 && r.target_D5_camp>0);
    assert(r.target_D2_camp<0 && r.target_D3_camp<0 && r.target_D4_camp<0);
    assert(r.target_D1_t34>0 && r.target_D1_pka>0 && r.target_D1_gate>0);
    assert(r.s30>0 && r.neighbor30>0);
    near(r.untagged_D1_ampa30,0,1e-8);
    near(r.s30,r.target_D1_ampa30-r.neighbor30);
    near(r.s30,r.perDA*r.injected);
  }
  near(sharp.row.injected,broad.row.injected);
  assert(sharp.row.target_peak>broad.row.target_peak);
});
