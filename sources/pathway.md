# Trace dopamine: sources and model boundaries (1.2.0)

This is a numerical experiment, not a validated biological preparation or a
prediction about a person. It takes four independent copies of the selected
circuit, not four different animals. Live playback and Pair + compare retain
the original effective-unit terminal. Trace dopamine replaces that terminal;
it never adds its release to a legacy dopamine floor.

## What is measured, calculated or assumed

* [Lean branch, 03b7759](https://github.com/InquilineKea/dopamine-lab/tree/03b7759f9185ed35e3bc0b3f18b71fc594846eb8/dopamine-lean):
  initial concentrations, parameter values and their upstream evidence labels
  from data/params.json. These include estimates (notably ALDH) and fitted
  values. "Measured" in the inspector is the source's designation; the
  species, tissues and protocols vary. See [Best et al. 2009](https://doi.org/10.1186/1742-4682-6-21).
  With tonic background off, the 2 nM starting extracellular concentration
  is derived, not a recording.
* The archived Lean 4.14.0 build reports six modules and a separate axiom
  check of 21 declarations. The archived verification.json labels 19 rows
  Lean and 10 numerical. These are NOT tests of this port. The formal
  statements use an abstract ordered field, not JavaScript Float64.
  Examples include Michaelis-Menten bounds, the substrate-inhibition
  reflection identity, nonnegative rates on the physical domain and
  TH/pterin derivative stoichiometry. The reported pool identity regroups
  terms, not actual derivatives. The positive-rate step result does not
  cover zero rates, the full continuous flow or this split integrator.
* [Dopamine Lab, f9fb5a6](https://github.com/InquilineKea/dopamine-lab/tree/f9fb5a65a58ab015333351cb2057f279b7af450d/src):
  transport anchors, damage routes and reduced signaling. This is not a
  reproduction of its whole spatial neuron or long pairing protocol.
  [Rice & Cragg 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2879278/)
  and [Dreyer et al. 2010](https://www.jneurosci.org/content/30/42/14273)
  motivate different transport and quantal examples. They are not
  interchangeable experimental estimates.
* [Detox QC, 7a75213](https://github.com/InquilineKea/da-detox-qc/blob/7a75213ec2f29c4a6390126fad25746f40dff38b/scripts/network.py):
  optional DAQ competition uses pH-scaled cysteine, GSH, protein cysteine,
  lysine, ascorbate and cyclization hazards. Free cysteine and GSH are
  dynamic. Divide molar second-order constants by 1e6 for micromolar
  concentrations. Relative-rate estimates, pool sizes and pKa assumptions
  are not fitted intracellular kinetics. No DFT energy becomes a rate.
  [Redox reaction map, b0bb936](https://github.com/InquilineKea/dopamine-redox-chemistry/tree/b0bb9364e0fd0cf0099168858840fb5f058eb540/src/analysis/nqo1-loss)
  motivates separately tracking reduction and reoxidation, not converting its
  dimensionless clock to seconds.

## Transfer ledger and timing

Time in the terminal is seconds. Pools are micromolar equivalents in a
reference tissue volume. Extracellular concentration is extracellular
amount divided by the volume fraction and is displayed in nM. The Best
profile uses equal effective volumes, DAT 2.222222 uM/s and Km 0.2 uM.
The striatal alternative uses fraction 0.21, DAT 4.1 uM/s and Km 0.21 uM.
The latter is a hybrid with the same TH and downstream model, not a fit.
Continuous mode uses the corresponding fractional release coefficient.
Quantal modes instead use the explicitly chosen packet size and probability.

The TH substrate-inhibition law includes cytosolic competition and D2
feedback. BH4 and BH2 transfer the same extent as TH and recycling. VMAT2,
leak, AADC, MAO-A/B, ALDH, COMT, 3-MT and HVA transfers debit the donor.
The reduced model omits reverse DAT, exogenous L-DOPA and separate somatic
transport. Terminal preconditioning uses 5 ms updates and a prescribed
4 Hz expectation, not a replay of axonal events. In the experiment, only
propagated spikes drive release. Source cell electrical/ionic states carry
over; the selected receptor pools and terminal start afresh. Local signaling
settles for 10 s at fixed initial DA, not necessarily equilibrium.

The passive label marks all L-DOPA formed by TH from trial onset. Each
outgoing flux carries the donor's label fraction. Cumulative release counts
re-release, not unique molecules. DA-equivalent conservation includes
L-DOPA, metabolites, DAQ, aminochrome, leukoaminochrome, retained quinone
and aldehyde adducts and exports. The peroxide damage proxy is not another
DA pool. Repair removes adducts to the export ledger. DOPAL and quinone
adduction, peroxide production, GSH and NADPH recovery, ATP and the six-hour
repair half-life are illustrative. The switchable ATP feedback divides
respiratory supply by 1 + burden (scaled to 1 uM equivalent); it affects
the gradient and subsequent packaging, not instantaneous spike creation.
The QC branch uses a frozen competing hazard with a constant source so
the fastest reaction need not be resolved by explicit Euler steps.

## Turnover and substrate competition

The initial GSH pool is 2 mM times its reserve setting. A rat whole-brain
[tracer experiment](https://pmc.ncbi.nlm.nih.gov/articles/PMC1513183/)
estimated a 13 +/- 2 h time constant and 0.06 +/- 0.02 umol/g/h at a
different pool size. The model transfers the time constant, not the
absolute flux or a half-life. Basal loss is GSH/tau. At 50 uM free
cysteine the default GCL + GS synthesis rate equals initial GSH/tau.
At other concentrations it scales with Cys/(Km+Cys), normalized at 50 uM,
with a separate synthesis multiplier. Km is 100-300 uM
([review](https://doi.org/10.1016/j.ab.2016.12.022)). The 50 uM starting
value is a [chemistry reference](https://doi.org/10.3390/ijms21176080),
not a direct measurement at the bouton. The adjustable cysteine import
cap of 0.055 uM/s is an assumption, not inferred transporter kinetics.
Import replaces missing free cysteine. Synthesis cannot exceed available
cysteine or the deficit in GSH + 2 GSSG. Each new GSH costs two ATP.
Trace dopamine reports this demand separately, not as a second debit to
the phenomenological ATP percentage. The spatial terminal uses an explicit
ATP budget. GPx and GR exchange two GSH with one GSSG. GR spends one NADPH;
GS-DA and GS-aminochrome export each remove one GSH permanently.

DAQ reduction returns DA. Cyclization feeds leukoaminochrome; its oxidation
feeds aminochrome, which can itself be reduced to leukoaminochrome. See the
[NQO1 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8027776/) and
[GSTM2 conjugation experiments](https://doi.org/10.1042/bj3240025).
Direct DAQ and aminochrome reduction share a competitive enzyme denominator,
one Vmax budget and one NADPH per turnover, with no GSH requirement.
The model uses a 0.15/s DAQ cyclization reference and 0.06/min aminochrome
rearrangement ([source](https://pmc.ncbi.nlm.nih.gov/articles/PMC4833033/));
these are condition-dependent. Rearrangement exits the modeled pools; it is
not a claim of harmless disposal. The 0.03/s leuko reoxidation, 0.05/s
GSTM2 trapping at 2 mM GSH, 0.2 uM/s WT Vmax, 1 uM apparent Km and relative
DAQ affinity are scenarios, not identified neuronal kinetics. A fixed
active fraction overrides variant/FAD/NRF2 scaling in this assay only.
The modeled one-electron cycle costs half a NADPH per turn and returns
the carbon to its starting pool. Ascorbate is externally buffered.

## Intracellular oxidative microdomains

This is a radial model of **one mitochondrion-containing terminal**, not
a reconstruction. [Immuno-EM of striatal dopamine terminals](https://www.nature.com/articles/ncomms6244/figures/2)
shows heterogeneous mitochondria. [Van Laar et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC2759724/)
identified dopamine-modified proteins in isolated rat brain mitochondria
and cultured cells. Neither study measures a spatial oxidation rate in a
living bouton. Mitochondrial capture here means binding at an effective
cytosol-facing boundary, not mitochondrial entry or loss of respiration.
[Aminochrome reduction by NQO1 in a cell model](https://pmc.ncbi.nlm.nih.gov/articles/PMC4833033/)
does not establish local enzyme abundance. [Rodent immunohistochemistry](https://doi.org/10.1002/cne.20048)
did not detect neuronal NQO1. Test zero activity as well as nonzero
scenarios. None of the enzyme distributions or fixed fractions are
measurements in humans with P187S.

The cytosolic interval from radius 150 to 350 nm is divided into 20 shells.
The solver advances free DAQ, Q, by backward Euler finite volumes:

```
dQ/dt = D/r^2 * d/dr(r^2 dQ/dr) + s_bulk - k(r) Q
```

Shell weights are differences of cubed radii divided by the whole annulus
difference. The weights partition the caller's existing reference volume,
not extra carbon pools. Equal and opposite face fluxes use the spherical
area at each interface. The inner face has an imposed source minus a
protein-thiol sink (Robin condition); the outer face has an imposed source.
Both include half-cell diffusion resistance. No DAQ escapes through either
membrane. Source bias +0.6 puts 60% of **already debited** dopamine oxidation
at the mitochondrial face and 40% in the bulk. Negative bias moves the
localized fraction to the cell membrane. This is not an extra ROS source.
The DAQ diffusivity of 206 um^2/s is an assumed reference, not measured
intracellular transport. The field integrates expected exposure, not
individual molecular trajectories. At pM concentrations the expected
instantaneous count in a bouton can be far below one molecule.

The spatial options start with 100 uM equivalents of finite immobilized
protein thiols. At the default, 25% are at the mitochondrial boundary.
At uniform concentration the initial integrated hazard matches the original
thiol branch. Accessible sites are debited on binding and do not regenerate
in this experiment. Lysine and aminochrome adduction remain separate.
The surface and bulk capture counters are cumulative, not a second damage
term. The aggregate damaged-protein pool can still undergo repair.
Local NQO1 capacity in the inner 40 nm is scaled relative to the rest
and then volume-normalized to preserve total Vmax. DAQ uses local frozen
hazards; aminochrome sees the averaged enzyme coefficient and the remaining
turnover and NADPH budgets. Substrate caps return unreacted DAQ to the
field. GSH, free cysteine, NADPH, aminochrome, leukoaminochrome and the
passive tracer fraction remain shared. No angular gradients, organelle
motion or membrane transport of quinones are resolved.

**Uniform source & finite traps** removes all spatial bias without changing
the numerical method or site inventory. **Well mixed** restores the earlier
analytic DAQ integration and a nondepleting protein hazard; differences from
that option alone cannot be attributed to localization. The map before a
run uses an independent 20 ms unit-flux challenge. After the run, the map
shows the paired arm at the scrubbed time. A white ring marks the probe,
the dashed line is the volume mean, and the shaded band spans 40 nm. DAQ
values at the two faces are separate from shell-center values. CSV retains
uM units; the display uses pM. A dash denotes an undefined ratio.

## Quanta, space and the voltage probe

The panel starts with 10.2 nM of sustained extracellular dopamine, a rat
anterior striatal [no-net-flux estimate](https://pubmed.ncbi.nlm.nih.gov/1279321/).
The 2.5-15 nM range reflects [method-specific estimates](https://pmc.ncbi.nlm.nih.gov/articles/PMC7885180/),
not a universal physiological range. For bath B, the simulated axon starts
with zero excess x. A constant external source balances removal U(B).
Receptors and autoreceptors see B+x, and the tracked pool loses
U(B+x)-U(B), not U(x). This holds for DAT, COMT and first-order loss.
The external population's matched source and sink are logged as ambient
turnover, not counted as the selected projection's release or recycling.
Changing DAT while holding B fixed also changes this background source.
The no-background option reproduces the isolated initial condition.
P99.5/P50 uses nearest-rank 1 ms samples before the probe, even when
continuous-mode chart rows are decimated. A zero median gives no ratio.

The model samples a 9 x 9 x 9 um cube at 1 um resolution. One uM in
one cubic micrometer corresponds to about 602.2 molecules. 76 sites
approximate 0.104 sites/um^3. One site is at the center, others are
illustrative fixed voxel locations. All are driven by the same projection,
not independent neurons. The probe is displaced from the central site along
+x; another site may be closer. Exported voxel index = x + 9*y + 81*z,
zero-based. The map shows z = 4, not a projection of all release events.

There is one seeded Bernoulli attempt per site per arrival, not one per
millisecond of calcium decay. Probability is the selected base times the
Ca-channel, fusion, availability and D2 factors, capped at one. Filling
scales the packet from 0 to its chosen maximum at 81 uM vesicular store;
no fractional or unfunded packet fires. The common random stream is indexed
by arrival and site. An altered spike train or feedback can change outcomes.
One seed illustrates one realization, not a population estimate.

The spatial solver applies equal and opposite finite-volume face fluxes
with reflecting boundaries, D* = 763/lambda^2 um^2/s, 4 or more explicit
substeps per millisecond satisfying the 3D stability bound. Local saturable
DAT, COMT and first-order loss use frozen competing rates. Transported and
removed label follows the same operations. The mixed alternative skips
spatial diffusion and uses one concentration in the same total volume.
This small closed domain and 1 ms sampling cannot resolve the synaptic cleft
or submillisecond nanodomains. Local DA drives only the selected contact;
whole-cell modulation and presynaptic feedback see the extracellular mean.

The contact cascade follows [Urakubo et al.](https://doi.org/10.1371/journal.pcbi.1008078)
and the Lab reduction: calcium priming, AC1, cAMP, PKA, DARPP-32 Thr34/75,
PP1, CaMKII Thr286, GluA1 Ser831/845 and a D2 endocannabinoid branch.
The D1/D2 half-occupancy parameters (1/0.01 uM) are not cAMP EC50s.
Local calcium gain, receptor kinetics and trafficking are assumptions.
The receptor states affect the actual next synaptic conductance. Test
voltage is the largest positive difference from an unprobed clone over
50 ms, including any spikes, not a guaranteed subthreshold EPSP. The cue
delay sweeps stimulus onset, not a hard-coded learning window.

In the D1 assay only, calcium and CaMKII set a slow local tag. Coincident
AC1, above-reference D1 occupancy and PKA drive a translation signal.
New protein is allocated to a finite captured scaffold or lost to turnover.
The scaffold increases slot availability and slows AMPA unbinding; AMPA
still moves between the existing receptor pools. The capture-off switch
leaves acute trafficking intact. The 120/90 min tag/protein windows come
from [hippocampal spines](https://pmc.ncbi.nlm.nih.gov/articles/PMC3032443/),
modeled as about 95% decay times. Translation and capture time constants
(90 and 120 s), scaffold lifetime (7200 s), and effect sizes are assumed.
These are not measured D1 protein lifetimes. The model does not simulate
protein sharing between spines. An isolated copy follows the selected
spine for 10 and 30 min without a test pulse, at pretrial DA and fixed
resource supply. The reported interaction is paired minus train minus
cue plus rest, in percentage points of initial anchored AMPA. It is
not an EPSC or a validated measure of learning.

## Geometry and redistribution

[Spine neck tortuosity, e861486](https://github.com/InquilineKea/spine-neck-tortuosity/tree/e861486f08baed8663dcb1c02dab3a841cc199c2)
via the Lab's derived spine table. H01: Shapson-Coe et al.,
[Science 2024](https://doi.org/10.1126/science.adk4858),
[H01 release](https://h01-release.storage.googleapis.com/landing.html),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
451 selected human temporal cortex measurements are rounded, transformed
and associated with computed calcium outcomes. The research library also
includes 525 [MICrONS mouse visual cortex](https://www.microns-explorer.org/citation-policy)
derived rows; the public builder excludes those rows. Neither is an MSN
sample. Neck path length, mean/minimum diameter, tortuosity, integral ds/A
and equal-volume head diameter derive from geometry. Resistance assumes
1.5 ohm m times the integral in 1/um. Decay and escape are model outputs,
not measurements; calcium removed from the head enters shaft or extracellular
space. Individual voxel masks and traced cell files are not included here.

## Terminal defenses

This is an independent D1 challenge (`#defense`), not a replacement for
ordinary playback or the Trace dopamine arms. It uses the same local
kinetic competition, radial DAQ and spine signaling code. The driver
conditions eight terminals, then forks a new probe; it does **not** count
every conditioning burst as a learned association. No fit to people,
P187S outcomes, or dopamine-cell GR concentrations is implied.

### What is constrained

* [Human GSR targeting sequence](https://pubmed.ncbi.nlm.nih.gov/10708558/)
  and [mitochondrial redox compartments](https://doi.org/10.1002/1873-3468.14485):
  assign GR to cytosol and matrix, not a resident intermembrane space
  (IMS) pool. Staining in [rodent SNc](https://pubmed.ncbi.nlm.nih.gov/8889919/)
  is not a concentration map of human axonal terminals. The near pool is
  **outside**, not inside, the mitochondrion.
* [SLC25A39](https://www.nature.com/articles/s41586-021-04025-w) mediates
  matrix GSH uptake; [regulated import](https://pmc.ncbi.nlm.nih.gov/articles/PMC10922821/)
  motivates deficit dependence, not a fitted transporter law. Astrocytic
  export and processing to neuronal precursors follow the direction of
  [glial support](https://pmc.ncbi.nlm.nih.gov/articles/PMC12046376/).
* [Brain mitochondrial peroxide removal](https://pmc.ncbi.nlm.nih.gov/articles/PMC2934652/)
  and [NNT](https://pmc.ncbi.nlm.nih.gov/articles/PMC4140916/) motivate
  independent thioredoxin/peroxiredoxin and GSH/GPx branches. No fraction of
  peroxide disposal is fixed to a brain homogenate measurement.
* Compare [conventional peroxide and quinone exposure in isolated
  mitochondria](https://pubmed.ncbi.nlm.nih.gov/10461904/) with the
  [axonal MAO electron-shuttle hypothesis](https://pmc.ncbi.nlm.nih.gov/articles/PMC7257994/).
  This **does not** establish the electron entry site, efficiency, or fraction
  routed in a particular cell. Cytosolic dopamine oxidation to DAQ and MAO
  conversion to DOPAL remain different chemical paths in both scenarios.
* [Mitochondrial adduction](https://pmc.ncbi.nlm.nih.gov/articles/PMC2759724/),
  [GPX4](https://pmc.ncbi.nlm.nih.gov/articles/PMC4043454/),
  [parkin](https://pmc.ncbi.nlm.nih.gov/articles/PMC8043881/) and
  [GCase](https://pmc.ncbi.nlm.nih.gov/articles/PMC6021018/) motivate
  target choices. Adduction is not equivalent to inactivation and can
  even be protective. The weights below are **sensitivity assumptions**,
  not evidence that a particular lysosomal or matrix protein is exposed at
  the outer membrane. Neither PD risk nor a protective intervention follows.
* [NQO1*2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8027776/) can reduce
  stability and catalytic activity; [nigral expression](https://doi.org/10.1016/j.neurobiolaging.2003.12.010)
  also includes non-neuronal cells. 1, 0.40 and 0.05 scale active capacity,
  not allele dosage. There is no assumed P187S-specific relocation of GSR.

### Budget and redox bookkeeping

All numerical constants in this section are illustrative unless otherwise
noted. A assigns 100 relative protein units: GR 20, NQO1 10, GSH import
10, matrix NADPH supply 15, cytosolic synthesis 15, matrix thioredoxin
recycling 10, repair 20. B/C move the matrix fraction of GR from 25% to
60%/5%; the remainder is cytosolic, 10% of that near the mitochondrion.
D redistributes a fixed NQO1 inventory to 8:1 near:bulk density. E through
I respectively buy five units of import, matrix supply, synthesis,
thioredoxin recycling or repair by taxing every other class in proportion
to its original allocation. Turnover capacities scale linearly with those
units. This is an opportunity-cost model, not molecular weights or measured
proteomic budgets. Only single/pair mode can change total GR expression;
cost then changes. Other sliders are activity or environmental modifiers
shared by the comparison, not additional protein purchases.

Amounts are uM equivalents per 0.126 um^3 cytosol; divide by relative
volume for local concentrations. The near fraction is the first 40 nm
of the cytosolic shell by volume, remainder bulk. IMS, matrix and glial
reservoir use 0.02, 0.10 and 0.50 reference volumes. These are effective
volumes, not a segmentation of the display. Adjacent exchange transfers
`(Cx-Cy)*Vx*Vy/(Vx+Vy)*(1-exp(-k*dt))` with opposite signs: 400/s bulk to
near, 25/s near to IMS for GSH, GSSG and peroxide; 1.2/s IMS to matrix for
peroxide only. DAQ sees separate bulk and near GSH hazards and returns any
unfunded reaction to the originating shells. Aminochrome sees the aggregate
cytosol. IMS GSH enters matrix at up to 0.014 uM eq/s, gated by IMS supply
and matrix deficit. Matrix GSSG cannot drain into the cytosol.

Each GPx turn spends two GSH; GR returns two per GSSG and one locally
debited NADPH. Reference GR Vmax is 2 uM eq/s total. Irreversible thiol
conjugation is not recovered by GR. Basal loss is local, GCL/GS synthesis
is cytosolic and costs two ATP. The glial pool starts at 4 mM, exports
one cysteine equivalent per GSH processed up to the import cap, and
replenishes up to 0.05 uM eq/s at two **glial** ATP per molecule.
This is a finite source with open substrate supply, not a full astrocyte.

Separate cytosol/matrix NADPH inventories start at 100/10 uM eq;
NADH starts at 60/70. Donor regeneration requires oxidized pool headroom.
G6PD/PPP and IDH1 supply up to 1.5 and 0.5 uM eq/s; IDH2 and forward NNT
up to 0.35 and 0.7. NNT spends one matrix NADH and one gradient unit per
NADPH, dependent on polarization. A reversible metabolite shuttle moves
redox equivalents toward equal fractional reduction (0.12/s), not free
NADPH across the inner membrane. NQO1 splits actual two-electron turnover
between cytosolic NADPH and available NADH in proportion to donor supply
(relative NADH availability 0.5). TXNRD2 spends one matrix NADPH to
regenerate one reduced thioredoxin consumed by PRX. Substrate oxidation
and cytosolic NADH supply are open boundaries, not a closed carbon cycle
for glucose or a kinetic TCA reconstruction.

For local GSH/GSSG in molar units, `E = -240 - 61.54*(pH-7) +
30.77*log10([GSSG]/[GSH]^2)` mV at 37 C (two protons, two electrons;
[formal potential convention](https://doi.org/10.1074/jbc.M500095200)).
Use fixed pH 7.2 bulk/near/IMS and 7.8 matrix for this readout only;
DAQ kinetics retain their own pH calibration. Report the mean of local
potentials, blank if a reactant is absent. GSSG can correspond to far
less than one molecule per matrix. Values are deterministic ensemble
proxies, **not** single-bouton voltage predictions.

### Respiratory energy and quality control

The peroxide branch sends one local peroxide equivalent per MAO turnover
to the near pool. Shuttle diverts up to 65% by default, capped by chain
capacity, returning the remainder to peroxide. DOPAL production occurs
once either way. Each respiratory electron pair spends half an O2;
matrix NADH and shuttle entry pump 10 and 6 proton equivalents respectively.
With 4 per oxidative ATP, ideal yields correspond to 2.5 and 1.5 per
oxygen **atom** ([P/O reference](https://doi.org/10.1016/j.bbabio.2004.09.004)).
The second yield is a downstream-entry scenario, not a measured MAO P/O.
`atpPerO2 = oxATP/oxygen` uses molecular O2, excludes glycolysis and
nonrespiratory oxygen chemistry, and includes changing gradient stores.
The gradient starts at 135 uM eq with an assumed 1 mV per uM eq conversion
(negative inside), representing combined driving force, not electrodiffusion.
Leak scales with polarization and lipid impairment. No explicit permeability
transition pore, cell death threshold or reverse NNT is assumed.

| Target | Half-life h | ATP per replacement | Half-function burden (uM eq) | Susceptibility low-high |
|---|---:|---:|---:|---:|
| Respiratory chain | 36 | 2200 | 12 | 0.5-2 |
| Membrane lipids | 8 | 40 | 6 | 0.4-2.5 |
| GPX4 | 18 | 800 | 4 | 0.3-3 |
| Chaperones | 30 | 2600 | 9 | 0.6-1.8 |
| Mitofilin | 72 | 3000 | 8 | 0.5-2.2 |
| Parkin machinery | 24 | 1800 | 7 | 0.4-2.4 |
| GCase | 48 | 2100 | 11 | 0.5-2.6 |

Each protein hit is attributed once via the surface, other quinone or
DOPAL columns in `terminal-defense.js` (each sums to one). Lipid damage
arises separately through propagation competing with GSH-dependent GPX4.
The sensitivity control jointly moves each target from 1 toward its own
low or high bound. Function is `1/(1+(unreplaced*sensitivity/reserve)^2)`.
Gross damage persists after replacement. `weightedProtein` sums gross
protein hits times `10*sensitivity/reserve`, excluding lipid injury;
`weighted` includes lipids. These arbitrary reference-equivalent units
are not probabilities. Functional replacement does not repopulate the
separate finite DAQ surface-trap inventory during this exposure.

Turnover depends on ATP, potential, chaperones, protease and repair
allocation. Effective costs split 10% proteolysis, 65% synthesis/import,
25% folding. Fission/fusion exchange the resident and fragmented mass;
a stress-dependent PINK1 state gates Parkin tagging, then GCase-dependent
clearance, biogenesis and axonal delivery move mass through successive
queues. Only delivery restores resident mitochondrial targets. These
are expected mass fractions, not tracking individual organelles. `qualityATP`
includes these processes. `defenseATP` is separate: basal protein upkeep
scaled by the budget plus neuronal GSH synthesis. NADPH is tracked in
its own currency, not assigned a second arbitrary ATP cost. `astroATP`
is not charged to the bouton.

### Exposure and readout

The high-duty driver repeats 13 synthetic arrivals per 1.6 s (seed 42,
6% fusion per site, eight sites, four realized fusions per cycle),
rotating site identities by periodic symmetry. A 20 ms conditioning
step uses the 3D single-packet DAT return kernel, with the unresolved
tail left outside. This approximation omits nonlinear competition between
overlapping packets. Inside each terminal, 20 DAQ shells are updated on
every conditioning step. Start at 70% GSH, 80% VMAT2 and 2x iron. The
input is fixed, not a prediction of how an injured soma would fire.

At the endpoint, use the actual conditioned pools with fresh extracellular
tonic background (10.2 nM), a 20 um periodic field, 1 um mesh, 1 ms clock
and analytic first millisecond at each release. No conditioning tail is
transferred to this separate challenge. For the target bouton compare
cytosol and matrix NADPH to a silent copy. t90 runs from the largest
deficit until the difference stays within 10% of its magnitude for the
rest of 120 s. No deficit or right-censoring is flagged, never zero-filled.
After 1.6 s there is no further drive or uptake in either recovery fork.

Match a single D1 calcium replay at all tagged locations and subtract
tonic-only controls separately for tagged and untagged spines. S30 is
target minus the largest neighbor change (untagged at 0.6 um, tagged
at 2, 4 and 8 um) after 30 min washout. `perDamage` divides that percentage
point contrast by mean per-bouton conditioning `weightedProtein`. This
is **one subsequent probe**, not accumulated learning or mutual information.
Do not compare different exposure lengths as equal opportunities or
transfer an AMPA magnitude between generated and research anatomy.

## Molecular noise

`#noise` is a **conditional** stochastic replay, not a stochastic whole
neuron. The question is whether varying NQO1 changes the distribution of
damage under the **same** high-duty exposure. The WT reference is bouton
index 6 from the eight-terminal train described above, not the eight-cell
mean. No specimen, postsynaptic replay or new release seed is needed.
The reference and stochastic trajectories are alternatives, never added
together. One uM equivalent in this model is 75.88 molecules; the matrix
uses one tenth of the cytosolic reference volume.

### What changes in a single terminal

* The WT solve supplies a time-dependent environment. The default 200 ms
  bins integrate new DAQ and DOPAL adduction fluxes and average IMS supply,
  cytosolic substrates and donors, potential-dependent NNT support, protein
  repair and organelle delivery. Individual DAQ births, DOPAL hits and
  peroxide arrivals are Poisson inputs conditional on those rates. The
  peroxide inlet is `1.2 * Vims * Vm / (Vims + Vm) * [H2O2]ims` in reference
  equivalents/s; the matrix outlet uses the same conductance. This splits
  the bidirectional exchange rather than treating net flux as arrivals.
* The matrix uses the [Gillespie direct method](https://doi.org/10.1021/j100540a008)
  between input events and bin edges. Exponential clocks restart at an
  edge because the rates change there. The algorithm samples jump times,
  not noisy concentrations on a display grid. It is exact for the chosen
  piecewise constant boundary and jump laws, not for a continuously
  coupled cell. See [dynamic input methods](https://doi.org/10.1371/journal.pcbi.1004923)
  for the distinction between conditional and fully coupled simulations.
* For a rate in uM equivalents/s multiply by 75.88 to obtain events/s;
  local concentrations use the appropriate compartment volume. GSH, GSSG,
  peroxide, NADPH, reduced thioredoxin, lipid hydroperoxide, GPX4 hits and
  replacements are integers. One GPx or GPX4 event spends **two** GSH and
  makes one GSSG. A GR event requires one GSSG and one NADPH. A GPX4
  event depends on current unreplaced hits. NNT and IDH2 recharge the
  finite NADPH pool; thioredoxin recycling competes with GR. Opposite
  jumps proportional to donor reduction and acceptor headroom implement
  the redox shuttle. Saturating rates are effective jump propensities,
  not elementary binding kinetics measured at single-molecule resolution.
* For a dilute DAQ birth, integrate the linear 20-shell diffusion and
  absorption operator over its lifetime with the same half-cell surface
  resistance and source bias as the continuous solve. Solving the
  tridiagonal system with no storage term gives residence time per shell.
  Multiply by local hazards to obtain mutually exclusive fate probabilities;
  check they sum to one. Spend one finite binding site on a surface or
  shell capture. The site inventory is rounded per shell at initialization.
  Residence is short compared with the input bins: no explicit Brownian
  path or in-flight DAQ accumulation is simulated. Draws assume frozen
  hazards, dilute substrate and no enzyme refractory time. The slower
  leukoaminochrome and aminochrome reactions compete as discrete events.
* The separate cytosolic and IMS boundaries do **not** respond to individual
  jumps. For example, the NQO1 turnover count records chemistry against
  clamped donor concentrations; it does not debit the live NADPH pool.
  Import, basal loss and exchanges are explicit open boundaries. The
  integer checks cover matrix thiols, donors, peroxide, lipids, DAQ
  fates, cyclic substrates and finite traps. Only GPX4 targeting and
  turnover are stochastic protein functions here. The other proteins,
  cytosolic metabolism, ATP and quality-control capacity are not
  independently simulated in each trajectory.

### Matched comparisons

Use a seed and trial index to generate separate xoshiro128** streams for
input events, reaction jumps, particle fates and optional enzyme placement.
All three activities receive the same times and types of external events.
The arms share DAQ fate marks, not predetermined fates. The 5% arm is
**P187S-like activity**, not a simulation of an individual genotype.
Fixed mode scales hazards without inventing a copy count. Optional site
mode distributes a Poisson number of effective WT sites across shells in
proportion to volume and local NQO1 density. Retain each site with the
same uniform mark below 1, 0.4 or 0.05. Divide activity by the chosen
WT expectation, not by the realized count. Mean capacity is unchanged
relative to fixed mode at each activity. Locations stay fixed for the
run; these hypothetical sites are not measured protein abundances.

`quinone` counts cumulative direct and aminochrome protein adducts, not
DOPAL. The high-burden cutoff is the ceiling of 1.10 times continuous WT
quinone burden over the same duration. Quantiles use the nearest rank.
Intervals are marginal 95% Wilson intervals for the indicated proportion
across independently seeded terminals, not intervals on a paired difference.
Pair transitions depend on this particular shared-randomness convention.
Low GSH requires reduced matrix GSH below 90% of the starting count for at
least one uninterrupted second. GPX4 below 95% means the reserve proxy
crossed that level at least once. Both thresholds are descriptive choices,
not pathological cutoffs. `meanSS` and `zeroFraction` integrate actual
dwell time. No redox voltage is calculated from zero molecules. Zero GSSG
does **not** mean the terminal has run out of GSH.

## Persistent terminal profiles

`#profiles` extends the molecular noise experiment, without changing its
fixed-environment protocol. Each terminal now runs its own continuous
metabolism and stochastic chemistry. The surrounding seven terminals
still replay the reference burst train. There is no claim of a fully
stochastic cell or a measured joint distribution of traits.

### Fixed traits and matching

The 13 traits below are **illustrative sensitivity ranges**, not measured
frequencies, life spans, pathogenic thresholds or a fit to P187S. Use the
midpoints of N equal strata in each range. Identical profiles use the
central value. Independent traits use separate seeded random permutations.
Aligned vulnerability uses one permutation, deliberately combining low
reserve, high age index, high leak, slow delivery and low support. It is
an extreme correlation test. Half spread halves each departure from
the central value. Holding a family restores only its central values.
Keep the profile count and seed fixed when pairing experiments.

| Family | Nominal value | Full range endpoints |
|---|---|---|
| Mitochondria | occupancy 0.8, wear index 0.5, respiratory reserve 1 | 0.64-0.96, 0.1-0.9, 0.8-1.2 |
| Storage | vesicle DA leakage and VMAT2 capacity 1x | 0.6-1.4x, 0.7-1.3x |
| NQO1 | abundance 1x, stable fraction 0.75, FAD occupancy 0.75 | 0.55-1.45x, 0.525-0.975, 0.525-0.975 |
| Matrix | GSH import and NADPH regeneration 1x | 0.35-1.65x, 0.45-1.55x |
| Repair | replacement 1x, delivery time constant 1800 s | 0.35-1.65x, 900-2700 s |
| Astrocytes | precursor support 1x | 0.2-1.8x |

Occupancy is an effective resident fraction, not a binary organelle or a
change to the DAQ mesh. Wear is a fixed dimensionless index, not years or
an aging trajectory. Multiply respiratory headroom and matrix NADH supply
by `(occupancy/0.8) * reserve * (1 - 0.25*(wear - 0.5))`. Vesicle DA
leakage scales `kout`, not proton leak. VMAT2 scales the existing 0.8x
high-duty setting, including its operating cost. Effective NQO1 capacity is
`activity * abundance * stableFraction * FADoccupancy / 0.75^2`. Activity
is independently set to 1, 0.4 or 0.05. Stability and FAD here are static
background modifiers, not separate measured consequences of a mutation.
The matrix supply trait scales IDH2 and NNT. Replacement scales proteolytic
turnover and biogenesis; the delivery queue has the indicated time constant,
not a hard delay. Astrocytes provide cysteine equivalents through the same
finite reservoir as in Terminal defenses. These traits change capacities
around allocation A; this is not a fixed-protein-budget optimization.

### Two-way coupling

The common 3D return kernel and reference train supply spike and fusion
opportunities. Subtract the focal terminal's own packet return from the WT
DAT history; add back the kernel response to its actual vesicle content.
The other seven inputs do not react to that change. Each terminal now
evolves its own cytosolic DA, vesicles, cysteine, glutathione compartments,
donors, respiratory energetics, damage and repair costs at 20 ms by default.

Every 200 ms, local exposures drive the integer jump model described above.
Attribute each sampled protein hit to one of the six protein targets using
the existing surface, bulk or DOPAL probabilities. Propagated lipid injury
is separate. GPX4 replacement is discrete. Other sampled burdens decay
at the local ATP-, chaperone- and potential-dependent replacement rate,
plus completed mitochondrial renewal for resident targets. New hits join
at the end of the bin. Use these burdens in the functional reserve law
for the **next** bin, in place of continuous target function. Sampled
DOPAL burden similarly controls the existing VMAT2 impairment term.

With feedback on, respiratory injury can lower ATP, reducing loading and
repair, and altering future cytosolic exposure. Lipid injury increases
leak; GPX4 injury impairs lipid clearance. Chaperones, mitofilin, Parkin
and GCase feed the existing quality-control and energy pathways. With
feedback off, still record hits, hypothetical remaining function and
expected repair costs, but set the functional multipliers to one and
remove DOPAL inhibition. Energy-dependent costs and baseline trait
differences remain. This controls *functional impairment*, not every
effect of damage.

The integer and continuous ledgers are parallel descriptions, not two
inventories to add. Continuous chemistry pays expected substrate and ATP
costs; sampled protein function replaces, rather than multiplies, the
corresponding continuous impairment. Matrix GSH/thioredoxin jumps do not
each debit a second continuous pool. Integer matrix chemistry can affect
lipid damage and thus function, but not every jump feeds back directly.
Conservation checks apply separately to each description.

### Reading the comparison

Two independent histories per profile, three NQO1 activities and two
feedback settings give 12 runs per profile. Random streams restart by
bin, profile and repeat, with common draws across conditions. Rates and
event counts can diverge. Gold points reach the fixed continuous WT
threshold in **both** histories; the cohort table counts individual runs.
GPX4 below 95% refers to inferred remaining function even in the
feedback-off arm. No disease or cell-death threshold is implied.

For adduct counts, estimate within-profile variance W as the mean of the
two-repeat sample variances. Between-profile variance B is the sample
variance of profile means minus W/2. Repeatability is `B/(B+W)`, left
undefined at zero variance; noisy estimates can be negative. Average
contrasts over repeats first. The interaction is `(5% - WT) on - (5% - WT)
off`. The profile SE is the sample standard deviation of those paired
contrasts divided by the square root of the profile count, a descriptive
dispersion measure for this stratified design, not population inference.
P95 is nearest rank and unstable for small cohorts. Use long exposures
and multiple seeds before interpreting a tail.

## Benchmarks

Open `#benchmarks`. The six assays work on new preparations. They do not
change the ongoing circuit, silently replace the old dynamics, or share a
single quantitative energy boundary. Reconstructed and generated anatomy
produce different calcium inputs and different firing rates. The research
report uses reconstructed cells. All constants below are hypotheses except
where a measurement is identified.

### Interference and information

The design follows the distinction between signal and interference in
[Fusi, Drew & Abbott (2005)](https://doi.org/10.1016/j.neuron.2005.02.001)
and between acquisition and ongoing cost in
[Li & van Rossum (2020)](https://doi.org/10.7554/eLife.50804).
It is not a reproduction of either learning rule.

Each binary pattern activates 40 of 200 synapses. Select a common core
of 0, 8 or 16, then sample remaining contacts without replacement within
each cue. Even at zero core the expected pairwise overlap is eight.
Each of K cues appears `2 floor(0.4 trials / K)` times in random order.
Half the cues are consistently rewarded. Remaining trials are balanced
fresh distractors. Measure at the end of learning, midway through the
distractors and at the end. No cue id or answer enters a weight update.

The RPE here is imposed, reward minus a fixed expectation of 0.5. It is
not a trained critic or a signed firing-rate model. Positive errors give
two 150-molecule packets at 300 and 350 ms; negative errors give none.
Shuffling assigns bursts to half the presentations of **every** trained
cue and balances both outcomes within distractors. Tonic matched delivers
one packet every 2 s, tonic high four evenly spaced packets every 2 s.
Neither tonic schedule encodes reward. To separate this omission from
high exposure, phasic + tonic retains the original bursts and adds three
background packets per trial. High D1 uses the same events with 4x
occupancy gain capped at 1. Uniform replays phasic input while clamping
all weights at 1. No DA removes release, not background metabolism.

One continuous `Bouton` supplies all packets. In 50 ms bins D1 drive is
`N/(N + 1.5*0.25/0.0016605)` for N free molecules in an assumed shared
0.25 um^3 compartment; all DA returns to DAT exponentially (100 ms).
PKA relaxes to drive with a 180 ms time constant. This is a deliberately
reduced broadcast model, not the spatial cascade below. Let
`G = sum(dt exp(-t/0.5) PKA)` within each 2 s trial. Active contacts
gain `1.2 G (1-w)` and lose `0.032 w` with initial weight 0.5. Charge
terminal ATP, plus 8 ATP per site per second, 120 per integrated PKA
second per site, 60 per activation and 12 per AMPA-equivalent transfer
(100 equivalents per unit weight). These are assumed operation costs;
the uniform clamp is not charged for its initial state. Excludes cortical
computation, training the critic, and full-cell maintenance. Count gross
terminal quinone and DOPAL adducts separately and together, not death or
repaired lesions. Report null for division by zero.

Three distinct information questions:

1. At one site, estimate Shannon MI between membership in each cue and
   the final weight rounded to the nearest 0.1, then average over cues.
   Subtract the exact independent-label mean: with n sites, m active and
   b sites in one bin, average its MI contribution over the hypergeometric
   overlap `P(k)=C(m,k) C(n-m,b-k)/C(n,b)`. Keep negative estimates.
2. For the **whole pattern and vector**, use an
   [InfoNCE](https://arxiv.org/abs/1807.03748) lower-bound estimator across
   random preparations. Contrast one original pattern with 31 independent
   unseen draws from the same input distribution, conditional on the core.
   Ignore core sites, round weights to 0.01 and standardize the sum over
   candidate contacts using the exact finite-population variance of a
   random subset. With that z score, use `f=cosh(z)` (1 if constant) and
   average `log2(32 f_true / sum(f))`. This fixed critic sees no reward.
   The bound applies in expectation, not to each noisy run; its ceiling
   is five bits. It detects exposure, including depression, not utility.
3. For the downstream task, probe each cue 32 times without learning,
   replacing 10 of 40 active contacts with formerly inactive ones. Predict
   from the sign of summed weights (0.01 resolution) relative to population
   mean; ties earn half credit and form a third response symbol. Estimate
   reward-response MI across K cues for each probe pass, correct as in
   (1), then average. The resource numerator is K times this value, not
   joint memory capacity. Also report (1) and (2) separately per resource.
   Signed SNR is the on-minus-off weight contrast divided by population
   SD, oriented by reward only for evaluation; constant weights score 0.

### Coincidence and molecular interventions

Use the [synapse targeting](#synapse-targeting) particle field and
[memory cascade](#synaptic-memory), not a prescribed PKA readout.
Replay the same four D1 binding histories from -6 to +3 s relative to
release. Move the five-pulse cortical calcium replay, shared across spines,
from 500 ms after DA to 5 s before it. Positive lag means DA after
glutamate onset. D1 drive represents effective G-olf coupling, not
individual G-protein subunits. AC5 supplies the D1 component, AC1 a
calcium-primed D1 component. PDE4 and PDE10A remove cAMP in both domains.
PKA phosphorylates Thr34, reducing PP1 and allowing GluA1 Ser845 and
Ser831 phosphorylation to persist. Thr34 KO sets only the Thr34
phosphorylation rate to zero including warm-up, retaining Thr75 regulation.

For normalized spine calcium c, integrate `de/dt=4c(1-e)-e/tau` with
tau 0.5, 1 or 2 s. Replace the AC1 priming factor in the write integral
with e; retain `pSer831 * pSer845 * PKA`. There is no programmed time
window or hard PP1 threshold. The original write comparison restores the
AC1 factor. All arms use the same finite stochastic capture and loss
process, half the captured products assigned stable lifetime (mean 48 h).
The original write control therefore tests a rule, not the complete
historic burst experiment. Read excess AMPA counts over three neighboring
contacts at 30 min, 4 h and 24 h relative to the release clock.

The natural 5 s delay can change PKA. A separate causal control forces
each spine's **entire** DA-aligned PKA trace from the +600 ms trial while
leaving calcium and eligibility at the 5 s delay. This is an artificial
intervention, not evidence that equal bursts cause equal PKA. Peak PKA
is the maximum across the full 9 s window, including baseline fluctuations.
No DA removes the packet but retains the bath. No Ca uses the silent
cortical trace. These are averaging controls, not independent animals.

Sources: [Yagishita et al. (2014)](https://doi.org/10.1126/science.1255514)
measured spine enlargement, not this AMPA score.
[Nair et al. (2015)](https://www.jneurosci.org/content/35/41/14017)
modeled AC-coupled GPCRs. [DARPP-32 and ARPP-21 timing](https://doi.org/10.1371/journal.pcbi.1005080)
motivates further order-selectivity controls. ARPP-21 is not included.

### SNc braking

The default circuit remains unchanged. Only metered preparations enable
the two optional brakes. Each compartment's available Na fraction s
multiplies the fast sodium conductance. At 0.1 ms steps with voltage V
in mV and `d=logistic((V+40)/3)`, integrate
`ds/dt=(1-d)(1-s)/160 - d*s/22` (ms). No frequency cutoff is imposed.
Soma and axon add K conductance per pF
`0.12 / (1 + ((ATP/ADP)/2)^4)` with reversal -90 mV. Begin with 2500 uM
ATP and 500 uM ADP; replenish at `(3000-ATP)/900` uM/ms. One ATP pays
for three inward Na ions or one Ca ion. Integrate NaV, pacemaker and
CaV current at the solved voltage, converting pA ms to charges. This
pool represents pump work only, not mitochondrial redox kinetics.

The assumed 5000 um^3 accessible volume is roughly half the reconstructed
frustum volume. A 2500 um^3 pilot exhausted ATP in the unbraked extreme
step and was rejected, not floored. The separate braked 400 pA sensitivity
sweep deliberately tests a smaller 2000-3000 um^3 reserve. Baseline and
test arms within a comparison always have identical pool sizes.

Score somatic block on long positive injections with an initial spike,
none in the last 500 ms and mean soma voltage above -50 mV in the last
250 ms. Peak ATP is maximum rolling 50 ms pump work, distinct from total
work and the minimum concentration. Peak soma Ca is sampled each ms,
not the integrated calcium entry over all compartments. A terminal gets
600 DA per distal spike after the existing 8 ms delay, exponential DAT
return (100 ms) and 2 s of post-recording chemistry. Report a second
terminal permitting only distal spikes within 0-5 ms of a distinct
initial-segment crossing. This latency filter is a sensitivity check,
not proof of spike origin, especially with altered conduction speeds.

[Tucker et al. (2012)](https://www.jneurosci.org/content/32/42/14519)
and [slow sodium inactivation](https://pmc.ncbi.nlm.nih.gov/articles/PMC4254877/)
motivate block, not a universal 15-25 Hz ceiling. [KATP effects](https://doi.org/10.1038/nn.3185)
can depend on subpopulation and excitatory input; an outward current
alone does not describe all burst mechanisms. [Dufour et al. (2014)](https://doi.org/10.7554/eLife.04059.006)
provide rat comparison values, not fitted data for the mouse specimen.

### Axon propagation

The first three studies motivate an additional question: does the axon
require ongoing somatic drive even if the soma stops crossing threshold?
Run the same braked cable, not a prescribed train. Use 200 ms warm-up,
200 ms baseline, a 1 s injection, then 400 ms recovery. Compare nine arms:
original axonal kinetics, regional Na, regional Na with segment ATP,
a hypothetical fork, low supply at the fork, weak daughter, a mid-step
disconnect, isolation from the start, and isolation with local stimulation.
These are interventions on the simulation only. No mechanism is enabled in
the main circuit by opening the panel.

| Region | Effective Na density (nS/pF) | Gate shift (mV) | Fast h rate factor | Slow recovery (ms) |
|---|---:|---:|---:|---:|
| Soma / dendrites | 28 | 0 | 1 | 160 |
| Original axon including AIS | 90 | 0 | 1 | 160 |
| Regional AIS | 100 | -1 | 1.05 | 145 |
| First 40% of downstream segments | 72 | 2 | .95 | 185 |
| Remaining axon | 58 | 4 | .85 | 210 |

The shift acts on m, h and h relaxation via V minus shift. The axonal m
curve already differs from somatodendritic m. These are illustrative
populations, not a fit of NaV isoform abundance. K and slow-inactivation
onset are unchanged. Set the first post-AIS axial conductance to zero
for isolation; a positive control supplies 90 pA for 2 ms every 100 ms
near the distal end. It tests direction inference, not nicotinic receptor
kinetics. Regional Na scale applies downstream of the AIS.

The added daughter copies the last approximately 45% of axon segments
at 0.8x diameter, scaling membrane area by 0.8 and axial resistance by
1/0.8^2. Both arms load the implicit tree solve. In the weak-daughter
control multiply only its Na conductance by 0.2. A spatial refinement
splits each post-AIS segment into two with half the area and resistance;
it does not add a specimen trace. Temporal refinement halves the 0.1 ms
step and converts each fast gate's relaxation fraction f to `1-sqrt(1-f)`.
The outer drive, D2 and release clocks remain at 1 ms.

For the local ATP arms, compute equivalent cylinder volume `area^2/(4*pi*length)`
in um^3. Debit solved inward Na charge locally, not again in the global
pool. Model supply in uM/ms by `(3000-ATP)*(0.1+mito)/150`. The 0.1 is
fixed background regeneration; the adjustable part is effective mitochondrial
capacity, reduced to 65% on the daughter. Feed each local ATP/ADP back
to its own KATP channels. Unpaid demand is accumulated and flagged, not
silently funded. These rows cannot support physiological comparisons:
the electrical solve does not track loss of ionic gradients at ATP exhaustion.
No local CaV current, ATP transport or mitochondrial trafficking is inferred.
Segment CSV costs include warm-up and recovery; only the main tip drives
the phase 3 terminal and its adduct ledger, excluding warm-up.

Interpolate upward crossings at -5 mV and independently at -20 mV with
2 ms exclusion per site. Link only previously crossed neighbors within
1.2 ms, once per outgoing edge, never immediately reversing the edge.
Multiple predecessors make a front ambiguous. A first observable crossing
is not proof of the physical initiation site. The distal count is over
the step, not the 1.6 s terminal window. For a front entering a fork,
distinguish failure to trace an uninterrupted sequence from no crossing
at the end of a branch in the next 5 ms. Neither test uniquely identifies
propagation in the presence of collisions or independent sources.

[Distal dopamine axon initiation](https://doi.org/10.1126/science.abn0532)
establishes that a local source is biologically possible, not that the
activity here has that mechanism. [Axonal ATP measurements](https://elifesciences.org/articles/24241)
are in mouse optic nerve, not a calibration of this simulated SNc arbor.

### Multiscale memory and delayed credit

This is a reduced experiment inspired by [Benna & Fusi](https://doi.org/10.1038/nn.4401)
and [delayed reinforcement in striatum](https://doi.org/10.1038/s41467-017-00394-x).
The five coordinates are signed changes relative to baseline, not measured
abundances or a literal reproduction of the binary cascade model.

* There are 16 cues (40 of 200 contacts active) and two populations of
  200 sites each. Each cue has a value label and a separately assigned
  correct action with all four combinations equally represented. Interleave
  24 value observations, 12 forced left choices and 12 forced right choices
  per cue. At a value trial give a burst for a positive label; at an action
  trial give it only for a correct choice. The update receives only the
  active sites, task, chosen sign and delivered burst. It never reads the
  desired action. The shuffled control balances bursts separately within
  cue, task and chosen side. No DA retains activity-dependent depression.
* Present 256 or 2,048 further novel distractors with balanced outcomes.
  Optional additional cortical events are uniformly timed within each 2 s
  trial. Noise uses fresh 40-site patterns. The competing event activates
  a different trained cue. Both are unreinforced but their tags remain
  eligible. Spaced training uses twelve blocks of 64 trials starting a
  day apart. Distractors immediately follow the final block.
* A tag has sign s=+1 for value or right and -1 for left. At activation,
  fast state x changes by `.04*(-s-x)`. All tags at a site contribute
  `exp(-age/tau)` to mass M and s times this amount to signed sum E,
  including previous trials. Traces expire during overnight gaps. At
  reinforcement apply `.45*g*(E-M*x)/(1+M)` where `g=sent/(sent+300)`.
  Two packets 50 ms apart count as one gate at the scheduled onset.
  The chemical ledger follows both actual debits, DAT and bouton steps at
  50 ms resolution. This event rule does not simulate the full four-spine
  PKA cascade. Off-target credit is the fraction of the summed
  `.45*g*M/(1+M)` assigned to tags other than the triggering event, even
  if they overlap. It is not a behavioral error rate. Without DA this
  fraction is undefined.
* After each trial exchange signed content through phosphorylation, surface
  AMPA, PSD scaffold, spine structure and latent organization. Capacities
  are 1, 4, 16, 64, 256. Each adjacent difference relaxes by
  `1-exp(-2/T)` in order from shallow to deep, conserving the
  capacity-weighted sum at each exchange. T is 30, 600, 7200 or 86400 s.
  The deepest state leaks with 28-day time constant. Quiet intervals apply
  powers of this same transition without teaching. Single uses one directly
  written state with a 900 s sink. Labile and Long AMPA keep two states
  with 900 s and 28-day sinks respectively. Erase deep clears the last
  three coordinates once after acquisition. It does not suppress later
  transport. Read the surface state, not a sum of all pools.
* Charge gross expected DOPAL and quinone adducts, terminal ATP and an
  assumed active workload: per site per trial `16+2*depth+120*g`, 60 per
  activation, 1,200 per unit absolute activation change or allocated gate.
  These are operation equivalents. Terminal time and the energy ledger
  advance only for active trials. Do not infer lifetime efficiency or an
  effect of spacing on total maintenance from this budget.
* For recognition, contrast the trained pattern with 31 fresh foils using
  the sum of the two populations' `cosh(z)` scores as above. Report both
  the contrastive lower-bound estimate and top-one hit rate, splitting
  ties. This tests familiarity, not recovery of an arbitrary identity code.
  For reward and action independently use 32 corrupted probes, lateral
  mean subtraction and the same fixed-margin correction as above. A tied
  score is a third response symbol and earns half credit. Report accuracy
  as well as MI because reversing a decoder preserves MI. One output's
  efficiency uses 16 times its corrected bits per cue divided by *both*
  populations' active costs; do not add the two efficiencies. Use 0.01
  weight resolution and repeat the storage readouts at 0.001. Neither is
  an empirical estimate of biological noise.

## Memory selection

`#selection` uses the [renewal branch](#synaptic-renewal), including its
D1 particle replay, four-spine competition, mitochondrial capacity table,
energy debits, molecular cohorts, basal costs and oxidative burden.
The old `#renewal` protocols do not activate the selection machinery.
This study asks whether a *local proxy* for past reinforcement helps
when correct answers change. No molecule is given a value label.
The gains, lifetimes, event costs and task schedule below are assumptions,
not fits. Much of the motivating evidence comes from hippocampal or
cortical studies, not striatal D1 synapses.

### Tasks and separation of information

Divide 32, 128 or 256 unique four-zone cues randomly into four equal
groups. Draw from the Renewal generator (half the cues use a shared
half-pool, the others use two inputs from each pool). Assign independent
uniform answers. Two passes teach the practiced, quiet and changed
groups at 600 DA per zone. Mark the original residents and change the
rewarded answer of every changed cue to one of the other three lanes.
Two passes teach practiced, changed and new cues. Quiet cues receive
no further scheduled wake presentations. Within each pass, randomize
order independently of intracellular events. Each day has 96 wake and
48 sleep steps of 10 min. A pass takes two days for 256 cues and one
otherwise. Follow updates with 1, 3, 7 or 14 rest days including the
same sleep windows. Background stimuli continue in both phases.

* The physical release site is addressed by the instructor during
  supervised presentations. The disconnected control breaks that link.
  The default library has 32 paired background histories per site
  and dose. All loci see their own local biochemistry, not the answer.
* The release controller uses all four cortical inputs and, for surprise
  only, a binary outcome. During evaluation the fixed renewal readout
  sees three inputs, not the correct answer, reinforcement history,
  hippocampal vector or group. No probe writes a new trace. This is
  partial-cue completion, **not** generalization to unseen associations.
* Timing, dose, task order, background, fate, clearance, movements,
  priority ties and test ties use seeded streams. The measurement
  apparatus does not choose policy parameters using probe accuracy.
  Intracellular outcomes may diverge between arms. The separate
  dose-shuffle arms use a previously completed arm's budget offline;
  they are controls, not causal release policies.

### Local confidence and cargo

On a wake stimulus let w be `clip((write-0.009)/0.006)` from the
replayed fast pathway. Let d be `clip(w*acuteTag*f)` where f is the
paid signaling fraction times the local calcium gate. This is a noisy
coincidence proxy; ambient activity can cross the induction threshold
even at zero phasic dose. Update a recent evidence trace E and repeat
trace R, decaying with time constants 30 and 96 h. On calcium activity,
charge 8 ATP, then `R <- clip(R + E*d)` *before*
`E <- clip(E + d)`. A single event cannot supply its own prior evidence.
Spine confidence is `clip(0.3*E + 0.5*R + 0.2*cam*H(E+R,0.2))`
using the prior pT286 fraction and the Hill function defined below.
All selection arms pay for tracking, including equal-access controls.

After the switch multiply the renewal component of transcript drive,
capture bids and AMPA recruitment by `1-gain*(1-credit)`, gain 0.65.
Immediate tag-dependent induction remains available for new learning.
Open access skips this factor. Credit is either 0.5, local confidence,
or the next spine's confidence in the same zone (cyclic rotation).
The controls distinguish suppression of work from specificity. The
physical interpretation of these slow traces is hypothetical.

### Active removal and recycling

The following are effective reactions, not explicit multistep enzyme
networks. Start them only at the switch. For a rate h per hour attempt
one event with probability `1-exp(-dt*intensity*h)`, dt = 1/6 h.
They compete for the same funded pools in the order listed. Let U
be one minus local protection (rotated for the rotated-tag control),
A = extra AMPA, P = PSD copies. Local protection can affect clearance
even if the separate gate on renewal is open. Recent calcium C, a
zone-wide activity-induced Arc proxy Z and unpaired calcium Q integrate
funded activity in [0,1] with decay times 6, 5 and 1.5 h. Z receives
coincidence d; Q receives calcium times (1-d).

| Route | h | If funded |
|---|---|---|
| Arc | 0.34 Z (1-C) U A | Internalize one extra AMPA; 22 ATP + 1 GTP |
| Homer1a | 0.075 A (0.25 + 0.75 U), sleep only | Internalize one; 18 ATP + 1 GTP |
| Calcineurin | 1.8 Q U | Halve induction, tag and each ring's integer pT286 count; 12 ATP regulatory overhead |
| Ubiquitin/proteasome | 0.052 P U^2 | Remove one PSD product; 65 ATP |
| Autophagy/lysosome | 0.035 A U (1+load) | Destroy one receptor equivalent; 90 ATP + 2 GTP |
| Complement | 0.004 times complement above the 0.5 gate | Permanently lose site and all residents; 240 ATP proxy |

Complement accumulates at 1/36 per hour on previously capturing sites
with A below 4, C below 0.15 and confidence below 0.2. Otherwise it falls
at 1/6 per hour. This is a vulnerability rule, **not** a microglial cell
simulation. The cost is a local proxy, not a measured engulfment cost.
Calcineurin's ATP debit represents associated regulation, not phosphate
hydrolysis consuming ATP. Clearing a damaged site is not assumed to
reimburse ATP or erase past hits.

Arc, Homer1a and ordinary loss of an anchoring slot return AMPA to a
zone-local mobile pool and end any pulse label. Recruitment uses this
pool first (12 ATP + 1 GTP); if empty, debit another 25 ATP for
delivery from an external reserve. Degradation and pruning do not
return intact receptors. Check `released = reused + reserve` and
`delivered = anchored + reserve + destroyed`. The external reserve is
an open boundary: its synthesis and full glial energy costs are not
modeled. Regulatory, docking and removal ledgers are subsets of
traffic, not additional terms to sum again.

Motivating evidence: [Arc inverse tagging](https://pmc.ncbi.nlm.nih.gov/articles/PMC4856149/),
[sleep-dependent Homer1a](https://doi.org/10.1126/science.aai8355),
[anchored calcineurin](https://pmc.ncbi.nlm.nih.gov/articles/PMC3504485/),
[PSD-95 ubiquitination](https://www.cell.com/neuron/fulltext/S0896-6273(03)00687-1),
[pathway-specific limitations on proteasome dependence](https://pmc.ncbi.nlm.nih.gov/articles/PMC2766431/),
[autophagy and memory destabilization](https://www.jneurosci.org/content/38/15/3809)
and [complement-mediated forgetting in mice](https://doi.org/10.1126/science.aaz2288).

### Sleep and competition for replay

Store a four-lane episodic activity vector for each previously presented
cue. Each wake experience retains 55% of the previous vector and adds
mean d across the four zones in each lane, clipped to one. This is a
reduced hippocampal input to the cortical cue, not a hippocampal network
or a noise-free copy of the reward. Its retention outside the branch is
assumed, with no independent decay between visits. The separate trace
cannot influence the test except through actual changes to the branch.

Sum extra AMPA over the four zones in each lane. With g the gap between
the largest two sums, `margin = g/(g+8)`. At the start of each enabled
night, rank previously experienced cues by
`1-margin + max(0, peak_previous_margin-margin)` or draw without
replacement uniformly. The peak uses previous pre-presentation and
replay-scheduling observations only. Re-evaluate the schedule every
night. Default is 24 events, evenly spaced across eight hours, never
more than one per eligible cue per night. Rest days still include
these events. Quiet cues remain eligible; never-seen cues do not.

At each event the cortical cue selects four zones and the episodic
vector v supplies lane drive `0.42*v` and tag `0.1+0.75*v` (480 ATP
and 12 GTP requested per zone). This assumes a separate calcium-driven
path to induction, not free dopamine or new D1 evidence. The mismatch
control cycles the selected vectors by one position. Optional 300/600 DA
packets use the trace's strongest lane, breaking ties randomly. The
**re-teaching** comparator instead supplies a full supervised experience
at the current correct address; it is not unsupervised replay. A changed
cue can therefore be corrected by re-teaching before its first subsequent
wake presentation. Match event counts, not necessarily cue identities
once the trajectories diverge. The cost of generating the outside
hippocampal and cortical signals and ranking the cues is not included.
See [hippocampal-striatal replay](https://doi.org/10.1371/journal.pbio.1000173)
and [prioritization of weak memories during awake rest](https://pmc.ncbi.nlm.nih.gov/articles/PMC6156217/).
These do not establish this specific sleep policy.

### Positioning and adaptive release

For each mitochondrial pair define a zone's anchor as its highest live
confidence. On a motor opportunity charge 6 ATP to sense the gradient,
then add `tether*(destination_anchor-origin_anchor)` to the ordinary
move probability before clipping. Default tether = 0.8. Reverse its
sign in the opposite-tether control. Movement still costs 180 ATP and
does not duplicate the organelle. Proximity is the fraction of integrated
post-switch anchor strength on the near side, sampled at supply time.
The link from confidence to docking is speculative; [VAP-mediated
stabilization](https://www.nature.com/articles/s41467-023-44233-8)
motivates testing localization, not this utility rule.

After the switch choose a wake packet per zone. All four receive the
same packet size. Fixed arms use 0, 300, 600 or 900 DA. Adaptive scores
below 0.35, below 0.65 or higher select 300, 600 or 900. Novelty is
`1/(1+prior_wake_visits)`; uncertainty is `1-margin`. For unsigned
prediction error, a random-tie winner predicts an answer before the
outcome. Compute the winning softmax probability using a scale of six
AMPA units and take its absolute difference from the observed binary
reward. This is **unsigned surprise**, not a signed dopamine dip or
a measured firing-to-release law. At-risk release uses 600 on first
exposure or if the replay risk score exceeds 0.7, otherwise zero.
Zero wake packets still receive the bath, glutamate and the one-second
terminal attempt cost. Post-switch shuffled controls permute the same
packet sizes within each update pass, not the result of each biochemical
reaction. See [dopamine uncertainty and probability](https://doi.org/10.1126/science.1077349)
and [predictive reward signaling](https://doi.org/10.1152/jn.1998.80.1.1).

Final accuracy is the fraction correct for the current answers, with
equal weight by group. `obsolete` counts changed cues still giving
their old answer. `switchGain` is current minus obsolete recall in that
group, not the fraction that switched. The timeline scores against
the final answers even before the switch. Initial acquisition separately
uses the original answers for the three experienced groups. Corrected
information and all efficiency ratios use the Renewal convention. MI
can reward consistent mistakes; inspect current accuracy, quiet recall,
obsolete responses and loss together. Active spending excludes basal
maintenance, not other costs of training. Hits are an uncalibrated
combined proxy. No single objective or long-term optimum is assumed.

## Synaptic renewal

`#renewal` asks whether **organization** can outlive the **residents**
of the synapse. It extends the [D1 signaling assay](#synaptic-memory)
with a separate slow clock. It does not change the live cable or assume
the earlier optional 48 h scaffold. No parameter below is a measured
striatal memory lifetime, operating optimum or rate of human aging.
The mechanisms are competing hypotheses, largely motivated by studies
of other preparations.

### Repeated episodes and partial recall

The default preparation has 256 local zones in 128 neighboring pairs.
Each zone has four D1 spines, one per possible answer. Each cue is a
unique set of four distinct zones paired with a uniformly drawn answer.
All four pairs of zone and answer receive addressed DA during training.
The first 128 cues (A) use a randomly selected half of the zones. Two
inputs of each later cue (B) come from this same pool, two from the
complement. Vary this count from 0 to 4. Full overlap means shared
*pools*, not four identical inputs or repeated labels. Two shuffled
passes through A precede two through B. One presentation per 10 min
step takes 3.56 model days. Rest instead of B preserves elapsed time.

For each dose and seed generate a reusable library of whole acute
responses. Use the same 96 background realizations for **every** source
location, not disjoint sets of trials conditional on the answer. Each
uses the finite-particle D1 solver and six-second cascade below, with
aligned sites, 10.2 nM bath, common glutamate, 400 ms delay and full
return accounting. Draw one complete four-spine response per input zone
with replacement. The address chooses the physical source only. The
unlinked control chooses a fresh independent source. With no packet the
entire library is identical across addresses, including tonic noise.
Reusing responses introduces correlations; a doubled library tests
sensitivity. The fast pathway equilibrates separately for each replay;
the slow spine, organelles and resource pools do not reset.

For each local write integral W use `drive = clip((W - threshold)/0.006)`
with default threshold 0.009; `clip` bounds to [0,1]. Multiply by funded
fraction, residual calcium gate `1/(1+0.35 Ca)` and relative head size.
Accumulate bounded induction with 0.42 h decay time. Multiply the acute
tag by the funded fraction, calcium gate and an induction-dependent
permission `floor+(1-floor)*H(stimulus,0.25)`, where
`H(v,k)=v^2/(v^2+k^2)`. Tags decay in 40 min. These selective gates
are **assumed**, chosen after a permissive pilot saturated most sites.
They use no answer, ideal receptor subtraction or future data.
Spontaneous activity adds an expected 0.1 single-site perturbations
per step across the preparation (uniform drive 0 to 0.28, tag 0.5,
320 ATP and 4 GTP requested). These are not extra DA packets.

At each probe omit the fourth input. Each of the other three contributes
four relative currents, rounded to 0.01 before summing. An intact site
has `g=1+AMPA/12`, `I=1.1*g/(1+0.1*g/head^2)`; lost sites give zero.
Head size moves 5% per step toward `1+0.35*AMPA/14`. Disabling remodeling
fixes it at one in both induction and readout. Choose the largest summed
current with seeded random ties held fixed over time. This is a
prespecified partial-cue readout of **trained associations**, not a
classifier trained on test labels, generalization to new associations,
a measured somatic EPSC or a behavioral task. Probing is read-only.

Compute categorical mutual information of intended and recalled
answer minus mean MI from 99 permutations. Negative estimates indicate
sampling noise. The sum score `N_cues * corrected bits/cue` is not
joint channel capacity: cues share resources and inputs. Count cues
correct both at marking and at the final probe. The corresponding
shuffled-label expectation sums the empirical frequency of the predicted
answer over cues whose two predictions agree. Report DA per excess
retained only for positive differences. This measures two endpoints,
not uninterrupted correctness or recovery of every association.

### Molecular replacement

* Two 12-subunit CaMKII rings per spine carry integer pT286 counts.
  Model independent losses at hazard `1/life + (bound?0.035:0.5)`
  per hour, coupling basal subunit replacement and dephosphorylation.
  Phosphorylate free positions at `12*induction + auto*H(p,5) +
  inter*H(other,5)` per hour and charge one ATP each. For a constant
  hazard h over step dt use probability `1-exp(-h*dt)`. A subunit swap
  exchanges one randomly chosen position in each ring, never increasing
  their joint phosphate count. It is optional, as is inter-ring
  phosphorylation. GluN2B binding requires at least three phosphorylated
  positions and has 0.28 probability per step. Release occurs with
  probability `dt/6 h` or at zero pT286. See [CaMKII and GluN2B](https://doi.org/10.1073/pnas.2402783121)
  and [inter-holoenzyme phosphorylation without exchange](https://elifesciences.org/articles/86090).
  Persistent autoactivation at low calcium is a hypothesis, not a settled
  requirement. Neither mechanism models atomistic subunit motion.
* Each local spine can hold 10 PSD-95, 6 PKM-zeta, 6 alternative
  atypical PKC and 14 extra anchored AMPA equivalents. The atypical
  kinase drive is `H(zeta+0.8*iota,2)` if the six ATP per copy per
  step are available. In the absence of zeta the alternative transcript
  fraction rises from 0.07 to 0.25, not a guaranteed rescue. These
  represent persistent kinase recruitment, not explicit KIBRA kinetics.
  See [KIBRA and persistent PKM-zeta action](https://doi.org/10.1126/sciadv.adl0030)
  and [compensatory atypical PKC](https://elifesciences.org/articles/14846).
* Sum `0.65*pT286_fraction + 0.52*kinase + 0.45*scaffold*H(PSD,4)
  + 0.5*feedback*H(AMPA,6)` to obtain support S. Renewal is
  `H(S^2,0.6^2)` or, in an additive control, `clip(S)`. It promotes
  local transcripts, capture bids and AMPA recruitment. A late
  disconnection removes just its specified term **after marking**,
  without removing the molecules or their ongoing catalytic costs.
  Late all removes all four terms. Stopping initiation instead permits
  existing chains to finish. These are distinct interventions.
* AMPA availability follows `round(1.3*PSD + 4*induction)` slots,
  capped at 14. Recruit at most one from a mobile reserve with
  probability `clip(0.15+0.55*induction+0.55*renewal)` when underfilled,
  or release one with probability 0.35 when overfilled. Thus even
  without self-templating, PSD still supplies slots. See [PSD-95 and
  AMPA nanodomains](https://www.jneurosci.org/content/33/32/13204) and
  [synaptic nanomodules](https://pmc.ncbi.nlm.nih.gov/articles/PMC5920789/).
* At marking, label **resident extra AMPA, PSD-95 and both atypical
  kinase pools**. Mean lives before stress are 6, 12 and 8.4 h respectively.
  Loss hazards are multiplied by `1+load+0.2*ROS`. Labelled copies can
  only decrease, including on release or spine loss. Unlabelled residents
  can include newly recruited AMPA or cargo translated earlier. This
  tracks continuous residence, not isotope recycling, every CaMKII
  molecule or the entire proteome. Compare the label survival fraction
  with Pearson correlation of current vs marked AMPA across *all* sites
  including zeros (undefined for zero variance). A stable pattern can
  contain no information about the intended answers.

### Local translation and sharing

Each zone starts with three individually indexed, unoccupied ribosomes
and six transcript slots. A vacant mRNA decays with probability `dt/2 h`
per step. Induction and renewal can add a transcript with probability
`0.6*clip(induction+0.26*renewal)` at a cost of 60 ATP. Eligible cargo
types are PSD, zeta and the alternative atypical PKC. At most one
ribosome occupies a transcript here. An idle ribosome initiates with
probability `0.45*repair`, choosing an available template by random
cyclic scan. Charge one ATP and two GTP to initiate. Two paid steps of
150 residues each complete one 300-residue product. Each residue costs
one ATP to AMP and two GTP. The steps represent effective synthesis
and delivery delays, **not measured elongation speeds**. A stalled
ribosome retains its transcript and paid length.

Cargo waits at least one step, can expire (`dt/1.5 h`) or hop between
the paired zones (0.04 probability, 25 ATP). Each available site bids
`tag*(0.4+induction)+renewal`, times 1.5 for the producer. Capture
probability is the clipped sum of bids; a weighted lottery awards one
product at most once. Charge 20 ATP and one GTP per capture, 12 ATP
and one GTP per AMPA move. Private mode limits capture to the producer.
Audit initiated = completed + busy, completed = expired + in transit +
incorporated, and incorporated = current residents + losses (separate
AMPA inventory). This is paired compartment transport, not a fully
resolved dendritic tree or transcriptome.

The separate two-zone neighbor experiment directly imposes a unit
induction and tag at a strong site, then tag 0.75 without induction at
one or three weak sites after an adjustable delay. Track the first weak
site for 24 h in 128 replicates per seed. The isolated weak site cannot
start its own translation by construction. Near means same zone, far
means transport across the pair. No address MI or inferred DA dose
applies to this protocol. See [branch-local capture](https://www.cell.com/neuron/fulltext/S0896-6273(10)00993-1)
and [competition for products](https://doi.org/10.1073/pnas.1403643111).

### Mitochondria, costs and injury

One mitochondrial compartment supplies each pair of zones. For a
capacity curve, integrate the existing `CellSystems.respiration`
glycolysis/TCA/complex I-V equations at 10 ms for 70 s at a fixed
relative ATP of 0.65. Average the final 10 s of production minus
glycolytic investment at 33 supply values, then interpolate. This is
a reduction of the cell solver, not a day-long integration of its
fast substrate states. Position supplies weights 0.78 and 0.27,
attenuated by mitochondrial damage. Calcium uptake fraction is
`buffer*weight/(1+buffer*weight)`. Accumulated matrix calcium boosts
capacity by up to 40%. Mobile compartments can move once per step,
with probability proportional to motor rate and remaining health,
biased toward recent demand and calcium. Charge 180 ATP per move.
The [Rangaraju et al. study](https://doi.org/10.1016/j.cell.2018.12.013)
motivates localized supply, not these distances or coefficients.

Supply is `scale*(35+225*net_flux)` high-energy equivalents/s, with
10,000 carryover capacity per zone. First pay baseline signaling from
the equilibrated D1 ledger and constitutive turnover of 190,000 residue
equivalents per spine (72 h half-life). Bill positive acute excess
above six seconds of baseline; insufficient funding attenuates induction.
Other work is debited locally. ATP equivalents are ATP + GTP + ATP-to-AMP
events. Check initial + production = balance + overflow + spent; unfunded
requests are not spent. Active totals exclude basal charges. Each DA
packet separately pays the earlier one-second terminal cost and full
escaped-DA return. This reuses initial terminal pools, not a continuous
long-term axon. Converted DA includes baseline chemistry in those windows,
not just released ligands. The no-dose control still pays for release
attempts. Background and maintenance do not require extra phasic packets.

An illustrative age index `clip(start+rate*elapsed_days)` limits NADPH
replenishment and ATP-dependent proteostasis. Work, energy deficits,
residual calcium and mitochondrial damage increase oxidative pressure.
Repair reduces current load and mitochondrial damage but never subtracts
cumulative hits. A stochastic pruning hazard increases with load,
deficit and age times ROS; losses are permanent. See [synaptic
bioenergetics and aging](https://pmc.ncbi.nlm.nih.gov/articles/PMC12550727/).
This is a stress test, **not chronological aging**. Local hits integrate
`0.14*ROS*(1+load)` per zone-hour. The combined proxy treats them as
commensurate with bouton quinone/DOPAL adducts, an uncalibrated
assumption. Report both separately and keep a presynaptic-only ratio.
Reduced spending during energy failure is not increased efficiency.
The cost window excludes most somatic, glial and long-term axonal work,
and is not an organismal lifetime budget.

## Synaptic memory

`#memory` is a follow-up to [synapse targeting](#synapse-targeting). It
tests three different claims: (1) a pathway can damp a background signal,
(2) the *recent local history* helps distinguish the new signal, and
(3) the distinction survives as a change in synaptic strength. None
implies the next. All rate constants, copy numbers, gains, lifetime
distributions and costs below are hypotheses unless indicated otherwise.
This is a reduced D1 spine experiment, not an in vivo fit or a 24-hour
simulation of all four cells, their inputs or their energy supplies.

### From receptor binding to a local signal

Four glial-channel spines each have 60 D1 sites. For the 0-100 ms
particle window use the same finite field, background competition,
ligand rebinding, DAT and source randomization as in Targeting. For each
site integrate all occupied intervals, regardless of ligand origin, into
10 ms bins (5 ms sensitivity). Outside that window extend the same site
back to -4 s from its actual state at 0 and forward to +2 s from its
state at 100 ms. Use exponential bath binding and unbinding waits with
rates `kon*bath` and `kon*Kd`. The stationary two-state process is
reversible. At 100 ms residual ligands can dissociate, but the subsequent
free ligand bath is clamped: there is no further particle re-entry.

The same five-input calcium replay from `spine-assay.js` feeds every
location, starting 400 ms before release by default. The local and
generated-anatomy editions can have different calcium. Denote normalized
calcium `x=Ca/(0.08+Ca)` and filter it twice at 4/s for the priming
signal `z`. Calcium dependence and a narrow eligibility window are
motivated by [Yagishita et al.](https://doi.org/10.1126/science.1255514)
and [Urakubo et al.](https://doi.org/10.1371/journal.pcbi.1008078);
neither supplies the 24 h transfer function below.

`memory-pathways.js` starts all sites at the same mean-bath operating
point (2,000 s numerical warm-up), then runs the stochastic histories.
No subtraction, spike time, target, or true pre-pulse snapshot enters
the biochemical equations. For mean occupied count `B`, D1 fractions
cycle between available `U`, GRK-phosphorylated `P`, arrestin-bound `A`
and internal `I` with `U=1-P-A-I`. Default fluxes per second:

```
U -> P : 1.4 * B/60 * U       P -> U : 0.25 P
P -> A : 0.6 P                A -> P : 0.1 A
A -> I : 0.025 A              I -> U : 0.004 I
G = B (U + 0.5 P + endosome I)
```

This changes **coupling**, not the physical binding surface. Keeping
the surface replay fixed isolates transduction and neglects feedback
from internalization to diffusion and occupancy. See [D1 phosphorylation
and arrestin](https://pmc.ncbi.nlm.nih.gov/articles/PMC10095280/) and
[D1 recycling](https://doi.org/10.1002/syn.20296). Endocytosis need not
simply turn off signaling ([Kotowski et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3417347/));
`endosome` tests residual coupling, not an endosomal ligand simulation.

### Two cAMP domains and the phosphorylation cycle

Two equal 0.04 um^3 domains per spine have sources and first-order sinks
(uM/s and /s respectively). Symbols AC and PDE below are activity
multipliers, normally one. `H(v)=v^2/(1+v^2)`.

```
a = AC5 (0.12 + 1.2 G)          b = 32 AC1 z G
local source = 1.65 a + b       slow source = 0.35 a
d10 = 3.5 PDE10A                d4 = 3 PDE4 (1 + feedback f)
local sink = d10 + d4           slow sink = 0.16 d10 + 0.12 d4
df/dt = 2 PDE4 H(slow/0.48) (1-f) - 0.7 f
```

Use an implicit linear sink per time step. The pooled control combines
the volumes and sums their sources and loss capacities. Neck exchange
mixes each domain towards the four-spine mean by `1-exp(-neck*dt)`,
conserving the sum; this is an effective shared shaft, not resolved
intracellular diffusion. Slow cAMP activates the delayed PDE4 brake
through a kinase proxy; zero feedback also removes its cycling cost.
This is a candidate negative feedback mechanism, **not** a literal
subtractor. Evidence for distinct striatal PDE functions comes from
[Mota et al.](https://doi.org/10.1111/bph.15664) and for tethering from
[Russwurm et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4424333/).
The [anchored PDE4 feedback motif](https://doi.org/10.1038/sj.emboj.7601113)
is transferred from a different preparation.

Local catalytic activity follows `H(local/0.48)` with 80 ms rise and
220 ms fall. Mix anchored fraction `AKAP` locally and the remainder
with the four-spine mean to give `K`. Zero anchoring is an intentionally
extreme common signal; it is not a prediction about an AKAP knockout.
See [Blackwell and colleagues' striatal model](https://doi.org/10.1371/journal.pcbi.1002383).
The downstream reduction uses fractional states and default rates:

```
PKA = K/(1+2 T75)                  PP1 = 1/(1+8 T34)
PP2B = scaleB (0.45 + 2 x)         PP2A = 0.13 scaleA (1+4 K+2 x)
dT34/dt = 3 PKA (1-T34) - PP2B T34
dT75/dt = 0.13 (1-T75) - PP2A T75
dCaMK/dt = 8 x (1-CaMK) - 1.6 PP1 CaMK
dS831/dt = 3 CaMK (1-S831) - 1.2 PP1 S831
dS845/dt = 5 PKA (1-S845) - (PP1+PP2B) S845
dtag/dt = 12 x CaMK (1-tag)
write = integral z S831 S845 PKA dt
```

`darpp` multiplies both Thr rates. Disabling DARPP removes **both**
Thr34 inhibition of PP1 and Thr75 inhibition of PKA. Holding its
phosphorylation at rest instead retains both basal effects. These
interventions need not agree. The Thr75 source represents Cdk5; see
[striatal signaling review](https://pmc.ncbi.nlm.nih.gov/articles/PMC4120139/).
`z` is calcium priming even when AC1 catalytic gain is zero.

The fixed-state controls equilibrate first and freeze only the chosen
D1 fractions, PDE4 feedback state or DARPP phosphosites, retaining
their resting cycle costs. Other reactions still respond. A separate
history control uniformly permutes the four entire pre-pulse receptor
histories within each decision, leaving post-pulse binding, calcium,
labels and capture random numbers intact. It breaks temporal continuity
at zero, so is a counterfactual diagnostic, not a proposed physiology.
It tests the usefulness of matching prior state to the right spine, not
whether all integration is dispensable.

### Finite persistence and observables

Explicit signaling ends at +2 s. Thereafter use sampled event times,
not a millisecond cable run. Each of 40 candidate slots per spine has
induction probability `q=1-exp(-gain*write)`, gain 60. Independently
draw an early AMPA assignment with probability q (1,200 s mean life)
and a soluble product with probability `q*translation`. Synthesis wait
has mean 90 s; free product expires after 1,800 s on average. The
capture hazard `tag(t)/120` decays with the tag's 2,400 s time constant;
invert its integrated hazard from the synthesis time and compete with
expiration. Require `made = soluble + scaffold + lost` at every age.
Each surviving scaffold can recruit one AMPA equivalent and one actin
unit after mean 180 and 600 s waits. After scaffold loss the recruited
units depart after mean 600 and 1,800 s respectively. Early and recruited
AMPA on the same slot count only once for strength. The cost counts
the attempted trafficking of both. Waits are exponential.

Reference scaffold life is 7,200 s as in the earlier capture model.
The optional long-lived fraction draws a different mean life (default
48 h for that fraction). This is a **sensitivity test**, not evidence
that one pulse creates these products or that their identity persists
for days. Protein lifetimes alone do not establish memory lifetimes.
No replay, other learning, local competition for shared proteins, sleep,
pruning or homeostatic scaling is simulated. The same event history
is sampled at 1,800, 14,400 and 86,400 s after DA.

Each spine starts with 32 constitutive AMPA equivalents and 40 actin
units. Add stationary half-occupied background pools of 16 and 20
independent sites, respectively, with correlation times 900 and 3,600 s.
These assumed fluctuations avoid decoding infinitesimal residuals after
exponential decay. Split 100 AMPA equivalents into the existing 60/40
GluA pools, partition unbound receptors 1:2 surface/recycling and use
`SpineDynamics.apply` on a 0.55 um head, 0.15 um neck and 100 MOhm
reference resistance. For anchored AMPA `N` and actin units `F`:

```
g = N / 40
head = 0.55 (1 + 0.9 (F/100 - 0.5))
R = 100 / (1 + 0.65 (F/100 - 0.5))^2
strength = 1.1 g / (1 + 0.001 R g)
```

Strength represents relative current through a 1 nS reference synapse
in series with the neck, not a somatic voltage or behavioral outcome.
For each measure separately encode the largest of four values or a tie.
Compare with D1 dwell over 100 ms, ideal change from the true initial
count, PKA area over 0-500 ms and write. Neither early benchmark trains
or drives the late observer. Use the targeting estimator below with a
single five-symbol lane: subtract mean MI of 199 shuffled label sets
from full-sample categorical MI. Accuracy, confusion and smoothed
predictive log bits use the held-out half only. These quantities are
different; this is not the MI of an unrestricted continuous response.

### Memory resource ledger

- DA released is the imposed, funded packet. DA converted is net entry
  into DOPAL, DOPAC, irreversible adducts and exported products over
  one second: `units*(DOPAL-0.5+DOPAC+dD+dQ+exported)`. This includes
  baseline flux, not just pulse molecules. It excludes reversible redox
  intermediates, unreturned escape and DA still available for reuse.
  TH changes endogenous synthesis, not packet size. Report synthesis
  separately. Default accounting returns escaped DA at 100 ms; local
  only is a separate assumption. Hits are `units*(dD+dQ)` in this same
  presynaptic window, not all cellular damage, death or toxicity risk.
- Six seconds across four spines: charge one ATP per cAMP synthesized
  and forward phosphorylation event. Scale by 60 D1 sites, 12 PDE4,
  80 DARPP, 60 CaMK and 60 GluA substrate equivalents per spine.
  G protein activation costs `6 G` GTP/s. Internalization and recycling
  respectively cost 8 and 5 ATP plus 2 and 1 GTP per receptor. These
  stoichiometries and pool sizes are illustrative. No refund for
  dephosphorylation or hydrolysis.
- Active costs add the one-second bouton ATP ledger, 12 ATP + 1 GTP per
  induced AMPA move, 4 ATP per actin change, 20 ATP per lost product
  and 300 residues per newly translated product. Count one ATP to AMP
  and two GTP per residue, or four high-energy equivalents
  ([translation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7147887/);
  [synaptic energy estimates](https://doi.org/10.1152/jn.00092.2019)).
  Active is not baseline-subtracted.
- Gross costs additionally extrapolate the mean-bath resting flux from
  +2 s to each endpoint. Charge constitutive protein replacement at
  `ln(2)/(72 h)` for `140000 + 16000 darpp + 12000 AKAP + 8000 split
  + 12000 GRK + 9000 arrestin` residue equivalents per spine over the
  full interval starting at -4 s, plus 300 residues for each long-lived
  scaffold over its actual residence. The assumed half-life is motivated
  by [cultured synaptic proteins](https://pmc.ncbi.nlm.nih.gov/articles/PMC3642143/).
  Costs do not feed back on resource supply. The warm-up sets initial
  conditions, not extra elapsed time. Stationary background exchange
  noise is not separately billed as trafficking. No full-day axon, soma,
  glial, ATP resynthesis, transcription or downstream damage budget.
- Ratios divide corrected bits by **mean cost per decision**, never by
  a favorable selected trial. Report ATP molecules, GTP and high-energy
  equivalents separately; `equivalents = ATP + GTP + translated residues`
  includes the second phosphate cost of ATP to AMP. Per-release values
  are undefined without a pulse. Charging a day of maintenance to one
  decision is a deliberately expensive boundary, not a marginal cost
  of learning continuously.

## Synapse targeting

`#targeting` is a separate stochastic, open-boundary experiment. It asks
if a local observer can recover one of four addresses from receptor
signaling, not how a dopamine neuron selects that address in the first
place. All four spines are assumed equally eligible. There is no
target-specific glutamate signal. In linked mode only the source opposite
the chosen spine releases. Unlinked mode picks the source independently.
This measures spatial routing under a favorable addressing assumption,
not information about reward or demonstrated reinforcement in vivo.

### Geometry and encounters

`target-field.js` uses a rectangular lattice of 41 x 17 x 15 voxels, each
100 nm on a side. The wide control adds five cells on every outer face.
A shaft, spines with necks and heads, an axon and four swellings exclude
volume. The centers are spaced 1 um apart by default. **Spine spacing**
(under Particles, sites & controls) widens the lattice to 1.1, 1.7, 1.8 or 3.1 um,
which is 1 / (spines per um of dendrite) rounded to the 100 nm grid:
0.892 (MICrONS mouse visual cortex) and 0.601 (H01 human temporal
cortex), mean of 12 cells each, and 0.546 and 0.321 when protrusions cut
by the counting box are left out. These are counts by
spine-neck-tortuosity on cortical cells of unchecked type, with 95%
intervals 0.65-1.17 and 0.39-0.80; they are not striatal MSN densities,
and evenly spaced spines in a row are an assumption. Receptors per spine
and the total DAT count stay fixed, so DAT per um of axon falls as the
spacing grows. At 2,048 decisions with glial channels and other defaults,
off-target bindings per decision fall from 0.29 (1.0 um) to 0.23, 0.086,
0.075 and 0.013, while decoder accuracy stays at 0.34 (0.335-0.345;
chance 0.25): with about one target binding per decision, too few
molecules bind for the decoder to use the cleaner field. Optional astrocytic sheets
and perforated fingers restrict paths without moving the sites. These
fixed barriers have no glial metabolism. The depth slider shows an actual
slice. The walk viewer connects XY locations at *all* depths; it can
therefore appear to cross a solid present in one slice. A molecule leaving
the box has **escaped the local domain**, not necessarily been taken up.
There is no re-entry, infinite-tissue prediction or continuum limit claim.

Each particle starts at its own emission time sampled by inverse CDF
from the fresh high-Ca `#waveforms` profile. All doses are integer
counts. The 0.6 ms switching and 2.6 ms fixed pores are aligned by mean
emission time and normalized to the same count. These are prescribed
shapes, not the old 160-event mean. Indexing random streams by decision
and molecule shares emission quantiles and walk variates across arms.
Clocks, target order, ambient binding, prior observations, random
addressing, decoder ties and shuffled labels have separate streams.

Simulate a continuous-time lattice reaction/diffusion process. With
spacing h in um, each direction has jump intensity D/h^2 per second,
default D=310 um^2/s. A solid reflects that proposal. For each receptor
or transporter copy j in the voxel add `kon_j * 0.0016605 / h^3` per
second, using `kon` in /uM/s. Fluid voxels already represent accessible
volume; do **not** divide again by the radial model's extracellular
volume fraction. Draw exponential waiting times and sample competing
events in proportion to their intensities. Paths advance independently
until a reaction proposal, then a priority queue resolves all such
proposals and unbinding events in time order. Busy-site proposals are
null events. Pulse molecules pause while bound, resume in the same
voxel on dissociation and can bind repeatedly. End at 100 ms and
require both integer equalities:

```
dose = free + bound + captured + escaped
pulse binding events = unbinding events + bound
```

This is a finite-resolution encounter model, not molecular dynamics.
Changing h would change the physical interpretation of a reactive patch.
The 100 nm offset and five-patch controls test sensitivity to placement;
they are not grid convergence tests.

### Sites and noise

The mixed sensor array uses 32 D1, 12 D2, 4 D3, 4 D4 and 8 D5 copies
per spine. Pure D1 or D2 controls retain 60 total sites. Use the
[pulse timing](#equal-dose-pulse-timing) kinetic constants and gains.
All copies are discrete and can each hold one ligand. Diffuse receptors
occupy exposed head-adjacent voxels. Aligned copies face the pore,
one grid interval from emission. Alternative layouts move the cluster
100 nm laterally, spread it across five neighboring voxels, or displace
it to a side face. Clusters are effective capture volumes, not a claim
that a specified number of receptors physically fit in one patch.

The 10.2 nM background is a separate reservoir. Each empty receptor can
bind from the bath at `kon * bath` and all ligands dissociate at
`kon * Kd`. Initial ambient occupancy is Bernoulli with probability
`bath / (bath + Kd)`. Ambient unbinding returns to the reservoir. These
molecules compete, contribute to signaling and are **not** credited
as released DA or DAT flux. Changing bath also changes mean occupancy,
not just its variance.

DAT copies are distributed across accessible axon and bouton surfaces,
or moved onto axonal regions between the heads at the **same count**.
Doubling is a separate comparison. Each available transporter captures
a particle irreversibly, then remains unavailable for an exponential
cycle. The reference effective association constant is 1 /uM/s; recovery
is 1.5/s, motivated by [rotating disk measurements](https://pubmed.ncbi.nlm.nih.gov/8185677/).
The association and turnover controls are sensitivities, not fitted
values at individual boutons. Uptake is charged on capture, not when
the transporter has recovered. The absorbing boundary competes with
uptake; a negligible local DAT effect need not imply negligible
clearance at tissue scale.

### What the observer sees

For each spine integrate Gs-like `D1 + 0.75 D5` and Gi-like
`D2 + 0.7 D3 + 0.6 D4` occupied-site counts over 100 ms. Optional
heteromer attenuation subtracts a fraction of the overlap time
from both lanes of each co-located D1/D2 pair. Pairing is one-to-one,
off by default and does not alter binding. The mixed array is a
hypothetical sensor, **not** an assertion of D1-D5 coexpression or
native D1-D2 heteromers in a typical adult MSN.

The level observer uses the integrals. The change observer subtracts
100 ms times the pre-pulse occupied-site signal. It has an ideal local
reference, not a pulse-molecule label. For a reference L seconds old,
draw the prior occupancy of each site conditional on its actual state
b at t=0. The stationary two-state chain is reversible, so the probability
is `rest + (b-rest) exp[-L kon (bath+Kd)]`. This changes the readout
without changing a single molecular trajectory. It does not implement
a physical memory circuit or price the ATP to remember the baseline.
Four-repeat pooling averages four independent responses to the same
address before decoding, with fresh initial states and four full costs;
it is not a four-pulse train in one continuous cell.

For each pathway use the index of its largest integrated response,
with an additional symbol for no unique winner. The pair R has at most
25 states. This lossy, label-independent readout is defined before any
training. Balance and independently shuffle the four target labels T in
both halves. Compute the empirical mutual information in bits on the
full categorical sample:

```
rawBits = sum p(t,r) log2[p(t,r) / (p(t) p(r))]
bits    = rawBits - mean(rawBits after 199 random target permutations)
```

The correction estimates finite-sample bias under independence. It is
not an unbiased estimator for every alternative. Preserve negative
estimates near zero. The permutation tail uses `(1 + exceedances)/200`
without multiple-test correction. Maximum true information is 2 bits.
Independently fit a categorical lookup table on the first half. Decode
the other half by the most frequent training target for R, randomizing
ties, with 25% chance accuracy. `logBits` is test mean
`log2(4 (n_train(t,r)+1)/(n_train(r)+4))`, a smoothed predictive log
score relative to uniform. A poor decoder can score below zero. The
matrix contains only held-out decisions. Neither readout measures
the full continuous response information or retained AMPA.

### Cost boundaries

Debit the actual pulse count from an independently initialized regime-1
bouton. Replay one AP and 1 s of the existing 5 ms-step mixed terminal
chemistry, returning local DAT captures in their 5 ms bins. Sum ATP spent
and expected irreversible DOPAL + quinone protein adducts in molecule
equivalents. Check carbon, ATP and redox balances. A second scenario
returns **all escaped molecules** to the same terminal at 100 ms as
an extra uptake charge. Neither scenario assumes that receptor-bound
molecules have already returned. Divide bias-corrected bits by the
mean released count, gross ATP or expected hits per decision, not by
individual random hit counts. No DA gives an undefined per-DA ratio.
The scenarios do not include costs of the rest of the cell, receptor
or DAT production, the decoder, or full inventory restoration. The
short local-cost window can favor large pulses simply because little
of the escaped DA returns. Always inspect the alternate budget.

Evidence motivating these tests includes [receptor puncta near DA
varicosities](https://doi.org/10.1126/sciadv.aei0203), [DAT
nanodomains](https://www.cell.com/cell-reports/fulltext/S2211-1247(22)01272-4),
[spatially heterogeneous uptake](https://pmc.ncbi.nlm.nih.gov/articles/PMC5804147/)
and [evidence against adult D1/D2 heteromers](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492915/).
They do not establish the assumed dimensions, site numbers, glial
boundaries, paired gain or decoder.

## Equal-dose pulse timing

`#waveforms` sends the **time course**, not the aggregate packet, from
the pore solver into a new single-source diffusion and receptor assay.
It does not retroactively change the older aggregate-packet assays. The
question is whether a fast release peak survives transport and receptor
integration as a preferential effect on a recently active spine.

### Source and clocks

Regenerate the 640 s seed-187 mobilization experiment with a switching
pore (0.6 ms total opening) or fixed affinity (2.6 ms). Both have three
openings and two 0.2 ms gaps. Reconstruct each of the final 160 events
per arm from its own DA, water volume, pH, salt and residual Ca. Integrate
the piecewise constant pore flux onto a shared 5 microsecond grid before
averaging. Normalize each arm's cumulative emission to one, then multiply
by the requested count. This is the **peak of a mean waveform**, not the
mean of event peaks. Fresh mode uses one initial 8,000-DA vesicle at
Ca index 6 instead. Normalization is an imposed extracellular challenge,
not a claim that a vesicle can supply an arbitrary dose. No DA is added
to the underlying terminal.

By default both openings begin together. The alignment control delays
the earlier waveform until their release-weighted mean times coincide;
integrating the shifted cumulative curve preserves fractional-bin timing
and total DA. Repeated pulses use the same normalized waveform every
33 ms, not a new depleting store. The two source trains have similar but
not identical mean expenditure per event (`parentATP`). The replay
measures `datATP = 2/3 * datDA` for the modeled uptake component only;
do not add it to parent expenditure or interpret either as a new
whole-cell energy budget. Reuptake does not alter a prescribed waveform.

### Radial transport

Use an isotropic 3D point source with radial shell boundaries `r_i=i dr`
and `dr=0.1 um`. Each shell holds a count q; excess concentration in uM
is `0.0016605 q/(0.21 V)` for geometric shell volume V in um^3. Release
enters the innermost shell incrementally. Diffusion moves equal and
opposite counts across each face at `D A (q_i/V_i - q_j/V_j)/dr`,
`D=310 um^2/s`, face area A. Implicit tridiagonal diffusion uses zero
flux at the origin and zero **excess** a half cell beyond the last
center (60 um). The external loss is a separate sink. This is not a
cleft reconstruction, a periodic array, or a multi-terminal DAT map.

Let B=0.0102 uM denote tonic DA and x the shell's transient excess.
With Km=0.2 uM and Vmax=4.5 uM/s times the DAT setting, the excess
uptake rate is `J(B+x)-J(B) = Vmax Km x/[(Km+B)(Km+B+x)]`.
Freeze the concentration-dependent rate coefficient k after diffusion,
then remove `q k dt/(1+k dt)`. The linear control uses k at x=0; DAT
off removes nothing. Only uptake above tonic enters the DA ledger.
`blockedDA` sums the instantaneous shortfall relative to that tangent
on the **same** evolving field, not a between-run flux difference.
`datPeak` is the peak local Michaelis fraction including bath in the
saturable model. It is not occupancy of a finite number of transporters.
`outside2` and `outside8` are maximum counts concurrently outside those
radii; `farDAT` is cumulative uptake at or beyond 8 um. None counts
unique first crossings. At 1.6 s require injected = DAT + outer loss +
field remainder. Probes are passive, not irreversible sinks.

Use 5 us bins for 10 ms after each pulse, then 25 us to 40 ms, 125 us
to 120 ms and 1 ms thereafter. Refinement halves these bins, pore
substeps and shell width. Field concentrations are sampled on each
probe face by averaging adjacent shell concentrations. Occupancy sees
every implicit bin, not the decimated display trace. Trace CSV retains
all bins in the first 6 ms of each pulse, subsamples later field values,
and includes cumulative injected and removed counts. Blank intracellular
columns between whole milliseconds are not zeros.

### Binding and coincidence

At 0.6, 2, 4 and 8 um, integrate independent receptors against
`C=B+x` by the exact constant-bin solution for
`db/dt = kon [C(1-b)-Kd b]`. Start at bath equilibrium. Record peak
excess occupancy, its latency, integrated excess, and effective width
(area/peak, truncated at 1.6 s, **not** a dissociation time). The rate
control multiplies both on and off rates without changing Kd.

| Sensor | Kd (uM) | kon (uM^-1 s^-1) | Isolated response |
|---|---:|---:|---|
| D1 | 1.5 | 10 | D1-like, gain 1 |
| D2 | 0.020 | 25 | D2-like, gain 1 |
| D3 | 0.020 | 15 | D2-like, gain 0.70 |
| D4 | 0.095 | 15 | D2-like, gain 0.60 |
| D5 | 0.075 | 10 | D1-like, gain 0.75 |

D1/D2 reuse the earlier field assumptions. D3-D5 use the live model's
half-activation scales as illustrative Kd proxies, not measured binding
rates. The five pathways are alternative isolated sensors on the same
calcium trace, not five coexpressed receptors or a fitted heteromer model.
The inhibitory branch uses the D2-like A2A background. Only the D1
readout has the persistent tag/capture model.

Integrate mean occupancy analytically inside each millisecond. Replay
the same simulated NMDA calcium trajectory from five 20 ms-spaced
glutamate pulses at every tagged site. Positive delay puts glutamate
before the first nominal DA onset. The near untagged copy has no
glutamate, and the three distant copies can have a common time offset.
The local cascade runs at 1 ms from -1.2 to +4.8 s after a 10 s tonic
pre-equilibration. After 1.6 s continue occupancy decay at the tonic
concentration. Subtract an otherwise identical tonic-only DA replay at
each tag time. cAMP, PKA and DARPP-32 Thr34 summary values are signed
time integrals of these differences. The target trace also includes
Thr75, calcium and AC1. Average the product of AC1 excess, D1 excess
and PKA gate over each 10 ms trafficking bin, rather than sampling one
edge. AMPA follows the existing 10 and 30 minute washout and capture
ledger.

`S30 = target - max(untagged, neighbor2, neighbor4, neighbor8)` uses
tonic-subtracted AMPA percentage points. `specificity = S30/target`
when target is positive and non-negligible. A larger absolute contrast
can coexist with **less** fractional selectivity. Neither is Shannon
information, and this deterministic assay does not establish whether
an individual synapse can discriminate two noisy pulses.

Relevant constraints: [Rice & Cragg, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2879278/)
distinguish near-source diffusion from uptake effects on DA lifetime;
[Hunger et al., 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7117896/)
show why rapid equilibrium is not guaranteed for D1/D2;
[Yagishita et al., 2014](https://doi.org/10.1126/science.1255514)
report timing-dependent spine enlargement. These motivate controls,
not quantitative calibration of the simulated waveform or S30.

## Stimulus-dependent mobilization

`#pores` is a separate challenge built on the individual-vesicle model
below, not a change to live synapses. It asks if a buffered store can
release rapidly as a pore opens. This is a **hypothesis test in a
simulation**, not a measurement of the composition of a striatal vesicle.

### Evidence and counterexamples

* [Staal, Mosharov & Sulzer](https://doi.org/10.1038/nn1205) observed
  single and multiple flickers in cultured rat dopamine neurons. They
  reported about 25-30% release per flicker, **not** a general constant
  to impose on each opening. No pore traces here were fitted to that study.
* [VNUT experiments](https://doi.org/10.1073/pnas.1600690113) link
  vesicular ATP and quantal catecholamine size in chromaffin cells.
  [Acidic solution experiments](https://doi.org/10.1021/acs.analchem.7b02494)
  support electrostatic and aromatic interactions. Neither measures the
  proposed switch. [Ion-exchange experiments](https://doi.org/10.1111/j.1748-1716.1988.tb08333.x)
  offer an alternative interpretation to an immobilized ATP complex.
* [Bovine adrenal chromogranins](https://doi.org/10.1016/S0021-9258%2819%2950695-0)
  bound norepinephrine saturably; competing cations displaced it, but
  maximal binding occurred **above** pH 5.5. Therefore the sign of a
  dopamine pH response cannot be assumed from an acidic storage pH.
* [Stimulus-dependent pore behavior](https://www.jneurosci.org/content/25/32/7324)
  in mouse chromaffin cells motivates, but does not calibrate, the dilation
  control. Chromaffin granules are not small dopamine synaptic vesicles.
  The polyP arm is a speculative **inorganic polyphosphate** site model,
  not diadenosine polyphosphate and not evidence of polyP in this lumen.

### Matched chemical assumptions

Use the same 40 nm reference volume, osmotic response, VMAT2, pH buffer,
voltage, damage and age model as Individual vesicles. The separate Pores
reference uses explicit reversible binding kinetics, not the older
single relaxation time. Start with 8,000 DA and 10,000 effective sites.
All classes bind the **same** free pool, not independent copies of DA.
The mixed condition splits the sites equally; pure conditions assign
all sites to one class. Capacities are effective ligand equivalents,
not counts of entire protein or ATP molecules. These parameters are
illustrative and chosen to distinguish testable behaviors:

| Site class | Resting dissociation time (ms) | pH exponent a | Competition scale C (mM) |
|---|---:|---:|---:|
| ATP | 0.15 | 0.65 | 90 |
| Inorganic polyphosphate | 0.60 | 0.30 | 30 |
| Luminal protein | 1.50 | 1.00 | 60 |

All have matched resting `K0 = 80 exp(-20/26.7)` mM, except the
permanently weak comparator at 5 times K0. Define `u=max(0,pH-5.5)/1.7`,
`s` as extra monovalent salt in mM, `g` the screening control and
`F` the protein Kd multiplier over pH 5.5 to 7.2. Each apparent affinity is

```
Kd_i = K0 F^(a_i u) exp[(20/26.7) g (1 - sqrt(50/(50+s)))] (1+g s/C_i)
```

The exponential is phenomenological charge shielding; the last term is
cation competition. The default switch uses `F=10, g=1`, fixed uses
`F=1, g=0`. Opposite pH uses `1/F` and keeps screening. The pH effect
is an apparent site response, not an inference that dopamine becomes
predominantly neutral. No species ranking is experimentally calibrated.

Let f and B_i be free and bound DA counts and `c=f*0.0495519/v` free mM.
Between events solve `q=f+sum N_i*c/(Kd_i+c)` at the current pH, salt
and relative volume v. At pore opening initialize from that equilibrium.
Within the event use

```
kon_i  = 1/(K0 * tau_i * kinetics)
koff_i = kon_i * Kd_i
dB_i/dt = kon_i * c * (N_i-B_i) - koff_i * B_i
```

After each escape substep, solve these equations by backward Euler with
a shared free pool. For step h, put `d_i=1+h*koff_i`, `b_i=B_i/d_i`.
Then `B_i(new)=b_i+(N_i-b_i)*f/(K_i+f)`, with
`K_i=v*d_i/(0.0495519*h*kon_i)`. A monotone scalar solve enforces
`q_remaining=f+sum B_i(new)`; verify the residual each time. Binding
continues through closed gaps without DA escape. After the final closure
the coarse terminal solver assumes equilibrium at the changed pH and salt,
not an instant return to resting Kd. This approximation is least reliable
at unusually slow exchange. Binding sites remain luminal; no ATP
co-release, protein loss, buffer synthesis, protonation microstates or
ATP hydrolysis by binding sites are modeled.

### Pore geometry and exchange

Split `openMs` equally over the selected number of openings in one
scheduled event at one vesicle. Default: three 0.2 ms openings and two
0.2 ms closed gaps (1 ms elapsed). The pore radius relative to the
initial radius during openings is
`r=1+dilation*Ca/(4+Ca)*(1-exp(-tOpen/0.1))`, where tOpen in ms excludes
gaps and Ca is the bouton's **pre-event residual** calcium index. It rises
by 5 for an action potential and decays with a 60 ms time constant. This
is not a measured nanodomain concentration. The silent and high previews
use Ca=0 and 6. Low/high train summaries split events at index 2, not by
different stimulation protocols. Setting dilation to zero removes that
coupling. Holding the open clock through flickers matches the integrated
aperture of a continuous control to substep precision. During gaps r=0.

For a substep h in ms, let `E=h*r^2` at midpoint radius. Remove
`f*(1-exp(-1.6 E/v))` from free DA, relax pH toward 7.2 with fraction
`1-exp(-E/0.4)` and extra salt toward 100 mM with fraction
`1-exp(-E/(ionMs*v))`. The fast H+ exchange endpoint uses the parent's
neutral reference, not an exact extracellular pH measurement. Ion entry
time defaults to 0.3 ms. Use the same vent and capacitor discharge ledgers
as Individual vesicles. Added salt is counted in charge-balanced pairs,
not counted again as net membrane current. The background 50 mM in the
shielding term is held fixed. The excess pool dilutes with water and
clears exponentially after closure (default 200 ms), costing an assumed
1/3 ATP per cleared pair. Retirement discards remaining pairs. All arms
exchange ions and incur the clearance cost, including controls with no
affinity response. Salt is an effective extracellular tracer, not a
closed bath or an explicit Na/K/Cl transport model. It does not feed
the osmotic volume target. No extra ATP is assigned to pore mechanics.

### Clocks and outputs

The pore integrator uses steps no longer than 5 microseconds. Peak is
the largest substep-average efflux (DA/ms), not amperometric current.
The first 0.2 ms **includes closed time**. `meanPeak` averages event
peaks, not the peak of an averaged trace. The 10 ms conditioning grid
and separate spatial probe each receive **one aggregate packet** per
event; receptor and S30 calculations do not resolve microsecond timing.
One multi-flicker event counts as one use for vesicle wear. No other
metabolic reaction runs on the substep clock. S30 cannot demonstrate
that a sharper waveform improves plasticity at matched packet size.

Each arm has an independent 16 s silent copy starting from its initial
state; `restLeak` and `restATP` are totals there, not a post-burst
measurement. The active arm starts fresh. Window values and exported
event starts cover the final 64 s (160 events); `hits`, `totalATP`,
`pumpATP`, `ionATP` and `releasedDA` cover all conditioning. `firstPacketDA`
is the low-Ca initial preview. The probe is not included in those ledgers.
Condition, event and trace CSVs distinguish total open and elapsed time;
traces record one substep per row. Between-arm comparisons are model
sensitivities, not measurements of biological efficacy.

## Individual vesicles

`#lumens` uses the same eight high-duty boutons and matched D1 probe as
the storage sweep below. Instead of dividing one pool by twelve, it
tracks twelve separate vesicle slots in each bouton. They share that
bouton's cytosol, DAT return, synthesis, injury and ATP. This is a
hybrid model: vesicle identity, copy counts and fusion events are
discrete; molecular amounts and fluxes are continuous expectations.
It does not change live release or older experiments.

### Evidence and extrapolation

* [Pothos et al., 1998](https://doi.org/10.1523/JNEUROSCI.18-11-04106.1998)
  reported small vesicles and fast dopamine quanta in cultured midbrain
  axonal varicosities. [Staal et al., 2004](https://doi.org/10.1038/nn1205)
  found single and repeated flickers releasing about 25-30% per flicker
  in cultured rat dopamine neurons. This motivates a partial mode, not
  the claim that every vesicle has a 0.2 ms pore or a fixed release fraction.
* [ATP-catecholamine osmometry](https://doi.org/10.1016/S0021-9258%2819%2983835-8)
  and [granule mobility measurements](https://doi.org/10.1016/0167-4889%2882%2990025-8)
  motivate labile interactions with luminal anions. Strong nonideality
  does not establish discrete binding sites. [VMAT-dependent changes
  in volume](https://www.jneurosci.org/content/20/14/5276) were observed
  in PC12 dense-core vesicles. These systems are **not** small striatal DA
  vesicles. No particular ATP, protein or polyanion abundance is inferred.
* [Dopamine transport stoichiometry](https://doi.org/10.1021/bi00526a016)
  supports the two-proton, one-cation driving-force relation in chromaffin
  ghosts. [Single-vesicle measurements](https://doi.org/10.1126/science.aad8142)
  show separable pH and voltage responses in other synaptic vesicle types.
  Copy counts, buffer strength, conductances, water response, turnover,
  binding and voltage parameters here are sensitivity assumptions.

### Free cargo and volume

Let q be total molecules, f free molecules, N effective anionic sites,
v water volume relative to a sphere of inner diameter 40 nm and
`c = 0.0495519 f/v` free mM. At rest solve
`q = f + N*f/(K+f)`, with `K = v*Kd*exp(-attraction/26.7)/0.0495519`
in molecules. Attraction is the magnitude in mV of a local negative
binding-site potential for a monovalent cation; it is not transmembrane
voltage. Default N = 10,000, Kd = 80 mM, attraction = 20 mV. A fixed
number of sites dilutes on expansion. Occupied sites do not remove cargo
from the DA budget. A zero-site arm makes all DA free.

Use `1 + min(1.5, compliance*c/300)` as a phenomenological osmotic
volume target (default compliance 0.6, time constant 250 ms). Only free
DA contributes to this excess osmotic load. Solve water and binding
self-consistently at initialization. Volume changes affect concentration,
membrane area, capacitance and pore clearance, but never create DA. No
explicit solvent reservoir, tension, membrane supply or osmotic work is
modeled. Between steps passive DA loss is exponential with hazard
`kout * permeability * (1+wear) * v^(2/3)/v` applied to f only. This
corresponds to flux proportional to surface area times free concentration.
It does not resolve neutral versus protonated permeation or reverse flux.

### Fusion, age and identity

The instantaneous preview calculates a hypothetical opening at the
specified starting inventory **before** conditioning, not the mean event
in a run. For a brief opening freeze volume, remove free DA with hazard
`1.6/v` per ms, then relax free cargo toward the new binding equilibrium
with time constant `exchangeMs` (default 0.5 ms). Use substeps of at most
0.01 ms. At 0.2 ms, a rigid unbound vesicle releases 27.4% by construction.
Remaining DA re-equilibrates between events. A fraction
`1-exp(-poreMs/0.4)` of buffered H+ vents. Complete emptying instead
exports **all** DA and vents all H+; full release of bound DA is an
optimistic limit, not a measured dissociation rate. Both modes short
the capacitor and deliver one extracellular packet per opening. Neither
resolves the extracellular pore waveform, compensatory endocytosis, lost
binding sites or a refractory interval. Slot reuse is immediate.

The seed controls two independent per-bouton pseudorandom sequences for
slot selection and new material. Each scheduled fusion selects one slot
uniformly; the same choices recur across matched arms even if renewal
differs. Each initial vesicle has 0-24 h age, 4-12 VMAT2 copies and one
or two pumps. Wear is `min(1, ageHours/48 + recordedFusions/300)`.
It increases passive DA and proton loss and reduces VMAT2 turnover by
up to 40%. At full wear queue a renewal until 100,000 ATP plus a 100 uM
reserve is available. Return residual DA to cytosol, discharge protons
and voltage, and start the next generation empty, age zero, with new
copy counts. These histories are not claims about the lifetime of a
particular vesicle protein or thresholds in vivo.

### Separate pH and voltage

The proton state h counts buffered excess H+ equivalents; `pH = 7.2 -
h/buffer` with a fixed 420 H+ equivalents per pH unit by default. The
charge state z (elementary charges) gives inside-positive
`psi = z/(0.314*v^(2/3))` mV, using an assumed specific capacitance
of about 1 uF/cm^2. Default starting pH is 5.5, voltage +35 mV.
They are not two labels for the same scalar. At each conditioning step:

1. Evaluate `D = 26.7*ln(10)*(7.2-pH) + psi` mV. Leak up to
   `48*(1+wear)*area*max(0,D/140)` H+/s. Each pump delivers up to
   `900*pump*ATP/(ATP+250)*clamp(1-D/135,0,1)` H+/s, stopping at pH 5.
   Debit pumped H+/2.5 in ATP. This is an effective kinetic stall law.
2. With `dpH = 7.2-pH`, forward uptake stalls at cytosolic threshold
   `T = 1000*c*exp(-2*ln(10)*dpH - psi/26.7)` uM. This uses the
   free, not total, DA gradient. There is no reverse VMAT2. Scale the
   stressed bouton's existing maximum load by VMAT2 copy count relative
   to eight, wear and DOPAL injury. Limit each share by h/2. Solve the
   common post-transport cytosolic concentration C implicitly using
   `C_before-C = sum_i b_i*max(0,C-T_i)/(Km+C)` with capacities b in uM.
   No vesicle gets first claim on the common substrate.
3. Each loaded DA+ takes two H+ out and so transfers one net positive
   charge out. Count +1 per pumped H+, -1 per H+ or DA+ lost, then
   relax charge through a linear counterion shunt (default 8 elementary
   charges/s/mV) by backward Euler. This is an effective current, not a
   chloride inventory. Very low shunt and high leakage can yield extreme
   negative voltages. Treat such settings as out-of-range stress tests;
   the GUI warns when a history sample exceeds 150 mV in magnitude.

Audit q, buffered H+ and signed charge separately for every slot, including
replacement, venting and shunt terms. Cross-check aggregate DA, release,
uptake, pump and renewal costs against the enclosing bouton, continuous
redox and extracellular ledgers. At a fusion the net charge discharged
includes compensating pore current; do not debit vented ions twice.

### Histories and interpretation

The 10 ms train uses the established fixed release opportunities and
isolated-packet uptake kernel. Event records are stamped at the **start**
of the conditioning bin and show pre-event state and post-event cargo
and pH. Renewal returns cargo internally; `outDA` then means zero
extracellular DA. Snapshot exports show t=0 plus 64 evenly spaced times,
not every transient. CSV bouton, slot and generation are one-based.
All-time slot totals persist over replacements; lifetime fields reset
with new material. No probe events enter the exported conditioning history.
`meanDA`, `meanFreeDA`, `meanBoundDA`, `meanFreeMM`, `meanVolume` and
`window*` refer to the final 64 seconds. Concentration is averaged over
slots and time, not computed from ratios of means. `p95SlotLeak` is the
95th percentile of cumulative DA leakage over the 96 slots. Hits denote
expected irreversible quinone plus DOPAL adducts, not functional losses.
`s30PerMATP` uses one fresh D1 challenge and mean measured ATP expenditure
per preceding cycle as in the storage assay, with no initial-load or
refill surcharge. This is not a measure of information in bits.

## Vesicle containment

`#containment` asks how much target-specific transmission is obtained for
the energy and injury incurred by storing DA. It uses the same high-duty
train, bouton size, DAT kernel, oxidative shells, continuous defense model
and D1 challenge as Terminal defenses. It does not sample molecule-level
trajectories. Only this assay substitutes the following vesicle model.

### Experimental anchors versus choices

* [VMAT2 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3727660/):
  exchange two luminal proton equivalents per loaded monoamine. The finite
  gradient here is a dimensionless buffer fraction, not a pH or voltage.
* [Pulido and Ryan, 2021](https://doi.org/10.1126/sciadv.abi9027)
  report resting vesicular proton efflux, a V-ATPase cost and a transporter
  contribution in cultured hippocampal neurons. Their 10 H+ per 3 ATP
  motivates the nominal coupling. Neither a resting ATP fraction nor a
  permeability measurement is transferred to a striatal terminal here.
  The assay lets H+ permeability vary independently of VMAT2 transport
  to isolate their effects, not because they must be independent in vivo.
* [Omiatek et al., 2013](https://doi.org/10.1038/srep01447) measured
  about 33,000 DA molecules per isolated mouse striatal vesicle. Total
  content is not necessarily a released quantum. The model's 1,000-16,000
  grid is a sensitivity range around the simulator's packet scale, not a
  fit to that study. Assume 12 identical effective vesicle volumes per
  bouton, inner diameter 40 nm, unchanged on filling. The plotted total
  DA concentration in mM is `q * 0.0016605 / (1000 * 4*pi*0.02^3/3)`
  for q molecules per vesicle. It is not free DA activity. A different
  diameter rescales these mM labels by its inverse cube.
* [Truckenbrodt et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6068464/)
  found preferential recycling of younger vesicle proteins in hippocampal
  cultures. This motivates usage-dependent wear and reduced participation,
  not a measured permeability or replacement cost in a DA terminal.
  Every wear constant and cost below is assumed.

### Accounting per bouton

Use uM equivalents in the bouton cytosolic volume for the internal pools;
multiply by 75.88 for approximate molecule counts. The vesicle pool is
well mixed; old fraction `w` represents worn vesicle material, not animal
age. At each scheduled fusion opportunity a fraction `(1 - 0.4*w)/12` of
both DA and stored proton equivalents leaves the pool. Only this DA enters
the extracellular field. This is expected release, not a Bernoulli draw.
A fraction `wear/(12*300)` of remaining young material becomes worn per
opportunity. Time-dependent wear converts additional young material at
`wear/86400` per second. Default wear is 1 and initial w is 0.2.

Replacement converts worn material to young at `replacement * E / 86400`
per second, where `E = ATP/(ATP+250)` and replacement defaults to 1.
Replaced material returns its proportional DA to the cytosol, loses
its buffered protons and costs 100,000 ATP per whole vesicle equivalent.
This is a local effective cost, not a model of endosome sorting or axonal
delivery. Fusion-associated cycling has no separate machinery cost here.

* Passive DA loss returns to cytosol at first-order rate
  `kout * daLeak * (1 + oldLeak*w) * (q/8000)^(leakPower-1)`, q being
  the instantaneous mean number of molecules stored per vesicle. The
  inherited `kout` is 0.011111/s. `leakPower=1` is linear mass loss;
  `2` tests a quadratic alternative matched at 8,000 molecules.
  `oldLeak=1` doubles permeability at full wear; zero removes this link.
* H+ permeability drains the buffer separately at
  `7.5 * hLeak * (1 + oldLeak*w) / 100` per second. Both leakage processes
  use exponential survival over the step. The initial full buffer holds
  100 uM equivalents. V-ATPase replaces only missing H+, at up to
  `80 * pumps * E` ATP equivalents/s, delivering `10/3 * efficiency`
  H+ per ATP (default 2.5). Pump abundance changes turnover capacity;
  coupling changes the ATP bill per H+. There is no idle hydrolysis
  charge and no second ATP debit for the same VMAT2 movement.
* VMAT2 capacity is `0.8 * vmat` relative to the unstressed reference.
  Multiply the inherited implicit uptake rate by H+ buffer fraction,
  the existing DOPAL injury term and a linear taper in the upper 20% of
  the filling ceiling. Limit uptake by free space, cytosolic substrate
  and half the available H+. Remove exactly two H+ per DA. Basal protein
  maintenance still includes VMAT2 expression; pump biogenesis is omitted.
  The optional synthesis setting scales the existing feedback-limited
  TH source; it does not clamp cytosolic DA or add vesicular DA directly.

Check `initialDA + loaded = stored + released + passive + recycled` and
`initialH + pumped = buffered + 2*loaded + permeated + vented + discarded`.
Also check worn mass, coupling, replacement and pump costs, all existing
continuous ledgers and extracellular balance before and after the probe.

### Interpreting the axes

Starting-content sweeps change the initial DA endowment, with a common
16,000 ceiling (24,000 for the headroom control). Ceiling sweeps all
start at 1,000 molecules per vesicle and change only the loading limit.
No target is enforced. Settings above the supply-limited range can yield
identical points. Increasing the ceiling does not simulate larger vesicles.

The last 64 s cover 40 conditioning cycles and five complete rotations.
Measure mean vesicular content, cytosolic DA and gradient over those steps.
CSV `window*` fields are totals or signed changes across all eight boutons
over those 64 s; `windowHits` sums expected quinone and DOPAL adducts,
not weighted functional loss or lipid events. `pumpATP`, `replaceATP`,
`totalATP`, gross DA and H+ transfers and adduct counts cover the entire
conditioning run. `replacements` is the mean per bouton. `minATP_uM`
is the worst bouton minimum. The initial loading cost estimate is
`2*initialDA/coupling` for the entire starting pool; `daPerATPWithLoad`
adds it to the whole-run denominator only. It is not debited again.

Run one separate resolved 3D probe on the conditioned terminals. S30
is the same target-minus-strongest-neighbor retained AMPA contrast in
percentage points described above. D1 contrast integrates target occupancy
minus the largest integrated occupancy at 2, 4 or 8 um (ms). For S30 per
DA use actual probe release; below one molecule the ratio is undefined.
For S30 per ATP or hit use mean cost per 1.6 s cycle in the preceding
window, **not** a claim of 40 independent learning events. S30 per
million ATP including refill adds
`(2*max(0,-windowChangeDA) + max(0,-windowChangeH))/coupling` to the
64 s denominator before dividing by 40. This estimates the pumping work
to restore net drawdown, not a simulated refill or full synthesis cost.
There is no credit for ending with extra stores. Compare the unadjusted
ratio too. These scores are not information in bits or a single biological
fitness function. A 1% near-best band is descriptive only.

## Dopamine Lab license

MIT License

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
