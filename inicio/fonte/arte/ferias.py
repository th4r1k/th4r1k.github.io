"""Férias: um livro pop-up aberto no mar, com estrada, blocos, balão, cata-ventos, balanço, escorregador e pipa."""
from papel import *
AM, AC, VM, AZ, VD, BR, MA, LA, RS = '#ffcb22', '#ffd94f', '#e5392b', '#2350c8', '#2ea866', '#fffaf0', '#1b2f7d', '#ff8a1f', '#ff7a6b'


def bloco(m, x, y, z, s, c, ch, giro=0, cl=BR, mv=None):
    """bloco de montar com letra em relevo"""
    T = desl(x, y, z) @ rz(giro); caixa(m, 0, 0, 0, s, s, s, c, T); mv = mv or m
    for g in (0, 90, 180, 270):
        Q = T @ rz(g) @ em_pe(0, -s / 2, s / 2); folha(mv, ret(s * .88, s * .88, 0, 0, s * .1).difference(ret(s * .74, s * .74, 0, 0, s * .08)), 0, .03, mis(c, '#ffffff', .45), BR, False, Q)
        if g in (0, 90, 270): folha(mv, texto(ch, 'archivo', s * .72, 3), 0, .04, cl, BR, False, Q)
    folha(mv, ret(s * .88, s * .88, 0, 0, s * .1).difference(ret(s * .74, s * .74, 0, 0, s * .08)), s, .03, mis(c, '#ffffff', .45), BR, False, T)


def giz(m, x, y, z, h, c, r=.27, inc=0, a=0):
    T = desl(x, y, z) @ rz(a) @ rx(inc); torno(m, [(0, 0), (r, 0), (r, h), (r * .82, h + .05), (r * .3, h + .52), (r * .18, h + .56), (0, h + .56)], 12, [c, c, mis(c, '#000000', .12), c, c, c], T)
    for q in (.14, .8): torno(m, [(r + .008, h * q), (r + .012, h * q), (r + .012, h * q + .1), (r + .008, h * q + .1)], 12, MA, T)


def catavento(il, k, x, y, z, h, cs, giro=0, r=.95):
    v = il.m('pecas', 'vert'); cil(v, (x, y, z), (x, y, z + h), .055, BR, 6); T = desl(x, y, z + h) @ rz(giro); c0 = aplica(T, [(0, -.16, 0)])[0]
    pc = il.peca(f'cata{k}', tuple(c0), giro=giro, vel=1 + .37 * k)
    for i in range(4):
        R = T @ desl(0, -.16, 0) @ rx(90) @ rz(90 * i); q = r * .72
        V = [(0, 0, .02), (q, 0, .0), (q, q, .0), (.12, .10, .26)]; c = cs[i % len(cs)]
        pc.add(V, [(0, 1, 3)], mis(c, '#ffffff', .35), 0, R); pc.add(V, [(1, 2, 3)], c, 0, R); pc.add([(a, b, d - .015) for a, b, d in V], [(3, 1, 0), (3, 2, 1)], mis(c, '#000000', .12), 0, R)
    esfera(pc, c0 + aplica(rz(giro), [(0, -.27, 0)])[0], .1, AM, 8)


