/* tabuleiro.js — o tabuleiro que se joga (arrastar, tocar, teclado) e os diagramas do guia. */
const Tab = (() => {
  'use strict';
  const { Pos, nome, casa, de, para, promo, flags, CAP } = Regras, L = '.pnbrqk', NOME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }, PLUR = { p: 'peões', n: 'cavalos', b: 'bispos', r: 'torres', q: 'damas', k: 'reis' };
  const cod = p => (p & 8 ? 'b' : 'w') + L[p & 7], x88 = (s, g) => g ? [7 - (s & 7), s >> 4] : [s & 7, 7 - (s >> 4)], est = (s, g) => { const [x, y] = x88(s, g); return `--x:${x};--y:${y}`; };
  const coords = g => { const f = g ? 'hgfedcba' : 'abcdefgh', r = g ? '12345678' : '87654321'; return `<div class="co" aria-hidden="true">${[...r].map((c, i) => `<i class="${i % 2 ? 'c' : 'e'}" style="--x:0;--y:${i}">${c}</i>`).join('')}${[...f].map((c, i) => `<b class="${i % 2 ? 'e' : 'c'}" style="--x:${i};--y:7">${c}</b>`).join('')}</div>`; };
  function setasSvg(S, g) {
    if (!S || !S.length) return ''; const n = v => v.toFixed(3); return '<svg class="st" viewBox="0 0 8 8" aria-hidden="true">' + S.map(s => {
      const [x0, y0] = x88(s.de, g), [x9, y9] = x88(s.para, g), x1 = x0 + .5, y1 = y0 + .5, x2 = x9 + .5, y2 = y9 + .5; if (s.de === s.para) return `<circle class="${s.c || ''}" cx="${x1}" cy="${y1}" r=".44"/>`;
      const D = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / D, uy = (y2 - y1) / D, l = s.f || .15, tx = x2 - ux * .08, ty = y2 - uy * .08, bx = tx - ux * l * 2.7, by = ty - uy * l * 2.7; return `<g class="${s.c || ''}"><path d="M${n(x1 + ux * .3)} ${n(y1 + uy * .3)}L${n(bx)} ${n(by)}" stroke-width="${l}"/><path class="po" d="M${n(tx)} ${n(ty)}L${n(bx - uy * l * 1.7)} ${n(by + ux * l * 1.7)}L${n(bx + uy * l * 1.7)} ${n(by - ux * l * 1.7)}z"/></g>`;
    }).join('') + '</svg>';
  }
  function descreve(p) { const lado = c => { const g = {}; for (let s = 0; s < 120; s++) if (!(s & 136) && p.t[s] && p.t[s] >> 3 === c) (g[L[p.t[s] & 7]] = g[L[p.t[s] & 7]] || []).push(nome(s)); return [...'kqrbnp'].filter(t => g[t]).map(t => (g[t].length > 1 ? PLUR[t] : NOME[t]) + ' ' + g[t].join(', ')).join('; '); }; return 'Brancas: ' + lado(0) + '. Pretas: ' + lado(1) + '.'; }
  /* posição de diagrama: aceita FEN sem reis ou com posições que não seriam legais numa partida */
  function solta(fen) { const t = new Uint8Array(128), c = String(fen).split(/\s+/); c[0].split('/').forEach((f, i) => { let x = 0; for (const h of f) { if (+h) x += +h; else { const p = L.indexOf(h.toLowerCase()); t[(7 - i) * 16 + x] = p | (h === h.toLowerCase() ? 8 : 0); x++; } } }); return { t, vez: c[1] === 'b' ? 1 : 0 }; }
  const lista = v => String(v || '').split(/[\s,]+/).filter(Boolean);
  function casas(v) { const o = []; for (const t of lista(v)) { const m = /^([a-h][1-8]):([a-h][1-8])$/.exec(t); if (!m) { if (/^[a-h][1-8]$/.test(t)) o.push(casa(t)); continue; } const a = casa(m[1]), b = casa(m[2]); for (let r = Math.min(a >> 4, b >> 4); r <= Math.max(a >> 4, b >> 4); r++) for (let f = Math.min(a & 7, b & 7); f <= Math.max(a & 7, b & 7); f++) o.push(r * 16 + f); } return o; }
  /* diagrama estático. o: {hl, ponto, anel, x, xeque, setas:'e2e4 d1h5*', num:'d4:1', gira, leg} */
  function diag(fen, o = {}) {
    const p = solta(fen), g = !!o.gira, m = (v, c) => casas(v).map(s => `<i class="m ${c}" style="${est(s, g)}"></i>`).join(''); let h = m(o.hl, 'hl') + m(o.xeque, 'xq'); for (let s = 0; s < 120; s++) if (!(s & 136) && p.t[s]) h += `<i class="p ${cod(p.t[s])}" style="${est(s, g)}"></i>`;
    h += m(o.ponto, 'pt') + m(o.anel, 'an') + m(o.x, 'xx') + lista(o.num).map(t => { const [s, n] = t.split(':'); return `<b class="nu" style="${est(casa(s), g)}">${n}</b>`; }).join('');
    const S = lista(o.setas).map(t => ({ de: casa(t), para: casa(t.slice(2)), c: { '*': 'k', '!': 'v', '?': 'r' }[t[4]] || '' })); return `<div class="tab di" role="img" aria-label="${o.leg ? o.leg + '. ' : ''}${descreve(p)}">${h}${setasSvg(S, g)}${o.semco ? '' : coords(g)}</div>`;
  }

  class Tabuleiro {
    /* o: {aoJogar(m), pode(cor) -> bool, aoTocar(casa), aoMudar()} */
    constructor(el, o = {}) {
      this.o = o; this.girado = !!o.girado; this.pos = new Pos(); this.el = el; el.classList.add('tab', 'vivo'); el.tabIndex = 0; el.setAttribute('role', 'application'); el.innerHTML = '<div class="ca ba"></div><div class="ca pe"></div><div class="ca so"></div><div class="ca se"></div>'; [this.ba, this.pe, this.so, this.se] = el.children; this.mapa = new Map(); this.sel = -1; this.legais = []; this.cur = -1; this.coords();
      el.addEventListener('pointerdown', e => this.desce(e)); el.addEventListener('pointermove', e => this.anda(e)); el.addEventListener('pointerup', e => this.sobe(e)); el.addEventListener('pointercancel', () => this.solta()); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('keydown', e => this.tecla(e)); el.addEventListener('blur', () => { this.cur = -1; this.pintaCur(); });
    }
    coords() { const c = this.el.querySelector('.co'); if (c) c.remove(); this.el.insertAdjacentHTML('beforeend', coords(this.girado)); }
    gira(v) { v = v === undefined ? !this.girado : !!v; if (v === this.girado) return; this.girado = v; this.coords(); this.el.classList.add('semanim'); this.mostra(this.pos, Object.assign({}, this.ops, { anima: false })); requestAnimationFrame(() => this.el.classList.remove('semanim')); }
    /* ops: {ult:[de,para], anima, setas, marcas:[{s,c}], selo:{s,c,t}} */
    mostra(pos, ops = {}) {
      this.fechaPromo(); this.sel = -1; const novo = new Map(), g = this.girado; for (let s = 0; s < 120; s++) if (!(s & 136) && pos.t[s]) novo.set(s, pos.t[s]); const livres = [], M = new Map();
      for (const [s, e] of this.mapa) { if (novo.get(s) === e.p) M.set(s, e); else livres.push([s, e]); } const falta = [...novo].filter(([s]) => !M.has(s)); if (ops.anima === false) this.pe.classList.add('ja');
      for (const [s, p] of falta) { let k = -1, dm = 99; livres.forEach(([a, e], i) => { const pr = ops.ult && ops.ult[1] === s && ops.ult[0] === a; if (e.p === p || pr) { const d = pr ? -1 : Math.abs((a >> 4) - (s >> 4)) + Math.abs((a & 7) - (s & 7)); if (d < dm) { dm = d; k = i; } } }); if (k >= 0) { const [[, e]] = livres.splice(k, 1); if (e.p !== p) { e.p = p; e.el.className = 'p ' + cod(p); } e.el.style.cssText = est(s, g); e.el.classList.add('mv'); M.set(s, e); } else { const n = document.createElement('i'); n.className = 'p ' + cod(p); n.style.cssText = est(s, g); this.pe.append(n); M.set(s, { p, el: n }); } }
      for (const [, e] of livres) { if (ops.anima === false) e.el.remove(); else { e.el.classList.add('sai'); setTimeout(() => e.el.remove(), 160); } } for (const [s, e] of M) if (this.girou !== g) e.el.style.cssText = est(s, g); this.girou = g; this.mapa = M; if (ops.anima === false) { void this.pe.offsetWidth; requestAnimationFrame(() => this.pe.classList.remove('ja')); }
      this.pos = pos; this.ops = ops; this.legais = this.o.pode ? null : []; this.pinta(); this.el.setAttribute('aria-label', 'Tabuleiro. ' + (pos.vez ? 'Pretas' : 'Brancas') + ' jogam. ' + descreve(pos)); return this;
    }
    lances() { if (!this.legais) this.legais = this.pos.legais ? this.pos.legais() : []; return this.legais; }
    pinta() {
      const g = this.girado, o = this.ops || {}, p = this.pos; let h = ''; if (o.ult) for (const s of o.ult) h += `<i class="m ul" style="${est(s, g)}"></i>`; for (const m of o.marcas || []) h += `<i class="m ${m.c}" style="${est(m.s, g)}"></i>`; if (p.xeque && o.xeque !== false && p.xeque()) h += `<i class="m xq" style="${est(p.rei[p.vez], g)}"></i>`; if (this.sel >= 0) h += `<i class="m se" style="${est(this.sel, g)}"></i>`; this.ba.innerHTML = h;
      let k = ''; if (this.sel >= 0 && !this.o.semDicas) for (const m of this.lances()) if (de(m) === this.sel && (!promo(m) || promo(m) === 5)) k += `<i class="m ${flags(m) & CAP ? 'al ca2' : 'al'}" style="${est(para(m), g)}"></i>`; if (o.selo) k += `<b class="selo ${o.selo.c}" style="${est(o.selo.s, g)}">${o.selo.t}</b>`; this.so.innerHTML = k; this.se.innerHTML = setasSvg(o.setas, g); this.pintaCur();
    }
    setas(S) { this.ops = Object.assign({}, this.ops, { setas: S }); this.pinta(); } marca(M) { this.ops = Object.assign({}, this.ops, { marcas: M }); this.pinta(); } selo(s, c, t) { this.ops = Object.assign({}, this.ops, { selo: c ? { s, c, t } : null }); this.pinta(); }
    pintaCur() { let c = this.el.querySelector('.cur'); if (this.cur < 0) { if (c) c.remove(); return; } if (!c) { c = document.createElement('i'); c.className = 'm cur'; this.el.append(c); } c.style.cssText = est(this.cur, this.girado); }
    em(e) { const r = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return -1; return this.girado ? y * 16 + 7 - x : (7 - y) * 16 + x; }
    minha(s) { const p = this.pos.t[s]; return p && this.o.pode && p >> 3 === this.pos.vez && this.o.pode(this.pos.vez); }
    desce(e) {
      if (e.button > 0 || this.promo) return; const s = this.em(e); if (s < 0) return; if (this.o.aoTocar && this.o.aoTocar(s, this) !== true) { return; } if (!this.o.pode) return; e.preventDefault(); try { this.el.setPointerCapture(e.pointerId); } catch (x) { }
      if (this.sel >= 0 && s !== this.sel) { const m = this.acha(this.sel, s); if (m) { this.vai(m, s, false); return; } } if (this.minha(s)) { const ja = this.sel === s; this.sel = s; this.pinta(); const q = this.mapa.get(s); this.arr = { s, ja, x: e.clientX, y: e.clientY, el: q && q.el, toque: e.pointerType !== 'mouse', anda: false }; } else if (this.sel >= 0) { this.sel = -1; this.pinta(); }
    }
    anda(e) {
      const a = this.arr; if (!a || !a.el) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (!a.anda && Math.hypot(dx, dy) < 5) return; if (!a.anda) { a.anda = true; a.el.classList.add('arr'); if (a.toque) a.el.classList.add('toque'); const r = this.el.getBoundingClientRect(); a.r = r; a.q = r.width / 8; }
      const px = e.clientX - a.r.left - a.q / 2, py = e.clientY - a.r.top - a.q / 2; a.el.style.transform = `translate(${px}px,${py - (a.toque ? a.q * .55 : 0)}px) scale(${a.toque ? 1.7 : 1.08})`; const s = this.em(e); if (s !== a.sobre) { a.sobre = s; const v = this.so.querySelector('.sb'); if (v) v.remove(); if (s >= 0 && this.acha(a.s, s)) this.so.insertAdjacentHTML('beforeend', `<i class="m sb" style="${est(s, this.girado)}"></i>`); }
    }
    sobe(e) { const a = this.arr; if (!a) return; this.arr = null; const s = this.em(e); if (a.anda) { a.el.classList.remove('arr', 'toque'); a.el.style.transform = ''; const m = s >= 0 && this.acha(a.s, s); if (m) { this.vai(m, s, true); return; } this.sel = a.s; this.pinta(); } else if (a.ja) { this.sel = -1; this.pinta(); } }
    solta() { const a = this.arr; this.arr = null; if (a && a.el) { a.el.classList.remove('arr', 'toque'); a.el.style.transform = ''; } }
    /* lance de a para b; clicar na torre também roca */
    acha(a, b) { const L = this.lances(); let m = L.find(x => de(x) === a && para(x) === b); if (!m && (this.pos.t[a] & 7) === 6 && this.pos.t[b] === (4 | this.pos.vez << 3) && a >> 4 === b >> 4) m = L.find(x => de(x) === a && flags(x) & (b > a ? 8 : 16)); return m; }
    vai(m, s, arrastou) { const pr = this.lances().filter(x => de(x) === de(m) && para(x) === para(m) && promo(x)); this.sel = -1; if (pr.length) { this.pedePromo(pr, para(m)); return; } this.arrastou = arrastou; this.pinta(); this.o.aoJogar && this.o.aoJogar(m, arrastou); }
    pedePromo(ms, s) {
      const [x, y] = x88(s, this.girado), v = this.pos.vez, d = document.createElement('div'); d.className = 'promo' + (y > 3 ? ' baixo' : ''); d.style.cssText = `--x:${x}`; d.innerHTML = [5, 2, 4, 3].map(p => `<button type="button" data-p="${p}" aria-label="Promover a ${NOME[L[p]]}"><i class="p ${cod(p | v << 3)}"></i></button>`).join(''); this.promo = d; this.el.append(d); this.el.classList.add('escolhe');
      const sai = e => { e.stopPropagation(); e.preventDefault(); const b = e.target.closest('button'); this.fechaPromo(); if (b) this.o.aoJogar && this.o.aoJogar(ms.find(m => promo(m) === +b.dataset.p)); else this.mostra(this.pos, this.ops); }; d.addEventListener('pointerdown', e => e.stopPropagation()); d.addEventListener('click', sai); this.fora = e => { if (!d.contains(e.target)) sai(e); }; setTimeout(() => this.promo && document.addEventListener('pointerdown', this.fora, true), 0); d.querySelector('button').focus({ preventScroll: true });
    }
    fechaPromo() { if (this.promo) { this.promo.remove(); this.promo = null; this.el.classList.remove('escolhe'); document.removeEventListener('pointerdown', this.fora, true); } }
    tecla(e) {
      const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (e.altKey || e.ctrlKey || e.metaKey) return; if (D) { e.preventDefault(); e.stopPropagation(); if (this.cur < 0) this.cur = this.sel >= 0 ? this.sel : casa('e2'); else { const g = this.girado ? -1 : 1, f = (this.cur & 7) + D[0] * g, r = (this.cur >> 4) + D[1] * g; if (f >= 0 && f < 8 && r >= 0 && r < 8) this.cur = r * 16 + f; } this.pintaCur(); const p = this.pos.t[this.cur]; this.o.fala && this.o.fala(nome(this.cur) + (p ? ', ' + NOME[L[p & 7]] + (p & 8 ? ' preto' : ' branco') : ', vazia')); }
      else if ((e.key === 'Enter' || e.key === ' ') && this.cur >= 0 && e.target === this.el) { e.preventDefault(); const s = this.cur; if (this.o.aoTocar && this.o.aoTocar(s, this) !== true) return; if (!this.o.pode) return; if (this.sel >= 0 && s !== this.sel) { const m = this.acha(this.sel, s); if (m) { this.vai(m, s, false); return; } } if (this.minha(s)) { this.sel = this.sel === s ? -1 : s; this.pinta(); } } else if (e.key === 'Escape' && this.sel >= 0) { this.sel = -1; this.pinta(); }
    }
  }
  return { Tabuleiro, diag, casas, descreve, cod, NOME, PLUR, setasSvg };
})();
