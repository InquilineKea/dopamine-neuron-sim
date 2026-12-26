"use strict";

const {D, F} = require("../assay.cjs");
const {km,vmax,loss,volume:alpha} = D.profiles.striatal;
const diffusion = 763/F.settings().tortuosity**2;
const conversion = 602.2*alpha;

// One origin per trial. Spherical control volumes solve the isotropic 3-D
// PDE without voxel-wall images. Repeated releases share the same nonlinear
// DAT sink. c denotes excess above a maintained, spatially uniform bath.
function mesh({h=.06, radius=80, refine=1, bath=.02, dat=1, decay=loss}={}) {
  const faces=[0], mids=[], volumes=[];
  for(let i=0;faces[i]<radius;i++) {
    const r=faces[i], next=r+(h+.016*r)/refine;
    faces.push(next);
    mids.push((r+next)/2);
    volumes.push((4*Math.PI/3)*(next**3-r**3));
  }
  const n=mids.length, v=Float64Array.from(volumes);
  const left=new Float64Array(n), right=new Float64Array(n);
  for(let i=1;i<n;i++) {
    const g=4*Math.PI*faces[i]**2*diffusion/(mids[i]-mids[i-1]);
    left[i]=g/v[i];
    right[i-1]=g/v[i-1];
  }
  const up=new Float64Array(n), sink=new Float64Array(n);
  const c=new Float64Array(n), k=km+bath, reuptake=dat*vmax*km/k;
  let removed=0, released=0;
  function probe(r) {
    const j=mids.findIndex(x=>x>=r);
    if(j<1) throw RangeError("Probe outside grid");
    return [j,(r-mids[j-1])/(mids[j]-mids[j-1])];
  }
  function inject(q) {
    c[0]+=q/(conversion*v[0]);
    released+=q;
  }
  function advance(dt) {
    // Backward Euler diffusion; freeze the saturable sink coefficient at
    // the left endpoint and charge the flux on the solved concentration.
    const inv=1/dt;
    let prev=0, coeff=0;
    for(let i=0;i<n;i++) {
      const s=decay+reuptake/(k+c[i]);
      sink[i]=s;
      const scale=1/(inv+s+right[i]+left[i]*(1-coeff));
      coeff=up[i]=right[i]*scale;
      prev=c[i]=(inv*c[i]+left[i]*prev)*scale;
    }
    let next=0, out=0;
    for(let i=n-1;i>=0;i--) {
      next=c[i]+=up[i]*next;
      out+=sink[i]*v[i]*next;
    }
    removed+=out*dt*conversion;
  }
  const at=([j,w])=>c[j-1]+w*(c[j]-c[j-1]);
  function balance() {
    let inside=0;
    for(let i=0;i<n;i++) {
      if(!(c[i]>=0)) throw Error("Invalid field");
      inside+=c[i]*v[i];
    }
    return {released,inside:inside*conversion,removed,error:inside*conversion+removed-released};
  }
  return {n,c,at,advance,probe,inject,balance};
}

function waveform(events,radii,ms,options={}) {
  const f=mesh(options), bath=options.bath??.02, time=options.time??1;
  const probes=radii.map(f.probe), values=radii.map(()=>new Float64Array(ms));
  const background=bath/(1+bath);
  let event=0,age=Infinity;
  for(let t=0;t<ms;t++) {
    if(event<events.length && events[event][0]===t+1) {
      f.inject(events[event++][1]);
      age=0;
    }
    if(!event) {
      for(const a of values) a[t]=background;
      continue;
    }
    const steps=time*(age<1?100:age<5?20:age<15?4:age<50?2:1);
    for(let sub=0;sub<steps;sub++) {
      f.advance(.001/steps);
      for(let i=0;i<probes.length;i++) {
        const x=bath+f.at(probes[i]);
        values[i][t]+=x/((1+x)*steps);
      }
    }
    age++;
  }
  if(event!==events.length) throw Error("Nonchronological packet times");
  const ledger=f.balance();
  if(!(Math.abs(ledger.error)<1e-7*Math.max(1,ledger.released))) throw Error("Mass imbalance");
  return {values,ledger};
}
module.exports={mesh,waveform,diffusion,conversion};
