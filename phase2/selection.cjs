"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const M=require("../memory-assay.js");
const S=require("../selection-assay.js");
const {csv}=require("../defense-assay.js");

const check=isMainThread?process.argv.includes("--check"):workerData.check;
const seeds=check?[181,397,661,757,919,1289,1571,1987,2459,2843,3691,4813]:
  [151,307,593,673,809,1151,1487,1847,2069,2687,3533,4547];
function design(seed) {
  if(check) return S.design("ablation",{seed});
  const jobs=[],seen=new Set();
  function add(arm,o) {
    const settings=S.settings({...o,seed}),key=JSON.stringify(settings);
    if(!seen.has(key)) jobs.push({arm,...settings});
    seen.add(key);
  }
  for(const mode of ["combined","gate","forget","sleep","power","release","controls"])
    for(const job of S.design(mode)) add(job.arm,job);
  for(const job of S.design("power",{supply:.91})) add(`Limited ${job.arm}`,job);
  add("Confidence plus proteasome",{gate:"local",forgetting:"ups"});
  add("Long reference",{days:7});
  add("Long confidence",{days:7,gate:"local"});
  add("Long selective clearance",{days:7,gate:"local",forgetting:"all"});
  add("Larger library",{bank:96});
  assert.equal(new Set(jobs.map(j=>j.arm)).size,jobs.length);
  return jobs;
}
function audit(result) {
  const {summary:s,history}=result;
  for(const row of [s,...history]) for(const [key,v] of Object.entries(row))
    assert(v===null || ["string","boolean"].includes(typeof v) || Number.isFinite(v),`${s.arm}: ${key}`);
  assert.equal(history.length,4+s.days);
  assert.equal(s.awake,s.patterns*3);
  assert.equal(s.replays,s.replay==="none"?0:Math.min(s.patterns,s.slots)*(Math.ceil(s.patterns/128)*2+s.days));
  assert.equal(s.sleepDA,s.replays*4*(s.replay==="small"?300:["full","reteach"].includes(s.replay)?600:0));
  assert.equal(s.postDA,s.DA-history[1].DA);
  let last;
  for(const h of history) {
    assert.equal(h.accuracy,(h.practiced+h.quiet+h.changed+h.new)/4);
    assert(h.changed+h.obsolete<=1);
    assert(h.error<1e-8 && Math.abs(h.ATP+h.GTP+h.AMP-h.energy)<1e-4);
    assert.equal(h.awakeDA,1200*(h.small+2*h.medium+3*h.large));
    assert.equal(h.DA,h.awakeDA+h.sleepDA);
    assert.equal(h.damage,h.preHits+h.hits);
    assert.equal(h.delivered,h.recycled+h.ampa+h.removedAMPA);
    assert(h.old<=h.marked && h.old>=0);
    if(last) {
      assert(last.energy<=h.energy && last.damage<=h.damage);
      if(last.marked) assert(last.old>=h.old);
    }
    for(const [key,denom] of Object.entries({bitsPerDA:h.DA,bitsPerConverted:h.converted,bitsPerATP:h.ATP,
      bitsPerEq:h.energy,bitsPerActive:h.activeEq,bitsPerDamage:h.damage})) {
      if(denom) assert(Math.abs(h[key]*denom-s.patterns*h.bits)<1e-7);
      else assert.equal(h[key],null);
    }
    last=h;
  }
}
function study(seed,input) {
  const cache=new Map(),rows=[];
  for(const job of design(seed)) {
    const {summary,history}=S.run(job,input,cache);
    const row={summary,history};
    audit(row); rows.push(row);
    if(rows.length%10===0) console.error(`Seed ${seed}: ${rows.length} arms`);
  }
  return rows;
}
function report() {
  const file=check?"selection-check.ndjson":"selection.ndjson";
  const rows=fs.readFileSync(path.join(__dirname,file),"utf8").trim().split("\n").map(JSON.parse);
  const expected=seeds.flatMap(design),groups=new Map(),prefix=new Map();
  assert.equal(rows.length,expected.length);
  const stats={runs:rows.length,awake:0,sleep:0,retaught:0,finalProbes:0,maxError:0};
  for(const [i,row] of rows.entries()) {
    const {summary:s,history}=row;
    audit(row);
    assert.deepEqual({arm:s.arm,...S.settings(s)},expected[i]);
    const key=[s.seed,s.supply,s.bank,s.linked,s.initialDose].join("/");
    const first=history.slice(0,2);
    if(prefix.has(key)) assert.deepEqual(first,prefix.get(key),`${s.arm} changed acquisition`);
    else prefix.set(key,first);
    if(!groups.has(s.arm)) groups.set(s.arm,[]);
    groups.get(s.arm).push(s);
    stats.awake+=s.awake;
    stats[s.replay==="reteach"?"retaught":"sleep"]+=s.replays;
    stats.finalProbes+=s.patterns;
    stats.maxError=Math.max(stats.maxError,...history.map(h=>h.error));
  }
  const matched=[[check?"All five":"Prediction error","Shuffled error budget"],
    [check?"Risk packets":"At risk","Shuffled risk budget"]];
  for(const [a,b] of matched)
    for(const key of ["DA","small","medium","large","skips"])
      assert.deepEqual(groups.get(a).map(s=>s[key]),groups.get(b).map(s=>s[key]));
  const avg=v=>v.reduce((a,b)=>a+b,0)/v.length,means=[],contrasts=[];
  for(const [arm,g] of groups) {
    assert.deepEqual(g.map(s=>s.seed),seeds);
    const row={arm};
    for(const k of Object.keys(g[0])) if(k!=="seed" && typeof g[0][k]!=="string" && typeof g[0][k]!=="boolean")
      row[k]=g.every(s=>Number.isFinite(s[k]))?avg(g.map(s=>s[k])):null;
    means.push(row);
  }
  function contrast(a,b) {
    const x=groups.get(a),y=groups.get(b);
    for(const k of ["accuracy","bits","quiet","changed","new","obsolete","practiced","switchGain","DA","postDA",
      "postActive","activeEq","energy","postDamage","damage","bitsPerDA","bitsPerActive","bitsPerDamage","tagProximity"]) {
      if(!x.every((v,i)=>Number.isFinite(v[k]) && Number.isFinite(y[i][k]))) continue;
      const d=x.map((v,i)=>v[k]-y[i][k]),delta=avg(d);
      const half=2.201*Math.sqrt(avg(d.map(v=>(v-delta)**2))/(d.length-1));
      contrasts.push({a,b,k,delta,low:delta-half,high:delta+half});
    }
  }
  for(const name of groups.keys()) {
    const base=name.startsWith("Long ")?"Long reference":name.startsWith("Limited ")?"Limited Demand":"Reference";
    if(name!==base) contrast(name,base);
  }
  for(const pair of matched) contrast(...pair);
  if(check) {
    for(const name of groups.keys()) if(!["Reference","All five","Shuffled error budget"].includes(name))
      contrast("All five",name);
  } else for(const pair of [["Confidence","Rotated tags"],["Confidence","Uniform"],["Selective clearance","Confidence"],
    ["With priority replay","Selective clearance"],["Priority","Random"],["Priority","Mismatched"],["Priority","Retaught"]])
    contrast(...pair);
  console.log(process.argv.includes("--csv")?csv(means):JSON.stringify({...stats,arms:groups.size,means,contrasts}));
}
async function main() {
  if(process.argv[2]==="report") return report();
  if(process.argv[2]!=="study") throw Error("Use study or report [--csv]");
  const {p,traces,synthetic}=M.calcium(),input={p,traces,synthetic},results=new Map();
  let next=0;
  async function lane() {
    while(next<seeds.length) {
      const seed=seeds[next++];
      await new Promise((resolve,reject)=>{
        const worker=new Worker(__filename,{workerData:{seed,input,check}});
        worker.on("error",reject);
        worker.on("message",rows=>results.set(seed,rows));
        worker.on("exit",code=>code?reject(Error(`Worker ${code}`)):resolve());
      });
    }
  }
  await Promise.all(Array.from({length:Math.max(1,Math.min(6,os.availableParallelism()-2))},lane));
  for(const seed of seeds) for(const row of results.get(seed)) console.log(JSON.stringify(row));
}
if(!isMainThread) parentPort.postMessage(study(workerData.seed,workerData.input));
else if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit,design};
