// O que se mexe em cada ilha. Ângulos em radianos, tempo em segundos, sistema da página (y para cima, z para a frente da ilha)
import * as T from 'three';
import { B } from './papel.js';
const { sin, cos, PI, max, min, sqrt, atan2, floor } = Math, G = PI / 180, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lim = (x, a = 0, b = 1) => max(a, min(b, x)), sua = x => { x = lim(x); return x * x * (3 - 2 * x) }, sua5 = x => { x = lim(x); return x * x * x * (x * (x * 6 - 15) + 10) };
const EY = V(0, 1, 0), EZ = V(0, 0, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = V(), v2 = V();
const trilha = (pts, fecha) => { const P = pts.map(B), n = P.length, ac = [0]; for (let i = 1; i <= (fecha ? n : n - 1); i++) ac.push(ac[i - 1] + P[i % n].distanceTo(P[i - 1])); const tot = ac[ac.length - 1];
  return { tot, em(d, o = V()) { d = fecha ? ((d % tot) + tot) % tot : lim(d, 0, tot); let a = 0, b = ac.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ac[m] <= d) a = m; else b = m } const f = (d - ac[a]) / (ac[b] - ac[a] || 1); return o.lerpVectors(P[a % n], P[b % n], f) } } };
const rumo = (a, b) => atan2(-(b.z - a.z), b.x - a.x); // giro em torno de y que leva +x para a direção

