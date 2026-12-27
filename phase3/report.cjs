"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const I=require("../interference-assay.js");
const C=require("../coincidence-assay.js");
const B=require("../braking-assay.js");
const {jobs}=require("./run.cjs");
const Fit=require("./calibration.cjs");
const Sensitivity=require("./sensitivity.cjs");

function load(name) {
  return fs.readFileSync(path.join(__dirname,name+".ndjson"),"utf8").trim().split("\n").map(JSON.parse);
}
function interval(values) {
  assert.equal(values.length,12);
  const mean=values.reduce((s,x)=>s+x,0)/12;
  const half=2.201*Math.sqrt(values.reduce((s,x)=>s+(x-mean)**2,0)/(12*11));
  assert(Number.isFinite(half));
  return {mean,low:mean-half,high:mean+half};
}
function paired(rows,a,b,value,factor=1) {
  const left=rows.filter(a),right=rows.filter(b);
  assert.deepEqual(left.map(r=>r.seed),right.map(r=>r.seed));
  assert.equal(new Set(left.map(r=>r.seed)).size,12);
  return interval(left.map((r,i)=>r[value]-factor*right[i][value]));
}

function information() {
  const rows=load("interference");
  assert.equal(rows.length,jobs("interference").length*3*I.arms.length);
  for(const r of rows) {
    assert(r.balance<1e-4 && r.patternBound<=5 && r.DA===150*r.spikes);
    if(r.arm==="Uniform") assert(r.bits===0 && r.weightBits===0 && r.accuracy===.5);
    if(!r.distractors && r.arm==="Shuffled") assert.equal(r.coincidence,0);
  }
  return jobs("interference").slice(0,6).map(({trials,patterns,overlap=0})=>{
    const group=rows.filter(r=>r.patterns===patterns && r.trials===trials && r.overlap===overlap);
    const last=Math.max(...group.map(r=>r.distractors)),end=group.filter(r=>r.distractors===last);
    const arm=name=>r=>r.arm===name;
    const phasic=arm("Phasic"),shuffled=arm("Shuffled");
    assert(end.filter(shuffled).every(r=>r.coincidence===0));
    assert.deepEqual(end.filter(phasic).map(r=>r.DA),end.filter(shuffled).map(r=>r.DA));
    return {trials,patterns,overlap,last,accuracy:interval(end.filter(phasic).map(r=>r.accuracy)),
      vsShuffle:paired(end,phasic,shuffled,"accuracy"),weightVsShuffle:paired(end,phasic,shuffled,"weightBits"),
      boundVsShuffle:paired(end,phasic,shuffled,"patternBound"),
      efficiency:interval(end.filter(phasic).map(r=>r.bitsPerATP)),
      highTonic:interval(end.filter(arm("Tonic high")).map(r=>r.bitsPerATP)),
      minusTripleTonic:paired(end,phasic,arm("Tonic high"),"bitsPerATP",3),
      minusTripleMixed:paired(end,phasic,arm("Phasic + tonic"),"bitsPerATP",3)};
  });
}
function timing() {
  const rows=load("coincidence"),n=C.design({full:true}).length;
  assert.equal(rows.length,n*jobs("coincidence").length);
  const pick=(arm,delay=600)=>r=>r.arm===arm && r.delay===delay;
  const pairedCue=pick("Eligibility"),replay=pick("PKA replay",5000);
  for(const k of ["DA","peak"]) assert.deepEqual(rows.filter(pairedCue).map(r=>r[k]),rows.filter(replay).map(r=>r[k]));
  assert(rows.filter(pick("Thr34 KO")).every(r=>!r.t34 && r.pp1===1));
  return rows.slice(0,n).map(({arm,delay})=>{
    const target=pick(arm,delay),subset=rows.filter(target);
    return {arm,delay,peak:interval(subset.map(r=>r.peak)),delta4h:interval(subset.map(r=>r.delta4h)),
      delta24h:interval(subset.map(r=>r.delta24h)),vs600:paired(rows,target,pairedCue,"delta4h")};
  });
}
function braking() {
  const fit=load("fit"),front=Fit.pareto(fit),constrained=Fit.constrained(fit);
  assert.equal(fit.length,74);
  assert(front[0].selected);
  const schedules=["braking","refit"].map(name=>{
    const rows=load(name);
    assert.equal(rows.length,B.arms.length*B.schedules.length);
    assert(rows.every(r=>r.residual<1e-6 && r.linked<=r.arrivals));
    const rank=(arm,key)=>rows.filter(r=>r.arm===arm).sort((a,b)=>b[key]-a[key]).map(r=>r.schedule);
    return {name,original:rank("Original","adducts"),both:rank("Both","adducts"),paired:rank("Both","linkedAdducts")};
  });
  return {schedules,front:front.length,constrained};
}
function sensitivity() {
  const rows=load("sobol");
  assert.equal(rows.length,Sensitivity.design().length);
  return Sensitivity.report(rows);
}
const reports={information,timing,braking,sensitivity};
if(require.main===module) {
  const name=process.argv[2];
  if(name) console.log(JSON.stringify(reports[name](),null,2));
  else for(const [key,report] of Object.entries(reports)) {
    const data=report();
    console.log(key,"verified",data.length??data.front);
  }
}
module.exports=reports;
