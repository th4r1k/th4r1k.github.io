'use strict';
/* broto.js — o sinal de progresso: um broto de samambaia. Fechado em espiral, nada feito; cada passo o desenrola mais. */
const brotos = new Map();
function brotoSVG(f) { /* f de 0 (báculo fechado) a 1 (fronde aberta) → [haste, folhas] num quadro de 40 */
  const k = Math.round(f * 24); if (brotos.has(k)) return brotos.get(k); f = k / 24;
  const haste = mistura(26, 9, f), aberta = 62 * f, p = [[0, 0, -Math.PI / 2 - .1]], P = []; let x = 0, y = 0, a = -Math.PI / 2 - .1; const anda = d => { x += Math.cos(a) * d; y += Math.sin(a) * d; p.push([x, y, a]); }, T_ = haste + aberta;
  for (let i = 0; i < T_; i++) { a += .5 / T_; anda(1); } const nf_ = Math.round(aberta / 7.6); for (let i = 0; i < nf_; i++) { const s = (i + .3) / nf_, [u, v, q] = p[Math.min(p.length - 1, Math.round(haste + s * aberta))], l = 25 * (1 - .8 * s) * mistura(.55, 1, f); for (const m of [-1, 1]) P.push([[u, v], [u + Math.cos(q + m * .98) * l, v + Math.sin(q + m * .98) * l]]); }
  const R0 = 13 * Math.pow(1 - f, .62); if (R0 > 1.2) for (let g = 0, r = R0; g < 4.1 * Math.PI && r > R0 * .16;) { const d = Math.min(1.2, r * .4); a += d / r; g += d / r; r -= d * R0 * .0052 * (13 / R0); anda(d); }
  let b = [1e9, 1e9, -1e9, -1e9]; [...p, ...P.flat()].forEach(([u, v]) => { b = [Math.min(b[0], u), Math.min(b[1], v), Math.max(b[2], u), Math.max(b[3], v)]; }); const e = Math.min(33 / (b[2] - b[0]), 34 / (b[3] - b[1])), ox = 20 - (b[0] + b[2]) / 2 * e, oy = 37 - b[3] * e, X = ([u, v]) => `${(u * e + ox).toFixed(1)} ${(v * e + oy).toFixed(1)}`;
  const r = ['M' + p.filter((_, i) => i % 2 === 0 || i === p.length - 1).map(X).join('L'), P.map(l => 'M' + l.map(X).join('L')).join('')]; brotos.set(k, r); return r;
}
function anel(feitos, total, p = 1, rotulo) {
  const f = feitos / total, [h, l] = brotoSVG(f), on = feitos > 0; return `<svg class="anel${on ? ' on' : ''}${f === 1 ? ' tudo' : ''}" viewBox="0 0 40 40" ${rotulo ? `role="img" aria-label="${esc(rotulo)}"` : 'aria-hidden="true"'}><path d="${l}" class="fo"/><path d="${h}"/></svg>`;
}
/* cada canvas[data-mini] recebe a prancha do capítulo quando aparece: citrina se ainda não foi lida, azul depois */
function minis(r) {
  let im = null, vivo = true; const L = $$('canvas[data-mini]', r), pronto = new Set(); const faz = cv => { if (!im) { pronto.add(cv); return; } const k = Math.min(3, devicePixelRatio || 1), w = Math.round((cv.clientWidth || 52) * k), h = Math.round((cv.clientHeight || 65) * k); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(Ciano.mini(im, +cv.dataset.mini, w, h, cv.dataset.lida === '0' ? Ciano.VIRGEM : 1), 0, 0); };
  Ciano.folhaM().then(i => { if (!vivo) return; im = i; pronto.forEach(faz); }, () => {}); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.dataset.ok) { e.target.dataset.ok = 1; faz(e.target); } }), {rootMargin: '300px'}); L.forEach(c => io.observe(c)); return () => { vivo = false; io.disconnect(); };
}
