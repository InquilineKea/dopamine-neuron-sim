"use strict";

const {availableParallelism}=require("node:os");
const {isMainThread,Worker,parentPort,workerData}=require("node:worker_threads");
const S=require("../spine-assay.js");
const W=require("../waveform-assay.js");
const A=require("../defense-assay.js");

function design(name) {
  switch(name) {
    case "reference": return [{},{align:"centroid"},{uptake:"linear"},{dat:0},{dat:.25},{dat:4},
      {dose:500},{dose:5000},{dose:16000},{count:5},{count:10},{kinetics:.25},{kinetics:4},
      {neighbor:-200},{neighbor:200}];
    case "timing": return [-300,0,50,150,300,600,800,1000].flatMap(delay=>
      ["onset","centroid"].map(align=>({delay,align})));
    case "refine": return [{},{align:"centroid"},{uptake:"linear"},{delay:0},{count:5}]
      .map(x=>({...x,fine:true}));
    case "fresh": return [{},{count:5},{align:"centroid"}].map(x=>({...x,source:"fresh"}));
    default: throw RangeError("Expected reference, timing, refine or fresh");
  }
}

async function main(name) {
  const jobs=design(name).map(W.settings),input=S.replay(),shapes=W.sources(jobs[0]),rows=[];
  let next=0;
  function lane() {
    return new Promise((resolve,reject)=>{
      const w=new Worker(__filename,{workerData:{input,shapes}});
      let i;
      function send() { i=next++; w.postMessage(jobs[i]??null); }
      w.on("error",reject);
      w.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
      w.on("message",pair=>{
        rows[i]=pair;
        console.error(`${name} pair ${i+1}: ${pair.map(r=>r.s30.toPrecision(6)).join(" / ")}`);
        send();
      });
      send();
    });
  }
  await Promise.all(Array.from({length:Math.min(6,jobs.length,Math.max(1,availableParallelism()-2))},lane));
  if(rows.flat().length!==2*jobs.length) throw Error("Incomplete waveform comparison");
  if(process.argv.includes("--csv")) console.log(A.csv(rows.flat()));
  else for(const r of rows.flat()) console.log(JSON.stringify(r));
}
if(isMainThread) main(process.argv[2]??"reference").catch(e=>{console.error(e);process.exitCode=1;});
else parentPort.on("message",options=>{
  if(!options) return parentPort.close();
  parentPort.postMessage(W.run(options,workerData.input,workerData.shapes).map(x=>x.row));
});
