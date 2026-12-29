# Traced Neurons

[**Open Traced Neurons**](https://inquilinekea.github.io/dopamine-neuron-sim/)

Dopamine signaling on cell shapes traced from real neurons. Formerly Dopamine
Neuron Sim.

`dopamine-neuron-sim` models dopamine signaling in a mouse striatal medium
spiny neuron (MSN) or a layer III prefrontal pyramidal cell. Stimulate a
dendrite, follow the voltage to the soma, or compare a molecular intervention
against a matched control. In **SNc -> MSN** a second reconstructed neuron
drives the dopamine terminal with propagated spikes.

[Launch Spike to Spine](https://inquilinekea.github.io/snc-msn-dopamine-simulator/)
to explore the circuit with generated neuron shapes. Use this repository
for the reconstructed cells, research experiments and archived results.

## Research workflow

Open **VMAT2 lab -> Benchmarks** or `index.html#benchmarks` in this checkout.
The [latest experiments](phase4/README.md) track spike direction and local ATP
along the axon, compare five timescales of synaptic storage, and test how long
reward can be delayed before unrelated inputs capture the signal. Probe
familiarity, reward prediction and action choice separately. The original
[interference, coincidence and SNc braking experiments](phase3/README.md)
are still available. See the [equations and limitations](sources/pathway.md#benchmarks).
The separate live demo does not automatically receive research updates.

Open `index.html` locally for the simulator. For a reproducible run use
Node 23.6 and Git Bash from the repository root. No package install is
needed.

1. [Model and evidence](sources/evidence.md): distinguish reconstructions,
   generated anatomy and assumptions. See [pathways](sources/pathway.md)
   for the molecular equations and cost definitions.
2. [Phase 1](phase1/README.md): compare terminal chemistry, burst timing,
   spatial decoding and resource costs using the original model snapshot.
3. [Phase 2](phase2/README.md): follow the controls from terminal defenses
   and release to targeting, molecular renewal and changing rewards.
4. Audit the archived results without rerunning the simulation. The last
   command uses the separate seed cohort. Append `--csv` for tables.

```bash
node --permission --allow-fs-read=. phase2/targeting.cjs report
node --permission --allow-fs-read=. phase2/memory.cjs report
node --permission --allow-fs-read=. phase2/renewal.cjs report
node --permission --allow-fs-read=. phase2/selection.cjs report
node --permission --allow-fs-read=. phase2/selection.cjs report --check
node --permission --allow-fs-read=. phase3/report.cjs
node --permission --allow-fs-read=. phase4/report.cjs
```

Run `node --test model.test.js pathway.test.js phase2/*.test.cjs phase3/*.test.cjs phase4/*.test.cjs` for
the core and experiment tests. For the separate offline edition follow
the [public build instructions](#public-website).

## What should a synapse maintain?

Open **VMAT2 lab -> Memory selection**, **Terminal defenses -> Selection**
or `index.html#selection`. Four groups of cues distinguish practice,
quiet but still useful memories, changed answers and new learning. Train
the first three, switch rewards, update the system and probe each cue
with one input missing. Follow the correct and obsolete responses
separately. Start with **Build up all five mechanisms**; try **Remove
one mechanism at a time** for controls, or **Custom policy** to change
confidence, clearance, sleep replay, mitochondrial positioning or release.

Select a condition and a cue to see the answer history and individual
spines. Switch the table to post-switch work or information per resource.
Run CSV exports all completed conditions; timeline, cue, event and site
exports describe the selected condition. The worker operates offline and
does not feed any changes back to the circuit.

The [multi-seed study](phase2/README.md#memory-selection) found lower
active costs without a clear improvement in overall recall. Read the
[mechanisms and limitations](sources/pathway.md#memory-selection) before
interpreting any one seed. This is a hypothesis test, not a trained
biological decision rule.

## Can the pattern outlast its molecules?

Open **VMAT2 lab -> Synaptic renewal**, **Terminal defenses -> Renewal**
or `index.html#renewal` offline. Run **What maintains a memory?** to
train two sets of overlapping associations, label resident synaptic
proteins, then interrupt feedback *after* training. Compare the same
partial cues at marking and over the next five simulated days. Select
**Old vs new cues** to see interference, or **AMPA pattern** to compare
the distribution of receptors with the survival of labelled copies.

Try **Strong & weak neighbors** to test local protein sharing, **Equal
DA, different spacing** for dose-matched rehearsal, or **14-day stress
test** to compare repeated stimulation with an unreinforced chase. The
controls are independent of the live circuit. Select a result, cue and
input zone to inspect the local ribosomes, mitochondrion, AMPA and
kinase pools. Export completed conditions, a timeline, probes or sites.
Neighbor runs export conditions and timelines only.

This is a reduced, simulated time window, not a lifetime estimate.
See [multi-seed findings and reproduction](phase2/README.md#synaptic-renewal)
and [mechanisms, evidence and assumptions](sources/pathway.md#synaptic-renewal).

## Which spine remembers?

Open **Terminal defenses -> Memory**, **VMAT2 -> Synaptic memory** or
`index.html#memory`. Run **Scaffold survival** first. Compare anchored
AMPA, head diameter and relative strength at 30 minutes, 4 hours and
24 hours. The default two-hour scaffold is a model assumption. The
longer-lived branches are hypotheses, not measured lifetimes.

For **Local vs shuffled past**, set the long-lived fraction to 50% to
match the research comparison. All four spines receive identical
glutamate. Only the pre-pulse receptor histories are permuted. Compare
this with **Dynamic vs resting regulators** and **Adaptation vs extra DA**.
Select a row, age and decision for a confusion matrix, costs, biochemical
replay and three CSV exports. The offline worker leaves the circuit paused.
For small effects use multiple seeds, not a single preview.

See [retention results](phase2/README.md#synaptic-memory) and
[equations, evidence and limits](sources/pathway.md#synaptic-memory).

## Which spine received the dopamine?

Open **Terminal defenses -> Targeting**, **VMAT2 -> Synapse targeting**
or `index.html#targeting`. The default five arms compare glial channels,
receptor alignment and waveform at a fixed released dose. All four spines
are equally eligible and 1 um apart; **Spine spacing** under Particles, sites &
controls offers 1.1, 1.7, 1.8 and 3.1 um instead, from spines per um
counted in cortical electron-microscopy volumes (not striatal; see
`sources/pathway.md`). The decoder receives only the two strongest receptor
pathway locations, never the source, molecule labels or intended spine.

Try **Absolute vs baseline change** to compare observers on identical
particle histories. Select an arm to inspect the held-out confusion
matrix and the cost of returning escaped DA. Select a decision and expand
**Follow one dopamine molecule** to scrub its 3D lattice jumps. Run,
trial, encounter and path CSVs are separate. The larger sweeps run in a
local worker; stopping preserves completed arms.

The anatomy is synthetic and the bits describe a 100 ms receptor response,
not long-term learning. See [experimental results](phase2/README.md#synapse-targeting)
and [assumptions](sources/pathway.md#synapse-targeting).

## Equal-dose pulse timing

Open **Terminal defenses -> Timing**, **VMAT2 -> Pulse timing**, or
`index.html#waveforms`. Choose **Run pair** to compare a 0.6 ms switching
pore with a 2.6 ms fixed-affinity pore. The assay resolves their different
release waveforms but gives both exactly the same DA dose. Inspect the
first 6 ms near the source, then compare receptor occupancy, target cAMP,
PKA, DARPP-32 and persistent AMPA retention. Switch from opening onset to
mean release time to isolate pulse shape from a change in average arrival.

The conditioned option regenerates 160 events per arm from the preceding
640 s experiment. Fresh mode is a faster initial-state control. **Pair
CSV** exports both summaries; **Trace CSV** exports paired field, binding
and target signaling traces. The live circuit is not advanced.
See [results](phase2/README.md#equal-dose-pulse-timing) and
[methods](sources/pathway.md#equal-dose-pulse-timing).

## Stimulus-dependent dopamine release

Open **Terminal defenses -> Pores**, **VMAT2 -> Fusion pores**, or
`index.html#pores`. The preview resolves binding and escape within a
single opening or a series of flickers. Compare fixed affinity against
a hypothetical pH and ion switch, reverse the pH dependence, change
buffer type, or isolate flickering from calcium-dependent dilation.
Choose **Match output by duration** and 10 m 40 s to compare the default
0.6 ms switch to longer fixed-affinity pores. Check the actual mismatch:
the nearest tested output is not necessarily a good match.

Select a completed condition, then an opening, to replay the pore waveform,
individual bound pools and retained cargo. Export the summaries, all 160
events in the final window of an arm, or the selected substep trace. See
the [experiment report](phase2/README.md#stimulus-dependent-mobilization)
and [assumptions](sources/pathway.md#stimulus-dependent-mobilization).

## Individual vesicles

Open **Terminal defenses -> Vesicles**, **VMAT2 -> Individual vesicles**
or `index.html#lumens`. The instant preview holds total dopamine fixed
and compares no buffering, binding alone, expansion alone and both.
Try changing binding capacity or pore duration. **Run four** follows
96 individual vesicles through the same high-duty stimulus in all four
conditions. **Both protocols** adds complete-emptying controls.

Select a condition, bouton and vesicle slot. Scrub through free and bound
DA, volume, pH, voltage, leakage, age or VMAT2 count. The event ledger
distinguishes release from retirement. CSV exports include the finished
conditions and, separately, the selected condition's snapshots and
events. The worker leaves the live circuit paused. See the
[results](phase2/README.md#individual-vesicles) and
[equations and sources](sources/pathway.md#individual-vesicles).

## Vesicle containment

Open **VMAT2 -> Vesicle storage sweep**, **Terminal defenses -> Storage**
or `index.html#containment`. The six-point preview runs offline; select
16 points for the full grid. Compare starting with more dopamine against
raising the refill ceiling from a common starting inventory. The x-axis
shows the concentration the vesicles actually attained, not the setting.
Choose a point, table row or dropdown entry to inspect leakage, ATP use,
damage and target-specific AMPA retention. The gold points fall within
1% of the best tested value; the band is descriptive, not a confidence
interval. Switching the metric needs no rerun.

Change one control and rerun with the same exposure and protocol to
overlay the previous sweep. CSV includes all completed settings, even
after Stop. This is an isolated high-duty experiment, not a change to
live VMAT2 controls or the previous profile results. See the
[comparison and reproducible runs](phase2/README.md#vesicle-containment)
and [mechanisms and assumptions](sources/pathway.md#vesicle-containment).

## Persistent terminal profiles

Open **SNc -> MSN -> Terminal defenses -> Profiles** (`index.html#profiles`).
The short preview uses eight terminals. Each point pairs two independent
molecular histories of the same profile. Choose a point or profile number,
then compare feedback on/off and the WT, partial and severe NQO1 scenarios.
Use **Highest mean burden** to inspect a tail case. The history plot pairs
both repeats, with solid lines for feedback and dashed lines for its control.

Try **Identical terminals**, **Independent traits** and **Aligned vulnerability**
with the same seed, profile count and exposure. Alternatively, hold a trait
family at reference. The main CSV includes all 12 runs for each complete
profile; History CSV exports the four displayed time series. Indexes in
the files start at zero. Long experiments are CPU intensive; the
[research runner and results](phase2/README.md#persistent-terminal-profiles)
include a multicore alternative. See [assumptions](sources/pathway.md#persistent-terminal-profiles).

## Molecular noise

Open **SNc -> MSN -> Terminal defenses -> Molecular noise**, or start
at `index.html#noise`. A short offline preview runs 64 matched terminals
at each of three NQO1 activities. **Find NQO1 turn** jumps to a reduction
event when one exists. Switch activities without changing the terminal
or time window. Compare the highest adduct burden with a typical terminal,
or switch between oxidized GSSG and reduced GSH on the same trajectory.

The ensemble CSV has one row per trajectory, with zero-based `trial`
(terminal #1 is trial 0). **Trace CSV** exports changes in the selected
30-second window with exact event times and endpoint states. Closing the
dialog interrupts the worker; finished triplets remain exportable. The
experiment uses its own settings, a fixed continuous WT environment and
one isolated stochastic compartment model, not the live cell. See the
[four-hour comparisons](phase2/README.md#molecular-noise) and
[method and limitations](sources/pathway.md#molecular-noise).

## Terminal defenses

Open **SNc -> MSN -> Terminal defenses** (`#defense`), also available
inside **Trace dopamine**. Start with the 64-second MAO pair, then try
the fixed-budget A-I comparison. **54** crosses the nine allocations
with both MAO routes and three NQO1 activity assumptions. The worker
recomputes locally and can be stopped; completed rows remain exportable.
Four simulated hours across all arms can take tens of minutes. Select a
row for compartment redox, energy, repair and D1 persistence diagnostics.

This is a separate standardized high-duty experiment, not a change to
the live terminal, genetic settings, or the original four-arm protocol.
The live demo uses a generated spine and calcium trajectory. AMPA
magnitudes from the demo and research model are **not interchangeable**. See the
[four-hour research runs and caveats](phase2/README.md) and the
[assumption ledger](sources/pathway.md#terminal-defenses).

## Trace dopamine

Open **SNc -> MSN**, pick a contact and choose **Trace dopamine** (or start
with `#pulse`). The default experiment uses seeded vesicles and local 3D
diffusion. Select **Compare 0 vs 4 um**, then **Run five arms** for two
paired probes with identical fusion events. Compare probe DA with mean DA,
inspect phosphorylation, then select the voltage difference at the test
pulse. CSV includes the input parameters, seed, trial traces, residuals
and arrival ledger. A seed is one realization, not a population result.

**Inside the terminal** defaults to a radial dopamine quinone (DAQ) model
around one hypothetical mitochondrion. Move the source toward the cell
membrane, run the same seed, then repeat with **Uniform source & finite
traps**. The separate **Well mixed** option restores the original
nondepleting protein hazard. The preview is an imposed unit source, not
the trial. After a run, scrub the paired trace and probe 0-200 nm from
the mitochondrial surface. CSV includes the paired shell profiles and
per-arm membrane, thiol and enzyme readouts. See [Phase 2](phase2/README.md)
for the matched spatial and four-hour pilots.

See [rates, data and scope](sources/pathway.md). The versioned terminal and
field can also be used independently in Node. The numeric extract is checked
in for offline use; `node sources/prepare-pathway.cjs` reads two pinned
upstream data blobs with `gh` and only creates a missing extract. It does
not execute external code. Run `node --test pathway.test.js model.test.js`
and `node check-trials.cjs`. Run `node build-public.cjs` to prepare the
live demo bundle rather than serving this repository as a website.

Clone this repository or download and extract the ZIP, keeping `sources/`
beside `index.html`. See the [source and attribution notes](sources/evidence.md)
for the microscopy, protein structures and ModelDB records. Check the
original terms before redistributing the bundled reconstructions.

Open `index.html` directly in a current browser. No server, package installation,
or network access is required. Only the optional source links go online.
Select **VMAT2 lab** for the dopamine terminal cutaway.
Select **Inside soma** for the receiving cell, or **Spine view** for a protein illustration.
Adding `#vmat2` to the local page URL starts directly in the terminal.

The **Neuron** selector starts a new experiment. Outside circuit mode,
the dopamine terminal uses a prescribed firing rate. The reconstruction
drives both the drawing and electrical topology. No simulation measures
a living cell, models a complete tissue environment or predicts disease.

| Selection | Source | Solver | Output |
|---|---|---|---|
| Mouse MSN / 3D (default) | Modified WT-P270-20, ModelDB 237653 | 112 sections; 1,000 simulated contacts initially | GABA |
| SNc -> MSN (`#circuit`) | Meza et al., ModelDB 235320 + WT-P270-20 | 150 SNc + 112 MSN compartments | Dopamine to MSN; GABA out |
| Prefrontal L3 / 3D (`#l3`) | Feb27n, rhesus area 46, ModelDB 168858 | 226 sections; 5,505 annotated contacts initially | Glutamate |
| MSN / calibrated tree (`#reference`) | Synthetic, symmetric; Planert targets | 60 sections; aggregate spines | GABA |

The mouse trace is used for both D1 and D2 parameter scenarios, not two
independently traced cells. The L3 cell is not assigned a striatal pathway.
It uses a distinct soma, dendritic load, leak, persistent Na and slow K
adaptation. The shared DA signaling controls are exploratory in cortex.
The MSN growth protocol is not applied to Feb27n.

## SNc to MSN circuit

Click **SNc -> MSN** to start, or open `index.html#circuit`. Choose D1 or
D2 before adjusting sliders: switching pathway starts a new experiment.
Both cells keep running in Cell, Systems, Signals and VMAT2. Return with
**View circuit**. Drag the two trees to rotate; click a branch to read
its voltage. The trees use independent scales. Their physical separation,
the dashed projection and the placement of MSN contacts are illustrative.

1. **Check transmission.** Pause and press **+300 pA** (280 ms) or **Pause
   drive** (-180 pA for 600 ms). These are somatic current steps, not commands
   to emit a particular number of spikes. Check Spikes and DA. Disconnect
   the projection and repeat: axonal spikes continue, but no new events
   arrive. Residual terminal Ca and existing DA still decay. Blocking SNARE
   in Proteins instead leaves arrivals intact but prevents fusion.
2. **Check a dendrite.** Choose a branch and contact. Press **Glutamate**
   to stimulate just this contact. Compare Spine and Channels. Change Kv4,
   dendritic NaV, L- or T-type calcium conductances under **MSN active
   dendrite**. For a fresh baseline, reselect the preset. The circuit
   uses additional membrane currents, not the calibrated MSN thresholds.
3. **Pair + compare.** From the current state clone a control, turn off
   background and MSN bias for both, and stimulate one contact at 0, 20,
   40, 60 and 80 ms. Only the live arm receives a new SNc current step
   at 400 ms (D1 depolarization or D2 hyperpolarization). Compare at
   1.6 s. The control can still pace; "no step" does not mean "no DA".
   This advances the live cell. Closing progress stops where reached;
   rerunning continues from the new state. The older six paired assays
   remain separate, isolated single-cell assays.

The AMPA trace and pair table show anchored AMPA relative to that site's
initial anchored amount (100%). The three bars beside the head instead
show the percentage of each total receptor pool currently anchored. Open
**Receptors & actin** for recycling, mobile surface and postsynaptic density
(PSD) pools in receptor equivalents. Each pool family conserves its total;
gene products influence delivery, anchoring and removal, not de novo receptor
counts. Only the modeled head and neck diameters change here. The original
type labels and attachment points persist; population resizing and microglial
pruning are separate mechanisms. Glutamate receptor occupancy changes the
next synaptic conductance, not just the picture.

Export CSV includes the three SNc voltages, current, spike and arrival
counts, terminal Ca, selected dendrite conductances, receptor pools and
local signaling. The `reference_*` fields are blank outside the matched
interval. Local plots filter by recorded probe or spine. Electrophysiology
uses 0.1 ms steps; terminal chemistry, ion accounting and recording use
1 ms, and molecular trafficking integrates the contact's calcium signal
every 10 ms. These are accelerated simulations, not times to biological
remodeling. The CPU solver works offline without a GPU.

## Public website

Run `node build-public.cjs` from this checkout. It writes a content-addressed
`snc-msn-dopamine-simulator` folder under `.publish` and prints its location. Use **only
that folder** as the static site root, never the research checkout or its Git
history. The deployment contains an explicit list of runtime assets, the
CC0 structure data and the four credited CC BY figures. The build checks
figure digests, required assets and the output inventory. Serve over HTTPS
for WebGPU support on compatible devices.

The root opens the SNc circuit immediately. `#msn`, `#l3`, `#reference`,
`#circuit`, `#trials`, `#vmat2`, `#proteins`, `#feedback`, `#parkinsons`
and `#epilepsy` are direct entry points. The public build generates all
three neuron shapes and spine locations from a fixed seed, uses illustrative
L3 values (-65 mV rest, -45 mV threshold) without a recorded comparison,
and sets SNc inward drive to 0.6x for the generated morphology. It does not
ship the ModelDB extracts or the reference CSV. Do not compare its results
as if they came from the reconstructed specimens documented here.

## Performance and acceleration

Open **Performance** (the bars icon in a narrow window). The panel leaves
playback running. Speed is elapsed model time divided by elapsed wall time;
rendering FPS counts frames in which the simulation view or plot is drawn,
not refresh rate. The panel shows which backend actually runs each task.
No installation, network connection or local server is needed.

- **Auto** compares a direct CPU update, up to six CPU workers and hardware
  WebGPU. It picks the lowest verified median independently for a 1,000-site
  spine update and a 1,089-arm sweep, after warm-up. Use **Retest hardware**
  after changing power settings. Timings include input packing, dispatch
  and readback where applicable, not the independent CPU comparison. A
  faster kernel need not give faster playback.
- **WebGPU** runs the receptor and actin equations in single precision.
  It keeps each sweep trajectory on the GPU for all 160 updates. Live SNc
  circuit playback instead waits for every 10 ms molecular boundary.
  Workgroups and the last compute-pass duration (or round trip without
  timestamp queries) are app workload measures, not OS GPU utilization.
- **Multicore CPU** partitions molecular jobs across local Web Workers.
  In this mode and Auto, **Paired experiments > Run all** can also run
  independent whole-cell protocols concurrently. Before first use, the
  workers reproduce an entire short spine trial exactly. Auto compares
  that parallel trial time with estimated serial time for the same number
  of trials. This is a proxy, not a timing of all six protocols.
- **CPU reference** runs the original synchronous double-precision model.
  The electrical tree, ion balances, single steps, captures, timed advances
  and circuit pair comparisons use this path regardless of mode. Switching
  modes does not reset a cell or undo prior rounding; start a new cell for
  an all-reference recording. Modes are session-local.

**Run 1,089 trials** computes a 33 by 33 PSD-95 versus receptor-insertion
grid from a copy of the selected circuit contact, or a standard MSN contact
otherwise. Current molecular parameters and local protein/ATP values are
held fixed except the two axes (0 to 2 in 1/16 increments). Each isolated
contact receives a relative calcium input of 0.8 for 200 ms and a kinase
drive of 0.9 from 400 to 800 ms, with PP1 input 0.4. These are controlled
signals, not 1,089 electrical cells. The color shows anchored AMPA after
1.6 s relative to 40% of the AMPA inventory. Inspect a square or export
the endpoints with **CSV**. The sweep never writes to the live cell.

Full sweep and startup checks use the largest `abs(test-reference) /
max(1,abs(reference))` over the returned fields. Live playback checks
one rotating site against the same input on CPU per update; all receptor
inventories are checked. Worker results must match exactly, WebGPU errors
must not exceed `5e-5`. This checks local arithmetic, not accumulated
trajectory error or biological validity. Missing devices, failed checks
and runtime errors fall back to CPU. An interrupted live update is
recomputed from its original inputs; late results cannot overwrite it.

## Six paired experiments

Open **Paired experiments** in the Experiment panel. Choose **L3 Feb27n /
Apical G73** for the reference runs below, or choose the current 3D probe.
Opening `index.html#trials` starts all six on the reference branch. Click
a measurement to graph its two traces, then drag the time cursor. The
table reports **peak** or **end**, not the cursor value. **Stop** or close
to cancel unfinished work. **CSV** exports the completed pairs at this
location. Results stay in memory for the reference and the most recent
probe until page reload.

Each pair uses two fresh, identically seeded copies of the same cell type
with default parameters, zero injected current, no spontaneous synaptic
events and the same tonic dopamine drive. The selected live branch and,
when possible, mushroom contact determine location, not initial chemistry
or slider values. If the contact is not a mushroom, the assay prefers a
mushroom on that section with a usable neck annotation; if there are none
of either kind it skips the spine test. The modal pauses the live run.

**Example model outputs**, not physiological measurements: rhesus
Feb27n, section 76 (Apical G73), parent Apical G72.

| Intervention | Control | Changed |
|---|---|---|
| Stress one mitochondrion in both arms; disable PINK1 in the second | 1 mass unit cleared at 720 ms | 0 cleared by 1 s |
| Block complex IV; after 3.2 s transfer 0.5 mM Na equivalent from shell to cytosol | ATP 97.92%, excess Na 0.0043 mM at 3.6 s | ATP 49.09%, excess Na 0.0361 mM |
| Triple neck resistance on mushroom #1446, 38.84 to 116.51 MOhm; one event at 25 ms | Peak head-shaft gap 8.20 mV | 19.47 mV |
| Set DLG4 transcription to 10% for 8 simulated seconds | Local AMPA multiplier 1.004 | 0.567 |
| Set EAAT and Kir4.1 to 20%; four 12-pulse trains at 50, 150, 250, 350 ms | Glutamate exposure 113.60 au ms | 521.87 au ms |
| Deposit 100 tracer units; compare normal to disabled diffusion at 2 s | 82.78 outside the source, 6.99 in soma | All 100 still at source |

Removing a damaged mitochondrion does not replenish it: both arms still
had about 97% local ATP at 1 s. Na recovery includes diffusion as well as
pumping. The glial perturbation changes both transporters together; local
extracellular K fell from 4 mM to 3.75 vs 3.27 mM, not a K surge. The
model uses accelerated expression and turnover. None of these single
deterministic pairs estimates biological variation or clinical risk.

`Feb27n-paired.csv` contains the six full reference time courses in long
format, one row per measurement and model time, with both arms side by
side. Voltage during the spine experiment resolves 0.1 ms, with calcium
exchange at 1 ms; the gene and tracer runs record every 10 ms, other
runs every 1 ms. The solver still advances all systems on their usual
clocks. Run `node check-trials.cjs` for the full checks, or add
`--csv <new-path>` to regenerate this export without overwriting a file.

## Explore the reconstructions

Drag to rotate, Shift-drag to pan, or click a section and use **+** to
zoom around it. The ruler is in projected micrometers. Color is local
activity; line widths, soma detail, marker sizes and glow are enhanced for
visibility. Dashed axons and output boutons are modeled in both specimens.
The inset magnifies a 20 micrometer field, not every contact along the
section. **Systems** opens six experiments on the same evolving cell:

1. **Spine:** select a contact, then **Stimulate spine**. The cell advances
   for 25 ms before the event, then 75 ms after it with bias and spontaneous
   inputs off. Compare head and shaft voltage as you change neck resistance.
   The plot shows only samples taken while this specific contact was selected.
2. **Ions:** release intracellular tracer and run 1 s. Follow it through
   the branch and compare each ion's fractional total drift with zero.
3. **Mitochondria:** stress one organelle. Compare turnover with and without
   PINK1-dependent tagging. The amber marks show organelles in transit;
   the inspector lists local versus cell-wide counts.
4. **Metabolism:** reduce complex IV or oxygen and run several seconds.
   Follow redox state, flux through complexes I-V, supply and local ATP.
5. **Genes:** lower GRIA1 transcription or block cargo transport. Compare
   mRNA, bound ribosomes, cargo and delivered protein after several seconds.
6. **Glia:** stimulate a branch with and without EAAT clearance. Green lines
   are extracellular proximity links, not synapses. Raise injury and compare
   the number of pruned contacts with microglial response on and off.

**Cell > Run current clamp** runs a fresh 2 s step on the selected trace.
For Feb27n the initial rest is -62.14 mV, the threshold parameter is -44 mV,
and the soma is held at -70 mV for 80 ms before total current is applied.
Rest and threshold are inputs, not validation. We adjusted persistent Na
and the depolarization-dependent K gate against the recorded firing curve.
The model does not reproduce the recorded fall at the highest current.

| Current (pA) | 30 | 80 | 130 | 180 | 230 | 280 | 330 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Feb27n recorded mean spikes | 0 | 2.5 | 10 | 15 | 17 | 17.5 | 16 |
| Model spikes at defaults | 0 | 4 | 9 | 12 | 15 | 17 | 19 |

### What is conserved

`anatomy.js` splits SWC centerlines at forks, tips and approximately 55 um.
It retains the original coordinates, integrates cylindrical area and axial
resistance (150 ohm cm), and distributes a prescribed dendritic capacitance
by area. The L3 soma/dendrite loads are 64/139 pF; MSN loads are 52/65 pF.
Very short sections have a minimum effective mixing volume. The sample
identifier, geometry processing and limitations are in `sources/evidence.md`.

Spines are individual current sources, not an extra thousands of full
Hodgkin-Huxley cables. Head voltage is quasi-steady:
`Vhead = Vshaft / (1 + g_open[nS] * Rneck[MOhm] / 1000)`. The neck is a
series resistor plus a calcium escape time. Local NMDA block depends on the
previous head voltage. Head calcium and efficacy evolve separately. Inactive
heads follow the shaft. Events on empty sections act on the shaft.

`homeostasis.js` transfers amounts (mM um^3) of Na, K, Cl and Ca in matched
debits and credits. For a charge in pA ms multiply by 0.01036427 and divide
by signed valence. The pump moves 3 Na out per 2 K in. Na/K/Cl reversals
use log shifts around reference values. Calcium includes a buffered
equivalent, spine heads, ER and mitochondrial stores. The K ledger includes
astrocyte storage. Diffusive transfer is proportional to concentration
difference and bounded by the smaller volume. Extracellular shells also
exchange solute between non-parent sections whose sampled centers are
within 25 um. Tracer stays within the cell. Glutamate uptake, astrocytic
K redistribution and a damage/complement-dependent pruning rule are
reduced glial functions, not reconstructed astrocytes or microglia.

This is **amount conservation for four modeled species**, not a proof of
electroneutrality or full electrodiffusion. Leak, mixed receptor currents,
injection, buffers and pump kinetics are approximations. Axial cable current
is not decomposed into ionic species. Availability limits can clip transfers.
Other molecules have sources and sinks; ATP and tracer are relative units.

`systems.js` updates slower pathways every 10 ms. Individual mitochondria
travel along sections, divide, merge and undergo damage-dependent clearance.
Transport retains some local mass. Fission and fusion conserve mass;
clearance is a sink with no compensating biogenesis. Positions, abundances
and accelerated rates are illustrative. Metabolism is mixed within each
section: glucose, hexose, triose, pyruvate, PDH, acetyl-CoA, citrate,
alpha-ketoglutarate, succinate, malate and oxaloacetate feed reducing
equivalents to complexes I/II, Q, III, cytochrome c, IV and oxygen.
The proton-gradient proxy drives complex V. Demand includes ion handling
and translation. This is not a complete metabolic or isotopomer network.

GRIA1, DLG4, ARC and ATP1A3 have separate transcript, competitive ribosome
occupancy, transported cargo, turnover and local protein states. They affect
AMPA support or pumping. Time is compressed, with a smooth delivery delay
along the tree, not discrete ribosomes, vesicle tracks or a full genome.
The DA terminal's mitochondria and feedback controls remain separate.

## Follow an input through the cell

1. Select **At rest**. Click a distal dendrite or choose **Dendrite A4**
   in the probe selector. Switch among voltage, calcium and ATP overlays.
   Colors represent compartment state. Brief flashes mark recent inputs;
   they are not molecules moving down the branch.
2. Choose **Compare equal input**. The focal run and a copy start with
   identical state. One receives 12 pulses on the selected branch. The other
   receives one eighth of each pulse on eight primary trees, favoring
   populated sections of similar path distance. Local gain, voltage-dependent
   NMDA block and driving force still affect the actual currents. Compare
   somatic peaks. Repeat on a section closer to the soma.
3. **8 branches** instead delivers the full train to each tree. Use the slider
   to inspect the initial segment (AIS), axon, soma and output bouton around
   the first spike. In **Ion channels & pumps**, set NaV to zero and try
   again. Alternatively, restore NaV, set CaV to zero and use **Pulse soma**
   on the soma probe. An electrical spike need not produce GABA release.
4. In **Inside soma**, click a labeled organelle to reach its controls.
   Reduce mitochondrial supply, run several seconds and compare local ATP,
   calcium handling, protein supply and responsiveness. This is the receiving
   cell, not the dopamine neuron's mitochondrion in **Feedback**.

Each capture advances the live cell for 200 ms with new spontaneous events
and bias suspended. Existing conductances, terminal chemistry and slow state
persist. Stimulation starts at 40 ms. The nominal train is 12 grouped events
at 2 ms intervals, each 20% of the excitatory event setting. The alternative
soma pulse is 950 pA for 10 ms. The map shows the focal condition during an
equal-input comparison. Scrubbing or playing a capture never re-integrates it.
Exit replay to see the paused endpoint. Only the ordinary live run, not the
comparison copy, enters the rolling CSV. It records the probe selected at
each sample; the voltage graph can also replot other sites retrospectively.

## Feedback experiments

Open **Feedback** (`#feedback`). This is the dopamine-producing neuron's
terminal plus a reduced representation of its distant soma. Its nucleus
does not sit in a bouton and is not the receiving MSN's nucleus. **Run 10 s**
advances the live run even when paused. Select a protein below the diagram
to inspect its structure. The arrows show the direction of signaling;
motion is illustrative, not an axonal transport speed.

- **NQO1:** compare wild type, P187S (`*2`) and R139W (`*3`) under the same
  oxidant load. **Compare all three** runs independent, 60 s tonic trials
  from the current pools and feedback state, not from three different steady
  states. It does not advance the live run. To isolate transcript loss, set
  R139W full-length fraction to 100%; the full-length scenario matches WT.
  FAD supply is a model control, not a dosing recommendation.
- **TH feedback:** deliver a DA burst. D2 autoreceptor signaling lowers
  presynaptic cAMP/PKA drive, then Ser40 phosphorylation falls. Dopamine in
  the cytosol inhibits TH more strongly. Set **Product inhibition** to zero:
  this bypasses that brake without turning off D2 control of release.
  Terminal PKA is not the PKA in **Whole cell > Signals**.
- **Energy:** lower respiratory capacity to 50% and advance in 10 s steps.
  Compare ATP, AMPK, TFAM and vesicle gradient with a fresh run at the
  same capacity but with PGC-1a/NRF1 response off. TFAM support responds
  later than AMPK. The NRF2/ARE control is a different, antioxidant arm.
  Times are compressed for teaching; this is not a transcription clock.
- **PSD-95:** open **Whole cell > Spines** or `#psd95`. Inspect the PDZ1/2,
  PDZ3 and SH3/GK modules separately. Change scaffold expression and test a
  glutamate input or paired learning blocks. This affects AMPA retention
  and the growth gate, not the number of vesicles released. A zero setting
  retains residual AMPA support from other scaffolds.

The rolling CSV now includes the variant for each sample, effective NQO1
capacity, oxidized and reduced pools and rates, D2 feedback, terminal PKA,
Ser40, TH availability and synthesis, energy/response indices, PSD-95 and
AMPA retention. Final parameter settings are still included separately.

## From cell to protein

Open **Proteins 3D** (`#proteins`) and choose **DA terminal** or **MSN**.
Select a structure on the membrane, mitochondrion or in the cytosol. The
structure menu also includes optional D3/D4/D5 receptors and a Lewy fold
reference. In **Whole cell > Spine view**, select a colored protein directly.
These are representative locations, not anatomical coordinates or measured
protein abundance. The two example spine shortcuts highlight different
receptors, not exclusive expression in either type of spine.

Drag the large structure, use arrow keys, or toggle rotation. The ruler is
1 nm in the structure view only. For **VMAT2** and **DAT**, select **Bound
dopamine** to see the ligand through the backbone. **TH** shows apo and
DA-bound tetramers; **DA + Ser40** marks the modeled site, not a phosphate.
**NQO1** shows one chain; its variant buttons also change the running model.
**FAD + sites** marks the cofactor and residues 139 and 187. This is the static
experimental binding pose, not the number of molecules currently bound.
The structure notes identify species, isolated domains and omitted partners.

Changing the activity or expression slider updates the same run as the
neuron controls. Choose **DA burst**, **Glutamate** or **GABA input** to
observe a response. Turning a protein off does not instantly remove all
previously loaded dopamine or reset downstream states. DA dots on the
terminal map sample simulated pools; they are not molecule counts. MAO-A
and MAO-B readouts split the existing oxidation flux; only their sum enters
the chemistry. The MAO-B contribution includes surrounding tissue, not
just the illustrated presynaptic mitochondrion.

## Human tissue

**Human tissue** pauses the live simulation without changing parameters.
Choose a disease, specimen and stain. Use + and - to magnify, drag the
pair to pan and select the percentage to reset. **Original figure** opens
the full local image, including the study's scale bars and panel labels.
The images are cropped from published figures, not computer-generated
neurons. Magnification does not increase their source resolution.

- **Parkinson's** (`#parkinsons`): compare control and Parkinson's
  substantia nigra, or compare stains in one neuron containing a Lewy
  body. The TH and alpha-synuclein structures are separate experiments,
  not derived from those particular micrographs.
- **Epilepsy** (`#epilepsy`): compare MAP2 in two hippocampal regions
  (non-epileptic autopsy vs. epilepsy surgery) or examine the dentate
  gyrus with and without hippocampal sclerosis (both cases had epilepsy).

The diagnoses are not presets. Neither field is a striatal MSN recording,
and the simulator does not infer seizure risk, disease severity or human
firing properties from the pictures. See `sources/evidence.md` for figure
credits, licenses, PDB entries and coordinate processing.

## Experiments

1. **Measure rheobase.** Choose **MSN / calibrated tree**, **At rest** and **Run current clamp**.
   Compare D1 with D2. Each pathway or preset change starts a fresh run,
   including a deterministic two-second recording. Balanced D1 and D2 use
   different bias currents so both show activity; use the clamp for comparisons.
2. **Compare EPSPs and IPSPs.** In the clamp, switch the probe from -56 mV to
   rest. The sign of the GABA response changes. In the running simulation,
   try **High inhibition** or change GABA-A reversal under **Cell**.
3. **Trace dopamine.** Select **Proteins**. Compare a burst with and without
   DAT, then reduce TH and advance terminal chemistry several times. The
   vesicle pool buffers loss of synthesis. Advancing 60 s is not a guarantee
   of equilibrium, especially for severe perturbations.
4. **Test a complex.** Use D2, balanced input and **Signals**. Raise
   A2A-D2-mGlu5 coupling and watch Gi/o fall. Set mGlu5 to zero to remove
   the interaction. Try D1-D2 only after turning on both receptor populations.
5. **Separate learning from wear.** In **Spines**, run ten matched blocks at
   0.7 s. Reset and compare a 3 s delay or unpaired cue. Increase aging
   or injury with learning set to zero to isolate loss. In the 3D samples,
   persistent injury can also remove contacts via glia. More contacts increase both excitatory
   drive and dendritic electrical load, not necessarily firing in every case.

The space bar pauses playback when the page has focus. While paused, stimulus
buttons advance 160 ms for synaptic input or 650 ms for dopamine. Other kinetic
changes need simulated time. CSV export contains up to 10,000 1 ms samples
followed by a separate parameter-at-export section, not a timeline of every
slider edit. Terminal fast-forward starts a new recording. Positive synaptic
current means inward/depolarizing in these traces. Spatial records include the
sample, output transmitter, contact, ion pools, metabolic fluxes, organelle
counts, protein delivery and glial readouts. A step or capture advances model
time, not necessarily wall-clock time. Playback is limited by machine speed.

## What drives what

```mermaid
flowchart LR
    accTitle: Coupled striatal neuron model
    accDescr: Terminal dopamine affects receptor signaling. The dendrite and soma exchange current. Paired trials remodel contacts and dendritic load.
    tyrosine -->|TH and BH4| l_dopa[L-DOPA]
    l_dopa -->|AADC| cytosol[Cytosolic DA]
    cytosol -->|VMAT2| vesicles
    vesicles -->|CaV2 and SNARE| extracellular[Extracellular DA]
    extracellular -->|DAT| cytosol
    extracellular --> feedback[D2 autoreceptor]
    feedback -. inhibits .-> vesicles
    feedback -. inhibits .-> prePKA[Terminal PKA]
    prePKA --> ser40[TH Ser40 phosphorylation]
    ser40 -. relieves inhibition .-> l_dopa
    cytosol -. inhibits TH .-> l_dopa
    cytosol -->|Oxidation| quinones[Quinones]
    quinones -->|NQO1| products[Reduced products]
    quinones --> ros[Oxidative stress]
    ros --> nrf2[NRF2 response]
    nrf2 -. NQO1 induction .-> products
    ros -. limits .-> atp[ATP availability]
    atp -. low ATP activates .-> ampk[AMPK]
    ampk --> support[PGC-1a / NRF1 / TFAM]
    support --> atp
    atp -->|V-ATPase| vesicles
    cytosol -->|MAO| dopal[DOPAL]
    dopal -->|ALDH| dopac[DOPAC]
    dopac -->|COMT| hva[HVA]
    extracellular -->|Tissue COMT| three_mt[3-MT]
    three_mt -->|MAO and ALDH| hva
    extracellular --> receptors[D1-D5 and optional complexes]
    receptors --> signals[Phosphorylation and calcium]
    signals --> soma
    signals --> dendrite
    glutamate --> dendrite
    scaffold[PSD-95] -->|AMPA anchoring| dendrite
    gaba[GABA] --> soma
    soma <--> dendrite
    soma <--> ais[Axon initial segment]
    ais <--> axon
    axon <--> bouton[GABA bouton]
    bouton -->|Local calcium gates fusion| output[GABA output]
    dendrite --> ca[Local calcium]
    ca <--> er[ER stores]
    ca <--> mito[MSN mitochondria]
    mito --> energy[Local ATP]
    energy -->|Pumps| dendrite
    ca --> nucleus[Nuclear calcium and CREB]
    nucleus --> protein[Transcript and synaptic protein]
    energy --> protein
    protein -->|AMPA support| dendrite
    signals --> paired_trials[Paired trials]
    paired_trials --> spines[Stubby and mushroom populations]
    loss[Aging and injury scenarios] --> spines
    spines --> dendrite
```

`cable.js` contains the MSN tree, voltage solver and local homeostasis;
`model.js` coordinates it with dopamine chemistry and signaling. `app.js`
controls recording and instruments, `terminal.js` the dopamine cutaway and
`cell-map.js` the projection of the tree. The terminal uses equivalent
pool amounts and saturating conversion, vesicular transport and DAT uptake.
Only extracellular DA is scaled as nM. A 25 nM reference is the assumed
steady state at 4 Hz; the other pools and fluxes are in arbitrary shared units.
Feedback reduces TH and release. MAO isoform weights and tissue clearance are
illustrative. DOPAL accumulation is tracked, not converted to cell death.[^1]

### Feedback assumptions

Time here is in model seconds. `sat(x,k) = x/(x+k)`. Direct TH availability
is `1 / (1 + brake * cyt / (180 * (1 + 8 * Ser40)))`. The D2-driven change
in terminal PKA is filtered over 0.21 s and Ser40 over 0.65 s. There is no
second instantaneous D2 multiplier on synthesis. At rest, synthesis and
AADC conversion each supply 54.20 au/s (previously 53.75), balancing the
additional basal 0.45 au/s oxidation while preserving 25 nM extracellular DA.

The lumped quinone pool `Q` accepts cytosolic DA oxidation, not the separate
MAO/DOPAL flux. NQO1 transfers `2 * capacity * sat(Q,4)` to a reduced pool
`R`; sinks are `0.05 * Q` and `0.20 * R`. Reducing equivalents are implicit.
Capacity scales with expression, stable protein, FAD occupancy and NRF2.
The P187S example assumes 0.18 stable protein and a FAD half-saturation of
2.5 instead of 0.2. R139W defaults to 0.55 full-length yield. These are
illustrative, not measured allele-specific neuronal parameters. No allele
dosage, heterodimer, melanin production or product reoxidation is modeled.

Excess Q and external stress raise a ROS index, limiting ATP supply and
activating NRF2. ATP shortage recruits AMPK, PGC-1a/NRF1 drive and delayed
TFAM support. These are response indices above baseline; zero TFAM support
does not mean a neuron lacks TFAM. The nuclear program can amplify residual
respiration but cannot produce ATP if respiratory capacity is zero. TFAM
import, axonal transport, transcription and translation are lumped. This
is not a model of mtDNA sequence, copy number, complete ATP demand or death.

For scaffold expression `S`, AMPA retention is `0.4 + 1.2 * sat(S,1)` and
growth is multiplied by `0.3 + 1.4 * sat(S,1)`. Both are unity at reference
expression. The equations are hypotheses, not knockout phenotypes.

## VMAT2 lab

Press **DA burst** and watch the purple ready-pool trace fall, then recover.
Pick **Blocked** and repeat immediately: the vesicles still have dopamine.
Use **Run 10 s** to advance the whole simulation, including electrical activity.
Repeat to drain the stores. Select **Normal** to watch refilling. Changing the
V-ATPase slider instead demonstrates how loss of the proton gradient slows
loading even with normal VMAT2 activity. On narrow screens switch between
**Loading** and **Release** to inspect the two halves of the diagram.

**Compare with normal VMAT2** clones the current terminal twice, changes only
VMAT2, applies tonic firing for 60 s, then adds 28 Hz for 280 ms. The peak
rise is the maximum above the pre-burst level over 800 ms from burst onset.
The live run is not advanced. A 60 s trial is not necessarily at steady state.
The CSV also records both pool fractions, the proton gradient, cytosolic,
total vesicular and ready amounts, VMAT2 activity, loading, release, leak,
replenishment and reuptake per sample.

The model separates finite reserve storage from immediately releasable DA.
`R` and `Q` are filled fractions of capacities 4,000 and 800 arbitrary units.
`ves` **includes** ready DA; internal transfer does not change total DA.
`G` is a normalized gradient, not pH. For cytosolic amount `C` and time in
seconds, the illustrative kinetics are:

```text
loading = 134.4 * VMAT2 * 2C/(C + 450) * (G/0.8) * (1 - R)/0.25
dG/dt = 0.6 * pump * ATP * (1 - G) - 0.05 * G - 2 * loading/3360
transfer = 122.4 * refill * (R/0.75) * (1 - Q)/0.25
d(ready)/dt = transfer - release - 0.004 * leak * ready
d(ves)/dt = loading - release - 0.004 * leak * ves
```

V-ATPase builds the gradient. VMAT2 exchanges two lumenal protons for one
monoamine.[^9] Leak returns DA to cytosol. Release depends on ready DA, input
frequency, CaV2, fusion and autoreceptor feedback. The two pools represent
amounts, not vesicle counts or an explicit endocytosis cycle. Capacity,
buffering and rate constants preserve a nominal tonic balance, not a fit
to measured turnover or quantal size.

Receptor activation relaxes toward `expression * DA / (DA + K)`. The five
effective K values (220, 45, 20, 95 and 75 nM) are **model assumptions**,
not measured affinities. D1/D5 increase cyclase drive, D2/D3/D4 reduce it.
The cAMP/PKA/DARPP-32/PP1 and arrestin/Akt/GSK3 branches modulate excitability.
Gi/o beta-gamma, PLC, IP3 and calcineurin alter a pooled calcium signal.
CaMKII, ERK and CREB link this to learning. PKC is a readout. The optional
trimer uses the minimum of active partner drives, not binding kinetics. The
optional D1-D2/Gq mechanism is disputed. Receptor complexes are distinct
from the alpha, beta and gamma subunits of a G protein.[^2][^3]

## Calibrated reference tree

This section describes the **MSN / calibrated tree** option only. The
two reconstructed cells share its voltage solver but not its symmetry
reduction, simplified stores or rheobase calibration.

There are eight primary dendrites, each with two intermediate and four
distal sections, plus soma, AIS, one axon section and one GABA bouton.
Each has its own voltage. With conductances frozen over a 0.1 ms step,
the solver eliminates leaves toward the soma then back-substitutes:

```text
Ci (Vi_new - Vi_old) / dt =
    sum_j gij (Vj_new - Vi_new) + sum_k gik (Ek - Vi_new)
    + Iinj_i - Ipump_i
```

Baseline capacitance is 52 pF somatic, 65 pF dendritic and 13 pF axonal
including the bouton. Dendritic link conductances are 7, 4 and 2.1 nS by
depth. These parameters are assigned, not derived from the drawing. NaV
activation/inactivation and delayed KV generate spikes in soma and axonal
sections. Upward crossings of -5 mV are counted, not used to reset voltage.
Kir-like rectification, voltage-gated calcium, calcium-dependent potassium
and ATP-sensitive outward conductance are reduced mechanisms. Background
glutamate events are divided over eight randomly sampled dendritic sites;
GABA targets soma or a primary dendrite. AMPA and NMDA reverse at 0 mV,
with voltage-dependent NMDA block. GABA-A defaults to -60 mV and GABA-B
to -95 mV.[^4] The 1 ms recording retains positive voltage peaks, whereas
the capture records every 0.1 ms voltage step. Other readouts update at 1 ms.

Every millisecond, each section accounts for an excess sodium load and
buffered calcium pools in cytosol, ER and mitochondria. Sodium load lowers
the Na reversal potential. Pumping Na and Ca consumes ATP. ATP supports ER
refilling, calcium clearance, translation and GABA vesicle replenishment;
low ATP increases outward conductance. Bulk calcium feeds the pooled
signaling cascade. Nuclear calcium and CREB drive a delayed transcript and
protein index that modulates local AMPA gain. Bouton CaV entry also drives
a faster release-site calcium signal and vesicle fusion, separate from the
incoming dopamine terminal. GABA output is a decaying release index, not
a measured extracellular concentration or a recurrent inhibitory input.

This is not a molecularly complete whole-cell reconstruction. Ion and
energy loads are relative proxies, not ion-conserving diffusion or explicit
ATP stoichiometry. K and Cl gradients are not integrated. The cell does not
resolve individual genes, proteins, mitochondria, synapses, spine necks or
downstream targets. Gene-expression times are compressed. No quantitative
claim is made about axonal conduction speed or dendritic plateau duration.

The clamp integrates independent 2 s current steps, searching integer pA for
the first spike up to 800 pA. Identical unstimulated sister branches are
collapsed with their parallel loads, tested against the full solver. Each
trial begins with fresh ionic stores and fixed receptor modulation, ignoring
live bias and spontaneous events. The two reference rows use unmodified
cells. The isolated PSP probe holds the soma numerically before release
to a steady bias, delivers one event at 20 ms (A0 for glutamate, soma for
GABA), and omits slow homeostasis for this short electrical comparison.

The calibration uses mouse-slice group means in Planert et al., Tables 3 and
4. These are targets, not out-of-sample results.[^5]

| Population | Control, pA | Bath DA 60 uM, pA | n | p | Model steps, pA |
|---|---:|---:|---:|---:|---:|
| D1 | 334.9 | 315.2 | 21 | 0.020 | 335 / 316 |
| Putative D2 | 246.9 | 264.9 | 15 | 0.061 | 247 / 265 |

The D2 step change was not statistically significant at 0.05. The two
somatic leak endpoints were fitted by bisection on simulated step currents.
Ramp thresholds shift the Na activation curve, with the same control
baseline on both sides. A normalized signaling score interpolates the
activation offset and leak. The
nominal bath exposure is not a measured interstitial concentration, and a
phasic burst is not equivalent to a bath. Neither the interpolation nor the
spike-frequency curve is independently fitted. Another mouse preparation
gave quite different control medians.[^6]

## Structural plasticity

Each run compares two copies of the current terminal after 60 s of isolated
tonic conditioning. Five glutamatergic events at 20 ms intervals are paired
with brief suprathreshold somatic pulses. Only the paired condition receives
the selected burst or dip after the train. The difference in PKA and the
selected receptor's activity over the following second gates growth, along
with coincident NMDA current, CaMKII, CREB, trophic support and a timing kernel.
The live MSN's mean ATP and available synaptic protein scale this gate.
D2 growth also requires A2A. The same trial score is applied for the chosen
number of bounded remodeling blocks; no time in years or number of real
training trials is implied.[^7]

The conversion of a spine-enlargement signal into extra stubby and mushroom
contacts is conjectural. The two populations are not sequential maturation
states. Aging, injury and severe D2 dopamine depletion apply explicit loss
terms. Aging preferentially spares mushroom contacts here, but effects depend
on age, region, species and spine definition. Injury is an abstract pruning
control, not a measured effect of stress. The model does not estimate a human
spine count, reconstruct individual synapses, or predict cognitive outcomes.[^8]

## Verification

Run `node --test model.test.js` with a recent Node.js runtime. No packages
are required. Tests cover targets, current polarity, mass accounting, pathway
perturbations, receptor dependencies, timed learning, loss and numerical
behavior under high drive, branch selectivity, spike propagation, GABA output,
energy loss and recovery, SWC lengths and attachment classes, single-neck
coupling, spatial exchange, ion and organelle balances, substrate limitation,
gene delivery, glial pruning, cortical adaptation, SNc spike propagation,
transmission blocks, active dendrites and D1/D2 receptor trafficking. They check model
behavior, not biological validity.
`check-browser.cjs` uses the isolated offline test browser and checks
available compute modes, layout and invalid-result fallback. Set
`REQUIRE_GPU=1` to require real hardware compute and `CHECK_WORKERS=1` to
require workers and compare all six parallel exports with the bundled CSV.
See [source notes](sources/evidence.md) for study details and comparisons.

[^1]: [Best, Nijhout and Reed, 2009](https://doi.org/10.1186/1742-4682-6-21) and [computational dopamine metabolism](https://doi.org/10.1371/journal.pone.0002444).
[^2]: [IUPHAR Review 13](https://pmc.ncbi.nlm.nih.gov/articles/PMC4280963/) and [D2, PLC and calcium currents](https://www.jneurosci.org/content/20/24/8987).
[^3]: [Higher-order association](https://pmc.ncbi.nlm.nih.gov/articles/PMC3925975/), [trans-inhibition](https://pmc.ncbi.nlm.nih.gov/articles/PMC9463353/) and [evidence against D1/D2 heteromers](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492915/).
[^4]: [State-dependent striatal GABA regulation](https://doi.org/10.1371/journal.pbio.3002483).
[^5]: [Planert, Berger and Silberberg, 2013](https://doi.org/10.1371/journal.pone.0057054).
[^6]: [Gertler, Chan and Surmeier, 2008](https://doi.org/10.1523/JNEUROSCI.2660-08.2008).
[^7]: [Yagishita et al., 2014](https://doi.org/10.1126/science.1255514), [D2 discrimination learning](https://doi.org/10.1038/s41586-020-2115-1) and [timing models](https://doi.org/10.1371/journal.pcbi.1008078).
[^8]: [Spine changes in aging](https://pmc.ncbi.nlm.nih.gov/articles/PMC3654095/) and [Day et al., 2006](https://doi.org/10.1038/nn1632).
[^9]: [SLC18 vesicular transporters, section 3.1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3727660/) and [transporter expression and quantal size](https://www.jneurosci.org/content/20/19/7297).

### Guided reviewer entry

The top experiment dock opens the existing circuit, VMAT2, and NQO1 workspaces and runs the corresponding documented controls only when clicked. See [guided experiments and model-evidence boundaries](review-guide.html), with separate companion [Dopamine Quantum Chemistry](https://inquilinekea.github.io/dopamine-redox-chemistry/) and [NQO1 structural rescue atlas](https://inquilinekea.github.io/nqo1-molecular-rescue-atlas-public/). The public pages distinguish models from reference anatomy and actual biochemical measurements.
