"use strict";

function makeTargetAssay(B,F,stream) {
  const defaults={seed:187,trials:512,dose:300,profile:"mixed",copies:1,bath:.0102,
    geometry:"open",layout:"diffuse",dat:"uniform",transporters:1600,datOn:1,turnover:1.5,
    diffusion:310,heteromer:0,sharp:true,wide:false,linked:true,repeats:1,readout:"level",spacing:10};
  const choices={geometry:["open","sleeves"],layout:["diffuse","aligned","offset","cap","side"],
    profile:Object.keys(F.profiles),dat:["uniform","bridge","double"],copies:[1,2,4],
    repeats:[1,4],diffusion:[155,310,620],bath:[0,.0102,.025],heteromer:[0,.5,1],
    datOn:[1,10,50],turnover:[1.5,10],sharp:[true,false],wide:[true,false],linked:[true,false],
    readout:["level","change","prior100","prior500"],spacing:[10,11,17,18,31]};
  function settings(options={}) {
    const o=Object.fromEntries(Object.keys(defaults).map(k=>[k,options[k]??defaults[k]]));
    for(const [key,values] of Object.entries(choices))
      if(!values.includes(o[key])) throw RangeError(`Invalid ${key}`);
    for(const [key,lo,hi] of [["dose",0,3000],["trials",32,32768],["seed",0,0xffffffff],["transporters",0,6400]])
      if(!Number.isInteger(o[key]) || o[key]<lo || o[key]>hi) throw RangeError(`Invalid ${key}`);
    if(o.trials%8) throw RangeError("Use a multiple of eight balanced decisions");
    return o;
  }
  function design(mode,options={}) {
    const o=settings(options);
    const job=(arm,overrides={})=>({arm,...settings({...o,...overrides})});
    const sharp=(arm,geometry,layout)=>job(arm,{sharp:true,geometry,layout});
    switch(mode) {
      case "overview": return [sharp("Open","open","diffuse"),sharp("Sleeves","sleeves","diffuse"),
        sharp("Aligned","open","aligned"),sharp("Both","sleeves","aligned"),
        job("Both broad",{layout:"aligned",geometry:"sleeves",sharp:false})];
      case "placement": return [job("Uniform",{dat:"uniform"}),job("Bridge",{dat:"bridge"}),job("Double",{dat:"double"})];
      case "clusters": return [job("Diffuse",{layout:"diffuse",heteromer:0}),job("Aligned",{layout:"aligned",heteromer:0}),
        job("Offset",{layout:"offset",heteromer:0}),job("Cap",{layout:"cap",heteromer:0}),
        job("Side",{layout:"side",heteromer:0}),...(o.profile==="mixed"?
          [job("Paired",{layout:"aligned",heteromer:.5})]:[])];
      case "noise": return [job("Tonic",{bath:.0102,repeats:1}),job("No tonic",{bath:0,repeats:1}),
        job("Average four",{bath:.0102,repeats:4}),job("Unlinked",{bath:.0102,repeats:1,linked:false})];
      case "observer": return [job("Level",{readout:"level"}),job("Change",{readout:"change"}),
        job("100 ms old",{readout:"prior100"}),job("500 ms old",{readout:"prior500"})];
      case "dose": return [150,225,300,600,900,1200,1450,2400].map(dose=>job(`${dose} DA`,{dose}));
      case "pair": return [job("Sharp",{sharp:true}),job("Broad",{sharp:false})];
      case "single": return [job("Custom")];
      default: throw RangeError("Unknown targeting design");
    }
  }

  function shuffle(a,random) {
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1)),x=a[i]; a[i]=a[j]; a[j]=x;
    }
    return a;
  }
  function targets(o) {
    const random=stream(o.seed,0,20);
    const half=()=>shuffle(Array.from({length:o.trials/2},(_,i)=>i%4),random);
    return [...half(),...half()];
  }
  function winner(values,start) {
    let max=-Infinity,index=4;
    for(let i=0;i<4;i++) {
      const v=values[start+i];
      if(v>max+1e-9) { index=i; max=v; }
      else if(Math.abs(v-max)<1e-9) index=4;
    }
    return index;
  }
  // A fixed low-dimensional response alphabet avoids trying to estimate a
  // density over eight noisy continuous signals. 4 denotes an unresolved lane.
  function symbol(values) { return 5*winner(values,0)+winner(values,4); }
  function information(labels,codes) {
    const joint=new Uint32Array(100),a=new Uint32Array(4),b=new Uint32Array(25),n=labels.length;
    for(let i=0;i<n;i++) {
      joint[labels[i]*25+codes[i]]++; a[labels[i]]++; b[codes[i]]++;
    }
    let bits=0;
    for(let i=0;i<joint.length;i++) if(joint[i])
      bits+=joint[i]/n*Math.log2(joint[i]*n/(a[Math.floor(i/25)]*b[i%25]));
    return bits;
  }
  function evaluate(labels,codes,seed) {
    const n=codes.length,half=n/2,perm=stream(seed,0,21),ties=stream(seed,0,22);
    const rawBits=information(labels,codes),nullLabels=labels.slice();
    let nullBits=0,above=0;
    const permutations=199;
    for(let i=0;i<permutations;i++) {
      const x=information(shuffle(nullLabels,perm),codes);
      nullBits+=x/permutations;
      if(x>=rawBits-1e-12) above++;
    }
    const train=Array.from({length:25},()=>[0,0,0,0]),predictions=[];
    const matrix=Array.from({length:4},()=>[0,0,0,0]);
    for(let i=0;i<half;i++) train[codes[i]][labels[i]]++;
    let correct=0,logBits=0;
    for(let i=half;i<n;i++) {
      const row=train[codes[i]],max=Math.max(...row),total=row.reduce((s,x)=>s+x);
      const best=[0,1,2,3].filter(j=>row[j]===max);
      const guess=best[Math.floor(ties()*best.length)];
      const prob=(row[labels[i]]+1)/(total+4);
      predictions.push(guess);
      matrix[labels[i]][guess]++;
      correct+=guess===labels[i];
      logBits+=Math.log2(4*prob)/half;
    }
    return {matrix,predictions,stats:{rawBits,nullBits,bits:rawBits-nullBits,logBits,
      permutationP:(above+1)/(permutations+1),accuracy:correct/half,testN:half}};
  }

  // Gross cost for one AP from the same initial pool. Cache identical uptake
  // histories, never evaluate nonlinear oxidation at the mean uptake.
  function costModel(dose,th=1) {
    const p=B.config(1,{th}),cache=new Map();
    return function(returns,late=0) {
      const key=returns.join(":")+"|"+late;
      if(cache.has(key)) return cache.get(key);
      const a=B.create(p);
      B.debit(a,dose);
      for(let t=0;t<200;t++) B.step(a,p,.005,t===20?late:returns[t]??0,+(t===0));
      const error=Math.max(...Object.values(B.audit(a)).map(Math.abs));
      if(!(error<1e-7)) throw Error("Bouton budget imbalance");
      const r={atp:B.units*a.spent,hits:B.units*(a.dQ+a.dD),error,
        synthesized:B.units*a.produced,converted:B.units*(a.dopal-.5+a.dopac+a.dD+a.exported+a.dQ)};
      cache.set(key,r);
      return r;
    };
  }
  function decision(o,g,src,i,target,cost,inspect=false) {
    const source=o.linked?target:Math.floor(stream(o.seed,i,23)()*4);
    const response=new Float64Array(8),events=[];
    const row={decision:i+1,target:target+1,source:source+1,released:o.dose*o.repeats,
      escaped:0,captured:0,free:0,bound:0,repeat:0,detached:0,usedDAT:0,blocked:0,dualMs:0,
      targetBinds:0,offBinds:0,atp:0,hits:0,recoveredATP:0,recoveredHits:0,maxError:0};
    for(const k of F.species) row[k]=0;
    for(let rep=0;rep<o.repeats;rep++) {
      const r=F.trial(o,g,src,i+rep*100000,source,inspect);
      const local=cost(r.uptake),outside=cost(r.uptake,r.escaped);
      for(const k of ["escaped","captured","free","bound","repeat","detached","usedDAT","blocked","dualMs"]) row[k]+=r[k];
      row.targetBinds+=r.contacts[target];
      row.offBinds+=r.contacts.reduce((s,x)=>s+x)-r.contacts[target];
      for(let j=0;j<5;j++) row[F.species[j]]+=r.bindings[j];
      row.atp+=local.atp; row.hits+=local.hits;
      row.recoveredATP+=outside.atp; row.recoveredHits+=outside.hits;
      row.maxError=Math.max(row.maxError,local.error,outside.error);
      for(let j=0;j<8;j++) response[j]+=r.response[j]/o.repeats;
      if(inspect) for(const e of r.events) events.push({repeat:rep+1,...e});
    }
    for(let j=0;j<4;j++) {
      row[`Gs${j+1}`]=response[j];
      row[`Gi${j+1}`]=response[4+j];
    }
    row.code=symbol(response);
    return {row,events};
  }
  function run(job,progress=()=>{},record=false) {
    const o=settings(job),arm=job.arm??"Custom",g=F.geometry(o),labels=targets(o);
    const cost=costModel(o.dose),src=F.templates()[+!o.sharp],rows=[],codes=[],totals={};
    let maxError=0;
    for(let i=0;i<o.trials;i++) {
      const {row}=decision(o,g,src,i,labels[i],cost);
      if(record) rows.push(row);
      codes.push(row.code);
      maxError=Math.max(maxError,row.maxError);
      for(const key of Object.keys(row)) if(!["decision","source","target","code","maxError"].includes(key))
        totals[key]=(totals[key]??0)+row[key]/o.trials;
      if(i%32===31) progress((i+1)/o.trials);
    }
    const {stats,matrix,predictions}=evaluate(labels,codes,o.seed);
    for(const [i,row] of rows.entries()) {
      row.split=i<o.trials/2?"train":"test";
      row.guess=row.split==="train"?null:predictions[i-o.trials/2]+1;
    }
    const summary={arm,...o,datCopies:g.datCount,receptorCopies:g.receptors,...stats,...totals,maxError,
      perDA:totals.released?stats.bits/totals.released:null,perATP:stats.bits/totals.atp,
      perHit:stats.bits/totals.hits,perRecoveredATP:stats.bits/totals.recoveredATP,
      perRecoveredHit:stats.bits/totals.recoveredHits};
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) summary[`confusion${i+1}${j+1}`]=matrix[i][j];
    return {summary,matrix,rows};
  }
  function replay(options,i) {
    const o=settings(options);
    if(!Number.isInteger(i) || i<0 || i>=o.trials) throw RangeError("Invalid decision");
    return decision(o,F.geometry(o),F.templates()[+!o.sharp],i,targets(o)[i],costModel(o.dose),true);
  }
  return {defaults,settings,design,targets,information,evaluate,symbol,winner,costModel,run,replay};
}
const TargetAssay=typeof module==="undefined"?makeTargetAssay(Bouton,TargetField,MolecularNoise.stream):
  makeTargetAssay(require("./bouton.js"),require("./target-field.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=TargetAssay;
