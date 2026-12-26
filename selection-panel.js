"use strict";

const SelectionPanel=(()=>{
  const S=SelectionAssay;
  const field=k=>$(`sel-${k}`);
  const fmt=v=>v==null?"\u2014":String(+v.toPrecision(4));
  const pct=v=>v==null?"\u2014":`${(v*100).toFixed(1)}%`;
  const scaled=(v,k)=>v==null?"\u2014":fmt(v*k);
  const names={
    gate:["Equal access","Uniform reduction","Local confidence","Rotated local tags"],
    forgetting:["None","Arc","Homer1a","Calcineurin","Proteasome","Autophagy","Complement","All six routes"],
    docking:["Demand","Tag tether","Opposite tether"],
    replay:["None","Random","Priority","Mismatched","Priority + 300 DA","Priority + 600 DA","Re-teach + 600 DA"],
    policy:["Fixed","Novelty","Uncertainty","Prediction error","At risk"]
  };
  const full=["gate","forgetting","replay","docking","policy","dose"];
  const variations={combined:full,ablation:full,gate:["gate"],
    forget:["forgetting"],sleep:["replay"],power:["docking"],release:["policy","dose"],
    controls:["policy","dose","replay"],custom:[]};
  const hints={combined:"Add a local confidence gate, all six routes to forgetting, then priority replay. The final arm also adds tag tethering and prediction-error release.",
    ablation:"Start with all five mechanisms. Remove one at a time, change replay or redistribute the same packet budget. Other processes can respond to each change.",
    gate:"Rotated tags reassign each spine its neighbor's confidence. The uniform condition assigns 0.5 to all spines.",
    forget:"Compare individual routes with all six together. Only complement pruning permanently removes a spine.",
    sleep:"Compare the same number of nightly reactivations. Priority favors uncertain or weakening responses. Re-teaching alone restores the true address.",
    power:"Try supply at 0.91 to limit local energy. Compare demand sensing with docking near strong tags or away from them.",
    release:"Shuffled controls move the same packets among cues in each update pass. Prediction error uses binary outcome feedback.",
    controls:"Compare the reference with independent release sites, no release after the switch, and no release throughout.",
    custom:"Set the gate, clearance, replay, mitochondrial allocation and packet policy independently."};
  let factory,worker,jobs=[],results=[],current;
  function controls(id,rows) {
    for(const [key,title,list=S.options[key]] of rows) {
      const label=document.createElement("label"),select=document.createElement("select");
      label.textContent=title;
      select.id=`sel-${key}`;
      for(const [i,value] of list.entries()) select.add(new Option(names[key]?.[i]??value,value));
      select.value=S.defaults[key]; label.append(select); $(id).append(label);
    }
  }
  function plan() {
    const mode=$("selectionMode").value,values={};
    for(const [k,v] of Object.entries(S.defaults)) if(field(k)) {
      const input=field(k);
      input.disabled=variations[mode].includes(k) || (k==="dose" && field("policy").value!=="fixed");
      if(!input.disabled) values[k]=typeof v==="number"?+input.value:input.value;
    }
    $("runSelection").disabled=true;
    try {
      if(!field("seed").validity.valid) throw Error("Choose a nonnegative integer seed.");
      jobs=S.design(mode,values);
    } catch(e) { $("selectionStatus").textContent=e.message; return; }
    $("runSelection").disabled=false;
    $("runSelection").textContent=`Run ${jobs.length}`;
    $("selectionStatus").textContent=results.length?"Settings changed. Displaying the previous run.":"Runs locally without changing the live circuit.";
    $("selectionPlan").textContent=hints[mode]+" Dimmed controls are set by the comparison.";
    if(!results.length) $("selectionCaption").textContent=`4 groups / ${values.patterns/4} cues each`;
  }
  function chart() {
    const key=$("selectionTrace").value,rows=current.history;
    const series={change:[["changed","Current answer"],["obsolete","Obsolete answer"]],
      cohorts:[["practiced","Practiced"],["quiet","Quiet"],["changed","Changed"],["new","New"]],
      sites:[["survival","Label left"],["saturated","AMPA >= 10"],["tagProximity","Tag proximity"]]}[key];
    const colors=["#69e3ac","#ffb161","#83bafe","#f3dd88"],parts=[],legends=[];
    const first=rows[0].day,last=rows.at(-1).day,x=r=>61+524*(r.day-first)/(last-first),y=v=>168-141*v;
    parts.push(`<rect x="${x(rows[1])}" y="27" width="${585-x(rows[1])}" height="141" fill="#25605933"/>
      <path d="M${x(rows[1])} 24V168" stroke="#97c7c2"/><text x="${x(rows[1])}" y="17" text-anchor="middle">Switch</text>`);
    for(const v of [0,.25,.5,.75,1]) parts.push(`<text x="51" y="${y(v)+5}" text-anchor="end">${100*v}%</text>
      <path d="M57 ${y(v)}H590" stroke="${v===.25 && key!=="sites"?"#a8bccc":"#294457"}" stroke-dasharray="4 4"/>`);
    for(const r of [rows[0],rows[3],rows.at(-1)]) parts.push(`<text x="${x(r)}" y="192" text-anchor="middle">Day ${r.day}</text>`);
    for(const [i,[k,title]] of series.entries()) {
      const points=rows.filter(r=>r[k]!=null);
      legends.push(`<span style="color:${colors[i]}">${title}</span>`);
      parts.push(`<polyline stroke="${colors[i]}" stroke-width="2.8" points="${points.map(r=>`${x(r)},${y(r[k])}`).join(" ")}" fill="none"/>`);
      for(const r of points) parts.push(`<circle cx="${x(r)}" cy="${y(r[k])}" r="4" fill="${colors[i]}"><title>${r.stage}: ${title} ${pct(r[k])}</title></circle>`);
    }
    $("selectionChart").innerHTML=`<div class="memory-key">${legends.join("")}</div>
      <svg viewBox="0 0 635 202" role="img" aria-label="Performance over simulated days"><g fill="#b7cedf">${parts.join("")}</g></svg>`;
    $("selectionNote").textContent=key==="sites"?"Proximity is the share of cumulative confidence beside a mitochondrion. Saturation counts sites with at least ten extra AMPA.":
      "Shaded time follows the reward switch. Scores use the final answers throughout. Chance is 25%.";
  }
  function compare() {
    const mode=$("selectionColumns").value;
    const [head,values,hint]={
      performance:[["Correct","Practiced","Quiet","Changed","New","Obsolete"],s=>
        [s.accuracy,s.practiced,s.quiet,s.changed,s.new,s.obsolete].map(pct),
        "Final recall by group. Obsolete counts the old answer on changed cues. Lower is better only for that column."],
      efficiency:[["Bits / cue","/ 1k DA","/ 1k converted","/ 1M ATP","/ 1M active eq","/ hit proxy"],s=>
        [fmt(s.bits),scaled(s.bitsPerDA,1e3),scaled(s.bitsPerConverted,1e3),scaled(s.bitsPerATP,1e6),
          scaled(s.bitsPerActive,1e6),fmt(s.bitsPerDamage)],
        "Ratios use cue count times shuffle-corrected bits, divided by each full-run cost. Negative estimates reflect sampling noise. Also check accuracy: a systematic error can carry information."],
      work:[["DA","Active eq","Hit proxy","Saturated","Pruned"],s=>
        [fmt(s.postDA),fmt(s.postActive),fmt(s.postDamage),pct(s.saturated),s.pruneEvents],
        "Cumulative cost after the switch, final saturation and complement-mediated losses. Active energy excludes basal upkeep."]
    }[mode];
    $("selectionHead").innerHTML=["Condition",...head].map(k=>`<th>${k}</th>`).join("");
    $("selectionRows").replaceChildren();
    for(const [i,result] of results.entries()) {
      const row=$("selectionRows").insertRow(),button=document.createElement("button");
      button.textContent=result.summary.arm;
      row.insertCell().append(button);
      row.onclick=()=>pick(i);
      row.classList.toggle("chosen",result===current);
      for(const value of values(result.summary)) row.insertCell().textContent=value;
    }
    $("selectionHelp").textContent=hint;
  }
  function ledger(id,items) {
    $(id).innerHTML=items.map(([k,v])=>`<div>${k}<b>${typeof v==="string"?v:fmt(v)}</b></div>`).join("");
  }
  function inspect() {
    const q=current.probes[+$("selectionCue").value-1],zoneIds=q.inputs.split("/").map(Number);
    const wake=current.events.filter(e=>e.cue===q.cue && e.kind==="wake");
    $("selectionAnswer").textContent=`Target ${q.original?`S${q.original} to `:""}S${q.current}. Recall at switch: S${q.atSwitch}; after one update: S${q.firstUpdate}; final: S${q.final}. `+
      `Wake packets per zone: ${wake.map(e=>e.DA/4).join(" / ")} DA. Night events: ${q.replays}.`;
    const cells=["Zone","S1","S2","S3","S4"].map(v=>`<span>${v}</span>`);
    for(const id of zoneIds) {
      cells.push(`<span>${id}</span>`);
      for(const s of current.sites.slice(4*(id-1),4*id))
        cells.push(`<b style="--tag:${.07+.7*s.confidence}" title="Zone ${id}, S${s.lane}: ${pct(s.confidence)} confidence; ${s.atSwitch} AMPA at switch">${s.alive?s.ampa:"Lost"}</b>`);
    }
    $("selectionGrid").innerHTML=cells.join("");
  }
  function group() {
    const select=$("selectionCue"),id=select.value;
    select.replaceChildren();
    for(const q of current.probes) if(q.group===$("selectionGroup").value)
      select.add(new Option(`${q.cue} / final S${q.final}`,q.cue,false,+id===q.cue));
    inspect();
  }
  function pick(i) {
    current=results[i];
    const s=current.summary;
    $("selectionPick").value=i;
    $("selectionCaption").textContent=`${s.patterns} cues / ${s.day} days`;
    ledger("selectionStats",[["Current recall",pct(s.accuracy)],["Quiet recall",pct(s.quiet)],["Obsolete",pct(s.obsolete)]]);
    ledger("selectionCosts",[["Bits per cue",s.bits],["Correct above chance",s.excessCorrect],
      ["Wake DA",s.awakeDA],["Night DA",s.sleepDA],["Converted DA",s.converted],["ATP",s.ATP],["GTP",s.GTP],
      ["Gross equivalents",s.energy],["Active equivalents",s.activeEq],["Terminal hits",s.preHits],["Local hit proxy",s.hits],
      ["Post-switch active eq",s.postActive],["Skipped wake packets",s.skips*4],["Night events",s.replays]]);
    ledger("selectionFlux",[["Arc uptake",s.arcEvents],["Homer1a uptake",s.homerEvents],["Calcineurin events",s.calcEvents],
      ["PSD lost to UPS",s.upsEvents],["Lysosomal AMPA loss",s.lysEvents],["Complement pruning",s.pruneEvents],
      ["AMPA reused",s.reused],["Local AMPA reserve",s.recycled],["Translation products",s.translated],["Clearance eq",s.forgetEq],
      ["Confidence eq",s.policyEq],["Tether eq",s.dockEq],["Mito moves",s.moves],["Tag proximity",pct(s.tagProximity)],
      ["Unfunded eq",s.unfunded],["Energy residual",s.error]]);
    compare(); chart(); group();
  }
  function stop(message) {
    worker?.terminate(); worker=null;
    DefensePanel.lockTabs(false);
    $("selectionFields").disabled=$("resetSelection").disabled=false;
    $("selectionProgress").hidden=true;
    $("runSelection").textContent=`Run ${jobs.length}`;
    $("selectionStatus").textContent=message;
  }
  function close() {
    if(worker) stop(`Stopped. ${results.length} completed.`);
  }
  function reset() {
    $("selectionMode").selectedIndex=0;
    for(const [k,v] of Object.entries(S.defaults)) if(field(k)) field(k).value=v;
    $("selectionTrace").selectedIndex=$("selectionGroup").selectedIndex=$("selectionColumns").selectedIndex=0;
    results=[]; current=null;
    $("selectionIntro").hidden=false;
    $("selectionResults").hidden=$("saveSelection").disabled=true;
    plan();
  }
  function run() {
    if(worker) return close();
    plan();
    if($("runSelection").disabled) return;
    results=[]; current=null;
    $("selectionPick").replaceChildren();
    $("selectionRows").replaceChildren();
    $("selectionFields").disabled=$("resetSelection").disabled=$("saveSelection").disabled=true;
    $("selectionResults").hidden=true;
    $("selectionIntro").hidden=$("selectionProgress").hidden=false;
    $("selectionProgress").value=0;
    $("runSelection").textContent="Stop";
    DefensePanel.lockTabs(true);
    try {
      const active=worker=factory();
      function next() {
        const job=jobs[results.length];
        if(!job) return stop(`${results.length} complete. ${current.synthetic?"Generated":"Local"} calcium replay. Live circuit unchanged.`);
        $("selectionStatus").textContent=`${results.length+1} / ${jobs.length} / ${job.arm}`;
        const init=results.length?{}:{cells:CellTraces,nigra:NigraTrace,path:{rates:PathwayData.rates,initial:PathwayData.initial}};
        active.postMessage({renewal:true,selection:true,job,...init});
      }
      active.onerror=e=>{ if(active===worker) stop(e.message||"Worker unavailable."); };
      active.onmessage=({data})=>{
        if(worker!==active) return;
        if(data.error) return stop(data.error);
        if(data.progress!=null) { $("selectionProgress").value=(results.length+data.progress)/jobs.length; return; }
        results.push(data);
        $("selectionIntro").hidden=true;
        $("selectionResults").hidden=$("saveSelection").disabled=false;
        $("selectionPick").add(new Option(data.summary.arm,results.length-1));
        if(results.length===1) pick(0); else compare();
        next();
      };
      next();
    } catch(e) { stop(e.message); }
  }
  function initialize(create) {
    factory=create;
    controls("selectionBasic",[["patterns","Cues",[32,128,256]],["days","Rest days"],["columns","Zones",[128,256,512]]]);
    controls("selectionMaintenance",[["gate","Access to renewal"],["selectivity","Gate strength",[0,.3,.65,.85,1]],
      ["forgetting","Active clearance"],["intensity","Clearance rate",[0,.5,1,2,4]]]);
    controls("selectionSleep",[["replay","Reactivation"],["slots","Slots per night"],["policy","Wake release",S.options.policy.slice(0,5)],
      ["dose","Fixed DA per zone after switch"]]);
    controls("selectionSupply",[["docking","Mitochondrial positioning"],["tether","Tether strength",[0,.4,.8,1.5,3]],
      ["supply","Supply scale",[.86,.91,1,1.25]],["background","Noise events per step",[0,.1,.5,1]],
      ["bank","Histories per address",[32,96,192]]]);
    $("openSelection").onclick=()=>DefensePanel.open("selection");
    $("selectionFields").oninput=plan;
    $("runSelection").onclick=run;
    $("resetSelection").onclick=reset;
    $("selectionPick").onchange=e=>pick(+e.target.value);
    $("selectionColumns").onchange=compare;
    $("selectionTrace").onchange=chart;
    $("selectionGroup").onchange=group;
    $("selectionCue").onchange=inspect;
    const csv=(type,rows)=>downloadCSV(DefenseAssay.csv(rows),`Striatum-selection-${type}.csv`);
    $("saveSelection").onclick=()=>csv("conditions",results.map(r=>({...r.summary,synthetic:r.synthetic})));
    for(const key of ["History","Probes","Sites","Events"]) $(`selection${key}CSV`).onclick=()=>{
      const meta={arm:current.summary.arm,...S.settings(current.summary),synthetic:current.synthetic};
      csv(key.toLowerCase(),current[key.toLowerCase()].map(v=>({...meta,...v})));
    };
    reset();
  }
  return {initialize,close};
})();
