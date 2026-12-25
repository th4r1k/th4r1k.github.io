"""O farol: uma torre de papel vazado em cima de dez livros, um para cada app."""
from papel import *

LIVROS = [  # de baixo para cima: título, capa, lombada, cor da letra, fonte, corpo, largura, prof, grossura, giro
    ('Matemática', '#efb11d', None, '#1a1712', 'caslon', 1.93, 17.6, 14.6, 2.22, 5),
    ('Física', '#16171c', None, '#f3f4f7', 'np', 1.55, 16.4, 13.8, 1.85, -8),
    ('Química', '#e08a3a', None, '#1a1c2a', 'texturina-640', 1.63, 15.7, 13.2, 1.88, 6),
    ('Biologia', '#0b2e5e', None, '#dbe04e', 'averia-700', 1.52, 15.5, 13.05, 1.72, -5),
    ('Biblioteca', '#1f5c46', None, '#ffe3a3', 'diplomata', 1.03, 15.3, 12.9, 1.63, 1),
    ('Japonês', '#f4f1ee', None, '#d8202a', 'piazzolla-900', 1.49, 14.9, 12.6, 1.71, -4),
    ('Xadrez', '#1f49b6', None, '#ffffff', 'jost-700', 1.52, 14, 12.2, 1.77, 8),
    ('Poker', '#741634', None, '#f7dfe0', 'piazzolla-900', 1.37, 13, 11.6, 1.54, 2),
    ('Calistenia', '#0f68b8', None, '#ffd23c', 'np', 1.28, 12.4, 11, 1.5, -7),
    ('Férias', '#ffcb22', None, '#1b2f7d', 'piazzolla-900', 1.35, 11.4, 10.4, 1.57, 4),
]
EN = {'Matemática': 'Mathematics', 'Física': 'Physics', 'Química': 'Chemistry', 'Biologia': 'Biology', 'Biblioteca': 'Library', 'Japonês': 'Japanese', 'Xadrez': 'Chess', 'Calistenia': 'Calisthenics', 'Férias': 'Holidays'}      # os títulos no farol de /en/ (farol_en.py)
FIXO = {'Química': (.12, -.08), 'Biologia': (-.16, .05), 'Biblioteca': (-.1, .02)}      # os livros que chegaram depois não mudam o sorteio dos outros