def crianca(il, nome, T, pele='#8a5638', roupa=AM, cab='#2a1a16', perna=AZ):
    """criança de papel no balanço, de lado"""
    pc = il.peca(nome, tuple(aplica(T, [(0, 5.2, 0)])[0]))
    folha(pc, unary_union([circ(.40, 22, 0, 1.42)]), -.16, .32, pele, BR, True, T)
    folha(pc, unary_union([circ(.42, 22, 0, 1.46).intersection(sbox(-1, 1.5, 1, 3)), circ(.21, 16, -.36, 1.72), circ(.21, 16, .30, 1.80)]), -.2, .4, cab, '#6b4a3a', True, T)
    for s in (-1, 1): folha(pc, circ(.045, 8, s * .13 + .05, 1.40), -.17, .34, '#1a1010', '#1a1010', True, T)
    folha(pc, LineString([(-.1, 1.26), (.05, 1.2), (.2, 1.27)]).buffer(.03), -.17, .34, BR, BR, True, T)
    folha(pc, Polygon([(-.27, 1.06), (.27, 1.06), (.38, .30), (-.36, .30)]), -.18, .36, roupa, BR, True, T)
    for s in (-1, 1):
        folha(pc, unary_union([circ(.13, 12, .05, .32), circ(.11, 12, .72, .36)]).convex_hull, s * .15 - .08, .16, perna, BR, True, T); folha(pc, unary_union([circ(.10, 12, .72, .36), circ(.085, 12, .98, -.12)]).convex_hull, s * .15 - .07, .14, pele, BR, True, T); folha(pc, ret(.3, .17, 1.05, -.2, .06), s * .15 - .08, .16, VM, BR, True, T)
        folha(pc, unary_union([circ(.085, 10, 0, .92), circ(.075, 10, .22, 1.36)]).convex_hull, s * .3 - .06, .12, pele, BR, True, T)
        cil(pc, aplica(T, [(.22, 1.3, s * .34)])[0], aplica(T, [(0, 5.2, s * .34)])[0], .025, BR, 4); cil(pc, aplica(T, [(0, .1, s * .34)])[0], aplica(T, [(.22, 1.3, s * .34)])[0], .025, BR, 4)
    folha(pc, ret(.95, .1, .05, .1), -.42, .84, VM, BR, True, T)


