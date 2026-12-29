"use strict";

// Build only from this allowlist. Never copy the research tree, git history,
// specimen traces, recording exports or the source-preparation scripts.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const makeCells = require("./public-cells.cjs");

const project = "snc-msn-dopamine-simulator";
const styles = ["style", "atlas", "feedback", "cell", "reconstruction", "trials", "circuit", "pulse", "performance", "defense", "review-guide"];
const scripts = [
  "channels", "nigra", "spine-dynamics", "anatomy", "homeostasis", "systems", "cable", "model",
  "release-field", "oxidative-domains", "redox-kinetics", "dopamine-pathway", "pulse-trace", "pulse-panel",
  "terminal-defense", "bouton", "striatal-field", "burst-protocol", "spine-assay", "defense-assay",
  "molecular-noise", "terminal-population", "population-panel", "noise-panel", "vesicle-assay", "storage-panel",
  "vesicle-lumen", "lumen-panel", "pore-mobilization", "pore-panel", "waveform-assay", "waveform-panel",
  "target-field", "target-assay", "target-panel", "memory-pathways", "memory-assay", "memory-panel",
  "renewal-branch", "renewal-assay", "renewal-panel", "selection-assay", "selection-panel", "defense-panel",
  "interference-assay", "coincidence-assay", "braking-assay", "propagation-assay", "consolidation-assay", "benchmark-panel",
  "cell-map", "reconstruction", "neuron", "terminal", "sources/backbones", "sources/feedback-structures",
  "molecules", "feedback", "tissue", "instruments", "trials", "molecular-batch", "spine-gpu",
  "compute-workers", "acceleration", "performance-panel", "trial-panel", "circuit-panel", "app", "review-guide"
];
const figures = [
  "PMC3771259.1-BMRI2013-960126.002.jpg", "PMC7090224.1-fncel-14-00053-g0001.jpg",
  "PMC8357756.1-401_2021_2329_Fig4_HTML.jpg", "PMC9516394.1-fnins-16-948523-g001.jpg"
];
const hash = data => crypto.createHash("sha256").update(data).digest("hex");
const read = name => {
  const file = path.join(__dirname, name);
  assert(fs.lstatSync(file).isFile(), `Expected a regular file: ${name}`);
  return fs.readFileSync(file);
};

