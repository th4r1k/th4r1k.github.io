/* motor.js — conversa com o Stockfish (worker) e com o motor próprio. Notas em centipeões do ponto de vista de quem joga. */
const Motor = (() => {
  'use strict';
  let sf = null, estado = '', atual = null, prontoSf = null; const fila = [];
  /* ---- motor próprio num worker feito do texto dos scripts da página ---- */
  let op = null, opId = 0; const opQ = new Map();
  function operario() { if (op !== null) return op; try { const t = ['js-regras', 'js-busca', 'js-bots', 'js-operario'].map(i => $(i).textContent).join('\n'); op = new Worker(URL.createObjectURL(new Blob([t], { type: 'text/javascript' }))); op.onmessage = e => { const q = opQ.get(e.data.id); if (!q) return; opQ.delete(e.data.id); e.data.erro ? q.j(new Error(e.data.erro)) : q.r(e.data.r); }; op.onerror = () => { op = false; for (const q of opQ.values()) q.local(); opQ.clear(); }; } catch (e) { op = false; } return op; }
  function pede(f, pos, o) {
    const [fen, hist] = raiz(pos); return new Promise((r, j) => { const local = () => setTimeout(() => { try { const p = pos.copia(); if (f === 'bot') { const m = Bots.lance(p, Object.assign({}, o, { ms: Math.min(o.ms || 600, 600), prof: Math.min(o.prof || 4, 5) })); r(m ? p.uci(m) : ''); } else { const x = Busca.pensa(p, Object.assign({}, o, { ms: Math.min(o.ms, 500) })); r({ prof: x.prof, linhas: x.linhas.map(l => ({ v: l.v, pv: emUci(p, l.pv) })) }); } } catch (e) { j(e); } }, 15); const w = operario(); if (!w) return local(); const id = ++opId; opQ.set(id, { r, j, local }); w.postMessage({ id, f, fen, hist, op: o }); });
  }
  const emUci = (p, ms) => { const q = p.copia(), o = []; for (const m of ms) { o.push(q.uci(m)); q.joga(m); } return o; };
  /* posição de partida e lances até aqui, para o motor saber das repetições */
  function raiz(pos) { const p = pos.copia(), h = []; while (p.pilha.length && p.meio > 0 && h.length < 90) { const m = p.pilha[p.pilha.length - 1].m; if (m < 0) break; p.volta(); h.unshift(p.uci(m)); } return [p.fen(), h]; }
  /* ---- Stockfish ---- */
  function ligaSf() {
    return prontoSf = prontoSf || new Promise(res => { let feito = false; const fim = ok => { if (feito) return; feito = true; estado = ok ? 'sf' : 'proprio'; if (!ok && sf) { try { sf.terminate(); } catch (e) { } sf = null; } res(ok); };
      try { if (typeof WebAssembly !== 'object') return fim(false); sf = new Worker('motor/stockfish.js'); sf.onerror = () => { if (!feito) fim(false); else cai(); }; sf.onmessage = e => { const t = String(e.data); if (t === 'uciok') { sf.postMessage('setoption name Contempt value 0'); sf.postMessage('setoption name Analysis Contempt value Off'); sf.postMessage('setoption name Hash value 16'); fim(true); } else linha(t); }; sf.postMessage('uci'); setTimeout(() => fim(false), 20000); } catch (e) { fim(false); } });
  }
  function cai() { estado = 'proprio'; try { sf && sf.terminate(); } catch (e) { } sf = null; if (atual) { const t = atual; atual = null; fila.unshift(t); } anda(); }
  function linha(t) {
    const a = atual; if (!a) return; if (t.startsWith('info ') && t.includes(' pv ')) { if (/(upper|lower)bound/.test(t)) return; const g = (r, d) => { const m = r.exec(t); return m ? +m[1] : d; }, k = g(/ multipv (\d+)/, 1), d = g(/ depth (\d+)/, 0), mt = / score mate (-?\d+)/.exec(t), pv = t.slice(t.indexOf(' pv ') + 4).trim().split(' '); if (!pv[0]) return; a.L[k - 1] = { v: mt ? (+mt[1] > 0 ? 30000 - 2 * +mt[1] + 1 : -30000 - 2 * +mt[1]) : g(/ score cp (-?\d+)/, 0), mate: mt ? +mt[1] : 0, pv, d }; a.prof = d; if (a.o.info && k === Math.min(a.o.n || 1, a.max)) a.o.info({ linhas: a.L.filter(Boolean), prof: d, sf: 1 }); }
    else if (t.startsWith('bestmove')) { atual = null; const b = t.split(' ')[1]; if (a.volta) { a.volta = false; a.L = []; fila.push(a); } else if (a.morto) a.r(null); else { let L = a.L.filter(Boolean); if (!L.length && b && b !== '(none)') L = [{ v: 0, mate: 0, pv: [b], d: 0 }]; a.r({ linhas: L, prof: a.prof || 0, sf: 1 }); } anda(); }
  }
  function anda() {
    if (atual || !fila.length) return; fila.sort((x, y) => (y.o.prio || 0) - (x.o.prio || 0) || x.i - y.i); const a = fila.shift(); if (a.morto) { a.r(null); return anda(); } atual = a;
    if (estado === 'sf') { const [fen, h] = raiz(a.pos); sf.postMessage('setoption name MultiPV value ' + (a.o.n || 1)); sf.postMessage('position fen ' + fen + (h.length ? ' moves ' + h.join(' ') : '')); sf.postMessage('go' + (a.o.prof ? ' depth ' + a.o.prof : '') + (a.o.ms ? ' movetime ' + a.o.ms : '')); }
    else pede('pensa', a.pos, { prof: Math.min(a.o.prof || 12, 14), ms: Math.min(a.o.ms || 900, 2500), n: a.o.n || 1 }).then(r => { atual = null; const R = a.morto ? null : { linhas: r.linhas.map(l => ({ v: l.v, mate: Math.abs(l.v) > 29000 ? (l.v > 0 ? Math.ceil((30000 - l.v) / 2) : -Math.floor((30000 + l.v) / 2)) : 0, pv: l.pv, d: r.prof })), prof: r.prof, sf: 0 }; if (R && a.o.info) a.o.info(R); a.r(R); anda(); }, () => { atual = null; a.r(null); anda(); });
  }
  let ser = 0;
  /* o: {prof, ms, n linhas, prio, info(r), dono}. Um pedido de prioridade maior interrompe o atual, que volta para a fila. */
  function analisa(pos, o = {}) {
    if (!pos.temLance()) return Promise.resolve({ linhas: [], prof: 0, fim: 1 }); const t = { pos: pos.copia(), o, i: ++ser, L: [], max: pos.legais().length }; const p = new Promise(r => { t.r = r; }); p.para = () => { if (t.morto) return; t.morto = true; if (atual === t) { if (estado === 'sf') sf.postMessage('stop'); } else { const i = fila.indexOf(t); if (i >= 0) { fila.splice(i, 1); t.r(null); } } };
    ligaSf().then(() => { if (t.morto && t !== atual) { t.r(null); return; } fila.push(t); if (atual && (o.prio || 0) > (atual.o.prio || 0) && estado === 'sf' && !atual.volta && !atual.morto) { atual.volta = true; sf.postMessage('stop'); } anda(); }); return p;
  }
  /* para tudo o que um dono pediu */
  function para(dono) { for (const t of fila.slice()) if (!dono || t.o.dono === dono) { t.morto = true; fila.splice(fila.indexOf(t), 1); t.r(null); } if (atual && (!dono || atual.o.dono === dono)) { atual.morto = true; if (estado === 'sf') sf.postMessage('stop'); } }
  /* lance de um adversário, em UCI. O livro é decidido aqui, o resto no worker */
  async function bot(pos, b) {
    if ((b.livro || 0) > pos.pilha.length && pos.pilha.length < 30) { const L = await Dados.livro(); if (L.size) { let s = 0; const o = [], p = pos.copia(); for (const m of p.legais()) { p.joga(m); const e = L.get(chavePos(p)); p.volta(); if (e) { const w = Math.pow(e.n, .8) * ((b.fav || []).includes(p.uci(m)) ? 6 : 1); o.push([m, w]); s += w; } } let k = Math.random() * s; for (const [m, w] of o) { k -= w; if (k <= 0) return p.uci(m); } } }
    if (b.sf) { const r = await analisa(pos, { ms: b.ms || 1200, prio: 9, dono: 'bot' }); return r && r.linhas[0] ? r.linhas[0].pv[0] : ''; } return pede('bot', pos, b);
  }
  return { analisa, para, bot, liga: ligaSf, get nome() { return estado === 'sf' ? 'Stockfish 10' : estado ? 'motor próprio' : ''; } };
})();
