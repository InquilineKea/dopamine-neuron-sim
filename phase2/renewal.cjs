"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const A=require("../renewal-assay.js");
const M=require("../memory-assay.js");
const {csv}=require("../defense-assay.js");

// Held out from the exploratory induction and background sweeps.
const seeds=[523,1039,1733,2999,3917,4519];
function design(seed) {
  const jobs=[],seen=new Set();
  const add=job=>{
    const key=JSON.stringify(A.settings(job));
    if(!seen.has(key)) jobs.push({arm:job.arm,...A.settings(job)});
    seen.add(key);
  };
  for(const mode of ["persistence","switch","resources","energy","interference","gates","strategies",
    "spacing","aging","capture","placement","controls","long","background","late"])
    for(const job of A.design(mode,{seed})) add(job);
  const extra=(arm,values)=>add({...values,seed,arm});
  extra("Low dose",{dose:300});
  extra("Single pass",{passes:1});
  const camkii=A.design("persistence",{seed})[1];
  extra("CaMKII swap",{...camkii,exchange:3});
  extra("CaMKII inter",{...camkii,inter:.5});
  extra("Sparse unlinked",{columns:512,linked:false});
  extra("Low dose frequent",{dose:300,rehearse:2,days:14});
  extra("Long low dose",{dose:300,days:14});
  assert.equal(new Set(jobs.map(j=>j.arm)).size,jobs.length);
  return jobs;
}

function study(input,seed) {
  const libraries=new Map(),rows=[];
  for(const job of design(seed)) {
    const key=`${job.bank}/${job.dose}`;
    if(!libraries.has(key)) libraries.set(key,A.library(job,input));
    const {summary,history}=A.run(job,input.p,libraries.get(key));
    rows.push({summary,history});
    if(rows.length%10===0) console.error(`Seed ${seed}: ${rows.length} arms`);
  }
  return rows;
}

