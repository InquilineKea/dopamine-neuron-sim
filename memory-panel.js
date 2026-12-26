"use strict";

const MemoryPanel=(()=>{
  const M=MemoryAssay;
  const input=k=>$(`mem-${k}`);
  const fmt=x=>x==null?"\u2014":String(+x.toPrecision(4));
  const pct=x=>`${(100*x).toFixed(1)}%`;
  const ages=["30 min","4 hours","24 hours"];
  const colors=["#67e3b4","#ffb161","#83bafe","#f38f9b","#d7b5ff"];
  const signals={bound:"Occupied D1",coupling:"Coupled D1",grk:"Phosphorylated D1",arrestin:"Arrestin-bound",
    internal:"Internalized",ca:"Calcium drive",ac1:"Calcium priming",fast:"Local cAMP",slow:"Slow cAMP",
    pde4:"PDE4 feedback",pka:"PKA",t34:"DARPP Thr34",t75:"DARPP Thr75",pp1:"PP1",
    camk:"CaMKII",s831:"GluA1 Ser831",s845:"GluA1 Ser845",tag:"Protein tag",write:"Induction integral"};
  let factory,worker,jobs=[],results=[],current,age=2,calcium,ctx,trial;
  function controls(panel,items) {
    for(const [k,title,values] of items) {
      const label=document.createElement("label"),el=document.createElement("select");
      label.textContent=title; el.id=`mem-${k}`;
      for(const v of values) {
        const [value,name]=Array.isArray(v)?v:[v,v];
        el.add(new Option(name,value,value===M.defaults[k],value===M.defaults[k]));
      }
      label.append(el); $(panel).append(label);
    }
  }
  function progress(el) { el.style.setProperty("--progress",`${100*(el.value-el.min)/(el.max-el.min)}%`); }
  function plan() {
    const mode=$("memoryDesign").value,o={};
    for(const [k,v] of Object.entries(M.defaults)) {
      const el=input(k);
      o[k]=typeof v==="number"?+el.value:typeof v==="boolean"?el.value==="true":el.value;
    }
    input("dose").disabled=mode==="dose";
    input("stabilize").disabled=mode==="retention";
    input("shufflePast").disabled=mode==="history";
    input("clamp").disabled=mode==="clamp";
    input("th").disabled=mode==="compare";
    if(mode==="compare") o.th=1;
    $("memoryDose").textContent=mode==="dose"?"150 - 1450":o.dose;
    $("memoryDelay").textContent=o.delay+" ms";
    progress(input("delay")); progress(input("dose"));
    const valid=input("seed").validity.valid;
    $("runMemory").disabled=!valid;
    if(!valid) { $("memoryStatus").textContent="Enter a whole-number seed from 0 to 4294967295."; return; }
    jobs=M.design(mode,o);
    $("runMemory").textContent=`Run ${jobs.length}`;
    $("memoryPlan").textContent=`${jobs.map(j=>j.arm).join(" / ")}. `+
      (mode==="compare"?"Pooled removes GRK, PDE4 feedback and cAMP separation. TH is compared at 1x and 2x with a fixed dose. ":
        mode==="history"?"Only the four pre-pulse receptor histories trade places. The ideal benchmark still uses the true baseline. ":
        mode==="clamp"?"Fixed regulators stay at equilibrated activity, not zero. ":
        mode==="retention"?"The control uses the original two-hour mean scaffold lifetime. ":"")+
      "Named arms override the corresponding controls."+(mode!=="retention" && !o.stabilize?
        " At 24 h the short-lived scaffold is nearly gone. Try 50% long-lived to test a stabilization hypothesis.":"");
    $("memoryStatus").textContent=results.length?"Controls changed. The previous run is still displayed and exportable.":
      `${jobs.length*o.trials} decisions. Half train the decoder. Large sweeps may take minutes.`;
  }
  function numbers(el,entries) {
    $(el).innerHTML=entries.map(([name,value])=>`<div>${name}<b>${typeof value==="string"?value:fmt(value)}</b></div>`).join("");
  }
  function timeline(measure) {
    const rows=M.labels.map(h=>M.outputs.map(key=>current.scores[key+h].bits));
    const max=Math.max(.01,...rows.flat()),min=Math.min(0,...rows.flat());
    const xpos=x=>123+410*(x-min)/(max-min),zero=xpos(0);
    const parts=[];
    for(const [i,row] of rows.entries()) {
      const y=32+i*79;
      if(i===age) parts.push(`<rect x="0" y="${y-18}" width="624" height="75" rx="9" fill="#1a3544"/>`);
      parts.push(`<text x="14" y="${y+19}" fill="#d9e8f8">${ages[i]}</text>`);
      for(const [j,v] of row.entries()) {
        const x=xpos(v),top=y+j*18;
        parts.push(`<rect x="${Math.min(x,zero)}" y="${top-7}" height="10" rx="3" width="${Math.abs(x-zero)}"
          fill="${colors[j]}" opacity="${measure===M.outputs[j]?1:.46}"/><text x="612" y="${top+3}"
          fill="${colors[j]}" text-anchor="end">${v.toFixed(4)}</text>`);
      }
    }
    $("memoryTimeline").innerHTML=`<div class="memory-key">${["AMPA","Head","Strength"].map((s,j)=>
      `<span style="color:${colors[j]}">${s}</span>`).join("")}<span>bits</span></div>
      <svg role="img" aria-label="Information at three ages from AMPA, head and strength" viewBox="0 0 624 249">
      ${parts.join("")}<path d="M${zero} 10V245" stroke="#bdd3dc" stroke-opacity=".55"/></svg>`;
  }
  function view() {
    const {summary:r,scores,budgets}=current,b=budgets[age],measure=$("memoryReadout").value;
    const key=measure+M.labels[age],score=scores[key];
    $("memoryAge").textContent=`${ages[age]} / ${measure}`;
    $("memoryCaption").textContent=`${r.arm} / ${r.trials} decisions`;
    timeline(measure);
    for(const el of all("#memoryTimes button")) el.setAttribute("aria-pressed",+el.dataset.age===age);
    numbers("memoryStats",[["Corrected bits",score.bits],["Held-out accuracy",pct(score.accuracy)],["Test log bits",score.logBits]]);
    $("memoryInference").textContent=`${fmt(score.rawBits)} raw minus ${fmt(score.nullBits)} shuffled bits. `+
      `Permutation p = ${fmt(score.permutationP)}. `+(score.permutationP>.05?"Not distinguished from shuffled labels at 5%. ":"")+
      "Small negative estimates are consistent with noise.";
    $("memoryRows").replaceChildren();
    for(const [i,result] of results.entries()) {
      const tr=$("memoryRows").insertRow(),btn=document.createElement("button"),s=result.scores[key];
      btn.textContent=result.summary.arm;
      tr.insertCell().append(btn);
      tr.onclick=()=>pick(i);
      tr.classList.toggle("chosen",result===current);
      for(const text of [result.summary.dose,fmt(s.bits),pct(s.accuracy),fmt(s.perDA==null?null:1000*s.perDA),
        fmt(s.perConsumed),fmt(1e6*s.perATP),fmt(s.perHit)])
        tr.insertCell().textContent=text;
    }
    const names=["S1","S2","S3","S4"];
    $("memoryMatrix").innerHTML="<span></span>"+names.map(s=>`<span>${s}</span>`).join("")+
      score.matrix.map((row,i)=>`<span>${names[i]}</span>`+row.map(n=>
        `<b style="background:rgba(57,184,163,${.08+.67*n/(score.testN/4)})">${n}</b>`).join("")).join("");
    $("memorySignal").textContent=`100 ms occupancy: ${fmt(scores.level.bits)} bits. Ideal subtraction: ${fmt(scores.change.bits)}. `+
      `PKA: ${fmt(scores.pka.bits)}. Induction: ${fmt(scores.write.bits)}. Long-lived fraction: ${pct(r.stabilize)}.`;
    numbers("memoryBudget",[["DA converted",r.converted],["Bits / DA converted",score.perConsumed],
      ["Bits / million ATP",score.perATP*1e6],["Bits / million ATP-eq",score.perEq*1e6],
      ["Bits / million active ATP-eq",score.perActiveEq*1e6],["Expected hits",r.hits],["Bits / hit",score.perHit]]);
    numbers("memoryLedger",[["Escaped DA return",r.returnDA?"Full":"None"],["DA synthesized",r.synthesized],
      ["Bouton ATP",r.preATP],["cAMP ATP",r.campATP],
      ["Phosphorylation ATP",r.phosphoATP],["D1 traffic ATP",r.trafficATP],["G protein GTP",r.gProteinGTP],
      ["D1 traffic GTP",r.trafficGTP],["New residues",b.translationAA],["Turnover residues",b.turnoverAA],
      ["Active ATP",b.activeATP],["Active GTP",b.activeGTP],["Maintenance ATP",b.upkeepATP],
      ["Maintenance GTP",b.upkeepGTP],["Total ATP",b.atp],["Total GTP",b.gtp],["High-energy equivalents",b.equivalents]]);
    snapshots();
  }
  function snapshots() {
    const i=+$("memoryTrial").value-1,row=current.rows[i];
    const key=$("memoryReadout").value+M.labels[age],guess=row[key+"_guess"];
    $("memoryTrialLabel").textContent=`${i+1} / ${row.split}`;
    $("memoryTrialNote").textContent=`Intended S${row.target} / ${guess?"decoded S"+guess:"training only"} / ${ages[age]}. `+
      `Orange line: DA stimulus at 0 ms. Calcium ${current.summary.glutamate?"cue at -"+current.summary.delay+" ms":"off"}.`;
    $("memorySpines").replaceChildren();
    for(const [j,epochs] of trial.epochs.entries()) {
      const e=epochs[age],tr=$("memorySpines").insertRow();
      for(const text of [`S${j+1}`,e.ampa,fmt(e.head),fmt(e.strength),e.scaffold]) tr.insertCell().textContent=text;
      tr.classList.toggle("chosen",j===+$("memorySpine").value);
    }
  }
  function plot() {
    const key=$("memoryChannel").value,spine=+$("memorySpine").value;
    const traces=[0,1,2,3].map(j=>trial.trace.filter(t=>t.spine===j+1));
    const max=Math.max(1e-8,...trial.trace.map(t=>t[key]));
    const lines=traces.map((points,j)=>`<polyline points="${points.map(p=>
      `${(54+(p.ms+4000)*.092).toFixed(2)},${(161-140*p[key]/max).toFixed(2)}`).join(" ")}"
      stroke="${colors[j]}" stroke-width="${j===spine?2.4:1.4}" opacity="${j===spine?1:.45}" fill="none"/>`);
    const focus=lines.splice(spine,1);
    $("memoryTrace").innerHTML=`<div class="memory-key">${colors.slice(0,4).map((c,i)=>
      `<span style="color:${c}">S${i+1}</span>`).join("")}<span>max ${fmt(max)}</span></div>
      <svg role="img" aria-label="Spine traces for ${signals[key]}" viewBox="0 0 624 200">
      <path d="M54 21V161H606" fill="none" stroke="#4d7484"/><path d="M422 21V161" stroke="#ffb161" stroke-dasharray="4 4"/>
      ${lines.join("")}${focus[0]}<g fill="#bbd0de"><text x="20" y="188">-4 s</text>
      <text x="406" y="188">0 s</text><text x="566" y="188">2 s</text></g></svg>`;
    snapshots();
  }
  function inspect() {
    const i=+$("memoryTrial").value-1;
    progress($("memoryTrial"));
    trial=M.decision(ctx,i,M.expose(ctx,i),true);
    plot();
  }
  function pick(i) {
    current=results[i];
    $("memoryPick").value=i;
    ctx=M.prepare(current.summary,calcium);
    const slider=$("memoryTrial");
    slider.max=current.rows.length;
    if(+slider.value<1 || results.length===1) slider.value=current.rows.length/2+1;
    inspect();
    view();
  }
  function stop(message) {
    worker?.terminate(); worker=null;
    DefensePanel.lockTabs(false);
    $("memoryFields").disabled=$("resetMemory").disabled=false;
    $("memoryProgress").hidden=true;
    $("runMemory").textContent=`Run ${jobs.length}`;
    $("memoryStatus").textContent=message;
  }
  function close() {
    if(worker) stop(`Stopped. ${results.length} conditions completed.`);
  }
  function run() {
    if(worker) return close();
    plan();
    if($("runMemory").disabled) return;
    results=[]; current=ctx=trial=null;
    $("memoryPick").replaceChildren();
    $("memoryFields").disabled=$("resetMemory").disabled=$("saveMemory").disabled=true;
    $("memoryResults").hidden=$("memoryDetails").hidden=true;
    $("memorySetup").hidden=$("memoryProgress").hidden=false;
    $("memoryCaption").textContent="Four matched D1 spines";
    $("memoryProgress").value=0;
    $("runMemory").textContent="Stop";
    DefensePanel.lockTabs(true);
    try {
      const active=worker=factory();
      function next() {
        const job=jobs[results.length];
        if(!job) return stop(`${results.length} complete / ${calcium.synthetic?"generated":"local"} calcium replay. Live circuit unchanged.`);
        $("memoryStatus").textContent=`${results.length+1} / ${jobs.length} / ${job.arm}`;
        const init=results.length?{}:{cells:CellTraces,nigra:NigraTrace,path:{rates:PathwayData.rates,initial:PathwayData.initial}};
        active.postMessage({memory:true,job,...init});
      }
      active.onerror=e=>{ if(worker===active) stop(e.message||"Worker unavailable."); };
      active.onmessage=({data})=>{
        if(worker!==active) return;
        if(data.error) return stop(data.error);
        if(data.input) { calcium=data.input; return; }
        if(data.progress!=null) { $("memoryProgress").value=(results.length+data.progress)/jobs.length; return; }
        results.push(data);
        $("memorySetup").hidden=true;
        $("memoryResults").hidden=$("memoryDetails").hidden=$("saveMemory").disabled=false;
        $("memoryPick").add(new Option(data.summary.arm,results.length-1));
        if(results.length===1) pick(0); else view();
        next();
      };
      next();
    } catch(e) { stop(e.message); }
  }
  function initialize(create) {
    factory=create;
    const scale=[0,.25,.5,1,2],onOff=[[true,"On"],[false,"Off"]];
    controls("memoryReceptors",[["layout","D1 placement",["aligned","offset","cap","side","diffuse"]],
      ["grk","GRK activity",scale],["arrestin","Beta-arrestin",scale],["endosome","Endosomal coupling",[0,.5,1]],
      ["split","cAMP compartments",[[true,"Separate"],[false,"Pooled"]]],["ac1","AC1",scale],["ac5","AC5",scale],
      ["pde10","PDE10A",[.25,.5,1,2]],["pde4","PDE4",scale],["feedback","Slow PDE4 feedback",[0,1,2,5]]]);
    controls("memoryKinases",[["darpp","DARPP cycling",scale],["pp2a","PP2A",[.25,.5,1,2]],["pp2b","PP2B / calcineurin",[.25,.5,1,2]],
      ["akap","Locally anchored PKA",[0,.45,.9,1]],["neck","Neck exchange (/s)",[0,.5,2,10,30]],
      ["gain","Induction gain",[30,60,120]],["translation","Induced translation",[0,.5,1]]]);
    controls("memoryProtocol",[["sharp","Pulse",[[true,"Sharp"],[false,"Broad"]]],["glutamate","Glutamate",onOff],
      ["shufflePast","Permute pre-pulse histories",onOff],
      ["clamp","Fix at resting state",["none","receptor","pde","darpp","all"]],
      ["linked","Link source to target",onOff],["returnDA","Charge return of escaped DA",onOff],
      ["th","TH synthesis scale",[.5,1,2]],["stepMs","Biochemical step (ms)",[5,10]]]);
    for(const [k,name] of Object.entries(signals)) $("memoryChannel").add(new Option(name,k));
    $("memoryChannel").value="pka";
    $("openMemory").onclick=()=>DefensePanel.open("memory");
    $("memoryFields").oninput=plan;
    $("runMemory").onclick=run;
    $("memoryPick").onchange=e=>pick(+e.target.value);
    $("memoryReadout").onchange=view;
    for(const el of all("#memoryTimes button")) el.onclick=()=>{
      age=+el.dataset.age; view();
    };
    $("memoryChannel").onchange=$("memorySpine").onchange=plot;
    $("memoryTrial").oninput=inspect;
    $("resetMemory").onclick=()=>{
      $("memoryDesign").selectedIndex=0;
      for(const [k,v] of Object.entries(M.defaults)) input(k).value=v;
      plan();
    };
    const csv=(name,rows)=>downloadCSV(DefenseAssay.csv(rows),`Striatum-memory-${name}.csv`);
    $("saveMemory").onclick=()=>csv("results",results.flatMap(M.exportRows).map(r=>({...r,synthetic:calcium.synthetic})));
    const prefix=()=>({arm:current.summary.arm,...M.settings(current.summary),synthetic:calcium.synthetic});
    $("saveMemoryTrials").onclick=()=>{
      const meta=prefix();
      csv("trials",current.rows.map(r=>({...meta,...r})));
    };
    $("saveMemoryTrace").onclick=()=>{
      const meta={...prefix(),decision:+$("memoryTrial").value};
      csv("pathways",trial.trace.map(t=>({...meta,...t})));
    };
    plan();
  }
  return {initialize,close};
})();
