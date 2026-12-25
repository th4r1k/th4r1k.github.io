/* Ars longa: rotas, capa, visor e ferramentas das salas. OBRAS, VAZIAS, PERCURSOS e SALAS vêm de acervo.js */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = (n, f) => { try { return f(); } catch (e) { console.error('[' + n + ']', e); } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const rng = seed => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const hex2rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const ponto = s => String(s).replace(/\.$/, '') + '.';
const num = n => String(n);
const OB = Object.fromEntries(OBRAS.map(o => [o.id, o]));
const PC = Object.fromEntries(PERCURSOS.map(p => [p.id, p]));
const SL = Object.fromEntries(SALAS.map(s => [s.id, s]));
async function copiar(texto, diz) {
  try { await navigator.clipboard.writeText(texto); diz('Copied: ' + texto.split('\n')[0]); }
  catch (e) { diz('Couldn’t copy here. The code is ' + texto.split('\n')[0]); }
}
/* o que fica guardado neste aparelho: salas visitadas, última sala e as mãos da gruta */
const guarda = {
  ler(k, d) { try { return JSON.parse(localStorage.getItem('ars-' + k)) ?? d; } catch (e) { return d; } },
  por(k, v) { try { localStorage.setItem('ars-' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento, a visita continua */ } }
};

/* ------------------------------------------------------------ rotas */
const vistas = $$('.vista'), rolagens = {}, aoAbrir = {}, abertas = new Set();
let atual = null, porClique = false, guardou = false;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function mostrar(v, alvo, voltando) {
  const troca = v !== atual;
  if (troca) {
    if (atual && !guardou) rolagens[atual.id] = scrollY; guardou = false;
    vistas.forEach(x => x === v ? x.removeAttribute('hidden') : x.setAttribute('hidden', 'until-found'));
    atual = v;
    const s = SL[v.id];
    $('#aqui-t').textContent = s ? s.short : v.dataset.nome;
    $('#aqui i').style.setProperty('--cor', s ? s.pg : v.id === 'acervo' ? '#8a8a86' : '#ecc22e');
    document.title = v.id === 'entrada' ? 'Ars longa' : v.dataset.nome + ', Ars longa';
    if (s) { const vs = new Set(guarda.ler('salas', [])); vs.add(v.id); guarda.por('salas', [...vs]); guarda.por('ultima', v.id); marcarPlanta(); }
    if (!abertas.has(v.id)) { abertas.add(v.id); (aoAbrir[v.id] || []).forEach(f => safe('abrir ' + v.id, f)); }
  }
  if (alvo && alvo !== v) {
    if (alvo.hidden) { const b = $('[data-f=todos]', v); if (b) b.click(); if (alvo.classList.contains('lx')) { const q = $('#lx-q'); q.value = ''; q.dispatchEvent(new Event('input')); } }
    alvo.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (/^(pg|rc|lx|mv|bk|sym)-/.test(alvo.id) && !RM) alvo.animate([{ backgroundColor: 'color-mix(in srgb,var(--pg) 38%,transparent)' }, { backgroundColor: 'transparent' }], 1600);
  } else if (voltando) scrollTo({ top: rolagens[v.id] || 0, behavior: 'instant' });
  else if (troca || alvo === v) {
    scrollTo({ top: 0, behavior: 'instant' });
    const h = $('.placa h2, .cv-t h2, #t-acervo', v); if (h && troca) h.focus({ preventScroll: true });
  }
  barra();
}
function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), clicou = porClique; porClique = false;
  if (h.startsWith('obra-') && OB[h.slice(5)]) { if (!atual) mostrar($('#entrada')); return visor.abrir(h.slice(5), clicou); }
  if (h.startsWith('percurso-') && PC[h.slice(9)]) { if (!atual) mostrar($('#entrada')); return visor.percurso(h.slice(9), clicou); }
  const estava = visor.aberto; visor.sair();
  const el = h ? document.getElementById(h) : null, v = el ? el.closest('.vista') || $('#entrada') : $('#entrada');
  if (estava && !clicou && v === atual) return scrollTo({ top: visor.y, behavior: 'instant' }); // fechou a obra: fica onde estava
  mostrar(v, el, !clicou && atual !== null && !(el && el !== v));
}
addEventListener('hashchange', rota);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (a.classList.contains('roub') && !a.classList.contains('achada')) { e.preventDefault(); a.classList.add('achada'); return; }
  const h = a.getAttribute('href'); fechaFolhas();
  if (a.dataset.o) visor.fila(a);
  if (a.dataset.guia) { e.preventDefault(); visor.guiar(a.dataset.guia); return; }
  porClique = true; if (atual && h !== location.hash) { rolagens[atual.id] = scrollY; guardou = true; }
  if (h === location.hash) { e.preventDefault(); rota(); }
});
document.addEventListener('beforematch', e => { const v = e.target.closest('.vista'); if (v) setTimeout(() => { const h = location.hash.slice(1), a = h && document.getElementById(h); if (v === atual || a && a.closest('.vista') === v) return; const y = scrollY; mostrar(v, null, true); scrollTo({ top: y, behavior: 'instant' }); }); }, true);

/* ------------------------------------------------------------ folhas e planta */
const folhas = $$('dialog.folha');
const trava = () => document.documentElement.classList.toggle('trava', !!$('dialog[open]'));
function abreFolha(d) { d.showModal(); d.scrollTop = 0; trava(); }
function fechaFolhas() { folhas.forEach(d => { if (d.open) d.close(); }); }
folhas.forEach(d => { d.addEventListener('close', trava); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }); });
$('#planta-2').appendChild($('.planta').cloneNode(true));
function marcarPlanta() {
  const vs = new Set(guarda.ler('salas', []));
  $$('.cm').forEach(c => { c.classList.toggle('visto-ja', vs.has(c.dataset.sala)); c.setAttribute('aria-current', atual && atual.id === c.dataset.sala ? 'true' : 'false'); });
  const n = SALAS.filter(s => vs.has(s.id)).length, l = $('#leg-planta');
  l.textContent = !n ? 'The rooms you visit get a dot.' : n === SALAS.length ? 'You’ve been through every room. The cave is still open.' : plural(n, 'room visited', 'rooms visited') + ' of ' + SALAS.length + '. ';
  const u = guarda.ler('ultima', ''); if (n && n < SALAS.length && SL[u]) { const a = document.createElement('a'); a.href = '#' + u; a.textContent = 'Back to ' + SL[u].tit; l.append(a); }
}
$('#b-planta').addEventListener('click', () => { marcarPlanta(); abreFolha($('#d-planta')); });
$('#aqui').addEventListener('click', () => {
  const v = atual, i = SALAS.findIndex(s => s.id === v.id), L = $('#lista-sala');
  $('#sala-t').textContent = i < 0 ? 'Where you are' : SALAS[i].tit;
  const viz = [SALAS[i - 1], SALAS[i + 1]].filter(s => i >= 0 && s).map(s => `<a href="#${s.id}" style="--pg:${s.pg};--on:${s.on}">${SALAS.indexOf(s) < i ? 'Before: ' : 'Next: '}${esc(s.short)}</a>`).join('');
  const itens = i < 0 ? [['planta', 'Museum floor plan'], ['obra-do-dia', 'Work of the day'], ['percursos', 'Tours with a beginning and an end'], ['acervo', 'Storage'], ['molduras-vazias', 'Empty frames'], ['fontes', 'Credits and sources'], ['epilogo', 'Leave your hand in the cave']] : $$('.indice a', v).map(a => [a.getAttribute('href').slice(1), a.textContent]);
  L.innerHTML = (viz ? `<div class="salas-viz">${viz}</div>` : '') + itens.map(([h, t]) => `<a href="#${h}">${esc(t)}</a>`).join('');
  abreFolha($('#d-sala'));
});

/* a barra some enquanto a capa está em cena e quando se lê descendo no celular */
let yAnt = 0;
function barra() {
  const capa = atual && atual.id === 'entrada' && scrollY < $('#capa').offsetHeight - innerHeight * 1.06;
  $('#barra').classList.toggle('some', !!capa);
}
addEventListener('scroll', barra, { passive: true });

