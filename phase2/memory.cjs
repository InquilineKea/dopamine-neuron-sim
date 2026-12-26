"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const M=require("../memory-assay.js");
const {csv}=require("../defense-assay.js");

const seeds=[187,419,881,1429,2203,3301];
const batches=["reference","mechanisms","controls","dose","sensitivity","clamp","history"];
function study(name,seed,trials) {
  const base={seed,trials,stabilize:.5};
  const arm=(arm,edits={})=>({arm,...M.settings({...base,...edits})});
  const plain={split:false,feedback:0,grk:0};
  switch(name) {
    case "reference": return [...M.design("compare",base),arm("Labile",{stabilize:0}),
      arm("Pooled labile",{...plain,stabilize:0}),arm("Double labile",{dose:600,stabilize:0}),
      arm("Quarter stable",{stabilize:.25}),arm("All stable",{stabilize:1}),
      arm("Block translation",{translation:0})];
    case "mechanisms": return [...M.design("pathways",base).slice(1),...M.design("enzymes",base).slice(1),
      arm("Partial AKAP",{akap:.45}),arm("Sealed neck",{neck:0}),
      arm("No regulation",{feedback:0,grk:0})];
    case "controls": return [...M.design("controls",base).slice(1),arm("Zero bath",{bath:0}),
      arm("High tonic",{bath:.025}),arm("High tonic pooled",{bath:.025,...plain}),
      arm("Finer",{stepMs:5}),arm("Local cost",{returnDA:false}),arm("Diffuse",{layout:"diffuse"})];
    case "dose": return [150,900,1450].flatMap(dose=>[arm(`Adaptive ${dose}`,{dose}),
      arm(`Pooled ${dose}`,{dose,...plain})]);
    case "clamp": return [...M.design("clamp",base),arm("Fixed all 600",{clamp:"all",dose:600}),
      arm("Fixed all 900",{clamp:"all",dose:900}),arm("Fixed all high tonic",{clamp:"all",bath:.025})];
    case "history": return [...M.design("history",base),arm("Shuffled high tonic",{shufflePast:true,bath:.025}),
      arm("Shuffled zero bath",{shufflePast:true,bath:0}),arm("Shuffled 600",{shufflePast:true,dose:600}),
      arm("Shuffled 900",{shufflePast:true,dose:900}),arm("Shuffled fixed",{shufflePast:true,clamp:"all"})];
    case "sensitivity": return [arm("Low gain",{gain:30}),arm("High gain",{gain:120}),
      arm("Pooled low",{...plain,gain:30}),arm("Pooled high",{...plain,gain:120}),
      arm("Short support",{lifetime:12}),arm("Long support",{lifetime:96}),
      arm("Low feedback",{feedback:1}),arm("High feedback",{feedback:5}),
      arm("Slow DARPP",{darpp:.25}),arm("Fast DARPP",{darpp:2})];
    default: throw RangeError(`Expected report or ${batches.join(", ")}`);
  }
}

