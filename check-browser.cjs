"use strict";

// Attach only to the isolated, offline Edge test profile started for this run.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const dir = path.resolve(process.env.TEMP, process.env.STRIATUM_QA_PROFILE || "striatum-traces-qa");
const app = pathToFileURL(path.resolve(__dirname, process.env.STRIATUM_QA_BUILD || ".", "index.html")).href;

async function selectionCheck(run,size,shot) {
  const checks=await run(`(async()=>{
    if(!$("defensePanel").open) $("openSelection").click();
    if($("selectionLab").hidden) $("selectionTab").click();
    const before=JSON.stringify([sim.time,sim.p,sim.c.sites[0]]);
    $("selectionMode").value="ablation";
    $("sel-patterns").value="32";
    $("sel-columns").value="128";
    $("sel-days").value="1";
    $("selectionFields").oninput();
    $("runSelection").click();
    const locked=$("selectionFields").disabled && $("renewalTab").disabled;
    const end=performance.now()+90000;
    while(!$("selectionProgress").hidden && performance.now()<end) await new Promise(ok=>setTimeout(ok,60));
    if($("selectionRows").rows.length!==11) throw Error($("selectionStatus").textContent);
    $("selectionRows").rows[1].click();
    const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa";};
      HTMLAnchorElement.prototype.click=()=>{};
      async function csv(id) {
        blob=null; $(id).click();
        const [head,...rows]=(await blob.text()).split("\\r\\n").map(row=>row.split(","));
        if(rows.some(row=>row.length!==head.length || /NaN|Infinity|undefined/.test(row.join()))) throw Error("Invalid "+id);
        return rows.map(row=>Object.fromEntries(head.map((k,i)=>[k,row[i]])));
      }
      const summary=await csv("saveSelection"),history=await csv("selectionHistoryCSV");
      const events=await csv("selectionEventsCSV"),cues=await csv("selectionProbesCSV"),sites=await csv("selectionSitesCSV");
      $("selectionTrace").value="sites"; $("selectionTrace").onchange();
      const chart=all("#selectionChart polyline").length===3;
      $("selectionTrace").value="change"; $("selectionTrace").onchange();
      $("selectionColumns").value="efficiency"; $("selectionColumns").onchange();
      const ratios=$("selectionHead").innerText.includes("converted");
      $("selectionColumns").value="performance"; $("selectionColumns").onchange();
      $("selectionGroup").value="quiet"; $("selectionGroup").onchange();
      $("selectionCue").selectedIndex=3; $("selectionCue").onchange();
      const cue=cues[+$("selectionCue").value-1];
      return {locked,chart,ratios,summary:summary.length===11 && summary[1].arm==="All five" &&
        summary[1].DA===summary[8].DA && summary[9].DA===summary[10].DA,
        history:history.length===5 && history.at(-1).accuracy===summary[1].accuracy,
        events:events.filter(e=>e.kind==="wake").length===96 && events.reduce((sum,e)=>sum+(+e.DA),0)===+summary[1].DA,
        cue:cue.group==="quiet" && cues.length===32 && all("#selectionGrid b").length===16,
        sites:sites.length===512 && sites[4*(+cue.inputs.split("/")[0]-1)].ampa===all("#selectionGrid b")[0].textContent,
        live:before===JSON.stringify([sim.time,sim.p,sim.c.sites[0]])};
    } finally { URL.createObjectURL=original; HTMLAnchorElement.prototype.click=click; }
  })()`);
  for(const [name,result] of Object.entries(checks)) assert.equal(result,true,`Selection: ${name}`);
  for(const width of [1440,840,375]) {
    await size(width,880);
    await wait(150);
    const issues=await run(`[...all("#defensePanel .modal-head,#defensePanel .group,#selectionLab,#selectionFields,#selectionView,#selectionResults,#selectionCosts,#selectionStats,#selectionGrid")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className)`);
    assert.deepEqual(issues,[],`Selection at ${width}px: ${issues.join(",")}`);
    await run(`$("selectionView").scrollIntoView({block:"start"})`);
    await shot(`selection-${width}`);
  }
  await size(1440,920);
  assert.equal(await run(`(()=>{
    $("resetSelection").click();
    const reset=$("selectionResults").hidden && $("selectionMode").value==="combined" && $("sel-patterns").value==="256";
    $("runSelection").click(); $("runSelection").click(); $("renewalTab").click();
    return reset && $("selectionProgress").hidden && !$("selectionFields").disabled && !$("renewalLab").hidden;
  })()`),true);
  console.log("Selection: matched release budgets, feedback controls, five CSVs, live state, reset, cancellation and responsive layouts passed");
}

async function renewalCheck(run,size,shot) {
  const checks=await run(`(async()=>{
    if(!$("defensePanel").open) $("openRenewal").click();
    if($("renewalLab").hidden) $("renewalTab").click();
    $("renewalDesign").value="background";
    $("renew-patterns").value="128";
    $("renew-bank").value="32";
    $("renew-days").value="3";
    $("renew-seed").value="523";
    $("renewalFields").oninput();
    $("runRenewal").click();
    const locked=$("renewalFields").disabled && $("memoryTab").disabled;
    const end=performance.now()+90000;
    while(!$("renewalProgress").hidden && performance.now()<end) await new Promise(ok=>setTimeout(ok,60));
    if($("renewalRows").rows.length!==3) throw Error($("renewalStatus").textContent);
    $("renewalRows").rows[1].click();
    const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa";};
      HTMLAnchorElement.prototype.click=()=>{};
      async function csv(id) {
        blob=null; $(id).click();
        const [head,...rows]=(await blob.text()).split("\\r\\n").map(row=>row.split(","));
        if(rows.some(row=>row.length!==head.length || /NaN|Infinity|undefined/.test(row.join()))) throw Error("Invalid "+id);
        return rows.map(row=>Object.fromEntries(head.map((k,i)=>[k,row[i]])));
      }
      const summary=await csv("saveRenewal"),time=await csv("saveRenewalTime");
      const probes=await csv("saveRenewalProbes"),sites=await csv("saveRenewalSites");
      $("renewalCue").value=70; $("renewalCue").oninput();
      $("renewalZone").selectedIndex=3; $("renewalZone").onchange();
      const zone=$("renewalZone").value,selected=sites.filter(s=>s.zone===zone);
      $("renewalMetric").value="cohorts"; $("renewalMetric").onchange();
      const cohorts=all("#renewalChart polyline").length===2;
      $("renewalMetric").value="chase"; $("renewalMetric").onchange();
      return {locked,cohorts,chart:all("#renewalChart polyline").length===3,
        summary:summary.length===3 && summary[1].arm==="Reference" && +summary[1].DA===128*2*4*600,
        timing:time.at(-1).stage==="Day 3" && +time.at(-1).bits===+summary[1].bits,
        cue:probes.length===128 && zone===probes[69].inputs.split("/")[3] && all("#renewalLanes b").length===4,
        sites:sites.length===1024 && selected.length===4 && selected.every((s,i)=>+$("renewalSites").rows[i].cells[2].textContent===+s.ampa)};
    } finally { URL.createObjectURL=original; HTMLAnchorElement.prototype.click=click; }
  })()`);
  for(const [name,result] of Object.entries(checks)) assert.equal(result,true,`Renewal: ${name}`);
  for(const width of [1440,375]) {
    await size(width,880);
    await wait(150);
    const issues=await run(`[...all("#defensePanel .modal-head,#defensePanel .group,#renewalLab,#renewalFields,#renewalView,#renewalResults,#renewalBudget,#renewalStats,#renewalInspector")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className)`);
    assert.deepEqual(issues,[],`Renewal at ${width}px`);
    await run(`$("renewalView").scrollIntoView({block:"start"})`);
    await shot(`renewal-${width}`);
  }
  await size(1440,920);
  assert.equal(await run(`(async()=>{
    $("renewalDesign").value="capture"; $("renewalFields").oninput(); $("runRenewal").click();
    const end=performance.now()+90000;
    while(!$("renewalProgress").hidden && performance.now()<end) await new Promise(ok=>setTimeout(ok,80));
    if($("renewalRows").rows.length!==6 || !$("renewalInspector").hidden) throw Error($("renewalStatus").textContent);
    $("renewalRows").rows[1].click();
    const donor=$("renewalMetric").value==="neighbor" && all("#renewalChart polyline").length===2;
    $("resetRenewal").click(); $("runRenewal").click(); $("runRenewal").click();
    $("memoryTab").click();
    const released=$("renewalProgress").hidden && !$("renewalFields").disabled && !$("memoryLab").hidden;
    $("renewalTab").click();
    return donor && released && !$("renewalLab").hidden;
  })()`),true);
  console.log("Renewal: chase, matched arms, neighbor capture, partial cues, site inventory, four CSVs, cancellation and layouts passed");
}