/* ------------------------------------------------------------ capa: a câmera se afasta da pérola */
safe('capa', () => {
  const capa = $('#capa'), cv = $('#camera'), cx = cv.getContext('2d'), macro = $('#macro');
  const W = 1420, H = 1681, CM = W / 39, RM1 = [.5324, .539, .1549, .0672], RM2 = [.4683, .326, .3169, .4462];
  const base = new Image(), media = new Image(); let fMacro = null, fMedia = null, VW = 0, VH = 0, dpr = 1, c0, cq, c1, larga, ultimo = -1;
  const corpo = new Path2D('M26.6 20 26.2 25.2C24.5 28.4 17 29.4 13.8 33.6 10.3 38.4 8.4 50 7.6 59.6 7.2 65.4 8.6 68.8 11.8 72.4L24.4 86H37.2L49.4 72.2C52.6 68.6 53.8 65.2 53.2 59.4 52.2 49 50.4 37.8 46.6 33 43.4 29 37 28.4 35.6 25.2L35.2 20ZM17.2 46C19.6 53 21 62 20.4 70L15.2 62.6C14.7 58 15.6 53 17.2 46ZM44.6 46C46.2 52.6 47 57.8 46.5 62.4L41.2 70C40.6 62 42.2 53 44.6 46Z'), resto = new Path2D('M31 1.6C37 1.6 39.8 6 39.8 11.6 39.8 18.4 36 23.4 31 23.4 26 23.4 22.2 18.4 22.2 11.6 22.2 6 25 1.6 31 1.6ZM21 62C19 75 17.2 88 16.6 105.6H45C44.4 88 42.6 75 40.6 62ZM18.4 100C19.4 120 21 140 21 159.4L17.2 165C16.4 167.6 17.4 169.6 19.8 169.6H29.4C31 169.6 31.4 168.4 31.2 166.4L30.9 159C31.4 140 31.8 122 31.6 100ZM31 100C32.4 121 35 141 37.4 159.6L37.8 166C38 168 38.6 168.8 40.4 168.8L49.4 168.2C51.8 168 52.4 166 51 164L46.8 158.6C46.6 141 45.4 121 43.6 100Z');
  const cor = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  // bordas suaves, para o detalhe se dissolver no quadro
  const pena = (im, f) => { const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-in';
    for (const [a, b, l] of [[w, 0, w], [0, h, h]]) { const g = x.createLinearGradient(0, 0, a, b), k = f * Math.min(w, h) / l; g.addColorStop(0, 'transparent'); g.addColorStop(k, '#000'); g.addColorStop(1 - k, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h); } return c; };
  function medir() {
    VW = capa.clientWidth; VH = $('.palco').clientHeight; dpr = Math.min(2, devicePixelRatio || 1); larga = VW >= VH;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    const s0 = Math.max(VW / (RM1[2] * W), VH / (RM1[3] * H));
    c0 = { s: s0, x: -(RM1[2] * W * s0 - VW) * .62 - RM1[0] * W * s0, y: -RM1[1] * H * s0 };
    const piso = VH * (larga ? .88 : .9), ac = $('.acoes'), livre = piso - ac.offsetTop - ac.offsetHeight - 20, u = larga ? VH * .5 / 170 : Math.min(VH * .335 / 170, livre / 190), s1 = u * 39 / W, px = larga ? VW * .84 : VW * .7;
    c1 = { s: s1, x: px - W / 2 * s1, y: piso - 155 * u - H / 2 * s1, dx: larga ? 105 : 82 };
    const wq = Math.min(VW * .68, VH * (larga ? .68 : .52) * W / H), sq = wq / W; cq = { s: sq, x: (VW - wq) / 2, y: VH * (larga ? .5 : .41) - H * sq / 2 };
    ultimo = -1;
  }
  const chega = (a, b, v) => lim((v - a) / (b - a), 0, 1);
  function desenha() {
    const curso = capa.offsetHeight - VH, p = lim(scrollY / curso, 0, 1);
    if (p === ultimo) return; ultimo = p;
    const suave = v => v * v * (3 - 2 * v) * .5 + v * .5, volta = p > .58, A = volta ? cq : c0, B = volta ? c1 : cq;
    const e = RM ? (p < .3 ? 0 : 1) : volta ? suave(chega(.62, .87, p)) : suave(chega(.02, .52, p));
    const s = A.s ** (1 - e) * B.s ** e, fx = (B.x - A.x) / (A.s - B.s), fy = (B.y - A.y) / (A.s - B.s);
    const x = A.s * fx + A.x - s * fx, y = A.s * fy + A.y - s * fy;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.imageSmoothingQuality = 'high';
    const r = (q, im) => cx.drawImage(im, x + q[0] * W * s, y + q[1] * H * s, q[2] * W * s, q[3] * H * s);
    const cm = CM * s;
    if (s * W < VW * 1.6 || s * H < VH * 1.6) {
      cx.fillStyle = cor('--amarelo'); cx.fillRect(0, 0, VW, VH);
      const mx = x + W / 2 * s, my = y + H / 2 * s, piso = my + 155 * cm;
      const g = cx.createRadialGradient(mx, my - 30 * cm, 10 * cm, mx, my, 210 * cm); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
      if (piso < VH) { cx.fillStyle = cor('--chao'); cx.fillRect(0, piso, VW, VH - piso); cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(0, piso - Math.max(1, .8 * cm), VW, Math.max(1, .8 * cm)); }
      const q = (d, c) => { cx.fillStyle = c; cx.fillRect(x - d * cm, y - d * cm, W * s + 2 * d * cm, H * s + 2 * d * cm); };
      cx.save(); cx.shadowColor = 'rgba(0,0,0,.45)'; cx.shadowBlur = 14 * cm * dpr; cx.shadowOffsetY = 9 * cm * dpr; q(7.4, '#1b1512'); cx.restore(); q(7.4, '#3a302a'); q(6.8, '#1b1512'); q(1, '#b38b42');
      if (cm < VH / 90) { const px = mx - c1.dx * cm; cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(px, piso + 3 * cm, 34 * cm, 4.5 * cm, 0, 0, 7); cx.fill(); cx.save(); cx.translate(px - 30 * cm, piso - 168 * cm); cx.scale(cm, cm); cx.fillStyle = '#17130e'; cx.fill(corpo, 'evenodd'); cx.fill(resto); cx.restore(); }
    } else { cx.fillStyle = '#2c1f17'; cx.fillRect(0, 0, VW, VH); }
    if (base.naturalWidth) cx.drawImage(base, x, y, W * s, H * s);
    if (fMedia && s > .35) { cx.globalAlpha = chega(.35, .6, s); r(RM2, fMedia); cx.globalAlpha = 1; }
    if (fMacro && s > 1) { cx.globalAlpha = chega(1, 1.8, s); r(RM1, fMacro); cx.globalAlpha = 1; }
    if (macro.naturalWidth && !volta && e < .03) { cx.globalAlpha = 1 - e / .03; r(RM1, macro); cx.globalAlpha = 1; }
    const op = (el, v, ty = 0) => { el.style.opacity = v; el.style.visibility = v > .01 ? 'visible' : 'hidden'; el.style.transform = ty ? `translateY(${ty}px)` : ''; };
    op($('#abre'), 1 - chega(.02, .09, p), RM ? 0 : -260 * p);
    op($('#et-1'), Math.min(chega(.12, .15, p), 1 - chega(.29, .32, p)));
    op($('#et-2'), Math.min(chega(.44, .48, p), 1 - chega(.63, .66, p)));
    op($('#fachada'), RM ? chega(.58, .64, p) : chega(.8, .88, p));
    op($('#atalho'), 1 - chega(.6, .66, p));
  }
  let pedido = 0; const agenda = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; if (atual && atual.id === 'entrada' && scrollY < capa.offsetHeight) desenha(); }); };
  const refaz = () => { ultimo = -1; agenda(); };
  const pronta = () => { fMacro = pena(macro, .16); refaz(); };
  macro.complete && macro.naturalWidth ? pronta() : macro.addEventListener('load', pronta);
  base.onload = refaz; media.onload = () => { fMedia = pena(media, .2); refaz(); };
  const carrega = () => { base.src = '/biblioteca/arte/obras/vermeer-brinco.jpg'; media.src = '/biblioteca/arte/detalhes/perola-media.jpg'; };
  if (document.readyState === 'complete') carrega(); else { addEventListener('load', carrega); addEventListener('scroll', carrega, { once: true, passive: true }); }
  const roCapa = new ResizeObserver(() => { if (!capa.clientWidth) return; medir(); agenda(); }); roCapa.observe($('.palco'));
  addEventListener('scroll', agenda, { passive: true });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refaz);
  new MutationObserver(refaz).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  medir(); agenda();
});

/* ------------------------------------------------------------ obra do dia */
safe('dia', () => {
  const d = new Date(), n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), o = OBRAS[(n * 37 + 11) % OBRAS.length];
  const frase = (o.x.match(/[^.?!]+[.?!]+/g) || [o.x]).slice(0, 3).join('').trim();
  $('#obra-do-dia').innerHTML = `<div class="dia-in"><a href="#obra-${o.id}" data-o="${o.id}"><img src="/biblioteca/arte/obras/${o.id}.jpg" alt="${esc(o.t)}, ${esc(o.a)}" width="${o.px[0]}" height="${o.px[1]}" loading="lazy" decoding="async"></a><div class="dia-t"><p class="rom">Work of the day, ${d.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</p><h2>${esc(o.t)}</h2><p>${esc(o.a)}, ${esc(o.dt)}</p><p>${esc(frase)}</p><a class="bt cheio" href="#obra-${o.id}" data-o="${o.id}">See the work up close</a></div></div>`;
});

/* ------------------------------------------------------------ paredes em escala */
$$('.elev').forEach(el => {
  const pe = el.nextElementSibling, suave = RM ? 'instant' : 'smooth';
  pe.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.anda) el.scrollBy({ left: +b.dataset.anda * el.clientWidth * .8, behavior: suave });
    else if ('igual' in b.dataset) { const on = el.classList.toggle('igual'); b.removeAttribute('aria-pressed'); b.textContent = on ? 'See at real scale' : 'Even out the heights'; el.dispatchEvent(new Event('medir')); }
  });
});
safe('rio', () => {
  const el = $('#rio'), r = $('#rio-r'), o = $('#rio-o'), obs = $$('a.ob', el); let pos = [], arrasta = false;
  const medir = () => { pos = obs.map(a => a.offsetLeft + a.offsetWidth / 2); diz(); };
  function diz() { const c = el.scrollLeft + el.clientWidth / 2; let k = 0; pos.forEach((p, i) => { if (Math.abs(p - c) < Math.abs(pos[k] - c)) k = i; }); const w = OB[obs[k].dataset.o]; o.textContent = w.dt.split(',')[0]; r.setAttribute('aria-valuetext', w.dt + ', ' + w.t); if (!arrasta) r.value = 1000 * el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth); }
  el.addEventListener('scroll', () => requestAnimationFrame(diz), { passive: true });
  r.addEventListener('input', () => { arrasta = true; el.style.scrollSnapType = 'none'; el.scrollLeft = r.value / 1000 * (el.scrollWidth - el.clientWidth); });
  r.addEventListener('change', () => { arrasta = false; el.style.scrollSnapType = ''; });
  el.addEventListener('medir', medir);
  (aoAbrir.historia ??= []).push(() => { const roRio = new ResizeObserver(medir); roRio.observe(el); medir(); });
});

/* ------------------------------------------------------------ molduras vazias */
function verVazia(id) {
  const v = VAZIAS[id], ano = new Date().getFullYear(), f = v.dp ? v.dp - ano : 0;
  const quando = !v.dp ? 'Still under copyright, with no date that can be calculated here: whoever made it is alive, died recently or worked in a group.' : f <= 0 ? 'Already in the public domain in Brazil. It only needs hanging.' : f === 1 ? `Enters the public domain in Brazil on January 1, ${v.dp}. Less than a year to go.` : `Enters the public domain in Brazil on January 1, ${v.dp}, ${f} years from now.`;
  $('#vazia-c').innerHTML = `<div class="vz-fig"><p>${esc(v.x)}</p></div><h3>${esc(v.t)}</h3><p>${esc(v.a)}, ${esc(v.y)}${v.h ? `. ${num(v.h)} × ${num(v.w)} cm` : ''}<br>${esc(v.on)}</p><p>${quando}</p>`;
  abreFolha($('#d-vazia'));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-vz]'); if (b) verVazia(b.dataset.vz); });

