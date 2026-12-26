"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const B=require("../bouton.js");
const D=require("../terminal-defense.js");
const A=require("../defense-assay.js");
const K=require("../redox-kinetics.js");

const near=(x,y,tol=1e-9)=>assert(Math.abs(x-y)<tol,`${x} vs ${y}`);
function run(defense,seconds=40) {
  const p=B.config(7,{defense}),a=B.create(p);
  for(let i=0;i<seconds*50;i++) B.step(a,p,.02);
  A.check([a]);
  return a;
}

test("all 54 allocations fund the same total protein; GR expression is independent of targeting",()=>{
  const jobs=A.matrix({expression:2,matrixGR:.8});
  assert.equal(new Set(jobs.map(x=>[x.arm,x.route,x.holo].join("/"))).size,54);
  for(const job of jobs) {
    const d=D.plan(job);
    near(d.total,100);
    if(job.arm<="D") near(d.grNear+d.grBulk+d.grMatrix,2);
    if(job.arm>="E") {
      const ref=D.plan().cost;
      const gains=Object.keys(ref).map(k=>d.cost[k]-ref[k]).filter(x=>x>0);
      assert.deepEqual(gains,[5]);
    }
  }
  const high=D.plan({expression:2,matrixGR:.75});
  near(high.grMatrix,3); near(high.total,120);
  assert.throws(()=>D.plan({matrixGR:1.1}),RangeError);
});

test("GR targeting trades local redox states; blocking GR preserves conjugation but not GSSG recycling",()=>{
  const b=run({arm:"B"}),c=run({arm:"C"}),zero=run({expression:0});
  assert(b.net.pools[3].ss<c.net.pools[3].ss);
  assert(b.net.pools[0].ss>c.net.pools[0].ss);
  assert.equal(zero.gr,0);
  assert(zero.conjugated>0 && zero.gssg>b.gssg);
  assert.equal(b.net.pools[2].cycled,0);
  assert(b.net.pools[2].g>0 && b.net.imported>0);
  const starved=run({astroSupport:0});
  assert.equal(starved.net.astroGiven,0);
  assert(starved.freeCys<b.freeCys && b.net.astroATP>0);
});

test("equal mean GSH does not imply equal DAQ capture at a surface source",()=>{
  const p=B.config(7,{defense:{},sourceBias:1});
  function pulse(depleted) {
    const a=B.create(p),[c,r]=a.net.pools;
    if(depleted) { c.g+=r.g; r.g=0; }
    const b=K.compete(a,p,0,.01,0,0,1,100,.001);
    near(.01,a.domains.mean+b.gsDA+b.cys+b.asc+b.reducedQ+b.protein+b.cyclized);
    near(b.gsDA,a.net.nearUsed+a.net.bulkUsed);
    return a;
  }
  const depleted=pulse(true),normal=pulse(false);
  assert.equal(depleted.net.nearUsed,0);
  assert(normal.net.nearUsed>0 && depleted.domains.surfaceAdduct>normal.domains.surfaceAdduct);
});

test("the MAO branch cannot pay twice; disabling the shuttle recovers the peroxide arm",()=>{
  const ref=run({}),zero=run({route:"shuttle",shuttle:0}),shuttle=run({route:"shuttle"});
  assert.deepEqual(ref,zero);
  const n=shuttle.net;
  assert(n.maoETC>0 && n.maoPeroxide<ref.net.maoPeroxide);
  near(n.mao,n.maoETC+n.maoPeroxide);
  assert(n.oxATP>0 && n.oxATP/n.oxygen<5 && n.leak>0 && n.nnt>0);
  assert(shuttle.gr<ref.gr && n.prx>0 && n.trxr>0);
  assert(n.nqoP>0 && n.nqoH>0);
  const isolated=run({g6pd:0,idh1:0,idh2:0,nnt:0,transfer:0,nadhUse:0});
  assert.equal(isolated.replenished,0);
  assert.equal(isolated.net.nqoH,0);
  assert(isolated.nadph<100 && isolated.net.mp<10);
});

test("damage triggers sequential quality control and replacement without erasing cumulative hits",()=>{
  function challenge(options) {
    const p=B.config(7,{defense:options}),a=B.create(p);
    a.dQ=40;
    D.quality(a,p,.02,40,0,0);
    for(let i=0;i<14400;i++) D.quality(a,p,1,0,0,0);
    const n=a.net;
    for(const x of Object.values(D.audit(a))) near(x,0,1e-7);
    return n;
  }
  const normal=challenge({}),blocked=challenge({pink1:0,protease:0}),stalled=challenge({lysosome:0});
  assert(normal.delivery>0 && normal.qualityATP>normal.deliveryATP);
  assert(normal.proteins[0].active>blocked.proteins[0].active);
  assert(normal.proteins[2].active<1 && normal.lipidCleared>0);
  assert.equal(blocked.mitophagy,0);
  assert.equal(stalled.delivery,0);
  assert(stalled.cargo>normal.cargo);
  near(normal.proteins[0].total,blocked.proteins[0].total);
});

test("NADPH t90 ignores temporary rebounds and distinguishes no deficit from right censoring",()=>{
  const series=v=>A.recovery(v.map((x,ms)=>({x,ms})),"x");
  assert.equal(series([0,1]).status,"no deficit");
  assert.equal(series([-2,-1]).status,"censored");
  assert.equal(series([0,-2,0,-1,-.1,0]).t90,3);
});
