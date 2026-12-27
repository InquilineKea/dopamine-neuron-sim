"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const C=require("../consolidation-assay.js");
const {training,validation,jobs}=require("./credit.cjs");
const axon=require("./axon.cjs");

function read(study) {
  const rows=fs.readFileSync(path.join(__dirname,study+".ndjson"),"utf8").trim().split("\n").map(JSON.parse);
  const columns=Object.keys(rows[0]);
  for(const r of rows) {
    assert.deepEqual(Object.keys(r),columns);
    for(const x of Object.values(r)) if(typeof x==="number") assert(Number.isFinite(x));
  }
  return rows;
}
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
function interval(values) {
  assert.equal(values.length,12);
  const point=mean(values),radius=2.201*Math.sqrt(values.reduce((s,x)=>s+(x-point)**2,0)/132);
  assert(Number.isFinite(radius));
  return {mean:point,low:point-radius,high:point+radius};
}
function select(rows,condition) {
  return rows.filter(r=>Object.entries(condition).every(([k,x])=>r[k]===x));
}
function estimate(rows,key,reference) {
  if(reference) assert.deepEqual(reference.map(r=>r.seed),rows.map(r=>r.seed));
  return interval(rows.map((r,i)=>r[key]-(reference?reference[i][key]:0)));
}
function statistics(rows,keys) {
  return Object.fromEntries(keys.map(k=>[k,estimate(rows,k)]));
}

function cable() {
  const rows=read("axon"),expected=[...axon.jobs()];
  assert.equal(rows.length,expected.length);
  rows.forEach((r,i)=>{
    for(const [k,v] of Object.entries(expected[i])) assert.equal(r[k],v);
    assert.equal(r.fromAIS+r.localTip+r.ambiguous,r.tipSpikes);
    assert(r.error<.001 && r.funded===(r.deficit===0));
    if(r.arm==="Isolated") assert.equal(r.tipSpikes,0);
    if(r.arm==="Distal control") assert.equal(r.tipSpikes,10);
    if(r.atFork!=null) assert(r.mainSilent<=r.atFork && r.sideSilent<=r.atFork);
  });
  return rows;
}

function memory() {
  const rows=read("memory"),result=[];
  assert.equal(rows.length,[...jobs("memory")].length*C.arms.length*C.stages.length);
  for(const spacing of [0,1]) for(const distractors of [256,2048]) for(const stage of C.stages) {
    const condition={spacing,distractors,stage},group=select(rows,condition);
    const reference=select(group,{arm:"Cascade"});
    for(const arm of C.arms) {
      const subset=select(group,{arm});
      assert.deepEqual(subset.map(r=>r.seed),validation);
      subset.forEach((r,i)=>{
        assert(r.balance<1e-4 && r.identityBound<=5 && r.ATP>0);
        assert.equal(r.DA,arm==="No DA"?0:reference[i].DA);
        if(arm==="Erase deep" && stage==="Learned") assert.deepEqual({...r,arm:"Cascade"},reference[i]);
      });
      result.push({...condition,arm,...statistics(subset,["rewardAccuracy","actionAccuracy","identityBound","identityHit",
        "rewardBits","actionBits","rewardPerM","actionPerM","fineReward","fineAction","saturated","ampa","ATP","adducts"]),
        rewardVsCascade:estimate(subset,"rewardAccuracy",reference),actionVsCascade:estimate(subset,"actionAccuracy",reference)});
    }
  }
  return result;
}

// Select from discovery only. A near-chance or inverted decoder can have
// nonzero MI, so require evidence of correctly oriented predictions.
function choose(rows) {
  const reference=select(rows,{dose:150,tau:1});
  const limit=mean(reference.map(r=>r.adducts));
  const options=[];
  for(const dose of C.doses) for(const tau of C.windows) {
    const subset=select(rows,{dose,tau});
    assert.deepEqual(subset.map(r=>r.seed),training);
    const accuracy=estimate(subset,"rewardAccuracy"),credit=estimate(subset,"falseCredit");
    const efficiency=estimate(subset,"rewardPerM"),damage=estimate(subset,"adducts");
    if(credit.mean<=.5 && damage.mean<=limit && accuracy.low>.5 && efficiency.mean>0)
      options.push({tau,dose,score:efficiency.mean});
  }
  return options.sort((a,b)=>b.score-a.score || a.dose-b.dose || a.tau-b.tau)[0]??null;
}
function optimize() {
  const discovery=read("discovery"),test=read("validation");
  assert(training.every(s=>!validation.includes(s)));
  for(const [rows,seeds] of [[discovery,training],[test,validation]]) {
    assert.equal(rows.length,[...jobs("discovery")].length*C.windows.length*C.doses.length);
    for(const r of rows) {
      assert(seeds.includes(r.seed)&&r.falseCredit>=0&&r.falseCredit<=1&&r.balance<1e-4);
      assert.equal(r.DA,r.dose*1024);
    }
  }
  const result=[];
  for(const {seed,...condition} of jobs("discovery")) {
    if(seed!==training[0]) break;
    const fit=choose(select(discovery,condition)),group=select(test,condition);
    const reference=select(group,{dose:150,tau:1});
    const limit=mean(reference.map(r=>r.adducts));
    const grid=[];
    for(const dose of C.doses) for(const tau of C.windows) {
      const subset=select(group,{dose,tau});
      assert.deepEqual(subset.map(r=>r.seed),validation);
      const s=statistics(subset,["rewardPerM","actionPerM","rewardAccuracy","actionAccuracy","falseCredit","adducts","ATP"]);
      grid.push({dose,tau,...s,passes:s.falseCredit.mean<=.5 && s.adducts.mean<=limit &&
        s.rewardAccuracy.low>.5 && s.rewardPerM.mean>0,vsReference:estimate(subset,"rewardPerM",reference)});
    }
    const heldOut=fit?grid.find(x=>x.dose===fit.dose && x.tau===fit.tau):null;
    result.push({...condition,fit,heldOut,grid});
  }
  return result;
}

const reports={cable,memory,optimize};
if(require.main===module) {
  const study=process.argv[2];
  if(study) console.log(JSON.stringify(reports[study](),null,2));
  else for(const [name,report] of Object.entries(reports)) console.log(name,report().length,"groups checked");
}
module.exports={...reports,choose};