/* ------------------------------------------------------------ cor: contas usadas em vários lugares */
const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const srgb = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
const lab = h => { const [r, g, b] = hex2rgb(h).map(lin), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; const X = f((.4124 * r + .3576 * g + .1805 * b) / .9505), Y = f(.2126 * r + .7152 * g + .0722 * b), Z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
OBRAS.forEach(o => { o.lab = o.pal.map(([h, n]) => [...lab(h), n]); });
const difPal = (a, b) => a.reduce((s, p) => s + p[3] * Math.min(...b.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) + (p[3] - q[3] > 25 ? 8 : 0))), 0);
const parecidas = o => OBRAS.filter(x => x !== o).map(x => [difPal(o.lab, x.lab) + difPal(x.lab, o.lab), x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);

/* ------------------------------------------------------------ grades de composição, em coordenadas de 0 a 100 */
const GRADES = {
  tercos: ['Thirds', 'M33.33 0V100M66.67 0V100M0 33.33H100M0 66.67H100', 'Thirds: an 18th-century rule of thumb. The four crossings are strong places, but few masters used them on purpose.'],
  metades: ['Halves', 'M50 0V100M0 50H100', 'Halves: see what sits in the exact center and how much each side weighs.'],
  aurea: ['Golden', 'M38.2 0V100M61.8 0V100M0 38.2H100M0 61.8H100', 'Golden section: lines at 38.2% and 61.8%. It sits so close to the thirds that almost everything seems to confirm both.'],
  diagonais: ['Diagonals', 'M0 0L100 100M0 100L100 0M0 0L50 100L100 0M0 100L50 0L100 100', 'Diagonals: those of the rectangle and those of its halves. Good for finding slopes that repeat.']
};
const ESTRUTURA = {
  'rafael-atenas': ['M51.2 49.5L14 80M51.2 49.5L33 80M51.2 49.5L51.2 80M51.2 49.5L69 80M51.2 49.5L88 80M51.2 49.5L19 14M51.2 49.5L83.4 14M48.6 49.5h5.2M51.2 46.1v6.8', 'Everything runs to a point between Plato and Aristotle: the floor, the cornices, the steps. The architecture points to the two men’s argument.'],
  'gericault-medusa': ['M34 0L4 64L68 48ZM70 11L14 84L95 80Z', 'Two pyramids. The mast’s falls backward, the way the wind blows. The bodies’ climbs to the man who waves. The picture is the fight between the two.'],
  'bruegel-cacadores': ['M0 44L28 52L47 77L70 86L96 100M21 95L34.5 82L45.8 78L52 65L71 26', 'The slope goes down to the right and the trees, in a row, shrink in the same direction. The bird carries the line on and drops the eye in the valley.'],
  'hokusai-onda': ['E71 36 29 43', 'The wave draws an almost closed circle. At the back of it, the size of a crest of foam, is Mount Fuji.'],
  'wood-gotico': ['M42.7 43V69Q43 77 54.5 77T64.5 69V43M53.6 43L54.5 77M63.5 58L65 72Q65.4 76 71 76T77.5 72L78 60M71 60V76M40.5 26V17L44.3 10L48 17V26M44.3 26V15', 'The three-pronged fork reappears in the stitching of the overalls and in the Gothic window at the back. Once seen, it can’t be unseen.']
};
const camGrade = d => d[0] === 'E' ? (([a, b, c, e]) => ['ellipse', `cx="${a}" cy="${b}" rx="${c}" ry="${e}"`])(d.slice(1).split(' ')) : ['path', `d="${d}"`];
const svgGrade = d => { const [t, a] = camGrade(d); return `<svg class="grade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><${t} class="g-h" ${a}/><${t} class="g-l" ${a}/></svg>`; };

/* ------------------------------------------------------------ visor */
const visor = (() => {
  const d = $('#visor'), palco = $('#v-palco'), tela = $('#v-tela'), corpo = $('#v-corpo'), abas = $('#v-abas'), escala = $('#v-escala');
  const X = { aberto: false }; let o = null, lista = [], perc = null, dono = false, base = '', aba = 'ficha', fw = 1, fh = 1, z = 1, tx = 0, ty = 0, zmax = 8, luz = {}, guia = null, dk = -1, sua = null;
  const im = () => $('.im', tela), pix = () => $('.pix', tela);

  /* geometria */
  function caber(anima) {
    if (!o) return; const W = palco.clientWidth, H = palco.clientHeight, m = W < 860 ? 0 : 34, r = o.px[0] / o.px[1];
    fw = Math.min(W - 2 * m, (H - 2 * m) * r); fh = fw / r; tela.style.width = fw + 'px'; tela.style.height = fh + 'px';
    zmax = Math.max(5, o.px[0] / fw * (o.v && o.v.some(k => k.f) ? 9 : 4)); z = 1; tx = (W - fw) / 2; ty = (H - fh) / 2; pinta(anima);
  }
  function pinta(anima) {
    tela.classList.toggle('anima', !!anima && !RM);
    tela.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; tela.style.setProperty('--z', z);
    $('#v-todo').hidden = z < 1.05 || !!guia || !escala.hidden;
    if (z > 2) sobrepor();
  }
  function prende() {
    const W = palco.clientWidth, H = palco.clientHeight, w = fw * z, h = fh * z, f = .3;
    tx = w <= W ? (W - w) / 2 : lim(tx, W - w - W * f, W * f); ty = h <= H ? (H - h) / 2 : lim(ty, H - h - H * f, H * f);
  }
  function zoom(nz, px, py, anima) { nz = lim(nz, 1, zmax); tx = px - (px - tx) * nz / z; ty = py - (py - ty) * nz / z; z = nz; prende(); pinta(anima); }
  function focar(r) {
    const W = palco.clientWidth, H = palco.clientHeight; let [x, y, w, h] = r; if (luz.espelho) x = 1 - x - w; if (luz.vira) { x = 1 - x - w; y = 1 - y - h; }
    z = lim(Math.min(W * .94 / (w * fw), H * .94 / (h * fh)), 1, 60); tx = W / 2 - (x + w / 2) * fw * z; ty = H / 2 - (y + h / 2) * fh * z; pinta(true);
  }
  /* detalhes em alta resolução, colados por cima do quadro */
  function sobrepor() {
    const c = pix(); if (!c || c.dataset.det || !o.v) return; c.dataset.det = 1;
    const L = o.v.filter(k => k.f).map(k => [k.f, k.r]); if (o.id === 'vermeer-brinco') L.push(['perola', [.5324, .539, .1549, .0672]]);
    L.forEach(([f, r]) => { const i = new Image(); i.className = 'dt'; i.alt = ''; i.onload = () => i.classList.add('on'); i.style.cssText = `left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%`; i.src = `/biblioteca/arte/detalhes/${f}.jpg`; c.append(i); });
  }

  /* gestos */
  const dedos = new Map(); let ini = null, toque = 0, moveu = false;
  const loc = e => { const b = palco.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  palco.addEventListener('pointerdown', e => { if (e.target.closest('button') || !escala.hidden) return; palco.setPointerCapture(e.pointerId); dedos.set(e.pointerId, loc(e)); comeca(); moveu = false; });
  function comeca() { const p = [...dedos.values()]; ini = { p: p.map(q => [...q]), z, tx, ty }; tela.classList.remove('anima'); }
  palco.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, loc(e)); const p = [...dedos.values()];
    if (p.length >= 2 && ini.p.length >= 2) {
      const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = M(ini.p[0], ini.p[1]), m1 = M(p[0], p[1]);
      z = lim(ini.z * D(p[0], p[1]) / D(ini.p[0], ini.p[1]), .8, zmax); tx = m1[0] - (m0[0] - ini.tx) * z / ini.z; ty = m1[1] - (m0[1] - ini.ty) * z / ini.z; moveu = true; pinta();
    } else { const dx = p[0][0] - ini.p[0][0], dy = p[0][1] - ini.p[0][1]; if (Math.hypot(dx, dy) > 6) moveu = true; if (!moveu) return; tx = ini.tx + dx; ty = ini.ty + (z > 1.02 ? dy : 0); if (z > 1.02) prende(); pinta(); }
  });
  const solta = e => {
    if (!dedos.has(e.pointerId)) return; const p = dedos.get(e.pointerId); dedos.delete(e.pointerId);
    if (dedos.size) return comeca();
    const dx = p[0] - ini.p[0][0], dy = p[1] - ini.p[0][1];
    if (e.type === 'pointerup' && moveu && ini.p.length === 1 && z <= 1.02 && Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4 && !guia) return passo(dx < 0 ? 1 : -1);
    if (!moveu && e.type === 'pointerup') { const t = Date.now(); if (t - toque < 320) { toque = 0; return z > 1.3 ? caber(true) : zoom(Math.min(zmax, 3.2), p[0], p[1], true); } toque = t; return; }
    if (z < 1) return caber(true); prende(); pinta(true);
  };
  palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta);
  palco.addEventListener('wheel', e => { if (!escala.hidden) return; e.preventDefault(); const [x, y] = loc(e); tela.classList.remove('anima'); zoom(z * Math.exp(-lim(e.deltaY, -120, 120) * (e.ctrlKey ? .012 : .0035)), x, y); }, { passive: false });
  d.addEventListener('keydown', e => {
    if (e.target.matches('input')) return; const k = e.key, W = palco.clientWidth / 2, H = palco.clientHeight / 2;
    if (k === '+' || k === '=') zoom(z * 1.5, W, H, true); else if (k === '-') z < 1.6 ? caber(true) : zoom(z / 1.5, W, H, true);
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { if (e.target.getAttribute('role') === 'tab') return; const s = k === 'ArrowRight' ? 1 : -1; if (z > 1.05) { tx -= s * 90; prende(); pinta(true); } else if (!guia) passo(s); }
    else if ((k === 'ArrowUp' || k === 'ArrowDown') && z > 1.05 && e.target !== corpo) { ty += k === 'ArrowUp' ? 90 : -90; prende(); pinta(true); }
  });

  /* navegação entre obras */
  function passo(s) {
    if (perc) { const n = perc.k + s; if (n < 0 || n >= perc.p.length) return caber(true); perc.k = n; return poe(OB[perc.p[n][0]]); }
    if (sua) return caber(true);
    const i = lista.indexOf(o.id), n = lista[(i + s + lista.length) % lista.length]; if (!n || n === o.id) return caber(true);
    poe(OB[n]); location.replace('#obra-' + n);
  }
  $('#v-ant').addEventListener('click', () => passo(-1)); $('#v-prox').addEventListener('click', () => passo(1));
  $('#v-todo').addEventListener('click', () => { dk = -1; marcaDet(); caber(true); });
  $('#v-x').addEventListener('click', () => X.fechar());
  d.addEventListener('cancel', e => { e.preventDefault(); X.fechar(); });

  /* pôr uma obra em cena */
  function poe(x) {
    o = x; dk = -1; luz = {}; if (guia && guia.o !== o) para();
    if (aba === 'det' && !o.v || aba === 'tam' && !o.h) aba = 'ficha';
    tela.innerHTML = `<div class="im"><div class="pix"><img src="${sua ? sua : `/biblioteca/arte/obras/m/${o.id}.jpg`}" alt="${esc(o.t)}${o.a ? ', ' + esc(o.a) : ''}">${sua ? '' : `<img src="/biblioteca/arte/obras/${o.id}.jpg" alt="">`}</div></div>`;
    escala.hidden = true; caber(); monta(); corpo.scrollTop = 0;
    const v = perc ? [perc.k > 0, perc.k < perc.p.length - 1] : [lista.length > 1, lista.length > 1];
    $('#v-ant').hidden = sua || !v[0]; $('#v-prox').hidden = sua || !v[1];
  }
  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>';
  function monta() {
    d.classList.toggle('guiando', !!guia);
    const A = [['ficha', 'About'], ['det', 'Details'], ['luz', 'Light table'], ['tam', 'Size']].filter(([k]) => sua ? k === 'luz' : guia ? k === 'ficha' : k === 'det' ? o.v : k === 'tam' ? o.h : true);
    if (!A.some(a => a[0] === aba)) aba = A[0][0];
    abas.innerHTML = A.map(([k, t]) => `<button type="button" role="tab" id="aba-${k}" aria-controls="v-corpo" aria-selected="${k === aba}" data-aba="${k}">${guia ? 'Guided looking' : t}</button>`).join('') + `<button type="button" class="dobra" aria-expanded="${!d.classList.contains('baixo')}" aria-label="Collapse or open the panel">${seta}</button>`;
    escala.hidden = aba !== 'tam'; $$('.v-b', palco).forEach(b => { if (b.id !== 'v-x' && b.id !== 'v-todo') b.style.visibility = ''; });
    if (guia) return pintaGuia();
    ({ ficha, det, luz: mesa, tam })[aba]();
  }
  abas.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('dobra')) { d.classList.toggle('baixo'); b.setAttribute('aria-expanded', !d.classList.contains('baixo')); return setTimeout(() => dk >= 0 && o.v ? (caber(), focar(o.v[dk].r)) : (caber(), aba === 'tam' && tam()), 0); }
    const abre = d.classList.contains('baixo') && innerWidth < 860; if (abre) { d.classList.remove('baixo'); caber(); }
    aba = b.dataset.aba; if (aba === 'luz' || aba === 'tam') { dk = -1; caber(true); } monta(); $('#v-todo').hidden = z < 1.05 || !escala.hidden; corpo.scrollTop = 0; $('#aba-' + aba).focus({ preventScroll: true });
  });
  function ficha() {
    const s = SL[o.s], p = perc && perc.p[perc.k];
    const topo = p ? `<div class="v-perc"><small>${esc(perc.t)}: ${perc.k + 1} of ${perc.p.length}</small><p>${esc(p[1])}</p>${perc.k < perc.p.length - 1 ? '<button type="button" class="bt" data-prox>Next stop</button>' : '<button type="button" class="bt" data-fim>End the tour</button>'}</div>` : '';
    corpo.innerHTML = topo + `<h2 tabindex="-1">${esc(o.t)}</h2><p class="v-art">${esc(o.a)}${o.vd ? ` <span class="mute">(${esc(o.vd)})</span>` : ''}</p><p class="v-fic">${esc(ponto(o.dt))} ${esc(o.q)}${o.h ? `, ${num(o.h)} × ${num(o.w)} cm` : ''}<br>${esc(o.l)}</p><p>${esc(o.x)}</p>`
      + (o.v ? `<p><button type="button" class="bt" data-guia="${o.id}">Look slowly, detail by detail</button></p>` : '')
      + (s ? `<p class="v-lig">It’s in ${s.rom ? 'room ' + s.rom + ', ' : ''}<a href="#${s.id}">${esc(s.tit)}</a>.</p>` : '')
      + `<p class="v-lig"><b>Neighbors in color</b></p><div class="tira" style="margin:0 0 14px;padding:0 0 6px">${parecidas(o).map(x => `<a class="tm" href="#obra-${x.id}" data-troca="${x.id}"><img src="/biblioteca/arte/obras/m/${x.id}.jpg" alt="${esc(x.t)}, ${esc(x.a)}" style="height:104px;min-width:0"></a>`).join('')}</div>`
      + `<p class="v-lig mute">${o.c ? esc(o.c) + '. ' : 'Work in the public domain. '}<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(o.f.replace(/ /g, '_'))}">High-resolution file on Wikimedia Commons</a></p>`;
  }
  function det() { corpo.innerHTML = `<ol class="v-det">${o.v.map((k, i) => `<li><button type="button" data-det="${i}" aria-current="${i === dk}"><b>${esc(k.t)}</b><span>${esc(k.x)}</span></button></li>`).join('')}</ol><p style="margin-top:14px"><button type="button" class="bt" data-guia="${o.id}">See them in order, with time</button></p>`; }
  const marcaDet = () => $$('[data-det]', corpo).forEach(b => b.setAttribute('aria-current', +b.dataset.det === dk));

  /* mesa de luz */
  const VAL = { cor: ['Colors', ''], pb: ['Black and white', 'grayscale(1)'], cinco: ['Five values', 'url(#f-cinco)'], tres: ['Three values', 'url(#f-tres)'] };
  const DIZ = { pb: 'Without color, the skeleton is left: what is light, what is dark. If the picture is still legible, the values are in place.', cinco: 'Five tones are enough for almost any figurative painting. Compare the drawing of the patches with that of the figures.', tres: 'Three tones: light, middle and shadow. That’s how many painters begin, before any detail.', foco: 'Squinting wipes out the detail and leaves the masses. If you can still tell which picture it is, the composition is strong.', espelho: 'The mirror shows the picture as if it were someone else’s. Leonardo recommended it to painters.', vira: 'Upside down, the subject vanishes and shape, color and weight remain.' };
  /* três e cinco valores são relativos ao quadro: estica do tom mais escuro ao mais claro da paleta dele */
  function niveis() {
    const L = o.pal.filter(p => p[1] >= 3).map(p => { const [a, b, c] = hex2rgb(p[0]); return (.2126 * a + .7152 * b + .0722 * c) / 255; }), lo = Math.max(0, Math.min(...L) - .05), hi = Math.min(1, Math.max(...L) + .05), k = 1 / Math.max(.2, hi - lo);
    $$('#f-tres feFuncR,#f-tres feFuncG,#f-tres feFuncB,#f-cinco feFuncR,#f-cinco feFuncG,#f-cinco feFuncB').forEach(e => { if (e.getAttribute('type') === 'linear') { e.setAttribute('slope', k.toFixed(3)); e.setAttribute('intercept', (-lo * k).toFixed(3)); } });
  }
  function aplica() {
    const c = im(); if (!c) return; const f = []; if (luz.val && VAL[luz.val][1]) f.push(VAL[luz.val][1]); if (luz.foco) f.push(`blur(${(luz.foco * fw / 1000).toFixed(2)}px)`);
    niveis(); pix().style.filter = f.reverse().join(' '); c.style.transform = (luz.vira ? 'rotate(180deg) ' : '') + (luz.espelho ? 'scaleX(-1)' : '');
    const g = $('.grade', c); if (g) g.remove(); const G = luz.grade && (luz.grade === 'estrutura' ? ESTRUTURA[o.id] && ['', ...ESTRUTURA[o.id]] : GRADES[luz.grade]); if (G) c.insertAdjacentHTML('beforeend', svgGrade(G[1]));
  }
  function mesa() {
    const b = (k, v, t, on) => `<button type="button" class="bt" data-l="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`, gs = Object.entries(GRADES).map(([k, g]) => [k, g[0]]); if (ESTRUTURA[o.id]) gs.push(['estrutura', 'This work’s own']);
    corpo.innerHTML = `<div class="v-luz"><div><h3>Value</h3><div class="ops">${Object.entries(VAL).map(([k, v]) => b('val', k, v[0], (luz.val || 'cor') === k)).join('')}</div></div>
      <div><h3><label for="v-foco">Squint</label></h3><input type="range" id="v-foco" min="0" max="30" value="${luz.foco || 0}"></div>
      <div><h3>Position</h3><div class="ops">${b('espelho', 1, 'Mirror', luz.espelho)}${b('vira', 1, 'Upside down', luz.vira)}</div></div>
      <div><h3>Grid</h3><div class="ops">${gs.map(([k, t]) => b('grade', k, t, luz.grade === k)).join('')}</div></div>
      <p class="ex" id="v-ex" aria-live="polite">${luz.diz || 'These are the tests painters do with a mirror, dark glass and distance. Try them one at a time.'}</p>
      <div><h3>Palette in six colors</h3><div class="v-pal">${o.pal.map(([c, n]) => `<button type="button" data-cor="${c}" style="--c:${c};flex:${Math.max(6, n)}" aria-label="Copy ${c}, ${n}% of the image"></button>`).join('')}</div><p class="v-pal-t" id="v-pal-t" aria-live="polite">Tap a color to copy its code.</p></div>
      ${sua ? '<p><label class="bt" for="sua-img">Change image</label></p>' : ''}</div>`;
  }
  corpo.addEventListener('input', e => { if (e.target.id === 'v-foco') { luz.foco = +e.target.value; luz.diz = DIZ.foco; $('#v-ex').textContent = luz.diz; aplica(); } });
  corpo.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const t = b.dataset;
    if (t.det) { dk = +t.det; marcaDet(); sobrepor(); focar(o.v[dk].r); }
    else if (t.guia) X.guiar(t.guia);
    else if ('prox' in t) passo(1); else if ('fim' in t) X.fechar();
    else if (t.troca) { e.preventDefault(); e.stopPropagation(); perc = null; lista = [o.id, ...parecidas(o).map(x => x.id)]; poe(OB[t.troca]); location.replace('#obra-' + t.troca); }
    else if (t.cor) copiar(t.cor, m => { $('#v-pal-t').textContent = m; });
    else if (t.l) {
      if (t.l === 'val') { luz.val = t.v; luz.diz = DIZ[t.v] || ''; } else if (t.l === 'grade') { luz.grade = luz.grade === t.v ? '' : t.v; luz.diz = !luz.grade ? '' : t.v === 'estrutura' ? ESTRUTURA[o.id][1] : GRADES[t.v][2]; } else { luz[t.l] = !luz[t.l]; luz.diz = luz[t.l] ? DIZ[t.l] : ''; }
      const y = corpo.scrollTop, q = `[data-l="${t.l}"][data-v="${t.v}"]`; mesa(); corpo.scrollTop = y; $(q, corpo).focus({ preventScroll: true }); aplica();
    } else if (t.g) comandoGuia(t.g);
  });

  /* tamanho real, com uma pessoa ao lado */
  function tam() {
    const W = palco.clientWidth, H = palco.clientHeight, b = Math.max(36, 155 - o.h / 2), alto = Math.max(196, b + o.h + 22), largo = o.w + 60 + 90, u = Math.min(H * .86 / alto, W * .92 / largo), ch = H * .09, x0 = (W - (o.w + 80) * u) / 2;
    escala.innerHTML = `<div class="chao" style="height:${ch}px"></div><img src="/biblioteca/arte/obras/${o.id}.jpg" alt="" style="left:${x0 + 80 * u}px;bottom:${ch + b * u}px;width:${o.w * u}px;height:${o.h * u}px;box-shadow:0 ${4 * u}px ${9 * u}px rgba(0,0,0,.4)"><svg viewBox="0 0 60 170" style="left:${x0}px;bottom:${ch}px;width:${60 * u}px;height:${170 * u}px" aria-hidden="true">${$('.pes').innerHTML}</svg>`;
    $$('#v-ant,#v-prox', palco).forEach(x => { x.style.visibility = 'visible'; });
    const a4 = o.h * o.w / 623.7, p = o.h / 170, cmp = a4 < 1.25 ? 'It’s smaller than two open hands side by side: it was made to be seen by one person at a time.' : a4 < 12 ? `It has the area of about ${Math.round(a4)} A4 sheets.` : p >= 1.25 ? `It’s ${num((Math.round(p * 10) / 10).toFixed(1))} times the height of a person 1.70 m tall.` : o.w >= 340 ? `It’s ${num((Math.round(o.w / 10) / 10).toFixed(1))} m wide: it won’t fit on the wall of an ordinary bedroom.` : `It’s about the size of a ${o.w > 150 && o.h < 130 ? 'dining table' : o.h > 180 ? 'door' : 'window'}.`;
    corpo.innerHTML = `<h2>${num(o.h)} × ${num(o.w)} cm</h2><p>${cmp}</p><p class="v-fic">Height by width, without the frame. The figure beside it is 1.70 m tall and the center of the picture is 1.55 m from the floor, the height at which museums usually hang.</p>`;
  }

  /* olhar guiado */
  const PRIMEIRO = ['First, just look. What do you see before you know what it’s about?', 'Where did your eye go next?', 'Where does the light come from? What time might it be in there?'];
  function para() { if (guia) clearInterval(guia.iv); guia = null; d.classList.remove('guiando'); }
  function comandoGuia(c) {
    if (c === 'sai') { para(); aba = 'ficha'; caber(true); return monta(); }
    if (c === 'pausa') { guia.p = !guia.p; return pintaGuia(); }
    vaiGuia(guia.k + (c === 'mais' ? 1 : -1));
  }
  function vaiGuia(k) { const n = o.v.length; guia.k = lim(k, 0, n + 1); guia.t = 0; guia.p = guia.k > n; if (guia.k > 0 && guia.k <= n) { sobrepor(); focar(o.v[guia.k - 1].r); } else caber(true); pintaGuia(); }
  function pintaGuia() {
    const n = o.v.length, k = guia.k, fim = k > n, v = !fim && k > 0 && o.v[k - 1], s = Math.round(guia.total), m = Math.floor(s / 60);
    corpo.innerHTML = `<div class="v-guia"><h2 tabindex="-1">${fim ? 'Now the whole work, again' : v ? esc(v.t) : esc(o.t)}</h2><p class="fr">${fim ? `You spent ${m ? plural(m, 'minute', 'minutes') + ' and ' : ''}${s % 60} seconds with a single picture. In a museum, the average is close to half a minute. What has changed since the first look?` : v ? esc(v.x) : PRIMEIRO[0]}</p>${fim ? '' : '<div class="tp"><i></i></div>'}<div class="ops">${fim ? '' : `<button type="button" class="bt cheio" data-g="pausa">${guia.p ? 'Continue' : 'Pause'}</button>`}${k > 0 ? '<button type="button" class="bt" data-g="menos">Previous</button>' : ''}${fim ? '' : `<button type="button" class="bt" data-g="mais">${k === n ? 'Finish' : 'Next detail'}</button>`}<button type="button" class="bt" data-g="sai">${fim ? 'About the work' : 'Leave the guide'}</button></div></div>`;
  }
  X.guiar = id => {
    const novo = !X.aberto; if (novo) { lista = [id]; perc = null; sua = null; base = ''; para(); aba = 'ficha'; }
    if (X.aberto && o === OB[id]) { luz = {}; aplica(); } o = OB[id]; guia = { o, k: 0, t: 0, total: 0, p: false };
    guia.iv = setInterval(() => { if (!guia || guia.p || document.hidden) return; const D = guia.k ? 32 : 40; guia.t += .25; guia.total += .25; const i = $('.tp i', corpo); if (i) i.style.width = Math.min(100, guia.t / D * 100) + '%'; const fr = $('.fr', corpo); if (!guia.k && fr) { const q = PRIMEIRO[Math.min(2, Math.floor(guia.t / 13.4))]; if (fr.textContent !== q) fr.textContent = q; } if (guia.t >= D) vaiGuia(guia.k + 1); }, 250);
    if (novo) { mostraJanela(); poe(o); dono = true; porClique = true; location.hash = 'obra-' + id; } else { caber(true); monta(); }
  };

  /* abrir e fechar */
  function mostraJanela() { if (!d.open) { X.y = scrollY; d.showModal(); d.classList.remove('baixo'); } X.aberto = true; trava(); }
  X.fila = a => { const g = a.closest('.fila,.tira,.gd,.faixas,.salao,.mvs,.mu-o'); const ids = g ? [...new Set($$('[data-o]', g).filter(x => !x.closest('[hidden]') && !(x.classList.contains('roub') && !x.classList.contains('achada'))).map(x => x.dataset.o))] : []; lista = ids.length > 1 ? ids : OBRAS.map(x => x.id); };
  X.abrir = (id, clicou) => {
    if (X.aberto && o && o.id === id) return; const jaAberto = X.aberto; if (!jaAberto) { perc = null; aba = 'ficha'; dono = clicou; } if (perc && perc.p[perc.k][0] !== id) perc = null;
    sua = null; if (!lista.length || !lista.includes(id)) lista = OBRAS.map(x => x.id); mostraJanela(); poe(OB[id]);
    if (!jaAberto) { const h = $('h2', corpo); if (h) h.focus({ preventScroll: true }); }
  };
  X.percurso = (id, clicou) => { if (X.aberto && perc && perc.id === id) return; if (!X.aberto) dono = clicou; para(); sua = null; perc = { ...PC[id], k: 0 }; aba = 'ficha'; mostraJanela(); poe(OB[perc.p[0][0]]); const h = $('h2', corpo); if (h) h.focus({ preventScroll: true }); };
  X.imagem = (url, w, h, pal) => { para(); perc = null; lista = []; if (sua) URL.revokeObjectURL(sua); sua = url; aba = 'luz'; dono = false; base = 'sua'; mostraJanela(); poe({ id: 'sua', t: 'Your image', a: '', px: [w, h], pal }); };
  X.sair = () => { if (!X.aberto) return; para(); X.aberto = false; if (d.open) d.close(); if (sua) { URL.revokeObjectURL(sua); sua = null; } base = ''; tela.innerHTML = ''; o = null; trava(); };
  X.fechar = () => { if (base === 'sua') return X.sair(); if (dono) { dono = false; history.back(); setTimeout(() => { if (X.aberto) location.replace('#' + (atual ? atual.id : 'entrada')); }, 320); } else { location.replace('#' + (atual ? atual.id : 'entrada')); } };
  const roVisor = new ResizeObserver(() => { if (!X.aberto || !o) return; const f = dk >= 0 && o.v ? o.v[dk].r : guia && guia.k > 0 && guia.k <= o.v.length ? o.v[guia.k - 1].r : null; caber(); if (f) focar(f); if (aba === 'tam' && !guia) tam(); aplica(); }); roVisor.observe(palco);
  return X;
})();

