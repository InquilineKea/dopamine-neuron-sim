"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../oxidative-domains.js");
const K = require("../redox-kinetics.js");
const B = require("./terminal.cjs");
const X = require("./tissue.cjs");

function near(a,b,tolerance=1e-9) {
  assert(Math.abs(a-b)<tolerance,`${a} vs ${b}`);
}

test("inner flux and a reflecting outer membrane converge to the spherical reaction-diffusion solution",()=>{
  const a=F.inner, r=F.outer, decay=12000, D=206;
  const lambda=Math.sqrt(decay/D), x=lambda*(r-a);
  // For u = radius * Q, u'' = lambda^2 u and u'(R) = u(R)/R.
  const u=Math.cosh(x)-Math.sinh(x)/(lambda*r);
  const du=-lambda*Math.sinh(x)+Math.cosh(x)/r;
  const exact=(r**3-a**3)/(3*a*a*D*(1/a-du/u));
  const errors=[10,20,40,80].map(shells=>{
    const o=B.config(1,{microdomains:true,sourceBias:1,shells,dq:D,proteinSites:0});
    const s=B.create(o), m=s.domains;
    const b={g:0,cys:0,asc:decay,cyclize:0,protein:0};
    for(let i=0;i<40;i++) F.solve(s,o,b,0,m.mean,.001,0,0,0,.001);
    near(m.mean,1/decay,1e-14);
    near(m.maxResidual,0,1e-12);
    assert(m.q.every((v,i)=>v>0 && (!i || v<m.q[i-1])));
    return Math.abs(m.surface/exact-1);
  });
  assert(errors[1]<.003 && errors.slice(1).every((e,i)=>e<errors[i]/3.8));
});

test("closed shells preserve a pulse, approach uniform concentration and never leak through the core",()=>{
  const o=B.config(1,{microdomains:true,sourceBias:-1}), s=B.create(o), m=s.domains;
  const b={g:0,cys:0,asc:0,cyclize:0,protein:0};
  for(let i=0;i<30;i++) {
    F.solve(s,o,b,0,m.mean,i?0:1,0,0,0,.0001);
    near(m.mean,1);
    if(!i) assert(m.rim>m.surface);
  }
  for(const q of m.q) near(q,1);
});

test("finite immobilized thiols and scarce donors cannot be consumed twice",()=>{
  const o=B.config(1,{microdomains:true,proteinSites:.002,cysteine:.001,thiol:1e-6,vmaxQ:500});
  const s=B.create(o);
  s.nadph=.0002;
  const b=K.compete(s,o,3,0,0,0,100,s.nadph,.1);
  const m=s.domains;
  near(3,m.mean+b.gsDA+b.cys+b.asc+b.reducedQ+b.protein+b.cyclized);
  assert(b.reducedQ+b.reducedAC<=s.nadph && s.freeCys>=0 && s.gsh>=0);
  assert(m.surfaceSites>=0 && m.sites.every(c=>c>=0) && m.q.every(c=>c>=0));
  near(F.balance(m),0);
  near(m.maxResidual,0);
});

test("redistribution changes exposure without manufacturing oxidation, protein sites or enzyme",()=>{
  const run=change=>{
    const p=B.config(7,{microdomains:true,...change}), a=B.create(p);
    B.step(a,p,.001,450,1);
    for(let i=0;i<200;i++) B.step(a,p,.001);
    const m=a.domains;
    near(m.weight.reduce((v,w,i)=>v+w*m.enzyme[i],0),1);
    for(const residual of Object.values(B.audit(a))) near(residual,0);
    return a;
  };
  const base=run({}), rim=run({sourceBias:-.6}), enriched=run({nqoNear:8});
  const uniform=run({sourceBias:0,surfaceFraction:0});
  near(uniform.domains.surface/uniform.domains.mean,1);
  assert(base.domains.surfaceAdduct>rim.domains.surfaceAdduct);
  assert(enriched.domains.nearReduction>base.domains.nearReduction);
  assert.equal(run({nqoNear:0}).domains.nearReduction,0);
  assert.equal(run({holo:0}).nqo,0);
  assert.equal(run({oxidation:0}).dQ,0);
});

test("DAT packets feed the intracellular field while every bouton balances carbon and ATP",()=>{
  const p=B.config(7,{microdomains:true,holo:.05}), cells=X.sites.map(()=>B.create(p));
  const r=X.cycle(X.cube(1,1,X.tonic),cells,p,new Map([[1,[6]],[20,[6,4]]]),120);
  near(r.error+cells.reduce((sum,a)=>sum+B.audit(a).carbon,0),0);
  assert(cells[6].domains.surfaceAdduct>cells[1].domains.surfaceAdduct);
  for(const a of cells) {
    for(const e of Object.values(B.audit(a))) near(e,0);
    assert(a.dQ>=a.domains.surfaceAdduct+a.domains.bulkAdduct);
  }
});
