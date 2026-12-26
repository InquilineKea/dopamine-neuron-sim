# Dopamine signaling vs. cumulative damage

**Result:** In this D1 model, moving dopamine into vesicles and clearing DOPAL
did most of the work. The best short-run chemical score used 0.5x TH, 2x VMAT2,
2x ALDH, 2x glutathione reserve and 2x NQO1. Normal TH was within 0.4% of
that score and preserved more vesicular dopamine over longer conditioning.
The native SNc burst had the strongest glutamate-dependent PKA signal among
the firing patterns checked on fresh seeds. It did not give the largest
voltage response. These are model comparisons, not interventions or evidence
of improved learning in people.

## What was compared

The analysis loads the reviewed public simulator [27830fa](https://github.com/InquilineKea/snc-msn-dopamine-simulator/commit/27830fa32916c342d9ec77b3b065fc23498263f6).
The original chemistry and circuit experiments do not use private specimen
data. The subsequent [spatial extension](#spatial-extension) uses the
research checkout for geometry and calcium, not the generated public cells.

1. `grid.csv`: 96 terminal settings, crossing TH (0.5, 1, 2), VMAT2 (0.75,
   1, 1.5, 2), ALDH (1, 2), GSH reserve (1, 2) and NQO1 (1, 2). Five minutes
   of the simulator's standard 4 Hz expected-flux conditioning in the striatal
   transport profile, Lab quinone competition, exploratory ATP feedback on.
   Each factor is a model multiplier, not a concentration or drug dose.
2. `exploratory.csv`: six schedules on the combined settings, eight paired
   seeds (1-8), each run with and without a five-pulse 50 Hz cortical train.
   `tonic` and `snc` are the actual axon arrival times in the public circuit
   without or with +300 pA at the SNc soma starting at 400 ms for 280 ms.
   Other schedules are prescribed counterfactual arrivals. `early3`, `mid3`,
   `late3` and `mid5` keep six total arrivals but rearrange a subset at 20 Hz.
3. `validation.csv`: held-out medians over 16 distinct seeds, not independent
   biological replicates. Both reference and combined chemistry receive the
   standard tonic and SNc cue schedules. For combined chemistry, two extra
   timing controls are `mid3` and `spaced9` (nine arrivals at 154 ms intervals).
   `pairs.csv` keeps individual matched results. The complete electrical
   circuit was not run for all 96 chemical settings. The study is a staged
   screen, not a global optimization.
4. `saturation.csv`: independent check of both DA inputs to the MSN, at
   every ms through the voltage probe, across four finalist chemistries,
   four schedules and the 16 held-out seeds. The largest absolute difference
   from combined chemistry was zero. Only these two DA inputs link the
   modified terminal parameters to the MSN. Thus the dual, combined, lowTH
   and highTH finalists have identical short-trial signaling at fixed
   schedule and seed. This is a consequence of the full-packet cap at
   81 uM vesicular store. It is not evidence that synthesis is dispensable.

## Damage results

`formed` = retained DOPAL adducts + retained quinone adducts + oxidation
proxy + previously repaired equivalents. No special weighting by toxicity.
These are simulated uM equivalents, not measured protein concentrations.
Five-minute results exclude the subsequent challenge.

| Change from reference; all others at 1x | Formed | Change | Vesicular DA (uM equiv.) |
|---|---:|---:|---:|
| Reference | 0.17873 | - | 77.78 |
| VMAT2 0.75x | 0.30437 | +70.3% | 70.69 |
| VMAT2 1.5x | 0.10557 | -40.9% | 81.49 |
| VMAT2 2x | 0.08070 | -54.8% | 82.68 |
| ALDH 2x | 0.10594 | -40.7% | 78.34 |
| GSH 2x | 0.16896 | -5.5% | 77.84 |
| NQO1 2x | 0.17866 | -0.04% | 77.78 |
| VMAT2 and ALDH 2x (dual) | 0.04698 | -73.7% | 82.75 |
| Dual plus GSH and NQO1 2x (combined) | 0.04412 | -75.3% | 82.75 |
| Combined, TH 0.5x (lowTH) | 0.04398 | -75.4% | 82.28 |
| Combined, TH 2x (highTH) | 0.04439 | -75.2% | 83.67 |

About 89% of retained reference damage here is in the aldehyde route. This
explains ALDH's leverage. In a model with different adduct rates or dominant
aminochrome stress, the ranking could differ. The simulator charges no
explicit cost for doubling enzyme abundance or maintaining a higher GSH
reserve, so a boundary optimum is unsurprising.

`checks.csv` repeats six settings with a halved timestep, the QC competition
alternative, and 30 minutes of conditioning. Under QC, the reference vs
combined comparison is 0.19596 vs 0.04753. After 30 minutes, lowTH retains
78.83 vs 81.90 uM equivalents at normal TH in the combined regime, falling
below the model's full-packet cutoff. This longer test extrapolates the
terminal, not the electrical model or an organism's aging trajectory.

`patterns.csv` and `spaced9.csv` separately test repeated 1.6 s schedules
for 188 cycles (300.8 s) with expected release and 1 ms updates. In
combined chemistry the repeated SNc and nine-spaced schedules give 0.04626
and 0.04637 equivalents, respectively. The difference is tiny compared
with the change in storage and defense. These are not repeated full MSN
trials. Do not attribute the entire preconditioning cost to one burst.

## Signaling and voltage

Generated D1 contact #10636, 200 ms of standard initialization, a fresh
terminal conditioned for 300 s, 10 s local signaling settling, then a
1.6 s trial and a separate 50 ms voltage probe. There are 76 release
sites, 3,000 molecules per full vesicle, 6% base fusion probability, and
a 1 um probe offset. The same random sequence is used for each matched
seed. Equal arrivals do not imply equal released molecules.

`gatedPKA` = integral of local PKA activity with cortical input minus the
integral without, under the same dopamine schedule (normalized activity
times seconds). It is a short-term coincidence proxy. `efficiency` is the
median per-seed gatedPKA / cumulative damage through 1.6 s. It depends on
the chosen conditioning horizon and should not be treated as a biological
constant. Nearly all the cumulative cost precedes the test.

| Chemistry | Schedule | Arrivals | Gated PKA x 1000 | Damage | Efficiency | Next somatic response (mV) |
|---|---|---:|---:|---:|---:|---:|
| Reference | Tonic | 6 | 0.925 | 0.17979 | 0.00514 | 4.835 |
| Reference | SNc burst | 9 | 1.401 | 0.17979 | 0.00779 | 4.812 |
| Combined | Tonic | 6 | 1.015 | 0.04428 | 0.02291 | 4.846 |
| Combined | Middle triplet | 6 | 1.090 | 0.04428 | 0.02462 | 4.789 |
| Combined | Nine spaced | 9 | 1.145 | 0.04428 | 0.02585 | 4.885 |
| Combined | SNc burst | 9 | 1.542 | 0.04428 | 0.03482 | 4.824 |

Combined SNc burst vs nine spaced: higher gated PKA and higher pre-probe
anchored AMPA in 15/16 seeds, but a smaller next somatic voltage peak in
15/16. Median AMPA was 83.87% vs 83.76% of initialization, not above 100%.
There is no demonstration of long-term potentiation. `ampaChange`,
`mvChange`, `nsChange` and `pkaChange` use a difference of differences:
(train - no train) for that schedule minus (train - no train) for tonic.
`pairedVsTrain` is the direct trained voltage difference from tonic instead.
`test_mv` is the maximum voltage difference from a matched no-test copy.

The replay stops presynaptic arrivals at 1.6 s in every arm to isolate the
voltage probe. The interactive SNc burst produces one further arrival at
1,602 ms. A cross-check on seed 2415085369 reproduced all four interactive
arms' pre-probe PKA integrals, AMPA, peak DA, fusions and probe conductance;
the largest voltage difference was 0.00000021 mV on that seed.

The 9 um reflecting box, a single generated spine, assumed kinetic constants,
one site layout, and lack of a metabolic price for enzyme expression all
limit interpretation. The seeds vary fusion attempts only. No claim about
D2 cells, long-term memory, clinical outcomes, or a human optimum follows.

## Reproduction

Node 23.6.0, no packages. `model/` contains only the 13 JavaScript modules
read by `assay.cjs`, byte-for-byte from the public revision linked above.
The loader verifies their combined SHA-256 before evaluating the model.
Phase 2 uses this same snapshot for its preflight comparison. Do not
replace these inputs with a new public build. See the [source notes](../sources/pathway.md).

Run from this directory in Git Bash. Select a **new** output
directory. `screen-*` and `hold-*` are raw trial records; splitting their
rows across files does not affect comparisons. To shorten runtime, independent
seed ranges can run concurrently with different output filenames.

```bash
set -eC
out=replay
mkdir "$out"
run() {
  node --permission --allow-fs-read=. "$@"
}
for mode in grid checks patterns spaced9; do
  run chemistry.cjs "$mode" > "$out/$mode.csv"
done
run circuit.cjs combined tonic,early3,mid3,late3,mid5,snc 1 8 > "$out/screen-all.csv"
run circuit.cjs combined tonic,mid3,snc,spaced9 9 24 > "$out/hold-combined.csv"
run circuit.cjs reference tonic,snc 9 24 > "$out/hold-reference.csv"
run compare.cjs "$out"/screen-*.csv > "$out/exploratory.csv"
run compare.cjs "$out"/hold-*.csv > "$out/validation.csv"
PAIRS=1 run compare.cjs "$out"/hold-*.csv > "$out/pairs.csv"
run saturation.cjs > "$out/saturation.csv"
```

## Spatial extension

The `spatial-p187s/` study combines four firing schedules and synthetic
source locations with a radial dopamine field. It enumerates release
outcomes for a two-site decoder. It is an acute signaling comparison,
not a persistent memory measurement or a clinical P187S prediction.
`geometry.json` holds the coordinates, calcium traces and schedules.
`costs.csv`, `alternate.csv` and `large.csv` compare the standard model,
alternate competition and larger vesicle packets. The decoder uses
`costs.csv` except for the `large` runs. Other CSVs are named by
schedule and sensitivity setting. Some stress conditions were not run.

Run from `phase1/spatial-p187s` in a research checkout. Commands print to
stdout; use a new destination to save a rerun. To reproduce the archive
the decoder reads the frozen inputs, not newly printed output.

```bash
node --permission --allow-fs-read=../.. coordinates.cjs
node --permission --allow-fs-read=.. budget.cjs lab 300 3000
node --permission --allow-fs-read=.. budget.cjs qc 300 3000
node --permission --allow-fs-read=.. budget.cjs lab 300 9800
for record in {tonic,steady,cue400,cue700}-*.csv; do
  mode=${record%.csv}
  node --permission --allow-fs-read=.. decode.cjs "${mode%-*}" "${mode#*-}"
done
```
