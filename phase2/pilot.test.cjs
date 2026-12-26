"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");
const T = require("../pulse-trace.js");
const M = require("../model.js");
const {compare} = require("./exposure.cjs");
const {timing} = require("./capture.cjs");
const {replay} = require("./spatial.cjs");

function near(a,b,eps=1e-9) {
  assert(Math.abs(a-b)<eps,`${a} vs ${b} (tolerance ${eps})`);
}

test("near-field handoff: units, periodic wrap, and undistorted post-handoff point source",()=>{
  near(10000*B.cmol/X.alpha,79.1,.05);
  const cube=X.cube(0);
  for(let t=1;t<=10;t++) {
    cube.advance(t===1?[[6,10000]]:[]);
    near(cube.mass(),10000);
    for(const d of [.2,.6,1,1.5]) {
      const v=cube.sample([5.5+d,15.5,15.5]);
      near(v,cube.sample([25.5+d,-4.5,15.5]));
      near(v/X.green(10000,d,t*.001),1,.002);
    }
  }
});

test("simultaneous hotspots debit vesicles and return the complete saturable sink to cells",()=>{
  const p=B.config(7), cells=X.sites.map(()=>B.create(p)), cube=X.cube(2);
  const r=X.cycle(cube,cells,p,new Map([[1,[0,6]],[50,[6]]]),120);
  const error=r.error+cells.reduce((x,a)=>x+B.audit(a).carbon,0);
  near(error,0);
  assert(cells.every(a=>a.received>0));
  assert(r.sensors[0].peak>15 && r.sensors[0].peakD1>r.sensors[3].peakD1);
  for(const a of cells) {
    near(a.datCost,(2/3)*a.received/B.units);
    near(a.pumpCost,.8*a.loaded+p.leakH*p.vmat*.12/2.5);
    for(const x of Object.values(B.audit(a))) near(x,0);
  }
});

test("GR and NQO1 spend reducing equivalents but do not consume total thiol; export does",()=>{
  const p=B.config(1,{competition:"lab",conjugation:0,acTrapping:0,oxidation:0,cys:0});
  const a=B.create(p);
  a.daq=2; a.peroxide=5;
  B.redox(a,p,.01);
  near(a.gsh+2*a.gssg,a.startGsh);
  assert(a.nqo>0 && a.gr>0 && a.nadph<100);
  near(B.audit(a).reducing,0);
  const b=B.create(p);
  b.daq=2;
  B.redox(b,{...p,holo:0,conjugation:.05},.01);
  assert(b.exported>0 && b.nqo===0);
  near(b.gsh+2*b.gssg+b.gsDA+b.basalLoss-b.newGsh,b.startGsh);
  const old=b.gsh+2*b.gssg, basal=b.basalLoss, made=b.newGsh, imported=b.importedCys;
  B.step(b,{...p,conjugation:0,cys:.5},.01);
  near(b.importedCys-imported,.01*.5*p.cysteineCap);
  near(b.gsh+2*b.gssg-old,b.newGsh-made-(b.basalLoss-basal));
  near(B.audit(b).cysteine,0);
  near(b.gshCost,2*(b.newGsh-made));
});

test("damage-free steady ATP is lower at double VMAT2, including leak and protein maintenance",()=>{
  const rows=[1,2].map(vmat=>{
    const p=B.config(1,{damage:false,oxidation:0,vmat}), a=B.create(p);
    let previous;
    for(let t=1;t<=360000;t++) {
      B.step(a,p,.01);
      if(t===300000) previous=a.atp;
    }
    near(a.atp,previous,1e-6);
    near(a.mitoDamage,0);
    near(a.pumpCost,.8*a.loaded+p.leakH*vmat*3600/2.5,1e-5);
    return a;
  });
  assert(rows[1].maintenance>rows[0].maintenance && rows[1].atp<rows[0].atp);
});

test("the first twofold crossing excludes 0/0 and is not inferred from endpoints",()=>{
  const wt={summary:{holo:1,D_quinone:4},records:[[0,0],[1,1],[2,2],[3,4]]};
  assert.equal(compare(wt,wt).tDiv,null);
  const variant={summary:{holo:.05,D_quinone:5},records:[[0,0],[1,1],[2,4],[3,5]]};
  assert.equal(compare(wt,variant).tDiv,2);
});

