/* regras.js — tabuleiro, lances legais, notação, FEN e PGN. Sem dependência de tela: roda na página, no worker e no Node.
   Casas em 0x88 (a1 = 0, h1 = 7, a8 = 112). Peças: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; pretas somam 8. */
const Regras = (() => {
  'use strict';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, PRETA = 8;
  const LET = '.pnbrqk', CAP = 1, EP = 2, DUPLO = 4, ROQP = 8, ROQG = 16;
  const DN = [33, 31, 18, 14, -33, -31, -18, -14], DB = [17, 15, -17, -15], DR = [16, 1, -16, -1], DK = [16, 1, -16, -1, 17, 15, -17, -15];
  const RAIOS = { [B]: DB, [R]: DR, [Q]: DK };
  const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const PT = { p: '', n: 'C', b: 'B', r: 'T', q: 'D', k: 'R' }, FIG = { p: '', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' }, EN = { p: '', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };
  const nome = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1), casa = t => (t.charCodeAt(1) - 49 << 4) + t.charCodeAt(0) - 97;
  const de = m => m & 127, para = m => m >> 7 & 127, promo = m => m >> 14 & 7, flags = m => m >> 17;
  const faz = (a, b, p, f) => a | b << 7 | p << 14 | f << 17;

  /* hash de Zobrist em duas metades de 32 bits, com gerador de semente fixa */
  let sem = 0x9e3779b9; const rnd = () => { sem ^= sem << 13; sem ^= sem >>> 17; sem ^= sem << 5; return sem | 0; };
  const ZH = new Int32Array(15 * 128), ZL = new Int32Array(15 * 128), ZR = new Int32Array(32), ZE = new Int32Array(16); let ZVH, ZVL;
  for (let i = 0; i < ZH.length; i++) { ZH[i] = rnd(); ZL[i] = rnd(); } for (let i = 0; i < 32; i++) ZR[i] = rnd(); for (let i = 0; i < 16; i++) ZE[i] = rnd(); ZVH = rnd(); ZVL = rnd();
  /* que direitos de roque caem quando algo sai de uma casa ou chega nela: 1 K, 2 Q, 4 k, 8 q */
  const TIRA = new Uint8Array(128).fill(15); TIRA[4] = 12; TIRA[7] = 14; TIRA[0] = 13; TIRA[116] = 3; TIRA[119] = 11; TIRA[112] = 7;

  class Pos {
    constructor(fen) { this.t = new Uint8Array(128); this.rei = [0, 0]; this.pilha = []; this.le(fen || INICIAL); }
    /* lê uma FEN; aceita só o primeiro campo. Lança erro com texto que dá para mostrar a quem digitou */
    le(fen) {
      const c = String(fen).trim().split(/\s+/), fs = c[0].split('/'); if (fs.length !== 8) throw new Error('A FEN precisa de 8 fileiras separadas por "/"; esta tem ' + fs.length + '.');
      const t = new Uint8Array(128); let kw = -1, kb = -1;
      fs.forEach((f, i) => {
        const r = 7 - i; let x = 0;
        for (const ch of f) {
          if (ch >= '1' && ch <= '8') { x += +ch; continue; } const p = LET.indexOf(ch.toLowerCase()); if (p < 1) throw new Error('"' + ch + '" não é uma peça (fileira ' + (r + 1) + ').'); if (x > 7) throw new Error('A fileira ' + (r + 1) + ' tem mais de 8 casas.');
          const preta = ch === ch.toLowerCase(), s = r * 16 + x; if (p === P && (r === 0 || r === 7)) throw new Error('Há peão na fileira ' + (r + 1) + ', o que é impossível.');
          if (p === K) { if (preta) { if (kb >= 0) throw new Error('Há mais de um rei preto.'); kb = s; } else { if (kw >= 0) throw new Error('Há mais de um rei branco.'); kw = s; } } t[s] = p | (preta ? PRETA : 0); x++;
        }
        if (x !== 8) throw new Error('A fileira ' + (r + 1) + ' soma ' + x + ' casas; deveria somar 8.');
      });
      if (kw < 0 || kb < 0) throw new Error('Falta o rei ' + (kw < 0 ? 'branco.' : 'preto.'));
      this.t = t; this.rei = [kw, kb]; this.vez = c[1] === 'b' ? 1 : 0; this.roq = 0; const q = c[2] || '-';
      if (q.includes('K') && t[4] === K && t[7] === R) this.roq |= 1; if (q.includes('Q') && t[4] === K && t[0] === R) this.roq |= 2; if (q.includes('k') && t[116] === (K | 8) && t[119] === (R | 8)) this.roq |= 4; if (q.includes('q') && t[116] === (K | 8) && t[112] === (R | 8)) this.roq |= 8;
      this.ep = /^[a-h][36]$/.test(c[3] || '') ? casa(c[3]) : -1; if (this.ep >= 0) { const s = this.ep, d = this.vez ? 16 : -16; if (t[s] || t[s + d] !== (P | (this.vez ? 0 : 8))) this.ep = -1; }
      this.meio = Math.max(0, parseInt(c[4]) || 0); this.num = Math.max(1, parseInt(c[5]) || 1); this.pilha = []; this.zera(); if (this.atacada(this.rei[1 - this.vez], this.vez)) throw new Error('O rei de quem acabou de jogar está em xeque: posição impossível.'); return this;
    }
    zera() { let h = this.vez ? ZVH : 0, l = this.vez ? ZVL : 0; for (let s = 0; s < 120; s++) if (!(s & 136) && this.t[s]) { h ^= ZH[this.t[s] << 7 | s]; l ^= ZL[this.t[s] << 7 | s]; } h ^= ZR[this.roq]; l ^= ZR[this.roq + 16]; const e = this.epVale(); if (e >= 0) { h ^= ZE[e & 7]; l ^= ZE[(e & 7) + 8]; } this.h = h; this.l = l; }
    /* o en passant só conta para repetição se houver peão pronto para capturar */
    epVale() { const e = this.ep; if (e < 0) return -1; const d = this.vez ? 16 : -16, p = P | this.vez << 3; return (!((e + d + 1) & 136) && this.t[e + d + 1] === p) || (!((e + d - 1) & 136) && this.t[e + d - 1] === p) ? e : -1; }
    fen(curta) {
      let o = ''; for (let r = 7; r >= 0; r--) { let v = 0; for (let f = 0; f < 8; f++) { const p = this.t[r * 16 + f]; if (!p) { v++; continue; } if (v) { o += v; v = 0; } const c = LET[p & 7]; o += p & 8 ? c : c.toUpperCase(); } if (v) o += v; if (r) o += '/'; }
      const q = (this.roq & 1 ? 'K' : '') + (this.roq & 2 ? 'Q' : '') + (this.roq & 4 ? 'k' : '') + (this.roq & 8 ? 'q' : '') || '-', e = this.epVale(); o += (this.vez ? ' b ' : ' w ') + q + ' ' + (e < 0 ? '-' : nome(e)); return curta ? o : o + ' ' + this.meio + ' ' + this.num;
    }
    copia() { const p = Object.create(Pos.prototype); p.t = this.t.slice(); p.rei = this.rei.slice(); p.vez = this.vez; p.roq = this.roq; p.ep = this.ep; p.meio = this.meio; p.num = this.num; p.h = this.h; p.l = this.l; p.pilha = this.pilha.slice(); return p; }
    /* a casa s é atacada pela cor c? */
    atacada(s, c) {
      const t = this.t, cor = c << 3, d = c ? 16 : -16; if (!((s + d + 1) & 136) && t[s + d + 1] === (P | cor)) return true; if (!((s + d - 1) & 136) && t[s + d - 1] === (P | cor)) return true;
      for (let i = 0; i < 8; i++) { const a = s + DN[i]; if (!(a & 136) && t[a] === (N | cor)) return true; const b = s + DK[i]; if (!(b & 136) && t[b] === (K | cor)) return true; }
      for (let i = 0; i < 4; i++) { let a = s + DR[i]; while (!(a & 136)) { const p = t[a]; if (p) { if (p === (R | cor) || p === (Q | cor)) return true; break; } a += DR[i]; } a = s + DB[i]; while (!(a & 136)) { const p = t[a]; if (p) { if (p === (B | cor) || p === (Q | cor)) return true; break; } a += DB[i]; } } return false;
    }
    /* todas as casas de onde a cor c ataca s; ocup permite "tirar" peças (raio X) */
    atacantes(s, c, sem) {
      const t = this.t, cor = c << 3, d = c ? 16 : -16, o = [], v = a => !(a & 136) && !(sem && sem.has(a)) ? t[a] : 0; if (v(s + d + 1) === (P | cor)) o.push(s + d + 1); if (v(s + d - 1) === (P | cor)) o.push(s + d - 1);
      for (let i = 0; i < 8; i++) { if (v(s + DN[i]) === (N | cor)) o.push(s + DN[i]); if (v(s + DK[i]) === (K | cor)) o.push(s + DK[i]); }
      for (const [ds, x] of [[DR, R], [DB, B]]) for (const e of ds) { let a = s + e; while (!(a & 136)) { const p = v(a); if (p) { if (p === (x | cor) || p === (Q | cor)) o.push(a); break; } a += e; } } return o;
    }
    /* casas que a peça em s ataca, ocupadas ou não */
    alcance(s) {
      const t = this.t, p = t[s], x = p & 7, o = []; if (!p) return o; if (x === P) { const d = p & 8 ? -16 : 16; for (const e of [d + 1, d - 1]) if (!((s + e) & 136)) o.push(s + e); return o; }
      if (x === N || x === K) { for (const e of x === N ? DN : DK) if (!((s + e) & 136)) o.push(s + e); return o; } for (const e of RAIOS[x]) { let a = s + e; while (!(a & 136)) { o.push(a); if (t[a]) break; a += e; } } return o;
    }
    xeque() { return this.atacada(this.rei[this.vez], 1 - this.vez); }
    /* lances pseudolegais; so = apenas capturas e promoções */
    gera(so) {
      const t = this.t, v = this.vez, cor = v << 3, o = [], d = v ? -16 : 16, f1 = v ? 6 : 1, f8 = v ? 0 : 7;
      for (let s = 0; s < 120; s++) {
        if (s & 136) { s += 7; continue; } const p = t[s]; if (!p || (p & 8) !== cor) continue; const x = p & 7;
        if (x === P) {
          let a = s + d; if (!t[a]) { if (a >> 4 === f8) { o.push(faz(s, a, Q, 0), faz(s, a, N, 0), faz(s, a, R, 0), faz(s, a, B, 0)); } else if (!so) { o.push(faz(s, a, 0, 0)); if (s >> 4 === f1 && !t[a + d]) o.push(faz(s, a + d, 0, DUPLO)); } }
          for (let k = -1; k < 2; k += 2) { a = s + d + k; if (a & 136) continue; const q = t[a]; if (q && (q & 8) !== cor) { if (a >> 4 === f8) o.push(faz(s, a, Q, CAP), faz(s, a, N, CAP), faz(s, a, R, CAP), faz(s, a, B, CAP)); else o.push(faz(s, a, 0, CAP)); } else if (a === this.ep && !q) o.push(faz(s, a, 0, CAP | EP)); }
        } else if (x === N || x === K) {
          const D = x === N ? DN : DK; for (let i = 0; i < 8; i++) { const a = s + D[i]; if (a & 136) continue; const q = t[a]; if (!q) { if (!so) o.push(faz(s, a, 0, 0)); } else if ((q & 8) !== cor) o.push(faz(s, a, 0, CAP)); }
          if (x === K && !so) { const c = v * 112; if (this.roq & (v ? 4 : 1) && !t[c + 5] && !t[c + 6] && !this.atacada(c + 4, 1 - v) && !this.atacada(c + 5, 1 - v)) o.push(faz(s, c + 6, 0, ROQP)); if (this.roq & (v ? 8 : 2) && !t[c + 3] && !t[c + 2] && !t[c + 1] && !this.atacada(c + 4, 1 - v) && !this.atacada(c + 3, 1 - v)) o.push(faz(s, c + 2, 0, ROQG)); }
        } else { const D = RAIOS[x]; for (let i = 0; i < D.length; i++) { let a = s + D[i]; while (!(a & 136)) { const q = t[a]; if (!q) { if (!so) o.push(faz(s, a, 0, 0)); } else { if ((q & 8) !== cor) o.push(faz(s, a, 0, CAP)); break; } a += D[i]; } } }
      } return o;
    }
    /* faz o lance; devolve false (e desfaz) se deixar o próprio rei em xeque */
    joga(m) {
      const t = this.t, a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7, f = m >> 17, v = this.vez, p = t[a]; let cs = b; if (f & EP) cs = b + (v ? 16 : -16); const c = t[cs];
      this.pilha.push({ m, c, roq: this.roq, ep: this.ep, meio: this.meio, h: this.h, l: this.l }); let h = this.h, l = this.l; const e0 = this.epVale(); if (e0 >= 0) { h ^= ZE[e0 & 7]; l ^= ZE[(e0 & 7) + 8]; }
      if (c) { h ^= ZH[c << 7 | cs]; l ^= ZL[c << 7 | cs]; t[cs] = 0; } const q = pr ? pr | v << 3 : p; h ^= ZH[p << 7 | a] ^ ZH[q << 7 | b]; l ^= ZL[p << 7 | a] ^ ZL[q << 7 | b]; t[a] = 0; t[b] = q; if ((p & 7) === K) this.rei[v] = b;
      if (f & 24) { const x = f & ROQP ? b + 1 : b - 2, y = f & ROQP ? b - 1 : b + 1, r = t[x]; t[x] = 0; t[y] = r; h ^= ZH[r << 7 | x] ^ ZH[r << 7 | y]; l ^= ZL[r << 7 | x] ^ ZL[r << 7 | y]; }
      const rq = this.roq & TIRA[a] & TIRA[b]; if (rq !== this.roq) { h ^= ZR[this.roq] ^ ZR[rq]; l ^= ZR[this.roq + 16] ^ ZR[rq + 16]; this.roq = rq; } this.ep = f & DUPLO ? b + (v ? 16 : -16) : -1; this.meio = c || (p & 7) === P ? 0 : this.meio + 1; if (v) this.num++; this.vez = 1 - v; h ^= ZVH; l ^= ZVL;
      const e1 = this.epVale(); if (e1 >= 0) { h ^= ZE[e1 & 7]; l ^= ZE[(e1 & 7) + 8]; } this.h = h; this.l = l; if (this.atacada(this.rei[v], 1 - v)) { this.volta(); return false; } return true;
    }
    volta() {
      const u = this.pilha.pop(); if (!u) return 0; const t = this.t, m = u.m, a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7, f = m >> 17, v = 1 - this.vez; this.vez = v; if (v) this.num--; const p = pr ? P | v << 3 : t[b]; t[a] = p; t[b] = 0; if (u.c) t[f & EP ? b + (v ? 16 : -16) : b] = u.c; if ((p & 7) === K) this.rei[v] = a;
      if (f & 24) { const x = f & ROQP ? b + 1 : b - 2, y = f & ROQP ? b - 1 : b + 1; t[x] = t[y]; t[y] = 0; } this.roq = u.roq; this.ep = u.ep; this.meio = u.meio; this.h = u.h; this.l = u.l; return m;
    }
    passa() { this.pilha.push({ m: -1, c: 0, roq: this.roq, ep: this.ep, meio: this.meio, h: this.h, l: this.l }); const e = this.epVale(); if (e >= 0) { this.h ^= ZE[e & 7]; this.l ^= ZE[(e & 7) + 8]; } this.ep = -1; this.vez = 1 - this.vez; this.h ^= ZVH; this.l ^= ZVL; this.meio++; }
    despassa() { const u = this.pilha.pop(); this.vez = 1 - this.vez; this.roq = u.roq; this.ep = u.ep; this.meio = u.meio; this.h = u.h; this.l = u.l; }
    legais(so) { return this.gera(so).filter(m => this.joga(m) && (this.volta(), true)); }
    temLance() { for (const m of this.gera()) if (this.joga(m)) { this.volta(); return true; } return false; }
    mate() { return this.xeque() && !this.temLance(); }
    afogado() { return !this.xeque() && !this.temLance(); }
    repete() { let n = 1; const L = this.pilha; for (let i = L.length - 1, k = 0; i >= 0 && k < this.meio; i--, k++) if (L[i].h === this.h && L[i].l === this.l) n++; return n; }
    /* material que não dá mate a ninguém, nem com ajuda */
    morta() { const c = [[], []], cor = []; for (let s = 0; s < 120; s++) if (!(s & 136) && this.t[s]) { const x = this.t[s] & 7; if (x === K) continue; if (x === P || x === R || x === Q) return false; c[this.t[s] >> 3].push(x); if (x === B) cor.push((s + (s >> 4)) & 1); } const n = c[0].length + c[1].length; return n < 2 || (n === cor.length && cor.every(x => x === cor[0])); }
    /* a cor c ainda consegue, em tese, dar mate? decide empate quando cai a bandeira do outro */
    podeMatar(c) { let n = 0, bs = 0, outro = 0; for (let s = 0; s < 120; s++) if (!(s & 136) && this.t[s]) { const x = this.t[s] & 7, d = this.t[s] >> 3; if (x === K) continue; if (d !== c) { outro++; continue; } if (x === P || x === R || x === Q) return true; if (x === N) n++; else bs++; } return n + bs > 1 || (n + bs === 1 && outro > 0); }
    /* '' se a partida segue; senão o motivo do fim */
    fim() { if (!this.temLance()) return this.xeque() ? 'mate' : 'afogamento'; if (this.morta()) return 'material'; if (this.meio >= 150) return '75 lances'; const r = this.repete(); if (r >= 5) return 'quíntupla repetição'; if (this.meio >= 100) return '50 lances'; if (r >= 3) return 'repetição'; return ''; }

    uci(m) { return nome(de(m)) + nome(para(m)) + (promo(m) ? LET[promo(m)] : ''); }
    deUci(u) { const a = casa(u), b = casa(u.slice(2)), p = u[4] ? LET.indexOf(u[4].toLowerCase()) : 0; for (const m of this.gera()) if (de(m) === a && para(m) === b && promo(m) === p && this.joga(m)) { this.volta(); return m; } return 0; }
    /* notação algébrica; modo 'pt' (Cf3), 'fig' (♘f3) ou 'en' (Nf3) */
    san(m, modo) {
      const L = modo === 'pt' ? PT : modo === 'fig' ? FIG : EN, a = de(m), b = para(m), f = flags(m), x = this.t[a] & 7; let o; if (f & 24) o = modo === 'en' || !modo ? (f & ROQP ? 'O-O' : 'O-O-O') : f & ROQP ? '0-0' : '0-0-0';
      else if (x === P) o = (f & CAP ? nome(a)[0] + 'x' : '') + nome(b) + (promo(m) ? (modo === 'en' || !modo ? '=' : '') + L[LET[promo(m)]] : '');
      else { const ig = []; for (const k of this.gera()) if (k !== m && para(k) === b && (this.t[de(k)] & 7) === x && this.joga(k)) { this.volta(); ig.push(de(k)); } let d = ''; if (ig.length) { const mc = ig.some(s => (s & 7) === (a & 7)), mf = ig.some(s => s >> 4 === a >> 4); d = !mc ? nome(a)[0] : !mf ? nome(a)[1] : nome(a); } o = L[LET[x]] + d + (f & CAP ? 'x' : '') + nome(b); }
      if (this.joga(m)) { if (this.xeque()) o += this.temLance() ? '+' : '#'; this.volta(); } return o;
    }
    /* entende Nf3, Cf3, ♘f3, e8=Q, e8D, 0-0, exd6 e.p., Ng1f3 e e2e4. pref diz a língua quando a letra é ambígua */
    deSan(txt, pref) {
      let s = String(txt).trim().replace(/[♔♚]/g, 'K').replace(/[♕♛]/g, 'Q').replace(/[♖♜]/g, 'R').replace(/[♗♝]/g, 'B').replace(/[♘♞]/g, 'N').replace(/[♙♟]/g, '').replace(/e\.?p\.?$/i, '').replace(/[+#!?†‡]+$/g, '').replace(/\s+/g, ''); if (!s) return 0;
      if (/^[0Oo]-?[0Oo]-?[0Oo]$/.test(s)) return this.gera().find(m => flags(m) & ROQG && this.joga(m) && (this.volta(), true)) || 0; if (/^[0Oo]-?[0Oo]$/.test(s)) return this.gera().find(m => flags(m) & ROQP && this.joga(m) && (this.volta(), true)) || 0; if (/^[a-h][1-8][a-h][1-8][nbrqNBRQ]?$/.test(s)) { const m = this.deUci(s); if (m) return m; }
      const mm = /^([KQRBNCTD])?([a-h])?([1-8])?[x:]?-?([a-h][1-8])(?:=?\(?([QRBNDTC])\)?)?$/.exec(s); if (!mm) return 0; const [, l, c, f, alvo, pr] = mm, b = casa(alvo);
      const T = pref === 'pt' ? { R: [K, R], T: [R], D: [Q], C: [N], B: [B], K: [K], Q: [Q], N: [N] } : { K: [K], Q: [Q], R: [R, K], B: [B], N: [N], T: [R], D: [Q], C: [N] }, tenta = l ? T[l] : [P], pp = pr ? { Q, D: Q, R, T: R, B, N, C: N }[pr] : 0, leg = this.gera();
      for (const x of tenta) { const o = leg.filter(m => para(m) === b && (this.t[de(m)] & 7) === x && (!c || nome(de(m))[0] === c) && (!f || nome(de(m))[1] === f) && (pp ? promo(m) === pp : !promo(m) || promo(m) === Q) && this.joga(m) && (this.volta(), true)); if (o.length === 1) return o[0]; if (o.length > 1) return 0; } return 0;
    }
    /* troca estática numa casa: ganho em centipeões de quem começa capturando com o lance m */
    troca(m) {
      const V = [0, 100, 320, 330, 500, 900, 20000], b = para(m), a = de(m), f = flags(m), sem = new Set([a]); let v = 1 - this.vez, alvo = f & EP ? 100 : V[this.t[b] & 7], na = V[promo(m) || this.t[a] & 7]; if (f & EP) sem.add(b + (this.vez ? 16 : -16)); const g = [alvo + (promo(m) ? V[promo(m)] - 100 : 0)];
      for (; ;) { const as = this.atacantes(b, v, sem); if (!as.length) break; as.sort((x, y) => V[this.t[x] & 7] - V[this.t[y] & 7]); const s = as[0]; if ((this.t[s] & 7) === K && this.atacantes(b, 1 - v, new Set([...sem, s])).length) break; g.push(na - g[g.length - 1]); na = V[this.t[s] & 7]; sem.add(s); v = 1 - v; if (g.length > 32) break; }
      for (let i = g.length - 1; i > 0; i--) g[i - 1] = Math.min(g[i - 1], -g[i]); return g[0];
    }
    perft(d) { if (!d) return 1; let n = 0; for (const m of this.gera()) if (this.joga(m)) { n += d > 1 ? this.perft(d - 1) : 1; this.volta(); } return n; }
  }

  /* PGN: devolve {tags, lances:[int], coment:[texto depois do lance i], fen, resultado, erro} da partida nº k. Variantes são puladas */
  function partidas(txt) { const o = []; let at = ''; for (const l of String(txt).replace(/\r/g, '').split('\n')) { if (/^\s*\[\w+\s+"/.test(l) && at && !/^\s*(\[|$)/.test(at.trim().split('\n').pop())) { o.push(at); at = ''; } at += l + '\n'; } if (at.trim()) o.push(at); return o; }
  function pgn(txt) {
    const tags = {}, corpo = String(txt).replace(/^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/gm, (m, k, v) => { tags[k] = v.replace(/\\(.)/g, '$1'); return ''; }), L = [], com = [], pos = new Pos(tags.FEN || INICIAL), ini = pos.fen(); let res = tags.Result || '*', erro = '', prof = 0; const re = /\{([^}]*)\}|;([^\n]*)|(\()|(\))|\$\d+|(1-0|0-1|1\/2-1\/2|½-½|\*)|(\d+\s*\.(?:\s*\.\.)?|\.\.\.|…)|([^\s(){};]+)/g; let m;
    const pt = /(^|[\s.])(C[a-h1-8x]|T[a-h1-8x]|D[a-h1-8x])/.test(corpo) && !/(^|[\s.])(N[a-h1-8x]|Q[a-h1-8x]|K[a-h1-8x])/.test(corpo) ? 'pt' : 'en';
    while ((m = re.exec(corpo))) { if (m[3]) { prof++; continue; } if (m[4]) { prof = Math.max(0, prof - 1); continue; } if (prof) continue; if (m[1] !== undefined || m[2] !== undefined) { const c = (m[1] || m[2] || '').replace(/\[%[^\]]*\]/g, '').replace(/\s+/g, ' ').trim(); if (c) com[L.length] = (com[L.length] ? com[L.length] + ' ' : '') + c; continue; } if (m[5]) { res = m[5] === '½-½' ? '1/2-1/2' : m[5]; break; } if (m[7]) { const s = m[7].replace(/^\d+\.+/, ''); if (!s || /^[!?]+$|^[=+\-/∞±∓⩲⩱]+$/.test(s)) continue; const k = pos.deSan(s, pt); if (!k) { erro = 'Não entendi o lance ' + pos.num + (pos.vez ? '…' : '.') + s.slice(0, 12) + '.'; break; } pos.joga(k); L.push(k); } }
    return { tags, lances: L, coment: com, fen: ini, resultado: res, erro };
  }
  function escrevePgn({ tags, fen, lances, coment, resultado }) {
    const t = Object.assign({ Event: 'Partida', Site: '?', Date: '????.??.??', Round: '-', White: 'Brancas', Black: 'Pretas', Result: resultado || '*' }, tags || {}), p = new Pos(fen || INICIAL); if (fen && p.fen() !== INICIAL) { t.SetUp = '1'; t.FEN = p.fen(); } let o = '', linha = ''; const poe = w => { if (linha.length + w.length > 78) { o += linha.trim() + '\n'; linha = ''; } linha += w + ' '; };
    let ini = true; lances.forEach((m, i) => { if (!p.vez) poe(p.num + '.'); else if (ini) poe(p.num + '...'); ini = false; poe(p.san(m)); p.joga(m); if (coment && coment[i + 1]) { ('{ ' + coment[i + 1].replace(/[{}]/g, '') + ' }').split(' ').forEach(poe); ini = true; } }); poe(t.Result); return Object.keys(t).map(k => '[' + k + ' "' + String(t[k]).replace(/["\\]/g, '\\$&') + '"]').join('\n') + '\n\n' + (o + linha).trim() + '\n';
  }
  /* linha de lances em UCI -> texto numerado */
  function linha(pos, ucis, modo, max) { const p = pos.copia(); let o = '', i = 0; for (const u of ucis.slice(0, max || 99)) { const m = typeof u === 'number' ? u : p.deUci(u); if (!m) break; if (!p.vez) o += (i ? ' ' : '') + p.num + '.' + p.san(m, modo); else o += i ? ' ' + p.san(m, modo) : p.num + '…' + p.san(m, modo); p.joga(m); i++; } return o; }

  return { Pos, P, N, B, R, Q, K, PRETA, LET, PT, FIG, EN, INICIAL, CAP, EP, DUPLO, ROQP, ROQG, nome, casa, de, para, promo, flags, faz, partidas, pgn, escrevePgn, linha, DN, DB, DR, DK };
})();
if (typeof module !== 'undefined') module.exports = Regras;