async function memoryCheck(run,size,shot) {
  const checks=await run(`(async()=>{
    if(!$("defensePanel").open) $("openMemory").click();
    if($("memoryLab").hidden) $("memoryTab").click();
    const before=JSON.stringify(sim);
    $("memoryDesign").value="history";
    $("mem-stabilize").value=".5";
    $("mem-trials").value="128";
    $("memoryFields").oninput();
    $("runMemory").click();
    const locked=$("targetTab").disabled && $("memoryFields").disabled;
    const until=performance.now()+90000;
    while(!$("memoryProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,80));
    if($("memoryRows").rows.length!==2) throw Error($("memoryStatus").textContent);
    const previous=$("memoryBudget").textContent;
    all("#memoryTimes button")[1].click();
    const budgetChanged=previous!==$("memoryBudget").textContent;
    $("memoryReadout").value="head"; $("memoryReadout").onchange();
    $("memoryRows").rows[1].click();
    $("memoryTrial").value=70; $("memoryTrial").oninput();
    $("memoryChannel").value="fast"; $("memoryChannel").onchange();
    const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa";};
      HTMLAnchorElement.prototype.click=()=>{};
      async function csv(id) {
        blob=null; $(id).click();
        const text=await blob.text(),[head,...lines]=text.split("\\r\\n").map(line=>line.split(","));
        if(/NaN|Infinity|undefined/.test(text) || lines.some(row=>row.length!==head.length))
          throw Error("Malformed "+id);
        return lines.map(row=>Object.fromEntries(head.map((key,j)=>[key,row[j]])));
      }
      const report=await csv("saveMemory"),rows=await csv("saveMemoryTrials"),trace=await csv("saveMemoryTrace");
      const final=report.filter(r=>r.metric==="strength24h");
      const snapshot=$("memorySpines").rows[0],head=+snapshot.cells[2].textContent;
      $("memoryReadout").value="strength"; $("memoryReadout").onchange();
      all("#memoryTimes button")[2].click();
      return {locked,budgetChanged,paused:!running && before===JSON.stringify(sim),
        matrix:[...all("#memoryMatrix b")].reduce((n,b)=>n+Number(b.textContent),0)===64,
        plot:all("#memoryTrace polyline").length===4 && all("#memoryTimeline rect").length>=9,
        replay:Math.abs(head-rows[69].head4h_S1)<.0001 && trace.length===2400 &&
          trace.every(t=>+t.decision===70 && t.arm==="Shuffled past"),
        train:rows.length===128 && rows.filter(r=>r.strength24h_guess!=="").length===64,
        cost:report.length===26 && final.length===2 && final.every(r=>
          +r.seconds===86400 && Math.abs(r.perATP*r.atp-r.bits)<1e-10 && +r.stabilize===.5),
        paired:final[0].preATP===final[1].preATP && final[0].hits===final[1].hits};
    } finally { URL.createObjectURL=original; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert(Object.values(checks).every(Boolean),JSON.stringify(checks));
  for(const width of [320,375,555,760,821,841,975,1161,1440]) {
    await size(width,880);
    const issues=await run(`[...all("#defensePanel .modal-head,#defensePanel .group,#memoryLab,#memoryFields,#memoryView,#memoryScope,#memoryStats,#memoryCompare,#memoryMatrix,#memoryTrace")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])`);
    assert.deepEqual(issues,[],`Memory at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375 || width===1440) {
      await run(`$("memoryView").scrollIntoView({block:"start"})`);
      await shot(`memory-${width}`);
    }
  }
  assert(await run(`(async()=>{
    $("resetMemory").click();
    $("mem-trials").value="128"; $("memoryFields").oninput(); $("runMemory").click();
    const end=performance.now()+30000;
    while(!$("memoryPick").length && performance.now()<end) await new Promise(ok=>setTimeout(ok,20));
    if(!$("memoryProgress").hidden) $("runMemory").click();
    $("targetTab").click();
    const unlocked=!$("targetLab").hidden && $("memoryLab").hidden && !$("saveMemory").disabled;
    $("memoryTab").click();
    return unlocked && !$("memoryLab").hidden && !$("memoryFields").disabled && $("memoryProgress").hidden;
  })()`));
  console.log("Memory: paired histories, budgets, held-out trials, three CSVs, replay, cancellation and layouts passed");
}

