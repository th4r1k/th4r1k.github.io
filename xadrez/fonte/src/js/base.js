/* base.js — utilidades, estado, gravação (aparelho e conta), sons e avisos */
const $ = id => document.getElementById(id), qa = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), pl = (n, a, b) => nf(n) + ' ' + (n === 1 ? a : b);
const sorte = n => Math.floor(Math.random() * n), pega = a => a[sorte(a.length)], embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = sorte(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const diaK = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));
/* ícones de traço */
const IC = (d => k => `<svg viewBox="0 0 24 24" aria-hidden="true">${d[k]}</svg>`)({
  volta: '<path d="M15 5l-7 7 7 7"/>', fecha: '<path d="M6 6l12 12M18 6L6 18"/>', busca: '<circle cx="10.5" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', ajustes: '<path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.600"/><circle cx="10" cy="17" r="2.600"/>',
  desfaz: '<path d="M4 9h10a5.500 5.500 0 0 1 0 11H9"/><path d="M8 4.500L3.500 9 8 13.500"/>', dica: '<path d="M9 18h6M10 21h4"/><path d="M8.500 15c-1.700-1.200-3-3-3-5.500a6.500 6.500 0 0 1 13 0c0 2.500-1.300 4.300-3 5.500z"/>', gira: '<path d="M7 4v13M3.500 7.500L7 4l3.500 3.500M17 20V7M13.500 16.500L17 20l3.500-3.500"/>', bandeira: '<path d="M6 21V4h11l-2 4 2 4H6"/>', mais: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.400"/>',
  prox: '<path d="M9 5l7 7-7 7"/>', ini: '<path d="M18 5l-7 7 7 7M7 5v14"/>', fim: '<path d="M6 5l7 7-7 7M17 5v14"/>', som: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>', ok: '<path d="M4 12.500l5 5L20 6.500"/>', cola: '<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 4V2.500h6V4M8.500 10h7M8.500 14h7"/>', lapis: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/>', pausa: '<path d="M8 5v14M16 5v14"/>', toca: '<path d="M7 4.500v15l12-7.500z"/>', olho: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', refaz: '<path d="M20 11a8 8 0 1 0-2.300 6"/><path d="M20.500 5v6h-6"/>', chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>'
});

/* ---------- estado ----------
   prog vai para a conta (banco do artefato) e fica no aparelho; cfg e loc ficam só no aparelho. */