/* ------------------------------------------------------------ percursos: links com data-perc usam a rota #percurso-id */

/* ------------------------------------------------------------ reserva técnica */
safe('acervo', () => {
  const g = $('#salao'), ord = $('#ordem'), nota = $('#ordem-nota'), itens = $$('.ac', g);
  const hsl = h => { const [r, G, b] = hex2rgb(h).map(v => v / 255), M = Math.max(r, G, b), m = Math.min(r, G, b), d = M - m; let H = !d ? 0 : M === r ? ((G - b) / d + 6) % 6 : M === G ? (b - r) / d + 2 : (r - G) / d + 4; return [H * 60, d, (M + m) / 2]; };
  const croma = o => { let b = null, v = -1; o.pal.forEach(([h, n]) => { const [H, d] = hsl(h), w = d * d * (n + 4); if (w > v) { v = w; b = [H, d, n]; } }); return b; };
  const area = o => o.h ? o.h * o.w : 0, LUG = ['Brazil', 'Americas', 'Africa', 'Asia', 'Europe', 'Oceania'];
  const LUGN = { 'Americas': 'Rest of the Americas' };
  const O = {
    data: [() => OBRAS.map(o => o.id), 'From the oldest painting to the newest.'],
    cor: [() => OBRAS.map(o => [croma(o), o.id]).sort((a, b) => (a[0][1] < .2) - (b[0][1] < .2) || (a[0][0] + 14) % 360 - (b[0][0] + 14) % 360).map(x => x[1]), 'By each image’s most vivid color, going around the wheel; at the end, the almost colorless ones.'],
    tamanho: [() => OBRAS.filter(area).sort((a, b) => area(a) - area(b)).map(o => o.id), 'From the smallest picture to the largest, without the sculptures, sites and photographed objects.'],
    lugar: [() => LUG.flatMap(l => [l, ...OBRAS.filter(o => o.g === l).map(o => o.id)]), 'By the place where the work was made.']
  };
  const por = Object.fromEntries(itens.map(a => [a.dataset.o, a]));
  function poe(k) {
    $$('button', ord).forEach(b => b.setAttribute('aria-pressed', b.dataset.ord === k)); $$('.ac-t', g).forEach(x => x.remove());
    const L = O[k][0](); itens.forEach(a => { a.hidden = !L.includes(a.dataset.o); a.style.display = a.hidden ? 'none' : ''; });
    L.forEach(i => { if (por[i]) g.append(por[i]); else { const h = document.createElement('h3'); h.className = 'ac-t'; h.textContent = LUGN[i] || i; g.append(h); } });
    nota.textContent = O[k][1]; guarda.por('ordem', k);
  }
  ord.addEventListener('click', e => { const b = e.target.closest('button'); if (b) poe(b.dataset.ord); });
  const k = guarda.ler('ordem', 'data'); poe(O[k] ? k : 'data');
});

