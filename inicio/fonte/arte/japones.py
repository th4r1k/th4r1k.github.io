"""Japonês: Fuji em curvas de nível, trem dando a volta, estação, torii na água, pagode e cerejeiras acesas por baixo."""
from papel import *
VM, BR, ESC, AZ = '#d9261c', '#faf7f3', '#2a2f3b', '#3557a5'
CX, CY, AX, AY, ZT = 1.6, 3.5, 12.2, 7.7, 1.78      # a volta do trem


def trilho(n=220):
    """caminho do trem: elipse amolecida, sentido anti-horário visto de cima"""
    r = []
    for i in range(n):
        t = TAU * i / n; c, s = math.cos(t), math.sin(t); e = .82
        r.append((CX + AX * math.copysign(abs(c) ** e, c), CY + AY * math.copysign(abs(s) ** e, s), ZT))
    return r


def telhado(m, x, y, z, a, alt, c, giro=0, sobe=.32, n=8, bico=.0, T0=None):
    """telhado de quatro águas com cantos virados para cima"""
    T = desl(x, y, z) @ rz(giro)
    if T0 is not None: T = T0 @ T
    V, F, C = [], [], []
    niv = 5
    for k in range(4):
        R = rz(90 * k); b = len(V)
        for i in range(niv + 1):
            f = i / niv; w = a * (1 - f) + bico * f; zz = alt * (f ** 1.45)
            for j in range(n + 1):
                s = 2 * j / n - 1; V.append(aplica(R, [(s * w, -w, zz + sobe * (abs(s) ** 3.2) * (1 - f) ** 2)])[0])
        for i in range(niv):
            for j in range(n): F.append((b + i * (n + 1) + j, b + i * (n + 1) + j + 1, b + (i + 1) * (n + 1) + j + 1, b + (i + 1) * (n + 1) + j)); C.append(mis(c, '#000000', .10 * (j % 2)))
    m.add(V, F, C, 0, T)
    # beiral: espessura clara e forro
    V2, F2, C2 = [], [], []
    for k in range(4):
        R = rz(90 * k); b = len(V2)
        for j in range(n + 1):
            s = 2 * j / n - 1; zz = sobe * abs(s) ** 3.2
            V2 += [aplica(R, [(s * a, -a, zz)])[0], aplica(R, [(s * a, -a, zz - .11)])[0], aplica(R, [(s * a * .62, -a * .62, .02)])[0]]
        for j in range(n): F2 += [(b + 3 * j + 1, b + 3 * j + 4, b + 3 * j + 3, b + 3 * j), (b + 3 * j + 2, b + 3 * j + 5, b + 3 * j + 4, b + 3 * j + 1)]; C2 += [cor(BR), mis('#7d2a20', c, .2)]
    m.add(V2, F2, C2, 0, T)


def cerejeira(il, x, y, z, h, sem, larg=1.):
    v = il.m('pecas', 'vert'); fl = il.m('flores', 'vert', vaza=True); rn = np.random.default_rng(sem); pontas = []
    ramo(v, (x, y, z - .1), (rn.uniform(-.25, .25), rn.uniform(-.2, .2), 1), h * .36, .19 * h / 5, '#5a3a35', 3, rn, pontas, .78 * larg, .04, 6)
    cs = ['#ffc4d6', '#ffaac6', '#ffd9e5', '#ff97b8', '#fff1f5']
    for p, d in pontas:
        for _ in range(33):
            q = p + rn.normal(size=3) * np.array([.52, .52, .36]) * h / 5; r = rn.uniform(.11, .2)
            n = rn.normal(size=3); n[2] = abs(n[2]) * .6 + .2; M, _l = eixo_para(q, q + n); a = rn.uniform(0, 72); V = [(0, 0, 0)]
            for i in range(5):
                t = math.radians(a + 72 * i); V += [(r * math.cos(t), r * math.sin(t), r * .22)]
            fl.add(V, [(0, i + 1, (i + 1) % 5 + 1) for i in range(5)], cs[rn.integers(5)], 0, M)
    il.luz((x + .5, y - 1.1, z + 1.0), 80, '#ffb3a0', .35); il.luz((x - .6, y + .6, z + 1.1), 42, '#ff9fb8', .35)
    for _ in range(26):   # pétalas no chão
        a = rn.uniform(0, TAU); q = rn.uniform(.2, 1.) * h * .55; fl.add([(-.09, 0, 0), (0, -.06, .02), (.09, 0, 0), (0, .06, .02)], [(0, 1, 2, 3)], cs[rn.integers(4)], 0, desl(x + q * math.cos(a), y + q * math.sin(a), max(.25, il.R.chao(x + q * math.cos(a), y + q * math.sin(a))) + .02) @ rz(rn.uniform(0, 360)))


