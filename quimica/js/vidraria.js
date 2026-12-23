'use strict';
/* vidraria.js — vidros de laboratório em traço de tinta, com líquido na cor de verdade, chama, bolhas e gotas.
   Cada vidro é um perfil: meia-largura em função da altura (0 no fundo, 1 na boca), em unidades da altura. */
const PERFIL = {
  bequer: y => .37 - .05 * Math.max(0, 1 - y / .05) ** 2, copo: y => .24 + .055 * y - .03 * Math.max(0, 1 - y / .04) ** 2,
  erlen: y => y < .04 ? .36 + .03 * Math.sin(y / .04 * Math.PI / 2) : y < .7 ? mistura(.39, .125, (y - .04) / .66) : y < .95 ? .125 : .125 + .025 * (y - .95) / .05,
  tubo: y => y < .11 ? Math.sqrt(Math.max(0, .11 ** 2 - (.11 - y) ** 2)) : y > .97 ? .122 : .11, tubog: y => y < .16 ? Math.sqrt(Math.max(0, .16 ** 2 - (.16 - y) ** 2)) : .16,
  balao: y => y < .57 ? Math.max(y > .4 ? .075 : 0, Math.sqrt(Math.max(0, .3 ** 2 - (.3 - y) ** 2))) : y > .97 ? .095 : .075, balaov: y => y < .02 ? .13 + y * 2 : y < .47 ? Math.max(.045, Math.sqrt(Math.max(0, .24 ** 2 - (.235 - y) ** 2))) : y > .97 ? .06 : .045,
  proveta: () => .1, bureta: () => .028, cubeta: () => .26, funil: y => y < .16 ? .022 : y < .8 ? .022 + .24 * Math.sin((y - .16) / .64 * Math.PI) ** .8 * (.62 + .5 * (y - .16) / .64) : .05, placa: () => 1.6
};
class Vidro {
  /* x centro, y fundo, h altura, tudo em pontos da tela */
  constructor(tipo, x, y, h, o = {}) { this.t = tipo; this.f = PERFIL[tipo]; this.x = x; this.y = y; this.h = h; this.o = o; const N = this.N = 80; this.V = [0]; for (let i = 0; i < N; i++) { const r = this.f((i + .5) / N); this.V.push(this.V[i] + r * r / N); } }
  r(y) { return this.f(lim(y, 0, 1)) * this.h; } /* meia-largura na altura y */
  /* volume (fração do cheio até a boca) → altura do líquido */
  nivel(v) { const t = lim(v, 0, 1) * this.V[this.N]; let i = 0; while (i < this.N && this.V[i + 1] < t) i++; return (i + (t - this.V[i]) / ((this.V[i + 1] - this.V[i]) || 1)) / this.N; }
  py(y) { return this.y - y * this.h; }
  contorno(c, a, b) { const n = Math.max(6, Math.ceil((b - a) * 60)); c.beginPath(); for (let i = 0; i <= n; i++) { const y = a + (b - a) * i / n; c[i ? 'lineTo' : 'moveTo'](this.x - this.r(y), this.py(y)); } for (let i = n; i >= 0; i--) { const y = a + (b - a) * i / n; c.lineTo(this.x + this.r(y), this.py(y)); } c.closePath(); }
  /* camadas: [{v volume até o topo da camada, cor, a opacidade}], de baixo para cima */
  liquido(c, camadas) {
    let a = 0; for (const k of camadas) { const b = this.nivel(k.v); if (b <= a + .002) continue; const q = Array.isArray(k.cor) ? k.cor : rgbDe(k.cor), op = k.a == null ? .8 : k.a; this.contorno(c, a, b); c.fillStyle = cor(q, op); c.fill(); const r = this.r(b), y = this.py(b); if (r > 2) { c.beginPath(); c.ellipse(this.x, y, r, Math.max(1.2, r * .13), 0, 0, TAU); c.fillStyle = cor(mesc(q, PAL.e ? [255, 255, 255] : [255, 255, 255], .28), Math.min(1, op + .12)); c.fill(); } a = b; } return a;
  }
  vidro(c, o = {}) {
    const {x, y, h} = this, w = o.w || 1.9, t = o.cor || PAL.tinta; this.contorno(c, 0, 1); c.fillStyle = PAL.vidro; c.fill(); c.strokeStyle = t; c.lineWidth = w; c.lineCap = 'round'; const lado = s => { c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; c[i ? 'lineTo' : 'moveTo'](x + s * this.r(q), this.py(q)); } c.stroke(); }; lado(-1); lado(1); c.beginPath(); c.moveTo(x - this.r(0), y); c.lineTo(x + this.r(0), y); c.stroke();
    const rb = this.r(1); c.beginPath(); c.ellipse(x, y - h, rb, Math.max(1.5, rb * .13), 0, 0, TAU); c.lineWidth = w * .8; c.stroke(); if (this.t === 'proveta') { c.beginPath(); c.ellipse(x, y + 3, h * .16, h * .022, 0, 0, TAU); c.fillStyle = PAL.papel; c.fill(); c.stroke(); }
    /* reflexo */ const a = .16, b = this.t === 'erlen' ? .6 : this.t === 'balao' ? .5 : .86; c.beginPath(); for (let i = 0; i <= 20; i++) { const q = a + (b - a) * i / 20; c[i ? 'lineTo' : 'moveTo'](x - this.r(q) * .74, this.py(q)); } c.strokeStyle = PAL.brilho; c.lineWidth = Math.max(2, h * .016); c.stroke();
    if (o.escala) for (let i = 1; i < o.escala; i++) { const q = this.nivel(i / o.escala * (o.cheio || 1)), r = this.r(q); reta(c, x + r, this.py(q), x + r - (i % 5 ? r * .22 : r * .4), this.py(q), PAL.cinza, 1.1); }
  }
  /* ponto ao acaso dentro do líquido */
  dentro(b, R = Math.random) { const y = R() * b; return [this.x + (R() * 2 - 1) * this.r(y) * .9, this.py(y)]; }
}
/* bolhas que sobem num vidro: nasce(n), anda(dt), pinta(c) */
class Bolhas {
  constructor(V) { this.V = V; this.l = []; } nasce(n, b, o = {}) { for (let i = 0; i < n; i++) { const y = (o.y0 == null ? 0 : o.y0) + Math.random() * (o.dy == null ? .06 : o.dy), r = this.V.r(Math.max(y, .02)), x = o.x == null ? this.V.x + (Math.random() * 2 - 1) * r * .85 : o.x + (Math.random() - .5) * (o.dx || 6); this.l.push({x, y, r: (o.r || 2.2) * (.5 + Math.random()), f: Math.random() * TAU, v: .5 + Math.random() * .5}); } if (this.l.length > 500) this.l.splice(0, this.l.length - 500); }
  anda(dt, b) { for (const q of this.l) { q.y += dt * q.v * (.35 + q.r * .06); q.f += dt * 9; q.x += Math.sin(q.f) * 12 * dt; q.r += dt * .5; const R = this.V.r(q.y) - q.r; q.x = lim(q.x, this.V.x - R, this.V.x + R); } this.l = this.l.filter(q => q.y < b); }
  pinta(c, k) { for (const q of this.l) roda(c, q.x, this.V.py(q.y), q.r, cor(k || [255, 255, 255], PAL.e ? .16 : .55), cor(k || (PAL.e ? [220, 230, 250] : [70, 90, 130]), .55), 1); }
}
/* chama de bico de gás: cor da borda; t anima; f força 0…1 */
function chama(c, x, y, h, t, k, f = 1) {
  const o = (w, hh, cor_, a) => { const s = Math.sin(t * 11) * 2 * f, s2 = Math.sin(t * 17 + 1) * 1.6 * f; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.25, y - hh * .42, x - w * .35 + s, y - hh * .72, x + s2, y - hh); c.bezierCurveTo(x + w * .35 + s, y - hh * .72, x + w * 1.25, y - hh * .42, x + w, y); c.closePath(); const g = c.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, cor(cor_, a * .35)); g.addColorStop(.45, cor(cor_, a)); g.addColorStop(1, cor(cor_, 0)); c.fillStyle = g; c.fill(); };
  h *= .35 + .65 * f; const g = c.createRadialGradient(x, y - h * .45, 0, x, y - h * .45, h * .8); g.addColorStop(0, cor(k, (PAL.e ? .3 : .16) * f)); g.addColorStop(1, cor(k, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * .45, h * .8, 0, TAU); c.fill(); o(h * .17, h, k, .85); o(h * .11, h * .72, mesc(k, [255, 255, 255], .35), .8); o(h * .085, h * .4, [70, 130, 255], .85);
}
function bico(c, x, y, h, w = 1.9) { c.fillStyle = PAL.papel; c.strokeStyle = PAL.tinta; c.lineWidth = w; caixaR(c, x - h * .09, y - h, h * .18, h * .86, 2); c.fill(); c.stroke(); caixaR(c, x - h * .13, y - h * .42, h * .26, h * .16, 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - h * .34, y); c.lineTo(x - h * .16, y - h * .14); c.lineTo(x + h * .16, y - h * .14); c.lineTo(x + h * .34, y); c.closePath(); c.fill(); c.stroke(); }
/* termômetro: T entre a e b */
function termometro(c, x, y, h, T, a, b, k = '#d2361e') { const w = 5; c.fillStyle = PAL.papel; c.strokeStyle = PAL.tinta; c.lineWidth = 1.6; caixaR(c, x - w, y - h, w * 2, h, w); c.fill(); c.stroke(); roda(c, x, y, 9, k, PAL.tinta, 1.6); const q = lim((T - a) / (b - a), 0, 1) * (h - 18); reta(c, x, y - 6, x, y - 9 - q, k, 4.4); for (let i = 1; i < 6; i++) reta(c, x + w, y - 10 - (h - 20) * i / 6, x + w + 4, y - 10 - (h - 20) * i / 6, PAL.cinza, 1.1); }
const gota = (c, x, y, r, k, a = 1) => { c.beginPath(); c.moveTo(x, y - r * 1.9); c.bezierCurveTo(x + r * .35, y - r * .9, x + r, y - r * .5, x + r, y + r * .1); c.arc(x, y + r * .1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .5, x - r * .35, y - r * .9, x, y - r * 1.9); c.fillStyle = cor(k, a); c.fill(); };
const mesa = (c, W, y) => { reta(c, 0, y, W, y, PAL.tinta, 1.8); };
