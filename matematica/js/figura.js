'use strict';
/* figura.js — o motor das figuras: tela de desenho (Quadro), plano cartesiano (Plano),
   prancha em SVG das provas (Prancha), controles, e as páginas de laboratório e de prova. */

/* ---------- Quadro: canvas nítido, com tema, toque e animação ---------- */
class Quadro {
  constructor(pai, op) {
    this.pai = pai; this.op = op; this.cv = document.createElement('canvas'); this.cv.setAttribute('role', 'img'); this.cv.setAttribute('aria-label', op.alt || ''); if (op.tab !== false) this.cv.tabIndex = 0;
    this.c = this.cv.getContext('2d', {willReadFrequently: !!op.le}); pai.append(this.cv); this.W = this.H = 0; this.raf = 0; this.vivo = true; this.anda = null;
    if (op.alto) { this.alto = op.alto; }
    this.ro = new ResizeObserver(() => this.mede()); this.ro.observe(pai); this.tema = () => this.sujo(); ouvemTema.add(this.tema);
    this.io = new IntersectionObserver(e => { this.vista = e[e.length - 1].isIntersecting; if (this.vista && this.anda) this.roda(); }); this.io.observe(this.cv); this.vista = true;
    this.dedos = new Map(); this.alvo = null; const cv = this.cv;
    cv.addEventListener('touchstart', e => { if (this.segura || op.livre) e.preventDefault(); }, {passive: false});
    cv.addEventListener('pointerdown', e => this.desce(e)); cv.addEventListener('pointermove', e => this.move(e));
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => this.sobe(e));
    if (op.roda) cv.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = this.xy(e); op.roda(x, y, Math.exp(-lim(e.deltaY, -120, 120) * .0022)); this.sujo(); }, {passive: false});
    if (op.tecla) cv.addEventListener('keydown', e => { if (op.tecla(e.key, e.shiftKey)) { e.preventDefault(); this.sujo(); } });
    this.mede(true);
  }
  xy(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  /* na criação só mede: o laboratório ainda está montando as próprias variáveis */
  mede(nova) {
    const W = this.pai.clientWidth, H = this.pai.clientHeight; if (!W || !H) return; const d = Math.min(window.devicePixelRatio || 1, this.op.dpr || 2.5);
    if (W === this.W && H === this.H && d === this.d) return; this.W = W; this.H = H; this.d = d; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d);
    if (this.op.mediu) this.op.mediu(W, H); nova ? this.sujo() : this.pinta();
  }
  sujo() { if (!this.raf && this.vivo) this.raf = requestAnimationFrame(() => { this.raf = 0; this.pinta(); }); }
  pinta() { if (!this.W || !this.vivo) return; const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); if (!this.op.guarda) c.clearRect(0, 0, this.W, this.H); c.lineJoin = c.lineCap = 'round'; this.op.desenha(c, this.W, this.H, cores()); }
  /* f(dt em segundos) devolve false para parar */
  anima(f) { this.anda = f; this.ant = 0; this.roda(); }
  roda() { if (this.girando || !this.vivo) return; this.girando = true; const g = t => { if (!this.vivo || !this.anda || !this.vista) { this.girando = false; this.ant = 0; return; } const dt = this.ant ? Math.min(.05, (t - this.ant) / 1000) : 1 / 60; this.ant = t; if (this.anda(dt) === false) this.anda = null; this.pinta(); requestAnimationFrame(g); }; requestAnimationFrame(g); }
  para() { this.anda = null; }
  desce(e) {
    const [x, y] = this.xy(e), t = this.op; this.dedos.set(e.pointerId, [x, y]); if (e.pointerType === 'mouse' && e.button) return;
    if (this.dedos.size === 2 && t.pinca) { this.alvo = null; this.duplo = this.medeDuplo(); return; }
    if (this.dedos.size > 1) return;
    this.alvo = t.pega ? t.pega(x, y, e.pointerType !== 'mouse') : null; this.segura = !!this.alvo || !!t.livre; this.ini = [x, y]; this.ult = [x, y]; this.moveu = false;
    if (this.segura) { try { this.cv.setPointerCapture(e.pointerId); } catch (x) {} if (e.pointerType === 'mouse') e.preventDefault(); this.sujo(); }
  }
  medeDuplo() { const [a, b] = [...this.dedos.values()]; return {x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1}; }
  move(e) {
    const [x, y] = this.xy(e), t = this.op; if (!this.dedos.has(e.pointerId)) { if (t.paira && e.pointerType === 'mouse') { t.paira(x, y); this.sujo(); } return; }
    this.dedos.set(e.pointerId, [x, y]);
    if (this.duplo && this.dedos.size === 2) { const n = this.medeDuplo(); t.pinca(n.x, n.y, n.d / this.duplo.d, n.x - this.duplo.x, n.y - this.duplo.y); this.duplo = n; this.sujo(); return; }
    if (!this.ini) return; if (Math.hypot(x - this.ini[0], y - this.ini[1]) > 6) this.moveu = true;
    if (this.segura && t.arrasta) { t.arrasta(this.alvo, x, y, x - this.ult[0], y - this.ult[1]); this.sujo(); } this.ult = [x, y];
  }
  sobe(e) {
    const t = this.op, tinha = this.dedos.delete(e.pointerId); if (this.dedos.size < 2) this.duplo = null; if (this.dedos.size) { const [k, v] = [...this.dedos][0]; this.ini = this.ult = v; this.alvo = null; this.moveu = true; return; }
    if (tinha && this.ini && !this.moveu && t.toca && e.type === 'pointerup') t.toca(this.ini[0], this.ini[1]); if (t.solta) t.solta(this.alvo); this.alvo = null; this.segura = false; this.ini = null; this.sujo();
  }
  fim() { this.vivo = false; this.ro.disconnect(); this.io.disconnect(); ouvemTema.delete(this.tema); cancelAnimationFrame(this.raf); this.cv.remove(); }
}

