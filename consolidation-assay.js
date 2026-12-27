"use strict";

function makeConsolidationAssay(I,B,stream) {
  const sites=200,n=2*sites,train=768,day=86400;
  const windows=[.15,.3,.6,1,2,4],doses=[75,150,300];
  const arms=["Single","Labile","Long AMPA","Cascade","Erase deep","Shuffled","No DA"];
  const stages=["Learned","Interference","1 day","7 days","28 days"];
  const defaults={seed:523,delay:600,noise:0,rival:0,spacing:0,tau:1,dose:150,distractors:256};
  function settings(edits) {
    const o={...defaults,...edits};
    if(!Number.isInteger(o.seed)||o.seed<0||o.seed>0xffffffff||
      ![100,600,1500].includes(o.delay)||![0,1,2].includes(o.noise)||![0,1].includes(o.rival)||
      ![0,1].includes(o.spacing)||![256,2048].includes(o.distractors)||!windows.includes(o.tau)||!doses.includes(o.dose))
      throw RangeError("Invalid consolidation design");
    return o;
  }

  // Separate populations report expected value and right-minus-left action
  // preference. The teaching signal is an outcome, never the correct action.
  function design(edits={}) {
    const o=settings(edits),{cues,events,training}=I.task({seed:o.seed,patterns:16,trials:train+o.distractors,repeats:48});
    if(training!==train) throw Error("Unexpected cue balance");
    const r=stream(o.seed,0,810),other=stream(o.seed,0,811),order=stream(o.seed,0,812);
    const index=new Map(cues.map((c,i)=>[c.input,i]));
    const seen=new Uint16Array(cues.length);
    for(let i=0;i<cues.length;i++) cues[i].action=(i>>1)&1;
    const schedule=cues.map(()=>{
      const cards=Array.from({length:48},(_,i)=>i);
      for(let i=47;i>0;i--) {
        const j=Math.floor(order()*(i+1));
        [cards[i],cards[j]]=[cards[j],cards[i]];
      }
      return cards;
    });
    const subset=()=>{
      const s=new Set();
      while(s.size<40) s.add(Math.floor(sites*r()));
      return [...s];
    };
    function tag(input,random) {
      const offset=random()<.5?0:sites;
      return {input,offset,sign:offset && random()<.5?-1:1,time:Math.floor(2000*random())};
    }
    const trials=events.map((e,k)=>{
      const i=index.get(e.input),learn=k<train;
      const card=learn?schedule[i][seen[i]++]:k-train,choice=(card>>1)&1;
      const action=card%2===1;
      const outcome=learn?(action?+(choice===cues[i].action):cues[i].reward):((card>>2)&1);
      const target={input:e.input,offset:action?sites:0,sign:action?choice*2-1:1,time:0};
      const tags=[target];
      for(let j=0;j<o.noise;j++) tags.push(tag(subset(),r));
      if(o.rival) {
        const j=Math.floor(other()*(learn?15:16));
        tags.push(tag(cues[learn && j>=i?j+1:j].input,other));
      }
      return {tags:tags.sort((a,b)=>a.time-b.time),outcome,shuffled:(card>>3)&1};
    });
    return {o,cues,trials};
  }

  // One continuous bouton per schedule; replay the same chemistry across
  // eligibility windows and storage policies. Costs exclude quiet intervals.
  function release(d,arm,dose) {
    const count=d.trials.length;
    const p=B.config(1),a=B.create(p),gates=[],ledgers=[];
    let free=0;
    for(let k=0;k<count;k++) {
      const trial=d.trials[k];
      const positive=arm==="Shuffled"?trial.shuffled:arm==="No DA"?0:trial.outcome;
      let sent=0;
      for(let j=0;j<40;j++) {
        const fire=positive && (j===d.o.delay/50 || j===d.o.delay/50+1);
        if(fire) {
          const amount=B.debit(a,dose);
          free+=amount;
          sent+=amount;
        }
        const uptake=free*(-Math.expm1(-.5));
        B.step(a,p,.05,uptake,+fire);
        free-=uptake;
      }
      gates.push(sent/(sent+300));
      if(k+1===train||k+1===count) {
        const balance=Math.max(Math.abs(a.sent-a.received-free),...Object.values(B.audit(a)).map(Math.abs));
        if(!(balance<1e-4)) throw Error("Consolidation terminal imbalance");
        ledgers.push({DA:a.sent,terminalATP:a.spent*B.units,quinone:a.dQ*B.units,dopal:a.dD*B.units,balance});
      }
    }
    return {gates,ledgers};
  }

  // Bidirectional fast-to-slow exchange. Capacities increase with depth.
  // Each pair conserves its signed content; only the last level leaks.
  const capacity=[1,4,16,64,256],exchange=[30,600,7200,86400];
  function relax(state,arm) {
    const end=state.length-1;
    const sink=Math.exp(-2/(arm==="Labile"||arm==="Single"?900:28*day));
    for(let j=0;j<end;j++) {
      const x=state[j],y=state[j+1];
      const mix=-Math.expm1(-2/exchange[j])*capacity[j+1]/(capacity[j]+capacity[j+1]);
      for(let i=0;i<x.length;i++) {
        const step=mix*(x[i]-y[i]);
        x[i]-=step;
        y[i]+=step*.25;
      }
    }
    const last=state[end];
    for(let i=0;i<last.length;i++) last[i]*=sink;
  }
  function multiply(a,b) {
    return a.map(row=>Float64Array.from(b[0],(_,i)=>row.reduce((s,x,j)=>s+x*b[j][i],0)));
  }
  // Quiet days use exactly the same transition as awake 2 s bins, without
  // iterating through weeks of empty steps.
  function rest(state,arm,seconds) {
    let m=state.map((_,j)=>Float64Array.from(state,(_,i)=>+(i===j)));
    relax(m,arm);
    for(let k=seconds/2;k>=1;k=Math.floor(k/2)) {
      if(k%2) state=multiply(m,state);
      m=multiply(m,m);
    }
    return state;
  }

  function probe(surface,cues,resolution=100) {
    const weights=Array.from(surface,x=>Math.round(resolution*x)/resolution);
    const means=[0,sites].map(start=>weights.slice(start,start+sites).reduce((a,b)=>a+b,0)/sites);
    const score=(pattern,h)=>pattern.reduce((s,i)=>s+weights[h*sites+i],0)-pattern.length*means[h];
    const result={};
    for(const [h,label] of ["reward","action"].entries()) {
      let accuracy=0,bits=0;
      for(let t=0;t<32;t++) {
        const bins=[0,0,0],ones=[0,0,0];
        for(const cue of cues) {
          const y=score(cue.tests[t],h),guess=Math.abs(y)<1e-9?2:+(y>0);
          bins[guess]++; ones[guess]+=cue[label];
          accuracy+=guess===2?.5:+(guess===cue[label]);
        }
        bits+=I.information(16,8,bins,ones).bits;
      }
      result[label+"Accuracy"]=accuracy/(32*16);
      result[label+"Bits"]=bits/32;
    }
    // Reward- and action-blind identification against 31 independently
    // drawn foils. Standardize the projection using finite-population SD.
    const sd=means.map((v,h)=>Math.sqrt(weights.slice(h*sites,h*sites+sites)
      .reduce((a,x)=>a+(x-v)**2,0)/sites*40*160/199));
    const similarity=input=>sd.reduce((s,x,h)=>s+(x>1e-9?Math.cosh(score(input,h)/x):1),0);
    let identityBound=0,identityHit=0;
    for(const cue of cues) {
      const target=similarity(cue.input),others=cue.negatives.map(similarity);
      identityBound+=Math.log2(32*target/(target+others.reduce((a,b)=>a+b,0)))/16;
      if(!others.some(x=>x>target+1e-9)) identityHit+=1/(1+others.filter(x=>Math.abs(x-target)<1e-9).length)/16;
    }
    return {...result,identityBound,identityHit,saturated:weights.filter(x=>Math.abs(x)>=.95).length/n};
  }

  function simulate(d,arm,tau,dose,chem,finalOnly=false) {
    if(!arms.includes(arm)||!windows.includes(tau)||!doses.includes(dose)) throw RangeError("Unknown credit arm");
    const count=d.trials.length,shallow=arm==="Labile"||arm==="Long AMPA";
    let state=Array.from({length:arm==="Single"?1:shallow?2:5},()=>new Float64Array(n));
    const mass=new Float64Array(n),signed=new Float64Array(n),rows=[];
    const decay=Math.exp(-2/tau),intended=Math.exp(-d.o.delay/1000/tau);
    let post=0,credited=0,correct=0;
    function snapshot(stage) {
      const ledger=chem.ledgers[+(stage!==0)],surface=state[1]??state[0],p=probe(surface,d.cues);
      const fine=finalOnly?null:probe(surface,d.cues,1000);
      const ATP=ledger.terminalATP+post,adducts=ledger.quinone+ledger.dopal;
      const levels=capacity.map((_,j)=>state[j]?state[j].reduce((s,x)=>s+Math.abs(x),0)/n:null);
      if(!state.every(pool=>pool.every(x=>x>=-1.000001 && x<=1.000001))) throw Error("Unbounded synaptic state");
      rows.push({...d.o,arm,tau,dose,stage:stages[stage],...p,...ledger,ATP,adducts,
        falseCredit:credited?Math.max(0,1-correct/credited):null,rewardPerM:16*p.rewardBits*1e6/ATP,
        actionPerM:16*p.actionBits*1e6/ATP,fineReward:fine?.rewardAccuracy??null,fineAction:fine?.actionAccuracy??null,
        phospho:state[1]?levels[0]:null,ampa:levels[1]??levels[0],psd:levels[2],
        spine:levels[3],latent:levels[4]});
    }
    for(let k=0;k<count;k++) {
      if(d.o.spacing && k && k<train && !(k%64)) {
        state=rest(state,arm,day-128);
        mass.fill(0); signed.fill(0);
      }
      const {tags}=d.trials[k],fast=state[0],gate=chem.gates[k];
      post+=n*(16+2*state.length)+tags.length*40*60+gate*n*120;
      function activate(tag,age) {
        const trace=Math.exp(-age/1000/tau);
        for(const site of tag.input) {
          const i=site+tag.offset;
          mass[i]+=trace;
          signed[i]+=tag.sign*trace;
          const delta=.04*(-tag.sign-fast[i]);
          fast[i]+=delta;
          post+=1200*Math.abs(delta);
        }
      }
      for(const tag of tags) if(tag.time<=d.o.delay) activate(tag,d.o.delay-tag.time);
      // Credit audit only: the learning rule below does not know which
      // trace generated the outcome. Even overlapping tags share credit.
      if(gate) {
        const target=tags[0];
        for(const i of target.input) correct+=.45*gate*intended/(1+mass[i+target.offset]);
      }
      for(let i=0;i<n;i++) {
        if(gate && mass[i]) {
          const scale=.45*gate/(1+mass[i]);
          const delta=scale*(signed[i]-fast[i]*mass[i]);
          fast[i]+=delta;
          post+=1200*scale*mass[i];
          credited+=scale*mass[i];
        }
        mass[i]*=decay;
        signed[i]*=decay;
      }
      for(const tag of tags) if(tag.time>d.o.delay) activate(tag,2000+d.o.delay-tag.time);
      relax(state,arm);
      if(k+1===train||k+1===count) {
        if(!finalOnly||k+1===count) snapshot(+(k+1===count));
        if(k+1===train && arm==="Erase deep") for(const s of state.slice(2)) s.fill(0);
      }
    }
    if(!finalOnly) {
      for(const [i,days] of [1,6,21].entries()) {
        state=rest(state,arm,days*day);
        snapshot(2+i);
      }
    }
    return rows;
  }
  function compare(edits={},progress=()=>{}) {
    const d=design(edits),{tau,dose}=d.o,chem=release(d,"Cascade",dose);
    return arms.flatMap((arm,i)=>{
      const rows=simulate(d,arm,tau,dose,["Shuffled","No DA"].includes(arm)?release(d,arm,dose):chem);
      progress((i+1)/arms.length);
      return rows;
    });
  }
  function sweep(edits={},progress=()=>{}) {
    const d=design(edits);
    return doses.flatMap((dose,j)=>{
      const chem=release(d,"Cascade",dose);
      return windows.map((tau,k)=>{
        const row=simulate(d,"Cascade",tau,dose,chem,true)[0];
        progress((j*windows.length+k+1)/(windows.length*doses.length));
        return row;
      });
    });
  }
  return {design,release,relax,rest,probe,simulate,compare,sweep,windows,doses,arms,stages};
}
const ConsolidationAssay=typeof module==="undefined"?makeConsolidationAssay(InterferenceAssay,Bouton,MolecularNoise.stream):
  makeConsolidationAssay(require("./interference-assay.js"),require("./bouton.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=ConsolidationAssay;