/* ------------------------------------------------------------ busca */
safe('busca', () => {
  const q = $('#q'), sai = $('#achados'), d = $('#d-busca'); let IX = null;
  const t = (e, s) => { const x = $(s, e); return x ? x.textContent.trim() : ''; };
  function indice() {
    IX = [];
    const mais = (g, h, tt, sub, txt, ex = {}) => IX.push({ g, h, t: tt, sub, n: norm(tt), x: norm(tt + ' ' + sub + ' ' + (txt || '')), ...ex });
    OBRAS.forEach(o => mais('Works', '#obra-' + o.id, o.t, o.a + ', ' + o.dt.split(',')[0], o.q + ' ' + o.l, { im: o.id }));
    SALAS.forEach(s => { mais('Rooms and topics', '#' + s.id, s.tit, s.rom ? 'Room ' + s.rom : 'Epilogue', s.short); $$(`#${s.id} .indice a`).forEach(a => mais('Rooms and topics', a.getAttribute('href'), a.textContent, 'Room ' + s.rom + ', ' + s.short)); });
    $$('.mv').forEach(e => mais('Movements', '#' + e.id, t(e, 'h4'), t(e, '.meta'), t(e, '.nm')));
    $$('.pg').forEach(e => mais('Pigments', '#' + e.id, t(e, 'h4'), t(e, '.meta'), t(e, '.fm'), { cor: e.style.getPropertyValue('--sw') }));
    $$('.rc').forEach(e => mais('Techniques', '#' + e.id, t(e, 'h4'), t(e, '.ing').replace(/^Ingredients\s*/, '')));
    $$('.lx').forEach(e => mais('Lexicon', '#' + e.id, t(e, 'dt'), t(e, 'dd')));
    Object.values(VAZIAS).forEach(v => mais('Empty frames', '', v.t, v.a + ', ' + v.y, v.on, { vz: v.id }));
    $$('.bk li').forEach(e => mais('Books and films', '#' + e.id, t(e, '.bk-t'), t(e, '.bk-a')));
  }
  const SUG = ['Artemisia', 'blue', 'tempera', 'Hokusai', 'sfumato', 'Tarsila', 'woodcut', 'Rembrandt'];
  function busca() {
    if (!IX) indice(); const p = norm(q.value).split(/\s+/).filter(Boolean);
    if (!p.length) { sai.innerHTML = `<p>Try one of these:</p><div class="chips">${SUG.map(s => `<button type="button" class="btn" data-sug="${s}">${s}</button>`).join('')}</div>`; return; }
    const R = IX.map(i => { if (!p.every(w => i.x.includes(w))) return null; const j = p.join(' '); return [i.n.startsWith(j) ? 0 : i.n.split(/\s+/).some(w => w.startsWith(p[0])) ? 1 : i.n.includes(j) ? 2 : 3, i]; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
    const G = new Map(); R.forEach(([, i]) => { if (!G.has(i.g)) G.set(i.g, []); G.get(i.g).push(i); });
    sai.innerHTML = !R.length ? `<p style="margin-top:18px">Nothing with “${esc(q.value)}”. Try a shorter word, an artist or a color.</p>` : [...G].map(([g, L]) => `<h3>${g}</h3>` + L.slice(0, g === 'Works' ? 8 : 6).map(i => { const c = `<span>${esc(i.t)}<small>${esc(i.sub.length > 110 ? i.sub.slice(0, 108).replace(/\s\S*$/, '') + '…' : i.sub)}</small></span>`; return i.vz ? `<button type="button" class="ach" data-vz="${i.vz}">${c}</button>` : `<a href="${i.h}" class="${i.im || i.cor ? 'com' : ''}">${i.im ? `<img src="/biblioteca/arte/obras/m/${i.im}.jpg" alt="" loading="lazy">` : i.cor ? `<i class="cor" style="background:${esc(i.cor)}"></i>` : ''}${c}</a>`; }).join('')).join('');
  }
  q.addEventListener('input', busca);
  sai.addEventListener('click', e => { const b = e.target.closest('[data-sug]'); if (b) { q.value = b.dataset.sug; busca(); } });
  const abre = () => { abreFolha(d); busca(); q.focus(); q.select(); };
  $('#b-busca').addEventListener('click', abre);
  document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.matches('input,textarea') && !$('dialog[open]')) { e.preventDefault(); abre(); } });
});