export const VIDA = {
  matematica(P, m) {
    const L = m.partes.filter(p => p.nome.startsWith('lad')).map((p, i) => ({ n: p.nome, a: -p.giro * G, d: B(p.fim).sub(B(p.pivo)), k: p.cor ? .55 + (i - 9) * .075 : i * .06 })), S = [['sol4', .5, .2], ['sol6', .35, 1.1], ['sol8', .45, 2.], ['sol12', .28, 3.], ['sol20', .33, 4.]];
    return (t, r) => { const c = (r + .5) % 17; for (const l of L) { const u = c < 11 ? sua5((c - 2.2 - l.k) / 1.5) : 1 - sua5((c - 11.5 - l.k * .8) / 1.3); v1.copy(l.d).multiplyScalar(u); v1.z += sin(PI * u) * 2.1; v1.y += sin(PI * u) * .5; P.gira(l.n, 'z', l.a * u, v1) } for (const [n, w, f] of S) { q1.setFromAxisAngle(EY, t * w); q2.setFromAxisAngle(EZ, .32 * sin(t * .4 + f)); P.quat(n, q1.multiply(q2), v1.set(0, .14 * sin(t * .9 + f), 0)) } };
  },
  fisica(P, m) {
    const pe = m.partes.filter(p => p.osc), pl = m.partes.filter(p => p.per), ex = V(cos(58 * G), 0, -sin(58 * G));
    return t => { for (const p of pe) P.gira(p.nome, ex, .44 * cos(2 * PI * p.osc / 60 / 2.9 * t)); for (const p of pl) P.gira(p.nome, 'y', 2 * PI * t / p.per); P.gira('cupula', 'y', .30 * sin(t * .07)); P.gira('prato', 'y', .7 * sin(t * .05 + 1)) };
  },
  quimica(P, m) {
    const fo = m.partes.filter(p => p.fase !== undefined), e = { x: 1, y: 1, z: 1 }, cai = P.info.gota.pivo.y - m.anc.pingo[2], ex = V(.6, 0, .8), some = .001;
    return t => {
      P.gira('roda', 'z', -t * .14); for (const p of fo) { const f = p.fase, k = .10 * sin(t * 9.3 + f) + .06 * sin(t * 15.7 + f * 2.3); e.y = 1.02 + k; e.x = e.z = 1 - k * .45; P.gira(p.nome, ex, .07 * sin(t * 3.7 + f) + .03 * sin(t * 8.9 + f), undefined, e) }
      // a gota incha na ponta, cai e abre um anel
      const c = t % 3.6, u = c / 1.9, q = lim((c - 1.9) / .72), w = (c - 2.62) / .9; P.gira('gota', 'y', 0, v1.set(0, -cai * q * q, 0), w > 0 ? some : u < 1 ? .3 + .7 * sua(u) : 1);
      if (w > 0 && w < 1) { e.x = e.z = .15 + 1.75 * (1 - (1 - w) ** 2); e.y = 1 - w; P.gira('anel', 'y', 0, v1.set(0, .02 * (1 - w), 0), e) } else P.gira('anel', 'y', 0, undefined, some);
      for (let k = 0; k < 3; k++) { q1.setFromAxisAngle(EZ, .05 * sin(t * .9 + k * 1.3)); P.quat('agua' + k, q1, v1.set(0, .11 * sin(t * 1.15 + k * .9), 0)) }
    };
  },
  biologia(P, m) {
    const N = pre => m.partes.filter(p => p.nome.startsWith(pre)), EX = V(1, 0, 0), pan = N('pano').map(p => ({ n: p.nome, f: p.fase, e: V(cos(p.dir * G), 0, -sin(p.dir * G)) })), ves = N('ves').map(p => ({ n: p.nome, f: p.fase, d: B(p.vai) })), fol = N('folha'), bor = N('bor').map(p => ({ n: p.nome, k: p.k, l: p.lado, p: B(p.pivo) })), voo = B(m.anc.voo), eb = B(P.info.botao.eixo), gb = P.info.bfcorpo.giro * G, frente = V(-sin(gb), 0, -cos(gb)), a = V(), e = { x: 1, y: 1, z: 1 };
    return t => {
      P.gira('helice', 'y', t * .16); P.gira('botao', eb, .9 * sin(t * .35));
      // o titanossauro olha em volta e balança a cauda
      q1.setFromAxisAngle(EY, .15 * sin(t * .27) + .05 * sin(t * .71)); q2.setFromAxisAngle(EX, .035 * sin(t * .43 + 1)); P.quat('pescoco', q1.multiply(q2)); P.gira('cauda', 'y', .075 * sin(t * .47 + .6));
      for (const p of pan) P.gira(p.n, p.e, .08 * sin(t * 1.25 + p.f) + .035 * sin(t * 2.6 + p.f * 1.7) + .10 * sua(sin(t * .33 + p.f * .25) * 3 - 2));
      // a vesícula brota do golgiense, viaja e se funde com a membrana
      for (const p of ves) { const u = (t * .115 + p.f) % 1; P.gira(p.n, 'y', t * .5, v1.copy(p.d).multiplyScalar(sua5((u - .14) / .68)), max(.001, min(sua(u / .13), 1 - sua((u - .84) / .13)))) }
      for (const p of fol) { q1.setFromAxisAngle(EX, .020 * sin(t * .9 + p.fase)); q2.setFromAxisAngle(EZ, .024 * sin(t * .74 + p.fase * 2)); P.quat(p.nome, q1.multiply(q2), v1.set(0, .06 * sin(t * 1.05 + p.fase), 0)) }
      const pa = P.info.papo, c = sua(sin(t * .42) * 4 + 1) * (.5 + .5 * sin(t * 9)); e.x = e.y = e.z = 1 + .34 * c; P.gira('papo', 'y', 0, v1.set(0, .06 * sin(t * 1.05 + pa.fase), 0), e);
      // o beija-flor paira, avança até a flor e recua
      let s = t % 5.2, b = s < 1.1 ? sua(s / 1.1) : s < 2.4 ? 1 : 1 - sua((s - 2.4) / 1.2); a.copy(frente).multiplyScalar(.55 * b); a.x += .10 * sin(t * 1.3) * (1 - b); a.y += .12 * sin(t * 1.9) + .16 * sin(t * .5); a.z += .12 * sin(t * 1.1 + 1) * (1 - .7 * b); P.gira('bfcorpo', 'y', 0, a); s = .12 + .95 * sin(t * 36); P.gira('bfasad', frente, -s, a); P.gira('bfasae', frente, s, a);
      s = t * .85; a.set(.55 * sin(s), .26 * sin(s * 2.1) + .02 * sin(t * 23), .30 * cos(s * .7)); q2.setFromAxisAngle(EZ, -.25 * cos(s)); P.quat('abelha', q2, a); for (const [n, l] of [['abasae', -1], ['abasad', 1]]) { q1.setFromAxisAngle(EZ, l * (.15 + .75 * sin(t * 43)) - .25 * cos(s)); P.quat(n, q1, a) }
      for (const p of bor) { const w = 2 * PI * p.k / 6 + t * (.115 + .012 * (p.k % 3)), bt = sin(t * (7.2 + p.k * .33) + p.k * 2), pl = .35 + .65 * sua(sin(t * .5 + p.k * 1.7) * 2 + 1.2); a.set(voo.x + 8.6 * cos(w), voo.y + 1.6 * sin(p.k * 2.1) + 1.1 * sin(t * .43 + p.k * 1.3) - .16 * bt * pl, voo.z - 3.9 * sin(w)).sub(p.p); q1.setFromAxisAngle(EY, atan2(8.6 * sin(w), 3.9 * cos(w)) + .25 * sin(t * .9 + p.k)); q2.setFromAxisAngle(EX, .22 + .12 * bt * pl); q1.multiply(q2); q2.setFromAxisAngle(EZ, -.22 + p.l * (.30 + .85 * bt * pl)); P.quat(p.n, q1.multiply(q2), a) }
    };
  },
  japones(P, m) {
    const tr = trilha(m.anc.trilho, true), d0 = m.anc.trem0, ps = m.anc.passo, ini = [0, 1, 2, 3, 4].map(k => { const a = tr.em(d0 - k * ps, V()), b = tr.em(d0 - k * ps + .3, V()), c = tr.em(d0 - k * ps - .3, V()); return { p: a, r: rumo(c, b) } }), a = V(), b = V(), c = V(), para = 4.5, anda = 15, ac = .22;
    const prog = u => { const v = 1 / (1 - ac); return u < ac ? v * u * u / (2 * ac) : u > 1 - ac ? 1 - v * (1 - u) ** 2 / (2 * ac) : v * (u - ac / 2) };
    return (t, r) => { const f = r % (para + anda), d = d0 + tr.tot * (f < para ? 0 : prog((f - para) / anda)); for (let k = 0; k < 5; k++) { const s = d - k * ps; tr.em(s, a); tr.em(s + .3, b); tr.em(s - .3, c); P.gira('trem' + k, 'y', rumo(c, b) - ini[k].r, v1.copy(a).sub(ini[k].p)) } for (let k = 0; k < 3; k++) { q1.setFromAxisAngle(EY, .20 * sin(t * 1.1 + k * .8)); q2.setFromAxisAngle(EZ, .10 * sin(t * 1.9 + k)); P.quat('carpa' + k, q1.multiply(q2)) } };
  },
  xadrez(P, m) {
    // Partida da Ópera: Morphy contra o duque de Brunswick e o conde Isouard, Paris, 1858
    const LAN = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split(' '), [x0, y0, zt, S] = m.anc.casa, sq = s => [s.charCodeAt(0) - 97, +s[1] - 1], pos = (f, r) => V(x0 + f * S, zt, -(y0 + r * S)), pecas = {}, tab = {};
    m.partes.filter(p => p.tipo).forEach(p => { pecas[p.nome] = { p, c: p.casa, cav: p.tipo === 'N' }; tab[p.casa] = p.nome }); const passos = []; let mb = 0, mp = 0; const onde = {}; Object.keys(pecas).forEach(n => onde[n] = pos(...pecas[n].c)); const T0 = 2.4, D = 1.15; let tt = 1.6;
    LAN.forEach((l, i) => { const a = sq(l.slice(0, 2)), b = sq(l.slice(2)), n = tab[a], cap = tab[b]; const st = { t: tt, mv: [] }; if (cap) { const br = pecas[cap].p.lado === 'b', k = br ? mb++ : mp++, d = V(x0 + (br ? -1.62 : 8.62) * S - (floor(k / 8)) * (br ? .8 : -.8) * S, zt - .22, -(y0 + (br ? 7 - k % 8 : k % 8) * S * .92 - .1)); st.mv.push({ n: cap, a: onde[cap].clone(), b: d, h: 3.2, at: .28 }); onde[cap] = d } const d = pos(...b); st.mv.push({ n, a: onde[n].clone(), b: d, h: pecas[n].cav || cap ? 2.6 : .25, at: 0 }); onde[n] = d; delete tab[a]; tab[b] = n; if (l === 'e1c1') { const r = tab['0,0'], e = pos(3, 0); st.mv.push({ n: r, a: onde[r].clone(), b: e, h: 2.4, at: .5 }); onde[r] = e; delete tab['0,0']; tab['3,0'] = r } passos.push(st); tt += T0 }); const fim = tt + 7, volta = 2.6, tot = fim + volta; const o = V(), w = {};
    return (t, r) => { const c = r % tot; for (const n in pecas) w[n] = o.set(0, 0, 0) && null; let vez = 0; const at = {}; for (let i = 0; i < passos.length; i++) { const s = passos[i]; if (c < s.t) break; vez = i + 1; for (const mv of s.mv) { const u = lim((c - s.t - mv.at) / D), e = sua5(u); const q = V().lerpVectors(mv.a, mv.b, e); q.y += sin(PI * e) * mv.h; at[mv.n] = q } } const rv = c > fim ? sua5((c - fim) / (volta - .3)) : 0; for (const n in pecas) { const ini = v2.copy(P.info[n].pivo), q = at[n]; if (!q) { P.gira(n, 'y', 0); continue } v1.copy(q).sub(ini); if (rv) { v1.multiplyScalar(1 - rv); v1.y += sin(PI * rv) * 2.4 } P.gira(n, 'y', 0, v1) }
      const brancas = vez % 2 === 0, tb = c * .5 + (brancas ? 0 : 0); P.gira('pontmine', 'z', -tb * .62); P.gira('ponthore', 'z', -tb * .052); P.gira('pontmind', 'z', -tb * .44); P.gira('ponthord', 'z', -tb * .037); for (let k = 0; k < 4; k++) P.gira('flam' + k, 'y', .30 * sin(t * 1.3 + k * 1.7) + .1 * sin(t * 3.1 + k)) };
  },
  poker(P, m) {
    const C = m.partes.filter(p => p.nome.startsWith('voa')), ax = V(.2, 0, -5.2), a = V(), f = C.map((p, i) => ({ n: p.nome, p: B(p.pivo).sub(ax), e: V(sin(i * 2.4), cos(i * 1.7), sin(i * .9)).normalize(), w: .5 + (i * .37 % 1) * .7, i }));
    return t => { for (const c of f) { const g = t * .16; a.copy(c.p).applyAxisAngle(EY, g); a.y += .55 * sin(t * .7 + c.i * .8); a.sub(c.p); q1.setFromAxisAngle(EY, g); q2.setFromAxisAngle(c.e, .55 * sin(t * c.w + c.i)); P.quat(c.n, q1.multiply(q2), a) } for (let k = 0; k < 5; k++) P.gira('bot' + k, 'y', .16 * sin(t * (.6 + k * .13) + k * 2.1) + .10 * sua(sin(t * .31 + k * 1.3) * 3 - 2)); for (const [i, k] of ['c', 'e', 'o', 'p'].entries()) P.gira('flam' + k, 'y', .28 * sin(t * 1.25 + i * 1.7) + .1 * sin(t * 3. + i)) };
  },
  calistenia(P, m) {
    const { ombro: om, mao: ma, lu, lf, d0 } = m.anc.atleta, cot = (s, d) => { const Sx = s * om, Sy = -d, Dx = s * ma - Sx, Dy = d, L = sqrt(Dx * Dx + Dy * Dy), a = (lu * lu - lf * lf + L * L) / (2 * L), h = sqrt(max(0, lu * lu - a * a)); return [Sx + Dx / L * a + Dy / L * s * h, Sy + Dy / L * a - Dx / L * s * h] }, E0 = { e: cot(-1, d0), d: cot(1, d0) }, eR = V(cos(24 * G), 0, -sin(24 * G)), per = 4.2;
    return t => { const u = (t % per) / per, k = u < .30 ? sua5(u / .30) : u < .40 ? 1 : u < .80 ? 1 - sua((u - .40) / .40) : 0, d = d0 + (.62 - d0) * k, y = d0 - d, b = .035 * sin(t * 2 * PI / per + 1.2); v1.set(0, y, 0);
      for (const [n, s] of [['e', -1], ['d', 1]]) { const E = cot(s, d), I = E0[n]; let g = atan2(E[1] + d, E[0] - s * om) - atan2(I[1] + d0, I[0] - s * om); P.gira('braco' + n, 'z', atan2(sin(g), cos(g)), v1); g = atan2(E[1], E[0] - s * ma) - atan2(I[1], I[0] - s * ma); P.gira('antebraco' + n, 'z', atan2(sin(g), cos(g))); P.gira('perna' + n, 'x', b, v1); const pq = P.info['perna' + n].pivo, pc = P.info['canela' + n].pivo; v2.copy(pc).sub(pq).applyAxisAngle(v2.clone().set(1, 0, 0), b).add(pq).sub(pc).add(v1); P.gira('canela' + n, 'x', b * 1.8 + .10 * k, v2) } P.gira('corpo', 'z', 0, v1);
      P.gira('argola0', eR, .13 * sin(t * 1.35)); P.gira('argola1', eR, .13 * sin(t * 1.35 + .35)) };
  },
  ferias(P, m) {
    const tr = trilha(m.anc.pista, false), a = V(), b = V(), c = V(); const P0 = m.anc.pista.map(B); let s0 = 0; for (let i = 1; i <= m.anc.carro; i++) s0 += P0[i].distanceTo(P0[i - 1]); tr.em(s0, a); tr.em(s0 + .2, b); const r0 = rumo(a, b), p0 = P0[m.anc.carro].clone(), vel = 3.1, ida = tr.tot / vel, giro = 1.5, cic = 2 * (ida + giro);
    return t => { let u = (t + s0 / vel) % cic, d, ex; if (u < ida) { d = u * vel; ex = 0 } else if (u < ida + giro) { d = tr.tot; ex = PI * sua((u - ida) / giro) } else if (u < 2 * ida + giro) { d = tr.tot - (u - ida - giro) * vel; ex = PI } else { d = 0; ex = PI + PI * sua((u - 2 * ida - giro) / giro) } tr.em(d, a); tr.em(d - .25, b); tr.em(d + .25, c); P.gira('carro', 'y', rumo(b, c) - r0 + ex, v1.copy(a).sub(p0).add(v2.set(0, .025 * sin(t * 17), 0)));
      q1.setFromAxisAngle(EZ, .035 * sin(t * .55)); P.quat('balao', q1, v1.set(.25 * sin(t * .37), .40 * sin(t * .5), .2 * cos(t * .31))); q1.setFromAxisAngle(EZ, .22 * sin(t * .9)); q2.setFromAxisAngle(EY, .3 * sin(t * .6 + 1)); P.quat('pipa', q1.multiply(q2), v1.set(.9 * sin(t * .5), .6 * sin(t * .83), .5 * cos(t * .47))); P.gira('balanco', 'z', .40 * sin(t * 1.35));
      for (const p of m.partes) if (p.nome.startsWith('cata')) P.gira(p.nome, V(sin(p.giro * G), 0, cos(p.giro * G)), -t * p.vel * (1.5 + .5 * sin(t * .3 + p.vel))); q1.setFromAxisAngle(EZ, .06 * sin(t * 1.1)); q2.setFromAxisAngle(EY, .35 * sin(t * .23)); P.quat('pato', q2.multiply(q1), v1.set(0, .10 * sin(t * 1.4), 0)); P.gira('flamf', 'y', .3 * sin(t * 1.4)) };
  },
  biblioteca(P, m) {
    const gb = P.info.folha.giro * G, gk = P.info.gaveta.giro * G, dobra = V(-sin(gb), 0, -cos(gb)), puxa = V(sin(gk), 0, cos(gk)), polo = B(P.info.globo.eixo), voo = B(m.anc.voo), pas = m.partes.filter(p => p.k !== undefined).map(p => ({ n: p.nome, k: p.k, l: p.lado, p: B(p.pivo) })), a = V(), EX = V(1, 0, 0), e = { x: 1, y: 1, z: 1 };
    const pula = (L, t, para, vai) => { const c = para + vai, i = floor(t / c), n = L.length; return L[i % n] + (L[(i + 1) % n] - L[i % n]) * sua5((t - i * c - para) / vai) };      // fica, vai, fica
    return t => {
      P.gira('escada', 'y', (pula([64, 64, 100, 131, 116, 82, 47], t, 4.2, 3.4) - 64) * G); P.gira('globo', polo, t * .16); P.gira('coruja', 'y', pula([0, .75, .75, -.6, .1, -.95], t, 2.4, .42) + .03 * sin(t * .8));
      let u = t % 13, ab = u < 1.3 ? sua5(u / 1.3) : u < 6 ? 1 : 1 - sua5((u - 6) / 1.1); P.gira('gaveta', 'y', 0, v1.copy(puxa).multiplyScalar(-.95 * (1 - ab)));      // o fichário abre a gaveta do livro que você procura
      u = (t + 6) % 11; const b = u < 2.2 ? sua(u / 2.2) : u < 4 ? 1 : 1 - sua((u - 4) / 1.9), th = 5 + 35 * b + b * (3.5 * sin(t * 4.1) + 2 * sin(t * 6.7)) + 1.2 * sin(t * 1.3); P.gira('folha', dobra, -(th - m.anc.inc) * G);
      const r = sin(t * 1.55); e.y = 1 + .022 * r; e.x = e.z = 1 + .009 * r; P.gira('gato', 'y', 0, undefined, e); P.gira('rabo', 'y', .13 * sin(t * .9) + .16 * sin(t * 5.2) * sua(sin(t * .41) * 6 - 5));
      for (const p of pas) { const w = 2 * PI * p.k / 7 + t * .13, x = 11.5 * cos(w), y = 8.5 * sin(w); a.set(voo.x + x, voo.y + 1.5 * sin(p.k * 2.3) + .7 * sin(t * .6 + p.k), voo.z - y).sub(p.p); const pl = sua(sin(t * .37 + p.k * 1.9) * 2 + .9), bt = sin(t * (5.4 + p.k * .23) + p.k * 2) * pl; q1.setFromAxisAngle(EY, atan2(11.5 * sin(w), 8.5 * cos(w))); q2.setFromAxisAngle(EX, .30 + .10 * bt); q1.multiply(q2); q2.setFromAxisAngle(EZ, -.30); q1.multiply(q2); q2.setFromAxisAngle(EZ, p.l * (.02 + .56 * bt)); P.quat(p.n, q1.multiply(q2), a) }
    };
  },
};