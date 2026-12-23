"""Poker: castelo de cartas aceso por dentro, torres de fichas, mesa para seis com uma cadeira vazia."""
from papel import *
VI, VC, RO, BR = '#741634', '#94244c', '#e9a7b8', '#fbf6f4'
CN = {'c': '#d2202f', 'e': '#17171c', 'o': '#1c62c8', 'p': '#12813f'}   # baralho de quatro cores, como no app
AC = '#8fd0ff'


def carta(m, T, v, n, h=2.7, verso=VI, det=True, esp=.036, dobra=False, md=None):
    """carta com a face para +z local; v valor, n naipe"""
    w = h * .714; g = ret(w, h, 0, 0, h * .06, 3); md = md or m
    folha(m, g, -esp / 2, esp, BR, '#ffffff', True, T, cb=verso)
    if v is None: return
    c = CN[n]
    if det:
        folha(md, texto(v, 'archivo', h * .40, 3), 0, .008, c, c, False, T @ desl(-w * (.24 if v != '10' else .14), h * .28, esp / 2))
        folha(md, naipe(n, h * .34), 0, .008, c, c, False, T @ desl(w * .16, -h * .22, esp / 2))
    # verso: losangos
    Q = T @ ry(180) @ desl(0, 0, esp / 2)
    folha(md, ret(w * .86, h * .9, 0, 0, h * .04, 2).difference(ret(w * .8, h * .86, 0, 0, h * .03, 2)), 0, .006, RO, RO, False, Q)
    if det:
        for i in range(-1, 2):
            for j in range(-2, 3):
                if (i + j) % 2 == 0: folha(md, naipe('o', h * .16), 0, .006, RO, RO, False, Q @ desl(i * w * .24, j * h * .155, 0))


def ficha(m, x, y, z, r, c, h=.24, giro=0, T=None):
    M = desl(x, y, z) @ rz(giro)
    if T is not None: M = T @ M
    torno(m, [(0, 0), (r, 0), (r, h * .92), (r * .97, h), (0, h)], 24, c, M)
    for k in range(6):   # marcas claras na borda
        a0 = TAU * k / 6; V = [(r * 1.012 * math.cos(a0 + d), r * 1.012 * math.sin(a0 + d), zz) for zz in (.02, h * .9) for d in (-.13, 0, .13)]
        m.add(V, [(0, 1, 4, 3), (1, 2, 5, 4)], BR, 0, M)


def tampo(m, T, r, h, c, n='e'):
    folha(m, circ(r * .74, 30).difference(circ(r * .66, 30)), h, .012, BR, BR, False, T); folha(m, circ(r * .6, 26), h, .01, BR, BR, False, T); folha(m, naipe(n, r * .8), h + .01, .012, CN[n] if n != 'e' else VI, CN[n], False, T)
    for k in range(6): folha(m, sbox(r * .8, -r * .13, r * .97, r * .13), h, .012, BR, BR, False, T @ rz(60 * k + 30))


def robo(il, k, x, y, z, giro, c, olho):
    v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); T = desl(x, y, z) @ rz(giro)
    # cadeira
    caixa(v, 0, 0, .62, .8, .74, .1, VI, T); folha(v, ret(.8, 1.1, 0, .55, .16), -.05, .1, VI, RO, True, T @ em_pe(0, .36, .7, 0, 8))
    for a in (-.32, .32):
        for b in (-.3, .3): caixa(v, a, b, 0, .07, .07, .62, '#3d0b1c', T)
    if c is None: return
    pc = il.peca(f'bot{k}', tuple(aplica(T, [(0, 0, .72)])[0]), k=k, fixa=1)
    torno(pc, [(0, .72), (.3, .72), (.33, 1.1), (.24, 1.42), (0, 1.46)], 14, c, T); folha(pc, ret(.26, .2, 0, 1.12, .04), .0, .03, mis(c, '#ffffff', .75), BR, False, T @ em_pe(0, -.32, 0))
    g = [ret(.62, .5, 0, 0, .12), circ(.31, 22), regular(6, .34, 0), ret(.66, .42, 0, 0, .2), regular(8, .33, 22.5)][k % 5]
    folha(pc, g, -.22, .44, mis(c, '#ffffff', .25), BR, True, T @ em_pe(0, 0, 1.76)); cil(pc, (0, 0, 1.44), (0, 0, 1.56), .1, '#3b3f4a', 8, T=T)
    for s in (-1, 1): folha(pc, circ(.075, 12, s * .13, .03), .221, .02, olho, olho, False, T @ em_pe(0, 0, 1.76), LUZ, 3.5); cil(pc, (s * .33, 0, 1.28), (s * .34, -.5, .98), .06, c, 7, T=T)
    folha(pc, ret(.2, .035, 0, -.12), .221, .015, '#24262e', '#24262e', False, T @ em_pe(0, 0, 1.76)); cil(pc, (0, 0, 1.98), (0, 0, 2.2), .018, '#3b3f4a', 5, T=T); esfera(pc, (0, 0, 2.24), .055, olho, 8, LUZ, 3., T)
    for s in (-1, 1): folha(pc, ret(.26, .37, 0, 0, .03), 0, .015, VC, BR, True, T @ em_pe(s * .1, -.56, 1.16, 180 + s * 8, 14))


