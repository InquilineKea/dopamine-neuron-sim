"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const B=require("../bouton.js");
const P=require("../burst-protocol.js");
const A=require("../defense-assay.js");
const L=require("../vesicle-lumen.js");

const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`);
function bouton(changes={}) {
  const o=L.settings(changes);
  const p=B.config(7,{defense:{},storage:L.storage(o),vmat:.8*o.vmat});
  const a=B.create(p);
  return {a,o,step:()=>B.step(a,p,.01)};
}

test("finite binding sites conserve DA, screen electrostatics and saturate",()=>{
  for(const q of [0,100,10000,1e6]) {
    const f=L.unbound(q,10000,400);
    near(q,f+10000*f/(400+f));
    assert(f>=0 && f<=q && q-f<=10000);
  }
  const init=opts=>L.initial(L.settings(opts));
  assert(init({attraction:0}).free>init({attraction:40}).free);
  near(init({sites:0}).free,8000);
  assert(init({initialDA:32000}).free>22000);
});

test("osmotic expansion dilutes free DA and reduces leak without destroying cargo",()=>{
  const [fixed,bound,expanded,both]=L.arms({}).map(o=>L.initial(o));
  for(const v of [fixed,bound,expanded,both]) {
    near(v.totalMM*v.volume,fixed.totalMM);
    near(v.free+v.bound,8000);
  }
  assert(expanded.volume>both.volume && both.volume>1);
  assert(both.freeMM<bound.freeMM && both.free>bound.free);
  const leak=L.arms({}).map(o=>{
    const x=bouton(o);
    x.step();
    return x.a.store.items[0].passive;
  });
  assert(leak[1]<leak[0] && leak[2]<leak[0]);
});

test("brief pores release only accessible transmitter, complete fusion empties one vesicle",()=>{
  const packet=changes=>{
    const o=L.settings(changes);
    return L.escape(o.initialDA,L.initial(o).volume,o);
  };
  near(packet({sites:0,expansion:0})/8000,1-Math.exp(-.32));
  assert(packet({poreMs:.1})<packet({poreMs:1}));
  assert(packet({exchangeMs:.05})>packet({exchangeMs:5}));
  const {a,o}=bouton({fusion:"full"});
  near(B.release(a),8000);
  const empty=a.store.items.filter(v=>!v.q);
  assert.equal(empty.length,1);
  assert.equal(empty[0].charge,0);
  assert.equal(empty[0].h,0);
  assert(L.audit(a,o)<1e-10);
});

test("pH, counterion shunt and voltage affect transport independently",()=>{
  const loaded=opts=>{
    const x=bouton({pump:0,permeability:0,initialPH:5,initialMV:0,...opts});
    x.step();
    return x.a.loaded;
  };
  assert(loaded({initialMV:60})>loaded({}));
  assert(loaded({initialPH:5,initialMV:60})>loaded({initialPH:6,initialMV:60}));
  const states=[2,32].map(shunt=>{
    const x=bouton({shunt,pump:0,vmat:0});
    x.step(); return L.snapshot(x.a.store.items[0],x.o);
  });
  near(states[0].pH,states[1].pH);
  assert(states[0].mV>states[1].mV);
});

test("uptake shares scarce cytosolic DA and does not depend on vesicle iteration order",()=>{
  const first=bouton({sites:30000,initialDA:1000,vmat:2,initialPH:5,initialMV:80});
  const second=bouton(first.o);
  second.a.store.items.reverse();
  for(let j=0;j<100;j++) {
    first.step(); second.step();
    assert(first.a.cyt>=0);
  }
  assert(first.a.loaded>0);
  near(first.a.loaded,second.a.loaded);
  for(const v of first.a.store.items) near(v.q,second.a.store.items[11-v.slot].q);
  assert(A.check([first.a])<1e-9 && L.audit(first.a,first.o)<1e-9);
});

test("renewal returns retained DA, resets age and funds replacement once",()=>{
  const {a,o,step}=bouton({vmat:0,pump:0,permeability:0});
  const v=a.store.items[1];
  v.fusions=300;
  step(); step();
  assert.equal(v.generation,1);
  assert.equal(v.fusions,0);
  near(v.age,.02/3600);
  near(v.returned,8000);
  near(a.pumpCost*B.units,100000);
  assert.equal(a.sent,0);
  assert(A.check([a])<1e-9 && L.audit(a,o)<1e-9);
  v.charge+=1;
  assert.throws(()=>L.audit(a,o),/imbalance/);
});

test("matched slots, histories and seeded replay close DA, proton, charge and ATP ledgers",()=>{
  const ctx={dtMs:10,kernel:P.response(1,10)};
  const base=L.run({},ctx),control=L.run({sites:0,expansion:0,fusion:"full"},ctx);
  const ids=r=>r.events.map(e=>[e.seconds,e.bouton,e.slot,e.transporters,e.fusions]);
  assert.deepEqual(ids(base),ids(control));
  assert.equal(base.events.length,160);
  assert.equal(base.history.length,96*65);
  assert.deepEqual(L.run({},ctx,()=>{},false).row,base.row);
  assert.notDeepEqual(ids(base),ids(L.run({seed:188},ctx)));
  for(const r of [base,control]) {
    assert(r.row.maxResidual<1e-9);
    const end=r.history.filter(x=>x.seconds===64);
    near(end.reduce((n,v)=>n+v.totalDA,0),r.row.finalDA);
    near(r.events.reduce((n,e)=>n+e.outDA,0),r.row.releasedDA);
    for(const e of r.events) near(e.outDA+e.retainedDA,e.totalDA);
    for(const h of r.history) near(h.freeDA+h.boundDA,h.totalDA);
  }
});