function report() {
  const byArm=new Map(),mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  let trials=0,maxError=0;
  for(const batch of batches) {
    const file=path.join(__dirname,`memory-${batch}.ndjson`);
    const rows=fs.readFileSync(file,"utf8").trim().split("\n").map(JSON.parse);
    const jobs=seeds.flatMap(seed=>study(batch,seed,2048));
    assert.equal(jobs.length,rows.length);
    rows.forEach((r,i)=>{
      const {summary:s,scores,budgets}=r;
      assert.deepEqual({arm:s.arm,...M.settings(s)},jobs[i]);
      assert(s.maxError<1e-7 && s.converted>0 && s.hits>0);
      maxError=Math.max(maxError,s.maxError);
      trials+=s.trials;
      for(const k of M.metrics) {
        const m=scores[k];
        assert(m.bits<=2 && Number.isFinite(m.logBits));
        assert.equal(m.matrix.flat().reduce((a,b)=>a+b),s.trials/2);
        assert.equal(m.matrix.reduce((a,line,j)=>a+line[j],0)/m.testN,m.accuracy);
      }
      for(const [h,b] of budgets.entries()) {
        assert.equal(b.made,b.lost+b.scaffold+b.soluble);
        assert(Math.abs(b.equivalents-b.atp-b.gtp-b.translationAA-b.turnoverAA)<1e-5);
        for(const k of M.outputs) {
          const score=scores[k+M.labels[h]];
          assert(Math.abs(score.perATP*b.atp-score.bits)<1e-10);
          assert(Math.abs(score.perGTP*b.gtp-score.bits)<1e-10);
          assert(Math.abs(score.perEq*b.equivalents-score.bits)<1e-10);
          assert(Math.abs(score.perActiveEq*b.activeEq-score.bits)<1e-10);
        }
      }
      if(!byArm.has(s.arm)) byArm.set(s.arm,[]);
      byArm.get(s.arm).push(r);
    });
  }
  const averages=[];
  for(const [arm,group] of byArm) {
    assert.deepEqual(group.map(r=>r.summary.seed),seeds);
    const rows=group.map(M.exportRows);
    M.metrics.forEach((metric,i)=>{
      const avg={arm,metric};
      for(const [k,v] of Object.entries(rows[0][i])) if(typeof v==="number" && k!=="seed")
        avg[k]=mean(rows.map(list=>list[i][k]));
      averages.push(avg);
    });
  }
  if(process.argv.includes("--csv")) {
    const keys=[...new Set(averages.flatMap(Object.keys))];
    return console.log(csv(averages.map(r=>Object.fromEntries(keys.map(k=>[k,r[k]??null])))));
  }
  // These repeated arms are cross-batch checks, not independent replicates.
  const scores=arm=>byArm.get(arm).map(r=>r.scores);
  assert.deepEqual(scores("Dynamic"),scores("Adaptive"));
  assert.deepEqual(scores("Local past"),scores("Adaptive"));
  assert.deepEqual(scores("Shuffled zero bath"),scores("Zero bath"));
  const contrasts=[],efficiencies=[];
  for(const [a,b] of [["Adaptive","Pooled"],["Adaptive","Twice DA"],["Adaptive 2x","Twice DA"],
    ["Adaptive","Labile"],["Adaptive","No regulation"],["Adaptive","No feedback"],
    ["Adaptive","No GRK"],["Adaptive","No DARPP"],["Adaptive","Partial AKAP"],["Adaptive","Open neck"],
    ["Finer","Adaptive"],["High tonic","High tonic pooled"],["Low gain","Pooled low"],["High gain","Pooled high"],
    ["Dynamic","Fixed D1"],["Dynamic","Fixed PDE4"],["Dynamic","Fixed DARPP"],["Dynamic","Fixed all"],
    ["Adaptive 2x","Fixed all 600"],["Adaptive 900","Fixed all 900"],["High tonic","Fixed all high tonic"],
    ["Adaptive 900","Adaptive 2x"],["Adaptive 900","Adaptive 1450"],["Adaptive","No arrestin"],["Adaptive","Broad"],
    ["Local past","Shuffled past"],["High tonic","Shuffled high tonic"],["Zero bath","Shuffled zero bath"],
    ["Adaptive 2x","Shuffled 600"],["Adaptive 900","Shuffled 900"],["Fixed all","Shuffled fixed"]]) {
    function paired(k,metric) {
      const d=byArm.get(a).map((r,i)=>r.scores[k][metric]-byArm.get(b)[i].scores[k][metric]),delta=mean(d);
      const half=2.571*Math.sqrt(mean(d.map(x=>(x-delta)**2))/(d.length-1));
      return {a,b,k,metric,delta,low:delta-half,high:delta+half};
    }
    for(const k of ["pka","strength30m","strength4h","strength24h"]) contrasts.push(paired(k,"bits"));
    for(const k of ["perDA","perConsumed","perATP","perEq","perActiveEq","perHit"])
      efficiencies.push(paired("strength24h",k));
  }
  console.log(JSON.stringify({arms:byArm.size,trials,maxError,averages,contrasts,efficiencies}));
}

async function main() {
  const batch=process.argv[2]??"reference";
  if(batch==="report") return report();
  const trials=Number(process.argv[3]??2048);
  const jobs=seeds.flatMap(seed=>study(batch,seed,trials));
  const groups=Object.values(Object.groupBy(jobs,job=>JSON.stringify([M.fieldOptions(job),job.stepMs])));
  const input=M.calcium(),results=new Map();
  let next=0;
  const queue=groups.slice().sort((a,b)=>b[0].dose-a[0].dose);
  function lane() {
    return new Promise((resolve,reject)=>{
      const worker=new Worker(__filename,{workerData:input});
      function send() { worker.postMessage(queue[next++]??null); }
      worker.on("error",reject);
      worker.on("exit",code=>code?reject(Error(`Exit ${code}`)):resolve());
      worker.on("message",group=>{
        for(const r of group) results.set(`${r.summary.seed}:${r.summary.arm}`,r);
        console.error(`${batch}: ${results.size}/${jobs.length} rows complete`);
        send();
      });
      send();
    });
  }
  await Promise.all(Array.from({length:Math.max(1,Math.min(8,os.availableParallelism()-2,queue.length))},lane));
  assert.equal(results.size,jobs.length);
  for(const job of jobs) console.log(JSON.stringify(results.get(`${job.seed}:${job.arm}`)));
}
if(isMainThread) main().catch(e=>{ console.error(e); process.exitCode=1; });
else parentPort.on("message",jobs=>jobs?parentPort.postMessage(M.runBatch(jobs,workerData)):
  parentPort.close());
