"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {availableParallelism}=require("node:os");
const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const Interference=require("../interference-assay.js");
const Coincidence=require("../coincidence-assay.js");
const Memory=require("../memory-assay.js");
const Braking=require("../braking-assay.js");
const Sensitivity=require("./sensitivity.cjs");
const Calibration=require("./calibration.cjs");

const seeds=[523,719,919,1061,1301,1523,1747,2017,2243,2477,2879,3181];
function jobs(study) {
  switch(study) {
    case "interference": return seeds.flatMap(seed=>[
      ...[8,16,32,64].map(patterns=>({seed,patterns,trials:1000})),
      {seed,patterns:16,trials:1000,overlap:8},
      {seed,patterns:16,trials:10000}
    ]);
    case "coincidence": return seeds.map(seed=>({seed,full:true,trials:128}));
    case "sobol": return Sensitivity.design();
    case "braking": return Braking.arms.map(arm=>({arm}));
    case "refit": {
      const data=fs.readFileSync(path.join(__dirname,"fit.ndjson"),"utf8").trim().split("\n").map(JSON.parse);
      const edits=Calibration.constrained(data);
      return Braking.arms.map(arm=>({arm,edits}));
    }
    default: throw RangeError("Unknown study");
  }
}

let calcium;
function simulate(study,job) {
  switch(study) {
    case "interference": return Interference.compare(job);
    case "coincidence": return Coincidence.run(job,calcium??=Memory.calcium());
    case "sobol": return Sensitivity.simulate(job);
    case "fit": return Calibration.evaluate(job);
    case "braking":
    case "refit": {
      const cell=Braking.prepare(job.arm,job.edits);
      return Braking.schedules.map(([schedule,...args])=>({arm:job.arm,schedule,...Braking.protocol(cell,...args)}));
    }
    default: throw RangeError("Unknown study");
  }
}

async function batch(study,work) {
  const rows=[];
  let next=0,completed=0;
  function lane() {
    return new Promise((resolve,reject)=>{
      const worker=new Worker(__filename,{workerData:study,env:{}});
      let i;
      function send() {
        i=next++;
        worker.postMessage(work[i]??null);
      }
      worker.on("message",result=>{
        rows[i]=result;
        if(++completed%Math.ceil(work.length/10)===0) console.error(study,completed,"/",work.length);
        send();
      });
      worker.on("error",reject);
      worker.on("exit",code=>code?reject(Error(`Exit ${code}`)):resolve());
      send();
    });
  }
  const lanes=Math.min(work.length,8,Math.max(1,availableParallelism()-2));
  await Promise.all(Array.from({length:lanes},lane));
  assert.equal(completed,work.length);
  return rows.flat();
}

async function main(study) {
  const rows=study==="fit"?await Calibration.fit(batch):await batch(study,jobs(study));
  for(const row of rows) console.log(JSON.stringify(row,(key,x)=>{
    if(typeof x==="number") assert(Number.isFinite(x),key);
    return x;
  }));
}
if(!isMainThread) parentPort.on("message",job=>{
  if(!job) return parentPort.close();
  parentPort.postMessage(simulate(workerData,job));
});
else if(require.main===module) main(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={jobs,batch};