/* ---------- desenho ---------- */
const des = {
  linha(c, x1, y1, x2, y2, cor, w = 2) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); },
  pol(c, p, cor, borda, w = 2) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.stroke(); } },
  disco(c, x, y, r, cor, borda, w = 2) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.stroke(); } },
  /* alça de arrastar: disco colorido com aro de papel, para destacar de qualquer fundo */
  alca(c, x, y, cor, K, r = 10) { c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fillStyle = K.papel; c.fill(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); },
  seta(c, x1, y1, x2, y2, cor, w = 3, h = 11) { const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); h = Math.min(h, L * .7); des.linha(c, x1, y1, x2 - h * .8 * Math.cos(a), y2 - h * .8 * Math.sin(a), cor, w); c.fillStyle = cor; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - .42), y2 - h * Math.sin(a - .42)); c.lineTo(x2 - h * Math.cos(a + .42), y2 - h * Math.sin(a + .42)); c.fill(); },
  txt(c, s, x, y, cor, {t = 15, al = 'left', bl = 'alphabetic', ital = false, peso = 400, halo = null, cas = false} = {}) { c.font = `${ital ? 'italic ' : ''}${peso} ${t}px ${cas ? '"Libre Caslon Display",Georgia,serif' : '"Source Serif 4",Georgia,serif'}`; c.textAlign = al; c.textBaseline = bl; if (halo) { c.strokeStyle = halo; c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y); }
};