def vagao(il, k, T, ponta=0):
    """carro do trem, comprido em x, base em z=0"""
    pc = il.peca(f'trem{k}', tuple(T[:3, 3]), k=k); L, W, H = 2.95, 1.16, 1.34
    sec = unary_union([ret(W, H * .8, 0, .26 + H * .4), ret(W, H, 0, .26 + H * .5, .22, 4)])
    X = T @ desl(-L / 2, 0, 0) @ np.array([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1.]])
    folha(pc, sec, 0, L, '#eef1f5', '#f7f8fa', True, X, cb='#dfe4ea')
    caixa(pc, 0, 0, .1, L * .86, W * .8, .22, '#3a404c', T)
    for x_ in (-L * .32, L * .32):
        for s in (-1, 1):
            for d in (-.2, .2): torno(pc, [(0, 0), (.15, 0), (.15, .07), (0, .07)], 10, '#20242c', T @ desl(x_ + d, s * .38, .14) @ rx(90 * s))
    for s, gi in ((-1, 0), (1, 180)):
        Q = T @ em_pe(0, s * (W / 2 + .004), 0, gi)
        folha(pc, ret(L * .985, .13, 0, .56), 0, .012, VM, VM, False, Q); folha(pc, ret(L * .985, .07, 0, 1.44), 0, .012, VM, VM, False, Q)
        folha(pc, ret(L * .96, .52, 0, 1.04, .06), 0, .010, '#1f2733', '#1f2733', False, Q)
        for i in range(5):
            if i in (1, 3):
                folha(pc, ret(.40, 1.0, -L / 2 + L * (i + .5) / 5, .86, .04), .010, .012, '#d5dbe3', '#aab2bd', False, Q); folha(pc, ret(.27, .40, -L / 2 + L * (i + .5) / 5, 1.07, .04), .022, .008, '#ffe3b0', '#ffe3b0', False, Q, LUZ, 2.2)
            else: folha(pc, ret(.46, .40, -L / 2 + L * (i + .5) / 5, 1.05, .05), .012, .008, '#ffe3b0', '#ffe3b0', False, Q, LUZ, 2.2)
    for x_ in (-.7, .7): caixa(pc, x_, 0, .26 + H, .85, .62, .13, '#c5cbd4', T)
    if ponta:
        Q = T @ em_pe(ponta * (L / 2 + .003), 0, 0, 90 * ponta)
        folha(pc, ret(W * .8, .56, 0, 1.12, .12), 0, .02, '#141a24', '#141a24', False, Q); folha(pc, ret(W * .92, .16, 0, .60), 0, .02, VM, VM, False, Q)
        for s in (-1, 1): folha(pc, circ(.085, 12, s * .38, .60), .02, .02, '#fff3d6' if ponta > 0 else '#ff5a45', '#ffffff', False, Q, LUZ, 6. if ponta > 0 else 2.5)
        folha(pc, ret(.5, .11, 0, 1.47), .0, .02, '#ffb347', '#ffb347', False, Q, LUZ, 2.)


