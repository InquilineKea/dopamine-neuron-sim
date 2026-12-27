"use strict";

const BenchmarkPanel=(()=>{
  const seed=["seed","Seed",[187,523,719,919,1061,1301,1523,1747,2017,2243,2477,2879,3181,3433,3623,3851,4021,4253,4483,4621,4861,5101,5279,5521,5701]];
  const streamInputs=[["delay","Reward lag (ms)",[600,100,1500]],["noise","Unrelated inputs per trial",[0,1,2]],
    ["rival","Competing learned cue",["No","Yes"]],["spacing","Space training over 12 days",["No","Yes"]],
    ["distractors","Distractors after training",[256,2048]],seed];
  const channels={rewardAccuracy:"Reward accuracy",actionAccuracy:"Action accuracy",identityHit:"Identity / 32",
    identityBound:"Pattern bound",rewardBits:"Reward bits",actionBits:"Action bits",rewardPerM:"Reward bits / M ATP",
    actionPerM:"Action bits / M ATP",falseCredit:"Off-target credit",adducts:"Adducts",ATP:"Active ATP",DA:"DA"};
  const specs={
    interference:{
      title:"What survives interference?",caption:"200 synapses",
      inputs:[["patterns","Patterns",[16,8,32,64]],["trials","Total trials",[1000,4000,10000]],
        ["overlap","Shared core (of 40 active)",[0,8,16]],seed],
      plan:"All eight policies see the same cortical inputs. Inspect the weights before, halfway through and after the distractor sequence.",
      route:[["Encode","Pair partially overlapping cues with positive or negative reward prediction errors."],
        ["Interfere","Replace training patterns with fresh, unrelated distractors."],
        ["Probe","Corrupt a quarter of each cue. Read the weights without another reward. Chance is 50%."]],
      columns:{accuracy:"Accuracy",ampa:"Mean AMPA",peak:"Peak PKA",saturated:"Top AMPA bin",snr:"Signed SNR",weightBits:"Bits / site",
        patternBound:"Pattern bound",bits:"Reward bits / cue",bitsPerATP:"Bits / ATP",bitsPerDA:"Bits / DA",
        bitsPerAdduct:"Bits / adduct",DA:"DA",ATP:"ATP",quinone:"Quinone",dopal:"DOPAL"},
      note:"Bits / site measures local pattern membership, not reward. The whole-pattern contrastive bound uses 31 unseen alternatives. Resource scores use corrected reward bits summed over cues. Estimates can be negative; a dash means a zero denominator."
    },
    coincidence:{
      title:"Does timing still matter at equal PKA?",caption:"4 spines",
      inputs:[["tau","Eligibility lifetime (s)",[1,.5,2]],["dose","Molecules per packet",[600,300,900]],
        ["trials","Spatial histories",[32,64,128,256]],seed],
      plan:"Only calcium timing moves relative to a common spatial dopamine history. At +5 s, the replay arm imposes the entire +600 ms PKA trajectory, not just its peak.",
      route:[["Tag","Glutamate evokes a local calcium trace at four spines."],
        ["Pair","Move the same dopamine pulse from 500 ms before to 5 s after glutamate."],
        ["Read","Count retained AMPA at the exposed spine minus the mean of its three neighbors."]],
      columns:{delta4h:"AMPA excess 4 h",delta24h:"Excess 24 h",delta30m:"Excess 30 min",peak:"Peak PKA",
        eligibility:"Trace in first DA bin",write:"Write",ampa4h:"Target 4 h",ampa4hOff:"Other 4 h",t34:"Final pT34",pp1:"Final PP1"},
      note:"Positive delays mean dopamine after glutamate. Excess is a difference in modeled receptor counts, not a voltage change. Compare multiple seeds before interpreting small differences. The original write arm uses the AC1 trace instead of the new eligibility trace."
    },
    braking:{
      title:"Does somatic block stop release?",caption:"SNc cable",
      inputs:[["current","Sustained step (pA)",[400,200,250,300,350,450,500]],["katp","KATP scale",[.12,.06,.18]],
        ["refuel","ATP recovery (ms)",[900,650,1150]],["ablate","Include single brakes",["No","Yes"]]],
      plan:"Replay seven current schedules with and without the brakes. Late firing uses the last 500 ms of long steps. Peak ATP is modeled ion pump demand in a sliding 50 ms window.",
      route:[["Drive","Stimulate the soma. Slow sodium inactivation reduces the available channel fraction."],
        ["Brake","An ATP deficit increases KATP conductance at the soma and axon."],
        ["Trace","Compare every distal arrival against those preceded by a spike at the axon initial segment."]],
      columns:{peakCa:"Peak soma Ca",peakATP:"Peak ATP / 50 ms",pumpATP:"Total pump ATP",lateHz:"Late Hz",spikes:"Soma spikes",
        aisSpikes:"AIS spikes",arrivals:"Arrivals",linked:"Matched",minATP:"Min ATP (uM)",
        adducts:"Adducts",linkedAdducts:"Matched adducts",DA:"DA"},
      note:"Counts at soma and initial segment cover the injection. Arrivals cover all 1.6 s. Matched arrivals follow an initial-segment spike by at most 5 ms; this is a diagnostic, not proof of origin. The damage ranking can depend on this choice."
    },
    propagation:{
      title:"Where did the spike start?",caption:"SNc axon",
      inputs:[["current","Sustained step (pA)",[400,0,200,600]],["axonNa","Regional axon Na scale",[1,.8,1.2]],
        ["mito","Local mitochondrial supply",[1,.5,2]],["refine","Split axon segments",["No","Yes"]],
        ["fine","Use 0.05 ms steps",["No","Yes"]]],
      plan:"A 1 s step drives the soma. Trace each crossing from one segment to the next. The fork adds a simulated collateral. Low supply fixes the mitochondrial scale at 0.15.",
      route:[["Follow","Compare the axon initial segment (AIS), main tip and daughter branch."],
        ["Interrupt","Cut the connection just beyond the AIS halfway through the step. Does the train persist?"],
        ["Verify","Stimulate the isolated distal axon with ten brief current pulses as a positive control."]],
      columns:{tipSpikes:"Tip spikes",initial:"AIS",soma:"Soma",fromAIS:"From AIS",localTip:"Other origin",
        ambiguous:"Ambiguous",earlyThresholdLocal:"Other at -20 mV",back:"Toward AIS",afterTransit:"Final 490 ms",
        atFork:"Into fork",sideSpikes:"Daughter",mainSilent:"Main silent",sideSilent:"Daughter silent",
        pumpDemand:"Axon ATP demand",minLocal:"Min ATP (uM)",deficit:"Unpaid ATP",DA:"DA",adducts:"Adducts"},
      note:"A star marks unpaid pump work: exclude those runs from physiological comparisons. Origins are inferred, not measured. Silent means no terminal crossing within 5 ms of an incoming front. DA counts every main-tip arrival during the 1.6 s record; the daughter is a propagation probe only."
    },
    consolidation:{
      title:"What comes back after rest?",caption:"16 cues / 2 outputs",
      inputs:[["tau","Eligibility lifetime (s)",[1,.15,.3,.6,2,4]],["dose","DA per packet",[150,75,300]],...streamInputs],
      plan:"Compare seven storage and teaching conditions on the same trials. Inspect after training, after distractors or up to four weeks later. Rest advances only the synaptic state.",
      route:[["Recognize","Identify a trained pattern among 31 foils, without reward labels."],
        ["Predict","Read the expected outcome from a cue with 25% of contacts replaced."],
        ["Act","Choose left or right on a separate task. A cue's best action is independent of its reward label."]],
      columns:{...channels,fineReward:"Fine reward",fineAction:"Fine action",phospho:"Phospho",ampa:"Surface",
        psd:"Scaffold",spine:"Structure",latent:"Latent",saturated:"Saturated"},
      note:"Reward and action chance: 50%. Identity chance: 1 in 32. Fine readout rounds to 0.001 instead of 0.01. The five pools are mean absolute changes, not protein counts. Long AMPA assumes a 28-day sink. Erase deep clears the last three pools once, just after training."
    },
    credit:{
      title:"Which activity gets credit?",caption:"6 windows / 3 doses",
      inputs:streamInputs,
      plan:"Compare all 18 combinations on matched histories. The displayed candidate requires at least half of credit on target, no more damage than the 150-molecule policy and above-chance reward accuracy.",
      route:[["Tag","Every event leaves a decaying trace. Old traces can survive the next trial."],
        ["Compete","Add unrelated patterns or another familiar cue near reward delivery."],
        ["Score","Compare retained reward bits per million active ATP after interference."]],
      columns:{rewardPerM:channels.rewardPerM,falseCredit:channels.falseCredit,...channels},
      note:"Off-target credit is the share of the reinforcement gate assigned to other events, including earlier trials. This is a single-seed preview, not a validated optimum. ATP and damage exclude quiet maintenance."
    }
  };
  let factory,worker,rows=[],mode,traces;
  const fmt=x=>x==null?"\u2014":String(+x.toPrecision(4));
  function configure() {
    mode=$("benchMode").value;
    const s=specs[mode];
    rows=[];
    traces=null;
    $("benchTrace").hidden=true;
    $("benchInputs").replaceChildren();
    for(const [key,label,values] of s.inputs) {
      const node=document.createElement("label"),input=document.createElement("select");
      node.textContent=label;
      input.id="bench-"+key;
      for(const value of values) input.add(new Option(value,value));
      node.append(input);
      $("benchInputs").append(node);
    }
    $("benchMetric").replaceChildren();
    for(const [k,label] of Object.entries(s.columns)) $("benchMetric").add(new Option(label,k));
    $("benchTitle").textContent=s.title;
    $("benchCaption").textContent=s.caption;
    $("benchPlan").textContent=s.plan;
    $("benchStatus").textContent="Ready to run locally.";
    $("benchNote").textContent=s.note;
    $("benchIntro").hidden=false;
    $("benchIntro").innerHTML=`<div class="memory-route">${s.route.map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join("")}</div>`;
    $("benchResults").hidden=$("saveBench").disabled=true;
  }
  function slices() {
    const list=$("benchSlice");
    list.replaceChildren();
    if(mode==="propagation") {
      list.add(new Option("All protocols","all"));
      list.add(new Option("Funded only","funded"));
      $("benchArm").replaceChildren();
      traces.forEach(({row},j)=>$("benchArm").add(new Option(row.arm,j)));
      $("benchTime").selectedIndex=0;
      $("benchTrace").hidden=false;
      raster();
    } else if(mode==="consolidation") {
      for(const stage of ConsolidationAssay.stages) list.add(new Option(stage,stage));
      list.value="Interference";
    } else if(mode==="credit") {
      for(const dose of ConsolidationAssay.doses) list.add(new Option(`${dose} DA / packet`,dose));
      const cap=rows.find(r=>r.dose===150).adducts;
      const best=rows.filter(r=>r.falseCredit<=.5 && r.adducts<=cap && r.rewardAccuracy>.5 && r.rewardPerM>0)
        .sort((a,b)=>b.rewardPerM-a.rewardPerM)[0];
      list.value=best?.dose??150;
      $("benchNote").textContent=(best?`Best eligible run: ${best.tau} s, ${best.dose} DA per packet. `:
        "No tested setting met all three conditions. ")+specs.credit.note;
    } else if(mode==="coincidence") {
      list.add(new Option("Timing curve","curve"));
      for(const d of CoincidenceAssay.delays) list.add(new Option(`DA at ${d} ms`,d));
    } else {
      const values=rows.map(r=>r.schedule??r.distractors);
      for(const v of new Set(values)) list.add(new Option(mode==="braking"?v:`After ${v} distractors`,v));
      list.value=mode==="braking"?"Sustained":values.at(-1);
    }
  }
  function raster() {
    const {events,segments,row}=traces[+$("benchArm").value];
    const [start,end]=[[0,1000],[0,50],[475,525],[950,1000]][+$("benchTime").value];
    const canvas=$("benchRaster"),ctx=canvas.getContext("2d"),step=284/segments.length;
    const x=t=>100+1240*(t-start)/(end-start);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.font="25px monospace";
    for(let i=0;i<=4;i++) {
      const t=start+i*(end-start)/4;
      ctx.fillStyle="#233849";
      ctx.fillRect(x(t),15,2,290);
      ctx.fillStyle="#acbecb";ctx.textAlign="center";
      ctx.fillText(String(t),x(t),342);
    }
    ctx.textAlign="left";
    ctx.fillText("AIS",8,38);
    ctx.fillText(segments.at(-1).daughter?"Side":"Tip",8,302);
    const side=segments.findIndex(s=>s.daughter);
    if(side>0) {
      ctx.fillText("Tip",8,16+step*side);
      ctx.fillRect(100,16+step*side,1240,1);
    }
    for(const e of events) {
      if(e.ms<start||e.ms>end) continue;
      ctx.fillStyle=e.ambiguous?"#9eb1c0":e.from==null?"#ffb461":e.from>e.node?"#fa8291":"#66ead3";
      ctx.fillRect(x(e.ms)-2,18+step*e.node,5,Math.max(3,step-1));
    }
    $("benchTraceNote").textContent=`${row.arm}: ${row.tipSpikes} main tip crossings. `+
      (row.funded?"":"Unpaid ATP: diagnostic only. ")+
      "Time in ms, one row per segment. Amber: first crossing. Teal: outward. Pink: inward. Gray: ambiguous.";
    $("benchEvents").disabled=!events.length;
  }
  function render() {
    const key=$("benchMetric").value,slice=$("benchSlice").value;
    const columns=specs[mode].columns;
    const visible=rows.filter(r=>mode==="propagation"?slice==="all"||r.funded:
      mode==="consolidation"?r.stage===slice:mode==="credit"?r.dose===+slice:mode==="interference"?r.distractors===+slice:
      mode==="braking"?r.schedule===slice:slice==="curve"?r.arm==="Eligibility":
        r.delay===+slice || (slice==="5000" && r.arm==="Eligibility" && r.delay===600));
    const label=r=>mode==="credit"?`${r.tau} s`:r.funded===false?`${r.arm} *`:
      slice==="curve"?`${r.delay} ms`:slice==="5000" && r.delay===600?"Paired 600 ms":r.arm;
    const percent=k=>["accuracy","rewardAccuracy","actionAccuracy","fineReward","fineAction","falseCredit","identityHit","saturated"].includes(k);
    const fmtCell=(r,k)=>percent(k)&&r[k]!=null?`${(r[k]*100).toFixed(1)}%`:fmt(r[k]);
    const values=visible.map(r=>r[key]??0);
    const min=Math.min(0,...values),max=percent(key)?1:Math.max(0,...values);
    const position=x=>100*(x-min)/(max-min||1);
    $("benchPlot").innerHTML=visible.map(r=>{
      const x=position(r[key]??0),zero=position(0);
      return `<div><span>${label(r)}</span><i><b style="left:${Math.min(x,zero)}%;width:${Math.abs(x-zero)}%;background:var(--${x<zero?"gold":"green"})"></b></i><strong>${fmtCell(r,key)}</strong></div>`;
    }).join("");
    const keys=[key,...Object.keys(columns).filter(k=>k!==key)];
    $("benchHead").innerHTML="<th>Condition</th>"+keys.map(k=>`<th>${columns[k]}</th>`).join("");
    $("benchRows").innerHTML=visible.map(r=>`<tr><td>${label(r)}</td>${keys.map(k=>`<td>${fmtCell(r,k)}</td>`).join("")}</tr>`).join("");
    $("benchRows").closest(".defense-scroll").scrollLeft=0;
  }
  function stop(message) {
    worker?.terminate();
    worker=null;
    DefensePanel.lockTabs(false);
    $("benchFields").disabled=false;
    $("runBench").textContent="Run";
    $("benchProgress").hidden=true;
    $("benchStatus").textContent=message;
  }
  function run() {
    if(worker) return stop("Stopped.");
    const job={};
    for(const [key] of specs[mode].inputs) {
      const v=$("bench-"+key).value;
      job[key]=["ablate","refine","fine"].includes(key)?v==="Yes":["rival","spacing"].includes(key)?+(v==="Yes"):+v;
    }
    $("benchFields").disabled=true;
    $("benchProgress").value=0;
    $("benchProgress").hidden=false;
    $("runBench").textContent="Stop";
    $("benchStatus").textContent="Running matched conditions...";
    $("benchResults").hidden=$("saveBench").disabled=true;
    $("benchIntro").hidden=false;
    DefensePanel.lockTabs(true);
    try {
      const active=worker=factory();
      active.onerror=e=>{ if(active===worker) stop(e.message||"Worker unavailable."); };
      active.onmessage=({data})=>{
        if(worker!==active) return;
        if(data.error) return stop(data.error);
        if(data.progress!=null) { $("benchProgress").value=data.progress; return; }
        traces=data.traces;
        rows=data.rows.map(row=>({...job,...row,synthetic:Anatomy.synthetic}));
        slices();
        render();
        $("benchIntro").hidden=true;
        $("benchResults").hidden=$("saveBench").disabled=false;
        const anatomy=["interference","credit","consolidation"].includes(mode)?"":Anatomy.synthetic?" Generated anatomy.":" Reconstructed anatomy.";
        stop(`${rows.length} rows complete.${anatomy}`);
        if(matchMedia("(max-width:840px)").matches)
          $("benchTitle").scrollIntoView({block:"start"});
      };
      active.postMessage({benchmark:mode,job,cells:CellTraces,nigra:NigraTrace,
        path:{rates:PathwayData.rates,initial:PathwayData.initial}});
    } catch(e) { stop(e.message); }
  }
  function initialize(create) {
    factory=create;
    $("openBenchmarks").onclick=()=>DefensePanel.open("benchmarks");
    $("benchMode").onchange=configure;
    $("benchInputs").onchange=()=>{ if(rows.length) $("benchStatus").textContent="Settings changed. Results show the previous run."; };
    $("benchMetric").onchange=$("benchSlice").onchange=render;
    $("benchTime").onchange=$("benchArm").onchange=raster;
    for(const part of ["Events","Segments"]) $("bench"+part).onclick=()=>{
      const t=traces[+$("benchArm").value];
      const {arm,current,refine,fine,axonNa,mito}=t.row;
      const values=t[part.toLowerCase()].map(entry=>({arm,current,refine,fine,axonNa,mito,synthetic:Anatomy.synthetic,...entry}));
      downloadCSV(DefenseAssay.csv(values),`Striatum-axon-${part}.csv`);
    };
    $("runBench").onclick=run;
    $("saveBench").onclick=()=>downloadCSV(DefenseAssay.csv(rows),`Striatum-${mode}.csv`);
    configure();
  }
  return {initialize,close:()=>{ if(worker) stop("Stopped."); }};
})();
