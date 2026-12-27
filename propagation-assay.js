"use strict";

function makePropagationAssay(N,S) {
  const protocols={
    "Shared Na":{},
    "Separate Na":{regional:true},
    "Local ATP":{regional:true,local:true},
    "Fork":{regional:true,local:true,fork:true},
    "Low supply":{regional:true,local:true,fork:true,mito:.15},
    "Weak daughter":{regional:true,local:true,fork:true,daughterNa:.2},
    "Cut mid-step":{interrupt:true},
    "Isolated":{cut:true},
    "Distal control":{cut:true,stimulate:true}
  };

  // Split cable segments in series, conserving both total membrane area and
  // integrated axial resistance. A collateral is a hypothetical extra load.
  function prepare(o) {
    const cell=S.prepare("Both",{},0),p=cell.meter.brake;
    cell.fine=o.fine;
    const {sections,ais}=N.reconstruct(),nodes=cell.nodes;
    const parts=o.refine?2:1,original=nodes.splice(ais+1);
    const cable=sections.slice(ais+1),branchAt=Math.floor(cable.length*.55);
    const meta=[{length:sections[ais].length,resistance:sections[ais].resistance}];
    function append(from,parent,diameter,daughter) {
      for(let j=from;j<cable.length;j++) {
        const section=cable[j],near=j<cable.length*.4;
        for(let k=0;k<parts;k++) {
          const prev=meta[parent-ais],resistance=section.resistance/parts/diameter**2;
          const x=structuredClone(original[j]);
          x.parent=parent;
          x.link=o.cut && parent===ais?0:2/(prev.resistance+resistance);
          x.cap*=diameter/parts;
          if(o.regional) x.nav={density:(near?72:58)*(daughter?o.daughterNa:1)*o.axonNa,
            shift:near?2:4,speed:near?.95:.85,recovery:near?185:210};
          parent=nodes.push(x)-1;
          meta.push({resistance,length:section.length/parts,daughter});
        }
      }
      return parent;
    }
    const tip=cell.axon=append(0,ais,1,false),fork=ais+branchAt*parts;
    const side=o.fork?append(branchAt,fork,.8,true):null;
    if(o.regional) {
      nodes[0].nav={density:28,shift:0,speed:1,recovery:160};
      nodes[ais].nav={density:100,shift:-1,speed:1.05,recovery:145};
    }
    for(let j=0;j<meta.length;j++) {
      const x=nodes[ais+j],m=meta[j],area=x.cap*100;
      m.parent=x.parent;
      m.cost=0;
      // Equivalent cylinder volume from membrane area and path length.
      const volume=area**2/(4*Math.PI*m.length);
      if(o.local) x.local={atp:2500,katp:0,units:volume*602.2,min:2500,generated:0,deficit:0,
        mito:o.mito*(m.daughter?.65:1)};
    }
    const times=[[],[]],thresholds=[-5,-20];
    const last=thresholds.map(()=>new Float64Array(nodes.length).fill(-Infinity));
    cell.projection={step(i,x,v,time,dt,inward) {
      for(let k=0;k<thresholds.length;k++) {
        const level=thresholds[k];
        if(x.v<level && v>=level && time-last[k][i]>2) {
          last[k][i]=time;
          times[k].push({i,t:time-dt*(v-level)/(v-x.v),sample:time});
        }
      }
      const cost=inward*dt*1e-15/(3*1.602176634e-19);
      meta[i-ais].cost+=cost;
      if(!x.local) return;
      const l=x.local;
      const supply=dt*(3000-l.atp)*(.1+l.mito)/150*l.units;
      l.generated+=supply;
      const available=l.atp*l.units+supply;
      l.deficit+=Math.max(0,cost-available);
      l.atp=Math.max(0,available-cost)/l.units;
      l.min=Math.min(l.min,l.atp);
      l.katp=p.katp/(1+((l.atp/(3000-l.atp))/p.halfATP)**4);
    }};
    return {cell,p,meta,times,ais,fork,tip,side,cutAt:o.cut?0:o.interrupt?900:Infinity};
  }

  // Chase ordered fronts on adjacent segments, never a direct AIS-to-tip
  // time match. An incoming event may continue once along each outgoing edge.
  function fronts(events,prep) {
    const {ais,meta,tip,side,fork,cutAt}=prep;
    const neighbors=meta.map(()=>[]),previous=new Map(),chain=[];
    for(let j=1;j<meta.length;j++) {
      const parent=meta[j].parent;
      neighbors[j].push(parent);
      neighbors[parent-ais].push(ais+j);
    }
    for(const {i,t,sample} of events.slice().sort((a,b)=>a.t-b.t)) {
      const candidates=neighbors[i-ais].map(k=>previous.get(k)).filter(e=>
        e && t-e.t>0 && t-e.t<=1.2 && !e.next.has(i) && e.from!==i &&
        !(t>cutAt && Math.min(i,e.i)===ais));
      const source=candidates.length===1?candidates[0]:null;
      const e={i,t,sample,from:source?.i,root:source?.root??i,next:new Map(),
        ambiguous:candidates.length>1 || !!source?.ambiguous};
      for(const candidate of candidates) candidate.next.set(i,e);
      previous.set(i,e);
      chain.push(e);
    }
    const during=chain.filter(e=>e.sample>400.00001 && e.sample<=1400.00001);
    const outward=during.filter(e=>e.i===fork && e.from===fork-1);
    function passes(e,end) {
      let j=end===side?tip+1:fork+1;
      while(e && j<=end) e=e.next.get(j++);
      return !!e && !e.ambiguous;
    }
    // A broken link in the reconstruction is not necessarily a failed AP.
    // Also ask whether the terminal crossed at all within 5 ms.
    function silent(end) {
      const hits=chain.filter(e=>e.i===end);
      return outward.filter(e=>!hits.some(x=>x.t>=e.t && x.t-e.t<=5)).length;
    }
    const main=during.filter(e=>e.i===tip);
    const fromAIS=main.filter(e=>!e.ambiguous && e.root===ais).length;
    const ambiguous=main.filter(e=>e.ambiguous).length;
    const roots=during.filter(e=>e.from==null && e.i!==ais && !e.ambiguous);
    const back=during.filter(e=>e.i===ais && e.from>ais).length;
    const histogram=new Map();
    for(const e of roots) histogram.set(e.i,(histogram.get(e.i)??0)+1);
    const focus=[...histogram.keys()].sort((a,b)=>histogram.get(b)-histogram.get(a))[0];
    return {chain,summary:{tipSpikes:main.length,fromAIS,ambiguous,localTip:main.length-fromAIS-ambiguous,
      lateTip:main.filter(e=>e.sample>900.00001).length,afterTransit:main.filter(e=>e.sample>910.00001).length,
      ectopicCandidates:roots.length,
      focus:focus==null?null:focus-ais,back,atFork:side?outward.length:null,
      mainUnlinked:side?outward.filter(e=>!passes(e,tip)).length:null,
      sideUnlinked:side?outward.filter(e=>!passes(e,side)).length:null,
      mainSilent:side?silent(tip):null,sideSilent:side?silent(side):null,
      sideSpikes:side?during.filter(e=>e.i===side).length:null}};
  }

  function simulate(arm,{current=400,axonNa=1,refine=false,fine=false,mito}={},record=false) {
    if(!Object.hasOwn(protocols,arm)||!Number.isFinite(current)||current<0||current>600||
       ![.8,1,1.2].includes(axonNa)||typeof refine!=="boolean"||typeof fine!=="boolean"||
       (mito!=null && ![.15,.5,1,2].includes(mito))) throw RangeError("Invalid propagation protocol");
    const o={daughterNa:1,mito:1,axonNa,refine,fine,...protocols[arm]};
    if(mito!=null && arm!=="Low supply") o.mito=mito;
    const prep=prepare(o),{cell,p,ais,meta,times,tip}=prep;
    const bouton=S.terminal(p);
    let soma=0,initial=0,lateSoma=0,lateAIS=0;
    cell.axonInput={index:tip-2*(refine?2:1),current:0};
    for(let ms=0;ms<1800;ms++) {
      const count=cell.arrivals,ns=cell.nodes[0].spikes,na=cell.nodes[ais].spikes;
      const on=ms>=400 && ms<1400;
      if(ms===prep.cutAt) cell.nodes[ais+1].link=0;
      cell.axonInput.current=o.stimulate && on && (ms-400)%100<2?90:0;
      N.advance(cell,p,on?current:0);
      if(ms>=200) bouton.advance(cell.arrivals-count);
      if(on) {
        soma+=cell.nodes[0].spikes-ns;
        initial+=cell.nodes[ais].spikes-na;
        if(ms>=900) {
          lateSoma+=cell.nodes[0].spikes-ns;
          lateAIS+=cell.nodes[ais].spikes-na;
        }
      }
    }
    const {chain,summary}=fronts(times[0],prep),alternative=fronts(times[1],prep).summary;
    const segments=meta.map((m,j)=>{
      const x=cell.nodes[j+ais],l=x.local;
      return {offset:j,parent:j?x.parent-ais:null,length:m.length,daughter:!!m.daughter,
        density:x.nav?.density??90,spikes:x.spikes,cost:m.cost,low:l?.min??null,
        generated:l?.generated??0,deficit:l?.deficit??0,
        residual:l?Math.abs((l.atp-2500)*l.units-l.generated+m.cost-l.deficit):0};
    });
    const sum=k=>segments.reduce((s,m)=>s+m[k],0);
    const delivered=bouton.chase(),deficit=sum("deficit");
    const error=Math.max(...segments.map(m=>m.residual),delivered.residual);
    if(!(error<.001)) throw Error("Axonal ATP or terminal imbalance");
    const row={arm,current,refine,fine,axonNa:o.regional?axonNa:1,mito:o.local?o.mito:null,soma,initial,lateSoma,lateAIS,...summary,
      earlyThresholdLocal:alternative.localTip,earlyThresholdAIS:alternative.fromAIS,
      pumpDemand:sum("cost"),generated:sum("generated"),deficit,
      minLocal:o.local?Math.min(...segments.map(m=>m.low)):null,
      funded:deficit===0,DA:delivered.DA,adducts:delivered.adducts,error};
    if(!record) return row;
    const events=chain.map(e=>({ms:e.t-400,node:e.i-ais,from:e.from==null?null:e.from-ais,
      origin:e.ambiguous?null:e.root-ais,ambiguous:e.ambiguous}));
    return {row,events,segments};
  }
  function compare(job,progress=()=>{}) {
    const list=Object.keys(protocols);
    return list.map((arm,i)=>{
      const result=simulate(arm,job,true);
      progress((i+1)/list.length);
      return result;
    });
  }
  return {prepare,fronts,protocols,simulate,compare};
}
const PropagationAssay=typeof module==="undefined"?makePropagationAssay(Nigra,BrakingAssay):
  makePropagationAssay(require("./nigra.js"),require("./braking-assay.js"));
if(typeof module!=="undefined") module.exports=PropagationAssay;