/* ---------- Plano: coordenadas com malha, arrasto e pinça ---------- */
class Plano {
  constructor(op = {}) { Object.assign(this, {cx: 0, cy: 0, larg: 10, W: 1, H: 1, zx: 1, min: 1e-9, max: 1e7}, op); }
  mediu(W, H) { this.W = W; this.H = H; }
  get e() { return this.W / this.larg; } /* pixels por unidade em x; em y usa o mesmo, vezes zy */
  get ey() { return this.e * (this.zy || 1); }
  X(x) { return this.W / 2 + (x - this.cx) * this.e; } Y(y) { return this.H / 2 - (y - this.cy) * this.ey; }
  x(X) { return this.cx + (X - this.W / 2) / this.e; } y(Y) { return this.cy - (Y - this.H / 2) / this.ey; }
  anda(dx, dy) { this.cx -= dx / this.e; this.cy += dy / this.ey; }
  zoom(px, py, f) { const n = lim(this.larg / f, this.min, this.max), g = this.larg / n, x = this.x(px), y = this.y(py); this.larg = n; this.cx = x - (px - this.W / 2) / this.e; this.cy = y + (py - this.H / 2) / this.ey; return g; }
  passo(alvo = 68, e = this.e) { const b = alvo / e, p = 10 ** Math.floor(Math.log10(b)), m = b / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); }
  malha(c, K, {num = true, rotx, roty, pi = false, cor} = {}) {
    const {W, H} = this, px = pi ? Math.PI * this.passoPi() : this.passo(), py = this.passo(68, this.ey), casas = p => Math.max(0, -Math.floor(Math.log10(p) + 1e-9));
    c.lineWidth = 1; c.strokeStyle = cor || K.fio; c.beginPath();
    for (let i = Math.ceil(this.x(0) / px); i * px <= this.x(W); i++) { const X = Math.round(this.X(i * px)) + .5; c.moveTo(X, 0); c.lineTo(X, H); }
    for (let i = Math.ceil(this.y(H) / py); i * py <= this.y(0); i++) { const Y = Math.round(this.Y(i * py)) + .5; c.moveTo(0, Y); c.lineTo(W, Y); } c.stroke();
    const X0 = this.X(0), Y0 = this.Y(0); c.strokeStyle = K.tinta; c.lineWidth = 1.6; c.beginPath(); if (Y0 > 0 && Y0 < H) { c.moveTo(0, Y0); c.lineTo(W, Y0); } if (X0 > 0 && X0 < W) { c.moveTo(X0, 0); c.lineTo(X0, H); } c.stroke();
    if (!num) return; const yl = lim(Y0 + 17, 17, H - 6), xl = lim(X0 + 6, 5, W - 40);
    for (let i = Math.ceil(this.x(0) / px); i * px <= this.x(W); i++) { if (!i) continue; const X = this.X(i * px); if (X < 14 || X > W - 14) continue; des.txt(c, pi ? rotPi(i * px / Math.PI) : nf(i * px, casas(px)), X, yl, K.cinza, {t: 13, al: 'center', halo: K.papel}); }
    for (let i = Math.ceil(this.y(H) / py); i * py <= this.y(0); i++) { if (!i) continue; const Y = this.Y(i * py); if (Y < 14 || Y > H - 10) continue; des.txt(c, nf(i * py, casas(py)), xl, Y + 4, K.cinza, {t: 13, halo: K.papel}); }
  }
  passoPi() { const b = 70 / this.e / Math.PI; for (const p of [1 / 6, 1 / 4, 1 / 2, 1, 2, 4, 5, 10, 20, 50, 100]) if (p >= b) return p; return 200; }
  /* curva y=f(x), quebrando nas assíntotas */
  curva(c, f, cor, w = 3, a = this.x(0), b = this.x(this.W)) {
    const n = Math.ceil((this.X(b) - this.X(a)) / 1.5); if (n < 1) return; c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); let on = false, py = 0; const L = this.H * 6;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); let Y = this.Y(y); if (!isFinite(Y)) { on = false; continue; }
      if (on && Math.abs(Y - py) > this.H * .9 && (Y < 0 || Y > this.H || py < 0 || py > this.H)) { const xm = a + (b - a) * (i - .5) / n, ym = this.Y(f(xm)); if (!isFinite(ym) || (ym - py) * (Y - ym) < 0 || Math.abs(ym) > L) on = false; }
      const Yc = lim(Y, -L, L); on ? c.lineTo(this.X(x), Yc) : c.moveTo(this.X(x), Yc); on = true; py = Y; } c.stroke();
  }
  area(c, f, a, b, cor) { const n = Math.max(2, Math.ceil(Math.abs(this.X(b) - this.X(a)) / 2)); c.fillStyle = cor; c.beginPath(); c.moveTo(this.X(a), this.Y(0)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); c.lineTo(this.X(x), lim(this.Y(isFinite(y) ? y : 0), -4e3, 4e3)); } c.lineTo(this.X(b), this.Y(0)); c.fill(); }
}
function rotPi(k) { if (!k) return '0'; const s = k < 0 ? '−' : '', a = Math.abs(k); for (const q of [1, 2, 3, 4, 6]) { const p = a * q; if (Math.abs(p - Math.round(p)) < 1e-6) { const n = Math.round(p); return s + (n === 1 ? '' : n) + 'π' + (q > 1 ? '/' + q : ''); } } return nf(k, 2) + 'π'; }