function report() {
  const file=path.join(__dirname,"renewal.ndjson");
  const rows=fs.readFileSync(file,"utf8").trim().split("\n").map(JSON.parse);
  const expected=seeds.flatMap(design),groups=new Map(),chase=new Map();
  assert.equal(rows.length,expected.length);
  let events=0,probes=0,pairs=0,maxError=0;
  for(const [i,{summary:s,history}] of rows.entries()) {
    assert.deepEqual({arm:s.arm,...A.settings(s)},expected[i]);
    if(!groups.has(s.arm)) groups.set(s.arm,[]);
    groups.get(s.arm).push(s);
    if(s.protocol==="capture") { pairs+=s.samples; continue; }
    const pre=history.slice(0,s.passes*2+2);
    if(s.arm==="Combined") chase.set(s.seed,pre);
    if(s.disconnect!=="none" || s.withdraw || s.chaseNoise!=="same")
      assert.deepEqual(pre,chase.get(s.seed),`Unmatched training for ${s.arm}`);
    assert.equal(s.packets%4,0);
    assert.equal(s.DA,s.packets*s.dose);
    assert.equal(s.correct,s.n00+s.n11+s.n22+s.n33);
    assert.equal(s.newAccuracy+s.oldAccuracy,2*s.accuracy);
    assert.equal(s.old+s.replacements,s.total);
    assert.equal(s.totalBits,s.bits*s.patterns);
    assert.equal(s.preHits+s.hits,s.damage);
    assert(Math.abs(s.energy-s.preATP-s.atp-s.gtp-s.amp)<1e-4);
    assert.equal(s.energy-s.basal,s.activeEq);
    for(const [metric,cost] of Object.entries({perDA:s.DA,perConverted:s.converted,perATP:s.atp+s.preATP,
      perEq:s.energy,perActiveEq:s.activeEq,perHit:s.damage,perPreHit:s.preHits})) {
      if(cost>0) assert(Math.abs(s[metric]*cost-s.totalBits)<1e-7,`${s.arm}: ${metric}`);
      else assert.equal(s[metric],null);
    }
    let prev;
    for(const h of history) {
      assert(h.error<1e-8 && h.old<=h.marked && h.ros>=0 && h.nadph>=0 && h.nadph<=1);
      if(prev) {
        assert(h.energy>=prev.energy && h.damage>=prev.damage);
        if(prev.replacements!==null) assert(h.old<=prev.old);
      }
      prev=h; maxError=Math.max(maxError,h.error);
    }
    events+=s.packets/4; probes+=s.patterns;
  }
  const avg=v=>v.reduce((a,b)=>a+b,0)/v.length;
  const means=[];
  for(const [arm,g] of groups) {
    assert.deepEqual(g.map(s=>s.seed),seeds);
    const row={arm};
    for(const key of Object.keys(g[0])) if(key!=="seed" && g.every(s=>Number.isFinite(s[key])))
      row[key]=avg(g.map(s=>s[key]));
    means.push(row);
  }
  const contrasts=[];
  function compare(a,b,keys) {
    for(const key of keys) {
      const diffs=groups.get(a).map((s,i)=>s[key]-groups.get(b)[i][key]);
      const delta=avg(diffs),half=2.571*Math.sqrt(avg(diffs.map(v=>(v-delta)**2))/5);
      assert(Number.isFinite(half));
      contrasts.push({a,b,key,delta,low:delta-half,high:delta+half});
    }
  }
  for(const [a,b] of [["Combined","Turnover only"],["Combined","Unlinked"],["Combined","Stop translation"],
    ...["Late all","Late CaMKII","Late PSD-95","Late atypical","Late AMPA","Private proteins","Exchange",
      "Inter-complex","No zeta","No atypical","No auto","Large packet"].map(arm=>["Combined",arm]),
    ["Single pass","Low dose"],
    ["GluN2B","CaMKII"],["GluN2B","Combined"],["CaMKII swap","CaMKII"],["CaMKII inter","CaMKII"],
    ["Combined","No binding"],["Combined","No remodeling"],["Combined","Quiet"],["Combined","High noise"],
    ["Combined","Broad induction"],["Combined","Broad tags"],["Combined","Zero dose"],["Combined","Low dose"],
    ["Combined","One ribosome"],["Combined","No buffering"],["Combined","Stationary"],
    ["Quiet chase","Noisy chase"],["Combined","Noisy chase"],["Combined","Single pass"],
    ["Sparse","Combined"],["Sparse","Sparse unlinked"],["Long reference","Long chase"],
    ["Long frequent","Long reference"],["Low dose frequent","Long low dose"],
    ["Combined","Larger library"],["Distributed","Combined"],["Frequent refresh","Combined"],
    ["Full overlap","Disjoint"],["Full overlap","Rest instead"],["Long refresh","Long chase"],["Long passive","Long refresh"]])
    compare(a,b,["accuracy","bits","oldAtB","newAtB","newFirst","energy","activeEq","damage",
      ...(b==="Zero dose"?[]:["perDA"]),"perEq","perHit"]);
  for(const [a,b] of [["Nearby strong","Distant strong"],["Nearby strong","Three weak"],["Nearby strong","Weak alone"],
    ["Nearby strong","Late weak"],["Mito near","Mito far"]])
    compare(a,b,["capture4h","weak4h","weakRetained","weakAMPA","donorAMPA"]);
  if(process.argv.includes("--csv")) {
    const keys=[...new Set(means.flatMap(Object.keys))];
    return console.log(csv(means.map(s=>Object.fromEntries(keys.map(k=>[k,s[k]??null])))));
  }
  console.log(JSON.stringify({arms:groups.size,runs:rows.length,events,probes,pairs,maxError,means,contrasts}));
}

async function main() {
  if(process.argv[2]==="report") return report();
  if(process.argv[2]!=="study") throw Error("Use study or report [--csv]");
  const {traces,p,synthetic}=M.calcium(),results=new Map();
  let next=0;
  async function lane() {
    while(next<seeds.length) {
      const seed=seeds[next++];
      await new Promise((resolve,reject)=>{
        const worker=new Worker(__filename,{workerData:{seed,input:{traces,p,synthetic}}});
        worker.on("error",reject);
        worker.on("message",rows=>results.set(seed,rows));
        worker.on("exit",code=>code?reject(Error(`Worker ${code}`)):resolve());
      });
    }
  }
  await Promise.all(Array.from({length:Math.max(1,Math.min(seeds.length,os.availableParallelism()-2))},lane));
  for(const seed of seeds) {
    assert.equal(results.get(seed).length,design(seed).length);
    for(const row of results.get(seed)) console.log(JSON.stringify(row));
  }
}
if(isMainThread) main().catch(e=>{console.error(e);process.exitCode=1;});
else parentPort.postMessage(study(workerData.input,workerData.seed));
