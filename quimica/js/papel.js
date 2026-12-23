'use strict';
/* papel.js — figuras que se desenham sozinhas, como as de Friedlieb Runge (Oranienburg, 1855).
   1. o papel: fibras ao acaso decidem por onde a água anda mais depressa; resolver |∇ρ| = 1/F dá, em cada ponto, a que "distância" ele está da gota;
   2. a coluna: o caminho da água é cortado em pratos de mesmo volume (modelo de Craig). A cada passo entra um prato de solução no centro,
      tudo é empurrado um prato para fora, cada substância se reparte entre a água e o papel, e o que reage precipita e fica;
   3. a cor: no claro, cada substância absorve a sua parte da luz branca (Beer-Lambert); no escuro, ela brilha sobre o papel preto. */
const Papel = (() => {
  /* ---------- substâncias: [cor no papel branco, cor no papel preto, retenção k' (nula = fica onde nasceu)] ---------- */
  const S = {
    fe3: ['#fbedcc', '#8d7440', 2.4], fe2: ['#e6f0dc', '#5b6a52', 1.1], cu: ['#a5d6ea', '#3f8fae', 1.5], ni: ['#bfe3bf', '#4c8f5a', 1.2], co: ['#f0aebf', '#b2566f', 1.1], mn: ['#fdf3f1', '#3a3234', .9], pb: ['#ffffff', '#2c2c31', 1.6], ag: ['#ffffff', '#2c2c31', 1.4],
    fcn4: ['#fefbea', '#4a4836', .12], fcn3: ['#f4e06a', '#a5942f', .15], cro4: ['#f8d92f', '#d8b51d', .2], cr2o7: ['#f08a1c', '#e8842a', .25], iod: ['#ffffff', '#2a2a2e', .1], scn: ['#ffffff', '#2a2a2e', .1], nh3: ['#ffffff', '#26262a', .1], dmg: ['#ffffff', '#26262a', .5], oh: ['#ffffff', '#26262a', .2], h: ['#ffffff', '#26262a', .1], tan: ['#ecd9b0', '#7a6640', 1.0],
    cuam: ['#2b3fb4', '#5a6dff', .7], fescn: ['#b0141f', '#ff4a4a', .35],
    /* precipitados */
    prussia: ['#123c8c', '#4d86ff', null], castanho: ['#8c3a26', '#e06a48', null], cromoPb: ['#f6bb00', '#ffd02e', null], cromoAg: ['#a42a1b', '#f0563c', null], iodetoPb: ['#f3c613', '#ffdc3d', null], tinta: ['#231c33', '#a597dd', null], ferrugem: ['#b1601f', '#e9924a', null], hidroxCu: ['#7fc6dc', '#56c3e0', null], malaquita: ['#2f9b7d', '#39cfa5', null], mno2: ['#4a3226', '#b48a6c', null], cromoCu: ['#a4682a', '#d8944c', null], niDmg: ['#d61a55', '#ff4f86', null], prata: ['#6d6a72', '#c9c7d3', null]
  };
  /* reações rápidas: reagente A, reagente B, produto, quanto de A, quanto de B, produto iônico que começa a precipitar */
  const R = [['fe3', 'fcn4', 'prussia', 1.3, 1, .004], ['fe2', 'fcn3', 'prussia', 1.4, 1, .004], ['cu', 'fcn4', 'castanho', 1.6, 1, .006], ['pb', 'cro4', 'cromoPb', 1, 1, .004], ['ag', 'cro4', 'cromoAg', 2, 1, .02], ['pb', 'iod', 'iodetoPb', 1, 2, .03], ['fe3', 'tan', 'tinta', 1, 1, .01], ['fe2', 'tan', 'tinta', 1, 1.4, .05], ['fe3', 'oh', 'ferrugem', 1, 2, .01], ['cu', 'oh', 'hidroxCu', 1, 1.6, .02], ['cu', 'cro4', 'cromoCu', 1, 1, .08], ['mn', 'oh', 'mno2', 1, 1.5, .02], ['mn', 'cro4', 'mno2', 1.2, 1, .06], ['ni', 'dmg', 'niDmg', 1, 1.6, .01], ['cu', 'nh3', 'cuam', 1, 2, .002], ['fe3', 'scn', 'fescn', 1, 1.2, .001]];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const alea = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- 1. o papel ---------- */
  function ruido(n, passo, r) { /* ruído suave de malha "passo" */
    const m = Math.ceil(n / passo) + 3, g = new Float32Array(m * m), o = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1;
    for (let y = 0; y < n; y++) { const v = y / passo, j = v | 0, fy = v - j, sy = fy * fy * (3 - 2 * fy); for (let x = 0; x < n; x++) { const u = x / passo, i = u | 0, fx = u - i, sx = fx * fx * (3 - 2 * fx), k = j * m + i; o[y * n + x] = (g[k] * (1 - sx) + g[k + 1] * sx) * (1 - sy) + (g[k + m] * (1 - sx) + g[k + m + 1] * sx) * sy; } }
    return o;
  }
  function fibras(n, r, dens = 1) {
    const f = new Float32Array(n * n), N = Math.round(n * n / 26 * dens);
    for (let k = 0; k < N; k++) { let x = r() * n, y = r() * n, a = r() * Math.PI * 2, L = 6 + r() * 20, c = (r() - .5) * .09, w = .35 + r() * .65; for (let i = 0; i < L; i++) { const X = x | 0, Y = y | 0; if (X >= 0 && Y >= 0 && X < n - 1 && Y < n - 1) { const fx = x - X, fy = y - Y, p = Y * n + X; f[p] += w * (1 - fx) * (1 - fy); f[p + 1] += w * fx * (1 - fy); f[p + n] += w * (1 - fx) * fy; f[p + n + 1] += w * fx * fy; } x += Math.cos(a); y += Math.sin(a); a += c; } }
    let m = 0; for (let i = 0; i < f.length; i++) m += f[i]; m /= f.length; for (let i = 0; i < f.length; i++) f[i] = f[i] / m - 1; return f;
  }
  /* folha n×n com a gota em (cx, cy): ρ em unidades de pixel, e a trama que clareia ou escurece a tinta */
  const folhas = new Map();
  function folha(n, sem = 1, cx = .5, cy = .5, petalas = 1) {
    const k = [n, sem, cx.toFixed(3), cy.toFixed(3), petalas].join(); if (folhas.has(k)) return folhas.get(k);
    const r = alea(sem * 7919 + 13), fib = fibras(n, r), g1 = ruido(n, n / 3.1, r), g2 = ruido(n, n / 9, r), g3 = ruido(n, n / 26, r), g4 = ruido(n, Math.max(2, n / 80), r), P = new Float32Array(n * n), T = new Float32Array(n * n).fill(1e9);
    for (let i = 0; i < P.length; i++) P[i] = 1 / Math.max(.3, 1 + petalas * (.13 * g1[i] + .2 * g2[i] + .24 * g3[i]) + .22 * g4[i] + .13 * Math.min(2, fib[i]));
    const X0 = Math.round(cx * (n - 1)), Y0 = Math.round(cy * (n - 1)); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const a = X0 + x, b = Y0 + y; if (a >= 0 && b >= 0 && a < n && b < n) T[b * n + a] = Math.hypot(x, y); }
    /* varredura rápida: quatro direções, três voltas */
    const at = (x, y) => { const i = y * n + x, a = Math.min(x ? T[i - 1] : 1e9, x < n - 1 ? T[i + 1] : 1e9), b = Math.min(y ? T[i - n] : 1e9, y < n - 1 ? T[i + n] : 1e9), f = P[i], d = Math.abs(a - b), t = d >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - d * d)) / 2; if (t < T[i]) T[i] = t; };
    for (let v = 0; v < 3; v++) { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) at(x, y); for (let y = 0; y < n; y++) for (let x = n - 1; x >= 0; x--) at(x, y); for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) at(x, y); for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) at(x, y); }
    /* escala: em média, ρ é a distância de verdade */
    let a = 0, b = 0; for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) { const d = Math.hypot(x - X0, y - Y0); if (d > n * .1 && d < n * .45) { a += d; b += T[y * n + x]; } } const e = a / b;
    /* franjas: fios finos que saem do centro puxam a borda dos anéis */
    { const A = 512, B = 24, h = new Float32Array(A * B), h2 = new Float32Array(A * B); for (let i = 0; i < h.length; i++) { h[i] = r() * 2 - 1; h2[i] = r() * 2 - 1; }
      const pega = (m, na, u, v) => { const i = u | 0, j = v | 0, fu = u - i, fv = v - j, a = i % na, b = (i + 1) % na, c0 = Math.min(j, B - 1) * A, c1 = Math.min(j + 1, B - 1) * A; return (m[c0 + a] * (1 - fu) + m[c0 + b] * fu) * (1 - fv) + (m[c1 + a] * (1 - fu) + m[c1 + b] * fu) * fv; };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, t = T[i] * e / n, u = (Math.atan2(y - Y0, x - X0) / (Math.PI * 2) + 1) % 1, f1 = pega(h, 460, u * 460, t * 26), f2 = pega(h2, 130, u * 130, t * 14); T[i] *= 1 + Math.min(1, t * 9) * (.013 * f1 + .03 * f2 * Math.abs(f2) * 1.5); } }
    const tr = new Uint8Array(n * n); for (let i = 0; i < T.length; i++) { T[i] *= e; tr[i] = Math.max(0, Math.min(255, 226 + 26 * fib[i] + 14 * g4[i])); }
    const o = {n, T, tr, cx, cy}; if (folhas.size > 14) folhas.delete(folhas.keys().next().value); folhas.set(k, o); return o;
  }

  /* ---------- 2. a coluna ----------
     receita: {imp: {fe3: .5}, gotas: [[{fcn4: .8}, volume 0…1], …], ev: evaporação, corantes: {nome: ['#cor', '#luz', k']}} */
  class Coluna {
    constructor(rec, M = 520) {
      this.M = M; this.rec = rec; this.sub = {...S, ...(rec.corantes || {})}; const usa = new Set(Object.keys(rec.imp || {})); rec.gotas.forEach(g => Object.keys(g[0]).forEach(k => usa.add(k)));
      this.R = R.concat(rec.reacoes || []).filter(() => true); for (let v = 0; v < 3; v++) this.R.forEach(q => { if (usa.has(q[0]) && usa.has(q[1])) usa.add(q[2]); }); this.R = this.R.filter(q => usa.has(q[0]) && usa.has(q[1])); if (usa.has('fe3') && rec.enferruja !== 0) usa.add('ferrugem');
      this.nomes = [...usa]; this.I = Object.fromEntries(this.nomes.map((k, i) => [k, i])); this.c = this.nomes.map(() => new Float64Array(M + 1)); this.k = this.nomes.map(k => this.sub[k][2]); this.seco = this.nomes.map(k => (rec.imp || {})[k] || 0);
      this.fx = this.nomes.map(() => new Float64Array(M + 1)); this.cauda = rec.cauda || 0; this.W = 0; this.passo = 0; this.gota = 0; this.dentro = 0; this.ev = rec.ev == null ? .85 : rec.ev; this.total = rec.gotas.reduce((s, g) => s + Math.round(g[1] * M), 0); this.cc = this.nomes.map(k => hex(this.sub[k][0]).map(v => -Math.log(Math.max(v, 3) / 255))); this.ll = this.nomes.map(k => hex(this.sub[k][1]).map(v => v / 255)); this.pesoL = this.nomes.map((k, i) => { const a = this.cc[i]; return Math.max(...a) < .12 ? .12 : 1; });
    }
    get fim() { return this.passo >= this.total; }
    /* um passo: entra um prato de solução */
    anda() {
      if (this.fim) return false; const {M, c, k, ev} = this, N = c.length; let g = this.rec.gotas[this.gota]; while (this.dentro >= Math.round(g[1] * M)) { this.gota++; this.dentro = 0; g = this.rec.gotas[this.gota]; } this.dentro++; this.passo++;
      /* a frente avança; o sal seco do papel dissolve quando a água chega */
      const qf = Math.max(0, 1 - ev * this.W / M), w0 = Math.floor(this.W); this.W = Math.min(M - 1, this.W + qf); const w = Math.floor(this.W); for (let i = w0; i < w; i++) for (let s = 0; s < N; s++) c[s][i] += this.seco[s]; if (!this.inic) { this.inic = 1; }
      for (let s = 0; s < N; s++) {
        const a = c[s], K = k[s]; if (K === null) continue; const mov = 1 / (1 + K); let ent = g[0][this.nomes[s]] || 0;
        for (let i = 0; i <= w; i++) { const q = Math.max(0, 1 - ev * i / M), sai = i < w || qf > 0 && i < M - 1 ? a[i] * mov * q : 0; a[i] += ent - sai; ent = sai; } if (this.cauda && a.length) { const fx = this.fx[s], t = this.cauda; for (let i = 0; i <= w; i++) { const x = a[i] * t; a[i] -= x; fx[i] += x; } } /* cauda: um pouco agarra na fibra e fica pelo caminho */ /* o que não sai da última casa se acumula: é a orla escura das manchas */
      }
      for (const [A, B, P, na, nb, ks] of this.R) {
        const a = c[this.I[A]], b = c[this.I[B]], p = c[this.I[P]]; for (let i = 0; i <= w; i++) if (a[i] > 1e-5 && b[i] > 1e-5) { const viz = p[i] + (i ? p[i - 1] : 0) + (p[i + 1] || 0), lim_ = viz > .02 ? ks * .12 : ks; if (a[i] * b[i] > lim_) { const x = Math.min(a[i] / na, b[i] / nb) * .42; a[i] -= x * na; b[i] -= x * nb; p[i] += x; } }
      }
      if (this.I.ferrugem !== undefined && this.I.fe3 !== undefined) { const a = c[this.I.fe3], p = c[this.I.ferrugem], z = this.I.prussia === undefined ? null : c[this.I.prussia]; for (let i = 0; i <= w; i++) if (!z || z[i] < .03) { const x = a[i] * .0011; a[i] -= x; p[i] += x; } }
      return true;
    }
    ate(f) { const n = Math.round(this.total * Math.min(1, f)); while (this.passo < n && this.anda()); return this; }
    /* tabela de cores: um RGBA (sem multiplicar) por prato */
    cores(escuro) {
      const {M, c, cc, ll, pesoL} = this, o = this.lut || (this.lut = new Float32Array((M + 2) * 4)), N = c.length, w = Math.floor(this.W), um = 1.15;
      for (let i = 0; i <= M; i++) {
        if (i > w) { o[i * 4 + 3] = 0; o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = escuro ? .5 : 1; continue; } let r = 0, g = 0, b = 0, t = 0;
        if (!escuro) { for (let s = 0; s < N; s++) { const q = 1.12 * (1 - Math.exp(-(c[s][i] + this.fx[s][i]) * 1.5)), a = cc[s]; r += q * a[0]; g += q * a[1]; b += q * a[2]; } r = Math.exp(-r); g = Math.exp(-g); b = Math.exp(-b); const al = 1 - Math.min(r, g, b) || 1e-6, m = 1 - al; o[i * 4] = (r - m) / al; o[i * 4 + 1] = (g - m) / al; o[i * 4 + 2] = (b - m) / al; o[i * 4 + 3] = al; }
        else { for (let s = 0; s < N; s++) { const q = (c[s][i] + this.fx[s][i]) * um * 1.9 * pesoL[s], a = ll[s]; r += q * a[0]; g += q * a[1]; b += q * a[2]; t += q; } if (t < 1e-6) { o[i * 4 + 3] = 0; continue; } o[i * 4] = r / t; o[i * 4 + 1] = g / t; o[i * 4 + 2] = b / t; o[i * 4 + 3] = 1 - Math.exp(-t); }
      }
      /* linha d'água: a borda do papel molhado aparece de leve */
      if (w > 2) for (let j = 0; j < 3; j++) { const i = w - j, a = .1 - j * .03; if (o[i * 4 + 3] < a) { o[i * 4 + 3] = a; if (!escuro) { o[i * 4] = o[i * 4 + 1] = .45; o[i * 4 + 2] = .5; } } }
      return o;
    }
  }

  /* ---------- 3. a pintura ----------
     raio: fração do lado em que cabe a coluna inteira */
  function pinta(img, f, col, escuro, raio = .47) {
    const {T, tr, n} = f, L = col.cores(escuro), M = col.M, R2 = (raio * n) ** 2, D = img.data, w = col.W;
    for (let i = 0, j = 0; i < T.length; i++, j += 4) {
      const u = T[i] * T[i] / R2 * M; if (u >= w + 1 || u >= M) { D[j + 3] = 0; continue; } const k = u | 0, t = u - k, a = k * 4, b = a + 4, A = L[a + 3], B = u + 1 > w + 1 ? 0 : L[b + 3], al = A + (B - A) * t; if (al < .004) { D[j + 3] = 0; continue; }
      const wa = A * (1 - t) / al, wb = B * t / al; D[j] = 255 * (L[a] * wa + L[b] * wb); D[j + 1] = 255 * (L[a + 1] * wa + L[b + 1] * wb); D[j + 2] = 255 * (L[a + 2] * wa + L[b + 2] * wb); D[j + 3] = al * tr[i];
    }
    return img;
  }
  return {S, R, folha, Coluna, pinta, alea, ruido, fibras, hex};
})();
if (typeof module !== 'undefined') module.exports = Papel;
