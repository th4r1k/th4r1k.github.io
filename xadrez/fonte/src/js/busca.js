/* busca.js — motor próprio, leve. Joga pelos adversários e substitui o Stockfish se ele não carregar.
   Avaliação: tabelas PeSTO (Ronald Friederich) + peões, torres, mobilidade e rei, com pesos de estilo por adversário. */
const Busca = (() => {
  'use strict';
  const { Pos, P, N, B, R, Q, K, DN, DB, DR } = typeof Regras !== 'undefined' ? Regras : require('./regras.js');
  const MG = [0, 82, 337, 365, 477, 1025, 0], EG = [0, 94, 281, 297, 512, 936, 0], FASE = [0, 0, 1, 1, 2, 4, 0], MATE = 30000;
  const tab = s => s.trim().split(/[\s,]+/).map(Number);
  const T = {
    1: [tab(`0 0 0 0 0 0 0 0 98 134 61 95 68 126 34 -11 -6 7 26 31 65 56 25 -20 -14 13 6 21 23 12 17 -23 -27 -2 -5 12 17 6 10 -25 -26 -4 -4 -10 3 3 33 -12 -35 -1 -20 -23 -15 24 38 -22 0 0 0 0 0 0 0 0`), tab(`0 0 0 0 0 0 0 0 178 173 158 134 147 132 165 187 94 100 85 67 56 53 82 84 32 24 13 5 -2 4 17 17 13 9 -3 -7 -7 -8 3 -1 4 7 -6 1 0 -5 -1 -8 13 8 8 10 13 0 2 -7 0 0 0 0 0 0 0 0`)],
    2: [tab(`-167 -89 -34 -49 61 -97 -15 -107 -73 -41 72 36 23 62 7 -17 -47 60 37 65 84 129 73 44 -9 17 19 53 37 69 18 22 -13 4 16 13 28 19 21 -8 -23 -9 12 10 19 17 25 -16 -29 -53 -12 -3 -1 18 -14 -19 -105 -21 -58 -33 -17 -28 -19 -23`), tab(`-58 -38 -13 -28 -31 -27 -63 -99 -25 -8 -25 -2 -9 -25 -24 -52 -24 -20 10 9 -1 -9 -19 -41 -17 3 22 22 22 11 8 -18 -18 -6 16 25 16 17 4 -18 -23 -3 -1 15 10 -3 -20 -22 -42 -20 -10 -5 -2 -20 -23 -44 -29 -51 -23 -15 -22 -18 -50 -64`)],
    3: [tab(`-29 4 -82 -37 -25 -42 7 -8 -26 16 -18 -13 30 59 18 -47 -16 37 43 40 35 50 37 -2 -4 5 19 50 37 37 7 -2 -6 13 13 26 34 12 10 4 0 15 15 15 14 27 18 10 4 15 16 0 7 21 33 1 -33 -3 -14 -21 -13 -12 -39 -21`), tab(`-14 -21 -11 -8 -7 -9 -17 -24 -8 -4 7 -12 -3 -13 -4 -14 2 -8 0 -1 -2 6 0 4 -3 9 12 9 14 10 3 2 -6 3 13 19 7 10 -3 -9 -12 -3 8 10 13 3 -7 -15 -14 -18 -7 -1 4 -9 -15 -27 -23 -9 -23 -5 -9 -16 -5 -17`)],
    4: [tab(`32 42 32 51 63 9 31 43 27 32 58 62 80 67 26 44 -5 19 26 36 17 45 61 16 -24 -11 7 26 24 35 -8 -20 -36 -26 -12 -1 9 -7 6 -23 -45 -25 -16 -17 3 0 -5 -33 -44 -16 -20 -9 -1 11 -6 -71 -19 -13 1 17 16 7 -37 -26`), tab(`13 10 18 15 12 12 8 5 11 13 13 11 -3 3 8 3 7 7 7 5 4 -3 -5 -3 4 3 13 1 2 1 -1 2 3 5 8 4 -5 -6 -8 -11 -4 0 -5 -1 -7 -12 -8 -16 -6 -6 0 2 -9 -9 -11 -3 -9 2 3 -1 -5 -13 4 -20`)],
    5: [tab(`-28 0 29 12 59 44 43 45 -24 -39 -5 1 -16 57 28 54 -13 -17 7 8 29 56 47 57 -27 -27 -16 -16 -1 17 -2 1 -9 -26 -9 -10 -2 -4 3 -3 -14 2 -11 -2 -5 2 14 5 -35 -8 11 2 8 15 -3 1 -1 -18 -9 10 -15 -25 -31 -50`), tab(`-9 22 22 27 27 19 10 20 -17 20 32 41 58 25 30 0 -20 6 9 49 47 35 19 9 3 22 24 45 57 40 57 36 -18 28 19 47 31 34 39 23 -16 -27 15 6 9 17 10 5 -22 -23 -30 -16 -16 -23 -36 -32 -33 -28 -22 -43 -5 -32 -20 -41`)],
    6: [tab(`-65 23 16 -15 -56 -34 2 13 29 -1 -20 -7 -8 -4 -38 -29 -9 24 2 -16 -20 6 22 -22 -17 -20 -12 -27 -30 -25 -14 -36 -49 -1 -27 -39 -46 -44 -33 -51 -14 -14 -22 -46 -44 -30 -15 -27 1 7 -8 -64 -43 -16 9 8 -15 36 12 -54 8 -28 24 14`), tab(`-74 -35 -18 -18 -11 15 4 -17 -12 17 14 17 17 38 23 11 10 17 23 15 20 45 44 13 -8 22 24 27 26 33 26 3 -18 -4 21 24 27 23 9 -11 -19 -3 11 21 23 16 7 -9 -27 -11 4 13 14 4 -5 -17 -53 -34 -21 -11 -28 -14 -24 -43`)]
  };
  /* tabelas prontas por peça e casa 0x88, já com o valor da peça */
  const TM = new Int16Array(16 * 128), TE = new Int16Array(16 * 128);
  for (let x = 1; x < 7; x++) for (let s = 0; s < 120; s++) if (!(s & 136)) { const r = s >> 4, f = s & 7; TM[x << 7 | s] = MG[x] + T[x][0][(7 - r) * 8 + f]; TE[x << 7 | s] = EG[x] + T[x][1][(7 - r) * 8 + f]; TM[(x | 8) << 7 | s] = MG[x] + T[x][0][r * 8 + f]; TE[(x | 8) << 7 | s] = EG[x] + T[x][1][r * 8 + f]; }

  const PASSADO = [0, 5, 10, 20, 38, 65, 105, 0], NEUTRO = { rei: 1, mob: 1, peao: 1, troca: 0, dama: 0 };
  let est = NEUTRO;
  const pB = new Int8Array(8), pP = new Int8Array(8), maxB = new Int8Array(8), minB = new Int8Array(8), maxP = new Int8Array(8), minP = new Int8Array(8);
  /* nota da posição em centipeões, do ponto de vista de quem joga */
  function avalia(p) {
    const t = p.t; let mg = 0, eg = 0, fase = 0, bw = 0, bb = 0, mob = 0, atkW = 0, atkB = 0, mat = 0; pB.fill(0); pP.fill(0); maxB.fill(-1); minB.fill(9); maxP.fill(-1); minP.fill(9); const kw = p.rei[0], kb = p.rei[1], tw = [], tb = [];
    for (let s = 0; s < 120; s++) {
      if (s & 136) { s += 7; continue; } const q = t[s]; if (!q) continue; const x = q & 7, pr = q & 8, sg = pr ? -1 : 1, i = q << 7 | s; mg += sg * TM[i]; eg += sg * TE[i]; fase += FASE[x];
      if (x === P) { const f = s & 7, r = s >> 4; if (pr) { pP[f]++; if (r > maxP[f]) maxP[f] = r; if (r < minP[f]) minP[f] = r; } else { pB[f]++; if (r > maxB[f]) maxB[f] = r; if (r < minB[f]) minB[f] = r; } continue; }
      if (x !== K) mat += sg * MG[x];
      if (x === N) { let n = 0; for (let k = 0; k < 8; k++) { const a = s + DN[k]; if (!(a & 136) && !(t[a] && (t[a] & 8) === pr)) n++; } mob += sg * (n - 4) * 4; if (perto(s, pr ? kw : kb) < 4) pr ? atkB += 2 : atkW += 2; }
      else if (x !== K) { if (x === B) pr ? bb++ : bw++; if (x === R) (pr ? tb : tw).push(s); const D = x === B ? DB : x === R ? DR : null, c = x === Q; let n = 0; for (let k = 0; k < (c ? 8 : 4); k++) { const e = c ? (k < 4 ? DB[k] : DR[k - 4]) : D[k]; let a = s + e; while (!(a & 136)) { if (t[a]) { if ((t[a] & 8) !== pr) n++; break; } n++; a += e; } } mob += sg * (x === B ? (n - 6) * 4 : x === R ? (n - 7) * 2 : (n - 13)); const d = perto(s, pr ? kw : kb); if (d < 4) { const w = x === Q ? 4 : x === R ? 3 : 2; pr ? atkB += w : atkW += w; } }
    }
    if (bw > 1) { mg += 22; eg += 38; } if (bb > 1) { mg -= 22; eg -= 38; } let pe = 0, pg = 0;
    for (let f = 0; f < 8; f++) {
      if (pB[f]) { if (pB[f] > 1) { pe -= 9; pg -= 18; } if (!(f && pB[f - 1]) && !(f < 7 && pB[f + 1])) { pe -= 11; pg -= 14; } const r = maxB[f]; if (maxP[f] < r && !(f && maxP[f - 1] > r) && !(f < 7 && maxP[f + 1] > r)) { pe += PASSADO[r] >> 1; pg += PASSADO[r]; const d = (r + 1) * 16 + f; if (d < 120) pg += 4 * (perto(d, kb) - perto(d, kw)); if (d < 120 && t[d]) pg -= PASSADO[r] >> 2; } }
      if (pP[f]) { if (pP[f] > 1) { pe += 9; pg += 18; } if (!(f && pP[f - 1]) && !(f < 7 && pP[f + 1])) { pe += 11; pg += 14; } const r = minP[f]; if (minB[f] > r && !(f && minB[f - 1] < r) && !(f < 7 && minB[f + 1] < r)) { pe -= PASSADO[7 - r] >> 1; pg -= PASSADO[7 - r]; const d = (r - 1) * 16 + f; if (d >= 0) pg -= 4 * (perto(d, kw) - perto(d, kb)); if (d >= 0 && t[d]) pg += PASSADO[7 - r] >> 2; } }
    }
    for (const s of tw) { const f = s & 7; if (!pB[f]) mg += pP[f] ? 12 : 24; if (s >> 4 === 6) eg += 14; } for (const s of tb) { const f = s & 7; if (!pP[f]) mg -= pB[f] ? 12 : 24; if (s >> 4 === 1) eg -= 14; }
    let rei = 0; { const f = kw & 7, r = kw >> 4; for (let k = Math.max(0, f - 1); k <= Math.min(7, f + 1); k++) { if (!pB[k]) rei -= 14; else if (r < 2 && minB[k] - r > 2) rei -= 7; } const g = kb & 7, u = kb >> 4; for (let k = Math.max(0, g - 1); k <= Math.min(7, g + 1); k++) { if (!pP[k]) rei += 14; else if (u > 5 && u - maxP[k] > 2) rei += 7; } rei += atkW * atkW - atkB * atkB; }
    mg += mob * est.mob + pe * est.peao + rei * est.rei; eg += mob * est.mob + pg * est.peao; if (fase > 24) fase = 24; let v = (mg * fase + eg * (24 - fase)) / 24;
    if (est.troca) v += est.troca * (24 - fase) * (v > 0 ? 1 : v < 0 ? -1 : 0) * .8;
    /* sem peões, vantagem pequena não ganha; e em finais ganhos, empurra o rei fraco para a borda */
    if (fase < 10) { const sp = !(pB[0] + pB[1] + pB[2] + pB[3] + pB[4] + pB[5] + pB[6] + pB[7]), sq = !(pP[0] + pP[1] + pP[2] + pP[3] + pP[4] + pP[5] + pP[6] + pP[7]); if (v > 0 && sp && mat < 450) v /= 8; else if (v < 0 && sq && mat > -450) v /= 8; else if (v > 400 && sq) v += 9 * borda(kb) + 5 * (14 - manh(kw, kb)); else if (v < -400 && sp) v -= 9 * borda(kw) + 5 * (14 - manh(kw, kb)); }
    v = v | 0; return (p.vez ? -v : v) + 10;
  }
  const perto = (a, b) => Math.max(Math.abs((a >> 4) - (b >> 4)), Math.abs((a & 7) - (b & 7))), manh = (a, b) => Math.abs((a >> 4) - (b >> 4)) + Math.abs((a & 7) - (b & 7)), borda = s => { const f = s & 7, r = s >> 4; return Math.max(3 - f, f - 4) + Math.max(3 - r, r - 4); };

  /* tabela de transposição */
  const TT = 1 << 18, kh = new Int32Array(TT), kl = new Int32Array(TT), km = new Int32Array(TT), kv = new Int16Array(TT), kd = new Int8Array(TT), kf = new Uint8Array(TT);
  let nos = 0, fimEm = 0, para = false, maxNos = 0; const mat1 = new Int32Array(128), mat2 = new Int32Array(128), hist = new Int32Array(16 * 128);
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  function ordena(p, L, tt, ply) { const s = new Int32Array(L.length), t = p.t; for (let i = 0; i < L.length; i++) { const m = L[i], f = m >> 17, a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7; s[i] = m === tt ? 1e9 : f & 1 ? 1e8 + (f & 2 ? 100 : VAL[t[b] & 7]) * 100 - VAL[t[a] & 7] / 10 + pr * 1000 : pr === Q ? 9e7 : m === mat1[ply] ? 8e7 : m === mat2[ply] ? 7e7 : hist[t[a] << 7 | b]; } return s; }
  const pega = (L, s, i) => { let k = i; for (let j = i + 1; j < L.length; j++) if (s[j] > s[k]) k = j; if (k !== i) { const m = L[i], v = s[i]; L[i] = L[k]; s[i] = s[k]; L[k] = m; s[k] = v; } return L[i]; };
  function quieta(p, a, b, ply) {
    if (!(++nos & 1023) && (Date.now() > fimEm || (maxNos && nos > maxNos))) para = true; if (para) return 0; const xq = p.xeque(); let v = -MATE; if (!xq) { v = avalia(p); if (v >= b || ply > 60) return v; if (v > a) a = v; } const L = p.gera(!xq), s = ordena(p, L, 0, ply), base = v; let n = 0;
    for (let i = 0; i < L.length; i++) { const m = pega(L, s, i); if (!xq && !(m >> 14 & 7) && base + VAL[p.t[m >> 7 & 127] & 7] + 180 < a) continue; if (!xq && VAL[p.t[m & 127] & 7] > VAL[p.t[m >> 7 & 127] & 7] + 50 && !(m >> 14 & 7) && p.troca(m) < 0) continue; if (!p.joga(m)) continue; n++; const w = -quieta(p, -b, -a, ply + 1); p.volta(); if (para) return 0; if (w > v) { v = w; if (w > a) { a = w; if (a >= b) break; } } }
    return xq && !n ? -MATE + ply : v;
  }
  function nega(p, d, a, b, ply, nulo) {
    const xq = p.xeque(); if (xq) d++; if (d <= 0) return quieta(p, a, b, ply); if (!(++nos & 1023) && (Date.now() > fimEm || (maxNos && nos > maxNos))) para = true; if (para) return 0; if (p.meio >= 100 || p.repete() > 1 || p.morta()) return 0; if (ply > 90) return avalia(p);
    const i = (p.l ^ p.h >>> 7) & TT - 1; let tm = 0; const a0 = a; if (kh[i] === p.h && kl[i] === p.l) { tm = km[i]; if (kd[i] >= d && b - a === 1) { let v = kv[i]; if (v > MATE - 200) v -= ply; else if (v < 200 - MATE) v += ply; const f = kf[i]; if (f === 1 || (f === 2 && v >= b) || (f === 3 && v <= a)) return v; } }
    if (!xq && nulo && b - a === 1 && d > 2 && Math.abs(b) < 9000) { let pec = false; for (let s = 0; s < 120 && !pec; s++) { const q = p.t[s]; if (!(s & 136) && q && (q >> 3) === p.vez && (q & 7) > 1 && (q & 7) < 6) pec = true; } if (pec && avalia(p) >= b) { p.passa(); const v = -nega(p, d - 3 - (d >> 3), -b, 1 - b, ply + 1, false); p.despassa(); if (para) return 0; if (v >= b) return b; } }
    const L = p.gera(), s = ordena(p, L, tm, ply); let n = 0, best = -MATE, bm = 0;
    for (let k = 0; k < L.length; k++) {
      const m = pega(L, s, k), cap = m >> 17 & 1 || m >> 14 & 7, pc = p.t[m & 127]; if (!p.joga(m)) continue; n++; let v; if (n === 1) v = -nega(p, d - 1, -b, -a, ply + 1, true); else { let r = d > 2 && n > 3 && !cap && !xq ? 1 + (n > 10 ? 1 : 0) + (d > 6 ? 1 : 0) : 0; v = -nega(p, d - 1 - r, -a - 1, -a, ply + 1, true); if (v > a && r) v = -nega(p, d - 1, -a - 1, -a, ply + 1, true); if (v > a && v < b) v = -nega(p, d - 1, -b, -a, ply + 1, true); }
      p.volta(); if (para) return 0; if (v > best) { best = v; bm = m; if (v > a) { a = v; if (a >= b) { if (!cap) { if (mat1[ply] !== m) { mat2[ply] = mat1[ply]; mat1[ply] = m; } hist[pc << 7 | m >> 7 & 127] += d * d; } break; } } }
    }
    if (!n) return xq ? -MATE + ply : 0; kh[i] = p.h; kl[i] = p.l; km[i] = bm; kd[i] = d; kf[i] = best >= b ? 2 : best > a0 ? 1 : 3; kv[i] = best > MATE - 200 ? best + ply : best < 200 - MATE ? best - ply : best; return best;
  }
  const linhaDe = (p, m, max) => { const o = [m]; const q = p.copia(); q.joga(m); while (o.length < max) { const i = (q.l ^ q.h >>> 7) & TT - 1; if (kh[i] !== q.h || kl[i] !== q.l || !km[i]) break; const k = q.legais().find(x => x === km[i]); if (!k) break; o.push(k); q.joga(k); if (q.repete() > 2) break; } return o; };
  /* notas da raiz. n = quantas linhas com nota exata (multi-PV); folga = quanto abaixo da melhor ainda interessa */
  function pensa(pos, { prof = 6, ms = 1000, n = 1, folga = 0, estilo = null, nosMax = 0, info = null } = {}) {
    const p = pos.copia(); est = Object.assign({}, NEUTRO, estilo || {}); nos = 0; para = false; maxNos = nosMax; fimEm = Date.now() + ms; mat1.fill(0); mat2.fill(0); for (let i = 0; i < hist.length; i++) hist[i] >>= 3; if (estilo) { kh.fill(0); kl.fill(0); }
    let raiz = p.legais().map(m => ({ m, v: -MATE, e: false })); if (!raiz.length) return { linhas: [], prof: 0, nos }; let feito = null, pf = 0;
    for (let d = 1; d <= prof; d++) {
      const atual = raiz.map(r => ({ m: r.m, v: -MATE, e: false })); let k = 0; const vs = [];
      for (const r of atual) { const corte = vs.length >= n ? vs[n - 1] - folga : -MATE; p.joga(r.m); let v; if (k === 0 || corte === -MATE) { v = -nega(p, d - 1, -MATE, folga ? MATE : -corte, 1, true); r.e = true; } else { v = -nega(p, d - 1, -corte - 1, -corte, 1, true); if (v > corte && !para) { v = -nega(p, d - 1, -MATE, -corte, 1, true); r.e = true; } } p.volta(); if (para) break; r.v = v; vs.push(v); vs.sort((x, y) => y - x); k++; }
      if (para && d > 1) { break; } atual.sort((x, y) => y.v - x.v || (y.e ? 1 : 0) - (x.e ? 1 : 0)); raiz = atual; feito = atual; pf = d; if (info) info(d, atual[0]); if (Math.abs(atual[0].v) > MATE - d - 1 && n === 1) break; if (Date.now() > fimEm - ms * .45 && ms < 60000) break;
    }
    const linhas = (feito || raiz).slice(0, folga ? 999 : n).map(r => ({ m: r.m, v: r.v, pv: linhaDe(p, r.m, 10) })); est = NEUTRO; return { linhas, prof: pf, nos };
  }
  return { pensa, avalia, MATE, VAL, estilo: e => { est = Object.assign({}, NEUTRO, e || {}); } };
})();
if (typeof module !== 'undefined') module.exports = Busca;
