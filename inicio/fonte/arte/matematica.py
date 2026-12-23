"""Matemática: os Elementos de Euclides em blocos de papel (amarelo, vermelho, azul, preto e branco)."""
from papel import *
AM, VE, AZ, PR, BR = '#f0b21c', '#d13a20', '#1f55a5', '#1a1814', '#fbf7ee'


def solido(m, tipo, r, cs, T):
    """sólido de Platão com faces coloridas e arestas claras"""
    V, F = poliedro(tipo)
    for i, f in enumerate(F):
        q = V[list(f)] * r; ce = q.mean(0); k = .86
        dentro = ce + (q - ce) * k; n = len(f); W = np.vstack([q, dentro])
        m.add(W, [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], '#fffaf0', 0, T)
        nr = np.cross(q[1] - q[0], q[2] - q[1]); nr /= np.linalg.norm(nr)
        m.add(dentro - nr * .0, [tuple(range(n))], cs[i % len(cs)], 0, T)


def faz():
    il = Ilha('matematica', 37); m = il.m(); v = il.m('pecas', 'vert'); rn = np.random.default_rng(2)

    def extra(x, y):
        a = 2.55 * sua(2.2, 1.4, np.abs(y - 6.2) / 2.6) * sua(9.5, 8.6, np.abs(x + .3))
        b = 3.6 * sua(1.15, .85, np.hypot((x + 9.2) / 3.6, (y - 5.4) / 3.4))
        return np.maximum(a, b)
    h = ilha_h(21, 14.8, 1.2, .9, extra)
    niv = RASO + [.22, .74, 1.25, 1.9, 2.55, 3.1, 3.6]
    R = Relevo(h, 24, niv)
    tons = [AM, '#f4bf3a', AM, '#f6c850', AM, '#f4bf3a', '#f6c850']
    R.faz(m, lambda i, z: seca(i) if i < 3 else tons[i - 3], mv=v, K=lambda i, z: QUADRIC if i > 4 else 0)
    # ---------------------------------------- praça de Fibonacci com a espiral
    u = .66; z0 = 1.25; ox, oy = -7.3, -7.9
    # quadrados (x,y,lado) do retângulo 21x13, da espiral que se fecha à direita
    q = [(0, 0, 13, AM), (13, 5, 8, AZ), (16, 0, 5, VE), (13, 0, 3, PR), (13, 3, 2, BR), (15, 4, 1, VE), (15, 3, 1, AZ)]
    cs = ['#fff3cf', AZ, VE, PR, AM, VE, AZ]
    for (x, y, l, _), c in zip(q, cs):
        folha(m, sbox(ox + (x + .07) * u, oy + (y + .07) * u, ox + (x + l - .07) * u, oy + (y + l - .07) * u), z0, .09, c, '#ffffff')
    # arcos de um quarto de volta
    arcos = [((13, 13), 13, 180, 270)]
    pts = []
    for (cx, cy, r, a0, a1) in ((13, 0, 13, 180, 90), (13, 5, 8, 90, 0), (16, 5, 5, 0, -90), (16, 3, 3, -90, -180), (15, 3, 2, 180, 90), (15, 4, 1, 90, 0), (15, 4, 1, 0, -90)):
        for t in np.linspace(a0, a1, 16)[(1 if pts else 0):]: pts.append((ox + (cx + r * math.cos(math.radians(t))) * u, oy + (cy + r * math.sin(math.radians(t))) * u))
    folha(m, LineString(pts).buffer(.17, quad_segs=4), z0 + .09, .05, '#ffffff', '#ffffff')
    for k in (3, 10, 20, 27, 36): poste(il, pts[k][0], pts[k][1], z0 + .1, 1.7, PR, w=20, r=.17)
    # ---------------------------------------- monumento de Pitágoras
    c, a, b = 7.5, 4.5, 6.; ym = 6.0; zb = 2.55 + .35; un = 1.5
    folha(m, ret(9.6, 3.6, 0, ym, .3), 2.55, .35, BR, '#ffffff')
    A = np.array([-c / 2, zb + c]); B = np.array([c / 2, zb + c]); C = np.array([-c / 2 + a * a / c, zb + c + a * b / c])
    e = 1.1
    M = desl(0, ym + e / 2, 0) @ rx(90)     # XY do desenho vira XZ; espessura vai de ym+e/2 para trás até ym-e/2

    def bloco(g, y0, esp, cc, borda=None, mm=m): folha(mm, g, y0, esp, cc, borda, True, desl(0, ym, 0) @ rx(90))
    folhaC = sbox(-c / 2, zb, c / 2, zb + c)
    bloco(folhaC, -e / 2, .35, BR)                                    # painel do quadrado grande
    for i in range(6):
        bloco(sbox(-c / 2 + i * un - .035, zb, -c / 2 + i * un + .035, zb + c), -e / 2 + .35, .06, PR, PR, v)
        bloco(sbox(-c / 2, zb + i * un - .035, c / 2, zb + i * un + .035), -e / 2 + .35, .06, PR, PR, v)
    mold = folhaC.buffer(.16, join_style=2).difference(folhaC); bloco(mold, -e / 2, e, BR, '#ffffff')
    bloco(Polygon([A, B, C]).buffer(-.03, join_style=2), -e / 2, e, PR, '#4a453b')
    # quadrados dos catetos: painéis e ladrilhos
    pa = [A, C, C + np.array([-.8, .6]) * a, A + np.array([-.8, .6]) * a]; pb = [C, B, B + np.array([.6, .8]) * b, C + np.array([.6, .8]) * b]
    for P_ in (pa, pb):
        g = Polygon(P_); bloco(g, -e / 2, .3, BR); bloco(g.buffer(.13, join_style=2).difference(g).difference(Polygon([A, B, C])), -e / 2, e, BR, '#ffffff')
    alvos = [(i, j) for i in range(5) for j in range(5)]; centro = [p for p in alvos if 1 <= p[0] <= 3 and 1 <= p[1] <= 3]; anel = [p for p in alvos if p not in centro]
    k = 0
    for org, ux, uy, n, cc, dest in ((A, np.array([.6, .8]), np.array([-.8, .6]), 3, VE, centro), (C, np.array([.8, -.6]), np.array([.6, .8]), 4, AZ, anel)):
        ang = math.degrees(math.atan2(ux[1], ux[0])); ks = 0
        for j in range(n):
            for i in range(n):
                p = org + ux * (i + .5) * un + uy * (j + .5) * un; d = dest[ks]; ks += 1
                fim = [-c / 2 + (d[0] + .5) * un, ym, zb + (d[1] + .5) * un]
                pc = il.peca(f'lad{k}', (p[0], ym, p[1]), giro=ang, fim=fim, cor=0 if cc == VE else 1); k += 1
                T = desl(p[0], ym, p[1]) @ rx(90) @ rz(ang)
                folha(pc, ret(un - .1, un - .1, 0, 0, .1, 2), -.2, .74, cc if (i + j) % 2 == 0 else mis(cc, '#ffffff', .14), mis(cc, '#ffffff', .72), True, T)
    il.luz((-6, -9, 13), 3300, '#ffd2a0', 1.6, alvo=(0, 6, 10), ang=62); il.luz((8, -8, 9), 1700, '#ffc890', 1.6, alvo=(1, 6, 11), ang=60)
    # ---------------------------------------- pano de fundo: gráficos de funções
    xs = np.linspace(-13, 13, 120)
    for f, y, zz, cc in ((lambda x: 7.2 * math.exp(-(x + 6.) ** 2 / 14) + 1.2, 11.4, 1.2, '#e9862a'), (lambda x: 3.4 + 1.9 * math.sin(x * .95 + .6), 10.4, 1.2, VE), (lambda x: 5.6 * math.exp(-(x - 7) ** 2 / 9) + .9, 9.6, 1.25, AZ)):
        w = 12.4 if y < 11 else 11.
        X = [x for x in xs if abs(x) <= w]
        g = Polygon([(X[0], 0)] + [(x, f(x) * sua(w, w - 2.2, abs(x)) + .05) for x in X] + [(X[-1], 0)]).buffer(0)
        folha(m, g, -.09, .18, cc, '#fff6e2', True, em_pe(0, y, zz))
        folha(v, LineString([(x, f(x) * float(sua(w, w - 2.2, abs(x)))) for x in X if abs(x) < w - .6]).buffer(.05), .09, .04, '#fff6e2', '#ffffff', True, em_pe(0, y, zz))
    for x_ in (-10, -3.5, 3, 9.5): il.luz((x_, 10.9, 2.0), 40, '#ffb25e', .25)
    # ---------------------------------------- colina do compasso
    cx, cy, cz = -9.2, 5.2, 3.6
    folha(v, circ(2.5, 64, cx, cy).difference(circ(2.42, 64, cx, cy)), cz, .05, PR, PR)
    alt = 7.4; ap = np.array([cx - .1, cy, cz + alt]); p1 = np.array([cx, cy, cz]); p2 = np.array([cx + 2.45, cy - .2, cz + .06])
    cil(v, p1, p1 + (ap - p1) * .16, .03, '#cfd3da', 6, .13); cil(v, p1 + (ap - p1) * .16, ap, .19, PR, 8, .22)
    cil(v, p2, p2 + (ap - p2) * .12, .02, PR, 6, .13); cil(v, p2 + (ap - p2) * .12, p2 + (ap - p2) * .5, .17, VE, 8); cil(v, p2 + (ap - p2) * .5, ap, .19, PR, 8, .22)
    esfera(v, ap, .42, VE, 14); cil(v, ap, ap + np.array([0, 0, 1.15]), .13, AM, 10)
    il.luz((cx + 1, cy - 3.2, cz + 1.2), 40, '#ffc07a', .3)
    # ---------------------------------------- cubos: 1 + 4 + 9 + 16
    t = 1.02; px, py = 9.7, 4.6; zz = 1.25
    cc = [AZ, BR, VE, '#ffffff']
    for n in (4, 3, 2, 1):
        for i in range(n):
            for j in range(n):
                if 0 < i < n - 1 and 0 < j < n - 1 and n > 2: continue
                caixa(m if n > 2 else v, px + (i - (n - 1) / 2) * t, py + (j - (n - 1) / 2) * t, zz, t - .07, t - .07, t - .05, cc[4 - n] if (i + j) % 2 == 0 else mis(cc[4 - n], '#ffffff' if n != 3 else AM, .18 if n != 3 else .35), giro=0)
        zz += t
    il.luz((px - 1.5, py - 4, 3.4), 60, '#ffc07a', .3)
    # ---------------------------------------- sólidos de Platão em pedestais, girando
    for i, (tp, x, y, r, cs_) in enumerate(((4, -11.2, -1.6, 1.25, [VE, '#e4532f']), (6, -8.9, 1.2, 1.2, [AZ, '#2c6bc4', '#174486']), (8, 6.6, 1.4, 1.25, [AM, '#f8cf63']), (12, 9.4, -1.2, 1.35, [AZ, VE, AM, BR]), (20, 11.6, -4.6, 1.3, [PR, BR, VE]))):
        z = R.chao(x, y); hp = 1.35 + .25 * (i % 2)
        torno(v, [(0, 0), (.85, 0), (.85, .16), (.6, .3), (.5, hp - .22), (.74, hp - .1), (.74, hp), (0, hp)], 20, BR, desl(x, y, z))
        pc = il.peca(f'sol{tp}', (x, y, z + hp + r + .35)); solido(pc, tp, r, cs_, desl(x, y, z + hp + r + .35))
        il.luz((x - .6, y - 1.4, z + hp + .15), 22, '#ffc98e', .2)
    # ---------------------------------------- portal π no cais
    cais(il, 1.2, -12.2, 5.2, 0, '#d8a25a', 2.6, .8)
    g = texto('π', 'piazzolla-gr', 6.8, 6); b_ = g.bounds; g = affinity.translate(g, 0, -b_[1])
    folha(m, g, -.3, .6, PR, '#fff3d6', True, em_pe(1.2, -11.0, 1.18))
    for s in (-1, 1): poste(il, 1.2 + s * 3.0, -10.6, R.chao(1.2 + s * 3, -10.6), 1.6, PR, w=26, r=.19)
    # cerca com os algarismos de π
    import itertools
    borda = []
    for ang in np.linspace(205, 254, 40): borda.append((13.1 * math.cos(math.radians(ang)), 11.3 * math.sin(math.radians(ang)), 1.25))
    digitos(v, '3,14159265', borda, 1.55, [PR, VE, PR, AZ])
    borda = [(13.1 * math.cos(math.radians(ang)), 11.3 * math.sin(math.radians(ang)), 1.25) for ang in np.linspace(288, 338, 40)]
    digitos(v, '3589793238', borda, 1.55, [PR, AZ, PR, VE])
    # fita de Möbius
    P0 = np.array([-5.6, -.6, 1.25 + 2.5]); n = 60; V = []
    for i in range(n):
        t_ = TAU * i / n
        for s in (-.46, 0, .46):
            r_ = 1.45 + s * math.cos(t_ / 2); V.append((P0[0] + r_ * math.cos(t_), P0[1] + s * math.sin(t_ / 2) * .9, P0[2] + r_ * math.sin(t_)))
    F = []
    for i in range(n - 1):
        for j in range(2): F.append((i * 3 + j, i * 3 + j + 1, (i + 1) * 3 + j + 1, (i + 1) * 3 + j))
    i = n - 1
    for j in range(2): F.append((i * 3 + j, i * 3 + j + 1, 2 - (j + 1), 2 - j))
    v.add(V, F, [VE if (k // 2) % 6 < 3 else BR for k in range(len(F))]); v.add(np.array(V) + [0, .035, 0], [f[::-1] for f in F], [mis(VE, PR, .1) if (k // 2) % 6 < 3 else '#e9e2d2' for k in range(len(F))])
    torno(v, [(0, 0), (.7, 0), (.7, .2), (.12, .35), (.12, 1.0), (0, 1.0)], 16, PR, desl(-5.6, -.6, 1.25))
    # árvores: cones e esferas
    for x, y, r, a_, cc in ((-12.4, 2.6, .95, 3.6, AZ), (-6.6, 8.6, 1.1, 4.4, AZ), (-11.6, 7.2, .9, 3.2, '#2c6bc4'), (5.9, 8.2, 1.0, 3.9, AZ), (12.6, 1.4, .9, 3.2, AZ), (6.9, 4.6, .75, 2.8, '#2c6bc4'), (12.4, 6.2, .9, 3.4, AZ)):
        z = R.chao(x, y); cil(v, (x, y, z), (x, y, z + .7), .13, PR, 7); prega(v, x, y, z + .6, r, a_, cc, 14)
    for x, y, r, cc in ((-13.0, -4.6, .8, VE), (-10.4, -7.4, .7, VE), (7.6, -5.2, .75, VE), (13.2, -1.6, .8, VE), (-4.6, 3.6, .7, VE), (-12.9, .4, .65, AM)):
        z = R.chao(x, y); cil(v, (x, y, z), (x, y, z + 1.5), .08, PR, 7); bola_favo(v, x, y, z + 1.4 + r, r, cc, 14, mis(cc, '#ffffff', .2))
    # confetes de forma: triângulos, quadrados e círculos no chão da frente
    for i in range(34):
        a_ = rn.uniform(200, 340); q_ = rn.uniform(8.2, 12.4); x, y = q_ * math.cos(math.radians(a_)), q_ * .88 * math.sin(math.radians(a_))
        if abs(x - 1.2) < 1.9 or R.chao(x, y) < 1.2: continue
        g = [regular(3, .28), ret(.4, .4), circ(.24, 18)][i % 3]; folha(v, affinity.translate(affinity.rotate(g, rn.uniform(0, 90)), x, y), 1.25, .05, [VE, AZ, PR, BR][rn.integers(4)], '#ffffff', False)
    il.anc['rotulo'] = [0, 5, 21.5]
    il.h = h
    return il
