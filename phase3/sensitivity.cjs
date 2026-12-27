"use strict";

const {stream}=require("../molecular-noise.js");
const S=require("../braking-assay.js");

// Independent uniform ranges, not a posterior or a fitted covariance matrix.
const ranges={
  sncNa:[.8,1.2],sncK:[.8,1.2],sncCa:[.8,1.2],sncSK:[.8,1.2],pace:[.9,1.1],
  hcn:[.6,1.4],sncD2:[.5,1.5],leak:[.9,1.1],cm:[.8,1.2],aType:[.6,1.4],
  halfNa:[-42,-38],inactivation:[16,28],recovery:[120,200],katp:[.06,.18],halfATP:[1.5,2.5],
  refuel:[650,1150],volume:[2000,3000],caTau:[75,115],packet:[450,750],oxidation:[.00075,.00125]
};
const keys=Object.keys(ranges);
const outputs=["lateHz","peakATP","peakCa","pumpATP","minATP","adducts"];

function design(n=128,seed=2477) {
  const r=stream(seed,0,780);
  const draw=()=>Object.fromEntries(keys.map(k=>{
    const [min,max]=ranges[k];
    return [k,min+(max-min)*r()];
  }));
  return Array.from({length:n},(_,pair)=>{
    const A=draw(),B=draw();
    return [{pair,column:"A",p:A},{pair,column:"B",p:B},
      ...keys.map(column=>({pair,column,p:{...A,[column]:B[column]}}))];
  }).flat();
}

function simulate({pair,column,p}) {
  const cell=S.prepare("Both",p),row=S.protocol(cell,400,200,1000);
  return {pair,column,...Object.fromEntries(outputs.map(k=>[k,row[k]]))};
}

// Saltelli first order (centered to reduce roundoff); Jansen total effect.
function indices(pairs,which) {
  let mean=0,variance=0;
  for(const i of which) mean+=pairs[i][0]+pairs[i][1];
  mean/=2*which.length;
  for(const i of which) variance+=(pairs[i][0]-mean)**2+(pairs[i][1]-mean)**2;
  variance/=2*which.length;
  if(!variance) return null;
  return keys.map((_,j)=>{
    let first=0,total=0;
    for(const i of which) {
      const row=pairs[i],d=row[j+2]-row[0];
      first+=(row[1]-mean)*d;
      total+=d*d;
    }
    const scale=variance*which.length;
    return {first:first/scale,total:total/(2*scale)};
  });
}
function report(rows) {
  const columns=["A","B",...keys],n=rows.length/columns.length;
  if(!Number.isInteger(n)||n<2||rows.some((r,i)=>r.column!==columns[i%columns.length]||
    r.pair!==Math.floor(i/columns.length))) throw Error("Incomplete or unordered Saltelli blocks");
  const ids=Array.from({length:n},(_,i)=>i),r=stream(187,0,781);
  const resamples=Array.from({length:400},()=>ids.map(()=>Math.floor(n*r())));
  return outputs.flatMap(output=>{
    const pairs=ids.map(i=>columns.map((_,j)=>rows[i*columns.length+j][output]));
    const point=indices(pairs,ids),replicates=resamples.map(sample=>indices(pairs,sample)).filter(Boolean);
    return keys.map((parameter,j)=>{
      const result={output,parameter,n,...point?.[j]};
      for(const key of ["first","total"]) {
        const sample=replicates.map(row=>row[j][key]).sort((a,b)=>a-b);
        result[key+"Low"]=sample[Math.floor(.025*sample.length)]??null;
        result[key+"High"]=sample[Math.floor(.975*sample.length)]??null;
      }
      return result;
    });
  });
}
module.exports={design,simulate,report,indices,ranges};
