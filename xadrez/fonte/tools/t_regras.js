const { Pos, pgn, escrevePgn, linha, casa, partidas } = require('../src/js/regras.js');
const T = [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902, 197281, 4865609]],
['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862, 4085603]],
['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238, 674624]],
['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467, 422333]],
['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379, 2103487]],
['r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', [46, 2079, 89890, 3894594]]];
let ok = true; const t0 = Date.now();
for (const [f, e] of T) { const p = new Pos(f); e.forEach((n, i) => { const r = p.perft(i + 1); if (r !== n) { ok = false; console.log('ERRO', f, i + 1, r, n); } }); const h = p.h, l = p.l; p.zera(); if (h !== p.h || l !== p.l) { ok = false; console.log('hash', f); } }
console.log('perft', ok ? 'ok' : 'FALHOU', Date.now() - t0, 'ms');
/* hash incremental igual ao recalculado em partidas aleatórias; san -> deSan volta ao mesmo lance nos três modos */
let n = 0; for (let g = 0; g < 300; g++) { const p = new Pos(); for (let i = 0; i < 120; i++) { const L = p.legais(); if (!L.length) break; const m = L[Math.random() * L.length | 0]; for (const modo of ['en', 'pt', 'fig']) { const s = p.san(m, modo); const k = p.deSan(s, modo === 'pt' ? 'pt' : 'en'); if (k !== m) { console.log('san', p.fen(), s, modo, p.uci(m), k && p.uci(k)); process.exit(1); } } const f0 = p.fen(); p.joga(m); p.volta(); if (p.fen() !== f0) { console.log('volta', f0); process.exit(1); } p.joga(m); const h = p.h, l = p.l; p.zera(); if (h !== p.h || l !== p.l) { console.log('hash', p.fen()); process.exit(1); } const q = new Pos(p.fen()); if (q.h !== p.h) { console.log('fen hash', p.fen(), q.fen()); process.exit(1); } n++; } } console.log('aleatório ok', n);
const g = pgn('[Event "x"]\n[Result "1-0"]\n\n1. e4 {bom} e5 2. Bc4 Nc6 (2... Nf6 3. d3) 3. Qh5 Nf6?? 4. Qxf7# 1-0'); console.log(g.lances.length, g.coment, g.erro, g.resultado); console.log(escrevePgn(g));
console.log(pgn('1.e4 e5 2.Cf3 Cc6 3.Bc4 Bc5 4.0-0 Cf6 5.Te1 0-0').lances.length, pgn('1. e4 e5 2. Nf9').erro);
const p = new Pos('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1'); console.log('troca exd5', p.troca(p.deUci('e4d5')));
const p2 = new Pos('1k1r4/1pp4p/p7/4p3/8/P5P1/1PP4P/2K1R3 w - - 0 1'); console.log('see Rxe5 (100)', p2.troca(p2.deUci('e1e5')));
const p3 = new Pos('1k1r3q/1ppn3p/p4b2/4p3/8/P2N2P1/1PP1R1BP/2K1Q3 w - - 0 1'); console.log('see Nxe5 (-220)', p3.troca(p3.deUci('d3e5')));
console.log(partidas('[Event "a"]\n\n1. e4 e5 *\n\n[Event "b"]\n[Site "x"]\n\n1. d4 d5 *').length);