/* ---------- controles ---------- */
let idc = 0;
const ctl = {
  faixa(L, {n, min, max, p = 'any', v, f = x => nf(x, 2), m, cor}) { const id = 'cx' + (++idc), d = el(`<div class="cx-f"${cor ? ` style="--f:var(--f${cor})"` : ''}><label for="${id}"></label><output for="${id}"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${p}"></div>`), i = $('input', d), o = $('output', d); $('label', d).innerHTML = rico(n); i.value = v; o.textContent = f(+i.value); i.addEventListener('input', () => { o.textContent = f(+i.value); m(+i.value); }); L.append(prontos(d)); return {el: d, get v() { return +i.value; }, set v(x) { i.value = x; o.textContent = f(+i.value); }, lim(a, b) { i.min = a; i.max = b; o.textContent = f(+i.value); }}; },
  escolha(L, {n, ops, v, m}) { const d = el(`<div class="seg" role="group"${n ? ` aria-label="${esc(n)}"` : ''}>${n ? `<span class="rot">${rico(n)}</span>` : ''}${ops.map(([k, t]) => `<button type="button" data-v="${esc(k)}" aria-pressed="${k === v}">${rico(t)}</button>`).join('')}</div>`); let a = v; const poe = x => { a = x; $$('button', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(x))); }; d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const k = ops.find(o => String(o[0]) === b.dataset.v)[0]; poe(k); m(k); }); L.append(prontos(d)); return {el: d, get v() { return a; }, set v(x) { poe(x); }}; },
  botoes(L, l) { const d = el('<div class="seg"></div>'); const r = l.map(([t, f]) => { const b = el(`<button type="button">${rico(t)}</button>`); b.addEventListener('click', () => f(b)); d.append(b); return b; }); L.append(prontos(d)); return r; },
  chave(L, {n, v, m}) { const d = el(`<label class="ch"><input type="checkbox"${v ? ' checked' : ''}><span>${rico(n)}</span></label>`), i = $('input', d); i.addEventListener('change', () => m(i.checked)); L.append(prontos(d)); return {get v() { return i.checked; }, set v(x) { i.checked = x; }}; },
  campo(L, {n, v = '', m, ph = '', modo, tam}) { const id = 'cx' + (++idc), d = el(`<div class="cp"><label for="${id}">${rico(n)}</label><input class="txt" id="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${modo ? ` inputmode="${modo}"` : ''}${tam ? ` maxlength="${tam}"` : ''} placeholder="${esc(ph)}"></div>`), i = $('input', d); i.value = v; i.addEventListener('input', () => m(i.value, i)); L.append(prontos(d)); return {el: d, i, get v() { return i.value; }, set v(x) { i.value = x; }}; }
};
const linha = L => { const d = el('<div class="linha"></div>'); L.append(d); return d; };

/* ---------- missões ---------- */
function missoes(lista, chave, onde) {
  const ul = el(`<ul class="metas" aria-label="Missões"></ul>`); lista.forEach((t, i) => ul.append(el(`<li${estado.le('meta:' + chave + ':' + i) ? ' class="s"' : ''}><span>${rico(t)}</span></li>`))); onde.append(ul);
  return i => { const li = ul.children[i]; if (!li || li.classList.contains('s')) return; li.classList.add('s', 'agora'); estado.poe('meta:' + chave + ':' + i, 1); avisa('Missão cumprida.'); };
}
const feitas = (chave, n) => { let k = 0; for (let i = 0; i < n; i++) if (estado.le('meta:' + chave + ':' + i)) k++; return k; };
const selos = (chave, n) => n ? `<span class="ok" aria-label="${feitas(chave, n)} de ${n} missões">${Array.from({length: n}, (_, i) => `<i${estado.le('meta:' + chave + ':' + i) ? ' class="s"' : ''}></i>`).join('')}</span>` : '';
const icone = (x) => `<svg viewBox="0 0 100 100" aria-hidden="true">${x.ic}</svg>`;
const cartaz = (x, tipo) => `<li><a class="cartaz c-${x.cor}" href="#${tipo}-${x.id}"><span class="q">${icone(x)}${tipo === 'lab' ? selos(x.id, (x.metas || []).length) : estado.le('visto:' + x.id) ? '<span class="ok" aria-label="vista"><i class="s"></i></span>' : ''}</span><b>${x.nome}</b><small>${x.d}</small></a></li>`;
const voltar = (h, t) => `<a class="ic" href="#${h}" aria-label="${t || 'Voltar'}"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></a>`;
/* links de um laboratório ou prova para o livro, o treino e o professor */
function elos(x, onde, assunto) {
  const c = CAPS[x.cap - 1], s = x.sec && SECOES.get(x.sec), t = (x.treinos || []).map(i => porId(TREINOS, i)).filter(Boolean);
  const d = el(`<div class="elos">${c ? `<a href="#${s ? x.sec : c.id}"><span>${s && s.s ? s.s[1] : c.t}<small>No livro, capítulo ${x.cap}</small></span></a>` : ''}${t.map(i => `<a href="#treino-${i.id}"><span>${i.nome}<small>Exercícios com resolução</small></span></a>`).join('')}<button type="button"><span>Perguntar ao Claude<small>Sobre esta figura</small></span></button></div>`);
  $('button', d).addEventListener('click', () => pergunta(assunto())); onde.append(d);
}

