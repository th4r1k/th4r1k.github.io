'use strict';
/* cena.js — o instrumento: tela preta desenhada em canvas, régua graduada, leituras, missões e som.
   Regra de cor: corpos em prata; cor só para luz, temperatura ou o que se pode arrastar. */
const PRATA = '#e9e9e6', CINZA = '#96979c', FUMO = '#45464a', BREU = '#1c1d1f';
const VIVA = ['', '#ff6a5e', '#ff7a3d', '#ffc41a', '#2fd95c', '#1fd8a6', '#3cb4ff', '#8aa6ff', '#c197ff'];
const NP = '"National Park","STIX Two Text",sans-serif', TX = '"STIX Two Text",Georgia,serif';
const comAlfa = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

class Cena {
  /* o: {alt, passo(dt,t), desenha(c,W,H,t), pega(x,y)→algo, arrasta(x,y), solta(x,y,desistiu), livre, solto, mudou(W,H), parado}
     O dedo na cena: se pega um objeto, a página fica parada; se não pega nada, a página rola.
     solto: arrasto só para os lados (na vertical a página rola). livre: a cena inteira é de arrastar em qualquer direção;
     na capa de Hoje ela vira solto, para nunca prender a rolagem. */
  constructor(host, o) {
    this.host = host; this.o = o; this.cv = document.createElement('canvas'); this.cv.setAttribute('role', 'img'); this.cv.setAttribute('aria-label', o.alt || 'Simulation'); host.prepend(this.cv);
    this.c = this.cv.getContext('2d'); this.W = this.H = 0; this.t = 0; this.anda = !!o.passo && !o.parado && !calmo; this.vis = true; this.pede = 0; this.ant = 0; this.vel = 1;
    const capa = !!host.closest('.heroi'), solto = !!o.solto || capa && !!o.livre; this.cv.style.touchAction = o.livre && !capa ? 'none' : 'pan-y';
    this.ro = new ResizeObserver(() => this.mede()); this.ro.observe(host);
    this.io = new IntersectionObserver(e => { this.vis = e[e.length - 1].isIntersecting; if (this.vis) this.sujo(); }); this.io.observe(host);
    this.ac = new AbortController(); const s = {signal: this.ac.signal}; let id = null, certo = true, ini = null;
    const pos = e => { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    if (o.pega || o.arrasta) {
      this.cv.addEventListener('pointerdown', e => { if (id !== null) return; const [x, y] = pos(e); if (o.pega && !o.pega(x, y, e)) return; id = e.pointerId; ini = [x, y]; certo = !solto || e.pointerType === 'mouse'; try { this.cv.setPointerCapture(id); } catch (_) {} if (certo) { if (o.arrasta && !o.pega) o.arrasta(x, y); e.preventDefault(); } this.sujo(); }, s);
      this.cv.addEventListener('pointermove', e => { if (id === e.pointerId) { const [x, y] = pos(e); if (!certo) { const dx = Math.abs(x - ini[0]); if (dx < 6 || dx < Math.abs(y - ini[1])) return; certo = true; } if (o.arrasta) o.arrasta(x, y); this.sujo(); } else if (o.paira && id === null) { o.paira(...pos(e)); this.sujo(); } }, s);
      const fim = e => { if (id !== e.pointerId) return; id = null; if (o.solta) o.solta(...pos(e), e.type === 'pointercancel' && !certo); this.sujo(); };
      this.cv.addEventListener('pointerup', fim, s); this.cv.addEventListener('pointercancel', fim, s);
      /* no iPhone o arrasto vertical rolaria a página: segura só enquanto há algo na mão */
      ['touchstart', 'touchmove'].forEach(k => this.cv.addEventListener(k, e => { if (id !== null && certo && e.cancelable) e.preventDefault(); }, {passive: false, signal: this.ac.signal}));
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.sujo(); }, s);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.sujo());
    this.mede(true); queueMicrotask(() => { if (!this.c) return; if (this.o.mudou && this.W) this.o.mudou(this.W, this.H); this.sujo(); }); /* só pinta depois que o laboratório terminou de montar */
  }
  mede(quieto) {
    const r = this.host.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height); if (!W || !H || (W === this.W && H === this.H)) return;
    this.k = Math.min(2, window.devicePixelRatio || 1); this.W = W; this.H = H; this.cv.width = W * this.k; this.cv.height = H * this.k; if (quieto) return; if (this.o.mudou) this.o.mudou(W, H); this.pinta();
  }
  sujo() { if (!this.pede && this.c) { this.pede = requestAnimationFrame(a => this.quadro(a)); } }
  quadro(a) {
    this.pede = 0; if (!this.c || !this.vis || document.hidden) { this.ant = 0; return; }
    if (this.anda && this.o.passo) { const dt = this.ant ? Math.min(.05, (a - this.ant) / 1000) : 1 / 60; this.ant = a; this.t += dt * this.vel; this.o.passo(dt * this.vel, this.t); } else this.ant = 0;
    this.pinta(); if (this.anda && this.o.passo) this.sujo();
  }
  pinta() { if (!this.W || !this.c) return; const c = this.c; c.setTransform(this.k, 0, 0, this.k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, this.H); c.lineCap = c.lineJoin = 'round'; this.o.desenha(c, this.W, this.H, this.t); }
  toca(v = !this.anda) { this.anda = v; this.ant = 0; if (this.bt) { this.bt.innerHTML = v ? ICO.pausa : ICO.toca; this.bt.setAttribute('aria-label', v ? 'Pause' : 'Continue'); } this.sujo(); }
  /* botões sobre a cena: pausar e recomeçar */
  botoes(refaz) {
    const f = el('<div class="flut"></div>'); this.host.append(f);
    if (refaz) { const b = el(`<button type="button" aria-label="Restart">${ICO.volta}</button>`); b.onclick = () => { refaz(); this.sujo(); }; f.append(b); }
    if (this.o.passo) { this.bt = el(`<button type="button" aria-label="${this.anda ? 'Pause' : 'Continue'}">${this.anda ? ICO.pausa : ICO.toca}</button>`); this.bt.onclick = () => this.toca(); f.append(this.bt); }
    return f;
  }
  /* botão de som junto da pausa; muda(ligado) roda dentro do toque, como o iPhone exige */
  som(muda, v = false, topo) {
    let f = $('.flut', this.host); if (!f) { f = el('<div class="flut"></div>'); this.host.append(f); } if (topo) f.style.top = topo; const b = el('<button type="button" class="ov"></button>');
    const poe = () => { b.innerHTML = v ? ICO.som : `${ICO.som}<span>Listen</span>`; b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Turn sound off' : 'Listen'); }; b.onclick = () => { v = !v; poe(); muda(v); }; poe(); f.prepend(b);
  }
  fim() { cancelAnimationFrame(this.pede); this.ro.disconnect(); this.io.disconnect(); this.ac.abort(); this.c = null; }
}
const ICO = {
  toca: '<svg viewBox="0 0 20 20"><path d="M5 3v14l12-7z"/></svg>', pausa: '<svg viewBox="0 0 20 20"><path d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>',
  volta: '<svg viewBox="0 0 20 20" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 4v5h5M4.6 9A6.6 6.6 0 1 1 4 12.500"/></svg>',
  som: '<svg viewBox="0 0 20 20"><path d="M3 7.500h3L10.500 4v12L6 12.500H3z"/><path d="M13 7a4 4 0 0 1 0 6M15.500 4.700a7.500 7.500 0 0 1 0 10.600" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"/></svg>'
};

