"use strict";

const {bind}=require("./tissue.cjs");
const {readout,replay}=require("./spatial.cjs");

// Independent timing challenge, not a reconstruction of the uncaging bath.
// The same EPS-derived Ca trace and total DA are used at every delay.
function timing(input,delay,tagged=true) {
  const bath=.0102;
  const start=1200, bound=new Float64Array(8000);
  const receptor={d1:bath/(1.5+bath),d2:bath/(.02+bath),peakD1:0,peakD2:0,peak:0};
  const calcium=new Float64Array(bound.length);
  calcium.set(input.traces[+tagged],start);
  let excess=0, pulse=0;
  for(let i=0;i<bound.length;i++) {
    if(delay!==null && pulse<10 && i===start+delay+Math.round(pulse*1000/30)) {
      excess+=.5;
      pulse++;
    }
    bind(receptor,bath+excess,.001);
    bound[i]=receptor.d1;
    excess*=Math.exp(-1/35);
  }
  return readout({...input,traces:[calcium,calcium]},tagged,bound,bath);
}
if(require.main===module) {
  const input=replay(10,100);
  for(const delay of [null,-1000,0,300,600,1000,2000,5000]) {
    console.log(JSON.stringify({delay,...timing(input,delay)}));
  }
  for(const key of ["translation","pka","camk"]) {
    const blocked={...input,p:{...input.p,[key]:0}};
    console.log(JSON.stringify({delay:600,blocked:key,...timing(blocked,600)}));
  }
  console.log(JSON.stringify({delay:600,blocked:"glutamate",...timing(input,600,false)}));
}
module.exports={timing};
