# Evidence and calibration record

Primary table data extracted from [NIH PMC EFetch, JATS XML, PMC3585935](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=3585935&retmode=xml).
Other records were located through web literature searches of PMC and publisher
pages. These are selected measurements and mechanistic sources, not a systematic
review or individual-cell electrophysiology data. No paper code was used.

## Coupled mouse circuit

**Source and conversion.** [Meza, Lopez-Jury, Canavier and Henny
(2018)](https://doi.org/10.1523/JNEUROSCI.1432-17.2017) studied mouse
nigral dopaminergic neurons. The [ModelDB 235320 record](https://modeldb.science/235320)
identifies the cell as substantia nigra pars compacta. Source:
[dopaminergic.hoc, pinned 2019-05-31 revision](https://github.com/ModelDBRepository/235320/blob/ff95fa9400295bec18d37b552a1334d85b07147c/dopaminergic.hoc),
SHA-256 `54d29a7b6cabc0c8cf76a3ad579e2cb84dfdd4e99c9e5ad02cb9ea6f4a11de42`.
The archive did not declare a repository license; verify redistribution
terms before publication. Optional `node sources/prepare-nigra.cjs <path>`
reads that exact local file as text (`--fetch` retrieves the pinned input).
It transcribes the parent map and extracts 7,930 x/y/z/diameter entries
from the 60 source sections without executing HOC or importing mechanisms.
The bundled numeric data are sufficient to run offline.

The soma is lumped. Each of 57 dendritic sections, the AIS and axonal
path retains its parent. Long paths are divided at traced vertices after
70 um (40 um for axon). Diameters and path lengths determine taper area
and coupling with assumed 1 uF/cm^2 and 150 ohm cm. Source geometry is
not evidence of a physical projection to WT-P270-20. The two preparations,
modeled terminal and synthetic MSN spine positions are independent.

**Electrical assumptions.** [Somatodendritic excitability](https://pmc.ncbi.nlm.nih.gov/articles/PMC6595954/),
[inward pacemaker currents](https://pmc.ncbi.nlm.nih.gov/articles/PMC8456572/)
and [D2 inhibition](https://pmc.ncbi.nlm.nih.gov/articles/PMC6305199/)
motivate the channel families and signs. The Na/K gates, A-current,
CaV1.3, SK, HCN and inward leak are a new reduced model, not reproduction
of any source solver or a fit to same-cell firing. Somatic crossings
increment a local DA proxy for D2/GIRK feedback, separate from striatal
DA. Distal axon crossings schedule terminal arrivals after an assumed
8 ms. The nominal CaV2.1/2.2 contribution is 60:40, Ca decay 12 ms and
cubic drive is normalized to one spike equivalent per isolated arrival.
The terminal still applies its CaV and SNARE gain, D2 feedback and finite
vesicle supply. Conditioning and stand-alone transporter comparisons
use prescribed drive. The four-ion ledger applies to the receiving
cell, not SNc or axonal transport between regions.

[Day et al.](https://www.jneurosci.org/content/28/45/11603) motivate
dendritic NaV and Kv4 sensitivity in MSNs; [Plotkin et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3235762/)
motivate local NMDA and calcium-dependent integration, not a claim that
L-type blockade abolishes plateaus. Kir2, Kv7, BK, NaV and calcium gates
are effective currents; half-voltages, time constants, density gradients
and subtype labels are illustrative. They are enabled in the circuit,
not retrofitted to the L3 or Planert reference experiments.

**Local plasticity.** [Yagishita et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4225776/)
support delayed dopaminergic modulation of D1 spine growth. [Striatal
GluA1 trafficking](https://www.jbc.org/article/S0021-9258(20)55395-7/fulltext)
distinguishes surface delivery from synaptic capture. [Actin-dependent
trafficking](https://doi.org/10.3389/fncel.2014.00381) motivates a link to
the cytoskeleton. The D2 pause is an exploratory extrapolation from
[dopamine-dip learning](https://doi.org/10.1038/s41586-020-2115-1).
Head calcium drives competing local CaMKII and calcineurin/PP1 signals.
Cell-wide PKA above a pathway-specific tonic reference and DARPP-32 gate
a local Ser845 proxy. Their interaction with the calcium tag affects
receptor trapping and Rac1/Cdc42 versus RhoA/cofilin. TrkB/mTOR support
actin assembly. Pool sizes, turnover, actin fractions and head/neck
scaling are assumed. This is not a measured reaction network, prediction
of synapse lifetime, or a reconstruction of individual receptor positions.

## Human microscopy: attribution and limits

Four original JPEG figures are included for offline inspection, as published
in the NLM [PMC Open Data archive](https://pmc.ncbi.nlm.nih.gov/tools/pmcaws/).
Local names replace the first slash of the versioned object key with a hyphen.
`tissue.js` crops and pairs selected panels at display time, sometimes reversing
their order to put a comparator first. Labels outside the images are ours.
The original authors' staining, arrows, brightness and contrast are unchanged.
The studies are independent; fields are not registered, matched longitudinally
or used for fitting. Colors do not indicate comparable protein concentrations.

- Mazumder, Bahar, Shepherd and Prasad (2022), [Post-mortem brain histological
  examination in the substantia nigra and subthalamic nucleus in Parkinson's
  disease following deep brain stimulation](https://doi.org/10.3389/fnins.2022.948523),
  [Fig. 1B](https://pmc-oa-opendata.s3.amazonaws.com/PMC9516394.1/fnins-16-948523-g001.jpg),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Control and PD
  without DBS, not the third PD-DBS column. TH identifies dopamine neurons;
  H&E is a general stain and GFAP highlights astrocytes. Scale bars (50 um)
  are in the original rightmost column.
- Moors et al. (2021), [The subcellular arrangement of alpha-synuclein
  proteoforms in the Parkinson's disease brain as revealed by multicolor
  STED microscopy](https://doi.org/10.1007/s00401-021-02329-9),
  [Fig. 4a](https://pmc-oa-opendata.s3.amazonaws.com/PMC8357756.1/401_2021_2329_Fig4_HTML.jpg),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Deconvolved
  STED: merged channels vs. one channel of the same nigral neuron with a
  Lewy body. The Ser129-p stain detects a phosphorylated form, not total
  alpha-synuclein. Bars: 5 um.
- Kandratavicius, Monteiro, Hallak, Carlotti, Assirati and Leite (2013),
  [Microtubule-Associated Proteins in Mesial Temporal Lobe Epilepsy with and
  without Psychiatric Comorbidities and Their Relation with Granular Cell
  Layer Dispersion](https://doi.org/10.1155/2013/960126),
  [Fig. 2a-d](https://pmc-oa-opendata.s3.amazonaws.com/PMC3771259.1/BMRI2013-960126.002.jpg),
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Control vs.
  epilepsy: d/c (hilus) and b/a (granule layer). Surgical and autopsy
  acquisition differ. Regional MAP2 immunoreactive area is not a cell or
  spine count; it changed in different directions across regions. Bar: 50 um.
- Liu, Dzurova, Al-Kaaby, Mills, Sisodiya and Thom (2020), [Granule Cell
  Dispersion in Human Temporal Lobe Epilepsy: Proteomics Investigation of
  Neurodevelopmental Migratory Pathways](https://doi.org/10.3389/fncel.2020.00053),
  [Fig. 1](https://pmc-oa-opendata.s3.amazonaws.com/PMC7090224.1/fncel-14-00053-g0001.jpg),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). F-I vs. right
  fields of A-D: NeuN, MAP2, calbindin and ZnT3. Both cases had mesial
  temporal lobe epilepsy. The 50 um reference is in A, right.

Original JPEG SHA-256 digests, keyed by article version:

```text
PMC9516394.1  ba70eff1deda82d47d5eaec98ee63b0775f1a438932673bcfee9dd5421ce8015
PMC8357756.1  ff4535c60661d901e648f374616ca2b31ec8068d181c096d612d70e276d63236
PMC3771259.1  62e235a1deffedd10fda475acb5286c7ba0299b38fcd1ea95404688cd9d48560
PMC7090224.1  e3582db7aae993e18eab5e598f60f3fae9bc27986a256baa93405bfc7daa4f37
```

## Structure coordinates

The wwPDB archive distributes [coordinates under CC0](https://www.rcsb.org/pages/usage-policy).
`backbones.js` is generated numeric data, not a third-party viewer. Each
entry includes its PDB version, chain IDs and SHA-256 of the uncompressed
legacy PDB file. The bytes from PDBe (`www.ebi.ac.uk/pdbe/entry-files/download/pdb<ID>.ent`,
lowercase ID) were matched to the corresponding wwPDB archive record.
For each selected chain, retain ATOM CA with blank or A alternate location,
exclude negative-numbered receptor fusion residues, and round x/y/z in
angstroms to integers in hundredths of an angstrom. Split traces at chain
changes, nonconsecutive residue numbers or distances over 4.5 angstroms.
For VMAT2 and DAT also retain HETATM LDP positions. The rendering uses
orthographic projection, not a simulation of binding or molecular motion.
The 1 nm ruler corresponds to 10 angstroms in the projected plane.

| Protein | PDB ID and chains | Experimental context / primary source |
| --- | --- | --- |
| VMAT2 | 8JTB A | [Human VMAT2 with dopamine](https://doi.org/10.1038/s41422-024-00974-9) |
| DAT | 8Y2D A | [Human DAT with dopamine](https://doi.org/10.1038/s41586-024-07796-0) |
| TH | 7A2G ABCD | [Substrate-free human tetramer](https://doi.org/10.1038/s41467-021-27657-y) |
| MAO-A | 2Z5X A | [Human, harmine complex](https://doi.org/10.1073/pnas.0710626105) |
| MAO-B | 2V5Z A | [Human, safinamide complex](https://doi.org/10.1021/jm070677y) |
| D1-D5 | 8IRR, 8IRS, 8IRT, 8IRU, 8IRV; R | [Xu et al., rotigotine complexes](https://doi.org/10.1038/s41422-023-00808-0); D2 reused for the autoreceptor |
| A2A | 5G53 A | [Human receptor, engineered G protein omitted](https://doi.org/10.1038/NATURE18966) |
| PKA | 4WB5 A | [Human catalytic alpha subunit](https://doi.org/10.1073/pnas.1424206112) |
| PDE10A | 2ZMF A | [Human C-terminal GAF domain](https://doi.org/10.1074/jbc.M800595200) |
| GABA-A | 6HUP ABCDE | [Human alpha1/beta3/gamma2L construct](https://doi.org/10.1038/s41586-018-0832-5) |
| AMPA | 6QKC ABCD | [Rat GluA1/2 core chains](https://doi.org/10.1126/science.aav9011) |
| NMDA | 5UOW ABCD | [Xenopus GluN1/2A/2B core chains](https://doi.org/10.1126/science.aal3729) |
| Alpha-synuclein | 8A9L A | [Yang et al., Lewy fold from human brains with PD, PDD or DLB](https://doi.org/10.1038/s41586-022-05319-3); one ordered chain, not a whole Lewy body |

Experimental constructs, omissions and different species limit interpretation.
No structure establishes an individual donor's protein content or conformation.
The tissue photographs, protein coordinates and electrical calibration are three
distinct evidence sources.

## Feedback and postsynaptic scaffold

Mechanisms below motivate signs and connections, not a fitted human model.
The parameter values and accelerated response times are described in
`README.md`. No disease status is inferred from genotype or vice versa.

- [NQO1 and dopamine-derived quinones](https://pmc.ncbi.nlm.nih.gov/articles/PMC8027776/):
  aminochrome is a substrate; two-electron reduction can be protective but
  products can themselves be redox labile. The model aggregates quinones and
  removes reduced products separately rather than recycling them to dopamine.
- [P187S](https://doi.org/10.1111/febs.12975) destabilizes the native enzyme
  and impairs cofactor binding despite a similar crystallographic fold.
  [R139W](https://doi.org/10.1111/febs.14051) showed near-WT recombinant
  kinetics; exon 4 skipping can reduce full-length yield in some cell
  contexts. [Independent stability measurements](https://doi.org/10.1016/j.bbadis.2014.08.011)
  vary with conditions. No study here establishes a fixed percentage for
  dopaminergic neurons. The R139W slider tests a hypothesis, not a diagnosis.
- [D2 autoreceptors in rat striatal slices](https://doi.org/10.1046/j.0953-816x.2000.01443.x)
  regulate adenylyl cyclase, TH Ser40 phosphorylation and synthesis.
  [Human TH structures and activity assays](https://doi.org/10.1038/s41467-021-27657-y)
  show relief of end-product inhibition upon phosphorylation. The reported
  in-vitro dopamine IC50 values (0.49 vs 12.4 micromolar) are not cytosol
  calibration constants; the simulator's cytosolic pool is in model units.
- [Neural retrograde signaling](https://pmc.ncbi.nlm.nih.gov/articles/PMC7209953/)
  and [PGC-1 / NRF1 / TFAM](https://pmc.ncbi.nlm.nih.gov/articles/PMC4823001/)
  support the energy and stress links. Antioxidant NRF2 (NFE2L2) is distinct
  from nuclear respiratory factors. [Neuronal and glial NRF2 competence
  differs](https://pmc.ncbi.nlm.nih.gov/articles/PMC5145800/); the inducible
  response is adjustable, not inferred from a particular donor.
- [MAGUKs and TARP-mediated AMPAR anchoring](https://doi.org/10.1073/pnas.1517045112)
  and [PSD-95-dependent spine growth in hippocampus](https://pmc.ncbi.nlm.nih.gov/articles/PMC2671083/)
  motivate retention and growth terms. Other scaffolds can compensate.
  [Striatal PSD-95 delta-GK mice](https://pmc.ncbi.nlm.nih.gov/articles/PMC4406490/)
  show altered D1/NMDA interactions; a universal decrease in NMDA currents
  from loss of PSD-95 alone is not assumed.

### Additional wwPDB data

`feedback-structures.js` uses the same CC0 coordinate format as `backbones.js`.
The uncompressed wwPDB divided archive and PDBe legacy PDB files matched by
SHA-256. Entry versions and those digests are embedded with the data. Only
deposited alpha carbons and selected ligand coordinates were retained.

| Structure | PDB version, chains | Context |
| --- | --- | --- |
| NQO1 WT | [2F1O](https://www.rcsb.org/structure/2F1O) 1.4 A | [Human, dicoumarol complex](https://doi.org/10.1021/bi0600087); PDB 138/186 correspond to UniProt P15559 Arg139/Pro187 |
| NQO1 P187S | [4CET](https://www.rcsb.org/structure/4CET) 1.3 A | Human, dicoumarol complex; resolved chain ends at 224 |
| NQO1 R139W | [5A4K](https://www.rcsb.org/structure/5A4K) 1.3 A | Human, full-length variant protein, not the exon-skipped product |
| DA-bound TH | [6ZVP](https://www.rcsb.org/structure/6ZVP) 1.2 ABCD | Human TH1 numbering; four LDP ligands, each trace starts at modeled Ser40. Regulatory region is backbone-only; no phosphate modeled |
| PSD-95 PDZ1/2 | [3GSL](https://www.rcsb.org/structure/3GSL) 1.2 A | [Rat tandem PDZ domains](https://doi.org/10.1038/nchembio.498) |
| PSD-95 PDZ3 | [1BE9](https://www.rcsb.org/structure/1BE9) 1.4 A | [Rat PDZ3, CRIPT peptide omitted](https://doi.org/10.1016/S0092-8674%2800%2981307-0) |
| PSD-95 SH3/GK | [1KJW](https://www.rcsb.org/structure/1KJW) 1.4 A | [Rat integrated module](https://doi.org/10.1016/S1097-2765%2801%2900411-7) |

NQO1 is a dimer; each viewer entry isolates a single chain with its FAD
coordinates. Site indices refer to the flattened alpha-carbon trace, not
residue numbers. Dicoumarol is omitted and crystallographic FAD is not a
measure of live occupancy. The PSD-95 modules are independent structures,
not an experimentally determined full-length orientation or donor proteins.

## Minimum step current, not ramp current

[Planert, Berger and Silberberg (2013)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3585935/)
used whole-cell recordings in mouse and rat striatal slices. The paired mouse
tables distinguish labeled Drd1a-EGFP cells from nonfluorescent, putative D2
cells. Methods describe 2.0 s steps around threshold and a separate 1.5 s
ramp. The main mouse comparison used postnatal days 21-32. The following
fields are transcribed from Tables 3 and 4; columns are mean and SD, not SEM.

```text
table,group,measure,control_mean,control_sd,60uM_DA_mean,60uM_DA_sd,n,p
3,D1,minimum_step_pA,334.90,150.10,315.20,139.10,21,0.020
4,D2,minimum_step_pA,246.90,77.12,264.90,82.51,15,0.061
3,D1,baseline_mV,-79.18,2.28,-79.13,3.13,25,0.901
4,D2,baseline_mV,-79.30,2.95,-78.84,2.39,18,0.410
3,D1,threshold_mV,-42.36,2.58,-44.02,3.64,25,0.050
4,D2,threshold_mV,-45.37,4.25,-43.11,4.49,18,0.000
```

The last p-value is reproduced as printed, not interpreted as literally zero.
The sample sizes differ by measure. Table 2's pooled baseline minimum step
means (355.39 and 268.74 pA) and Table 5's 120 uM exposure were **not** mixed
into the paired comparison. The D2 step result is uncertain; changing dopamine
does not universally shift rheobase in one direction at every dose.

[Gertler et al. (2008)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3235748/)
used 20 pA increments from -150 pA and reported dorsal striatal medians of
270 pA (D1, n=35) and 130 pA (D2, n=31). Different ages, baselines, cell
identification and protocols limit comparisons. [Dopamine modulation of tonic
GABA conductance](https://pmc.ncbi.nlm.nih.gov/articles/PMC2707274/) also
illustrates protocol dependence: D2 agonism raised rheobase from a -70 mV
baseline, without a corresponding D1 effect in that test.

## Spatial MSN and intracellular feedback

### Reconstruction provenance

Numeric records were obtained from [ModelDB](https://modeldb.science/help)
(McDougal et al., 2017, *Twenty years of ModelDB and beyond*, J Comput
Neurosci 42:1-10). Cite both the archive accessions and original studies.
No external simulation code, channel libraries or fitted model scripts
were imported. These two repository commits do not specify an open-source
license in their GitHub metadata. The local numeric extracts are not being
relicensed. Check source terms before redistribution.

- Mouse MSN: [ModelDB 237653](https://modeldb.science/237653),
  [Lindroos et al. (2018)](https://doi.org/10.3389/fncir.2018.00003),
  [pinned SWC](https://github.com/ModelDBRepository/237653/blob/5c19f4229b9db5cf4c9a1fef702a3abd2a03c84a/latest_WT-P270-20-14ak.swc).
  WT-P270-20 is a reconstruction-derived, **modified** simulation geometry,
  not unedited histology. See the file header for changes to the soma,
  diameters and axon and the [related reconstruction record](https://doi.org/10.25493/nsx2-3j4).
  Used one soma and 2,128 dendritic vertices (4,206.5 um of centerline);
  skipped three type-2 vertices. The original calibration experiment is a
  separate symmetric geometry. D2 here changes parameters, not the specimen.
- Rhesus LPFC layer III pyramidal cell: [ModelDB 168858](https://modeldb.science/168858),
  [Coskren et al. (2015)](https://doi.org/10.1007/s10827-014-0541-5),
  [study methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC4352129/).
  In the [pinned HHmodel directory](https://github.com/ModelDBRepository/168858/tree/e815b11f5fe1166b706b19c8329641badb263c18/HHmodel),
  `ModelFiles/Feb27n/Feb27n_all.swc` contains a soma, 5,053 basal and 5,994
  apical vertices (8,419.7 um). `Feb27n_spines.txt` supplies the original
  identifiers, SWC attachment IDs, head and attachment XYZ, diameters, and
  classes for 3,607 stubby, 1,273 mushroom and 625 thin contacts.
  `EmpiricalData/PhysiologyAndMorphology.csv`, row `Feb27n-all`, describes
  a 25.7-year-old female rhesus, aged cohort. It gives the resting voltage,
  spike threshold and mean spike counts for 30-330 pA in 50 pA increments.
  The firing curve was used during tuning. It is not a held-out test or a
  generalization to human PFC, all L3 cells, or normal aging.
- Missing neck diameters (3,857 annotations) and values at or below
  0.03 um use assumed widths of 0.34, 0.15 and 0.10 um for stubby, mushroom
  and thin contacts. Head-to-attachment distance minus half the head
  diameter, floored at 0.09 um, is only a length proxy. Initial resistance
  is `1.91 * length / width^2` clipped to 4-1200 MOhm. The corresponding
  current and Ca coupling are illustrative; see [Grunditz et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6671740/)
  on electrical compartmentalization. Neither trace supplies the output
  axon used here. Neither supplies organelle or glia positions.

`sources/prepare-traces.cjs` records the exact upstream filenames, SHA-256
digests and commit IDs. The browser uses `sources/traces.js` locally.
To reproduce it from already obtained text files, run
`node sources/prepare-traces.cjs <directory>` from the project root with
the four unmodified files under their original basenames. The explicit
`--fetch` option instead requests only those pinned text records; it is
never invoked by the app. The converter validates digests and numeric
fields before writing. No installation is required.

### Biological motivation and limits

- [Mitochondrial localization and dynamics](https://pmc.ncbi.nlm.nih.gov/articles/PMC7373250/)
  and [neuronal mitostasis](https://www.cell.com/neuron/fulltext/S0896-6273(17)30924-8)
  motivate movement, DRP1 fission, MFN fusion and damage tagging. The
  probabilities, minimum resident fraction and PINK1 clearance timer are
  not measured rates. [Respiratory energy transduction](https://pmc.ncbi.nlm.nih.gov/articles/PMC2659341/)
  motivates the I, III and IV pump terms. The model assumes 4/4/2 proton
  equivalents per electron pair and four gradient units per ATP proxy,
  not a measured ATP yield in either neuron.
- [ARC and AMPA endocytosis](https://pmc.ncbi.nlm.nih.gov/articles/PMC1784006/)
  motivates the direction of the ARC term. Gene-specific transcription,
  allocation of finite ribosome capacity, delivery and degradation are
  hypotheses rather than transcriptomic or proteomic fits.
- [Astroglial K and glutamate clearance](https://pmc.ncbi.nlm.nih.gov/articles/PMC4539499/)
  and [Kir4.1 buffering](https://pmc.ncbi.nlm.nih.gov/articles/PMC8508600/)
  motivate coupled extracellular and astrocyte pools. The shell dimensions,
  25 um proximity criterion, diffusion and clearance rates are model choices.
  [Schafer et al. (2012)](https://doi.org/10.1016/j.neuron.2012.03.026)
  studied activity- and complement-dependent microglial pruning in the
  developing retinogeniculate system. Applying this motif to damage in an
  adult MSN or aged L3 neuron, and its timing, are speculative.
- [Plotkin, Day and Surmeier (2011)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3235762/)
  report distal input clustering, roughly 12 uncaged spines and intervals of
  2 ms, and contributions of NMDA and voltage-dependent calcium channels.
  The teaching train borrows the count and spacing, not the experimental
  uncaging strength, distance threshold, spine geometry or plateau time.
- [Synaptic energy use and supply](https://www.cell.com/neuron/fulltext/S0896-6273(12)00756-8)
  and [local mitochondrial energy regulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC11139648/)
  motivate pump costs and ER-mitochondrial calcium exchange. The sign and
  strength of the MCU-to-energy link can be context dependent. The model
  assumes positive coupling; ATP demand, Ca buffering, sodium load, K
  feedback, vesicle fusion and nuclear response rates are illustrative.
  No measurement of NQO1 or the incoming dopamine terminal sets MSN ATP.

## Mechanism search notes

**VMAT2 lab.** [SLC18 transporters, section 3.1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3727660/)
and [regulation of DAT and VMAT2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4630566/)
describe two lumenal protons exchanged per monoamine and the gradient supplied
by V-ATPase. [Neurotransmitter cycle and quantal size](https://www.cell.com/neuron/fulltext/S0896-6273(07)00668-X)
discusses the energetic contribution of vesicle acidification. In [cultured
midbrain neurons](https://www.jneurosci.org/content/20/19/7297), increasing
VMAT2 expression affected quantal size and frequency. This supports a link
between storage and release, not a specific multiplier, pool ratio or time
constant for a striatal terminal. The application compares relative activity,
not a drug dose or a change in measured protein abundance.

| Topic | Findings used and limits |
|---|---|
| Synthesis, storage, autoregulation and recycling | [Best et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC2755466/) describe TH, AADC, vesicular transport, feedback and DAT. [Dopamine metabolism](https://doi.org/10.1371/journal.pone.0002444) and [terminal determinants](https://pmc.ncbi.nlm.nih.gov/articles/PMC2759407/) support the pathway layout, not the simulator rates. |
| Receptor families and signaling | [IUPHAR Review 13](https://pmc.ncbi.nlm.nih.gov/articles/PMC4280963/) describes D1/D5 and D2/D3/D4 coupling, DARPP-32 and arrestin signaling. [Akt/GSK3 review](https://doi.org/10.3389/fnmol.2011.00038) and [D2/PLC/IP3/calcineurin study](https://www.jneurosci.org/content/20/24/8987) motivate other branches. Relative expression is adjustable, not a transcriptomic estimate. |
| Receptor complexes | [Higher-order oligomers](https://pmc.ncbi.nlm.nih.gov/articles/PMC3925975/) reports cell assays, rat tissue association and localization; [D2 trans-inhibition](https://pmc.ncbi.nlm.nih.gov/articles/PMC9463353/) describes partner-dependent functional effects. Neither fixes endogenous stoichiometry here. [Evidence against D1/D2 heteromers](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492915/) motivates off-by-default status. |
| Synaptic input | [GABA and SPN activity state](https://doi.org/10.1371/journal.pbio.3002483) reports a GABA-A reversal near -60 mV in mouse slices. [Dendritic excitability](https://www.jneurosci.org/content/28/45/11603) supports cell-type-dependent dopamine modulation of dendritic calcium. |
| Learning | [Yagishita et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4225776/) report a 0.3-2 s D1 window for spine enlargement. [D2 discrimination learning](https://www.nature.com/articles/s41586-020-2115-1) reports accumbens D2 detection of dips as short as 0.4 s and A2A dependence. [Timing models](https://doi.org/10.1371/journal.pcbi.1008078) motivate a coincidence gate. Population gains and the use of one timing curve for both types are extrapolations. |
| Spine loss | [Aging review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3654095/) documents region- and species-dependent changes, sometimes fewer spines with larger remaining heads. [Day et al.](https://doi.org/10.1038/nn1632) and [MEF2 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC2878643/) support selective pruning in particular dopamine-depletion models, not a general rule for all disease or aging. |
