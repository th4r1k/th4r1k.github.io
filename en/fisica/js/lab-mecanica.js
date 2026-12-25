'use strict';
/* lab-mecanica.js — lançamento, colisões, rampa, pêndulo duplo, ressonância, corpo que vira e túnel de vento. */

/* ===== lançamento ===== */
/* arrasto quadrático: a = −g − k|v|v, com k = ρ C A / 2m; Runge-Kutta de passo fino */
function vooProjetil(v0, ang, g, k) {
  const a = ang * GRAU, T0 = Math.max(.05, 2 * v0 * Math.sin(a) / g), h = T0 / 500; let y = [0, 0, v0 * Math.cos(a), v0 * Math.sin(a)], t = 0; const p = [[0, 0, 0]];
  const f = s => { const v = Math.hypot(s[2], s[3]); return [s[2], s[3], -k * v * s[2], -g - k * v * s[3]]; };
  for (let i = 0; i < 6000; i++) { const n = rk4(f, y, t, h); if (n[1] <= 0 && i > 2) { const q = y[1] / (y[1] - n[1]); p.push([mistura(y[0], n[0], q), 0, t + q * h]); break; } y = n; t += h; p.push([y[0], y[1], t]); }
  return {p, R: p[p.length - 1][0], T: p[p.length - 1][2], H: Math.max(...p.map(q => q[1]))};
}
const redondo = x => { const e = 10 ** Math.floor(Math.log10(x)), m = x / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
lab({id: 'lancamento', t: 'Projectile', s: 'Hit the flag on the Earth, the Moon or Titan', d: 'Pull the tip of the arrow to aim and let go. Each light ball is a camera flash, always at the same time interval.', cap: 5, h: .92,
  metas: ['Hit the flag with the air on', 'In a vacuum, find two very different angles with the same range', 'With air, throw farther than at 45° with the same speed'],
  monta(L) {
    const LUG = {terra: ['Earth', 9.81, 1.225], lua: ['Moon', 1.62, 0], marte: ['Mars', 3.71, .02], tita: ['Titan', 1.352, 5.4]}, BOLA = {futebol: ['Soccer', .43, .11, .25], golfe: ['Golf', .0459, .02135, .25], peteca: ['Shuttlecock', .005, .033, .6], ferro: ['Iron', 7.26, .0605, .47]};
    let lug = 'terra', bo = 'futebol', ar = true, v0 = 24, ang = 58, alvo = 40, voo, tv = 0, velhos = [], hist = [], larg = 60, alvoL = 60, res = '', mao = false, sA, sV;
    const G = () => LUG[lug][1], K = () => { const b = BOLA[bo]; return ar ? LUG[lug][2] * b[3] * Math.PI * b[2] * b[2] / 2 / b[1] : 0; }, KS = () => Math.min(q.W, 520) / 3.2 / 40;
    const novoAlvo = () => { let m = 0; for (let a = 15; a < 75; a += 3) m = Math.max(m, vooProjetil(24, a, G(), K()).R); alvo = m * (.55 + Math.random() * .4); velhos = []; res = ''; };
    const lanca = () => { if (voo) velhos = [voo, ...velhos].slice(0, 4); voo = vooProjetil(v0, ang, G(), K()); voo.dt = redondo(voo.T / 17); tv = 0; voo.fim = false; ajusta(); q.anda = true; q.sujo(); };
    const ajusta = () => { const w = q.W - 74, h = q.H - 96; alvoL = Math.max(alvo * 1.12, voo ? voo.R * 1.05 : 0, (voo ? voo.H : 0) * w / h * 1.04); };
    const pousa = () => {
      voo.fim = true; const e = voo.R - alvo, tol = Math.max(.6, alvo * .022); res = Math.abs(e) < tol ? 'On the flag!' : `It landed ${sg(voo.R)} m, ${sg(Math.abs(e), 2)} m ${e < 0 ? 'short of' : 'past'} the flag.`;
      if (Math.abs(e) < tol && ar && LUG[lug][2]) L.meta(0);
      const h = {a: ang, v: v0, R: voo.R, lug, bo, ar: K() > 0}; hist.push(h);
      for (const o of hist) if (o !== h && o.lug === lug && Math.abs(o.v - v0) < .3) { if (!h.ar && !o.ar && Math.abs(o.a - ang) > 8 && Math.abs(o.R - h.R) / h.R < .015) L.meta(1); if (h.ar && o.ar && o.bo === bo) { const a45 = Math.abs(o.a - 45) < 1.2 ? o : Math.abs(ang - 45) < 1.2 ? h : null, x = a45 === o ? h : o; if (a45 && x.a < 44 && x.R > a45.R * 1.002) L.meta(2); } }
      le();
    };
    const le = () => L.leia([['Angle', nx(ang, 0) + '°'], ['Speed', nx(v0, 1) + ' m/s'], ['Range', voo && voo.fim ? sg(voo.R) + ' m' : '…'], ['Height', voo ? sg(voo.H) + ' m' : '…']], res || (voo ? `One flash every ${nf(voo.dt, 3)} s.` : ''));
    const q = L.q({alt: 'Path of a projectile in flashes', 
      passo(dt) { larg += (alvoL - larg) * Math.min(1, dt * 7); if (voo && !voo.fim) { tv += dt * voo.T / 1.9; if (tv >= voo.T) { tv = voo.T; pousa(); } } else if (Math.abs(alvoL - larg) < larg * .002) q.anda = false; },
      desenha(c, W, H) {
        const e = (W - 74) / larg, X = x => 40 + x * e, Y = y => H - 44 - y * e, d = redondo(larg / 4.5);
        reta(c, 0, H - 44, W, H - 44, CINZA, 1.2); for (let x = 0; x * e < W; x += d / 5) { const m = Math.round(x / d * 5) % 5 === 0; reta(c, X(x), H - 44, X(x), H - (m ? 35 : 39), CINZA, 1); if (m) txt(c, nf(x) + (x ? '' : ' m'), X(x), H - 19, {t: 13, al: 'center', cor: CINZA}); }
        velhos.forEach((v, i) => { c.globalAlpha = .5 - i * .1; for (let t = 0; t < v.T; t += v.dt) { const p = v.p[Math.min(v.p.length - 1, Math.round(t / v.T * (v.p.length - 1)))]; roda(c, X(p[0]), Y(p[1]), 2, CINZA); } c.globalAlpha = 1; });
        reta(c, X(alvo), H - 44, X(alvo), H - 88, PRATA, 2); c.fillStyle = PRATA; c.beginPath(); c.moveTo(X(alvo), H - 88); c.lineTo(X(alvo) + 20, H - 81); c.lineTo(X(alvo), H - 73); c.fill();
        if (voo) { const em = t => { let i = Math.min(voo.p.length - 1, Math.floor(t / voo.T * (voo.p.length - 1))); while (i > 0 && voo.p[i][2] > t) i--; while (i < voo.p.length - 1 && voo.p[i + 1][2] <= t) i++; const a = voo.p[i], b = voo.p[Math.min(i + 1, voo.p.length - 1)], r = b[2] > a[2] ? (t - a[2]) / (b[2] - a[2]) : 0; return [mistura(a[0], b[0], r), mistura(a[1], b[1], r)]; }; for (let t = 0; t <= tv + 1e-9; t += voo.dt) { const p = em(t); bola(c, X(p[0]), Y(p[1]) - 6, 7); } const p = em(tv); bola(c, X(p[0]), Y(p[1]) - 6, 7); }
        const s = KS(), a = ang * GRAU, tx = 40 + Math.cos(a) * v0 * s, ty = H - 44 - Math.sin(a) * v0 * s; seta(c, 40, H - 44, tx, ty, L.v, 3, 12); puxador(c, tx, ty, 13, L.v, mao);
      },
      pega(x, y) { const s = KS(), a = ang * GRAU; if (Math.hypot(x - 40 - Math.cos(a) * v0 * s, y - (q.H - 44) + Math.sin(a) * v0 * s) > 60) return false; mao = true; return true; },
      arrasta(x, y) { const dx = Math.max(2, x - 40), dy = Math.max(2, q.H - 44 - y); ang = lim(Math.round(Math.atan2(dy, dx) / GRAU), 1, 89); v0 = lim(Math.round(Math.hypot(dx, dy) / KS() * 2) / 2, 3, 40); sA.poe(ang); sV.poe(v0); le(); },
      solta() { mao = false; lanca(); }});
    q.botoes(() => { novoAlvo(); lanca(); });
    ctl.botoes(L, [['Launch', lanca, true], ['Another flag', () => { novoAlvo(); ajusta(); q.anda = true; q.sujo(); le(); }]]);
    sA = ctl.faixa(L, {n: 'Angle', min: 1, max: 89, p: 1, v: ang, f: v => v + '°', m: v => { ang = v; le(); q.sujo(); }}); sV = ctl.faixa(L, {n: 'Speed', min: 3, max: 40, p: .5, v: v0, f: v => nf(v, 1) + ' m/s', m: v => { v0 = v; le(); q.sujo(); }});
    const muda = () => { novoAlvo(); lanca(); };
    ctl.escolha(L, {n: 'Place', ops: Object.entries(LUG).map(([k, v]) => [k, v[0]]), v: lug, m: v => { lug = v; muda(); }}); ctl.escolha(L, {n: 'Ball', ops: Object.entries(BOLA).map(([k, v]) => [k, v[0]]), v: bo, m: v => { bo = v; muda(); }}); const cAr = ctl.chave(L, {n: 'Air resistance', v: true, m: v => { ar = v; muda(); }});
    novoAlvo(); alvoL = larg = alvo * 1.12; if (calmo) { voo = vooProjetil(v0, ang, G(), K()); voo.dt = redondo(voo.T / 17); tv = voo.T; ajusta(); larg = alvoL; pousa(); } else lanca(); le();
  },
  texto: 'Horizontal and vertical don’t mix: sideways the ball goes on by inertia, downward it falls. Notice that in a vacuum the flashes are equally spaced horizontally, and that vertically the spacing grows as 1, 3, 5, 7, the rule Galileo measured.<h3>Why 45° doesn’t always win</h3>Without air, the range is $R=v_0^2\\,\\sen 2\\theta/g$, largest at 45° and equal for angles that add up to 90°. With air, drag grows with $v^2$ and punishes whoever stays up high for long, so it pays to launch lower. The shuttlecock is the extreme case: it has almost no mass to overcome the air.<h3>Titan</h3>Saturn’s moon has weaker gravity than our Moon and air four times denser than ours. A soccer ball there seems to swim.',
  elos: [['treino-lancamento', 'Practice projectiles', 'Exercises with solutions']]});

/* ===== colisões ===== */
lab({id: 'colisoes', t: 'Collisions', s: 'Two carts, a film in strips', d: 'Time runs down the photo: each strip is a flash. The colored line is the center of mass, which doesn’t care about the crash.', cap: 8, h: 1,
  metas: ['Make the two swap velocities', 'Make the crash lose as much energy as possible', 'Make cart 2 leave at more than 1.5 times the speed at which cart 1 arrived'],
  monta(L) {
    let m1 = 2.4, m2 = 1, v1 = 1.1, v2 = -.4, e = .9, t = 0, larga = null; const TF = 5, larg = m => .16 + .1 * Math.sqrt(m);
    let r; const calc = () => { const a = larg(m1) / 2, b = larg(m2) / 2, x1 = v1 > 0 ? -1.4 : -.7, x2 = v2 < 0 ? 1.4 : .3, d = x2 - b - (x1 + a), vr = v1 - v2, tb = vr > 1e-6 ? d / vr : Infinity, M = m1 + m2, vc = (m1 * v1 + m2 * v2) / M, u1 = vc - m2 / M * e * vr, u2 = vc + m1 / M * e * vr; r = {x1, x2, tb, vc, u1, u2, p: m1 * v1 + m2 * v2, K0: m1 * v1 * v1 / 2 + m2 * v2 * v2 / 2, K1: m1 * u1 * u1 / 2 + m2 * u2 * u2 / 2, xc: (m1 * x1 + m2 * x2) / M}; t = 0; };
    const pos = s => s < r.tb ? [r.x1 + v1 * s, r.x2 + v2 * s] : [r.x1 + v1 * r.tb + r.u1 * (s - r.tb), r.x2 + v2 * r.tb + r.u2 * (s - r.tb)];
    const le = () => L.leia([['Total momentum', nx(r.p, 2) + ' kg·m/s'], ['Energy before', nx(r.K0, 2) + ' J'], ['After', t > r.tb ? nx(r.K1, 2) + ' J' : '…']], r.tb > TF ? 'This way they never meet.' : t > r.tb ? `After the crash: cart 1 at ${nx(r.u1, 2)} m/s, cart 2 at ${nx(r.u2, 2)} m/s.` : '1 is the silver one, 2 is the dark one.');
    const q = L.q({alt: 'Film of a collision between two carts',
      passo(dt) { const a = t; t = Math.min(TF, t + dt * 1.6); if (a < r.tb && t >= r.tb) { if (larga) som.estalo(Math.min(1, .35 + Math.abs(v1 - v2) * .3), .45); if (Math.abs(m1 - m2) < .05 && e > .98) L.meta(0); if (e < .02 && Math.abs(v1 - v2) > .2) L.meta(1); if (v1 > .1 && r.u2 > 1.5 * v1 && Math.abs(v2) < .02) L.meta(2); } if (t >= TF) q.anda = false; le(); },
      desenha(c, W, H) {
        const S = (W - 24) / 3.6, X = x => W / 2 + x * S, y0 = 66, dy = (H - 86) / TF, n = 24;
        const car = (x, m, y, k, forte) => { const w = larg(m) * S, h = 9 + 3 * Math.sqrt(m); c.globalAlpha = forte ? 1 : .8; const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, k ? '#8d8e93' : '#fff'); g.addColorStop(1, k ? '#3b3c40' : '#9b9ba0'); c.fillStyle = g; c.fillRect(X(x) - w / 2, y - h / 2, w, h); if (forte) { c.fillStyle = k ? '#fff' : '#000'; c.font = `700 13px ${NP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k ? '2' : '1', X(x), y + .5); } c.globalAlpha = 1; };
        for (let i = 0; i <= n; i++) { const s = i / n * TF; if (s > t) break; const [a, b] = pos(s), y = y0 + s * dy; car(a, m1, y, 0, false); car(b, m2, y, 1, false); }
        const cm = []; for (let s = 0; s <= t; s += .05) cm.push([X(r.xc + r.vc * s), y0 + s * dy]); curva(c, cm, L.v, 2); const [a, b] = pos(t); car(a, m1, y0 + t * dy, 0, true); car(b, m2, y0 + t * dy, 1, true); roda(c, X(r.xc + r.vc * t), y0 + t * dy, 4, L.v);
        txt(c, '0 s', 8, y0 + 4, {t: 13, cor: CINZA}); txt(c, nf(TF) + ' s', 8, y0 + TF * dy + 4, {t: 13, cor: CINZA}); txt(c, 'time', 8, y0 + TF * dy / 2, {t: 13, cor: CINZA});
      }});
    const muda = () => { calc(); q.anda = true; q.sujo(); le(); }; q.botoes(muda);
    ctl.botoes(L, [['Repeat', muda, true]]); const f = v => nf(v, 1) + ' kg', fv = v => nf(v, 1) + ' m/s';
    ctl.faixa(L, {n: 'Mass of cart 1', min: .2, max: 6, p: .1, v: m1, f, m: v => { m1 = v; muda(); }}); ctl.faixa(L, {n: 'Mass of cart 2', min: .2, max: 6, p: .1, v: m2, f, m: v => { m2 = v; muda(); }}); ctl.faixa(L, {n: 'Velocity of 1', min: -1, max: 2, p: .1, v: v1, f: fv, m: v => { v1 = v; muda(); }}); ctl.faixa(L, {n: 'Velocity of 2', min: -2, max: 1, p: .1, v: v2, f: fv, m: v => { v2 = v; muda(); }});
    ctl.faixa(L, {n: 'Restitution (0 sticks, 1 is elastic)', min: 0, max: 1, p: .05, v: e, f: v => nf(v, 2), m: v => { e = v; muda(); }}); q.som(v => { if (v) larga = som.pede(() => som.estalo(.8, .45)); else if (larga) { larga(); larga = null; } }); calc(); le(); return () => { if (larga) larga(); };
  },
  texto: 'The momentum $m_1v_1+m_2v_2$ is the same before and after, whatever the crash, because the forces between the carts are equal and opposite. Kinetic energy is conserved only in an elastic collision; in the others, part becomes heat, sound and dents.<h3>What to look for in the photo</h3>The line of the center of mass is straight from start to finish. The largest possible loss happens when they stick together: only the energy of the center of mass is left, which no crash can spend.<h3>Heavy against light</h3>When a very heavy body hits a light one at rest, the light one leaves at almost twice the speed. It is the trick behind the gravitational slingshot and a tennis ball dropped on top of a basketball.',
  elos: [['treino-colisoes', 'Practice collisions', 'Exercises with solutions']]});

/* ===== corrida na rampa ===== */
lab({id: 'rampa', t: 'Race down the ramp', s: 'Sphere, cylinder, ring or ice: which arrives first?', d: 'Tap the body you bet on and release. They all have the same mass and the same radius.', cap: 9, h: 1.02,
  metas: ['Pick the winner without the block of ice in the race', 'Find two bodies that tie', 'Make the sphere take more than 3 s to come down'],
  monta(L) {
    const C = [['Solid sphere', 2 / 5], ['Solid cylinder', 1 / 2], ['Hollow ball', 2 / 3], ['Ring', 1], ['Block of ice', 0]]; let ang = 12, D = 3, ap = -1, gelo = false, t = 0, corre = false, chegou = [], massa2 = false;
    const lista = () => gelo ? C : C.slice(0, 4), ac = i => 9.81 * Math.sin(ang * GRAU) / (1 + C[i][1]), tempo = i => Math.sqrt(2 * D / ac(i));
    const le = f => L.leia([['Incline', nf(ang) + '°'], ['Bet', ap < 0 ? 'none' : C[ap][0]], ['Time', nx(t, 2) + ' s']], f || (ap < 0 ? 'Tap one of the lanes to bet.' : ''));
    let cx = [];
    const q = L.q({alt: 'Bodies rolling on parallel ramps', parado: true,
      passo(dt) { t += dt; lista().forEach((_, i) => { if (!chegou.includes(i) && t >= tempo(i)) chegou.push(i); }); if (chegou.length === lista().length) { corre = false; q.anda = false; const g = [...lista().keys()].sort((a, b) => tempo(a) - tempo(b))[0]; if (ap === g && !gelo) L.meta(0); if (tempo(0) > 3) L.meta(2); le(`Arrived: ${chegou.map(i => `${C[i][0].toLowerCase()} (${nx(tempo(i), 2)} s)`).join(', ')}.` + (ap >= 0 ? ap === g ? ' You got it.' : ` Your bet arrived in ${chegou.indexOf(ap) + 1}º.` : '')); } else le(); },
      desenha(c, W, H) {
        const l = lista(), n = l.length, a = ang * GRAU, Lp = W - 64, ex = Math.min(Lp, (H * .42) / Math.max(.05, Math.tan(a))), S = ex / Math.cos(a) / D, dh = (H - 40 - ex * Math.tan(a)) / n; cx = [];
        l.forEach((o, i) => { const x0 = 34, y0 = 34 + i * dh + 10, r = 13; const P = s => [x0 + s * S * Math.cos(a), y0 + s * S * Math.sin(a)], [fx, fy] = P(D); cx.push([y0, fy]);
          reta(c, x0 - 16, y0 - 16 * Math.tan(a), fx + 12, fy + 12 * Math.tan(a), ap === i ? L.v : FUMO, ap === i ? 2.4 : 1.4); reta(c, fx, fy, fx + Math.sin(a) * 26, fy - Math.cos(a) * 26, CINZA, 1, [3, 4]);
          const corpo = (s, al) => { const [px, py] = P(s), bx = px + Math.sin(a) * r, by = py - Math.cos(a) * r, g = s * S / r; c.globalAlpha = al; if (i === 4) { c.save(); c.translate(bx, by); c.rotate(a); const gr = c.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8b8c91'); c.fillStyle = gr; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); } else if (i === 0) bola(c, bx, by, r); else { if (i === 1) roda(c, bx, by, r, '#b9babd'); if (i === 2) { bola(c, bx, by, r); roda(c, bx, by, r * .62, '#000'); } if (i === 3) roda(c, bx, by, r - 2, null, PRATA, 4); } if (i < 4) { for (let k = 0; k < 2; k++) { const w = g + k * Math.PI / 2; if (i !== 3) reta(c, bx - Math.cos(w) * r * .9, by - Math.sin(w) * r * .9, bx + Math.cos(w) * r * .9, by + Math.sin(w) * r * .9, i === 2 ? '#d8d8d6' : '#000', 1.4); else reta(c, bx + Math.cos(w) * (r - 4), by + Math.sin(w) * (r - 4), bx + Math.cos(w) * r, by + Math.sin(w) * r, '#000', 2.5); } } c.globalAlpha = 1; };
          for (let k = 0; k * .25 < t; k++) { const s = Math.min(D, ac(i) * (k * .25) ** 2 / 2); if (s < D) corpo(s, .32); } corpo(Math.min(D, ac(i) * t * t / 2), 1);
          txt(c, o[0], x0 + 22, y0 - 4 + 22 * Math.tan(a) - 24 / Math.cos(a) + 2, {t: 14, cor: ap === i ? L.v : CINZA}); if (t >= tempo(i)) txt(c, nx(tempo(i), 2) + ' s', fx + 4, fy - 34, {t: 14, al: 'right', p: 700}); });
      },
      pega(x, y) { if (corre) return false; let m = 1e9, k = -1; cx.forEach(([a, b], i) => { const yy = mistura(a, b, x / q.W) - 14, d = Math.abs(y - yy); if (d < m) { m = d; k = i; } }); if (m < 40) { ap = k; t = 0; chegou = []; le('Bet placed. Now release.'); } return false; }});
    const solta = () => { if (ap < 0) { le('First tap one of the lanes to bet.'); return; } t = 0; chegou = []; corre = true; q.anda = true; q.sujo(); };
    ctl.botoes(L, [['Release them all', solta, true]]); ctl.faixa(L, {n: 'Incline of the ramp', min: 3, max: 30, p: 1, v: ang, f: v => v + '°', m: v => { ang = v; t = 0; chegou = []; q.anda = false; corre = false; le(); q.sujo(); }}); ctl.chave(L, {n: 'Include a block of ice, which slides without rolling', v: gelo, m: v => { gelo = v; if (!v && ap === 4) ap = -1; t = 0; chegou = []; le(); q.sujo(); }});
    ctl.escolha(L, {n: 'Which two tie, even with different masses and radii?', ops: [['a', 'Two solid spheres'], ['b', 'Sphere and cylinder'], ['c', 'Cylinder and ring']], v: '', m: v => { if (v === 'a') L.meta(1); le(v === 'a' ? 'That’s it: mass and radius drop out of the calculation. Only the shape matters.' : 'Compare their times in the race: they don’t tie.'); }});
    t = 1.1; le(); t = 1.1;
  },
  texto: 'On the way down, the energy $mgh$ is split between moving along and spinning. Bodies with their mass far from the axis spend more energy spinning and move along less. The acceleration is $$a=\\frac{g\\,\\sen\\theta}{1+I/mr^2}$$ and neither the mass nor the radius appears on its own.<ul><li>block that only slides: $I/mr^2=0$</li><li>solid sphere: $2/5$</li><li>solid cylinder: $1/2$</li><li>hollow ball: $2/3$</li><li>ring: $1$</li></ul>That’s why a marble ties with a bowling ball, and a can of broth beats a can of beans: the broth hardly spins along with the can.',
  elos: [['treino-rolamento', 'Practice rotation', 'Exercises with solutions']]});

/* ===== pêndulo duplo ===== */
/* massas e hastes iguais (1 m); y = [θ1, θ2, ω1, ω2] */
const fDuplo = y => { const g = 9.81, [a, b, w, u] = y, d = a - b, s = Math.sin(d), k = Math.cos(d), D = 2 - k * k; return [w, u, (-g * 2 * Math.sin(a) + g * Math.sin(b) * k - s * (u * u + w * w * k)) / D, (2 * (w * w * s + g * Math.sin(a) * k - g * Math.sin(b)) + u * u * s * k) / D]; };
const eDuplo = ([a, b, w, u]) => w * w + u * u / 2 + w * u * Math.cos(a - b) - 9.81 * (2 * Math.cos(a) + Math.cos(b));
lab({id: 'caos', t: 'Double pendulum', s: 'Two almost equal. How long do they move together?', d: 'The silver one and the colored one start from almost the same point. Pull one of the balls and let go.', cap: 14, h: 1, vitrine: true, convite: 'Two pendulums start from almost the same point. Pull one of the balls, let go and see how long they move together.',
  metas: ['Make the two separate by more than 90°', 'Reduce the initial difference a thousand times and see that the agreement lasts only a little longer', 'Find a way to release them that keeps the two together for 30 s'],
  monta(L) {
    let a0 = 120 * GRAU, b0 = 95 * GRAU, dif = .1, n = 2, P = [], t = 0, trilha = [], sep = [], flash = [], tf = 0, mao = 0, quebrou = null, reg = {};
    const poe = () => { P = []; for (let i = 0; i < n; i++) P.push([a0, b0 + dif * GRAU * i / Math.max(1, n - 1), 0, 0]); t = 0; trilha = P.map(() => []); sep = []; flash = []; tf = 0; quebrou = null; };
    const dist = () => { const p = P[0], u = P[P.length - 1], f = (a, b) => Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI); return Math.max(f(p[0], u[0]), f(p[1], u[1])) / GRAU; };
    const le = () => L.leia([['Time', nx(t, 1) + ' s'], ['Difference at the start', nf(dif, 5) + '°'], ['Now', sg(dist(), 2) + '°']], quebrou ? `They separated at ${nx(quebrou, 1)} s.` : null);
    const q = L.q({alt: 'Two almost identical double pendulums', 
      passo(dt) { if (mao) return; const N = 8, h = dt / N; for (let k = 0; k < N; k++) for (let i = 0; i < P.length; i++) P[i] = rk4(fDuplo, P[i], 0, h); t += dt; tf += dt; const d = dist(); sep.push([t, Math.log10(Math.max(1e-6, d))]); if (sep.length > 2400) sep.splice(0, 2);
        if (tf > .055) { tf = 0; flash.push(P[0].slice()); if (flash.length > 13) flash.shift(); } P.forEach((p, i) => { if (i === 0 || i === P.length - 1 || n > 2) { trilha[i].push(p.slice(0, 2)); if (trilha[i].length > (n > 2 ? 20 : 150)) trilha[i].shift(); } });
        if (!quebrou && d > 90) { quebrou = t; L.meta(0); reg[dif] = t; const ks = Object.keys(reg).map(Number); if (ks.some(k => k / dif > 900 && reg[k] < t && t < reg[k] * 6)) L.meta(1); } if (t > 30 && !quebrou && d < 20 && (Math.abs(a0) > 5 * GRAU || Math.abs(b0) > 5 * GRAU)) L.meta(2); le(); },
      desenha(c, W, H) {
        const gr = !L.curto && H > 300, S = Math.min(W / 4.3, (H - (gr ? 74 : 0)) / 4.25), ox = W / 2, oy = (H - (gr ? 74 : 0)) / 2 + (L.curto ? 0 : 4), p1 = p => [ox + Math.sin(p[0]) * S, oy + Math.cos(p[0]) * S], p2 = p => { const a = p1(p); return [a[0] + Math.sin(p[1]) * S, a[1] + Math.cos(p[1]) * S]; };
        const corpo = (p, cor, al, w, b) => { const a = p1(p), d = p2(p); c.globalAlpha = al; reta(c, ox, oy, a[0], a[1], cor, w); reta(c, a[0], a[1], d[0], d[1], cor, w); if (b) { bola(c, a[0], a[1], 9, cor); bola(c, d[0], d[1], 9, cor); } c.globalAlpha = 1; };
        if (n > 2) P.forEach((p, i) => { corpo(p, PRATA, .34, 1); const e = p2(p); roda(c, e[0], e[1], 2.2, PRATA); }); else {
          flash.forEach((p, i) => corpo(p, PRATA, .06 + .3 * i / flash.length, 1.6, true)); [1, 0].forEach(i => { const cor = i ? L.v : PRATA, l = trilha[i].map(p2); for (let k = 1; k < l.length; k++) { c.globalAlpha = k / l.length * .75; reta(c, l[k - 1][0], l[k - 1][1], l[k][0], l[k][1], cor, 1.6); } c.globalAlpha = 1; }); corpo(P[1], L.v, .95, 2.6, true); corpo(P[0], PRATA, 1, 2.6, true); }
        roda(c, ox, oy, 4, PRATA); if (mao) { const p = mao === 1 ? p1(P[0]) : p2(P[0]); puxador(c, p[0], p[1], 15, L.v, true); }
        if (gr) { const x1 = Math.max(12, t); grafico(c, {x: 42, y: H - 62, w: W - 58, h: 42}, {x0: 0, x1, y0: -5, y1: 2.3, c: [{p: sep, cor: L.v}], gy: [-3, 0], ty: [[2.1, '100°'], [-4.6, '0.00001°']].map(v => [v[0], v[1] === '100°' ? '100°' : '10⁻⁵']), tx: [[x1, nf(x1, 0) + ' s', 'right']]}); txt(c, 'separation', 50, H - 50, {t: 13, cor: CINZA}); }
        q.p1 = p1; q.p2 = p2;
      },
      pega(x, y) { const a = q.p1(P[0]), b = q.p2(P[0]), da = Math.hypot(x - a[0], y - a[1]), db = Math.hypot(x - b[0], y - b[1]); if (Math.min(da, db) > 70) return false; mao = db <= da ? 2 : 1; a0 = P[0][0] % TAU; b0 = P[0][1] % TAU; q.S = [x, y]; poe(); return true; },
      arrasta(x, y) { const W = q.W, a = q.p1(P[0]), o = q.p1([Math.PI / 2, 0]), ox = W / 2, oy = o[1]; if (mao === 1) a0 = Math.atan2(x - ox, y - oy); else { const S = o[0] - ox, d = lim(Math.hypot(x - ox, y - oy), .05 * S, 1.98 * S), f = Math.atan2(x - ox, y - oy), h = Math.acos(d / 2 / S), s = Math.sin(a0 - b0) > 0 ? 1 : -1; a0 = f + s * h; b0 = f - s * h; } poe(); le(); },
      solta() { mao = 0; poe(); q.toca(true); }});
    q.botoes(poe); ctl.faixa(L, {n: 'Difference at the start', min: .00001, max: 1, log: true, v: dif, f: v => sg(v, 1) + '°', m: v => { dif = Number(v.toPrecision(1)); poe(); le(); q.sujo(); }}); ctl.escolha(L, {n: 'How many pendulums', ops: [[2, '2'], [12, '12'], [60, '60']], v: n, m: v => { n = v; poe(); q.toca(true); }}); poe(); if (calmo) for (let i = 0; i < 90; i++) q.o.passo(1 / 60); le();
  },
  texto: 'Nothing here is random: Newton’s laws determine the motion at every instant. Even so, an invisible difference at the start grows until it sends each pendulum its own way. That is <b>deterministic chaos</b>.<h3>Why predicting gets expensive</h3>In the lower graph, the separation grows as an exponential, $\\delta(t)\\approx\\delta_0\\,e^{\\lambda t}$ (the scale is logarithmic, so it appears as a crooked line). Improving the initial measurement a thousand times adds only a few seconds of prediction. It is the same reason weather forecasts stop at around two weeks.<h3>It isn’t always chaos</h3>Release from a small angle: the double pendulum becomes a sum of two regular swings and the two move together.',
  elos: [['lab-tres-corpos', 'Three bodies', 'The chaos Poincaré found in the sky']]});

/* ===== ressonância ===== */
lab({id: 'ressonancia', t: 'Resonance', s: 'Push at the right rhythm', d: 'A hand shakes the top of the spring. Change the rhythm of the hand and watch the mass respond.', cap: 12, h: .95,
  metas: ['Find the resonance: amplitude more than 8 times the hand’s', 'Go past the point and see the mass move opposite to the hand', 'With strong damping, make the resonance disappear'],
  monta(L) {
    const f0 = 1; let f = .55, z = .05, x = 0, v = 0, t = 0, fila = [], amp = 0, pico = 0, fl = [], tf = 0; const w0 = TAU * f0, A = r => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2), F = r => Math.atan2(2 * z * r, 1 - r * r);
    const y0 = s => Math.sin(TAU * f * s);
    const q = L.q({solto: true, alt: 'Mass attached to a spring whose top oscillates',
      passo(dt) { const N = 10, h = dt / N; for (let i = 0; i < N; i++) { const a = w0 * w0 * (y0(t) - x) - 2 * z * w0 * v; v += a * h; x += v * h; t += h; pico = Math.max(pico, Math.abs(x)); } tf += dt; if (tf > .05) { tf = 0; fl.push(x); if (fl.length > 16) fl.shift(); } fila.push([t, x, y0(t)]); while (fila.length && fila[0][0] < t - 6) fila.shift(); amp = Math.max(...fila.filter(p => p[0] > t - 1.3 / f).map(p => Math.abs(p[1])), 0);
        if (amp > 8 && Math.abs(amp - A(f)) / A(f) < .25) L.meta(0); if (f > 1.25 && t > 6 && Math.abs(amp - A(f)) / A(f) < .35 && F(f) > 2.5) L.meta(1); if (z > .69) L.meta(2); le(); },
      desenha(c, W, H) {
        const xm = W * .22, top = 34, S = Math.min(9, (H * .30) / Math.max(4, A(Math.max(.02, f)) * .6)), base = H * .44; const ym = base - x * -S * 1, ya = top + y0(t) * S;
        fl.forEach((p, i) => { c.globalAlpha = .08 + .25 * i / fl.length; bola(c, xm, base + p * S, 13); c.globalAlpha = 1; });
        const n = 15, p = [[xm, ya]]; for (let i = 0; i <= n; i++) p.push([xm + (i % 2 ? 11 : -11) * (i && i < n ? 1 : 0), mistura(ya + 8, ym - 20, i / n)]); p.push([xm, ym]); curva(c, p, CINZA, 2); reta(c, xm - 26, ya, xm + 26, ya, L.v, 5); bola(c, xm, ym, 14);
        /* registro em papel: mão e massa contra o tempo */
        const gx = W * .42, gw = W - gx - 14, Xt = s => gx + (s - t + 6) / 6 * gw; curva(c, fila.map(u => [Xt(u[0]), top + u[2] * S]), L.v, 2); curva(c, fila.map(u => [Xt(u[0]), base + u[1] * S]), PRATA, 2);
        const mx = Math.min(30, Math.max(4, A(Math.sqrt(Math.max(.01, 1 - 2 * z * z))) * 1.12)), cu = []; for (let r = .02; r <= 2.5; r += .01) cu.push([r, A(r)]);
        const g = grafico(c, {x: 34, y: H * .70 + 10, w: W - 50, h: H * .30 - 40}, {x0: 0, x1: 2.5, y0: 0, y1: mx, gx: [1], c: [{p: cu, cor: CINZA}], pts: [[f, Math.min(mx, A(f)), 6, L.v]], tx: [[0, '0'], [1, '1 Hz'], [2.5, '2.5 Hz', 'right']], ty: [[mx, nf(mx, 0) + '×']]}); txt(c, 'response of the mass to each rhythm of the hand', 34, H * .70 - 4, {t: 13, cor: CINZA});
      },
      pega(x, y) { if (y < q.H * .64) return false; return true; }, arrasta(px) { f = lim((px - 34) / (q.W - 50) * 2.5, .1, 2.5); sF.poe(f); }});
    const le = () => L.leia([['Rhythm of the hand', nx(f, 2) + ' Hz'], ['Amplitude', nx(amp, 1) + '×'], ['Lag', nx(F(f) / GRAU, 0) + '°']]);
    const sF = ctl.faixa(L, {n: 'Rhythm of the hand', min: .1, max: 2.5, p: .01, v: f, f: v => nx(v, 2) + ' Hz', m: v => { f = v; }}); ctl.faixa(L, {n: 'Damping $\\zeta$', min: .02, max: 1, p: .01, v: z, f: v => nf(v, 2), m: v => { z = v; }}); q.botoes(() => { x = v = 0; fila = []; fl = []; }); if (calmo) for (let i = 0; i < 400; i++) q.o.passo(1 / 60); le();
  },
  texto: 'The mass has a rhythm of its own, 1 Hz. Pushed at that rhythm, each push arrives at the right time and energy builds up until friction spends everything that comes in. The amplitude is $$\\frac{A}{A_0}=\\frac{1}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}},\\qquad r=f/f_0$$<h3>Three regimes</h3><ul><li><b>Slow</b>: the mass follows the hand.</li><li><b>In rhythm</b>: it lags a quarter turn and the amplitude shoots up.</li><li><b>Too fast</b>: it barely moves, and in the opposite direction.</li></ul>The third case protects buildings: a giant pendulum at the top of Taipei 101 moves against the sway of the wind. The second tunes radios, wakes up a guitar string and once forced the closure of the Millennium Bridge in London.',
  elos: [['treino-oscilador', 'Practice oscillators', 'Exercises with solutions'], ['lab-corda', 'String and sound', 'A string has many resonances']]});

/* ===== corpo que vira ===== */
const quatR = q => { const [w, x, y, z] = q; return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]]; };
/* corpo em T: barra 2 × 0,36 × 0,36 e haste 0,34 × 1,15 × 0,34; momentos em torno do centro de massa */
const CORPO_T = (() => { const cx = [[2, .36, .36, 0], [.34, 1.15, .34, -.755]], m = cx.map(b => b[0] * b[1] * b[2]), M = m[0] + m[1], yc = (m[0] * cx[0][3] + m[1] * cx[1][3]) / M, I = [0, 0, 0]; cx.forEach((b, i) => { const d = b[3] - yc; I[0] += m[i] * ((b[1] ** 2 + b[2] ** 2) / 12 + d * d); I[1] += m[i] * (b[0] ** 2 + b[2] ** 2) / 12; I[2] += m[i] * ((b[0] ** 2 + b[1] ** 2) / 12 + d * d); }); return {cx: cx.map(b => [b[0], b[1], b[2], b[3] - yc]), I}; })();
const fEuler = I => y => { const [w, x, z, k, a, b, c] = y; return [-.5 * (x * a + z * b + k * c), .5 * (w * a + z * c - k * b), .5 * (w * b - x * c + k * a), .5 * (w * c + x * b - z * a), (I[1] - I[2]) / I[0] * b * c, (I[2] - I[0]) / I[1] * c * a, (I[0] - I[1]) / I[2] * a * b]; };
lab({id: 'vira', t: 'The piece that flips', s: 'The strange spin seen on the space station', d: 'A T-shaped piece spins freely, with no gravity and nobody touching it. Choose the axis and watch.', cap: 9, h: .98,
  metas: ['Make the piece do 3 somersaults in less than 7 s', 'Find the two axes around which it spins steadily for 10 s', 'Make it take more than 6 s between one somersault and the next'],
  monta(L) {
    let eixo = 1, per = .02, vel = 7, y, t = 0, vista = [.5, .32], mao = null, hist = [], tips = [], ult = 0, nv = 0, sinal = 1, est = {}, esp = 0, voltas = []; const I = CORPO_T.I, f = fEuler(I);
    const poe = () => { const w = [per * vel, per * vel, per * vel]; w[eixo] = vel; y = [1, 0, 0, 0, ...w]; if (eixo === 0) y = [Math.SQRT1_2, 0, 0, Math.SQRT1_2, ...w]; if (eixo === 2) y = [Math.SQRT1_2, Math.SQRT1_2, 0, 0, ...w]; t = 0; hist = []; tips = []; ult = 0; nv = 0; sinal = 1; esp = 0; voltas = []; };
    const NM = ['of the bar', 'of the stem', 'crosswise'];
    const q = L.q({alt: 'T-shaped piece spinning without gravity', solto: true,
      passo(dt) { const N = 6, h = dt / N; for (let i = 0; i < N; i++) { y = rk4(f, y, 0, h); const n = Math.hypot(y[0], y[1], y[2], y[3]); for (let k = 0; k < 4; k++) y[k] /= n; } t += dt; hist.push([t, y[4], y[5], y[6]]); while (hist[0][0] < t - 8) hist.shift(); const R = quatR(y), p = [R[0][1] * -1.2, R[1][1] * -1.2, R[2][1] * -1.2]; tips.push(p); if (tips.length > 110) tips.shift();
        if (eixo === 1) { const s = Math.sign(y[5]); if (s !== sinal && Math.abs(y[5]) > vel * .6) { sinal = s; nv++; esp = ult ? t - ult : 0; ult = t; voltas.push(t); if (voltas.length > 2 && t - voltas[voltas.length - 3] < 5) L.meta(0); if (esp > 6) L.meta(2); } } else if (t > 10) { est[eixo] = 1; if (est[0] && est[2]) L.meta(1); } le(); },
      desenha(c, W, H) {
        const gh = 76, cx = W / 2, cy = (H - gh) / 2 - 2, S = Math.min(W, H - gh) * .30, R = quatR(y), [va, vb] = vista, ca = Math.cos(va), sa = Math.sin(va), cb = Math.cos(vb), sb = Math.sin(vb), cam = p => { const x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca; return [x, p[1] * cb - z * sb, p[1] * sb + z * cb]; }, gira = p => [0, 1, 2].map(i => R[i][0] * p[0] + R[i][1] * p[1] + R[i][2] * p[2]), proj = p => { const k = 6 / (6 - p[2]); return [cx + p[0] * S * k, cy - p[1] * S * k]; };
        const tp = tips.map(p => proj(cam(p))); for (let i = 1; i < tp.length; i++) { c.globalAlpha = i / tp.length * .6; reta(c, tp[i - 1][0], tp[i - 1][1], tp[i][0], tp[i][1], CINZA, 1.4); } c.globalAlpha = 1;
        /* L = R I ω, constante no espaço */
        const Lb = [I[0] * y[4], I[1] * y[5], I[2] * y[6]], La = gira(Lb), nL = Math.hypot(...La), u = La.map(v => v / nL * 1.75); { const a = proj(cam(u.map(v => -v))), b = proj(cam(u)); reta(c, a[0], a[1], b[0], b[1], '#5b5c61', 1.2, [4, 5]); }
        const faces = [], luz = [-.45, .75, .5]; CORPO_T.cx.forEach(([a, b, d, oy]) => { const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(v => cam(gira([v[0] * a / 2, v[1] * b / 2 + oy, v[2] * d / 2]))); [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 4, 7, 3], [1, 2, 6, 5]].forEach(q4 => { const [p, r, s] = q4.map(i => V[i]), n = [(r[1] - p[1]) * (s[2] - p[2]) - (r[2] - p[2]) * (s[1] - p[1]), (r[2] - p[2]) * (s[0] - p[0]) - (r[0] - p[0]) * (s[2] - p[2]), (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0])], m = Math.hypot(...n), nn = n.map(v => v / m); if (nn[2] * 6 - (nn[0] * p[0] + nn[1] * p[1] + nn[2] * p[2]) < 0) return; faces.push([q4.reduce((s, i) => s + V[i][2], 0) / 4, q4.map(i => proj(V[i])), Math.max(0, nn[0] * luz[0] + nn[1] * luz[1] + nn[2] * luz[2])]); }); });
        faces.sort((a, b) => a[0] - b[0]).forEach(([, p, l]) => { const g = Math.round(34 + 214 * Math.pow(l, .8)); c.fillStyle = c.strokeStyle = `rgb(${g},${g},${g - 2})`; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.lineWidth = 1; c.stroke(); });
        const cs = [[1, CINZA], [3, FUMO], [2, L.v]].map(([k, cor]) => ({p: hist.map(h => [h[0], h[k]]), cor})); grafico(c, {x: 14, y: H - gh + 22, w: W - 28, h: gh - 30}, {x0: Math.max(0, t - 8), x1: Math.max(8, t), y0: -vel * 1.12, y1: vel * 1.12, c: cs}); txt(c, 'spin about the stem', 14, H - gh + 12, {t: 13, cor: L.v}); txt(c, 'and about the other two axes', 158, H - gh + 12, {t: 13, cor: CINZA});
      },
      pega(x, y) { mao = [x, y, ...vista]; return true; }, arrasta(x, y) { vista = [mao[2] + (x - mao[0]) * .01, lim(mao[3] + (y - mao[1]) * .01, -1.4, 1.4)]; }});
    const le = () => L.leia([['Axis', NM[eixo]], ['Somersaults', nf(nv, 0)], ['Between them', esp ? nx(esp, 1) + ' s' : '…']]);
    ctl.escolha(L, {n: 'Spin about the axis', ops: [[1, 'of the stem'], [0, 'of the bar'], [2, 'crosswise']], v: 1, m: v => { eixo = v; poe(); q.toca(true); }}); ctl.faixa(L, {n: 'Misalignment at the start', min: .000001, max: .1, log: true, v: per, f: v => sg(v * 100, 1) + '%', m: v => { per = v; poe(); }}); ctl.faixa(L, {n: 'Spin rate', min: 2, max: 14, p: .5, v: vel, f: v => nf(v / TAU, 1) + ' turns/s', m: v => { vel = v; poe(); }}); q.botoes(poe); poe(); if (calmo) for (let i = 0; i < 40; i++) q.o.passo(1 / 60); le();
  },
  texto: 'Every body has three principal axes, with three resistances to spinning. About the axes with the largest and the smallest moment of inertia, the spin is stable. About the <b>intermediate</b> one, any misalignment grows and the body does a somersault, then another, forever.<h3>With no force at all</h3>The dashed line is the angular momentum, which stays fixed in space the whole time. The piece spins upside down and still conserves energy and angular momentum. The equations are Euler’s: $$I_1\\dot\\omega_1=(I_2-I_3)\\,\\omega_2\\omega_3$$ and the other two, swapping the indices.<h3>At home and in space</h3>Hold a book shut with a rubber band and toss it up spinning about each axis: one of them always comes out crooked. The cosmonaut Vladimir Dzhanibekov saw the effect with a wing nut in 1985, on the Salyut 7 station.',
  elos: [['lab-rampa', 'Race down the ramp', 'The moment of inertia once again']]});

/* ===== túnel de vento ===== */
/* Lattice Boltzmann D2Q9 com viscosidade de Smagorinsky; a força no obstáculo sai da troca de momento.
   O laço é aberto à mão porque roda uns 200 mil pontos por quadro. Direções: 1 → 2 ↓ 3 ← 4 ↑ 5 ↘ 6 ↙ 7 ↖ 8 ↗ (y cresce para baixo). */
class Vento {
  constructor(nx, ny) { this.nx = nx; this.ny = ny; const N = nx * ny; this.f = Array.from({length: 9}, () => new Float32Array(N)); this.g = Array.from({length: 9}, () => new Float32Array(N)); this.s = new Uint8Array(N); this.b = new Uint8Array(N); this.u = new Float32Array(N); this.v = new Float32Array(N); this.U = .1; this.nu = .02; this.fx = this.fy = 0; }
  /* começa com o vento uniforme e uma leve ondulação no meio, para a esteira não demorar a acordar */
  zera(onda = 0) { const {nx, ny, U} = this, w = Vento.w, ex = Vento.ex, ey = Vento.ey; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x, b = onda * U * Math.sin(TAU * x / (ny * .8)) * Math.exp(-(((y - ny / 2) / (ny / 6)) ** 2)) * (x > nx * .28 ? 1 : 0), c = 1.5 * (U * U + b * b); for (let k = 0; k < 9; k++) { const e = 3 * (ex[k] * U + ey[k] * b), q = w[k] * (1 + e + .5 * e * e - c); this.f[k][i] = this.g[k][i] = q; } this.u[i] = U; this.v[i] = b; } this.marca(); }
  /* b: 0 longe do obstáculo, 1 encostado nele, 2 dentro */
  /* um sopro de lado atrás do corpo: na natureza sempre há algum, e é ele que acorda os redemoinhos */
  sopra(a) { const {nx, ny, s, f, U} = this, w = Vento.w, ey = Vento.ey; for (let y = 1; y < ny - 1; y++) for (let x = Math.round(nx * .3); x < nx * .62; x++) { const i = y * nx + x; if (s[i]) continue; const v = 3 * a * U * Math.sin(TAU * x / (nx * .3)) * Math.exp(-(((y - ny / 2) / (ny * .16)) ** 2)); for (let k = 0; k < 9; k++) if (ey[k]) f[k][i] += w[k] * ey[k] * v; } }
  marca() { const {nx, ny, s, b} = this; for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const i = y * nx + x; b[i] = s[i] ? 2 : s[i - 1] | s[i + 1] | s[i - nx] | s[i + nx] | s[i - nx - 1] | s[i - nx + 1] | s[i + nx - 1] | s[i + nx + 1] ? 1 : 0; } for (let i = 0; i < s.length; i++) if (s[i]) this.u[i] = this.v[i] = 0; else if (!this.f[0][i]) for (let k = 0; k < 9; k++) this.f[k][i] = Vento.w[k]; }
  passo() {
    const {nx, ny, s, b, u, v} = this, [f0, f1, f2, f3, f4, f5, f6, f7, f8] = this.f, [g0, g1, g2, g3, g4, g5, g6, g7, g8] = this.g, t0 = 3 * this.nu + .5, t2 = t0 * t0, Cs = 18 * Math.SQRT2 * .0196; let Fx = 0, Fy = 0;
    for (let y = 1; y < ny - 1; y++) for (let i = y * nx + 1, fim = y * nx + nx - 1; i < fim; i++) {
      const B = b[i]; if (B === 2) continue; let a0 = f0[i], a1, a2, a3, a4, a5, a6, a7, a8;
      if (B === 0) { a1 = f1[i - 1]; a2 = f2[i - nx]; a3 = f3[i + 1]; a4 = f4[i + nx]; a5 = f5[i - 1 - nx]; a6 = f6[i + 1 - nx]; a7 = f7[i + 1 + nx]; a8 = f8[i - 1 + nx]; }
      else {
        if (s[i - 1]) { a1 = f3[i]; Fx -= 2 * a1; } else a1 = f1[i - 1]; if (s[i + 1]) { a3 = f1[i]; Fx += 2 * a3; } else a3 = f3[i + 1];
        if (s[i - nx]) { a2 = f4[i]; Fy -= 2 * a2; } else a2 = f2[i - nx]; if (s[i + nx]) { a4 = f2[i]; Fy += 2 * a4; } else a4 = f4[i + nx];
        if (s[i - 1 - nx]) { a5 = f7[i]; Fx -= 2 * a5; Fy -= 2 * a5; } else a5 = f5[i - 1 - nx]; if (s[i + 1 - nx]) { a6 = f8[i]; Fx += 2 * a6; Fy -= 2 * a6; } else a6 = f6[i + 1 - nx];
        if (s[i + 1 + nx]) { a7 = f5[i]; Fx += 2 * a7; Fy += 2 * a7; } else a7 = f7[i + 1 + nx]; if (s[i - 1 + nx]) { a8 = f6[i]; Fx -= 2 * a8; Fy += 2 * a8; } else a8 = f8[i - 1 + nx];
      }
      const r = a0 + a1 + a2 + a3 + a4 + a5 + a6 + a7 + a8, X = (a1 - a3 + a5 - a6 - a7 + a8) / r, Y = (a2 - a4 + a5 + a6 - a7 - a8) / r, xx = X * X, yy = Y * Y, c = 1 - 1.5 * (xx + yy), r1 = r / 9, r2 = r / 36, p = X + Y, m = X - Y, pp = 4.5 * p * p, mm = 4.5 * m * m; u[i] = X; v[i] = Y;
      const e0 = 4 * r1 * c, e1 = r1 * (c + 3 * X + 4.5 * xx), e2 = r1 * (c + 3 * Y + 4.5 * yy), e3 = r1 * (c - 3 * X + 4.5 * xx), e4 = r1 * (c - 3 * Y + 4.5 * yy), e5 = r2 * (c + 3 * p + pp), e6 = r2 * (c - 3 * m + mm), e7 = r2 * (c - 3 * p + pp), e8 = r2 * (c + 3 * m + mm);
      const d5 = a5 - e5, d6 = a6 - e6, d7 = a7 - e7, d8 = a8 - e8, dg = d5 + d6 + d7 + d8, P = a1 - e1 + a3 - e3 + dg, R = a2 - e2 + a4 - e4 + dg, Q = d5 - d6 + d7 - d8, om = 2 / (t0 + Math.sqrt(t2 + Cs * Math.sqrt(P * P + 2 * Q * Q + R * R) / r));
      g0[i] = a0 + om * (e0 - a0); g1[i] = a1 + om * (e1 - a1); g2[i] = a2 + om * (e2 - a2); g3[i] = a3 + om * (e3 - a3); g4[i] = a4 + om * (e4 - a4); g5[i] = a5 - om * d5; g6[i] = a6 - om * d6; g7[i] = a7 - om * d7; g8[i] = a8 - om * d8;
    }
    for (let y = 0; y < ny; y++) { const i = y * nx + nx - 1, k = i - 1; g0[i] = g0[k]; g1[i] = g1[k]; g2[i] = g2[k]; g3[i] = g3[k]; g4[i] = g4[k]; g5[i] = g5[k]; g6[i] = g6[k]; g7[i] = g7[k]; g8[i] = g8[k]; u[i] = u[k]; v[i] = v[k]; }
    const t = this.f; this.f = this.g; this.g = t; this.fx = Fx; this.fy = Fy;
  }
  em(x, y) { const {nx, ny, u, v} = this, i = lim(Math.floor(x), 0, nx - 2), j = lim(Math.floor(y), 0, ny - 2), a = lim(x - i, 0, 1), b = lim(y - j, 0, 1), k = j * nx + i, A = (1 - a) * (1 - b), B = a * (1 - b), C = (1 - a) * b, D = a * b; this.ex = u[k] * A + u[k + 1] * B + u[k + nx] * C + u[k + nx + 1] * D; this.ey = v[k] * A + v[k + 1] * B + v[k + nx] * C + v[k + nx + 1] * D; }
}
Vento.ex = [0, 1, 0, -1, 0, 1, -1, -1, 1]; Vento.ey = [0, 0, 1, 0, -1, 1, 1, -1, -1]; Vento.w = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];
lab({id: 'tunel', t: 'Wind tunnel', s: 'Smoke around a cylinder or a wing', d: 'Threads of smoke show the path of the air, as in the photos Étienne-Jules Marey took in 1901. The flow is calculated live.', cap: 16, h: .72, alto: 44, vitrine: true, convite: 'Threads of smoke go past a cylinder. Speed up the wind and wait for the eddies to be born.',
  metas: ['Give birth to the von Kármán vortex street', 'Go back to calm flow, with a Reynolds number below 40', 'Make the wing generate lift above 0.6', 'Tilt it until it stalls: the lift stops growing and the drag goes above 1'],
  monta(L) {
    let viu = false, sopro = -1e9, forma = 'cilindro', Re = L.curto ? 140 : 30, ang = 8, V, fios = [], n = 0, cel = 1, hist = [], cd = 0, cl = 0, St = 0, vez = 0, quente = 0, ny = 80, ritmo = 8, custo = 9; const NX = 190; let pol = [], Dl = 16;
    const perfil = () => { const y0 = ny / 2 + (forma === 'cilindro' ? .35 : 0), x0 = NX * .24, a = -ang * GRAU; pol = []; if (forma === 'cilindro') { Dl = ny * .13; for (let i = 0; i < 40; i++) pol.push([x0 + Math.cos(i / 40 * TAU) * Dl / 2, y0 + Math.sin(i / 40 * TAU) * Dl / 2]); } else { const C = forma === 'asa' ? NX * .25 : ny * .30; Dl = C; const p = []; if (forma === 'asa') { const e = x => .14 * 5 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4), cv = x => .16 * x * (1 - x); for (let i = 0; i <= 24; i++) { const x = (1 - Math.cos(i / 24 * Math.PI)) / 2; p.push([x, cv(x) + e(x)]); } for (let i = 23; i > 0; i--) { const x = (1 - Math.cos(i / 24 * Math.PI)) / 2; p.push([x, cv(x) - e(x)]); } } else p.push([.44, .5], [.56, .5], [.56, -.5], [.44, -.5]); p.forEach(([x, y]) => { const X = (x - .35) * C, Y = -y * C, b = forma === 'asa' ? ang * GRAU : ang * GRAU; pol.push([x0 + X * Math.cos(b) - Y * Math.sin(b), y0 + X * Math.sin(b) + Y * Math.cos(b)]); }); }
      V.s.fill(0); for (let y = 0; y < ny; y++) for (let x = 0; x < NX; x++) { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } if (d) V.s[y * NX + x] = 1; } };
    const monta = () => { ny = lim(Math.round(NX * q.H / q.W), 60, 150); V = new Vento(NX, ny); recomeca(); }, recomeca = () => { perfil(); V.nu = V.U * Dl / Re; V.zera(forma === 'cilindro' && Re > 50 ? .35 : 0); const k = Math.max(16, Math.round(ny / 4.2)); fios = Array.from({length: k}, (_, i) => { const y = (i + .5) * ny / k, p = []; for (let x = NX; x > 1; x -= .8) p.push([x, y]); return {y, p}; }); hist = []; quente = 0; St = 0; };
    /* na asa e na placa os redemoinhos balançam a força: o medidor mostra a média de uma volta deles */
    const le = () => { const z = forma === 'cilindro' ? [] : hist.filter(x => x[0] > quente - 2400), m = (k, v) => z.length > 20 ? z.reduce((a, x) => a + x[k], 0) / z.length : v; L.leia([['Reynolds', nf(Re, 0)], ['Drag', nx(m(2, cd), 2)], ['Lift', nx(m(1, cl), 2)]], forma === 'cilindro' && St ? `The eddies come loose at a fixed rhythm: Strouhal number ${nx(St, 2)}.` : null); };
    const q = L.q({alt: 'Threads of smoke in a wind tunnel', mudou() { monta(); },
      passo() { const ini = performance.now(), N = ritmo, q0 = .5 * V.U * V.U * Dl; for (let k = 0; k < N; k++) { V.passo(); n++; if (n % 4 === 0) { for (const f of fios) { const p = f.p; let m = 0; for (let i = 0; i < p.length; i++) { const a = p[i]; V.em(a[0], a[1]); V.em(a[0] + V.ex * 2, a[1] + V.ey * 2); a[0] += V.ex * 4; a[1] += V.ey * 4; if (a[0] < NX && a[1] > -1 && a[1] < ny + 1) p[m++] = a; } p.length = m; if (n % 8 === 0) p.push([.5, f.y]); } } }
        /* P: passos que um par de redemoinhos deve levar; a janela da medida acompanha esse tempo, e não os quadros, que mudam com o aparelho */
        const cil = forma === 'cilindro', P = Dl / V.U / .2, jan = cil ? 6 * P : 4800; quente += N; cd += (V.fx / q0 - cd) * .08; const c = -V.fy / q0; cl += (c - cl) * .12; hist.push([quente, c, V.fx / q0]); while (hist[0][0] < quente - jan) hist.shift();
        if (quente > 1900 && ++vez % 20 === 0) {
          const media = v => v.reduce((s, x) => s + x[1], 0) / v.length, rms = v => { const m = media(v); return Math.sqrt(v.reduce((s, x) => s + (x[1] - m) ** 2, 0) / v.length); }, md = media(hist), am = rms(hist); St = 0;
          if (cil) {
            const cz = [], fim = rms(hist.filter(x => x[0] > quente - 1.3 * P)); let desceu = false; for (const [t, y] of hist) if (y < md - .5 * am) desceu = true; else if (y >= md && desceu) { cz.push(t); desceu = false; }
            const k = cz.length, d1 = cz[k - 1] - cz[k - 2], d2 = cz[k - 2] - cz[k - 3]; /* só vale um ritmo que não morre e que se repete igual */
            if (k > 2 && fim > .05 && fim > .7 * am && Math.abs(d1 / d2 - 1) < .12) St = 2 * Dl / V.U / (d1 + d2); if (St > .1 && St < .35) { viu = true; L.meta(0); } if (viu && Re < 40 && fim < .03 && quente > 3000) L.meta(1);
          } else if (forma === 'asa' && quente > 2500) { if (md > .6) L.meta(2); if (ang >= 26 && Re >= 200 && hist.reduce((a, x) => a + x[2], 0) / hist.length > 1) L.meta(3); }
        }
        if (n % 5 === 0) le(); custo += (performance.now() - ini - custo) * .1; if (custo > 13 && ritmo > 4) ritmo -= 2; else if (custo < 6 && ritmo < 12) ritmo += 2; },
      desenha(c, W, H) { cel = W / NX; const X = x => x * cel, Y = y => y * cel; c.lineWidth = 1.15; c.strokeStyle = 'rgba(236,236,232,.82)'; for (const f of fios) { const p = f.p; c.beginPath(); let on = false; for (let i = p.length - 1; i >= 0; i--) { const a = p[i], b = p[i + 1]; if (!b || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 5) { c.moveTo(X(a[0]), Y(a[1])); } else c.lineTo(X(a[0]), Y(a[1])); } c.stroke(); }
        c.beginPath(); pol.forEach((p, i) => i ? c.lineTo(X(p[0] + .5), Y(p[1] + .5)) : c.moveTo(X(p[0] + .5), Y(p[1] + .5))); c.closePath(); const ys = pol.map(p => p[1]), g = c.createLinearGradient(0, Y(Math.min(...ys)), 0, Y(Math.max(...ys))); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#bdbdc0'); g.addColorStop(1, '#4b4c50'); c.fillStyle = g; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); }});
    q.botoes(recomeca); const sR = ctl.faixa(L, {n: 'Reynolds number', min: 10, max: 600, log: true, v: Re, f: v => nf(v, 0), m: v => { Re = Math.round(v); V.nu = V.U * Dl / Re; hist = []; quente = 0; St = 0; if (forma === 'cilindro' && Re > 50 && n - sopro > 500) { V.sopra(.3); sopro = n; } le(); }}); ctl.escolha(L, {n: 'In the middle of the wind', ops: [['cilindro', 'Cylinder'], ['asa', 'Wing'], ['placa', 'Plate']], v: forma, m: v => { forma = v; if (v === 'asa' && Re < 300) { Re = 400; sR.poe(Re); } sA.mostra(v !== 'cilindro'); recomeca(); q.toca(true); le(); }});
    const sA = ctl.faixa(L, {n: 'Incline', min: -10, max: 40, p: 1, v: ang, f: v => v + '°', m: v => { ang = v; const antes = V.s.slice(); perfil(); for (let i = 0; i < antes.length; i++) if (antes[i]) for (let k = 0; k < 9; k++) V.f[k][i] = V.g[k][i] = Vento.w[k]; V.marca(); hist = []; quente = 0; }}); sA.mostra(false); if (!V) monta(); le();
  },
  texto: 'The <b>Reynolds number</b>, $Re=\\rho vL/\\eta$, compares the inertia of the fluid with its viscosity. Below 40, the air goes around the cylinder and closes up behind it, gently. Above that, the wake sways and sheds alternating eddies, one to each side: the <b>von Kármán vortex street</b>. It is what makes high-voltage lines sing, and it has knocked down cooling towers.<h3>A rhythm that doesn’t depend on the fluid</h3>The frequency $f$ of the eddies obeys $St=fD/v\\approx0.2$ over a huge range of sizes and speeds, from a stick to an island in the middle of the wind.<h3>The wing</h3>The wing pushes air down and gets a push up. Tilt it more and the lift grows, until the air can no longer follow the back of the wing: it comes loose. That is the <b>stall</b>. On an airplane, the lift plummets. Here, at an insect’s Reynolds number, it just stops growing, while the drag shoots up.<h3>What this simulation is not</h3>It is flat, low resolution and has walls nearby, so the coefficients come out a little larger than those of a real tunnel.',
  elos: [['treino-fluidos', 'Practice fluids', 'Exercises with solutions']]});