/* ---------- pincéis ---------- */
const bolas = new Map();
/* esfera de prata, luz vinda do alto à esquerda; cor tinge só o que é luz ou o que se arrasta */
function bola(c, x, y, r, cor = PRATA, a = 1) {
  const R = Math.max(1, Math.round(r * 2) / 2), k = R + cor; let s = bolas.get(k);
  if (!s) {
    const d = Math.ceil(R * 4 + 4); s = document.createElement('canvas'); s.width = s.height = d; const g = s.getContext('2d'), m = d / 2; g.beginPath(); g.arc(m, m, R * 2, 0, TAU);
    const [cr, cg, cb] = cor[0] === '#' ? [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)) : cor.match(/\d+/g).map(Number), f = q => `rgb(${[cr, cg, cb].map(v => Math.round(v * q)).join()})`;
    const gr = g.createRadialGradient(m - R * .72, m - R * .8, R * .1, m, m, R * 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.22, f(1)); gr.addColorStop(.62, f(.66)); gr.addColorStop(1, f(.2)); g.fillStyle = gr; g.fill();
    if (bolas.size > 400) bolas.clear(); bolas.set(k, s);
  }
  const g0 = c.globalAlpha; c.globalAlpha = g0 * a; c.drawImage(s, x - s.width / 4, y - s.height / 4, s.width / 2, s.height / 2); c.globalAlpha = g0;
}
const roda = (c, x, y, r, f, s, w = 1.5) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const reta = (c, x1, y1, x2, y2, s = PRATA, w = 1.5, tr) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = s; c.lineWidth = w; if (tr) c.setLineDash(tr); c.stroke(); if (tr) c.setLineDash([]); };
const curva = (c, p, s = PRATA, w = 1.8, fecha) => { if (p.length < 2) return; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); if (fecha) c.closePath(); c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
function seta(c, x1, y1, x2, y2, s = PRATA, w = 2.2, t = 9) {
  const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1); if (d < 2) return; t = Math.min(t, d * .7);
  reta(c, x1, y1, x2 - Math.cos(a) * t * .7, y2 - Math.sin(a) * t * .7, s, w); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - t * Math.cos(a - .42), y2 - t * Math.sin(a - .42)); c.lineTo(x2 - t * Math.cos(a + .42), y2 - t * Math.sin(a + .42)); c.closePath(); c.fillStyle = s; c.fill();
}
/* texto fresado; {t: tamanho, al, cor, p: peso, it: itálico serifado (variáveis), fundo: contorno preto} */
function txt(c, s, x, y, {t = 14, al = 'left', cor = PRATA, p = 500, it, fundo = true, base} = {}) {
  c.font = it ? `italic 500 ${t + 2}px ${TX}` : `${p} ${t}px ${NP}`; c.textAlign = al; c.textBaseline = base || 'alphabetic'; if (fundo) { c.strokeStyle = '#000'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y);
}
/* puxador: anel na cor da parte em volta do que se pode arrastar */
const puxador = (c, x, y, r, cor, pego) => { roda(c, x, y, r, null, cor, pego ? 3.5 : 2); roda(c, x, y, r + 6, null, comAlfa(cor, pego ? .55 : .28), 1.5); };
/* mundo com escala igual nos dois eixos: {x0,x1,y0,y1} cabe na caixa {x,y,w,h} */
function mundo(m, b, meio = true) {
  const e = Math.min(b.w / (m.x1 - m.x0), b.h / (m.y1 - m.y0)), ox = b.x + (meio ? (b.w - e * (m.x1 - m.x0)) / 2 : 0), oy = b.y + b.h - (meio ? (b.h - e * (m.y1 - m.y0)) / 2 : 0);
  return {e, X: x => ox + (x - m.x0) * e, Y: y => oy - (y - m.y0) * e, iX: x => (x - ox) / e + m.x0, iY: y => (oy - y) / e + m.y0};
}
/* gráfico pequeno: eixos finos, uma ou mais curvas, rótulos nas pontas */
function grafico(c, b, o) {
  const X = v => b.x + (v - o.x0) / (o.x1 - o.x0) * b.w, Y = v => b.y + b.h - (v - o.y0) / (o.y1 - o.y0) * b.h; c.save();
  if (o.fundo !== false) { c.fillStyle = 'rgba(0,0,0,.78)'; c.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); }
  (o.gx || []).forEach(v => reta(c, X(v), b.y, X(v), b.y + b.h, '#2a2b2e', 1)); (o.gy || []).forEach(v => reta(c, b.x, Y(v), b.x + b.w, Y(v), '#2a2b2e', 1));
  reta(c, b.x, b.y + b.h, b.x + b.w, b.y + b.h, CINZA, 1); reta(c, b.x, b.y, b.x, b.y + b.h, CINZA, 1);
  c.beginPath(); c.rect(b.x - 1, b.y - 3, b.w + 5, b.h + 6); c.save(); c.clip();
  (o.c || []).forEach(k => curva(c, k.p.map(q => [X(q[0]), Y(q[1])]), k.cor || PRATA, k.w || 1.8)); (o.pts || []).forEach(k => roda(c, X(k[0]), Y(k[1]), k[2] || 3.5, k[3] || PRATA)); c.restore();
  (o.tx || []).forEach(v => txt(c, String(v[1]), X(v[0]), b.y + b.h + 15, {t: 13, al: v[2] || 'center', cor: CINZA})); (o.ty || []).forEach(v => txt(c, String(v[1]), b.x - 5, Y(v[0]) + 4, {t: 13, al: 'right', cor: CINZA}));
  if (o.nx) txt(c, o.nx, b.x + b.w, b.y + b.h - 6, {t: 13, al: 'right', cor: CINZA}); if (o.ny) txt(c, o.ny, b.x + 6, b.y + 9, {t: 13, cor: CINZA});
  c.restore(); return {X, Y};
}
/* passo de Runge-Kutta de 4ª ordem: f(estado, t) → derivadas */
function rk4(f, y, t, h) {
  const n = y.length, k1 = f(y, t), a = new Array(n); for (let i = 0; i < n; i++) a[i] = y[i] + h / 2 * k1[i];
  const k2 = f(a, t + h / 2), b = new Array(n); for (let i = 0; i < n; i++) b[i] = y[i] + h / 2 * k2[i];
  const k3 = f(b, t + h / 2), d = new Array(n); for (let i = 0; i < n; i++) d[i] = y[i] + h * k3[i];
  const k4 = f(d, t + h), r = new Array(n); for (let i = 0; i < n; i++) r[i] = y[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); return r;
}

