"use strict";

function makeInterferenceAssay(B,stream) {
  const size=200,active=40,probes=32;
  const arms=["Phasic","Shuffled","Tonic matched","Tonic high","Phasic + tonic","High D1","Uniform","No DA"];
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  function shuffle(a,r) {
    for(let j=a.length-1;j>0;j--) {
      const k=Math.floor(r()*(j+1));
      [a[j],a[k]]=[a[k],a[j]];
    }
    return a;
  }

  // Conditional expectation of plug-in MI under a random permutation of
  // the binary labels with both margins fixed. No bins fitted to the labels.
  const logFact=[0],cache=new Map();
  for(let i=1;i<=size;i++) logFact.push(logFact[i-1]+Math.log(i));
  const choose=(n,k)=>logFact[n]-logFact[k]-logFact[n-k];
  function contribution(n,m,b,k) {
    const term=(count,total)=>count?count/n*Math.log2(count*n/(total*b)):0;
    return term(k,m)+term(b-k,n-m);
  }
  function information(n,m,bins,ones) {
    let raw=0,bias=0;
    for(let i=0;i<bins.length;i++) {
      const b=bins[i];
      if(!b || b===n) continue;
      const key=`${n}:${m}:${b}`;
      if(!cache.has(key)) {
        let expected=0;
        for(let k=Math.max(0,b+m-n);k<=Math.min(m,b);k++)
          expected+=Math.exp(choose(m,k)+choose(n-m,b-k)-choose(n,b))*contribution(n,m,b,k);
        cache.set(key,expected);
      }
      bias+=cache.get(key);
      raw+=contribution(n,m,b,ones[i]);
    }
    return {raw,bias,bits:raw-bias};
  }

  function task({seed=187,patterns=16,trials=1000,overlap=0,repeats=2*Math.floor(.4*trials/patterns)}={}) {
    if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||![8,16,32,64].includes(patterns)||
      !Number.isInteger(trials)||trials<1000||trials>10000||trials%4||![0,8,16].includes(overlap)||
      !Number.isInteger(repeats)||repeats<2||repeats%2||repeats*patterns>=trials)
      throw RangeError("Invalid interference design");
    const r=stream(seed,0,650),order=stream(seed,0,651),probe=stream(seed,0,652);
    const indices=shuffle(Array.from({length:size},(_,i)=>i),r);
    const core=indices.slice(0,overlap),others=indices.slice(overlap);
    const pattern=()=>core.concat(shuffle(others,r).slice(0,active-overlap));
    const negative=stream(seed,0,654);
    const cues=Array.from({length:patterns},(_,i)=>{
      const input=pattern(),off=indices.filter(j=>!input.includes(j));
      const tests=Array.from({length:probes},()=>shuffle(input.slice(),probe).slice(0,30)
        .concat(shuffle(off,probe).slice(0,10)));
      const negatives=Array.from({length:31},()=>core.concat(shuffle(indices.slice(overlap),negative)
        .slice(0,active-overlap)));
      return {input,reward:i%2,tests,negatives};
    });
    const training=patterns*repeats;
    const events=[];
    for(const cue of cues) for(let j=0;j<repeats;j++)
      events.push({input:cue.input,reward:cue.reward,shuffled:j%2});
    shuffle(events,order);
    const distractors=Array.from({length:trials-training},(_,j)=>
      ({input:pattern(),reward:j%2,shuffled:(j>>1)%2}));
    events.push(...shuffle(distractors,order));
    return {seed,patterns,trials,overlap,training,events,cues};
  }

  // A reward-blind contrastive bound for a whole pattern and weight vector
  // across preparations. The other 31 patterns were never presented. Score
  // both positive and negative projections, without fitting a decoder.
  function contrast(measured,cue,overlap) {
    const available=size-overlap,m=active-overlap;
    const pool=measured.slice();
    for(let j=0;j<overlap;j++) pool[cue.input[j]]=NaN;
    const rest=pool.filter(Number.isFinite),center=mean(rest);
    const sd=Math.sqrt(mean(rest.map(x=>(x-center)**2))*m*(available-m)/(available-1));
    if(sd<1e-9) return 0;
    function score(pattern) {
      let projection=0;
      for(let j=overlap;j<active;j++) projection+=measured[pattern[j]]-center;
      return Math.cosh(projection/sd);
    }
    const actual=score(cue.input);
    return Math.log2(32*actual/(actual+cue.negatives.reduce((s,x)=>s+score(x),0)));
  }

  function read(weights,cues,overlap=0) {
    const measured=weights.map(x=>Math.round(100*x)/100);
    const center=mean(measured),bins=new Uint16Array(11);
    const quantized=weights.map(x=>Math.round(10*x));
    for(const b of quantized) bins[b]++;
    const scores=cues.map(cue=>{
      const ones=new Uint16Array(bins.length);
      for(const i of cue.input) ones[quantized[i]]++;
      const mi=information(size,active,bins,ones);
      const inside=mean(cue.input.map(i=>measured[i])),outside=(size*center-active*inside)/(size-active);
      const variance=mean(measured.map(x=>(x-center)**2));
      const snr=variance>1e-15?(2*cue.reward-1)*(inside-outside)/Math.sqrt(variance):0;
      return {...mi,snr,bound:contrast(measured,cue,overlap)};
    });
    let accuracy=0,bits=0,raw=0;
    // Held-out partial cues are read with lateral inhibition (population
    // mean), no label input or learned threshold. A tie is an abstention.
    for(let t=0;t<probes;t++) {
      const count=[0,0,0],ones=[0,0,0];
      for(const cue of cues) {
        const v=cue.tests[t].reduce((s,i)=>s+measured[i]-center,0);
        const guess=Math.abs(v)<1e-10?2:+(v>0);
        count[guess]++; ones[guess]+=cue.reward;
        accuracy+=(guess===2?.5:+(guess===cue.reward))/(probes*cues.length);
      }
      const mi=information(cues.length,cues.length/2,count,ones);
      bits+=mi.bits/probes; raw+=mi.raw/probes;
    }
    return {ampa:center,saturated:bins[10]/size,snr:mean(scores.map(s=>s.snr)),
      weightBits:mean(scores.map(s=>s.bits)),weightRaw:mean(scores.map(s=>s.raw)),
      patternBound:mean(scores.map(s=>s.bound)),accuracy,bits,raw,retained:cues.length*bits};
  }

  function run(design,arm) {
    if(!arms.includes(arm)) throw RangeError("Unknown interference arm");
    const {seed,patterns,trials,overlap,training,events,cues}=design;
    const p=B.config(1),a=B.create(p),uniform=arm==="Uniform";
    const weights=new Float64Array(size).fill(uniform?1:.5);
    const highD1=arm==="High D1";
    const dt=.05,clear=-Math.expm1(-dt/.1),relax=-Math.expm1(-dt/.18);
    let free=0,pka=0,postATP=0,spikes=0,peak=0,coincidence=0;
    const rows=[];
    for(let t=0;t<trials;t++) {
      const event=events[t];
      // Exogenous binary RPE: outcomes 0/1 against a fixed prediction 0.5.
      const burst=arm==="Shuffled"?event.shuffled:event.reward;
      let gate=0,area=0,sent=0;
      for(let j=0;j<40;j++) {
        const background=(arm==="Phasic + tonic" || highD1) && (j===0||j===13||j===26);
        const fire=arm==="Tonic high"?j%10===0:arm==="Tonic matched"?j===6:
          background || arm!=="No DA" && burst && (j===6||j===7);
        if(fire) {
          free+=B.debit(a,150);
          spikes++; sent+=150;
        }
        // Effective well-mixed volume 0.25 um^3; all cleared DA returns
        // to this bouton. Neither the terminal nor PKA resets between trials.
        const D1=free/(free+1.5*.25/B.cmol),uptake=free*clear;
        pka+=relax*(Math.min(1,D1*(highD1?4:1))-pka);
        free-=uptake;
        B.step(a,p,dt,uptake,+fire);
        gate+=dt*Math.exp(-j*dt/.5)*pka;
        area+=dt*pka;
        peak=Math.max(peak,pka);
      }
      coincidence+=sent*(2*event.reward-1);
      // Reduced competing AMPA insertion and removal at active contacts.
      // Basal turnover and signal costs are also paid by the fixed clamp.
      postATP+=size*(2*8+120*area)+active*60;
      if(!uniform) for(const i of event.input) {
        const add=1.2*gate*(1-weights[i]),remove=.032*weights[i];
        weights[i]+=add-remove;
        postATP+=100*12*(add+remove);
      }
      if(t+1!==trials && t+1!==training && t+1!==training+(trials-training)/2) continue;
      const score=read(weights,cues,overlap),ATP=a.spent*B.units+postATP;
      const quinone=B.units*a.dQ,dopal=B.units*a.dD,adducts=quinone+dopal;
      const balance=Math.max(Math.abs(a.sent-a.received-free),...Object.values(B.audit(a)).map(Math.abs));
      if(!(balance<1e-4 && weights.every(x=>x>=0 && x<=1))) throw Error("Interference ledger imbalance");
      rows.push({seed,patterns,trials,overlap,arm,distractors:t+1-training,...score,peak,
        DA:a.sent,spikes,postATP,ATP,quinone,dopal,adducts,balance,coincidence,
        bitsPerDA:a.sent?score.retained/a.sent:null,bitsPerATP:score.retained/ATP,
        bitsPerAdduct:adducts?score.retained/adducts:null,
        boundPerDA:a.sent?score.patternBound/a.sent:null,boundPerATP:score.patternBound/ATP,
        boundPerAdduct:adducts?score.patternBound/adducts:null,
        weightBitsPerDA:a.sent?score.weightBits/a.sent:null,weightBitsPerATP:score.weightBits/ATP,
        weightBitsPerAdduct:adducts?score.weightBits/adducts:null});
    }
    return rows;
  }
  function compare(options,progress=()=>{}) {
    const design=task(options);
    return arms.flatMap((arm,i)=>{
      const rows=run(design,arm);
      progress((i+1)/arms.length);
      return rows;
    });
  }
  return {task,run,compare,information,read,arms};
}
const InterferenceAssay=typeof module==="undefined"?makeInterferenceAssay(Bouton,MolecularNoise.stream):
  makeInterferenceAssay(require("./bouton.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=InterferenceAssay;
