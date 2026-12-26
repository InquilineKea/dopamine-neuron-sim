"use strict";

const N=require("../molecular-noise.js");
const T=require("../terminal-population.js");

// Focused controls cost much less than rerunning every profile and arm.
// Select by the trait rank before consulting reaction histories.
function compare(mode) {
  const refine=mode==="step";
  const options=T.settings({seconds:14400,profiles:24,design:"aligned",dtMs:refine?10:20});
  const c=T.prepare(options);
  const ranked=[...c.cohort].sort((a,b)=>a.occupancy-b.occupancy);
  const rows=[];
  const groups=refine?["none"]:["none","mitochondria","storage","nqo","matrix","repair","astrocyte"];
  for(const hold of groups) {
    const o={...options,hold},local={...c,o,cohort:T.population(o)};
    for(const rank of refine?[0,11,23]:[0]) {
      const profile=ranked[rank].profile;
      for(const rep of [0,1]) for(const feedback of refine?[false,true]:[true]) {
        const {quinone,dopal,minGPX4,minATP,meanATP,nqo,delivered,released,respirationRemaining,residual}=
          T.run(local,profile,rep,.05,feedback).row;
        rows.push(refine?{profile,rep,feedback,quinone,dopal,minGPX4,minATP,meanATP,nqo,released,respirationRemaining,residual}:
          {hold,rep,quinone,dopal,minGPX4,minATP,meanATP,nqo,delivered,released,respirationRemaining,residual});
      }
    }
  }
  return refine?{options,reference:c.reference,rows}:{options,index:ranked[0].profile,rows};
}

function fixedBoundary() {
  const d=N.drive({seconds:14400,trials:512});
  // Use the population's bin-indexed random streams, but the exact same WT
  // boundary for every trajectory. No sampled function can affect exposure.
  const live={advance:k=>d.bins[k],finish:()=>{}};
  const quinone=Array.from({length:d.o.trials},(_,i)=>N.simulate({...d,live},i,.05).quinone);
  return {options:d.o,reference:d.reference,holo:.05,quinone};
}

const mode=process.argv[2];
if(!["hold","step","null"].includes(mode)) throw RangeError("Expected hold, step or null");
console.log(JSON.stringify(mode==="null"?fixedBoundary():compare(mode),null,mode==="null"?0:2));
