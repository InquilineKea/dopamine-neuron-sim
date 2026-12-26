"use strict";

const {isMainThread,Worker,parentPort,workerData} = require("node:worker_threads");
const {availableParallelism} = require("node:os");
const assay=require("../defense-assay.js");

// Keep the same matched cable, tag/no-tag controls and seed in every worker.
async function batch(jobs,dtMs) {
  const context=assay.setup(dtMs);
  const rows=new Array(jobs.length);
  let next=0;
  function lane() {
    return new Promise((resolve,reject)=>{
      const worker=new Worker(__filename,{workerData:context});
      let index;
      function dispatch() {
        if(next>=jobs.length) return worker.postMessage(null);
        index=next++;
        worker.postMessage(jobs[index]);
      }
      worker.on("error",reject);
      worker.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
      worker.on("message",row=>{
        rows[index]=row;
        console.error(`${row.route} ${row.holo} ${row.arm} : ${row.D_quinone.toFixed(6)} / ${row.maxResidual.toExponential(2)}`);
        dispatch();
      });
      dispatch();
    });
  }
  await Promise.all(Array.from({length:Math.min(jobs.length,6,Math.max(1,availableParallelism()-1))},lane));
  if(rows.filter(Boolean).length!==jobs.length) throw Error("Incomplete matrix");
  for(const row of rows) console.log(JSON.stringify(row));
}
if(!isMainThread) {
  parentPort.on("message",job=>{
    if(!job) return parentPort.close();
    parentPort.postMessage(assay.run(job,workerData));
  });
} else if(require.main===module) {
  const [mode="matrix",ms="20",seconds="14400"]=process.argv.slice(2);
  const jobs=assay.matrix({seconds:Number(seconds)});
  const selected=jobs.filter(x=>x.holo===.05 && ["A","B","C"].includes(x.arm));
  if(!["matrix","refine","sensitivity"].includes(mode)) throw RangeError("Unknown study");
  batch(mode==="matrix"?jobs:mode==="refine"?selected:
    selected.filter(x=>x.arm==="A").flatMap(x=>[-1,1].map(susceptibility=>({...x,susceptibility}))),Number(ms))
    .catch(error=>{console.error(error);process.exitCode=1;});
}
