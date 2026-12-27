"use strict";

const BenchmarkPanel=(()=>{
  const seed=["seed","Seed",[187,523,719,919,1061,1301,1523,1747,2017,2243,2477,2879,3181]];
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
    }
  };
  let factory,worker,rows=[],mode;
  const fmt=x=>x==null?"\u2014":String(+x.toPrecision(4));
  function configure() {
    mode=$("benchMode").value;
    const s=specs[mode];
    rows=[];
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
    if(mode==="coincidence") {
      list.add(new Option("Timing curve","curve"));
      for(const d of CoincidenceAssay.delays) list.add(new Option(`DA at ${d} ms`,d));
    } else {
      const values=rows.map(r=>r.schedule??r.distractors);
      for(const v of new Set(values)) list.add(new Option(mode==="braking"?v:`After ${v} distractors`,v));
      list.value=mode==="braking"?"Sustained":values.at(-1);
    }
  }
  function render() {
    const key=$("benchMetric").value,slice=$("benchSlice").value;
    const columns=specs[mode].columns;
    const visible=rows.filter(r=>mode==="interference"?r.distractors===+slice:
      mode==="braking"?r.schedule===slice:slice==="curve"?r.arm==="Eligibility":
        r.delay===+slice || (slice==="5000" && r.arm==="Eligibility" && r.delay===600));
    const label=r=>slice==="curve"?`${r.delay} ms`:slice==="5000" && r.delay===600?"Paired 600 ms":r.arm;
    const fmtCell=(r,k)=>k==="accuracy"?`${(r[k]*100).toFixed(1)}%`:fmt(r[k]);
    const values=visible.map(r=>r[key]??0);
    const min=Math.min(0,...values),max=key==="accuracy"?1:Math.max(0,...values);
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
      job[key]=key==="ablate"?v==="Yes":+v;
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
        rows=data.rows.map(row=>({...job,...row,synthetic:Anatomy.synthetic}));
        slices();
        render();
        $("benchIntro").hidden=true;
        $("benchResults").hidden=$("saveBench").disabled=false;
        const anatomy=mode==="interference"?"":Anatomy.synthetic?" Generated anatomy.":" Reconstructed anatomy.";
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
    $("runBench").onclick=run;
    $("saveBench").onclick=()=>downloadCSV(DefenseAssay.csv(rows),`Striatum-${mode}.csv`);
    configure();
  }
  return {initialize,close:()=>{ if(worker) stop("Stopped."); }};
})();
