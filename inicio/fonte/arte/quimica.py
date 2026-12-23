"""Química: papel de filtro com manchas de Runge, um Erlenmeyer aceso, a roda do benzeno, a tabela e as chamas coloridas dos metais."""
from papel import *
AZ, CE, LA, BR, TI = '#123c8c', '#5ba3e6', '#e08a3a', '#f7f4ec', '#1a1c2a'

# símbolo, grupo, período (o bloco f vai à parte, em duas fileiras)
TAB = '''H1.1 He18.1 Li1.2 Be2.2 B13.2 C14.2 N15.2 O16.2 F17.2 Ne18.2 Na1.3 Mg2.3 Al13.3 Si14.3 P15.3 S16.3 Cl17.3 Ar18.3
K1.4 Ca2.4 Sc3.4 Ti4.4 V5.4 Cr6.4 Mn7.4 Fe8.4 Co9.4 Ni10.4 Cu11.4 Zn12.4 Ga13.4 Ge14.4 As15.4 Se16.4 Br17.4 Kr18.4
Rb1.5 Sr2.5 Y3.5 Zr4.5 Nb5.5 Mo6.5 Tc7.5 Ru8.5 Rh9.5 Pd10.5 Ag11.5 Cd12.5 In13.5 Sn14.5 Sb15.5 Te16.5 I17.5 Xe18.5
Cs1.6 Ba2.6 Lu3.6 Hf4.6 Ta5.6 W6.6 Re7.6 Os8.6 Ir9.6 Pt10.6 Au11.6 Hg12.6 Tl13.6 Pb14.6 Bi15.6 Po16.6 At17.6 Rn18.6
Fr1.7 Ra2.7 Lr3.7 Rf4.7 Db5.7 Sg6.7 Bh7.7 Hs8.7 Mt9.7 Ds10.7 Rg11.7 Cn12.7 Nh13.7 Fl14.7 Mc15.7 Lv16.7 Ts17.7 Og18.7'''
BF = ['La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb'.split(), 'Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No'.split()]
CORPO = set('H C N O F Na Mg Si P S Cl K Ca Mn Fe Co Cu Zn Se Mo I'.split())      # os que existem em você ficam acesos


def familia(s, g, p):
    if s == 'H' or s in 'C N O P S Se F Cl Br I'.split(): return '#c9301a' if g == 17 else '#0f7a61'
    if g == 18: return '#7a3bab'
    if g == 1: return '#e08a3a'
    if g == 2: return '#f0b41e'
    if 3 <= g <= 12: return '#1f55b4'
    if s in 'B Si Ge As Sb Te At'.split(): return '#0b7ea3'
    return '#7c8aa8'


def contorno(sem, baixa=.10, dente=.022, nd=74, n=150):
    """forma de uma mancha de tinta em papel de filtro: f(raio, quanto da forma, semente) -> polígono"""
    g = np.random.default_rng(sem); fs = [(k, g.uniform(0, TAU), baixa * (1 - i * .15) * g.uniform(.5, 1.2)) for i, k in enumerate((2, 3, 5, 7))]

    def forma(a): return sum(q * np.sin(k * a + f) for k, f, q in fs)

    def faz(r, k=1., s=0, x=0, y=0, d=1., ach=.94):
        rn = np.random.default_rng(sem * 97 + s); D = rn.uniform(-1, 1, nd); a = np.linspace(0, TAU, n, endpoint=False); u = a / TAU * nd; i = np.floor(u).astype(int); t = u - i; t = t * t * (3 - 2 * t)
        q = r * (1 + k * forma(a)) * (1 + dente * d * (D[i % nd] * (1 - t) + D[(i + 1) % nd] * t)); return Polygon(np.c_[x + q * np.cos(a), y + ach * q * np.sin(a)]).buffer(0)
    return faz


def placa(m, g, z, t, c, borda, passo=1.15):
    """folha grande deitada, com a face de cima em ladrilhos"""
    for p in polis(g):
        for q in quadros(p, passo):
            an, pts, tr = tria(q)
            if len(tr): m.add(np.c_[pts, np.full(len(pts), z + t)], [tuple(a) for a in tr], c)
        parede(m, p, z, z + t, borda)


