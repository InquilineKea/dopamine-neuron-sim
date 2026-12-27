"use strict";

const assert=require("node:assert/strict");
const P=require("../propagation-assay.js");

function* jobs() {
  for(const current of [0,200,400,600]) {
    for(const arm of Object.keys(P.protocols)) yield {current,arm};
    if(current<400) continue;
    for(const arm of ["Shared Na","Cut mid-step","Fork","Weak daughter"]) {
      for(const [refine,fine] of [[true,false],[false,true],[true,true]])
        yield {arm,current,refine,fine};
    }
    for(const arm of ["Local ATP","Fork"]) {
      for(const axonNa of [.8,1.2]) yield {current,arm,axonNa};
      for(const mito of [.5,2]) yield {current,arm,mito};
    }
  }
}

if(require.main===module) {
  let count=0;
  for(const job of jobs()) {
    const r=P.simulate(job.arm,job);
    for(const x of Object.values(r)) if(typeof x==="number") assert(Number.isFinite(x));
    console.log(JSON.stringify(r));
    if(++count%10===0) console.error("cable",count);
  }
}
module.exports={jobs};
