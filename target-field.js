"use strict";

function makeTargetField(B,W,stream) {
  const centers=[5,15,25,35],dx=.1,end=100;
  const classes=["fluid","shaft","neck","head","axon","bouton","glia"];
  const species=["D1","D2","D3","D4","D5"];
  const profiles={mixed:[32,12,4,4,8],D1:[60,0,0,0,0],D2:[0,60,0,0,0]};

  function geometry(o) {
    // Spine spacing in 100 nm voxels. 10 is the original 1 um; other values are 1 / measured spines per um (PathwayData.density).
    const s=o.spacing??10,centers=[0,1,2,3].map(j=>Math.floor(s/2)+j*s),span=4*s;
    const pad=o.wide?5:0,nx=span+1+2*pad,ny=17+2*pad,nz=15+2*pad,n=nx*ny*nz;
    const at=(x,y,z)=>((z+pad)*ny+y+pad)*nx+x+pad;
    const coord=i=>[i%nx-pad,Math.floor(i/nx)%ny-pad,Math.floor(i/(nx*ny))-pad];
    const tissue=new Uint8Array(n),sleeve=new Uint8Array(n),moves=new Int32Array(6*n),rate=new Float64Array(n);
    const release=centers.map(x=>at(x,10,7)),patches=centers.map(()=>[]),axon=[],bridge=[];
    function nearest(x) { return Math.min(3,Math.max(0,Math.floor(x/s))); }
    for(let i=0;i<n;i++) {
      const [x,y,z]=coord(i),u=x-centers[nearest(x)],r=u*u+(z-7)**2;
      if((y-1)**2+(z-7)**2<=5) tissue[i]=1;
      else if(y>=2 && y<6 && r<=1) tissue[i]=2;
      if(r+(y-6)**2<=6) tissue[i]=3;
      if((y-13)**2+(z-7)**2<=2) tissue[i]=4;
      if(.7*u*u+(y-13)**2+(z-7)**2<=8) tissue[i]=5;
      if(!tissue[i]) {
        // Two sheets leave an irregular corridor around the axon. The
        // interspine fingers stop short of its transporter-bearing surface.
        const wall=x>=s-1 && x<=3*s+1 && Math.abs(u)>=4 && y>=3 && y<=9 &&
          Math.abs(z-7)<=3 && !(y===8 && z===7);
        const sheet=x>=0 && x<=span && y>=3 && y<=12 &&
          (z===3+(u===0?0:1) || z===11-(Math.abs(u)>2?1:0));
        if(wall || sheet) {
          sleeve[i]=1;
          if(o.geometry==="sleeves") tissue[i]=6;
        }
      }
    }
    const axes=[1,-1,nx,-nx,nx*ny,-nx*ny];
    for(let i=0;i<n;i++) if(!tissue[i]) {
      const [x,y,z]=coord(i),j=nearest(x);
      const edges=[x===span+pad,x===-pad,y===16+pad,y===-pad,z===14+pad,z===-pad];
      let head=false,terminal=false;
      for(let k=0;k<6;k++) {
        const dest=i+axes[k];
        moves[i*6+k]=edges[k]?-1:tissue[dest]?i:dest;
        if(!edges[k]) {
          head ||= tissue[dest]===3;
          terminal ||= tissue[dest]===4 || tissue[dest]===5;
        }
      }
      // Keep identical membrane patches when the glial walls are removed.
      if(head && !sleeve[i]) patches[j].push(i);
      if(terminal && !sleeve[i] && x>=0 && x<=span) {
        axon.push(i);
        if(x>=s-2 && x<=3*s+2 && Math.abs(x-centers[j])>=3 && y<=13) bridge.push(i);
      }
    }
    const sites=[],local=[],types=W.receptors(1),counts=profiles[o.profile];
    const hop=6*o.diffusion/1000/(dx*dx),molar=B.cmol/(dx**3)/1000;
    function put(node,spine,type) {
      if(tissue[node]) throw Error("Site inside membrane");
      const kon=type===5?o.datOn:types[type].on;
      rate[node]+=kon*molar;
      const id=sites.length;
      sites.push({id,node,spine,type,threshold:rate[node],partner:-1});
      (local[node]??=[]).push(sites[id]);
    }
    for(const [j,x] of centers.entries()) {
      const surface=patches[j];
      // Stratify on the exposed surface by subtype, preserving exact counts.
      const front=at(x,9,7),side=at(x+(j<2?3:-3),6,7);
      const cap=[front,at(x+1,9,7),at(x-1,9,7),at(x,9,6),at(x,9,8)];
      if(tissue[release[j]] || !cap.every(i=>surface.includes(i)) || !surface.includes(side))
        throw Error("Inaccessible source or receptor patch");
      const start=sites.length;
      for(const [type,num] of counts.entries()) {
        const count=num*o.copies;
        for(let k=0;k<count;k++) {
          const diffuse=surface[Math.floor((k+.5)*surface.length/count)];
          const node={diffuse,aligned:front,side,cap:cap[k%5],offset:cap[j<2?1:2]}[o.layout];
          put(node,j,type);
        }
      }
      if(o.layout!=="diffuse") for(let k=0;k<Math.min(counts[0],counts[1])*o.copies;k++) {
        const a=start+k,b=start+counts[0]*o.copies+k;
        sites[a].partner=b; sites[b].partner=a;
      }
    }
    const receptors=sites.length;
    const datPatches=o.dat==="bridge"?bridge:axon;
    const datCount=o.transporters*(o.dat==="double"?2:1);
    for(let i=0;i<datCount;i++) put(datPatches[Math.floor((i+.5)*datPatches.length/datCount)],-1,5);
    for(let i=0;i<n;i++) rate[i]+=hop;
    return {tissue,coord,at,nx,ny,nz,pad,centers,spacing:s,release,moves,rate,hop,sites,local,types,receptors,datCount};
  }

  function templates() {
    const src=W.sources(W.settings({source:"fresh"})),center=Math.max(...src.map(x=>x.centroid));
    return src.map(s=>({...s,delay:center-s.centroid}));
  }
  function emission(src,u) {
    let lo=0,hi=src.cdf.length-1;
    while(hi-lo>1) {
      const m=(lo+hi)>>1;
      if(src.cdf[m]<=u) lo=m;
      else hi=m;
    }
    return src.delay+src.dt*(lo+(u-src.cdf[lo])/(src.cdf[hi]-src.cdf[lo]));
  }

  function trial(o,g,src,index,source,inspect=false,watch=-1,onBound=null) {
    const {moves,release,sites,rate,hop,local,types,receptors}=g;
    const queue=[],events=[],path=[],starts=new Float64Array(receptors),busy=new Float64Array(sites.length);
    const occupied=new Int32Array(receptors).fill(-2),uptake=new Int32Array(end/5);
    const response=new Float64Array(8),contacts=new Uint32Array(4),bindings=new Uint32Array(5);
    const localCounts=new Uint32Array(sites.length);
    let escaped=0,free=0,captured=0,bound=0,repeat=0,detached=0,blocked=0,dualMs=0;
    const pulse=stream(o.seed,index,10),bath=[];
    function push(e) {
      if(e.t>end) return;
      let i=queue.length;
      while(i) {
        const p=(i-1)>>1;
        if(queue[p].t<=e.t) break;
        queue[i]=queue[p]; i=p;
      }
      queue[i]=e;
    }
    function pop() {
      const e=queue[0],last=queue.pop();
      if(queue.length) {
        let i=0;
        while(2*i+1<queue.length) {
          let child=2*i+1;
          if(child+1<queue.length && queue[child+1].t<queue[child].t) child++;
          if(queue[child].t>=last.t) break;
          queue[i]=queue[child]; i=child;
        }
        queue[i]=last;
      }
      return e;
    }
    function point(t,node,action) {
      const [x,y,z]=g.coord(node);
      path.push({ms:t,x,y,z,action});
    }
    function log(t,m,site,action) {
      if(m?.id===watch) point(t,site.node,`${action} ${species[site.type]??"DAT"}`);
      if(inspect && m) events.push({ms:t,molecule:m.id+1,site:site.id+1,
        spine:site.spine<0?null:site.spine+1,type:species[site.type]??"DAT",action});
    }
    // Walk independently up to the next potential reaction. Only proposals
    // need global time ordering. Proposals to busy sites are null jumps.
    function walk(m,i,t) {
      const rand=m.rand;
      while(true) {
        const lambda=rate[i];
        t-=Math.log(rand())/lambda;
        if(t>end) { if(m.id===watch) point(end,i,"free"); free++; return; }
        const r=rand()*lambda;
        if(r<hop) {
          const next=moves[6*i+Math.floor(6*r/hop)];
          if(m.id===watch) point(t,next<0?i:next,next<0?"exit":next===i?"reflect":"hop");
          if(next<0) { escaped++; return; }
          i=next;
        } else {
          const list=local[i];
          let k=0;
          while(k<list.length-1 && r-hop>=list[k].threshold) k++;
          push({t,site:list[k],m,off:false});
          return;
        }
      }
    }
    function ambient(site,t) {
      if(o.bath>0) push({t:t-1000*Math.log(bath[site.id]())/(types[site.type].on*o.bath),site,m:null,off:false});
    }
    function attach(site,m,t) {
      const {id,type,spine}=site,k=types[type];
      starts[id]=t;
      occupied[id]=m?m.id:-1;
      if(m) {
        if(m.boundBefore) repeat++;
        m.boundBefore=true;
        contacts[spine]++; bindings[type]++; bound++;
        log(t,m,site,"bind");
      }
      const dt=-1000*Math.log(m?m.rand():bath[id]())/(k.on*k.kd);
      push({t:t+dt,site,m,off:true});
    }
    function close(site,t) {
      const {id,type,spine,partner}=site;
      // Expose occupancy intervals only, never ligand origin or the address.
      if(onBound) onBound(site,starts[id],t);
      const lane=type===0 || type===4?0:4;
      response[spine+lane]+=(t-starts[id])*types[type].gain;
      if(partner>=0 && occupied[partner]!==-2) {
        const overlap=t-Math.max(starts[id],starts[partner]);
        dualMs+=overlap;
        response[spine]-=o.heteromer*overlap;
        response[spine+4]-=o.heteromer*overlap;
      }
      occupied[id]=-2;
    }
    for(let i=0;o.bath>0 && i<receptors;i++) {
      const site=sites[i];
      bath[i]=stream(o.seed,index,10000+i);
      if(bath[i]()<o.bath/(o.bath+types[site.type].kd)) attach(site,null,0);
      else ambient(site,0);
    }
    // A second observer remembers only the pre-pulse receptor state, not
    // the identity or origin of any subsequently arriving ligand.
    if(o.readout!=="level") {
      const lag=o.readout==="change"?0:o.readout==="prior100"?100:500;
      const prior=new Uint8Array(receptors),memory=stream(o.seed,index,24);
      // A stationary two-state chain is reversible. Sample its earlier state
      // conditional on the same t=0 realization, without changing any paths.
      for(let i=0;i<receptors;i++) {
        const k=types[sites[i].type],rest=o.bath/(o.bath+k.kd);
        const p=rest+(+(occupied[i]!==-2)-rest)*Math.exp(-lag*k.on*(o.bath+k.kd)/1000);
        prior[i]=memory()<p;
      }
      for(let i=0;i<receptors;i++) if(prior[i]) {
        const {type,spine,partner}=sites[i];
        response[spine+(type===0 || type===4?0:4)]-=end*types[type].gain;
        if(partner>i && prior[partner]) {
          response[spine]+=o.heteromer*end;
          response[spine+4]+=o.heteromer*end;
        }
      }
    }
    for(let id=0;id<o.dose;id++) {
      const m={id,rand:stream(o.seed,index,id+100),boundBefore:false};
      const t=emission(src,pulse());
      if(id===watch) point(t,release[source],"release");
      walk(m,release[source],t);
    }
    while(queue.length) {
      const {t,site,m,off}=pop(),{id,node,type}=site;
      if(off) {
        close(site,t); ambient(site,t);
        if(m) {
          bound--; detached++; log(t,m,site,"unbind");
          walk(m,node,t);
        }
      } else if(type===5 && busy[id]<=t) {
        captured++; localCounts[id]++;
        uptake[Math.min(uptake.length-1,Math.floor(t/5))]++;
        busy[id]=t-1000*Math.log(m.rand())/o.turnover;
        log(t,m,site,"uptake");
      } else if(type!==5 && occupied[id]===-2) attach(site,m,t);
      else if(m) {
        blocked++;
        if(m.id===watch) point(t,node,"busy");
        walk(m,node,t);
      }
    }
    let check=0;
    for(let i=0;i<receptors;i++) if(occupied[i]!==-2) {
      if(occupied[i]>=0) check++;
      if(watch>=0 && occupied[i]===watch) point(end,sites[i].node,"bound");
      close(sites[i],end);
    }
    if(bound!==check || captured+bound+escaped+free!==o.dose ||
      bindings.reduce((s,v)=>s+v,0)!==bound+detached) throw Error("Particle ledger imbalance");
    return {response,contacts,bindings,uptake,escaped,free,captured,bound,repeat,detached,blocked,dualMs,
      usedDAT:localCounts.reduce((s,v)=>s+(v>0),0),events,path};
  }
  return {geometry,trial,templates,emission,centers,classes,profiles,species,dx,end};
}
const TargetField=typeof module==="undefined"?makeTargetField(Bouton,WaveformAssay,MolecularNoise.stream):
  makeTargetField(require("./bouton.js"),require("./waveform-assay.js"),require("./molecular-noise.js").stream);
if(typeof module!=="undefined") module.exports=TargetField;
