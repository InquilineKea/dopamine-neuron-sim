"use strict";

const RenewalPanel=(()=>{
  const A=RenewalAssay;
  const el=k=>$(`renew-${k}`);
  const fmt=v=>v==null?"\u2014":String(+v.toPrecision(4));
  const pct=v=>v==null?"\u2014":v>0 && v<.001?`${fmt(100*v)}%`:`${(100*v).toFixed(1)}%`;
  const scale=(v,n)=>v==null?null:v*n;
  const colors=["#67e3b4","#ffb161","#83bafe"];
  const metrics={
    chase:["Label & recall",["survival","Label remaining"],["accuracy","Correct"],["saturated","AMPA \u2265 10"]],
    cohorts:["Old vs new cues",["oldAccuracy","Old cues"],["newAccuracy","New cues"]],
    info:["Bits per cue",["bits","Corrected"],["raw","Raw"],["bias","Shuffled"]],
    pattern:["AMPA pattern",["correlation","Correlation"],["survival","Label remaining"]],
    copies:["Resident copies",["total","All"],["old","Labelled"],["replacements","Unlabelled"]],
    stress:["Stress & supply",["nadph","NADPH"],["mitoDamage","Mito damage"],["ros","ROS"]],
    ledger:["Energy equivalents",["energy","Gross"],["activeEq","Active"]],
    neighbor:["Capture vs retention",["capture","Ever captured"],["weakRetained","AMPA present"]],
    protein:["Neighbor copies",["weakPSD","Weak PSD-95"],["weakAMPA","Weak AMPA"],["donorAMPA","Donor AMPA"]]
  };
  let factory,worker,jobs=[],results=[],current;
  function controls(group,rows) {
    for(const [key,title,options=[[true,"On"],[false,"Off"]]] of rows) {
      const label=document.createElement("label"),select=document.createElement("select");
      label.textContent=title;
      select.id=`renew-${key}`;
      for(const item of options) {
        const [value,name]=Array.isArray(item)?item:[item,item];
        select.add(new Option(name,value,false,value===A.defaults[key]));
      }
      label.append(select); $(group).append(label);
    }
  }
  function plan() {
    const mode=$("renewalDesign").value,capture=mode==="capture" || mode==="placement",values={};
    for(const [key,v] of Object.entries(A.defaults)) {
      const field=el(key);
      if(field) values[key]=typeof v==="boolean"?field.value==="true":typeof v==="number"?+field.value:field.value;
    }
    $("renewalLearning").hidden=capture;
    $("renewalDonor").hidden=!capture;
    el("disconnect").disabled=el("withdraw").disabled=capture || mode==="late";
    for(const key of ["patterns","days","dose"]) el(key).parentElement.hidden=capture;
    $("runRenewal").disabled=true;
    try {
      if(!el("seed").validity.valid) throw Error("Enter an integer seed from 0 to 4294967295.");
      jobs=A.design(mode,values);
    } catch(e) { $("renewalStatus").textContent=e.message; return; }
    $("runRenewal").disabled=false;
    $("runRenewal").textContent=`Run ${jobs.length}`;
    $("renewalPlan").textContent=jobs.map(j=>j.arm).join(" / ")+". Named conditions override their corresponding settings."+
      (mode==="late"?" Late conditions disconnect only the named recruitment signal after marking. Stop translation blocks new local initiation.":"")+
      (mode==="placement"?" The supply scale is fixed at 0.86 for this challenge.":"")+
      (mode==="spacing"?" Both schedules spend two passes of DA. Distributed runs defer the second pass until after marking.":"");
    $("renewalStatus").textContent=results.length?"Settings changed. Previous results are still available.":
      "Local worker. The live circuit stays paused.";
    if(results.length) return;
    $("renewalCaption").textContent=capture?"128 paired neighborhoods":"D1 / repeated learning";
    const steps=capture?[["01","Induce a strong spine or leave it unstimulated."],["02","Tag a weak neighbor without inducing its own translation."],
      ["03","Check for donor protein capture and anchored AMPA up to 24 hours later."]]:
      [["Train",`Learn ${values.patterns/2} associations, then a second set with shared inputs.`],
        ["Mark","Label the resident AMPA, PSD-95 and atypical PKC pools."],
        ["Recall","Hide one input per cue. Compare recall with the fraction of labels still present."]];
    $("renewalSteps").innerHTML=steps.map(([a,b])=>`<b>${a}</b><span>${b}</span>`).join("");
    $("renewalIntro").textContent=capture?
      "A nearby donor shares a local protein pool. A distant donor must send cargo between compartments.":
      mode==="late"?"Train identical patterns, then disconnect one signal at a time. Does recall depend on continued recruitment, or do the original proteins last long enough?":
      "Compare turnover alone with active renewal and test whether new learning displaces earlier associations.";
  }
  function numbers(id,entries) {
    $(id).innerHTML=entries.map(([name,v])=>`<div>${name}<b>${typeof v==="string"?v:fmt(v)}</b></div>`).join("");
  }
  function chart() {
    const {history,summary:s}=current,key=$("renewalMetric").value;
    const [title,...series]=metrics[key],ratio=["chase","cohorts","neighbor"].includes(key);
    const rows=["chase","pattern","copies"].includes(key)?history.filter(r=>r.replacements!=null):
      history.filter(r=>r.stage!=="Chase");
    const data=series.flatMap(([k])=>rows.map(r=>r[k])).filter(Number.isFinite);
    const min=Math.min(0,...data),max=ratio?1:Math.max(.01,...data);
    const x=i=>78+i*504/Math.max(1,rows.length-1),y=v=>156-134*(v-min)/(max-min);
    const parts=[];
    for(const v of [min,(min+max)/2,max]) parts.push(`<path stroke="#284556" d="M75 ${y(v)}H585"/>
      <text x="67" y="${y(v)+5}" text-anchor="end" fill="#a9bccc">${ratio?`${100*v}%`:+v.toPrecision(2)}</text>`);
    if(key==="cohorts" || key==="chase") parts.push(`<path d="M75 ${y(.25)}H585" stroke="#a3b6ca" stroke-dasharray="4 5"/>`);
    const indices=new Set([0,Math.floor((rows.length-1)/2),rows.length-1]);
    for(const i of indices) parts.push(`<text x="${x(i)}" y="184" text-anchor="middle" fill="#bfd0df">${rows[i].stage??rows[i].hour+" h"}</text>`);
    const legends=[];
    for(const [j,[k,name]] of series.entries()) {
      const points=[];
      legends.push(`<span style="color:${colors[j]}">${name}</span>`);
      function finish() {
        if(points.length>1) parts.push(`<polyline points="${points.join(" ")}" stroke="${colors[j]}" stroke-width="3" fill="none"/>`);
        points.length=0;
      }
      for(const [i,r] of rows.entries()) {
        if(!Number.isFinite(r[k])) { finish(); continue; }
        points.push(`${x(i)},${y(r[k])}`);
        parts.push(`<circle cx="${x(i)}" cy="${y(r[k])}" r="4" fill="${colors[j]}"><title>${r.stage??r.hour+" h"} / ${name}: ${ratio?pct(r[k]):fmt(r[k])}</title></circle>`);
      }
      finish();
    }
    $("renewalChart").innerHTML=`<div class="memory-key">${legends.join("")}</div>
      <svg viewBox="0 0 626 196" role="img" aria-label="${title} by observation"><g>${parts.join("")}</g></svg>`;
    $("renewalNote").textContent=(s.samples?"Time since the weak tag. ":key==="chase"?
      "Chase starts at marking. Blue shows the fraction of spines with at least 10 extra AMPA copies. ":
      key==="pattern"?"Correlation compares current AMPA counts with the marked pattern. A flat inventory has no correlation. ":
      "A and B are the first and second sets of cues. ")+
      "Points are spaced by observation, not elapsed time."+
      (key==="chase" || key==="cohorts"?" Dashed line: 25% chance.":"");
  }
  function compare() {
    const capture=!!current.summary.samples;
    const titles=capture?["Condition","Capture 4 h","AMPA+ 24 h","Weak AMPA","Donor AMPA"]:
      ["Condition","Bits / cue","Correct","Bits / 1k DA","Bits / 1M ATP","Bits / hit proxy"];
    $("renewalHead").innerHTML=titles.map(t=>`<th>${t}</th>`).join("");
    $("renewalRows").replaceChildren();
    for(const [i,result] of results.entries()) {
      const s=result.summary,row=$("renewalRows").insertRow(),button=document.createElement("button");
      button.textContent=s.arm; row.insertCell().append(button);
      row.onclick=()=>pick(i);
      row.classList.toggle("chosen",result===current);
      const values=capture?[pct(s.capture4h),pct(s.weakRetained),fmt(s.weakAMPA),fmt(s.donorAMPA)]:
        [fmt(s.bits),pct(s.accuracy),fmt(scale(s.perDA,1000)),fmt(scale(s.perATP,1e6)),fmt(s.perHit)];
      for(const v of values) row.insertCell().textContent=v;
    }
    $("renewalCompareNote").textContent=capture?
      "Capture counts any product received by the first weak site. AMPA+ requires at least one extra AMPA still present. Copies are means at 24 h.":
      "Final recall. Ratios use cue count times corrected bits per cue, not joint memory capacity. DA here means released molecules. A single seed can give noisy or negative estimates.";
  }
  function local() {
    const zone=+$("renewalZone").value,sites=current.sites.slice((zone-1)*4,zone*4),a=sites[0];
    $("renewalSites").replaceChildren();
    for(const site of sites) {
      const row=$("renewalSites").insertRow();
      for(const v of [site.alive?`S${site.lane}`:"Lost",site.atMark,site.ampa,site.labelledAMPA,site.psd,site.pkmz,
        site.apkc,site.phosphorylated,site.bound]) row.insertCell().textContent=v;
    }
    $("renewalLocal").textContent=`Mitochondrion ${a.mito} nearby ${pct(a.near)} of the time. ${fmt(a.reserve)} energy equivalents in reserve. `+
      `${a.transcripts} local transcripts, ${a.busyRibosomes} occupied ribosomes, ${a.completed} products completed. `+
      (a.chains?`Ribosome : product : residues = ${a.chains.split("|").join(" / ")}. `:"")+
      `${fmt(a.nadph)} NADPH reserve, ${fmt(a.ros)} oxidative stress.`;
  }
  function cue() {
    const slider=$("renewalCue"),q=current.probes[+slider.value-1];
    slider.style.setProperty("--progress",`${100*(q.cue-1)/(slider.max-1)}%`);
    $("renewalCueLabel").textContent=`${q.cohort} / ${q.cue} of ${slider.max}`;
    $("renewalGuess").textContent=`Answer S${q.target}. After set A: S${q.afterA}. After B: S${q.afterB}. Final: S${q.final}. `+
      "Bars show summed relative current across the three visible inputs.";
    const values=[q.lane1,q.lane2,q.lane3,q.lane4];
    $("renewalLanes").innerHTML=values.map((v,j)=>`<div class="row"><span>S${j+1}</span>
      <div><i style="width:${v*100/Math.max(1,...values)}%;background:${j+1===q.target?colors[0]:colors[2]}"></i></div>
      <b>${(v/100).toFixed(2)}</b></div>`).join("");
    $("renewalZone").replaceChildren();
    q.inputs.split("/").forEach((id,j)=>$("renewalZone").add(new Option(`Zone ${id} / ${j===3?"withheld":"visible"}`,id)));
    local();
  }
  function pick(i) {
    current=results[i];
    const s=current.summary,capture=!!s.samples;
    $("renewalPick").value=i;
    $("renewalCaption").textContent=capture?`${s.samples} neighborhoods`:`${s.patterns} cues / ${s.day.toFixed(1)} days`;
    $("renewalInspector").hidden=capture;
    $("renewalBudgetTitle").textContent=capture?"Neighborhood at 24 hours":"Cumulative costs";
    numbers("renewalStats",capture?[["Capture by 4 h",pct(s.capture4h)],["AMPA+ at 24 h",pct(s.weakRetained)],["Mean imports",s.imports]]:
      [["Final recall",pct(s.accuracy)],["Label left",pct(s.survival)],["AMPA correlation",s.correlation]]);
    numbers("renewalBudget",capture?[["Extra weak AMPA",s.weakAMPA],["Extra donor AMPA",s.donorAMPA],["Products made",s.translated],
      ["Donor zone products",s.donorLocal],["Energy equivalents",s.energy],["Mito nearby",pct(s.nearFraction)],
      ["Expected local hits",s.hits],["Unfunded requests",s.stalls]]:
      [["Summed cue bits",s.totalBits],["DA released",s.DA],["DA converted",s.converted],["DA after marking",s.additionalDA],
        ["ATP molecules",s.preATP+s.atp],["GTP molecules",s.gtp],["Terminal hits",s.preHits],["Local hit proxy",s.hits],
        ["Bits / terminal hit",s.perPreHit],["Bits / combined proxy",s.perHit],
        ["Bits / converted DA",s.perConverted],["Bits / 1M active ATP-eq",scale(s.perActiveEq,1e6)],
        ["Correct twice",s.still],["Shuffle expectation",s.nullStill],["DA / excess retained",s.daPerExcess],
        ["Converted / excess retained",s.convertedPerExcess]]);
    if(!capture) {
      numbers("renewalLedger",[["Terminal ATP",s.preATP],["Basal ATP-eq",s.basal],["Signaling ATP-eq",s.signaling],
        ["Translation ATP-eq",s.translation],["Trafficking ATP-eq",s.traffic],["Kinase ATP-eq",s.kinases],
        ["Repair ATP-eq",s.repair],["Unfunded ATP-eq",s.unfunded],["Products made",s.translated],
        ["Imported copies",s.imported],["Mito moves",s.moves],["Mito damage",s.mitoDamage],["NADPH reserve",s.nadph],
        ["Lost spines",s.lost],["Marked copies",s.marked],["Original copies left",s.old],
        ["New residents",s.replacements],["Energy residual",s.error]]);
      $("renewalCue").max=s.patterns;
      cue();
    }
    chart(); compare();
  }
  function stop(message) {
    worker?.terminate(); worker=null;
    DefensePanel.lockTabs(false);
    $("renewalFields").disabled=$("resetRenewal").disabled=false;
    $("renewalProgress").hidden=true;
    $("runRenewal").textContent=`Run ${jobs.length}`;
    $("renewalStatus").textContent=message;
  }
  function close() {
    if(worker) stop(`Stopped. ${results.length} completed.`);
  }
  function run() {
    if(worker) return close();
    plan();
    if($("runRenewal").disabled) return;
    results=[]; current=null;
    $("renewalPick").replaceChildren();
    $("renewalMetric").replaceChildren();
    const keys=jobs[0].protocol==="capture"?["neighbor","protein"]:["chase","cohorts","info","pattern","copies","stress","ledger"];
    for(const k of keys) $("renewalMetric").add(new Option(metrics[k][0],k));
    $("renewalCue").value=1;
    $("renewalFields").disabled=$("resetRenewal").disabled=$("saveRenewal").disabled=true;
    $("renewalResults").hidden=true;
    $("renewalSetup").hidden=$("renewalProgress").hidden=false;
    $("renewalProgress").value=0;
    $("runRenewal").textContent="Stop";
    DefensePanel.lockTabs(true);
    try {
      const active=worker=factory();
      function next() {
        const job=jobs[results.length];
        if(!job) return stop(`${results.length} complete / ${current.synthetic?"generated":"local"} calcium replay. Live circuit unchanged.`);
        $("renewalStatus").textContent=`${results.length+1} / ${jobs.length} / ${job.arm}`;
        const init=results.length?{}:{cells:CellTraces,nigra:NigraTrace,path:{rates:PathwayData.rates,initial:PathwayData.initial}};
        active.postMessage({renewal:true,job,...init});
      }
      active.onerror=e=>{ if(worker===active) stop(e.message||"Worker unavailable."); };
      active.onmessage=({data})=>{
        if(worker!==active) return;
        if(data.error) return stop(data.error);
        if(data.progress!=null) { $("renewalProgress").value=(results.length+data.progress)/jobs.length; return; }
        results.push(data);
        $("renewalSetup").hidden=true;
        $("renewalResults").hidden=$("saveRenewal").disabled=false;
        $("renewalPick").add(new Option(data.summary.arm,results.length-1));
        if(results.length===1) pick(0); else compare();
        next();
      };
      next();
    } catch(e) { stop(e.message); }
  }
  function initialize(create) {
    factory=create;
    const gain=[0,.5,1,2];
    controls("renewalBasic",[["patterns","Associations",[32,128,256]],["dose","DA / zone",[0,300,600,900,1450]],
      ["days","Chase days",[1,3,5,7,14,30]]]);
    controls("renewalLearning",[["passes","Passes per set",[1,2,3]],["overlap","Shared input pool (of 4)",[0,1,2,3,4]],
      ["columns","Dendritic zones",[128,256,512]],["background","Noise events / 10 min",[0,.1,.5,1,2]],
      ["chaseNoise","Noise after marking",["same","silent","busy"]],["rehearse","Refresh cues / day",[[0,0],[1,12],[2,48]]],
      ["remodel","Spine remodeling"],["linked","Addressed DA"],["second","Train second set"],
      ["threshold","Induction threshold",[.003,.007,.009,.011]],["tagFloor","Residual tag",[0,.05,.5,1]],
      ["bank","Background histories per source",[32,96,192]]]);
    controls("renewalLoops",[["camkii","CaMKII rings"],["auto","Autophosphorylation",gain],
      ["exchange","Subunit exchange / h",[0,.5,1,3]],["inter","Inter-complex gain",gain],
      ["gluN2B","GluN2B binding"],["scaffold","PSD-95 templating",gain],["zeta","PKM\u03b6"],
      ["iota","Alternative atypical PKC"],["feedback","AMPA feedback",gain],["cooperative","Cooperative renewal"],
      ["disconnect","Disconnect after marking",["none","all","camkii","apkc","psd","ampa"]]]);
    controls("renewalProtein",[["life","PSD mean life (h)",[2,6,12,24,48,96]],["ribosomes","Ribosomes / zone",[0,1,2,3,6,12]],
      ["mrna","mRNA slots / zone",[0,1,3,6,12]],["initiation","Initiation probability",[0,.2,.45,.8,1]],
      ["elongation","Residues / step",[75,150,300]],["share","Share products"],["transport","Cargo hop probability",[0,.04,.2,.5]],
      ["withdraw","Stop initiation after marking"]]);
    controls("renewalPower",[["position","Mito position",["near","far","mobile"]],["motors","Motor rate",[0,.3,.7,1,2]],
      ["buffer","Calcium buffering",gain],["oxphos","Complex V activity",[0,.15,.5,1,1.5]],
      ["supply","Supply scale",[0,.7,.86,1,1.5]],["age","Starting age index",[0,.1,.2,.35,.4,.75]],
      ["aging","Age index / day",[0,.005,.01,.04]],["stress","Oxidative load",[0,.5,1,2,3]],
      ["proteostasis","Protein clearance",[0,.3,.7,1,1.5]]]);
    controls("renewalDonor",[["lag","Weak tag delay (h)",[0,1,2,4,8,24]]]);
    $("openRenewal").onclick=()=>DefensePanel.open("renewal");
    $("renewalFields").oninput=plan;
    $("runRenewal").onclick=run;
    $("renewalPick").onchange=e=>pick(+e.target.value);
    $("renewalMetric").onchange=chart;
    $("renewalCue").oninput=cue;
    $("renewalZone").onchange=local;
    $("resetRenewal").onclick=()=>{
      $("renewalDesign").selectedIndex=0;
      for(const [k,v] of Object.entries(A.defaults)) if(el(k)) el(k).value=v;
      plan();
    };
    const csv=(name,rows)=>downloadCSV(DefenseAssay.csv(rows),`Striatum-renewal-${name}.csv`);
    $("saveRenewal").onclick=()=>csv("conditions",results.map(r=>({...r.summary,synthetic:r.synthetic})));
    for(const [id,key] of [["Time","history"],["Probes","probes"],["Sites","sites"]])
      $(`saveRenewal${id}`).onclick=()=>{
        const meta={arm:current.summary.arm,...A.settings(current.summary),synthetic:current.synthetic};
        csv(key,current[key].map(v=>({...meta,...v})));
      };
    plan();
  }
  return {initialize,close};
})();
