"use strict";

// Attach only to the isolated, offline Edge test profile started for this run.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const dir = path.resolve(process.env.TEMP, process.env.STRIATUM_QA_PROFILE || "striatum-traces-qa");
const app = pathToFileURL(path.resolve(__dirname, process.env.STRIATUM_QA_BUILD || ".", "index.html")).href;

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
    if(process.argv.includes("--defenses")) {
      await send("Page.reload",{ignoreCache:true});
      await wait(1500);
      await defenseCheck(run,size,shot);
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
