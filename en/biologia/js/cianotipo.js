'use strict';
/* cianotipo.js — as pranchas. Cada ser vivo foi crescido por código e guardado como mapa de sombra (img/pr/NN.webp):
   branco onde o sol passa, preto onde o corpo tapa. Aqui o papel recebe a emulsão a pincel e revela:
   seco ele é citrino; no sol fica bronze; na água vira azul da Prússia. É o processo de Herschel (1842) que Anna Atkins usou em 1843. */
const Ciano = (() => {
  const PAP = [251, 253, 254], K = [3.3, 1.75, .98], CIT = [208, 212, 88], BRZ = [104, 118, 112]; /* papel, absorção do azul da Prússia, emulsão seca, emulsão exposta */
  /* ruído de uma dimensão, suave, com semente */
  const ruido = (s, n) => { const r = semente(s), v = Float32Array.from({length: n + 2}, () => r()); return x => { x = Math.abs(x) % n; const i = x | 0, f = x - i, u = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * u; }; };
  /* cor de cada sombra (0 tapado … 255 sol) no estágio s: 0 seco · ,55 exposto · 1 lavado e azul */
  const guarda = new Map();
  function lut(s) {
    const k = Math.round(s * 250); let L = guarda.get(k); if (L) return L; L = new Uint32Array(256); const e = Math.min(1, s / .55), w = Math.max(0, (s - .55) / .45), m = w * w * (3 - 2 * w), esc_ = .5 + .55 * w;
    for (let i = 0; i < 256; i++) { const T = i / 255, d = 1 - Math.exp(-2.6 * T * e * 1.25), D = 1.05 * Math.pow(T, 1.22) * esc_; let c = 0xff000000; for (let j = 0; j < 3; j++) { const seco = CIT[j] + (BRZ[j] - CIT[j]) * d, azul = PAP[j] * Math.exp(-K[j] * D); c |= Math.max(0, Math.min(255, seco + (azul - seco) * m)) << 8 * j; } L[i] = c >>> 0; }
    if (guarda.size > 260) guarda.clear(); guarda.set(k, L); return L;
  }
  /* emulsão passada a pincel: devolve a cobertura (alfa) e quanto de sal ficou em cada ponto */
  function pincel(w, h, s, o = {}) {
    const A = new Uint8ClampedArray(w * h), C = new Uint8ClampedArray(w * h), m = (o.m ?? .04) * w, r = semente(s * 7 + 3), F = ruido(s + 1, 97), G = ruido(s + 2, 89), B1 = ruido(s + 3, 911), B2 = ruido(s + 4, 907), T1 = ruido(s + 5, 71), T2 = ruido(s + 6, 73), E = ruido(s + 8, 613), V = ruido(s + 9, 61), fx = Math.max(.6, w / 420), L = o.l ?? 'tblr'; let g_ = s * 48271 % 2147483646 + 1; const tem = k => L.includes(k);
    const px = 9 / w, topo = new Float32Array(w), pe = new Float32Array(w), kk = h / w * 8; for (let x = 0; x < w; x++) { topo[x] = tem('t') ? m * (.2 + .95 * T1(x * px * .8) + .16 * B1(x / fx / 9) + .05 * B1(x / fx)) : -99; pe[x] = tem('b') ? h - m * (.2 + 1.05 * T2(x * px * .7) + .18 * B2(x / fx / 9) + .05 * B2(x / fx)) : h + 99; }
    for (let y = 0; y < h; y++) {
      const v = y / h * kk, b1 = B1(y / fx / 3.4), b2 = B2(y / fx / 3.4 + 400), l = tem('l') ? m * (.12 + 1.0 * F(v) + .3 * b1 + .07 * B1(y / fx)) : -99, z = tem('r') ? w - m * (.12 + 1.0 * G(v + 31) + .3 * b2 + .07 * B2(y / fx)) : w + 99, q1 = m * (.25 + 1.5 * b1 * b1), q2 = m * (.25 + 1.7 * b2 * b2), seco1 = .9 * E(y / fx / 1.9) ** 3, seco2 = .9 * E(y / fx / 1.9 + 300) ** 3, fita = .955 + .05 * E(y / fx / 7 + 90);
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (x < l || x > z || y < topo[x] || y > pe[x]) { A[i] = 0; continue; } const e = Math.min(x - l, z - x, y - topo[x], pe[x] - y); let a = Math.min(1, e / fx / 1.1);
        a *= 1 - seco1 * Math.exp(-(x - l) / q1) - seco2 * Math.exp(-(z - x) / q2); A[i] = 255 * a; g_ = g_ * 16807 % 2147483647; C[i] = 255 * Math.min(1, fita * (.95 + .07 * V(x * px + v * 2)) * (.78 + .22 * Math.min(1, e / (m * 1.3))) * (.975 + .04 * (g_ / 2147483647)));
      }
    } return {A, C};
  }
  const imgs = {}; const traz_ = u => imgs[u] || (imgs[u] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(new Error(u)); }; i.src = u; }));
  const url = n => `/biologia/img/pr/${String(n).padStart(2, '0')}.webp`;
  /* mapa de sombra recortado para encher w×h (cy: que altura da figura fica no centro) */
  function sombra(im, w, h, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', {willReadFrequently: true}), sx = o.sx || 0, sy = o.sy || 0, sw = o.sw || im.naturalWidth, sh = o.sh || im.naturalHeight, k = Math.max(w / sw, h / sh) * (o.z || 1), rw = w / k, rh = h / k; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx + (sw - rw) / 2, sy + (sh - rh) * (o.cy ?? .5), rw, rh, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, t = new Uint8ClampedArray(w * h); for (let i = 0; i < t.length; i++) t[i] = d[i * 4]; return t; }
  /* pinta uma prancha num canvas; devolve {estagio(s), fim()} */
  function placa(cv, n, o = {}) {
    let vivo = true, T = null, P = null, W = 0, H = 0, g = null, D = null, s = o.anima ? 0 : o.s ?? 1, raf = 0, im = null; const c = cv.getContext('2d');
    const pinta = v => { s = v; if (!T) return; const L = lut(v), d = D, A = P.A; for (let i = 0; i < d.length; i++) d[i] = L[T[i]] & 0xffffff | A[i] << 24; c.putImageData(g, 0, 0); };
    const monta = () => { const w0 = cv.clientWidth, h0 = cv.clientHeight; if (!im || !w0 || !h0) return; const k = Math.min(o.dpr || 2, devicePixelRatio || 1, (o.max || 1000) / w0), w = Math.round(w0 * k), h = Math.round(h0 * k); if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h; T = sombra(im, w, h, o); P = pincel(w, h, n * 13 + (o.semente || 5), o); for (let i = 0; i < T.length; i++) T[i] = T[i] * P.C[i] / 255; g = c.createImageData(w, h); D = new Uint32Array(g.data.buffer); pinta(s); };
    const ro = new ResizeObserver(() => { if (vivo) monta(); }); ro.observe(cv);
    traz_(o.url || url(n)).then(i => { if (!vivo) return; im = i; monta(); if (o.anima && !calmo) { const t0 = performance.now(), dur = o.anima * 1000, f = t => { if (!vivo) return; const x = Math.min(1, (t - t0) / dur); pinta(x < .5 ? .55 * (1 - (1 - x * 2) ** 1.6) : .55 + .45 * (x * 2 - 1)); if (x < 1) raf = requestAnimationFrame(f); else if (o.pronto) o.pronto(); }; raf = requestAnimationFrame(f); } else { pinta(o.anima ? 1 : s); if (o.pronto) o.pronto(); } }, () => {});
    return {estagio: pinta, revela(dur = 2.6) { const de = s, t0 = performance.now(), f = t => { if (!vivo) return; const x = Math.min(1, (t - t0) / dur / 1000); pinta(de + (1 - de) * x); if (x < 1) raf = requestAnimationFrame(f); }; cancelAnimationFrame(raf); if (calmo) pinta(1); else raf = requestAnimationFrame(f); }, fim() { vivo = false; ro.disconnect(); cancelAnimationFrame(raf); }};
  }
  /* miniaturas: todas numa folha só, 8 por 8 */
  const TW = 144, TH = 180, folhaM = () => traz_('/biologia/img/pr/mini.webp'), feitas = new Map(), VIRGEM = .2; /* papel ainda não revelado */
  function mini(im, n, w, h, s) { const k = n + ':' + w + ':' + h + ':' + s; let q = feitas.get(k); if (q) return q; q = document.createElement('canvas'); q.width = w; q.height = h; const c = q.getContext('2d'), T = sombra(im, w, h, {sx: (n - 1) % 8 * TW, sy: ((n - 1) / 8 | 0) * TH, sw: TW, sh: TH}), P = pincel(w, h, n * 13 + 5, {m: .07}), g = c.createImageData(w, h), D = new Uint32Array(g.data.buffer), L = lut(s); for (let i = 0; i < D.length; i++) D[i] = L[T[i] * P.C[i] / 255 | 0] & 0xffffff | P.A[i] << 24; c.putImageData(g, 0, 0); if (feitas.size > 400) feitas.clear(); feitas.set(k, q); return q; }
  return {placa, lut, pincel, folhaM, mini, VIRGEM, CIT, PAP, sombra, traz: traz_, url};
})();
