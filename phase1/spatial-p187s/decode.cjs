"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const {M,T,csv} = require("../assay.cjs");
const {waveform} = require("./field.cjs");
const {pairs,calcium,schedules,ms} = require("./geometry.json");

function read(file) {
  const [keys,...rows]=fs.readFileSync(file,"utf8").trim().split(/\r?\n/).map(l=>l.split(","));
  return rows.map(row=>Object.fromEntries(keys.map((k,i)=>[k,isNaN(+row[i])?row[i]:+row[i]])));
}
function cdf(z) {
  if (z===0) return 0.5;
  const a=Math.abs(z),t=1/(1+.2316419*a);
  const tail=Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+
    t*(1.781477937+t*(-1.821255978+t*1.330274429))));
  return z>0?1-tail:tail;
}
function entropy(x) {
  assert(x>=-1e-12 && x<=1+1e-12);
  return x<=0 || x>=1 ? 0 : -x*Math.log2(x)-(1-x)*Math.log2(1-x);
}
// a and b are probabilities of choosing the correct site conditional on
// source A or source B. Use the full binary confusion matrix, not 1-H(error).
function information(a,b) {
  return Math.max(0,entropy((1+a-b)/2)-(entropy(a)+entropy(b))/2);
}
function decoder(bath,d1=1) {
  const p={...M.defaults("D1","circuit"),d1};
  const u={ca:.05,prime:0,ac1:0,bound:0,camp:0,catalytic:0,pka:0,t34:0,t75:.5,
    pp1:1,t286:0,camk:0,s831:0,s845:0,glu:0,ecb:0,pre:1};
  const site={head:.541,calcium:0,mol:{local:u}};
  const sim={p,target:0,c:{sites:[site]},pathway:{field:{local:bath}}};
  for(let i=0;i<10000;i++) T.signaling(sim);
  function response(ligand) {
    let integral=0;
    for(let train=0;train<2;train++) {
      const trace=calcium[train],x=site.mol.local={...u};
      let sum=0;
      for(let t=0;t<ms;t++) {
        // Replay identical calcium and pass the equivalent concentration
        // for this ms's mean D1 ligand drive, rather than an endpoint peak.
        site.calcium=(trace[t]-.05)/2;
        sim.pathway.field.local=ligand[t]/(1-ligand[t]);
        T.signaling(sim);
        sum+=x.pka;
      }
      integral+=(train?1:-1)*sum*.001;
    }
    return integral;
  }
  const zero=response(new Float64Array(ms).fill(bath/(1+bath)));
  return values=>response(values)-zero;
}
function calibration() {
  return decoder(.02)(waveform([[450,3000]],[1],ms).values[0]);
}

function enumerate(schedule,rows,opts,sigma0) {
  const radii=[1,...pairs.flatMap(p=>[p.radii[0][1],p.radii[1][0]])];
  const decode=decoder(opts.bath??.02);
  const cache=new Map(), out=[];
  for(const row of rows) {
    const probs=row.probs.split(";").map(Number),packets=row.packets.split(";").map(Number);
    const tables=[.1,.25,.5,1].map(noise=>({noise,matrix:pairs.map(()=>[0,0])}));
    let total=0, expected=0, noPacket=0;
    assert(probs.every(x=>x>=0 && x<=1));
    for(let mask=0;mask<2**probs.length;mask++) {
      const events=[];
      let weight=1;
      for(let i=0;i<probs.length;i++) {
        if(mask&(1<<i)) {
          weight*=probs[i];
          events.push([schedule.arrivals[i],packets[i]]);
        } else weight*=1-probs[i];
      }
      total+=weight;
      expected+=weight*events.reduce((s,e)=>s+e[1],0);
      if(!mask) noPacket=weight;
      const key=JSON.stringify(events);
      if(!cache.has(key)) {
        const {values}=waveform(events,radii,ms,opts);
        cache.set(key,values.map(decode));
      }
      const signal=cache.get(key);
      for(const {noise,matrix} of tables) {
        const sd=Math.SQRT2*sigma0*noise;
        for(let j=0;j<pairs.length;j++) {
          for(let side=0;side<2;side++) {
            const diff=signal[0]-signal[1+2*j+side];
            matrix[j][side]+=weight*cdf(diff/sd);
          }
        }
      }
    }
    assert(Math.abs(total-1)<1e-12 && Math.abs(expected-row.da)<1e-6);
    for(const {noise,matrix} of tables) {
      const byPair=matrix.map(([a,b])=>information(a,b));
      assert(byPair.every(v=>v<=1-noPacket+1e-10));
      const mean=xs=>xs.reduce((s,x)=>s+x,0)/xs.length;
      const bits=mean(byPair);
      out.push({name:row.name,scale:row.scale,schedule:schedule.name,noise,sigma0,quantum:row.quantum,
        accuracy:mean(matrix.flat()),noPacket,bits,near:mean(byPair.slice(0,4)),mid:mean(byPair.slice(4,8)),
        far:mean(byPair.slice(8)),da:row.da,transport:row.transport,atpNa:row.atpNa,adduct:row.trialAdducts,
        perDA:bits/row.da,perTransport:bits/row.transport,per10k:bits/(row.transport+row.atpNa/1e4),
        per100k:bits/(row.transport+row.atpNa/1e5),perAdduct:bits/row.trialAdducts,
        perPair:byPair.join(";"),correctA:matrix.map(m=>m[0]).join(";"),correctB:matrix.map(m=>m[1]).join(";")});
    }
  }
  return out;
}
if(require.main===module) {
  const [pattern,mode="main"]=process.argv.slice(2);
  const schedule=schedules.find(s=>s.name===pattern);
  const opts={main:{},large:{},fine:{time:2,refine:2},wide:{radius:120},lowBath:{bath:.002},stress:{}};
  assert(schedule && Object.hasOwn(opts,mode));
  const rows=read(mode==="large"?"large.csv":"costs.csv").filter(r=>r.schedule===pattern && (
    mode==="main" ? ["buffer","dual","highTH","lowTH","store"].includes(r.name) ||
        (r.name==="base" && [1,.5,.02,0].includes(r.scale)) :
    mode==="stress" ? ["limited","lowTrapping"].includes(r.name)&&[1,.02].includes(r.scale) :
      r.name==="buffer" && r.scale===.02));
  const sigma0=calibration();
  assert(sigma0>0);
  csv(enumerate(schedule,rows,opts[mode],sigma0));
}
module.exports={information,read,decoder,calibration};
