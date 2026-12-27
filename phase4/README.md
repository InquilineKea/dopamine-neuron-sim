# Axon propagation, memory and delayed reward

Open **VMAT2 lab -> Benchmarks** or `index.html#benchmarks`. Use **04**
to follow individual spike fronts, **05** to compare memory after quiet
intervals, and **06** to vary competing inputs and reinforcement delays.
Each runs offline, independently of the live circuit. Export the comparison
rows as CSV. The axon panel also exports event times and segment budgets.
The [equations and evidence](../sources/pathway.md#axon-propagation)
describe the model assumptions. The numbers here are simulation outputs,
not measurements. The static demo uses different, generated anatomy.

## 1. Is the distal axon an autonomous oscillator?

**No sustained independent rhythm was demonstrated.** In the 400 pA
challenge from [phase 3](../phase3/README.md), the soma and initial
segment (AIS) stopped crossing -5 mV, but the main axon tip continued.
The most frequent first crossing was two segments beyond the AIS, not
at the terminal. A proximal region can still receive depolarizing axial
current without a suprathreshold AIS spike. We tested that explanation
by disconnecting the first post-AIS edge halfway through the step.

| 400 pA protocol | Soma | AIS | Main tip | Tip fronts traced to AIS | Tip crossings in final 490 ms | Terminal adducts |
|---|---:|---:|---:|---:|---:|---:|
| Phase 3 channels and shared ATP | 9 | 16 | 91 | 3 | 52 | 9.641 |
| Regional sodium kinetics | 8 | 11 | 74 | 6 | 41 | 7.836 |
| Regional plus local ATP | 8 | 11 | 67 | 6 | 36 | 7.145 |
| Add simulated collateral | 8 | 11 | 66 | 6 | 35 | 7.022 |
| Reduce daughter Na to 20% | 8 | 11 | 69 | 6 | 37 | 7.279 |
| Cut original cable at 500 ms | 9 | 16 | 39 | 3 | **0** | 3.447 |
| Isolate from start | 6 | 6 | 0 | 0 | 0 | .051 |
| Isolate and pulse near tip 10 times | 6 | 6 | 10 | 0 | 4 | .131 |

Counts are over the 1 s step. The final 490 ms exclude 10 ms for
in-flight spikes after cutting. The bouton uses **all** main-tip arrivals
in the 1.6 s record, followed by a 2 s chemical chase. No arrivals are
discarded based on their apparent origin. Adducts are expected gross
quinone plus DOPAL modifications, including background chemistry.

The old 5 ms AIS filter matched 16 of 91 events. Following adjacent
segments in temporal order assigned just three of 91 to sequences starting
at the AIS; at -20 mV it assigned four. Thirteen AIS crossings followed
the first post-AIS segment at -5 mV. Small timing differences are not
proof of initiation or of a particular molecular mechanism. Isolation
also changes electrical load. The positive control verifies that a local
pulse can still propagate when the soma is disconnected. It does **not**
model cholinergic drive or exclude local initiation in real axons.

### Branch and energy controls

The source cable has no distal bifurcation. The collateral is a deliberate
perturbation, not inferred anatomy. With regional Na and local ATP at
400 pA, 66 fronts entered the normal fork and both ends responded to
all 66. With weak daughter Na, 69 entered; **29 had no daughter crossing
within 5 ms**, whereas 52 lacked a fully traceable sequence of adjacent
crossings. A missing link is not necessarily a propagation failure.

Halving and doubling the mitochondrial term in the local unbranched arm
gave 49 and 76 main-tip crossings respectively, versus 67 at baseline.
The baseline minimum local ATP was 1,354 uM (694 uM with the fork).
At severe depletion the model reports unpaid work rather than claiming
an energetically feasible optimum. Exclude the six `funded:false` rows
out of 76, including both high-drive low-supply arms, from conclusions
about damage or efficacy. Local reservoirs add axonal volume and supply;
the comparison to shared ATP is **not** a fixed-resource redistribution.

### Numerical stability

| Shared Na | Original | Split segments | Half timestep | Both refinements |
|---|---:|---:|---:|---:|
| 400 pA tip crossings | 91 | 90 | 90 | 88 |
| 600 pA tip crossings | 110 | 143 | 118 | 145 |
| 400 pA after disconnect and transit | 0 | 0 | 0 | 0 |
| 600 pA after disconnect and transit | 0 | 0 | 0 | 0 |
| 400 pA weak daughter, silent events | 29 | 26 | 27 | 24 |

The disconnection result survives both checks. **Absolute firing and
damage at 600 pA are not numerically converged.** The 110 tip crossings
at 600 pA are not the 111 phase 3 arrivals: the observation intervals
are different. No firing schedule was promoted to a biological optimum.

## 2. Does moving information into slower states improve recall?

This is a new paired task, not a direct numerical extension of the
phase 3 single-weight score. Sixteen cues activate 40 of 200 sites in
each of two output populations. Each has an independently crossed reward
label and correct left/right action. Train with 768 observations (48 per
cue), then add either 256 or 2,048 unrelated trials. At test replace ten
active sites with inactive ones; give no feedback. Probes are read-only.

Compare seven storage and teaching rules. Single updates one surface
state. Labile and Long AMPA use fast and surface states with a 900 s or
28-day sink. Cascade links five pools bidirectionally. Erase deep resets
scaffold, structural and latent states after training, leaving the same
fast and surface values. Shuffled and No DA use the cascade with altered
reinforcement. The mapping to molecules and the rates are illustrative.

**Massed training, after 256 distractors** (12 evaluation seeds):

| Condition | Identify familiar cue / 32 | Reward accuracy | Action accuracy | Reward bits/cue | Action bits/cue |
|---|---:|---:|---:|---:|---:|
| Single | 5.2% | 63.6% | 61.5% | .063 | .037 |
| Labile | 90.1% | 97.5% | 98.4% | .840 | .879 |
| Long AMPA | 97.4% | 98.5% | 99.5% | .883 | .926 |
| Cascade | 94.3% | 97.9% | 99.0% | .859 | .907 |
| Erase deep | 90.6% | 97.5% | 98.5% | .841 | .884 |
| Shuffled | 16.1% | 47.8% | 52.8% | -.008 | -.004 |
| No DA | 80.7% | 49.9% | 50.2% | .000 | -.009 |

No arm saturated the weight range in this comparison. Most of the
short-horizon gain over Single is already present with two pools.
Long AMPA exceeded Cascade by 0.57 percentage points in reward accuracy
[0.25, 0.89]. The five-state model is not universally better.

**Spaced training over 12 days, 2,048 distractors**. Each entry is
reward / action accuracy in percent at 0.01 surface resolution.

| Storage | Learned | After interference | 1 day quiet | 7 days | 28 days |
|---|---:|---:|---:|---:|---:|
| Long AMPA | 98.7 / 99.5 | 63.5 / 63.0 | 62.9 / 62.2 | 62.6 / 62.3 | 62.1 / 63.0 |
| Cascade | 92.9 / 92.8 | 58.4 / 60.0 | **95.7 / 97.1** | 95.0 / 94.3 | 86.5 / 58.3 |
| Erase deep | 92.9 / 92.8 | 53.2 / 53.7 | 55.8 / 55.3 | 54.6 / 50.0 | 50.0 / 50.0 |

During quiet time slow states can restore the expressed weight as recent
interference fades. Clearing them reduced one-day reward accuracy by
39.9 points [36.0, 43.8] and action accuracy by 41.8 [36.9, 46.6].
The recovery is generated by the exchange equations, not evidence for
sleep replay. The much smaller difference immediately after interference
would have missed this delayed effect.

**Resolution changes the answer.** For massed training and 256 distractors,
the 28-day Cascade result was 50.0% reward accuracy at 0.01 resolution
but 98.5% at 0.001. Mean absolute surface change was only .00113.
High precision can extract a tiny residual pattern even when that pattern
would be inaccessible above a noise floor. Do not call this 28 days of
robust memory. Rest evolves storage, not terminal metabolism, maintenance
energy, ongoing background input or protein noise.

## 3. How long should an eligibility trace persist?

Factorial grid: three reward delays, zero or two extra random cortical
events per trial, with or without one competing learned cue. For each
environment run six lifetimes (0.15, 0.3, 0.6, 1, 2, 4 s) and three
packet sizes (75, 150, 300 DA). The policy receives two packets on a
positive trial. All candidates use the Cascade with massed training and
256 distractors. Random extra events may precede **or** follow the burst;
previous-trial traces can affect the next outcome.

Select by mean corrected reward bits per million active ATP on 12 discovery
seeds. Require positive efficiency, a lower 95% interval for accuracy above
chance, mean off-target gate share at most 50%, and mean gross adducts
no higher than the matched 150 DA, 1 s reference. These are illustrative
decision limits, not measured tolerances. The 300 DA dose exceeded the
damage cap. With fixed dose, lifetime cannot change chemical damage in
this model. Test the chosen policy on 12 distinct seeds without reselection.
The browser preview applies analogous single-seed comparisons, not the
multi-seed interval rule.

| Delay | Random events | Rival | Selected seconds / packet size | Off-target | Reward / action accuracy | Bits per million ATP |
|---:|---:|---|---|---:|---:|---:|
| 100 ms | 0 | No | .6 / 75 | 6.0% | 99.0 / 99.3% | .495 |
| 100 ms | 0 | Yes | 1 / 150 | 49.1% | 88.4 / 89.9% | .207 |
| 100 ms | 2 | No | .15 / 75 | 22.8% | 95.8 / 92.1% | .334 |
| 100 ms | 2 | Yes | .3 / 150 | 42.0% | 83.8 / 83.0% | .142 |
| 600 ms | 0 | No | 1 / 75 | 18.1% | 98.5 / 99.3% | .488 |
| 600 ms | 0 | Yes | .6 / 150 | 44.3% | 76.1 / 86.7% | .115 |
| 600 ms | 2 | No | None | >=60.9% | - | - |
| 600 ms | 2 | Yes | None | >=69.8% | - | - |
| 1,500 ms | 0 | No | 2 / 75 | 42.6% | 98.5 / 98.8% | .478 |
| 1,500 ms | 0 | Yes | None | >=67.8% | - | - |
| 1,500 ms | 2 | No | None | >=80.0% | - | - |
| 1,500 ms | 2 | Yes | None | >=85.6% | - | - |

All seven selections passed the checks on the evaluation seeds. For
unselected conditions the off-target entry is the smallest observed
evaluation mean, rounded. No best setting is reported there. A qualifying
setting need not beat an infeasible reference: with a 600 ms lag and one
rival the 1 s reference scored .182 but assigned 53.8% of the gate to
other activity. The selected .6 s lifetime surrendered .068 bits per
million ATP [.040, .095] to meet the limit.

In quiet trials the preferred lifetime rose with delay. In busy trials,
simply extending it often assigned most reinforcement to unrelated events.
The off-target metric counts contribution to the gate before signed
cancellation, not a measured percentage of wrong behavioral responses.

## 4. What do the three channels measure?

* **Experience:** rank a familiar full cue against 31 previously unseen
  alternatives using the two weight vectors, without outcome labels.
  Chance is 3.125%. Also compute a five-bit-ceiling contrastive lower-bound
  estimate, not exact joint Shannon information or a 16-class identity decoder.
* **Reward:** classify the expected label of a corrupted cue. Estimate
  fixed-margin-corrected MI of label and readout across cues.
* **Future action:** separately choose left or right on a corrupted cue
  with no feedback. Evaluate the correct action against that output.
  This is a forced-choice transfer test, not open-ended planning.

The no-release control retained a 2.18-bit familiarity bound after the
short massed benchmark but neither reward nor action accuracy exceeded
chance reliably. In a different comparison, fixed 150 DA packets at
1,500 ms lag with a .6 s trace and no extra events yielded 55.9% reward
versus 93.1% action accuracy. The populations use different signs for
activity-dependent depression; this is not an empirical dissociation.
Negative corrected MI is estimator noise. Report accuracy too: a perfectly
inverted decoder still contains information.

## Reproduce

From the repository root, Node 23.6, Git Bash, no dependencies or network.
The `*.ndjson` files are fixed-order outputs, one JSON object per row.
The four commands with `cmp` replay without overwriting the archives.

```bash
node --permission --allow-fs-read=. phase4/experiments.test.cjs
node --permission --allow-fs-read=. phase4/report.cjs
node --permission --allow-fs-read=. phase4/report.cjs optimize
node --permission --allow-fs-read=. phase4/report.cjs memory
node --permission --allow-fs-read=. phase4/report.cjs cable
set -o pipefail
node --permission --allow-fs-read=. phase4/axon.cjs | cmp - phase4/axon.ndjson
for study in memory discovery validation; do
  node --permission --allow-fs-read=. phase4/credit.cjs "$study" | cmp - "phase4/$study.ndjson" || break
done
```

* `axon.ndjson`: 76 cable comparisons, including refinement and parameter checks.
* `memory.ndjson`: 12 seeds x 2 training schedules x 2 distractor counts
  x 7 policies x 5 read times = 1,680 snapshots of 336 runs.
* `discovery.ndjson` and `validation.ndjson`: 2,592 settings each. The
  discovery seeds are reused from phase 3, the evaluation seeds are new.
  `credit.cjs` lists both sets. Storage comparisons and validation use
  the same evaluation seeds; do not treat them as independent replications.
* Intervals are mean +/- 2.201 sample SD / sqrt(12), paired by seed for
  contrasts. No multiplicity correction or population inference. The
  selection objective is the mean of per-seed ratios, not a ratio of means.

The three new browser panels rerun simulations. No archives or specimen
files enter the generated-anatomy static build. Neither these parameter
sets nor the fork replace the defaults of the main circuit.
