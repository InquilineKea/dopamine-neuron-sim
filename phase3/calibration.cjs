"use strict";

const N=require("../nigra.js");
const S=require("../braking-assay.js");
const {stream}=require("../molecular-noise.js");

// Dufour et al. 2014, Table 1, P21-23 rat SNc mean and SD, not a
// measurement on the reconstructed mouse or a measured block threshold.
const targets={tau:[93.1,48.2],resistance:[319,115],rebound:[388,254],isi:[720,320]};
const bounds={leak:[.25,1.1],cm:[.9,1.9],bias:[.85,1.13],sncNa:[.8,1.25],
  aType:[.5,3],hcn:[.08,1.2],halfNa:[-42,-38],inactivation:[16,30],recovery:[120,210]};

function candidates(n,parents=[]) {
  const r=stream(523,parents.length?1:0,701),rows=[];
  for(let i=0;i<n;i++) {
    const center=parents.length?parents[i%parents.length].settings:null,settings={};
    for(const [k,[lo,hi]] of Object.entries(bounds)) {
      const value=center?center[k]+(r()-.5)*.4*(hi-lo):lo+r()*(hi-lo);
      settings[k]=Math.min(hi,Math.max(lo,value));
    }
    rows.push({arm:"Both",settings,generation:parents.length?2:1});
  }
  return rows;
}

function exponential(volts,initial,step) {
  let best=null;
  for(let tau=1;tau<=300;tau++) {
    let xy=0,xx=0,yy=0;
    for(let i=0;i<volts.length;i++) {
      const x=-Math.expm1(-(i+1)/tau),y=volts[i]-initial;
      xy+=x*y; xx+=x*x; yy+=y*y;
    }
    const error=yy-xy*xy/xx;
    if(!best||error<best.error) best={tau,resistance:1000*xy/(step*xx),error};
  }
  return best;
}

function features(start) {
  const cell=structuredClone(start),soma=cell.nodes[0],p=cell.meter.brake;
  function advance(current) { N.advance(cell,p,current); return soma.v; }
  const intervals=[];
  for(let t=0;t<2000;t++) {
    const old=soma.last;
    advance(0);
    if(old!==soma.last && old>start.time) intervals.push(soma.last-old);
  }
  const isi=intervals.length?intervals.reduce((a,b)=>a+b)/intervals.length:null;
  // Use feedback only to find a bias current. Freeze it before the small
  // pulse; fitting the response of the controller would shorten tau.
  let hold=-100*p.leak;
  function settle(target,ms) {
    for(let j=0;j<ms;j++) {
      const error=target-soma.v;
      hold+=.08*error;
      advance(hold+8*error);
    }
  }
  settle(-65,800);
  for(let t=0;t<150;t++) advance(hold);
  const initial=soma.v,step=-20*p.leak,values=[];
  for(let j=0;j<500;j++) values.push(advance(hold+step));
  const passive=exponential(values,initial,step);
  const smallStep=initial-Math.min(...values);
  const valid=Math.max(...values)<-45 && Math.abs(initial+65)<2 && smallStep<10 && smallStep>0 &&
    passive.resistance>0 && Math.sqrt(passive.error/values.length)<.5;
  settle(-85,1000);
  const released=soma.v,t0=cell.time;
  for(let j=0;j<1200 && soma.last<t0;j++) advance(0);
  return {tau:valid?passive.tau:null,resistance:valid?passive.resistance:null,initial,smallStep,
    isi,released,rebound:soma.last>t0?soma.last-t0:null};
}

function evaluate({arm,settings,generation}) {
  const cell=S.prepare(arm,{...settings,pace:settings.leak*settings.bias});
  const row=features(cell),fi=[];
  let ceiling=0,block=null;
  for(const current of [150,250,300,350,400,500,600]) {
    const r=S.protocol(cell,current,0,1000,1000);
    fi.push({current,spikes:r.spikes,hz:r.lateHz,plateau:r.plateau,blocked:r.blocked});
    if(r.blocked && !block) block=current;
    if(!block) ceiling=Math.max(ceiling,r.lateHz);
  }
  const errors=Object.entries(targets).map(([k,[target,sd]])=>
    row[k]==null?6:Math.abs(row[k]-target)/sd);
  errors.push(block==null || !ceiling?6:Math.max(0,15-ceiling,ceiling-25)/5);
  const loss=Math.sqrt(errors.reduce((s,x)=>s+x*x,0)/errors.length);
  return {arm,settings,generation,...row,ceiling,block,fi,errors,loss};
}
function pareto(rows) {
  const pool=rows.filter(r=>r.arm==="Both" && r.tau!=null && r.isi!=null && r.rebound!=null);
  return pool.filter(a=>!pool.some(b=>b.errors.every((x,i)=>x<=a.errors[i]) &&
    b.errors.some((x,i)=>x<a.errors[i]))).sort((a,b)=>a.loss-b.loss);
}

function constrained(rows) {
  const choice=pareto(rows).find(r=>r.errors[4]===0);
  if(!choice) throw Error("No candidate met the block constraint");
  return {...choice.settings,pace:choice.settings.leak*choice.settings.bias};
}

async function fit(batch) {
  const settings=Object.fromEntries(Object.keys(bounds).map(k=>[k,S.defaults[k]??1]));
  const initial=await batch("fit",["Original","Both"].map(arm=>({arm,settings,generation:0}))
    .concat(candidates(48)));
  const front=pareto(initial);
  if(!front.length) throw Error("No fit had all required observations");
  const rows=initial.concat(await batch("fit",candidates(24,front.slice(0,8))));
  const final=pareto(rows);
  return rows.map(row=>({...row,pareto:final.includes(row),selected:row===final[0]}));
}
module.exports={fit,targets,bounds,features,evaluate,exponential,pareto,constrained};