def mancha(m, sem, x, y, z, aneis, t=.09, baixa=.10, dente=.022, ach=.94, nd=74, n=150):
    """anéis empilhados: [(raio, cor)] de fora para dentro. devolve a altura de cima e os polígonos"""
    F = contorno(sem, baixa, dente, nd, n); R0 = aneis[0][0]; P = [F(r, .35 + .65 * r / R0, i, x, y, min(1.6, R0 / r * .8), ach) for i, (r, _) in enumerate(aneis)]
    for i, (p, (_, c)) in enumerate(zip(P, aneis)):
        g = p if i == len(P) - 1 else p.difference(P[i + 1].buffer(-.22)); placa(m, g, z + i * t, t, c, mis(c, '#ffffff', .55))
    return z + len(P) * t, P


def bico(il, v, l, x, y, z, c, k, h=1.75, w=78, e=1.2):
    """bico de Bunsen com a chama da cor de um metal"""
    T = desl(x, y, z); torno(v, [(0, 0), (.42, 0), (.42, .07), (.2, .16), (.12, .3), (.12, .55), (.17, .55), (.17, .8), (.12, .8), (.12, h), (.15, h), (.15, h + .12), (0, h + .12)], 12, ['#3a3f52', '#3a3f52', '#565d74', '#c9ced8', '#c9ced8', '#e08a3a', '#e08a3a', '#c9ced8', '#c9ced8', '#c9ced8', '#eef1f6', '#3a3f52'], T)
    cil(v, (x + .1, y, z + .3), (x + .5, y + .1, z + .16), .045, '#8d95a8', 6)
    f = il.peca(f'fogo{k}', (x, y, z + h + .1), fase=k * 1.7); pf = [(0, 0), (.13, .02), (.27, .26), (.29, .48), (.2, .82), (.09, 1.14), (0, 1.38)]; M = T @ desl(0, 0, h + .1)
    torno(f, [(r * e, q * e) for r, q in pf], 10, [mis(c, '#ffffff', .25), c, c, c, mis(c, '#ffffff', .15), mis(c, '#ffffff', .3)], M, LUZ, 2.3)
    il.luz((x, y, z + h + .75), w, c, .22)


def esf_mol(m, atomos, T, k=.5, n=12):
    """molécula de bolas que se tocam: [(cor, raio, x, y, z)]"""
    for c, r, x, y, z in atomos: esfera(m, (x * k, y * k, z * k), r * k, c, n, T=T)


O_, C_, N_, H_ = '#d8301f', '#22242c', '#2f5fd0', '#ffffff'
AGUA = [(O_, .9, 0, 0, 0), (H_, .62, .76, 0, .59), (H_, .62, -.76, 0, .59)]
AMON = [(N_, .92, 0, 0, 0)] + [(H_, .6, .94 * math.cos(a), .94 * math.sin(a), -.38) for a in (0.4, 2.5, 4.6)]
META = [(C_, .95, 0, 0, 0), (H_, .6, 0, 0, 1.09)] + [(H_, .6, 1.03 * math.cos(a), 1.03 * math.sin(a), -.36) for a in (.9, 3.0, 5.1)]
GASC = [(C_, .92, 0, 0, 0), (O_, .84, 1.16, 0, 0), (O_, .84, -1.16, 0, 0)]
OZON = [(O_, .85, 0, 0, .4), (O_, .85, 1.08, 0, -.27), (O_, .85, -1.08, 0, -.27)]


def vara(m, a, b, r, c, n=8, e0=0., e1=0., T=None):
    """cilindro comprido em trechos. A luz é guardada por vértice: sem trechos, a ponta metida noutra peça escurece a vara inteira. e0, e1: quanto de cada ponta fica escondido"""
    M, L = eixo_para(a, b); zs = [0.] + ([e0] if e0 else []) + list(np.linspace(e0 + .07, L - e1 - .07, max(2, math.ceil((L - e0 - e1) / .6) + 1))) + ([L - e1] if e1 else []) + [L]
    torno(m, [(0, 0)] + [(r, q) for q in zs] + [(0, L)], n, c, M if T is None else T @ M)


def cristal(m, x, y, z, h, r, c, rn, n=6, tomba=0., giro=0.):
    T = desl(x, y, z) @ rz(giro) @ ry(tomba) @ rz(rn.uniform(0, 90)); a = r * rn.uniform(.1, .35)
    pf = [(r, 0), (r * rn.uniform(.94, 1.04), h * .8), (a, h), (0, h * 1.004)]; V = []; q = rn.uniform(.86, 1.12, n)
    for i, (rr, zz) in enumerate(pf):
        for j in range(n): t = TAU * j / n; V.append((rr * q[j] * math.cos(t) + (r * .18 if i == 2 else 0), rr * q[j] * math.sin(t), zz - (.18 * h * math.cos(t) * r if i == 1 else 0)))
    F, C = [], []
    for i in range(3):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); C.append(mis(c, '#ffffff', rn.uniform(0, .30) + (.18 if i else 0)))
    m.add(V, F, C, 0, T)


