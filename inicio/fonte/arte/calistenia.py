"""Calistenia: atleta de papel articulado na barra amarela, diante de um sol aceso; araucárias, quadra azul e pista de saibro."""
from papel import *
AZ, AZE, TJ, AM, BR, PE, ESC = '#0f68b8', '#0a4a8a', '#c94127', '#ffc928', '#fbf7f0', '#fdfaf5', '#16243c'


def caps(p, q, r0, r1, n=14):
    return unary_union([circ(r0, n, *p), circ(r1, n, *q)]).convex_hull


def membro(m, T, p, q, r0, r1, c=PE, esp=.2, y=0., borda='#d9dfea', pino=True):
    folha(m, caps(p, q, r0, r1), y - esp / 2, esp, c, borda, True, T)
    if pino:
        for s in (-1, 1): folha(m, circ(.055, 10, *p), y + s * esp / 2 - (.03 if s < 0 else 0), .03, '#c9d2e2', '#c9d2e2', True, T)


def araucaria(il, x, y, z, h, sem, larg=1.):
    v = il.m('pecas', 'vert'); fo = il.m('folhas', 'vert'); rn = np.random.default_rng(sem); inc = rn.uniform(-.25, .25)
    P = [(x + inc * (i / 6) ** 2, y, z + h * .93 * i / 6) for i in range(7)]; tubo(v, P, [.36, .27, .23, .2, .18, .16, .13], '#7a5342', 8)
    for i in range(9): zz = z + h * (.1 + .08 * i); torno(v, [(.215, 0), (.25, .03), (.215, .08)], 8, '#5d3d31', desl(x + inc * (.1 + .08 * i) ** 2, y, zz))
    vs = ['#1f7350', '#2b8a60', '#195c43', '#36996c']
    for k in range(5):
        nb = [10, 11, 10, 8, 5][k]; zb = z + h * (.70 + .058 * k); L0 = (3.3 - .42 * k) * larg * h / 14; xb = x + inc * (.72 + .05 * k) ** 2
        for j in range(nb):
            a = TAU * (j + .5 * (k % 2)) / nb + rn.uniform(-.12, .12); L = L0 * rn.uniform(.86, 1.1); sobe = (.55 + .22 * k) * h / 14
            cv = bezier([(0, 0), (L * .45, -.22 * L * (.5 if k > 2 else .8)), (L * .88, -.12 * L), (L, sobe)], 5); pts = [(xb + r_ * math.cos(a), y + r_ * math.sin(a), zb + zz) for r_, zz in cv]; tubo(fo, pts, [.075, .065, .055, .048, .03], '#4c5a42', 3)
            for f, e in ((1., 1.), (.72, .74), (.48, .5)):
                i = f * 4; i0 = min(3, int(i)); q = np.array(pts[i0]) * (1 - (i - i0)) + np.array(pts[i0 + 1]) * (i - i0); R_ = .62 * e * h / 14; c = vs[rn.integers(4)]
                torno(fo, [(0, -.1 * R_), (R_ * 1.1, .62 * R_), (0, .34 * R_)], 12 if e > .9 else 10, [c, mis(c, '#d9f2dd', .16)], desl(*q) @ rz(rn.uniform(0, 50)), prega=.45)
    torno(fo, [(0, -.1), (.55, .2), (.62, .5), (.2, .3), (0, .4)], 14, vs[1], desl(x + inc, y, z + h * .95), prega=.42)


