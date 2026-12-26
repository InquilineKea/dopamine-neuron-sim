# Phase 2: terminal defenses

**Redistributing GR changed which compartment was more reduced, not the
conclusion about NQO1.** In this high-duty simulation, the largest
four-hour 5%-to-WT quinone adduct ratio was 1.000021. No evidence for a
twofold endpoint separation. The distinct, larger Pareto sweep is still
on hold. The [assumption ledger](../sources/pathway.md#terminal-defenses)
defines the chemistry, targets, costs, uncertainty and readouts.

### Reproduce the fixed-budget experiment

From the repository root (Node 23, standard library only):

```sh
node --test phase2/defenses.test.cjs phase2/domains.test.cjs phase2/pilot.test.cjs
node phase2/defenses.cjs matrix 20 14400
node phase2/defenses.cjs refine 10 14400
node phase2/defenses.cjs sensitivity 20 14400
```

The last three commands print NDJSON to stdout, diagnostics to stderr,
with at most six CPU workers. No network or runtime install required.
Saved [54 main rows](defenses/matrix.ndjson), [six half-step controls](defenses/refine.ndjson)
and [four susceptibility controls](defenses/sensitivity.ndjson) use one
fixed synthetic burst schedule, not independent animals or replicates.
The 1.6 s, 13-arrival program in `defense-assay.js` is shared with the
browser rather than publishing a private cable trace. It differs from
the earlier Meza pilot below. Use within-protocol contrasts.

Each arm uses a fresh eight-bouton ensemble, 9,000 schedules, 1x DAT,
10.2 nM background, 60% surface source, 20 shells, 70% starting GSH,
80% VMAT2, 2x iron. All 54 use the same 100-unit allocation constraint
and 100%, 40% or 5% active NQO1. The full response of the terminal is
not frozen: vesicle content, uptake, costs, damage and delivery evolve.
Only release *attempts* and the matched postsynaptic calcium trains are held fixed.
`bouton.js`, `striatal-field.js`, `burst-protocol.js` and `spine-assay.js`
are now shared between Node and browser. Earlier scripts still use the
original terminal equations unless `defense` is explicitly configured.

### A-I at 5% activity

Peroxide route, per-bouton means. Redox potentials in mV; DQ in uM eq;
GPX4 in percent; quality control ATP in uM eq; S30 per weighted gross
protein injury in percentage points per reference-equivalent. Guard digits
show the small numerical differences, not experimental precision.

| Arm | Bulk E | Matrix E | DQ | GPX4 | QC ATP | S30 / injury |
|---|---:|---:|---:|---:|---:|---:|
| A reference | -274.6 | -365.6 | 4.18605 | 97.383 | 1148 | 0.00109532 |
| B matrix GR | -258.7 | -379.4 | 4.19152 | 97.379 | 1149 | 0.00109477 |
| C cytosolic GR | -279.1 | -342.1 | 4.18574 | 97.383 | 1148 | 0.00109535 |
| D near NQO1 | -274.6 | -365.6 | 4.18605 | 97.383 | 1148 | 0.00109532 |
| E GSH import | -273.1 | -364.6 | 4.20302 | 97.356 | 1110 | 0.00109365 |
| F matrix NADPH | -273.0 | -364.5 | 4.20387 | 97.354 | 1108 | 0.00109357 |
| G GSH synthesis | -274.0 | -365.0 | 4.15458 | 97.388 | 1105 | 0.00109843 |
| H thioredoxin | -273.1 | -364.6 | 4.20288 | 97.356 | 1110 | 0.00109367 |
| I replacement | -272.9 | -364.4 | 4.20500 | 97.439 | 1324 | 0.00109345 |

Moving 25% to 60% matrix GR (A to B) made matrix E 13.8 mV more
negative, but bulk E 15.9 mV less negative. Matrix GSSG in A implies
**0.056 molecules** per effective matrix, not a physically continuous
pool in an individual bouton. Do not interpret the logarithmic values
as measured voltages. B raised quinone burden by 0.131% relative to A;
with the shuttle it raised it by only 0.0075%. These are sensitivities.
I illustrates a separate distinction: replacement can improve remaining
GPX4 despite higher *cumulative* adduction, at higher ATP cost. E-I divert
resources from other functions, so none is an isolated gain-of-function.

### MAO comparison, reference allocation at 5%

| Measure | Peroxide | Shuttle |
|---|---:|---:|
| GR NADPH used, uM eq | 6007.51 | 2142.63 |
| Thioredoxin reductase NADPH, uM eq | 289.86 | 103.34 |
| Oxidative ATP per respiratory O2 | 4.6300 | 4.6107 |
| Direct antioxidant ATP, uM eq | 25444.9 | 25444.9 |
| Terminal potential proxy, mV | -128.07 | -128.05 |
| Proton leak, cumulative uM eq | 369333 | 368554 |
| Cytosol / matrix NADPH t90, seconds | 9.58 / 8.99 | 9.60 / 8.54 |
| DOPAL / quinone adducts, uM eq | 7.42162 / 4.18605 | 7.42164 / 4.18521 |
| S30, percentage points | 0.0151413 | 0.0151408 |

The large reduction in GR work is mostly imposed by the choice to
route 65% of MAO turnover away from peroxide. Respiratory ATP/O2 falls
slightly under the assumed lower-yield entry site. This is not evidence
that the shuttle improves or impairs human bioenergetics. NQO1 used only
0.000235 NADPH and 0.000071 NADH equivalents in the peroxide 5% arm;
substrate competition still gives NQO1 very little leverage. For A,
WT / 40% / 5% DQ was 4.185985 / 4.186028 / 4.186053 in peroxide and
4.185140 / 4.185183 / 4.185208 in shuttle. Matched 5%/WT ratios across
allocations were 1.000043-1.000051 at five minutes and
1.000014-1.000021 at four hours. Endpoints do not determine the exact
first crossing time between them.

S30 in the peroxide reference 5% arm is 0.019399 pp at 0.6 um minus
0.004258 pp at the strongest competitor (2 um), both tonic-subtracted.
Untagged change is negligible. AMPA persistence tests a **new** challenge
after conditioning, not memory maintenance over all four hours.
The research replay and generated public spine have different calcium
and gain; use the same anatomy when comparing conditions.

### Numerical and biological uncertainty

* Worst scaled pool residual in the 54 runs: 3.39e-11 or less. Maximum
  relative conditioning DA error <4.6e-15; direct probe field error
  <9.1e-11 molecules. `maxResidual` uses starting pools or integrated
  turnover where appropriate, absolute errors for small inventories.
  It is an endpoint accounting check, not an accuracy estimate.
* A/B/C at 5%, both routes: 20 to 10 ms changed DQ by up to 0.435%,
  DOPAL by 1.33%, S30 by 0.390% and S30/injury by 1.37%. Bulk and
  matrix E shifted by at most 0.28 and 1.83 mV. The opposing GR shifts
  persisted; the absolute efficiency change exceeds the spread among
  A-I. **No robust optimum** is claimed.
* At 5%, A, peroxide, the joint low/high target susceptibility endpoints
  changed GPX4 remaining from 99.76% to 80.42% and weighted protein hits
  from 6.43 to 32.33. This is a scenario envelope, not a confidence
  interval. Weighting depends on the same assumptions as the functional
  response. The data do not identify target-specific damage constants.

# Earlier study: intracellular oxidative microdomains

**The source location changed surface binding. Lower NQO1 activity did
not produce delayed twofold divergence. Keep the full sweep on hold.**
The new [raw runs](domains/) are independent of the earlier
[well-mixed gates](calibrated/pilot.json). No optimizer or rate fitting.

The [radial solver](../oxidative-domains.js) resolves DAQ diffusion
between the surface of a 150 nm radius mitochondrion and the 350 nm
terminal radius, using the existing 0.126 um^3 effective cytosolic
volume. It does not replace the 3D extracellular field. Each of the
eight modeled terminals has its own field, protein sites, NADPH and
thiol ledgers. See [assumptions and biological sources](../sources/pathway.md#intracellular-oxidative-microdomains).

### Source and enzyme location

Regime 7, 4 h, WT scale, DAT 1x, background 10.2 nM, 20 ms steps.
Mean cumulative amounts in uM equivalents per terminal. The exposure
ratio is integrated surface DAQ divided by integrated volume-mean DAQ
across all eight terminals. Surface binding is a subset of total quinone
adducts; it is not an extra damage cost.

| Distribution | Surface / mean DAQ | Surface thiol binding | All quinone adducts | NQO1 DAQ reduction |
|---|---:|---:|---:|---:|
| [60% mitochondrial source](domains/surface-7.ndjson) | 1.789 | 1.52859 | 4.18671 | 0.001622 |
| [60% plasma membrane source](domains/rim-7.ndjson) | 0.847 | 0.74248 | 3.42651 | 0.001637 |
| [Uniform source, sites and enzyme](domains/uniform-7.ndjson) | 1.000 | 0 | 3.55344 | 0.001635 |
| [Mitochondrial source, 8:1 near/bulk NQO1](domains/enriched-7.ndjson) | 1.789 | 1.52858 | 4.18669 | 0.001938 |

The first two arms move the source while keeping 25% of a fixed 100 uM
site inventory on the mitochondrial surface. This changes surface binding
by 2.06x and total quinone adducts by 22.2%. The uniform arm instead
places **all** sites in the bulk, so zero surface binding there is by
construction. The 8:1 arm redistributes a fixed enzyme capacity: the
inner 40 nm accounts for 55.2% rather than 13.3% of NQO1 DAQ reduction.
Total DAQ reduction by this enzyme rises 19.5% but is small in absolute
terms. This calculation neither identifies an in vivo oxidation source
nor assigns a special ATP penalty to mitochondrial binding.

### Low activity versus WT

Same mitochondrial source, 20 shells, 60% inner and 40% uniform, 4 h.
The 5% arm is an assumed residual capacity, not a genotype measurement.

| Regime | WT quinone | 5% quinone | Low/WT | 5% final GSH (uM) |
|---|---:|---:|---:|---:|
| [1 healthy](domains/surface-1.ndjson) | 1.699507 | 1.699527 | 1.000012 | 1975.93 |
| [2 thiol limited](domains/surface-2.ndjson) | 2.386635 | 2.386682 | 1.000020 | 982.01 |
| [7 high duty](domains/surface-7.ndjson) | 4.186715 | 4.186781 | 1.000016 | 1357.52 |

No recorded twofold crossing or 50% GSH depletion in any pair. In
[the 10 ms repeat](domains/refined-7.ndjson), WT damage changed by 0.43%,
much larger than the difference between enzyme arms. These tiny simulated
ratios should not be interpreted as precise risk estimates. The four-hour
runs still use a reduced extracellular return kernel, not four hours of
continuously resolved extracellular diffusion. Peak and saturation fields
on the parent record use the terminal mean; `domains.localPeak` is the
maximum sampled face concentration. `Da` still uses the effective DAQ
reduction coefficient, not total DAQ clearance.

### Checks and reproduction

[Direct 1.6 s checks](domains/direct.ndjson) use the extracellular PDE
and one-ms terminal steps. Refining 20 to 80 shells changed terminal 6
quinone adducts by <0.05%. Maximum absolute carbon error was <2.5e-10
molecules. For the long runs absolute carbon errors were <9.7e-7 molecules
(relative <4.6e-15), **not** under 1e-9 molecules. The largest of the
site, field-inventory and per-step flux residuals was <5e-12 uM.
Independent tests include an analytic spherical source/sink solution,
closed-pulse conservation, limiting donor supply, uniform mixing,
and coupling through DAT. `domains.test.cjs` checks the numerical
contracts; these are not experimental validations.

Commands print NDJSON. Each four-hour command prints WT then 5%.

```bash
node --permission --allow-fs-read=. --test --experimental-test-isolation=none phase2/domains.test.cjs
node --permission --allow-fs-read=. phase2/microdomains.cjs direct
for r in 1 2 7; do node --permission --allow-fs-read=. phase2/microdomains.cjs "$r" surface; done
for m in rim uniform enriched; do node --permission --allow-fs-read=. phase2/microdomains.cjs 7 "$m"; done
node --permission --allow-fs-read=. phase2/microdomains.cjs 7 surface 10
```

---

# Earlier well-mixed pilot: persistent capture, redox turnover and tonic input

**Decision: keep the sweep on hold.** [Current gates](calibrated/pilot.json)
use only the new `calibrated/` spatial and stress runs. The separately
named `phase1Historical` section is the original 64-arm diagnosis, not
a rerun with capture. `results/` is frozen pre-upgrade data. The directory
name `calibrated` refers to literature anchors, not a fitted neuron.

For the browser, open `index.html#pulse` on a D1 MSN. Compare capture
on/off at the same seed. Under **Enzymes & oxidative damage**, choose an
active NQO1 fraction or retain variant/FAD feedback, change GSH turnover,
cysteine supply or competing rates, then rerun. Redox pools, 1 ms DA
percentiles, kinase integrals and 10/30 min retention are available in CSV.
The 9 um browser field and 20 um periodic pilot remain distinct. They
share capture and redox kernels, not geometry, receptor constants or ATP
units. See [parameter sources and assumptions](../sources/pathway.md).

## Current pilot

- **Capture:** the 20 um pilot uses the same local calcium replay and
  same-tag, tonic-only controls. At nominal DAT in regime 1 (seed 42),
  the target retained +0.026108 percentage points of anchored AMPA after
  30 min. The untagged neighbor retained approximately zero; the tagged
  neighbors at 2, 4 and 8 um retained 0.005872, 0.002020 and 0.000787 pp.
  Target minus strongest competitor was 0.017231 pp at 10 min and
  0.020236 pp at 30 min (0.020229 pp on the finer mesh). This is above
  the numerical screen, not evidence the difference is biologically
  detectable. Conditional information remains unestimated.
- **Independent timing check:** `capture.cjs` replays ten EPS inputs
  at 10 Hz. A separate assumed DA transient uses ten 0.5 uM increments
  at 30 Hz with 35 ms decay. The strongest 30 min AMPA change was
  +0.0936 pp at 1 s, versus +0.0740 pp at 0.6 s, +0.0042 pp at zero
  delay and <0.000001 pp at -1 or +5 s. The peak **misses** the
  [0.6 s spine-enlargement peak](https://pmc.ncbi.nlm.nih.gov/articles/PMC4225776/).
  Different endpoint and protocol: no imposed postsynaptic AP triplets or
  full repeated uncaging protocol. No fit of AMPA magnitudes to spine
  volume. Blocking translation, PKA, CaMKII or glutamate independently
  eliminated captured scaffold. The tag and protein decay constants
  transfer hippocampal timing, not measured striatal lifetimes.
- **Tonic DA:** the uniform 10.2 nM bath contributes constant matched
  source and sink J(B). The 3D solver integrates excess x with
  `J(B+x)-J(B) = Vmax * Km * x / ((Km+B)*(Km+B+x))`. All incremental
  removal goes into the spatially assigned terminal. Bath turnover
  belongs to the external population, not the eight-terminal ATP bill.
  At nominal DAT the healthy target median was 10.203 nM and P99.5/P50
  was 28.43, versus ~222,144 in the earlier near-empty cube. The median
  is constrained by the bath, not an independent prediction. Healthy
  0.5x/1x/2x DAT ratios were 28.96/28.43/26.72, and D2 threshold reaches
  were 7.5/6.9/6.5 um. D1 reach remained 1.4 um.
- **Energy:** with mitochondrial damage feedback off, 1x vs 2x VMAT2
  reached 2648.608 vs 2583.382 uM ATP. At 1 h drift still exceeded
  1e-6 uM/600 s because thiols changed slowly. Both arms first met that
  tolerance together at 46,200 s of resting simulation. Separately
  setting oxidation to zero gave 2648.589 vs 2583.372 uM after 1 h.

### Repeated bursts

Four-hour matched pilots, WT scale 1, DAT 1, 20 ms terminal steps.
Damage is mean cumulative uM equivalents per terminal. GSH is mean
reduced GSH in the 5% arm, not GSH + 2 GSSG.

| Regime | WT / 5% quinone | 5% / WT ratio | 5% DOPAL | GSH initial -> final (uM) |
|---|---:|---:|---:|---:|
| 1 healthy | 1.394975 / 1.394996 | 1.000015 | 7.11425 | 2000 -> 1975.75 |
| 2 thiol limited | 2.091971 / 2.092019 | 1.000023 | 7.11882 | 1000 -> 981.88 |
| 7 high duty | 3.613229 / 3.613298 | 1.000019 | 7.42117 | 1400 -> 1357.23 |

Neither time to half GSH nor time to twofold quinone divergence was
observed. Halving dt in regime 7 gave 1.0000191 for the ratio, but
changed absolute quinone damage by ~0.44%, much more than the arm
difference. Do not interpret its last digits as biological precision.
These are 9,000 repeats of the reduced return-kernel approximation
described below, not continuous four-hour 3D solves. Short-run return
errors were 0.11-0.62% L1. Direct coupled absolute mass errors were
<2.7e-10 molecules. Long-run relative errors were <5e-15; absolute
errors were about 1e-6 molecules, not <1e-9.

The shared QC network makes DAQ interception by GSH, ascorbate, free
cysteine and protein very fast compared with cyclization. In regime 7
WT reduced 0.004374 uM aminochrome vs 0.000220 at 5%, but most adducts
arise upstream. Catalytic turnovers can exceed cyclization because
leukoaminochrome can reoxidize. The basal loss budget matters: regime 7
at 5% exported 49.55 uM GSH conjugates. Gross synthesis was 430.77 uM,
but only 7.38 uM remained after basal turnover. Net replacement was
14.9%, not gross synthesis divided by conjugation.

In regime 2 halving reserve also halves the assumed synthesis demand.
The 0.0275 uM/s import cap was not binding at the endpoint. In a
separate one-hour, no-spike test with a **fixed 2 mM reserve**, halving
only the cap lowered free cysteine from 50 to 30.69 uM and final GSH
from 1993.82 to 1959.15 uM. Varying only the tracer time constant
from 11 to 15 h gave 181.82 to 133.33 uM gross synthesis. These are
model sensitivities, not terminal-specific measurements or PD predictions.

### Reproduce the new pilot

From the repo root, Node 23.6, no dependencies. Scripts print to stdout;
the labels show which `calibrated/` records were supplied to the gate reader.
The gate reader checks the saved arms, runs resting ATP controls and never
starts an optimization.

```bash
node --permission --allow-fs-read=. --test --experimental-test-isolation=none phase2/pilot.test.cjs pathway.test.js model.test.js
node --permission --allow-fs-read=. phase2/capture.cjs  # timing.ndjson
node --permission --allow-fs-read=. phase2/turnover.cjs # turnover.ndjson
for r in 1 7; do
  for d in 0.5 1 2; do node --permission --allow-fs-read=. phase2/spatial.cjs "$r" "$d" 1; done # pde-R-D-1
  node --permission --allow-fs-read=. phase2/spatial.cjs "$r" 1 0.5 # pde-R-1-0.5
done
for r in 1 2 7; do node --permission --allow-fs-read=. phase2/exposure.cjs "$r" 20; done # regime-R
node --permission --allow-fs-read=. phase2/exposure.cjs 7 10 # refined-7
node --permission --allow-fs-read=. phase2/gates.cjs # pilot.json
```

---

# Historical pilot before capture, turnover and tonic input

The following sections describe the archived `results/` data. Re-running
the spatial and exposure commands now runs the revised equations.

Private SNc-MSN simulator, `main` at `acb5b22` plus local changes. No new
packages, no deployment. These are numerical experiments, not observations
of human neurons. The reduced cellular pathways and synthetic terminal
coordinates are not a validated model of P187S carriers.

**Decision:** ATP pricing passes. The stress and persistence gates fail.
There is no measured tipping time or meaningful stabilized weight to rank.
`results/pilot.json` gives the decision and numeric comparisons. Do not use
the earlier radial or acute PKA decoder as an estimate of persistent bits.

## 1. What inverted the Phase 1 result?

`preflight.cjs` replays the original public build (hash checked), not the
private morphology. Same 16 seeds in both nine-arrival schedules, with and
without cortical input: 64 arms. Native voltage, AMPA and PKA matched the
saved Phase 1 rows exactly. Medians:

| Readout | Spaced | Burst |
|---|---:|---:|
| Glu-dependent PKA, integrated activity s | 0.00114469 | 0.00154207 |
| Glu-dependent CaMKII, integrated activity s | 0.481978 | 0.482003 |
| AMPA, % initial before probe | 83.7644 | 83.8681 |
| Input gain at probe | 1.03120 | 1.00877 |
| Actual AMPA test conductance, nS | 8.64236 | 8.46457 |
| Native soma response, mV | 4.88549 | 4.82382 |
| Fixed-gain soma response, mV | 4.79391 | 4.79692 |
| AMPA, % initial at 10 / 30 min | 100.0052 / 100.0052 | 100.0052 / 100.0052 |

Each activity contrast is the within-seed train minus no-train integral.
The cable multiplies the incoming AMPA and NMDA stimulus by an acute
whole-cell gain before receptor efficacy acts. The smaller burst gain
overwhelmed the small increase in anchored receptors. Fixing just the
stimulus gain at one on a clone gives higher burst voltage in 15/16
trials, compared with lower native burst voltage in 15/16. Exactly 14/16
seeds flip sign; one stays higher and one stays lower. This intervention
does not clamp voltage, channels, or local geometry.
Both tests subtract a no-test clone over 50 ms; neither is an LTP assay.

Without training, burst-arm AMPA was 98.84%, so initialization drift alone
cannot explain 83.87%. Calcineurin increases endocytosis and unbinding and
acts via Rho/cofilin on actin and slots. Disabling its trafficking-layer
contribution ONLY, replaying the same local kinase, calcium, energy and
protein time courses, gave 106.19% spaced and 106.29% burst. This is an
ablation, not a proposed biological correction. The native pathway is intact.

The browser's Trace dopamine comparison now separates input gain, native
and fixed-gain tests, acute kinase integrals and washout. Washout starts
immediately before the probe, omits the probe, relaxes residual calcium,
uses the 1 ms kinase and 10 ms trafficking clocks, and clamps dopamine to
the pre-trial bath and ATP and protein availability to one. This is an
isolated spine, not 30 min of whole-cell replay. The initialized 40% PSD
fraction is not a resting steady state. Compare to no-train controls, not
100%. The largest paired AMPA difference at 10/30 min was below 1e-10
percentage points. In this model the kinase/actin/slot signals relax and no
separate long-lived tag capture or protein stabilization maintains the change.
Do not force a positive weight by disabling depression or integrating PKA.

## 2. Spatial checks, not an optimization

The new research pilot is separate from the browser's original 9 um cube.
`tissue.cjs` evolves a 20 um periodic cube, alpha 0.21, D* 310 um^2/s
(rounded, tortuosity already included), Km 0.2 uM, Vmax 4.5 times DAT uM/s.
Separable periodic heat-kernel steps advance 3D molecule counts; local
Michaelis-Menten loss with frozen coefficients is integrated exponentially.
The eight active sites (of 32 hypothetical varicosities) lie on a regular
periodic lattice. Each owns its nearest-voxel DAT territory, not a measured
uptake shell. Only active sites are simulated. The synthetic spacing and
uniform DAT field are assumptions, not observed SNc-MSN co-registration.

Reconstructed SNc cable schedules: 200 ms warm-up, +125 pA for 150 ms or
+300 pA for 280 ms from 400 ms, 7 or 13 distal arrivals in 1.6 s.
Seed 42, p=0.06 per site per arrival, 10,000 molecules times current vesicle
fill, 12-packet capacity and 80% initial fill. `cmol=0.0016605`: one full
packet in 1 um^3 of tissue gives 79.07 uM extracellularly. The analytic
3D point solution is sampled every 2 us for the first ms; overlapping new
packets sum over the prior field. At 1 ms each packet enters the grid once
as a normalized Gaussian and is charged DAT clearance. The background
within that first ms is held constant. No point deposition at the receptor.
Point-source reference: [Rice & Cragg](https://pmc.ncbi.nlm.nih.gov/articles/PMC2879278/);
not all pilot parameter values are theirs.

The original trilinear probe underestimated the 0.6 um free-field value
by 33% at handoff. The corrected log-quadratic interpolation on positive
stencils reduced the maximum sampled 1-10 ms free-field error to 0.12%
or less at 0.2, 0.6, 1 and 1.5 um on the 1 um mesh. Refining to 0.5 um
changed the nominal-DAT PKA contrast by <0.1% in the two direct pilots.
Full-cycle global absolute mass residual was <3.1e-10 molecules across
eight pilots. Both mesh sizes use the same 1 ms DAT split; this does NOT
establish temporal convergence of the DAT solver.

| DAT multiplier | Screening length, um | D1 / D2 reach, um | Healthy target P99.5/P50 |
|---:|---:|---:|---:|
| 0.5 | 5.249 | 1.4 / 5.9 | 3,032 |
| 1 | 3.712 | 1.4 / 5.7 | 222,144 |
| 2 | 2.625 | 1.4 / 5.4 | 1.03e9 |

`ellDAT=sqrt(D* Km/Vmax)` is a length, not dimensionless. Reach is the
contiguous +x extent where the temporal peak reaches Kd at 0.1 um intervals,
not half kinetic occupancy or a spherical average. Percentiles use 1 ms
samples, not the sub-ms peak. This short trial has no sustained background:
the healthy nominal median is just 1.25e-6 uM. The huge ratios thus reflect
an almost zero denominator, NOT a physiological peak-to-tonic estimate.

`spatial.cjs` replays the same private MSN contact's modeled calcium trace
at tagged probes (five EPS inputs at 20 ms intervals), and no-train calcium
at the untagged neighbor. D1/D2 binding Kd is 1.5/0.02 uM and assumed kon
10/25 per uM per s. Kinetic D1 occupancy drives the existing cascade
directly, without a second binding filter. The separate eligibility score
integrates occupancy times a calcium-driven trace (1 s decay); it is NOT a
new AMPA source. Each readout subtracts the same tag with DA absent.
Contrast = target minus the maximum of untagged and all off-target probes.

Healthy, 1 um, nominal DAT: target and untagged at 0.6 um both reached
17.94% D1 occupancy. Only the tagged spine had an eligibility signal.
Other tagged probes were at 2, 4 and 8 um. PKA and CaMKII contrasts were
6.16e-6 and 1.41e-7 activity s. At 10 and 30 min of DA-free washout all
spatial contrasts were below 4e-12 percentage points in magnitude.
`information=null` means not estimated, not zero. Do not decode molecular
roundoff. A conditional-information analysis needs balanced target swaps,
independent trials and a justified readout noise model.

## 3. Energy and redox pilot

`terminal.cjs` uses 0.18 um^3 per bouton, 70% cytosol. The pilot rescales
selected existing tissue rates to a cytosolic reference volume; it does
not import a calibrated intracellular concentration model. Vmax, oxidative
hazards, thiol turnover, calcium/AP loads, injury feedback, supply and
maintenance coefficients are assumptions. No patient kinetics were fitted.

- ATP: 2 H+ per loaded DA / 2.5 H+ per ATP, plus a 7.5 uM/s H+ leak
  times VMAT2. DAT costs 2/3 ATP. Local AP Na/K costs 2 uM per arrival
  with 5 uM Ca entry, 60 ms clearance, PMCA/NCX/SERCA shares 50/25/25%
  priced at 1/1/0.5 ATP per Ca. Maintenance depends on VMAT2, ALDH,
  GSH target and WT NQO1 capacity. Supply is ADP-limited; mitochondrial
  loss and DOPAL-to-VMAT2 feedback can be disabled. This is not the
  full axonal or postsynaptic energy bill or explicit pH dynamics.
- At rest without damage feedback, 3,600 s, dt=10 ms, 1x vs 2x VMAT2:
  **2649.821 vs 2584.593 uM ATP** (-2.46%); change over the last 600 s
  <1e-6 uM. The leak alone costs 10,800 vs 21,600 uM ATP over that hour.
- Export consumes one GSH irreversibly; rebuilding one GSH spends 2 ATP
  and is limited by cysteine supply. GPx and GR preserve GSH+2GSSG.
  GR and NQO1 each spend one NADPH per reduction; NQO1 uses no GSH.
  A competing one-electron cycle returns the carbon to quinone, spending
  reducing equivalents and adding peroxide. DOPAL and quinone adduction
  are separate cumulative, non-repaired sinks here, not disease scores.

Four hours = 9,000 repeats of the seed-42 schedule. The long pilot uses a
**reduced spatial return model**, not 14.4 million full 3D updates per arm.
It uses the 3D solver's single 8,000-molecule pulse response, translated
by cube symmetry and scaled by each actual debited packet; rotate sites
each cycle to balance the load. Residual mass stays extracellular. This
omits nonlinear DAT competition between packets and dependence of the
normalized return profile on fill. Relative L1 errors of shell flux vs
the direct short runs were 0.11-0.58%, not a bound on long-run error.
Long-run relative DA errors were <5e-15; absolute residuals reached
about 9e-7 molecule, NOT <1e-9 absolute over four hours. The strict
absolute tolerance is tested on the directly coupled solver only.

| Regime | Low/WT D_quinone at 5 min | At 4 h | 4 h WT / low D_quinone, uM | Low D_DOPAL, uM |
|---|---:|---:|---:|---:|
| 1: healthy | 1.03286 | 1.00292 | 0.80095 / 0.80328 | 7.14403 |
| 2: half GSH and cysteine cap | 1.03414 | 1.00415 | 1.44406 / 1.45006 | 7.14630 |
| 7: 70% GSH, 80% VMAT2, 2x iron, high duty | 1.03368 | 1.00341 | 2.24426 / 2.25190 | 7.42736 |

`holo=.05` vs `1`, basal WT scale and DAT both 1. Healthy similarity is
screened at +/-5%, a pilot convention, not a statistical equivalence test.
No arm crossed half its initial GSH or twice matched WT mean D_quinone.
Null times are right-censored at four hours. Check every integration step
for thiol depletion and first-second divergence, then each second for
divergence. Halving dt from 20 to 10 ms in regime 7 gave 1.003403 vs
1.003405 at 4 h; absolute low-arm DOPAL changed by about 1.34%.

Why no delayed separation? In 2 and 7 the mean export rates were 0.00234
and 0.00509 uM/s vs caps of 0.05 and 0.1. Synthesis replaced essentially
all exports. Even the cumulative exported amounts were only 3.37% and
5.24% of initial GSH. The assumed protein-trapping hazard (2/s) also
exceeds maximal WT DAQ reduction at low substrate (0.2/s), with faster
competing sinks. The variation is not evidence against an effect in vivo.
`Da=mean(k_eff)*0.35^2/D_Q` uses terminal effective rate at the end and
assumed D_Q=206 um^2/s; `saturation=max(DAQ)/Km_Q` uses assumed Km_Q=1 uM.
In regime 7 Da was 1.08e-4 WT vs 5.40e-6 low; saturation was <0.0014.
These are assumption diagnostics, not a spatial intracellular simulation,
proof in Lean, or validation against `LeanBio.Multiscale.RedoxCell`.

P187S/rs1800566 impairs FAD binding, stability and catalytic function.
[Protein turnover](https://molpharm.aspetjournals.org/article/S0026-895X(24)12836-2/abstract)
reported 1.2 h vs >18 h in cell lines, not a 20S-specific lifetime in
human terminals. [Recombinant enzyme](https://pmc.ncbi.nlm.nih.gov/articles/PMC4612375/)
and [fibroblast activity](https://pmc.ncbi.nlm.nih.gov/articles/PMC2363567/)
do not specify neuronal holoenzyme fractions. The scenario multiplier
is effective capacity, not an individual's genotype, PD risk, or evidence
of rescue. The full 5 x 3 x 7 holo/WT/stress matrix and Pareto overlays
were not launched. Before considering them, independently constrain
turnover and GSH export/synthesis, validate the sustained DAT background,
and test spine persistence against time-resolved paired and unpaired
measurements, e.g. [Yagishita et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4225776/).

## Reproduce locally

Node 23.6, Git Bash, from the simulator root. These commands print data
to stdout. `results/` contains the frozen outputs. `preflight.cjs` needs
the previously tested local `.publish/d87b15f99165c2fd` build, not a new
build; the other pilots do not. No downloads. `gates.cjs` reads the frozen
rows and reruns the ATP check; it never launches the matrix.

```bash
node --permission --allow-fs-read=. --test --experimental-test-isolation=none phase2/pilot.test.cjs pathway.test.js model.test.js
node --permission --allow-fs-read=. check-trials.cjs
for n in {9..23..2}; do node --permission --allow-fs-read=. phase2/preflight.cjs "$n" "$((n+1))"; done
for r in 1 7; do
  for dat in 0.5 1 2; do node --permission --allow-fs-read=. phase2/spatial.cjs "$r" "$dat" 1; done
  node --permission --allow-fs-read=. phase2/spatial.cjs "$r" 1 0.5
done
for r in 1 2 7; do node --permission --allow-fs-read=. phase2/exposure.cjs "$r" 20; done
node --permission --allow-fs-read=. phase2/exposure.cjs 7 10
node --permission --allow-fs-read=. phase2/gates.cjs
```

`control-N` holds seeds N and N+1 after multiplicative mapping.
`pde-REGIME-DAT-DX` is the corrected direct solver; `spatial-*` and
`mesh-*` are earlier trilinear controls, excluded from gates. `regime-N`
and `refined-7` hold WT then low-capacity long-run summaries with time
checkpoints. Short spatial and long injury records are separate and
must not be silently combined into a single optimization point.
