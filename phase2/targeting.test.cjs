"use strict";

const test=require("node:test");
const assert=require("node:assert/strict");
const F=require("../target-field.js");
const A=require("../target-assay.js");
const B=require("../bouton.js");
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`);

test("closed faces reflect, extracellular hops are reciprocal and glia do not move any receptors or DAT",()=>{
  const [open,sleeves]=["open","sleeves"].map(geometry=>F.geometry(A.settings({geometry})));
  assert.deepEqual(open.sites,sleeves.sites);
  assert(sleeves.tissue.includes(6) && !open.tissue.includes(6));
  for(const g of [open,sleeves]) {
    for(let i=0;i<g.tissue.length;i++) if(!g.tissue[i]) for(let k=0;k<6;k++) {
      const j=g.moves[i*6+k];
      if(j<0 || j===i) continue;
      assert.equal(g.tissue[j],0);
      assert.equal(g.moves[6*j+(k^1)],i);
    }
    for(const r of g.sites) assert.equal(g.tissue[r.node],0);
    for(const source of g.release) assert.equal(g.tissue[source],0);
  }
});

test("nanodomains conserve subtype budgets and interspine relocation is not extra DAT",()=>{
  for(const layout of ["aligned","diffuse","offset","cap","side"]) {
    const [u,b,d]=A.design("placement",{layout}).map(F.geometry);
    assert.equal(u.datCount,b.datCount);
    assert.equal(u.datCount*2,d.datCount);
    assert.notDeepEqual(u.sites.slice(u.receptors),b.sites.slice(b.receptors));
    for(let j=0;j<4;j++) {
      const sites=u.sites.filter(x=>x.spine===j);
      const counts=F.species.map((_,k)=>sites.filter(s=>s.type===k).length);
      assert.deepEqual(counts,F.profiles.mixed);
      if(layout==="aligned") assert(sites.every(x=>u.coord(x.node)[0]===F.centers[j]));
      if(layout==="cap") assert.equal(new Set(sites.map(x=>x.node)).size,5);
      if(layout==="offset") assert(sites.every(x=>Math.abs(u.coord(x.node)[0]-F.centers[j])===1));
      if(layout==="diffuse") assert(new Set(sites.map(x=>x.node)).size>20);
    }
  }
});

test("independent and perfect response alphabets give zero and two bits; test labels do not train the decoder",()=>{
  const t=Array.from({length:1024},(_,i)=>i%4),ind=t.map((_,i)=>Math.floor(i/4)%4);
  near(A.information(t,ind),0); near(A.information(t,t),2);
  const correct=A.evaluate(t,t,17);
  assert.equal(correct.stats.accuracy,1);
  assert(correct.stats.logBits>1.9);
  const swapped=A.evaluate(t.map((x,i)=>i<512?x:(x+1)%4),t,17);
  assert.deepEqual(correct.predictions,swapped.predictions);
  assert.equal(swapped.stats.accuracy,0);
  assert.equal(A.symbol([0,0,0,0,0,0,0,0]),24);
});

test("a silent, bath-free control cannot transmit the chosen label",()=>{
  const {summary:r,rows}=A.run({dose:0,bath:0,trials:256},undefined,true);
  assert.equal(r.bits,0); assert.equal(r.perDA,null);
  assert.equal(r.permutationP,1); assert.equal(r.logBits,0);
  assert(rows.every(x=>x.code===24 && x.captured===0 && x.targetBinds===0));
  assert.equal(rows.filter(x=>x.guess!==null).length,128);
  for(const half of [rows.slice(0,128),rows.slice(128)])
    for(let i=1;i<=4;i++) assert.equal(half.filter(x=>x.target===i).length,32);
  assert.throws(()=>A.settings({trials:33}));
  assert.throws(()=>B.debit(B.create(B.config(1)),1e6));
});

test("a bound molecule can dissociate and rebind; replay preserves time, identity and both ledgers",()=>{
  const o={layout:"aligned",geometry:"sleeves",copies:2,seed:113,dose:1450,datOn:10};
  let rebound=0;
  for(let i=0;i<16;i++) {
    const {row:r,events}=A.replay(o,i);
    const ligands=new Map(),sites=new Set(),seen=new Set();
    let last=0,n=0;
    for(const {ms,molecule,site,action} of events) {
      assert(ms>=last && ms<=100); last=ms;
      if(action==="unbind") {
        assert.equal(ligands.get(molecule),site);
        ligands.delete(molecule); sites.delete(site);
      } else {
        assert(!ligands.has(molecule));
        if(action==="bind") {
          assert(!sites.has(site));
          if(seen.has(molecule)) n++;
          seen.add(molecule); sites.add(site);
          ligands.set(molecule,site);
        } else ligands.set(molecule,"DAT");
      }
    }
    rebound+=n;
    assert.equal(n,r.repeat); assert.equal(sites.size,r.bound);
    assert.equal(r.released,r.bound+r.free+r.captured+r.escaped);
    assert(r.maxError<1e-7);
  }
  assert(rebound>0);
});

test("heteromer sensitivity changes only paired signaling, not the binding history",()=>{
  const o={layout:"aligned",dose:300,geometry:"sleeves",trials:32};
  const a=A.run(o,undefined,true),b=A.run({...o,heteromer:.5},undefined,true);
  assert(a.summary.dualMs>0);
  for(const [i,r] of a.rows.entries()) {
    const s=b.rows[i];
    near(r.targetBinds,s.targetBinds); near(r.offBinds,s.offBinds); near(r.atp,s.atp);
    for(const k of ["Gs","Gi"]) near([1,2,3,4].reduce((n,x)=>n+r[k+x]-s[k+x],0),.5*r.dualMs);
  }
  const {row}=A.replay(o,3);
  for(const key of Object.keys(row)) assert.equal(row[key],a.rows[3][key]);
});

test("averaged decisions pay for every packet, AP, and redox exposure",()=>{
  const base={trials:32,bath:0,transporters:0,dose:80};
  const r=A.run(base).summary,s=A.run({...base,repeats:4}).summary;
  near(s.released,320); near(s.atp,4*r.atp); near(s.hits,4*r.hits);
  near(s.captured,0); near(s.perDA*s.released,s.bits); near(s.perHit*s.hits,s.bits);
  assert(s.recoveredATP>s.atp && s.recoveredHits>s.hits);
});

test("baseline memory changes only the observed signal and vanishes without background",()=>{
  const o={trials:32,geometry:"sleeves",layout:"aligned",dose:200};
  const [a,...others]=A.design("observer",o).map(j=>A.run(j,undefined,true));
  for(const b of others) {
    assert.notEqual(a.summary.Gi1,b.summary.Gi1);
    for(let i=0;i<o.trials;i++) for(const key of ["target","source","captured","bound","repeat","atp","hits"])
      near(a.rows[i][key],b.rows[i][key]);
  }
  const [left,...right]=A.design("observer",{...o,bath:0}).map(j=>A.run(j,undefined,true).rows);
  for(const rows of right) assert.deepEqual(left,rows);
});

test("tracking a single particle reproduces every collision without changing the ensemble",()=>{
  const o=A.settings({geometry:"sleeves",layout:"aligned",dose:1450});
  const g=F.geometry(o),src=F.templates()[0];
  const a=F.trial(o,g,src,1,2,true),id=a.events[0].molecule;
  const b=F.trial(o,g,src,1,2,true,id-1);
  assert.deepEqual(a.events,b.events);
  assert.deepEqual(a.response,b.response);
  assert.equal(b.path[0].action,"release");
  assert.deepEqual(b.path.filter(p=>p.action.includes(" ")).map(p=>p.ms),
    a.events.filter(e=>e.molecule===id).map(e=>e.ms));
  for(const [i,p] of b.path.entries()) {
    assert.equal(g.tissue[g.at(p.x,p.y,p.z)],0);
    if(i) {
      const prev=b.path[i-1];
      assert(p.ms>=prev.ms);
      assert(Math.abs(p.x-prev.x)+Math.abs(p.y-prev.y)+Math.abs(p.z-prev.z)<=1);
    }
  }
});

test("measured spine spacings come from the cortical densities and move only the distance between spines",()=>{
  const D=require("../sources/pathway-data.js").density;
  const measured=[D.microns.perUm,D.h01.perUm,D.microns.uncut,D.h01.uncut].map(d=>Math.round(10/d));
  assert.deepEqual(measured,[11,17,18,31]);
  assert.throws(()=>A.settings({spacing:12}),RangeError);
  const base=F.geometry(A.settings());
  assert.deepEqual([base.nx,base.spacing,base.centers],[41,10,F.centers]);
  const count=(g,j)=>F.species.map((_,k)=>g.sites.filter(s=>s.spine===j && s.type===k).length);
  for(const spacing of measured) for(const geometry of ["open","sleeves"]) {
    const g=F.geometry(A.settings({spacing,geometry}));
    assert.deepEqual([g.nx,g.datCount,g.receptors],[4*spacing+1,base.datCount,base.receptors]);
    for(let j=0;j<4;j++) {
      assert.deepEqual(count(g,j),count(base,j));
      assert.deepEqual(g.coord(g.release[j]),[g.centers[j],10,7]);
      assert.equal(g.tissue[g.release[j]],0);
      if(j) assert.equal(g.centers[j]-g.centers[j-1],spacing);
    }
  }
  const off=spacing=>A.run({spacing,geometry:"sleeves",trials:256}).summary.offBinds;
  assert(off(31)<off(17) && off(17)<off(10));
});