/* ---------- som ----------
   O iPhone só libera som quando o dedo solta (touchend, click), nunca quando ele encosta. Um contexto que nasce fora disso fica
   "interrupted" e mudo, e o mesmo acontece numa ligação ou quando o app volta do fundo. Por isso o contexto só nasce em gesto(),
   cada toque confere se ele está vivo e troca o que travou, e ir para o fundo o encerra.
   pede(f): um laboratório quer som; f(x) roda quando o contexto anda, e de novo se ele for trocado. Devolve quem desfaz o pedido.
   toca(f): um som só, agora ou assim que um toque liberar; folga(): ninguém precisa mais, pode fechar.
   Tudo sai por x.saida, que deixa passar igual até 0,72 e dobra o que vem acima, sem estourar. Alto-falante de telefone quase não toca abaixo de 400 Hz: as notas ficam acima disso. */
const som = {
  ctx: null, nasceu: 0, relogio: null, pedidos: new Set(), espera: null,
  vivo() { return !!this.ctx && this.ctx.state === 'running'; },
  valido: () => { const e = window.event; return !!e && /^(click|change|touchend|keydown|mouseup)$/.test(e.type); },
  pede(f) {
    const p = {f, x: null}; this.pedidos.add(p); if (this.vivo()) this.mudou(this.ctx); else if (this.valido()) this.gesto();
    return () => { this.pedidos.delete(p); this.folga(); };
  },
  folga() { this.espera = null; setTimeout(() => { if (!this.pedidos.size && !this.espera) this.fecha(); }, 600); },
  toca(f) {
    if (this.vivo()) { f(this.ctx); return; } const w = this.espera = [f, performance.now()]; if (this.valido()) this.gesto();
    setTimeout(() => { if (this.espera === w) avisa('Tap the screen quickly to turn on the sound.'); }, 1200);
  },
  gesto() {
    if (!this.pedidos.size && !this.espera) return; const A = window.AudioContext || window.webkitAudioContext, t = performance.now(); if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} /* toca mesmo com a chave no silencioso */
    let x = this.ctx; if (this.vivo()) { const r = this.relogio, c = x.currentTime; this.relogio = r && r[1] === c ? r : [t, c]; if (!r || r[1] !== c || t - r[0] < 1200) return; this.fecha(); x = null; } /* diz que anda, mas o relógio parou */
    if (x && (x.state === 'closed' || t - this.nasceu > 1500)) { this.fecha(); x = null; }
    try {
      if (!x) {
        x = this.ctx = new A(); this.nasceu = t; x.onstatechange = () => this.mudou(x); const s = x.saida = x.createGain(), w = x.createWaveShaper(), c = new Float32Array(2001);
        for (let i = 0; i < 2001; i++) { const v = i / 500 - 2, a = Math.abs(v); c[i] = a < .72 ? v : Math.sign(v) * (.72 + .25 * Math.tanh((a - .72) / .25)); } w.curve = c; s.gain.value = .5; s.connect(w); w.connect(x.destination);
      }
      const m = x.createBufferSource(); m.buffer = x.createBuffer(1, 1, x.sampleRate); m.connect(x.destination); m.start(); /* uma amostra muda dentro do toque abre a saída */
      const r = x.state === 'running' ? null : x.resume(); if (r && r.then) r.then(() => this.mudou(x), () => {});
    } catch (e) { console.error(e); this.ctx = null; return; }
    this.mudou(x);
  },
  mudou(x) {
    if (x !== this.ctx || x.state !== 'running') return; const w = this.espera; this.espera = null;
    this.pedidos.forEach(p => { if (p.x !== x) { p.x = x; p.f(x); } }); if (w && performance.now() - w[1] < 12000) w[0](x);
  },
  fecha() {
    const x = this.ctx; this.ctx = this.relogio = null; if (!x) return; x.onstatechange = null; try { const r = x.close(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
    try { if (!this.pedidos.size && navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {}
  },
  /* quatro notas e o que aconteceu com elas, para a folha de Ajustes */
  teste(diz) {
    let saiu = false; diz('Playing…'); const larga = this.pede(x => { saiu = true; [523, 659, 784, 1047].forEach((f, i) => { const o = x.createOscillator(), g = x.createGain(), z = x.currentTime + .06 + i * .17; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, z); g.gain.exponentialRampToValueAtTime(.7, z + .012); g.gain.exponentialRampToValueAtTime(.0001, z + .5); o.connect(g); g.connect(x.saida); o.start(z); o.stop(z + .55); }); });
    setTimeout(() => { const x = this.ctx, bom = saiu && this.vivo() && x.currentTime > .2; diz(bom ? 'The sound went out. If you didn’t hear it, turn up the volume with the side buttons while the app is open and check that it isn’t going to headphones.' : `The device didn’t release the sound (${x ? x.state : 'no context'}). Tap Test the sound again.`); larga(); }, 1500);
  },
  /* estalo seco: contador Geiger; com tom mais baixo, a batida dos carrinhos */
  estalo(v = .6, tom = 1) {
    if (!this.vivo()) return; const x = this.ctx; if (!x.seco) { const n = 1700, b = x.seco = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.exp(-i / 250) * (.62 * Math.sin(TAU * 1900 * i / x.sampleRate) + .35 * Math.sin(TAU * 3300 * i / x.sampleRate) + .4 * (Math.random() * 2 - 1)); }
    const s = x.createBufferSource(), g = x.createGain(); s.buffer = x.seco; s.playbackRate.value = tom; g.gain.value = v; s.connect(g); g.connect(x.saida); s.start();
  }
};
['touchend', 'mouseup', 'click', 'keydown'].forEach(k => addEventListener(k, () => som.gesto(), {capture: true, passive: true}));
document.addEventListener('visibilitychange', () => { if (document.hidden) som.fecha(); });

/* ---------- controles ---------- */
let ctN = 0;
const ctl = {
  /* régua: {n: nome, min, max, p: passo, v: valor, f: formata, m: mudou, log} */
  faixa(L, o) {
    const id = 'ct' + (++ctN), lg = o.log, ida = v => lg ? Math.log(v / o.min) / Math.log(o.max / o.min) * 1000 : v, vol = x => lg ? o.min * Math.pow(o.max / o.min, x / 1000) : +x;
    const d = el(`<div class="ct"><label for="${id}">${rico(o.n)}</label><output for="${id}"></output><input type="range" id="${id}" min="${lg ? 0 : o.min}" max="${lg ? 1000 : o.max}" step="${lg ? 1 : o.p || 'any'}"></div>`), i = $('input', d), s = $('output', d), f = o.f || (v => nf(v));
    const poe = v => { i.value = ida(v); s.textContent = f(v); i.setAttribute('aria-valuetext', f(v)); }; poe(o.v);
    i.addEventListener('input', () => { const v = vol(i.value); s.textContent = f(v); i.setAttribute('aria-valuetext', f(v)); o.m(v); }); (L.ctls || L).append(d); return {poe, el: d, mostra: b => { d.hidden = !b; }};
  },
  escolha(L, o) {
    const d = el(`<div class="seg" role="group" aria-label="${esc(o.n)}">${o.oculta ? '' : `<span class="rot">${esc(o.n)}</span>`}${o.ops.map((x, i) => `<button type="button" data-i="${i}">${rico(x[1])}</button>`).join('')}</div>`), bs = $$('button', d);
    const poe = v => bs.forEach((b, i) => b.setAttribute('aria-pressed', o.ops[i][0] === v)); poe(o.v);
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = o.ops[+b.dataset.i][0]; poe(v); o.m(v); }); (L.ctls || L).append(d); return {poe, el: d, mostra: b => { d.hidden = !b; }};
  },
  botoes(L, l) { const d = el('<div class="linhabt"></div>'); l.forEach(([n, f, forte]) => { const b = el(`<button type="button" class="bt${forte ? ' f' : ''}">${esc(n)}</button>`); b.onclick = () => f(b); d.append(b); }); (L.ctls || L).append(d); return $$('button', d); },
  chave(L, o) { const id = 'ct' + (++ctN), d = el(`<label class="ch" for="${id}"><input type="checkbox" id="${id}"${o.v ? ' checked' : ''}><span>${rico(o.n)}</span></label>`), i = $('input', d); i.addEventListener('change', () => o.m(i.checked)); (L.ctls || L).append(d); return {poe: v => { i.checked = v; }, el: d}; }
};

