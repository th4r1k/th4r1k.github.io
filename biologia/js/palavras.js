'use strict';
/* palavras.js — o glossário: termo | definição em linguagem comum | capítulo. Alimenta a palavra do dia, os cartões e o capítulo Glossário. */
const PALAVRAS = `
Autopoiese | Fabricar a si mesmo. É o que uma célula faz e uma máquina não faz. | fundamentos
Homeostase | Manter o interior estável enquanto o lado de fora muda: temperatura, sal, açúcar. | fundamentos
Metabolismo | A soma de todas as reações químicas de um ser vivo. | fundamentos
Autótrofo | Ser que faz a própria comida, com luz ou com reações químicas. | fundamentos
Heterótrofo | Ser que precisa comer outros. | fundamentos
Emergência | Quando o conjunto faz o que nenhuma peça faz sozinha. Um neurônio não pensa; bilhões, sim. | fundamentos
Hipótese | Palpite que se pode testar e que pode dar errado. | metodo
Grupo de controle | O grupo que não recebe o tratamento e serve de comparação. | metodo
Placebo | Tratamento de mentira, para descontar o efeito de acreditar. | metodo
Duplo-cego | Teste em que nem o paciente nem o examinador sabem quem tomou o quê. | metodo
Valor p | A chance de um resultado assim aparecer só por sorte. | metodo
Correlação | Duas coisas que variam juntas. Não prova que uma cause a outra. | metodo
Polar | Molécula com um lado positivo e outro negativo, como a água. | agua-e-sais
Ligação de hidrogênio | Atração fraca entre um hidrogênio de uma molécula e o oxigênio ou nitrogênio de outra. | agua-e-sais
Tampão | Mistura que segura o pH quando chega ácido ou base. | agua-e-sais
Íon | Átomo ou molécula com carga elétrica, porque perdeu ou ganhou elétrons. | agua-e-sais
Oligoelemento | Elemento de que se precisa em dose mínima, como iodo, zinco e cobre. | agua-e-sais
Monossacarídeo | O menor dos açúcares: glicose, frutose, galactose. | acucares-e-gorduras
Polissacarídeo | Centenas de açúcares em cadeia: amido, celulose, glicogênio. | acucares-e-gorduras
Ácido graxo | Cauda comprida de carbonos, a peça das gorduras. | acucares-e-gorduras
Insaturado | Ácido graxo com uma ou mais dobras, por ligação dupla. Dá óleo. | acucares-e-gorduras
Fosfolipídio | A peça da membrana: cabeça que gosta de água, duas caudas que fogem dela. | acucares-e-gorduras
Aminoácido | A peça das proteínas. Há 20 tipos comuns. | proteinas
Ligação peptídica | A emenda entre dois aminoácidos. Ao se fazer, solta uma água. | proteinas
Desnaturar | Perder a forma, por calor ou ácido, sem perder a ordem das peças. | proteinas
Chaperona | Proteína que ajuda outras a se dobrarem direito. | proteinas
Príon | Proteína dobrada errado que entorta as vizinhas. Causa a doença da vaca louca. | proteinas
Enzima | Proteína que apressa uma reação e sai dela intacta. | enzimas
Sítio ativo | O encaixe da enzima, onde o substrato entra. | enzimas
Substrato | Aquilo que a enzima transforma. | enzimas
Energia de ativação | O empurrão que uma reação precisa para começar. A enzima o diminui. | enzimas
Cofator | Ajudante da enzima: um metal ou uma vitamina. | enzimas
Alosteria | Mexer num ponto da proteína e mudar outro, longe dali. | enzimas
Procarionte | Ser sem núcleo: bactérias e arqueias. | citologia
Eucarionte | Ser de células com núcleo: animais, plantas, fungos, algas, amebas. | citologia
Citoplasma | Tudo o que há entre a membrana e o núcleo. | citologia
Resolução | A menor distância em que dois pontos ainda se veem separados. | citologia
Teoria celular | Todo ser vivo é feito de células, e toda célula vem de outra. | citologia
Aumento | Quantas vezes a figura é maior que a coisa. | citologia
Bicamada lipídica | As duas folhas de fosfolipídio que formam a membrana. | membrana
Osmose | A passagem da água para o lado com mais coisa dissolvida. | membrana
Difusão | O espalhar-se de uma substância de onde há muito para onde há pouco. | membrana
Transporte ativo | Levar algo contra a corrente, gastando ATP. | membrana
Aquaporina | Canal da membrana por onde passa só água. | membrana
Endocitose | Engolir algo com uma dobra da membrana. | membrana
Fagocitose | Engolir uma partícula grande, como uma bactéria. | membrana
Hipotônica | Água com menos soluto que a célula. A célula incha. | membrana
Hipertônica | Água com mais soluto que a célula. A célula murcha. | membrana
Isotônica | Água com tanto soluto quanto a célula. Nada muda. | membrana
Plasmólise | A célula de planta murcha, e a membrana se solta da parede. | membrana
Cotransporte | Uma porta que só gira com dois passageiros, como sódio e glicose. | membrana
Desmossomo | Botão de pressão que prende uma célula na outra. | membrana
Junção comunicante | Túnel entre duas células vizinhas. | membrana
Mitocôndria | A organela que usa oxigênio para fazer ATP. Já foi uma bactéria. | organelas
Ribossomo | A máquina que monta proteínas lendo o RNA. | organelas
Retículo endoplasmático | Labirinto de membranas onde se fazem proteínas e gorduras. | organelas
Complexo de Golgi | O despacho da célula: dá acabamento e põe endereço nas proteínas. | organelas
Lisossomo | A bolsa de digestão e reciclagem da célula. | organelas
Peroxissomo | Bolsa que queima gorduras compridas e desarma a água oxigenada. | organelas
Citoesqueleto | Os fios que dão forma à célula e servem de trilho. | organelas
Endossimbiose | Um ser vivendo dentro de outro. Foi assim que ganhamos as mitocôndrias. | organelas
Autofagia | A célula digere as próprias peças velhas. | organelas
DNA mitocondrial | O anel de 37 genes da mitocôndria, que vem só da mãe. | organelas
ATP | A moeda de energia da célula. Vale 30 quilojoules por mol. | respiracao
Glicólise | Quebra da glicose em duas metades, sem oxigênio. Rende 2 ATP. | respiracao
Ciclo de Krebs | A roda da mitocôndria que solta o gás carbônico da comida e carrega elétrons. | respiracao
Cadeia respiratória | Fila de proteínas que passa elétrons até o oxigênio e bombeia prótons. | respiracao
ATP sintase | A turbina da mitocôndria e do cloroplasto. Gira com prótons e faz ATP. | respiracao
Fermentação | Jeito de tirar energia do açúcar sem oxigênio. Rende pouco e deixa lactato ou álcool. | respiracao
Piruvato | O que sobra da glicose partida ao meio, com três carbonos. | respiracao
NADH | Balde de elétrons: leva-os da comida até a cadeia. | respiracao
Gordura marrom | Gordura que queima para fazer calor, e não ATP. | respiracao
Clorofila | O pigmento verde que capta a luz. | fotossintese
Estroma | O líquido do cloroplasto, onde o açúcar é montado. | fotossintese
Tilacoide | As pilhas verdes do cloroplasto, onde a luz vira energia química. | fotossintese
Ciclo de Calvin | A linha de montagem que prende o gás carbônico e faz açúcar. | fotossintese
Rubisco | A enzima que pega o gás carbônico do ar. | fotossintese
Planta C4 | Planta que concentra gás carbônico perto da rubisco, como milho e cana. | fotossintese
Ponto de compensação | A luz em que a planta faz e gasta igual. | fotossintese
Fator limitante | O que está em falta e segura o resto. | fotossintese
Fotorrespiração | O desperdício quando a rubisco pega oxigênio por engano. | fotossintese
Carotenoide | Pigmento amarelo ou laranja, que também protege do sol demais. | fotossintese
Cromátide | Uma das duas cópias de um cromossomo antes de se separarem. | divisao
Centrômero | O ponto que prende as duas cromátides e onde o fuso se agarra. | divisao
Fuso | Os fios que puxam os cromossomos na divisão. | divisao
Citocinese | O corte final, que faz de uma célula duas. | divisao
Telômero | A ponta gasta do cromossomo, que encurta a cada cópia. | divisao
Apoptose | O suicídio em ordem da célula, sem sujeira. | divisao
Oncogene | Gene que, estragado, manda a célula se dividir sem parar. | divisao
Interfase | A parte do ciclo entre duas divisões, em que a célula trabalha e copia o DNA. | divisao
Ciclina | Proteína que sobe e desce a cada volta e empurra o relógio da célula. | divisao
Supressor de tumor | Gene que freia a divisão, como o da p53. | divisao
Metástase | Um tumor que se soltou e cresceu longe de onde nasceu. | divisao
Necrose | Morte da célula por acidente: ela estoura, e o lugar inflama. | divisao
Gameta | Óvulo, espermatozoide ou grão de pólen: a célula com metade dos cromossomos. | meiose
Haploide | Com um só conjunto de cromossomos: n. | meiose
Diploide | Com dois conjuntos, um de cada lado: 2n. | meiose
Crossing-over | A troca de pedaços entre os dois cromossomos do par. | meiose
Homólogos | O par de cromossomos iguais no assunto, um da mãe e um do pai. | meiose
Não disjunção | Quando um par não se separa e o gameta sai com um a mais ou a menos. | meiose
Aneuploidia | Ter um cromossomo a mais ou a menos. | meiose
Trissomia | Três cópias de um cromossomo, como o 21 na síndrome de Down. | meiose
Triploide | Com três conjuntos de cromossomos, como a banana: 3n. | meiose
Coesina | O anel de proteína que segura as cópias de um cromossomo juntas. | meiose
Nucleotídeo | A letra do DNA e do RNA: açúcar, fosfato e base. | dna
Dupla hélice | A forma do DNA: duas fitas enroladas, letras para dentro. | dna
Replicação | A cópia do DNA. Cada cópia fica com uma fita velha e uma nova. | dna
DNA polimerase | A enzima que copia o DNA e confere o que escreveu. | dna
Histona | O carretel de proteína em que o DNA se enrola. | dna
Genoma | O conjunto completo do DNA de um ser. | dna
Nucleossomo | Um trecho de DNA enrolado em oito histonas, como linha no carretel. | dna
Cromatina | O DNA junto com as proteínas que o embrulham. | dna
Regra de Chargaff | No DNA de fita dupla há tanto A quanto T, e tanto C quanto G. | dna
Transcrição | Copiar um gene do DNA para o RNA. | expressao
Tradução | Ler o RNA e montar a proteína. | expressao
Códon | Três letras do RNA que pedem um aminoácido ou mandam parar. | expressao
Anticódon | As três letras do RNA transportador que se encaixam no códon. | expressao
Éxon | O pedaço do gene que fica no RNA pronto. | expressao
Íntron | O pedaço que é cortado fora. | expressao
Fita molde | A fita do DNA que a polimerase lê para fazer o RNA. | expressao
Fita codificante | A outra fita: igual ao RNA mensageiro, com T no lugar de U. | expressao
Selenocisteína | A 21ª peça das proteínas, com selênio. Você a usa em 25 delas. | expressao
Promotor | O trecho do DNA onde a leitura do gene começa. | regulacao
Fator de transcrição | Proteína que gruda no DNA e liga ou desliga um gene. | regulacao
Óperon | Grupo de genes de bactéria que liga e desliga junto. | regulacao
Epigenética | Marcas sobre o DNA que mudam o uso do gene sem mudar as letras. | regulacao
MicroRNA | RNA curtinho que cala mensagens. | regulacao
Célula-tronco | Célula que ainda pode virar vários tipos. | regulacao
Repressor | Proteína que senta no DNA e tranca um gene. | regulacao
Imprinting | Gene que só funciona na cópia que veio do pai, ou só na da mãe. | regulacao
RNA de interferência | RNA curto que manda picar o mensageiro com as letras iguais às dele. | regulacao
Mutação | Qualquer mudança nas letras do DNA. | mutacoes
Mutágeno | O que aumenta as mutações: ultravioleta, raios X, fumaça. | mutacoes
Deleção | Perda de um pedaço do DNA. | mutacoes
Transposon | Gene que pula de um lugar para outro no genoma. | mutacoes
Poliploidia | Ter três ou mais conjuntos de cromossomos. Comum em plantas. | mutacoes
Mutação silenciosa | Troca de letra que não muda o aminoácido. | mutacoes
Antecipação | Doença que aparece mais cedo a cada geração, porque um trecho repetido cresce. | mutacoes
Teste de Ames | Ver numa bactéria se uma substância causa mutação. | mutacoes
Alelo | Cada uma das versões de um gene. | mendel
Genótipo | As versões de genes que o ser carrega. | mendel
Fenótipo | O que se vê ou se mede: cor, altura, doença. | mendel
Homozigoto | Com duas versões iguais do gene. | mendel
Heterozigoto | Com duas versões diferentes. | mendel
Dominante | A versão que aparece mesmo com uma cópia só. | mendel
Recessivo | A versão que só aparece em dose dupla. | mendel
Qui-quadrado | Conta que diz se a diferença entre o esperado e o contado cabe na sorte. | mendel
Codominância | As duas versões aparecem juntas, como no sangue AB. | alem-de-mendel
Dominância incompleta | O heterozigoto fica no meio: vermelha com branca dá rosa. | alem-de-mendel
Epistasia | Um gene que esconde o efeito de outro. | alem-de-mendel
Pleiotropia | Um gene que mexe em várias características. | alem-de-mendel
Herança poligênica | Muitos genes de efeito pequeno somados, como na altura. | alem-de-mendel
Penetrância | De quem tem o gene, a parte que mostra a característica. | alem-de-mendel
Expressividade | Quanto a característica aparece em quem a tem: muito ou pouco. | alem-de-mendel
Herdabilidade | Num grupo, a parte das diferenças que vem de diferenças nos genes. | alem-de-mendel
Fenótipo de Bombaim | Parece sangue O, mas falta o gancho onde se prendem A e B. | alem-de-mendel
Ligação gênica | Genes vizinhos no cromossomo, herdados juntos quase sempre. | ligacao
Centimorgan | Distância entre genes que dá 1% de trocas. | ligacao
Recombinante | Filho com uma combinação que não havia em nenhum dos cromossomos dos pais. | ligacao
Locus | O endereço de um gene no cromossomo. | ligacao
Cis e trans | Se dois alelos moram no mesmo fio do par ou em fios diferentes. | ligacao
Interferência | Uma troca atrapalha outra perto dela no mesmo cromossomo. | ligacao
Varredura do genoma | Procurar, em muita gente, letras mais comuns em quem tem a doença. | ligacao
Heredograma | O desenho de uma família com quem tem e quem não tem a característica. | genetica-humana
Portador | Quem tem uma cópia do gene recessivo e não tem a doença. | genetica-humana
Autossomo | Qualquer cromossomo que não seja X nem Y. | genetica-humana
Consanguinidade | Parentesco de sangue entre os pais. | genetica-humana
Cariótipo | A foto dos cromossomos em ordem. | genetica-humana
Exoma | A parte do DNA que vira proteína, 1% a 2% do total. | genetica-humana
Variante de significado incerto | Letra diferente que ninguém sabe ainda se faz mal. | genetica-humana
Farmacogenética | Como os genes mudam o efeito dos remédios. | genetica-humana
PCR | Método que copia um trecho de DNA milhões de vezes. | biotecnologia
Plasmídeo | Anel pequeno de DNA de bactéria, usado para carregar genes. | biotecnologia
Enzima de restrição | Tesoura de bactéria que corta o DNA em certa sequência. | biotecnologia
CRISPR | Tesoura guiada por RNA, que corta o DNA onde se quer. | biotecnologia
Transgênico | Ser que recebeu gene de outra espécie. | biotecnologia
Clone | Cópia genética de outro ser. Gêmeos idênticos são clones naturais. | biotecnologia
Sequenciar | Ler as letras do DNA na ordem. | biotecnologia
Terapia gênica | Levar à célula uma cópia boa de um gene que falta. | biotecnologia
Edição de base | Trocar uma letra do DNA sem cortar as duas fitas. | biotecnologia
Xenotransplante | Pôr em alguém o órgão de outra espécie. | biotecnologia
Seleção natural | Quem está mais bem adaptado deixa mais filhos, e os seus genes se espalham. | evolucao
Adaptação | Característica herdada que ajuda a sobreviver ou a se reproduzir. | evolucao
Aptidão | Quantos filhos se deixa, comparado aos outros. | evolucao
Homologia | Parecença que vem do mesmo antepassado, como o braço e a asa do morcego. | evolucao
Analogia | Parecença que vem do mesmo modo de vida, não do parentesco. | evolucao
Convergência | Linhas distantes que chegam à mesma solução. | evolucao
Vestigial | Órgão que sobrou do passado e quase não serve mais. | evolucao
Seleção sexual | Vantagem de quem consegue par, mesmo que atrapalhe a sobrevivência. | evolucao
Lamarckismo | A ideia, errada, de que o que o corpo ganha com o uso passa aos filhos. | evolucao
Seleção direcional | Um dos extremos leva vantagem, e a média anda. | evolucao
Seleção estabilizadora | O do meio leva vantagem, e a curva se estreita. | evolucao
Seleção disruptiva | Os dois extremos levam vantagem, e o meio some. | evolucao
Deriva genética | Mudança por acaso nas versões dos genes. Forte em população pequena. | genetica-de-populacoes
Efeito fundador | Poucos começam uma população e levam só parte da variedade. | genetica-de-populacoes
Gargalo | Quando quase todos morrem e a variedade vai embora com eles. | genetica-de-populacoes
Fluxo gênico | Genes que passam de uma população a outra com quem migra. | genetica-de-populacoes
Equilíbrio de Hardy-Weinberg | O estado de uma população em que nada empurra os genes. | genetica-de-populacoes
Tamanho efetivo | Quantos passam genes adiante de fato. Costuma ser bem menos do que os que se contam. | genetica-de-populacoes
Varredura seletiva | Um gene útil sobe depressa e leva junto os vizinhos de cromossomo. | genetica-de-populacoes
Clina | Mudança aos poucos de um traço ao longo do mapa. | genetica-de-populacoes
Ancestralidade | De que povos vieram os trechos do seu DNA. | genetica-de-populacoes
Espécie | Em geral, um grupo cujos membros cruzam entre si e têm filhos férteis. | especiacao
Especiação | O processo em que uma espécie vira duas. | especiacao
Alopatria | Viver separado por uma barreira geográfica. | especiacao
Simpatria | Viver no mesmo lugar. | especiacao
Híbrido | Filho de duas espécies, como a mula. | especiacao
Irradiação adaptativa | Muitas espécies nascendo depressa de uma só, cada uma com um ofício. | especiacao
Parapatria | Espécie que nasce entre vizinhas que ainda se encontram numa faixa. | especiacao
Peripatria | Espécie que nasce de uns poucos isolados na beira ou numa ilha. | especiacao
Reforço | Quando o filho misto vai pior, a preferência pela própria turma aumenta. | especiacao
Zona híbrida | Faixa onde duas formas se encontram e cruzam. | especiacao
Equilíbrio pontuado | Muito tempo quase igual, e a mudança concentrada em pouco tempo. | especiacao
Taxonomia | A arte de dar nome e pôr em grupos os seres vivos. | classificacao
Clado | Um antepassado e todos os seus descendentes. | classificacao
Filogenia | A árvore de parentesco das espécies. | classificacao
Grupo irmão | O parente mais próximo de um grupo na árvore. | classificacao
Domínio | A maior das divisões da vida: bactérias, arqueias e eucariontes. | classificacao
Holótipo | O exemplar guardado que amarra o nome à espécie. | classificacao
Parafilético | Grupo com o avô e só uma parte dos descendentes, como os répteis sem as aves. | classificacao
Polifilético | Grupo de pontas soltas, sem o avô comum, como os que voam. | classificacao
Chave de identificação | Fila de perguntas que leva ao nome do bicho ou da planta. | classificacao
LUCA | O último antepassado comum de tudo o que vive hoje. | origem-da-vida
Mundo do RNA | Hipótese de que o RNA fazia o trabalho do DNA e das proteínas no começo. | origem-da-vida
Ribozima | RNA que trabalha como enzima. | origem-da-vida
Protocélula | Bolha de gordura com química dentro, antes da primeira célula. | origem-da-vida
Quimiossíntese | Fazer comida com a energia de reações químicas, sem luz. | origem-da-vida
Homoquiralidade | O fato de a vida usar só uma das duas formas espelhadas das moléculas. | origem-da-vida
Biogênese | A ideia de que todo ser vivo nasce de outro ser vivo. | origem-da-vida
Hipótese heterotrófica | A primeira célula comia moléculas prontas. | origem-da-vida
Hipótese autotrófica | A primeira célula fazia a própria comida, com energia das pedras. | origem-da-vida
Fóssil | Resto ou marca de um ser antigo guardado na rocha. | tempo-geologico
Meia-vida | O tempo em que metade de um material radioativo se desmancha. | tempo-geologico
Estrato | Uma camada de rocha. | tempo-geologico
Extinção em massa | Sumiço de grande parte das espécies em pouco tempo. Houve cinco grandes. | tempo-geologico
Estromatólito | Rocha em camadas feita por tapetes de bactérias. | tempo-geologico
Datação relativa | Dizer o que veio antes e o que veio depois, pelas camadas. | tempo-geologico
Pangeia | O continente único, de uns 335 a 200 milhões de anos atrás. | tempo-geologico
Gondwana | A metade sul da Pangeia, de onde saíram a América do Sul e a África. | tempo-geologico
Hominínio | A nossa linha, desde a separação do chimpanzé. | evolucao-humana
Bipedalismo | Andar em dois pés. | evolucao-humana
Neandertal | Povo primo do nosso, que viveu na Europa e na Ásia até 40 mil anos atrás. | evolucao-humana
Denisovano | Povo antigo da Ásia, descoberto pelo DNA em 2010. | evolucao-humana
Megafauna | Os bichos gigantes que sumiram no fim da última era do gelo. | evolucao-humana
Forame magno | O furo do crânio por onde sai a medula. | evolucao-humana
Sambaqui | Monte de conchas erguido por povos antigos do litoral. | evolucao-humana
Capsídeo | A casca de proteína do vírus. | virus
Retrovírus | Vírus de RNA que escreve seus genes no nosso DNA, como o HIV. | virus
Bacteriófago | Vírus que ataca bactérias. | virus
Ciclo lítico | O vírus se multiplica e arrebenta a célula. | virus
R0 | Quantas pessoas cada doente contagia, em média, quando ninguém tem defesa. | virus
Zoonose | Doença que passa de bicho para gente. | virus
Arqueia | Ser sem núcleo, parecido com bactéria por fora e conosco por dentro. | procariontes
Peptidoglicano | O material da parede das bactérias. É nele que a penicilina atua. | procariontes
Biofilme | Cidade de bactérias grudada numa gosma. | procariontes
Endósporo | Casca dura em que a bactéria espera anos. | procariontes
Conjugação | Uma bactéria que passa um plasmídeo a outra. | procariontes
Microbiota | As bactérias e outros micróbios que moram num corpo. | procariontes
Protozoário | Eucarionte de uma célula que come, como a ameba. | protistas
Pseudópode | O “pé falso” com que a ameba anda e engole. | protistas
Diatomácea | Alga de uma célula com casca de vidro. | protistas
Fitoplâncton | As algas e bactérias microscópicas que flutuam e alimentam o mar. | protistas
Vetor | O bicho que leva o parasita de um doente a outro. | protistas
Hifa | O fio que forma o corpo do fungo. | fungos
Micélio | A rede de hifas embaixo da terra ou dentro da madeira. | fungos
Micorriza | A parceria entre fungo e raiz: água por açúcar. | fungos
Líquen | Fungo e alga vivendo como um só. | fungos
Levedura | Fungo de uma célula só, como o fermento do pão. | fungos
Briófita | Planta sem vasos: musgos e parentes. | plantas
Pteridófita | Planta com vasos e sem semente: samambaias e parentes. | plantas
Gimnosperma | Planta de semente nua, sem fruto: pinheiro, araucária, cica. | plantas
Angiosperma | Planta com flor e fruto. | plantas
Esporo | Célula que, sozinha, dá origem a um novo ser. | plantas
Gametófito | A fase da planta com n cromossomos, que faz os gametas. | plantas
Esporófito | A fase com 2n, que faz os esporos. | plantas
Estame | A parte masculina da flor. A antera, na ponta, faz o pólen. | flores
Pistilo | A parte feminina: estigma, estilete e ovário. | flores
Polinização | Levar o pólen da antera ao estigma. | flores
Endosperma | A merenda da semente, com três conjuntos de cromossomos. | flores
Cotilédone | A primeira folha, já pronta dentro da semente. | flores
Xilema | Os canos que levam água e sais da raiz para cima. | corpo-da-planta
Floema | Os canos que levam açúcar da folha para o resto. | corpo-da-planta
Estômato | O poro da folha, por onde entra gás e sai água. | corpo-da-planta
Meristema | O tecido da planta que não para de se dividir. | corpo-da-planta
Câmbio | A camada que engrossa o tronco. | corpo-da-planta
Tubérculo | Caule gordo embaixo da terra, como a batata. | corpo-da-planta
Transpiração | A água que a planta perde pelas folhas. É ela que puxa a coluna toda. | fisiologia-vegetal
Auxina | O hormônio que curva o caule para a luz. | fisiologia-vegetal
Etileno | O gás que amadurece os frutos. | fisiologia-vegetal
Fototropismo | Crescer na direção da luz. | fisiologia-vegetal
Fotoperíodo | A duração do dia e da noite, que marca a hora de florir. | fisiologia-vegetal
Pressão de turgor | O empurrão da água que deixa a célula da planta firme. | fisiologia-vegetal
Simetria radial | Corpo em volta de um centro, como a água-viva. | invertebrados
Celoma | O espaço do corpo onde ficam os órgãos. | invertebrados
Cnidócito | A célula que dispara o ferrão da água-viva. | invertebrados
Hermafrodita | Ser com os dois sexos no mesmo corpo, como a minhoca. | invertebrados
Protostômio | Animal cujo primeiro buraco do embrião vira a boca. | invertebrados
Deuterostômio | Animal cujo primeiro buraco vira o ânus. É o seu caso e o da estrela-do-mar. | invertebrados
Exoesqueleto | O esqueleto do lado de fora. | artropodes
Quitina | O material da casca dos insetos e da parede dos fungos. | artropodes
Muda | A troca da casca, que permite crescer. | artropodes
Metamorfose | A mudança de forma entre o filhote e o adulto. | artropodes
Traqueia de inseto | Canos finos que levam o ar direto às células. | artropodes
Notocorda | O bastão ao longo das costas do embrião dos cordados. | vertebrados
Âmnio | A bolsa de água em que o embrião boia, dentro do ovo ou da barriga. | vertebrados
Endotérmico | Que faz o próprio calor, como aves e mamíferos. | vertebrados
Ectotérmico | Que usa o calor do ambiente, como lagartos e sapos. | vertebrados
Marsupial | Mamífero que termina de crescer na bolsa da mãe, como o gambá. | vertebrados
Estampagem | Aprender para sempre, numa janela curta da infância, quem seguir. | comportamento
Condicionamento | Aprender que uma coisa anuncia outra, ou que uma ação tem consequência. | comportamento
Altruísmo | Ajudar outro com custo para si. | comportamento
Seleção de parentesco | Espalhar os próprios genes ajudando parentes. | comportamento
Feromônio | Recado químico entre bichos da mesma espécie. | comportamento
Zigoto | A primeira célula, logo depois da fecundação. | embriologia
Blastocisto | A bola oca de células que gruda no útero. | embriologia
Gastrulação | A dobra que cria as três camadas do corpo. | embriologia
Morfógeno | Sinal que diz a cada célula onde ela está, conforme a dose. | embriologia
Genes Hox | Os genes que marcam as regiões do corpo, da mosca ao homem. | embriologia
Mórula | A bolinha maciça de células do quarto dia. | embriologia
Nidação | O blastocisto gruda no útero e se enterra nele. | embriologia
Blastóporo | O primeiro buraco do embrião, que vira boca ou ânus. | embriologia
Forame oval | O furo no coração do feto, que se fecha ao nascer. | embriologia
Epitélio | Tecido de células coladas, que cobre e forra. | histologia
Tecido conjuntivo | Células espalhadas num material que elas mesmas fazem: osso, tendão, gordura, sangue. | histologia
Colágeno | A corda de proteína da pele, do osso e do tendão. | histologia
Osteoblasto | A célula que constrói osso. O osteoclasto o desmonta. | histologia
Plaqueta | Pedaço de célula que tapa o furo do vaso. | histologia
Fibroblasto | A célula que tece o colágeno, inclusive o da cicatriz. | histologia
Fibrina | Os fios que fazem a rede do coágulo. | histologia
Carcinoma | Câncer que nasce de um epitélio. | histologia
Bile | O detergente do fígado, que parte a gordura em gotas. | digestao
Peristaltismo | A onda de aperto que empurra a comida. | digestao
Vilosidade | O dedinho do intestino que absorve a comida. | digestao
Pepsina | A enzima do estômago, que corta proteínas no ácido. | digestao
Lactase | A enzima que corta o açúcar do leite. | digestao
Emulsificação | Partir a gota de gordura em gotinhas, o serviço da bile. | digestao
Helicobacter pylori | A bactéria do estômago que causa úlcera e, às vezes, câncer. | digestao
Alvéolo | A bolsinha de ar onde o oxigênio passa para o sangue. | respirar
Diafragma | O músculo que puxa o ar para dentro. | respirar
Hemoglobina | A proteína vermelha que carrega oxigênio. | respirar
Hipóxia | Falta de oxigênio nos tecidos. | respirar
Surfactante | O detergente do pulmão, que não deixa o alvéolo grudar. | respirar
Volume residual | O ar que nunca sai do pulmão. | respirar
Mioglobina | A parente da hemoglobina que guarda oxigênio no músculo. | respirar
Efeito Bohr | Com ácido e calor, a hemoglobina larga mais oxigênio. | respirar
Sístole | O aperto do coração. | circulacao
Diástole | O descanso, em que ele se enche. | circulacao
Artéria | Vaso que sai do coração. | circulacao
Capilar | O vaso mais fino, onde acontece a troca. | circulacao
Débito cardíaco | Quanto sangue o coração bombeia por minuto. | circulacao
Trombo | Coágulo dentro do vaso. | circulacao
Néfron | A unidade do rim: um filtro e um tubo comprido. Há um milhão em cada rim. | rins
Glomérulo | O novelo de capilares que filtra o sangue. | rins
Ureia | O lixo do nitrogênio das proteínas. | rins
Hormônio antidiurético | O recado que manda o rim segurar água. | rins
Diálise | Filtrar o sangue numa máquina quando o rim falha. | rins
Anticorpo | Proteína em Y que gruda num alvo certo e o marca. | defesa
Antígeno | O pedaço do invasor que o corpo reconhece. | defesa
Linfócito B | A célula que faz anticorpos. | defesa
Linfócito T | A célula que mata as infectadas ou comanda as outras. | defesa
Memória imunológica | As células que ficam depois da infecção, prontas para a próxima. | defesa
Inflamação | Vermelho, calor, inchaço e dor: os vasos se abrem para o exército passar. | defesa
Autoimunidade | Quando a defesa ataca o próprio corpo. | defesa
Neurônio | A célula que passa sinais elétricos. | nervoso
Sinapse | O ponto em que um neurônio fala com outro. | nervoso
Potencial de ação | O impulso do neurônio: um pulo de voltagem que corre pelo fio. | nervoso
Mielina | A capa de gordura que faz o impulso pular. | nervoso
Neurotransmissor | A molécula que atravessa a sinapse levando o recado. | nervoso
Plasticidade | A capacidade do cérebro de mudar as próprias ligações. | nervoso
Cone | A célula do olho que vê cores. | sentidos
Bastonete | A célula do olho que vê no escuro. | sentidos
Cóclea | O caracol do ouvido, onde o som vira sinal. | sentidos
Propriocepção | Saber onde está o corpo sem olhar. | sentidos
Hormônio | Recado químico que viaja pelo sangue. | hormonios
Insulina | O hormônio que guarda o açúcar nas células. | hormonios
Hipófise | A glândula do tamanho de uma ervilha que comanda as outras. | hormonios
Retroalimentação negativa | O produto freia a própria fabricação, como um termostato. | hormonios
Ritmo circadiano | O relógio de cerca de 24 horas do corpo. | hormonios
Actina | O fio fino do músculo, que é puxado. | movimento
Miosina | O fio grosso, que puxa. | movimento
Sarcômero | A unidade que encurta quando o músculo se contrai. | movimento
Tendão | A corda que prende músculo a osso. | movimento
Ligamento | A fita que prende osso a osso. | movimento
Osteoporose | Osso com menos massa, que quebra fácil. | movimento
Ovulação | A saída do óvulo do ovário. | reproducao
Folículo | A bolsa do ovário onde o óvulo amadurece. | reproducao
Endométrio | O forro do útero, trocado a cada ciclo. | reproducao
Placenta | O órgão que liga a mãe ao bebê sem misturar o sangue dos dois. | reproducao
Espermatogênese | A fabricação de espermatozoides, que leva uns 70 dias. | reproducao
Ecossistema | Os seres de um lugar mais o ar, a água, o solo e a luz. | ecologia
Produtor | Quem faz comida com luz: plantas, algas, cianobactérias. | ecologia
Decompositor | Quem devolve os sais ao solo: fungos e bactérias. | ecologia
Nicho | O ofício de uma espécie: o que come, onde e quando. | ecologia
Espécie-chave | A que segura muitas outras. Tirada, a teia desaba. | ecologia
Sucessão | A troca de espécies até a mata voltar. | ecologia
Biomagnificação | Veneno que fica mais forte a cada andar da teia. | ecologia
Cascata trófica | Mexer num andar da teia e mudar os que estão dois ou três abaixo. | ecologia
Equitabilidade | Quão bem divididos estão os indivíduos entre as espécies. | ecologia
Fixação de nitrogênio | Tirar nitrogênio do ar e fazer adubo. Só bactérias e arqueias sabem. | ciclos
Nitrificação | Bactérias do solo que passam amônia a nitrato. | ciclos
Sumidouro | Lugar que guarda mais carbono do que solta: mar, solo, mata crescendo. | ciclos
Evapotranspiração | A água que sai do solo e das folhas para o ar. | ciclos
Mutualismo | Relação em que os dois ganham. | relacoes
Comensalismo | Um ganha, e o outro nem nota. | relacoes
Parasitismo | Um vive às custas do outro. | relacoes
Mimetismo | Parecer-se com outra espécie para enganar. | relacoes
Coevolução | Duas espécies que se mudam uma à outra. | relacoes
Epífita | Planta que mora em cima de outra sem tirar nada dela. | relacoes
Nicho realizado | A parte do nicho em que a espécie vive de fato, com as vizinhas em volta. | relacoes
Parasitoide | Vive no hospedeiro como parasita e acaba por matá-lo. | relacoes
Controle biológico | Usar o inimigo natural de uma praga no lugar do veneno. | relacoes
Capacidade de suporte | Quantos indivíduos um lugar aguenta. | populacoes
Crescimento exponencial | Crescer sempre na mesma proporção. Explode. | populacoes
Crescimento logístico | Crescer em S, até o limite. | populacoes
Densidade | Indivíduos por área. | populacoes
Efeito Allee | Ser poucos demais atrapalha: falta par, falta vigia. | populacoes
Transição demográfica | Primeiro caem as mortes, depois os nascimentos. | populacoes
Bioma | Região com clima e vegetação próprios, como o Cerrado. | biomas
Mata ciliar | A floresta da beira do rio, que segura a margem. | biomas
Xerófita | Planta de lugar seco, como o mandacaru. | biomas
Manguezal | Floresta de lama e maré, berçário do mar. | biomas
Ecótono | A faixa de encontro entre dois ambientes. | biomas
Plâncton | O que vive na água à deriva, grande ou pequeno. | biomas
Nécton | O que nada contra a corrente: peixe, lula, baleia. | biomas
Bentos | O que vive no fundo da água ou preso a ele. | biomas
Zona fótica | A camada de cima da água, onde a luz ainda dá para a fotossíntese. | biomas
Pneumatóforo | Raiz que sobe da lama para respirar, no mangue. | biomas
Efeito estufa | O calor que certos gases seguram no ar. | ambiente
Eutrofização | Adubo demais na água: explosão de algas e falta de oxigênio. | ambiente
Bioacumulação | Veneno que se junta no corpo mais depressa do que sai. | ambiente
Chuva ácida | Chuva com ácidos da fumaça de carvão e petróleo. | ambiente
Mitigação | Diminuir a causa da mudança do clima. Adaptação é aguentar o efeito. | ambiente
Endêmico | Que só existe naquele lugar. | conservacao
Espécie invasora | Espécie de fora que se espalha e expulsa as nativas. | conservacao
Corredor ecológico | Faixa de mata que liga duas reservas. | conservacao
Hotspot | Região com muita espécie única e muita ameaça, como a Mata Atlântica. | conservacao
Efeito de borda | O que muda na beira da mata: mais sol, vento e cipó. | conservacao
Refaunação | Devolver à mata os bichos que sumiram dela. | conservacao
Geração espontânea | A ideia antiga de que a vida nascia da sujeira. Pasteur a enterrou. | historia
Lineu | Carl von Linné, que criou o sistema de dois nomes para as espécies. | historia
Biologia sintética | Montar ou reprogramar seres vivos com peças de DNA. | fronteiras
Optogenética | Ligar e desligar neurônios com luz, usando um gene de alga. | fronteiras
Organoide | Miniatura de órgão crescida em laboratório a partir de células-tronco. | fronteiras
Metagenômica | Ler todo o DNA de um punhado de terra ou água, sem saber de quem é. | fronteiras
Alometria | Como as medidas mudam conforme o tamanho do bicho. | formulas
Taxa metabólica basal | A energia gasta por um corpo parado, em jejum. | formulas
Nome científico | Os dois nomes em latim de uma espécie: gênero e espécie. | glossario
`.trim().split('\n').map(l => { const [t, d, c] = l.split(' | '); return {t: t.trim(), d: d.trim(), c: c.trim()}; });
