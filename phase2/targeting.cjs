"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const {availableParallelism}=require("node:os");
const path=require("node:path");
const {isMainThread,Worker,parentPort}=require("node:worker_threads");
const A=require("../target-assay.js");
const {csv}=require("../defense-assay.js");
const seeds=[187,419,881,1429,2203,3301];

function study(name) {
  const aligned={layout:"aligned",geometry:"sleeves"};
  const arm=(label,opts={})=>({arm:label,...A.settings({...aligned,...opts})});
  switch(name) {
    case "reference": return [...A.design("overview"),arm("Open broad",{geometry:"open",layout:"diffuse",sharp:false}),
      arm("Side",{layout:"side"}),arm("Paired",{heteromer:.5}),arm("Bridge",{dat:"bridge"}),
      arm("Double",{dat:"double"}),arm("No tonic",{bath:0}),arm("Average four",{repeats:4}),
      arm("Unlinked",{linked:false}),arm("Silent",{dose:0})];
    case "dose": return [75,150,600,1200,1450,2400].map(dose=>arm(`Dose ${dose}`,{dose}))
      .concat(arm("Broad 1450",{dose:1450,sharp:false}));
    case "focus": return [750,900,1050,1350,1800,3000].map(dose=>arm(`Dose ${dose}`,{dose}));
    case "observer": return [arm("Level"),arm("Change",{readout:"change"}),
      arm("Change broad",{readout:"change",sharp:false}),arm("Change diffuse",{readout:"change",layout:"diffuse"}),
      arm("Change unlinked",{readout:"change",linked:false}),arm("Change silent",{readout:"change",dose:0})];
    case "memory": return [75,150,225,375,450,600,900,1200,1450].map(dose=>
      arm(`Change ${dose}`,{readout:"change",dose}));
    case "precision": return [arm("Offset",{layout:"offset"}),arm("Cap",{layout:"cap"}),
      arm("Prior 100",{readout:"prior100"}),arm("Prior 500",{readout:"prior500"}),
      arm("Prior null",{readout:"prior100",linked:false}),arm("Prior cap",{readout:"prior100",layout:"cap"})];
    case "controls": return [arm("Wide open",{wide:true,geometry:"open",layout:"diffuse"}),
      arm("Wide aligned",{wide:true}),arm("Wide side",{wide:true,layout:"side"}),
      arm("D1",{profile:"D1"}),arm("D2",{profile:"D2"}),arm("Double receptors",{copies:2}),
      arm("Fast DAT",{datOn:50}),arm("Fast bridge",{datOn:50,dat:"bridge"}),
      arm("Fast double",{datOn:50,dat:"double"}),arm("Fast diffusion",{diffusion:620}),
      arm("Slow diffusion",{diffusion:155})];
    default: throw RangeError("Expected reference, dose, focus, observer, memory, precision or controls");
  }
}

function report() {
  const arms=new Map(),mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  let decisions=0,packets=0,molecules=0,rebinds=0,maxError=0;
  for(const name of ["reference","dose","focus","controls","observer","memory","precision"]) {
    const text=fs.readFileSync(path.join(__dirname,`targeting-${name}.ndjson`),"utf8");
    const rows=text.trim().split("\n").map(JSON.parse),jobs=study(name);
    assert.equal(rows.length,jobs.length*seeds.length);
    for(const [i,r] of rows.entries()) {
      const job=jobs[i%jobs.length];
      assert.equal(r.arm,job.arm);
      assert.deepEqual(A.settings(r),A.settings({...job,seed:seeds[Math.floor(i/jobs.length)],trials:2048}));
      assert.equal(r.escaped+r.free+r.bound+r.captured,r.released);
      assert.equal(r.targetBinds+r.offBinds,r.D1+r.D2+r.D3+r.D4+r.D5);
      assert.equal(r.targetBinds+r.offBinds,r.bound+r.detached);
      assert.equal(r.released,r.dose*r.repeats);
      assert.equal(r.testN,r.trials/2);
      assert.equal(Object.entries(r).reduce((s,[k,v])=>s+(k.startsWith("confusion")?v:0),0),r.testN);
      assert(r.bits<=2 && r.atp>0 && r.hits>0 && r.maxError<1e-7);
      decisions+=r.trials; packets+=r.trials*r.repeats;
      molecules+=r.trials*r.released; rebinds+=r.trials*r.repeat; maxError=Math.max(maxError,r.maxError);
      if(!arms.has(r.arm)) arms.set(r.arm,[]);
      arms.get(r.arm).push(r);
    }
  }
  const fields="bits logBits accuracy targetBinds offBinds captured atp hits perDA perATP perHit recoveredATP recoveredHits perRecoveredATP perRecoveredHit".split(" ");
  const means=[];
  for(const [arm,group] of arms) {
    assert.equal(group.length,seeds.length);
    const row={arm};
    for(const k of fields) row[k]=group[0][k]===null?null:mean(group.map(r=>r[k]));
    means.push(row);
  }
  const contrasts=[];
  for(const [a,b] of [["Both","Both broad"],["Dose 1450","Broad 1450"],["Both","Side"],["Both","Offset"],
    ["Bridge","Both"],["Double","Both"],["Change","Level"],["Prior 100","Level"],["Change","Change broad"]]) {
    const diffs=arms.get(a).map((r,i)=>r.bits-arms.get(b)[i].bits),delta=mean(diffs);
    const half=2.571*Math.sqrt(mean(diffs.map(x=>(x-delta)**2))/(diffs.length-1));
    contrasts.push({a,b,delta,low:delta-half,high:delta+half});
  }
  if(process.argv.includes("--csv")) console.log(csv(means));
  else console.log(JSON.stringify({decisions,packets,molecules,rebinds,maxError,means,contrasts},null,2));
}

async function main() {
  if(process.argv[2]==="report") return report();
  const modes=study(process.argv[2]??"reference"),trials=Number(process.argv[3]??2048);
  const jobs=seeds.flatMap(seed=>modes.map(job=>({...job,seed,trials})));
  let next=0;
  const rows=[];
  function lane() {
    return new Promise((resolve,reject)=>{
      const worker=new Worker(__filename);
      let index;
      function send() { index=next++; worker.postMessage(jobs[index]??null); }
      worker.on("error",reject);
      worker.on("exit",code=>code?reject(Error(`Worker exit ${code}`)):resolve());
      worker.on("message",r=>{
        rows[index]=r;
        console.error(`${index+1}/${jobs.length} ${r.seed} ${r.arm}: ${r.bits.toFixed(4)} bits`);
        send();
      });
      send();
    });
  }
  const workers=Math.max(1,Math.min(10,availableParallelism()-2));
  await Promise.all(Array.from({length:workers},lane));
  if(rows.filter(Boolean).length!==jobs.length) throw Error("Incomplete study");
  if(process.argv.includes("--csv")) console.log(csv(rows));
  else for(const row of rows) console.log(JSON.stringify(row));
}
if(isMainThread) main().catch(e=>{console.error(e); process.exitCode=1;});
else parentPort.on("message",job=>job?parentPort.postMessage(A.run(job).summary):parentPort.close());