def jardim(m, x, y, z, h, c, rn, r=.3):
    """coluna de um jardim químico: sal que sobe torto dentro de vidro líquido"""
    n = 11; a = rn.uniform(0, TAU); f = rn.uniform(.5, 1.1); P, R = [], []
    for i in range(n):
        u = i / (n - 1); P.append((x + .34 * h * .22 * math.sin(a + u * 5 * f) * u ** .7, y + .34 * h * .18 * math.cos(a * 1.7 + u * 4.3 * f) * u ** .7, z - .2 + (h + .2) * u)); R.append(r * (1.25 - .75 * u) * rn.uniform(.82, 1.2))
    R[-1] = R[-2] * 1.15; tubo(m, P, R, c, 7); esfera(m, P[-1], R[-1] * 1.12, mis(c, '#ffffff', .2), 8)
    if h > 1.8:
        for _ in range(rn.integers(1, 3)):
            i = int(rn.integers(4, 8)); p = P[i]; b = rn.uniform(0, TAU); L = h * rn.uniform(.18, .32); Q = [(p[0] + math.cos(b) * L * .55 * q ** .8, p[1] + math.sin(b) * L * .55 * q ** .8, p[2] + L * q) for q in np.linspace(0, 1, 6)]
            tubo(m, Q, [R[i] * .72 * (1 - .4 * q) for q in np.linspace(0, 1, 6)], c, 6); esfera(m, Q[-1], R[i] * .55, mis(c, '#ffffff', .2), 8)