/* ---------- página de laboratório ---------- */
const lab = x => LABS.push(x);
TELAS['lab-'] = (id, t) => {
  const x = porId(LABS, id); if (!x) return TELAS.explorar('', t); abaAtiva('explorar'); cabeca('Explorar');
  const p = el(`<article class="lab c-${x.cor}"><div class="cab">${voltar('explorar', 'Todos os laboratórios')}<h1 tabindex="-1">${x.nome}</h1></div><div class="duo"><div class="cena" style="height:${x.alto || 'min(96vw,58vh)'}"></div><div class="corpo"><div class="leit" aria-live="off"></div><div class="ctls"></div></div></div></article>`); t.append(p);
  if (matchMedia('(min-width:900px)').matches && !x.fixo) $('.cena', p).style.height = 'min(44vw,68vh)';
  const L = {cena: $('.cena', p), ctls: $('.ctls', p), leit: $('.leit', p), x, corpo: $('.corpo', p)}; let fala = '';
  L.diz = h => { if (h !== fala) { fala = h; L.leit.innerHTML = rico(h); prontos(L.leit); } };
  const extra = el('<div></div>'); if (x.metas) L.meta = missoes(x.metas, x.id, extra); else L.meta = () => {};
  const fim = x.monta(L); if (x.texto) extra.append(el(`<div class="prosa">${rico(x.texto)}</div>`)); L.corpo.append(extra);
  elos(x, L.corpo, () => `Estou no laboratório interativo “${x.nome}” (${x.d}). Na tela: ${L.leit.textContent.slice(0, 300)}`); estado.poe('ultlab', x.id);
  return fim;
};

/* ---------- prancha: figura em SVG com passos ----------
   desenha(q, s, P): s é a posição contínua entre os passos (0…n−1); P são os pontos arrastáveis.
   Cada forma tem uma chave; o que não for redesenhado some. */
