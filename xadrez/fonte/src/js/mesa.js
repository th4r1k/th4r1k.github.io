/* mesa.js — a tela com tabuleiro, usada por partida, treinos e análise */
class Linha {
  constructor(fen) { this.ini = new Regras.Pos(fen); this.pos = this.ini.copia(); this.L = []; this.i = 0; }
  poe(m) { this.L.length = this.i; this.L.push(m); this.pos.joga(m); this.i++; } vai(i) { i = Math.max(0, Math.min(this.L.length, i)); while (this.i > i) { this.pos.volta(); this.i--; } while (this.i < i) this.pos.joga(this.L[this.i++]); }
  get ult() { const m = this.i && this.L[this.i - 1]; return m ? [Regras.de(m), Regras.para(m)] : null; } em(i) { const p = this.ini.copia(); for (let k = 0; k < i; k++) p.joga(this.L[k]); return p; }
  /* lances como botões: marcas é um mapa indice -> classe */
  html(marcas = {}) { const p = this.ini.copia(); let h = ''; this.L.forEach((m, i) => { if (!p.vez) h += `<span>${p.num}.</span>`; else if (!i) h += `<span>${p.num}…</span>`; h += `<button type="button" data-i="${i + 1}" class="${i + 1 === this.i ? 'on ' : ''}${marcas[i] || ''}">${esc(san(p, m))}${{ grave: '??', erro: '?', imp: '?!' }[marcas[i]] || ''}</button>`; p.joga(m); }); return h; }
}
const Mesa = (() => {
  let modo = {}, tab = null; const T = () => tab = tab || new Tab.Tabuleiro($('mTab'), { pode: c => modo.pode ? modo.pode(c) : false, aoJogar: (m, a) => modo.aoJogar && modo.aoJogar(m, a), fala });
  /* m: {tit, volta, pode, aoJogar, aoTocar, aoSair, aoIr(i), teclas, mais()} */
  function abre(m) { fecha(); modo = m; const t = T(); t.o.aoTocar = m.aoTocar || null; t.o.semDicas = !!m.semDicas; $('mTit').textContent = m.tit; $('mVolta').href = m.volta || '#treinar'; $('mMais').hidden = !m.mais; $('mSom').hidden = !!m.semSom; pintaSom(); $('mCima').hidden = $('mBaixo').hidden = true; $('mAval').hidden = true; $('mLances').hidden = true; fx(); $('mPn').innerHTML = ''; acoes([]); t.mapa.forEach(e => e.el.remove()); t.mapa.clear(); t.girado = false; t.coords(); }
  function fecha() { const m = modo; modo = {}; if (m.aoSair) m.aoSair(); if (tab) tab.fechaPromo(); }
  const pintaSom = () => { $('mSom').innerHTML = IC(S.cfg.som ? 'som' : 'mudo'); $('mSom').setAttribute('aria-label', S.cfg.som ? 'Desligar o som' : 'Ligar o som'); };
  function fx(cls, h) { const e = $('mFx'); e.className = 'fx ' + (cls || ''); e.innerHTML = h || ''; e.hidden = !h; }
  /* A: {i ícone, t rótulo, f ação, pr principal, off, on} */
  function acoes(A) { const e = $('mAc'); e.innerHTML = A.map((a, i) => `<button type="button" data-a="${i}" class="${a.pr ? 'pr' : ''}"${a.off ? ' disabled' : ''}${a.on !== undefined ? ` aria-pressed="${!!a.on}"` : ''}>${a.i ? IC(a.i) : ''}<span>${a.t}</span></button>`).join(''); e.hidden = !A.length; e.style.gridAutoColumns = ''; e.style.gridTemplateColumns = A.map(a => a.pr ? '1.7fr' : '1fr').join(' '); e.A = A; }
  function aval(v, vez) { const e = $('mAval'); e.hidden = v === null; if (v === null) return; const b = Trei.chance(vez ? -v : v); e.firstElementChild.style.width = Math.max(2, Math.min(98, b)) + '%'; e.setAttribute('aria-label', 'Avaliação: ' + Trei.palavras(v, vez)); }
  function lances(h, idx) { const e = $('mLances'); e.hidden = !h; if (h === null) return; e.innerHTML = h; const on = e.querySelector('.on'); if (on) { if (e.scrollWidth > e.clientWidth + 4) e.scrollLeft = on.offsetLeft - e.clientWidth / 2 + 30; else e.scrollTop = on.offsetTop - e.clientHeight / 2; } }
  const lin = (id, h) => { const e = $(id); e.innerHTML = h; e.hidden = !h; }; const cima = h => lin('mCima', h), baixo = h => lin('mBaixo', h), painel = h => { $('mPn').innerHTML = h; };
  function liga() {
    $('mAc').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $('mAc').A[+b.dataset.a].f(b); }); $('mLances').addEventListener('click', e => { const b = e.target.closest('button'); if (b && modo.aoIr) modo.aoIr(+b.dataset.i); }); $('mSom').addEventListener('click', () => { S.cfg.som = !S.cfg.som; salva(false); pintaSom(); Som.toca('lance'); }); $('mMais').addEventListener('click', () => modo.mais && modo.mais());
    addEventListener('keydown', e => { if ($('t-mesa').hidden || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -999, ArrowDown: 999 }[e.key]; if (k && modo.anda && document.activeElement !== $('mTab')) { e.preventDefault(); modo.anda(k); } else if (modo.teclas && modo.teclas[e.key]) { e.preventDefault(); modo.teclas[e.key](); } });
  }
  /* resposta a cliques dentro do painel ou da faixa: data-x="nome" chama modo.x[nome] */
  document.addEventListener('click', e => { const b = e.target.closest('#t-mesa [data-x]'); if (b && modo.x && modo.x[b.dataset.x]) { e.preventDefault(); modo.x[b.dataset.x](b); } });
  return { abre, fecha, fx, acoes, aval, lances, cima, baixo, painel, liga, get tab() { return T(); }, get modo() { return modo; } };
})();
const capturadas = (p, cor) => { const n = [0, 8, 2, 2, 2, 1]; for (let s = 0; s < 120; s++) if (!(s & 136) && p.t[s] && p.t[s] >> 3 === 1 - cor && (p.t[s] & 7) < 6) n[p.t[s] & 7]--; let h = ''; for (const x of [5, 4, 3, 2, 1]) for (let i = 0; i < Math.max(0, n[x]); i++) h += `<i class="p ${Tab.cod(x | (1 - cor) << 3)}"></i>`; const d = Trei.material(p) * (cor ? -1 : 1); return h || d > 0 ? `<span class="cap" aria-hidden="true">${h}${d > 0 ? `<em>+${d}</em>` : ''}</span>` : ''; };
