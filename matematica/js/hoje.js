'use strict';
/* hoje.js — a página de abertura, a galeria de figuras, o progresso com os ajustes, e a partida do aplicativo. */

/* figura do dia: datas com dono e, nos outros dias, rodízio */
const FIG_DIA = {'01-06': 'fibonacci', '03-14': 'area-circulo', '04-30': 'escada', '05-06': 'rearranjo', '06-28': 'area-circulo', '07-22': 'area-circulo', '11-23': 'fibonacci', '12-22': 'taxi', '03-03': 'cantor', '07-01': 'fundamental', '12-25': 'derivada-quadrado'};
const mesDia = (d = hojeData()) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* as que começam quase vazias ou só com números ficam na galeria: a abertura precisa de cor */
const SEM_CAPA = ['raiz-de-dois', 'euclides-mdc', 'cantor', 'medias', 'pick'], CAPAS = PROVAS.filter(p => !SEM_CAPA.includes(p.id));
const figuraDoDia = () => porId(PROVAS, FIG_DIA[mesDia()]) || CAPAS[diaN() * 7 % CAPAS.length];
const labDoDia = () => LABS[diaN() * 11 % LABS.length];
TELAS.hoje = (r, t) => {
  abaAtiva('hoje'); const d = hojeData(), x = figuraDoDia(), dia = d.toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}), s = serieHoje(), and = s && s.i < s.it.length, sq = sequencia(), novo = !s && !TREINOS.some(z => hab(z.id).q), pb = problemaDoDia(), st = stP(pb.id), o = estado.le('onde'), sec = o && SECOES.get(o.h), ch = cartoesHoje(), lb = labDoDia(), efe = DATAS[mesDia()];
  const H = el(`<section class="heroi"><span class="dia dentro">${dia[0].toUpperCase() + dia.slice(1)}</span><div class="cx"><div class="lado"><div class="cena"></div></div><div><h1>${x.nome}</h1><div class="corpo"></div><p class="corpo" style="padding-top:6px"><a class="lk" href="#prova-${x.id}">Abrir a prova inteira</a></p></div></div></section>`); t.append(H); const p = palco($('.cena', H), $('.corpo', H), x, {curto: true});
  if (efe) t.append(el(`<p class="efe dentro">${rico(efe)}</p>`));
  t.append(el(`<div class="blocos">
    <section class="bloco campo c-b"><h2>${s && !and ? 'Série feita' : 'Dez questões'}</h2><p>${and && s.i ? `Você parou na questão ${s.i + 1} de ${s.it.length}.` : s && !and ? `${s.res.filter(v => v === 1).length} de ${s.it.length} certas na primeira.` : novo ? 'Uma série curta por dia, com resolução passo a passo. Até onde você estudou?' : 'Misturadas, com o que está na hora de rever.'}${sq > 1 ? ` São ${sq} dias seguidos.` : ''}</p>${novo ? `<div class="seg niv" role="group" aria-label="Etapa">${FAIXAS.map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="${estado.le('faixa', 2) === k}">${n}</button>`).join('')}</div>` : ''}<a class="bt f" href="#serie">${and && s.i ? 'Continuar' : s && !and ? 'Mais dez' : 'Começar'}</a></section>
    <section class="bloco campo c-y"><h2>${pb.t}</h2><div class="enun">${rico(pb.e)}</div><a class="bt f" href="#problema-${pb.id}">${st ? 'Ver de novo' : 'Resolver'}</a></section>
    ${sec ? `<section class="bloco campo c-k"><h2>Continuar lendo</h2><p>${esc(semTex(nomeSec(sec)))}</p><a class="bt f" href="#${esc(o.h)}">Abrir o livro</a></section>` : `<section class="bloco campo c-k"><h2>O livro</h2><p>${CAPS.length} capítulos, da lógica aos problemas em aberto. Cada um abre com o essencial em poucas linhas.</p><a class="bt f" href="#livro">Ver os capítulos</a></section>`}
    <section class="bloco campo c-r"><h2>${lb.nome}</h2><p>${lb.d}</p><a class="bt f" href="#lab-${lb.id}">Abrir o laboratório</a></section></div>`));
  if (ch.due.length) t.append(el(`<div class="faixa dentro"><a class="bt g" href="#cartoes">Rever ${plural(ch.due.length, 'cartão', 'cartões')}</a></div>`));
  t.append(el(`<p class="dentro nota" style="text-align:center"><a class="lk" href="/en/matematica/" lang="en" hreflang="en" data-lingua>English</a></p>`));
  if (window.convite) { convite(t); fimIlhas(t); } /* só na versão instalável: aparelho.js */
  t.addEventListener('click', toque); function toque(e) { const b = e.target.closest('.niv [data-f]'); if (!b) return; estado.poe('faixa', +b.dataset.f); $$('.niv [data-f]', t).forEach(z => z.setAttribute('aria-pressed', z === b)); } return () => { p.fim(); t.removeEventListener('click', toque); };
};

/* ---------- a galeria ---------- */
const GRUPOS = [
  ['Provas com figuras', 'prova', 'pitagoras rearranjo angulos inscrito area-circulo viviani pick esfera seno-da-soma'], ['Provas com contas', 'prova', 'quadrado-soma diferenca completar medias impares escada cubos fibonacci quartos derivada-quadrado fundamental euclides-mdc taxi raiz-de-dois cantor'],
  ['Números', 'lab', 'ulam primos zeta relogio fracoes pascal particoes collatz elipticas rsa'], ['Geometria', 'lab', 'circulo triangulo conicas solidos superficies hiperbolico complexa matriz bezier'], ['Cálculo', 'lab', 'grafico tangente limite somas taylor fourier campo gradiente newton'],
  ['Acaso', 'lab', 'galton montyhall bayes loteria regressao buffon'], ['Redes e simetrias', 'lab', 'grafos grupos linear'], ['Caos e fractais', 'lab', 'mandelbrot lorenz logistico pendulo vida sorteio']];
TELAS.explorar = (r, t) => {
  abaAtiva('explorar'); const G = GRUPOS.map(([n, k, l]) => [n, k, l.split(' ').map(id => porId(k === 'lab' ? LABS : PROVAS, id)).filter(Boolean)]);
  const A = el(`<div class="dentro"><section class="abre" style="padding-bottom:12px"><h1>Explorar</h1><p class="nota">${PROVAS.length} provas que se movem e ${LABS.length} laboratórios.</p></section><div class="pil saltos" role="group" aria-label="Ir para">${G.map(([n], i) => `<button type="button" class="pi" data-g="${i}">${n}</button>`).join('')}</div>${G.map(([n, k, l], i) => `<section class="faixa grupo" id="g${i}" style="padding-block:${i ? 34 : 4}px 0"><h2>${n}</h2><ul class="cartazes">${l.map(x => cartaz(x, k)).join('')}</ul></section>`).join('')}</div>`); t.append(A); prontos(A);
  $('.saltos', A).onclick = e => { const b = e.target.closest('[data-g]'); if (b) $('#g' + b.dataset.g, A).scrollIntoView({behavior: calmo ? 'auto' : 'smooth', block: 'start'}); };
};

/* ---------- progresso e ajustes ---------- */
const ZOOMS = [[.9, 'Menor'], [1, 'Normal'], [1.12, 'Maior'], [1.28, 'Bem maior']];
const poeZoom = () => document.documentElement.style.setProperty('--zoom', estado.le('zoom', 1));
const codigo = () => btoa(unescape(encodeURIComponent(JSON.stringify(banco))));
/* junta outro progresso ao daqui: só entra item com a forma certa, e em cada um vale o mais recente */
function juntaBanco(v) { let n = 0; const agora = Date.now(); for (const d of DOCS) if (v && v[d] && typeof v[d] === 'object') for (const k of Object.keys(v[d])) { const a = v[d][k]; if (k === '__proto__' || k.length > 160 || !Array.isArray(a) || a.length !== 2 || !(a[1] > 0)) continue; const t = Math.min(a[1], agora); if (banco[d][k] && banco[d][k][1] >= t) continue; banco[d][k] = [a[0], t]; n++; } DOCS.forEach(d => nuvem.muda(d)); return n; }
const restaura = txt => juntaBanco(JSON.parse(decodeURIComponent(escape(atob(txt.replace(/\s+/g, ''))))));
function abreAjustes() {
  const D = Object.values(banco.dias).map(v => v[0]).filter(Array.isArray), tot = D.reduce((s, v) => s + v[0], 0), cer = D.reduce((s, v) => s + v[1], 0), sq = sequencia(), niveis = TREINOS.reduce((s, x) => s + hab(x.id).v, 0), sec = CAPS.reduce((s, c) => s + lidas(c), 0), prv = PROVAS.filter(p => estado.le('visto:' + p.id)).length, mt = LABS.reduce((s, l) => s + (l.metas || []).filter((_, i) => estado.le(`meta:${l.id}:${i}`)).length, 0), mT = LABS.reduce((s, l) => s + (l.metas || []).length, 0), pr = PROBLEMAS.filter(p => stP(p.id) === 's').length, hj = diaN();
  const dias = Array.from({length: 14}, (_, i) => { const n = hj - 13 + i, [q] = estado.dia(n), dt = new Date(n * 864e5); return [q, dt.toLocaleDateString('pt-BR', {weekday: 'narrow', timeZone: 'UTC'}).toUpperCase(), dt.getUTCDate()]; }), mx = Math.max(10, ...dias.map(z => z[0])), F = estado.le('faixa', 2), fora = new Set(estado.le('fora', []) || []), Z = estado.le('zoom', 1);
  const c = abreFolha('Seu progresso', `<div class="dados">${dado(nf(tot, 0), tot === 1 ? 'questão respondida' : 'questões respondidas')}${dado(tot ? nf(cer / tot * 100, 0) + '%' : '—', 'certas na primeira')}${dado(nf(sq, 0), sq === 1 ? 'dia seguido' : 'dias seguidos')}${dado(`${niveis}/${TREINOS.length * 3}`, 'níveis dominados')}${dado(`${pr}/${PROBLEMAS.length}`, 'problemas resolvidos')}${dado(`${prv}/${PROVAS.length}`, 'provas vistas')}${dado(`${mt}/${mT}`, 'desafios dos laboratórios')}${dado(`${sec}/${CAPS.reduce((s, z) => s + z.s.length, 0)}`, 'seções lidas')}</div>
    <div class="bardias" role="img" aria-label="Questões nos últimos 14 dias: ${dias.map(z => z[0]).join(', ')}">${dias.map(([q, l]) => `<span><i style="height:${q ? Math.max(6, q / mx * 100) : 2}%"></i><b>${q || ''}</b><small>${l}</small></span>`).join('')}</div>
    <h3>Etapa da prática</h3><div class="seg" role="group" aria-label="Etapa da prática">${FAIXAS.map(([k, n]) => `<button type="button" data-fx="${k}" aria-pressed="${F === k}">Até o ${n.toLowerCase()}</button>`).join('')}</div>
    <h3>Áreas na série do dia</h3><div class="areas">${AREAS.map(a => `<label class="ch"><input type="checkbox" data-ar="${a.id}"${fora.has(a.id) ? '' : ' checked'}>${a.n}</label>`).join('')}</div>
    <h3>Tamanho do texto do livro</h3><div class="seg" role="group" aria-label="Tamanho do texto">${ZOOMS.map(([k, n]) => `<button type="button" data-zm="${k}" aria-pressed="${Z === k}">${n}</button>`).join('')}</div>
    ${window.ajustesAparelho ? ajustesAparelho() : `<h3>Onde fica salvo</h3><p class="nota">${nuvem.onde === 'conta' ? 'Na sua conta do Claude. O progresso aparece em qualquer aparelho em que você abrir esta página.' : 'Neste aparelho. Para levar a outro, copie o código aqui e cole lá.'}</p><p style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="bt" data-cp>Copiar código</button><button type="button" class="bt" data-rs>Usar um código</button></p>`}<div class="rst" hidden><textarea class="txt" rows="3" id="aj-cod" aria-label="Código de progresso" placeholder="Cole o código"></textarea><p style="margin-top:8px"><button type="button" class="bt f" data-ok>Juntar ao meu progresso</button></p></div>
    <h3>Idioma</h3><p><a class="lk" href="/en/matematica/" lang="en" hreflang="en" data-lingua>English</a></p>
    <p style="margin-top:22px"><button type="button" class="lk" data-zr style="color:var(--errado)">Apagar todo o progresso</button></p>`);
  let zr = 0; c.onchange = e => { const i = e.target.closest('[data-ar]'); if (!i) return; const l = $$('[data-ar]', c).filter(z => !z.checked).map(z => z.dataset.ar); if (l.length === AREAS.length) { i.checked = true; avisa('Deixe pelo menos uma área.'); return; } estado.poe('fora', l); estado.poe('serie', null); };
  c.onclick = e => {
    const a = e.target.closest('[data-fx]'), z = e.target.closest('[data-zm]'); if (a) { estado.poe('faixa', +a.dataset.fx); estado.poe('serie', null); $$('[data-fx]', c).forEach(b => b.setAttribute('aria-pressed', b === a)); } if (z) { estado.poe('zoom', +z.dataset.zm); poeZoom(); $$('[data-zm]', c).forEach(b => b.setAttribute('aria-pressed', b === z)); }
    if (e.target.closest('[data-cp]')) copia(codigo()).then(ok => avisa(ok ? 'Código copiado.' : 'Não consegui copiar neste navegador.')); if (e.target.closest('[data-rs]')) { const d = $('.rst', c); d.hidden = !d.hidden; if (!d.hidden) $('textarea', d).focus(); }
    if (e.target.closest('[data-ok]')) { try { const n = restaura($('#aj-cod').value); poeZoom(); avisa(n ? 'Progresso juntado.' : 'Este código não traz nada mais novo.'); if (n) { fechaFolha(); mostra(); } } catch (x) { avisa('Esse código não está completo. Copie de novo.'); } }
    const b = e.target.closest('[data-zr]'); if (b) { if (!zr) { zr = 1; b.textContent = 'Toque de novo para apagar. Não dá para desfazer.'; return; } const n = Date.now(); DOCS.forEach(d => { for (const k in banco[d]) banco[d][k] = [d === 'dias' ? [0, 0] : null, n]; nuvem.muda(d); }); poeZoom(); fechaFolha(); mostra(); avisa('Progresso apagado.'); }
  };
}
/* a outra língua abre na mesma tela */
document.addEventListener('click', e => { const a = e.target.closest('[data-lingua]'); if (a) a.href = a.getAttribute('href').split('#')[0] + location.hash; }, true);
$('#b-ajustes').onclick = abreAjustes; $('#b-busca').onclick = () => { voltando = false; vai('busca'); };

/* ---------- partida ----------
   Uma versão nova recarrega a página: a tela, a rolagem e o que estava digitado voltam. */
const comeca = d => {
  poeZoom(); mostra(); const v = d && d.v; if (d && d.rota === rota) { const c = $$('#tela input,#tela textarea'); if (v && v.length === c.length && !document.body.classList.contains('foco')) c.forEach((i, k) => { if (typeof v[k] === 'string' && !/checkbox|radio|range/.test(i.type) && i.value !== v[k]) { i.value = v[k]; i.dispatchEvent(new Event('input', {bubbles: true})); } }); if (d.y) setTimeout(() => scrollTo(0, d.y), 350); }
  nuvem.liga();
};
const quente = window.claude && claude.hot; if (quente && quente.snapshot) quente.snapshot(() => ({rota, y: Math.round(scrollY), v: $$('#tela input,#tela textarea').slice(0, 80).map(i => i.value)}));
quente && quente.ready ? quente.ready(comeca) : comeca(quente && quente.data || {});
nuvem.ouvintes.push(() => { poeZoom(); if (!document.body.classList.contains('foco') && ['hoje', 'livro', 'praticar'].includes(rota) && !folha.open && scrollY < 40) mostra(); });
