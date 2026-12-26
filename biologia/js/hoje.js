'use strict';
/* hoje.js — a prancha do dia se revelando, uma pergunta, dois parentes, uma palavra, um experimento e o que aconteceu nesta época do ano. */
const DATAS = `01-08|1823|Nasce Alfred Russel Wallace. Com febre, numa ilha da Indonésia, ele chegaria sozinho à seleção natural.|evolucao
01-11|1922|Leonard Thompson, de 14 anos, recebe a primeira injeção de insulina.|hormonios
01-21|2026|É anunciada a mão em negativo mais antiga que se conhece: 67.800 anos, numa caverna da ilha de Muna, na Indonésia.|evolucao-humana
02-08|1865|Mendel lê a primeira parte do seu trabalho com ervilhas para uns quarenta ouvintes, em Brno. Não houve perguntas.|mendel
02-12|1809|Nasce Charles Darwin.|evolucao
02-15|2001|A revista Nature publica o rascunho do genoma humano.|genetica-humana
02-16|1834|Nasce Ernst Haeckel, que inventou a palavra ecologia.|ecologia
02-17|1890|Nasce Ronald Fisher, que juntou Mendel e Darwin com matemática.|genetica-de-populacoes
02-28|1953|Francis Crick entra num pub de Cambridge e diz que ele e James Watson acharam o segredo da vida.|dna
03-10|1628|Nasce Marcello Malpighi, que viu os capilares ligando as artérias às veias.|circulacao
03-14|1854|Nasce Paul Ehrlich, que sonhou com um remédio que acertasse só o micróbio.|defesa
03-16|1799|Nasce Anna Atkins, autora do primeiro livro ilustrado com fotografias. Eram algas. As pranchas daqui seguem o método dela.|historia
03-24|1882|Robert Koch mostra em Berlim a bactéria da tuberculose. Na plateia, silêncio.|procariontes
03-31|1822|Nasce Fritz Müller, que trocou a Alemanha por Blumenau e mandava a Darwin provas colhidas na mata.|especiacao
04-01|1578|Nasce William Harvey, que mediu o sangue e concluiu que ele dá voltas.|circulacao
04-02|1647|Nasce Maria Sibylla Merian, que foi ao Suriname desenhar a metamorfose dos insetos.|artropodes
04-14|2003|O Projeto Genoma Humano é dado por concluído, depois de treze anos.|genetica-humana
04-22|1909|Nasce Rita Levi-Montalcini, que durante a guerra montou no quarto um laboratório para estudar nervos de pintinho.|nervoso
04-25|1953|Sai na Nature a página que propõe a dupla hélice.|dna
04-28|1865|Nasce Vital Brazil, que descobriu que soro contra cascavel não serve contra jararaca.|defesa
05-01|1852|Nasce Santiago Ramón y Cajal, que desenhou os neurônios um a um.|nervoso
05-02|1860|Nasce D'Arcy Thompson, que leu conchas, chifres e ossos como problemas de geometria.|formulas
05-08|1980|A Organização Mundial da Saúde declara que a varíola acabou.|virus
05-14|1796|Edward Jenner arranha o braço de um menino com pus de varíola de vaca. É a primeira vacina.|defesa
05-20|2010|A equipe de Craig Venter anuncia uma bactéria que vive com um genoma feito no laboratório.|fronteiras
05-22|1992|É fechado o texto da convenção que protege a diversidade da vida, assinada dias depois no Rio.|conservacao
05-23|1707|Nasce Lineu, que deu nome e sobrenome aos seres vivos.|classificacao
05-27|1907|Nasce Rachel Carson, que mostrou o que o DDT fazia com os pássaros.|ambiente
05-29|1953|Edmund Hillary e Tenzing Norgay chegam ao topo do Everest, onde cada respiração traz um terço do oxigênio.|respirar
06-05|1981|Sai o primeiro relato médico do que viria a se chamar aids.|virus
06-08|1916|Nasce Francis Crick, que resumiu a biologia molecular numa frase: o DNA faz RNA, e o RNA faz proteína.|expressao
06-14|1868|Nasce Karl Landsteiner, que descobriu os grupos sanguíneos misturando o sangue dos colegas.|alem-de-mendel
06-16|1902|Nasce Barbara McClintock, que viu no milho genes que mudam de lugar. Levou trinta anos para acreditarem.|mutacoes
06-18|1858|Darwin abre uma carta de Wallace e encontra ali a sua teoria.|evolucao
06-28|2012|Jennifer Doudna e Emmanuelle Charpentier mostram que dá para programar o corte do DNA.|biotecnologia
07-01|1858|As ideias de Darwin e de Wallace são lidas juntas em Londres. Nenhum dos dois está na sala.|evolucao
07-05|1996|Nasce a ovelha Dolly, a partir de uma célula de teta.|biotecnologia
07-06|1885|Pasteur trata com vacina um menino mordido por um cão raivoso.|defesa
07-09|1879|Nasce Carlos Chagas, que descobriu a doença, o parasita e o inseto que o leva.|protistas
07-14|1960|Jane Goodall desembarca em Gombe para observar chimpanzés.|comportamento
07-18|1635|Nasce Robert Hooke, que viu na cortiça uns quartinhos vazios e os chamou de células.|citologia
07-20|1822|Nasce Gregor Mendel, filho de lavradores.|mendel
07-25|1978|Nasce Louise Brown, o primeiro bebê de fertilização in vitro.|reproducao
07-25|1920|Nasce Rosalind Franklin, autora da imagem que revelou a hélice.|dna
07-28|1902|Nasce Karl Popper, para quem uma ideia só é científica se aceita correr o risco de estar errada.|metodo
08-05|1872|Nasce Oswaldo Cruz, que acabou com a febre amarela no Rio.|defesa
08-06|1881|Nasce Alexander Fleming.|procariontes
08-13|1918|Nasce Frederick Sanger, o primeiro a ler a ordem das peças de uma proteína.|proteinas
08-20|1897|Ronald Ross acha o parasita da malária no estômago de um mosquito.|protistas
09-15|1835|Darwin chega às ilhas Galápagos. Fica cinco semanas.|evolucao
09-25|1866|Nasce Thomas Hunt Morgan, o das moscas.|ligacao
09-28|1928|Alexander Fleming volta de férias e vê que um mofo matou as bactérias da sua placa.|fungos
10-05|2026|O Nobel de Medicina vai para a optogenética: neurônios que se acendem com luz, graças a uma proteína de alga.|nervoso
10-06|2025|O Nobel de Medicina vai para as células que impedem a defesa de atacar o próprio corpo.|defesa
10-24|1632|Nasce Antonie van Leeuwenhoek, comerciante de tecidos, o primeiro a ver bactérias.|citologia
10-26|1977|Na Somália, o cozinheiro Ali Maow Maalin tem o último caso natural de varíola. Ele se curou.|virus
11-14|1891|Nasce Frederick Banting, que tirou a insulina do pâncreas e salvou os diabéticos.|hormonios
11-19|1912|Nasce George Palade, que viu os ribossomos.|organelas
11-24|1859|Sai A origem das espécies. Os 1.250 exemplares acabam no mesmo dia.|evolucao
11-24|1974|É achada na Etiópia a ossada de Lucy, que andava ereta há 3,2 milhões de anos.|evolucao-humana
11-28|1924|Nasce Johanna Döbereiner, que ensinou a soja a dispensar adubo.|ciclos
11-30|2020|O programa AlphaFold prevê a forma das proteínas quase tão bem quanto um laboratório.|proteinas
12-03|1967|Christiaan Barnard transplanta um coração pela primeira vez, na Cidade do Cabo.|circulacao
12-11|1843|Nasce Robert Koch.|procariontes
12-22|1938|Um pescador entrega ao museu de East London um peixe azul que se julgava extinto com os dinossauros: o celacanto.|vertebrados
12-22|1988|Chico Mendes é assassinado em Xapuri, no Acre.|conservacao
12-27|1822|Nasce Louis Pasteur, que mostrou que a vida só vem da vida.|origem-da-vida
12-31|2019|A Organização Mundial da Saúde é avisada de uma pneumonia desconhecida em Wuhan.|virus`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c}; });
/* o fato de hoje, ou o mais próximo dos últimos dias; se não houver, o próximo */
function fatoDe(D = hojeData()) { const n = (m, d) => (m - 1) * 31 + d, h = n(D.getMonth() + 1, D.getDate()), l = DATAS.map((x, i) => [((h - n(x.m, x.d)) + 372) % 372, x, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k = l[0][0], ig = l.filter(x => x[0] === k), p = l[l.length - 1], falta = 372 - p[0]; return k <= 3 || k <= falta ? ig[D.getFullYear() % ig.length][1] : p[1]; }
const doDia = (l, s) => l[Math.floor(semente((diaN() * 2654435761 % 4294967296) ^ s)() * l.length)];
const sessao = {};
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); cabeca(); const nl = CAPS.filter(c => lido(c.n)).length, lp = estado.le('lp'), al = lp && (SECOES.get(lp[1]) || SECOES.get((CAPS[lp[0] - 1] || CAPS[0]).id)), D = hojeData(), F = fatoDe(D), dia = estado.dia(), feitaR = estado.le('rd') === diaN(), ven = CARTOES().filter(vence).length, N = CAPS.length;
  const k = (((diaN() * 27 + 10 + (sessao.v || 0) * 27) % N) + N) % N, cp = CAPS[k], S = SERES[cp.id], p = doDia(PERGUNTAS, 11), labs = LABS.filter(x => metasFeitas(x) < x.metas.length), x = doDia(labs.length ? labs : LABS, 47), W = doDia(PALAVRAS, 5);
  const fraco = TREINOS.map(q => [q, estado.le('t:' + q.id)]).filter(q => q[1] && !q[1].x).sort((a, b) => a[1].d - b[1].d || a[1].n - b[1].n)[0], tr = fraco ? fraco[0] : doDia(TREINOS, 31), fc = capI(F.c) || CAPS[0], pc = p && capI(p.c) || CAPS[0], wc = W && capI(W.c) || CAPS[0];
  const d = el(`<div><section class="heroi"><div class="fig"><canvas class="prancha" role="img" aria-label="Cianotipia de ${esc(S[0])} se revelando"></canvas><span class="lat">${esc(S[1])}</span></div><div class="dizer"><p class="de">A prancha de hoje</p><h1>${esc(S[0])}</h1><p class="enun" style="margin-top:10px">${esc(S[2])}</p><div class="linhabt"><a class="bt f" href="#${cp.id}">Ler: ${esc(cp.t[0].toLowerCase() + cp.t.slice(1)).replace(/^dN/, 'DN')}</a><button type="button" class="bt" data-outro>Outra prancha</button></div></div></section>
<a class="mostr" href="#livro"><span class="rot"><span>Cada capítulo lido revela uma prancha</span><span>${nl} de ${N}</span></span><canvas role="img" aria-label="${nl} de ${N} pranchas reveladas"></canvas></a>
<div class="pares">${p ? `<section class="bloco campo pincel" data-p><p class="sub">Pergunta do dia</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>` : ''}
<section class="bloco"><h2>${feitaR ? 'Rodada de hoje feita' : 'Rodada do dia'}</h2><p class="sub">${dia[0] ? `Você fez ${plural(dia[0], 'questão', 'questões')} hoje e acertou ${dia[1]}.` : 'Oito questões misturadas, no seu nível, com solução passo a passo.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Fazer outra' : 'Começar'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'cartão', 'cartões')} para rever<small>O que está para escapar da memória</small></span></a>` : ''}${tr ? `<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Treino que você deixou no meio' : 'Treino sugerido'}</small></span></a>` : ''}${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Continuar a leitura, capítulo ${al.c.n}</small></span></a>` : `<a href="#${CAPS[0].id}"><span>${esc(CAPS[0].t)}<small>Comece o livro por aqui</small></span></a>`}</div></section></div>
<div class="pares linhaP"><section class="bloco"><h2>Parente do dia</h2><div data-par><p class="sub">Procurando na árvore…</p></div></section>
<section class="bloco"><h2>Palavra do dia</h2>${W ? `<p class="palav">${esc(W.t)}</p><p class="leia">${rico(W.d)}</p><p><a class="lk" href="#${wc.id}">${esc(wc.t)}</a></p>` : ''}</section></div>
<div class="pares linhaP"><section class="bloco"><h2>No laboratório</h2>${x ? `<ul class="fotos uma" style="padding:0">${foto(x)}</ul>` : ''}</section><section class="bloco"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'Aconteceu hoje' : 'Nesta época do ano'}</h2><p class="dataf">${F.d} de ${MESES[F.m - 1]} de ${F.a}</p><p class="enun">${esc(F.t)}</p><p><a class="lk" href="#${fc.id}">${esc(fc.t)}</a></p></section></div></div>`); t.append(d); if (typeof convite === 'function') convite(d);
  t.append(el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/en/biologia/" lang="en" hreflang="en" data-lingua>English</a></p>`)); if (typeof fimIlhas === 'function') fimIlhas(t);
  const fig = $('.heroi .fig', d), nova = sessao.viu !== k, man = Ciano.placa($('canvas', fig), cp.n, {anima: nova ? 4.2 : 0, max: 1000, cy: .42, pronto: () => fig.classList.add('rev')}); sessao.viu = k; if (!nova) fig.classList.add('rev'); $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; const y = scrollY; mostra(); scrollTo(0, y); };
  /* as 64 pranchas em miniatura, 8 por 8, como a tabela do código genético */
  const cv = $('.mostr canvas', d); let im = null; const pinta = () => { const w = cv.clientWidth, z = Math.min(3, devicePixelRatio || 1); if (!w || !im) return; const g = w < 700 ? 14 : 22, col = w < 700 ? 8 : 16, l = (w - g * 2) / col, h = l * 1.25, lin = Math.ceil(N / col); cv.style.height = lin * h + 'px'; cv.width = w * z; cv.height = lin * h * z; const c = cv.getContext('2d'); let i = 0; const lote = () => { if (!cv.isConnected) return; for (let q = 0; q < 8 && i < N; q++, i++) c.drawImage(Ciano.mini(im, i + 1, Math.round((l - 3) * z), Math.round((h - 3) * z), lido(i + 1) ? 1 : Ciano.VIRGEM), (g + i % col * l + 1.5) * z, (Math.floor(i / col) * h + 1.5) * z); if (i < N) setTimeout(lote, 10); }; lote(); }; Ciano.folhaM().then(q => { im = q; pinta(); }, () => {}); const ro = new ResizeObserver(() => { if (im && Math.abs(cv.width - cv.clientWidth * Math.min(3, devicePixelRatio || 1)) > 2) pinta(); }); ro.observe(cv);
  /* pergunta do dia, respondida ali mesmo */
  if (p) { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">Ver no laboratório</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  let vivo = true; trazVida().then(() => { if (!vivo) return; $('[data-par]', d).innerHTML = parenteDoDia(); }, () => { const h = $('[data-par]', d); if (h) h.innerHTML = '<p class="sub">A árvore não abriu. Confira a conexão.</p>'; });
  return () => { vivo = false; man.fim(); ro.disconnect(); };
};
