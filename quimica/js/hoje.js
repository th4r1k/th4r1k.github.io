'use strict';
/* hoje.js — a cor do dia crescendo no papel, uma pergunta, um elemento, uma molécula, um experimento e o que aconteceu nesta época do ano. */
const DATAS = `01-25|1627|Nasce Robert Boyle, que pôs a química para medir.|gases
01-27|1865|Kekulé apresenta em Paris a ideia de que o benzeno é um anel.|hidrocarbonetos
02-08|1834|Nasce Dmitri Mendeleev, na Sibéria, o caçula de uma família enorme.|tabela-periodica
02-08|1794|Nasce Friedlieb Ferdinand Runge, que isolou a cafeína e deixou a tinta desenhar sozinha no papel. As manchas deste compêndio são ideia dele.|separacao
02-11|1839|Nasce Josiah Willard Gibbs, que disse para que lado as reações vão.|entropia
02-18|1745|Nasce Alessandro Volta.|eletroquimica
02-19|1859|Nasce Svante Arrhenius, o primeiro a calcular quanto o gás carbônico esquenta a Terra.|cinetica
02-22|1828|Wöhler escreve a Berzelius: fez ureia "sem precisar de rim, nem de homem nem de cachorro".|organica
02-22|1879|Nasce Johannes Brønsted, dos ácidos que doam prótons.|acidos-e-bases
02-23|1886|Charles Hall, com 22 anos, tira alumínio do minério com eletricidade, num galpão atrás de casa.|eletrolise
02-24|1941|Em Berkeley, o plutônio é identificado quimicamente pela primeira vez.|nuclear
02-26|1946|Nasce Ahmed Zewail, que filmou ligações se quebrando com pulsos de laser.|mecanismos
02-28|1901|Nasce Linus Pauling, da ligação química e da eletronegatividade.|ligacoes
02-28|1935|A equipe de Wallace Carothers faz o primeiro náilon.|polimeros
03-01|1869|Mendeleev manda imprimir a primeira tabela, com buracos para elementos que ninguém conhecia.|tabela-periodica
03-06|1899|A Bayer registra o nome Aspirina.|remedios
03-08|1879|Nasce Otto Hahn, químico que partiu o urânio.|nuclear
03-12|1838|Nasce William Perkin. Aos 18 anos, tentando fazer quinina, ele faria a primeira tinta sintética famosa.|cores
03-20|1800|Volta descreve numa carta a pilha elétrica.|eletroquimica
03-23|1881|Nasce Hermann Staudinger, que provou que existem moléculas gigantes.|polimeros
03-24|1733|Nasce Joseph Priestley, que descobriu o oxigênio e inventou a água com gás.|gases
03-30|1811|Nasce Robert Bunsen, do bico de gás e das chamas coloridas.|luz-e-orbitais
04-06|1938|Roy Plunkett abre um cilindro que parecia vazio e acha um pó branco: o teflon.|materiais
04-08|1818|Nasce August Hofmann, que montou as primeiras moléculas com bolas coloridas de croqué.|geometria
04-10|1917|Nasce Robert Woodward, que construiu em laboratório quinina, colesterol, clorofila e vitamina B12.|mecanismos
04-11|1899|Nasce Percy Julian, que fez remédios de hormônio a partir da soja.|remedios
04-19|1912|Nasce Glenn Seaborg, que ajudou a fazer dez elementos e ainda estava vivo quando um ganhou o nome dele.|tabela-periodica
04-20|1902|Marie e Pierre Curie isolam um décimo de grama de cloreto de rádio, depois de tratar toneladas de minério.|nuclear
04-25|1953|A revista Nature publica a dupla hélice do DNA.|bioquimica
04-27|1896|Nasce Wallace Carothers, o pai do náilon.|polimeros
05-02|1800|Nicholson e Carlisle ligam uma pilha à água e veem dois gases subir.|eletrolise
05-08|1794|Lavoisier é guilhotinado em Paris.|historia
05-12|1910|Nasce Dorothy Hodgkin, que viu a forma da penicilina, da vitamina B12 e da insulina.|solidos
05-12|1803|Nasce Justus von Liebig, que fez do laboratório uma sala de aula.|analitica
05-14|1872|Nasce Mikhail Tsvet, que separou a clorofila em faixas e chamou isso de cromatografia.|separacao
05-15|1891|Nasce em Viena Fritz Feigl. No Rio de Janeiro, ele desenvolveria testes que identificam substâncias com uma gota.|analitica
06-13|1763|Nasce em Santos José Bonifácio, que antes da política descobriu dois minerais. Num deles acharam depois o lítio.|historia
06-25|1864|Nasce Walther Nernst, da equação das pilhas.|eletroquimica
06-26|1886|Henri Moissan isola o flúor, que havia envenenado quem tentara antes.|eletrolise
06-28|1974|Molina e Rowland publicam na Nature o alerta: os CFCs comem a camada de ozônio.|ambiental
07-02|1909|Fritz Haber mostra à BASF amônia líquida gotejando, feita do nitrogênio do ar.|industria
07-13|1826|Nasce Stanislao Cannizzaro, que pôs ordem nas massas atômicas.|estequiometria
07-18|1898|Marie e Pierre Curie anunciam o polônio, com o nome da terra dela.|nuclear
07-25|1920|Nasce Rosalind Franklin, autora da foto que revelou a hélice do DNA.|bioquimica
07-31|1800|Nasce Friedrich Wöhler.|organica
07-31|1923|Nasce Stephanie Kwolek, que achou o Kevlar numa solução turva que outros jogariam fora.|materiais
08-01|1774|Priestley aquece óxido de mercúrio com uma lente e recolhe um gás em que a vela arde mais forte: oxigênio.|gases
08-07|1802|Nasce Germain Hess, que descobriu que o calor de uma reação não depende do caminho.|termoquimica
08-09|1776|Nasce Amedeo Avogadro. O número que leva o nome dele só foi medido depois de sua morte.|estequiometria
08-10|1897|Felix Hoffmann faz ácido acetilsalicílico puro na Bayer.|remedios
08-13|1894|Rayleigh e Ramsay contam que acharam no ar um gás preguiçoso, o argônio.|tabela-periodica
08-13|1918|Nasce Frederick Sanger, dono de dois Nobel de Química.|bioquimica
08-18|1868|Num eclipse visto da Índia, uma linha amarela no espectro do Sol denuncia o hélio, desconhecido na Terra.|luz-e-orbitais
08-20|1779|Nasce Jöns Jacob Berzelius, que inventou os símbolos H, O, Fe.|historia
08-26|1743|Nasce Antoine Lavoisier.|reacoes
08-26|1856|William Perkin pede a patente da mauveína.|cores
08-27|1875|Lecoq de Boisbaudran acha o gálio, que Mendeleev tinha previsto.|tabela-periodica
08-30|1852|Nasce Jacobus van 't Hoff, primeiro Nobel de Química.|isomeria
08-31|1920|Nasce Otto Gottlieb, que mapearia a química das plantas brasileiras.|fronteiras
09-02|1853|Nasce Wilhelm Ostwald.|catalise
09-03|1860|Abre em Karlsruhe o primeiro congresso mundial de químicos. Mendeleev volta de lá com massas atômicas em que podia confiar.|historia
09-06|1766|Nasce John Dalton, da teoria atômica.|atomo
09-07|1829|Nasce August Kekulé.|hidrocarbonetos
09-09|1913|Começa a funcionar em Oppau a primeira fábrica de amônia sintética.|industria
09-12|1897|Nasce Irène Joliot-Curie, que faria os primeiros átomos radioativos artificiais.|nuclear
09-13|1987|Em Goiânia, uma cápsula de césio-137 é tirada de uma clínica abandonada. Seria o maior acidente do tipo fora de usinas.|nuclear
09-16|1987|É assinado o Protocolo de Montreal, que aposentou os CFCs. O buraco na camada de ozônio parou de crescer.|ambiental
09-20|1842|Nasce James Dewar, inventor da garrafa térmica.|estados
09-21|1921|Um silo de adubo de nitrato explode em Oppau e mata mais de quinhentas pessoas.|industria
09-22|1791|Nasce Michael Faraday, que descobriu o benzeno e as leis da eletrólise.|eletrolise
09-28|1928|Alexander Fleming nota que um fungo matou as bactérias da sua placa.|remedios
10-02|1852|Nasce William Ramsay, que achou uma coluna inteira da tabela.|tabela-periodica
10-06|1807|Humphry Davy vê gotas de metal pegarem fogo na água: é o potássio, tirado da potassa com eletricidade.|eletrolise
10-07|2026|O Nobel de Química vai para Henri Kagan e Kenso Soai, pelas reações que amplificam uma das mãos.|fronteiras
10-07|1939|Nasce Harold Kroto, do carbono em forma de bola.|materiais
10-09|1852|Nasce Emil Fischer, que decifrou os açúcares.|bioquimica
10-10|1731|Nasce Henry Cavendish, que mostrou que a água é feita de dois gases.|gases
10-21|1833|Nasce Alfred Nobel.|historia
10-23|1875|Nasce Gilbert Lewis, dos pares de elétrons. Foi indicado 41 vezes ao Nobel e nunca ganhou.|covalente
11-01|1772|Lavoisier entrega um bilhete lacrado: enxofre e fósforo, ao queimar, ganham peso.|reacoes
11-07|1867|Nasce Marie Curie, em Varsóvia.|nuclear
11-07|1878|Nasce Lise Meitner, que explicou a fissão e ficou sem o Nobel.|nuclear
11-14|1863|Nasce Leo Baekeland, do primeiro plástico todo sintético.|polimeros
11-14|1985|A Nature publica o buckminsterfulereno: sessenta carbonos em forma de bola de futebol.|materiais
11-23|1887|Nasce Henry Moseley, que descobriu o número que ordena a tabela. Morreu na guerra aos 27.|tabela-periodica
11-28|1924|Nasce Johanna Döbereiner. Por causa dela a soja brasileira tira do ar o próprio adubo.|ambiental
11-28|2016|Ganham nome os elementos 113, 115, 117 e 118: nihônio, moscóvio, tenesso e oganessônio.|tabela-periodica
12-03|1984|Um gás escapa de uma fábrica de pesticida em Bhopal, na Índia, e mata milhares numa madrugada.|industria
12-06|1778|Nasce Joseph Louis Gay-Lussac.|gases
12-09|1742|Nasce Carl Scheele, que descobriu o cloro, o oxigênio e muita coisa que outros publicaram antes.|historia
12-09|1868|Nasce Fritz Haber.|industria
12-10|1911|Marie Curie recebe o segundo Nobel, agora de Química.|historia
12-12|1866|Nasce Alfred Werner, que sonhou com a forma dos complexos.|complexos
12-17|1778|Nasce Humphry Davy, que isolou seis elementos.|eletrolise
12-26|1898|Os Curie anunciam o rádio.|nuclear
12-27|1822|Nasce Louis Pasteur, que separou com uma pinça cristais direitos e esquerdos.|isomeria
12-30|2015|É anunciado que a sétima linha da tabela está completa.|tabela-periodica`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c}; });
/* o fato de hoje, ou o mais próximo dos últimos dias; se não houver, o próximo */
function fatoDe(D = hojeData()) { const n = (m, d) => (m - 1) * 31 + d, h = n(D.getMonth() + 1, D.getDate()), l = DATAS.map((x, i) => [((h - n(x.m, x.d)) + 372) % 372, x, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k = l[0][0], ig = l.filter(x => x[0] === k), p = l[l.length - 1], falta = 372 - p[0]; return k <= 3 || k <= falta ? ig[D.getFullYear() % ig.length][1] : p[1]; }
const doDia = (l, s) => l[Math.floor(semente((diaN() * 2654435761 % 4294967296) ^ s)() * l.length)];
const sessao = {};
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); cabeca(); const nl = CAPS.filter(c => lido(c.n)).length, lp = estado.le('lp'), al = lp && (SECOES.get(lp[1]) || SECOES.get((CAPS[lp[0] - 1] || CAPS[0]).id)), D = hojeData(), F = fatoDe(D), dia = estado.dia(), feitaR = estado.le('rd') === diaN(), ven = CARTOES().filter(vence).length, N = CAPS.length;
  const k = (((diaN() - 20809 + (sessao.v || 0)) % N) + N) % N, cp = CAPS[k], P = PIGMENTOS[cp.id], p = doDia(PERGUNTAS, 11), e = ELS[Math.floor(semente(diaN() * 7919 + 3)() * 103)], labs = LABS.filter(x => metasFeitas(x) < x.metas.length), x = doDia(labs.length ? labs : LABS, 47);
  const fraco = TREINOS.map(q => [q, estado.le('t:' + q.id)]).filter(q => q[1] && !q[1].x).sort((a, b) => a[1].d - b[1].d || a[1].n - b[1].n)[0], tr = fraco ? fraco[0] : doDia(TREINOS, 31), fc = capI(F.c) || CAPS[0], pc = capI(p.c) || CAPS[0];
  const d = el(`<div><section class="heroi p${cp.p}"><div class="fig"><canvas class="mancha" role="img" aria-label="Mancha de ${esc(P.n)} crescendo no papel"></canvas></div><div class="dizer"><p class="de">A cor de hoje</p><h1>${esc(P.n)}</h1><p class="de" style="margin-top:4px">${QF(P.f)}</p><p>${esc(P.t)}</p><div class="linhabt"><a class="bt f" href="#${cp.id}">Ler: ${esc(cp.t[0].toLowerCase() + cp.t.slice(1))}</a><button type="button" class="bt" data-outro>Outra cor</button></div></div></section>
<a class="mostr" href="#livro"><span class="rot"><span>Cada capítulo lido ganha tinta</span><span>${nl} de ${N}</span></span><canvas role="img" aria-label="${nl} de ${N} manchas pintadas"></canvas></a>
<div class="pares"><section class="bloco campo p${pc.p}" data-p><p class="sub">Pergunta do dia</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>
<section class="bloco"><h2>${feitaR ? 'Rodada de hoje feita' : 'Rodada do dia'}</h2><p class="sub">${dia[0] ? `Você fez ${plural(dia[0], 'questão', 'questões')} hoje e acertou ${dia[1]}.` : 'Oito questões misturadas, no seu nível, com solução passo a passo.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Fazer outra' : 'Começar'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'cartão', 'cartões')} para rever<small>O que está para escapar da memória</small></span></a>` : ''}<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Treino que você deixou no meio' : 'Treino sugerido'}</small></span></a>${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Continuar a leitura, capítulo ${al.c.n}</small></span></a>` : `<a href="#${CAPS[0].id}"><span>${esc(CAPS[0].t)}<small>Comece o livro por aqui</small></span></a>`}</div></section></div>
<div class="pares linhaP"><section class="bloco p${CORF[e.f]}"><h2>Elemento do dia</h2><a class="edia" href="#elemento-${e.s}"><canvas role="img" aria-label="Camadas de elétrons"></canvas><span><b>${esc(e.n)}</b><small>${e.s}, número ${e.z}</small></span></a><p class="leia" data-et></p></section>
<section class="bloco"><h2>Molécula do dia</h2><div data-mol-dia></div></section></div>
<div class="pares linhaP"><section class="bloco p${x.p}"><h2>Na bancada</h2><ul class="fotos uma" style="padding:0">${foto(x)}</ul></section><section class="bloco p${fc.p}"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'Aconteceu hoje' : 'Nesta época do ano'}</h2><p class="dataf">${F.d} de ${MESES[F.m - 1]} de ${F.a}</p><p class="enun" style="font-weight:500">${esc(F.t)}</p><p><a class="lk" href="#${fc.id}">${esc(fc.t)}</a></p></section></div></div>`); t.append(d, el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/en/quimica/" lang="en" hreflang="en" data-lingua>English</a></p>`)); if (typeof convite === 'function') { convite(d); fimIlhas(t); }
  const man = manchaCap($('.heroi canvas', d), cp.id, {anima: sessao.viu === k ? 0 : 5, n: 420}); sessao.viu = k; $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; const y = scrollY; mostra(); scrollTo(0, y); };
  /* mostruário: as 53 manchas em miniatura */
  const cv = $('.mostr canvas', d), pinta = () => { const w = cv.clientWidth, z = Math.min(3, devicePixelRatio || 1); if (!w) return; const g = 20, col = w < 560 ? 11 : w < 900 ? 18 : 27, l = (w - g * 2) / col, lin = Math.ceil(N / col); cv.style.height = lin * l + 'px'; cv.width = w * z; cv.height = lin * l * z; const c = cv.getContext('2d'); let i = 0; const lote = () => { if (!cv.isConnected) return; for (let q = 0; q < 6 && i < N; q++, i++) mini.poe(c, CAPS[i].id, (g + (i % col) * l) * z, Math.floor(i / col) * l * z, l * z, lido(CAPS[i].n)); if (i < N) setTimeout(lote, 12); }; lote(); }; const at = setTimeout(pinta, 350), ro = new ResizeObserver(() => { if (cv.width && Math.abs(cv.width - cv.clientWidth * Math.min(3, devicePixelRatio || 1)) > 2) pinta(); }); ro.observe(cv); aoTema.add(pinta);
  /* pergunta do dia, respondida ali mesmo */
  { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">Ver na bancada</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  let vivo = true, fE = null, mo = null; trazQuimica().then(() => { if (!vivo) return; const E = DADOS_EL[e.z - 1]; $('[data-et]', d).textContent = E.t; fE = poeRetrato($('.edia canvas', d), E); const boas = MOLS.filter(m => m.s3.split(' ').length <= 60), m = boas[Math.floor(semente(diaN() * 6101 + 9)() * boas.length)], h = $('[data-mol-dia]', d); h.append(el(`<div><div class="cena" style="height:250px"></div><p style="margin-top:4px"><a class="lk" style="font:640 22px/1.2 var(--ti)" href="#molecula-${m.id}">${esc(m.n)}</a></p><p class="leia">${esc(m.t)}</p></div>`)); mo = new Modelo3D($('.cena', h), {...mol3D(m), alt: m.n, solto: true}); }, () => {});
  return () => { vivo = false; man.fim(); clearTimeout(at); ro.disconnect(); aoTema.delete(pinta); if (fE) fE(); if (mo) mo.fim(); };
};
