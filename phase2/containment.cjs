"use strict";

const {availableParallelism}=require("node:os");
const {isMainThread,Worker,parentPort,workerData}=require("node:worker_threads");
const A=require("../defense-assay.js");
const V=require("../vesicle-assay.js");

function study(name) {
  const sweep=(options={},points=V.grid)=>points.map(q=>({options,q}));
  const sustained={seconds:14400,mode:"ceiling"};
  switch(name) {
    case "early": return sweep();
    case "sustained": return sweep(sustained);
    case "pressure": return sweep({leakPower:2});
    case "headroom": return [1,2].flatMap(leakPower=>
      sweep({prefillCap:24000,leakPower},[8000,10000,11000,12000,13000,14000,15000,16000]));
    case "bounds": return [{supply:2},{leakPower:2},{supply:2,leakPower:2}].flatMap(x=>
      sweep({...sustained,...x},[4000,6000,8000,9000,10000,12000,14000,16000]));
    case "membrane": return [0,1,4].flatMap(replacement=>
      sweep({...sustained,replacement,old:.8,oldLeak:0},[4000,8000,16000]));
    case "aging": return [0,1,4].flatMap(replacement=>sweep({...sustained,replacement,old:.8},[4000,8000,16000]));
    case "factors": return [{},{vmat:.5},{daLeak:2},{hLeak:2},{pumps:.5},
      {efficiency:.5},{old:.8},{wear:0},{replacement:0}].flatMap(x=>sweep({seconds:320,...x},[8000]));
    case "step": return [{},{leakPower:2},sustained].flatMap(o=>sweep(o,[2000,4000,6000,8000,12000,16000]));
    default: throw RangeError("Expected early, sustained, pressure, headroom, bounds, aging, membrane, factors or step");
  }
}

async function run(name) {
  const jobs=study(name),ctx=A.setup(name==="step"?10:20),rows=[];
  let next=0,done=0;
  function lane() {
    return new Promise((resolve,reject)=>{
      const w=new Worker(__filename,{workerData:ctx});
      let index;
      function send() {
        index=next++;
        w.postMessage(jobs[index]??null);
      }
      w.on("error",reject);
      w.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
      w.on("message",row=>{
        rows[index]=row;
        console.error(`${++done}/${jobs.length} ${row.settingDA} DA: ${row.meanMM.toFixed(2)} mM`);
        send();
      });
      send();
    });
  }
  await Promise.all(Array.from({length:Math.min(6,jobs.length,Math.max(1,availableParallelism()-2))},lane));
  if(done!==jobs.length) throw Error("Incomplete containment sweep");
  if(process.argv.includes("--csv")) console.log(A.csv(rows));
  else for(const row of rows) console.log(JSON.stringify(row));
}

if(isMainThread) run(process.argv[2]??"early").catch(e=>{console.error(e);process.exitCode=1;});
else parentPort.on("message",job=>{
  if(!job) return parentPort.close();
  parentPort.postMessage(V.run(job.options,job.q,workerData));
});
