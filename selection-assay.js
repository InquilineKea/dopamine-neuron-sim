"use strict";

function makeSelectionAssay(R,A,stream) {
  const groups=["practiced","quiet","changed","new"];
  const routes=["arc","homer","calc","ups","lysosome","prune"];
  const policies=["fixed","novelty","uncertainty","error","risk"];
  const defaults={seed:187,patterns:256,columns:256,bank:32,days:3,background:.1,supply:1,
    gate:"open",selectivity:.65,forgetting:"none",intensity:1,docking:"demand",tether:.8,
    replay:"none",slots:24,policy:"fixed",dose:600,linked:true,initialDose:600};
  const options={gate:["open","uniform","local","shuffled"],forgetting:["none",...routes,"all"],
    docking:["demand","tag","reverse"],replay:["none","random","priority","mismatch","small","full","reteach"],
    policy:[...policies,"yoked","riskYoke"],slots:[8,16,24,48],days:[1,3,7,14],dose:[0,300,600,900],initialDose:[0,600]};
  function settings(input={}) {
    const o=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,input[k]??v]));
    A.settings(o);
    for(const [k,list] of Object.entries(options)) if(!list.includes(o[k])) throw RangeError(`Invalid ${k}`);
    for(const [k,max] of Object.entries({selectivity:1,intensity:4,tether:3}))
      if(!Number.isFinite(o[k]) || o[k]<0 || o[k]>max) throw RangeError(`Invalid ${k}`);
    if(o.policy!=="fixed" && o.dose!==600) throw RangeError("Adaptive release uses 600 DA during acquisition.");
    return o;
  }
  function design(mode,input={}) {
    const job=(arm,edits={})=>({arm,...settings({...input,...edits})});
    const baseline=job("Reference"),local={gate:"local"},clear={...local,forgetting:"all"};
    const full={...clear,replay:"priority",docking:"tag",policy:"error",dose:600};
    switch(mode) {
      case "combined": return [baseline,job("Confidence",local),job("Selective clearance",clear),
        job("With priority replay",{...clear,replay:"priority"}),
        job("All five",full)];
      case "ablation": return [baseline,job("All five",full),job("No gate",{...full,gate:"open"}),
        job("No clearance",{...full,forgetting:"none"}),job("No replay",{...full,replay:"none"}),
        job("No tether",{...full,docking:"demand"}),job("Fixed packets",{...full,policy:"fixed"}),
        job("Random replay",{...full,replay:"random"}),job("Shuffled error budget",{...full,policy:"yoked"}),
        job("Risk packets",{...full,policy:"risk"}),job("Shuffled risk budget",{...full,policy:"riskYoke"})];
      case "gate": return [job("Open",{gate:"open"}),job("Uniform",{gate:"uniform"}),
        job("Confidence",local),job("Rotated tags",{gate:"shuffled"})];
      case "forget": return ["none",...routes,"all"].map((forgetting,i)=>
        job(["No removal","Arc","Homer1a","Calcineurin","Proteasome","Autophagy","Complement","All routes"][i],{forgetting}));
      case "sleep": return options.replay.map((replay,i)=>
        job(["No replay","Random","Priority","Mismatched","Priority + 300","Priority + 600","Retaught"][i],{replay}));
      case "power": return [job("Demand",{docking:"demand"}),job("Tag tether",{docking:"tag"}),
        job("Opposite tether",{docking:"reverse"})];
      case "release": return [job("Fixed 300",{dose:300,policy:"fixed"}),job("Fixed 600",{dose:600,policy:"fixed"}),
        job("Fixed 900",{dose:900,policy:"fixed"}),...policies.slice(1).map((policy,i)=>
          job(["Novelty","Uncertainty","Prediction error","At risk"][i],{policy,dose:600})),
        job("Shuffled error budget",{policy:"yoked",dose:600}),job("Shuffled risk budget",{policy:"riskYoke",dose:600})];
      case "controls": return [baseline,job("Unlinked",{linked:false,policy:"fixed",replay:"none"}),
        job("No DA after switch",{dose:0,policy:"fixed",replay:"none"}),
        job("No DA throughout",{initialDose:0,dose:0,policy:"fixed",replay:"none"})];
      case "custom": return [job("Custom")];
      default: throw RangeError("Unknown selection experiment");
    }
  }
  function task(o) {
    const r=stream(o.seed,0,1901),n=o.patterns/4;
    const cues=A.shuffle(A.patterns({...o,overlap:2}),r).map(({features,label},i)=>{
      const group=groups[Math.floor(i/n)];
      return {features,group,original:label,target:group==="changed"?(label+1+Math.floor(3*r()))%4:label};
    });
    const passes=[0,1,2,3].map(pass=>A.shuffle(cues.map((c,i)=>i)
      .filter(i=>cues[i].group!==(pass<2?"new":"quiet")),stream(o.seed,pass,1902)));
    return {cues,passes};
  }

  // Controller sees the complete cortical cue during experience. It never
  // uses the three-input test probe or the identity of its correct answer.
  function prediction(branch,features,tie=0) {
    const lanes=[0,0,0,0];
    for(const id of features) for(const [j,s] of branch.zones[id].sites.entries())
      if(s.alive) lanes[j]+=s.ampa;
    const order=[0,1,2,3].sort((a,b)=>lanes[b]-lanes[a]);
    const best=lanes[order[0]],gap=best-lanes[order[1]];
    const probability=1/lanes.reduce((v,x)=>v+Math.exp((x-best)/6),0);
    const ties=order.filter(j=>lanes[j]===best);
    return {winner:ties[Math.floor(tie*ties.length)],margin:gap/(gap+8),probability};
  }
  function risk(trace,p) {
    return 1-p.margin+Math.max(0,trace.peak-p.margin);
  }
  function dose(policy,p,trace,outcome,fixed) {
    const tier=v=>v<.35?300:v<.65?600:900;
    switch(policy) {
      case "fixed": return fixed;
      case "novelty": return tier(1/(1+trace.visits));
      case "uncertainty": return tier(1-p.margin);
      case "error": return tier(Math.abs(outcome-p.probability));
      case "risk": return !trace.visits || risk(trace,p)>.7?600:0;
      default: throw Error("Missing packet policy");
    }
  }
  function rank(branch,traces,night,random) {
    const order=A.shuffle(traces.filter(t=>t.visits),stream(branch.o.seed,night,1903));
    for(const t of order) {
      const p=prediction(branch,t.features);
      t.priority=risk(t,p);
      t.peak=Math.max(t.peak,p.margin);
    }
    if(!random) order.sort((a,b)=>b.priority-a.priority);
    return order.slice(0,branch.o.slots);
  }
  function replay(branch,features,vector) {
    // A cortical cue reactivates all four zones. The lane-specific bias
    // comes from a noisy episodic trace, never the training address.
    const drives=vector.map(x=>.42*x),tags=vector.map(x=>.1+.75*x);
    for(const id of features) R.stimulate(branch.zones[id],drives,tags,480,12);
  }
  function packetSizes(o) {
    const doses=new Set(o.policy==="fixed"?[o.dose]:["risk","riskYoke"].includes(o.policy)?[0,600]:[300,600,900]);
    doses.add(o.initialDose);
    if(o.replay==="small") doses.add(300);
    if(["full","reteach"].includes(o.replay)) doses.add(600);
    return [...doses];
  }
  function run(job,input,cache=new Map(),progress=()=>{},record=false) {
    const o=settings(job),{cues,passes}=task(o),n=o.patterns/4;
    const biochemical=A.settings({...o,dose:600});
    const libs=new Map(),needed=packetSizes(o);
    for(const [i,d] of needed.entries()) {
      const key=`${o.seed}/${o.bank}/${d}`;
      if(!cache.has(key)) cache.set(key,A.library({...biochemical,dose:d},input,v=>progress(.35*(i+v)/needed.length)));
      libs.set(d,cache.get(key));
    }
    const branch=R.create({...biochemical,...o},input.p,libs.get(o.initialDose).basal,o.columns);
    R.track(branch);
    const pre={atp:0,hits:0,converted:0,packets:0,released:0},noise=stream(o.seed,0,1904);
    const traces=cues.map(({features},id)=>({id,features,visits:0,peak:0,vector:[0,0,0,0],replays:0}));
    const history=[],events=[],doses=[],acquisition=[],firstUpdate=[],probeCount=passes[0].length;
    const daysPerPass=Math.ceil(probeCount/96),totalDays=4*daysPerPass+o.days;
    const ledger={awakeDA:0,sleepDA:0,replays:0,awake:0,skips:0,small:0,medium:0,large:0};
    const counterKey=JSON.stringify({...o,policy:o.policy==="riskYoke"?"risk":o.policy==="yoked"?"error":o.policy});
    let schedule;
    if(o.policy==="yoked" || o.policy==="riskYoke") {
      const original=cache.get(counterKey);
      if(!original) throw Error("Missing paired release schedule");
      schedule=[0,1].flatMap(i=>A.shuffle(original.slice(i*probeCount,(i+1)*probeCount),stream(o.seed,i,1905)));
    }
    function advance() {
      A.background(branch,noise); R.tick(branch);
      if(branch.time%32===0) progress(.35+.65*branch.time/(R.steps*totalDays));
    }
    function packet(features,address,d) {
      A.present(branch,libs.get(d),{features,label:address},branch.time,pre);
    }
    function experience(id) {
      const t=traces[id],c=cues[id],p=prediction(branch,t.features,stream(o.seed,branch.time,1906)());
      const address=branch.chased?c.target:c.original;
      // Only a binary reward crosses into the surprise controller.
      const reward=+(address===p.winner);
      const d=!branch.chased?o.initialDose:schedule?schedule[doses.length]:dose(o.policy,p,t,reward,o.dose);
      if(branch.chased) doses.push(d);
      packet(t.features,address,d);
      ledger.awake++; ledger.awakeDA+=4*d;
      ledger[["skips","small","medium","large"][d/300]]++;
      advance();
      for(let j=0;j<4;j++) {
        let activity=0;
        for(const k of t.features) {
          const s=branch.zones[k].sites[j];
          if(s.alive) activity+=s.lastPair/4;
        }
        t.vector[j]=Math.min(1,.55*t.vector[j]+activity);
      }
      if(record) events.push({tick:branch.time,cue:id+1,kind:"wake",DA:4*d,margin:p.margin,
        priority:risk(t,p),reward,probability:p.probability,source:null});
      t.peak=Math.max(t.peak,p.margin);
      t.visits++;
    }
    function sleep(night) {
      branch.sleep=true;
      const active=branch.chased && o.replay!=="none";
      const order=active?rank(branch,traces,night,o.replay==="random"):[];
      for(let i=0;i<48;i++) {
        const j=Math.floor(i*order.length/48);
        if(!order.length || i!==Math.ceil(j*48/order.length)) { advance(); continue; }
        const t=order[j],source=order[o.replay==="mismatch"?(j+1)%order.length:j];
        const d=o.replay==="small"?300:["full","reteach"].includes(o.replay)?600:0;
        const ties=[0,1,2,3].filter(k=>source.vector[k]===Math.max(...source.vector));
        const lane=ties[Math.floor(stream(o.seed,branch.time,1907)()*ties.length)];
        // Supervised re-teaching is a separate comparator, not sleep replay.
        if(o.replay==="reteach") packet(t.features,cues[t.id].target,d);
        else {
          replay(branch,t.features,source.vector);
          if(d) packet(t.features,lane,d);
        }
        t.replays++; ledger.replays++; ledger.sleepDA+=4*d;
        advance();
        if(record) events.push({tick:branch.time,cue:t.id+1,kind:o.replay==="reteach"?"reteach":"sleep",
          DA:4*d,margin:null,priority:t.priority,reward:null,probability:null,source:o.replay==="reteach"?null:source.id+1});
      }
      branch.sleep=false;
    }
    function sample(stage) {
      const snap=R.snapshot(branch),obs=A.observe(branch,cues),guesses=obs.map(x=>x.guess);
      const labels=cues.map(c=>c.target),score=A.score(labels,guesses,o.seed);
      const correct={},sum=(k)=>cues.reduce((v,c,i)=>v+ +(c.group===k && guesses[i]===c.target),0);
      for(const group of groups) correct[group]=sum(group)/n;
      const obsolete=cues.reduce((v,c,i)=>v+ +(c.group==="changed" && guesses[i]===c.original),0)/n;
      const energy=pre.atp+snap.eq,damage=pre.hits+snap.hits,bits=score.bits*o.patterns;
      const ratio=x=>x>0?bits/x:null;
      const row={stage,day:branch.time/R.steps,...correct,obsolete,...score,...ledger,
        DA:pre.released,converted:pre.converted,preHits:pre.hits,preATP:pre.atp,damage,
        ATP:pre.atp+snap.atp,GTP:snap.gtp,AMP:snap.amp,energy,activeEq:energy-snap.basal,
        bitsPerDA:ratio(pre.released),bitsPerConverted:ratio(pre.converted),bitsPerATP:ratio(pre.atp+snap.atp),
        bitsPerEq:ratio(energy),bitsPerActive:ratio(energy-snap.basal),bitsPerDamage:ratio(damage),
        tagProximity:snap.tagHours?snap.taggedNear/snap.tagHours:null,recycled:snap.released-snap.reused,
        error:snap.error};
      for(const k of ["saturated","translated","incorporated","ampa","old","marked","survival","production","hits",
        "translation","kinases","traffic","repair","stalls","lost","moves","unfunded","mitoDamage","nadph",
        "tagHours","arcEvents","homerEvents","calcEvents","upsEvents","lysEvents","pruneEvents",
        "policyEq","forgetEq","dockEq","endocytosed","delivered","reused","removedAMPA"]) row[k]=snap[k];
      if(row.DA!==row.awakeDA+row.sleepDA) throw Error("Dose mismatch");
      history.push(row);
      return guesses;
    }
    let night=0,final;
    for(const [pass,order] of passes.entries()) {
      let cursor=0;
      for(let day=0;day<daysPerPass;day++) {
        for(let k=0;k<96;k++) {
          if(96*day+k===Math.floor(cursor*96*daysPerPass/order.length)) experience(order[cursor++]);
          else advance();
        }
        sleep(night++);
      }
      if(pass===1) R.mark(branch);
      const guesses=sample(["First pass","Switch","Update 1","Update 2"][pass]);
      if(pass===1) acquisition.push(...guesses);
      if(pass===2) firstUpdate.push(...guesses);
    }
    for(let day=1;day<=o.days;day++) {
      for(let t=0;t<96;t++) advance();
      sleep(night++);
      final=sample(`Rest ${day}`);
    }
    if(o.policy==="error" || o.policy==="risk") cache.set(counterKey,doses);
    const atSwitch=history[1],last=history.at(-1);
    const summary={arm:job.arm??"Custom",...o,...last,initial:(atSwitch.practiced+atSwitch.quiet+atSwitch.obsolete)/3,
      switchGain:last.changed-last.obsolete,quietLoss:atSwitch.quiet-last.quiet,
      excessCorrect:last.correct-o.patterns/4,
      quietRetained:cues.filter((c,i)=>c.group==="quiet" && acquisition[i]===c.target && final[i]===c.target).length,
      corrected:cues.filter((c,i)=>c.group==="changed" && acquisition[i]===c.original && final[i]===c.target).length,
      firstChanged:history[2].changed,firstNew:history[2].new,postDA:last.DA-atSwitch.DA,
      postActive:last.activeEq-atSwitch.activeEq,postDamage:last.damage-atSwitch.damage};
    const probes=record?cues.map((c,i)=>({cue:i+1,group:c.group,inputs:c.features.map(v=>v+1).join("/"),
      original:c.group==="new"?null:c.original+1,current:c.target+1,atSwitch:acquisition[i]+1,
      firstUpdate:firstUpdate[i]+1,final:final[i]+1,replays:traces[i].replays})):[];
    const sites=[];
    if(record) for(const z of branch.zones) for(const s of z.sites) sites.push({zone:z.id+1,lane:s.id%4+1,
      alive:s.alive,ampa:s.ampa,atSwitch:s.reference,old:s.old.ampa,psd:s.psd,confidence:s.alive?s.confidence:0,
      evidence:s.evidence,repeat:s.repeat,cam:s.alive?s.cam:0,complement:s.complement,renew:s.alive?s.renew:0,
      captured:s.captured,recycle:z.recycle,near:z.near/branch.time,energy:z.spent});
    progress(1);
    return {summary,history,events,probes,sites};
  }
  return {defaults,options,settings,design,task,prediction,risk,dose,rank,replay,run};
}
const SelectionAssay=typeof module==="undefined"?makeSelectionAssay(RenewalBranch,RenewalAssay,MolecularNoise.stream):
  makeSelectionAssay(require("./renewal-branch.js"),require("./renewal-assay.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=SelectionAssay;
