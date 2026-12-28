"use strict";

const TargetPanel=(()=>{
  const F=TargetField,A=TargetAssay;
  const fmt=x=>x==null?"\u2014":String(+x.toPrecision(4));
  const pct=x=>`${(100*x).toFixed(1)}%`;
  const input=key=>$(`target-${key}`);
  const colors=["","#22647b","#26819a","#28869d","#9f662e","#bd8342","#675884"];
  let factory,worker,results=[],jobs=[],selected,grid,events=[],path=[];

  function settings() {
    const o={};
    for(const [key,value] of Object.entries(A.defaults)) {
      const text=input(key).value;
      o[key]=typeof value==="boolean"?text==="1":typeof value==="number"?+text:text;
    }
    return A.settings(o);
  }
  function fill(el) {
    el.style.setProperty("--progress",`${100*(+el.value-el.min)/(el.max-el.min)}%`);
  }
  function map() {
    const z=+$("targetDepth").value,g=grid;
    fill($("targetDepth"));
    $("targetDepthLabel").textContent=`${((z-7)*F.dx).toFixed(1)} um`;
    const pad=(g.nx-41)/2,scale=14,x=v=>(v+pad)*scale+9,y=v=>(16+pad-v)*scale+8;
    const w=g.nx*scale+18,h=g.ny*scale+48;
    const parts=[],patches=new Map();
    for(const s of g.sites) {
      const p=patches.get(s.node)??{r:0,dat:0};
      p[s.type===5?"dat":"r"]++;
      patches.set(s.node,p);
    }
    for(let j=-pad;j<=16+pad;j++) for(let i=-pad;i<=40+pad;i++) {
      const n=g.at(i,j,z),k=g.tissue[n],p=patches.get(n),cx=x(i)+7,cy=y(j)+7;
      if(k) parts.push(`<rect x="${x(i)}" y="${y(j)}" width="14" height="14" fill="${colors[k]}"><title>${F.classes[k]}</title></rect>`);
      else parts.push(`<circle cx="${cx}" cy="${cy}" r=".9" fill="#3c566a"/>`);
      if(p?.r) parts.push(`<circle cx="${cx}" cy="${cy}" r="${Math.min(6,2.6+Math.sqrt(p.r))}" fill="#6effc0"><title>${p.r} receptors</title></circle>`);
      if(p?.dat) parts.push(`<rect x="${cx-3}" y="${cy-3}" width="6" height="6" fill="#fff4c6"><title>${p.dat} DAT</title></rect>`);
    }
    for(const [i,c] of g.centers.entries()) {
      const center=x(c)+7;
      if(z===7) parts.push(`<path d="M${center-6} ${y(10)}h12l-6 10Z" fill="#ffb461" stroke="#472a1e"><title>Pore ${i+1}</title></path>`);
      parts.push(`<text x="${center}" y="${h-11}" text-anchor="middle">S${i+1}</text>`);
    }
    $("targetMap").innerHTML=`<svg role="img" aria-label="Cross section through four simulated spine heads and dopamine release sites" viewBox="0 0 ${w} ${h}" fill="#c7e6f0">${parts.join("")}</svg>`;
    const o=selected;
    $("targetHint").textContent=`${o.geometry==="open"?"No glial walls":"Glial channels"} / ${o.layout} / ${o.profile} / `+
      `${g.receptors/4} receptors per spine / ${g.datCount} DAT / ${o.sharp?"sharp":"broad"} / ${o.dose} DA. `+
      `Spine spacing: ${fmt(g.spacing/10)} um${g.spacing===10?"":" (1 / measured cortical spines per um, not striatal)"}. Markers show membrane patches, not individual copies.`;
  }
  function setMap(o) {
    selected=o; grid=F.geometry(o);
    $("targetDepth").min=o.wide?-5:0;
    $("targetDepth").max=o.wide?19:14;
    map();
  }
  function plan() {
    const mode=$("targetDesign").value;
    const locks={overview:["layout","geometry","sharp"],placement:["dat"],clusters:["layout","heteromer"],
      dose:["dose"],pair:["sharp"],noise:["bath","repeats","linked"],observer:["readout"]};
    for(const key of Object.keys(A.defaults)) input(key).disabled=locks[mode]?.includes(key)??false;
    if(input("profile").value!=="mixed" || (input("layout").value==="diffuse" && mode!=="overview"))
      input("heteromer").disabled=true;
    $("targetDose").textContent=mode==="dose"?"150 - 2400":input("dose").value;
    fill(input("dose"));
    const valid=input("seed").value!=="" && input("seed").validity.valid;
    $("runTarget").disabled=!valid;
    if(!valid) { $("targetStatus").textContent="Choose a whole-number seed from 0 to 4294967295."; return; }
    const o=settings();
    if(mode==="noise") o.linked=true;
    jobs=A.design(mode,o);
    $("runTarget").textContent=`Run ${jobs.length}`;
    if(results.length) {
      $("targetStatus").textContent="Controls changed. Maps and CSVs still show the completed run until you run again.";
      return;
    }
    $("targetCaption").textContent="3D field / preview";
    $("targetStatus").textContent=`${jobs.length} conditions, ${o.trials/2} held-out decisions each. Large sweeps can take minutes.`;
    $("targetPick").replaceChildren(...jobs.map((j,i)=>new Option(j.arm,i)));
    $("targetPick").value=mode==="overview"?3:0;
    setMap(jobs[+$("targetPick").value]);
  }
  function ratios() {
    const r=selected,late=$("targetCost").value==="recovered";
    const energy=late?r.recoveredATP:r.atp,hits=late?r.recoveredHits:r.hits;
    const data=[["Bits / 1,000 DA",r.perDA==null?null:1000*r.perDA],
      ["Bits / 1,000 ATP",1000*r.bits/energy],["Bits / expected hit",r.bits/hits],
      ["ATP / decision",energy],["Adducts / decision",hits]];
    $("targetRatios").innerHTML=data.map(([k,v])=>`<div>${k}<b>${fmt(v)}</b></div>`).join("");
  }
  function jump() {
    const i=+$("targetJump").value,p=path[i];
    fill($("targetJump"));
    $("targetJumpLabel").textContent=`${i} / ${path.length-1}`;
    $("targetPosition").textContent=`${fmt(p.ms)} ms / ${p.action} / voxel (${p.x}, ${p.y}, ${p.z}). `+
      "XY projection through all depths. Each grid step is 100 nm.";
    const scale=12,pad=grid.pad;
    const x=v=>(v.x+pad+1)*scale,y=v=>(16+pad+1-v.y)*scale;
    const points=path.slice(0,i+1).map(v=>`${x(v)},${y(v)}`).join(" ");
    const guides=grid.centers.map((cx,j)=>`<text x="${x({x:cx})}" y="${(grid.ny+1)*scale}" text-anchor="middle">S${j+1}</text>`).join("");
    $("targetProjection").innerHTML=`<svg viewBox="0 0 ${(grid.nx+1)*scale} ${(grid.ny+2)*scale}" role="img" aria-label="Dopamine walk, XY projection">
      <defs><pattern id="targetDots" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0H12V12" fill="none" stroke="#315267"/></pattern></defs>
      <rect width="100%" height="100%" fill="url(#targetDots)"/>
      <g fill="#aed4d7">${guides}</g><polyline stroke="#60b6c8" stroke-width="2" fill="none" points="${points}"/>
      <circle cx="${x(path[0])}" cy="${y(path[0])}" r="5" fill="#ffb161"/>
      <circle cx="${x(p)}" cy="${y(p)}" r="5" fill="#6effc0" stroke="#102237"/></svg>`;
  }
  function walk() {
    if(!$("targetWalk").open || !selected.dose || !results.length) return;
    const i=+$("targetIndex").value-1,[rep,id]=$("targetParticle").value.split(":").map(Number);
    const source=results[+$("targetPick").value].rows[i].source-1;
    path=F.trial(selected,grid,F.templates()[+!selected.sharp],i+(rep-1)*100000,source,true,id-1).path;
    $("targetJump").max=path.length-1;
    $("targetJump").value=path.length-1;
    jump();
  }
  function inspect() {
    const i=+$("targetIndex").value-1;
    const row=results[+$("targetPick").value].rows[i];
    fill($("targetIndex"));
    $("targetIndexLabel").textContent=`${i+1} / ${row.split}`;
    $("targetTrial").textContent=`Intended S${row.target} / source ${row.source}`+
      (row.guess?` / decoded S${row.guess}`:" / training only")+
      `. ${row.released} DA: ${row.bound} bound, ${row.free} free, ${row.escaped} escaped, ${row.captured} taken up. `+
      `${row.repeat} repeat bindings.`;
    events=A.replay(selected,i).events;
    $("targetWalk").hidden=!selected.dose;
    const picks=new Set(events.map(e=>`${e.repeat}:${e.molecule}`));
    if(selected.dose) picks.add("1:1");
    $("targetParticle").replaceChildren(...[...picks].map(k=>new Option(k.replace(":"," / DA "),k)));
    walk();
    $("saveTargetEvents").disabled=!events.length;
    $("targetEvents").replaceChildren();
    for(const e of events) {
      const tr=$("targetEvents").insertRow();
      for(const text of [e.repeat,fmt(e.ms),e.molecule,`${e.type} #${e.site}`,e.spine??"-",e.action])
        tr.insertCell().textContent=text;
    }
    if(!events.length) {
      const cell=$("targetEvents").insertRow().insertCell();
      cell.colSpan=6; cell.textContent="No pulse molecules bound or entered DAT.";
    }
  }
  function pick(index) {
    $("targetPick").value=index;
    if(!results.length) return setMap(jobs[index]);
    const {summary:r,matrix,rows}=results[index];
    setMap(r);
    $("targetCaption").textContent=`${r.arm} / seed ${r.seed}`;
    for(const tr of $("targetRows").rows) tr.classList.toggle("chosen",tr.sectionRowIndex===index);
    $("targetStats").innerHTML=[["Corrected bits",fmt(r.bits)],["Held-out accuracy",pct(r.accuracy)],
      ["Shuffle p",fmt(r.permutationP)]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join("");
    const labels=["S1","S2","S3","S4"];
    $("targetMatrix").innerHTML=`<span></span>${labels.map(k=>`<span>${k}</span>`).join("")}`+
      matrix.map((row,i)=>`<span>${labels[i]}</span>`+row.map(n=>
        `<b style="background:rgba(57,184,163,${.08+.67*n/(r.testN/4)})">${n}</b>`).join("")).join("");
    $("targetNote").textContent=`Observer: ${r.readout}, ${r.repeats} pulse(s) per decision. `+
      `Raw ${fmt(r.rawBits)} bits minus ${fmt(r.nullBits)} shuffled. Test log score: ${fmt(r.logBits)} bits. `+
      `${fmt(r.escaped)} DA escaped per decision. `+
      (r.permutationP>.05?"Not distinguished from shuffled targets at 5%. ":"")+
      "Negative estimates indicate uncertainty, not negative information.";
    ratios();
    $("targetIndex").max=rows.length;
    const example=rows.findIndex(x=>x.guess && x.repeat);
    $("targetIndex").value=1+(example>=0?example:Math.max(rows.length/2,rows.findIndex(x=>x.guess && x.targetBinds)));
    inspect();
  }
  function append(data) {
    const i=results.length,r=data.summary;
    results.push(data);
    $("saveTarget").disabled=$("targetResults").hidden=false;
    $("targetPick").add(new Option(r.arm,i));
    const tr=$("targetRows").insertRow(),button=document.createElement("button");
    button.textContent=r.arm;
    tr.insertCell().append(button);
    tr.onclick=()=>pick(i);
    for(const v of [fmt(r.bits),pct(r.accuracy),fmt(r.targetBinds),fmt(r.offBinds),fmt(r.captured)])
      tr.insertCell().textContent=v;
    pick(i);
  }
  function stop(message) {
    worker?.terminate(); worker=null;
    $("targetFields").disabled=$("resetTarget").disabled=false;
    $("targetProgress").hidden=true;
    $("runTarget").textContent=`Run ${jobs.length}`;
    $("targetStatus").textContent=message;
    DefensePanel.lockTabs(false);
  }
  function close() {
    if(worker) stop(`Stopped. ${results.length} completed conditions available.`);
  }
  function run() {
    if(worker) return close();
    results=[]; $("targetDepth").value=7;
    plan();
    if($("runTarget").disabled) return;
    DefensePanel.lockTabs(true);
    $("targetFields").disabled=$("resetTarget").disabled=true;
    $("runTarget").textContent="Stop";
    $("targetProgress").hidden=false; $("targetProgress").value=0;
    $("targetResults").hidden=$("saveTarget").disabled=true;
    $("targetRows").replaceChildren(); $("targetPick").replaceChildren();
    setMap(jobs[0]);
    try {
      const active=worker=factory();
      function next() {
        const job=jobs[results.length];
        if(!job) return stop(`${results.length} complete. The live circuit is unchanged.`);
        $("targetStatus").textContent=`${results.length+1} / ${jobs.length} / ${job.arm} / ${job.trials} decisions`;
        const init=results.length?{}:{cells:CellTraces,nigra:NigraTrace,path:{rates:PathwayData.rates,initial:PathwayData.initial}};
        active.postMessage({target:true,job,...init});
      }
      active.onerror=e=>{ if(worker===active) stop(e.message||"Worker unavailable."); };
      active.onmessage=({data})=>{
        if(worker!==active) return;
        if(data.error) return stop(data.error);
        if(data.progress!=null) $("targetProgress").value=(results.length+data.progress)/jobs.length;
        else { append(data); next(); }
      };
      next();
    } catch(e) { stop(e.message); }
  }
  function initialize(create) {
    factory=create;
    $("openTarget").onclick=()=>DefensePanel.open("targeting");
    $("targetFields").oninput=plan;
    $("runTarget").onclick=run;
    $("resetTarget").onclick=()=>{
      for(const el of $("targetFields").querySelectorAll("input")) el.value=el.defaultValue;
      for(const el of $("targetFields").querySelectorAll("select"))
        el.selectedIndex=Math.max(0,[...el.options].findIndex(opt=>opt.defaultSelected));
      $("targetDepth").value=7; plan();
    };
    $("targetPick").onchange=e=>pick(+e.target.value);
    $("targetIndex").oninput=inspect;
    $("targetWalk").ontoggle=walk;
    $("targetParticle").onchange=walk;
    $("targetJump").oninput=jump;
    $("targetDepth").oninput=map;
    $("targetCost").onchange=ratios;
    $("saveTarget").onclick=()=>downloadCSV(DefenseAssay.csv(results.map(x=>x.summary)),"Striatum-targeting.csv");
    const prefix=()=>({arm:selected.arm,...A.settings(selected)});
    $("saveTargetPath").onclick=()=>{
      const [rep,id]=$("targetParticle").value.split(":");
      downloadCSV(DefenseAssay.csv(path.map(p=>({...prefix(),decision:+$("targetIndex").value,
        repeat:rep,molecule:id,...p}))),"Striatum-target-particle.csv");
    };
    $("saveTargetRows").onclick=()=>downloadCSV(DefenseAssay.csv(results[+$("targetPick").value].rows
      .map(r=>({...prefix(),...r}))),"Striatum-target-decisions.csv");
    $("saveTargetEvents").onclick=()=>downloadCSV(DefenseAssay.csv(events.map(e=>
      ({...prefix(),decision:+$("targetIndex").value,...e}))),"Striatum-target-events.csv");
    plan();
  }
  return {initialize,close};
})();