function publicHTML() {
  let html = read("index.html").toString();
  function replace(pattern, text) {
    const next = html.replace(pattern, text);
    assert.notEqual(next, html, `Public template changed: ${pattern}`);
    html = next;
  }
  replace(/<title>.*<\/title>/, `<title>Spike to Spine | One dopamine neuron talks to a striatal cell</title>`);
  replace(/<meta property="og:title"[^>]+>/, '<meta property="og:title" content="Spike to Spine | One dopamine neuron talks to a striatal cell">');
  replace(/<link rel="canonical"[^>]+>/, '<link rel="canonical" href="https://inquilinekea.github.io/snc-msn-dopamine-simulator/">');
  replace(/<meta property="og:url"[^>]+>/, '<meta property="og:url" content="https://inquilinekea.github.io/snc-msn-dopamine-simulator/">');
  replace(/<meta property="og:image" [^>]+>/, '<meta property="og:image" content="https://inquilinekea.github.io/snc-msn-dopamine-simulator/preview.jpg">');
  replace(/<meta property="og:image:alt"[^>]+>/, '<meta property="og:image:alt" content="A simulated dopamine neuron linked to a medium spiny neuron, with live voltage and dopamine readouts">');
  replace("Research-reference edition · model", "Generated-anatomy edition · model");
  replace(/^      Striatum$/m,
    `      <span class="project-name" data-project="${project}">SNc&ndash;MSN <small>Dopamine Simulator</small></span>`);
  replace(/<script defer src="sources\/traces\.js"><\/script>\s*<script defer src="sources\/nigra-trace\.js"><\/script>/,
    '<script defer src="public-cells.js"></script>');
  replace("Nigrostriatal circuit</h1>", "Simulated SNc &rarr; MSN</h1>");
  replace("Mouse SNc and MSN reconstructions.", "Generated SNc and MSN models.");
  replace("Mouse MSN &middot; 3D", "Simulated MSN &middot; 3D");
  replace("Rhesus &middot; Area 46 &middot; Glutamatergic", "Simulated L3 &middot; Glutamatergic");
  replace("What is reconstructed?", "What is simulated?");
  replace(/<p>Mouse SNc:.*<\/p>/,
    "<p>Both 3D trees are generated, not traced specimens. They are drawn at separate scales. Drag to rotate and click a branch to inspect.</p>");
  replace(/<p><b>SNc &rarr; MSN<\/b>.*<\/p>/,
    "<p><b>Simulated anatomy.</b> This public edition generates its own neurons, spines and connections. It does not include individual specimen reconstructions or voltage recordings. Select +300 pA to stimulate the dopamine neuron, then compare Spikes and DA. These experiments are educational models, not medical predictions.</p>");
  replace(/<p>Choose <b>Mouse MSN<\/b>.*<\/p>/,
    "<p>Choose a striatal MSN or prefrontal L3 pyramidal cell. Drag to rotate, Shift-drag to pan. The simulated MSN releases GABA and the L3 neuron releases glutamate.</p>");
  replace(/<p>The MSN uses simulated contacts\..*<\/p>/,
    '<p>Protein coordinates and microscopy are experimental, not generated anatomy. See <a href="sources/evidence.md" target="_blank" rel="noopener">figure credits, licenses and structure sources</a>.</p>');
  replace("the D1 mouse reconstruction", "the simulated D1 MSN");
  for (let i = 0; i < 2; i++) replace(/\s*<option value="1[18]">[^<]*MICrONS[^<]*<\/option>/, "");
  replace("Specimen data &amp; model limits", "Sources &amp; model limits");
  assert(!/Feb27n|WT-P270|ModelDB|traces\.js|nigra-trace/i.test(html));
  return html;
}

