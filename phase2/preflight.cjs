"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {fixedProbe, recovery} = require("../pulse-trace.js");
const spines = require("../spine-dynamics.js");

// Replay the *public* Phase 1 cell rather than substituting private anatomy.
const root = path.resolve(__dirname, "../.publish/d87b15f99165c2fd/snc-msn-dopamine-simulator");
const files = ["public-cells","channels","nigra","spine-dynamics","anatomy","homeostasis",
  "systems","cable","model","sources/pathway-data","release-field","dopamine-pathway","pulse-trace"];
const src = files.map(n => fs.readFileSync(path.join(root,n+".js"),"utf8")).join("\n;\n");
assert.equal(crypto.createHash("sha256").update(src).digest("hex"),
  "d85a5748cf2e0a76e47c197d7a6209c9de52a57aeca9733e3ec73b15ef5a9146");
const [M,T,F,D] = vm.runInThisContext(`(function(module){${src}
return [Striatum,PulseTrace,ReleaseField,DopaminePathway]})()`);
const source=M.create(M.defaults("D1","circuit")), index=636;
for(let i=0;i<200;i++) M.tick(source);
const initial=T.start(source,index,{dataset:"native",parameters:{vmat:2,aldh:2,nqo1:2},
  chemistry:{profile:"striatal",gsh:2}});
assert.equal(initial.c.sites[index].id,10636);
initial.snc=null;
const a=initial.pathway;
for(let i=0;i<60000;i++) D.advance(a,initial.p,4,M.nqoCapacity(a,initial.p),.005,false);
const bath=D.external(a);
initial.t.da=1000*bath;
initial.s=M.steady(initial.p,initial.t.da);
initial.m=M.membrane(initial.p,initial.s);
for(let i=0;i<10000;i++) T.signaling(initial);
const schedules={snc:[214,413,441,481,533,588,644,1132,1356],
  spaced9:[214,368,522,676,830,984,1138,1292,1446]};
function run(pattern,seed,train) {
  const s=structuredClone(initial), site=s.c.sites[index], terminal=s.pathway;
  terminal.field=F.create({...terminal.quanta,seed},.21,bath);
  const withoutRemoval=structuredClone(site), p={...s.p,calcineurin:0};
  let count=0,pka=0,camk=0;
  function tick(cell) {
    M.tick(cell,false,0,null,null,{
      terminal(copy) {
        const b=copy.pathway;
        const flux=D.advance(b,copy.p,0,M.nqoCapacity(b,copy.p),.001,true,count);
        copy.t.da=1000*D.external(b);
        return flux;
      },
      signaling(copy) {
        T.signaling(copy);
        if(copy!==s || copy.time>=1800) return;
        const local=site.mol.local;
        pka+=local.pka/1000;
        camk+=local.camk/1000;
        // Counterfactual at the trafficking layer only; replay the *same*
        // calcium, kinase, ATP and protein history instead of re-firing.
        if(copy.c.ms%10===0) {
          const node=copy.c.nodes[site.node], z=withoutRemoval.mol;
          z.local=local;
          spines.step(z,p,site.mol.caSum/10,0,local.pp1,node.atp,...node.localProtein);
          spines.apply(withoutRemoval);
        }
      }
    });
  }
  for(let t=0;t<1600;t++) {
    if(train && t<100 && t%20===0) M.fire(s,"eps",site.node,1,index);
    if(schedules[pattern][count]===t+1) count++;
    tick(s);
  }
  const fixed=fixedProbe(s,tick);
  const [ten,thirty]=recovery(s,bath).snapshots;
  const row={pattern,seed,train,pka,camk,gain:s.m.gain,ampa:site.efficacy*100,
    withoutCalcineurin:100*withoutRemoval.efficacy,fixedNs:fixed.conductance,fixedMv:fixed.soma,
    ampa10:ten.ampa,ampa30:thirty.ampa};
  const ref=structuredClone(s), before=site.ampa;
  M.fire(s,"eps",site.node,1,index);
  row.nativeNs=site.ampa-before;
  row.nativeMv=0;
  for(let j=0;j<50;j++) {
    tick(s); tick(ref);
    row.nativeMv=Math.max(row.nativeMv,s.c.v-ref.c.v);
  }
  assert(Math.abs(row.nativeNs-row.gain*row.fixedNs)<1e-10);
  return row;
}
for(let i=+(process.argv[2]||9);i<=+(process.argv[3]||24);i++) {
  for(const pattern of Object.keys(schedules)) for(const train of [0,1])
    console.log(JSON.stringify(run(pattern,Math.imul(i,2654435761)>>>0,train)));
}
