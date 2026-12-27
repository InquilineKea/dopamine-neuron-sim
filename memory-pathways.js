"use strict";

function makeMemoryPathways(F,spines,stream,before=4000,after=2000) {
  const horizons=[1800,14400,86400];
  const fraction=x=>-Math.expm1(-x);
  const hill=x=>x*x/(1+x*x);
  const pool=60,domain=.04/.0016605; // molecules per uM in one 0.04 um^3 domain

  // Reversible two-state bath histories are conditioned on the actual
  // occupation at each end of the particle window. Integrate dwell time
  // exactly, even when several ligands visit a site in one integration bin.
  function history(o,g,src,i,source) {
    const step=o.stepMs,n=(before+after)/step,counts=new Float64Array(4*n);
    const initial=new Uint8Array(g.receptors),last=new Uint8Array(g.receptors);
    function add(spine,a,b) {
      while(a<b) {
        const j=Math.floor((a+before)/step),stop=Math.min(b,(j+1)*step-before);
        counts[4*j+spine]+=(stop-a)/step;
        a=stop;
      }
    }
    const field=F.trial(o,g,src,i,source,false,-1,(site,start,stop)=>{
      if(start===0) initial[site.id]=1;
      if(stop===F.end) last[site.id]=1;
      add(site.spine,start,stop);
    });
    const prior=[0,0,0,0],k=g.types[0];
    function extend(site,bound,back) {
      const random=stream(o.seed,i,(back?30000:31000)+site.id);
      let t=back?0:F.end;
      while(back?t>-before:t<after) {
        const rate=k.on*(bound?k.kd:o.bath);
        if(!rate) break;
        const dwell=-1000*Math.log(random())/rate;
        const stop=back?Math.max(-before,t-dwell):Math.min(after,t+dwell);
        if(bound) add(site.spine,Math.min(t,stop),Math.max(t,stop));
        t=stop; bound=!bound;
      }
    }
    for(let j=0;j<g.receptors;j++) {
      const s=g.sites[j];
      prior[s.spine]+=initial[j];
      extend(s,initial[j],true); extend(s,last[j],false);
    }
    return {field,prior,counts};
  }

  function costs() {
    return {campATP:0,phosphoATP:0,trafficATP:0,gProteinGTP:0,trafficGTP:0};
  }
  function state() {
    return {phos:0,arrest:0,internal:0,fast:0,slow:0,pde:0,kinase:0,pka:0,
      t34:0,t75:.5,pp1:1,camk:0,s845:0,s831:0,tag:0,write:0,drive:0,
      tonic:0,peak:0,area:0,basalPKA:0,fastIn:0,slowIn:0};
  }

  // Trafficking is a coupling-availability model. The incoming surface
  // occupancy replay stays clamped so every arm sees the same molecules.
  function cyclase(s,o,bound,ac1,dt,c) {
    const available=1-s.phos-s.arrest-s.internal;
    const phosphorylate=dt*o.grk*1.4*available*(o.holdD1?o.rest:bound)/pool;
    const recruit=dt*o.arrestin*.6*s.phos,detach=dt*.1*s.arrest;
    const internalize=dt*.025*s.arrest,recycle=dt*.004*s.internal;
    if(!o.holdD1) {
      s.phos+=phosphorylate-recruit-dt*.25*s.phos+detach;
      s.arrest+=recruit-detach-internalize;
      s.internal+=internalize-recycle;
    }
    if(!(available>=-1e-10 && s.phos>=0 && s.arrest>=0 && s.internal>=0)) throw Error("D1 balance");
    s.drive=bound*(available+.5*s.phos+o.endosome*s.internal);
    c.phosphoATP+=pool*phosphorylate;
    c.trafficATP+=pool*(8*internalize+5*recycle);
    c.trafficGTP+=pool*(2*internalize+recycle);
    c.gProteinGTP+=dt*6*s.drive;
    const ac5=o.ac5*(.12+1.2*s.drive),local=o.ac1*32*ac1*s.drive;
    const f=1.65*ac5+local,b=.35*ac5;
    const pde10=3.5*o.pde10,pde4=3*o.pde4*(1+o.feedback*s.pde);
    const kFast=pde10+pde4,kSlow=.16*pde10+.12*pde4;
    c.campATP+=dt*domain*(f+b);
    // Pooling preserves total volume, synthesis and enzyme capacity.
    if(o.split) {
      s.fastIn=(s.fast+dt*f)/(1+dt*kFast);
      s.slowIn=(s.slow+dt*b)/(1+dt*kSlow);
    } else {
      s.fastIn=s.slowIn=(s.fast+s.slow+dt*(f+b))/(2+dt*(kFast+kSlow));
    }
  }

  function kinase(s,o,fast,slow,mix,dt,c) {
    s.fast=s.fastIn+mix*(fast-s.fastIn);
    s.slow=s.slowIn+mix*(slow-s.slowIn);
    const activate=hill(s.fast/.48),feedback=hill(s.slow/.48);
    const on=o.holdPDE?.7*s.pde:o.feedback?2*feedback*(1-s.pde)*o.pde4:0;
    if(!o.holdPDE) s.pde+=dt*(on-.7*s.pde);
    c.phosphoATP+=dt*12*on;
    s.kinase+=dt*(activate-s.kinase)/(activate>s.kinase?.08:.22);
  }

  function signal(s,o,shared,ca,ac1,dt,c,pka) {
    const local=o.akap*s.kinase+(1-o.akap)*shared;
    s.pka=pka??local/(1+2*s.t75);
    const cdk5=.13*(1-s.t75),pp2a=.13*o.pp2a*(1+4*local+2*ca);
    const on34=o.t34KO?0:o.holdDARPP?o.pp2b*.45*s.t34:3*s.pka*(1-s.t34),pp2b=o.pp2b*(.45+2*ca);
    if(!o.holdDARPP) {
      s.t75+=dt*o.darpp*(cdk5-pp2a*s.t75);
      s.t34+=dt*o.darpp*(on34-pp2b*s.t34);
    }
    s.pp1=1/(1+8*s.t34);
    const auto=8*ca*(1-s.camk),on831=3*s.camk*(1-s.s831),on845=5*s.pka*(1-s.s845);
    s.camk+=dt*(auto-1.6*s.pp1*s.camk);
    s.s831+=dt*(on831-1.2*s.pp1*s.s831);
    s.s845+=dt*(on845-(s.pp1+pp2b)*s.s845);
    c.phosphoATP+=dt*(o.darpp*80*(cdk5+on34)+60*auto+60*(on831+on845));
    s.tag+=(1-s.tag)*dt*12*ca*s.camk;
    // No subtraction of the tonic input or access to the pulse time.
    if(o.tauE) {
      const e=s.eligibility??0;
      s.eligibility=e+dt*(4*ca*(1-e)-e/o.tauE);
    }
    s.write+=dt*(s.eligibility??ac1)*s.s831*s.s845*s.pka;
  }

  function clock(states,o,counts,offset,ca,ac1,dt,mix,c,clamp) {
    let fast=0,slow=0,shared=0;
    for(let j=0;j<4;j++) {
      const s=states[j];
      cyclase(s,o,counts[offset+j],ac1,dt,c);
      fast+=s.fastIn/4; slow+=s.slowIn/4;
    }
    for(const s of states) {
      kinase(s,o,fast,slow,mix,dt,c);
      shared+=s.kinase/4;
    }
    for(let j=0;j<4;j++) signal(states[j],o,shared,ca,ac1,dt,c,clamp?.[offset+j]);
  }

  function prepare(o,input,g,equilibrium) {
    const mean=pool*o.bath/(o.bath+g.types[0].kd),bath=Array(4).fill(mean);
    if(!equilibrium) {
      const states=Array.from({length:4},state),warm=costs(),baseline=costs();
      if(!o.darpp) for(const s of states) s.t75=0;
      for(let k=0;k<100000;k++) clock(states,o,bath,0,0,0,.02,0,warm);
      for(let k=0;k<100;k++) clock(states,o,bath,0,0,0,.01,0,baseline);
      equilibrium={initial:states[0],baseline};
    }
    const dt=o.stepMs/1000,mix=fraction(dt*o.neck);
    const cue=input.traces[+o.glutamate],calcium=[];
    let prime=0,ac1=0;
    for(let ms=-before;ms<after;ms+=o.stepMs) {
      let ca=0;
      for(let j=0;j<o.stepMs;j++) {
        const x=cue[ms+j+o.delay]??0;
        ca+=x/(.08+x)/o.stepMs;
      }
      prime+=dt*4*(ca-prime);
      ac1+=dt*4*(prime-ac1);
      calcium.push({ms,ca,ac1});
    }
    // Freeze only after equilibration. The fixed-gain control pays for
    // basal cycling and still sees all acute occupancy and calcium changes.
    const regulation={...o,rest:mean,holdD1:["receptor","all"].includes(o.clamp),
      holdPDE:["pde","all"].includes(o.clamp),holdDARPP:["darpp","all"].includes(o.clamp)};
    return {initial:equilibrium.initial,baseline:equilibrium.baseline,dt,mix,calcium,regulation};
  }
  function cascade(o,prepared,counts,record=false,index=0,control={}) {
    const {initial,dt,mix,calcium}=prepared;
    const states=Array.from({length:4},()=>({...initial})),c=costs(),trace=[];
    if(o.shufflePast) {
      // Permute complete histories, not individual time bins. Include
      // fixed points so the new assignment is independent of spine index.
      const random=stream(o.seed,index,41000),order=[0,1,2,3],original=counts;
      for(let j=3;j>0;j--) {
        const k=Math.floor(random()*(j+1));
        [order[j],order[k]]=[order[k],order[j]];
      }
      counts=original.slice();
      for(let t=0;t<4*before/o.stepMs;t+=4)
        for(let j=0;j<4;j++) counts[t+j]=original[t+order[j]];
    }
    for(let i=0;i<calcium.length;i++) {
      const {ms,ca,ac1}=calcium[i];
      clock(states,prepared.regulation,counts,4*i,ca,ac1,dt,mix,c,control.clamp);
      for(let j=0;j<4;j++) {
        const s=states[j];
        if(control.record) control.record[4*i+j]=s.pka;
        if(control.monitor) {
          s.maxPKA=Math.max(s.maxPKA??0,s.pka);
          if(ms===0) s.atDA=s.eligibility??0;
        }
        if(ms>=-4000 && ms< -3200) {
          s.tonic+=s.drive*dt/.8; s.basalPKA+=s.pka*dt/.8;
        }
        if(ms>=0 && ms<500) {
          s.peak=Math.max(s.peak,s.pka);
          s.area+=dt*s.pka;
        }
        if(record && ms%10===0) trace.push({ms:ms+o.stepMs,spine:j+1,bound:counts[4*i+j],ca,ac1,
          coupling:s.drive,grk:s.phos,arrestin:s.arrest,internal:s.internal,fast:s.fast,slow:s.slow,
          pde4:s.pde,pka:s.pka,t34:s.t34,t75:s.t75,pp1:s.pp1,camk:s.camk,s831:s.s831,
          s845:s.s845,tag:s.tag,write:s.write});
      }
    }
    return {states,c,trace};
  }

  // Competing exponential clocks on a finite number of potential capture
  // sites. Sample each fate once and query that same history at all ages.
  function retain(o,s,i,j) {
    const r=stream(o.seed,i,40000+j),log=()=>-Math.log(r());
    const write=fraction(o.gain*s.write);
    const epochs=horizons.map(seconds=>({seconds,made:0,lost:0,soluble:0,scaffold:0,stable:0,stableTime:0,
      ampa:32,filaments:40,traffic:0,remodel:0}));
    for(let k=0;k<40;k++) {
      const produced=r()<write*o.translation,at=2+90*log(),expire=at+1800*log();
      // Integral of tag(t)/120 from synthesis to capture, tau_tag=2400 s.
      const remaining=s.tag*Math.exp(-(at-2)/2400),threshold=log()/20;
      const bind=threshold<remaining?at-2400*Math.log1p(-threshold/remaining):Infinity;
      const stable=r()<o.stabilize,loss=bind+(stable?o.lifetime*3600:7200)*log();
      const dock=bind+180*log(),grow=bind+600*log();
      const leave=loss+600*log(),shrink=loss+1800*log();
      const early=r()<write,earlyLoss=2+1200*log();
      for(const e of epochs) {
        const t=e.seconds;
        const captured=produced && bind<expire && bind<=t;
        if(captured && stable) e.stableTime+=Math.min(t,loss)-bind;
        if(produced && at<=t) {
          e.made++;
          if(captured && t<loss) { e.scaffold++; e.stable+=+stable; }
          else if(!captured && t<expire) e.soluble++;
          else e.lost++;
        }
        const anchored=captured && dock<loss && dock<=t;
        const enlarged=captured && grow<loss && grow<=t;
        e.ampa+=+(anchored && t<leave || early && t<earlyLoss);
        e.filaments+=+(enlarged && t<shrink);
        e.traffic+=+early+ +(early && earlyLoss<=t)+ +anchored+ +(anchored && leave<=t);
        e.remodel+=+enlarged+ +(enlarged && shrink<=t);
      }
    }
    // Stationary exchangeable AMPA and actin pools. Do not decode tiny
    // residual differences between deterministic exponential tails.
    for(let k=0;k<36;k++) {
      let on=r()<.5,last=0;
      for(const e of epochs) {
        if(r()<.5*fraction((e.seconds-last)/(k<16?900:3600))) on=!on;
        if(k<16) e.ampa+=+on; else e.filaments+=+on;
        last=e.seconds;
      }
    }
    const site={head:.55,width:.15,resistance:100};
    spines.initialize(site);
    const z=site.mol;
    for(const e of epochs) {
      if(e.made!==e.lost+e.soluble+e.scaffold) throw Error("Protein ledger imbalance");
      for(const p of [z.a12,z.a23]) {
        p.psd=p.total*e.ampa/100;
        p.surface=(p.total-p.psd)/3; p.recycling=p.total-p.psd-p.surface;
      }
      z.actin=e.filaments/100;
      spines.apply(site);
      e.head=site.head;
      e.neck=site.resistance;
      // Relative current through a 1 nS reference conductance in series
      // with the spine neck. This is not a measured somatic EPSP.
      e.strength=1.1*site.efficacy/(1+.001*e.neck*site.efficacy);
    }
    return epochs;
  }
  return {before,after,horizons,history,prepare,cascade,retain,costs,
    extended:()=>makeMemoryPathways(F,spines,stream,6000,3000)};
}
const MemoryPathways=typeof module==="undefined"?makeMemoryPathways(TargetField,SpineDynamics,MolecularNoise.stream):
  makeMemoryPathways(require("./target-field.js"),require("./spine-dynamics.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=MemoryPathways;