async function targetingCheck(run,size,shot) {
  const data=await run(`(async()=>{
    if(!$("defensePanel").open) $("openTarget").click();
    if($("targetLab").hidden) $("targetTab").click();
    const before=JSON.stringify(sim);
    const set=(k,v)=>{$(k).value=v; $("targetFields").oninput();};
    set("targetDesign","placement");
    if($("targetPick").length!==3 || !$("target-dat").disabled) throw Error("Placement settings");
    set("targetDesign","observer");
    set("target-trials",512);
    $("runTarget").click();
    const locked=$("targetFields").disabled && $("waveTab").disabled;
    const until=performance.now()+120000;
    while(!$("targetProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
    if($("targetRows").rows.length!==4) throw Error($("targetStatus").textContent);
    $("targetRows").rows[1].click();
    const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa";};
      HTMLAnchorElement.prototype.click=()=>{};
      async function csv(id) {
        $(id).click();
        const [head,...lines]=(await blob.text()).split("\\r\\n").map(line=>line.split(","));
        if(lines.some(line=>line.length!==head.length)) throw Error("Ragged targeting CSV");
        return lines.map(line=>Object.fromEntries(head.map((k,i)=>[k,line[i]])));
      }
      const [a,b]=await csv("saveTarget");
      const rows=await csv("saveTargetRows"),events=await csv("saveTargetEvents");
      const row=rows[+$("targetIndex").value-1];
      $("targetWalk").open=true;
      $("targetParticle").onchange();
      const path=await csv("saveTargetPath");
      $("targetJump").value=0; $("targetJump").oninput();
      const walk=path[0].action==="release" && $("targetPosition").textContent.includes("release") &&
        path.every((p,i)=>p.molecule===events[0].molecule && (!i || +p.ms>=+path[i-1].ms));
      $("targetWalk").open=false;
      const first=$("targetRatios").textContent;
      $("targetCost").value="recovered"; $("targetCost").onchange();
      $("targetDepth").value=4; $("targetDepth").oninput();
      const slice=$("targetMap").innerHTML;
      $("targetDepth").value=7; $("targetDepth").oninput();
      return {locked,walk,unchanged:before===JSON.stringify(sim)&&!running,
        pair:a.readout==="level" && b.readout==="change" && a.atp===b.atp && a.hits===b.hits && a.bits!==b.bits,
        matrix:all("#targetMatrix b").length===16 && rows.filter(r=>r.guess!=="").length===256,
        rows:rows.length===512 && rows.every(r=>+r.bound + +r.free + +r.captured + +r.escaped===+r.released),
        events:events.every(e=>e.decision===row.decision) &&
          events.filter(e=>e.action==="bind").length===+row.targetBinds + +row.offBinds,
        controls:slice!==$("targetMap").innerHTML && first!==$("targetRatios").textContent};
    } finally { URL.createObjectURL=original; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert(Object.values(data).every(Boolean),JSON.stringify(data));
  for(const width of [320,375,555,760,761,841,975,1161,1440]) {
    await size(width,880);
    const issues=await run(`[...all("#defensePanel .modal-head,#defensePanel .group,#targetLab,#targetFields,#targetView,#targetScope,#targetStats,#targetAnalysis,#targetMatrix")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])`);
    assert.deepEqual(issues,[],`Targeting at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375 || width===1440) {
      await run(`$("targetView").scrollIntoView({block:"start"})`);
      await shot(`targeting-${width}`);
    }
  }
  assert(await run(`(async()=>{
    $("resetTarget").click(); $("target-trials").value="128"; $("targetFields").oninput();
    $("runTarget").click();
    const stopAt=performance.now()+30000;
    while(!$("targetRows").rows.length && performance.now()<stopAt) await new Promise(ok=>setTimeout(ok,30));
    if(!$("targetProgress").hidden) $("runTarget").click();
    return !$("saveTarget").disabled && $("targetProgress").hidden && !$("waveTab").disabled && !$("targetFields").disabled;
  })()`));
  console.log("Targeting: held-out decoder, particle replay, four CSVs, geometry, budgets, cancellation and layouts passed");
}

async function waveformCheck(run,size,shot) {
  const result=await run(`(async()=>{
    if(!$("defensePanel").open) $("openWave").click();
    if($("waveLab").hidden) $("waveTab").click();
    const before=JSON.stringify(sim);
    $("runWave").click();
    const locked=$("poreTab").disabled && $("waveFields").disabled;
    const until=performance.now()+180000;
    while(!$("waveProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,120));
    if($("waveResults").hidden) throw Error($("waveStatus").textContent);
    $("waveDistance").value="off8"; $("waveReceptor").value="D2";
    $("waveMetric").value="binding"; $("waveMetric").dispatchEvent(new Event("change",{bubbles:true}));
    const d2=$("waveRows").textContent.includes("D2") && $("waveSpan").value==="350";
    const saved=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      const csv=async id=>{
        $(id).click();
        const [keys,...rows]=(await blob.text()).split("\\r\\n").map(x=>x.split(","));
        if(rows.some(x=>x.length!==keys.length)) throw Error("Ragged waveform export");
        return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]])));
      };
      const rows=await csv("saveWave"),trace=await csv("saveWaveTrace");
      return {locked,d2,unchanged:before===JSON.stringify(sim) && !running,
        complete:rows.length===2 && rows.every(r=>+r.injected===1450 && +r.error<1e-7 &&
          +r.target_D2_camp<0 && +r.target_D1_camp>0 && +r.s30>0),
        trace:rows.every(r=>{
          const a=trace.filter(t=>t.shape===r.shape);
          return +a.at(-1).injected===1450 && a.filter(x=>x.pka!=="").length===1600 &&
            Math.abs(Math.max(...a.map(x=>+x.target))-r.target_peak)<1e-8;
        }),curves:all("#wavePlot polyline").length,spines:$("waveSpines").rows.length};
    } finally { URL.createObjectURL=saved; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert.ok(result.locked && result.d2 && result.unchanged && result.complete && result.trace,JSON.stringify(result));
  assert.equal(result.curves,2); assert.equal(result.spines,5);
  await run(`$("waveDistance").value="target"; $("waveReceptor").value="D1"; $("waveMetric").value="da";
    $("waveSpan").value=6; $("waveDistance").dispatchEvent(new Event("change",{bubbles:true}))`);
  for(const width of [320,375,555,635,640,841,975,1061,1440]) {
    await size(width,880);
    const issues=await run(`(()=>[...all("#defensePanel .modal-head,#defensePanel .group,#waveLab,#waveFields,#waveView,#waveTools,#waveScope,#waveResults")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth]))()`);
    assert.deepEqual(issues,[],`Timing at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375 || width===1440) {
      await run(`$("waveView").scrollIntoView({block:"start"})`);
      await shot(`timing-${width}`);
    }
  }
  assert(await run(`(()=>{
    $("wave-delay").value=-100; $("waveFields").oninput(); $("runWave").click(); $("runWave").click();
    return $("waveProgress").hidden && !$("poreTab").disabled && !$("waveFields").disabled && !$("saveWave").disabled;
  })()`));
  console.log("Timing: matched dose, D1-D5 traces, AMPA contrast, both CSVs, cancellation and layouts passed");
}

async function poreCheck(run,size,shot) {
  const data=await run(`(async()=>{
    if(!$("defensePanel").open) $("openPores").click();
    if($("poreLab").hidden) $("poreTab").click();
    const state=JSON.stringify(sim);
    $("poreDesign").value="geometry"; $("poreFields").oninput();
    if($("porePick").length!==8) throw Error("Pore geometry preview");
    $("poreDesign").value="buffers"; $("poreFields").oninput();
    if(!$("poreBuffer").disabled || $("porePick").length!==8) throw Error("Pore buffer preview");
    $("poreDesign").value="chemistry"; $("poreFields").oninput();
    $("runPores").click();
    const blocked=$("lumenTab").disabled && $("poreFields").disabled;
    const until=performance.now()+120000;
    while(!$("poreProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
    if($("poreRows").rows.length!==6) throw Error($("poreStatus").textContent);
    $("poreRows").rows[3].click();
    $("poreMetric").value="bound"; $("poreMetric").onchange();
    $("poreEvent").value="42"; $("poreEvent").onchange();
    $("poreTime").value=60; $("poreTime").oninput();
    const saved=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      const csv=async id=>{
        $(id).click();
        const [keys,...rows]=(await blob.text()).split("\\r\\n").map(x=>x.split(","));
        return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]])));
      };
      const summaries=await csv("savePores"),events=await csv("savePoreEvents"),trace=await csv("savePoreTrace");
      return {blocked,unchanged:state===JSON.stringify(sim) && !running,
        lines:all("#porePlot polyline").length,parts:$("poreParts").rows.length,
        totals:summaries.length,count:events.length,condition:summaries[3].condition,
        match:Math.abs(+trace.at(-1).outDA-events[42].outDA)<1e-7 &&
          Math.abs(events.reduce((n,e)=>n+ +e.outDA,0)-summaries[3].windowDA)<1e-6,
        valid:trace.some(s=>s.phase==="gap") && trace.every(s=>Math.abs(+s.freeDA+ +s.ATPbound+
          +s.polyPbound+ +s.proteinBound+ +s.outDA-s.totalDA)<1e-7) &&
          summaries.every(r=>+r.maxResidual<1e-8 && +r.probeError<1e-8),
        slider:$("poreTimeLabel").textContent};
    } finally { URL.createObjectURL=saved; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert.ok(data.blocked && data.unchanged && data.valid && data.match,JSON.stringify(data));
  assert.equal(data.lines,3); assert.equal(data.parts,3); assert.equal(data.totals,6);
  assert.equal(data.count,160); assert.equal(data.condition,"Switch"); assert.match(data.slider,/gap/);
  await shot("pores");
  for(const width of [320,375,555,560,680,841,975,986,1440]) {
    await size(width,870);
    const issues=await run(`(()=>[...all("#defensePanel .modal-head,#defensePanel .group,#poreLab,#poreFields,#poreView,#poreSelectors,#poreScope,#poreStats,#poreResults")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth]))()`);
    assert.deepEqual(issues,[],`Pores at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375 || width===1440) {
      await run(`$("poreMetric").value="rateDAperMs";$("poreMetric").onchange();$("poreView").scrollIntoView({block:"start"})`);
      await shot(`pores-${width}`);
    }
  }
  assert(await run(`(async()=>{
    $("poreDesign").value="output"; $("poreFields").oninput(); $("runPores").click();
    const until=performance.now()+120000;
    while(!$("poreProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
    if($("poreMatch").hidden || $("poreRows").rows.length!==7 || +$("porePick").value===0)
      throw Error($("poreStatus").textContent);
    $("resetPores").click(); $("runPores").click(); $("runPores").click();
    return $("poreProgress").hidden && !$("lumenTab").disabled && !$("poreFields").disabled && $("savePores").disabled;
  })()`));
  console.log("Pores: chemistry and output matching, 160-event ledger, waveform CSV, replay, controls, cancellation and layouts passed");
}

