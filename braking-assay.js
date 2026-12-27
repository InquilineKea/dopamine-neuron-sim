"use strict";

function makeBrakingAssay(N,M,B) {
  const defaults={slowNa:true,halfNa:-40,inactivation:22,recovery:160,katp:.12,halfATP:2,
    refuel:900,volume:5000,caTau:95,leak:1,aType:1,cm:1,packet:600,oxidation:.001};
  const arms=["Original","Slow Na","KATP","Both"];
  function prepare(arm,edits={},warm=200) {
    if(!arms.includes(arm)) throw RangeError("Unknown SNc arm");
    const p={...M.defaults("D1","circuit"),...defaults,...edits};
    if(arm==="Original"||arm==="KATP") p.slowNa=false;
    if(arm==="Original"||arm==="Slow Na") p.katp=0;
    const cell=N.create(p);
    for(let i=0;i<warm;i++) N.advance(cell,p,0);
    return cell;
  }

  function terminal(p) {
    const q=B.config(1,{oxidation:p.oxidation}),a=B.create(q);
    let free=0;
    function advance(count,dt=.001) {
      if(count) free+=B.debit(a,count*p.packet);
      const uptake=free*(-Math.expm1(-10*dt));
      B.step(a,q,dt,uptake,count);
      free-=uptake;
    }
    function chase() {
      for(let i=0;i<400;i++) advance(0,.005);
      const residual=Math.max(...Object.values(B.audit(a)).map(Math.abs),Math.abs(free-a.sent+a.received));
      const quinone=a.dQ*B.units,dopal=a.dD*B.units;
      return {DA:a.sent,terminalATP:a.spent*B.units,quinone,dopal,adducts:quinone+dopal,residual};
    }
    return {advance,chase};
  }

  // Preserve the original 1.6 s experimental clock. A distal spike can
  // arise without an AIS spike, so also replay only latency-matched events.
  function protocol(start,current,onset,duration,ms=1600) {
    const cell=structuredClone(start),m=cell.meter,p=m.brake,soma=cell.nodes[0];
    const raw=terminal(p),matched=terminal(p),ais=cell.nodes[cell.ais],axon=cell.nodes[cell.axon];
    const links=cell.pending.map(t=>t-8-ais.last>=0 && t-8-ais.last<=5);
    let lastAIS=links.includes(true)?ais.last:-Infinity,linked=0,aisSpikes=0;
    const window=new Float64Array(50);
    let peakATP=0,peakCa=0,lastV=0,recovery=null,katp=0,minATP=m.atp;
    let load=0,late=0,spikes=0,end=onset+duration,minSlow=1;
    const initial=m.cost,ions=m.ca;
    for(let t=0;t<ms;t++) {
      const old=cell.arrivals,before=m.cost,n=soma.spikes,proximal=ais.spikes,distal=axon.spikes;
      N.advance(cell,p,t>=onset && t<end?current:0);
      if(axon.spikes!==distal) {
        const lag=axon.last-ais.last,paired=lag>=0 && lag<=5 && ais.last>lastAIS;
        links.push(paired);
        if(paired) lastAIS=ais.last;
      }
      const count=cell.arrivals-old;
      const eligible=count?+links.shift():0;
      raw.advance(count);
      matched.advance(eligible);
      linked+=eligible;
      const cost=m.cost-before;
      load+=cost-window[t%50];
      window[t%50]=cost;
      peakATP=Math.max(peakATP,load);
      peakCa=Math.max(peakCa,soma.ca);
      minATP=Math.min(minATP,m.atp);
      minSlow=Math.min(minSlow,soma.slow);
      katp=Math.max(katp,m.katp);
      if(t>=onset && t<end) {
        spikes+=soma.spikes-n;
        aisSpikes+=ais.spikes-proximal;
        if(t>=end-500) late+=soma.spikes-n;
        if(t>=end-250) lastV+=soma.v/250;
      }
      if(t>=end && soma.spikes>n && recovery===null) recovery=t+1-end;
    }
    // Equal post-train chemistry chase, not another simulated firing period.
    const direct=raw.chase(),paired=matched.chase();
    const residual=Math.max(direct.residual,paired.residual,
      Math.abs(m.atp-2500-(m.generated-m.cost)/(p.volume*602.2)));
    if(!(residual<1e-6)) throw Error("SNc budget imbalance");
    return {current,onset,duration,spikes,lateHz:duration>=500?2*late:null,
      plateau:duration>=250?lastV:null,blocked:duration>=500 && current>0 && spikes>=1 && !late && lastV>-50,
      recovery,aisSpikes,arrivals:cell.arrivals-start.arrivals,linked,linkedAdducts:paired.adducts,
      peakATP,peakCa,minATP,minSlow,katp,pumpATP:m.cost-initial,calciumIons:m.ca-ions,...direct,residual};
  }
  const schedules=[
    ["Tonic",0,0,1600],["Steady",2,0,1600],["Cue 400",125,400,150],
    ["Cue 700",125,700,150],["Burst",300,400,280],["Sustained",400,200,1000],
    ["Extreme",600,200,1000]
  ];
  function compare({current=400,katp=.12,refuel=900,ablate=false}={},progress=()=>{}) {
    if(!Number.isFinite(current)||current<100||current>650||!(katp>=0&&katp<=.3)||!(refuel>=400&&refuel<=1400))
      throw RangeError("Invalid SNc challenge");
    const groups=ablate?arms:["Original","Both"],rows=[];
    for(const arm of groups) {
      const cell=prepare(arm,{katp,refuel});
      for(const [schedule,drive,onset,duration] of schedules) {
        rows.push({arm,schedule,...protocol(cell,schedule==="Sustained"?current:drive,onset,duration)});
        progress(rows.length/(schedules.length*groups.length));
      }
    }
    return rows;
  }
  return {defaults,arms,schedules,prepare,protocol,compare,terminal};
}
const BrakingAssay=typeof module==="undefined"?makeBrakingAssay(Nigra,Striatum,Bouton):
  makeBrakingAssay(require("./nigra.js"),require("./model.js"),require("./bouton.js"));
if(typeof module!=="undefined") module.exports=BrakingAssay;