def gata(il, x, y, z, giro, s=1.):
    """a chefe da estação: gata tricolor de quepe"""
    v = il.m('pecas', 'vert'); T = desl(x, y, z) @ rz(giro) @ esc(s); LA, PT = '#e98a35', '#2b2a2e'
    torno(v, [(0, 0), (.33, .02), (.37, .2), (.31, .5), (.2, .72), (0, .8)], 18, '#fffaf2', T @ esc(1, .88, 1))
    esfera(v, (0, -.05, .92), .29, '#fffaf2', 18, T=T, sz=.86)
    for s_, c in ((-1, LA), (1, PT)):
        v.add([(s_ * .25, -.12, 1.02), (s_ * .08, -.12, 1.14), (s_ * .23, -.10, 1.33), (s_ * .17, .06, 1.08)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)] if s_ > 0 else [(1, 0, 2), (3, 1, 2), (0, 3, 2)], c, 0, T)
        esfera(v, (s_ * .115, -.285, .95), .035, PT, 8, T=T); torno(v, [(0, 0), (.1, .01), (.11, .06), (0, .12)], 10, '#fffaf2', T @ desl(s_ * .13, -.28, 0))
        esfera(v, (s_ * .24, .02, .36), .17, c, 12, T=T, sz=1.2)
    esfera(v, (0, -.325, .875), .03, '#e8768a', 8, T=T); esfera(v, (.13, .05, 1.0), .2, PT, 12, T=T); esfera(v, (-.13, .05, 1.0), .2, LA, 12, T=T)
    torno(v, [(0, 0), (.24, 0), (.24, .09), (.3, .2), (0, .24)], 20, ['#1d3f8f', VM, '#1d3f8f', '#1d3f8f'], T @ desl(0, -.02, 1.15) @ rx(-6)); folha(v, circ(.27, 20, 0, -.1).intersection(sbox(-1, -1, 1, -.08)), 0, .03, PT, PT, True, T @ desl(0, -.02, 1.16) @ rx(-14)); esfera(v, (0, -.29, 1.23), .045, '#ffd34d', 8, T=T)
    P = suave([(0, .28, .08), (.3, .42, .1), (.52, .3, .34), (.42, .2, .62), (.58, .16, .78)], 16); tubo(v, [aplica(T, [p])[0] for p in P], [.085 * s] * (len(P) - 1) + [.05 * s], LA, 8)
    tubo(v, [aplica(T, [(.21 * math.cos(t), .19 * math.sin(t), .72)])[0] for t in np.linspace(0, TAU, 17)[:-1]], .035 * s, VM, 6, fechado=True); esfera(v, (0, -.22, .68), .055, '#ffd34d', 8, T=T)


def carpa(il, k, x, y, z, L, c, giro):
    pc = il.peca(f'carpa{k}', (x, y, z), k=k, fixa=1); T = desl(x, y, z) @ rz(giro) @ ry(90)
    pf = [(.17 * L / 2, 0), (.2 * L / 2, .1 * L), (.19 * L / 2, .45 * L), (.1 * L / 2, .8 * L)]; torno(pc, pf, 14, [mis(c, BR, .55), c, mis(c, '#000000', .12)], T); q = Malha('q'); torno(q, [(r * .96, z_) for r, z_ in pf], 14, '#ffd9c9'); pc.add(q.verts(), [f[::-1] for f in q.f], '#ffd9c9', 0, T)
    tubo(pc, [(.17 * L / 2 * math.cos(t), .17 * L / 2 * math.sin(t), 0) for t in np.linspace(0, TAU, 15)[:-1]], .022, BR, 4, T=T, fechado=True)
    for s in (-1, 1):
        folha(pc, circ(.045 * L, 14).difference(circ(.02 * L, 10)), 0, .015, BR, BR, True, T @ desl(0, s * .098 * L, .12 * L) @ rx(-90 * s)); folha(pc, circ(.022 * L, 10), 0, .02, ESC, ESC, True, T @ desl(0, s * .098 * L, .12 * L) @ rx(-90 * s))
        for j in range(3): folha(pc, circ(.055 * L, 12).difference(circ(.055 * L, 12, 0, .03 * L)), 0, .012, BR, BR, True, T @ desl(0, s * (.1 - .012 * j) * L, (.3 + .16 * j) * L) @ rx(-90 * s) @ rz(90))
    folha(pc, Polygon([(-.03 * L, 0), (.03 * L, 0), (.14 * L, .2 * L), (0, .12 * L), (-.14 * L, .2 * L)]), -.012, .024, c, BR, True, T @ desl(0, 0, .78 * L) @ rx(90))


