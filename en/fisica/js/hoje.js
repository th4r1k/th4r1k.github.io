'use strict';
/* hoje.js — um experimento para mexer, uma pergunta, uma estimativa e um treino por dia, e o que aconteceu nesta época do ano. */
const DATAS = `01-04|1643|Isaac Newton is born, in Woolsthorpe, England.|6
01-07|1610|Galileo points his telescope at Jupiter and sees three moons. Days later he finds the fourth.|11
01-08|1942|Stephen Hawking is born, three hundred years after Galileo’s death.|31
01-20|1775|André-Marie Ampère is born.|24
01-25|1736|Joseph-Louis Lagrange is born, in Turin.|13
02-08|1700|Daniel Bernoulli is born.|16
02-11|2016|LIGO announces the first gravitational wave ever detected.|31
02-15|1564|Galileo Galilei is born, in Pisa.|5
02-18|1745|Alessandro Volta is born, who would invent the battery.|23
02-19|1473|Nicolaus Copernicus is born.|46
02-20|1844|Ludwig Boltzmann is born, in Vienna.|21
02-22|1857|Heinrich Hertz is born, who would show that radio waves exist.|26
02-23|1987|Neutrinos from a supernova in the Large Magellanic Cloud reach the Earth.|40
02-28|1928|Raman discovers that light changes color when it scatters off molecules.|28
03-01|1896|Becquerel develops a plate stored next to uranium and discovers radioactivity.|37
03-08|1879|Otto Hahn is born, who would discover the fission of uranium.|37
03-13|1781|William Herschel discovers Uranus, from his backyard.|11
03-14|1879|Albert Einstein is born, in Ulm.|30
03-16|1926|Robert Goddard launches the first liquid-fuel rocket. It rose 12 meters.|8
03-21|1768|Joseph Fourier is born.|19
03-23|1882|Emmy Noether is born, who linked symmetry and conservation.|13
03-27|1845|Wilhelm Röntgen is born, of the X-rays.|35
04-08|1911|Kamerlingh Onnes cools mercury to 4.2 K, and its electrical resistance vanishes.|36
04-10|2019|The first image of a black hole’s shadow comes out, in the galaxy M87.|31
04-14|1629|Christiaan Huygens is born.|17
04-23|1858|Max Planck is born.|32
04-24|1990|The Hubble Space Telescope is launched.|40
04-25|1900|Wolfgang Pauli is born.|33
04-30|1777|Carl Friedrich Gauss is born.|22
05-10|1788|Augustin Fresnel is born, who proved that light is a wave.|28
05-11|1918|Richard Feynman is born, in New York.|39
05-15|1859|Pierre Curie is born.|37
05-16|1960|Theodore Maiman fires the first laser, with a ruby rod.|28
05-20|2019|The kilogram comes to be defined by the Planck constant.|4
05-23|1908|John Bardeen is born, the only one with two Nobel Prizes in Physics.|36
05-29|1919|In Sobral, in northeastern Brazil, photos of an eclipse show starlight deflected by the Sun. Einstein was right.|31
06-01|1796|Sadi Carnot is born.|20
06-13|1831|James Clerk Maxwell is born, in Edinburgh.|26
06-14|1736|Charles-Augustin de Coulomb is born.|22
06-19|1623|Blaise Pascal is born.|16
06-26|1824|William Thomson, Lord Kelvin, is born.|20
06-28|1906|Maria Goeppert Mayer is born, of the shells of the nucleus.|37
06-30|1905|The journal Annalen der Physik receives Einstein’s paper on special relativity.|30
07-04|2012|CERN announces the Higgs boson.|38
07-05|1687|Newton publishes the Principia.|6
07-10|1856|Nikola Tesla is born.|25
07-11|1924|César Lattes is born, in Curitiba, Brazil.|48
07-12|2022|The first images from the James Webb telescope come out.|40
07-18|1853|Hendrik Lorentz is born.|30
07-20|1969|Apollo 11 lands on the Moon.|11
08-08|1902|Paul Dirac is born.|33
08-12|1887|Erwin Schrödinger is born, in Vienna.|33
08-17|2017|Two neutron stars merge, and the Earth sees the gravitational waves and the light.|40
08-20|1977|Voyager 2 sets off to visit the four giant planets.|11
08-25|1609|Galileo shows his telescope to the authorities of Venice.|27
08-30|1871|Ernest Rutherford is born, in New Zealand.|37
09-05|1977|Voyager 1 is launched. Today it is the most distant human-made object.|11
09-10|2008|The first proton beam goes around the LHC.|38
09-14|2015|Two merging black holes shake LIGO: the first gravitational wave detected.|31
09-18|1819|Léon Foucault is born.|6
09-22|1791|Michael Faraday is born.|25
09-23|1846|Neptune is found where Le Verrier’s calculations said it would be.|11
09-27|1905|The paper in which Einstein shows that mass is energy reaches the journal.|30
09-29|1901|Enrico Fermi is born, in Rome.|44
10-04|1957|Sputnik goes into orbit.|11
10-07|1885|Niels Bohr is born, in Copenhagen.|32
10-14|1947|Chuck Yeager flies faster than sound.|17
10-19|1910|Subrahmanyan Chandrasekhar is born.|40
11-07|1867|Marie Curie is born, in Warsaw.|37
11-08|1895|Röntgen sees a screen glow across the room and discovers X-rays.|35
11-12|1842|Lord Rayleigh is born, who explained the blue of the sky.|28
11-15|1738|William Herschel is born.|40
11-20|1889|Edwin Hubble is born.|41
11-25|1915|Einstein presents the final equations of general relativity.|31
11-29|1803|Christian Doppler is born, in Salzburg.|17
12-02|1942|In Chicago, under the stands of a stadium, the first nuclear reactor starts up.|37
12-05|2022|For the first time a controlled fusion gives back more energy than the laser delivered.|29
12-10|1901|The first Nobel Prizes are awarded. The Physics prize goes to Röntgen.|47
12-14|1900|Planck presents the idea that energy comes in packets. Quantum physics is born.|32
12-16|1947|The first transistor works, at Bell Labs.|36
12-18|1856|J. J. Thomson is born, who would discover the electron.|35
12-24|1818|James Prescott Joule is born.|7
12-25|2021|The James Webb telescope is launched from French Guiana.|40
12-27|1571|Johannes Kepler is born.|11
12-28|1882|Arthur Eddington is born, who organized the expeditions to the 1919 eclipse.|31`.split('\n').map(l => { const [d, a, t, c] = l.split('|'); return {m: +d.slice(0, 2), d: +d.slice(3), a: +a, t, c: +c}; });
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
  const d = el(`<div><section class="heroi noite p${x.p}"><div class="cena"></div><div class="dizer"><h1>${esc(x.t)}</h1><p>${rico(x.convite || x.s)}</p><div class="linhabt"><a class="bt f" href="#lab-${x.id}">Open the experiment</a><button type="button" class="bt" data-outro>Another</button></div></div></section>
<a class="linhas" href="#livro"><canvas role="img" aria-label="Spectrum of the Sun: ${nl} of 51 bands lit"></canvas><span class="rot"><span>Each chapter you read lights up a band</span><span>${nl} of 51</span></span></a>
<div class="pares"><section class="bloco campo p${capN(p.c).p}" data-p><p class="sub" style="color:inherit">Question of the day</p><div class="enun" style="margin-top:6px">${rico(p.q)}</div><div class="ops" style="padding:0;margin-top:16px"></div><div class="ex"></div></section>
<section class="bloco"><h2>${feitaR ? 'Today’s round done' : 'Round of the day'}</h2><p class="sub">${dia[0] ? `You did ${plural(dia[0], 'question', 'questions')} today and got right ${dia[1]}.` : 'Eight mixed questions, at your level, with step-by-step solutions.'}</p><p><a class="bt ${feitaR ? '' : 'f'}" href="#rodada">${feitaR ? 'Do another' : 'Start'}</a></p><div class="elos" style="margin-top:22px">${ven ? `<a href="#cartoes"><span>${plural(ven, 'card', 'cards')} to review<small>Formulas that are about to slip your mind</small></span></a>` : ''}<a href="#treino-${tr.id}"><span>${esc(tr.t)}<small>${fraco ? 'Practice you left halfway' : 'Suggested practice'}</small></span></a>${al ? `<a href="#${al.s ? al.s[0] : al.c.id}"><span>${esc(al.s ? al.s[1] : al.c.t)}<small>Keep reading, chapter ${al.c.n}</small></span></a>` : `<a href="#${prox.id}"><span>${esc(prox.t)}<small>Start the book here</small></span></a>`}</div></section></div>
<div class="pares" style="border-top:1.5px solid var(--tinta)"><section class="bloco"><h2>Guess of the day</h2><p class="enun" style="font-size:19px">${rico(e.q)}</p><div class="es p${capN(e.c).p}"></div></section><section class="bloco p${capN(F.c).p}"><h2>${F.m === D.getMonth() + 1 && F.d === D.getDate() ? 'It happened today' : 'Around this time of year'}</h2><p class="dataf">${MESES[F.m - 1]} ${F.d}, ${F.a}</p><p style="font-size:19px;line-height:1.4">${esc(F.t)}</p><p><a class="lk" href="#${capN(F.c).id}">${esc(capN(F.c).t)}</a></p></section></div></div>`); t.append(d, el(`<p class="sub" style="text-align:center;padding:26px 0 8px"><a class="lk" href="/fisica/" lang="pt-BR" hreflang="pt" data-lingua>Português</a></p>`)); if (typeof convite === 'function') { convite(d); fimIlhas(t); }
  let fimL = null; const cn = $('.cena', d); const liga = () => { try { fimL = montaLab(x, $('.heroi', d), true); } catch (er) { console.error(er); } }; liga(); $('[data-outro]', d).onclick = () => { sessao.v = (sessao.v || 0) + 1; mostra(); };
  const cv = $('.linhas canvas', d), pinta = () => pintaLidos(cv); requestAnimationFrame(pinta); trazSol().then(pinta, () => {}); const ro = new ResizeObserver(pinta); ro.observe(cv);
  /* pergunta do dia, respondida ali mesmo */
  { const s = $('[data-p]', d), O = $('.ops', s), ja = estado.le('pd.en'), ops = [p.a, ...p.w].map((o, i) => [semente(diaN() + i * 97)(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]); const fecha = v => { O.innerHTML = ops.map(o => `<button type="button" class="op ${o === p.a ? 'c' : o === v ? 'e' : 'x'}" disabled>${rico(o)}</button>`).join(''); $('.ex', s).innerHTML = `<p class="leia" style="margin-top:14px">${rico(p.e)}</p>${p.l ? `<p style="margin-top:12px"><a class="bt" href="#lab-${p.l}">See in the lab</a></p>` : ''}`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { O.innerHTML = ops.map((o, i) => `<button type="button" class="op" data-i="${i}">${rico(o)}</button>`).join(''); O.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const v = ops[b.dataset.i], ok = v === p.a; estado.poe('pd.en', [diaN(), v]); estado.poe('q:' + p.id, [ok ? 1 : 0, diaN()]); estado.conta(ok); if (!ok) poeErro({tipo: 'q', id0: p.id}); O.onclick = null; fecha(v); }; } }
  /* chute do dia */
  { const s = $('.es', d), ja = estado.le('ed'), pal = v => { const l = Math.log10(v), g = [[24, 'septillion'], [21, 'sextillion'], [18, 'quintillion'], [15, 'quadrillion'], [12, 'trillion'], [9, 'billion'], [6, 'million'], [3, 'thousand']].find(x => l >= x[0]); return l >= 27 || l < -2 ? sg(v, 2) : g ? `${nf(+(v / 10 ** g[0]).toPrecision(2), 1)} ${g[1]}` : nf(+v.toPrecision(2), 3); }; const fecha = v => { const k = Math.abs(Math.log10(v / e.v)); s.innerHTML = `<div class="fr1" style="margin-top:8px"><small>Your guess: ${pal(v)}. The answer is close to</small><b>${pal(e.v)} <span class="u">${esc(e.u)}</span></b></div><p style="margin-top:10px;font-weight:650">${k <= .35 ? 'Spot on.' : k <= 1.05 ? 'The right order of magnitude.' : `Off by a factor of ${k < 6 ? nf(+(10 ** k).toPrecision(1), 0) : '10' + sup(Math.round(k))}.`}</p><div class="leia" style="margin-top:8px">${e.e.map(q => `<p>${rico(q)}</p>`).join('')}</div><p style="margin-top:12px"><a class="lk" href="#estimativas">More estimates</a></p>`; prontos(s); }; if (ja && ja[0] === diaN()) fecha(ja[1]); else { s.innerHTML = `<div class="fr1" style="margin-top:8px;border-bottom:0;padding-bottom:4px"><b class="ev"></b><small>${esc(e.u)}</small></div><div class="claro"><input type="range" class="rg" min="${e.f[0]}" max="${e.f[1]}" step="0.05" value="${mistura(e.f[0], e.f[1], .42).toFixed(2)}" aria-label="Your guess"></div><button type="button" class="bt" style="margin-top:12px">Lock in the guess</button>`; const g = $('input', s), f = () => { $('.ev', s).textContent = pal(10 ** +g.value); }; g.oninput = f; f(); $('button', s).onclick = () => { const v = 10 ** +g.value; estado.poe('ed', [diaN(), v]); estado.conta(Math.abs(Math.log10(v / e.v)) <= 1.05); fecha(v); }; } }
  return () => { if (fimL) fimL(); ro.disconnect(); };
};
const sessao = {};
