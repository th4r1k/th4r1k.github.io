const R = require('../src/js/regras.js'), S = require('../src/js/busca.js');
const T = [['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'h5f7'], ['6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'd1d8'], ['2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R4RK1 w - - 0 1', 'g3g6'], ['r1b1kb1r/pp3ppp/2p2n2/4q3/2B5/2N5/PPP1QPPP/R1B1K2R w KQkq - 0 1', ''], ['8/8/8/8/8/4k3/4p3/4K3 w - - 0 1', ''], ['8/8/1p1r1k2/p1pPN1p1/P3KnP1/1P6/8/3R4 b - - 0 1', '']];
for (const [f, e] of T) { const p = new R.Pos(f), t = Date.now(), r = S.pensa(p, { prof: 12, ms: 1500 }); const l = r.linhas[0]; console.log(l ? p.uci(l.m) : '-', e, l && l.v, 'prof', r.prof, 'nós', r.nos, Date.now() - t, 'ms', l ? R.linha(p, l.pv, 'pt') : ''); }
const p = new R.Pos(); let r = S.pensa(p, { prof: 20, ms: 3000 }); console.log('inicial', r.prof, r.nos, R.linha(p, r.linhas[0].pv, 'pt'), r.linhas[0].v);
r = S.pensa(p, { prof: 4, ms: 3000, n: 1, folga: 300 }); console.log('todas', r.linhas.length, r.linhas.slice(0, 5).map(l => p.san(l.m, 'pt') + ' ' + l.v).join(', '), r.nos);
// bot rei+torre contra rei: dá mate?
const q = new R.Pos('8/8/8/4k3/8/8/8/R3K3 w - - 0 1'); let i = 0; while (!q.fim() && i++ < 120) { q.joga(S.pensa(q, { prof: 10, ms: 250 }).linhas[0].m); } console.log('KRK', q.fim(), i, q.fen());