const CHAVE = 'xadrez-v2';
const guarda = { le(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, poe(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const VAZIO = () => ({ z: 0, tat: { r: 0, n: 0, ok: 0, u: 0, h: [] }, tm: {}, vistos: '', erros: {}, dias: {}, fin: {}, ab: {}, cl: {}, vs: {}, rd: {}, bt: {}, pt: {}, rec: {} });
const CFG0 = { tab: 'azulejo', pecas: 'azulejo', nota: 'pt', som: false, coord: true, treinador: 'graves', rapido: false };
const S = Object.assign({ prog: VAZIO(), cfg: {}, loc: {} }, guarda.le(CHAVE) || {}); S.prog = Object.assign(VAZIO(), S.prog); S.cfg = Object.assign({}, CFG0, S.cfg);
/* junta dois progressos: em cada item vale o registro mais adiantado ou o mais recente */
function junta(a, b) {
  if (!b || typeof b !== 'object') return a; b = Object.assign(VAZIO(), JSON.parse(JSON.stringify(b))); if (b.z > a.z) return b; if (a.z > b.z) return a; const o = JSON.parse(JSON.stringify(a)), obj = x => x && typeof x === 'object' ? x : {};
  if ((b.tat.u || 0) > (o.tat.u || 0)) o.tat = b.tat; for (const k in obj(b.tm)) if (!o.tm[k] || b.tm[k][0] > o.tm[k][0]) o.tm[k] = b.tm[k]; if (b.vistos.length > o.vistos.length) o.vistos = b.vistos;
  for (const g of ['erros', 'ab', 'fin', 'cl', 'vs', 'pt', 'rd', 'rec']) for (const k in obj(b[g])) { const x = o[g][k], y = b[g][k]; if (x === undefined || (typeof y === 'number' ? y > x : (y.u || 0) > (x.u || 0))) o[g][k] = y; }
  for (const k in obj(b.dias)) o.dias[k] = Math.max(o.dias[k] || 0, b.dias[k]); for (const k in obj(b.bt)) { const x = o.bt[k] || [0, 0, 0], y = b.bt[k]; if (y[0] + y[1] + y[2] > x[0] + x[1] + x[2]) o.bt[k] = y; } return poda(o);
}
function poda(o) { const corta = (g, n, v) => { const k = Object.keys(o[g]); if (k.length > n) k.sort((a, b) => v(o[g][a]) - v(o[g][b])).slice(0, k.length - n).forEach(x => delete o[g][x]); }; corta('pt', 60, x => x.u || 0); corta('erros', 160, x => (x.u || 0) - (x.c > 4 ? 9e12 : 0)); const d = Object.keys(o.dias).sort(); while (d.length > 200) delete o.dias[d.shift()]; if (o.vistos.length > 7500) o.vistos = o.vistos.slice(-6000); if (o.tat.h.length > 160) o.tat.h = o.tat.h.filter((x, i, a) => i > a.length - 60 || i % 2); return o; }
const Conta = (() => {
  let ref = null, pronta = false, sujo = false, indo = false, tm = 0; const st = { modo: 'aparelho' };
  async function envia() { if (!ref || !pronta || !sujo || indo) return; indo = true; sujo = false; try { await ref.set(JSON.parse(JSON.stringify(poda(S.prog)))); st.modo = 'conta'; } catch (e) { sujo = true; if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'permission_denied')) { ref = null; sujo = false; } st.modo = 'aparelho'; } indo = false; pinta(); if (sujo && ref) { clearTimeout(tm); tm = setTimeout(envia, 9000); } }
  async function liga(aoMudar) {
    try {
      if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; ref = db.doc('data/users/' + id + '/progresso');
      ref.onSnapshot(s => { if (s.metadata.hasPendingWrites) return; if (s.exists) { const a = JSON.stringify(S.prog); S.prog = Object.assign(VAZIO(), junta(S.prog, s.data())); if (JSON.stringify(S.prog) !== a) { guarda.poe(CHAVE, S); aoMudar(); } } if (!s.metadata.fromCache) { if (!pronta) { pronta = true; st.modo = 'conta'; if (s.exists ? JSON.stringify(s.data()) !== JSON.stringify(S.prog) : tem()) { sujo = true; envia(); } } pinta(); } }, () => { ref = null; st.modo = 'aparelho'; pinta(); });
    } catch (e) { ref = null; }
  }
  const tem = () => S.prog.tat.n + Object.keys(S.prog.pt).length + Object.keys(S.prog.rd).length + Object.keys(S.prog.fin).length + Object.keys(S.prog.dias).length > 0;
  const pinta = () => qa('[data-sync]').forEach(e => { e.textContent = st.modo === 'conta' ? 'Progresso salvo na sua conta: continua igual no celular e no computador.' : 'Progresso salvo neste aparelho.'; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) envia(); });
  return { liga, pinta, suja() { sujo = true; clearTimeout(tm); tm = setTimeout(envia, 2500); }, tem };
})();
/* cofre: segunda cópia no IndexedDB. Se o localStorage sumir, o app volta dela. */
const Cofre = (() => {
  let tm = 0, db = null; const abre = () => db = db || new Promise((r, j) => { const q = indexedDB.open('xadrez', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
  const op = (modo, f) => abre().then(d => new Promise((r, j) => { const t = d.transaction('k', modo), q = f(t.objectStore('k')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => j(t.error); }));
  const grava = () => { clearTimeout(tm); tm = 0; return op('readwrite', s => s.put(JSON.stringify(S), CHAVE)).catch(() => { }); };
  return { grava, suja() { if (!tm) tm = setTimeout(grava, 1500); }, le: () => op('readonly', s => s.get(CHAVE)).then(t => t ? JSON.parse(t) : null).catch(() => null) };
})();
let tmS = 0; const tudo = () => { guarda.poe(CHAVE, S); Cofre.suja(); }; function salva(prog = true) { clearTimeout(tmS); tmS = setTimeout(tudo, 60); if (prog) Conta.suja(); }
addEventListener('pagehide', () => { guarda.poe(CHAVE, S); Cofre.grava(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { guarda.poe(CHAVE, S); Cofre.grava(); } });
/* junta um progresso que veio de fora com o que já existe aqui */
function recebe(x) { if (!x || typeof x !== 'object' || !x.prog || typeof x.prog !== 'object') return false; const p = Object.assign(VAZIO(), x.prog); if (typeof p.tat !== 'object' || typeof p.erros !== 'object' || typeof p.dias !== 'object') return false; p.z = S.prog.z; S.prog = Object.assign(VAZIO(), junta(S.prog, p)); if (x.cfg && typeof x.cfg === 'object') for (const k in CFG0) if (typeof x.cfg[k] === typeof CFG0[k]) S.cfg[k] = x.cfg[k]; if (!S.loc.nivel && x.nivel) S.loc.nivel = +x.nivel || 0; if (!S.loc.jogo && x.jogo && Array.isArray(x.jogo.h)) S.loc.jogo = x.jogo; S.loc.plano = null; salva(); return true; }
const Mala = (() => {
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, de64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), passa = async (u, F) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(F)).arrayBuffer());
  const dados = () => ({ app: 'xadrez', v: 2, em: new Date().toISOString(), prog: S.prog, cfg: S.cfg, nivel: S.loc.nivel, jogo: S.loc.jogo && !S.loc.jogo.fim ? S.loc.jogo : undefined });
  return { dados,
    async codigo() { const u = new TextEncoder().encode(JSON.stringify(dados())); if (typeof CompressionStream === 'function') try { return 'XDZ1.' + b64(await passa(u, new CompressionStream('deflate-raw'))); } catch (e) { } return 'XDZ0.' + b64(u); },
    /* aceita o código ou o conteúdo do arquivo de cópia */
    async abre(t) { t = String(t).trim(); try { if (t[0] === '{') return recebe(JSON.parse(t)); const m = /XDZ([01])\.([\w-]+)/.exec(t.replace(/\s+/g, '')); if (!m) return false; let u = de64(m[2]); if (m[1] === '1') u = await passa(u, new DecompressionStream('deflate-raw')); return recebe(JSON.parse(new TextDecoder().decode(u))); } catch (e) { return false; } }
  };
})();
/* um ponto de treino no dia de hoje; tipo alimenta o plano do dia */
function conta(tipo, n = 1) { const k = diaK(); S.prog.dias[k] = (S.prog.dias[k] || 0) + n; const h = S.loc.hoje && S.loc.hoje.d === k ? S.loc.hoje : S.loc.hoje = { d: k, f: {} }; h.f[tipo] = (h.f[tipo] || 0) + n; salva(); }
const hoje = () => S.loc.hoje && S.loc.hoje.d === diaK() ? S.loc.hoje.f : {};
function seguidos() { let n = 0; const d = new Date(); if (!S.prog.dias[diaK(d)]) d.setDate(d.getDate() - 1); while (S.prog.dias[diaK(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }

/* ---------- notação na tela ---------- */
const nota = () => S.cfg.nota, san = (p, m) => p.san(m, nota()), mv = t => `<span class="mv">${esc(t)}</span>`, linhaTxt = (p, u, n) => Regras.linha(p, u, nota(), n);
/* troca lances escritos em português num texto (Cf3, Dxh7+, 0-0) pela notação escolhida */
const reLance = /(^|[\s(…."“>;:,])((?:\d+(?:\.|…)\s?)?(?:…|\.\.\.)?)((?:[RDTBC](?:[a-h]|[1-8])?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=?[DTBC])?|[a-h][18][DTBC](?![a-z]))[+#]?[!?]{0,2})(?![a-z0-9])/g;
const TROCA = { fig: { R: '♔', D: '♕', T: '♖', B: '♗', C: '♘' }, en: { R: 'K', D: 'Q', T: 'R', B: 'B', C: 'N' } };
const emNota = t => { const T = TROCA[nota()]; return t.replace(reLance, (m, a, n, l) => a + '<span class="mv">' + n + (T ? l.replace(/[RDTBC]/g, c => T[c]) : l) + '</span>'); };
const rico = t => emNota(esc(t));

/* ---------- som: estalos sintetizados ---------- */
const Som = (() => { let c = null; const toque = (f, d, g, t = 0, tipo = 'triangle') => { const o = c.createOscillator(), a = c.createGain(), i = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(f * .5, i + d); a.gain.setValueAtTime(g, i); a.gain.exponentialRampToValueAtTime(.0001, i + d); o.connect(a).connect(c.destination); o.start(i); o.stop(i + d); };
  const ruido = (d, g, f, t = 0) => { const n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; const s = c.createBufferSource(), q = c.createBiquadFilter(), a = c.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.2; a.gain.value = g; s.buffer = b; s.connect(q).connect(a).connect(c.destination); s.start(c.currentTime + t); };
  const M = { lance: () => { ruido(.05, .7, 1500); toque(190, .07, .25); }, captura: () => { ruido(.04, .9, 2300); ruido(.07, .8, 1100, .035); toque(150, .09, .3, .03); }, xeque: () => { ruido(.05, .7, 1500); toque(620, .16, .13, .02, 'sine'); }, bom: () => { toque(660, .12, .12, 0, 'sine'); toque(990, .2, .12, .09, 'sine'); }, ruim: () => { toque(210, .2, .16, 0, 'sawtooth'); }, fim: () => { [523, 659, 784].forEach((f, i) => toque(f, .3, .1, i * .1, 'sine')); }, tique: () => toque(1200, .03, .06) };
  return { toca(n) { if (!S.cfg.som) return; try { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); M[n](); } catch (e) { } }, lance(p, cap) { this.toca(p.xeque() ? 'xeque' : cap ? 'captura' : 'lance'); } }; })();

/* ---------- avisos e cópia ---------- */
let tmA = 0; function aviso(t, ms = 2600) { let e = $('aviso'); if (!e) { e = document.createElement('div'); e.id = 'aviso'; e.className = 'aviso'; e.setAttribute('role', 'status'); } (document.querySelector('dialog[open]') || document.body).append(e); e.textContent = t; e.hidden = false; clearTimeout(tmA); tmA = setTimeout(() => e.hidden = true, ms); }
function copia(t) { const velho = () => { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;height:1px;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); return ok; }; try { return navigator.clipboard.writeText(t).then(() => true, velho); } catch (e) { return Promise.resolve(velho()); } }
const fala = t => { const e = $('voz'); if (e) e.textContent = t; };

/* ---------- dados que vêm de arquivo ---------- */
const Dados = (() => { const c = {}; const texto = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
  return {
    /* problemas: do arquivo; se ele não abrir, os poucos que vão na própria página */
    problemas() { return c.p = c.p || texto('dados/problemas.csv').catch(() => $('d-problemas').textContent.trim()).then(t => { const L = t.trim().split('\n').slice(1).map((l, i) => { const [id, fen, mv, r, tm] = l.split(','); return { id, fen, mv, r: +r, tm: tm ? tm.split(' ') : [], i }; }); L.porId = new Map(L.map(x => [x.id, x])); return L; }); },
    livro() { return c.l = c.l || texto('dados/aberturas.csv').then(t => { const m = new Map(); for (const l of t.split('\n').slice(1)) { const [k, n, e, o] = l.split(';'); if (k) m.set(k, { n: +n, eco: e, nome: o }); } return m; }).catch(() => new Map()); }
  };
})();
const chavePos = p => (p.h >>> 0).toString(36) + '.' + (p.l >>> 0).toString(36);
const ucis = s => (s.match(/[a-h][1-8][a-h][1-8][QRBN]?/g) || []).map(u => u.toLowerCase());