/* ============================================================ ferramentas das salas */

/* máquina de simultaneidade */
safe('sim', () => {
  const el = $('#sim-data'); if (!el) return;
  const data = JSON.parse(el.textContent), r = $('#sim-r'), out = $('#sim-out'), yr = $('#sim-yr'), ago = $('#sim-ago'), pre = $$('[data-y]', $('#sim-presets'));
  const NOW = new Date().getFullYear(), REG = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
  const toYear = v => Math.round(NOW - (Math.pow(10, 5 * (1 - v / 1000)) - 1)), toPos = y => Math.round(1000 * (1 - Math.log10(Math.max(0, NOW - y) + 1) / 5));
  const fmt = y => { const a = NOW - y; return a > 12000 ? (Math.round(a / 100) * 100).toLocaleString('en-US') + ' years ago' : y < 0 ? (-y).toLocaleString('en-US') + ' BC' : String(y); };
  const tira = document.createElement('div'); tira.className = 'sim-obras tira-sim'; out.before(tira);
  function show(exato) {
    const Y = exato ?? toYear(+r.value), a = Math.max(0, NOW - Y), win = Math.max(8, a * .08);
    yr.textContent = fmt(Y); ago.textContent = a < 1 ? 'today, with a window of eight years on each side' : `window of ${Math.round(win).toLocaleString('en-US')} years on each side`; r.setAttribute('aria-valuetext', fmt(Y));
    pre.forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === Y));
    const ob = OBRAS.filter(o => Math.abs(o.y - Y) <= win).sort((p, q) => Math.abs(p.y - Y) - Math.abs(q.y - Y)).slice(0, 8).sort((p, q) => p.y - q.y);
    tira.innerHTML = ob.map(o => `<a href="#obra-${o.id}" data-o="${o.id}"><img src="/biblioteca/arte/obras/m/${o.id}.jpg" alt="${esc(o.t)}, ${esc(o.a)}, ${esc(o.dt)}" loading="lazy"></a>`).join('') || '<p class="sim-empty">No works from the collection in this window.</p>';
    out.innerHTML = REG.map(g => { const ev = data.filter(d => d.r === g && Math.abs(d.y - Y) <= win).sort((p, q) => Math.abs(p.y - Y) - Math.abs(q.y - Y)).slice(0, 4).sort((p, q) => p.y - q.y); return `<section><h4>${g}</h4>${ev.length ? '<ul>' + ev.map(d => `<li><b>${fmt(d.y)}</b>${esc(d.t)}</li>`).join('') + '</ul>' : '<p class="sim-empty">No entries in this window, which doesn’t mean nothing happened.</p>'}</section>`; }).join('');
  }
  r.addEventListener('input', () => show());
  pre.forEach(b => b.addEventListener('click', () => { r.value = toPos(+b.dataset.y); show(+b.dataset.y); }));
  r.value = toPos(1508); show(1508);
});

/* filtros: movimentos e pigmentos */
const escolhe = (box, b) => $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
safe('mv', () => {
  const box = $('#mv-chips'), cards = $$('.mv'), cnt = $('#mv-count');
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; escolhe(box, b); const f = b.dataset.f; let n = 0; cards.forEach(c => { const ok = f === 'todos' || c.dataset.tags.split(/\s+/).includes(f); c.hidden = !ok; if (ok) n++; }); cnt.textContent = plural(n, 'entry', 'entries'); });
});
safe('pg', () => {
  const grid = $('#pgs'), cards = $$('.pg', grid), chips = $('#pg-chips'), so = $('#pg-sort'), cnt = $('#pg-count'); let f = 'todos', s = 'data';
  const key = c => { const sat = +c.dataset.s, l = +c.dataset.l; return (sat < .14 || l < .1 || l > .93) ? 10 + (1 - l) : +c.dataset.h; };
  function apply() { let n = 0; cards.forEach(c => { const ok = f === 'todos' || (f === 'toxico' ? c.dataset.tox === 'sim' : c.dataset.k === f); c.hidden = !ok; if (ok) n++; }); cnt.textContent = plural(n, 'pigment', 'pigments'); [...cards].sort((a, b) => s === 'cor' ? key(a) - key(b) : (+a.dataset.ano - +b.dataset.ano) || (+a.dataset.i - +b.dataset.i)).forEach(c => grid.appendChild(c)); }
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { escolhe(chips, b); f = b.dataset.f; apply(); } });
  so.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { escolhe(so, b); s = b.dataset.s; apply(); } });
  apply();
});

/* laboratório de cor */
safe('lab', () => {
  const svg = $('#wheel'), hue = $('#hue'), rows = $('#harm'), modeB = $$('#mode button'), cp = $('#harm-copy'); let mode = 'ryb', hexes = [];
  const A = [[0, 0], [60, 32], [120, 58], [180, 120], [240, 222], [300, 278], [360, 360]];
  const ryb = h => { h = ((h % 360) + 360) % 360; for (let i = 0; i < A.length - 1; i++) { const [a0, b0] = A[i], [a1, b1] = A[i + 1]; if (h <= a1) return b0 + (h - a0) / (a1 - a0) * (b1 - b0); } return h; };
  const hsl2hex = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
  const col = h => hsl2hex(mode === 'ryb' ? ryb(h) : ((h % 360) + 360) % 360, 72, 50);
  const H = [['Complementary', h => [h, h + 180]], ['Analogous', h => [h - 30, h, h + 30]], ['Triad', h => [h, h + 120, h + 240]], ['Split complementary', h => [h, h + 150, h + 210]], ['Tetrad', h => [h, h + 90, h + 180, h + 270]]];
  function wheel(h) {
    const C = 200, R1 = 192, R0 = 122, p = (r, a) => `${C + Math.cos(a) * r} ${C + Math.sin(a) * r}`; let s = '';
    for (let i = 0; i < 24; i++) { const a0 = (i * 15 - 97.5) * Math.PI / 180, a1 = a0 + 15 * Math.PI / 180; s += `<path d="M${p(R0, a0)} L${p(R1, a0)} A${R1} ${R1} 0 0 1 ${p(R1, a1)} L${p(R0, a1)} A${R0} ${R0} 0 0 0 ${p(R0, a0)}Z" fill="${col(i * 15)}"/>`; }
    const pos = x => { const a = (x - 90) * Math.PI / 180; return [C + Math.cos(a) * 157, C + Math.sin(a) * 157]; }, me = pos(h), co = pos(h + 180);
    s += `<line x1="${me[0]}" y1="${me[1]}" x2="${co[0]}" y2="${co[1]}" stroke="var(--tinta)" stroke-width="2.5"/><circle cx="${me[0]}" cy="${me[1]}" r="20" fill="${col(h)}" stroke="var(--papel)" stroke-width="5"/><circle cx="${co[0]}" cy="${co[1]}" r="14" fill="${col(h + 180)}" stroke="var(--papel)" stroke-width="4"/>`;
    svg.innerHTML = s + `<rect x="112" y="172" width="176" height="56" fill="var(--campo)"/><text x="200" y="196" text-anchor="middle" font-size="20" font-weight="700" fill="var(--tinta)" font-family="Syne,sans-serif">${mode === 'ryb' ? 'Painter’s wheel' : 'Wheel of light'}</text><text x="200" y="219" text-anchor="middle" font-size="16" fill="var(--mudo)" font-family="Newsreader,Georgia,serif">${mode === 'ryb' ? 'red, yellow, blue' : 'red, green, blue'}</text>`;
  }
  function draw() { const h = +hue.value; wheel(h); hexes = []; rows.innerHTML = H.map(([n, f]) => { const cs = f(h).map(col); hexes.push(n + ': ' + cs.join(', ')); return `<div class="harm-row"><b>${n}</b><div class="swr">${cs.map(c => `<span style="background:${c}">${c}</span>`).join('')}</div></div>`; }).join(''); hue.setAttribute('aria-valuetext', `${h} degrees`); }
  hue.addEventListener('input', draw);
  modeB.forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; modeB.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  const nome = cp.textContent; cp.addEventListener('click', () => copiar(hexes.join('\n'), m => { cp.textContent = m.startsWith('Copied') ? 'Copied' : 'Couldn’t copy here'; setTimeout(() => { cp.textContent = nome; }, 1800); }));
  draw();
  const al = $('#albers'), ab = $('#albers-b'); ab.addEventListener('click', () => { const on = al.classList.toggle('show'); ab.textContent = on ? 'Hide the bridge' : 'Show that it’s the same color'; ab.setAttribute('aria-pressed', on); });
});