def faz():
    il = Ilha('japones', -37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(9)
    TR = trilho(); LT = LineString(TR + [TR[0]]); Tarr = np.array(TR)
    rd = Ruido(3); fx, fy = 2.0, 5.2

    def monte(x, y):
        r = np.hypot((x - fx) / 1.12, (y - fy)); a = np.arctan2(y - fy, x - fx)
        r = r * (1 + .07 * np.sin(a * 5 + 1) + .05 * np.sin(a * 9)) + .4 * rd.fbm(x * .35, y * .35, 2)
        return 14.4 * np.exp(-np.clip(r, 1.25, None) / 4.5) * sua(8.8, 5.4, r) - .9 * np.exp(-(r / .7) ** 2) + 1.0

    def extra(x, y):
        x = np.asarray(x, float); y = np.asarray(y, float); z = monte(x, y)
        d = np.min(np.hypot(x[..., None] - Tarr[::3, 0], y[..., None] - Tarr[::3, 1]), axis=-1)
        return np.where((d < 1.25) & (z < 4.4), np.minimum(z, 1.25), z)
    h = ilha_h(12, 14.3, 1.8, .9, extra)
    niv = RASO + [.22, .74, 1.25] + [1.25 + .5 * k for k in range(1, 22)]
    R = Relevo(h, 24, niv, 300); il.R = R
    ver = ['#e9d9b4', '#8fbf7a', '#5fa56f', '#4b9468', '#43877a', '#3f7a8c']; azs = ['#3c6c9c', '#3a62a4', '#3f63ad', '#4a6cb8', '#577bc4', '#678bcf']

    def cores(i, z):
        if i < 3: return seca(i)
        k = i - 3
        if k < 6: return ver[k]
        k -= (k - 6) // 2
        if z > 9.0: return '#ffffff' if z > 9.6 else '#f3f7ff'
        return azs[min(len(azs) - 1, k - 6)]
    R.faz(m, cores, mv=v)
    # neve que escorre: pontas brancas sobre as folhas azuis logo abaixo
    for i, (z, p) in enumerate(zip(niv, R.pol)):
        if not (5.6 < z <= 9.0) or p.is_empty: continue
        f = (z - 5.6) / 3.4; w = []
        for k in range(11):
            a = TAU * k / 11 + .3 * math.sin(k * 2.3); ab = .05 + .23 * f ** 1.2 * (1 + .35 * math.sin(k * 1.7))
            if math.sin(k * 5.1) * .5 + .5 > f * 1.35: continue
            w.append(Polygon([(fx, fy)] + [(fx + 9 * math.cos(a + t), fy + 9 * math.sin(a + t)) for t in (-ab, 0, ab)]))
        if w:
            g = p.intersection(unary_union(w)).difference(R.pol[i + 1].buffer(-.2) if i + 1 < len(niv) else Polygon()); folha(v, limpa(g, .02), z, .05, '#ffffff', '#ffffff', False)
    # ------------------------------------------------ via: lastro, dormentes, trilhos, arcos sobre a água
    leito = LT.buffer(.78, quad_segs=6)
    folha(m, leito.difference(LT.buffer(.0001)), ZT - .34, .18, '#9aa0ad', '#e8ebf0', T=None)
    s_ = LT.length; nd = int(s_ / .42)
    for i in range(nd):
        p = LT.interpolate(i * .42); q = LT.interpolate((i * .42 + .05) % s_); a = math.degrees(math.atan2(q.y - p.y, q.x - p.x))
        if R.chao(p.x, p.y) > ZT + 1.5: continue
        folha(v, ret(.15, 1.05), ZT - .16, .07, '#7a5b45', '#a98a70', True, desl(p.x, p.y, 0) @ rz(a))
    for s in (-.36, .36):
        q = LT.parallel_offset(abs(s), 'left' if s > 0 else 'right', join_style=1); c = np.array(q.coords)[:-1, :2][::2]; tubo(v, [(a, b, ZT - .045) for a, b in c], .045, '#3a3f4a', 4, fechado=True)
    for i in range(0, 220, 6):
        x, y, _ = TR[i]
        if h(x, y) < .35:
            a = math.degrees(math.atan2(TR[(i + 1) % 220][1] - y, TR[(i + 1) % 220][0] - x)); caixa(v, x, y, -1.8, .42, 1.25, ZT + 1.46, '#dfe3ea', giro=a)
    # bocas do túnel
    for i in range(220):
        a_, b_ = R.chao(*TR[i][:2]), R.chao(*TR[(i + 1) % 220][:2])
        if (a_ < 4) != (b_ < 4):
            x, y, _ = TR[i]; g = math.degrees(math.atan2(TR[(i + 1) % 220][1] - y, TR[(i + 1) % 220][0] - x)) + (90 if a_ < 4 else -90)
            arc = unary_union([sbox(-.85, 0, .85, 1.1), circ(.85, 24, 0, 1.1)])
            folha(v, unary_union([sbox(-1.55, -.3, 1.55, 1.3), circ(1.55, 28, 0, 1.2)]).difference(arc), 0, .35, '#d9dde6', '#ffffff', True, em_pe(x, y, ZT - .2, g + 180)); folha(v, arc, .0, .02, '#0c0e14', '#0c0e14', False, em_pe(x, y, ZT - .2, g + 180) @ desl(0, 0, .02))
    # ------------------------------------------------ trem
    for k in range(5):
        d = (s_ * .755 - k * 3.12) % s_; p = LT.interpolate(d); q = LT.interpolate((d + .3) % s_); o = LT.interpolate((d - .3) % s_); a = math.degrees(math.atan2(q.y - o.y, q.x - o.x))
        vagao(il, k, desl(p.x, p.y, ZT - .02) @ rz(a), 1 if k == 0 else (-1 if k == 4 else 0))
    il.anc['trilho'] = [[round(float(a), 3) for a in p] for p in TR]; il.anc['trem0'] = float(s_ * .755); il.anc['passo'] = 3.12
    # ------------------------------------------------ estação
    px, py, pz, pl = -1.6, -6.35, 2.28, 9.4
    caixa(m, px, py, 1.25, pl, 1.9, pz - 1.25, '#cfd4dc', lados={'topo': '#e7e9ee', 'frente': '#b9c0cb'})
    folha(v, ret(pl, .2, px, py + .62), pz, .025, '#ffcf2e', '#ffcf2e', False); folha(v, ret(pl, .06, px, py + .9), pz, .03, '#ffffff', '#ffffff', False)
    for i in range(int(pl / .3)): folha(v, circ(.05, 8, px - pl / 2 + .15 + i * .3, py + .62), pz + .025, .02, '#e9b515', '#e9b515', False)
    for x_ in (-3.6, -1.2, 1.2, 3.6):
        cil(v, (px + x_, py, pz), (px + x_, py, pz + 2.45), .075, '#f1f3f6', 8)
        for s in (-1, 1): cil(v, (px + x_, py, pz + 1.95), (px + x_, py + s * .85, pz + 2.55), .045, '#f1f3f6', 6)
    for s in (-1, 1):
        g = [(0, 0), (1.28, .33), (1.28, .41), (0, .08)]; folha(m, Polygon(g), -4.9, 9.8, '#33538f', '#ffffff', True, desl(px, py, pz + 2.45) @ rz(90 if s > 0 else -90) @ rx(90))
    for x_ in (-2.4, 0, 2.4): caixa(l, px + x_, py, pz + 2.3, 1.2, .16, .06, '#fff0d2', K=LUZ, B=3.4); il.luz((px + x_, py, pz + 2.15), 40, '#ffe2b4', .25)
    # placa da estação: 日本語
    Q = em_pe(px + .1, py - .98, pz + 1.28)
    folha(v, ret(3.3, 1.5, 0, 0, .1), 0, .1, '#ffffff', '#c9ced6', True, Q); folha(v, texto('日本語', 'zen-900', .82, 5), .1, .02, '#17191e', '#17191e', False, Q @ desl(0, .24, 0))
    folha(v, ret(3.1, .17, 0, -.42), .1, .02, VM, VM, False, Q); folha(v, ret(.34, .17, 0, -.42), .12, .012, '#17191e', '#17191e', False, Q); folha(v, texto('nihongo', 'np', .3, 2), .1, .015, '#5b6472', '#5b6472', False, Q @ desl(0, -.63, 0))
    for s in (-1, 1): cil(v, (px + .1 + s * 1.3, py - 1.03, pz - .1), (px + .1 + s * 1.3, py - 1.03, pz + .6), .05, '#9aa2ae', 6)
    il.luz((px + .1, py - 3.0, pz + 2.6), 90, '#fff1da', .4)
    # máquinas de bebida, bancos e a chefe da estação
    for i, c in enumerate((VM, '#2f64c8', '#f2f4f7')):
        x_ = px + 3.05 + i * .72 - .2; caixa(v, x_, py + .1, pz, .66, .5, 1.35, c); Q = em_pe(x_, py - .16, pz + .86)
        folha(l, ret(.52, .66), 0, .01, '#fff3dc', '#ffffff', False, Q, LUZ, 2.6)
        for a in range(4):
            for b in range(3): folha(v, ret(.07, .14, -.17 + a * .115, -.2 + b * .2, .02), .012, .02, [VM, '#2a9d6e', '#f0b429', '#2f64c8', '#ff8fb0'][(a + b * 2 + i) % 5], '#ffffff', False, Q)
    il.luz((px + 3.4, py - .7, pz + .9), 34, '#fff0d8', .3)
    for x_ in (-3.0, -2.0): caixa(v, px + x_, py - .3, pz + .3, .8, .34, .06, '#d98b4a'); caixa(v, px + x_, py - .3, pz, .06, .3, .3, '#5b6472')
    gata(il, px - 3.9, py - .55, pz, -10, .92)
    degraus(v, (px - 5.0 + .5, py - 1.2, 1.25), (px - 5.0 + .5, py - .2, pz), 1.2, 6, '#cfd4dc')
    # ------------------------------------------------ cais que passa por dentro do torii
    cais(il, -7.4, -10.0, 8.6, 0, '#b98a62', 2.3, .8, luzes=True)
    ty = -16.2; tx = -7.4
    for s in (-1, 1):
        cil(v, (tx + s * 2.35, ty, -1.8), (tx + s * 2.05, ty, 5.6), .34, VM, 16, .29); cil(v, (tx + s * 2.34, ty, -.2), (tx + s * 2.31, ty, .75), .4, '#23262e', 16)
    caixa(v, tx, ty, 4.0, 5.9, .3, .42, VM); caixa(v, tx, ty, 4.42, .42, .26, .9, VM)
    pts = [(tx + 4.05 * u, 5.55 + .42 * abs(u) ** 2.6) for u in np.linspace(-1, 1, 17)]
    for w_, z_, e_, c in ((.62, 0, .36, VM), (.86, .36, .2, '#23262e')):
        V, F = [], []
        for x_, z0 in pts:
            for dy, dz in ((-w_ / 2, 0), (w_ / 2, 0), (w_ / 2, e_), (-w_ / 2, e_)): V.append((x_, ty + dy, z0 + z_ + dz))
        for i in range(16):
            for j in range(4): F.append((i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j))
        F += [(3, 2, 1, 0), tuple(64 + j for j in range(4))]; v.add(V, [f[::-1] for f in F], c)
    for s in (-1, 1): il.luz((tx + s * 2.2, ty - 2.2, .7), 120, '#ff9a5e', .35); esfera(l, (tx + s * 2.35, ty - 1.4, .28), .2, '#ffd9a0', 10, LUZ, B=5)
    # ------------------------------------------------ pagode
    gx, gy = -9.4, 3.6; z = R.chao(gx, gy); caixa(m, gx, gy, z, 4.1, 4.1, .4, '#cfd3da'); z += .4; a = 1.42
    for k in range(5):
        hh = 1.18 - .05 * k; caixa(v, gx, gy, z, 2 * a * .82, 2 * a * .82, hh, BR)
        for gi in range(4):
            Q = desl(gx, gy, z) @ rz(90 * gi)
            for u in (-.8, -.27, .27, .8): caixa(v, u * a, -a * .83, 0, .13, .13, hh, VM, Q)
            caixa(v, 0, -a * .83, hh - .16, 2 * a * .86, .1, .12, VM, Q)
            folha(l, ret(a * .42, hh * .5, 0, hh * .46), 0, .01, '#ffce86', '#ffce86', False, Q @ em_pe(0, -a * .825, 0), LUZ, 2.6)
            for u in (-.09, .09): folha(v, ret(.03, hh * .5, u * a, hh * .46), .01, .02, '#7d2a20', '#7d2a20', False, Q @ em_pe(0, -a * .825, 0))
            for q in range(7): cil(v, aplica(Q, [((-1 + q / 3) * a, -a, .02)])[0], aplica(Q, [((-1 + q / 3) * a, -a, .34)])[0], .025, VM, 4)
            caixa(v, 0, -a, .34, 2.04 * a, .05, .05, VM, Q)
        il.luz((gx - .2, gy - a - .55, z + .5), 26, '#ffc27c', .2); il.luz((gx + a + .55, gy, z + .5), 14, '#ffc27c', .2)
        z += hh; telhado(v, gx, gy, z - .06, a * 1.62, .62 if k < 4 else 1.35, '#34507f', bico=a * .80 if k < 4 else .06); z += .5 if k < 4 else 1.25; a *= .885
    cil(v, (gx, gy, z), (gx, gy, z + 2.3), .045, '#ffcf5a', 6)
    for q in range(7): torno(v, [(0, 0), (.24 - .02 * q, 0), (.24 - .02 * q, .06), (0, .06)], 12, '#ffcf5a', desl(gx, gy, z + .35 + q * .2))
    esfera(v, (gx, gy, z + 2.3), .11, '#ffcf5a', 8)
    # ------------------------------------------------ lanternas de papel com 日 本 語
    for ch, x, y in (('日', 4.9, -8.9), ('本', 7.0, -8.2), ('語', 9.0, -7.2)):
        zz = R.chao(x, y); Q = desl(x, y, zz) @ rz(18); caixa(v, 0, 0, 0, 1.18, 1.18, .16, ESC, Q); caixa(l, 0, 0, .16, 1.02, 1.02, 1.7, '#ffd491', Q, K=LUZ, B=1.75)
        for a_ in (-1, 1):
            for b_ in (-1, 1): caixa(v, a_ * .53, b_ * .53, .16, .08, .08, 1.7, ESC, Q)
        caixa(v, 0, 0, 1.86, 1.3, 1.3, .1, ESC, Q); telhado(v, 0, 0, 1.96, .72, .42, ESC, 0, .12, 4, .1, Q)
        for gi in (0, 90, -90): folha(v, texto(ch, 'zen-900', 1.02, 5), 0, .02, '#241612', '#241612', False, Q @ rz(gi) @ em_pe(0, -.515, 1.0))
        il.luz(aplica(Q, [(0, -1.3, .9)])[0], 42, '#ffbf73', .5); il.luz(aplica(Q, [(1.2, 0, .9)])[0], 22, '#ffbf73', .5)
    # ------------------------------------------------ varais de lanternas
    lan = []
    for (p0, p1, n, b) in (((-6.4, -7.6, 4.9), (3.6, -7.9, 4.9), 9, .55), ((-12.2, -4.6, 4.6), (-6.4, -7.6, 4.9), 6, .5), ((3.6, -7.9, 4.9), (11.6, -5.2, 4.6), 7, .5)):
        p0, p1 = np.array(p0), np.array(p1); P = []
        for i in range(17): t = i / 16; q = p0 * (1 - t) + p1 * t; q[2] -= b * 4 * t * (1 - t); P.append(q)
        tubo(v, P, .02, ESC, 4); lan.append(1)
        for i in range(n):
            t = (i + .5) / n; q = p0 * (1 - t) + p1 * t; q[2] -= b * 4 * t * (1 - t) + .36; c = '#ff6a45' if i % 2 == 0 else '#ffe0b0'
            pf = [(0, -.3)] + [(.25 * math.sqrt(max(.12, 1 - (u / .3) ** 2)) * (1 if j % 2 else .93), u) for j, u in enumerate(np.linspace(-.28, .28, 9))] + [(0, .3)]
            torno(l, pf, 12, c, desl(*q), LUZ, 1.9 if i % 2 == 0 else 2.3); torno(v, [(0, 0), (.12, 0), (.12, .06), (0, .06)], 8, ESC, desl(q[0], q[1], q[2] + .28)); torno(v, [(0, 0), (.12, 0), (.12, .06), (0, .06)], 8, ESC, desl(q[0], q[1], q[2] - .34)); il.luz(q, 9, c, .25)
    for x, y in ((-6.4, -7.6), (3.6, -7.9), (-12.2, -4.6), (11.6, -5.2)): z = R.chao(x, y); cil(v, (x, y, max(-1, z)), (x, y, 5.1), .07, VM, 7); esfera(v, (x, y, 5.15), .11, '#ffcf5a', 8)
    # ------------------------------------------------ cerejeiras
    for k, (x, y, a, w) in enumerate(((-12.3, -.6, 5.4, 1.), (-5.6, -1.2, 4.6, 1.), (-13.2, 5.6, 4.6, .9), (10.9, -3.9, 5.2, 1.), (6.9, -5.3, 4.2, .9), (-5.4, 9.8, 4.8, 1.), (2.4, -9.6, 3.6, .9))): cerejeira(il, x, y, max(.2, R.chao(x, y)), a, 40 + k, w)
    # ------------------------------------------------ carpas ao vento
    kx, ky = 12.6, -1.2; z = R.chao(kx, ky); kx, ky = 5.6, -10.2; z = R.chao(kx, ky)
    kx, ky = 12.2, -7.0; z = max(-1.2, R.chao(kx, ky)); cil(v, (kx, ky, z), (kx, ky, 8.6), .08, BR, 7); esfera(v, (kx, ky, 8.7), .2, '#ffcf5a', 10)
    for k, (z_, L_, c) in enumerate(((7.9, 3.1, '#23262e'), (6.75, 2.6, VM), (5.75, 2.1, '#2f64c8'))): carpa(il, k, kx + .12, ky, z_, L_, c, 12)
    il.luz((kx + 1.2, ky - 2, 3.0), 60, '#ffd9b0', .4, alvo=(kx + 1.4, ky, 7), ang=80)
    # ------------------------------------------------ jardim da frente: pedras do caminho, lanternas de pedra, laguinho com ponte
    cam = suave([(-7.4, -9.9), (-6.9, -8.6), (-6.2, -7.8), (-6.1, -7.4)], 7) + suave([(-6.2, -8.9), (-3.4, -9.6), (-.2, -9.5), (2.6, -8.6), (5.0, -7.4), (8.6, -5.9)], 26)
    for i, (x, y) in enumerate(cam): folha(v, affinity.rotate(Polygon([((.36 + .07 * math.sin(k * 2.1 + i)) * math.cos(TAU * k / 9), (.27 + .05 * math.cos(k * 1.7 + i)) * math.sin(TAU * k / 9)) for k in range(9)]), i * 37), 1.25, .06, mis('#c9cfdb', '#9aa3b8', (i * .37) % 1), '#ffffff', False, desl(x, y, 0))
    for x, y in ((-3.9, -8.75), (1.1, -10.3), (-10.4, -5.6)):
        z = R.chao(x, y); c = '#b9c0cd'; Q = desl(x, y, z); torno(v, [(0, 0), (.38, 0), (.38, .12), (.14, .2), (.13, .75), (.34, .84), (.34, .95), (0, .95)], 6, c, Q); caixa(l, 0, 0, .95, .36, .36, .34, '#ffcf86', Q, K=LUZ, B=2.8)
        for a_ in (-1, 1):
            for b_ in (-1, 1): caixa(v, a_ * .19, b_ * .19, .95, .07, .07, .34, c, Q)
        telhado(v, 0, 0, 1.29, .46, .3, c, 0, .1, 4, .08, Q); esfera(v, (0, 0, 1.68), .08, c, 8, T=Q); il.luz(aplica(Q, [(0, -.6, 1.1)])[0], 16, '#ffbf73', .2)
    lx, ly = 1.6, -7.2
    ag = limpa(Polygon([(lx - 2.6 + 0 * k + 2.0 * math.cos(t) * (1 + .18 * math.sin(3 * t)), ly - .35 + .95 * math.sin(t) * (1 + .12 * math.cos(2 * t))) for k, t in enumerate(np.linspace(0, TAU, 40)[:-1])]))
    # flores baixas em grupos
    for gx_, gy_, n_, cs_ in ((-9.6, -7.4, 9, ['#ffffff', '#ffd34d']), (-1.6, -10.6, 9, ['#8fa8ff', '#ffffff']), (3.4, -10.4, 8, ['#ff7f9f', '#ffffff']), (9.8, -8.3, 9, ['#ffd34d', '#ff9d5a']), (-12.0, -3.4, 7, ['#8fa8ff', '#ffffff'])):
        for _ in range(n_):
            x, y = gx_ + rn.normal() * .75, gy_ + rn.normal() * .42; z = R.chao(x, y)
            if z < 1.2 or LT.distance(Point(x, y)) < 1: continue
            hh = rn.uniform(.32, .62); cil(v, (x, y, z), (x, y, z + hh), .022, '#3f7a68', 4, tampa=False); flor(v, (x, y, z + hh), rn.uniform(.13, .2), cs_[rn.integers(2)], None, rn)
        moita(v, gx_, gy_, R.chao(gx_, gy_), .8, ['#4b9468', '#6fb07d', '#3f7a68'], rn, 24, .45)
    # moitas e pedras
    for i in range(46):
        a_ = rn.uniform(0, TAU); q = rn.uniform(6, 13.4); x, y = q * math.cos(a_), q * .88 * math.sin(a_); z = R.chao(x, y)
        if not (.7 < z < 3.6) or LT.distance(Point(x, y)) < 1.2 or (abs(x - px) < 5.6 and abs(y - py) < 1.6): continue
        if i % 4 == 0: pedra(v, x, y, z + .05, rn.uniform(.25, .55), '#9aa3b8', 500 + i, .7, 1)
        else: moita(v, x, y, z, .34, ['#4b9468', '#6fb07d', '#3f7a68'], rn, 9, .55)
    il.luz((14, -25, 13), 1700, '#ffcfa6', 3, alvo=(0, 1, 5), ang=60); il.luz((-12, -17, 7), 700, '#ffb7a8', 2.4, alvo=(-6, 2, 5), ang=60)
    il.luz((6, -14, 19), 1500, '#ffc2b4', 2.5, alvo=(fx, fy, 9.5), ang=34)
    il.anc['rotulo'] = [1, 4, 16.5]; il.h = h
    return il