def faz(nomes={}):
    il = Ilha('farol'); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert')
    rn = np.random.default_rng(4)
    # ------------------------------------------------ pedras de papel amassado
    for i in range(46):
        a = TAU * i / 46 + rn.uniform(-.06, .06); q = rn.uniform(.86, 1.12)
        x, y = 11.2 * q * math.cos(a), 9.6 * q * math.sin(a)
        if math.hypot(x - 8.6, y + 9.6) < 3.4: continue
        frente = y < -5.5 and abs(x) < 7.6      # deixa o título do livro de baixo à mostra
        if frente and i % 2: continue
        pedra(v, x, y - (1.0 if frente else 0), -.75 if frente else rn.uniform(-.9, -.1), rn.uniform(.8, 1.25) if frente else rn.uniform(1., 2.3), mis('#7f8db3', '#c3cbe2', rn.random()), 100 + i, rn.uniform(.6, .85), 1 if i % 3 else 2)
    for i in range(18):
        a = rn.uniform(0, TAU); x, y = rn.uniform(12.4, 15.2) * math.cos(a), rn.uniform(10.8, 13.4) * math.sin(a)
        if math.hypot(x - 9.6, y + 12) < 5: continue
        pedra(v, x, y, -.5, rn.uniform(.5, 1.15), mis('#6f7ea8', '#aab4d3', rn.random()), 300 + i, .6, 1)
    # ------------------------------------------------ dez livros
    z = .25
    tops = []
    for t, capa, lomb, ct, fo, corpo, w, d, h, g in LIVROS:
        dx, dy = FIXO.get(t) or (rn.uniform(-.35, .35), rn.uniform(-.2, .2))
        livro(il, m, w, d, h, capa, nomes.get(t, t), fo, corpo, ct, desl(dx, dy, z) @ rz(g), 2, cs=lomb); tops.append((z + h, w, d, g, h, dx, dy)); z += h
    topo = z

    def lombada(x, z_):
        """até onde avança, em x, a lombada do livro que está nessa altura"""
        for zt, w, d, g, h, dx, dy in tops:
            if z_ < zt:
                f = min(1, max(0, (z_ - zt + h) / h)); q = -d / 2 + .1 - math.sqrt(f * (1 - f)); a = math.radians(g); return dy + (x - dx + q * math.sin(a)) * math.tan(a) + q * math.cos(a)
    # fitas marca-página: saem do vão entre dois livros e caem por cima das lombadas de baixo
    for k, (x0, cc, idx, comp) in enumerate(((5.7, '#d8202a', 3, 3.3), (-5.0, '#ffd23c', 8, 3.0), (4.7, '#2fa37c', 7, 2.7))):
        zt, h = tops[idx][0], tops[idx][4]; Q = []; y = 99.
        for q in np.linspace(0, 1, 34):
            zz = zt - h - .03 - comp * q; xx = x0 + .07 * math.sin(q * 4 + k * 2) * q; y = min([y] + [lombada(xx + e_, max(.26, zz - d_)) - .07 for e_ in (-.42, .42) for d_ in ((0,) if not Q else (0, .07, .14, .21))]); Q.append((xx, y, zz))
        V = [(p[0] + s * .42, p[1], p[2]) for p in Q for s in (-1, 1)]; n = len(Q)
        F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n - 1)]
        v.add(V, F, cc); v.add([(a, b + .03, c) for a, b, c in V], [f[::-1] for f in F], mis(cc, '#000000', .15))
    # ------------------------------------------------ escada em volta da pilha
    n = 84; r0, r1 = 11.7, 7.2; z0, z1 = .95, topo + .05; a0, a1 = -48, -48 + 268
    ant = None
    for i in range(n):
        f = i / (n - 1); a = math.radians(a0 + (a1 - a0) * f); r = r0 + (r1 - r0) * f ** .9; zz = z0 + (z1 - z0) * f
        x, y = r * math.cos(a), r * .9 * math.sin(a)
        c = mis('#fff7ea', '#e8d3b4', .5 + .5 * math.sin(i * 1.7))
        folha(v, ret(.62, 1.75, 0, 0, .06, 2), zz - .09, .09, c, '#ffffff', True, desl(x, y, 0) @ rz(math.degrees(a)) @ rz(90))
        if i % 3 == 0:
            xo, yo = (r + .8) * math.cos(a), (r + .8) * .9 * math.sin(a)
            cil(v, (xo, yo, zz), (xo, yo, zz + .95), .035, '#c03a2b', 5)
            if ant is not None:
                for hz in (.5, .95): cil(v, (ant[0], ant[1], ant[2] + hz), (xo, yo, zz + hz), .022, '#c03a2b', 4, tampa=False)
            ant = (xo, yo, zz)
        if i % 6 == 3 and f < .93:
            cil(v, (x * .985, y * .985, max(-1.4, zz - 5.5)), (x * .985, y * .985, zz - .09), .055, '#d9c6a5', 6)
            xi, yi = (r - 1.6) * math.cos(a), (r - 1.6) * .9 * math.sin(a); cil(v, (xi, yi, zz - .9), (x, y, zz - .1), .04, '#d9c6a5', 5)
        if i % 13 == 6: poste(il, (r + .72) * math.cos(a), (r + .72) * .9 * math.sin(a), zz, 1.55, w=17, r=.17)
    # ------------------------------------------------ trapiche e caixa de correio
    cais(il, 8.1, -8.6, 7.0, 24, '#d2a878', 2.4, .8)
    folha(m, ret(4.4, 3.6, 0, 0, .3), .62, .18, '#d2a878', '#fff5e4', True, desl(7.9, -8.2, 0) @ rz(24))
    for q in ((6.3, -9.6), (9.0, -6.6), (6.6, -7.4)): cil(v, (q[0], q[1], -1.5), (q[0], q[1], .62), .12, '#7d6248', 7)
    # caixa de correio: pedidos, sugestões e correções
    T = desl(6.35, -8.35, .8) @ rz(-10)
    cil(v, *[aplica(T, [p])[0] for p in ((0, 0, 0), (0, 0, 1.25))], .07, '#f2efe9', 8)
    g = unary_union([ret(.9, .55, 0, .28), affinity.translate(circ(.45, 20), 0, .55)])
    folha(v, g, -.75, 1.5, '#d92b2b', '#e23b35', True, T @ desl(0, 0, 1.25) @ rx(90))
    folha(v, ret(.6, .09, 0, .62), .752, .012, '#5c1114', '#5c1114', False, T @ desl(0, 0, 1.25) @ rx(90))
    folha(v, ret(.78, .52), 0, .02, '#ffffff', '#ffffff', True, T @ desl(.02, -.98, 1.98) @ rx(74) @ rz(6))
    folha(v, Polygon([(-.39, .26), (.39, .26), (0, -.06)]), .021, .008, '#dfe6f7', '#9fb0d8', False, T @ desl(.02, -.98, 1.98) @ rx(74) @ rz(6))
    caixa(v, .5, .15, 1.6, .06, .06, .75, '#ffd23c', T); folha(v, ret(.42, .28), 0, .04, '#ffd23c', '#ffffff', True, T @ desl(.68, .15, 2.2) @ rx(90))
    il.anc['correio'] = aplica(T, [(0, 0, 2)])[0].tolist()
    # ------------------------------------------------ jardim na capa de cima
    zt, w, d, g = tops[-1][:4]
    gx = ret(w - .5, d - .5, 0, .1, .2)
    folha(m, affinity.rotate(gx, g, origin=(0, 0)), zt, .1, '#ffd84f', '#ffffff')
    zt += .1
    gram = affinity.rotate(unary_union([circ(3.7, 40, 1.0, 1.0), circ(2.4, 30, 3.0, -1.6), circ(2.0, 30, -3.3, 2.2)]), g, origin=(0, 0))
    folha(m, limpa(gram), zt, .09, '#2f8f6b', '#d9f1e4')
    # torre ------------------------------------------- parede recortada com sinais de cada assunto
    H, rb, rt = 14.6, 2.55, 1.72; cx, cy = .9, 1.0; T = desl(cx, cy, zt)
    larg = TAU * rb
    sinais = [('π', 'piazzolla-gr'), ('Σ', 'piazzolla-gr'), ('Δ', 'piazzolla-gr'), ('7', 'piazzolla-900'), ('日', 'zen-900'), ('あ', 'zen-900'), ('本', 'zen-900'), ('語', 'zen-900'), ('Ω', 'piazzolla-gr'), ('λ', 'piazzolla-gr'), ('θ', 'piazzolla-gr'), ('φ', 'piazzolla-gr'), ('3', 'caslon'), ('?', 'piazzolla-900'), ('E', 'np'), ('x', 'piazzolla-900')]
    furos = []
    r2 = random.Random(11); fil = 7; col = 7; k = 0
    for i in range(fil):
        for j in range(col):
            zc = 2.95 + i * 1.62; u = (j + .5 * (i % 2) + .25) / col * larg; q = k % 11; k += r2.choice([1, 2, 3, 5]); s = 1.16 * (1 - .3 * i / fil)
            if (i, j) == (2, 5):      # uma folha, com a nervura inteira no meio: a da biologia
                gs = affinity.rotate(Polygon(suave([(0, -.52 * s), (.30 * s, -.16 * s), (.27 * s, .20 * s), (0, .62 * s), (-.27 * s, .20 * s), (-.30 * s, -.16 * s)], 36, True)).buffer(0).difference(unary_union([sbox(-.028 * s, -s, .028 * s, s)] + [LineString([(0, y * s), (e * .4 * s, (y + .22) * s)]).buffer(.02 * s) for y in (-.24, .02) for e in (-1, 1)])), -24, origin=(0, 0))
            elif q in (0,): gs = naipe('e', s)
            elif q == 1: gs = naipe('c', s)
            elif q == 2: gs = naipe('p', s)
            elif q == 3: gs = naipe('o', s)
            elif q == 4: gs = estrela(5, s * .55, s * .22)
            elif q == 5: gs = circ(s * .5, 26).difference(circ(s * .36, 26)).union(circ(s * .13, 14))   # átomo/órbita
            elif q == 6: gs = regular(3, s * .55)
            else:
                ch, fo = sinais[(i * 5 + j * 3) % len(sinais)]
                try: gs = texto(ch, fo, s * 1.05, 4)
                except Exception: gs = estrela(4, s * .5, s * .2)
                if gs.is_empty: gs = estrela(4, s * .5, s * .2)
            gs = affinity.translate(affinity.rotate(gs, r2.uniform(-12, 12), origin=(0, 0)), u, zc); furos.append(gs)
    # porta em arco virada para a frente
    uf = larg * .75
    porta = unary_union([sbox(uf - .55, 0, uf + .55, 1.35), circ(.55, 24, uf, 1.35)])
    furos = [f for f in furos if f.distance(porta) > .25]
    par = sbox(0, 0, larg, H).difference(unary_union([porta] + furos))
    nt = 54; tw = il.m('torre', 'mapa', vaza=True); td = il.m('dentro', 'vert', vaza=True)   # as duas folhas deixam a luz passar

    def raio(z): f = max(0., z / H); return rb + (rt - rb) * (f ** .85)
    nz = 8

    def P(u, zz, off=0.):
        """ponto na parede facetada, para os recortes casarem com ela"""
        u = np.asarray(u, float) % larg; zz = np.asarray(zz, float); a_ = np.minimum((u / larg * nt).astype(int), nt - 1); f = u / larg * nt - a_
        b_ = np.clip((zz / H * nz).astype(int), 0, nz - 1); g_ = zz / H * nz - b_
        Rz = np.array([raio(H * k_ / nz) for k_ in range(nz + 1)]); R = Rz[b_] * (1 - g_) + Rz[b_ + 1] * g_ + off
        t0, t1 = a_ / nt * TAU, (a_ + 1) / nt * TAU
        return np.c_[R * (np.cos(t0) * (1 - f) + np.cos(t1) * f), R * (np.sin(t0) * (1 - f) + np.sin(t1) * f), zz]

    def corta(q):
        """põe vértices onde o contorno cruza os vincos"""
        r = []
        for i in range(len(q)):
            a_, b_ = q[i], q[(i + 1) % len(q)]; ts = [0.]
            for e, passo in ((0, larg / nt), (1, H / nz)):
                k0, k1 = sorted((a_[e] / passo, b_[e] / passo))
                for k_ in range(math.ceil(k0 + 1e-6), math.floor(k1 - 1e-6) + 1): ts.append((k_ * passo - a_[e]) / (b_[e] - a_[e]))
            r += [a_ + (b_ - a_) * t_ for t_ in sorted(ts)]
        return np.array(r)
    for i in range(nt):
        a, b = larg * i / nt, larg * (i + 1) / nt
        for j in range(nz):
            q0, q1 = H * j / nz, H * (j + 1) / nz
            for p in polis(par.intersection(sbox(a, q0, b, q1))):
                an, pts, tr = tria(p)
                if not len(tr): continue
                for off, s in ((0., 1), (-.09, -1)):
                    m_ = tw if s > 0 else td; u_ = np.clip(pts[:, 0], a + 1e-7, b - 1e-7)
                    m_.add(P(u_, pts[:, 1], off), [tuple(t) if s > 0 else tuple(t[::-1]) for t in tr], '#fdf6ea' if s > 0 else '#ffe2b0', 0, T)
    # espessura dos recortes, clara, onde a luz bate
    for f in furos + [porta]:
        for p in polis(f):
            for r in [p.exterior, *p.interiors]:
                q = np.array(r.coords)[:-1]; o = Polygon(q).exterior.is_ccw; q = corta(q); L = len(q)
                V = np.vstack([P(q[:, 0], q[:, 1]), P(q[:, 0], q[:, 1], -.1)])
                v.add(V, [((i, i + L, (i + 1) % L + L, (i + 1) % L) if o else (i, (i + 1) % L, (i + 1) % L + L, i + L)) for i in range(L)], '#ffedc9', 0, T)
    # miolo aceso
    torno(l, [(raio(.05) * .62, .05), (raio(4) * .62, 4), (raio(9) * .6, 9), (raio(H) * .6, H - .1)], 20, ['#ffb65c', '#ffbf6b', '#ffc97c'], T, LUZ, 2.9)
    for q in (2.2, 5.4, 8.6, 11.8):   # reforço suave; quem acende a parede por igual é o miolo
        for a in range(0, 360, 60): il.luz((cx + raio(q) * .70 * math.cos(math.radians(a + q * 40)), cy + raio(q) * .70 * math.sin(math.radians(a + q * 40)), zt + q), 33, '#ffbd74', .3)
    # faixas coral
    for z_, h_ in ((.0, .22), (2.05, .16), (H - .5, .3)): torno(v, [(raio(z_) + .02, z_), (raio(z_) + .1, z_), (raio(z_ + h_) + .1, z_ + h_), (raio(z_ + h_) + .02, z_ + h_)], 40, '#d8402f', T)
    # moldura da porta e degrau
    pm = porta.buffer(.16).difference(porta)
    for p in polis(pm):
        an, pts, tr = tria(p.segmentize(.25)); R = np.array([raio(zz) for zz in pts[:, 1]]) + .07; th = pts[:, 0] / larg * TAU
        v.add(np.c_[R * np.cos(th), R * np.sin(th), pts[:, 1]], [tuple(t) for t in tr], '#d8402f', 0, T)
    folha(m, circ(.95, 24, cx, cy - rb - .1), zt, .14, '#fff1da', '#ffffff')
    il.luz((cx, cy - rb - .5, zt + 2.4), 22, '#ffbf78', .12)
    # galeria --------------------------------------------------------
    zg = zt + H; Tg = desl(cx, cy, zg)
    torno(m, [(rt, -.75), (rt + .35, -.5), (rt + 1.05, 0), (rt + 1.1, .0), (rt + 1.1, .16), (0, .16)], 40, ['#f7ecdc', '#f7ecdc', '#ffffff', '#ffffff', '#f3dfc4'], Tg)
    for i in range(30):
        a = TAU * i / 30; x, y = (rt + 1.0) * math.cos(a), (rt + 1.0) * math.sin(a); cil(v, (cx + x, cy + y, zg + .16), (cx + x, cy + y, zg + 1.12), .03 if i % 5 else .055, '#d8402f', 5)
    for hz in (.62, 1.12): tubo(v, [(cx + (rt + 1.) * math.cos(TAU * i / 40), cy + (rt + 1.) * math.sin(TAU * i / 40), zg + hz) for i in range(40)], .035, '#d8402f', 5, fechado=True)
    # sala da lanterna
    rl = 1.28; hl = 2.75; zl = zg + .16
    torno(m, [(rl + .06, 0), (rl + .06, .55), (rl - .1, .55)], 24, '#d8402f', desl(cx, cy, zl))
    for i in range(12):
        a = TAU * i / 12; x, y = rl * math.cos(a), rl * math.sin(a); cil(v, (cx + x, cy + y, zl + .5), (cx + x, cy + y, zl + hl), .045, '#a52a20', 5)
    for hz in (1.25, 2.0): tubo(v, [(cx + rl * math.cos(TAU * i / 24), cy + rl * math.sin(TAU * i / 24), zl + hz) for i in range(24)], .025, '#a52a20', 4, fechado=True)
    # lente em pregas: emissor
    pf = []
    for i in range(13):
        f = i / 12; rr = .42 + .38 * math.sin(math.pi * f); pf.append((rr * (1 if i % 2 == 0 else .86), .62 + 1.9 * f))
    torno(l, [(0, .62)] + pf + [(0, 2.52)], 20, '#fff0cf', desl(cx, cy, zl), LUZ, 7.)
    il.luz((cx, cy, zl + 1.55), 420, '#ffd9a0', .5)
    il.anc['lente'] = [cx, cy, zl + 1.55]
    # cúpula sanfonada
    zc = zl + hl
    torno(m, [(rl + .1, 0), (rl + .42, -.05), (rl + .42, .1), (rl + .1, .2)], 40, '#ffffff', desl(cx, cy, zc))
    torno(m, [((rl + .22) * math.cos(t) ** .9 if t < 1.55 else .1, .12 + 1.65 * math.sin(t)) for t in np.linspace(0, 1.5, 9)] + [(0, 1.8)], 48, '#d8402f', desl(cx, cy, zc), prega=.09)
    esfera(v, (cx, cy, zc + 1.95), .2, '#ffd23c', 10); cil(v, (cx, cy, zc + 1.9), (cx, cy, zc + 3.7), .035, '#ffd23c', 5)
    il.anc['topo'] = [cx, cy, zc + 3.7]
    # cata-vento em forma de barquinho
    b = Polygon([(-.95, .0), (.95, 0), (.6, -.42), (-.6, -.42)]).union(Polygon([(-.5, .06), (.5, .06), (0, .85)]))
    folha(v, b, -.03, .06, '#ffd23c', '#ffffff', True, em_pe(cx, cy, zc + 3.1, 28))
    # ------------------------------------------------ casa do faroleiro
    hx0, hy0, gg = -3.15, -.35, g + 6
    Th = desl(hx0, hy0, zt) @ rz(gg); W, D, A = 3.5, 3.0, 2.15
    for (sx, sy, r_) in ((0, -D / 2, 0), (0, D / 2, 180)): folha(m, ret(W, A, 0, A / 2), 0, .1, '#fbf3e6', '#ffffff', False, Th @ em_pe(sx, sy, 0, r_))
    oit = Polygon([(-D / 2, 0), (D / 2, 0), (D / 2, A), (0, A + 1.5), (-D / 2, A)])
    for (sx, r_) in ((-W / 2, -90), (W / 2, 90)): folha(m, oit, 0, .1, '#f6ead6', '#ffffff', False, Th @ em_pe(sx, 0, 0, r_))
    # telhado de tiras
    inc = math.degrees(math.atan2(1.5, D / 2)); comp = math.hypot(1.5, D / 2) + .42
    for s, r_ in ((1, 0), (-1, 180)):
        for k in range(8):
            c = mis('#2257a8', '#1b3f86', (k * .37) % 1); M = Th @ rz(r_) @ desl(0, -D / 2, A) @ rx(inc) @ desl(0, -.42 + k * comp / 8, .1 + .05 * (k % 1))
            q = [(-(W / 2 + .3), 0), ((W / 2 + .3), 0), ((W / 2 + .3), comp / 8 + .12), (-(W / 2 + .3), comp / 8 + .12)]
            nn = 11; dn = []
            for i in range(nn): dn += [(-(W / 2 + .3) + (W + .6) * (i + .08) / nn, 0), (-(W / 2 + .3) + (W + .6) * (i + .5) / nn, -.13), (-(W / 2 + .3) + (W + .6) * (i + .92) / nn, 0)]
            folha(v, Polygon(dn + [q[2], q[3]]).buffer(0), .0, .05, c, '#cfe0fa', True, M @ rx(2.5))
    caixa(v, .85, .55, A + .4, .55, .55, 1.6, '#f6ead6', Th); caixa(v, .85, .55, A + 2.0, .7, .7, .14, '#d8402f', Th)
    il.anc['fumaca'] = aplica(Th, [(.85, .55, A + 2.2)])[0].tolist()
    janela(il, v, Th @ em_pe(.95, -D / 2 - .1, 1.2), .8, .95, nx=2, ny=2, cm='#2257a8')
    janela(il, v, Th @ em_pe(-W / 2 - .1, 0, 1.15, -90), .95, .95, nx=2, ny=2, cm='#2257a8')
    janela(il, v, Th @ em_pe(-W / 2 - .1, 0, 2.7, -90), .5, .5, nx=2, ny=2, cm='#2257a8')
    dr = unary_union([ret(.82, 1.3, 0, .65), circ(.41, 18, 0, 1.3)])
    folha(v, dr, .1, .07, '#d8402f', '#ffffff', True, Th @ em_pe(-.75, -D / 2, 0)); esfera(v, aplica(Th, [(-.5, -D / 2 - .2, .75)])[0], .06, '#ffd23c', 6)
    il.luz(aplica(Th, [(.95, -D / 2 - .7, 1.3)])[0], 20, '#ffc27a', .3); il.luz(aplica(Th, [(-W / 2 - .7, 0, 1.4)])[0], 18, '#ffc27a', .3)
    poste(il, *aplica(Th, [(-1.55, -D / 2 - .5, 0)])[0], 1.7, w=20, r=.16)
    # canteiros, moitas e flores
    for i in range(30):
        a = rn.uniform(0, TAU); q = rn.uniform(.4, 1); x, y = 1.0 + 3.5 * q * math.cos(a), 1.0 + 3.5 * q * math.sin(a)
        if math.hypot(x - cx, y - cy) < rb + .25 or abs(x - cx) < 1 and y < cy: continue
        moita(v, x, y, zt + .09, .35, ['#3aa57a', '#2f8f6b', '#7cc79a'], rn, 9, .55)
        if rn.random() < .7: flor(v, (x, y, zt + rn.uniform(.5, .75)), .17, ['#ffffff', '#ffb3a7', '#ffe07a', '#ff7f6b'][rn.integers(4)], None, rn)
    prega(v, 4.3, .4, zt, .62, 2.6, '#2a8a72', 10, camadas=3, tronco='#7a5a3c'); prega(v, 4.55, 2.4, zt, .5, 2.0, '#35a083', 10, camadas=3, tronco='#7a5a3c'); prega(v, -4.4, 3.0, zt, .6, 2.4, '#2a8a72', 10, camadas=3, tronco='#7a5a3c')
    # bandeirolas de papel da torre até a borda, como em festa junina
    for (x1, y1, h1) in ((-5.2, -4.2, 2.6), (5.0, -4.0, 2.4)):
        cil(v, (x1, y1, zt), (x1, y1, zt + h1), .05, '#f2efe9', 6)
        p0 = np.array([cx + (-1.9 if x1 < 0 else 1.9), cy - 1.6, zt + 6.2]); p1 = np.array([x1, y1, zt + h1]); P = []
        for i in range(21):
            t = i / 20; q = p0 * (1 - t) + p1 * t; q[2] -= 1.1 * 4 * t * (1 - t); P.append(q)
        tubo(v, P, .015, '#ffffff', 4); ga = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0]))
        for i in range(1, 20):
            c = ['#d8402f', '#ffd23c', '#1f49b6', '#2f8f6b', '#f4f1ee', '#ff8fa3'][i % 6]
            folha(v, Polygon([(-.17, 0), (.17, 0), (.17, -.46), (0, -.32), (-.17, -.46)]), -.01, .02, c, c, True, desl(*P[i]) @ rz(ga) @ rx(90))
    il.anc['porta'] = [cx, cy - rb, zt]; il.anc['altura'] = zc + 4
    # luz de palco, discreta, para as lombadas ficarem legíveis
    il.luz((-9, -26, 9), 2700, '#ffc893', 3.2, alvo=(0, -4, 6), ang=58); il.luz((13, -22, 15), 1700, '#ffb9a4', 3., alvo=(0, 0, 13), ang=60); il.luz((-4, -12, zc + 1), 420, '#ffc9a0', 1.6, alvo=(cx, cy, zc), ang=50)
    return il
