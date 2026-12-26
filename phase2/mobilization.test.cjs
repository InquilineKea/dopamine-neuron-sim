"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("../pore-mobilization.js");
const P=require("../burst-protocol.js");
const L=require("../vesicle-lumen.js");

const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,`${x} vs ${y}`);
function event(options,ca=6) {
  const m=M.model(M.settings(options));
  return m.simulate(m.initialState(ca),true);
}

test("competition conserves DA at every substep, including closed intervals",()=>{
  const r=event({gapMs:.6});
  let prev;
  for(const s of r.series) {
    near(s.freeDA+s.ATPbound+s.polyPbound+s.proteinBound+s.outDA,8000);
    assert(s.freeDA>=0 && s.ATPbound>=0 && s.polyPbound>=0 && s.proteinBound>=0);
    if(s.phase==="gap") {
      near(s.outDA,prev.outDA);
      near(s.pH,prev.pH);
      near(s.excessMM,prev.excessMM);
    }
    prev=s;
  }
  near(r.parts.reduce((n,x)=>n+x.outDA,0),r.out);
  assert(r.endFree<=r.retained);
});

test("candidate comparisons have equal starting occupancy and no phantom sites",()=>{
  const arms=M.design({},"buffers");
  const start=event({}).startFree;
  for(const o of arms) {
    const r=event(o);
    near(r.startFree,start);
    if(o.bufferType!=="mixed") {
      for(const s of r.series) for(const [kind,key] of [["ATP","ATPbound"],["polyP","polyPbound"],["protein","proteinBound"]])
        if(kind!==o.bufferType) assert.equal(s[key],0);
    }
  }
  const weak=M.design({},"chemistry").at(-1);
  assert(event(weak).startFree>start);
});

test("pH can weaken or strengthen binding; ionic displacement acts separately",()=>{
  const fixed=event({screen:0,pHFactor:1});
  const ph=event({screen:0}),opposite=event({screen:0,pHFactor:.1}),ions=event({pHFactor:1});
  assert(ph.out>fixed.out && opposite.out<fixed.out && ions.out>fixed.out);
  for(const r of [opposite,ions,ph]) {
    near(r.vent,fixed.vent);
    near(r.postSaltMM,fixed.postSaltMM);
    near(r.startFree,fixed.startFree);
  }
});

test("equal open time and area isolate replenishment from geometry and extra exposure",()=>{
  const single=event({flickers:1}),continuous=event({gapMs:0}),paused=event({gapMs:.4});
  near(single.out,continuous.out);
  near(single.areaMs,paused.areaMs);
  near(single.vent,paused.vent);
  near(single.postSaltMM,paused.postSaltMM);
  near(continuous.elapsed,.6);
  near(paused.elapsed,1.4);
  assert(paused.out>single.out && paused.early<=single.early+1e-8);
  near(event({sites:0}).out,event({sites:0,flickers:1}).out);
  near(event({dilation:0},0).out,event({dilation:0},6).out);
  assert(event({},6).areaMs>event({},0).areaMs);
});

test("salt clears after resealing and cannot pay for itself with luminal ATP sites",()=>{
  const o=M.settings({bufferType:"ATP"}),m=M.model(o),v={q:8000,volume:1,h:1.7*o.buffer};
  m.reset(v);
  const before=m.free(v);
  m.open(v,4,0);
  const entered=v.salt;
  assert(entered>0 && m.free(v)>before);
  const cost=m.recover(v,10);
  near(m.free(v),before);
  near(cost,entered*o.ionCost);
  assert(m.audit([v])<1e-10);
  v.salt+=1;
  assert.throws(()=>m.audit([v]),/imbalance/);
});

test("substep refinement converges for slow and rapid dissociation",()=>{
  for(const kinetics of [.1,1,10]) {
    const r=event({kinetics}),fine=event({kinetics,stepUs:1});
    assert(Math.abs(r.out/fine.out-1)<.01);
    near(r.out+r.retained,8000);
  }
  assert.throws(()=>M.settings({flickers:1.5}),RangeError);
  assert.throws(()=>M.settings({ionMs:0}),RangeError);
});

test("a matched train preserves slots, carries chemistry into recovery and balances energy",()=>{
  const ctx={dtMs:10,kernel:P.response(1,10)};
  const [fixed,switched]=M.design().map(o=>M.run(o,ctx,()=>{},true));
  const schedule=x=>x.events.map(e=>[e.ms,e.bouton,e.slot,e.ca]);
  assert.deepEqual(schedule(fixed),schedule(switched));
  assert.equal(switched.events.length,160);
  near(fixed.row.startFreeMM,switched.row.startFreeMM);
  for(const {row:r,events} of [fixed,switched]) {
    near(r.windowDA,events.reduce((n,x)=>n+x.outDA,0));
    near(r.windowDA,r.burstDA*r.burstN+r.quietDA*r.quietN);
    const m=M.model(M.settings(r));
    near(m.simulate(events[0]).out,events[0].outDA);
    assert(r.ionATP>0 && r.pumpATP+r.ionATP<r.totalATP && r.maxResidual<1e-8);
    assert(r.restLeak>0 && r.restATP>0);
    near(r.startFreeMM,L.initial(M.settings(r)).freeMM);
  }
});
