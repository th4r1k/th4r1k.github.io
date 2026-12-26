'use strict';
/* hoje.js — um experimento para mexer, uma pergunta, uma estimativa e um treino por dia, e o que aconteceu nesta época do ano. */
const DATAS = `01-04|1643|Nasce Isaac Newton, em Woolsthorpe, na Inglaterra.|6
01-07|1610|Galileu aponta a luneta para Júpiter e vê três luas. Dias depois acha a quarta.|11
01-08|1942|Nasce Stephen Hawking, trezentos anos depois da morte de Galileu.|31
01-20|1775|Nasce André-Marie Ampère.|24
01-25|1736|Nasce Joseph-Louis Lagrange, em Turim.|13
02-08|1700|Nasce Daniel Bernoulli.|16
02-11|2016|O LIGO anuncia a primeira onda gravitacional já detectada.|31
02-15|1564|Nasce Galileu Galilei, em Pisa.|5
02-18|1745|Nasce Alessandro Volta, que inventaria a pilha.|23
02-19|1473|Nasce Nicolau Copérnico.|46
02-20|1844|Nasce Ludwig Boltzmann, em Viena.|21
02-22|1857|Nasce Heinrich Hertz, que mostraria que as ondas de rádio existem.|26
02-23|1987|Neutrinos de uma supernova na Grande Nuvem de Magalhães chegam à Terra.|40
02-28|1928|Raman descobre que a luz muda de cor ao se espalhar em moléculas.|28
03-01|1896|Becquerel revela uma chapa guardada junto com urânio e descobre a radioatividade.|37
03-08|1879|Nasce Otto Hahn, que descobriria a fissão do urânio.|37
03-13|1781|William Herschel descobre Urano, do quintal de casa.|11
03-14|1879|Nasce Albert Einstein, em Ulm.|30
03-16|1926|Robert Goddard lança o primeiro foguete de combustível líquido. Subiu 12 metros.|8
03-21|1768|Nasce Joseph Fourier.|19
03-23|1882|Nasce Emmy Noether, que ligou simetria e conservação.|13
03-27|1845|Nasce Wilhelm Röntgen, o dos raios X.|35
04-08|1911|Kamerlingh Onnes esfria mercúrio a 4,2 K, e a resistência elétrica some.|36
04-10|2019|Sai a primeira imagem da sombra de um buraco negro, na galáxia M87.|31
04-14|1629|Nasce Christiaan Huygens.|17
04-23|1858|Nasce Max Planck.|32
04-24|1990|O telescópio espacial Hubble é lançado.|40
04-25|1900|Nasce Wolfgang Pauli.|33
04-30|1777|Nasce Carl Friedrich Gauss.|22
05-10|1788|Nasce Augustin Fresnel, que provou que a luz é onda.|28
05-11|1918|Nasce Richard Feynman, em Nova York.|39
05-15|1859|Nasce Pierre Curie.|37
05-16|1960|Theodore Maiman acende o primeiro laser, com um bastão de rubi.|28
05-20|2019|O quilograma passa a ser definido pela constante de Planck.|4
05-23|1908|Nasce John Bardeen, o único com dois Nobel de Física.|36
05-29|1919|Em Sobral, no Ceará, fotos de um eclipse mostram a luz das estrelas desviada pelo Sol. Einstein estava certo.|31
06-01|1796|Nasce Sadi Carnot.|20
06-13|1831|Nasce James Clerk Maxwell, em Edimburgo.|26
06-14|1736|Nasce Charles-Augustin de Coulomb.|22
06-19|1623|Nasce Blaise Pascal.|16
06-26|1824|Nasce William Thomson, o Lorde Kelvin.|20
06-28|1906|Nasce Maria Goeppert Mayer, das camadas do núcleo.|37
06-30|1905|A revista Annalen der Physik recebe o artigo de Einstein sobre a relatividade restrita.|30
07-04|2012|O CERN anuncia o bóson de Higgs.|38
07-05|1687|Newton publica os Principia.|6
07-10|1856|Nasce Nikola Tesla.|25
07-11|1924|Nasce César Lattes, em Curitiba.|48
07-12|2022|Saem as primeiras imagens do telescópio James Webb.|40
07-18|1853|Nasce Hendrik Lorentz.|30
07-20|1969|A Apollo 11 pousa na Lua.|11
08-08|1902|Nasce Paul Dirac.|33
08-12|1887|Nasce Erwin Schrödinger, em Viena.|33
08-17|2017|Duas estrelas de nêutrons se fundem, e a Terra vê as ondas gravitacionais e a luz.|40
08-20|1977|A Voyager 2 parte para visitar os quatro planetas gigantes.|11
08-25|1609|Galileu mostra a luneta às autoridades de Veneza.|27
08-30|1871|Nasce Ernest Rutherford, na Nova Zelândia.|37
09-05|1977|A Voyager 1 é lançada. Hoje é o objeto humano mais distante.|11
09-10|2008|O primeiro feixe de prótons dá a volta no LHC.|38
09-14|2015|Dois buracos negros em fusão sacodem o LIGO: a primeira onda gravitacional detectada.|31
09-18|1819|Nasce Léon Foucault.|6
09-22|1791|Nasce Michael Faraday.|25
09-23|1846|Netuno é achado onde os cálculos de Le Verrier diziam que estaria.|11
09-27|1905|Chega à revista o artigo em que Einstein mostra que massa é energia.|30
09-29|1901|Nasce Enrico Fermi, em Roma.|44
10-04|1957|O Sputnik entra em órbita.|11
10-07|1885|Nasce Niels Bohr, em Copenhague.|32
10-14|1947|Chuck Yeager voa mais rápido que o som.|17
10-19|1910|Nasce Subrahmanyan Chandrasekhar.|40
11-07|1867|Nasce Marie Curie, em Varsóvia.|37
11-08|1895|Röntgen vê uma tela brilhar do outro lado da sala e descobre os raios X.|35
11-12|1842|Nasce Lorde Rayleigh, que explicou o azul do céu.|28
11-15|1738|Nasce William Herschel.|40
11-20|1889|Nasce Edwin Hubble.|41
11-25|1915|Einstein apresenta as equações finais da relatividade geral.|31
11-29|1803|Nasce Christian Doppler, em Salzburgo.|17
12-02|1942|Em Chicago, sob uma arquibancada, funciona o primeiro reator nuclear.|37
12-05|2022|Pela primeira vez uma fusão controlada devolve mais energia do que o laser entregou.|29
12-10|1901|São entregues os primeiros prêmios Nobel. O de Física é de Röntgen.|47
12-14|1900|Planck apresenta a ideia de que a energia vem em pacotes. Nasce a física quântica.|32
12-16|1947|O primeiro transistor funciona, nos Laboratórios Bell.|36
12-18|1856|Nasce J. J. Thomson, que descobriria o elétron.|35
12-24|1818|Nasce James Prescott Joule.|7
12-25|2021|O telescópio James Webb é lançado da Guiana Francesa.|40
12-27|1571|Nasce Johannes Kepler.|11
12-28|1882|Nasce Arthur Eddington, que organizou as expedições do eclipse de 1919.|31`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c: +c}; });
/* o fato de hoje, ou o mais próximo dos últimos dias; se não houver, o próximo */
function fatoDe(D = hojeData()) { const n = (m, d) => (m - 1) * 31 + d, h = n(D.getMonth() + 1, D.getDate()); const l = DATAS.map(x => [((h - n(x.m, x.d)) + 372) % 372, x]).sort((a, b) => a[0] - b[0]); const [k, x] = l[0], p = l[l.length - 1], falta = 372 - p[0]; return k <= 3 || k <= falta ? x : p[1]; }
/* ordem em que os experimentos abrem o dia */
const ORDEM = ['caos', 'orbita', 'tanque', 'buraco-negro', 'tunel', 'fenda', 'universo', 'gas', 'nave', 'mesa-de-luz', 'tres-corpos', 'escalas', 'cargas', 'orbitais', 'pacote'];
const doDia = (l, s) => l[Math.floor(semente(diaN() * 2654435761 % 4294967296 ^ s)() * l.length)];
/* o espectro do Sol inteiro, aceso só nos capítulos lidos */
function pintaLidos(cv) {
  pintaSol(cv, 690, 390); const c = cv.getContext('2d'), W = cv.width, X = n => W * (690 - n) / 300; c.fillStyle = 'rgba(0,0,0,.76)'; CAPS.forEach(k => { if (!lido(k.n)) c.fillRect(X(k.a), 0, X(k.b) - X(k.a) + .5, cv.height); }); }
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); const V = ORDEM.map(i => porId(LABS, i)).filter(Boolean), k = ((diaN() - 20809 + (sessao.v || 0)) % V.length + V.length) % V.length, x = V[k], nl = CAPS.filter(c => lido(c.n)).length, lp = estado.le('lp'), al = lp && (SECOES.get(lp[1]) || SECOES.get(CAPS[lp[0] - 1].id)), D = hojeData(), F = fatoDe(D), p = doDia(PERGUNTAS, 11), e = doDia(ESTIMATIVAS, 23), dia = estado.dia(), feitaR = estado.le('rd') === diaN(), ven = CARTOES().filter(vence).length;
  const fraco = TREINOS.map(q => [q, estado.le('t:' + q.id)]).filter(q => q[1] && !q[1].x).sort((a, b) => a[1].d - b[1].d || a[1].n - b[1].n)[0], tr = fraco ? fraco[0] : doDia(TREINOS.filter(q => q.c <= 30), 31), prox = al ? null : CAPS[4];
  const d = el(`<div><section class="heroi noite p${x.p}"><div class="cena"></div><div class="dizer"><h1>${esc(x.t)}</h1><p>${rico(x.convite || x.s)}</p><div class="linhabt"><a class="bt f" href="#lab-${x.id}">Abrir o experimento</a><button type="button" class="bt" data-outro>Outro</button></div></div></section>
<a class="linhas" href="#livro"><canvas role="img" aria-label="Espectro do Sol: ${nl} de 51 faixas acesas"></canvas><span class="rot"><span>Cada capítulo lido acende uma faixa</span><span>${nl} de 51</span></span></a>
<div class="pares"><section class="bloco campo p${capN(p.c).p}" data-p><p class="sub" style="color:inherit">Pergunta do dia</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>
<section class="bloco"><h2>${feitaR ? 'Rodada de hoje feita' : 'Rodada do dia'}</h2><p class="sub">${dia[0] ? `Você fez ${plural(dia[0], 'questão', 'questões')} hoje e acertou ${dia[1]}.` : 'Oito questões misturadas, no seu nível, com solução passo a passo.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Fazer outra' : 'Começar'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'cartão', 'cartões')} para rever<small>Fórmulas que estão para escapar da memória</small></span></a>` : ''}<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Treino que você deixou no meio' : 'Treino sugerido'}</small></span></a>${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Continuar a leitura, capítulo ${al.c.n}</small></span></a>` : `<a href="#${prox.id}"><span>${esc(prox.t)}<small>Comece o livro por aqui</small></span></a>`}</div></section></div>
<div class="pares" style="border-top:1.5px solid var(--tinta)"><section class="bloco"><h2>Chute do dia</h2><p class="enun" style="font-size:19px">${rico(e.q)}</p><div class="es p${capN(e.c).p}"></div></section><section class="bloco p${capN(F.c).p}"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'Aconteceu hoje' : 'Nesta época do ano'}</h2><p class="dataf">${F.d} de ${MESES[F.m - 1]} de ${F.a}</p><p style="font-size:19px;line-height:1.4">${esc(F.t)}</p><p><a class="lk" href="#${capN(F.c).id}">${esc(capN(F.c).t)}</a></p></section></div></div>`); t.append(d, el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/en/fisica/" lang="en" hreflang="en" data-lingua>English</a></p>`)); if (typeof convite === 'function') { convite(d); fimIlhas(t); }
  let fimL = null; const cn = $('.cena', d); const liga = () => { try { fimL = montaLab(x, $('.heroi', d), true); } catch (er) { console.error(er); } }; liga(); $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; mostra(); };
  const cv = $('.linhas canvas', d), pinta = () => pintaLidos(cv); requestAnimationFrame(pinta); trazSol().then(pinta, () => {}); const ro = new ResizeObserver(pinta); ro.observe(cv);
  /* pergunta do dia, respondida ali mesmo */
  { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">Ver no laboratório</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  /* chute do dia */
  { const s = $('.es', d), ja = estado.le('ed'), pal = v => { const l = Math.log10(v), g = [[24, 'septilhões'], [21, 'sextilhões'], [18, 'quintilhões'], [15, 'quatrilhões'], [12, 'trilhões'], [9, 'bilhões'], [6, 'milhões'], [3, 'mil']].find(x => l >= x[0]); return l >= 27 || l < -2 ? sg(v, 2) : g ? `${nf(+(v / 10 ** g[0]).toPrecision(2), 1)} ${g[1]}` : nf(+v.toPrecision(2), 3); }; const fecha = v => { const k = Math.abs(Math.log10(v / e.v)); s.innerHTML = `<div class="fr1" style="margin-top:8px"><small>Seu chute: ${pal(v)}. A resposta fica perto de</small><b>${pal(e.v)} <span class="u">${esc(e.u)}</span></b></div><p style="margin-top:10px;font-weight:650">${k <= .35 ? 'Na mosca.' : k <= 1.05 ? 'Na ordem de grandeza certa.' : `Errou por um fator de ${k < 6 ? nf(+(10 ** k).toPrecision(1), 0) : '10' + sup(Math.round(k))}.`}</p><div class="leia" style="margin-top:8px">${e.e.map(q => `<p>${rico(q)}</p>`).join('')}</div><p style="margin-top:12px"><a class="lk" href="#estimativas">Mais estimativas</a></p>`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { s.innerHTML = `<div class="fr1" style="margin-top:8px;border-bottom:0;padding-bottom:4px"><b class="ev"></b><small>${esc(e.u)}</small></div><div class="claro"><input type="range" class="rg" min="${e.f[0]}" max="${e.f[1]}" step="0.05" value="${mistura(e.f[0], e.f[1], .42).toFixed(2)}" aria-label="Seu chute"></div><button type="button" class="bt" style="margin-top:12px">Fechar o chute</button>`; const g = $('input', s), f = () => { $('.ev', s).textContent = pal(10 ** +g.value); }; g.oninput = f; f(); $('button', s).onclick = () => { const v = 10 ** +g.value; estado.poe('ed', [diaN(), v]); estado.conta(Math.abs(Math.log10(v / e.v)) <= 1.05); fecha(v); }; } }
  return () => { if (fimL) fimL(); ro.disconnect(); };
};
const sessao = {};
