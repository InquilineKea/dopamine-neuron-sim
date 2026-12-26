"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const B=require("../bouton.js");
const A=require("../defense-assay.js");
const P=require("../burst-protocol.js");
const V=require("../vesicle-assay.js");

function single(options={},q=8000) {
  const o=V.settings(options);
  const p=B.config(7,{defense:{},vmat:.8*o.vmat,storage:V.storage(o,q)});
  const a=B.create(p);
  return {o,p,a,step:(dt=.02)=>B.step(a,p,dt)};
}
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`);

test("passive DA loss is neither fusion nor proton permeation",()=>{
  const {o,a,step}=single({vmat:0,hLeak:0,pumps:0,replacement:0});
  const start=a.ves;
  step();
  assert(a.store.passive>0 && a.cyt>2.65);
  near(start-a.ves,a.store.passive);
  assert.equal(a.store.h,a.store.buffer);
  assert.equal(a.sent+a.loaded+a.pumpCost,0);
  assert(V.audit(a,o)<1e-10);
  assert(A.check([a])<1e-10);
});

test("standing H leak costs ATP even without VMAT2; efficiency and pump quantity are distinct",()=>{
  const atRest=efficiency=>{
    const {a,step}=single({vmat:0,daLeak:0,replacement:0,efficiency});
    step();
    assert.equal(a.ves,a.store.initial);
    near(a.store.permeated,a.store.pumped);
    return a.pumpCost;
  };
  near(atRest(.5),2*atRest(1));
  const full=single(),half=single({pumps:.5});
  for(const x of [full,half]) { B.release(x.a); x.step(); }
  near(full.a.store.pumped,2*half.a.store.pumped);
  assert(full.a.loaded>half.a.loaded);
});

test("an unpowered pump can spend the initial buffer only once",()=>{
  const {a,o,step}=single({pumps:0,replacement:0});
  for(let i=0;i<1000;i++) step();
  assert(a.loaded>0 && 2*a.loaded<=a.store.buffer);
  assert.equal(a.pumpCost,0);
  near(a.store.buffer,2*a.loaded+a.store.h+a.store.permeated);
  assert(V.audit(a,o)<1e-10);
  a.store.h+=1;
  assert.throws(()=>V.audit(a,o),/ledger/);
});

test("replacement consumes ATP, conserves DA and removes aged material without counting release",()=>{
  const {a,o,step}=single({old:1,wear:0,replacement:4,vmat:0,daLeak:0,hLeak:0});
  for(let i=0;i<500;i++) step();
  assert(a.store.old<1 && a.store.replaceATP>0 && a.store.recycled>0);
  assert.equal(a.sent+a.store.passive,0);
  near(a.ves+a.store.recycled,a.store.initial);
  near(a.pumpCost,a.store.replaceATP+a.store.pumpATP);
  assert(A.check([a])<1e-9 && V.audit(a,o)<1e-9);
});

test("ceiling arms share the initial inventory and stimulus; refilling changes achieved content",()=>{
  const k=P.response(1,20);
  const rows=[1000,8000].map(q=>{
    const {o,p}=single({mode:"ceiling"},q);
    const j=P.train(p,A.events,64,20,k);
    let step;
    while(!(step=j.next()).done) {}
    const {cells,relativeError,released}=step.value;
    assert(relativeError<1e-9 && A.check(cells)<1e-9);
    for(const a of cells) {
      near(a.store.initial*B.units/12,1000);
      assert(a.ves<=a.store.ceiling && V.audit(a,o)<1e-9);
    }
    return {attempts:cells.reduce((n,a)=>n+a.store.attempts,0),released};
  });
  assert.equal(rows[0].attempts,rows[1].attempts);
  assert(rows[0].released<rows[1].released);
});

test("grid analysis flags boundary optima and near-ties, not a unique biological optimum",()=>{
  const rows=[1,3,2.99,2].map(y=>({y}));
  const middle=V.peak(rows,"y");
  assert.equal(middle.best,rows[1]);
  assert.deepEqual(middle.near,rows.slice(1,3));
  assert(!middle.edge);
  assert(V.peak(rows.slice(0,3),"y").edge);
  assert.equal(V.peak([{y:null}],"y"),null);
  near(V.toMM(2000),2*V.toMM(1000));
  assert.throws(()=>V.settings({efficiency:0}),RangeError);
});
