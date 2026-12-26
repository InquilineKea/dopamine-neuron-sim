"use strict";

const {availableParallelism}=require("node:os");
const {isMainThread,parentPort,Worker,workerData}=require("node:worker_threads");
const T=require("../terminal-population.js");
const N=require("../molecular-noise.js");

// One common external field for every design. Dispatch complete profiles
// (both repeats, all six conditions) and order by index, not worker speed.
async function run(options,designs) {
  const context=T.prepare(options);
  const jobs=designs.flatMap(design=>T.population({...options,design}).map(x=>({design,profile:x.profile})));
  const output=Array(jobs.length);
  let next=0,completed=0;
  const lanes=Math.min(jobs.length,10,Math.max(1,availableParallelism()-2));
  await Promise.all(Array.from({length:lanes},()=>new Promise((resolve,reject)=>{
    const worker=new Worker(__filename,{workerData:context});
    let index;
    function dispatch() {
      index=next++;
      worker.postMessage(jobs[index]??null);
    }
    worker.on("error",reject);
    worker.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
    worker.on("message",rows=>{
      output[index]=rows;
      console.error(`${++completed}/${jobs.length}: ${jobs[index].design} ${jobs[index].profile}`);
      dispatch();
    });
    dispatch();
  })));
  const rows=output.flat();
  const results=designs.map(design=>{
    const group=rows.filter(x=>x.design===design);
    const profiles=T.population({...options,design}).map(x=>{
      const arms=group.filter(r=>r.profile===x.profile);
      const values=key=>arms.map(r=>r[key]);
      return {profile:x.profile,quinone:values("quinone"),minGPX4:values("minGPX4"),minATP:values("minATP")};
    });
    return {...T.summarize(group),profiles};
  });
  if(process.argv.includes("--csv")) console.log(N.csv(rows));
  else console.log(JSON.stringify({reference:context.reference,
    order:"repeat 0 then 1; within each: off WT/40/5 then on WT/40/5",results},null,2));
}

if(isMainThread) {
  const [seconds="64",profiles="8",design="all",seed="187",route="peroxide",binMs="200",spread="1",dtMs="20",hold="none"]=
    process.argv.slice(2).filter(x=>x!=="--csv");
  const designs=design==="all"?T.designs:[design];
  const options=T.settings({seconds:+seconds,profiles:+profiles,design:designs[0],seed:+seed,
    route,binMs:+binMs,spread:+spread,dtMs:+dtMs,hold});
  run(options,designs).catch(error=>{console.error(error);process.exitCode=1;});
} else {
  parentPort.on("message",job=>{
    if(!job) return parentPort.close();
    workerData.o.design=job.design;
    workerData.cohort=T.population(workerData.o);
    parentPort.postMessage(T.block(workerData,job.profile).map(x=>x.row));
  });
}
