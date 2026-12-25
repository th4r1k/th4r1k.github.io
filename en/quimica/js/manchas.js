'use strict';
/* manchas.js — as figuras de papel pela página: mancha de capítulo que cresce, miniaturas, e os anéis que mostram progresso. */
/* contorno ondulado e fechado de raio médio r, em volta de (cx, cy) */
function onda(cx, cy, r, s, amp = .05) { const R = semente(s * 7717 + 5), f = [2, 3, 5, 8, 13].map((k, i) => [k, R() * TAU, amp * (1 - i * .14) * (.5 + R())]), n = 44, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (1 + f.reduce((t, [k, d, m]) => t + m * Math.sin(k * a + d), 0) * .6); p.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); } return 'M' + p.map((v, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], c = p[(i + 2) % n], x = k => k.toFixed(2); return (i ? '' : `${x(v[0])} ${x(v[1])}`) + `C${x(v[0] + (b[0] - a[0]) / 6)} ${x(v[1] + (b[1] - a[1]) / 6)} ${x(b[0] - (c[0] - v[0]) / 6)} ${x(b[1] - (c[1] - v[1]) / 6)} ${x(b[0])} ${x(b[1])}`; }).join('') + 'Z'; }
const TINTAS = {1: ['#123c8c', '#5ba3e6', '#d98438'], 2: ['#b5164f', '#f08fb4', '#f0b429'], 3: ['#0f7a61', '#7fd0b0', '#d9c21c'], 4: ['#c9301a', '#f29a4a', '#7a2f92'], 5: ['#e2a900', '#f7d95a', '#c9301a'], 6: ['#66308f', '#c48ae0', '#e0609a'], 7: ['#9a4d14', '#e0a060', '#3b8f4d'], 8: ['#0a6787', '#62c0dc', '#e2a900']};
/* feitos de total: cada passo pinta um anel, de dentro para fora; o que falta é só marca d'água */
function anel(feitos, total, p = 1, rotulo) {
  const T = TINTAS[p], o = []; for (let i = total; i >= 1; i--) { const r = 18.5 * Math.pow(i / total, .72), on = i <= feitos, d = onda(20, 20, r, p * 10 + i, .055); o.push(on ? `<path d="${d}" fill="${T[(total === 1 ? 0 : (total - i) % 3)]}"/>` : `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity=".38" stroke-width="1.3"/>`); }
  return `<svg class="anel" viewBox="0 0 40 40" ${rotulo ? `role="img" aria-label="${esc(rotulo)}"` : 'aria-hidden="true"'}>${o.join('')}</svg>`;
}

/* ---------- mancha de verdade, simulada ----------
   o: {rec, sem, pet, n resolução, raio, anima (segundos ou 0), marca: só a marca d'água} */
class Mancha {
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.x = cv.getContext('2d'); const n = o.n || 380; this.n = n; this.b = document.createElement('canvas'); this.b.width = this.b.height = n; this.bx = this.b.getContext('2d'); this.img = this.bx.createImageData(n, n); this.vivo = true; this.pede = 0;
    this.f = null; this.col = new Papel.Coluna(o.rec, o.M || 460); this.ro = new ResizeObserver(() => this.mede()); this.ro.observe(cv.parentElement || cv); this.tm = () => { if (this.f) { Papel.pinta(this.img, this.f, this.col, escuro(), this.o.raio); this.bx.putImageData(this.img, 0, 0); this.poe(); } }; aoTema.add(this.tm);
    const anda = o.anima && !calmo; setTimeout(() => { if (!this.vivo) return; this.f = Papel.folha(n, o.sem || 1, .5, .5, o.pet || 1); if (!anda) { this.col.ate(1); this.tm(); } else { this.t0 = performance.now(); this.quadro(); } }, 30);
  }
  mede() { const r = this.cv.getBoundingClientRect(), k = Math.min(2.5, devicePixelRatio || 1), w = Math.round(r.width * k); if (!w || w === this.cv.width) return; this.cv.width = this.cv.height = w; this.poe(); }
  poe() { const {x, cv, b} = this; if (!cv.width || !this.f) return; x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, cv.width, cv.height); }
  quadro() {
    this.pede = 0; if (!this.vivo) return; const t = (performance.now() - this.t0) / 1000 / this.o.anima, f = Math.min(1, 1 - Math.pow(1 - Math.min(1, t), 1.7)); this.col.ate(f); this.tm(); if (t < 1) this.pede = requestAnimationFrame(() => this.quadro()); else if (this.o.fim) this.o.fim();
  }
  refaz(rec, sem) { if (rec) { this.o.rec = rec; this.o.sem = sem; this.f = Papel.folha(this.n, sem, .5, .5, this.o.pet || 1); } this.col = new Papel.Coluna(this.o.rec, this.o.M || 460); this.t0 = performance.now(); if (calmo) { this.col.ate(1); this.tm(); } else if (!this.pede) this.quadro(); }
  fim() { this.vivo = false; cancelAnimationFrame(this.pede); this.ro.disconnect(); aoTema.delete(this.tm); }
}
const manchaCap = (cv, id, o = {}) => { const P = PIGMENTOS[id]; return new Mancha(cv, {rec: P.rec, sem: P.sem, pet: P.pet, ...o}); };

/* miniaturas: poucas folhas de papel servem para todas, giradas; guardadas por tema */
const mini = {
  g: new Map(),
  faz(id, e) { const k = id + (e ? 'e' : 'c'); if (this.g.has(k)) return this.g.get(k); const P = PIGMENTOS[id], n = 132, f = Papel.folha(n, 400 + P.sem % 9, .5, .5, P.pet), c = new Papel.Coluna(P.rec, 230); c.ate(1); const b = document.createElement('canvas'); b.width = b.height = n; const x = b.getContext('2d'), im = x.createImageData(n, n); Papel.pinta(im, f, c, e, .485); x.putImageData(im, 0, 0); this.g.set(k, b); return b; },
  /* desenha em (x, y) com lado l; lida: com tinta; não lida: marca d'água */
  poe(c, id, x, y, l, lida = true) { const P = PIGMENTOS[id], b = this.faz(id, escuro()), g = c.globalAlpha; c.save(); c.translate(x + l / 2, y + l / 2); c.rotate(P.sem * 1.3); c.globalAlpha = g * (lida ? 1 : PAL.e ? .2 : .15); if (!lida) c.filter = 'grayscale(1)'; c.drawImage(b, -l / 2, -l / 2, l, l); c.restore(); }
};
/* cada canvas[data-mini] é pintado quando aparece */
function minis(r) {
  const faz = cv => { const k = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth || 52; cv.width = cv.height = w * k; const c = cv.getContext('2d'); mini.poe(c, cv.dataset.mini, 0, 0, w * k, cv.dataset.lida !== '0'); };
  const L = $$('canvas[data-mini]', r), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.dataset.ok) { e.target.dataset.ok = 1; faz(e.target); } }), {rootMargin: '300px'}); L.forEach(c => io.observe(c)); const tm = () => L.forEach(c => c.dataset.ok && faz(c)); aoTema.add(tm); return () => { io.disconnect(); aoTema.delete(tm); };
}