def faz():
    il = Ilha('poker', -14); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(12); rr = random.Random(5)

    def extra(x, y): return 3.0 * sua(1.12, .9, np.hypot((x - .2) / 9.4, (y - 5.0) / 7.2)) * 1.0
    h = ilha_h(41, 14.7, 1.4, .92, extra)
    niv = RASO + [.22, .74, 1.25, 1.75, 2.25, 2.75]
    R = Relevo(h, 24, niv); il.R = R
    R.faz(m, lambda i, z: seca(i) if i < 3 else ['#f0bfca', '#d77f99', VC, VI, VC, '#8a1d44'][i - 3], mv=v)
    # ---------------------------------------- castelo de cartas
    ch = il.m('cartas', 'mapa', vaza=True); H, th = 2.75, 21.; dx = H * math.sin(math.radians(th)); dz = H * math.cos(math.radians(th)); w = H * .714
    ox, oy, z = .2, 5.2, 2.75; giro = 34; C = desl(ox, oy, 0) @ rz(giro)
    vals = ['A', 'K', 'Q', 'J', '10', '9', '8', '7']; ns = 'coep'
    and_ = [(4, 4, 0), (4, 3, 90), (3, 3, 0), (3, 2, 90), (2, 2, 0), (2, 1, 90), (1, 1, 0)]
    for k, (na, nf, ga) in enumerate(and_):
        G = C @ rz(ga)
        for j in range(nf):
            yy = (j - (nf - 1) / 2) * (w + .08)
            for i in range(na):
                xx = (i - (na - 1) / 2) * 2 * dx
                for s in (-1, 1):
                    T = G @ desl(xx + s * dx / 2 + rr.uniform(-.02, .02), yy + rr.uniform(-.03, .03), z + dz / 2) @ rz(90 * s + rr.uniform(-1.5, 1.5)) @ rx(90 - th)
                    ext = (i == 0 and s < 0) or (i == na - 1 and s > 0)
                    carta(ch, T, rr.choice(vals), rr.choice(ns), H, det=True if ext or rr.random() < .35 else False, md=v)
        for xx in ((i - (na - 1) / 2) * 2 * dx for i in range(na)):
            if k < 5 or True: il.luz(aplica(G, [(xx, 0, z + .75)])[0], 60 if k < 3 else 46, '#ffb765', .16)
        z += dz
        if k < len(and_) - 1:
            nx = max(1, round(((na - 1) * 2 * dx + .5) / H)); L = (na - 1) * 2 * dx + 1.0; n2 = max(1, math.ceil(L / H))
            for a in range(n2):
                for j in range(nf):
                    T = G @ desl((a - (n2 - 1) / 2) * min(H, L / n2), (j - (nf - 1) / 2) * (w + .06), z + .03 + .036 * ((a + j) % 2)) @ rz(90 + rr.uniform(-2, 2)); carta(ch, T, rr.choice(vals), rr.choice(ns), H, det=False)
            z += .1
    # ás de espadas no topo
    T = desl(ox, oy, z + 1.55) @ rz(0) @ rx(86); carta(ch, T, 'A', 'e', 3.2, md=v); il.luz((ox - .4, oy - 2.4, z + .6), 60, '#ffd9ae', .3); il.anc['topo'] = [ox, oy, z + 1.5]
    # ---------------------------------------- torres de fichas
    cs = [VC, '#1c62c8', '#12813f', '#17171c', '#d2202f', AC]
    for x, y, r, n, tl in ((-7.6, 1.6, 1.15, 23, 'c'), (8.0, 1.8, 1.15, 27, 'e'), (-6.6, 9.2, 1.1, 30, 'o'), (6.9, 9.4, 1.1, 26, 'p')):
        z0 = R.chao(x, y); zz = z0; c = cs[0]
        for i in range(n):
            if i % 5 == 0: c = cs[(i // 5 + int(x)) % len(cs)]
            ficha(v, x + rn.normal() * .035, y + rn.normal() * .035, zz, r, c, .26, rn.uniform(0, 60)); zz += .262
        torno(m, [(r + .1, 0), (r + .42, .02), (r + .42, .2), (r + .1, .2)], 30, BR, desl(x, y, zz)); prega(v, x, y, zz + .18, r + .42, 2.6, CN[tl], 20); cil(v, (x, y, zz + 2.6), (x, y, zz + 4.1), .045, BR, 6)
        pc = il.peca(f'flam{tl}', (x, y, zz + 3.7)); A = [(x + .04 + i * .17, y + .12 * math.sin(i * .9), zz + 4.05 - .004 * i * i) for i in range(9)]; D = [(p[0], p[1], p[2] - .98 + .0065 * i * i) for i, p in enumerate(A)]; tiras(pc, A, D, BR, .03); folha(pc, naipe(tl, .5), 0, .02, CN[tl], CN[tl], True, desl(x + .62, y - .04, zz + 3.68) @ rx(90)); folha(pc, naipe(tl, .5), 0, .02, CN[tl], CN[tl], True, desl(x + .62, y + .12, zz + 3.68) @ rx(90))
        il.luz((x + (-1 if x < 0 else 1) * .4, y - r - .9, z0 + .5), 46, '#ffc48a', .25)
        for a in range(3): t = rn.uniform(0, TAU); ficha(v, x + (r + .75) * math.cos(t), y + (r + .75) * math.sin(t), z0, .5, cs[rn.integers(6)], .13)
    # ---------------------------------------- royal flush gigante
    fx, fy = -8.3, -4.6; z0 = R.chao(fx, fy); F = desl(fx, fy, z0) @ rz(16)
    torno(v, [(0, 0), (1.5, 0), (1.5, .3), (1.2, .45), (0, .45)], 30, [VI, RO, RO, VI], F)
    for k, val in enumerate(('10', 'J', 'Q', 'K', 'A')):
        a = 34 - 17 * k; T = F @ desl(0, .32 - .11 * k, .3) @ rx(90 - 6) @ rz(a) @ desl(0, 2.95, 0); carta(m, T, val, 'c', 4.3, esp=.07, md=v)
    il.luz(aplica(F, [(-.6, -4.2, 1.2)])[0], 260, '#ffd3a6', .8); il.luz(aplica(F, [(1.6, -2.4, .5)])[0], 60, '#ffc48a', .3)
    # ---------------------------------------- mesa para seis
    tx, ty = 4.6, -5.6; z0 = R.chao(tx, ty); Tm = desl(tx, ty, z0) @ rz(-10); ov = affinity.scale(circ(1, 48), 2.75, 1.75, origin=(0, 0))
    folha(m, affinity.scale(circ(1, 48), 4.9, 3.5, origin=(0, 0)), .0, .06, '#8a1d44', RO, True, Tm); folha(m, affinity.scale(circ(1, 48), 4.5, 3.1, origin=(0, 0)).difference(affinity.scale(circ(1, 48), 4.35, 2.95, origin=(0, 0))), .06, .012, RO, RO, False, Tm)
    folha(v, affinity.scale(circ(1, 30), 1.2, .7, origin=(0, 0)), .06, .12, '#3d0b1c', RO, True, Tm); torno(v, [(.5, .18), (.24, .5), (.24, .9), (.9, 1.12)], 20, '#3d0b1c', Tm)
    folha(m, ov.buffer(.2), 1.12, .2, '#3d0b1c', '#6b2037', True, Tm); folha(m, ov, 1.32, .03, AC, '#cfeaff', False, Tm); folha(v, ov.buffer(-.5).difference(ov.buffer(-.55)), 1.352, .008, BR, BR, False, Tm)
    for i, (a, b) in enumerate((('9', 'c'), ('8', 'c'), ('2', 'p'), ('K', 'o'), ('A', 'e'))): carta(v, Tm @ desl(-.98 + i * .49, .06, 1.38), a, b, .6, esp=.02)
    for i in range(16): ficha(v, .1 + rn.normal() * .3, -.72 + rn.normal() * .13, 1.36 + .05 * (i % 3), .12, cs[rn.integers(6)], .05, 0, Tm)
    ficha(v, 1.25, .62, 1.36, .15, BR, .05, 0, Tm)
    for k, (a, c, o) in enumerate(((146, '#e07a2f', '#fff0a8'), (96, '#2e8b6f', '#b8ffde'), (48, '#5a4fcf', '#d9d4ff'), (0, '#d2202f', '#ffd0c8'), (180, '#3f7fd6', '#d3ecff'), (-90, None, None))):
        t = math.radians(a); x, y = 3.35 * math.cos(t), 2.45 * math.sin(t); p = aplica(Tm, [(x, y, .06)])[0]; robo(il, k, p[0], p[1], p[2], -10 + a - 90 if a != 0 else -10 - 90 + 0, c, o)
        for s in range(3 if c else 0): ficha(v, 2.1 * math.cos(t) + .3 * s - .3, 1.3 * math.sin(t), 1.36, .12, cs[(k + s) % 6], .05 * (2 + (s * 3 + k) % 5), 0, Tm)
    # luminária sobre a mesa
    cil(v, aplica(Tm, [(-3.6, 2.6, 0)])[0], aplica(Tm, [(-3.6, 2.6, 5.2)])[0], .09, '#3d0b1c', 8); tubo(v, [aplica(Tm, [p])[0] for p in suave([(-3.6, 2.6, 5.2), (-2.6, 1.9, 5.75), (-1.0, .75, 5.5), (0, 0, 5.0)], 14)], .06, '#3d0b1c', 7)
    casca(v, [(1.25, 0), (1.05, .35), (.45, .75), (.14, .85)], 28, '#12813f', .05, Tm @ desl(0, 0, 4.15), ci='#fff3da'); esfera(l, aplica(Tm, [(0, 0, 4.3)])[0], .27, '#ffe2ad', 14, LUZ, B=6.); il.luz(aplica(Tm, [(0, 0, 4.15)])[0], 330, '#ffdca6', .3)
    # ---------------------------------------- árvores de naipe
    for n, x, y, a in (('c', -12.2, .4, 3.0), ('e', 12.3, .2, 3.2), ('p', -10.9, 6.4, 3.4), ('o', 11.0, 6.6, 3.4), ('e', -3.6, -8.8, 2.3), ('p', 11.6, -4.4, 2.6), ('c', 9.6, -8.0, 2.2), ('o', -12.2, -4.2, 2.2)):
        z0 = R.chao(x, y); cil(v, (x, y, z0), (x, y, z0 + a * .5), .09, '#5b3a2a', 7)
        for q in (0, 60, 120): folha(v, naipe(n, a), -.05, .1, CN[n] if n != 'e' else '#2a2a35', BR, True, desl(x, y, z0 + a * .92) @ rz(q) @ rx(90))
        il.luz((x + .6, y - 1.1, z0 + .5), 26, '#ffc48a', .25)
    # ---------------------------------------- cartas que voam em espiral
    for k in range(26):
        t = k / 26; a = t * TAU * 2.6; r = 7.2 - 4.6 * t; zz = 7.5 + 15.5 * t; p = (ox + r * math.cos(a), oy + r * math.sin(a), zz); pc = il.peca(f'voa{k}', p, f=t); carta(pc, desl(*p) @ rz(math.degrees(a) + 60) @ rx(62 + 30 * math.sin(k * 2.1)) @ rz(20 * math.sin(k)), vals[k % 8], ns[(k * 3) % 4], 1.15, esp=.02)
    # caminho, cais e postes
    cam = suave([(-1.2, -12.6), (-1.0, -9.8), (-.9, -7.0), (-.4, -4.0), (.2, -1.4)], 40); folha(v, LineString(cam).buffer(.95, cap_style=2), 1.25, .03, RO, BR, False); folha(v, LineString(cam).buffer(.72, cap_style=2), 1.28, .015, VI, VI, False)
    for i in range(0, 36, 5):
        x, y = cam[i]; folha(v, naipe('coep'[(i // 5) % 4], .95), 1.295, .012, BR, BR, False, desl(x, y, 0))
    cais(il, -1.2, -12.4, 5.3, 0, '#b88466', 2.5, .8)
    for x, y in ((-2.7, -10.2), (.7, -10.0), (-2.4, -5.6), (1.2, -3.4), (-12.0, -7.2)): poste(il, x, y, R.chao(x, y), 1.8, '#3d0b1c', w=26, r=.19)
    for i in range(24):
        a_ = rn.uniform(0, TAU); q = rn.uniform(11.4, 13.6); x, y = q * math.cos(a_), q * .92 * math.sin(a_); z0 = R.chao(x, y)
        if z0 < 1.2: continue
        moita(v, x, y, z0, .36, ['#12813f', '#2aa463', '#0f6b38'], rn, 11, .55)
        if i % 2: flor(v, (x, y, z0 + .5), .2, [BR, '#ff9db0', '#ffd34d'][i % 3], None, rn)
    il.luz((-10, -24, 18), 2600, '#ffcfa6', 3., alvo=(-2, 1, 7), ang=58); il.luz((13, -18, 14), 1100, '#ffc3b0', 3., alvo=(1, 5, 9), ang=56)
    il.anc['rotulo'] = [.2, 5, 26]; il.h = h
    return il
