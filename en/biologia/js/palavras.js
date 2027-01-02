'use strict';
/* palavras.js — o glossário: termo | definição em linguagem comum | capítulo. Alimenta a palavra do dia, os cartões e o capítulo Glossário. */
const PALAVRAS = `Autopoiesis | Making oneself. It is what a cell does and a machine doesn’t. | fundamentos
Homeostasis | Keeping the inside steady while the outside changes: temperature, salt, sugar. | fundamentos
Metabolism | The sum of all the chemical reactions of a living thing. | fundamentos
Autotroph | A living thing that makes its own food, with light or with chemical reactions. | fundamentos
Heterotroph | A living thing that has to eat others. | fundamentos
Emergence | When the whole does what no piece does on its own. A neuron doesn’t think; billions do. | fundamentos
Hypothesis | A guess that can be tested and that can turn out wrong. | metodo
Control group | The group that doesn’t get the treatment and serves for comparison. | metodo
Placebo | A make-believe treatment, to discount the effect of believing. | metodo
Double-blind | A test in which neither the patient nor the examiner knows who took what. | metodo
P-value | The chance of a result like this appearing by luck alone. | metodo
Correlation | Two things that vary together. It doesn’t prove that one causes the other. | metodo
Polar | A molecule with one positive side and one negative, like water. | agua-e-sais
Hydrogen bond | A weak attraction between a hydrogen of one molecule and the oxygen or nitrogen of another. | agua-e-sais
Buffer | A mixture that holds the pH when acid or base arrives. | agua-e-sais
Ion | An atom or molecule with an electric charge, because it lost or gained electrons. | agua-e-sais
Trace element | An element needed in a tiny dose, like iodine, zinc and copper. | agua-e-sais
Monosaccharide | The smallest of the sugars: glucose, fructose, galactose. | acucares-e-gorduras
Polysaccharide | Hundreds of sugars in a chain: starch, cellulose, glycogen. | acucares-e-gorduras
Fatty acid | A long tail of carbons, the building piece of fats. | acucares-e-gorduras
Unsaturated | A fatty acid with one or more bends, from a double bond. It makes oil. | acucares-e-gorduras
Phospholipid | The piece of the membrane: a head that likes water, two tails that flee from it. | acucares-e-gorduras
Amino acid | The piece of proteins. There are 20 common types. | proteinas
Peptide bond | The join between two amino acids. When it forms, it releases one water. | proteinas
Denature | To lose shape, through heat or acid, without losing the order of the pieces. | proteinas
Chaperone | A protein that helps others fold properly. | proteinas
Prion | A wrongly folded protein that bends its neighbors. It causes mad cow disease. | proteinas
Enzyme | A protein that speeds up a reaction and comes out of it intact. | enzimas
Active site | The slot of the enzyme, where the substrate goes in. | enzimas
Substrate | What the enzyme transforms. | enzimas
Activation energy | The push a reaction needs to start. The enzyme lowers it. | enzimas
Cofactor | The enzyme’s helper: a metal or a vitamin. | enzimas
Allostery | Touching one point of the protein and changing another, far from there. | enzimas
Prokaryote | A living thing without a nucleus: bacteria and archaea. | citologia
Eukaryote | A living thing whose cells have a nucleus: animals, plants, fungi, algae, amoebas. | citologia
Cytoplasm | Everything between the membrane and the nucleus. | citologia
Resolution | The smallest distance at which two points are still seen as separate. | citologia
Cell theory | Every living thing is made of cells, and every cell comes from another. | citologia
Magnification | How many times bigger the picture is than the thing. | citologia
Lipid bilayer | The two sheets of phospholipid that form the membrane. | membrana
Osmosis | The passage of water to the side with more dissolved in it. | membrana
Diffusion | The spreading of a substance from where there is a lot to where there is little. | membrana
Active transport | Carrying something against the current, spending ATP. | membrana
Aquaporin | A channel in the membrane that lets only water through. | membrana
Endocytosis | Swallowing something with a fold of the membrane. | membrana
Phagocytosis | Swallowing a large particle, like a bacterium. | membrana
Hypotonic | Water with less solute than the cell. The cell swells. | membrana
Hypertonic | Water with more solute than the cell. The cell shrivels. | membrana
Isotonic | Water with as much solute as the cell. Nothing changes. | membrana
Plasmolysis | The plant cell shrivels, and the membrane comes away from the wall. | membrana
Cotransport | A door that only turns with two passengers, such as sodium and glucose. | membrana
Desmosome | A snap button that fastens one cell to another. | membrana
Gap junction | A tunnel between two neighboring cells. | membrana
Mitochondrion | The organelle that uses oxygen to make ATP. It was once a bacterium. | organelas
Ribosome | The machine that assembles proteins by reading the RNA. | organelas
Endoplasmic reticulum | A maze of membranes where proteins and fats are made. | organelas
Golgi apparatus | The cell’s shipping department: it finishes proteins and puts an address on them. | organelas
Lysosome | The cell’s pouch for digestion and recycling. | organelas
Peroxisome | A pouch that burns long fats and disarms hydrogen peroxide. | organelas
Cytoskeleton | The threads that give the cell its shape and serve as tracks. | organelas
Endosymbiosis | One living thing inside another. That is how we gained mitochondria. | organelas
Autophagy | The cell digests its own old parts. | organelas
Mitochondrial DNA | The mitochondrion’s ring of 37 genes, which comes only from the mother. | organelas
ATP | The cell’s energy coin. It is worth 30 kilojoules per mole. | respiracao
Glycolysis | The breaking of glucose into two halves, without oxygen. It yields 2 ATP. | respiracao
Krebs cycle | The wheel of the mitochondrion that releases the carbon dioxide from food and loads up electrons. | respiracao
Respiratory chain | A row of proteins that passes electrons along to oxygen and pumps protons. | respiracao
ATP synthase | The turbine of the mitochondrion and the chloroplast. It spins with protons and makes ATP. | respiracao
Fermentation | A way of getting energy from sugar without oxygen. It yields little and leaves lactate or alcohol. | respiracao
Pyruvate | What is left of glucose split in half, with three carbons. | respiracao
NADH | A bucket of electrons: it carries them from food to the chain. | respiracao
Brown fat | Fat that burns to make heat, not ATP. | respiracao
Chlorophyll | The green pigment that captures light. | fotossintese
Stroma | The fluid of the chloroplast, where sugar is assembled. | fotossintese
Thylakoid | The green stacks of the chloroplast, where light becomes chemical energy. | fotossintese
Calvin cycle | The assembly line that captures carbon dioxide and makes sugar. | fotossintese
Rubisco | The enzyme that takes carbon dioxide from the air. | fotossintese
C4 plant | A plant that concentrates carbon dioxide near rubisco, like corn and sugarcane. | fotossintese
Compensation point | The light at which a plant makes as much as it spends. | fotossintese
Limiting factor | What is in short supply and holds back the rest. | fotossintese
Photorespiration | The waste when rubisco grabs oxygen by mistake. | fotossintese
Carotenoid | A yellow or orange pigment, which also protects from too much sun. | fotossintese
Chromatid | One of the two copies of a chromosome before they separate. | divisao
Centromere | The point that holds the two chromatids and where the spindle grabs on. | divisao
Spindle | The threads that pull the chromosomes in division. | divisao
Cytokinesis | The final cut, which makes two cells out of one. | divisao
Telomere | The worn tip of the chromosome, which gets shorter with each copy. | divisao
Apoptosis | The cell’s orderly self-dismantling, without a mess. | divisao
Oncogene | A gene that, when damaged, tells the cell to divide nonstop. | divisao
Interphase | The part of the cycle between two divisions, when the cell works and copies its DNA. | divisao
Cyclin | A protein that rises and falls on each lap and pushes the cell’s clock. | divisao
Tumor suppressor | A gene that puts the brake on division, like p53’s. | divisao
Metastasis | A tumor that broke loose and grew far from where it was born. | divisao
Necrosis | Death of a cell by accident: it bursts, and the place becomes inflamed. | divisao
Gamete | An egg, a sperm or the sperm cell of a pollen grain: the cell with half the chromosomes. | meiose
Haploid | With a single set of chromosomes: n. | meiose
Diploid | With two sets, one from each side: 2n. | meiose
Crossing over | The swapping of pieces between the two chromosomes of a pair. | meiose
Homologous chromosomes | The pair of chromosomes on the same subject, one from the mother and one from the father. | meiose
Nondisjunction | When a pair doesn’t separate and the gamete leaves with one too many or one too few. | meiose
Aneuploidy | Having one chromosome too many or too few. | meiose
Trisomy | Three copies of one chromosome, like 21 in Down syndrome. | meiose
Triploid | With three sets of chromosomes, like the banana: 3n. | meiose
Cohesin | The ring of protein that holds the copies of a chromosome together. | meiose
Nucleotide | The letter of DNA and RNA: sugar, phosphate and base. | dna
Double helix | The shape of DNA: two twisted strands, letters on the inside. | dna
Replication | The copying of DNA. Each copy ends up with one old strand and one new. | dna
DNA polymerase | The enzyme that copies DNA and checks what it wrote. | dna
Histone | The protein spool that DNA winds around. | dna
Genome | The complete set of a living thing’s DNA. | dna
Nucleosome | A stretch of DNA wound around eight histones, like thread on a spool. | dna
Chromatin | DNA together with the proteins that wrap it. | dna
Chargaff’s rule | In double-stranded DNA there is as much A as T, and as much C as G. | dna
Transcription | Copying a gene from DNA to RNA. | expressao
Translation | Reading the RNA and assembling the protein. | expressao
Codon | Three letters of RNA that ask for an amino acid or say stop. | expressao
Anticodon | The three letters of transfer RNA that fit onto the codon. | expressao
Exon | The piece of the gene that stays in the finished RNA. | expressao
Intron | The piece that is cut out. | expressao
Template strand | The DNA strand the polymerase reads to make RNA. | expressao
Coding strand | The other strand: same as messenger RNA, with T in place of U. | expressao
Selenocysteine | The 21st building block of proteins, with selenium. You use it in 25 of them. | expressao
Promoter | The stretch of DNA where the reading of the gene begins. | regulacao
Transcription factor | A protein that sticks to DNA and turns a gene on or off. | regulacao
Operon | A group of bacterial genes that turn on and off together. | regulacao
Epigenetics | Marks on DNA that change how a gene is used without changing the letters. | regulacao
MicroRNA | A very short RNA that silences messages. | regulacao
Stem cell | A cell that can still become several types. | regulacao
Repressor | A protein that sits on the DNA and locks a gene. | regulacao
Imprinting | A gene that works only in the copy from the father, or only in the one from the mother. | regulacao
RNA interference | Short RNA that has the messenger with matching letters chopped up. | regulacao
Mutation | Any change in the letters of DNA. | mutacoes
Mutagen | What increases mutations: ultraviolet, X-rays, smoke. | mutacoes
Deletion | The loss of a piece of DNA. | mutacoes
Transposon | A gene that jumps from one place to another in the genome. | mutacoes
Polyploidy | Having three or more sets of chromosomes. Common in plants. | mutacoes
Silent mutation | A letter change that doesn’t change the amino acid. | mutacoes
Anticipation | A disease that appears earlier each generation, because a repeated stretch grows. | mutacoes
Ames test | Checking in bacteria whether a substance causes mutation. | mutacoes
Allele | Each of the versions of a gene. | mendel
Genotype | The versions of genes that a living thing carries. | mendel
Phenotype | What is seen or measured: color, height, disease. | mendel
Homozygote | With two identical versions of the gene. | mendel
Heterozygote | With two different versions. | mendel
Dominant | The version that shows even with a single copy. | mendel
Recessive | The version that only shows in a double dose. | mendel
Chi-square | A calculation that says whether the gap between expected and counted fits within luck. | mendel
Codominance | Both versions appear together, as in AB blood. | alem-de-mendel
Incomplete dominance | The heterozygote falls in the middle: red with white gives pink. | alem-de-mendel
Epistasis | One gene that hides the effect of another. | alem-de-mendel
Pleiotropy | One gene that affects several traits. | alem-de-mendel
Polygenic inheritance | Many genes of small effect added together, as in height. | alem-de-mendel
Penetrance | Of those who have the gene, the share who show the trait. | alem-de-mendel
Expressivity | How strongly the trait appears in those who have it: a lot or a little. | alem-de-mendel
Heritability | In a group, the share of the differences that comes from differences in genes. | alem-de-mendel
Bombay phenotype | Looks like O blood, but lacks the hook where A and B attach. | alem-de-mendel
Genetic linkage | Neighboring genes on the chromosome, inherited together almost always. | ligacao
Centimorgan | The distance between genes that gives 1% of swaps. | ligacao
Recombinant | A child with a combination that wasn’t in either of the parents’ chromosomes. | ligacao
Locus | A gene’s address on the chromosome. | ligacao
Cis and trans | Whether two alleles live on the same strand of the pair or on different ones. | ligacao
Interference | One swap gets in the way of another near it on the same chromosome. | ligacao
Genome-wide scan | Searching, in many people, for letters more common in those with the disease. | ligacao
Pedigree | The drawing of a family showing who has the trait and who doesn’t. | genetica-humana
Carrier | Someone who has one copy of the recessive gene and doesn’t have the disease. | genetica-humana
Autosome | Any chromosome that isn’t X or Y. | genetica-humana
Consanguinity | Blood kinship between the parents. | genetica-humana
Karyotype | The picture of the chromosomes in order. | genetica-humana
Exome | The part of DNA that becomes protein, 1% to 2% of the total. | genetica-humana
Variant of uncertain significance | A different letter that no one yet knows to be harmful or not. | genetica-humana
Pharmacogenetics | How genes change the effect of drugs. | genetica-humana
PCR | A method that copies a stretch of DNA millions of times. | biotecnologia
Plasmid | A small ring of bacterial DNA, used to carry genes. | biotecnologia
Restriction enzyme | A bacterial scissors that cuts DNA at a certain sequence. | biotecnologia
CRISPR | An RNA-guided scissors, which cuts DNA wherever you want. | biotecnologia
Transgenic | A living thing that received a gene from another species. | biotecnologia
Clone | A genetic copy of another living thing. Identical twins are natural clones. | biotecnologia
Sequencing | Reading the letters of DNA in order. | biotecnologia
Gene therapy | Bringing the cell a good copy of a missing gene. | biotecnologia
Base editing | Changing one letter of DNA without cutting both strands. | biotecnologia
Xenotransplantation | Putting an organ from another species into a person. | biotecnologia
Natural selection | Those best adapted leave more offspring, and their genes spread. | evolucao
Adaptation | An inherited trait that helps with surviving or reproducing. | evolucao
Fitness | How many offspring are left, compared with others. | evolucao
Homology | A likeness that comes from the same ancestor, like your arm and the bat’s wing. | evolucao
Analogy | A likeness that comes from the same way of life, not from kinship. | evolucao
Convergence | Distant lines that arrive at the same solution. | evolucao
Vestigial | An organ left over from the past that hardly serves anymore. | evolucao
Sexual selection | The advantage of those who find a mate, even if it hinders survival. | evolucao
Lamarckism | The idea, mistaken, that what the body gains through use passes to the offspring. | evolucao
Directional selection | One extreme has the advantage, and the average moves. | evolucao
Stabilizing selection | The middle has the advantage, and the curve narrows. | evolucao
Disruptive selection | Both extremes have the advantage, and the middle disappears. | evolucao
Genetic drift | A change by chance in gene versions. Strong in small populations. | genetica-de-populacoes
Founder effect | A few start a population and take only part of the variety with them. | genetica-de-populacoes
Bottleneck | When almost all die and the variety goes with them. | genetica-de-populacoes
Gene flow | Genes that pass from one population to another with those who migrate. | genetica-de-populacoes
Hardy-Weinberg equilibrium | The state of a population in which nothing pushes the genes. | genetica-de-populacoes
Effective size | How many actually pass genes on. Usually far fewer than the number you count. | genetica-de-populacoes
Selective sweep | A useful gene rises fast and takes its chromosome neighbors along. | genetica-de-populacoes
Cline | A gradual change in a trait across the map. | genetica-de-populacoes
Ancestry | Which peoples the stretches of your DNA came from. | genetica-de-populacoes
Species | In general, a group whose members interbreed and have fertile offspring. | especiacao
Speciation | The process by which one species becomes two. | especiacao
Allopatry | Living separated by a geographic barrier. | especiacao
Sympatry | Living in the same place. | especiacao
Hybrid | The offspring of two species, like the mule. | especiacao
Adaptive radiation | Many species arising quickly from one, each with its own trade. | especiacao
Parapatry | A species born between neighbors that still meet along a strip. | especiacao
Peripatry | A species born from a few isolated at the edge or on an island. | especiacao
Reinforcement | When mixed offspring do worse, the preference for one’s own kind grows. | especiacao
Hybrid zone | A strip where two forms meet and cross. | especiacao
Punctuated equilibrium | A long time almost the same, with change packed into a short time. | especiacao
Taxonomy | The art of naming living things and putting them in groups. | classificacao
Clade | An ancestor and all of its descendants. | classificacao
Phylogeny | The family tree of species. | classificacao
Sister group | A group’s closest relative on the tree. | classificacao
Domain | The largest of life’s divisions: bacteria, archaea and eukaryotes. | classificacao
Holotype | The kept specimen that ties the name to the species. | classificacao
Paraphyletic | A group with the ancestor and only part of its descendants, like reptiles without birds. | classificacao
Polyphyletic | A group of loose tips, without the common ancestor, like the animals that fly. | classificacao
Identification key | A line of questions that leads to the name of an animal or plant. | classificacao
LUCA | The last common ancestor of everything alive today. | origem-da-vida
RNA world | The hypothesis that RNA did the work of DNA and proteins at the start. | origem-da-vida
Ribozyme | RNA that works as an enzyme. | origem-da-vida
Protocell | A bubble of fat with chemistry inside, before the first cell. | origem-da-vida
Chemosynthesis | Making food with the energy of chemical reactions, without light. | origem-da-vida
Homochirality | The fact that life uses only one of the two mirror forms of molecules. | origem-da-vida
Biogenesis | The idea that every living thing is born from another living thing. | origem-da-vida
Heterotrophic hypothesis | The first cell ate ready-made molecules. | origem-da-vida
Autotrophic hypothesis | The first cell made its own food, with energy from the rocks. | origem-da-vida
Fossil | The remains or mark of an ancient living thing kept in rock. | tempo-geologico
Half-life | The time in which half of a radioactive material breaks down. | tempo-geologico
Stratum | A layer of rock. | tempo-geologico
Mass extinction | The disappearance of a large share of species in a short time. There were five big ones. | tempo-geologico
Stromatolite | Layered rock made by mats of bacteria. | tempo-geologico
Relative dating | Saying what came before and what came after, from the layers. | tempo-geologico
Pangaea | The single continent, from about 335 to 200 million years ago. | tempo-geologico
Gondwana | The southern half of Pangaea, from which South America and Africa came. | tempo-geologico
Hominin | Our line, since the split from the chimpanzee. | evolucao-humana
Bipedalism | Walking on two feet. | evolucao-humana
Neanderthal | A people that were cousins of ours, who lived in Europe and Asia until 40 thousand years ago. | evolucao-humana
Denisovan | An ancient people of Asia, discovered through DNA in 2010. | evolucao-humana
Megafauna | The giant animals that vanished at the end of the last ice age. | evolucao-humana
Foramen magnum | The hole in the skull where the spinal cord comes out. | evolucao-humana
Sambaqui | A mound of shells built by ancient peoples of the Brazilian coast. | evolucao-humana
Capsid | The protein shell of the virus. | virus
Retrovirus | An RNA virus that writes its genes into our DNA, like HIV. | virus
Bacteriophage | A virus that attacks bacteria. | virus
Lytic cycle | The virus multiplies and bursts the cell. | virus
R0 | How many people each sick person infects, on average, when nobody has defenses. | virus
Zoonosis | A disease that passes from animals to people. | virus
Archaeon | A living thing without a nucleus, like a bacterium on the outside and like us on the inside. | procariontes
Peptidoglycan | The material of the bacterial wall. It is what penicillin acts on. | procariontes
Biofilm | A city of bacteria stuck in a slime. | procariontes
Endospore | A hard shell in which the bacterium waits for years. | procariontes
Conjugation | One bacterium passing a plasmid to another. | procariontes
Microbiota | The bacteria and other microbes that live in a body. | procariontes
Protozoan | A single-celled eukaryote that eats, like the amoeba. | protistas
Pseudopod | The “false foot” with which the amoeba walks and swallows. | protistas
Diatom | A single-celled alga with a glass shell. | protistas
Phytoplankton | The microscopic algae and bacteria that float and feed the sea. | protistas
Vector | The animal that carries the parasite from one sick person to another. | protistas
Hypha | The thread that forms the body of the fungus. | fungos
Mycelium | The network of hyphae under the ground or inside wood. | fungos
Mycorrhiza | The partnership between fungus and root: water for sugar. | fungos
Lichen | A fungus and an alga living as one. | fungos
Yeast | A single-celled fungus, like the one that makes bread rise. | fungos
Bryophyte | A plant without vessels: mosses and relatives. | plantas
Pteridophyte | A plant with vessels and without seeds: ferns and relatives. | plantas
Gymnosperm | A plant with naked seeds, without fruit: pine, araucaria, cycad. | plantas
Angiosperm | A plant with flowers and fruit. | plantas
Spore | A cell that, on its own, gives rise to a new living thing. | plantas
Gametophyte | The phase of the plant with n chromosomes, which makes the gametes. | plantas
Sporophyte | The phase with 2n, which makes the spores. | plantas
Stamen | The male part of the flower. The anther, at the tip, makes the pollen. | flores
Pistil | The female part: stigma, style and ovary. | flores
Pollination | Carrying pollen from the anther to the stigma. | flores
Endosperm | The seed’s packed lunch, with three sets of chromosomes. | flores
Cotyledon | The first leaf, already formed inside the seed. | flores
Xylem | The pipes that carry water and salts up from the root. | corpo-da-planta
Phloem | The pipes that carry sugar from the leaf to everywhere else. | corpo-da-planta
Stoma | The pore of the leaf, through which gas goes in and water goes out. | corpo-da-planta
Meristem | The plant tissue that never stops dividing. | corpo-da-planta
Cambium | The layer that thickens the trunk. | corpo-da-planta
Tuber | A fat underground stem, like the potato. | corpo-da-planta
Transpiration | The water the plant loses through its leaves. It is what pulls the whole column. | fisiologia-vegetal
Auxin | The hormone that bends the stem toward the light. | fisiologia-vegetal
Ethylene | The gas that ripens fruit. | fisiologia-vegetal
Phototropism | Growing toward the light. | fisiologia-vegetal
Photoperiod | The length of day and night, which sets the time to flower. | fisiologia-vegetal
Turgor pressure | The push of water that keeps the plant cell firm. | fisiologia-vegetal
Radial symmetry | A body arranged around a center, like the jellyfish. | invertebrados
Coelom | The space of the body where the organs sit. | invertebrados
Cnidocyte | The cell that fires the jellyfish’s sting. | invertebrados
Hermaphrodite | A living thing with both sexes in the same body, like the earthworm. | invertebrados
Protostome | An animal in which the embryo’s first hole becomes the mouth. | invertebrados
Deuterostome | An animal in which the first hole becomes the anus. That is your case and the starfish’s. | invertebrados
Exoskeleton | The skeleton on the outside. | artropodes
Chitin | The material of insects’ shells and of fungal walls. | artropodes
Molting | The changing of the shell, which makes growth possible. | artropodes
Metamorphosis | The change of shape between the young and the adult. | artropodes
Insect trachea | Thin pipes that carry air straight to the cells. | artropodes
Notochord | The rod along the back of the chordate embryo. | vertebrados
Amnion | The bag of water in which the embryo floats, inside the egg or the womb. | vertebrados
Endothermic | Making its own heat, like birds and mammals. | vertebrados
Ectothermic | Using the heat of its surroundings, like lizards and frogs. | vertebrados
Marsupial | A mammal that finishes growing in its mother’s pouch, like the opossum. | vertebrados
Imprinting | Learning forever, in a short window of childhood, whom to follow. | comportamento
Conditioning | Learning that one thing announces another, or that an action has a consequence. | comportamento
Altruism | Helping another at a cost to oneself. | comportamento
Kin selection | Spreading one’s own genes by helping relatives. | comportamento
Pheromone | A chemical message between animals of the same species. | comportamento
Zygote | The first cell, right after fertilization. | embriologia
Blastocyst | The hollow ball of cells that sticks to the uterus. | embriologia
Gastrulation | The folding that creates the three layers of the body. | embriologia
Morphogen | A signal that tells each cell where it is, according to the dose. | embriologia
Hox genes | The genes that mark the regions of the body, from flies to humans. | embriologia
Morula | The solid little ball of cells of day four. | embriologia
Implantation | The blastocyst sticks to the uterus and buries itself in it. | embriologia
Blastopore | The first hole in the embryo, which becomes the mouth or the anus. | embriologia
Foramen ovale | The hole in the fetal heart, which closes at birth. | embriologia
Epithelium | A tissue of cells stuck together, which covers and lines. | histologia
Connective tissue | Cells scattered in a material they make themselves: bone, tendon, fat, blood. | histologia
Collagen | The protein rope of skin, bone and tendon. | histologia
Osteoblast | The cell that builds bone. The osteoclast takes it apart. | histologia
Platelet | A piece of a cell that plugs the hole in the vessel. | histologia
Fibroblast | The cell that weaves collagen, including the scar’s. | histologia
Fibrin | The threads that make the net of a clot. | histologia
Carcinoma | Cancer that starts in an epithelium. | histologia
Bile | The liver’s detergent, which breaks fat into drops. | digestao
Peristalsis | The wave of squeezing that pushes food along. | digestao
Villus | The little finger of the intestine that absorbs food. | digestao
Pepsin | The stomach’s enzyme, which cuts proteins in acid. | digestao
Lactase | The enzyme that cuts the sugar in milk. | digestao
Emulsification | Splitting a drop of fat into droplets, which is bile’s job. | digestao
Helicobacter pylori | The stomach bacterium that causes ulcers and, sometimes, cancer. | digestao
Alveolus | The little air sac where oxygen passes into the blood. | respirar
Diaphragm | The muscle that pulls air in. | respirar
Hemoglobin | The red protein that carries oxygen. | respirar
Hypoxia | A lack of oxygen in the tissues. | respirar
Surfactant | The lungs’ detergent, which keeps the alveolus from sticking together. | respirar
Residual volume | The air that never leaves the lungs. | respirar
Myoglobin | Hemoglobin’s relative that stores oxygen in muscle. | respirar
Bohr effect | With acid and heat, hemoglobin lets go of more oxygen. | respirar
Systole | The squeeze of the heart. | circulacao
Diastole | The rest, in which it fills. | circulacao
Artery | A vessel that leaves the heart. | circulacao
Capillary | The thinnest vessel, where the exchange takes place. | circulacao
Cardiac output | How much blood the heart pumps per minute. | circulacao
Thrombus | A clot inside the vessel. | circulacao
Nephron | The unit of the kidney: a filter and a long tube. There are a million in each kidney. | rins
Glomerulus | The tangle of capillaries that filters the blood. | rins
Urea | The nitrogen waste from proteins. | rins
Antidiuretic hormone | The message that tells the kidney to hold on to water. | rins
Dialysis | Filtering the blood in a machine when the kidney fails. | rins
Antibody | A Y-shaped protein that sticks to a certain target and marks it. | defesa
Antigen | The piece of the invader that the body recognizes. | defesa
B cell | The cell that makes antibodies. | defesa
T cell | The cell that kills infected ones or commands the others. | defesa
Immune memory | The cells that stay after the infection, ready for the next one. | defesa
Inflammation | Redness, heat, swelling and pain: the vessels open for the army to pass. | defesa
Autoimmunity | When the defenses attack the body itself. | defesa
Neuron | The cell that passes electrical signals. | nervoso
Synapse | The point at which one neuron speaks to another. | nervoso
Action potential | The neuron’s impulse: a jump in voltage that runs along the wire. | nervoso
Myelin | The fatty coat that makes the impulse leap. | nervoso
Neurotransmitter | The molecule that crosses the synapse carrying the message. | nervoso
Plasticity | The brain’s ability to change its own connections. | nervoso
Cone | The eye cell that sees colors. | sentidos
Rod | The eye cell that sees in the dark. | sentidos
Cochlea | The snail of the ear, where sound becomes a signal. | sentidos
Proprioception | Knowing where your body is without looking. | sentidos
Hormone | A chemical message that travels in the blood. | hormonios
Insulin | The hormone that stores sugar in the cells. | hormonios
Pituitary gland | The pea-sized gland that commands the others. | hormonios
Negative feedback | The product slows its own manufacture, like a thermostat. | hormonios
Circadian rhythm | The body’s clock of about 24 hours. | hormonios
Actin | The thin thread of the muscle, which is pulled. | movimento
Myosin | The thick thread, which pulls. | movimento
Sarcomere | The unit that shortens when the muscle contracts. | movimento
Tendon | The rope that holds muscle to bone. | movimento
Ligament | The band that holds bone to bone. | movimento
Osteoporosis | Bone with less mass, which breaks easily. | movimento
Ovulation | The egg’s departure from the ovary. | reproducao
Follicle | The pouch of the ovary where the egg matures. | reproducao
Endometrium | The lining of the uterus, replaced at each cycle. | reproducao
Placenta | The organ that links mother and baby without mixing their blood. | reproducao
Spermatogenesis | The making of sperm, which takes some 70 days. | reproducao
Ecosystem | The living things of a place plus the air, water, soil and light. | ecologia
Producer | One that makes food with light: plants, algae, cyanobacteria. | ecologia
Decomposer | One that returns salts to the soil: fungi and bacteria. | ecologia
Niche | A species’ trade: what it eats, where and when. | ecologia
Keystone species | The one that holds up many others. Take it out and the web collapses. | ecologia
Succession | The replacement of species until the forest returns. | ecologia
Biomagnification | Poison that gets stronger at each level of the web. | ecologia
Trophic cascade | Touching one level of the web and changing those two or three below. | ecologia
Evenness | How evenly the individuals are divided among the species. | ecologia
Nitrogen fixation | Taking nitrogen from the air and making fertilizer. Only bacteria and archaea know how. | ciclos
Nitrification | Soil bacteria turning ammonia into nitrate. | ciclos
Carbon sink | A place that stores more carbon than it releases: sea, soil, growing forest. | ciclos
Evapotranspiration | The water that goes from the soil and leaves into the air. | ciclos
Mutualism | A relationship in which both gain. | relacoes
Commensalism | One gains, and the other doesn’t even notice. | relacoes
Parasitism | One lives at the other’s expense. | relacoes
Mimicry | Looking like another species in order to deceive. | relacoes
Coevolution | Two species that change each other. | relacoes
Epiphyte | A plant that lives on top of another without taking anything from it. | relacoes
Realized niche | The part of the niche where the species really lives, with its neighbors around. | relacoes
Parasitoid | Lives in its host like a parasite and ends up killing it. | relacoes
Biological control | Using a pest’s natural enemy in place of poison. | relacoes
Carrying capacity | How many individuals a place can support. | populacoes
Exponential growth | Growing always in the same proportion. It explodes. | populacoes
Logistic growth | Growing in an S, up to the limit. | populacoes
Density | Individuals per area. | populacoes
Allee effect | Being too few gets in the way: no mates, no lookouts. | populacoes
Demographic transition | First deaths fall, then births. | populacoes
Biome | A region with its own climate and vegetation, like the Cerrado. | biomas
Riparian forest | The forest at the river’s edge, which holds the bank. | biomas
Xerophyte | A plant of dry places, like the mandacaru cactus. | biomas
Mangrove | A forest of mud and tide, nursery of the sea. | biomas
Ecotone | The strip where two environments meet. | biomas
Plankton | What lives adrift in the water, large or small. | biomas
Nekton | What swims against the current: fish, squid, whale. | biomas
Benthos | What lives on the bottom of the water or attached to it. | biomas
Photic zone | The top layer of the water, where there is still enough light for photosynthesis. | biomas
Pneumatophore | A root that rises from the mud to breathe, in the mangrove. | biomas
Greenhouse effect | The heat that certain gases hold in the air. | ambiente
Eutrophication | Too much fertilizer in the water: an explosion of algae and a lack of oxygen. | ambiente
Bioaccumulation | Poison that builds up in the body faster than it leaves. | ambiente
Acid rain | Rain with acids from coal and oil smoke. | ambiente
Mitigation | Reducing the cause of climate change. Adaptation is coping with the effect. | ambiente
Endemic | Existing only in that place. | conservacao
Invasive species | A species from outside that spreads and drives out the native ones. | conservacao
Wildlife corridor | A strip of forest that links two reserves. | conservacao
Hotspot | A region with many unique species and many threats, like the Atlantic Forest. | conservacao
Edge effect | What changes at the edge of the forest: more sun, wind and vines. | conservacao
Refaunation | Giving back to the forest the animals that vanished from it. | conservacao
Spontaneous generation | The old idea that life was born from dirt. Pasteur buried it. | historia
Linnaeus | Carl von Linné, who created the two-name system for species. | historia
Synthetic biology | Assembling or reprogramming living things with pieces of DNA. | fronteiras
Optogenetics | Turning neurons on and off with light, using a gene from an alga. | fronteiras
Organoid | A miniature organ grown in the laboratory from stem cells. | fronteiras
Metagenomics | Reading all the DNA in a handful of soil or water, without knowing whose it is. | fronteiras
Allometry | How measurements change with the size of the animal. | formulas
Basal metabolic rate | The energy spent by a body at rest, fasting. | formulas
Scientific name | A species’ two names in Latin: genus and species. | glossario`.trim().split('\n').map(l => { const [t, d, c] = l.split(' | '); return {t: t.trim(), d: d.trim(), c: c.trim()}; });