def faz():
    il = Ilha('calistenia', -37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(15)

    def extra(x, y): return 2.1 * sua(1.1, .85, np.hypot((x - .3) / 12.5, (y - 9.6) / 4.0))
    h = ilha_h(51, 14.6, 1.4, .92, extra)
    niv = RASO + [.22, .74, 1.25, 1.75, 2.25]; R = Relevo(h, 24, niv); il.R = R
    R.faz(m, lambda i, z: seca(i) if i < 3 else ['#f1dcb4', '#e7c48c', '#7fae5c', '#5c9a55', '#7fae5c'][i - 3], mv=v)
    # ---------------------------------------- pista de saibro e quadra
    el = lambda a, b: affinity.translate(affinity.scale(circ(1, 90), a, b, origin=(0, 0)), 0, -2.4); chao = 1.25
    folha(m, el(12.3, 8.6).intersection(limpa(R.pol[5].buffer(-.4))), chao, .07, TJ, BR)
    for a in (11.2, 10.1, 9.0): folha(v, el(a + .045, a * .70 + .045).difference(el(a - .045, a * .70 - .045)).intersection(R.pol[5].buffer(-.5)), chao + .07, .012, BR, BR, False)
    folha(m, el(8.0, 5.5), chao + .07, .06, AZ, BR); folha(v, el(7.7, 5.22).difference(el(7.6, 5.12)), chao + .13, .012, BR, BR, False)
    zq = chao + .13
    for i, a in enumerate((205, 216, 227)): 
        t = math.radians(a); folha(v, texto(str(i + 1), 'sgexp', .8, 3), 0, .012, BR, BR, False, desl(10.6 * math.cos(t), -2.4 + 7.4 * math.sin(t), chao + .07) @ rz(a - 90 + 180))
    # ---------------------------------------- sol de papel, aceso
    sx, sy, sz = .2, 6.6, 9.6; Q = em_pe(sx, sy, sz)
    for r1, r0, dz, c, b in ((6.3, 5.3, -.5, '#ff7d3a', .85), (5.35, 4.1, -.25, '#ff9a45', 1.0), (4.15, 2.6, .0, '#ffb653', 1.15), (2.65, 0, .25, '#ffd07a', 1.3)):
        g = circ(r1, 90) if r0 == 0 else circ(r1, 90).difference(circ(r0, 90)); folha(l, g, dz, .02, c, c, False, Q, LUZ, b); folha(v, circ(r1 + .06, 90).difference(circ(r1 - .07, 90)), dz - .02, .12, '#fff0d0', '#fff0d0', True, Q)
    folha(m, circ(6.2, 80), -.75, .12, '#e36a2c', '#ffd9a0', True, Q)
    for s in (-1, 1): caixa(v, sx + s * 3.0, sy + .75, 1.2, .3, .3, 5.6, '#8a4a2a')
    for a in range(0, 360, 60): il.luz((sx + 3.4 * math.cos(math.radians(a)), sy - 1.6, sz + 3.4 * math.sin(math.radians(a))), 120, '#ffb163', 1.2)
    # colinas, cidade ao fundo
    xs = np.linspace(-13.5, 13.5, 90)
    for y, amp, base, c, k in ((9.4, 2.4, 2.6, '#1f7fd0', .9), (8.6, 1.5, 1.7, '#1469b4', 1.7)):
        g = Polygon([(xs[0], 0)] + [(x, (base + amp * (.5 + .5 * math.sin(x * .33 * k + 1.1 * k)) + .5 * math.sin(x * .9 + k)) * float(sua(13.4, 10.8, abs(x)))) for x in xs] + [(xs[-1], 0)]).buffer(0); folha(m, g, -.09, .18, c, '#cfe6fb', True, em_pe(0, y, 1.3))
    x = -11.4
    while x < 11.6:
        w = rn.uniform(.95, 1.7); hh = rn.uniform(2.4, 5.6) * float(sua(12.8, 8.0, abs(x))) + .7
        if abs(x + w / 2 - sx) > 4.7 or hh < 2.8:
            T = em_pe(x + w / 2, 7.9 + .1 * (int(x) % 2), 1.3); folha(m, sbox(-w / 2, 0, w / 2, hh), -.09, .18, AZE if int(x * 3) % 2 else '#0c559c', '#9cc8f0', True, T)
            for a in range(int(w / .36)):
                for b in range(int((hh - .5) / .52)):
                    if rn.random() < .42: folha(l, ret(.16, .24, -w / 2 + .28 + a * .36, .55 + b * .52), .092, .01, '#ffd487', '#ffd487', False, T, LUZ, 1.6)
        x += w + .12
    # ---------------------------------------- barra principal e o atleta
    yb, zb = -.6, zq + 6.3; e = 2.55
    for s in (-1, 1):
        caixa(m, s * 3.5, yb, zq, .34, .34, zb - zq + .5, BR); caixa(v, s * 3.5, yb, zq, .9, .9, .14, AZE)
        for q in (-1, 1): cil(v, (s * 3.5, yb + q * 1.9, zq), (s * 3.5, yb, zq + 3.6), .075, BR, 7)
    cil(v, (-3.7, yb, zb), (3.7, yb, zb), .105, AM, 14); il.luz((0, yb - 5.2, zq + 2.1), 260, '#ffe4bd', .9); il.luz((-3.8, yb - 5.2, zb - 1.0), 260, '#ffd9ac', .7); il.luz((3.8, yb - 5.2, zb - 1.0), 260, '#ffd9ac', .7)
    Lu, Lf, om, ma = .32 * e, .335 * e, .215 * e, .40 * e; d0 = math.sqrt((Lu + Lf) ** 2 * .965 - (ma - om) ** 2); O = (0, yb, zb - d0); T = em_pe(*O)

    def cotov(s, d):
        S, H = np.array([s * om, -d]), np.array([s * ma, 0.]); D = H - S; L = np.linalg.norm(D); a = (Lu ** 2 - Lf ** 2 + L ** 2) / (2 * L); hh = math.sqrt(max(0, Lu ** 2 - a * a)); n = np.array([D[1], -D[0]]) / L * s; return S + D / L * a + n * hh
    il.anc['atleta'] = dict(ombro=om, mao=ma, lu=Lu, lf=Lf, zb=zb, yb=yb, d0=d0)
    for s, nm in ((-1, 'e'), (1, 'd')):
        E = cotov(s, d0); Pe = (E[0], E[1] + d0); H = (s * ma, d0); S = (s * om, 0)
        a = il.peca('braco' + nm, (S[0], yb, zb - d0)); membro(a, T, S, Pe, .062 * e, .045 * e, esp=.24)
        folha(a, caps((S[0] + (Pe[0] - S[0]) * .15, (Pe[1]) * .15), (S[0] + (Pe[0] - S[0]) * .7, Pe[1] * .7), .030 * e, .024 * e), .12, .012, AM, AM, False, T)
        f = il.peca('antebraco' + nm, (H[0], yb, zb)); membro(f, T, Pe, H, .043 * e, .030 * e, esp=.2); folha(f, circ(.044 * e, 14, *H), -.2, .4, PE, '#d9dfea', True, T)
    c = il.peca('corpo', O)
    tr = Polygon(suave([(-.235, .055), (-.12, .085), (0, .10), (.12, .085), (.235, .055), (.225, -.06), (.185, -.20), (.135, -.36), (.128, -.44), (.155, -.55), (-.155, -.55), (-.128, -.44), (-.135, -.36), (-.185, -.20), (-.225, -.06)], 90, True)).buffer(0); tr = affinity.scale(tr, e, e, origin=(0, 0)); folha(c, tr, -.17, .34, PE, '#d9dfea', True, T)
    for s in (-1, 1):   # dorsais em destaque, como no app
        la = Polygon(suave([(s * .035, -.10), (s * .15, -.055), (s * .205, -.075), (s * .175, -.20), (s * .10, -.34), (s * .03, -.40)], 40, True)).buffer(0); folha(c, affinity.scale(la, e, e, origin=(0, 0)), .17, .014, AM, AM, False, T)
        la = Polygon(suave([(s * .02, .06), (s * .11, .045), (s * .12, -.01), (s * .03, -.07)], 24, True)).buffer(0); folha(c, affinity.scale(la, e, e, origin=(0, 0)), .17, .014, mis(AM, '#ffffff', .35), AM, False, T)
    folha(c, caps((0, .07 * e), (0, .16 * e), .05 * e, .045 * e), -.13, .26, PE, '#d9dfea', True, T); folha(c, affinity.scale(circ(.088 * e, 28), 1, 1.12, origin=(0, 0)), -.2, .4, ESC, '#3a4a68', True, T @ desl(0, .255 * e, 0)); folha(c, affinity.scale(circ(.078 * e, 24), 1, .7, origin=(0, 0)), .2, .012, PE, PE, False, T @ desl(0, .20 * e, 0))
    for s in (-1, 1): folha(c, circ(.022 * e, 10, s * .092 * e, .235 * e), -.05, .1, PE, '#d9dfea', True, T)
    sh = Polygon([(-.155, -.47), (.155, -.47), (.185, -.74), (.03, -.755), (0, -.66), (-.03, -.755), (-.185, -.74)]); folha(c, affinity.scale(sh, e, e, origin=(0, 0)), -.2, .4, TJ, '#f0a48f', True, T); folha(c, affinity.scale(ret(.32, .035, 0, -.475), e, e, origin=(0, 0)), -.21, .42, BR, BR, True, T)
    for s, nm in ((-1, 'e'), (1, 'd')):
        q, j, p = (s * .085 * e, -.62 * e), (s * .088 * e, -1.02 * e), (s * .075 * e, -1.40 * e)
        g = il.peca('perna' + nm, (q[0], yb, zb - d0 + q[1])); membro(g, T, q, j, .078 * e, .05 * e, esp=.26); g = il.peca('canela' + nm, (j[0], yb, zb - d0 + j[1])); membro(g, T, j, p, .052 * e, .032 * e, esp=.22); folha(g, caps((j[0], j[1] - .07 * e), (j[0], j[1] - .17 * e), .038 * e, .03 * e), .11, .012, mis(AM, '#ffffff', .4), AM, False, T); folha(g, unary_union([ret(.085 * e, .10 * e, p[0], p[1] - .035 * e, .03 * e)]), -.15, .3, TJ, BR, True, T)
    # ---------------------------------------- outros três atletas, em pose
    def pose(T, J, cal=TJ, cab=ESC, m_=v, k=1.):
        for a, b, r0, r1, y in (('q', 'j1', .075, .05, .09), ('j1', 'p1', .05, .032, .09), ('q', 'j2', .075, .05, -.09), ('j2', 'p2', .05, .032, -.09), ('o', 'c1', .055, .042, .17), ('c1', 'm1', .042, .03, .17), ('o', 'c2', .055, .042, -.17), ('c2', 'm2', .042, .03, -.17)):
            membro(m_, T, np.array(J[a]) * e * k, np.array(J[b]) * e * k, r0 * e * k, r1 * e * k, esp=.16, y=y, pino=False)
        o, q = np.array(J['o']) * e * k, np.array(J['q']) * e * k; folha(m_, caps(o, q, .105 * e * k, .085 * e * k), -.12, .24, PE, '#d9dfea', True, T); folha(m_, caps(q + (o - q) * .16, q, .092 * e * k, .098 * e * k), -.16, .32, cal, BR, True, T)
        for z1, z2 in (('j1', 'p1'), ('j2', 'p2')):
            p = np.array(J[z2]) * e * k; d = p - np.array(J[z1]) * e * k; d /= np.linalg.norm(d); folha(m_, caps(p, p + d * .06 * e * k, .038 * e * k, .034 * e * k), (.09 if z2 == 'p1' else -.09) - .1, .2, cal, BR, True, T)
        n = np.array(J['n']) * e * k; folha(m_, caps(o, n, .045 * e * k, .04 * e * k), -.09, .18, PE, '#d9dfea', True, T); folha(m_, circ(.086 * e * k, 22, *n), -.15, .3, PE, '#d9dfea', True, T); u = (n - o) / np.linalg.norm(n - o); folha(m_, circ(.092 * e * k, 22, *(n + u * .02 * e)).intersection(affinity.translate(affinity.rotate(sbox(-1, 0, 1, 1), math.degrees(math.atan2(u[1], u[0])) - 90, origin=(0, 0)), *(n + u * .01 * e))), -.17, .34, cab, cab, True, T)
    # L nas paralelas
    px, py = -7.6, -5.2; G = desl(px, py, zq - .06) @ rz(14)
    for s in (-1, 1):
        for q in (-1.35, 1.35): cil(v, aplica(G, [(q, s * .55, 0)])[0], aplica(G, [(q, s * .55, 2.35)])[0], .075, BR, 8)
        cil(v, aplica(G, [(-1.75, s * .55, 2.35)])[0], aplica(G, [(1.75, s * .55, 2.35)])[0], .085, AM, 10)
    folha(m, ret(4.6, 2.6, 0, 0, .2), .0, .1, AM, BR, True, G)
    pose(G @ em_pe(0, 0, 2.35), dict(o=(-.12, .56), q=(-.02, .10), j1=(.40, .12), p1=(.80, .15), j2=(.40, .10), p2=(.80, .13), c1=(-.13, .28), m1=(-.02, .02), c2=(-.13, .28), m2=(-.02, .02), n=(-.10, .80)), AZE)
    il.luz(aplica(G, [(.4, -3.4, 1.0)])[0], 110, '#ffd9ac', .5)
    # bandeira humana no poste
    bx, by = 9.0, -4.2; G = desl(bx, by, zq - .06) @ rz(-8); cil(v, aplica(G, [(0, 0, 0)])[0], aplica(G, [(0, 0, 7.4)])[0], .12, AM, 12); esfera(v, aplica(G, [(0, 0, 7.45)])[0], .2, BR, 10); folha(m, circ(1.1, 26), .0, .1, AZE, BR, True, G)
    pose(G @ em_pe(0, 0, 3.0), dict(o=(-.42, .46), q=(-.90, .52), j1=(-1.30, .56), p1=(-1.68, .60), j2=(-1.30, .54), p2=(-1.68, .58), c1=(-.22, .66), m1=(-.02, .84), c2=(-.20, .22), m2=(-.02, .02), n=(-.40, .70)), TJ, '#5b3a2a')
    il.luz(aplica(G, [(-2.0, -3.4, 1.2)])[0], 130, '#ffd9ac', .5)
    # parada de mão
    G = desl(4.9, -6.5, zq) @ rz(-12); folha(m, ret(2.6, 1.6, 0, 0, .15), 0, .1, TJ, BR, True, G)
    pose(G @ em_pe(0, 0, .1), dict(o=(0, .60), q=(.03, 1.08), j1=(.02, 1.48), p1=(-.02, 1.86), j2=(.16, 1.44), p2=(.34, 1.74), c1=(.02, .32), m1=(0, .03), c2=(-.02, .32), m2=(.02, .03), n=(.05, .36)), AM, '#c0562a')
    il.luz(aplica(G, [(.6, -2.9, .9)])[0], 100, '#ffd9ac', .5)
    # argolas penduradas num pórtico
    G = desl(-9.4, 1.2, 1.25) @ rz(24)
    for s in (-1, 1): cil(v, aplica(G, [(s * 1.9, 0, 0)])[0], aplica(G, [(s * 1.5, 0, 6.2)])[0], .12, AZ, 9); cil(v, aplica(G, [(s * 1.7, -1.2, 0)])[0], aplica(G, [(s * 1.6, 0, 4.2)])[0], .06, AZ, 6)
    cil(v, aplica(G, [(-1.8, 0, 6.2)])[0], aplica(G, [(1.8, 0, 6.2)])[0], .1, AM, 10)
    for k, s in enumerate((-1, 1)):
        pc = il.peca(f'argola{k}', tuple(aplica(G, [(s * .62, 0, 6.2)])[0]), dir=24); cil(pc, aplica(G, [(s * .62, 0, 6.2)])[0], aplica(G, [(s * .62, 0, 3.1)])[0], .035, BR, 5); tubo(pc, [aplica(G, [(s * .62 + .32 * math.cos(t), 0, 2.78 + .32 * math.sin(t))])[0] for t in np.linspace(0, TAU, 19)[:-1]], .06, '#d99a55', 7, fechado=True)
    # escada horizontal ao fundo
    G = desl(8.4, 1.6, 1.25) @ rz(-20)
    for s in (-1, 1):
        for q in (-2, 2): cil(v, aplica(G, [(q, s * .7, 0)])[0], aplica(G, [(q, s * .7, 3.7)])[0], .09, AZ, 8)
        cil(v, aplica(G, [(-2.2, s * .7, 3.7)])[0], aplica(G, [(2.2, s * .7, 3.7)])[0], .08, AZ, 8)
    for i in range(9): cil(v, aplica(G, [(-1.9 + i * .475, -.7, 3.7)])[0], aplica(G, [(-1.9 + i * .475, .7, 3.7)])[0], .05, AM, 7)
    # placar: séries e repetições
    G = desl(-3.9, -9.0, 1.3) @ rz(8)
    for s in (-1, 1): cil(v, aplica(G, [(s * 1.0, .12, 0)])[0], aplica(G, [(s * 1.0, .12, 2.6)])[0], .06, ESC, 6)
    folha(v, ret(2.9, 1.35, 0, 0, .12), 0, .14, ESC, BR, True, G @ em_pe(0, 0, 2.0)); folha(l, texto('3 x 8', 'sgexp', .92, 4), .14, .015, AM, AM, False, G @ em_pe(0, 0, 2.0), LUZ, 2.4); il.luz(aplica(G, [(0, -1.4, 1.8)])[0], 26, '#ffd57a', .4)
    # araucárias
    for k, (x, y, a, w) in enumerate(((-11.8, 6.4, 13.6, 1.0), (-8.4, 9.9, 16.2, 1.05), (11.9, 5.4, 14.6, 1.0), (8.2, 10.2, 12.4, .95), (-13.0, -1.6, 9.4, .85), (12.9, -.6, 8.6, .8))): araucaria(il, x, y, max(.7, R.chao(x, y)), a, 60 + k, w)
    for x, y in ((-11.0, 3.6), (11.2, 2.6), (-7.0, 8.0), (7.0, 8.2)): il.luz((x, y, 2.4), 90, '#ffc98a', .5)
    # refletores
    for x, y, g in ((-12.6, -5.6, 40), (12.4, -6.4, -40)):
        z = max(.7, R.chao(x, y)); cil(v, (x, y, z), (x, y, z + 6.6), .1, BR, 8, .07); Q = em_pe(x, y, z + 6.9, g, -14); folha(v, ret(1.7, .95, 0, 0, .1), -.16, .16, ESC, BR, True, Q)
        for i in range(3):
            for j in range(2): folha(l, circ(.19, 14, -.52 + i * .52, -.22 + j * .44), .0, .02, '#fff3d8', '#fff3d8', False, Q, LUZ, 5.)
        p = aplica(Q, [(0, 0, .5)])[0]; il.luz(p, 900, '#ffe9c8', .4, alvo=(0, -2, 2), ang=70)
    cais(il, .4, -12.3, 5.4, 0, '#c98f5a', 2.5, .8)
    for i in range(34):
        a_ = rn.uniform(0, TAU); q = rn.uniform(11.6, 13.7); x, y = q * math.cos(a_), q * .92 * math.sin(a_); z = R.chao(x, y)
        if z < 1.2 or abs(x - .4) < 1.8 and y < 0 or math.hypot(x / 12.6, (y + 2.4) / 8.9) < 1: continue
        moita(v, x, y, z + .02, .4, ['#5c9a55', '#3f8a4a', '#8fc26a'], rn, 13, .6)
        if i % 3 == 0: flor(v, (x, y, z + .55), .2, [AM, BR, '#ff9d5a'][rn.integers(3)], None, rn)
        if i % 5 == 0: pedra(v, x + .7, y, z + .1, .4, '#b7bfcc', 700 + i, .7, 1)
    il.luz((7, -26, 15), 1700, '#ffd3a2', 3., alvo=(0, 0, 5), ang=58)
    il.anc['rotulo'] = [0, 5, 18.5]; il.h = h
    return il
