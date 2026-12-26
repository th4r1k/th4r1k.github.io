'use strict';
/* hoje.js — a prancha do dia se revelando, uma pergunta, dois parentes, uma palavra, um experimento e o que aconteceu nesta época do ano. */
const DATAS = `01-08|1823|Alfred Russel Wallace is born. With a fever, on an Indonesian island, he would reach natural selection on his own.|evolucao
01-11|1922|Leonard Thompson, 14 years old, receives the first injection of insulin.|hormonios
01-21|2026|The oldest known hand stencil is announced: 67,800 years, in a cave on the island of Muna, in Indonesia.|evolucao-humana
02-08|1865|Mendel reads the first part of his work on peas to some forty listeners, in Brno. There were no questions.|mendel
02-12|1809|Charles Darwin is born.|evolucao
02-15|2001|The journal Nature publishes the draft of the human genome.|genetica-humana
02-16|1834|Ernst Haeckel, who invented the word ecology, is born.|ecologia
02-17|1890|Ronald Fisher, who joined Mendel and Darwin through mathematics, is born.|genetica-de-populacoes
02-28|1953|Francis Crick walks into a Cambridge pub and says that he and James Watson have found the secret of life.|dna
03-10|1628|Marcello Malpighi, who saw the capillaries linking arteries to veins, is born.|circulacao
03-14|1854|Paul Ehrlich, who dreamed of a medicine that would hit only the microbe, is born.|defesa
03-16|1799|Anna Atkins, author of the first book illustrated with photographs, is born. They were of algae. The plates here follow her method.|historia
03-24|1882|Robert Koch shows the tuberculosis bacterium in Berlin. In the audience, silence.|procariontes
03-31|1822|Fritz Müller, who left Germany for Blumenau, Brazil, and sent Darwin evidence gathered in the forest, is born.|especiacao
04-01|1578|William Harvey, who measured the blood and concluded that it goes around, is born.|circulacao
04-02|1647|Maria Sibylla Merian, who went to Suriname to draw the metamorphosis of insects, is born.|artropodes
04-14|2003|The Human Genome Project is declared complete, after thirteen years.|genetica-humana
04-22|1909|Rita Levi-Montalcini, who during the war set up a laboratory in her bedroom to study the nerves of chicks, is born.|nervoso
04-25|1953|The page proposing the double helix comes out in Nature.|dna
04-28|1865|Vital Brazil, who discovered that rattlesnake antivenom doesn’t work against the pit viper, is born.|defesa
05-01|1852|Santiago Ramón y Cajal, who drew neurons one by one, is born.|nervoso
05-02|1860|D’Arcy Thompson, who read shells, horns and bones as problems in geometry, is born.|formulas
05-08|1980|The World Health Organization declares that smallpox is over.|virus
05-14|1796|Edward Jenner scratches a boy’s arm with cowpox pus. It is the first vaccine.|defesa
05-20|2010|Craig Venter’s team announces a bacterium that lives with a genome made in the laboratory.|fronteiras
05-22|1992|The text of the convention that protects the diversity of life is settled; it is signed days later in Rio.|conservacao
05-23|1707|Linnaeus, who gave living things a first and a last name, is born.|classificacao
05-27|1907|Rachel Carson, who showed what DDT was doing to birds, is born.|ambiente
05-29|1953|Edmund Hillary and Tenzing Norgay reach the top of Everest, where each breath brings a third of the oxygen.|respirar
06-05|1981|The first medical report of what would come to be called AIDS is published.|virus
06-08|1916|Francis Crick, who summed up molecular biology in one sentence (DNA makes RNA, and RNA makes protein), is born.|expressao
06-14|1868|Karl Landsteiner, who discovered blood types by mixing his colleagues’ blood, is born.|alem-de-mendel
06-16|1902|Barbara McClintock, who saw genes that change places in corn, is born. It took thirty years for people to believe her.|mutacoes
06-18|1858|Darwin opens a letter from Wallace and finds his own theory in it.|evolucao
06-28|2012|Jennifer Doudna and Emmanuelle Charpentier show that the cutting of DNA can be programmed.|biotecnologia
07-01|1858|The ideas of Darwin and Wallace are read together in London. Neither of them is in the room.|evolucao
07-05|1996|Dolly the sheep is born, from an udder cell.|biotecnologia
07-06|1885|Pasteur gives a vaccine to a boy bitten by a rabid dog.|defesa
07-09|1879|Carlos Chagas, who discovered the disease, the parasite and the insect that carries it, is born.|protistas
07-14|1960|Jane Goodall lands at Gombe to observe chimpanzees.|comportamento
07-18|1635|Robert Hooke, who saw little empty rooms in cork and called them cells, is born.|citologia
07-20|1822|Gregor Mendel, a farmers’ son, is born.|mendel
07-25|1978|Louise Brown, the first in vitro fertilization baby, is born.|reproducao
07-25|1920|Rosalind Franklin, author of the image that revealed the helix, is born.|dna
07-28|1902|Karl Popper, for whom an idea is only scientific if it accepts the risk of being wrong, is born.|metodo
08-05|1872|Oswaldo Cruz, who put an end to yellow fever in Rio, is born.|defesa
08-06|1881|Alexander Fleming is born.|procariontes
08-13|1918|Frederick Sanger, the first to read the order of the pieces of a protein, is born.|proteinas
08-20|1897|Ronald Ross finds the malaria parasite in the stomach of a mosquito.|protistas
09-15|1835|Darwin reaches the Galápagos islands. He stays five weeks.|evolucao
09-25|1866|Thomas Hunt Morgan, the one with the flies, is born.|ligacao
09-28|1928|Alexander Fleming comes back from vacation and sees that a mold has killed the bacteria on his plate.|fungos
10-05|2026|The Nobel Prize in Medicine goes to optogenetics: neurons that light up on command, thanks to a protein from an alga.|nervoso
10-06|2025|The Nobel Prize in Medicine goes to the cells that keep the defenses from attacking the body itself.|defesa
10-24|1632|Antonie van Leeuwenhoek, a cloth merchant and the first to see bacteria, is born.|citologia
10-26|1977|In Somalia, the cook Ali Maow Maalin has the last natural case of smallpox. He recovered.|virus
11-14|1891|Frederick Banting, who took insulin from the pancreas and saved diabetics, is born.|hormonios
11-19|1912|George Palade, who saw ribosomes, is born.|organelas
11-24|1859|On the Origin of Species comes out. The 1,250 copies are gone the same day.|evolucao
11-24|1974|The bones of Lucy, who walked upright 3.2 million years ago, are found in Ethiopia.|evolucao-humana
11-28|1924|Johanna Döbereiner, who taught soybeans to do without fertilizer, is born.|ciclos
11-30|2020|The program AlphaFold predicts the shape of proteins almost as well as a laboratory.|proteinas
12-03|1967|Christiaan Barnard transplants a heart for the first time, in Cape Town.|circulacao
12-11|1843|Robert Koch is born.|procariontes
12-22|1938|A fisherman delivers to the East London museum, in South Africa, a blue fish thought to have died out with the dinosaurs: the coelacanth.|vertebrados
12-22|1988|Chico Mendes is murdered in Xapuri, in Acre, Brazil.|conservacao
12-27|1822|Louis Pasteur, who showed that life only comes from life, is born.|origem-da-vida
12-31|2019|The World Health Organization is told of an unknown pneumonia in Wuhan.|virus`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c}; });
/* o fato de hoje, ou o mais próximo dos últimos dias; se não houver, o próximo */
function fatoDe(D = hojeData()) { const n = (m, d) => (m - 1) * 31 + d, h = n(D.getMonth() + 1, D.getDate()), l = DATAS.map((x, i) => [((h - n(x.m, x.d)) + 372) % 372, x, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k = l[0][0], ig = l.filter(x => x[0] === k), p = l[l.length - 1], falta = 372 - p[0]; return k <= 3 || k <= falta ? ig[D.getFullYear() % ig.length][1] : p[1]; }
const doDia = (l, s) => l[Math.floor(semente((diaN() * 2654435761 % 4294967296) ^ s)() * l.length)];
const sessao = {};
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); cabeca(); const nl = CAPS.filter(c => lido(c.n)).length, lp = estado.le('lp'), al = lp && (SECOES.get(lp[1]) || SECOES.get((CAPS[lp[0] - 1] || CAPS[0]).id)), D = hojeData(), F = fatoDe(D), dia = estado.dia(), feitaR = estado.le('rd') === diaN(), ven = CARTOES().filter(vence).length, N = CAPS.length;
  const k = (((diaN() * 27 + 10 + (sessao.v || 0) * 27) % N) + N) % N, cp = CAPS[k], S = SERES[cp.id], p = doDia(PERGUNTAS, 11), labs = LABS.filter(x => metasFeitas(x) < x.metas.length), x = doDia(labs.length ? labs : LABS, 47), W = doDia(PALAVRAS, 5);
  const fraco = TREINOS.map(q => [q, estado.le('t:' + q.id)]).filter(q => q[1] && !q[1].x).sort((a, b) => a[1].d - b[1].d || a[1].n - b[1].n)[0], tr = fraco ? fraco[0] : doDia(TREINOS, 31), fc = capI(F.c) || CAPS[0], pc = p && capI(p.c) || CAPS[0], wc = W && capI(W.c) || CAPS[0];
  const d = el(`<div><section class="heroi"><div class="fig"><canvas class="prancha" role="img" aria-label="Cyanotype of ${esc(S[0])} developing"></canvas><span class="lat">${esc(S[1])}</span></div><div class="dizer"><p class="de">Today’s plate</p><h1>${esc(S[0])}</h1><p class="enun" style="margin-top:10px">${esc(S[2])}</p><div class="linhabt"><a class="bt f" href="#${cp.id}">Read: ${esc(cp.t[0].toLowerCase() + cp.t.slice(1)).replace(/^dN/, 'DN')}</a><button type="button" class="bt" data-outro>Another plate</button></div></div></section>
<a class="mostr" href="#livro"><span class="rot"><span>Each chapter you read reveals a plate</span><span>${nl} of ${N}</span></span><canvas role="img" aria-label="${nl} of ${N} plates revealed"></canvas></a>
<div class="pares">${p ? `<section class="bloco campo pincel" data-p><p class="sub">Question of the day</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>` : ''}
<section class="bloco"><h2>${feitaR ? 'Today’s round done' : 'Round of the day'}</h2><p class="sub">${dia[0] ? `You did ${plural(dia[0], 'question', 'questions')} today and got ${dia[1]} right.` : 'Eight mixed questions, at your level, with step-by-step solutions.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Do another' : 'Start'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'card', 'cards')} to review<small>What is about to slip from your memory</small></span></a>` : ''}${tr ? `<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Practice you left halfway' : 'Suggested practice'}</small></span></a>` : ''}${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Keep reading, chapter ${al.c.n}</small></span></a>` : `<a href="#${CAPS[0].id}"><span>${esc(CAPS[0].t)}<small>Start the book here</small></span></a>`}</div></section></div>
<div class="pares linhaP"><section class="bloco"><h2>Relative of the day</h2><div data-par><p class="sub">Searching the tree…</p></div></section>
<section class="bloco"><h2>Word of the day</h2>${W ? `<p class="palav">${esc(W.t)}</p><p class="leia">${rico(W.d)}</p><p><a class="lk" href="#${wc.id}">${esc(wc.t)}</a></p>` : ''}</section></div>
<div class="pares linhaP"><section class="bloco"><h2>In the lab</h2>${x ? `<ul class="fotos uma" style="padding:0">${foto(x)}</ul>` : ''}</section><section class="bloco"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'It happened today' : 'Around this time of year'}</h2><p class="dataf">${MESES[F.m - 1]} ${F.d}, ${F.a}</p><p class="enun">${esc(F.t)}</p><p><a class="lk" href="#${fc.id}">${esc(fc.t)}</a></p></section></div></div>`); t.append(d); if (typeof convite === 'function') convite(d);
  t.append(el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/biologia/" lang="pt-BR" hreflang="pt" data-lingua>Português</a></p>`)); if (typeof fimIlhas === 'function') fimIlhas(t);
  const fig = $('.heroi .fig', d), nova = sessao.viu !== k, man = Ciano.placa($('canvas', fig), cp.n, {anima: nova ? 4.2 : 0, max: 1000, cy: .42, pronto: () => fig.classList.add('rev')}); sessao.viu = k; if (!nova) fig.classList.add('rev'); $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; const y = scrollY; mostra(); scrollTo(0, y); };
  /* as 64 pranchas em miniatura, 8 por 8, como a tabela do código genético */
  const cv = $('.mostr canvas', d); let im = null; const pinta = () => { const w = cv.clientWidth, z = Math.min(3, devicePixelRatio || 1); if (!w || !im) return; const g = w < 700 ? 14 : 22, col = w < 700 ? 8 : 16, l = (w - g * 2) / col, h = l * 1.25, lin = Math.ceil(N / col); cv.style.height = lin * h + 'px'; cv.width = w * z; cv.height = lin * h * z; const c = cv.getContext('2d'); let i = 0; const lote = () => { if (!cv.isConnected) return; for (let q = 0; q < 8 && i < N; q++, i++) c.drawImage(Ciano.mini(im, i + 1, Math.round((l - 3) * z), Math.round((h - 3) * z), lido(i + 1) ? 1 : Ciano.VIRGEM), (g + i % col * l + 1.5) * z, (Math.floor(i / col) * h + 1.5) * z); if (i < N) setTimeout(lote, 10); }; lote(); }; Ciano.folhaM().then(q => { im = q; pinta(); }, () => {}); const ro = new ResizeObserver(() => { if (im && Math.abs(cv.width - cv.clientWidth * Math.min(3, devicePixelRatio || 1)) > 2) pinta(); }); ro.observe(cv);
  /* pergunta do dia, respondida ali mesmo */
  if (p) { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd.en'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">See in the lab</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd.en', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  let vivo = true; trazVida().then(() => { if (!vivo) return; $('[data-par]', d).innerHTML = parenteDoDia(); }, () => { const h = $('[data-par]', d); if (h) h.innerHTML = '<p class="sub">The tree didn’t open. Check your connection.</p>'; });
  return () => { vivo = false; man.fim(); ro.disconnect(); };
};