test("a fixed-gain probe leaves the native state intact; washout conserves receptors",()=>{
  const s=T.start(M.create(M.defaults("D1","circuit")),474,{dataset:"native"});
  s.m.gain=1.25;
  const site=s.c.sites[s.target];
  const fixed=T.fixedProbe(s);
  near(fixed.conductance,s.p.eps*site.efficacy);
  assert.equal(s.time,0);
  near(s.m.gain,1.25);
  near(site.ampa,0);
  site.calcium=.1;
  const {site:recovered,snapshots}=T.recovery(s,.02);
  for(const key of ["a12","a23","nmda"]) {
    const r=recovered.mol[key];
    near(r.psd+r.surface+r.recycling,site.mol[key].total,1e-8);
  }
  near(snapshots[0].ampa,snapshots[1].ampa,1e-6);
  near(site.calcium,.1);
});

test("a held bath pre-equilibrates D1 and D2 without crediting background input as burst uptake",()=>{
  const p=B.config(1), cells=X.sites.map(()=>B.create(p));
  const grid=X.cube(1,1,X.tonic);
  const r=X.cycle(grid,cells,p,new Map(),100);
  assert(r.ambientTurnover>0);
  near(grid.mass(),0);
  for(const a of cells) near(a.received,0);
  for(const sensor of r.sensors) {
    near(sensor.peak,X.tonic);
    near(sensor.peakD1,X.tonic/(X.tonic+1.5));
    near(sensor.peakD2,X.tonic/(X.tonic+.02));
  }
  const dry=X.cube(1);
  const total=v=>v.reduce((a,b)=>a+b,0);
  const returned=total(grid.advance([[6,10000]]));
  assert(returned>0 && returned<total(dry.advance([[6,10000]])));
  near(grid.mass()+returned,10000);
});

test("basal turnover costs ATP even at steady reserve; a closed cysteine supply cannot rebuild it",()=>{
  const run=cysteine=>{
    const p=B.config(1,{oxidation:0,cysteine,cys:cysteine ? 1 : 0}), a=B.create(p);
    for(let i=0;i<6000;i++) B.step(a,p,.01);
    near(B.audit(a).thiol,0);
    near(B.audit(a).cysteine,0);
    near(a.gshCost,2*a.newGsh);
    return a;
  };
  const normal=run(50), depleted=run(0);
  assert(normal.newGsh>2 && normal.gshCost>0);
  near(normal.newGsh,normal.basalLoss,1e-7);
  near(depleted.newGsh,0);
  near(depleted.startGsh-depleted.gsh-2*depleted.gssg,depleted.basalLoss);
});

test("the two NQO1 substrates share one capacity; only leuko oxidation can replenish aminochrome",()=>{
  const p=B.config(1,{oxidation:0,ppp:0}), a=B.create(p);
  a.daq=1; a.amino=20;
  B.redox(a,p,.01);
  assert(a.reducedQ>0 && a.reducedAC>0 && a.nqo<=p.vmaxQ*.01);
  near(a.nqo,a.reducedQ+a.reducedAC);
  near(100-a.nadph,a.nqo+a.gr+a.cycle/2);
  near(a.conjugated,a.gsDA+a.gsAC);
  near(B.carbon(a),a.initial+21);
  const b=B.create(p);
  b.daq=1;
  B.redox(b,{...p,reoxidation:0},.01);
  assert(b.cyclized>0 && b.leuko>0);
  near(b.amino,0);
  B.redox(b,p,.01);
  assert(b.amino>0 && b.reoxidized>0);
  near(B.carbon(b),b.initial+1);
});

test("delayed D1 capture retains AMPA relative to matched tonic, early, late and synthesis-blocked controls",()=>{
  const input=replay(10,100);
  const paired=timing(input,600), control=timing(input,null);
  assert(paired.ampa10>control.ampa10 && paired.ampa30>control.ampa30);
  for(const delay of [-1000,5000]) assert(timing(input,delay).scaffold30<paired.scaffold30);
  const blocked=timing({...input,p:{...input.p,translation:0}},600);
  assert(blocked.tag>0 && paired.scaffold30>0);
  near(blocked.scaffold30,0);
  near(timing(input,600,false).scaffold30,0);
  const disabled=structuredClone(input);
  disabled.site.mol.memory=null;
  near(timing(disabled,600).ampa30,control.ampa30,1e-6);
});
