# Three tests of dopamine efficiency

**What changed the answer?** (1) A synapse can carry evidence of past
activity without predicting reward. (2) A matched PKA response does not
rescue an expired calcium trace. (3) Suppressing somatic spikes need not
reduce measured axon traffic. These results are for the specified models,
not estimates of biological effect sizes.

Open `index.html#benchmarks` or **VMAT2 lab -> Benchmarks**. Each
experiment runs in an isolated worker and exports all rows as CSV.
Use the research checkout for the mouse geometry; the site build uses
generated anatomy. The browser runs one seed or a matched set of current
protocols. Fitting and global sensitivity are offline Node jobs. See
[equations, assumptions, experimental sources and units](../sources/pathway.md#benchmarks).

## 1. Information under interference

In the primary comparison 16 cues each activate 40 of 200 synapses.
After 800 randomly interleaved presentations and 200 fresh distractors,
probe each cue with 25% of its active contacts replaced. The decoder has
no reward input. Chance is 50%. The signs of the teaching signals are
imposed reward prediction errors against a constant expectation, not
estimated by a second neural network.

| Policy | Mean AMPA fraction | Signed SNR | Local bits/site | Pattern bound (bits) | Reward accuracy | Reward bits / million ATP |
|---|---:|---:|---:|---:|---:|---:|
| Phasic | .403 | .238 | .00359 | .515 | 82.25% | .463 |
| Timing shuffled | .403 | -.004 | .00090 | -.158 | 48.77% | .021 |
| Matched tonic | .450 | .000 | .00000 | .090 | 50.02% | -.0015 |
| High tonic | .720 | .000 | .00000 | -.049 | 50.08% | .00002 |
| Phasic + tonic | .734 | .009 | -.00007 | -.142 | 52.51% | .0033 |
| Same events, 4x D1 gain | .896 | -.006 | .00000 | -.165 | 49.17% | -.0026 |
| Static uniform | 1 | .000 | .00000 | .000 | 50.00% | .000 |
| No release | .008 | .003 | .00229 | 1.000 | 50.00% | -.0045 |

The phasic and shuffled arms each spent 150,000 DA molecules in 1,000
spikes. The paired difference in accuracy was +33.48 percentage points
[25.20, 41.76]; the local MI difference was +.00269 [.00022, .00516]
bits/site. The phasic arm averaged 12.28 million modeled ATP, 10.97
quinone and 56.44 DOPAL adducts, yielding .0379 reward bits per 1,000
released molecules and .0843 per expected adduct. The no-release arm
still incurs metabolic costs and basal damage; bits/DA is undefined there.

**Exposure is not utility.** Without DA the depression term still acts
on stimulated synapses. The reward-blind whole-vector contrastive estimator
could distinguish familiar patterns from fresh ones, but the downstream
readout could not recover rewards. A high pattern score alone is therefore
not a success criterion. The pattern bound uses 31 sampled alternatives,
not a direct 200-dimensional entropy estimate. A negative bound can be
uninformative; a negative corrected MI is estimator noise, not negative
Shannon information. Never sum the single-site estimates as joint capacity.

| Patterns | Trials | Fresh distractors | Phasic before | Phasic after | Shuffled after | Phasic minus 3x high tonic, reward bits / million ATP |
|---:|---:|---:|---:|---:|---:|---:|
| 8 | 1,000 | 200 | 100% | 94.79% | 46.99% | .460 [.417, .503] |
| 16 | 1,000 | 200 | 98.75% | 82.25% | 48.77% | .463 [.357, .568] |
| 32 | 1,000 | 232 | 93.03% | 63.51% | 50.26% | .134 [.084, .183] |
| 64 | 1,000 | 232 | 82.82% | 57.10% | 49.41% | .072 [.019, .125] |
| 16 | 10,000 | 2,000 | 97.93% | 51.91% | 49.32% | .0010 [-.0014, .0033] |

An additional 16-pattern run with eight compulsory shared contacts gave
84.46% phasic accuracy [78.81, 90.10]. At fixed trials the number of
training exposures per cue also changes with K. This is not an isolated
capacity sweep. The long run changes both practice and interference.

**Prediction: qualified, not universal.** Tonic policies carry no label;
a near-zero denominator cannot support a meaningful fold estimate.
Instead test `phasic efficiency - 3 * comparison efficiency` on matched
seeds. It is positive at 1,000 trials, including against phasic + tonic
which retains the error signal (.453 [.367, .539] at K=16). It is
unresolved at 10,000 trials. Only the uniform clamp filled the top AMPA
bin on average in the primary benchmark. Loss of discriminability does
not establish saturation as the cause. This reduced model charges the
terminal and a postsynaptic operation budget, not all whole-cell ATP.

## 2. Timing, pathway and PKA controls

One spatial 600-molecule pulse, 128 balanced particle histories per seed,
shared cortical calcium train at the four spines, 10 ms signaling bins.
All 57 conditions within each seed reuse the same stochastic histories
where applicable. The output is AMPA count at the target minus the mean
of the other three contacts, **not** an absolute increase from baseline.

| DA relative to cortical onset | Peak PKA | Excess AMPA at 4 h | At 24 h |
|---:|---:|---:|---:|
| -500 ms | .223 | .10 [-.18, .38] | .00 |
| 0 | .251 | 1.49 [1.24, 1.75] | .82 |
| 100 ms | .293 | 3.03 [2.79, 3.28] | 1.72 |
| 300 ms | .349 | 4.30 [4.04, 4.57] | 2.45 |
| 600 ms | .332 | 3.37 [3.19, 3.55] | 1.91 |
| 1 s | .261 | 1.65 [1.44, 1.86] | .96 |
| 2 s | .228 | .36 [.06, .66] | .20 |
| 3 s | .225 | -.00 [-.23, .22] | -.04 |
| 5 s | .225 | -.00 [-.26, .25] | -.01 |
| 5 s, PKA replayed from 600 ms | .332 | -.08 [-.23, .07] | -.05 |

**Prediction: a peak, not a strict window.** Excess was greatest at
300 ms among tested delays, but was also present at 0 and 100 ms.
Delaying the pulse naturally changes PKA. Imposing the full 600 ms PKA
trajectory in the 5 s arm reproduced the peak exactly but lost 3.45
[3.27, 3.63] target AMPA equivalents at 4 h relative to pairing.
This is a causal intervention within the model, not a physiological clamp.

| Change at 600 ms | Excess AMPA at 4 h | Paired difference vs 1 s trace |
|---|---:|---:|
| Original AC1 write rule | 1.79 | -1.59 [-1.68, -1.50] |
| Trace lifetime .5 s | 2.07 | -1.30 [-1.39, -1.21] |
| Trace lifetime 2 s | 3.79 | +.41 [.29, .53] |
| Double PDE10A | 2.83 | -.54 [-.64, -.44] |
| Thr34 phosphorylation removed | 2.35 | -1.02 [-1.11, -.93] |
| Silent cortical trace | -.09 | -3.47 [-3.66, -3.27] |
| No pulse, background retained | -.23 | -3.61 [-3.82, -3.40] |

**Complete loss was not observed.** Doubling PDE10A left peak PKA .275;
blocking Thr34 retained .332 and fixed PP1 at 1. Neither manipulation
turns off every route to phosphorylation in the equations. The comparison
keeps 50% stabilization for all write rules; it does not replay the full
original phase 1 firing experiment. The result cannot by itself assign
the original failure to a pre- or postsynaptic mechanism.

## 3. Somatic block and axonal output

Use 150 compartments, dt 0.1 ms, 200 ms warm-up and 1.6 s recording.
Compare native unbraked settings, slow Na alone, KATP alone and both.
The last two current steps below are additional challenges, not the
prescribed arrival trains from earlier work. Prescribed arrivals cannot
test altered somatic excitability. All comparisons keep current fixed.

| 1 s step | Brakes | Late soma Hz | Soma/AIS spikes during step | Distal arrivals / matched in record | Peak Ca | Peak pump ATP, millions/50 ms | All / matched adducts |
|---:|---|---:|---:|---:|---:|---:|---:|
| 400 pA | Neither | 38 | 41/41 | 41/41 | .617 | 437 | 3.248 / 3.248 |
| 400 pA | Both | 0 | 9/16 | 91/16 | 2.644 | 376 | 9.641 / .660 |
| 600 pA | Neither | 78 | 81/81 | 81/81 | 1.045 | 576 | 8.989 / 8.989 |
| 600 pA | Slow Na | 0 | 11/14 | 109/14 | 7.033 | 465 | 11.783 / .578 |
| 600 pA | KATP | 50 | 61/61 | 61/61 | .979 | 576 | 6.626 / 6.626 |
| 600 pA | Both | 0 | 11/14 | 111/14 | 6.825 | 462 | 11.973 / .578 |

**The peak-load prediction failed.** At 600 pA total ion pump demand
fell 61.3%, but peak work fell only 19.9%. Peak somatic calcium increased
6.53-fold, integrated cable Ca entry 2.19-fold. The soma remained
depolarized (last 250 ms mean -31.1 mV), allowing sustained Ca entry.
At 400 pA a longer diagnostic trace showed recovery after release of the
step, outside the standard record. A null recovery field indicates no
crossing before recording ended, not permanent loss of firing.

**Ranking depends on the projection model.** Counting every distal
crossing, the 600 pA step still ranks above 400 pA after braking. But
the distal axon keeps firing long after the soma and initial segment
stop. Requiring a distinct AIS crossing within the preceding 5 ms
reverses the ranking. The constrained refit also shows this dependence.
The latency filter can reject slowly conducted spikes; it is a diagnostic,
not a correction to the archived default. Do not treat either ranking
as reliable biology. Track wavefront direction and calibrate conduction
before optimizing release schedules.

### Calibration

[Dufour et al., Table 1](https://doi.org/10.7554/eLife.04059.006)
P21-23 rat comparison. Fit a mono-exponential to a small 500 ms
hyperpolarization from near -65 mV. Feedback finds holding current
before the step, not during it. Measure latency after a separate 1 s
hyperpolarization ending near -85 mV. This uses a feedback bias rather
than reproducing the entire slice protocol. Invalid passive fits, fewer
than two spontaneous spikes in the 2 s observation, or absent rebound
within 1.2 s are not counted as matched features.

| Feature | Rat mean (SD) | Unbraked | Both | Best RMS | Constrained |
|---|---:|---:|---:|---:|---:|
| Membrane tau, ms | 93.1 (48.2) | 9 | 9 | 28 | 35 |
| Input resistance, MOhm | 319 (115) | 147 | 150 | 289 | 339 |
| Rebound, ms | 388 (254) | 28.6 | 28.7 | 79.4 | 104 |
| Spontaneous ISI, ms | 720 (320) | 245 | 468 | 911 | 326 |
| Highest late Hz before block | 15-25 requested | 78 | 22 | 12 | 18 |
| First tested block, pA | Not a Dufour target | None | 400 | 300 | 350 |

Search 48 uniform candidates then 24 bounded perturbations of the
best eight nondominated candidates, plus both baselines. Bounds, exclusions
and seeds are in `calibration.cjs`. Minimize absolute SD errors on four
features and distance outside 15-25 Hz divided by 5 (penalty 6 if block
absent or no spiking before it). Rank the Pareto front by RMS loss.
Fourteen candidates are nondominated. `selected` identifies the minimum
RMS solution. `refit.ndjson` uses the best **also satisfying the ceiling**
with the same parameters across all four ablations. Block currents are
grid points, not continuous thresholds. The constrained model still misses
tau, rebound and ISI by over one SD each. No fitted settings were promoted
to the live circuit.

### Sensitivity

Independent uniform parameter ranges from `sensitivity.cjs`, 128 pairs
of independent A/B draws plus 20 one-column hybrids per pair: 2,816
solutions of the metered cable with both brakes, 400 pA, smaller ATP
reserve. This is a separate stress ensemble, not a posterior around
either fit. Using pooled A/B variance V, first order is
`mean((B - meanAB) * (AB_i - A)) / V`; total is
`mean((AB_i - A)^2) / (2 V)`. Bootstrap complete blocks 400 times.
Do not clip finite-sample indices or interpret numerical noise as biology.

| Output | Parameter | First order | Total [bootstrap 95%] |
|---|---|---:|---:|
| Late Hz | Na conductance | .331 | .514 [.363, .658] |
| Late Hz | Capacitance | .128 | .370 [.230, .525] |
| Late Hz | Slow Na midpoint | .160 | .368 [.222, .508] |
| Peak ATP | Na conductance | .344 | .413 [.315, .541] |
| Peak Ca | Na conductance | .217 | .455 [.268, .727] |
| Gross adducts | Na conductance | .274 | .542 [.388, .730] |

Three late-rate point estimates exceeded .30 but only the first interval
was entirely above it. The checkout did not identify three previously
boundary-pinned SNc parameters. Only slow recovery in this constrained
fit hit a bound (210 ms); its total index was .288 for late rate and
.022 for peak ATP. The sweep covers 120-200 ms, not that boundary.
Thus the specific historical claim is **untested**. Low sensitivity to
an output is neither proof of nonidentifiability nor is a high index
proof that a model is invalid. Packet size and oxidation have zero
influence on the upstream cable by construction.

## Reproduction and uncertainty

The first two experiments use 12 independent simulator seeds. Intervals
are mean +/- 2.201 sample SD / sqrt(12), paired by seed for differences.
No multiplicity correction. Probes, spines and trials are not independent
biological samples. There are 576 interference runs (1,440,000 trials,
three snapshots per run), 684 timing rows (87,552 condition-history
evaluations, 1,536 shared pulse histories), 74 calibration rows, two
28-row ablation matrices and 2,816 sensitivity rows.

From the repository root using Node 23.6 and Git Bash, no dependencies:

```sh
node --permission --allow-fs-read=. phase3/experiments.test.cjs
node --permission --allow-fs-read=. phase3/report.cjs
node --permission --allow-fs-read=. phase3/report.cjs information
node --permission --allow-fs-read=. phase3/report.cjs timing
node --permission --allow-fs-read=. phase3/report.cjs braking
node --permission --allow-fs-read=. phase3/report.cjs sensitivity
```

To regenerate any study, pass `interference`, `coincidence`, `braking`,
`fit`, `refit` or `sobol` to `phase3/run.cjs`. It writes NDJSON in stable
order to stdout; progress goes to stderr. `refit` reads the archived
`phase3/fit.ndjson`. `report.cjs` reads the archived files, not the
new stdout. For example, compare to an archive without overwriting it:

```sh
set -o pipefail
node --permission --allow-fs-read=. --allow-worker phase3/run.cjs interference | cmp - phase3/interference.ndjson
```

Node warns that workers relax its permission sandbox. The runner uses
only local JS, loads no plugins and gives workers an empty environment.
The exhaustive cable sweep is CPU intensive. The six `*.ndjson` archives
are excluded from the static site. No path, username or wall clock is
needed to replay them.