/* mesa de mistura: absorção e espalhamento (Kubelka e Munk) em três canais, com um peso para a força de cada pigmento */
safe('mistura', () => {
  const P = [['Titanium white', '#fbfbf8'], ['Lead-tin yellow', '#f0d35b'], ['Cadmium yellow', '#e8b500'], ['Yellow ocher', '#c99a3b'], ['Vermilion', '#d93c1f'], ['Madder', '#b7283f'], ['Carmine', '#a8123b'], ['Red ocher', '#a3472b'], ['Burnt sienna', '#8a3f1f'], ['Malachite', '#2f8c5c'], ['Viridian', '#2f8170'], ['Cerulean blue', '#2a7fc0'], ['Ultramarine', '#2a3f9d'], ['Prussian blue', '#163a5f'], ['Bone black', '#1f1d1b']];
  const box = $('#mistura .mx'); let a = 12, b = 1;
  box.innerHTML = `<div><p id="mx-t" aria-live="polite" class="mx-n"></p><div class="mx-r"><div><div class="mx-t"></div><p><b>As paint</b><br><span id="mx-ht"></span></p></div><div><div class="mx-l"><i></i></div><p><b>As light</b><br><span id="mx-hl"></span></p></div></div><div class="mx-e" id="mx-e" aria-hidden="true"></div><label for="mx-r">Proportion</label><input type="range" id="mx-r" min="0" max="100" value="45"></div><div><p class="lbl" id="mx-la">First pigment</p><div class="potes" role="group" aria-labelledby="mx-la" data-k="0"></div><p class="lbl" id="mx-lb">Second pigment</p><div class="potes" role="group" aria-labelledby="mx-lb" data-k="1"></div></div>`;
  const potes = $$('.potes', box); potes.forEach(d => { d.innerHTML = P.map(([n, c], i) => `<button type="button" class="pote" data-i="${i}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join(''); });
  const KS = h => hex2rgb(h).map(v => { const R = lim(lin(v), .012, .97); return (1 - R) ** 2 / (2 * R); }), hex = v => '#' + v.map(x => lim(srgb(x), 0, 255).toString(16).padStart(2, '0')).join('');
  const tinta = (h1, h2, t) => { const k1 = KS(h1), k2 = KS(h2), f = k => 1 / (1 + (k[0] + k[1] + k[2]) / 9); let w1 = (1 - t) * f(k1), w2 = t * f(k2); const s = w1 + w2 || 1; w1 /= s; w2 /= s; return hex(k1.map((k, i) => { const q = k * w1 + k2[i] * w2; return 1 + q - Math.sqrt(q * q + 2 * q); })); };
  const luz = (h1, h2, t) => { const A = hex2rgb(h1).map(lin), B = hex2rgb(h2).map(lin); return hex(A.map((v, i) => v * (1 - t) + B[i] * t)); };
  const r = $('#mx-r');
  function draw() {
    const t = +r.value / 100, A = P[a], B = P[b], T = tinta(A[1], B[1], t), L = luz(A[1], B[1], t);
    potes.forEach((d, k) => $$('button', d).forEach((x, i) => x.setAttribute('aria-pressed', i === (k ? b : a))));
    $('.mx-t', box).style.setProperty('--c', T); $('.mx-l i', box).style.setProperty('--c', L); $('#mx-ht').textContent = T; $('#mx-hl').textContent = L;
    $('#mx-t').textContent = `${100 - r.value}% ${A[0].toLowerCase()} and ${r.value}% ${B[0].toLowerCase()}`; r.setAttribute('aria-valuetext', $('#mx-t').textContent);
    $('#mx-e').innerHTML = Array.from({ length: 13 }, (_, i) => `<i style="background:${tinta(A[1], B[1], i / 12)}"></i>`).join('');
  }
  potes.forEach((d, k) => d.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (k) b = +x.dataset.i; else a = +x.dataset.i; draw(); }));
  r.addEventListener('input', draw); draw();
});

/* grades sobre pinturas */
safe('grades', () => {
  const box = $('#grades .gr'), IDS = ['rafael-atenas', 'gericault-medusa', 'bruegel-cacadores', 'hokusai-onda', 'wood-gotico']; let i = 0, g = 'estrutura';
  box.innerHTML = `<div class="gr-esc" role="group" aria-label="Choose the painting">${IDS.map((k, n) => `<button type="button" data-i="${n}" aria-label="${esc(OB[k].t)}"><img src="/biblioteca/arte/obras/m/${k}.jpg" alt="" loading="lazy" width="${OB[k].px[0]}" height="${OB[k].px[1]}"></button>`).join('')}</div><div class="chips" id="gr-g">${[['estrutura', 'This work’s own'], ...Object.entries(GRADES).map(([k, v]) => [k, v[0]]), ['nada', 'No grid']].map(([k, t]) => `<button type="button" class="btn" data-g="${k}">${t}</button>`).join('')}</div><div class="gr-fig"></div><p class="gr-leg" aria-live="polite"></p>`;
  const fig = $('.gr-fig', box), leg = $('.gr-leg', box);
  function draw() {
    const o = OB[IDS[i]], G = g === 'estrutura' ? ESTRUTURA[o.id] : g === 'nada' ? null : GRADES[g].slice(1);
    $$('.gr-esc button', box).forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $$('#gr-g button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
    if (!fig.dataset.o || fig.dataset.o !== o.id) { fig.dataset.o = o.id; fig.innerHTML = `<img src="/biblioteca/arte/obras/${o.id}.jpg" alt="${esc(o.t)}, ${esc(o.a)}" width="${o.px[0]}" height="${o.px[1]}">`; }
    const v = $('.grade', fig); if (v) v.remove(); if (G) fig.insertAdjacentHTML('beforeend', svgGrade(G[0]));
    leg.innerHTML = `<b>${esc(o.t)}, ${esc(o.a)}.</b> ${G ? esc(G[1]) : 'No grid. Before turning one on, try to say where the picture pushes your eye.'} <a href="#obra-${o.id}" data-o="${o.id}">Open the work</a>`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) i = +b.dataset.i; if (b.dataset.g) g = b.dataset.g; draw(); });
  (aoAbrir.composicao ??= []).push(draw);
});

/* perspectiva com ponto de fuga móvel */
safe('persp', () => {
  const svg = $('#persp-svg'), vxI = $('#vx'), hyI = $('#hy'), W = 800, H = 500, F = 'font-family="Newsreader,Georgia,serif"';
  const boxes = [[90, 300, 120, 110, '#c5351c'], [560, 280, 140, 150, '#1f67a3'], [330, 360, 120, 70, '#ecc22e']];
  function draw() {
    const vx = +vxI.value, vy = +hyI.value, fs = Math.round(16 * W / Math.max(200, svg.clientWidth || W)), Q = 'stroke="#17130e"'; let s = `<rect width="${W}" height="${H}" fill="#f3efe7"/><rect y="${vy}" width="${W}" height="${H - vy}" fill="#dfd5c2"/>`;
    for (let i = -10; i <= 20; i++) s += `<line x1="${vx}" y1="${vy}" x2="${i * 50 - 100}" y2="${H}" stroke="#a8937a"/>`;
    for (let k = 0; k < 12; k++) { const y = vy + (H - vy) / (1 + k * .55); s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#a8937a"/>`; }
    s += `<line x1="0" y1="${vy}" x2="${W}" y2="${vy}" ${Q} stroke-width="2"/>`;
    for (const [x, y, w, h, c] of boxes) {
      const q = (a, b) => [vx + (a - vx) * .72, vy + (b - vy) * .72], A = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], B = A.map(p => q(...p)), poly = (p, f, o = 1) => `<polygon points="${p.map(k => k.join(',')).join(' ')}" fill="${f}" opacity="${o}" ${Q} stroke-width="1.5"/>`;
      A.forEach(p => { s += `<line x1="${p[0]}" y1="${p[1]}" x2="${vx}" y2="${vy}" ${Q} stroke-dasharray="4 6" opacity=".45"/>`; });
      s += poly(B, c, .5) + poly([A[0], A[1], B[1], B[0]], '#fff', .55) + poly([A[3], A[2], B[2], B[3]], '#000', .25) + poly([A[0], A[3], B[3], B[0]], c, .8) + poly([A[1], A[2], B[2], B[1]], c, .8) + poly(A, c);
    }
    s += `<circle cx="${vx}" cy="${vy}" r="12" fill="#c5351c" stroke="#fff" stroke-width="4"/><text x="${Math.min(W - fs * 7.6, vx + 18)}" y="${vy - fs * .8}" font-size="${fs}" ${F} style="paint-order:stroke;stroke:#f5f2ec;stroke-width:${fs / 4}px">vanishing point</text><text x="12" y="${vy + fs * 1.3}" font-size="${fs}" ${F} style="paint-order:stroke;stroke:#e7dccb;stroke-width:${fs / 4}px">horizon = eye level</text>`;
    svg.innerHTML = s; vxI.setAttribute('aria-valuetext', vx < 330 ? 'to the left' : vx > 470 ? 'to the right' : 'in the center'); hyI.setAttribute('aria-valuetext', vy < 200 ? 'seen from above' : vy > 330 ? 'seen from ground level' : 'seen from mid-height');
  }
  [vxI, hyI].forEach(i => i.addEventListener('input', draw));
  svg.addEventListener('click', e => { const b = svg.getBoundingClientRect(); vxI.value = Math.round((e.clientX - b.left) / b.width * W); hyI.value = lim(Math.round((e.clientY - b.top) / b.height * H), +hyI.min, +hyI.max); draw(); });
  (aoAbrir.composicao ??= []).push(() => { const roPersp = new ResizeObserver(draw); roPersp.observe(svg); draw(); });
});

/* pincel algorítmico */
safe('flow', () => {
  const cv = $('#flow-cv'), box = cv.parentElement, ac = $('#f-acaso'), de = $('#f-dens'), chips = $('#f-pig');
  const PAL = { ocre: ['#a8442a', '#c99a3b', '#5c3d25', '#e8d5b0'], klein: ['#0b2fa6', '#2a3d9e', '#9fb4f0', '#141414'], brasil: ['#9c1d24', '#d8551f', '#1f2a33', '#f1b300'], scheele: ['#2e7b33', '#9cc96b', '#1d3b2c', '#f4efe3'] }; let pal = 'ocre', seed = 3;
  function draw() {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, W, H);
    const r = rng(seed), a = +ac.value / 100, n = Math.round(+de.value * 90 * Math.sqrt(W * H / 90000)), sd = r() * 100, cols = PAL[pal];
    const field = (px, py) => { const u = px / W * 3, v = py / H * 3; return (Math.sin(u * 1.7 + sd) * Math.cos(v * 1.3 - sd * .7) + .5 * Math.sin((u + v) * 2.1 + sd * 1.3)) * Math.PI * (.15 + a * 2.2) - .35; };
    x.lineCap = 'round';
    for (let i = 0; i < n; i++) { let px = r() * W, py = r() * H; const w = 1 + r() * 4.5, steps = 18 + (r() * 26 | 0); x.strokeStyle = cols[i % cols.length]; x.globalAlpha = .55 + r() * .4; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < steps; s++) { const g = field(px, py) + (r() - .5) * a * 1.6; px += Math.cos(g) * 4; py += Math.sin(g) * 4; x.lineTo(px, py); } x.stroke(); }
    x.globalAlpha = 1;
  }
  ac.addEventListener('input', draw); de.addEventListener('input', draw); $('#f-again').addEventListener('click', () => { seed += 13; draw(); });
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pal = b.dataset.p; escolhe(chips, b); draw(); } });
  (aoAbrir.maquina ??= []).push(() => { let t = 0; const roFlow = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 160); }); roFlow.observe(box); draw(); });
});