def faz():
    il = Ilha('quimica', 37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(31)
    h = ilha_h(17, 14.7, 1.5, .92); niv = RASO + [.22, .74, 1.25]; R = Relevo(h, 24, niv, 300)
    # a ilha é uma mancha: borda laranja, um anel azul-claro e o papel branco no meio
    R.faz(m, lambda i, z: seca(i) if i < 3 else [LA, '#8fc4f0', BR][i - 3], mv=v, bordas=lambda i, z: '#fff9ee' if i > 2 else mis(seca(i), '#ffffff', .6), grade=1.15)
    z0 = 1.25
    # ---------------------------------------- mancha 1, na frente: azul da Prússia, com a pipeta que pinga
    mx, my = -.7, -5.3
    zt, _ = mancha(m, 12, mx, my, z0, [(4.5, '#f6c07c'), (4.12, LA), (3.66, '#fffaf0'), (3.2, '#a8d6f8'), (2.72, CE), (2.2, '#2f63bd'), (1.75, AZ), (.6, '#8fc8ff')], .05, .07, .03)
    # mancha 2, debaixo do frasco: verdes; mancha 3, debaixo da roda: roxos
    fx, fy = -5.6, 4.3; zf, _ = mancha(m, 5, fx, fy, z0, [(6.0, '#f6e27a'), (5.55, '#cfe05a'), (5.15, '#fbfbe6'), (4.95, '#6cc58a'), (4.6, '#1f8f6a'), (4.35, '#0f6b56')], .16, .06, .02, .84)
    wx, wy = 6.7, 5.0; zw, _ = mancha(m, 9, wx, wy, z0, [(5.3, '#f7c1d2'), (4.95, '#ec6f9c'), (4.6, '#fff1f5'), (4.4, '#b06fd6'), (4.0, '#66308f')], .16, .06, .02, .74)
    # ---------------------------------------- Erlenmeyer de papel translúcido, aceso por dentro
    Tf = desl(fx, fy, zf); H, rb, rg = 11.6, 3.95, 1.08; zc, zn = 1.0, 7.9; nv = 5.2      # curva da base, começo do gargalo, nível do líquido

    def raio(z):
        if z < zc: t = z / zc; return rb - .55 * (1 - math.sqrt(max(0, 1 - (1 - t) ** 2)))
        if z < zn: t = (z - zc) / (zn - zc); return rb + (rg - rb) * (t - .055 * math.sin(math.pi * t) * (.6 + .4 * t * t * (3 - 2 * t)))
        return rg
    fr = il.m('frasco', 'mapa', vaza=True); zz = [0, .1, .3, .6, 1.0, 1.6, 2.2, 2.8, 3.4, 4.0, 4.6, nv]; lq = [mis('#078a78', '#2fc46a', min(1, 2 * u)) if u < .5 else mis('#2fc46a', '#dcf047', 2 * u - 1) for u in np.linspace(0, 1, len(zz) - 1)]
    torno(fr, [(raio(q), q) for q in zz], 72, lq, Tf); torno(fr, [(raio(q), q) for q in (nv, 5.9, 6.6, 7.3, zn, 8.6, 9.8, H)], 72, ['#eaf6f2', '#eef7f6', '#f1f8f8', '#f3f9fa', '#f5fafb', '#f6fbfc', '#f8fcfd'], Tf)
    torno(m, [(0, -.02), (raio(0) + .12, -.02), (raio(0) + .16, .12), (raio(.14), .14)], 72, '#ffffff', Tf)
    torno(v, [(rg, H - .02), (rg + .16, H + .02), (rg + .42, H + .22), (rg + .42, H + .36), (rg + .1, H + .36), (rg - .12, H + .1), (rg - .14, H - 1.2)], 48, ['#ffffff'] * 4 + ['#dfeeee'] * 2, Tf)
    for q, e in ((zn - .05, .05), (nv, .045)): tubo(v, [((raio(q) + .02) * math.cos(TAU * i / 60), (raio(q) + .02) * math.sin(TAU * i / 60), q) for i in range(60)], e, '#ffffff', 5, T=Tf, fechado=True)
    for i in range(12):   # varetas do balão de papel
        a = TAU * (i + .5) / 12; tubo(v, [((raio(q) + .012) * math.cos(a), (raio(q) + .012) * math.sin(a), q) for q in (.05, .3, 1., 2.6, 4.2, 5.8, 7.2, zn, 9.6, H)], .026, '#ffffff', 4, T=Tf)

    def cone(g, off, c, K=0, B=0., mm=v):
        """imprime um desenho plano na parede do frasco, de frente"""
        for p in polis(g.segmentize(.2)):
            an, pts, tr = tria(p)
            if not len(tr): continue
            r = np.array([raio(q) for q in pts[:, 1]]) + off; a = pts[:, 0] / np.array([raio(q) for q in pts[:, 1]]) - math.pi / 2
            mm.add(np.c_[r * np.cos(a), r * np.sin(a), pts[:, 1]], [tuple(t) for t in tr], c, K, Tf, B)
    for i, q in enumerate((1.5, 2.45, 3.4, 4.35, 5.3, 6.25)):   # escala
        w = 1.15 - .1 * i; n_ = texto(str(100 * (i + 1)), 'jost-700', .64 - .035 * i, 3); cone(sbox(.5 - w, q - .05, .5, q + .05), .045, '#ffffff'); cone(sbox(.5 - w, q + .43, .5 - w * .45, q + .5), .045, '#ffffff')
        cone(affinity.translate(n_, .66 - n_.bounds[0], q), .045, '#ffffff')
    for i in range(46):   # bolhas acesas subindo pelo líquido
        q = nv * rn.uniform(.05, .97) ** .8; a = rn.uniform(0, TAU); s = rn.uniform(.05, .15) * (.7 + .5 * q / nv); r = raio(q) + .035; M = Tf @ desl(r * math.cos(a), r * math.sin(a), q) @ rz(math.degrees(a) + 90) @ rx(90 - math.degrees(math.atan2(rb - rg, zn - zc)))
        folha(l, circ(s, 10), 0, .012, '#f4ffc0', '#f4ffc0', False, M, LUZ, 2.1)
    for q, w, c in ((.8, 210, '#c9ffee'), (2.0, 210, '#e2ffe0'), (3.3, 170, '#f4ffd2'), (4.5, 120, '#fbffd0'), (6.4, 62, '#f6ffe6'), (9.4, 34, '#ffffff')): il.luz((fx, fy, zf + q), w, c, .5)
    for a in (-150, -90, -30): il.luz((fx + 5.0 * math.cos(math.radians(a)), fy + 4.6 * math.sin(math.radians(a)), zf + 1.0), 26, '#b8ff7a', .5)
    il.luz((fx - 1.2, fy - 4.2, zf + 10.8), 95, '#fff4e2', .6); il.luz((fx + 2.6, fy - 2.0, zf + H + 1.6), 40, '#fff4e2', .5)
    il.anc['boca'] = [fx, fy, zf + H + .3]
    # ---------------------------------------- roda-gigante do benzeno: o anel aceso é o dos elétrons que rodam
    hz = zw + 7.3; rC, rH = 2.65, 4.55
    for s in (-1, 1):   # cavaletes
        for q in (-1, 1): vara(v, (wx + q * 2.7, wy + s * 1.75, zw), (wx, wy + s * 1.0, hz + .1), .13, '#ffffff', 8, .15, .4)
        vara(v, (wx - 1.55, wy + s * 1.43, zw + 3.0), (wx + 1.55, wy + s * 1.43, zw + 3.0), .08, LA, 6, .1, .1); esfera(v, (wx, wy + s * 1.05, hz + .1), .36, LA, 14)
    folha(m, ret(6.6, 4.4, wx, wy, .4), zw, .12, '#ffffff', LA)
    ro = il.peca('roda', (wx, wy, hz), fixa=1); Tr = desl(wx, wy, hz) @ rx(90); pc = [(rC * math.cos(math.radians(90 + 60 * k)), rC * math.sin(math.radians(90 + 60 * k))) for k in range(6)]; ph = [(p[0] * rH / rC, p[1] * rH / rC) for p in pc]
    cil(ro, (0, 0, -1.0), (0, 0, 1.0), .2, TI, 12, T=Tr); torno(ro, [(.2, -.32), (.52, -.32), (.52, .32), (.2, .32)], 24, LA, Tr)
    for k in range(6):
        a, b = pc[k], pc[(k + 1) % 6]; esfera(ro, (*a, 0), .66, C_, 18, T=Tr); vara(ro, (*a, 0), (*b, 0), .17, '#f0a860', 9, .62, .62, Tr); vara(ro, (*a, 0), (*ph[k], 0), .13, '#eef1f8', 8, .62, .46, Tr)
        esfera(ro, (*ph[k], 0), .5, '#fff3dc', 18, LUZ, B=1.75, T=Tr); torno(ro, [(.51, -.05), (.56, -.05), (.56, .05), (.51, .05)], 20, '#ffffff', Tr @ desl(*ph[k], 0))
        for s in (-1, 1): vara(ro, (0, 0, s * .3), (a[0] * .82, a[1] * .82, s * .12), .03, '#ffffff', 4, .5, .12, Tr)
        vara(ro, (*ph[k], 0), (*ph[(k + 1) % 6], 0), .035, '#ffffff', 5, .48, .48, Tr)
        q = aplica(Tr, [(*ph[k], 0)])[0]; il.luz((q[0], q[1] - .8, q[2]), 26, '#ffe3b4', .5)
    tubo(ro, [(1.62 * math.cos(TAU * i / 48), 1.62 * math.sin(TAU * i / 48), 0) for i in range(48)], .1, '#ff5f9a', 8, LUZ, 2.4, Tr, True)
    for k in range(6): vara(ro, (.5 * math.cos(TAU * k / 6), .5 * math.sin(TAU * k / 6), 0), (1.6 * math.cos(TAU * k / 6), 1.6 * math.sin(TAU * k / 6), 0), .035, '#ffffff', 4, .06, .1, Tr)
    il.luz((wx, wy - 1.6, hz), 120, '#ff86b4', .8); il.luz((wx, wy + 1.8, hz), 60, '#ff86b4', .8); il.luz((wx, wy - 3.2, zw + 1.0), 40, '#ffb0d0', .5)
    # ---------------------------------------- tabela periódica
    s = .57; g = .045; al = .42; tx, ty = 7.0, -3.7; Tt = desl(tx, ty, z0) @ rz(7) @ rx(-9); W = 18 * s; zb = 2 * s + .42; cel = []
    folha(m, ret(W + .9, 1.9, 0, .3, .2), 0, .14, '#ffffff', AZ, True, desl(tx, ty, z0) @ rz(7))

    def casa_(sb, x, z, c, viva):
        cel.append(ret(s, s, x, z + (s - g) / 2)); caixa(v, x, 0, z, s - g, al, s - g, c, Tt, lados={'topo': mis(c, '#ffffff', .35), 'frente': mis(c, '#ffffff', .12), 'esq': mis(c, '#000000', .15), 'dir': mis(c, '#000000', .15)}, fundo=False)
        Mf = Tt @ em_pe(x, -al / 2, z + (s - g) / 2)
        if viva: folha(l, ret(s - g - .06, s - g - .06), .004, .012, mis(c, '#ffffff', .38), c, False, Mf, LUZ, 1.6)
        folha(v, texto(sb, 'jost-700', .36 if len(sb) == 1 else .31, 2), .018, .012, TI if viva else '#ffffff', '#ffffff', False, Mf)
    for e in TAB.split():
        i = next(j for j, ch in enumerate(e) if ch.isdigit()); sb = e[:i]; gr, pe = (int(q) for q in e[i:].split('.')); casa_(sb, (gr - 9.5) * s, (7 - pe) * s + zb, familia(sb, gr, pe), sb in CORPO)
    for f in range(2):
        for i, sb in enumerate(BF[f]): casa_(sb, (i - 6.0) * s, (1 - f) * s + .22, '#b5386f' if f == 0 else '#8a3f9e', False)
    folha(m, limpa(unary_union(cel).buffer(.1, join_style=2)), 0, .1, '#ffffff', '#ffffff', True, Tt @ desl(0, al / 2, 0) @ rx(90) @ desl(0, 0, -.1))
    for q in (-1, 1):
        vara(v, aplica(Tt, [(q * W * .34, .38, 3.5)])[0], aplica(desl(tx, ty, z0) @ rz(7), [(q * W * .34, 2.5, 0)])[0], .08, LA, 7, .1, .08); vara(v, aplica(Tt, [(q * W * .34, .4, .1)])[0], aplica(Tt, [(q * W * .34, .4, 3.7)])[0], .08, LA, 7, .1, .05)
    folha(v, texto('1869', 'texturina-640', 2.5, 3), 0, .05, AZ, CE, False, Tt @ em_pe(0, al / 2 + .1, zb + 1.35, 180))      # nas costas, o ano da primeira tabela de Mendeleev
    il.luz(aplica(Tt, [(0, 2.6, 2.4)])[0], 40, '#ffe9cf', .5)
    il.luz(aplica(Tt, [(-W * .3, -2.6, 3.2)])[0], 56, '#ffe9cf', .5); il.luz(aplica(Tt, [(W * .25, -2.6, 3.0)])[0], 56, '#ffe9cf', .5)
    # ---------------------------------------- tubos de ensaio com suco de repolho roxo, do ácido à base
    ex, ey = -8.0, -4.6; Te = desl(ex, ey, z0) @ rz(-12); PH = ['#f2283f', '#ff5a96', '#a25cf0', '#4a7dff', '#14b5c4', '#3ecf62', '#ffd21f']; n = len(PH); pas = 1.0; La = n * pas + .5
    folha(m, ret(La, 1.7, 0, 0, .15), 0, .16, '#ffffff', LA, True, Te); pl = ret(La, 1.2, 0, 0, .12)
    for i in range(n): pl = pl.difference(circ(.40, 20, (i - (n - 1) / 2) * pas, 0))
    folha(v, pl, 2.25, .14, '#ffffff', LA, True, Te)
    for q in (-1, 1): caixa(v, q * (La / 2 - .1), 0, .1, .16, 1.2, 2.3, LA, Te)
    for i, c in enumerate(PH):
        x = (i - (n - 1) / 2) * pas; r = .37; nl = 1.55 + .28 * math.sin(i * 1.9) + .5; T = Te @ desl(x, 0, .22); b = [(r * math.sin(t), r - r * math.cos(t)) for t in np.linspace(0, math.pi / 2, 6)]
        torno(l, b + [(r, nl)], 18, c, T, LUZ, 1.75); torno(l, [(r, nl), (0, nl)], 18, mis(c, '#ffffff', .5), T, LUZ, 1.6)
        casca(v, [(r - .01, nl), (r - .01, 3.35), (r + .09, 3.42), (r + .09, 3.5)], 18, '#eef5f8', .05, T); q = aplica(T, [(0, -.75, 1.1)])[0]; il.luz(q, 17, c, .3); q = aplica(T, [(0, .75, 1.1)])[0]; il.luz(q, 10, c, .3)
    # ---------------------------------------- suporte, pipeta e a gota
    px, py = 1.0, -2.75; folha(m, ret(1.7, 1.15, px, py, .12), z0 + .2, .16, '#3a3f52', '#c9ced8'); vara(v, (px, py + .2, z0 + .3), (px, py + .2, z0 + 6.6), .075, '#dfe4ee', 8, .06, .05); esfera(v, (px, py + .2, z0 + 6.65), .12, LA, 10)
    ya = z0 + 5.0; vara(v, (px, py + .2, ya), (mx, my, ya), .06, '#dfe4ee', 7, .22, .3); torno(v, [(.12, ya - .16), (.21, ya - .16), (.21, ya + .16), (.12, ya + .16)], 14, LA, desl(px, py + .2, 0)); torno(v, [(.21, -.12), (.30, -.12), (.30, .12), (.21, .12)], 18, LA, desl(mx, my, ya))
    bp = z0 + 3.0; torno(l, [(0, bp + .55), (.05, bp + .55), (.19, bp + 1.0), (.19, bp + 3.1), (0, bp + 3.1)], 14, '#3f86ff', desl(mx, my, 0), LUZ, 1.5); casca(v, [(.045, bp), (.05, bp + .5), (.2, bp + 1.0)] + [(.2, bp + q) for q in (1.4, 1.82, 1.87, 2.13, 2.18, 2.6, 3.1, 3.6, 4.0, 4.2, 4.4)], 14, '#eef5f8', .02, desl(mx, my, 0))
    torno(v, [(.2, bp + 4.25), (.27, bp + 4.25), (.27, bp + 4.5), (.36, bp + 4.6), (.47, bp + 4.95), (.47, bp + 5.3), (.34, bp + 5.62), (.12, bp + 5.76), (0, bp + 5.78)], 18, ['#ffffff', '#ffffff', LA, LA, '#f0a25a', LA, LA, LA], desl(mx, my, 0)); il.luz((mx, my - .7, bp + 2), 22, '#6fa4ff', .3); il.luz((mx, my - .5, z0 + 2.5), 70, '#fff0dc', .5); il.luz((mx - .9, my - 1.9, bp + 4.4), 34, '#fff0dc', .4)
    go = il.peca('gota', (mx, my, bp - .1)); torno(go, [(0, bp - .32), (.1, bp - .27), (.13, bp - .17), (.08, bp - .04), (0, bp + .1)], 12, '#5b9bff', desl(mx, my, 0), LUZ, 2.2)
    an = il.peca('anel', (mx, my, zt)); torno(an, [(.9, zt + .01), (.96, zt + .05), (1.02, zt + .01)], 40, '#8fc0ff', desl(mx, my, 0), LUZ, 1.5); il.anc['pingo'] = [mx, my, zt]
    # ---------------------------------------- caminho de grafeno, do trapiche até a mancha
    cx, cy = -3.0, -11.4; hx = .56; cel = []; pts = suave([(cx, cy), (-2.4, -10.2), (-1.5, -9.2)], 24); Lc = LineString([(p[0], p[1]) for p in pts])
    for i in range(-14, 14):
        for j in range(-24, 0):
            x = hx * 1.5 * i; y = hx * math.sqrt(3) * (j + .5 * (i % 2))
            if Point(x, y).distance(Lc) < .98 and R.chao(x, y) > 1.2 and math.hypot(x - mx, y - my) > 4.55: cel.append((x, y))
    for x, y in cel: p = regular(6, hx * .97, 0, x, y); folha(v, p.difference(regular(6, hx * .72, 0, x, y)), z0, .07, '#3a4260', '#3a4260', False); folha(v, regular(6, hx * .60, 0, x, y), z0, .05, '#cfd9ea', '#ffffff', False)
    # ---------------------------------------- chamas: lítio, cálcio, sódio, cobre, césio, potássio
    for k, (x, y, c) in enumerate(((-12.0, -5.6, '#ff2846'), (-9.0, -8.7, '#ff7a22'), (-5.0, -10.6, '#ffc21a'), (1.6, -10.9, '#2be08c'), (5.6, -9.9, '#3f78ff'), (9.6, -7.9, '#c56bff'))): bico(il, v, l, x, y, R.chao(x, y), c, k)
    # ---------------------------------------- canteiros de moléculas
    for (x, y, mo, hh, gi, k) in ((-10.6, -.6, AGUA, 1.15, 10, .62), (-11.9, .6, GASC, 1.5, -20, .52), (-3.2, -1.1, AMON, 1.0, 30, .5), (1.2, .1, META, 1.35, 0, .52), (2.5, 1.0, AGUA, 1.0, -25, .55), (.1, 1.4, OZON, 1.1, 20, .5), (12.3, -.4, AGUA, 1.2, -15, .6), (11.9, 1.6, GASC, 1.7, 15, .5), (-12.5, -2.6, META, 1.0, 0, .5), (8.9, -7.0, AGUA, .95, 25, .48), (-6.7, -8.6, AMON, .9, 0, .46), (3.6, -8.6, GASC, .9, 12, .44)):
        z = R.chao(x, y); vara(v, (x, y, z - .05), (x, y, z + hh + .1), .045, '#2aa77c', 6, .06, .22); esf_mol(v, mo, desl(x, y, z + hh + .28) @ rz(gi) @ rx(-12), k)
    # ---------------------------------------- jardim químico e cristais de sulfato de cobre
    cs = ['#16a596', '#7a4fd0', '#f08a2c', '#f2efe6', '#2f7de0', '#e0467c', '#3dbb5e']
    for (x0, y0, dx, dy, q, h0, h1) in ((-11.6, 5.2, 1.5, 2.6, 13, 1.6, 4.6), (-7.2, 9.7, 3.0, 1.2, 11, 1.8, 5.2), (12.4, 6.0, 1.2, 2.4, 11, 1.4, 4.2), (.6, 9.8, 2.6, 1.3, 12, 1.4, 4.4), (8.0, 9.6, 2.8, .9, 8, 1.4, 3.4)):
        for i in range(q):
            x, y = x0 + rn.uniform(-1, 1) * dx, y0 + rn.uniform(-1, 1) * dy; z = R.chao(x, y)
            if z < .2 or math.hypot((x - fx) / 6.1, (y - fy) / 5.1) < 1 or math.hypot((x - wx) / 5.2, (y - wy) / 3.9) < 1: continue
            jardim(v, x, y, z, rn.uniform(h0, h1) * 1.15, cs[int(rn.integers(len(cs)))], rn, rn.uniform(.2, .34))
    for (x, y, q, e, c, w) in ((12.6, -4.2, 9, 1.25, '#2f6be6', 60), (-13.0, 2.6, 8, 1.15, '#2f6be6', 50), (3.4, 6.9, 7, 1.0, '#8a4fe0', 46), (12.0, 3.6, 5, .8, '#8a4fe0', 0)):
        z = R.chao(x, y) - .15
        for i in range(q):
            a = rn.uniform(0, TAU); d = e * (.15 + .75 * i / q); cristal(v, x + d * math.cos(a), y + d * math.sin(a), z, e * (2.7 - 1.7 * i / q) * rn.uniform(.8, 1.15), e * (.42 - .16 * i / q), c, rn, 6, 8 + 34 * i / q, math.degrees(a))
        if w: il.luz((x - .4, y - 1.6, z + 1.0), w, mis(c, '#ffffff', .45), .4)
    # ---------------------------------------- H2O boiando no mar, que é feito disso
    for k, (ch, dx, dz, hh, esp) in enumerate((('H', 0, 0, 3.0, .5), ('2', 1.72, -.72, 1.7, .4), ('O', 3.25, 0, 3.0, .5))):
        x, y = 6.9 + dx, -14.0 + dx * .22; q = il.peca(f'agua{k}', (x, y, .2)); g_ = texto(ch, 'np', hh, 4); b = g_.bounds; folha(q, affinity.translate(g_, 0, -b[1]), -esp / 2, esp, '#ffffff', CE, True, em_pe(x, y, -.42 if k != 1 else -.22, 12), 0, 0., '#cfe4f8')
    il.luz((7.9, -18.8, 4.2), 620, '#f2f6ff', .8, alvo=(8.5, -13.7, 1.2), ang=48)
    cais(il, cx - .1, cy - .9, 5.2, -6, '#d9b183', 2.3, .8)
    il.luz((-9, -26, 16), 2000, '#ffe0c2', 3, alvo=(-3, 0, 3), ang=54); il.luz((12, -25, 15), 1200, '#ffe6d4', 2.4, alvo=(6, -1, 4), ang=48)
    for x, y, z, w in ((-11.6, 3.4, 5.4, 70), (-6.4, 11.4, 5.0, 60), (1.0, 8.0, 5.0, 60), (12.4, 4.6, 5.0, 60), (7.0, 10.6, 4.6, 40)): il.luz((x, y, z), w, '#fff0d8', .6)
    il.anc['rotulo'] = [0, 4, 17.5]; il.h = h
    return il
