# Phase 2: terminal defenses

## Memory selection

**Which synapses deserve continued maintenance when rewards change?**
The simulator cannot tell from inactivity alone. Reducing molecular
renewal saved energy. Coupling it to active removal also erased some
still-useful memories. Across two seed cohorts the full policy gave
more correct responses on reversed cues, but no clear improvement in
overall recall or information per resource. This is a model tradeoff,
not evidence that a particular protein assigns biological value.

Open `index.html#selection` or **VMAT2 lab -> Memory selection**.
[Methods, evidence and model boundaries](../sources/pathway.md#memory-selection)
include the kinetic rules, molecular ledgers and task schedule.

### What counts as useful?

Each reference preparation has 1,024 spines in 256 zones. It learns
192 four-input associations twice. At the switch we label the resident
proteins, then change the reward for 64 cues, keep practicing another
64, leave 64 quiet but still useful, and introduce 64 new ones. Two
update passes are followed by three days without wake teaching (11
simulated days total). At testing, only three of four inputs vote.
Chance is 25%. The final answer key is used for all timeline points,
while initial performance uses the original key on experienced cues.
An obsolete response is the former answer on a reversed cue. A change
to *another wrong answer* is not a successful update.

The first study used 41 conditions and 12 seeds. We then tested the
combined policy against individual omissions and cost controls using
11 conditions on **12 different seeds**. The summaries below are
means over seeds, not independent samples of all presentations. Paired
95% t intervals use 11 degrees of freedom within a study. These are
exploratory intervals without multiplicity correction, not biological
uncertainty. The second study was selected after seeing the first.

### Main experiment

| Policy | Practiced | Quiet | Changed | New | Obsolete | Overall | Post-switch active eq, millions |
|---|---:|---:|---:|---:|---:|---:|---:|
| Equal-access reference | 38.0% | 34.2% | 27.3% | 34.9% | 29.4% | 33.6% | 273.3 |
| Local confidence gate | 40.9% | 33.2% | 27.9% | 33.2% | 28.8% | 33.8% | 229.4 |
| Gate + active clearance | 37.2% | 29.2% | 32.6% | 31.9% | 25.9% | 32.7% | 208.4 |
| Add priority replay | 40.1% | 32.4% | 32.2% | 34.9% | 28.8% | 34.9% | 215.8 |
| Add tether + error-sized DA (all five) | 37.1% | 34.0% | 35.2% | 34.0% | 25.5% | 35.1% | 218.5 |

**Selective renewal.** Local evidence combined recent calcium/D1
coincidence, prior coincidences on distinct steps and pT286. Eligibility
altered new transcript drive, capture bids and AMPA recruitment. Local
gating saved 43.9 million active equivalents after the switch [40.3,
47.5 million] but rotating confidence one spine around each zone saved
almost the same amount (228.4 million spent). The local-minus-rotated
recall difference was +0.98 percentage points [-0.84, +2.79]. The
energy saving is primarily evidence for reducing work, not a unique
benefit from identifying the correct spine.

**Forgetting.** Isolated Arc, Homer1a, calcineurin, proteasome,
autophagy and complement arms gave 33.0%, 34.4%, 33.5%, 33.2%,
33.4% and 33.6% overall. Complement alone rarely reached the assumed
pruning threshold (0.17 lost sites per preparation). With all six routes
but no gate, new learning reached 38.4%, quiet recall 31.1%, and 11.5
spines were pruned. With the gate and all routes together, 28.6 were
pruned and quiet recall fell 5.1 points [-9.2, -0.95] vs reference.
The latter condition internalized about 12,770 AMPA equivalents via
Arc/Homer1a. Counting ordinary slot loss too, 25,893 were reused rather
than newly delivered. These are trafficking events, not unique molecules
or recovered ATP. With seven instead of three rest days, the gate plus
clearance lost 76.1 sites, with 29.2% quiet recall and 22.5% obsolete
responses vs 32.3% and 29.6% in the duration-matched reference.

**Sleep.** At 24 events per night for seven nights, random vs priority
reactivation without new phasic DA gave 34.2% vs 32.6% overall.
Priority minus random was -1.63 points [-3.57, +0.31]. Pairing a cue
with another cue's episodic activity lowered accuracy to 30.7%.
Adding 300 or 600 DA per reactivated zone gave 33.7% or 34.6%.
Supervised re-teaching reached 33.3% and cost 403,200 additional DA;
priority replay minus re-teaching was -0.72 points [-2.52, +1.08].
This does not demonstrate equivalence. Replay helped more in the
gate-plus-clearance context (+2.18 points [+0.26, +4.10] vs none).
The episodic trace is an assumed external memory with no independent
decay between visits. No hippocampal network or sleep physiology was
simulated, and only the branch-side cost of its input is charged.

**Mitochondria.** Tag-biased movement increased the fraction of integrated
confidence near a mitochondrion from 51.0% to 59.5%, compared with 42.3%
for the opposite bias. Overall recall changed by +0.75 points [-1.38,
+2.88]. At 0.91 supply, placement increased from 53.5% to 58.7% but
recall was 28.0% vs 28.3%. Getting the organelle to the tag is distinct
from getting it to information that will be useful later.

### Packet size and allocation

All wake presentations use four packets. After common acquisition
(921,600 DA), release can depend on exposure count, current response
margin, unsigned outcome surprise, or risk of losing a once-strong
response. The latter can skip the phasic packet. The following are
**post-switch** DA costs without sleep reinforcement:

| Wake policy | DA released | Overall | Changed | New |
|---|---:|---:|---:|---:|
| Fixed 300 | 460,800 | 31.1% | 26.8% | 28.5% |
| Fixed 600 | 921,600 | 33.6% | 27.3% | 34.9% |
| Fixed 900 | 1,382,400 | 35.4% | 30.3% | 40.2% |
| Novelty | 691,200 | 33.1% | 26.0% | 36.5% |
| Uncertainty | 1,085,000 | 34.5% | 32.3% | 36.6% |
| Prediction error | 974,600 | 34.2% | 30.6% | 34.9% |
| Same error packets shuffled | 974,600 | 34.4% | 29.3% | 35.2% |
| At risk | 537,400 | 32.9% | 26.4% | 34.2% |
| Same risk packets shuffled | 537,400 | 32.5% | 26.3% | 34.5% |

At-risk release saved 41.7% of post-switch DA relative to fixed 600.
But rearranging the same doses randomly within each pass gave almost
the same recall. The risk rule beat its shuffle by only 0.36 points
[-1.13, +1.85]. Prediction error vs its shuffle differed by -0.13
points [-1.86, +1.60]. These controls match integer dose counts and
presentation times, not stochastic internal costs. The unlinked control
gave 24.5% and -0.0035 corrected bits; no DA throughout gave 25.3% and
0.0020 bits. Removing only post-switch DA left 30.4% overall but just
22.1% correct on changed cues vs 32.8% still giving the obsolete answer.

### Independent seed check

These runs had 43.1% initial recall on the three trained groups,
compared with 40.2% in the first study. Compare within, not across,
cohorts. In the table, omissions are from the all-five condition.
Removing the gate still lets local confidence influence vulnerability
and mitochondrial placement. Removing replay does not remove the sleep
window for Homer1a. Each policy can alter future doses through feedback.

| Policy | Overall | Changed | Obsolete | Quiet | Post-switch DA | Post-switch active eq, millions |
|---|---:|---:|---:|---:|---:|---:|
| Reference | 34.7% | 30.2% | 29.7% | 33.2% | 921,600 | 276.2 |
| All five | 35.3% | 36.2% | 24.5% | 31.0% | 969,800 | 220.8 |
| No gate | 36.7% | 31.4% | 29.0% | 33.7% | 987,500 | 281.5 |
| No clearance | 34.4% | 31.5% | 30.7% | 31.6% | 970,100 | 237.3 |
| No replay | 35.0% | 33.3% | 25.8% | 29.2% | 968,400 | 212.3 |
| No tether | 35.8% | 35.8% | 23.7% | 32.6% | 968,800 | 219.8 |
| Fixed packets | 35.7% | 33.6% | 27.2% | 30.1% | 921,600 | 218.4 |
| Random replay | 34.9% | 35.7% | 24.7% | 31.9% | 971,900 | 220.9 |
| Shuffled error packets | 34.1% | 31.8% | 27.7% | 32.3% | 969,800 | 220.1 |
| Risk packets | 32.5% | 28.8% | 30.3% | 32.0% | 584,000 | 210.1 |
| Shuffled risk packets | 34.0% | 30.7% | 27.6% | 34.9% | 584,000 | 211.7 |

The all-five condition saved 20.0% of post-switch active work, but used
5.2% more post-switch DA. Overall recall differed by +0.59 points
[-2.18, +3.35]. The changed-cue advantage was +5.99 points [-1.19,
+13.17], in the same direction as +7.81 [+3.47, +12.15] in the first
study but uncertain on its own. Compared with shuffled error packets,
changed-cue accuracy improved by 4.43 points [+0.57, +8.28] without
a clear overall advantage. Random replay again performed similarly
to prioritized replay. No single omission clearly impaired overall recall.

Across the two cohorts, a descriptive pooled comparison of the identical
reference and all-five conditions (24 paired seeds) gives 34.1% vs
35.2% overall; changed-cue accuracy 28.8% vs 35.7%; obsolete responses
29.6% vs 25.0%. The strongest reproducible change was **what the system
spent**, not a general improvement in information efficiency. Full-run
gross energy changed only from 37.03 to 36.97 billion equivalents because
baseline upkeep dominated. Full-run damage proxy fell from 1,201 to 1,197.
The following efficiencies are mean per-seed ratios of 256 times corrected
per-cue MI to **full-run** costs. They are not independent memory capacities.

| Pooled policy | Bits/cue | Bits / 1k DA | Bits / 1k converted | Bits / billion ATP | Bits / hit proxy |
|---|---:|---:|---:|---:|---:|
| Reference | 0.0398 | 0.00553 | 0.237 | 0.302 | 0.00849 |
| All five | 0.0415 | 0.00565 | 0.240 | 0.315 | 0.00888 |

All four paired efficiency intervals include zero difference. The
separate bouton and dendritic costs are estimates, not lifetime doses
or measured injury. A lower active bill alone is not an optimum.

### Reproduce selection

```
node --test phase2/selection.test.cjs
node phase2/selection.cjs report
node phase2/selection.cjs report --check
node phase2/selection.cjs report --csv
node phase2/selection.cjs study
node phase2/selection.cjs study --check
```

`phase2/selection.ndjson` contains 492 summaries with timelines
(6.4 MB; seeds 151, 307, 593, 673, 809, 1151, 1487, 1847, 2069, 2687,
3533, 4547). `phase2/selection-check.ndjson` contains 132 more (1.7 MB;
181, 397, 661, 757, 919, 1289, 1571, 1987, 2459, 2843, 3691, 4813).
`study` writes a fresh NDJSON stream to stdout using local worker
threads; redirect to a new file to preserve the archived runs. `report`
checks settings, budgets, identical acquisition within matched sets and
equal packet counts in dose controls. The simulator checked molecular
balances at each checkpoint. The largest relative branch energy residual
was below 8.63e-12. Combined: 479,232 wake presentations, 32,256 sleep
reactivations, 2,016 supervised night presentations and 159,744 final
probes, including matched comparisons. The GUI exports individual event,
cue and site rows. The public build uses a generated calcium trajectory,
not the research traces behind these tables.

## Synaptic renewal

**Can the same associations survive turnover without additional DA
packets?** In the selective, renewing model, yes. After five days only
4 of 74,360 marked residents remained across six seeds. Partial cues
still recalled **39.6%** of the intended answers (25% chance). With
identical training but no subsequent feedback into recruitment, recall
was **25.5%**. This tests a proposed mechanism in a reduced model, not
the necessity of an individual protein in an animal.

Open `index.html#renewal`. The [model notes](../sources/pathway.md#synaptic-renewal)
detail the kinetics, sources, options and limitations. During training,
four zones receive a 600-molecule packet each. A random target selects
the release site within each zone. Each zone has four competing D1
spines. At recall only **three** input zones vote from their integrated
strength. There is no DA pulse, answer key or plasticity at recall.
This probes familiar associations under missing input, not generalization
to unseen associations. The fixed readout needs no classifier fitting.

### Pulse-chase and the maintenance test

Reference: 256 associations in two sets, 256 zones (1,024 spines),
two training passes per set, two B inputs from the A pool, one
presentation per ten minutes. After 3.56 simulated days, label the
resident extra AMPA, PSD-95 and atypical kinase equivalents, then follow
their replacement. No new phasic DA is delivered in the default chase.
Basal signaling, turnover and spontaneous perturbations continue.

| Time since marking | Label left | AMPA pattern r | Correct | Corrected bits/cue |
|---|---:|---:|---:|---:|
| At marking | 100% | 1.000 | 40.2% | 0.0791 |
| Day 1 | 6.29% | 0.912 | 41.1% | 0.0862 |
| Day 2 | 0.720% | 0.904 | 40.0% | 0.0769 |
| Day 3 | 0.094% | 0.889 | 39.0% | 0.0656 |
| Day 5 | 0.0051% | 0.866 | 39.6% | 0.0701 |
| Day 14, extended run | 0% | 0.770 | 40.3% | 0.0848 |

Percentages are means of per-seed ratios. No marked AMPA remained
at day 5. The label tracks residence, not synthesis date: unlabelled
copies can come from the mobile pool. It does not track all proteins,
CaMKII subunit identities or stable anatomical structure. Pattern r
is correlation of AMPA counts against the marked distribution. **A
stable pattern need not be useful**: independent-source controls had
r = 0.855 but -0.0037 corrected bits/cue and 26.5% accuracy.

The following conditions have **identical histories through marking**.
Each late disconnection removes a contribution to the feedback signal,
not every action of a protein. The intervals are paired differences in
bits/cue, intact minus altered.

| After marking | Day 5 correct | Bits/cue | Difference, 95% seed interval |
|---|---:|---:|---:|
| Intact | 39.6% | 0.0701 | reference |
| Disconnect CaMKII | 38.9% | 0.0607 | +0.0094 [-0.0283, +0.0470] |
| Disconnect PSD-95 | 40.5% | 0.0811 | -0.0110 [-0.0284, +0.0064] |
| Disconnect atypical PKC | 41.0% | 0.0894 | -0.0194 [-0.0562, +0.0175] |
| Disconnect AMPA feedback | 38.5% | 0.0611 | +0.0089 [-0.0163, +0.0342] |
| Disconnect all four | 25.5% | -0.0010 | +0.0710 [+0.0268, +0.1153] |
| Stop new local translation initiation | 25.3% | -0.0004 | +0.0705 [+0.0264, +0.1146] |

The day-5 reference interval is 35.4-43.8% correct and 0.0287-0.1114
bits/cue. No individual late interruption clearly isolated a necessary
route. Multiple routes can maintain the assumed feedback function.
The negative controls are not proofs of biological redundancy.

### Competing mechanisms from the start

Removing pathways *before* training can change acquisition as well as
maintenance. With no other feedback, CaMKII autophosphorylation alone
gave -0.0004 bits/cue. Allowing subunit swaps gave 0.0009, adding
inter-complex phosphorylation instead gave 0.0398, and permitting
GluN2B binding instead gave 0.0909. The GluN2B vs bare CaMKII difference
was +0.0913 [+0.0480, +0.1345]. GluN2B vs the combined model was
+0.0209 [-0.0179, +0.0596]. Swaps redistribute existing phosphate;
they do not create it. The assumed reduction of dephosphorylation
while bound is important to this comparison.

The isolated PSD-95, PKM-zeta and AMPA feedback arms all approached
chance at these gains. In the combined model, removing zeta while
increasing alternative atypical PKC availability yielded 0.0720 bits;
removing both yielded 0.0841. Neither contrast clearly differed from
intact. The gains and cooperative threshold differ between pathways:
these are not potency-matched experiments or a ranking of real proteins.

### Shared resources and mitochondrial position

Separate neighbor experiment, 128 pairs per seed. Give one spine
prescribed strong induction and a neighboring site a weak tag one hour
later unless stated. The tagged recipient cannot initiate translation
on its own at the outset. Near means a common pool; far means cargo
transport across zones. Additional competitors are weak tags in the
same pool. Follow the first weak site, not the best responder.

| Condition | Captured any product by 4 h | Extra AMPA present at 24 h |
|---|---:|---:|
| Weak alone | 0% | 0% |
| Near donor | 46.0% | 7.42% |
| Far donor | 7.42% | 0.39% |
| Nearby donor, private capture | 0% | 0% |
| Near donor, three weak sites | 37.6% | 5.86% |
| Near donor, four-hour delay | 70.6% | 25.1% |

The near donor improved early capture over the far donor by 38.5
percentage points [32.2, 44.9]. Extra competitors reduced early capture
by 8.3 points [3.7, 13.0], but the 24 h difference was uncertain.
The four-hour delay helped here: a persistently active donor accumulates
cargo in this model. Do not infer an optimal biological delay from it.
Sharing also has a cost: restricting capture to producers in the main
association task yielded 0.1035 instead of 0.0701 bits/cue. Helping a
weak neighbor need not preserve the right answer.

At 0.86 supply scale the same local donor produced 46.0%, 32.2% and
0% early recipient capture with the mitochondrial compartment near,
mobile and far respectively. The donor zone completed 112.4, 49.3
and 0.47 products. This challenge straddles the assumed energy threshold.
At normal supply the full-task mobile vs stationary difference was only
+0.0016 bits [-0.0249, +0.0280]. Disabling calcium buffering gave
0.0929 bits vs 0.0701 intact, not a clear benefit for buffering.
One ribosome instead of three gave 0.0547 bits; one transcript slot
instead of six gave 0.0564. Eliminating local ribosomes gave -0.0004.

### Acquiring and losing associations

Set A accuracy rose from 26.7% before training to 36.7% after one pass
and 41.8% after two. After B training, B reached 45.6% and A fell to
34.8%. A matched wait without training B left A at 39.6%. A ended at
40.0% with disjoint pools vs 31.3% with fully shared pools: an 8.7
point loss [6.0, 11.4] at equal DA. Full overlap left 0.0166 bits/cue
at day 5 vs 0.1040 for disjoint pools. Disabling head remodeling did
not establish a change in B acquisition: enabled minus disabled after
both B passes was +0.5 percentage points [-5.1, +6.1].

With identical training, a silent vs noisy chase (one background
perturbation per step) gave 40.7% vs 34.2% correct and AMPA r = 0.921
vs 0.541. The information difference was +0.0545 [+0.0299, +0.0790].
Spreading the same workload over 512 rather than 256 zones gave
47.5% and 0.1789 bits, but about twice the gross energy and local
oxidative cost. The gain per DA was clearer than per ATP-equivalent
or damage proxy. Reducing the induction threshold from 0.009 to
0.003 gave -0.0030 bits; 66.9% of spines then had at least ten extra
AMPAs vs 47.0% in the reference. Potentiating broadly is not specificity.

### Rehearsal, damage and cost boundaries

The score for the following efficiencies is 256 times the corrected
per-cue MI, **not joint memory capacity**. Each column divides the score
by a separate cumulative cost. Ratios are averaged across seeds.

| Strategy | Correct | Bits / 1k DA released | Bits / 1k DA converted | Bits / billion ATP | Bits / hit proxy |
|---|---:|---:|---:|---:|---:|
| Day 5, 300 DA/zone | 32.5% | 0.00773 | 0.242 | 0.181 | 0.00523 |
| Day 5, 600 DA/zone | 39.6% | 0.01460 | 0.624 | 0.683 | 0.01959 |
| Day 5, 900 DA/zone | 41.8% | 0.01331 | 0.592 | 0.934 | 0.02652 |
| Day 5, 600 DA/zone, one pass | 36.3% | 0.01877 | 0.803 | 0.555 | 0.01651 |
| Day 5, 600 DA/zone, 48 refreshes/day | 39.6% | 0.01091 | 0.467 | 0.750 | 0.02076 |
| Day 14, 600 DA/zone | 40.3% | 0.01766 | 0.755 | 0.403 | 0.01185 |
| Day 14, 600 DA/zone, 48 refreshes/day | 35.1% | 0.00401 | 0.172 | 0.212 | 0.00592 |

The 600 DA reference spent 1,228,800 DA in 2,048 packets. The terminal
converted 28,733 DA including background chemistry, not necessarily the
released molecules. Of 256 cues, 71.8 were correct both at marking and
day 5 vs 40.3 expected for shuffled answers conditional on the two
predictions. Mean per-seed cost per excess two-time success was 40,166
released or 939 converted DA. This is a descriptive joint-success
statistic, not proof that each association survived continuously. In
particular initial learning alone can raise it even with final accuracy
near chance. Retain the independent final MI and accuracy controls.

Gross spending was 26.26 billion ATP including 6.44 million bouton ATP,
2.07 billion GTP and 28.77 billion high-energy equivalents. Removing
constitutive costs left 265 million active equivalents, including
230 million for local translation. There were 64.74 expected bouton
adducts vs 850.64 *proxy* hits on the dendritic side. Bits per bouton
hit alone were 0.277. The combined denominator is illustrative and
not a measured conversion between two forms of injury.

Deferring the second pass over the five chase days used exactly the
same DA episodes as early repetition. The difference in final MI was
+0.0052 bits [-0.0147, +0.0252]. In contrast, adding 48 refreshes/day
for 14 days raised DA to 2,841,600, raised the hit proxy from 1,832
to 1,926 and reduced accuracy by 5.2 points [2.3, 8.1]. The fraction
of sites with at least ten extra AMPA rose from 50.4% to 60.6%. This
is consistent with interference, not a general argument against practice.

The 14-day accelerated stress arm starts at age index 0.1 and adds
0.01 per simulated day, including training. It lost 840 of 1,024
spines on average, reached NADPH reserve 0.63 vs 0.90 and recalled
24.9% vs 40.3% without the age perturbation. Gross energy **fell**
from 59.1 to 46.8 billion equivalents while the hit proxy rose from
1,832 to 9,186. Spending less reflected failed supply, not efficiency.
These intentionally severe failure scenarios are not estimates of
normal aging. Neither the onset nor the strength of the feedback
between damage and ATP is fitted. This is a finite maintenance window,
not a whole-life model.

### Checks and reproduction

`phase2/renewal.ndjson` holds 480 seed-condition summaries and timelines
(80 conditions, seeds 523, 1039, 1733, 2999, 3917, 4519). These seeds
were not used to tune the initial pilot gates. There were 235,848
training/rehearsal presentations, 109,056 final cue probes and 6,912
two-zone neighbor replicates, including matched comparisons. Do not
treat presentations, probes or reused pulse histories as independent
replicates. Paired intervals use t(5) = 2.571 across six seeds; they
are exploratory, not adjusted for multiple tests or model uncertainty.

An exploratory source-specific library gave a spurious zero-dose
signal. The archived runs instead replay identical background streams
for all four addresses. At zero dose, linked and independent addressing
give identical model histories; final accuracy was 24.2% and corrected
MI was 0.0019 [-0.0036, +0.0073]. Doubling the library changed the
reference estimate to 0.0611 bits (paired interval includes zero).
Largest relative local energy residual was below 1.07e-11.

From the repository root:

```
node --test phase2/renewal.test.cjs
node phase2/renewal.cjs report
node phase2/renewal.cjs report --csv
node phase2/renewal.cjs study
```

`report` verifies the archive, settings, endpoint budgets and matched
pre-chase histories and returns JSON with paired contrasts. `--csv`
prints the 80 numeric condition means. `study` regenerates the NDJSON
stream using local worker threads; use a new filename for redirection.
The UI exports per-condition settings, trajectories, individual cue
predictions and final site inventories. The generated-anatomy public
edition uses a different calcium replay; the research archive is not
included in that edition.

## Synaptic memory

**Question:** Can biochemical adaptation recover the informational
advantage of an ideal pre-pulse receptor snapshot and preserve the
address of a reinforced spine? **Not convincingly in this model.**
Adaptation reduced tonic kinase activity and improved the early response.
But when pre-pulse histories traded places, the correct local history
gave no detectable 24 h benefit. The strongest limitation was whether
the captured change lasted long enough to observe at all.

Open `index.html#memory`. The [model notes](../sources/pathway.md#synaptic-memory)
define the equations, interventions, costs and literature. These are
exploratory simulations of four equally eligible D1 spines, **not**
patient data, biological effect estimates or drug recommendations.

### What survives to the next day?

Reference conditions: 300 DA from one addressed source, 10.2 nM bath,
60 aligned D1 copies per spine, astrocytic channels, one common cable
calcium replay beginning 400 ms before DA. The experiment uses a
D1-only population, not the earlier mixed D1-D5 benchmark. For each
outcome the decoder sees the winning spine or a tie, never its target
label, release site, pre-pulse snapshot or any earlier outcome.

| Synaptic strength, bits | 30 min | 4 h | 24 h | 24 h test accuracy |
|---|---:|---:|---:|---:|
| Two-hour scaffold, pooled | 0.0753 | 0.0154 | -0.0003 | 25.1% |
| Two-hour scaffold, adaptive | 0.1048 | 0.0154 | -0.0003 | 25.1% |
| Two-hour scaffold, adaptive, 600 DA | 0.2961 | 0.0481 | -0.0003 | 25.1% |
| 25% long-lived, adaptive | 0.1045 | 0.0506 | 0.0191 | 30.8% |
| 50% long-lived, adaptive | 0.1050 | 0.0737 | 0.0473 | 36.2% |
| 100% long-lived, adaptive | 0.1091 | 0.1010 | 0.0829 | 40.9% |
| No induced translation | 0.0298 | -0.0003 | -0.0004 | 25.1% |

With the original mean scaffold lifetime of two hours, only `exp(-12)`
of sites captured near time zero would be expected to survive for a
day. This near-null result is an expected consequence of that lifetime
and finite background fluctuations. It does not measure forgetting in
animals. Long-lived slots have an assumed 48 h mean lifetime. With half
long-lived, shortening their lifetime to 12 h gave 0.0082 bits; extending
it to 96 h gave 0.0606. **All subsequent comparisons use half long-lived**
unless explicitly stated, to give the pathway a chance to retain a
signal. No fit established that this stabilization actually happens.

| Independent readouts, 300 DA adaptive | Bits | Held-out correct |
|---|---:|---:|
| Absolute D1 dwell, 100 ms | 0.5325 | 65.9% |
| D1 minus ideal pre-pulse count, 100 ms | 0.6651 | 70.0% |
| PKA integral, first 500 ms | 0.2169 | 50.0% |
| Induction integral | 0.1556 | 46.3% |
| Anchored AMPA / head / strength at 30 min | 0.1059 / 0.0928 / 0.1050 | 42.2 / 40.4 / 42.5% |
| Anchored AMPA / head / strength at 4 h | 0.0697 / 0.0714 / 0.0737 | 38.5 / 38.4 / 39.7% |
| Anchored AMPA / head / strength at 24 h | 0.0443 / 0.0338 / 0.0473 | 34.8 / 33.4 / 36.2% |

The ideal reference is a diagnostic, **not an input to plasticity**.
The different time windows and compressed readouts do not form a
lossless chain; their MI ratios are not fractions of all biological
information preserved. At 24 h the mean strength was 1.068 at the
addressed spine and 1.044 at the others, relative to initial reference
current. The observer uses no threshold chosen from these means.

### Memory or just different gain?

The pooled comparator has one cAMP concentration across the two domains
of each spine, no GRK phosphorylation and no slow PDE4 feedback. It
retains local signaling and DARPP cycling. The adaptive arm separates
the domains, restores the receptor cycle and allows slow PDE4 feedback.
Mean pre-cue PKA fell from 0.0689 to 0.0216; mean target peak PKA also
fell, from 0.401 to 0.290. Background was suppressed more than the peak.
That is not by itself evidence of subtraction.

| Paired change, first minus second | 24 h strength bits | 95% seed interval |
|---|---:|---:|
| Adaptive minus pooled, 300 DA | +0.00990 | -0.00049 to +0.02028 |
| Adaptive minus pooled, 600 DA | +0.03605 | +0.02202 to +0.05007 |
| Adaptive minus pooled, 300 DA at 25 nM | +0.01745 | +0.00874 to +0.02615 |
| Dynamic minus resting D1 fractions | -0.00032 | -0.00164 to +0.00100 |
| Dynamic minus resting PDE4 feedback | +0.00000 | -0.00128 to +0.00129 |
| Dynamic minus resting DARPP sites | +0.00792 | +0.00284 to +0.01301 |
| Dynamic minus all three fixed at rest | +0.00733 | +0.00457 to +0.01009 |
| Correct minus shuffled prior histories, 300 DA | -0.00138 | -0.01015 to +0.00739 |
| Correct minus shuffled prior histories, 600 DA | -0.00370 | -0.01985 to +0.01244 |
| Correct minus shuffled prior histories, 900 DA | -0.00608 | -0.02291 to +0.01075 |

- The adaptive advantage over pooled at 300 DA was clearer for PKA
  (+0.04436 bits), 30 min strength (+0.02838) and 4 h (+0.01343) than
  for 24 h. Halving induction gain changed the 24 h estimate to -0.00678
  bits; doubling it gave +0.03648. The direction is not universal.
- Hold regulators at their equilibrated values, not zero. D1 and PDE4
  dynamics alone made little difference at the reference dose. DARPP
  dynamics mattered, but can act *after* DA arrives. Turning off DARPP
  completely, including both opposing phosphorylation sites, gave
  0.0642 bits; it is not the same intervention as holding them at rest.
  Slower PP2A and PP2B gave 0.0262 and 0.0519 bits, respectively.
- In the stricter control, pre-pulse receptor histories are uniformly
  permuted across spines without changing post-pulse occupancy. Correct
  local histories gave 0.04727 vs 0.04865 bits at 24 h. They actually
  reduced early PKA decoding by 0.0400 bits. Shuffling can decorrelate
  background noise, not just remove a useful reference. With zero bath
  the two controls matched exactly. There is no positive evidence here
  that remembering the correct local baseline implements subtraction.
- Removing GRK or arrestin gave 0.0375 or 0.0371 bits. Allowing partial
  endosomal coupling gave 0.0481. No AC1, no AC5, low PDE10A and no
  PDE4 gave 0.0022, 0.0344, 0.0497 and 0.0319 bits. Removing only slow
  PDE4 feedback gave 0.0498; disabling the entire enzyme is different.
- Reducing local PKA from 90% to 45% gave 0.0177 bits, increasing neck
  exchange from 0.5 to 10/s gave 0.0207 and diffuse D1 placement gave
  0.0104. The zero-local-PKA arm gave 0.0017 bits. In that limit the
  kinase signal is identical by construction across equally tagged
  spines. These are tests of spatial mixing, not measured AKAP effects.

### Three different resource objectives

24 h strength; mean of six per-seed ratios. ATP is **millions of ATP
molecules**, including the specified maintenance window, not total ATP
equivalents. "Converted" is a proxy for DA consumed in the bouton
chemistry, not molecules released, synthesized or lost across the
domain boundary. Hits are one-second expected presynaptic adducts.

| Condition | Bits | Correct | Bits / 1k released | Bits / converted DA | Bits / 1M ATP | Bits / hit |
|---|---:|---:|---:|---:|---:|---:|
| Pooled 300 | 0.0374 | 35.6% | 0.1246 | 0.00390 | 0.00186 | 1.31 |
| Pooled 600 | 0.0939 | 41.3% | 0.1564 | 0.00669 | 0.00467 | 2.97 |
| Adaptive 150 | 0.0162 | 31.0% | 0.1077 | 0.00201 | 0.00135 | 0.59 |
| Adaptive 300 | 0.0473 | 36.2% | 0.1576 | 0.00493 | 0.00395 | 1.66 |
| Adaptive 600 | 0.1299 | 44.2% | 0.2165 | 0.00926 | 0.01085 | 4.11 |
| Adaptive 900 | 0.2050 | 49.5% | 0.2278 | 0.01014 | 0.01712 | 5.69 |
| Adaptive 1450 | 0.3086 | 55.5% | 0.2129 | 0.00861 | 0.02578 | 6.56 |

Adaptive 300 did **not** beat pooled 600 for raw 24 h information
(-0.04659 bits, interval -0.05820 to -0.03498). Their efficiencies
per 1,000 released were indistinguishable (+0.00113, -0.03050 to
+0.03276). At matched 600 DA, adaptation improved all listed efficiencies
relative to pooled. In the five-dose adaptive sweep, 900 had the highest
sampled bits per released and converted DA; 1,450 led on ATP and hits
but was the largest tested packet. Neither is a continuous optimum.
The experiment does not establish a universal winner.

At 300 DA the adaptive arm converted 9.579 DA and synthesized 43.073,
with 0.02843 expected hits. Doubling TH changed synthesis to 86.132
but, with packet size clamped, **cannot** change the receptor observations.
The optional local-only budget instead of full return decreased converted
DA to 6.869 and hits to 0.02651 without changing the information. No
24-hour presynaptic replenishment or toxicity claim is warranted.

Mean acute costs included 2,708 bouton ATP, 578 cAMP ATP, 1,144
phosphorylation ATP, 30 D1 trafficking ATP, 31 G-protein GTP and 7
D1 trafficking GTP. About 30.5 products were made across the four
spines; 8.36 remained captured at 24 h. Including induced translation,
loss, AMPA traffic and remodeling, the active ledger totaled 15,521 ATP
and 18,465 GTP (43,146 high-energy equivalents). With tonic maintenance
and replacement: 11.97 million ATP, 0.926 million GTP and 13.08 million
equivalents. Thus 1.095 bits per million active equivalents becomes
0.00361 per million gross equivalents. Extrapolating a day of basal
signaling to a single decision dominates this comparison. Neither
denominator is a whole-neuron energy budget.

### Checks and reproduction

The unlinked, no-pulse, no-glutamate and 3 s late-pulse controls gave
0.00147, 0.00049, -0.00035 and 0.00084 bits at 24 h. Halving the
signaling step to 5 ms gave 0.04591 vs 0.04727 bits. Broad instead of
sharp release gave 0.04744. The maximum terminal ledger residual was
below 4.88e-11. Simulation precision is not biological validation.

Seven private NDJSON files contain **420 seed-condition summaries**
(70 named arms, 2,048 decisions for each of six seeds, 860,160
condition-decisions, including matched replays). The same 300 DA
adaptive condition recurs as Dynamic and Local past to check reproducibility.
Do not count these or common trajectories as independent evidence.
Seeds: 187, 419, 881, 1429, 2203, 3301. The uncertainty intervals use
paired differences across those six seeds, t(5) = 2.571, and are not
adjusted for multiple comparisons or model uncertainty.

| `phase2/` file | Rows | Purpose |
|---|---:|---|
| `memory-reference.ndjson` | 66 | pooled, adaptive, double DA, TH, scaffold and translation |
| `memory-mechanisms.ndjson` | 102 | receptor coupling, enzymes, localization and phosphatases |
| `memory-controls.ndjson` | 66 | nulls, pulse shape, bath, geometry, time step and return |
| `memory-dose.ndjson` | 36 | pooled and adaptive 150, 900, 1,450 DA |
| `memory-sensitivity.ndjson` | 60 | induction, lifetime, feedback and DARPP rate |
| `memory-clamp.ndjson` | 48 | dynamic vs fixed resting states |
| `memory-history.ndjson` | 42 | permuted pre-pulse histories and matched checks |

From the checkout root, `node phase2/memory.cjs report` validates all
archives and prints JSON means, paired contrasts and efficiencies.
`node phase2/memory.cjs report --csv` prints 910 outcome means.
`node phase2/memory.cjs history 2048` prints one batch to stdout
(progress to stderr); replace `history` with any table suffix. Use
new output names, not redirects over existing archives. Node 23.6,
standard library and local factories only. The first five batches
predate the `clamp` field (default `none`); all but the history batch
predate `shufflePast` (default false).

`scores` stores 13 outcomes, each with categorical MI minus the mean
of 199 shuffled-label MI values, and separate accuracy, log score and
confusion counts from 1,024 held-out decisions per seed. Negative
corrected estimates around zero are not negative biological information.
`budgets` stores three age-specific cost ledgers. The report checks
that each ATP/GTP ratio uses its own age, including the 24 h endpoint.
`node --test phase2/memory.test.cjs` checks replay, hidden-label
isolation, history matching, limiting cases and conservation. The GUI
exports all completed summary arms, individual decisions for a selected
arm, and a selected decision's biochemical traces. Research runs use
the local calcium replay; the public generated-anatomy version is a
different preparation, not a numerical replication.

## Synapse targeting

**Question:** At a fixed number of released dopamine molecules, can a
downstream observer tell which of four equally eligible spines was
addressed? Does moving the receptors, reshaping the extracellular space,
or accounting for baseline occupancy help more than compressing the pulse?

Open `index.html#targeting`. See the [method and evidence
notes](../sources/pathway.md#synapse-targeting) for reaction rates, geometry,
definitions, hypotheses and accounting boundaries. This is a local
stochastic experiment, not the live circuit or the older radial assay.
The four targets are balanced and randomized; the correct source is
given to the **simulator**, not to the observer. The task is to read an
existing address, not to explain where that address came from.

### Reproduce

From the checkout root, `node phase2/targeting.cjs report` validates
the seven saved summary archives and prints their means and paired
contrasts. `report --csv` prints the means as CSV. Recompute a batch
with `node phase2/targeting.cjs reference 2048` (stdout NDJSON; progress
on stderr). Use a new output name rather than overwriting a reference.
Only Node built-ins and local factories are needed. Other batch names:

| Private file | Batch | Rows | Purpose |
|---|---|---:|---|
| `targeting-reference.ndjson` | reference | 84 | localization, pooling, silence and random routing |
| `targeting-dose.ndjson` | dose | 42 | release dose, including a 1,450 DA broad control |
| `targeting-focus.ndjson` | focus | 36 | intermediate doses and saturation |
| `targeting-controls.ndjson` | controls | 66 | box size, profiles, diffusion and DAT sensitivities |
| `targeting-observer.ndjson` | observer | 36 | pre-pulse memory, geometry and nulls |
| `targeting-memory.ndjson` | memory | 54 | dose with pre-pulse reference |
| `targeting-precision.ndjson` | precision | 36 | 100 nm offset, five-patch cap and stale references |

Each row is one seed-condition summary, not a raw molecular history.
`readout` is implicitly `level` in the batches run before adding
baseline subtraction. Missing labels are filled by `settings()` for
replay. Regenerate a decision with `TargetAssay.replay(summary, i)`
(zero-based i). The GUI and CSV decision identifiers start at 1.
With the same settings, particle id and seed, recording a path consumes
no additional random draws. The CLI orders results by seed and arm
regardless of worker scheduling.

Six seeds (187, 419, 881, 1429, 2203, 3301), each with 2,048 decisions
per arm. There were 354 runs and 724,992 simulated decisions including
matched replays and negative controls, not 724,992 independent biological
observations. Four-repeat pooling costs four trials per decision.
The archives account for 405,504,000 emitted particle trajectories and
19,122 repeat binding events, **including** shared paths replayed for
different observers. All rows passed the DA and receptor count ledgers;
the largest absolute bouton audit residual was 6.28e-11.

The fixed response symbol is the pair of winning spines for Gs-like and
Gi-like integrated receptor activity (ties are separate). Bits are
empirical mutual information with the mean of 199 shuffled-label
estimates subtracted, computed on all decisions. Separately, fit a
lookup decoder on 1,024 and score the remaining 1,024; `accuracy`,
`logBits` and the confusion matrix are strictly held out. Average
per-seed results, not pooled contingency tables. Paired 95% intervals
here are mean seed difference +/- 2.571 times its standard error across
six seeds. They describe Monte Carlo uncertainty only, not biological
uncertainty, simultaneous inference or uncertainty about parameter choices.

### Where the signal goes

Reference: 300 DA, sharp fresh waveform unless noted, 10.2 nM ambient
DA, 60 mixed sites per spine, 1,600 uniform DAT, D=310 um^2/s.
On/off are mean *pulse binding events*, counting repeat visits, at
the target and summed over all three other spines. They are not the
information observed by the decoder.

| Geometry and receptors | Bits | Test accuracy | On | Off |
|---|---:|---:|---:|---:|
| No glia, diffuse | 0.0016 | 24.5% | 0.220 | 0.046 |
| No glia, facing pore | 0.1203 | 40.3% | 1.517 | 0.054 |
| Glial channels, diffuse | 0.0438 | 32.5% | 0.975 | 0.289 |
| Channels, side cluster | 0.0414 | 32.3% | 1.004 | 0.357 |
| Channels, 100 nm lateral shift | 0.1494 | 43.1% | 1.852 | 0.392 |
| Channels, five-patch cap | 0.1740 | 43.6% | 1.969 | 0.351 |
| Channels, facing pore | 0.2351 | 47.1% | 2.351 | 0.346 |
| Channels, facing pore, broad | 0.2345 | 47.1% | 2.351 | 0.346 |
| Channels, facing pore, paired attenuation | 0.2120 | 46.2% | 2.351 | 0.346 |

Changing alignment from lateral to facing increased information by
0.19375 bits [0.17881, 0.20870]. Moving just one voxel sideways from
the aligned patch cost 0.08570 [0.07485, 0.09654] bits. Clustering
alone was not sufficient. Glial barriers increased **both** intended
and unintended binding, so more bits did not mean less spillover. After
padding the outer box by 0.5 um, aligned versus side gave 0.2458 versus
0.0458 bits. This does not validate the absolute spatial scale.

By comparison, sharp minus broad was 0.00065 bits [-0.00057, 0.00187]
at 300 DA and -0.00121 [-0.00434, 0.00192] at 1,450 DA. The waveform
comparison is centroid-matched; the observer integrates for 100 ms.
We found no detectable benefit in this setting. A faster observer or
different diffusion or binding kinetics could give another result.

The aligned 300 DA reference averaged 1.265 D1, 0.772 D2, 0.166 D3,
0.217 D4 and 0.277 D5 binding events per pulse. The corresponding
pure-D1 and pure-D2 arrays at fixed site number gave 0.532 and 0.195
bits. Doubling mixed receptor counts gave 0.448 bits. The optional
50% attenuation for simultaneously bound D1-D2 pairs changed readout
without changing a single binding event. These are assumed gains, not
estimates of the physiological effects of heteromers.

### What the observer remembers

For identical 300 DA pulses in the aligned, channelled geometry:

| Observer | Bits | Held-out log bits | Test accuracy |
|---|---:|---:|---:|
| Absolute receptor activity | 0.2351 | 0.1974 | 47.1% |
| Subtract a 500 ms old sample | 0.2986 | 0.2544 | 49.0% |
| Subtract a 100 ms old sample | 0.5328 | 0.4984 | 55.9% |
| Subtract the instant before the pulse | 0.8972 | 0.8563 | 67.6% |
| Immediate sample, broad pulse | 0.8958 | 0.8562 | 67.6% |
| Immediate sample, diffuse receptors | 0.2863 | 0.2393 | 46.7% |
| Independent source, immediate sample | 0.0002 | -0.0454 | 24.8% |
| No pulse, immediate sample | 0.0008 | -0.0487 | 24.4% |

Remembering the initial state improved the information retained by
this compressed readout by 0.6621 [0.6320, 0.6922] bits. Even the
100 ms old sample gained 0.2977 [0.2799, 0.3154] bits. This is
**side information** supplied to the observer, not new information
created by the same dopamine molecules. It assumes a memory of local
receptor state, not access to which molecules came from the pulse.
Neither the ability to store this state nor its energetic cost has
been established. For absolute activity, silence and independent
addressing gave -0.0009 and -0.0020 corrected bits (24.9% and 24.3%).
Small negative estimates are noise around zero; negative predictive
scores mean the fitted decoder was worse than uniform on test data.

Removing tonic DA gave 1.6065 bits and 88.6% accuracy. This also
frees sites, so it cannot isolate noise from mean occupancy. Pooling
four independent 300 DA responses gave 0.8121 bits and 70.4% accuracy,
but only 0.677 bits/1,000 DA, down from 0.784. A single 1,200 DA
pulse with the same total DA gave 1.4557 bits and 87.1% accuracy.
The repeats are independent reinitializations, not a continuous train.

### DAT is a weak discriminator in this box

| DAT arrangement | Captures | Off binds | Bits |
|---|---:|---:|---:|
| Uniform | 0.392 | 0.346 | 0.2351 |
| Interspine, same total | 0.597 | 0.347 | 0.2349 |
| Uniform, twice as many | 0.776 | 0.345 | 0.2350 |
| 50x association, uniform | 17.58 | 0.315 | 0.2278 |
| 50x association, interspine | 25.29 | 0.297 | 0.2319 |
| 50x association, twice as many | 33.52 | 0.285 | 0.2218 |

Relative to uniform DAT, moving existing transporters changed the score
by -0.00022 [-0.00129, 0.00085] bits; doubling by -0.00009
[-0.00059, 0.00042]. The 50x rows are stress tests, not measured
kinetics. At reference rates **297.96 of 300 particles left the box**,
1.64 were still bound and 0.008 free. This assay can assess near-field
encounters, not distal DAT effects after escape. Halving/doubling D
changed the reference to 0.699/0.073 bits. Transport assumptions matter.

### Efficiency is conditional on the observer and accounting window

For 300 DA the local gross cost was 2,270 ATP and 0.02651 expected
protein hits; charging for return of all escaped molecules gave 2,707
ATP and 0.02843 expected hits. With local costs:

| Observer | Bits/DA | Bits/ATP | Bits/expected hit |
|---|---:|---:|---:|
| Level | 0.000784 | 0.000104 | 8.87 |
| 100 ms old sample | 0.001776 | 0.000235 | 20.10 |
| Immediate sample | 0.002991 | 0.000395 | 33.85 |

The same histories and costs underlie all three rows. Under full
return, the immediate-reference estimate drops to 0.000331 bits/ATP
and 31.57 bits/expected hit. All numbers are conditional on a one-second
presynaptic ledger, not whole-neuron or lifetime efficiencies.

| DA | Level bits/1,000 DA | Immediate bits/1,000 DA | Level test | Immediate test |
|---:|---:|---:|---:|---:|
| 75 | 0.245 | 2.161 | 28.5% | 40.7% |
| 150 | 0.460 | 2.839 | 35.8% | 51.7% |
| 225 | - | 3.016 | - | 60.5% |
| 300 | 0.784 | 2.991 | 47.1% | 67.6% |
| 600 | 1.160 | 2.474 | 66.3% | 84.1% |
| 900 | 1.257 | 1.926 | 79.0% | 91.0% |
| 1,200 | 1.213 | 1.545 | 87.1% | 95.5% |
| 1,450 | 1.125 | 1.311 | 91.4% | 96.7% |
| 3,000 | 0.652 | - | 99.1% | - |

The level maximum on the sampled grid was near 900 DA; 750 and
1,050 gave 1.238 and 1.242 bits/1,000 DA. With an ideal baseline,
225 and 300 DA were nearly tied. The paired differences between 900
and 750, and between 225 and 300, were not resolved across seeds.
These are broad regions on different exploratory grids, not an
identified optimum. The two-bit ceiling necessarily penalizes high
doses. Dashes denote untested pairs.

Local cost per pulse barely changed with dose: returning almost
nothing and charging one action potential plus maintenance favors
larger doses for bits/ATP and bits/hit. With all escaped DA charged
back instead, the largest sampled level ratios were near 1,450 DA
for ATP and 1,350 for hits. No single optimum survives changing
observer, cost boundary and objective. Another useful comparison
would give all candidate observers the same finite, noisy biochemical
memory and explicitly charge its upkeep.

## Equal-dose pulse timing

**A much higher peak did not give a correspondingly larger or more
selective plasticity signal.** At fixed dose the sharp pulse produced
4.12x the peak release rate and 2.37x the peak local DA. Its simulated
D1 peak occupancy change was only 0.21% larger. After 30 minutes the
target's advantage over its strongest neighbor was 0.17% larger in
absolute terms but slightly **smaller relative to the target response**.
These are deterministic model contrasts, not experimental effect sizes
or a measurement of information in bits.

### Design

Using the [preceding pore comparison](#stimulus-dependent-mobilization),
regenerate the 640 s seed-187 histories. Average each arm's final 160
events on a common clock and rescale each mean waveform to exactly 1,450
DA. The unscaled means were 1,493.33 (switching, 0.6 ms total open)
and 1,499.53 (fixed, 2.6 ms). The waveforms include their two closed
gaps, giving elapsed times of 1 and 3 ms. The comparison uses the peak
of the mean waveform, not the previous mean of individual peaks.
Average source-train costs were 18,230 and 18,321 ATP per event, including
maintenance. These are close but not imposed ATP clamps. The isolated
replay controls released dose, not the entire terminal's final inventory.

Compare at identical opening onset, then delay the sharp pulse by
0.707 ms to align mean release times. Target glutamate begins 400 ms
before nominal DA by default. The 2, 4 and 8 um neighbors receive the
same glutamate-derived calcium signal; a second 0.6 um contact receives
no glutamate. Use a matched no-pulse control for each tag and subtract
tonic signaling. See [model, sources and limitations](../sources/pathway.md#equal-dose-pulse-timing).

### Where the peak disappears

| Default single pulse | Sharp | Broad | Relative change |
|---|---:|---:|---:|
| DA delivered | 1,450 | 1,450 | 0% |
| Peak release (DA/ms) | 3,271 | 794 | +312% |
| Peak excess at 0.6 um (uM) | 2.4675 | 1.0425 | +137% |
| Peak excess at 2 um (nM) | 102.02 | 91.26 | +11.8% |
| Peak excess at 4 um (nM) | 11.657 | 11.504 | +1.32% |
| Peak excess at 8 um (nM) | 0.9614 | 0.9574 | +0.42% |
| Target excess area (uM ms) | 4.33515 | 4.32962 | +0.13% |
| Peak target DAT utilization | 92.53% | 84.03% | +8.50 percentage points |
| Peak number beyond 8 um | 315.95 | 314.94 | +0.32% |
| Cumulative DAT capture beyond 8 um | 604.05 | 602.35 | +0.28% |

The sharp transient drove local DAT closer to capacity. However,
only about one extra molecule-equivalent was present beyond 8 um at
the respective maxima. With linear uptake matched to the tonic slope,
target exposure areas were 4.227865 and 4.227850 uM ms and the excess
peak outside 8 um differed by only 0.037%. The nonlinear sink contributes
to the small spillover difference. Both reference arms recaptured
essentially the whole dose over 1.6 s (about 967 DAT-associated ATP).
The loss at the 60 um boundary was about 0.011 DA per pulse.

### Receptors and persistent readout

The near-field receptor signals below are changes **above tonic**.
Width is area/peak over 1.6 s; slow signals can outlast the observation
window. Each family is challenged in isolation.

| Receptor | Peak bound change, sharp (pp) | Broad (pp) | Width sharp / broad (ms) |
|---|---:|---:|---:|
| D1 | 3.3975 | 3.3903 | 82.26 / 82.33 |
| D2 | 6.5294 | 6.5216 | 966.4 / 966.2 |
| D3 | 4.0472 | 4.0423 | 1170.4 / 1170.0 |
| D4 | 5.3292 | 5.3227 | 621.7 / 621.5 |
| D5 | 3.5712 | 3.5668 | 912.3 / 912.1 |

The D1 cAMP, PKA and DARPP-32 Thr34 response integrals increased
0.124%, 0.154% and 0.170%. The D1 calcium/AC1 coincidence integral
increased 0.211%. D2-like challenges suppressed cAMP relative to tonic.
Only D1 drives the long-term AMPA capture model.

| DA-dependent AMPA at 30 min (percentage points) | Sharp | Broad |
|---|---:|---:|
| Target, 0.6 um | 0.00537036 | 0.00535905 |
| Same radius without glutamate | ~0 | ~0 |
| Tagged 2 um | 0.00113948 | 0.00113535 |
| Tagged 4 um | 0.00033779 | 0.00033649 |
| Tagged 8 um | 0.00005842 | 0.00005818 |
| S30: target minus strongest neighbor | 0.00423089 | 0.00422370 |
| S30 / target | 78.782% | 78.814% |

The gain in S30 is just **0.00000719 percentage points**. The 2 um
neighbor grew 0.36% in relative terms, more than the target's 0.21%.
Thus the sharp shape did not meaningfully isolate the target. No noise
model or decoding experiment was used to establish discriminability.

### Timing and controls

| Glutamate-to-DA delay | S30 sharp vs broad, same onset | Same mean release time |
|---|---:|---:|
| -300 ms | -0.952% | +0.097% |
| 0 ms | -0.950% | +0.084% |
| 50 ms | -0.920% | +0.083% |
| 150 ms | -0.213% | +0.083% |
| 300 ms | +0.101% | +0.079% |
| 400 ms | +0.170% | +0.078% |
| 600 ms | +0.236% | +0.077% |
| 800 ms | +0.267% | +0.077% |
| 1000 ms | +0.286% | +0.076% |

The sign change largely disappears after matching the first moment
of release. Negative delay puts DA first: at -300 ms broad S30 was
only 0.00000830 pp, so do not interpret its relative difference alone.
At 300 ms the broad S30 was 0.004605 pp. The timing of glutamate
relative to dopamine mattered far more than compressing the pulse.

With five or ten pulses the onset-matched advantage was +0.207% or
+0.248%. At 16,000 DA it reversed to -0.028%; quadrupling both binding
rates at fixed Kd gave -0.0014%. A fresh-vesicle control gave +0.141%
at the reference dose. This is not a robust preference for sharp release.

### Reproduction

Run `node phase2/waveforms.cjs reference` locally. Substitute a study
name below; append `--csv` to export 226-field summaries. Each neighboring
pair of rows is sharp then broad. All use the research spine geometry;
absolute values can differ in the generated public edition.

| Study | Pairs | Design |
|---|---:|---|
| [reference](waveforms-reference.ndjson) | 15 | Dose, DAT, kinetics, alignment, repeated pulses, neighbor timing |
| [timing](waveforms-timing.ndjson) | 16 | Eight additional delays x two alignment modes |
| [refine](waveforms-refine.ndjson) | 5 | Half shell width, pore step and field steps |
| [fresh](waveforms-fresh.ndjson) | 3 | Initial high-calcium pore, single, five pulses and aligned single |

All 78 arms conserved the imposed dose with maximum absolute extracellular
imbalance below 8.5e-10 DA. Halving the spatial and temporal increments
shifted individual S30 values up to 0.51%, **larger than the small
default waveform effect**. The paired percentage change was more stable:
0.17018% vs 0.17068% for the reference pair and at most 0.00052 percentage
points of change across the five refinement checks. This does not bound
errors from assumed binding rates, geometry, averaged waveforms, tonic
background, the 1 ms signaling clock or the plasticity model.

## Stimulus-dependent mobilization

**A switch can make release faster without making storage permanently
weak. It does not eliminate the cost of refilling.** At equal pore-open
time, the assumed switch more than doubled sustained packet size. At
nearly equal packet size, its clearest advantage was earlier delivery,
not lower ATP consumption. The sign of the pH effect is uncertain, and
neither the switch nor its speed is established for striatal vesicles.
See [equations, evidence and caveats](../sources/pathway.md#stimulus-dependent-mobilization).

### Four-hour comparison

Start each of 96 vesicles with 8,000 DA and 10,000 effective binding
sites, divided equally among ATP, inorganic polyphosphate and protein.
Compare fixed strong binding to an apparent Kd that increases with pH,
ion screening and cation competition. The weak control has fivefold
higher Kd throughout. The stimuli, bouton profiles, slot choices and
pore geometry are matched within each seed. Each event has three
0.2 ms openings with two 0.2 ms gaps and Ca-dependent dilation. The
three seeds (187, 419, 881) are synthetic histories, not independent
biological measurements. Results are arithmetic means, and percent
changes below use ratios of means.

| Final 64 s, across eight boutons | Fixed strong | Switch | Fixed weak |
|---|---:|---:|---:|
| Mean DA per vesicle | 3,844 | 2,758 | 1,424 |
| Mean free DA (mM) | 20.22 | 13.71 | 20.86 |
| Released DA per event | 520 | 1,142 | 454 |
| DA in first 0.2 ms per event | 167 | 206 | 163 |
| Mean event peak (DA/ms) | 1,004 | 2,612 | 960 |
| Low residual Ca, DA/event | 351 | 684 | 329 |
| High residual Ca, DA/event | 688 | 1,601 | 579 |
| Passive loss (DA) | 44,847 | 30,220 | 46,351 |
| ATP consumed (million) | 2.741 | 2.867 | 2.728 |
| Released DA / ATP | 0.0303 | 0.0638 | 0.0267 |
| Expected protein adducts | 29.91 | 29.79 | 29.57 |

Switching vs fixed strong: 2.20x more DA per event (paired range
2.18-2.21x), 23.2% more in the first 0.2 ms, 4.6% more ATP and 32.6%
less late leakage. The lower leak accompanies **28.2% less inventory**.
This is not a demonstration of lower membrane permeability at fixed
cargo. Switching still held 1.94x the reserve of permanently weak binding.
The high/low split describes the same train, not randomized calcium groups.

**Independent silent starts (16 s).** Fixed strong and switching each
lost about 31,370 DA and spent 123,000 ATP, versus 70,051 DA and
138,513 ATP with permanently weak binding. Strong and switching sites
share the same acidic Kd by design. The result establishes that the
implemented switch can stay mostly off in this control; it does not
prove a measured biological switch or a maintenance saving over fixed
strong binding. These short, preloaded controls are not steady states.

**Full four hours.** Fixed strong, switching and weak released 19.81,
43.11 and 17.92 million DA and accumulated 7,164, 7,381 and 7,615
expected quinone plus DOPAL adducts. Switching raised cumulative damage
3.0% relative to fixed strong in all three histories, despite 32.2% less
cumulative passive loss. It released about 5,841 DA per expected hit
versus 2,766 for fixed strong. These are *recycled fluxes*, not distinct
DA molecules or bits of information. Total pump work increased from
68.3 to 82.5 million ATP (+20.9%); whole-terminal ATP increased 4.7%.
The 64 s seed-187 run alone had 253 versus 129 hits, illustrating the
early cost of releasing and recapturing a large preload. Lower leakage
alone does not determine cytosolic exposure or total injury.

The separate four-opening D1 probe gave mean S30 per million ATP of
0.0297, 0.0667 and 0.0249 respectively. Paired switch/fixed ratios
varied from 1.44 to 2.85. This probe sees the total packet, not the
sub-millisecond waveform; it cannot validate a timing benefit. No
absolute neuronal optimum or clinical inference follows from it.

### Equal output instead of equal duration

Could a fixed-affinity vesicle do just as well by keeping the pore open
longer? After 640 s, compare switching at 0.6 ms total open time with a
grid of six fixed durations (2.0 to 3.0 ms in 0.2 ms increments). Select
by absolute mean release difference per seed, **not** ATP or peak rate.
The closest fixed duration was 2.6 ms for all three seeds. These are
near-matches in the final 64 s, not identical stimulus waveforms or a
second four-hour experiment.

| Final window | Fixed 2.6 ms | Switch 0.6 ms |
|---|---:|---:|
| DA/event | 1,454 | 1,448 |
| First 0.2 ms DA | 146 | 271 |
| Mean peak DA/ms | 824 | 3,277 |
| ATP (million) | 2.919 | 2.904 |
| Passive DA loss | 31,808 | 34,064 |
| Expected protein hits | 40.65 | 41.82 |

Release matched within 0.8% per seed. Switching delivered **1.86x**
the early DA and **3.97x** the peak rate, with just 0.5% less ATP,
7.1% more leakage and 2.9% more late hits. This changes the interpretation
of the large DA/ATP advantage at equal duration. It does not show that
faster emptying universally saves energy or prevents injury.

### Mechanism checks

* **Chemical separation, four hours, seed 187.** Fixed strong released
  520 DA/event, pH alone 785, ion response alone 852, both 1,133, and
  reversed pH with ions 590. The reversed pH assumption nearly erased
  the benefit. At 640 s, reversing pH without screening decreased
  release by 29% versus fixed strong. Ion exchange still occurs and
  costs energy in every arm; the ablation removes its affinity effect.
* **Geometry, 640 s, seed 187.** At 0.6 ms total opening time, switching
  released 1,105 DA/event with a single rigid pore, 1,124 with three
  rigid flickers, 1,479 with continuous dilation and 1,493 with both.
  Dilation mattered more than gaps here. Gaps permit redistribution
  without adding exposure, but elapsed time increases.
* **Short pores.** At 0.2 ms total opening time with switching and
  dilation, separating three openings with 0.2 ms gaps raised packet
  size from 476 to 518 but cut early DA from 476 to 95. Most DA now
  exited after the first 0.2 ms. Larger packets need not be faster.
* **Candidate pools.** At 640 s, matched pure ATP, polyP, protein and
  mixed switching pools released 1,459, 1,465, 1,562 and 1,493 DA/event.
  Corresponding early DA was 301, 295, 225 and 279. The protein model
  delivered the largest packet but the least early release. The ranking
  depends on assumed kinetics and is not evidence of constituent identity.
* **Kinetics.** Slowing all binding kinetics tenfold left a 1.92x packet
  gain over its matched fixed control but decreased first-0.2-ms output
  by 15.4%. Slowing ion entry to 2 ms left a 1.68x packet gain but a
  5.1% early decrease. With 20,000 sites instead of 10,000 the late hit
  ratio rose to 1.40 even though passive loss fell. A larger reserve
  does not guarantee safer transmission.

### Reproduction and checks

Run `node phase2/lumens.cjs mobilize` locally, substituting any argument
in the table; `--csv` writes spreadsheet rows instead. Each NDJSON line
is one 106-field summary. The private geometry affects the D1 replay;
the allowlisted offline edition generates anatomy instead. Raw event
data and substep histories can be regenerated in the Pores tab.

| Argument / archive | Runs | Design |
|---|---:|---|
| [mobilize](mobilize.ndjson) | 12 | Four hours, three core arms x three seeds + three chemical controls at seed 187 |
| [mobilize-step](mobilize-step.ndjson) | 2 | Four hours, seed 187, fixed and switching at half steps |
| [mobilize-early](mobilize-early.ndjson) | 44 | Chemistry, geometry and buffer comparisons, 64 and 640 s |
| [mobilize-time](mobilize-time.ndjson) | 30 | Five open durations x three gaps x two affinities, 640 s |
| [mobilize-controls](mobilize-controls.ndjson) | 24 | Matched kinetic, clearance, energy, pH and inventory checks, 640 s |
| [mobilize-output](mobilize-output.ndjson) | 21 | Three seeds x seven duration/affinity settings, 640 s |

133 runs include repeated controls (118 distinct records excluding
display labels). All balance checks passed. Maximum scaled residual
was below 6.8e-11; maximum spatial probe error below 5e-11 DA. The two
four-hour refinements changed the conditioning step from 10 to 5 ms and
pore resolution from 5 to 2.5 microseconds together. Late release changed
by at most 0.12%, early release 0.54%, mean peak 0.22%, late ATP 0.011%
and cumulative hits 0.43%. These checks address numerical accuracy, not
the unknown affinities, buffer retention or extracellular kinetics.

## Individual vesicles

**A large reserve is possible in this model. Whether it is useful depends
on how quickly the bound pool can reach the fusion pore.** With brief
openings, binding and expansion sustained 8.77 times as much total DA at
nearly the same free concentration, but did not lower late leakage. With
complete emptying they sustained 4.30 times the inventory at 60% lower
free concentration. That contrast depends on a strong assumption: full
fusion can liberate all the bound cargo. It is not evidence that a real
small dopamine vesicle has the proposed buffering capacity.

See [mechanisms, evidence and limits](../sources/pathway.md#individual-vesicles).
This is a new assay, not a recalibration of the earlier storage sweep.
The absolute concentrations and fluxes are not directly comparable across
these models. All runs here used the private D1 replay, WT NQO1 and the
peroxide MAO route. Each condition replays the same stimulus and, within
a seed, the same individual fusion choices across 96 vesicle slots.

### Equal starting inventory

At 8,000 DA per vesicle the following is an instantaneous calculation.
The last column is a hypothetical single 0.2 ms pore at this initial
state, **not** the mean event during stimulation.

| Mechanisms | Volume / reference | Free DA | Bound DA | Free mM | DA through pore |
|---|---:|---:|---:|---:|---:|
| Neither | 1.000 | 8,000 | 0 | 396.4 | 2,191 |
| Binding | 1.000 | 1,450 | 6,550 | 71.8 | 402 |
| Expansion | 1.521 | 8,000 | 0 | 260.6 | 1,518 |
| Both | 1.137 | 1,566 | 6,434 | 68.3 | 388 |

Adding water to the binding condition reduced free **concentration** but
increased the **number** of free molecules. Dilution also increases
membrane area. In the first 64 s, binding alone leaked 116,933 DA and
both mechanisms leaked 121,094, despite lower free mM with both.
Compared with neither mechanism, both reduced leakage by 75.3%, release
by 76.6% and expected protein hits by 89.5% during that first minute.
Under complete emptying, both reduced leakage by 72.2% while increasing
release by 33.5%. These transient comparisons include the use of stores
loaded before the clock started.

### Four-hour tests

Mean of three matched seeds (187, 419, 881), initially 8,000 DA per
vesicle. The table describes the **last 64 seconds**, with 160 scheduled
events. Mean content and free concentration are per vesicle. Leakage
and expenditure sum over all eight boutons. Hits are expected quinone
plus DOPAL adducts, not deaths or probabilities. The 96 slots are not
96 independent experiments: neighboring vesicles share their cytosol.

| Opening | Mechanisms | Mean DA | Free mM | DA/event | Leak (k) | ATP (M) | Hits |
|---|---|---:|---:|---:|---:|---:|---:|
| 0.2 ms | Neither | 525 | 26.01 | 146 | 56.1 | 2.536 | 29.29 |
| 0.2 ms | Binding | 4,630 | 26.73 | 151 | 57.6 | 2.538 | 30.07 |
| 0.2 ms | Expansion | 543 | 25.52 | 144 | 57.0 | 2.542 | 29.31 |
| 0.2 ms | Both | 4,601 | 26.20 | 149 | 58.5 | 2.543 | 30.09 |
| Full | Neither | 437 | 21.63 | 450 | 46.6 | 2.627 | 29.26 |
| Full | Binding | 1,879 | 8.67 | 1,934 | 18.7 | 2.936 | 29.94 |
| Full | Expansion | 447 | 21.08 | 461 | 47.0 | 2.634 | 29.28 |
| Full | Both | 1,877 | 8.61 | 1,931 | 18.9 | 2.937 | 29.94 |

Binding accounted for most of the sustained reserve. With brief pores
and both mechanisms, 4,043 of 4,601 mean DA were bound. Free concentration
was 0.75% higher than the unbuffered reference; passive loss was **4.4%
higher**, not lower. Late release rose 2.4% for 0.26% more ATP. With
complete emptying, late release rose 4.29-fold for 11.8% more ATP and
59.4% less leakage. All three seeds gave the same direction for these
release and leakage comparisons. Each slot turned over once in these runs.

Time window matters. Over **all four hours**, brief-pore leakage fell
1.5% and cumulative hits fell from 7,970 to 7,054 (-11.5%). Complete
emptying reduced cumulative hits from 8,636 to 7,758 (-10.2%). Late
hit rates were slightly higher with both mechanisms in both cases. The
early reduction is not a continuously lower injury rate.

The subsequent D1 probe samples only four openings. With both mechanisms
versus neither, the paired ratio of S30 per million ATP ranged from
0.99 to 1.14 for brief pores and 2.21 to 7.20 for complete emptying.
Do not use these few probe events to infer a precise plasticity benefit.
Nor does high DA output alone measure useful synapse-specific information.

### How long must the pore stay open?

Four-hour duration sensitivity, seed 187 only. Entries are ratios for
both mechanisms versus neither at **the same duration**, final 64 s.

| Opening | Mean DA | Free mM | DA/event | Leakage | ATP |
|---|---:|---:|---:|---:|---:|
| 0.2 ms | 8.73 | 1.008 | 1.023 | 1.045 | 1.003 |
| 0.5 ms | 8.95 | 0.999 | 1.080 | 1.033 | 1.004 |
| 1 ms | 8.83 | 0.953 | 1.211 | 0.983 | 1.008 |
| 2 ms | 8.14 | 0.843 | 1.524 | 0.867 | 1.019 |
| 5 ms | 6.67 | 0.654 | 2.293 | 0.670 | 1.046 |
| Full | 4.32 | 0.403 | 4.207 | 0.411 | 1.117 |

At 2 ms both mechanisms retained 3,605 versus 443 DA, released 670
versus 440 DA per event and leaked 41,096 versus 47,380 DA. The change
in sign of leakage between 0.5 and 1 ms is specific to these assumptions,
not a threshold inferred from dopamine recordings. The labile binding
model uses a 0.5 ms relaxation time. Varying it from 0.05 to 5 ms at
fixed 0.2 ms openings changed the final-window event mean from 246 to
233 DA after 640 s. At the same horizon doubling sites from 10,000 to
20,000 raised mean inventory from 5,992 to 8,468 while lowering free
concentration from 40.3 to 25.2 mM and mean release from 235 to 147.

Changing initial pH from 5.5 to 6.5 or voltage from 35 to 0 mV had
little effect on that late window. A persistent change in counterion
shunt from 2 to 32 elementary charges/s/mV moved mean release from
218 to 240. Halving pump activity at the reference shunt reduced it to
165. Initial gradients are not sustained clamps.

### Reproduction

Run `node phase2/lumens.cjs early` from the repository root. Substitute
an argument below to replay its design; append `--csv` for spreadsheets.
The CLI keeps summary rows, not multi-hour event arrays. For replay in
the Vesicles tab choose the same parameters and seed, then export the
selected arm's history and event ledger. Browser public geometry differs
from the private replay, particularly for absolute AMPA contrast.

| Argument / data | Rows | Design |
|---|---:|---|
| [early](lumens-early.ndjson) | 32 | 4k, 8k, 16k, 24k starting DA; four arms and two release modes; 64 s |
| [sustained](lumens-sustained.ndjson) | 24 | Three seeds, four arms and two release modes; four hours |
| [duration](lumens-duration.ndjson) | 8 | Four additional durations, both vs neither; four hours |
| [pore](lumens-pore.ndjson) | 48 | Six durations at 8k or 16k, four arms; 640 s |
| [controls](lumens-controls.ndjson) | 15 | One-factor perturbations; 640 s |
| [step](lumens-step.ndjson) | 16 | 5 ms repeats at 8k and 16k; 64 s |
| [longstep](lumens-longstep.ndjson) | 4 | 5 ms repeats for both vs neither, both modes; four hours |

All 147 runs passed the slot, biochemical and energy checks. There are
146 distinct settings: the 640 s, 0.2 ms, 8k, both-mechanisms reference
was repeated in `pore` and `controls` with identical results. Maximum
scaled residual was below 2.3e-11 and absolute probe imbalance below
1.1e-10 DA molecules. On the 20 matched refinement checks, reducing
conditioning steps from 10 to 5 ms changed mean free mM by at most
0.027%, release by 0.020%, S30 per ATP by 0.094% and late hits by
0.44%. Separately reducing pore substeps from 10 to 2.5 microseconds
changed initial packets by under 0.004% across the four tested fills
and six durations with both mechanisms. These numerical checks do not
constrain the unknown binding, membrane or release parameters.

## Vesicle containment

**The four-hour runs reached a filling plateau, not a unique optimum.**
In a short, preloaded challenge, a peak in AMPA contrast per ATP depended
on the assumed leak law and on accounting for depleted stores. Storage
that looks efficient per ATP can be much less efficient per protein hit.
These are deterministic comparisons, not independent biological samples.
See [model, equations and evidence](../sources/pathway.md#vesicle-containment).

### Common-start ceiling sweep

Start each effective vesicle at 1,000 DA, vary the ceiling, and let
the terminal supply the rest. The following are final 64 s totals
across eight boutons after four hours with WT NQO1, peroxide MAO,
reference synthesis and linear leakage. The mean mM column uses an
assumed 40 nm lumen diameter. A hit is an expected irreversible quinone
or DOPAL protein adduct, not a dead cell. One subsequent 3D D1 probe gives
S30, the target advantage in AMPA retention at 30 minutes, in percentage
points. Efficiency compares S30 to mean million ATP per conditioning
cycle including estimated minimum pumping work to restore net drawdown.

| Ceiling DA | Achieved DA/vesicle | mM | DA released (k) | DA leaked (k) | ATP (M) | Hits | S30 | Efficiency |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 972 | 48.2 | 109 | 117 | 2.76 | 29.16 | 0.00195 | 0.0282 |
| 4,000 | 3,624 | 179.6 | 411 | 435 | 3.46 | 29.15 | 0.00734 | 0.0849 |
| 8,000 | 6,438 | 319.0 | 731 | 773 | 4.19 | 29.25 | 0.01301 | 0.1241 |
| 9,000-16,000 | 6,650 | 329.5 | 755 | 798 | 4.25 | 29.18 | 0.01343 | 0.1264 |

The last eight settings are identical because the loading ceiling no
longer binds. Do not report 9,000 molecules as the optimum or the
plateau as a measured biological concentration. Leakage counts repeated
transits back to cytosol, so it can exceed release. The sustained balance
of production and metabolic loss helps explain nearly unchanged late
adduct counts at fixed supply. That is not true of the prefilled transient.

With a 16,000 ceiling and twice the synthesis capacity, attained content
rose to 8,689 (431 mM). S30 increased 30.9% and ATP cost 12.5% in the
last window. S30 per ATP improved 16.4%, **but hits rose from 29.18 to
58.68, reducing S30 per hit by 34.9%**. The two leakage assumptions
both plateaued: with the quadratic stress test the achieved concentrations
at the highest ceiling were 344 and 422 mM at 1x and 2x synthesis,
respectively. The two laws match at 8,000 molecules; below this point
quadratic leakage is *lower* than linear, not higher.

### Starting with more dopamine is different

For 64 s sweeps hold the ceiling at 16,000. Increasing starting content
from 12,000 to 16,000 gave the following changes. These runs have
different initial DA inventories, not different imposed steady states.

| Outcome | Linear leakage | Quadratic leakage |
|---|---:|---:|
| Mean vesicular concentration | 557 to 638 mM | 541 to 590 mM |
| Passive DA leakage | +14.4% | +19.7% |
| DA released | +14.4% | +9.2% |
| S30 | +10.7% | +4.0% |
| ATP actually spent | +4.0% | +2.2% |
| S30 per ATP including refill | +2.4% | -2.8% |
| Protein hits | 243 to 1,380 | 344 to 2,386 |

With quadratic leakage the refill-adjusted efficiency peaked at 12,000
starting molecules, but 10,000-13,000 were within 1%. The maximum of the
*unadjusted* ratio was at 16,000. Linear leakage gave a broad upper edge
(13,000-16,000 within 1%). Thus the short-run peak was not robust to the
model or accounting choice. In particular, starting at the imposed
ceiling immediately suppresses loading. Raising that common ceiling to
24,000 lowered the linear 16,000-start hit count from 1,380 to 943 and
moved the nominal best linear point to 14,000 without changing the 1%
band. The quadratic best remained 12,000. The strong transient damage
response should not be attributed to passive membrane permeability alone.

### Mechanism controls

Change one setting from the reference at 8,000 starting molecules, 320 s
exposure. Differences are relative to the reference over the last 64 s.
Storage ATP is pumping plus vesicle replacement, not total neuronal cost.

| Change | DA released | Storage ATP | Protein hits | Refill-adjusted S30/ATP |
|---|---:|---:|---:|---:|
| Half VMAT2 capacity | -25.2% | -23.0% | +49.5% | -16.4% |
| Double passive DA leak rate | -10.2% | +19.1% | +17.3% | -14.7% |
| Double H+ permeability | -0.5% | +8.3% | +1.1% | -3.2% |
| Half pump abundance | -24.8% | -24.5% | +6.7% | -13.8% |
| 1.67 instead of 2.5 H+/ATP | -13.2% | +29.9% | +8.9% | -19.5% |
| 80% instead of 20% worn at start | -22.2% | +9.2% | -18.4% | -21.7% |

Lower pump spending can mean less transmitter delivered, not improved
efficiency. Worn material also has reduced fusion participation by
construction. In separate four-hour runs starting 80% worn at a 16,000
ceiling, moving from no replacement to 4x replacement reduced the worn
fraction from 95.2% to 72.9% and raised S30 per ATP 9.7%. Removing the
assumption that worn material is leakier reduced that gain to 2.7%.
Changing replacement barely affected the 320 s run. Replacement cost,
release competence and aging rates are illustrative, not fitted.

### Reproduction and checks

From the repository root, use Node 23 and the existing standard library.
The runner prints one NDJSON record per setting or an optional `--csv`.
It reuses a fixed stimulus, private D1 calcium replay and isolated-packet
DAT kernel within each batch. The public UI uses generated anatomy, so
do not transfer absolute S30 values between the two. The archived files
correspond to these arguments:

| Argument | Records | Purpose |
|---|---:|---|
| [early](containment-early.ndjson) | 16 | 64 s initial fill |
| [pressure](containment-pressure.ndjson) | 16 | Same grid, quadratic leakage |
| [headroom](containment-headroom.ndjson) | 16 | Higher prefill ceiling, both leak laws |
| [sustained](containment-sustained.ndjson) | 16 | Four-hour ceiling sweep |
| [bounds](containment-bounds.ndjson) | 24 | Four-hour supply and leak sensitivity |
| [factors](containment-factors.ndjson) | 9 | One-factor changes, 320 s |
| [aging](containment-aging.ndjson) | 9 | Four-hour renewal and ceiling controls |
| [membrane](containment-membrane.ndjson) | 9 | Same, no age effect on permeability |
| [step](containment-step.ndjson) | 18 | 10 ms instead of 20 ms, six points in each main sweep |

```sh
node --test phase2/containment.test.cjs
node phase2/containment.cjs sustained
node phase2/containment.cjs early --csv
```

Missing optional settings in the first archives mean the reference values
(`supply=1`, `oldLeak=1`, `prefillCap=16000`). In all 133 runs, including
64 four-hour runs, maximum scaled inventory/energy residual was below
2e-11; absolute 3D probe errors were below 2e-10 DA molecules. Halving
the conditioning step at the selected settings changed refill-adjusted
efficiency by at most 0.43%, achieved concentration by at most 0.67% and
late hit counts by up to 3.0%. These are numerical checks, not biological
uncertainty bounds. A single seed, effective vesicle volume, fixed train
and assumed leak and wear laws cannot identify a physiological optimum.

## Persistent terminal profiles

**Persistent traits produced repeatably high adduct counts. Lower NQO1
did not expand the repeat-high group in this experiment.** This is a
paired simulation under imposed trait ranges, not a prevalence estimate,
genotype prediction or an experimentally validated risk threshold.
See [mechanisms and limits](../sources/pathway.md#persistent-terminal-profiles).

### Four-hour matched comparison

[Main results](population-4h.json): seed 187, high duty, allocation A,
peroxide route, 60% mitochondrial source, 20 ms field step, 200 ms
coupling. Three cohorts of 24 profiles, two molecular histories each,
three NQO1 activity fractions and two feedback settings: **864 trajectories**.
Each profile retains the same traits in its 12 runs. The reference is
the continuous WT terminal (316.832 adducts), not the mean of the tested
cohort. High means at least 349 quinone adducts (110% of reference).
Counts exclude DOPAL. P95 is nearest rank from only 48 runs per row.

| Traits | Feedback | Mean at WT / 40% / 5% | 5% P95 | High runs at 5% | High both times at 5% | GPX4 below 95% at 5% |
|---|---|---:|---:|---:|---:|---:|
| Identical | off | 308.85 / 308.85 / 308.85 | 329 | 0/48 | 0/24 | 0/48 |
| Identical | on | 316.81 / 316.81 / 316.81 | 337 | 1/48 | 0/24 | 0/48 |
| Independent ranks | off | 329.19 / 329.21 / 329.17 | 529 | 19/48 | 8/24 | 7/48 |
| Independent ranks | on | 339.13 / 339.25 / 339.23 | 550 | 21/48 | 10/24 | 9/48 |
| Aligned ranks | off | 334.79 / 334.77 / 334.77 | 580 | 18/48 | 9/24 | 8/48 |
| Aligned ranks | on | 349.42 / 349.44 / 349.46 | 601 | 20/48 | 10/24 | 13/48 |

* The repeat-high counts and the counts below 95% inferred GPX4 were
  identical at WT, 40% and 5% within each row. With impairment enabled,
  WT to 5% changed the mean by 0, +0.104 and +0.042 hits respectively.
  No matched count changed by more than one hit. This does not exclude
  rarer outcomes, genotype-dependent changes in other traits, or an
  incorrect NQO1 substrate/turnover model.
* With 5% activity, functional feedback raised mean counts by 7.96, 10.06
  and 14.69 hits. Its interaction with the 5%-minus-WT contrast was
  0.000, +0.125 and +0.063 hits (descriptive profile SE 0.043, 0.069,
  0.034). Feedback amplified injury without a large NQO1-specific effect.
* Mean ATP at 5%, feedback on, was 1423, 1416 and 1397 uM, respectively.
  No run met the previous sustained matrix GSH depletion criterion.
  Worst scaled continuous endpoint ledger residual was <5.7e-11;
  the discrete ledgers and per-hit target allocation balanced exactly.
* The 5% feedback-on ICC estimates were 0.490, 0.986 and 0.966.
  **The first is misleading:** identical terminals cannot have stable
  trait differences. In a separate [fixed-boundary check](population-null.json)
  using the same bin-indexed random streams but no variation in inputs
  from sampled function, the first 24 pairs gave ICC 0.474. All 256
  pairs gave -0.037, with only one repeat-high pair. This checks sampling
  fluctuation; it is not another 256 full feedback profiles. Do not
  infer the size of a persistent effect from a small ICC sample alone.

### What drives the aligned extreme?

Choose the lowest-occupancy profile by design (index 14; **#15** in
the GUI). At 5%, feedback off, the two counts were 589 and 627. With
feedback on, they rose to 653 and 805. Minimum ATP in the second history
fell from 540 to 150 uM and inferred GPX4 reached 84.9%. The same
adduct counts occurred at WT. These are *two* trajectories, not evidence
of a bifurcation, a general rate of collapse, or causality in vivo.

[One-family controls](population-controls.json) for this profile, 5%
activity, feedback on. Revert only the indicated traits to their central
values, using the same molecular seeds. Holding the NQO1 background does
not reset the activity multiplier to WT.

| Held at reference | Repeat 1 hits | Repeat 2 hits |
|---|---:|---:|
| None | 653 | 805 |
| Mitochondrial occupancy, wear and reserve | 599 | 629 |
| VMAT2 and vesicle DA leakage | 347 | 375 |
| NQO1 abundance, stability and FAD | 653 | 805 |
| Matrix GSH import and NADPH supply | 655 | 805 |
| Replacement and delivery | 644 | 765 |
| Astrocytic support | 625 | 798 |

For these histories the storage reset gave the largest change. These
grouped interventions do not separate VMAT2 from vesicle leakage or
estimate population-wide causal effects. The aligned ranks are a
deliberately extreme correlation assumption.

[Field-step control](population-step.json): repeat the low, middle and
high occupancy profiles at 10 ms using 5% activity, both feedback settings.
The low-occupancy case gave 601/622 hits off and 643/825 on, compared with
589/627 and 653/805 at 20 ms. The direction persisted; the absolute shifts
were larger than the matched NQO1 contrast. The second minimum ATP with
feedback was 125 vs 150 uM. No precision claim for near-exhaustion dynamics.

### Reproduction

From the repository root, Node 23, no packages. Each command prints
one JSON report on stdout. The first uses up to ten local CPU workers
and can take several minutes. Add `--csv` to the first command to emit
per-run rows instead. Main arguments: seconds, profile count, design,
seed, MAO route, bin ms, spread, field step ms and optional held family
(`none` by default). The archived main run predates the optional `hold`
metadata field; its parameters match `none`. Its per-profile arrays store
repeat 0 then 1, each ordered off WT/40/5 then on WT/40/5.

```sh
node --test phase2/population.test.cjs phase2/noise.test.cjs
node phase2/population.cjs 14400 24 all 187 peroxide 200 1 20
node phase2/population-checks.cjs hold
node phase2/population-checks.cjs step
node phase2/population-checks.cjs null
```

## Molecular noise

**The high-adduct tail was visible, but it did not expand at 5% NQO1
under this fixed exposure.** The continuous WT replay predicts 316.83
quinone protein hits in bouton 6 over four hours. Define a high count
before comparing arms as at least 110% of that reference (349 hits).
Use the same synthetic input environment and molecular arrival stream
within each triplet. These are modeled terminals, not biological replicates.
See [method and boundaries](../sources/pathway.md#molecular-noise).

### Four hours, allocation A, peroxide, fixed activity

| NQO1 | Mean hits | P95 | P99 | At least 349 (95% Wilson interval) | No NQO1 turns | Mean NQO1 turns |
|---|---:|---:|---:|---:|---:|---:|
| WT | 316.244 | 346 | 359 | 81/2048 (3.19-4.89%) | 82.13% | 0.452 |
| 40% | 316.251 | 346 | 359 | 80/2048 (3.15-4.84%) | 90.77% | 0.163 |
| 5% | 316.248 | 346 | 359 | 80/2048 (3.15-4.84%) | 97.85% | 0.023 |

* Counts differed in 83 of 2,048 WT/5% pairs. One left the high-count
  group and none entered. The paired mean change was +0.0034 adducts
  (Monte Carlo standard error 0.0044). The 5th to 95th percentile range
  within WT was 286-346. No claim of equivalence or genotype safety.
* At WT, matrix GSSG was absent for **93.12% of simulated time**; the
  mean count was 0.07195 vs 0.05808 in continuous WT. The latter is
  also a time average, not the last time point from the older ensemble.
  No terminal in any arm spent a continuous second below 90% of starting
  matrix GSH (10,623 molecules). The per-arm Wilson upper bound is 0.187%.
  In each arm 5/2048 crossed below the 95% GPX4 function proxy at least
  once. These are model-defined thresholds, not cell failure.
* In an illustrative Poisson placement scenario with ten expected WT sites,
  634/1024 terminals had no active site at 5%, yet each arm had 37/1024
  high counts. With shuttle MAO and fixed activity, 35/1024 crossed in
  each arm. A low number of catalytic events is not evidence of absent
  protein. The model gives NQO1 very little substrate to intercept.
* Reducing the boundary bin from 200 to 100 ms gave WT mean GSSG 0.07183
  and 93.13% time at zero. Reducing the underlying field step from 20
  to 10 ms at the original bin gave 0.07263 stochastic vs 0.06139
  continuous, shrinking the relative gap from 23.9% to 18.3%. The
  difference therefore cannot be attributed entirely to molecular noise.
  The finer field also changes the continuous WT adduct reference to
  318.22 and the cutoff to 351. Controls have fewer samples, and bin
  changes redraw event times. Do not interpret a change in their sample
  maxima as a biological effect.

The replay fixes energetic and cytosolic boundaries to isolate one source
of variability. It cannot detect instability caused by feedback through
those boundaries, other genotypic effects, or risks much rarer than the
sample size resolves. The same seeds are reused for sensitivity scenarios;
do not pool them as independent observations.

### Reproduce the stochastic runs

Run from the repository root. Each invocation writes a JSON summary to
stdout; optional `--csv` instead emits every trajectory's counters and
settings. Diagnostics go to stderr. The archived files correspond to
these calls in order: [main](noise-peroxide.json), [shuttle](noise-shuttle.json),
[site counts](noise-copies.json), [boundary refinement](noise-refine.json)
and [field timestep](noise-step.json). No simulation outputs are included
in the public bundle.

```sh
node --test phase2/noise.test.cjs
node phase2/noise.cjs 14400 2048 peroxide 0 187
node phase2/noise.cjs 14400 1024 shuttle 0 187
node phase2/noise.cjs 14400 1024 peroxide 10 187
node phase2/noise.cjs 14400 256 peroxide 0 187 100
node phase2/noise.cjs 14400 256 peroxide 0 187 200 A 10
```

## Continuous fixed-budget study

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
to stdout. `results/` contains the frozen outputs. `preflight.cjs` uses
the hash-checked [historical model](../phase1/README.md#reproduction)
in the checkout, not a new build. No downloads. `gates.cjs` reads the frozen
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