const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const entre = (s, a, b) => suave((s - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t, mixP = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
class Prancha {
  constructor(pai, def) {
    this.def = def; const [w, h] = def.caixa || [400, 400]; this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`); this.svg.setAttribute('class', 'pr'); this.svg.setAttribute('role', 'img'); this.svg.setAttribute('aria-label', def.nome); pai.append(this.svg);
    this.f = new Map(); this.P = {}; for (const k in def.pontos || {}) this.P[k] = def.pontos[k].slice(); this.s = 0; this.raf = 0; const s = this.svg; let pega = null;
    const xy = e => { const r = s.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h); return [(e.clientX - r.left - (r.width - w * k) / 2) / k, (e.clientY - r.top - (r.height - h * k) / 2) / k]; };
    const acha = (x, y) => { let m = null, d = 34; for (const k in this.P) { const q = Math.hypot(this.P[k][0] - x, this.P[k][1] - y); if (q < d && !(def.fixa && def.fixa(k, this.s))) { d = q; m = k; } } return m; };
    s.addEventListener('touchstart', e => { if (pega) e.preventDefault(); }, {passive: false});
    s.addEventListener('pointerdown', e => { const [x, y] = xy(e); pega = acha(x, y); if (pega) { s.setPointerCapture(e.pointerId); e.preventDefault(); if (this.pegou) this.pegou(); } });
    s.addEventListener('pointermove', e => { if (!pega) return; const [x, y] = xy(e); this.P[pega] = def.prende ? def.prende(pega, x, y, this.P) : [x, y]; this.sujo(); });
    for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, () => { pega = null; });
    this.acende = e => { this.f.forEach((o, k) => { if (k === e.detail || k.startsWith(e.detail + '.')) { o.e.animate([{opacity: 1}, {opacity: .15}, {opacity: 1}, {opacity: .15}, {opacity: 1}], {duration: 900}); } }); }; addEventListener('peca', this.acende); this.desenha();
  }
  no(k, tag) { let o = this.f.get(k); if (!o || o.t !== tag) { if (o) o.e.remove(); o = {t: tag, e: document.createElementNS('http://www.w3.org/2000/svg', tag), a: {}}; this.f.set(k, o); } o.u = this.vez; if (o.off) { o.off = 0; o.e.style.display = ''; } if (this.ant ? this.ant.nextSibling !== o.e : this.svg.firstChild !== o.e) this.svg.insertBefore(o.e, this.ant ? this.ant.nextSibling : this.svg.firstChild); this.ant = o.e; return o; }
  at(o, a) { for (const n in a) { const v = String(a[n]); if (o.a[n] !== v) { o.a[n] = v; o.e.setAttribute(n, v); } } }
  /* preenchimento: r y b k n g; traço: 's' + cor; op: opacidade */
  est(o, c, op, w) { const tr = c && c[0] === 's' && c.length > 1; this.at(o, {class: c ? (tr ? 's' + c[1] + '-' : c + '-') : '', opacity: op == null ? 1 : Math.max(0, Math.min(1, op)).toFixed(3)}); if (tr || !c) this.at(o, {fill: 'none'}); if (w != null) this.at(o, {'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}); }
  pol(k, p, c, op, w) { const o = this.no(k, 'path'); this.at(o, {d: 'M' + p.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L') + 'Z'}); this.est(o, c, op, w); }
  cam(k, p, c, op, w = 3, dash) { const o = this.no(k, 'path'); this.at(o, {d: 'M' + p.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L')}); this.est(o, 's' + c, op, w); if (dash) this.at(o, {'stroke-dasharray': dash}); }
  lin(k, a, b, c = 'k', op, w = 3, dash) { this.cam(k, [a, b], c, op, w, dash); }
  circ(k, p, r, c, op, w) { const o = this.no(k, 'circle'); this.at(o, {cx: p[0].toFixed(2), cy: p[1].toFixed(2), r: Math.max(0, r).toFixed(2)}); this.est(o, c, op, w); }
  ret(k, x, y, w, h, c, op, tr) { const o = this.no(k, 'rect'); this.at(o, {x: x.toFixed(2), y: y.toFixed(2), width: Math.max(0, w).toFixed(2), height: Math.max(0, h).toFixed(2)}); this.est(o, c, op, tr); }
  /* setor de centro p, de a0 a a1 (radianos, sentido anti-horário na tela) */
  set(k, p, r, a0, a1, c, op) { const o = this.no(k, 'path'), g = Math.abs(a1 - a0) > Math.PI ? 1 : 0, v = a1 > a0 ? 0 : 1, q = a => [(p[0] + r * Math.cos(a)).toFixed(2), (p[1] - r * Math.sin(a)).toFixed(2)].join(' '); this.at(o, {d: `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q(a0)}A${r.toFixed(2)} ${r.toFixed(2)} 0 ${g} ${v} ${q(a1)}Z`}); this.est(o, c, op); }
  arco(k, p, r, a0, a1, c, op, w = 3) { const o = this.no(k, 'path'), g = Math.abs(a1 - a0) > Math.PI ? 1 : 0, v = a1 > a0 ? 0 : 1, q = a => [(p[0] + r * Math.cos(a)).toFixed(2), (p[1] - r * Math.sin(a)).toFixed(2)].join(' '); this.at(o, {d: `M${q(a0)}A${r.toFixed(2)} ${r.toFixed(2)} 0 ${g} ${v} ${q(a1)}`}); this.est(o, 's' + c, op, w); }
  /* ângulo em V, entre os lados VA e VB (o menor) */
  ang(k, V, A, B, r, c, op) { let a = Math.atan2(V[1] - A[1], A[0] - V[0]), b = Math.atan2(V[1] - B[1], B[0] - V[0]); let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; this.set(k, V, r, a, a + d, c, op); }
  txt(k, p, s, op, {t = 19, c = 'k', al = 'middle', ital = false, cas = false} = {}) { const o = this.no(k, 'text'); this.at(o, {x: p[0].toFixed(1), y: p[1].toFixed(1), 'text-anchor': al, 'font-size': t, 'font-style': ital ? 'italic' : 'normal', 'font-family': cas ? '"Libre Caslon Display",Georgia,serif' : '"Source Serif 4",Georgia,serif', class: c + '-', opacity: op == null ? 1 : Math.max(0, Math.min(1, op)).toFixed(3)}); if (o.s !== s) { o.s = s; o.e.textContent = s; } }
  alca(k, c = 'k') { const p = this.P[k]; this.circ('alca.' + k + 'a', p, 13, 'n'); this.circ('alca.' + k, p, 9.5, c); }
  desenha() { this.vez = (this.vez || 0) + 1; this.ant = null; this.def.desenha(this, this.s, this.P); this.f.forEach(o => { if (o.u !== this.vez && !o.off) { o.off = 1; o.e.style.display = 'none'; } }); if (this.mudou) this.mudou(); }
  sujo() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.desenha(); }); }
  vai(s, ms = 1100) { cancelAnimationFrame(this.an); const de = this.s, t0 = performance.now(); if (calmo || ms < 20) { this.s = s; this.desenha(); return; } const g = t => { const k = Math.min(1, (t - t0) / (ms * Math.max(1, Math.abs(s - de) * .8))); this.s = de + (s - de) * k; this.desenha(); if (k < 1) this.an = requestAnimationFrame(g); }; this.an = requestAnimationFrame(g); }
  fim() { cancelAnimationFrame(this.an); cancelAnimationFrame(this.raf); removeEventListener('peca', this.acende); this.svg.remove(); }
}
const prova = x => PROVAS.push(x);
/* monta a prancha com os passos; serve à página da prova e à abertura do início */
function palco(cena, corpo, x, {curto} = {}) {
  const pr = new Prancha(cena, x), n = x.passos.length; let i = 0;
  const nav = el(`<div class="pnav"><button type="button" class="bt" aria-label="Passo anterior"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.500"><path d="M15 5 8 12l7 7"/></svg></button><div class="pontos">${x.passos.map((_, k) => `<button type="button" aria-label="Passo ${k + 1}"></button>`).join('')}</div><button type="button" class="bt f">${curto ? 'Provar' : 'Seguir'}</button></div>`), t = el('<div class="passo" aria-live="polite"></div>');
  corpo.append(nav, t); const [ant, , prox] = nav.children, pts = [...$('.pontos', nav).children];
  const poe = (k, ms) => { i = k; t.innerHTML = rico(typeof x.passos[k] === 'function' ? x.passos[k](pr.P) : x.passos[k]); prontos(t); pts.forEach((b, j) => { j === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); b.classList.toggle('v', j < k); }); ant.disabled = !k; prox.textContent = k === n - 1 ? 'De novo' : !k && curto ? 'Provar' : 'Seguir'; pr.vai(k, ms); if (k === n - 1) estado.le('visto:' + x.id) || estado.poe('visto:' + x.id, 1); };
  ant.addEventListener('click', () => poe(Math.max(0, i - 1))); prox.addEventListener('click', () => poe(i === n - 1 ? 0 : i + 1)); pts.forEach((b, k) => b.addEventListener('click', () => poe(k)));
  const ctls = el('<div class="ctls"></div>'); if (x.ctls) { x.ctls(ctls, pr); nav.after(ctls); }
  poe(0, 0); return {pr, poe, fim: () => pr.fim()};
}
TELAS['prova-'] = (id, t) => {
  const x = porId(PROVAS, id); if (!x) return TELAS.explorar('', t); abaAtiva('explorar'); cabeca('Provas que se movem');
  const p = el(`<article class="lab c-${x.cor}"><div class="cab">${voltar('explorar', 'Todas as provas')}<h1 tabindex="-1">${x.nome}</h1></div><div class="duo"><div class="cena"></div><div class="corpo"></div></div></article>`); t.append(p);
  const c = $('.corpo', p), s = palco($('.cena', p), c, x); if (x.texto) c.append(el(`<div class="prosa">${rico(x.texto)}</div>`)); elos(x, c, () => `Estou vendo a prova visual “${x.nome}”. ${x.d}`);
  const k = PROVAS.indexOf(x), pr = PROVAS[(k + 1) % PROVAS.length]; c.append(el(`<p style="margin-top:22px"><a class="bt" href="#prova-${pr.id}">Próxima prova: ${pr.nome}</a></p>`)); return s.fim;
};
