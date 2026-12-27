"use strict";

const assert=require("node:assert/strict");
const C=require("../consolidation-assay.js");

const training=[523,719,919,1061,1301,1523,1747,2017,2243,2477,2879,3181];
const validation=[3433,3623,3851,4021,4253,4483,4621,4861,5101,5279,5521,5701];
function* jobs(study) {
  if(study==="memory") {
    for(const seed of validation) for(const spacing of [0,1])
      for(const distractors of [256,2048]) yield {seed,spacing,distractors};
  } else if(study==="discovery"||study==="validation") {
    for(const seed of study==="discovery"?training:validation)
      for(const delay of [100,600,1500]) for(const noise of [0,2])
        for(const rival of [0,1]) yield {seed,delay,noise,rival};
  } else throw RangeError("Use memory, discovery or validation");
}

if(require.main===module) {
  const study=process.argv[2];
  let i=0;
  for(const job of jobs(study)) {
    const rows=study==="memory"?C.compare(job):C.sweep(job);
    for(const r of rows) {
      for(const x of Object.values(r)) if(typeof x==="number") assert(Number.isFinite(x));
      assert(r.balance<1e-4 && r.ATP>=r.terminalATP && r.falseCredit<=1);
      console.log(JSON.stringify(r));
    }
    if(++i%24===0) console.error(study,i);
  }
}
module.exports={training,validation,jobs};