/* oráculo do ateliê */
safe('oraculo', () => {
  const q = $('#or-q'), cp = $('#or-copy');
  const TEMA = ['what is left after a party', 'the hand of someone you love', 'an object you use every day and have never looked at', 'the nearest window, at three times of day', 'a childhood memory without people', 'the way from home to the bakery', 'a sound you heard today', 'the shadow of a plant', 'your own foot', 'a newspaper story from fifty years ago', 'a kitchen smell', 'the sky right now', 'something that is broken', 'a place where you waited a long time', 'the face of a stranger you won’t see again', 'the inside of a fruit', 'a working tool', 'the color of the oldest wall in town', 'a promise', 'the silence of a Sunday'];
  const REST = ['using only three colors, one of them an earth', 'without lifting the pencil from the paper', 'on a scale much larger than life', 'in fifteen minutes, without erasing anything', 'with only black, white and one gray', 'with the hand you don’t use', 'in a narrow vertical format, like a Chinese scroll', 'without drawing the outline of anything', 'in nine small panels, like a comic strip', 'with the cheapest material you have at hand', 'as if seen from below, at ground level', 'leaving two thirds of the paper empty', 'in dots, without a single line', 'with one continuous brushstroke per element', 'as if it were a map', 'repeating the same motif twenty times'];
  const REF = [['Think of Vermeer’s side light.', 'vermeer-leiteira'], ['Think of Volpi’s little flags: repeating isn’t copying.'], ['Think of the Parangolé: what if someone could wear this?'], ['Think of Hokusai, who in his seventies still called himself an apprentice.', 'hokusai-onda'], ['Think of Lygia Clark: the work can ask for the viewer’s hand.'], ['Think of Cézanne: cylinder, sphere, cone.', 'cezanne-vitoria'], ['Think of J. Borges’s cordel prints: hard contrast, clear story.'], ['Think of Rothko: fewer things, more time.'], ['Think of Bispo do Rosário: an inventory of the world with whatever is at hand.'], ['Think of Tōhaku: what is left out is drawing too.', 'tohaku-pinheiros'], ['Think of the negative hands in the caves: the gesture becomes a signature.', 'cueva-manos'], ['Think of Tarsila: country colors, without asking permission.']];
  const r = rng(Date.now() % 100000), pick = a => a[Math.floor(r() * a.length)]; let frase = '';
  const roll = () => { const [t, id] = pick(REF); frase = `Depict ${pick(TEMA)}, ${pick(REST)}. ${t}`; q.textContent = frase + ' '; if (id && OB[id]) { const a = document.createElement('a'); a.href = '#obra-' + id; a.dataset.o = id; a.textContent = 'See'; q.append(a); } };
  $('#or-go').addEventListener('click', roll); const nome = cp.textContent;
  cp.addEventListener('click', () => copiar(frase, m => { cp.textContent = m.startsWith('Copied') ? 'Copied' : 'Couldn’t copy here'; setTimeout(() => { cp.textContent = nome; }, 1800); }));
  roll();
});

/* léxico */
safe('lexico', () => {
  const inp = $('#lx-q'), items = $$('.lx'), heads = $$('.lx-l'), cnt = $('#lx-count');
  inp.addEventListener('input', () => {
    const q = norm(inp.value.trim()); let n = 0; items.forEach(i => { const ok = !q || i.dataset.q.includes(q); i.hidden = !ok; if (ok) n++; });
    heads.forEach(h => { let e = h.nextElementSibling, any = false; while (e && !e.classList.contains('lx-l')) { if (!e.hidden) { any = true; break; } e = e.nextElementSibling; } h.hidden = !any; });
    cnt.textContent = !q ? plural(items.length, 'entry', 'entries') : n ? plural(n, 'entry found', 'entries found') : 'No entry with that term. Try a shorter word, without accents.';
  });
});

/* a imagem de quem visita, na mesa de luz: fica só neste aparelho */
safe('sua', () => {
  const f = $('#sua-img');
  f.addEventListener('change', () => {
    const a = f.files[0]; f.value = ''; if (!a) return; const url = URL.createObjectURL(a), i = new Image();
    i.onerror = () => { URL.revokeObjectURL(url); const p = $('#sua-obra p'); p.textContent = 'That file didn’t open as an image. Try a JPG or PNG.'; };
    i.onload = () => {
      const w = 60, h = Math.max(1, Math.round(60 * i.naturalHeight / i.naturalWidth)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, px = []; for (let k = 0; k < d.length; k += 4) px.push([d[k], d[k + 1], d[k + 2]]);
      let C = [px[0]]; while (C.length < 6) { let m = 0, b = px[0]; for (const p of px) { const v = Math.min(...C.map(q => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2)); if (v > m) { m = v; b = p; } } C.push(b); }
      let N = []; for (let t = 0; t < 12; t++) { const S = C.map(() => [0, 0, 0, 0]); for (const p of px) { let k = 0, m = 1e9; C.forEach((q, j) => { const v = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (v < m) { m = v; k = j; } }); S[k][0] += p[0]; S[k][1] += p[1]; S[k][2] += p[2]; S[k][3]++; } C = S.map((s, j) => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : C[j]); N = S.map(s => s[3]); }
      const pal = C.map((c, j) => ['#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), Math.round(N[j] / px.length * 100)]).sort((p, q) => q[1] - p[1]);
      visor.imagem(url, i.naturalWidth, i.naturalHeight, pal);
    };
    i.src = url;
  });
});

/* gruta: a mão de quem visita, soprada sobre a Cueva de las Manos */
(aoAbrir.epilogo ??= []).push(() => {
  const box = $('#caverna'), cv = $('#mao'), cx = cv.getContext('2d'), CORES = [['Kaolin white', '#efe6d6'], ['Manganese black', '#1d1814'], ['Yellow ocher', '#c8892b'], ['Red ocher', '#8f2f1c']], pronta = document.createElement('canvas'), bx = pronta.getContext('2d');
  let cor = 0, W = 0, H = 0, ativas = [], roda = 0, maos = guarda.ler('maos', []); if (!Array.isArray(maos)) maos = [];
  const FING = [[.395, .50, .322, .17, .082], [.485, .47, .474, .095, .088], [.575, .49, .628, .15, .082], [.655, .545, .757, .30, .07], [.35, .70, .155, .47, .094]];
  function forma(x, S, ox, oy, rot, flip) {
    x.save(); x.translate(ox, oy); x.rotate(rot); x.scale(flip ? -S : S, S); x.translate(-.5, -.55); x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
    x.beginPath(); x.moveTo(.33, .53); x.bezierCurveTo(.35, .44, .63, .42, .69, .53); x.bezierCurveTo(.735, .62, .70, .74, .64, .80); x.lineTo(.625, 1.34); x.lineTo(.40, 1.34); x.lineTo(.39, .82); x.bezierCurveTo(.31, .77, .29, .63, .33, .53); x.fill();
    for (const f of FING) { x.lineWidth = f[4]; x.beginPath(); x.moveTo(f[0], f[1]); x.quadraticCurveTo((f[0] + f[2]) / 2 + (f[2] - f[0]) * .06, (f[1] + f[3]) / 2, f[2], f[3]); x.stroke(); } x.restore();
  }
  function sopro(m, anima) {
    const S = Math.min(W, 900) * .31 * (m.e || 1), R = S * 1.9, dpr = Math.min(2, devicePixelRatio || 1), n = Math.round(R * dpr), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.scale(dpr, dpr);
    const r = rng(m.s), [cr, cg, cb] = hex2rgb(CORES[m.c][1]), pts = Math.round(S * 95), P = [];
    for (let i = 0; i < pts; i++) { const a = r() * 6.283, q = Math.abs(r() + r() + r() - 1.5) / 1.5, d = S * (.12 + q * .8), j = (r() - .5) * 30; P.push([R / 2 + Math.cos(a) * d * .92, R / 2 + Math.sin(a) * d * 1.04 - S * .06, r() < .012 ? 1.6 + r() * 2.4 : .5 + r() * 1.3, (.3 + r() * .6) * (1 - q * .55), `${lim(cr + j, 0, 255) | 0},${lim(cg + j, 0, 255) | 0},${lim(cb + j, 0, 255) | 0}`]); }
    const g = x.createRadialGradient(R / 2, R / 2, S * .1, R / 2, R / 2, S * .72); g.addColorStop(0, `rgba(${cr},${cg},${cb},.62)`); g.addColorStop(.6, `rgba(${cr},${cg},${cb},.3)`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    const cola = () => { x.save(); x.globalCompositeOperation = 'destination-out'; forma(x, S, R / 2, R / 2, m.r, m.f); x.restore(); };
    let i = 0; const px = m.x * W - R / 2, py = m.y * H - R / 2;
    const lote = q => { const fim = Math.min(P.length, i + q); for (; i < fim; i++) { const p = P[i]; x.fillStyle = `rgba(${p[4]},${p[3]})`; x.fillRect(p[0], p[1], p[2], p[2]); } };
    if (!anima) { x.fillStyle = g; x.fillRect(0, 0, R, R); lote(P.length); cola(); bx.drawImage(c, px, py, R, R); return; }
    let t = 0; const T = 28; ativas.push({ c, px, py, R, passo() { t++; x.globalAlpha = .07; x.fillStyle = g; x.fillRect(0, 0, R, R); x.globalAlpha = 1; lote(Math.ceil(P.length / T)); cola(); return t >= T; } });
    if (!roda) roda = requestAnimationFrame(quadro);
  }
  /* as mãos prontas ficam na base; as que ainda estão sendo sopradas são compostas por cima */
  function quadro() { roda = 0; ativas = ativas.filter(m => { if (!m.passo()) return true; bx.drawImage(m.c, m.px, m.py, m.R, m.R); return false; }); compor(); if (ativas.length) roda = requestAnimationFrame(quadro); }
  function compor() { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(pronta, 0, 0); cx.restore(); ativas.forEach(m => cx.drawImage(m.c, m.px, m.py, m.R, m.R)); }
  function tudo() { W = box.clientWidth; H = box.clientHeight; if (!W) return; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = pronta.width = W * dpr; cv.height = pronta.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.setTransform(dpr, 0, 0, dpr, 0, 0); ativas = []; maos.forEach(m => sopro(m, false)); compor(); }
  cv.addEventListener('click', e => { const b = cv.getBoundingClientRect(), m = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, r: (Math.random() - .5) * .9, f: Math.random() < .5, c: cor, s: 1 + Math.floor(Math.random() * 1e6), e: .8 + Math.random() * .3 }; maos.push(m); while (maos.length > 14) maos.shift(); guarda.por('maos', maos); sopro(m, !RM); if (RM) compor(); });
  const pc = $('#mao-cor'); pc.innerHTML = CORES.map(([n, c], i) => `<button type="button" class="pote" style="--c:${c}" data-i="${i}" aria-pressed="${i === 0}" aria-label="${n}"></button>`).join(''); pc.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { cor = +b.dataset.i; escolhe(pc, b); } });
  $('#mao-limpa').addEventListener('click', () => { maos = []; guarda.por('maos', maos); ativas = []; bx.clearRect(0, 0, W, H); compor(); });
  cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.removeAttribute('aria-hidden'); cv.setAttribute('aria-label', 'Cave wall. Press Enter to blow a hand.');
  cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const b = cv.getBoundingClientRect(); cv.dispatchEvent(new MouseEvent('click', { clientX: b.left + b.width * (.2 + Math.random() * .6), clientY: b.top + b.height * (.15 + Math.random() * .35) })); } });
  let t = 0, lw = 0; const roMao = new ResizeObserver(() => { if (Math.abs(box.clientWidth - lw) < 2) return; lw = box.clientWidth; clearTimeout(t); t = setTimeout(tudo, 80); }); roMao.observe(box); tudo();
});

marcarPlanta();
rota();
}
