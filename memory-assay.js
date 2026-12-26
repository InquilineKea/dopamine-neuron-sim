"use strict";

function makeMemoryAssay(A,F,P,S,stream) {
  const defaults={seed:187,trials:512,dose:300,bath:.0102,layout:"aligned",sharp:true,linked:true,
    grk:1,arrestin:1,endosome:0,split:true,ac1:1,ac5:1,pde10:1,pde4:1,feedback:2,
    darpp:1,pp2a:1,pp2b:1,akap:.9,neck:.5,delay:400,glutamate:true,stepMs:10,gain:60,
    translation:1,stabilize:0,lifetime:48,returnDA:true,th:1,clamp:"none",shufflePast:false};
  const ranges={grk:[0,3],arrestin:[0,3],endosome:[0,1],ac1:[0,3],ac5:[0,3],pde10:[.1,3],
    pde4:[0,3],feedback:[0,6],darpp:[0,2],pp2a:[.25,3],pp2b:[.25,3],akap:[0,1],neck:[0,30],
    gain:[1,300],translation:[0,1],stabilize:[0,1],lifetime:[4,96],th:[.25,3]};
  const labels=["30m","4h","24h"],outputs=["ampa","head","strength"];
  const early=["level","change","pka","write"];
  const metrics=[...early,...labels.flatMap(age=>outputs.map(k=>k+age))];
  // Compare complete keys: a suffix check for "4h" also matches "24h".
  const windowOf=key=>labels.findIndex(age=>outputs.some(k=>key===k+age));
  function settings(options={}) {
    const o=Object.fromEntries(Object.keys(defaults).map(k=>[k,options[k]??defaults[k]]));
    for(const [k,[lo,hi]] of Object.entries(ranges))
      if(!(Number.isFinite(o[k]) && o[k]>=lo && o[k]<=hi)) throw RangeError(`Invalid ${k}`);
    if(![5,10].includes(o.stepMs) || !Number.isInteger(o.delay) || o.delay<0 || o.delay>3000 ||
      !["none","receptor","pde","darpp","all"].includes(o.clamp) ||
      ![o.split,o.glutamate,o.returnDA,o.shufflePast].every(v=>typeof v==="boolean")) throw RangeError("Invalid memory protocol");
    A.settings(o);
    return o;
  }
  const fieldOptions=o=>A.settings({...o,profile:"D1",geometry:"sleeves"});
  function design(mode,options={}) {
    const o=settings(options);
    const arm=(name,edits={})=>({arm:name,...settings({...o,...edits})});
    const plain={grk:0,feedback:0,split:false};
    switch(mode) {
      case "compare": return [arm("Pooled",plain),arm("Adaptive"),arm("Twice DA",{...plain,dose:o.dose*2}),
        arm("Adaptive 2x",{dose:o.dose*2}),arm("Twice TH",{th:2})];
      case "retention": return [arm("Labile",{stabilize:0}),arm("25% stable",{stabilize:.25}),
        arm("50% stable",{stabilize:.5}),arm("All stable",{stabilize:1}),arm("No translation",{translation:0})];
      case "pathways": return [arm("Adaptive"),arm("No GRK",{grk:0}),arm("No arrestin",{arrestin:0}),
        arm("Endosomal",{endosome:.5}),arm("Pooled cAMP",{split:false}),arm("No feedback",{feedback:0}),
        arm("No DARPP",{darpp:0}),arm("No AKAP",{akap:0}),arm("Open neck",{neck:10})];
      case "enzymes": return [arm("Adaptive"),arm("No AC1",{ac1:0}),arm("No AC5",{ac5:0}),
        arm("Low PDE10A",{pde10:.25}),arm("No PDE4",{pde4:0}),
        arm("Slow PP2A",{pp2a:.25}),arm("Slow PP2B",{pp2b:.25})];
      case "clamp": return [arm("Dynamic",{clamp:"none"}),arm("Fixed D1",{clamp:"receptor"}),
        arm("Fixed PDE4",{clamp:"pde"}),arm("Fixed DARPP",{clamp:"darpp"}),arm("Fixed all",{clamp:"all"})];
      case "history": return [arm("Local past",{shufflePast:false}),arm("Shuffled past",{shufflePast:true})];
      case "controls": return [arm("Adaptive"),arm("Unlinked",{linked:false}),arm("No DA",{dose:0}),
        arm("No glutamate",{glutamate:false}),arm("DA late",{delay:3000}),arm("Broad",{sharp:false})];
      case "dose": return [150,300,600,900,1450].map(dose=>arm(`${dose} DA`,{dose}));
      case "single": return [arm("Custom")];
      default: throw RangeError("Unknown memory design");
    }
  }

  // One ATP molecule to AMP plus two GTP per residue. Report ATP molecules
  // and high-energy equivalents separately. Background is charged once.
  function budget(o,pre,acute,rate,total) {
    const elapsed=total.seconds-P.after/1000;
    const maintenance=4*(140000+o.darpp*16000+o.akap*12000+(o.split?8000:0)+
      o.grk*12000+o.arrestin*9000);
    const turnoverAA=Math.LN2*(maintenance*(total.seconds+P.before/1000)+300*total.stableTime)/(72*3600);
    const translationAA=300*total.made;
    const trafficATP=acute.trafficATP+12*total.traffic+4*total.remodel;
    const trafficGTP=acute.trafficGTP+total.traffic;
    const activeATP=pre.atp+acute.campATP+acute.phosphoATP+trafficATP+translationAA+20*total.lost;
    const activeGTP=acute.gProteinGTP+trafficGTP+2*translationAA;
    const upkeepATP=elapsed*(rate.campATP+rate.phosphoATP+rate.trafficATP)+turnoverAA;
    const upkeepGTP=elapsed*(rate.gProteinGTP+rate.trafficGTP)+2*turnoverAA;
    const atp=activeATP+upkeepATP,gtp=activeGTP+upkeepGTP;
    return {translationAA,turnoverAA,activeATP,activeGTP,upkeepATP,upkeepGTP,atp,gtp,
      equivalents:atp+gtp+translationAA+turnoverAA,activeEq:activeATP+activeGTP+translationAA};
  }

  function prepare(job,input) {
    const o=settings(job),field=fieldOptions(o),g=F.geometry(field);
    return {o,field,arm:job.arm??"Custom",g,prep:P.prepare(o,input,g),
      labels:A.targets(field),src:F.templates()[+!o.sharp],cost:A.costModel(o.dose,o.th)};
  }
  function expose(ctx,i) {
    const {o,g,field,src,labels}=ctx;
    const source=o.linked?labels[i]:Math.floor(stream(o.seed,i,23)()*4);
    return P.history({...field,stepMs:o.stepMs},g,src,i,source);
  }
  function decision(ctx,i,hist,inspect=false) {
    const {o,prep,cost}=ctx,{field,prior,counts}=hist;
    const pre=cost(field.uptake,o.returnDA?field.escaped:0);
    const {states,c,trace}=P.cascade(o,prep,counts,inspect,i);
    const row={decision:i+1,preATP:pre.atp,hits:pre.hits,converted:pre.converted,synthesized:pre.synthesized,
      captured:field.captured,escaped:field.escaped,...c};
    const epochs=states.map((s,j)=>P.retain(o,s,i,j));
    const levels=Array.from(field.response.slice(0,4),x=>x/F.end);
    const values={level:levels,change:levels.map((x,j)=>x-prior[j]),
      pka:states.map(s=>s.area),write:states.map(s=>s.write)};
    const costs=[];
    for(let h=0;h<labels.length;h++) {
      const snaps=epochs.map(e=>e[h]),total={seconds:P.horizons[h]};
      for(const key of ["made","lost","soluble","scaffold","stable","stableTime","traffic","remodel"])
        total[key]=snaps.reduce((a,e)=>a+e[key],0);
      for(const key of outputs) values[key+labels[h]]=snaps.map(e=>e[key]);
      costs.push({...total,...budget(o,pre,c,prep.baseline,total)});
    }
    // Only these four local observations enter each decoder. Use labels
    // afterwards for diagnostics, never to gate plasticity or set noise.
    const codes=metrics.map(k=>A.winner(values[k],0));
    const target=ctx.labels[i];
    const off=arr=>(arr[0]+arr[1]+arr[2]+arr[3]-arr[target])/3;
    row.basalPKA=states.reduce((a,s)=>a+s.basalPKA/4,0);
    row.tonic=states.reduce((a,s)=>a+s.tonic/4,0);
    row.peakPKA=states[target].peak;
    row.pkaOn=values.pka[target]; row.pkaOff=off(values.pka);
    row.writeOn=values.write[target]; row.writeOff=off(values.write);
    for(const [h,age] of labels.entries()) {
      const v=values["strength"+age];
      costs[h].targetStrength=v[target]; costs[h].neighborStrength=off(v);
    }
    return {row,costs,codes,values,epochs,trace,error:pre.error};
  }
  function accumulate(dest,obj,n) {
    for(const key in obj) dest[key]=(dest[key]??0)+obj[key]/n;
  }
  function start(job,input,record) {
    return {ctx:prepare(job,input),totals:{},budgets:labels.map(()=>({})),rows:record?[]:null,
      codes:metrics.map(()=>[]),maxError:0};
  }
  function collect(run,i,history) {
    const {ctx,rows,totals,budgets}=run,{o}=ctx;
    const {row,costs,codes,values,error}=decision(ctx,i,history);
    run.maxError=Math.max(run.maxError,error);
    const {decision:id,...stats}=row;
    accumulate(totals,stats,o.trials);
    for(let h=0;h<labels.length;h++) accumulate(budgets[h],costs[h],o.trials);
    codes.forEach((code,j)=>run.codes[j].push(code));
    if(rows) {
      row.target=ctx.labels[i]+1;
      row.split=i<o.trials/2?"train":"test";
      for(const key of metrics) values[key].forEach((v,j)=>row[`${key}_S${j+1}`]=v);
      for(const [h,age] of labels.entries()) for(const [k,v] of Object.entries(costs[h])) row[`${k}_${age}`]=v;
      rows.push(row);
    }
  }
  function finish(run) {
    const {ctx,totals,rows,budgets,codes,maxError}=run,{o}=ctx;
    const scores={};
    for(const [j,key] of metrics.entries()) {
      const {stats,matrix,predictions}=A.evaluate(ctx.labels,codes[j],o.seed);
      const h=windowOf(key);
      const b=budgets[h];
      scores[key]={...stats,matrix,perDA:o.dose?stats.bits/o.dose:null};
      if(b) Object.assign(scores[key],{perConsumed:stats.bits/totals.converted,perHit:stats.bits/totals.hits,
        perATP:stats.bits/b.atp,perGTP:stats.bits/b.gtp,perEq:stats.bits/b.equivalents,perActiveEq:stats.bits/b.activeEq});
      if(rows) for(const [i,row] of rows.entries())
        row[`${key}_guess`]=i<stats.testN?null:predictions[i-stats.testN]+1;
    }
    const summary={arm:ctx.arm,...o,...totals,maxError};
    return {summary,budgets,scores,rows};
  }
  // Reuse an entire molecular exposure across matched conditions. A batch
  // must not mix any settings which change those histories.
  function runBatch(jobs,input,progress=()=>{},record=false) {
    const group=jobs.map(job=>start(job,input,record)),first=group[0].ctx;
    for(const {ctx} of group) if(JSON.stringify(ctx.field)!==JSON.stringify(first.field) || ctx.o.stepMs!==first.o.stepMs)
      throw Error("Unmatched molecular histories");
    for(let i=0;i<first.o.trials;i++) {
      const history=expose(first,i);
      for(const run of group) collect(run,i,history);
      if(i%16===15) progress((i+1)/first.o.trials);
    }
    return group.map(finish);
  }
  function run(job,input,progress,record) { return runBatch([job],input,progress,record)[0]; }
  function replay(job,input,i) {
    const ctx=prepare(job,input);
    if(!Number.isInteger(i) || i<0 || i>=ctx.o.trials) throw RangeError("Invalid trial");
    return decision(ctx,i,expose(ctx,i),true);
  }
  function exportRows(result) {
    const {summary,scores,budgets}=result;
    return metrics.map(metric=>{
      const {matrix,...stats}=scores[metric],h=windowOf(metric);
      const row={...summary,metric};
      for(const k in budgets[0]) row[k]=h<0?null:budgets[h][k];
      for(const k in scores.strength24h) if(k!=="matrix") row[k]=stats[k]??null;
      matrix.forEach((r,i)=>r.forEach((v,j)=>row[`count${i+1}${j+1}`]=v));
      return row;
    });
  }
  return {defaults,settings,fieldOptions,design,prepare,expose,decision,run,runBatch,replay,exportRows,
    labels,metrics,outputs,budget,calcium:()=>S.replay()};
}
const MemoryAssay=typeof module==="undefined"?makeMemoryAssay(TargetAssay,TargetField,MemoryPathways,SpineAssay,MolecularNoise.stream):
  makeMemoryAssay(require("./target-assay.js"),require("./target-field.js"),require("./memory-pathways.js"),
    require("./spine-assay.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=MemoryAssay;