async function lumenCheck(run,size,shot) {
  const result=await run(`(async()=>{
    if(!$("defensePanel").open) $("openLumens").click();
    if($("lumenLab").hidden) $("lumenTab").click();
    const before=JSON.stringify(sim);
    $("lumenFusion").value="pair"; $("lumenFields").oninput();
    $("runLumen").click();
    const blocked=$("storageTab").disabled && $("noiseTab").disabled;
    const until=performance.now()+160000;
    while(!$("lumenProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,150));
    if($("lumenRows").rows.length!==8) throw Error($("lumenStatus").textContent);
    $("lumenRows").rows[3].click(); $("lumenMost").click();
    $("lumenMetric").value="pH"; $("lumenMetric").onchange();
    $("lumenTime").value="32"; $("lumenTime").oninput();
    const saved=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      const csv=async id=>{ $(id).click(); return (await blob.text()).split("\\r\\n").map(x=>x.split(",")); };
      const [keys,...summary]=await csv("saveLumen");
      const [ek,...events]=await csv("saveLumenEvents");
      const [hk,...history]=await csv("saveLumenHistory");
      const condition=summary[+$("lumenPick").value];
      return {blocked,unchanged:before===JSON.stringify(sim) && !running,summary,keys,
        current:condition[keys.indexOf("arm")],samples:history.length,count:events.length,
        at:$("lumenAt").textContent,paths:all("#lumenPlot polyline").length,
        slots:new Set(history.map(h=>h[hk.indexOf("bouton")]+"/"+h[hk.indexOf("slot")])).size,
        valid:history.every(h=>h.length===hk.length && Math.abs(+h[hk.indexOf("totalDA")]-h[hk.indexOf("boundDA")]-h[hk.indexOf("freeDA")])<1e-8)
          && events.every(e=>e.length===ek.length && +e[ek.indexOf("retainedDA")]>0),
        released:events.reduce((n,e)=>n+ +e[ek.indexOf("outDA")],0)};
    } finally { URL.createObjectURL=saved; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert.ok(result.blocked && result.unchanged && result.valid);
  assert.equal(result.current,"Both");
  assert.equal(result.samples,96*65); assert.equal(result.count,160);
  assert.equal(result.slots,96); assert.equal(result.at,"32 s"); assert.equal(result.paths,1);
  const rows=result.summary.map(r=>Object.fromEntries(result.keys.map((k,i)=>[k,r[i]])));
  assert.equal(rows.length,8);
  assert(Math.abs(result.released-rows[3].releasedDA)<1e-6);
  assert(rows.every(r=>+r.maxResidual<1e-8 && +r.probeError<1e-8 && +r.attempts===160));
  assert(+rows[0].startFreeMM>+rows[3].startFreeMM && +rows[7].firstPacketDA===8000);
  await shot("lumens");
  for(const width of [320,375,470,560,680,790,841,921,1440]) {
    await size(width,840);
    const issues=await run(`(()=>[...all("#defensePanel .modal-head,#defensePanel .group,#lumenLab,#lumenFields,#lumenView,#lumenOverview,#lumenPicks,#lumenPlot,#lumenResults")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth]))()`);
    assert.deepEqual(issues,[],`Lumens at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375 || width===1440) {
      await run(`$("lumenMetric").value="totalDA";$("lumenMetric").onchange();$("lumenPicks").scrollIntoView({block:"start"})`);
      await shot(`lumen-trace-${width}`);
    }
  }
  assert(await run(`(async()=>{
    $("resetLumen").click(); $("runLumen").click();
    const until=performance.now()+90000;
    while(!$("lumenProgress").hidden && !$("lumenRows").rows.length && performance.now()<until)
      await new Promise(ok=>setTimeout(ok,100));
    $("runLumen").click();
    return $("lumenProgress").hidden && !$("storageTab").disabled && !$("saveLumen").disabled &&
      $("lumenRows").rows.length===1 && !$("lumenResults").hidden;
  })()`));
  console.log(`Lumens: 8 paired conditions, ${result.keys.length} summary fields, histories, events, pause, layouts and partial export passed`);
}

async function storageCheck(run,size,shot) {
  const result=await run(`(async()=>{
    if(!$("defensePanel").open) $("openStorage").click();
    if($("storageLab").hidden) $("storageTab").click();
    const before=JSON.stringify(sim);
    const until=performance.now()+150000;
    while(!$("storageProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,120));
    if($("storageRows").rows.length!==6) throw Error($("storageStatus").textContent);
    $("storageRows").rows[2].click();
    const saved=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      $("saveStorage").click();
      return {csv:await blob.text(),unchanged:before===JSON.stringify(sim),selected:$("storagePick").value,
        dots:all("#storagePlot circle").length,peak:$("storagePeak").textContent};
    } finally { URL.createObjectURL=saved; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert.ok(result.unchanged);
  assert.equal(result.dots,6);
  assert.equal(result.selected,"2");
  assert.match(result.peak,/Best tested/);
  assert.doesNotMatch(result.csv,/NaN|undefined|Infinity/);
  const [fields,...data]=result.csv.split("\r\n").map(r=>r.split(","));
  assert.equal(data.length,6);
  for(const [i,values] of data.entries()) {
    assert.equal(values.length,fields.length);
    const row=Object.fromEntries(fields.map((k,j)=>[k,+values[j]]));
    assert.equal(row.settingDA,1000+3000*i);
    assert.equal(row.attempts,160);
    assert(row.maxResidual<1e-9 && row.probeError<1e-8);
    assert(Math.abs(row.s30WithRefill-4e7*row.contrast_ampa30/(row.windowATP+row.refillDebtATP))<1e-10);
  }
  await shot("storage");
  for(const width of [320,375,450,680,790,841,921,1440]) {
    await size(width,840);
    const issues=await run(`(()=>[...all("#defensePanel .modal-head,#defensePanel .group,#storageLab,#storageView,#storageFields,#storageMetrics,#storagePlot")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth]))()`);
    assert.deepEqual(issues,[],`Storage at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375) {
      await run(`$("storageView").scrollIntoView({block:"start"})`);
      await shot("storage-phone");
    }
  }
  assert.ok(await run(`$("storageMetric").value="s30PerHit"; $("storageMetric").onchange();
    $("storageMode").value="ceiling"; $("storageTime").value="14400"; $("storageFields").oninput();
    $("runStorage").click(); const blocked=$("noiseTab").disabled && !$("storageProgress").hidden;
    $("runStorage").click(); $("resetStorage").click();
    blocked && $("storageProgress").hidden && !$("profileTab").disabled && !$("storageFields").disabled &&
      $("storageMode").value==="prefill" && $("storageTime").value==="64"`));
  console.log(`Storage: matched probes, ${fields.length} CSV fields, controls, layouts, cancellation and live state passed`);
}

