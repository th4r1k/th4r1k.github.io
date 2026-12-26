'use strict';
/* hoje.js — a cor do dia growing on the paper, uma pergunta, um elemento, uma molécula, um experimento e o que aconteceu nesta época do ano. */
const DATAS = `01-25|1627|Robert Boyle is born, who set chemistry to measuring.|gases
01-27|1865|Kekulé presents in Paris the idea that benzene is a ring.|hidrocarbonetos
02-08|1834|Dmitri Mendeleev is born, in Siberia, the youngest of an enormous family.|tabela-periodica
02-08|1794|Friedlieb Ferdinand Runge is born, who isolated caffeine and let ink draw by itself on paper. The stains in this compendium are his idea.|separacao
02-11|1839|Josiah Willard Gibbs is born, who said which way reactions go.|entropia
02-18|1745|Alessandro Volta is born.|eletroquimica
02-19|1859|Svante Arrhenius is born, the first to calculate how much carbon dioxide warms the Earth.|cinetica
02-22|1828|Wöhler writes to Berzelius: he made urea without needing a kidney, of man or dog.|organica
02-22|1879|Johannes Brønsted is born, of the acids that donate protons.|acidos-e-bases
02-23|1886|Charles Hall, aged 22, gets aluminum from ore with electricity, in a shed behind his house.|eletrolise
02-24|1941|In Berkeley, plutonium is chemically identified for the first time.|nuclear
02-26|1946|Ahmed Zewail is born, who filmed bonds breaking with laser pulses.|mecanismos
02-28|1901|Linus Pauling is born, of the chemical bond and electronegativity.|ligacoes
02-28|1935|Wallace Carothers’s team makes the first nylon.|polimeros
03-01|1869|Mendeleev has the first table printed, with gaps for elements nobody knew.|tabela-periodica
03-06|1899|Bayer registers the name Aspirin.|remedios
03-08|1879|Otto Hahn is born, the chemist who split uranium.|nuclear
03-12|1838|William Perkin is born. At 18, trying to make quinine, he would make the first famous synthetic dye.|cores
03-20|1800|Volta describes the electric battery in a letter.|eletroquimica
03-23|1881|Hermann Staudinger is born, who proved that giant molecules exist.|polimeros
03-24|1733|Joseph Priestley is born, who discovered oxygen and invented sparkling water.|gases
03-30|1811|Robert Bunsen is born, of the gas burner and the colored flames.|luz-e-orbitais
04-06|1938|Roy Plunkett opens a cylinder that seemed empty and finds a white powder: Teflon.|materiais
04-08|1818|August Hofmann is born, who built the first molecules with colored croquet balls.|geometria
04-10|1917|Robert Woodward is born, who built quinine, cholesterol, chlorophyll and vitamin B12 in the laboratory.|mecanismos
04-11|1899|Percy Julian is born, who made hormone medicines from soybeans.|remedios
04-19|1912|Glenn Seaborg is born, who helped make ten elements and was still alive when one was named after him.|tabela-periodica
04-20|1902|Marie and Pierre Curie isolate a tenth of a gram of radium chloride, after treating tons of ore.|nuclear
04-25|1953|The journal Nature publishes the double helix of DNA.|bioquimica
04-27|1896|Wallace Carothers is born, the father of nylon.|polimeros
05-02|1800|Nicholson and Carlisle connect a battery to water and see two gases rise.|eletrolise
05-08|1794|Lavoisier is guillotined in Paris.|historia
05-12|1910|Dorothy Hodgkin is born, who saw the shape of penicillin, vitamin B12 and insulin.|solidos
05-12|1803|Justus von Liebig is born, who made the laboratory a classroom.|analitica
05-14|1872|Mikhail Tsvet is born, who separated chlorophyll into bands and called it chromatography.|separacao
05-15|1891|Fritz Feigl is born in Vienna. In Rio de Janeiro, he would develop tests that identify substances with one drop.|analitica
06-13|1763|José Bonifácio is born in Santos, Brazil. Before politics he discovered two minerals. In one of them lithium was later found.|historia
06-25|1864|Walther Nernst is born, of the battery equation.|eletroquimica
06-26|1886|Henri Moissan isolates fluorine, which had poisoned those who tried before.|eletrolise
06-28|1974|Molina and Rowland publish the warning in Nature: CFCs eat the ozone layer.|ambiental
07-02|1909|Fritz Haber shows BASF liquid ammonia dripping, made from the nitrogen in the air.|industria
07-13|1826|Stanislao Cannizzaro is born, who put atomic masses in order.|estequiometria
07-18|1898|Marie and Pierre Curie announce polonium, named after her homeland.|nuclear
07-25|1920|Rosalind Franklin is born, whose laboratory took the photo that revealed the helix of DNA.|bioquimica
07-31|1800|Friedrich Wöhler is born.|organica
07-31|1923|Stephanie Kwolek is born, who found Kevlar in a cloudy solution others would have thrown away.|materiais
08-01|1774|Priestley heats mercury oxide with a lens and collects a gas in which a candle burns brighter: oxygen.|gases
08-07|1802|Germain Hess is born, who discovered that the heat of a reaction doesn’t depend on the path.|termoquimica
08-09|1776|Amedeo Avogadro is born. The number that bears his name was measured only after his death.|estequiometria
08-10|1897|Felix Hoffmann makes pure acetylsalicylic acid at Bayer.|remedios
08-13|1894|Rayleigh and Ramsay report that they have found a lazy gas in the air, argon.|tabela-periodica
08-13|1918|Frederick Sanger is born, owner of two Nobel Prizes in Chemistry.|bioquimica
08-18|1868|In an eclipse seen from India, a yellow line in the Sun’s spectrum gives away helium, unknown on Earth.|luz-e-orbitais
08-20|1779|Jöns Jacob Berzelius is born, who invented the symbols H, O, Fe.|historia
08-26|1743|Antoine Lavoisier is born.|reacoes
08-26|1856|William Perkin applies for the patent on mauveine.|cores
08-27|1875|Lecoq de Boisbaudran finds gallium, which Mendeleev had predicted.|tabela-periodica
08-30|1852|Jacobus van ’t Hoff is born, first Nobel laureate in Chemistry.|isomeria
08-31|1920|Otto Gottlieb is born, who would map the chemistry of Brazilian plants.|fronteiras
09-02|1853|Wilhelm Ostwald is born.|catalise
09-03|1860|The first world congress of chemists opens in Karlsruhe. Mendeleev comes back from it with atomic masses he could trust.|historia
09-06|1766|John Dalton is born, of the atomic theory.|atomo
09-07|1829|August Kekulé is born.|hidrocarbonetos
09-09|1913|The first synthetic ammonia factory starts running in Oppau.|industria
09-12|1897|Irène Joliot-Curie is born, who would make the first artificial radioactive atoms.|nuclear
09-13|1987|In Goiânia, Brazil, a cesium-137 capsule is taken from an abandoned clinic. It would be the largest accident of its kind outside power plants.|nuclear
09-16|1987|The Montreal Protocol is signed, which retired the CFCs. The hole in the ozone layer stopped growing.|ambiental
09-20|1842|James Dewar is born, inventor of the vacuum flask.|estados
09-21|1921|A silo of nitrate fertilizer explodes in Oppau and kills more than five hundred people.|industria
09-22|1791|Michael Faraday is born, who discovered benzene and the laws of electrolysis.|eletrolise
09-28|1928|Alexander Fleming notices that a mold has killed the bacteria in his dish.|remedios
10-02|1852|William Ramsay is born, who found a whole column of the table.|tabela-periodica
10-06|1807|Humphry Davy sees drops of metal catch fire in water: it is potassium, taken from potash with electricity.|eletrolise
10-07|2026|The Nobel Prize in Chemistry goes to Henri Kagan and Kenso Soai, for reactions that amplify one of the hands.|fronteiras
10-07|1939|Harold Kroto is born, of carbon in the shape of a ball.|materiais
10-09|1852|Emil Fischer is born, who deciphered the sugars.|bioquimica
10-10|1731|Henry Cavendish is born, who showed that water is made of two gases.|gases
10-21|1833|Alfred Nobel is born.|historia
10-23|1875|Gilbert Lewis is born, of the electron pairs. He was nominated 41 times for the Nobel Prize and never won.|covalente
11-01|1772|Lavoisier hands in a sealed note: sulfur and phosphorus, on burning, gain weight.|reacoes
11-07|1867|Marie Curie is born, in Warsaw.|nuclear
11-07|1878|Lise Meitner is born, who explained fission and was left without the Nobel Prize.|nuclear
11-14|1863|Leo Baekeland is born, of the first fully synthetic plastic.|polimeros
11-14|1985|Nature publishes buckminsterfullerene: sixty carbons in the shape of a soccer ball.|materiais
11-23|1887|Henry Moseley is born, who discovered the number that orders the table. He died in the war at 27.|tabela-periodica
11-28|1924|Johanna Döbereiner is born. Thanks to her Brazilian soybeans take their own fertilizer from the air.|ambiental
11-28|2016|Elements 113, 115, 117 and 118 get names: nihonium, moscovium, tennessine and oganesson.|tabela-periodica
12-03|1984|A gas escapes from a pesticide factory in Bhopal, India, and kills thousands in one night.|industria
12-06|1778|Joseph Louis Gay-Lussac is born.|gases
12-09|1742|Carl Scheele is born, who discovered chlorine, oxygen and much that others published first.|historia
12-09|1868|Fritz Haber is born.|industria
12-10|1911|Marie Curie receives her second Nobel Prize, now in Chemistry.|historia
12-12|1866|Alfred Werner is born, who dreamed the shape of complexes.|complexos
12-17|1778|Humphry Davy is born, who isolated six elements.|eletrolise
12-26|1898|The Curies announce radium.|nuclear
12-27|1822|Louis Pasteur is born, who separated right and left crystals with tweezers.|isomeria
12-30|2015|It is announced that the seventh row of the table is complete.|tabela-periodica`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c}; });
/* o fato de hoje, ou o mais próximo dos últimos dias; se não houver, o próximo */
function fatoDe(D = hojeData()) { const n = (m, d) => (m - 1) * 31 + d, h = n(D.getMonth() + 1, D.getDate()), l = DATAS.map((x, i) => [((h - n(x.m, x.d)) + 372) % 372, x, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k = l[0][0], ig = l.filter(x => x[0] === k), p = l[l.length - 1], falta = 372 - p[0]; return k <= 3 || k <= falta ? ig[D.getFullYear() % ig.length][1] : p[1]; }
const doDia = (l, s) => l[Math.floor(semente((diaN() * 2654435761 % 4294967296) ^ s)() * l.length)];
const sessao = {};
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); cabeca(); const nl = CAPS.filter(c => lido(c.n)).length, lp = estado.le('lp'), al = lp && (SECOES.get(lp[1]) || SECOES.get((CAPS[lp[0] - 1] || CAPS[0]).id)), D = hojeData(), F = fatoDe(D), dia = estado.dia(), feitaR = estado.le('rd') === diaN(), ven = CARTOES().filter(vence).length, N = CAPS.length;
  const k = (((diaN() - 20809 + (sessao.v || 0)) % N) + N) % N, cp = CAPS[k], P = PIGMENTOS[cp.id], p = doDia(PERGUNTAS, 11), e = ELS[Math.floor(semente(diaN() * 7919 + 3)() * 103)], labs = LABS.filter(x => metasFeitas(x) < x.metas.length), x = doDia(labs.length ? labs : LABS, 47);
  const fraco = TREINOS.map(q => [q, estado.le('t:' + q.id)]).filter(q => q[1] && !q[1].x).sort((a, b) => a[1].d - b[1].d || a[1].n - b[1].n)[0], tr = fraco ? fraco[0] : doDia(TREINOS, 31), fc = capI(F.c) || CAPS[0], pc = capI(p.c) || CAPS[0];
  const d = el(`<div><section class="heroi p${cp.p}"><div class="fig"><canvas class="mancha" role="img" aria-label="Stain of ${esc(P.n)} growing on the paper"></canvas></div><div class="dizer"><p class="de">Today’s color</p><h1>${esc(P.n)}</h1><p class="de" style="margin-top:4px">${QF(P.f)}</p><p>${esc(P.t)}</p><div class="linhabt"><a class="bt f" href="#${cp.id}">Read: ${esc(cp.t[0].toLowerCase() + cp.t.slice(1))}</a><button type="button" class="bt" data-outro>Another color</button></div></div></section>
<a class="mostr" href="#livro"><span class="rot"><span>Each chapter you read gets painted</span><span>${nl}, ${N}</span></span><canvas role="img" aria-label="${nl} of ${N} stains painted"></canvas></a>
<div class="pares"><section class="bloco campo p${pc.p}" data-p><p class="sub">Question of the day</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>
<section class="bloco"><h2>${feitaR ? 'Today’s round done' : 'Round of the day'}</h2><p class="sub">${dia[0] ? `You did ${plural(dia[0], 'question', 'questions')} today and got right ${dia[1]}.` : 'Eight mixed questions, at your level, with step-by-step solutions.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Do another' : 'Start'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'card', 'cards')} to review<small>What is about to slip from memory</small></span></a>` : ''}<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Practice you left halfway' : 'Suggested practice'}</small></span></a>${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Keep reading, chapter ${al.c.n}</small></span></a>` : `<a href="#${CAPS[0].id}"><span>${esc(CAPS[0].t)}<small>Start the book here</small></span></a>`}</div></section></div>
<div class="pares linhaP"><section class="bloco p${CORF[e.f]}"><h2>Element of the day</h2><a class="edia" href="#elemento-${e.s}"><canvas role="img" aria-label="Electron shells"></canvas><span><b>${esc(e.n)}</b><small>${e.s}, number ${e.z}</small></span></a><p class="leia" data-et></p></section>
<section class="bloco"><h2>Molecule of the day</h2><div data-mol-dia></div></section></div>
<div class="pares linhaP"><section class="bloco p${x.p}"><h2>On the workbench</h2><ul class="fotos uma" style="padding:0">${foto(x)}</ul></section><section class="bloco p${fc.p}"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'It happened today' : 'Around this time of year'}</h2><p class="dataf">${F.d}, ${MESES[F.m - 1]}, ${F.a}</p><p class="enun" style="font-weight:500">${esc(F.t)}</p><p><a class="lk" href="#${fc.id}">${esc(fc.t)}</a></p></section></div></div>`); t.append(d, el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/quimica/" lang="pt-BR" hreflang="pt" data-lingua>Português</a></p>`)); if (typeof convite === 'function') { convite(d); fimIlhas(t); }
  const man = manchaCap($('.heroi canvas', d), cp.id, {anima: sessao.viu === k ? 0 : 5, n: 420}); sessao.viu = k; $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; const y = scrollY; mostra(); scrollTo(0, y); };
  /* mostruário: as 53 manchas em miniatura */
  const cv = $('.mostr canvas', d), pinta = () => { const w = cv.clientWidth, z = Math.min(3, devicePixelRatio || 1); if (!w) return; const g = 20, col = w < 560 ? 11 : w < 900 ? 18 : 27, l = (w - g * 2) / col, lin = Math.ceil(N / col); cv.style.height = lin * l + 'px'; cv.width = w * z; cv.height = lin * l * z; const c = cv.getContext('2d'); let i = 0; const lote = () => { if (!cv.isConnected) return; for (let q = 0; q < 6 && i < N; q++, i++) mini.poe(c, CAPS[i].id, (g + (i % col) * l) * z, Math.floor(i / col) * l * z, l * z, lido(CAPS[i].n)); if (i < N) setTimeout(lote, 12); }; lote(); }; const at = setTimeout(pinta, 350), ro = new ResizeObserver(() => { if (cv.width && Math.abs(cv.width - cv.clientWidth * Math.min(3, devicePixelRatio || 1)) > 2) pinta(); }); ro.observe(cv); aoTema.add(pinta);
  /* pergunta do dia, respondida ali mesmo */
  { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd.en'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">See it on the workbench</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd.en', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  let vivo = true, fE = null, mo = null; trazQuimica().then(() => { if (!vivo) return; const E = DADOS_EL[e.z - 1]; $('[data-et]', d).textContent = E.t; fE = poeRetrato($('.edia canvas', d), E); const boas = MOLS.filter(m => m.s3.split(' ').length <= 60), m = boas[Math.floor(semente(diaN() * 6101 + 9)() * boas.length)], h = $('[data-mol-dia]', d); h.append(el(`<div><div class="cena" style="height:250px"></div><p style="margin-top:4px"><a class="lk" style="font:640 22px/1.2 var(--ti)" href="#molecula-${m.id}">${esc(m.n)}</a></p><p class="leia">${esc(m.t)}</p></div>`)); mo = new Modelo3D($('.cena', h), {...mol3D(m), alt: m.n, solto: true}); }, () => {});
  return () => { vivo = false; man.fim(); clearTimeout(at); ro.disconnect(); aoTema.delete(pinta); if (fE) fE(); if (mo) mo.fim(); };
};