def faz():
    il = Ilha('ferias', 37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(23)
    h = ilha_h(61, 14.7, 1.2, .9)
    niv = RASO + [.22, .74, 1.2]; R = Relevo(h, 24, niv); il.R = R
    R.faz(m, lambda i, z: seca(i) if i < 3 else ['#fff0c4', '#ffe08a', '#7cc46a'][i - 3], mv=v)
    # ---------------------------------------- livro aberto: capa e duas páginas levemente erguidas
    W, D, zb = 11.4, 16.6, 1.2; inc = 3.6; cy = .4; e = 1.0
    P = {}
    for s in (-1, 1):
        T = desl(0, cy, zb) @ ry(-s * inc); P[s] = T
        folha(m, ret(W + .45, D + .7, s * (W + .45) / 2, 0, .25), 0, .2, VM, '#ff9d92', True, T)
        g = ret(W, D, s * W / 2, 0); parede(m, g, .2, e, '#fff3d8', T, FOLHAS)
        folha(m, g, e, .05, AM, BR, False, T)
    top = lambda x, y: aplica(P[1 if x >= 0 else -1], [(x, y - cy, e + .05)])[0]
    zt = lambda x: zb + (e + .05) * math.cos(math.radians(inc)) + abs(x) * math.sin(math.radians(inc))
    # recortes de quebra-cabeça impressos
    for s in (-1, 1):
        T = P[s]
        for i in range(1, 4):
            x0 = W * i / 4; L = []
            for y in np.linspace(-D / 2, D / 2, 90):
                f = (y + D / 2) / D * 5; k = int(min(4, f)); u = f - k; b = 0
                if abs(u - .5) < .16: b = .42 * math.sqrt(max(0, 1 - ((u - .5) / .16) ** 2)) * (1 if (i + k) % 2 else -1)
                L.append((s * (x0 + b), y))
            folha(v, LineString(L).buffer(.035, cap_style=2), e + .05, .012, '#eab100', '#eab100', False, T)
        for j in range(1, 5):
            y0 = -D / 2 + D * j / 5; L = []
            for x in np.linspace(0, W, 70):
                f = x / W * 4; k = int(min(3, f)); u = f - k; b = 0
                if abs(u - .5) < .15: b = .42 * math.sqrt(max(0, 1 - ((u - .5) / .15) ** 2)) * (1 if (j + k + (s > 0)) % 2 else -1)
                L.append((s * x, y0 + b))
            folha(v, LineString(L).buffer(.035, cap_style=2), e + .05, .012, '#eab100', '#eab100', False, T)
    # ---------------------------------------- estrada
    pista = suave([(1.4, -8.6), (1.6, -6.6), (5.4, -5.6), (9.2, -4.6), (9.0, -1.8), (5.2, -1.2), (.6, -1.4), (-4.4, -1.6), (-8.8, -.6), (-9.4, 2.4), (-6.2, 3.9), (-1.6, 3.6), (3.4, 3.0), (7.6, 3.4), (9.4, 5.6), (6.6, 7.4), (1.8, 6.9), (-3.2, 6.8), (-7.8, 6.6)], 190)
    LP = LineString(pista); est = LP.buffer(.92, cap_style=1, quad_segs=6)
    for s in (-1, 1):
        lado = sbox(0, -50, 50, 50) if s > 0 else sbox(-50, -50, 0, 50); T = P[s] @ desl(0, -cy, 0)
        folha(v, est.buffer(.13).intersection(lado), e + .05, .035, '#e2a800', '#e2a800', False, T); folha(m, est.intersection(lado), e + .085, .02, BR, BR, False, T)
        n = int(LP.length / .92)
        dd = unary_union([LineString([LP.interpolate(i * .92 + .1), LP.interpolate(i * .92 + .35), LP.interpolate(i * .92 + .6)]).buffer(.075, cap_style=2) for i in range(n)]); folha(v, dd.intersection(lado), e + .105, .012, AZ, AZ, False, T)
    il.anc['pista'] = [[round(float(c), 3) for c in top(x, y) + np.array([0, 0, .06])] for x, y in pista[::2]]
    # ---------------------------------------- carrinho
    p0 = np.array(il.anc['pista'][12]); p1 = np.array(il.anc['pista'][13]); a = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])); T = desl(*p0) @ rz(a) @ esc(1.25); il.anc['carro'] = 12
    pc = il.peca('carro', tuple(p0)); folha(pc, unary_union([ret(1.5, .42, 0, .42, .12), Polygon([(-.5, .5), (.42, .5), (.22, .95), (-.36, .95)])]), -.36, .72, VM, '#ff9d92', True, T @ rx(90)); folha(pc, Polygon([(-.40, .56), (.30, .56), (.16, .87), (-.30, .87)]), -.365, .73, '#ffe6b0', '#ffe6b0', True, T @ rx(90))
    for x in (-.45, .45):
        for s in (-1, 1): torno(pc, [(0, 0), (.21, 0), (.21, .13), (.1, .15), (0, .15)], 14, [MA, MA, BR, BR], T @ desl(x, s * .33, .21) @ rx(90 * -s))
    for s in (-1, 1): esfera(pc, (.75, s * .22, .46), .07, '#fff3cf', 8, LUZ, 6., T); esfera(pc, (-.75, s * .24, .46), .05, '#ff5a45', 6, LUZ, 3., T)
    # ---------------------------------------- árvore grande com frutas e balanço
    ax, ay = -7.2, 1.2; z0 = zt(ax); ax, ay = -6.6, 5.2; ax, ay = -5.6, 1.1; z0 = zt(ax)
    ax, ay = -4.6, 5.25; z0 = zt(ax); Tt = desl(ax, ay, z0)
    tubo(v, [aplica(Tt, [p])[0] for p in ((0, 0, -.1), (0, 0, 1.4), (.1, 0, 3.0), (0, 0, 4.4), (0, 0, 6.2))], [.75, .48, .42, .38, .3], '#9a5f35', 12)
    for a_ in range(0, 360, 60): tubo(v, [aplica(Tt, [p])[0] for p in ((0, 0, 4.0 + .1 * (a_ % 120 == 0)), (1.2 * math.cos(math.radians(a_)), 1.2 * math.sin(math.radians(a_)), 5.3), (2.1 * math.cos(math.radians(a_)), 2.1 * math.sin(math.radians(a_)), 6.7))], [.24, .17, .1], '#9a5f35', 7)
    fo = il.m('folhas', 'vert')
    for (x, y, z, r, c) in ((0, 0, 8.6, 2.7, VD), (-2.3, .2, 7.2, 1.95, '#37bd77'), (2.3, -.2, 7.3, 2.0, '#269a5b'), (.2, -1.9, 7.0, 1.75, '#37bd77'), (-.2, 1.9, 7.4, 1.9, '#269a5b'), (1.3, .5, 10.1, 1.5, '#37bd77'), (-1.4, .3, 9.8, 1.45, '#48cc88')):
        q = aplica(Tt, [(x, y, z)])[0]; bola_favo(fo, q[0], q[1], q[2], r, c, 20, mis(c, '#ffffff', .16))
        for k in range(9):
            t, p = rn.uniform(0, TAU), rn.uniform(-.6, .9); esfera(fo, q + r * 1.0 * np.array([math.cos(t) * math.cos(p), math.sin(t) * math.cos(p), math.sin(p)]), .2, VM, 9)
    il.luz((ax + 1.4, ay - 3.4, z0 + 1.6), 210, '#ffd08a', .4); il.luz((ax - 1.6, ay - 1.6, z0 + 5.0), 70, '#ffe08a', .4)
    # balanço preso num galho lateral
    bx = ax - 4.5; tubo(v, [aplica(Tt, [p])[0] for p in ((-.1, 0, 5.4), (-2.6, -.4, 6.3), (-5.6, -.8, 6.35))], [.24, .17, .11], '#9a5f35', 8); bz = z0 + 6.3 - 5.2
    crianca(il, 'balanco', em_pe(ax - 4.6, ay - .72, bz + .02, 0))
    # ---------------------------------------- blocos de montar
    bxx, byy = 5.2, .95; z0 = zt(bxx)
    for (x, y, k, s, c, ch, g) in ((3.4, .9, 0, 1.55, VM, 'A', 6), (5.1, 1.2, 0, 1.55, AZ, 'B', -8), (6.8, .8, 0, 1.55, VD, 'C', 10), (4.2, 1.0, 1, 1.45, LA, '1', -4), (5.9, 1.1, 1, 1.45, '#8a4fd0', '2', 12), (5.0, 1.0, 2, 1.35, RS, '3', -10)):
        bloco(m, x, y, zt(5.0) - .05 + (0 if k == 0 else 1.55 if k == 1 else 3.0), s, c, ch, g, mv=v)
    prega(v, 5.0, 1.0, zt(5.0) + 4.35, 1.0, 1.5, VM, 16); cil(v, (5.0, 1.0, zt(5) + 5.8), (5.0, 1.0, zt(5) + 7.2), .04, BR, 5)
    pc = il.peca('flamf', (5.0, 1.0, zt(5) + 6.8)); A = [(5.04 + i * .15, 1.0 + .1 * math.sin(i * .9), zt(5) + 7.15) for i in range(8)]; tiras(pc, A, [(p[0], p[1], p[2] - .7 + .05 * i) for i, p in enumerate(A)], AZ, .03)
    il.luz((5.0, -1.2, zt(5) + .8), 130, '#ffd08a', .4)
    # ---------------------------------------- arco-íris sobre a dobra
    ax_, ay_ = 1.2, 7.9
    for i, c in enumerate((VM, LA, AM, VD, '#38a3e8', AZ, '#8a4fd0')):
        r1 = 7.6 - i * .52; g = circ(r1, 90).difference(circ(r1 - .5, 90)).intersection(sbox(-20, 0, 20, 20)); folha(m if i % 2 == 0 else m, g, -.2 + i * .03, .3, mis(c, '#ffffff', .08), BR, True, em_pe(ax_, ay_, zb + .9))
    for s in (-1, 1):
        for (dx, dz, r) in ((0, .4, .95), (-.95, .2, .7), (.95, .2, .75), (.3, 1.0, .65)): bola_favo(v, ax_ + s * 5.8 + dx, ay_ - .5, zt(ax_ + s * 5.8) + dz + .15, r, '#ffffff', 14, '#e9f1ff')
        il.luz((ax_ + s * 5.2, ay_ - 2.6, zt(5.2) + .8), 120, '#ffe0b4', .5)
    # ---------------------------------------- escorregador até o mar
    G = desl(9.6, 7.2, zt(9.6)) @ rz(-52); alt = 4.6
    for a_ in (-.75, .75):
        for b_ in (-.75, .75): cil(v, aplica(G, [(a_, b_, -.3)])[0], aplica(G, [(a_, b_, alt + 1.2)])[0], .1, AZ, 8)
    caixa(m, 0, 0, alt - .15, 1.8, 1.8, .15, AC, G); prega(v, 0, 0, alt + 1.2, 1.45, 1.4, VM, 14, G)
    for i in range(9): cil(v, aplica(G, [(-.6, .95 + .0 * i, i * .5)])[0], aplica(G, [(.6, .95, i * .5)])[0], .055, BR, 6)
    for s in (-1, 1): cil(v, aplica(G, [(s * .6, .95, -.3)])[0], aplica(G, [(s * .6, .95, alt + .5)])[0], .06, BR, 6)
    C_ = suave([(0, -.9, alt), (0, -2.0, alt - .5), (0, -4.6, 2.2), (0, -7.0, .15), (0, -8.6, -.75), (0, -9.6, -.8)], 30); w = .72
    for off, c, h0 in ((0, LA, 0),):
        A = [aplica(G, [(-w, y, z)])[0] for _, y, z in C_]; B_ = [aplica(G, [(w, y, z)])[0] for _, y, z in C_]; tiras(v, A, B_, LA, .08, lado=BR)
        for s, E_ in ((-1, A), (1, B_)): tiras(v, [p + np.array([0, 0, .38]) for p in E_], [p + np.array([0, 0, -.04]) for p in E_], AC, .06, lado=BR); tiras(v, [p + np.array([0, 0, -.04]) for p in E_], [p + np.array([0, 0, .38]) for p in E_], AC, .06, lado=BR)
    for i in (10, 18, 25): p = (A[i] + B_[i]) / 2; cil(v, (p[0], p[1], -1.4), p, .09, AZ, 7)
    il.luz(aplica(G, [(-2.6, -2.2, 1.4)])[0], 90, '#ffd08a', .4)
    # ---------------------------------------- caneca, banheira e livro da noite, ao longo da estrada
    x, y = 6.7, -3.35; z0 = zt(x); T = desl(x, y, z0) @ esc(1.15)
    torno(v, [(0, 0), (.72, 0), (.8, .12), (.8, 1.35), (.72, 1.35), (.72, 1.12), (0, 1.12)], 26, [VM, VM, VM, '#ffb3ac', '#b32a20', '#5b3018'], T); tubo(v, [aplica(T, [p])[0] for p in suave([(.76, 0, 1.12), (1.28, 0, 1.08), (1.3, 0, .5), (.78, 0, .34)], 14)], .1, VM, 8); il.anc['vapor'] = aplica(T, [(0, 0, 1.4)])[0].tolist()
    x, y = -6.6, -3.9; z0 = zt(x); T = desl(x, y, z0) @ rz(14); bn = affinity.scale(circ(1, 34), 1.75, 1.05, origin=(0, 0))
    folha(v, bn.buffer(.14).difference(bn.buffer(-.1)), 1.25, .16, BR, '#ffffff', True, T); parede(v, bn, .32, 1.27, '#3f8fe8', T); folha(v, bn, .25, .07, '#3f8fe8', BR, True, T); folha(v, bn.buffer(-.08), 1.12, .02, '#9fdcf5', '#9fdcf5', False, T)
    for a_ in (-1.05, 1.05):
        for b_ in (-.55, .55): esfera(v, aplica(T, [(a_, b_, .16)])[0], .18, AM, 8)
    for k in range(22): t = rn.uniform(0, TAU); q = rn.uniform(0, .85); esfera(v, aplica(T, [(1.6 * q * math.cos(t), .9 * q * math.sin(t), 1.2 + rn.uniform(0, .22))])[0], rn.uniform(.14, .34), '#ffffff', 9)
    pato = lambda m_, M: (esfera(m_, (0, 0, .30), .42, AM, 16, T=M @ esc(1.25, 1, .85)), esfera(m_, (.32, 0, .82), .30, AM, 16, T=M), folha(m_, Polygon([(0, -.15), (.26, -.08), (.26, .08), (0, .15)]), -.04, .08, LA, LA, True, M @ desl(.56, 0, .78)), esfera(m_, (.52, -.17, .92), .045, '#1a1a22', 6, T=M), esfera(m_, (.52, .17, .92), .045, '#1a1a22', 6, T=M), prega(m_, 0, 0, 0, .16, .4, AM, 6, M @ desl(-.5, 0, .45) @ ry(-60)))
    pato(v, T @ desl(.5, -.1, 1.15) @ rz(-30)); il.luz(aplica(T, [(.4, -2.3, .7)])[0], 70, '#ffd8a0', .3)
    x, y = -9.0, 5.0; x, y = -9.6, 5.9; x, y = 3.4, 5.15; z0 = zt(x); T = desl(x, y, z0) @ rz(-10)
    for s in (-1, 1): folha(v, ret(1.2, 1.5, s * .6, 0), 0, .1, BR, AZ, True, T @ desl(0, 0, .32) @ ry(-s * 16)); folha(v, ret(1.3, 1.6, s * .65, 0), 0, .06, AZ, AZ, True, T @ desl(0, 0, .25) @ ry(-s * 16))
    lua = circ(.75, 30).difference(circ(.66, 30, .36, .2)); folha(l, lua, -.09, .18, '#ffd65c', '#fff0b0', True, T @ em_pe(0, .1, 1.75, 0) @ rz(20), LUZ, 1.7); il.luz(aplica(T, [(0, -.9, 1.7)])[0], 36, '#ffd98a', .4)
    for (dx, dz, r_) in ((-1.0, 2.3, .2), (.95, 2.5, .17), (1.2, 1.5, .13)): folha(l, estrela(5, r_, r_ * .45), -.04, .08, '#ffe690', '#fff6d0', True, T @ em_pe(dx, .1, dz), LUZ, 2.)
    # ---------------------------------------- balão
    qx, qy, qz = -10.6, -3.4, 13.2; qx, qy = -9.6, -5.0
    pc = il.peca('balao', (qx, qy, qz - 6), fixa=1); pf = [(.62, -3.3), (1.1, -2.5), (1.95, -1.4), (2.5, 0), (2.42, 1.0), (1.85, 1.95), (.95, 2.55), (0, 2.75)]; n = 24; cs = [VM, BR, AZ, AM]
    V = []; F = []; Cc = []
    for r_, z_ in pf:
        for j in range(n * 2): a_ = TAU * j / (n * 2); rr = r_ * (1 - .035 * (j % 2)); V.append((rr * math.cos(a_), rr * math.sin(a_), z_))
    for i in range(len(pf) - 1):
        for j in range(n * 2):
            k = (j + 1) % (n * 2); F.append((i * 2 * n + j, i * 2 * n + k, (i + 1) * 2 * n + k, (i + 1) * 2 * n + j)); Cc.append(cor(cs[(j // 6) % 4]))
    F = [f if pf[-1][0] > 0 else (f if f[2] < (len(pf) - 1) * 2 * n else (f[0], f[1], f[2])) for f in F]; pc.vaza = True; pc.add(V, F, Cc, 0, desl(qx, qy, qz))
    casca(pc, [(.62, -3.32), (.62, -3.05)], 24, VM, .04, desl(qx, qy, qz)); torno(pc, [(0, -5.3), (.5, -5.3), (.62, -4.5), (.56, -4.5), (.46, -5.1), (0, -5.1)], 16, ['#a9713f', '#c98d52', '#e5b57c', '#7d5230', '#7d5230'], desl(qx, qy, qz))
    for k in range(6): a_ = TAU * k / 6; cil(pc, (qx + .56 * math.cos(a_), qy + .56 * math.sin(a_), qz - 4.5), (qx + .62 * math.cos(a_), qy + .62 * math.sin(a_), qz - 3.25), .02, MA, 4)
    esfera(pc, (qx, qy, qz - 3.55), .2, '#ffb347', 10, LUZ, B=5.); il.luz((qx, qy, qz - 2.6), 420, '#ffb766', .35); il.luz((qx, qy, qz - .4), 260, '#ffc27a', .5)
    cil(pc, (qx, qy, qz - 5.3), (qx + .9, qy + .6, zt(-9) + .1), .022, BR, 4)
    # ---------------------------------------- pipa com rabiola
    kx, ky, kz = 10.4, -1.8, 14.2; pc = il.peca('pipa', (kx, ky, kz)); T = desl(kx, ky, kz) @ rz(-14) @ rx(74) @ rz(18)
    for g, c in ((Polygon([(0, 1.7), (1.15, .35), (0, .35)]), VM), (Polygon([(0, 1.7), (0, .35), (-1.15, .35)]), AM), (Polygon([(1.15, .35), (0, -1.45), (0, .35)]), AZ), (Polygon([(-1.15, .35), (0, .35), (0, -1.45)]), VD)): folha(pc, g, -.02, .04, c, BR, True, T)
    rb = suave([(0, -1.45, 0), (.35, -2.4, -.2), (-.3, -3.5, .2), (.4, -4.7, -.2), (-.2, -5.9, .2), (.3, -7.0, 0)], 40); tubo(pc, [aplica(T, [p])[0] for p in rb], .02, BR, 4)
    for i in range(3, 40, 3):
        for s in (-1, 1): folha(pc, Polygon([(0, 0), (s * .34, .13), (s * .34, -.13)]), -.012, .024, [VM, AM, AZ, VD, LA][i % 5], BR, True, T @ desl(*rb[i]) @ rz(rn.uniform(-25, 25)))
    il.anc['pipa'] = [[kx, ky, kz], [7.6, -6.6, zt(7.6) + .4]]; il.luz((kx - 1, ky - 3.4, kz - 1.5), 110, '#ffe0b0', .5)
    # ---------------------------------------- cata-ventos
    for k, (x, y, a_, cs_, g) in enumerate(((3.6, -7.0, 2.5, (VM, AM), 10), (-2.2, -6.6, 2.9, (AZ, BR), -6), (-3.9, -7.3, 2.1, (VD, AM), 14), (10.6, 1.6, 2.6, (RS, BR), 20), (-10.6, 4.0, 2.4, ('#8a4fd0', AM), -16), (-.9, 1.1, 2.2, (LA, BR), 0))): catavento(il, k, x, y, zt(x), a_, cs_, g)
    # ---------------------------------------- casinha
    x, y = 8.4, -7.0; x, y = -1.9, 1.2
    # ---------------------------------------- giz de cera em volta, como paliçada
    cz = [VM, LA, AM, VD, '#38a3e8', AZ, '#8a4fd0', RS, '#17a398', '#ff9ec4']; k = 0
    for a_ in np.arange(196, 346, 4.1):
        if abs(a_ - 276) < 11: continue
        t = math.radians(a_); x, y = 13.3 * math.cos(t), 11.95 * math.sin(t); z0 = R.chao(x, y)
        if z0 < .2: continue
        giz(v, x, y, z0 - .1, .75 + .6 * rn.random(), cz[k % 10], .25, rn.uniform(-5, 5), rn.uniform(0, 360)); k += 1
    cais(il, 1.4, -11.9, 5.4, 0, '#e0a868', 2.5, .8); degraus(m, (1.4, -11.4, 1.2), (1.4, -8.9, zt(1.4) + .02), 2.2, 6, BR, .12, VM)
    for s in (-1, 1): giz(v, 1.4 + s * 1.75, -10.2, 1.2, 2.5, VM if s < 0 else AZ, .33); esfera(l, (1.4 + s * 1.75, -10.2, 4.55), .26, '#ffd68a', 12, LUZ, B=5.); il.luz((1.4 + s * 1.75, -10.6, 4.5), 46, '#ffcf8a', .26)
    varal(il, (1.4 - 1.75, -10.2, 4.3), (-11.6, -6.8, 4.6), 13, 1.1, w=9, cor2=['#ff6a5a', '#ffd24d', '#5fd08a', '#6aa8ff', '#ff9dd0']); varal(il, (1.4 + 1.75, -10.2, 4.3), (12.4, -4.6, 4.8), 13, 1.1, w=9, cor2=['#6aa8ff', '#ffd24d', '#ff6a5a', '#5fd08a'])
    for x, y in ((-11.6, -6.8), (12.4, -4.6)): z0 = R.chao(x, y); giz(v, x, y, z0 - .1, 4.6 - z0, LA if x < 0 else VD, .3)
    # pato gigante boiando perto do cais
    pc = il.peca('pato', (7.6, -15.2, 0)); pato(pc, desl(7.6, -15.2, -.35) @ rz(205) @ esc(2.1)); il.luz((6.6, -17.2, 1.2), 60, '#ffe0b0', .5)
    for i in range(22):
        a_ = rn.uniform(0, TAU); q = rn.uniform(12.6, 13.6); x, y = q * math.cos(a_), q * .9 * math.sin(a_); z0 = R.chao(x, y)
        if z0 < 1.1 or (abs(x - 1.4) < 2 and y < 0): continue
        moita(v, x, y, z0, .34, ['#4fae5c', '#2ea866', '#8fd06a'], rn, 10, .5); flor(v, (x, y, z0 + .5), .22, [BR, RS, AM, '#8a4fd0'][rn.integers(4)], None, rn)
    il.luz((-8, -24, 17), 2100, '#ffd3a2', 3., alvo=(0, 0, 4), ang=60); il.luz((13, -20, 14), 1100, '#ffd9b4', 3., alvo=(2, 3, 5), ang=60)
    il.anc['rotulo'] = [0, 3, 18.5]; il.h = h
    return il
