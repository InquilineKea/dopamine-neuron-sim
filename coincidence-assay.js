"use strict";

function makeCoincidenceAssay(M,P) {
  const delays=[-500,0,100,300,600,1000,2000,3000,5000];
  function design({tau=1,full=false}={}) {
    if(![.5,1,2].includes(tau)) throw RangeError("Invalid eligibility lifetime");
    const jobs=[];
    function sweep(arm,edits,times=delays) {
      for(const delay of times) jobs.push({arm,delay,tauE:tau,...edits});
    }
    sweep("Eligibility",{});
    sweep("PDE10A x2",{pde10:2});
    sweep("Thr34 KO",{t34KO:true});
    sweep("Original write",{tauE:0});
    if(full) for(const t of [.5,1,2]) if(t!==tau) sweep(`Trace ${t}s`,{tauE:t});
    sweep("No Ca",{glutamate:false},[600]);
    sweep("No DA",{dose:0},[600]);
    sweep("PKA replay",{clamped:true},[5000]);
    return jobs;
  }

  function run(options,input,progress=()=>{}) {
    const {seed=187,trials=32,dose=600,stepMs=10}=options;
    if(![32,64,128,256,512].includes(trials)||![300,600,900].includes(dose))
      throw RangeError("Invalid coincidence protocol");
    const ctx=M.prepare({seed,trials,dose,stepMs},input),warm=new Map();
    const jobs=design(options).map(job=>{
      const o={...ctx.o,stabilize:.5,...job};
      const key=[o.pde10,!!o.t34KO,!!o.tauE].join("/");
      const prepared=P.prepare(o,input,ctx.g,warm.get(key));
      warm.set(key,prepared);
      return {o,prepared,sums:{}};
    });
    const field={...ctx.field,stepMs};
    const replay=new Float64Array(4*(P.before+P.after)/stepMs);
    for(let i=0;i<trials;i++) {
      const target=ctx.labels[i];
      // Shift only the calcium input. Hold all four receptor histories,
      // including background, and all downstream fate draws fixed per trial.
      const pulse=P.history(field,ctx.g,ctx.src,i,target);
      const blank=P.history({...field,dose:0},ctx.g,ctx.src,i,target);
      for(const {o,prepared,sums} of jobs) {
        const paired=o.arm==="Eligibility" && o.delay===600;
        const h=o.dose?pulse:blank;
        const {states}=P.cascade(o,prepared,h.counts,false,i,
          {monitor:true,record:paired?replay:null,clamp:o.clamped?replay:null});
        const values=states.map((s,j)=>{
          const [early,late,day]=P.retain(o,s,i,j);
          return {peak:s.maxPKA,eligibility:s.atDA,write:s.write,pp1:s.pp1,t34:s.t34,
            s845:s.s845,ampa30m:early.ampa,ampa4h:late.ampa,ampa24h:day.ampa};
        });
        const local=values[target];
        for(const k in local) sums[k]=(sums[k]??0)+local[k]/trials;
        for(const k of ["ampa30m","ampa4h","ampa24h","write"]) {
          const off=values.reduce((s,v,j)=>s+(j===target?0:v[k]),0)/3;
          sums[k+"Off"]=(sums[k+"Off"]??0)+off/trials;
        }
      }
      if(i%4===3) progress((i+1)/trials);
    }
    return jobs.map(({o,sums})=>({seed,trials,stepMs,arm:o.arm,delay:o.delay,tau:o.tauE,
      dose:o.dose,DA:o.dose*trials,...sums,delta30m:sums.ampa30m-sums.ampa30mOff,
      delta4h:sums.ampa4h-sums.ampa4hOff,delta24h:sums.ampa24h-sums.ampa24hOff}));
  }
  return {run,design,delays};
}
const CoincidenceAssay=typeof module==="undefined"?
  makeCoincidenceAssay(MemoryAssay,MemoryPathways.extended()):
  makeCoincidenceAssay(require("./memory-assay.js"),require("./memory-pathways.js").extended());
if(typeof module!=="undefined") module.exports=CoincidenceAssay;
