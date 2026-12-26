"use strict";

function makeRenewalBranch(C,stream) {
  const steps=144,seconds=86400/steps,dt=24/steps;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const hill=(x,k)=>x*x/(k*k+x*x);
  const genes=["psd","zeta","iota"];
  const capacities={psd:10,zeta:6,iota:6,ampa:14};
  const proteins=Object.keys(capacities);
  const tables=new Map();

  // A reduced capacity curve, not a 600 s Euler step on the 10 ms ETC.
  // Tabulate the actual glycolysis / TCA / I-V solver at fixed ATP/ADP.
  function capacity(p) {
    const key=JSON.stringify([p.glucose,p.oxygen,p.glycolysis,p.tca,p.ci,p.cii,p.ciii,p.civ,p.cv]);
    if(tables.has(key)) return tables.get(key);
    const table=[];
    for(let j=0;j<=32;j++) {
      const x={id:1,length:10,atp:.65,mito:0};
      C.initialize({nodes:[x]});
      x.mitoPower=j/20;
      let net=0,ox=0;
      for(let t=0;t<7000;t++) {
        C.respiration(x,p);
        if(t>=6000) {
          net+=x.bio.production-x.bio.investment;
          ox+=x.bio.cv;
        }
      }
      table.push({net:Math.max(0,net/1000),ox:ox/1000});
    }
    tables.set(key,table);
    return table;
  }
  function spine(id) {
    return {id,alive:true,tag:0,induce:0,ca:0,drive:0,head:1,psd:0,zeta:0,iota:0,ampa:0,
      old:{psd:0,zeta:0,iota:0,ampa:0},rings:[{p:0,bound:false},{p:0,bound:false}],
      cam:0,renew:0,captured:0,imported:0,donated:0,reference:0};
  }
  function create(o,p,basal,count=128) {
    const curve=capacity({...p,cv:o.oxphos});
    const zones=Array.from({length:count},(_,i)=>({
      id:i,r:stream(o.seed,i,1401),metabolic:stream(o.seed,i,1402),
      sites:Array.from({length:4},(_,j)=>spine(4*i+j)),
      ribosomes:Array.from({length:o.ribosomes},(_,j)=>({id:j,job:null})),
      rna:[],cargo:[],atp:10000,energy:0,activity:0,ca:0,mitoCa:0,power:0,
      nadph:1,ros:0,load:0,repair:1,deficit:0,pruned:0,hits:0,translated:0,
      spent:0,stalled:0,near:0,requests:0
    }));
    const mitochondria=Array.from({length:count/2},(_,i)=>({
      id:i,pos:o.position==="far"?1:0,damage:0,calcium:0,random:stream(o.seed,i,1410)}));
    const book={initial:count*10000,production:0,overflow:0,atp:0,gtp:0,amp:0,
      basal:0,signaling:0,translation:0,traffic:0,kinases:0,repair:0,unfunded:0,
      initiated:0,translated:0,incorporated:0,expired:0,removed:0,recruited:0,released:0,
      removedAMPA:0,exchanges:0,phosphorylated:0,bindings:0,moves:0,buffered:0,oxATP:0,
      hits:0,lost:0,marked:0,markedAMPA:0,markedPSD:0,stalls:0,maintenanceAA:0};
    return {o,curve,zones,mitochondria,book,basal,time:0,chased:false};
  }
  function spend(b,z,key,atp,gtp=0,amp=0,partial=false) {
    const need=atp+gtp+amp;
    if(!(need>=0)) throw Error("Invalid local demand");
    if(!need) return 1;
    const paid=need<=z.energy?need:partial?z.energy:0,ratio=paid/need;
    z.energy-=paid;
    z.spent+=paid;
    b[key]+=paid; b.atp+=ratio*atp; b.gtp+=ratio*gtp; b.amp+=ratio*amp;
    if(paid<need) { b.unfunded+=need-paid; z.stalled++; b.stalls++; }
    return ratio;
  }
  function buffer(branch,z,m,side) {
    const near=m.pos===side;
    if(branch.tracking) z.nearNow=near;
    z.near+=+near;
    z.local=(near?.78:.27)*(1-m.damage);
    const affinity=branch.o.buffer*z.local;
    const uptake=z.ca*affinity/(1+affinity);
    z.ca-=uptake; m.calcium+=uptake; branch.book.buffered+=uptake;
  }
  function supply(branch,z,m,age) {
    const {o,curve,book:b,basal}=branch;
    z.mitoCa=m.calcium;
    const x=Math.min(32,20*z.local*(1+.4*m.calcium/(.25+m.calcium)));
    const i=Math.floor(x),a=curve[i],d=curve[Math.min(i+1,32)];
    const net=a.net+(d.net-a.net)*(x-i),ox=a.ox+(d.ox-a.ox)*(x-i);
    const generated=seconds*o.supply*(35+225*net);
    z.power=generated/seconds;
    b.production+=generated; b.oxATP+=seconds*o.supply*225*ox;
    z.energy=z.atp+generated;
    const aa=4*190000*Math.LN2*dt/72;
    const paid=spend(b,z,"basal",seconds*(basal.campATP+basal.phosphoATP+basal.trafficATP)+aa,
      seconds*(basal.gProteinGTP+basal.trafficGTP)+2*aa,aa,true);
    b.maintenanceAA+=paid*aa;
    z.deficit=1-paid;
    z.repair=clamp((1-.65*age)*z.nadph*paid*o.proteostasis);
    if(z.requests) {
      const fraction=spend(b,z,"signaling",z.signalATP,z.signalGTP,0,true);
      const calcium=1/(1+.35*z.ca);
      if(branch.tracking) z.funded=fraction*calcium;
      for(const s of z.sites) if(s.alive) {
        const stimulus=s.drive*fraction*calcium*(o.remodel?s.head:1);
        s.induce=clamp(s.induce+stimulus);
        const permission=o.protocol==="capture"?1:o.tagFloor+(1-o.tagFloor)*hill(stimulus,.25);
        s.tag=clamp(s.tag+fraction*s.ca*calcium*permission);
      }
    }
  }
  function stimulate(z,drives,tags,atp,gtp) {
    z.requests++;
    z.signalATP=(z.signalATP||0)+atp;
    z.signalGTP=(z.signalGTP||0)+gtp;
    for(let j=0;j<4;j++) {
      const s=z.sites[j];
      if(!s.alive) continue;
      s.drive+=drives[j]; s.ca+=tags[j];
      z.ca+=tags[j]*.35;
    }
  }
  // The changing-task assay observes local biochemical events during
  // acquisition. Interventions start only after the common pulse label.
  function track(branch) {
    const {o,book:b}=branch;
    branch.tracking=true;
    Object.assign(b,{arcEvents:0,homerEvents:0,calcEvents:0,upsEvents:0,lysEvents:0,pruneEvents:0,
      endocytosed:0,reused:0,delivered:0,policyEq:0,forgetEq:0,dockEq:0,taggedNear:0,tagHours:0});
    for(const z of branch.zones) {
      z.forget=stream(o.seed,z.id,1910);
      z.arc=z.recycle=z.anchor=z.funded=0;
      for(const s of z.sites) {
        s.evidence=s.repeat=s.confidence=s.complement=s.unpaired=s.recent=s.protect=0;
      }
    }
  }
  function charge(branch,z,key,atp,gtp=0) {
    const paid=spend(branch.book,z,"traffic",atp,gtp);
    if(paid) branch.book[key]+=atp+gtp;
    return paid;
  }
  function trace(branch,z) {
    const {o}=branch;
    let anchor=0;
    z.arc*=Math.exp(-dt/5);
    for(const s of z.sites) if(s.alive) {
      s.evidence*=Math.exp(-dt/30);
      s.repeat*=Math.exp(-dt/96);
      s.recent*=Math.exp(-dt/6);
      s.unpaired*=Math.exp(-dt/1.5);
      // Separate events must coincide with a residual trace. Calcium-only
      // sleep replay can reactivate a synapse but cannot manufacture a D1 hit.
      const paired=clamp((z.episode?.[s.id%4]??0)*z.funded),ca=clamp(s.ca*z.funded);
      s.lastPair=paired;
      if(ca && charge(branch,z,"policyEq",8)) {
        s.repeat=clamp(s.repeat+s.evidence*paired);
        s.evidence=clamp(s.evidence+paired);
        s.unpaired=clamp(s.unpaired+ca*(1-paired));
        s.recent=clamp(s.recent+ca);
        z.arc=clamp(z.arc+paired);
      }
      s.confidence=clamp(.3*s.evidence+.5*s.repeat+.2*s.cam*hill(s.evidence+s.repeat,.2));
      anchor=Math.max(anchor,s.confidence);
    }
    for(const s of z.sites) {
      const source=o.gate==="shuffled"?z.sites[(s.id+1)%4]:s;
      s.protect=source.alive?source.confidence:0;
    }
    z.anchor=anchor;
    z.episode=null;
    if(branch.chased) {
      branch.book.tagHours+=dt*anchor;
      if(z.nearNow) branch.book.taggedNear+=dt*anchor;
    }
  }
  function prune(z,s,b) {
    for(const k of proteins) remove(s,k,s[k],s.old[k],b);
    s.alive=false; z.pruned++; b.lost++;
  }
  function forget(branch,z,s) {
    const {o,book:b}=branch,rate=o.forgetting;
    if(rate==="none" || !o.intensity) return;
    const weak=1-s.protect,r=z.forget;
    const fire=(key,hazard)=> (rate==="all" || rate===key) && r()<-Math.expm1(-dt*o.intensity*hazard);
    const label=k=>+(r()<s.old[k]/s[k]);
    function internalize() {
      s.old.ampa-=label("ampa"); s.ampa--; z.recycle++; b.endocytosed++; b.released++;
    }
    if(s.ampa && fire("arc",.34*z.arc*(1-s.recent)*weak*s.ampa) && charge(branch,z,"forgetEq",22,1)) {
      internalize(); b.arcEvents++;
    }
    if(branch.sleep && s.ampa && fire("homer",.075*s.ampa*(.25+.75*weak)) && charge(branch,z,"forgetEq",18,1)) {
      internalize(); b.homerEvents++;
    }
    if(s.unpaired && fire("calc",1.8*s.unpaired*weak) && charge(branch,z,"forgetEq",12)) {
      for(const ring of s.rings) {
        ring.p=Math.floor(.5*ring.p);
        if(!ring.p) ring.bound=false;
      }
      s.cam=(s.rings[0].p+s.rings[1].p)/24;
      s.induce*=.5; s.tag*=.5; b.calcEvents++;
    }
    if(s.psd && fire("ups",.052*s.psd*weak**2) && charge(branch,z,"forgetEq",65)) {
      remove(s,"psd",1,label("psd"),b); b.upsEvents++;
    }
    if(s.ampa && fire("lysosome",.035*s.ampa*weak*(1+z.load)) && charge(branch,z,"forgetEq",90,2)) {
      remove(s,"ampa",1,label("ampa"),b); b.lysEvents++;
    }
    if(rate==="all" || rate==="prune") {
      const vulnerable=s.captured && s.ampa<4 && s.recent<.15 && s.confidence<.2;
      s.complement=clamp(s.complement+dt*(vulnerable?1/36:-1/6));
      if(s.complement>.5 && fire("prune",.004*s.complement) && charge(branch,z,"forgetEq",240)) {
        prune(z,s,b); b.pruneEvents++;
      }
    }
  }
  // Independent loss of labelled and unlabelled copies, using geometric
  // skips to avoid sampling every surviving copy on each clock tick.
  function losses(n,hazard,r) {
    if(!n || !hazard) return 0;
    let lost=0;
    while(n>0) {
      n-=1+Math.floor(-Math.log(r())/hazard);
      if(n>=0) lost++;
    }
    return lost;
  }
  function remove(s,key,n,old,b) {
    s[key]-=n; s.old[key]-=old;
    if(key==="ampa") b.removedAMPA+=n;
    else b.removed+=n;
  }
  function turnover(branch,z,s) {
    const {o,book:b}=branch;
    for(const k of proteins) if(s[k]) {
      const rate=dt*(1+z.load+z.ros*.2)/(o.life*(k==="ampa"?.5:k==="psd"?1:.7));
      const old=losses(s.old[k],rate,z.r),fresh=losses(s[k]-s.old[k],rate,z.r);
      remove(s,k,old+fresh,old,b);
      z.load+=(old+fresh)*.002;
    }
  }
  function kinase(branch,z,s) {
    const {o,book:b}=branch,[a,d]=s.rings,r=z.r;
    if(!o.camkii) return;
    // Swapping one random subunit cannot by itself add a phosphate.
    if(o.exchange && (a.p || d.p) && r()<o.exchange*dt) {
      const change=+(r()<d.p/12)- +(r()<a.p/12);
      a.p+=change; d.p-=change; b.exchanges++;
    }
    const pa=a.p,pd=d.p;
    for(const ring of s.rings) {
      const other=ring===a?pd:pa;
      if(ring.bound && r()<dt/6) ring.bound=false;
      ring.p-=losses(ring.p,dt*(1/o.life+(ring.bound?.035:.5)),r);
      const rate=dt*(12*s.induce+o.auto*hill(ring.p,5)+o.inter*hill(other,5));
      const add=losses(12-ring.p,rate,r);
      if(add && spend(b,z,"kinases",add)) { ring.p+=add; b.phosphorylated+=add; }
      if(!ring.bound && o.gluN2B && ring.p>=3 && r()<.28) { ring.bound=true; b.bindings++; }
      if(!ring.p) ring.bound=false;
    }
    s.cam=(a.p+d.p)/24;
  }
  function organize(branch,z,s) {
    const {o,book:b}=branch;
    turnover(branch,z,s);
    kinase(branch,z,s);
    if(branch.tracking && branch.chased) {
      forget(branch,z,s);
      if(!s.alive) return;
    }
    // Late disconnections preserve induction, existing copies and turnover.
    // Only the route from a persistent signal to recruitment is interrupted.
    const off=branch.chased?o.disconnect:"none";
    const complex=(o.zeta?s.zeta:0)+(o.iota?.8*s.iota:0);
    const active=complex && spend(b,z,"kinases",complex*6)?hill(complex,2):0;
    const psd=o.scaffold*hill(s.psd,4);
    const support=off==="all"?0:(off==="camkii"?0:.65*s.cam)+(off==="apkc"?0:.52*active)+
      (off==="psd"?0:.45*psd)+(off==="ampa"?0:.5*o.feedback*hill(s.ampa,6));
    s.renew=o.cooperative?hill(support**2,.6**2):clamp(support);
    if(branch.tracking && branch.chased && o.gate!=="open") {
      const credit=o.gate==="uniform"?.5:s.protect;
      s.renew*=1-o.selectivity*(1-credit);
    }
    // Newly recruited AMPA is drawn from a mobile reserve. Retention of
    // its label is separate from renewal of the underlying PSD.
    const slots=Math.min(14,Math.round(1.3*s.psd+4*s.induce));
    if(s.ampa>slots && z.r()<.35 && spend(b,z,"traffic",12,1)) {
      const old=+(z.r()<s.old.ampa/s.ampa);
      s.old.ampa-=old; s.ampa--; b.released++;
      if(branch.tracking) z.recycle++;
    }
    const delivery=branch.tracking && !z.recycle?25:0;
    if(s.ampa<slots && z.r()<clamp(.15+.55*s.induce+.55*s.renew) && spend(b,z,"traffic",12+delivery,1)) {
      if(branch.tracking) {
        if(z.recycle) { z.recycle--; b.reused++; }
        else b.delivered++;
      }
      s.ampa++; b.recruited++;
    }
    s.head+=.05*(1+(o.remodel?.35:0)*s.ampa/14-s.head);
  }
  function transcripts(branch,z) {
    const {o}=branch;
    for(let j=z.rna.length-1;j>=0;j--) {
      const t=z.rna[j];
      if(!t.busy && z.r()<dt/2) z.rna.splice(j,1);
    }
    for(const s of z.sites) if(s.alive) {
      const drive=clamp(s.induce+s.renew*.26);
      if(!drive || z.rna.length>=o.mrna || z.r()>drive*.6) continue;
      const draw=z.r();
      const gene=o.zeta && draw<.25?"zeta":o.iota && draw<(o.zeta?.32:.25)?"iota":"psd";
      if(spend(branch.book,z,"translation",60,0,0))
        z.rna.push({owner:s.id,gene,busy:false});
    }
  }
  function translate(branch,z) {
    const {o,book:b}=branch;
    // Each ribosome has an identifiable transcript, a nascent chain and
    // a paid length. A starved chain stays on its ribosome until funded.
    for(const rib of z.ribosomes) {
      if(!rib.job && z.rna.length && z.r()<o.initiation*z.repair) {
        const offset=Math.floor(z.r()*z.rna.length);
        for(let j=0;j<z.rna.length;j++) {
          const t=z.rna[(j+offset)%z.rna.length];
          if(t.busy) continue;
          if(spend(b,z,"translation",1,2)) {
            t.busy=true; rib.job={t,aa:0}; b.initiated++;
          }
          break;
        }
      }
      if(!rib.job) continue;
      const {t}=rib.job;
      const n=Math.min(300-rib.job.aa,o.elongation);
      if(!spend(b,z,"translation",n,2*n,n)) continue;
      rib.job.aa+=n;
      if(rib.job.aa===300) {
        t.busy=false; rib.job=null; z.translated++; b.translated++;
        z.cargo.push({owner:t.owner,gene:t.gene,ready:branch.time+1});
      }
    }
  }
  function distribute(branch,z) {
    const {o,book:b}=branch;
    for(let i=z.cargo.length-1;i>=0;i--) {
      const product=z.cargo[i],k=product.gene;
      if(product.ready>branch.time) continue;
      if(z.r()<dt/1.5) { b.expired++; z.cargo.splice(i,1); z.load+=.002; continue; }
      if(o.transport && z.r()<o.transport && spend(b,z,"traffic",25)) {
        product.ready=branch.time+1;
        branch.zones[z.id^1].cargo.push(product);
        z.cargo.splice(i,1); continue;
      }
      let sum=0;
      for(const s of z.sites) {
        const allowed=s.alive && s[k]<capacities[k] && (o.share || s.id===product.owner);
        s.bid=allowed?(s.tag*(.4+s.induce)+s.renew)*(s.id===product.owner?1.5:1):0;
        sum+=s.bid;
      }
      if(!sum || z.r()>sum || !spend(b,z,"traffic",20,1)) continue;
      let ticket=z.r()*sum;
      for(const s of z.sites) if((ticket-=s.bid)<0) {
        s[k]++; s.captured++; b.incorporated++;
        if(s.id!==product.owner) {
          s.imported++;
          branch.zones[Math.floor(product.owner/4)].sites[product.owner%4].donated++;
        }
        break;
      }
      z.cargo.splice(i,1);
    }
  }
  function stress(branch,z,m,age) {
    const {o,book:b}=branch;
    const work=1-z.energy/(z.atp+z.power*seconds || 1);
    const pressure=o.stress*(.06+.22*work+.5*m.damage+.3*z.ca+.45*z.deficit);
    z.nadph=clamp(z.nadph+dt*(.55*(1-.72*age)*(1-z.nadph)-.23*pressure*z.nadph));
    z.ros+=(pressure/(.35+2*z.nadph)-z.ros)*.25;
    const hits=dt*.14*z.ros*(1+z.load);
    z.hits+=hits; b.hits+=hits;
    const clear=Math.min(z.load,dt*z.repair*.14);
    const paid=spend(b,z,"repair",clear*3500+dt*z.repair*100,0,0,true);
    z.load=Math.min(4,z.load+hits*.04+dt*(.02*age+.07*z.deficit)-clear*paid);
    m.change+=dt*(.018*z.ros+.004*age-.03*paid*z.repair*m.damage);
    z.activity=.8*z.activity+z.ca+z.deficit;
    for(const s of z.sites) if(s.alive) {
      const risk=dt*(.004*z.load+.011*z.deficit+.002*age*z.ros)/(1+.15*s.psd);
      if(z.metabolic()<risk) prune(z,s,b);
      s.tag*=Math.exp(-dt/(2/3)); s.induce*=Math.exp(-dt/.42);
      if(s.tag<.001) s.tag=0;
      if(s.induce<.001) s.induce=0;
      s.ca=s.drive=0;
    }
    z.ca*=.1; z.requests=z.signalATP=z.signalGTP=0;
    z.atp=Math.min(10000,z.energy);
    b.overflow+=z.energy-z.atp;
  }
  function tick(branch) {
    const {o,zones,book:b}=branch,age=clamp(o.age+o.aging*branch.time/steps);
    for(const m of branch.mitochondria) {
      const i=m.id*2;
      m.calcium*=.18; m.change=0;
      for(let j=0;j<2;j++) buffer(branch,zones[i+j],m,j);
      for(let j=0;j<2;j++) supply(branch,zones[i+j],m,age);
      if(branch.tracking) for(let j=0;j<2;j++) trace(branch,zones[i+j]);
      if(o.position==="mobile" && m.random()<o.motors*dt*(1-m.damage)) {
        const here=zones[i+m.pos],there=zones[i+1-m.pos];
        let bias=.4*(there.activity-here.activity);
        if(branch.tracking && branch.chased && o.docking!=="demand" && charge(branch,here,"dockEq",6)) {
          bias+=o.tether*(there.anchor-here.anchor)*(o.docking==="tag"?1:-1);
        }
        if(m.random()<clamp(.5+bias) && spend(b,here,"traffic",180)) {
          m.pos=1-m.pos; b.moves++;
        }
      }
      for(let j=0;j<2;j++) {
        const z=zones[i+j];
        for(const s of z.sites) if(s.alive) organize(branch,z,s);
        transcripts(branch,z); translate(branch,z); distribute(branch,z);
        stress(branch,z,m,age);
      }
      m.damage=clamp(m.damage+m.change);
    }
    branch.time++;
  }
  function mark(branch) {
    if(branch.chased) throw Error("Already pulse-labelled");
    branch.chased=true;
    for(const z of branch.zones) for(const s of z.sites) {
      for(const k of proteins) {
        s.old[k]=s[k]; branch.book.marked+=s[k];
      }
      branch.book.markedAMPA+=s.ampa; branch.book.markedPSD+=s.psd;
      s.reference=s.ampa;
    }
  }
  function snapshot(branch) {
    const {book:b,zones,mitochondria}=branch,n=zones.length;
    let old=0,total=0,oldPSD=0,oldAMPA=0,ampa=0,psd=0,zeta=0,iota=0,cam=0,bound=0,
      xy=0,xx=0,yy=0,saturated=0,ref=0,
      store=0,rna=0,busy=0,moving=0,nadph=0,load=0,ros=0,imported=0;
    for(const z of zones) {
      store+=z.atp; rna+=z.rna.length; moving+=z.cargo.length;
      nadph+=z.nadph; load+=z.load; ros+=z.ros;
      for(const rib of z.ribosomes) busy+=+!!rib.job;
      for(const s of z.sites) {
        for(const k of proteins) {
          if(!(s.old[k]>=0 && s.old[k]<=s[k] && s[k]<=capacities[k])) throw Error("Invalid protein pool");
          old+=s.old[k]; total+=s[k];
        }
        oldPSD+=s.old.psd; oldAMPA+=s.old.ampa; ampa+=s.ampa; psd+=s.psd;
        xy+=s.reference*s.ampa; xx+=s.reference**2; yy+=s.ampa**2; ref+=s.reference;
        saturated+=+(s.ampa>=10);
        zeta+=s.zeta; iota+=s.iota; imported+=s.imported;
        if(s.alive) { cam+=s.cam; bound+=+s.rings[0].bound+ +s.rings[1].bound; }
      }
    }
    const eq=b.atp+b.gtp+b.amp;
    if(branch.tracking) {
      const recycle=zones.reduce((n,z)=>n+z.recycle,0);
      if(b.released!==recycle+b.reused || b.delivered!==recycle+ampa+b.removedAMPA ||
        b.endocytosed!==b.arcEvents+b.homerEvents || b.pruneEvents>b.lost)
        throw Error("Receptor recovery imbalance");
    }
    const error=Math.max(Math.abs(b.initial+b.production-store-b.overflow-eq),
      Math.abs(eq-b.basal-b.signaling-b.translation-b.traffic-b.kinases-b.repair))/Math.max(1,eq);
    if(!(error<1e-8) || b.initiated!==b.translated+busy || b.translated!==moving+b.expired+b.incorporated ||
      b.incorporated!==total-ampa+b.removed || b.recruited!==ampa+b.released+b.removedAMPA)
      throw Error(`Dendritic ledger imbalance: ${error}`);
    const variance=(xx-ref**2/(4*n))*(yy-ampa**2/(4*n));
    return {...b,eq,error,store,old,total,oldPSD,oldAMPA,ampa,psd,zetaCopies:zeta,iotaCopies:iota,cam:cam/(4*n),bound,
      correlation:variance>0?(xy-ref*ampa/(4*n))/Math.sqrt(variance):null,saturated:saturated/(4*n),
      rna,busy,moving,imported,nadph:nadph/n,load:load/n,ros:ros/n,
      mitoDamage:mitochondria.reduce((v,m)=>v+m.damage,0)/mitochondria.length,
      survival:b.marked?old/b.marked:null,replacements:branch.chased?total-old:null};
  }
  return {create,stimulate,tick,mark,snapshot,track,steps,seconds};
}
const RenewalBranch=typeof module==="undefined"?makeRenewalBranch(CellSystems,MolecularNoise.stream):
  makeRenewalBranch(require("./systems.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=RenewalBranch;