/* ---------- montagem de um laboratório ----------
   lab({id, t, s: chamada, cap: capítulo, h: altura/largura, metas, monta(L) → fim, texto, elos, foto}) */
const lab = x => { const c = CAPS[x.cap - 1]; x.p = c ? c.p : 1; LABS.push(x); };
function montaLab(x, d, curto) {
  const L = {x, curto, cena: $('.cena', d), ctls: $('.ctls', d) || document.createElement('div'), leit: $('.leit', d) || document.createElement('div'), v: VIVA[x.p], cs: []};
  L.q = o => { const q = new Cena(L.cena, o); L.cs.push(q); return q; };
  /* leituras: [[nome, valor], …]; texto solto vira frase */
  let chaves = ''; L.leia = (a, frase) => { const k = a.map(v => v[0]).join('|') + (frase == null ? '' : '#'); if (k !== chaves) { chaves = k; L.leit.innerHTML = a.map(v => `<div><small>${esc(v[0])}</small><b></b></div>`).join('') + (frase == null ? '' : '<p class="fr"></p>'); L.bs = $$('b', L.leit); L.fr = $('.fr', L.leit); } a.forEach((v, i) => { if (L.bs[i].textContent !== v[1]) L.bs[i].textContent = v[1]; }); if (L.fr && L.fr.dataset.f !== frase) { L.fr.dataset.f = frase; L.fr.innerHTML = rico(frase); prontos(L.fr); } };
  const feitas = () => estado.le('m:' + x.id, 0);
  L.meta = i => { const b = feitas(); if (b & (1 << i)) return; estado.poe('m:' + x.id, b | (1 << i)); const li = $$('.metas li', d)[i]; if (li) li.classList.add('s', 'agora'); if (!curto) avisa('Mission accomplished: ' + semTex(x.metas[i])); };
  L.tem = i => !!(feitas() & (1 << i));
  let fim = null; try { fim = x.monta(L); } catch (e) { console.error(x.id, e); L.cena.innerHTML = '<p style="padding:20px">This simulation didn’t open on this device.</p>'; }
  window.__lab = L; return () => { try { if (fim) fim(); } catch (e) { console.error(e); } L.cs.forEach(q => q.fim()); };
}
const semTex = s => String(s).replace(/\$([^$]+)\$/g, (_, f) => f.replace(/\\times|\\cdot/g, '×').replace(/\\,|[{}\\]/g, ''));