function build() {
  const files = new Map();
  for (const name of [...styles.map(s => s + ".css"), ...scripts.map(s => s + ".js")]) {
    files.set(name, read(name));
  }
  const html = publicHTML();
  // Include H01-derived dimensions only. Never copy the research data script.
  const data = JSON.parse(read("sources/pathway-data.js").toString().match(/^const PathwayData = (.*);$/m)[1]);
  const allowed = ["lean", "lab", "geometry", "rates", "initial", "basis", "density", "h01"];
  data.density = { h01: data.density.h01 };
  const extract = JSON.stringify(Object.fromEntries(allowed.map(key => [key, data[key]])));
  assert.equal(hash(extract), "c57c9089b5cfd9d4baa4695b269f4325b55dd7982fb913ef95bd455d49528c07");
  files.set("sources/pathway-data.js", Buffer.from(`const PathwayData = ${extract};\n`));
  files.set("sources/pathway.md", read("sources/pathway.md"));
  files.set("index.html", Buffer.from(html));
  files.set("icon.svg", read("icon.svg"));
  // The public edition's own link picture lives in its repository; this one shows a reconstructed specimen.
  const guide = read("review-guide.html").toString()
    .replace("Research-reference edition · interactive scientific model", "Generated-anatomy edition · interactive scientific model")
    .replace("This edition includes public reference specimen morphologies and archived research comparisons; all live voltage, dopamine, receptor and metabolic traces are generated by the model. The separate generated-anatomy version omits specimen reconstructions.", "This edition generates its own neuron shapes, spines and connections; all live voltage, dopamine, receptor and metabolic traces are simulated. Published molecular coordinates and microscopy are reference material, not generated neuron geometry.")
    .replaceAll("https://inquilinekea.github.io/dopamine-neuron-sim/review-guide.html", "https://inquilinekea.github.io/snc-msn-dopamine-simulator/review-guide.html");
  files.set("review-guide.html", Buffer.from(guide));
  files.set("sitemap.xml", Buffer.from(read("sitemap.xml").toString().replaceAll("/dopamine-neuron-sim/", "/snc-msn-dopamine-simulator/")));

  files.set("public-cells.js", Buffer.from(`"use strict";\n${makeCells}\nconst { cells: CellTraces, nigra: NigraTrace } = makeCells();\n`));
  const assetHTML = html.replace(/<link rel="canonical"[^>]+>/, "");
  const assets = [...assetHTML.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  for (const asset of assets) assert(asset === "data:," || files.has(asset), `Missing or unreviewed asset: ${asset}`);

  const evidence = read("sources/evidence.md").toString();
  function section(start, end) {
    const i = evidence.indexOf(start), j = evidence.indexOf(end, i);
    assert(i >= 0 && j > i, `Missing credits: ${start}`);
    return evidence.slice(i, j);
  }
  const credits = section("## Human microscopy", "## Feedback and postsynaptic") +
    section("### Additional wwPDB data", "## Minimum step current");
  files.set("sources/evidence.md", Buffer.from(credits));
  for (const file of figures) {
    const data = read("sources/" + file);
    assert(credits.includes(`${file.split("-")[0]}  ${hash(data)}`), `Unverified figure: ${file}`);
    files.set("sources/" + file, data);
  }
  files.set(".nojekyll", Buffer.alloc(0));
  files.set("README.md", Buffer.from(`# Spike to Spine

Fire one dopamine neuron and follow the signal to a single spine on the striatal
cell it talks to. Formerly the SNc-MSN Dopamine Simulator.

[Launch the simulator](https://inquilinekea.github.io/${project}/) or open index.html locally.

Explore how a substantia nigra pars compacta (SNc) neuron releases dopamine
and how a striatal medium spiny neuron (MSN) responds through D1 or D2 signaling.

**Written with AI assistance.** The code and this README were produced by an AI
coding assistant on 2026-12-25: 8,133 lines across 44 files arrived in the first
commit at 17:04 local time, with two further commits at 17:29 and 18:38. The
commit history is all under one human name and does not distinguish any
hand-written part, so take the whole of it as assisted work unless you know
otherwise. The human contribution was the specification and the direction. No
result here has been independently checked; \`sources/pathway.md\` records which
values are measured, calculated or assumed.
Press **+300 pA** to stimulate the SNc
neuron and switch between Spikes and DA. Try Pair + compare to observe changes in
the selected spine. No installation or uploads are needed.

Open **VMAT2 lab -> Benchmarks** or use \`#benchmarks\` to compare memory under
interference, shift dopamine relative to calcium, or test slow sodium
inactivation and ATP-sensitive potassium channels. Trace spike direction
along the axon, test a hypothetical fork, or compare memory across four
weeks and measure incorrect assignment of reward. The browser runs its
own simulations; the research archives and fit are not bundled here.

Open [Trace dopamine](https://inquilinekea.github.io/${project}/#pulse) to
compare inputs and inspect dopamine quinone inside the terminal. Under
**Oxidation & trapping**, move the source between the cell membrane and
the mitochondrion. Run the same seed with **Uniform source & finite traps**
for a matched control. Scrub the paired trace and move the radial probe.
See [pathway sources and limits](sources/pathway.md).

In [Terminal defenses](https://inquilinekea.github.io/${project}/#defense),
compare GR location, mitochondrial repair and two MAO assumptions. Run a
short pair first or compare all 54 matched scenarios. Results are calculated
locally; the four-hour condition is computationally intensive.

[Molecular noise](https://inquilinekea.github.io/${project}/#noise) simulates
individual reactions in matched terminals at three active NQO1 fractions.
Inspect the adduct distribution and replay integer matrix counts. The
five-minute preview runs locally. Large ensembles can take several minutes.

[Profiles](https://inquilinekea.github.io/${project}/#profiles) compares
two independent histories of each terminal, with and without damage
feedback. Test independent traits or deliberately align unfavorable ranks.

[Vesicle storage](https://inquilinekea.github.io/${project}/#containment)
separates VMAT2, DA leakage, proton permeability, pump capacity, coupling
and renewal. Compare starting content with a common-start refill ceiling.

[Individual vesicles](https://inquilinekea.github.io/${project}/#lumens)
compares binding and osmotic expansion with brief pores or complete fusion.
Inspect free versus bound dopamine, pH, voltage and each vesicle's history.

[Fusion pores](https://inquilinekea.github.io/${project}/#pores) tests
whether changes in pH and ions can mobilize bound dopamine. Compare
individual flickers, calcium-dependent dilation and competing buffers.

[Pulse timing](https://inquilinekea.github.io/${project}/#waveforms)
compares sharp and broad release at the same dopamine dose. Follow
diffusion, saturable uptake, D1-D5 occupancy and tagged-spine AMPA retention.

[Synapse targeting](https://inquilinekea.github.io/${project}/#targeting)
tracks individual dopamine molecules in a synthetic 3D neighborhood.
Test receptor alignment, uptake placement and background noise, then see
how often a decoder identifies the intended spine on held-out trials.

[Synaptic memory](https://inquilinekea.github.io/${project}/#memory)
compares D1 adaptation with extra release. Inspect biochemical traces,
ATP and GTP costs and the target information retained at 30 min, 4 h
and 24 h. Long-lived stabilization is an optional hypothesis.

[Renewal](https://inquilinekea.github.io/${project}/#renewal)
tests whether partially cued associations survive molecular replacement.
Compare local translation, resource competition, mitochondrial supply,
interference and oxidative stress over simulated days.

[Selection](https://inquilinekea.github.io/${project}/#selection)
changes which responses are useful after learning. Compare selective
renewal, clearance, sleep replay, mitochondrial tethering and adaptive
dopamine against quiet memories and new associations.

This public edition uses procedurally generated neurons and spine positions, not
specimen reconstructions. The SNc inward pacemaker drive defaults to 0.6x for
this geometry. L3 rest and threshold are model assumptions. All experiment
results are simulated, not patient measurements or medical guidance.

See [microscopy credits, licenses and protein sources](sources/evidence.md).
`));
  for (const [name, bytes] of files) {
    if (!name.endsWith(".jpg")) {
      assert(!/C:[/\\]Users[/\\]|file:\/\/|github_pat_|ghp_[A-Za-z0-9]{30}|BEGIN .*PRIVATE KEY/.test(bytes.toString()),
        `Unexpected private content: ${name}`);
    }
  }
  const fingerprint = hash([...files].map(([name, data]) => `${hash(data)} ${name}`).join("\n"));
  const dir = path.join(__dirname, ".publish", fingerprint.slice(0, 16), project);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(path.join(dir, "sources"), { recursive: true });
    for (const [name, bytes] of files) fs.writeFileSync(path.join(dir, name), bytes, { flag: "wx" });
  }
  // Never reuse an output directory if anything was added or changed.
  const expected = [...files.keys(), "sources"].sort();
  assert.deepEqual(fs.readdirSync(dir, { recursive: true }).map(s => s.replaceAll("\\", "/")).sort(), expected);
  for (const [name, bytes] of files) {
    const file = path.join(dir, name);
    assert(fs.lstatSync(file).isFile() && bytes.equals(fs.readFileSync(file)), `Changed output: ${name}`);
  }
  return { dir, fingerprint, files: files.size, bytes: [...files.values()].reduce((n, b) => n + b.length, 0) };
}

if (require.main === module) console.log(build());
module.exports = build;
