"use strict";

function makeRenewalAssay(R,M,P,A,stream) {
  const defaults={seed:187,dose:600,days:5,patterns:256,passes:2,overlap:2,background:.1,
    protocol:"learn",rehearse:0,linked:true,second:true,remodel:true,camkii:true,auto:1,exchange:0,
    inter:0,gluN2B:true,scaffold:1,zeta:true,iota:true,feedback:1,life:12,
    ribosomes:3,mrna:6,initiation:.45,elongation:150,share:true,transport:.04,
    position:"mobile",motors:.7,buffer:1,oxphos:1,supply:1,age:0,aging:0,stress:1,proteostasis:1,
    withdraw:false,weak:1,donor:"near",lag:1,bank:96,threshold:.009,tagFloor:0,spread:false,
    columns:256,cooperative:true,chaseNoise:"same",disconnect:"none"};
  const passive={camkii:false,scaffold:0,zeta:false,iota:false,feedback:0};
  function settings(input={}) {
    const o=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,input[k]??v]));
    for(const [k,v] of Object.entries(o)) {
      if(typeof v!==typeof defaults[k] || typeof v==="number" && (!Number.isFinite(v) || v<0))
        throw RangeError(`Invalid ${k}`);
    }
    const choices={dose:[0,300,600,900,1450],columns:[128,256,512],patterns:[32,128,256],passes:[1,2,3],overlap:[0,1,2,3,4],
      protocol:["learn","capture"],position:["near","far","mobile"],donor:["none","near","far"],
      chaseNoise:["same","silent","busy"],
      disconnect:["none","all","camkii","apkc","psd","ampa"],
      weak:[1,2,3],elongation:[75,150,300],bank:[32,96,192],rehearse:[0,1,2]};
    for(const [k,list] of Object.entries(choices)) if(!list.includes(o[k])) throw RangeError(`Invalid ${k}`);
    for(const [k,max] of Object.entries({seed:4294967295,days:30,ribosomes:12,mrna:24,lag:24}))
      if(!Number.isInteger(o[k]) || o[k]>max) throw RangeError(`Invalid ${k}`);
    for(const k of ["background","auto","inter","exchange","scaffold","feedback","motors","buffer","oxphos",
      "supply","stress","proteostasis"]) if(o[k]>4) throw RangeError(`Invalid ${k}`);
    if(o.life<1 || o.life>120 || o.initiation>1 || o.age>1 || o.aging>1 || o.tagFloor>1 || o.threshold>.05 ||
      o.spread && (o.rehearse || o.passes<2 || !o.days || !o.second)) throw RangeError("Invalid kinetics or spacing");
    return o;
  }
  function design(mode,input={}) {
    const o=settings(input);
    const job=(arm,v={})=>({arm,...settings({...o,protocol:"learn",...v})});
    switch(mode) {
      case "persistence": return [job("Turnover only",passive),job("CaMKII",{...passive,camkii:true,gluN2B:false}),
        job("GluN2B",{...passive,camkii:true,gluN2B:true}),job("PSD-95",{...passive,scaffold:1}),
        job("PKM zeta",{...passive,zeta:true}),job("AMPA loop",{...passive,feedback:1}),job("Combined")];
      case "switch": return [job("Combined"),job("Exchange",{exchange:3}),job("Inter-complex",{inter:.5}),
        job("No auto",{auto:0}),job("No binding",{gluN2B:false}),job("No zeta",{zeta:false}),
        job("No atypical",{zeta:false,iota:false}),job("Stop translation",{withdraw:true})];
      case "late": return [job("Combined",{disconnect:"none",withdraw:false}),
        ...[["Late CaMKII","camkii"],["Late PSD-95","psd"],["Late atypical","apkc"],["Late AMPA","ampa"],["Late all","all"]]
          .map(([arm,disconnect])=>job(arm,{disconnect,withdraw:false})),
        job("Stop translation",{disconnect:"none",withdraw:true})];
      case "capture": {
        const trial=(arm,v)=>job(arm,{protocol:"capture",...v});
        return [trial("Weak alone",{donor:"none",weak:1}),trial("Nearby strong",{donor:"near",weak:1}),
          trial("Distant strong",{donor:"far",weak:1}),trial("Private donor",{share:false,donor:"near",weak:1}),
          trial("Three weak",{donor:"near",weak:3}),trial("Late weak",{donor:"near",weak:1,lag:4})];
      }
      case "placement": return ["near","far","mobile"].map(position=>job(`Mito ${position}`,
        {protocol:"capture",donor:"near",position,supply:.86,weak:1}));
      case "resources": return [job("Combined"),job("One ribosome",{ribosomes:1}),job("No ribosomes",{ribosomes:0}),
        job("Scarce mRNA",{mrna:1}),job("Private proteins",{share:false}),job("No transport",{transport:0})];
      case "energy": return [job("Stationary",{position:"near"}),job("Mobile",{position:"mobile"}),
        job("No buffering",{buffer:0}),job("Low complex V",{oxphos:.15}),job("Low supply",{supply:.7}),
        job("High supply",{supply:1.5})];
      case "interference": return [job("Rest instead",{second:false}),job("Disjoint",{overlap:0}),
        job("Half overlap",{overlap:2}),job("Full overlap",{overlap:4}),job("Quiet",{background:0}),
        job("No remodeling",{remodel:false}),job("Unlinked",{linked:false})];
      case "background": return [job("Quiet chase",{chaseNoise:"silent"}),job("Reference",{chaseNoise:"same"}),
        job("Noisy chase",{chaseNoise:"busy"})];
      case "aging": return [job("Reference",{age:0,aging:0}),job("Aged",{age:.35}),
        job("Accelerated",{age:.4,aging:.04,stress:2}),job("Low clearance",{proteostasis:.3}),
        job("Oxidative load",{stress:3})];
      case "strategies": return [job("No rehearsal",{rehearse:0}),job("Spaced refresh",{rehearse:1}),
        job("Frequent refresh",{rehearse:2}),job("Passive refresh",{...passive,rehearse:2}),
        job("Small frequent",{dose:300,rehearse:2}),job("Large packet",{dose:900,rehearse:0})];
      case "long": return [job("Long reference",{days:14,age:0,aging:0,rehearse:0}),
        job("Long frequent",{days:14,age:0,aging:0,rehearse:2}),
        job("Long chase",{days:14,age:.1,aging:.01,rehearse:0}),
        job("Long refresh",{days:14,age:.1,aging:.01,rehearse:2}),
        job("Long passive",{...passive,days:14,age:.1,aging:.01,rehearse:2})];
      case "controls": return [job("Reference"),job("Zero dose",{dose:0}),job("Unlinked",{linked:false}),
        job("Larger library",{bank:192}),job("Fast turnover",{life:6}),job("Slow turnover",{life:24})];
      case "gates": return [job("Permissive",{tagFloor:1,threshold:.003,background:1,columns:128,cooperative:false}),
        job("Broad tags",{tagFloor:1}),job("Broad induction",{threshold:.003}),job("Selective"),
        job("Additive",{cooperative:false}),job("Dense",{columns:128}),job("Sparse",{columns:512}),
        job("High noise",{background:1})];
      case "spacing": return [job("Early",{passes:2,rehearse:0}),job("Distributed",{passes:2,spread:true,rehearse:0}),
        job("Passive early",{...passive,passes:2,rehearse:0}),job("Passive distributed",{...passive,passes:2,spread:true,rehearse:0})];
      case "single": return [job("Custom",{protocol:o.protocol})];
      default: throw RangeError("Unknown renewal experiment");
    }
  }
  // Cache whole correlated episodes from the D1 particle / signaling model,
  // not independent noise around a target mean. Only the emulator indexes
  // the physical source. Neither the branch nor the probe gets its address.
  function library(job,input,progress=()=>{}) {
    const o=settings(job);
    const ctx=M.prepare({seed:o.seed,trials:o.bank,dose:o.dose},input),packets=[[],[],[],[]];
    const b=ctx.prep.baseline,field={...ctx.field,stepMs:ctx.o.stepMs};
    // Replay each random background at EVERY possible physical source.
    // Otherwise a finite library encodes the address even at zero dose.
    for(let i=0;i<o.bank;i++) for(let source=0;source<4;source++) {
      const h=P.history(field,ctx.g,ctx.src,i,source);
      const {states,c}=P.cascade(ctx.o,ctx.prep,h.counts),f=h.field;
      const pre=ctx.cost(f.uptake,f.escaped);
      const extra=k=>Math.max(0,c[k]-6*b[k]);
      packets[source].push({pre,write:states.map(s=>s.write),
        tags:states.map(s=>s.tag),atp:extra("campATP")+extra("phosphoATP")+extra("trafficATP"),
        gtp:extra("gProteinGTP")+extra("trafficGTP")});
      if(source===3 && i%8===7) progress((i+1)/o.bank);
    }
    return {packets,basal:b,seed:o.seed,dose:o.dose,bank:o.bank};
  }
  function shuffle(a,r) {
    for(let j=a.length-1;j>0;j--) {
      const k=Math.floor(r()*(j+1));
      [a[j],a[k]]=[a[k],a[j]];
    }
    return a;
  }
  function patterns(o) {
    const random=stream(o.seed,1,1750),labels=stream(o.seed,1,1751);
    const ids=shuffle(Array.from({length:o.columns},(_,i)=>i),random),width=o.columns/2;
    const seen=new Set(),cues=[];
    for(let i=0;i<o.patterns;i++) {
      const old=i<o.patterns/2,features=[];
      let key;
      do {
        features.length=0;
        for(let k=0;k<4;k++) {
          let j;
          do j=ids[(old || k<o.overlap?0:width)+Math.floor(width*random())]; while(features.includes(j));
          features.push(j);
        }
        key=features.slice().sort((a,b)=>a-b).join(".");
      } while(seen.has(key));
      seen.add(key);
      cues.push({id:i,old,features:shuffle(features,random),label:Math.floor(labels()*4)});
    }
    return cues;
  }
  function present(branch,lib,cue,serial,pre) {
    const {o,zones}=branch,random=stream(o.seed,serial,1752);
    for(const j of cue.features) {
      const independent=Math.floor(4*random()),set=lib.packets[o.linked?cue.label:independent];
      const episode=set[Math.floor(random()*set.length)];
      const drives=episode.write.map(v=>Math.min(1,Math.max(0,(v-o.threshold)/.006)));
      if(branch.tracking) zones[j].episode=drives.map((v,i)=>v*episode.tags[i]);
      R.stimulate(zones[j],drives,episode.tags,episode.atp,episode.gtp);
      pre.atp+=episode.pre.atp; pre.converted+=episode.pre.converted; pre.hits+=episode.pre.hits;
      pre.packets++; pre.released+=lib.dose;
    }
  }
  // Fixed cue-completion readout: withhold one of four inputs, never
  // present a DA packet at recall, never use the target to break a tie.
  function observe(branch,cues) {
    const random=stream(branch.o.seed,0,1753);
    return cues.map(cue=>{
      const strengths=[0,0,0,0];
      for(const j of cue.features.slice(0,3)) for(const [lane,s] of branch.zones[j].sites.entries()) {
        const conductance=1+s.ampa/12;
        // Do not reveal a past cue through infinitesimal head-size tails.
        strengths[lane]+=s.alive?Math.round(110*conductance/(1+.1*conductance/s.head**2)):0;
      }
      const u=random(),max=Math.max(...strengths);
      const ties=[0,1,2,3].filter(i=>max===strengths[i]);
      return {guess:ties[Math.floor(u*ties.length)],strengths};
    });
  }
  function score(labels,guesses,seed) {
    const raw=A.information(labels,guesses),r=stream(seed,0,1754),nulls=labels.slice();
    let bias=0;
    for(let k=0;k<99;k++) bias+=A.information(shuffle(nulls,r),guesses)/99;
    const correct=labels.reduce((s,x,i)=>s+(guesses[i]===x),0);
    return {bits:raw-bias,raw,bias,correct,accuracy:correct/labels.length};
  }
  function read(branch,cues,pre,stage,first,trained) {
    const snap=R.snapshot(branch),obs=observe(branch,cues),n=cues.length/2;
    const labels=cues.map(x=>x.label),guesses=obs.map(x=>x.guess);
    const grades=score(labels,guesses,branch.o.seed);
    let old=0,recent=0,overwritten=0,still=0,nullStill=0;
    const counts=[0,0,0,0];
    for(const label of labels) counts[label]++;
    for(let i=0;i<cues.length;i++) {
      const ok=+(guesses[i]===labels[i]);
      if(i<n) {
        old+=ok;
        if(first?.[i]===labels[i] && !ok) overwritten++;
      } else recent+=ok;
      if(trained?.[i]===labels[i] && ok) still++;
      if(trained?.[i]===guesses[i]) nullStill+=counts[guesses[i]]/labels.length;
    }
    const row={stage,day:branch.time/R.steps,...snap,...grades,oldAccuracy:old/n,newAccuracy:recent/n,
      overwritten,still,nullStill,excessRetained:still-nullStill,packets:pre.packets,DA:pre.released,
      converted:pre.converted,preHits:pre.hits,preATP:pre.atp,
      activeEq:pre.atp+snap.eq-snap.basal,energy:pre.atp+snap.eq,damage:pre.hits+snap.hits};
    return {row,guesses,obs};
  }
  function background(branch,random) {
    const mode=branch.chased?branch.o.chaseNoise:"same";
    const expected=mode==="same"?branch.o.background:mode==="silent"?0:1;
    for(let i=0;i<expected;i++) {
      const pick=random(),z=branch.zones[Math.floor(random()*branch.zones.length)];
      const lane=Math.floor(random()*4),drives=[0,0,0,0],tags=[0,0,0,0];
      drives[lane]=.28*random(); tags[lane]=.5;
      if(pick<expected-i) R.stimulate(z,drives,tags,320,4);
    }
  }
  function budget(row) {
    const total=row.bits*row.patterns;
    const divide=x=>x>0?total/x:null;
    return {totalBits:total,perDA:divide(row.DA),perConverted:divide(row.converted),perATP:divide(row.atp+row.preATP),
      perEq:divide(row.energy),perActiveEq:divide(row.activeEq),perHit:divide(row.damage),perPreHit:divide(row.preHits),
      daPerCorrect:row.correct?row.DA/row.correct:null,daPerRetained:row.still?row.DA/row.still:null,
      daPerExcess:row.excessRetained>0?row.DA/row.excessRetained:null,
      convertedPerExcess:row.excessRetained>0?row.converted/row.excessRetained:null};
  }
  function run(job,p,lib,progress=()=>{},record=false) {
    const o=settings(job);
    if(o.bank!==lib.bank || o.seed!==lib.seed || o.dose!==lib.dose) throw Error("Mismatched pulse library");
    if(o.protocol==="capture") return capture(job,p,lib,progress);
    const branch=R.create(o,p,lib.basal,o.columns),pre={atp:0,hits:0,converted:0,packets:0,released:0};
    const cues=patterns(o),n=cues.length/2,history=[],noise=stream(o.seed,0,1755);
    const duration=o.patterns*o.passes+o.days*R.steps;
    let first,trained,last;
    function sample(stage) {
      last=read(branch,cues,pre,stage,first,trained);
      history.push(last.row);
    }
    function advance(cue,serial=branch.time) {
      if(cue) present(branch,lib,cue,serial,pre);
      background(branch,noise);
      R.tick(branch);
      if(branch.time%32===0) progress(branch.time/duration);
    }
    sample("Before");
    const deferred=[];
    for(const cohort of [0,1]) {
      const set=cues.slice(cohort*n,(cohort+1)*n);
      for(let pass=0;pass<o.passes;pass++) {
        const order=shuffle(set.slice(),stream(o.seed,cohort,1800+pass));
        for(const cue of order) {
          if(o.spread && pass===o.passes-1) {
            deferred.push({cue,serial:branch.time});
            advance(null);
          } else advance(!cohort || o.second?cue:null);
        }
        sample(`${cohort?"B":"A"}${pass+1}`);
      }
      if(!cohort) first=last.guesses;
    }
    trained=last.guesses;
    R.mark(branch);
    if(o.withdraw) branch.o={...o,initiation:0};
    const after=last.row;
    sample("Chase");
    let cursor=0;
    for(let day=1;day<=o.days;day++) {
      const refresh=shuffle(cues.slice(),stream(o.seed,day,1756));
      const interval=[Infinity,12,3][o.rehearse];
      for(let t=0;t<R.steps;t++) {
        const clock=(day-1)*R.steps+t;
        if(!o.spread) advance(o.rehearse && t%interval===0?refresh[(t/interval)%refresh.length]:null);
        else {
          while(cursor<deferred.length && Math.floor(cursor*R.steps*o.days/deferred.length)===clock) {
            const {cue,serial}=deferred[cursor++];
            present(branch,lib,cue,serial,pre);
          }
          advance(null);
        }
      }
      sample(`Day ${day}`);
    }
    const summary={arm:job.arm??"Custom",...o,...last.row,learned:after.correct,trainBits:after.bits,
      oldAtA:history[o.passes].oldAccuracy,oldAtB:after.oldAccuracy,newAtB:after.newAccuracy,
      firstPass:history[1].oldAccuracy,newFirst:history[o.passes+1].newAccuracy,overwrittenAtB:after.overwritten,
      additionalDA:last.row.DA-after.DA,lostSinceTrain:after.correct-last.row.still};
    for(let lane=0;lane<4;lane++) for(let j=0;j<4;j++)
      summary[`n${lane}${j}`]=cues.filter((c,i)=>c.label===lane && last.guesses[i]===j).length;
    Object.assign(summary,budget(summary));
    const probes=record?cues.map((cue,i)=>({cue:i+1,cohort:cue.old?"A":"B",inputs:cue.features.map(x=>x+1).join("/"),
      target:cue.label+1,afterA:first[i]+1,afterB:trained[i]+1,final:last.guesses[i]+1,
      ...Object.fromEntries(last.obs[i].strengths.map((v,j)=>[`lane${j+1}`,v]))})):[];
    progress(1);
    const sites=[];
    if(record) for(const z of branch.zones) {
      const m=branch.mitochondria[Math.floor(z.id/2)];
      const active=z.ribosomes.filter(r=>r.job);
      for(const s of z.sites) sites.push({zone:z.id+1,lane:s.id%4+1,alive:s.alive,ampa:s.ampa,
        labelledAMPA:s.old.ampa,atMark:s.reference,head:s.head,psd:s.psd,pkmz:s.zeta,apkc:s.iota,
        phosphorylated:s.alive?s.rings[0].p+s.rings[1].p:0,bound:s.alive?s.rings.filter(v=>v.bound).length:0,
        imported:s.imported,donated:s.donated,mito:m.id+1,near:z.near/branch.time,damage:m.damage,
        reserve:z.atp,spent:z.spent,hits:z.hits,nadph:z.nadph,ros:z.ros,load:z.load,transcripts:z.rna.length,
        busyRibosomes:active.length,chains:active.map(r=>`${r.id+1}:${r.job.t.gene}:${r.job.aa}`).join("|"),
        completed:z.translated,stalls:z.stalled});
    }
    return {summary,history,probes,sites};
  }

  function capture(job,p,lib,progress) {
    const o=settings(job),history=[],samples=128;
    const summary={arm:job.arm??"Custom",...o,samples};
    const times=[1,2,4,8,24];
    for(let rep=0;rep<samples;rep++) {
      const branch=R.create({...o,seed:(o.seed+rep*997)>>>0},p,lib.basal,2);
      const which=o.donor==="far"?1:0;
      for(let t=0;t<(o.lag+24)*6;t++) {
        if(t===0 && o.donor!=="none")
          R.stimulate(branch.zones[which],[1,0,0,0],[1,0,0,0],1800,40);
        if(t===o.lag*6)
          R.stimulate(branch.zones[0],[0,0,0,0],[0,1,2,3].map(j=>j>0 && j<=o.weak?.75:0),300*o.weak,0);
        R.tick(branch);
        const hour=(t+1)/6-o.lag;
        if(!times.includes(hour)) continue;
        const w=branch.zones[0].sites[1],strong=branch.zones[which].sites[0],snap=R.snapshot(branch);
        const row=history[times.indexOf(hour)]??={hour};
        const values={capture:+(w.captured>0),imports:w.imported,weakAMPA:w.ampa,weakPSD:w.psd,
          weakRetained:+(w.ampa>0),donorAMPA:strong.ampa,translated:snap.translated,energy:snap.eq,
          hits:snap.hits,stalls:snap.stalls,nearFraction:branch.zones[0].near/branch.time,
          donorLocal:branch.zones[which].translated,loss:snap.lost};
        for(const [k,v] of Object.entries(values)) row[k]=(row[k]??0)+v/samples;
      }
      if((rep+1)%16===0) progress((rep+1)/samples);
    }
    Object.assign(summary,history.at(-1),{capture4h:history[2].capture,weak4h:history[2].weakAMPA});
    return {summary,history,probes:[]};
  }
  return {settings,defaults,design,library,run,patterns,observe,score,present,background,shuffle};
}
const RenewalAssay=typeof module==="undefined"?makeRenewalAssay(RenewalBranch,MemoryAssay,MemoryPathways,TargetAssay,MolecularNoise.stream):
  makeRenewalAssay(require("./renewal-branch.js"),require("./memory-assay.js"),require("./memory-pathways.js"),
    require("./target-assay.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=RenewalAssay;
