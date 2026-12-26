"use strict";

const {availableParallelism}=require("node:os");
const {isMainThread,Worker,parentPort,workerData}=require("node:worker_threads");
const A=require("../defense-assay.js");
const L=require("../vesicle-lumen.js");
const M=require("../pore-mobilization.js");

function mobilization(name) {
  const pair=options=>M.design(options);
  switch(name) {
    case "mobilize": return [187,419,881].flatMap(seed=>M.design({seed,seconds:14400},"chemistry")
      .filter(x=>seed===187 || ["Fixed","Switch","Weak"].includes(x.condition)));
    case "mobilize-step": return pair({seconds:14400,stepUs:2.5});
    case "mobilize-early": return [64,640].flatMap(seconds=>
      ["chemistry","geometry","buffers"].flatMap(mode=>M.design({seconds},mode)));
    case "mobilize-time": return [.1,.2,.6,1.2,2].flatMap(openMs=>[0,.2,.8].flatMap(gapMs=>
      pair({openMs,gapMs,seconds:640})));
    case "mobilize-output": return [187,419,881].flatMap(seed=>[
      pair({seed,seconds:640})[1],
      ...[2,2.2,2.4,2.6,2.8,3].map(openMs=>pair({openMs,seed,seconds:640})[0])
    ]);
    case "mobilize-controls": return [{},{ionCost:0},{ionCost:1},{clearMs:20},{clearMs:2000},
      {kinetics:.1},{kinetics:10},{sites:5000},{sites:20000},{initialDA:16000},
      {ionMs:2},{pHFactor:.1,screen:0}].flatMap(x=>pair({seconds:640,...x}));
    default: throw RangeError("Unknown mobilization study");
  }
}

function design(name) {
  const pair=opts=>["pore","full"].flatMap(fusion=>L.arms({...opts,fusion}));
  switch(name) {
    case "early": return [4000,8000,16000,24000].flatMap(initialDA=>pair({initialDA}));
    case "sustained": return [187,419,881].flatMap(seed=>pair({seed,seconds:14400}));
    case "longstep": return pair({seconds:14400}).filter(o=>!!o.sites===!!o.expansion);
    case "duration": return [.5,1,2,5].flatMap(poreMs=>L.arms({seconds:14400,poreMs})
      .filter(o=>!!o.sites===!!o.expansion));
    case "step": return [8000,16000].flatMap(initialDA=>pair({initialDA}));
    case "pore": return [.05,.2,.5,1,2,5].flatMap(poreMs=>
      [8000,16000].flatMap(initialDA=>L.arms({initialDA,poreMs,seconds:640})));
    case "controls": return [{},{attraction:0},{sites:5000},{sites:20000},{kd:250},{exchangeMs:.05},
      {exchangeMs:5},{initialPH:6.5},{initialMV:0},{shunt:2},{shunt:32},{buffer:840},{vmat:.5},
      {pump:.5},{permeability:2}].map(change=>L.settings({...change,seconds:640}));
    default: throw RangeError("Expected early, sustained, step, longstep, duration, pore or controls");
  }
}

async function main(name) {
  const study=name.startsWith("mobilize")?mobilization:design;
  const jobs=study(name),ctx=A.setup(name.endsWith("step")?5:10),rows=[];
  let next=0,done=0;
  function lane() {
    return new Promise((resolve,reject)=>{
      const w=new Worker(__filename,{workerData:ctx});
      let index;
      function send() { index=next++; w.postMessage(jobs[index]??null); }
      w.on("error",reject);
      w.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
      w.on("message",row=>{
        rows[index]=row;
        console.error(`${++done}/${jobs.length} ${row.seed} ${row.condition??row.arm} ${row.fusion}: ${row.meanFreeMM.toFixed(2)} mM`);
        send();
      });
      send();
    });
  }
  const lanes=name==="mobilize"?12:8;
  await Promise.all(Array.from({length:Math.min(lanes,jobs.length,Math.max(1,availableParallelism()-2))},lane));
  if(done!==jobs.length) throw Error("Incomplete lumen comparison");
  if(process.argv.includes("--csv")) console.log(A.csv(rows));
  else for(const row of rows) console.log(JSON.stringify(row));
}

if(isMainThread) main(process.argv[2]??"early").catch(e=>{console.error(e);process.exitCode=1;});
else parentPort.on("message",options=>{
  if(!options) return parentPort.close();
  const assay=options.condition?M:L;
  parentPort.postMessage(assay.run(options,workerData,()=>{},false).row);
});