async function profileCheck(run,size,shot) {
  const result=await run(`(async()=>{
    const before=JSON.stringify(sim);
    if(!$("defensePanel").open) DefensePanel.open("profiles");
    if($("profileLab").hidden) $("profileTab").click();
    const until=performance.now()+90000;
    while(!$("profileProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
    if($("profileResults").hidden) throw Error($("profileStatus").textContent);
    $("profileWorst").click();
    $("profileMetric").value="atp"; $("profileMetric").onchange();
    const saved=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      $("saveProfiles").click();
      const rows=await blob.text();
      $("saveProfileTrace").click();
      const trace=await blob.text();
      return {rows,trace,profile:+$("profileInspect").value,unchanged:before===JSON.stringify(sim),
        dots:all("#profilePlot circle").length,paths:all("#profileHistory polyline").length};
    } finally { URL.createObjectURL=saved; HTMLAnchorElement.prototype.click=click; }
  })()`);
  const parse=csv=>{
    assert.doesNotMatch(csv,/NaN|undefined|Infinity/);
    const [keys,...data]=csv.split("\r\n").map(r=>r.split(","));
    return data.map(row=>{
      assert.equal(row.length,keys.length);
      return Object.fromEntries(keys.map((key,i)=>[key,row[i]]));
    });
  };
  const rows=parse(result.rows),trace=parse(result.trace);
  assert.ok(result.unchanged);
  assert.equal(result.dots,8); assert.equal(result.paths,4);
  assert.equal(rows.length,96);
  const selected=rows.filter(r=>+r.profile===result.profile);
  assert.equal(new Set(selected.map(r=>r.vmat)).size,1);
  assert.equal(new Set(selected.map(r=>[r.repeat,r.feedback,r.holo].join("/"))).size,12);
  const burden=i=>rows.filter(r=>+r.profile===i && +r.feedback===1 && +r.holo===.05)
    .reduce((sum,r)=>sum+ +r.quinone,0);
  assert.equal(burden(result.profile),Math.max(...Array.from({length:8},(_,i)=>burden(i))));
  assert.equal(trace.length,160);
  for(const x of trace.filter(r=>+r.seconds===64)) {
    const r=selected.find(y=>y.holo===x.holo && y.repeat===x.repeat && y.feedback===x.feedback);
    assert.equal(x.hits,r.quinone); assert.equal(x.atp,r.finalATP);
  }
  await shot("profiles");
  for(const width of [320,375,680,690,841,921,1440]) {
    await size(width,840);
    const issues=await run(`(()=>[...all("#defensePanel .modal-head,#defensePanel .group,#profileLab,#profileFields,#profileView,#profileOverview,#profilePicks,#profileTraits,#profileHistory")]
      .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth]))()`);
    assert.deepEqual(issues,[],`Profiles at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375) {
      await run(`$("profilePicks").scrollIntoView({block:"start"})`);
      await shot("profiles-phone");
    }
  }
  assert.ok(await run(`$("profileFeedback").value="0"; $("profileFeedback").onchange();
    $("profileDesign").value="uniform"; $("profileFields").oninput();
    $("runProfiles").click(); $("runProfiles").click();
    $("profileProgress").hidden && $("profileHold").disabled && !$("noiseTab").disabled && !$("defenseTab").disabled`));
  console.log("Profiles: 96 matched runs, two repeats, history and cohort CSV, layout and cancellation passed");
}

async function noiseCheck(run,size,shot) {
  const result=await run(`(async()=>{
    const snapshot=JSON.stringify(sim);
    if(!$("defensePanel").open) DefensePanel.open(true);
    if($("noiseLab").hidden) $("noiseTab").click();
    async function ready() {
      const until=performance.now()+45000;
      while($("saveNoiseTrace").disabled && performance.now()<until) await new Promise(ok=>setTimeout(ok,70));
      if($("saveNoiseTrace").disabled) throw Error($("noiseStatus").textContent);
    }
    await ready();
    $("noiseTurn").click();
    await ready();
    if($("noiseMetric").value!=="nqo" || !$("noisePlot").querySelector("svg"))
      throw Error("Missing NQO1 replay");
    $("noiseMetric").value="ss";
    $("noiseHolo").value=".05"; $("noiseExtreme").click();
    $("noiseWindow").value=15; $("noiseWindow").oninput();
    await ready();
    const save=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      $("saveNoise").click();
      const csv=await blob.text();
      $("saveNoiseTrace").click();
      const trace=await blob.text();
      return {csv,trace,trial:+$("noiseTrial").value,unchanged:snapshot===JSON.stringify(sim)};
    } finally {URL.createObjectURL=save;HTMLAnchorElement.prototype.click=click}
  })()`);
  function parse(csv) {
    assert.doesNotMatch(csv,/NaN|undefined|Infinity/);
    const [head,...data]=csv.split("\r\n").map(s=>s.split(","));
    return data.map(r=>{
      assert.equal(head.length,r.length);
      return Object.fromEntries(head.map((key,i)=>[key,r[i]]));
    });
  }
  const rows=parse(result.csv),trace=parse(result.trace);
  assert.ok(result.unchanged);
  assert.equal(rows.length,192);
  const low=rows.filter(r=>+r.holo===.05);
  assert.equal(low.length,64);
  assert.equal(+low[result.trial].quinone,Math.max(...low.map(r=>+r.quinone)));
  assert.equal(+trace[0].seconds,15);
  assert.equal(+trace.at(-1).seconds,45);
  assert(trace.every(x=>+x.trial===result.trial && +x.holo===.05 && +x.duration_s===300 &&
    Number.isInteger(+x.ss) && Number.isInteger(+x.nqo)));
  await shot("noise");
  for(const width of [320,375,560,690,841,921,1440]) {
    await size(width,840);
    const issues=await run(`(()=>{const list=all("#defensePanel .modal-head,#noiseLab,#noiseView,#noiseFields,#noisePick,#noiseScrub,#noisePlot");
      return [...list].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])})()`);
    assert.deepEqual(issues,[],`Noise at ${width}px: ${JSON.stringify(issues)}`);
    if(width===375) {
      await run(`$("noiseDistribution").scrollIntoView({block:"start"})`);
      await shot("noise-mobile");
    }
  }
  assert.ok(await run(`$("runNoise").click(); $("runNoise").click(); $("defenseTab").click();
    $("noiseProgress").hidden && $("noiseLab").hidden && !$("defenseLab").hidden && !$("noiseFields").disabled`));
  console.log("Molecular noise: paired rows, replay, exports, paused state, layouts and cancellation passed");
}

async function defenseCheck(run,size,shot) {
  const status=await run(`(async()=>{
    if(!$("defensePanel").open) $("openDefense").click();
    const snapshot=JSON.stringify(sim);
    $("defenseMode").value="all";
    $("defenseFields").oninput();
    if($("runDefense").textContent!=="Run 54" || !$("def-expression").disabled) throw Error("Budget not fixed");
    $("runDefense").click(); $("runDefense").click();
    $("resetDefense").click();
    $("defenseHolo").value=".05"; $("defenseArm").value="B";
    $("defenseFields").oninput();
    if($("shareMatrix").textContent!=="60%") throw Error("Matrix control");
    $("runDefense").click();
    const until=performance.now()+120000;
    while(!$("defenseProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
    const message=$("defenseStatus").textContent;
    if(!message.startsWith("2 complete")) throw Error(message);
    $("defenseRows").lastElementChild.click();
    const save=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
    let blob;
    try {
      URL.createObjectURL=b=>{blob=b;return "blob:qa"};
      HTMLAnchorElement.prototype.click=()=>{};
      $("saveDefense").click();
      const csv=await blob.text();
      return {message,unchanged:JSON.stringify(sim)===snapshot,selection:$("defenseInspect").value,csv};
    } finally { URL.createObjectURL=save; HTMLAnchorElement.prototype.click=click; }
  })()`);
  assert.ok(status.unchanged && status.selection==="1");
  assert.doesNotMatch(status.csv,/NaN|undefined|Infinity/);
  const [keys,a,b]=status.csv.split("\r\n").map(r=>r.split(","));
  assert.equal(keys.length,a.length);
  assert.equal(keys.length,b.length);
  assert.equal(+a[keys.indexOf("maoETC")],0);
  assert.ok(+b[keys.indexOf("maoETC")]>0);
  assert.ok(+b[keys.indexOf("contrast_ampa30")]>0);
  await shot("defenses");
  for(const width of [320,375,560,810,850,1024,1440]) {
    await size(width,840);
    const issues=await run(`(()=>{for(const d of all("#defensePanel details"))d.open=true;
      return [...all("#defensePanel article,#defenseFields,#defenseMap,#defenseView,#defenseDetail,.defense-metrics,.modal-head")]
        .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])})()`);
    assert.deepEqual(issues,[],`${width}px: ${JSON.stringify(issues)}`);
  }
  assert.ok(await run(`$("closeDefense").click(); $("openPulse").click(); $("pulseDefense").click();
    $("defensePanel").open && !$("pulsePanel").open`));
  console.log(status.message,keys.length,"CSV fields; desktop, phone, cancellation and navigation OK");
}

async function performanceCheck(run, size, shot) {
  const info = await run(`(async()=>{
    $("performanceButton").click();
    await Acceleration.ensure();
    await $("perfRun").onclick();
    return Acceleration.state;
  })()`);
  console.log("Auto timings (ms)", info.times, info.failures);
  if (process.env.REQUIRE_GPU) assert.ok(info.times.gpu && !info.failures.gpu);
  if (process.env.CHECK_WORKERS) assert.ok(info.times.workers && !info.failures.workers);
  for (const workload of ["live", "sweep"]) {
    assert.equal(info.times[info[workload]][workload], Math.min(...Object.values(info.times).map(x => x[workload])));
  }
  assert.equal(await run(`!$("perfOutput").hidden && $("perfGain").textContent.includes("AMPA")`), true);
  await shot("performance");
  for (const width of [320, 375, 690, 921, 1440]) {
    await size(width, 860);
    assert.equal(await run(`[...all("#perfPanel article,#perfPanel .modal-head,#perfModes,#perfTable,.perf-vitals,header")]
      .every(e=>e.scrollWidth<=e.clientWidth+2)`), true, `Performance overflow: ${width}`);
  }
  for (const key of ["workers", "gpu", "cpu"]) {
    if (!info.times[key]) continue;
    const result = await run(`(async()=>{
      const before=sim.time;
      document.querySelector('[data-compute="${key}"]').click();
      await $("perfRun").onclick();
      if (before!==sim.time) throw Error("Sweep advanced a paused circuit");
      const completed=Acceleration.state.completed;
      if (!running) toggle();
      const until=performance.now()+4000;
      while (sim.time<before+60 && performance.now()<until) await new Promise(ok=>setTimeout(ok,50));
      toggle();
      return [Acceleration.state.live,Acceleration.state.completed-completed,sim.time-before,
        recording[sim.time%capacity].time_ms===sim.time && !Acceleration.waiting(), $("perfResult").textContent];
    })()`);
    console.log("Playback test", result);
    assert.equal(result[0], key);
    assert.equal(result[1] > 0, key !== "cpu");
    assert.ok(result[2] >= 60 && result[3]);
  }
  await run(`$("closePerf").click()`);
  if (process.env.CHECK_WORKERS) {
    const suite = await run(`(async()=>{
      await Acceleration.mode("workers");
      const start=sim.time;
      TrialPanel.open(true);
      const until=performance.now()+180000;
      while (!$("trialProgress").hidden && performance.now()<until) await new Promise(ok=>setTimeout(ok,100));
      const save=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
      let blob;
      try {
        URL.createObjectURL=b=>{blob=b;return "blob:qa"};
        HTMLAnchorElement.prototype.click=()=>{};
        $("saveTrials").click();
        return [sim.time===start,$("trialStatus").textContent,await blob.text()];
      }finally{
        URL.createObjectURL=save;HTMLAnchorElement.prototype.click=click;$("close").click();
      }
    })()`);
    assert.ok(suite[0] && suite[1].includes("CPU workers"), suite[1]);
    const expected = fs.readFileSync(path.join(__dirname, "Feb27n-paired.csv"), "utf8").trim().split(/\r?\n/);
    const rows = suite[2].trim().split(/\r?\n/);
    assert.equal(rows.length, expected.length);
    let max = 0;
    // Node's bundled export and Edge can differ by a few ulps, unlike
    // the exact same-engine worker preflight. Check every label and time.
    rows.forEach((row, i) => {
      if (row === expected[i]) return;
      const a = row.split(","), b = expected[i].split(",");
      assert.deepEqual(a.slice(0, -2), b.slice(0, -2));
      for (const j of [-1, -2]) {
        assert.ok(a.at(j).length > 0);
        max = Math.max(max, Math.abs(+a.at(j) - b.at(j)) / Math.max(1, Math.abs(b.at(j))));
      }
    });
    assert.ok(max < 1e-12, `Worker export error ${max}`);
    console.log("All six worker protocols matched the reference CSV; max scaled difference", max);
  }
  assert.equal(await run(`(async()=>{
    const original=SpineGPU.open;
    Acceleration.reset();
    try {
      SpineGPU.open=async()=>({name:"invalid test device",close(){},async run(job){
        const result=MolecularBatch.solve(job);result[4]=NaN;return {result,ms:0};
      }});
      await Acceleration.mode("gpu");
      return !!Acceleration.state.failures.gpu && Acceleration.state.sweep==="cpu" && Acceleration.state.live==="cpu";
    }finally{SpineGPU.open=original;Acceleration.reset();await Acceleration.mode("cpu")}
  })()`), true);
}

async function check() {
  const port = Number(fs.readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split(/\s+/)[0]);
  const root = `http://127.0.0.1:${port}`;
  const pages = await (await fetch(root + "/json/list")).json();
  const tab = pages.find(p => p.url.split("#")[0] === app);
  assert.ok(tab, `Launch ${app} in the isolated test browser`);
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(ok => socket.onopen = ok);
  const errors = [];
  let sequence = 0;
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    socket.onmessage = event => {
      const msg = JSON.parse(event.data);
      if (msg.method === "Runtime.exceptionThrown") {
        const ex = msg.params.exceptionDetails;
        errors.push(ex.exception?.description || `${ex.text}: ${ex.url}:${ex.lineNumber + 1}`);
      }
      if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") errors.push(msg.params.entry.text);
      if (msg.id === sequence) msg.error ? reject(Error(msg.error.message)) : resolve(msg.result);
    };
    socket.send(JSON.stringify({ id: ++sequence, method, params }));
  });
  const run = async expression => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description);
    return r.result.value;
  };
  const size = (width, height) => send("Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 1, mobile: width < 690 });
  const shot = async name => {
    await wait(110);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(dir, name + ".png"), Buffer.from(data, "base64"));
  };
  try {
    await send("Runtime.enable");
    await send("Log.enable");
    await size(1440, 920);
    errors.length = 0; // Ignore errors from the page that predates this test run.
    if(["--defenses","--noise","--profiles","--storage","--lumens","--pores","--waveforms","--targeting","--memory","--renewal","--selection"].some(flag=>process.argv.includes(flag))) {
      await send("Page.reload",{ignoreCache:true});
      await wait(1500);
      if(process.argv.includes("--selection")) await selectionCheck(run,size,shot);
      if(process.argv.includes("--renewal")) await renewalCheck(run,size,shot);
      if(process.argv.includes("--memory")) await memoryCheck(run,size,shot);
      if(process.argv.includes("--targeting")) await targetingCheck(run,size,shot);
      if(process.argv.includes("--waveforms")) await waveformCheck(run,size,shot);
      if(process.argv.includes("--pores")) await poreCheck(run,size,shot);
      if(process.argv.includes("--lumens")) await lumenCheck(run,size,shot);
      if(process.argv.includes("--storage")) await storageCheck(run,size,shot);
      if(process.argv.includes("--profiles")) await profileCheck(run,size,shot);
      if(process.argv.includes("--noise")) await noiseCheck(run,size,shot);
      if(process.argv.includes("--defenses")) await defenseCheck(run,size,shot);
      assert.deepEqual(errors,[]);
      return;
    }
    if (tab.url !== app) await run(`history.replaceState(null, "", location.pathname)`);
    await send("Page.reload", { ignoreCache: true });
    await wait(1250);
    assert.deepEqual(errors, []);
    assert.equal(await run("if(running) toggle(); sim.c.nodes.length"), 112);
    await shot("msn");
    assert.deepEqual(await run(`$("openCircuit").click();[page,sim.c.sample,sim.p.type,sim.snc.nodes.length]`),
      ["circuit", "msn", "D1", 150]);
    assert.equal(await run(`(async()=>{
      const t=sim.time;
      await $("pairCue").onclick();
      const r=recording[sim.time%capacity];
      return sim.time===t+1600 && !$("pairOutcome").hidden && r.pair_ms===1600 &&
        r.anchored_AMPA_pct>r.reference_AMPA_pct && r.head_um>r.reference_head_um &&
        $("pairOutcome").textContent.includes("#"+r.spine_id);
    })()`), true);
    await shot("circuit-pair");
    assert.equal(await run(`(async()=>{
      const saveURL=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
      let blob;
      try {
        URL.createObjectURL=b=>{blob=b;return "blob:qa"};
        HTMLAnchorElement.prototype.click=()=>{};
        exportCSV();
        const [head,...data]=(await blob.text()).split("\\r\\n\\r\\n")[0].split("\\r\\n");
        const keys=head.split(","), j=keys.indexOf("reference_DA_nM");
        return j>=0 && keys.includes("SNc_axon_mV") && keys.includes("F_actin") &&
          data.every(r=>r.split(",").length===keys.length && !/undefined|Infinity|NaN/.test(r)) &&
          data.filter(r=>r.split(",")[j]!=="").length===1600;
      } finally { URL.createObjectURL=saveURL; HTMLAnchorElement.prototype.click=click; }
    })()`), true);
    await performanceCheck(run, size, shot);
    await run(`$("linkSwitch").click();$("circuitSite").selectedIndex=0;$("circuitSite").onchange();$("testContact").click()`);
    assert.equal(await run(`!sim.p.connected && map.contact===+$("circuitSite").value && plot==="contact"`), true);
    await run(`for(const b of all("#circuitPlots button"))b.click();
      for(const d of all("#circuit details"))d.open=true`);
    for (const width of [320, 375, 690, 981, 1120, 1440]) {
      await size(width, 830);
      const issues = await run(`(()=>{render();return [...all("#circuit,#projection,#molecularStrip,.inspector,.plot-head,#circuitPlots,.keys")].filter(
        e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])})()`);
      assert.deepEqual(issues, [], `Circuit at ${width}px: ${JSON.stringify(issues)}`);
      if (width === 375) await shot("circuit-phone");
    }
    await size(1440, 920);
    assert.equal(await run(`document.querySelector('[data-type=D2]').click();tab("systems");chooseProbe(0);
      tab("circuit");switchWorkspace("loops");switchWorkspace("cell");
      sim.p.type==="D2" && sim.snc!==null && sim.c.nodes[map.probe].depth>0 && plot==="pairV"`), true);
    await run(`$("reset").click()`);
    assert.deepEqual(errors, []);
    console.log("SNc pair, contact, export and circuit layouts passed");
    const coords = await run(`(()=>{const r=$("neuron").getBoundingClientRect(),[x,y]=view.reconstruction.sections[15].site;
      return {x:r.left+x,y:r.top+y}})()`);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await send("Input.dispatchMouseEvent", { type, ...coords, button: "left", clickCount: 1 });
    }
    assert.notEqual(await run("map.probe"), 7);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...coords, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...coords, x: coords.x + 60, button: "left", buttons: 1 });
    await run("new Promise(resolve => requestAnimationFrame(() => resolve(true)))");
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...coords, x: coords.x + 60, button: "left" });
    assert.notEqual(await run("view.reconstruction.yaw"), -0.2);
    assert.equal(await run(`$("orient").click();chooseProbe(7);$("compareSites").click();capture.split.length`), 2000);
    assert.equal(await run(`capture.samples.slice(0,400).every((v,i)=>v[0]===Math.fround(capture.split[i]))`), true);
    assert.equal(await run(`$("leaveReplay").click();$("sample").value="l3";$("sample").onchange();sim.c.sites.length`), 5505);
    await shot("l3");
    await run(`$("inspectSite").click();$("singleSpine").selectedIndex=1;$("singleSpine").onchange();$("localEvent").click()`);
    assert.equal(await run(`sim.c.sites[map.contact].calcium>0`), true);
    await shot("spine");
    const state = `JSON.stringify([sim.time,sim.p,sim.c.orgSeed,sim.c.nodes[map.probe].v,sim.c.sites[map.contact],length])`;
    const beforeTrials = await run(state);
    await run(`$("pairedTrials").click()`);
    const waitForPair = async () => {
      const end = Date.now() + 15000;
      while (Date.now() < end && !await run(`$("trialProgress").hidden`)) await wait(120);
      assert.equal(await run(`$("trialData").hidden`), false);
    };
    await waitForPair();
    assert.equal(await run(`$("trialMethod").textContent.includes("#440:")`), true);
    await run(`$("trialTarget").value="reference";$("trialTarget").onchange();$("runPair").click()`);
    await waitForPair();
    assert.equal(await run(`$("trialMethod").textContent.includes("#1446:")`), true);
    assert.equal(await run(`$("trialGraph").querySelectorAll("polyline").length`), 2);
    await shot("paired");
    assert.equal(await run(`document.querySelector('[data-measure="2"]').click();
      $("trialCursor").value=250;$("trialCursor").oninput();$("trialTime").textContent`), "25 ms");
    assert.equal(await run(`(async()=>{
      const url=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
      let blob;
      try {
        URL.createObjectURL = b => { blob=b; return "blob:paired"; };
        HTMLAnchorElement.prototype.click=()=>{};
        $("saveTrials").click();
        const rows=(await blob.text()).split("\\r\\n");
        return rows.length===4005 && rows[1].includes("1446,Spine isolation") && !rows.some(row=>row.split(",").length!==10);
      } finally {URL.createObjectURL=url; HTMLAnchorElement.prototype.click=click;}
    })()`), true);
    await size(375, 812);
    await shot("paired-phone");
    assert.equal(await run(`$("trialPanel").scrollWidth <= $("trialPanel").clientWidth`), true);
    await run(`$("runSuite").click()`);
    await wait(180);
    assert.equal(await run(`$("stopTrials").click();$("trialProgress").hidden && !$("trialData").hidden`), true);
    await run(`$("close").click()`);
    assert.equal(await run(state), beforeTrials);
    await size(1440, 920);
    for (const key of ["ions","mito","energy","genes","glia"]) {
      await run(`document.querySelector('[data-system="${key}"]').click();$("localEvent").click();advance(10);render()`);
      assert.equal(await run(`!/undefined|NaN/.test($("systemReadings").innerText)`), true);
      await shot(key);
    }
    await run(`tab("inputs"); $("assay").click();document.querySelector('[data-current="130"]').click()`);
    await wait(200);
    assert.equal(await run(`Number.isFinite(Number($("step-130").textContent))`), true);
    await shot("clamp");
    await run(`$("close").click();$("allTrain").click();$("scrub").value=503;$("scrub").oninput()`);
    assert.equal(await run(`capture.samples[503][map.probe]===capture.frame.c.nodes[map.probe].v`), true);
    await shot("l3capture");
    await run(`$("leaveReplay").click();tab("spines");switchWorkspace("molecules","ampa");
      document.querySelector('[data-region="msn"]').click();switchWorkspace("cell");tab("inputs");
      $("inside").click();$("inside").click();tab("systems")`);
    assert.equal(await run(`sim.p.type==="L3" && $("releaseName").textContent==="Glu out"`), true);
    for (const width of [320,375,540,690,920,981,1060,1440,1900]) {
      await size(width, 830);
      const overflow = await run(`(()=>{render(); return [...all("header, nav, .plot-head, .inspector, .scroll, #systems, .system-grid, #scene")]
        .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2).map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth])})()`);
      assert.deepEqual(overflow, [], `${width}px: ${JSON.stringify(overflow)}`);
      if (width === 375) {
        await shot("phone3d");
        await run(`$("systems").scrollIntoView({block:"start"})`);
        await shot("phoneSystems");
        await run("window.scrollTo(0,0)");
      }
    }
    assert.deepEqual(errors, []);
    await size(1440, 920);
    assert.equal(await run(`$("sample").value="";$("sample").onchange();sim.c.nodes.length`), 60);
    await shot("cell");
    const [x, y] = await run(`(()=>{const r=$("neuron").getBoundingClientRect(), [x,y]=map.segments[14].site;return [r.left+x,r.top+y]})()`);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    }
    assert.equal(await run("map.probe"), 14);
    assert.equal(await run(`$("oneTrain").click();capture.samples.length`), 2000);
    const time = await run("sim.time");
    await run(`$("scrub").value=506;$("scrub").oninput()`);
    assert.equal(await run("sim.time"), time);
    assert.equal(await run("capture.frame.c.nodes[14].v"), await run("capture.samples[506][14]"));
    await shot("focal");
    console.log(await run(`$("allTrain").click();$("captureResult").innerText`));
    await shot("train");
    await run(`$("leaveReplay").click(); $("inside").click(); $("homeostasis").scrollIntoView({block:"center"})`);
    await shot("inside");
    assert.equal(await run(`$("somaPulse").click(); capture.frame.c.nodes[1].v >= -5`), true);
    await run(`$("leaveReplay").click(); $("inside").click(); setLayer("atp"); $("stepCell").click()`);
    assert.equal(await run("sim.time"), time + 401);
    assert.equal(await run(`$("compareSites").click();capture.split.length`), 2000);
    assert.equal(await run(`capture.samples.slice(0,400).every((x,i)=>x[0]===Math.fround(capture.split[i]))`), true);
    assert.equal(await run(`capture.samples.slice(400).some((x,i)=>Math.abs(x[0]-capture.split[i+400])>0.5)`), true);
    await shot("equal");
    await run(`$("leaveReplay").click()`);
    await size(375, 812);
    await run(`$("oneTrain").click(); setLayer("ca")`);
    await shot("phone-replay");
    await run(`$("leaveReplay").click()`);
    await run(`window.scrollTo(0,0); setLayer("ca");render()`);
    await shot("phone");
    await run(`$("inside").click()`);
    await shot("organelles");
    await run(`$("inside").click(); $("inputs").scrollIntoView({block:"start"})`);
    await shot("controls");
    for (const width of [320, 375, 540, 690, 720, 920, 921, 980, 981, 1060, 1250, 1440, 1900]) {
      await size(width, 830);
      const issues = await run(`(()=>{const out=[];window.scrollTo(0,0);for(const mode of ["inputs","spines","vesicles"]){
        tab(mode);if(document.body.scrollWidth>innerWidth)out.push([mode,document.body.scrollWidth]);
        for(const e of all("header, .plot-head, #scene, #siteReadings, .stim, #metrics, .workspaces, .keys, .inspector, .scroll")){
          if(e.clientWidth && e.scrollWidth>e.clientWidth+2)out.push([mode,e.id||e.className,e.scrollWidth-e.clientWidth])}
      }return out})()`);
      assert.deepEqual(issues, [], `${width}px: ${JSON.stringify(issues)}`);
    }
    await run(`tab("inputs"); $("param-nav").value = 0;$("param-nav").oninput();$("assay").click()`);
    assert.equal(await run(`$("results").innerText.includes("No spike at 800 pA")`), true);
    await run(`$("close").click(); $("reset").click(); tab("spines"); switchWorkspace("molecules","psd95");
      switchWorkspace("tissue","nigra"); switchWorkspace("tissue","hilus"); switchWorkspace("loops","redox"); switchWorkspace("cell");tab("inputs")`);
    assert.equal(await run(`(async()=>{
      const url=URL.createObjectURL, click=HTMLAnchorElement.prototype.click;
      let blob;
      try {
        URL.createObjectURL = b => { blob = b; return "blob:qa"; };
        HTMLAnchorElement.prototype.click = () => {};
        exportCSV();
        const [header, ...rows]=(await blob.text()).split("\\r\\n\\r\\n")[0].split("\\r\\n");
        const fields=header.split(",");
        return fields.includes("probe_mV") && fields.includes("released") && fields.includes("cell_ATP") && fields.includes("TCA")
          && rows.length===length && rows.every(row=>row.split(",").length===fields.length&&!/NaN|undefined|Infinity/.test(row));
      } finally {
        URL.createObjectURL=url; HTMLAnchorElement.prototype.click=click;
      }
    })()`), true);
    assert.deepEqual(errors, []);
    console.log("Spatial controls, captures, replay, clamp and workspace transitions passed");
  } finally {
    socket.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
