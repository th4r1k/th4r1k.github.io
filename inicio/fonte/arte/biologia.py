"""Biologia: uma prancha de cianotipia de onde os seres saíram. A hélice que escreve VIDA, a célula aberta, o titanossauro debaixo da araucária, o microscópio e as pranchas no varal."""
import json
from papel import *
from quimica import contorno, placa
AZ, AZM, CIT, BR, CEU, COR, AMB, MEN, ROS, LIL = '#0b2e5e', '#1c5298', '#dbe04e', '#f1f7fb', '#7cc4f7', '#ff8468', '#ffc056', '#74e0b6', '#ff9fc6', '#c2b2ff'
LAT, MAD, OSSO, TI = '#d9a441', '#a06c40', '#f6eedb', '#132033'
VS = ['#2f6b43', '#3f8a4a', '#55a052', '#86b85a', '#b3cf5e']
BASE = {'A': (CIT, 1.15), 'T': (COR, 1.45), 'G': (BR, 1.0), 'C': (CEU, 1.35)}; PAR = dict(zip('ATGC', 'TACG'))
SEQ = 'TATAAAGG' 'ATG' 'GTT' 'ATT' 'GAT' 'GCT' 'TAA'      # o gene começa em ATG, escreve valina, isoleucina, aspartato e alanina (V I D A) e para em TAA
PR = json.load(open(AQUI + '/pranchas.json'))


# ================================================================ peças
def bola(m, p, r, c, K=0, B=0., T=None, sz=1., n=12): esfera(m, p, r, c, n, K, B, T, sz)


def conta(m, p, r, c, T=None):
    """bolinha de longe: um octaedro"""
    p = np.asarray(p, float); m.add([p + r * np.array(q) for q in ((1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], c, 0, T)


def imprime(m, g, z, c, T=None, K=0, B=0.):
    """só a face de cima de um desenho plano"""
    for p in polis(g):
        an, pts, tr = tria(p)
        if len(tr): m.add(np.c_[pts, np.full(len(pts), z)], [tuple(a) for a in tr], c, K, T, B)


def ladrilhos(m, g, z, c, T=None, passo=.42):
    """face de cima em ladrilhos: com a luz guardada por vértice, triângulo comprido vira risco"""
    for p in polis(g):
        for q in quadros(p, passo): imprime(m, q, z, c, T)


def fita(m, P, N, larg, esp, c, cd=None, cl=None, K=0, B=0.):
    """fita grossa ao longo de P, com a face virada para N. larg pode ser lista"""
    P = np.asarray(P, float); N = np.asarray(N, float); n = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; N = N - t * (N * t).sum(1)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; w = np.cross(t, N) * (np.asarray(larg, float) * np.ones(n))[:, None] / 2
    V = np.vstack([P - w + N * esp / 2, P + w + N * esp / 2, P - w - N * esp / 2, P + w - N * esp / 2]); F, C = [], []; cd = c if cd is None else cd; cl = nucleo(c) if cl is None else cl
    for i in range(n - 1): a, b, d, e = i, i + n, i + 2 * n, i + 3 * n; F += [(a, b, b + 1, a + 1), (d + 1, e + 1, e, d), (b, e, e + 1, b + 1), (a + 1, d + 1, d, a)]; C += [c, cd, cl, cl]
    F += [(0, 2 * n, 3 * n, n), (n - 1, 2 * n - 1, 4 * n - 1, 3 * n - 1)]; C += [cl, cl]; m.add(V, F, C, K, None, B)


def petala(m, T, L, w, cs, curva=.3, concha=.2, n=6, forma=None, verso=None):
    """pétala ou folha: tira curva de frente para +z, comprida em +y. cs: cores da base à ponta"""
    forma = forma or (lambda u: math.sin(math.pi * min(1, .12 + .88 * u)) ** .7); V, F, C = [], [], []; k = n + 1
    for i in range(k):
        u = i / n; f = w * forma(u) if i < n else 0.
        for s in (-1, 0, 1): V.append((s * f, L * u, curva * L * u * u + concha * w * (abs(s) * f / max(w, 1e-6)) ** 2))
    for i in range(n):
        c = mis(cs[int(i / n * len(cs))], cs[min(len(cs) - 1, int(i / n * len(cs)) + 1)], (i / n * len(cs)) % 1 * .6); a, b = 3 * i, 3 * i + 3; q = [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1)] if i < n - 1 else [(a, a + 1, b), (a + 1, a + 2, b)]
        F += q; C += [c, mis(c, '#ffffff', .08)]
    m.add([(a, b, c + .008) for a, b, c in V] + [(a, b, c - .008) for a, b, c in V], F + [tuple(j + len(V) for j in f[::-1]) for f in F], C + [mis(c, '#000000', .1) if verso is None else cor(verso) for c in C], 0, T)


def osso(m, a, b, r, c=OSSO, n=11, T=None):
    """osso comprido, com as pontas mais grossas"""
    M, L = eixo_para(a, b); torno(m, [(0, 0), (r * 1.45, L * .025), (r * 1.55, L * .08), (r * 1.05, L * .22), (r * 1.02, L * .78), (r * 1.5, L * .92), (r * 1.4, L * .975), (0, L)], n, c, M if T is None else T @ M)


def desenho(nome, w, h):
    """a prancha recortada em dois tons, cabendo em w x h"""
    q = PR[nome]; e = min(w / q['w'], h / q['h']); return [affinity.affine_transform(unary_union([Polygon(a[0], a[1:]).buffer(0) for a in q[k]]), [e, 0, 0, -e, -q['w'] / 2 * e, q['h'] / 2 * e]) for k in ('claro', 'branco')]


def prancha(m, T, w, h, nome, rn):
    """uma cianotipia: papel branco, emulsão azul passada a pincel e o ser em dois tons"""
    folha(m, ret(w * 1.2, h * 1.16, 0, 0, .02), -.03, .03, '#fdf9ee', '#ffffff', True, T); n = 9
    imprime(m, unary_union([sbox(-w / 2 - rn.uniform(-.02, .07) * w, -h / 2 + h * i / n - .02, w / 2 + rn.uniform(-.02, .07) * w, -h / 2 + h * (i + 1.12) / n) for i in range(n)]), .012, '#123f7c', T)
    a, b = desenho(nome, w * .94, h * .94); imprime(m, a, .024, '#8fc0e6', T); imprime(m, b, .036, '#fbfdff', T)


def fronde(m, p, a, L, rn, w=.62, e0=62., e1=-48., n=12, cs=VS):
    """folha de samambaia: a raque sobe e cai, com os folíolos aos pares, recortados"""
    p = np.array(p, float); R = [p]; E = []; ds = L / n; d2 = np.array([math.cos(a), math.sin(a)])
    for i in range(n): e = math.radians(e0 + (e1 - e0) * (i / (n - 1)) ** .85); E.append(e); p = p + ds * np.array([*(d2 * math.cos(e)), math.sin(e)]); R.append(p)
    lado = np.array([-math.sin(a), math.cos(a), 0]); tubo(m, R, list(np.linspace(.05, .014, n + 1)), '#7a9a45', 3); q = rn.uniform(0, .5)
    for i in range(1, n + 1):
        u = i / n; l = w * L * .52 * math.sin(math.pi * min(1, .10 + .92 * u)) ** .8 + .03; t = R[i] - R[i - 1]; t /= np.linalg.norm(t); nr = np.cross(lado, t); c = mis(cs[int(min(len(cs) - 1.01, (u * .8 + q * .6) * (len(cs) - 1)))], '#ffffff', .06 * int(rn.integers(2)))
        for s in (-1, 1):
            b = R[i] if i < n else R[i] - t * ds * .4; f = s * lado * .93 + t * .36 - np.array([0, 0, .16 + .12 * rn.random()]); f /= np.linalg.norm(f); g = t * ds * .50; V = [b - g, b + f * l * .5 - g * .92 + nr * .012 * L, b + f * l, b + f * l * .5 + g * .92 + nr * .012 * L]; F = [(0, 1, 2, 3)] if s > 0 else [(3, 2, 1, 0)]
            m.add([x + nr * .006 for x in V] + [x - nr * .006 for x in V], F + [tuple(j + 4 for j in F[0][::-1])], [c, mis(c, '#000000', .16)])


def espiral(p, a, h, r, volta=2.1, n=26):
    """broto de samambaia: sobe reto e se enrola. devolve o caminho e o centro do rolo. a: para que lado se enrola"""
    d = np.array([math.cos(a), math.sin(a)]); P = [(p[0] - d[0] * .18 * math.sin(math.pi * t) * h * .3, p[1] - d[1] * .18 * math.sin(math.pi * t) * h * .3, p[2] + h * t) for t in np.linspace(0, 1, 7)][:-1]; c = np.array([p[0] + d[0] * r, p[1] + d[1] * r, p[2] + h])
    for t in np.linspace(0, 1, n): g = math.pi - TAU * volta * t; q = r * (1 - t) ** .85 + .04; P.append((c[0] + d[0] * q * math.cos(g), c[1] + d[1] * q * math.cos(g), c[2] + q * math.sin(g)))
    return P, c


def baculo(il, x, y, z, h, a, w=24, r=.42):
    """poste: um broto de samambaia com a luz no olho do rolo"""
    v = il.m('pecas', 'vert'); P, c = espiral((x, y, z - .05), a, h, r, 1.35, 15); tubo(v, P, list(np.linspace(.105, .035, len(P))), '#8fbf4a', 6)
    for i in range(3, len(P) - 4, 2): q = np.array(P[i]); t = np.array(P[i + 1]) - q; t /= np.linalg.norm(t); s = np.cross(t, [-math.sin(a), math.cos(a), 0]); conta(v, q - s * .1, .06, '#c4d865')
    esfera(il.m('luzes', 'vert'), c, .2, '#fff0b8', 12, LUZ, B=4.2); il.luz((c[0], c[1] - .05, c[2]), w, '#ffdf9a', .2)


# ================================================================ a hélice, em cima de um toco de árvore
def helice(il, x, y, z):
    n = len(SEQ); passo, r, vir, f2 = .55, 1.85, TAU / 10.5, math.radians(150); T = desl(x, y, z); he = il.peca('helice', (x, y, z))      # 10,5 pares por volta e fitas a 150 graus: os dois sulcos da forma B

    def P(k, t): a = vir * t + (f2 if k else 0); return np.array([r * math.cos(a), r * math.sin(a), passo * (t + .5)])
    for k, c, cd in ((0, '#ffffff', '#fff3cf'), (1, '#d9ecfb', '#fff3cf')):
        ts = np.linspace(-.5, n - .5, 92); Q = np.array([P(k, t) for t in ts]); N = Q * [1, 1, 0] / r; fita(he, aplica(T, Q), N, .56, .1, c, cd, '#ffffff')
        for i in range(n): q = P(k, i); bola(he, aplica(T, [q * [1.045, 1.045, 1]])[0], .15, AMB)
    for i, b in enumerate(SEQ):
        p, q = P(0, i), P(1, i); u = q - p; L = np.linalg.norm(u); g = math.degrees(math.atan2(u[1], u[0])); M = T @ desl(*p) @ rz(g); pur = b in 'AG'; meio = L * (.575 if pur else .425); f = .11
        for b_, a0, a1 in ((b, .10, meio - f), (PAR[b], meio + f, L - .10)): c, B = BASE[b_]; caixa(he, (a0 + a1) / 2, 0, -.09, a1 - a0, .44, .18, c, M, K=LUZ, B=B)
        for j in range(2 if b in 'AT' else 3): caixa(he, meio, (j - (.5 if b in 'AT' else 1)) * .14, -.02, 2 * f, .035, .04, '#ffffff', M, K=LUZ, B=1.6)      # 2 ou 3 pontes de hidrogênio
    H = n * passo
    for q, w, c in ((.05, 120, '#ffe9c0'), (.24, 105, '#e6f2ff'), (.43, 105, '#fff0d0'), (.62, 100, '#e6f2ff'), (.81, 95, '#fff0d0'), (1.0, 80, '#ffe9c0')): il.luz((x, y, z + H * q), w, c, .5)
    for a in (-160, -90, -20): il.luz((x + 3.2 * math.cos(math.radians(a)), y + 3.2 * math.sin(math.radians(a)), z + H * .5), 46, '#fff4e0', .6)
    return z + H


def toco(il, m, v, x, y, z0, r=3.35, h=1.35):
    """a base da hélice: um tronco serrado, com os anéis de crescimento e as datas"""
    F = contorno(41, .045, .008, 64, 150); F2 = contorno(41, .045, .008, 64, 72); rn = np.random.default_rng(8); zt = z0 + h; G = contorno(41, .045, .05, 64, 96)
    parede(v, G(r + .1, 1, 1, x, y, 1, 1), z0 - .05, zt - .12, '#6d4a33'); parede(v, F(r + .02, 1, 0, x, y, 1, 1), zt - .12, zt, '#8f6240'); imprime(m, G(r + .1, 1, 1, x, y, 1, 1).difference(F(r - .1, 1, 0, x, y, 1, 1)), zt - .12, '#5b3d2a')
    placa(m, F(r, 1, 0, x, y, 1, 1), zt - .08, .08, '#efc994', '#b98352', 1.3); q = r - .12
    while q > .32: imprime(v, F2(q, q / r, 0, x, y, .6, 1).difference(F2(q - .05, q / r, 0, x, y, .6, 1)), zt + .012, '#b07742'); q -= rn.uniform(.1, .27) * (.75 + .5 * q / r)
    imprime(v, Polygon([(x + .3, y - .4), (x + r * .80, y - r * .55), (x + r * .76, y - r * .62)]), zt + .02, '#4a3020')
    for k, (ano, q, a) in enumerate((('1843', 2.55, -64), ('1859', 2.75, -88), ('1953', 3.05, -112))):      # as cianotipias de Anna Atkins, A Origem das Espécies e a dupla hélice
        px, py = x + q * math.cos(math.radians(a)), y + q * math.sin(math.radians(a)); cil(v, (px, py, zt), (px, py, zt + .62), .022, '#dfe4ee', 5); M = em_pe(px + .36, py, zt + .5, 0); cartao(v, ret(.74, .3), M, .02, '#ffffff', None, COR); imprime(v, texto(ano, 'averia-700', .26, 2), .02, AZ, M)
    for i in range(7):      # sapopemas
        a = TAU * i / 7 + .3; c = np.array([math.cos(a), math.sin(a)]); tubo(v, [(x + c[0] * (r - .3), y + c[1] * (r - .3), z0 + .75), (x + c[0] * (r + .25), y + c[1] * (r + .25), z0 + .38), (x + c[0] * (r + .95), y + c[1] * (r + .95), z0 + .02)], [.42, .34, .12], '#6d4a33', 7)
    return zt


def cogumelo(il, x, y, z, h, r, rn, tomba=0., a=0.):
    """flor-de-coco (Neonothopanus gardneri), o cogumelo do Brasil que brilha no escuro"""
    v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); T = desl(x, y, z) @ rz(a) @ ry(tomba); tubo(v, [(0, 0, 0), (.05 * h, 0, h * .5), (0, 0, h)], [r * .24, r * .17, r * .2], '#eef6d8', 7, T=T)
    torno(l, [(r * .16, h - .02), (r * .55, h + r * .02), (r, h + r * .16)], 16, '#b6ff9a', T, LUZ, 1.5); torno(l, [(r, h + r * .16), (r * .93, h + r * .36), (r * .6, h + r * .58), (0, h + r * .68)], 16, ['#8ff27c', '#a6f58c', '#c9ffa6'], T, LUZ, .95)


# ================================================================ a célula aberta
def celula(il, x, y, z, R, teta, gira):
    m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); T = desl(x, y, z) @ rz(gira) @ rx(teta); rn = np.random.default_rng(4); mb = il.m('membrana', 'mapa', vaza=True); zs = lambda q: -.42 * (1 - min(1, q / (R - .5)) ** 2) - .06
    an = [math.radians(a) for a in np.linspace(0, 90, 11)]; pf = [(R * math.sin(a), -R * math.cos(a)) for a in an]; torno(mb, pf, 60, [mis('#ff8f7c', '#ffc3ae', i / 9) for i in range(10)], T)
    ri = R - .60; rr = [ri * q for q in np.linspace(0, 1, 8)]; V = [(0, 0, zs(0))]; F = []; n = 60      # citoplasma
    for q in rr[1:]: V += [(q * math.cos(TAU * j / n), q * math.sin(TAU * j / n), zs(q)) for j in range(n)]
    F += [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    for i in range(len(rr) - 2): F += [(1 + i * n + j, 1 + (i + 1) * n + j, 1 + (i + 1) * n + (j + 1) % n, 1 + i * n + (j + 1) % n) for j in range(n)]
    mb.add(V, F, '#d8f2ee', 0, T); torno(mb, [(R, -.06), (ri, -.06)], n, '#ffb7a4', T)      # em textura: por vértice, as contas da borda escureceriam a faixa toda
    ne = 58      # bicamada: cabeças para fora e para dentro, caudas no meio
    for j in range(ne):
        a = TAU * j / ne; c, s = math.cos(a), math.sin(a); bola(v, ((R - .02) * c, (R - .02) * s, .04), .185, AMB, T=T); torno(v, [(.155, -.06), (.155, .04), (.11, .15), (0, .195)], 12, AMB, T @ desl((ri + .06) * c, (ri + .06) * s, 0))
        for d in (-.05, .05): caixa(l, (R + ri) / 2, d, -.02, R - ri - .3, .035, .06, '#fff0d8', T @ rz(math.degrees(a)), K=LUZ, B=.8, fundo=False)
    for j in range(13):      # receptores
        a = TAU * j / 13 + .12; M = T @ rz(math.degrees(a)) @ desl(R - .3, 0, .06); c = [MEN, LIL, ROS][j % 3]; cil(v, (0, 0, 0), (0, 0, .42), .13, c, 11, T=M); cil(v, (0, 0, -.1), (.52, 0, .55), .05, '#ffffff', 5, T=M, tampa=False); bola(v, (.56, 0, .6), .12, c, T=M)
    for _ in range(38):      # proteínas espalhadas pela face de fora
        a, b = rn.uniform(0, TAU), rn.uniform(.10, .93) * math.pi / 2; d = np.array([math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), -math.cos(b)]); q = aplica(T, [d * R])[0]
        if q[2] > .9: bola(v, q, rn.uniform(.1, .19), [MEN, LIL, ROS, AMB][int(rn.integers(4))])

    def base(px, py): return T @ desl(px, py, zs(math.hypot(px, py)))
    # núcleo aberto, com poros, cromatina e nucléolo
    nx, ny = -.80, .62; N = T @ desl(nx, ny, zs(1.0)); an_ = circ(1.30, 44).difference(circ(1.16, 44)); an2 = circ(1.10, 44).difference(circ(1.0, 44))
    for g, c in ((an_, '#8d63dc'), (an2, '#a98af0')):
        for k in range(9): a = TAU * k / 9 + .2; g = g.difference(affinity.rotate(sbox(.9, -.085, 1.4, .085), math.degrees(a), origin=(0, 0)))      # os poros
        folha(v, g, -.05, .72, c, '#e9defc', False, N)
    imprime(m, circ(1.03, 44), .16, '#5536a8', N)
    for k, c in enumerate((ROS, '#ffe28a', CEU, MEN, '#ffb08f', LIL)):      # cada cromossomo no seu território
        a0 = TAU * k / 6; q = np.array([.56 * math.cos(a0), .56 * math.sin(a0)]); Q = suave([(q[0] + rn.uniform(-.33, .33), q[1] + rn.uniform(-.33, .33), .24 + .2 * rn.random()) for _ in range(9)], 40); tubo(v, [p for p in Q if math.hypot(p[0], p[1]) < .93], .048, c, 5, T=N)
    esfera(l, (.02, -.02, .42), .33, '#ff79c0', 16, LUZ, B=1.35, T=N)
    # retículo rugoso: bolsas em volta do núcleo, cobertas de ribossomos
    for k, (q, a0, a1) in enumerate(((1.62, -70, 95), (1.98, -62, 82), (2.33, -50, 62))):
        ar = LineString([(nx + q * math.cos(math.radians(a)), ny + q * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 26)]); g = ar.buffer(.115, quad_segs=5); g = g.difference(ar.buffer(.05, quad_segs=4)) if k != 1 else g; folha(v, g.intersection(circ(R - .8, 50)), -.36, .62 - .06 * k, ['#3f9ad8', '#5cb0e6', '#7cc4f7'][k], '#eaf6ff', False, T)
        for a in np.linspace(a0 + 4, a1 - 4, 13 - k):
            for s in (-1, 1): r_ = q + s * .16; p = (nx + r_ * math.cos(math.radians(a)), ny + r_ * math.sin(math.radians(a))); (conta(v, (*p, .16 - .05 * k + rn.uniform(-.1, .05)), .07, '#1d3f86', T) if math.hypot(*p) < R - .85 else None)
    # complexo golgiense
    gx, gy = 1.45, -.95
    for k in range(5):
        q = .62 + .24 * k; s = 62 - 7 * abs(k - 1); ar = LineString([(gx - 1.0 + q * math.cos(math.radians(a - 28)), gy + .5 + q * math.sin(math.radians(a - 28))) for a in np.linspace(-s, s, 18)]); folha(v, ar.buffer(.085, quad_segs=5).union(Point(ar.coords[0]).buffer(.13)).union(Point(ar.coords[-1]).buffer(.13)), -.34, .62, ['#ffd84a', '#ffcb3a', '#ffbb2e', '#ffa826', '#ff951f'][k], '#fff6d6', False, T)
    for px, py, q in ((2.15, -1.5, .13), (2.35, -.95, .12), (2.42, -.35, .14), (1.8, -1.95, .12), (.55, -1.55, .11), (.75, -.25, .1)): bola(v, (px, py, .02), q, '#ffb52e', T=T)
    # mitocôndrias, com as cristas acesas
    for k, (px, py, g, t) in enumerate(((-.55, -2.05, 12, 1.0), (-2.3, -1.05, 66, .92), (1.55, 1.95, -38, 1.0), (-2.58, .42, 84, .74), (-2.05, 1.78, 48, .85))):
        M = base(px, py) @ rz(g) @ esc(t) @ rx(-6); fo = LineString([(-.46, -.05), (0, .06), (.46, -.05)]).buffer(.36, quad_segs=8); folha(v, fo, -.1, .5, '#f0642c', '#ffd9bd', True, M); imprime(v, fo.buffer(-.075), .412, '#ffb27a', M)
        zz = [(-.66 + 1.32 * i / 14, (.17 if i % 2 else -.19) * math.sin(math.pi * (i + 1.4) / 16.8) ** .5 + .05 - .1 * abs(i - 7) / 7) for i in range(15)]; folha(l, LineString(zz).buffer(.04, join_style=1), .42, .06, '#fff08a', '#ffd64a', False, M, LUZ, 1.5)
    for px, py, q, c in ((-1.45, -1.15, .27, '#38b98a'), (2.05, .95, .25, '#38b98a'), (.35, 2.45, .24, '#38b98a'), (.95, -2.38, .2, '#e0508c'), (1.15, -1.75, .2, '#e0508c')):
        esfera(v, (0, 0, .06), q, c, 14, T=base(px, py))
        for _ in range(6): d = rn.normal(size=3); d[2] = abs(d[2]); d /= np.linalg.norm(d); conta(v, d * q * .95 + [0, 0, .06], q * .2, mis(c, '#ffffff', .6), base(px, py))
    # centríolos e microtúbulos
    cx, cy = .42, -1.02
    for k in range(11):
        a = TAU * k / 11 + .25; Q = [(cx + q * math.cos(a), cy + q * math.sin(a)) for q in np.linspace(.3, 3.2, 12)]; Q = [p for p in Q if math.hypot(*p) < R - .85 and math.hypot(p[0] - nx, p[1] - ny) > 1.32]
        if len(Q) > 2: tubo(v, [(*p, zs(math.hypot(*p)) + .05) for p in Q], .026, '#8fb8d8', 4, T=T)
    for g, d in ((0, (0, 0, .12)), (90, (.32, .1, .2))):
        for j in range(9): a = TAU * j / 9; M = T @ desl(cx, cy, 0) @ desl(*d) @ rz(35 + g) @ rx(90); cil(v, (.13 * math.cos(a), .13 * math.sin(a), -.2), (.13 * math.cos(a), .13 * math.sin(a), .2), .035, '#ffffff', 5, T=M, tampa=True)
    for _ in range(44):      # ribossomos soltos
        a, q = rn.uniform(0, TAU), (R - .9) * math.sqrt(rn.random()); p = (q * math.cos(a), q * math.sin(a))
        if math.hypot(p[0] - nx, p[1] - ny) > 1.4: conta(v, (*p, zs(q) + .03), .05, '#2f5a94', T)
    tr = []      # vesículas que saem do golgiense e chegam à membrana
    for k, (a, b) in enumerate((((2.3, -.75), (3.02, -.55)), ((1.95, -1.65), (2.35, -2.05)), ((.62, -1.5), (.2, -3.0)))):
        p, q = (aplica(T, [(*s, zs(math.hypot(*s)) + .34)])[0] for s in (a, b)); ve = il.peca(f'ves{k}', tuple(p), vai=[float(s) for s in q - p], fase=k * .37); bola(ve, p, .15, '#ffd257'); [conta(ve, p + .13 * np.array(d) / np.linalg.norm(d), .055, '#e0508c') for d in ((1, 0, .5), (-1, .3, .6), (.2, -1, .4), (0, .4, 1))]
    il.luz(aplica(T, [(0, 0, -1.7)])[0], 230, '#ffc4ac', .6); il.luz(aplica(T, [(0, .2, -.75)])[0], 26, '#fff0e4', .5)
    for p, w in (((-1.5, -1.6, 3.4), 60), ((1.7, .8, 3.6), 60), ((.2, 2.0, 2.6), 26)): il.luz(aplica(T, [p])[0], w, '#fff3e2', .5)


# ================================================================ o titanossauro e a araucária
def titanossauro(il, z0):
    """esqueleto de um saurópode do cretáceo do Brasil: patas em coluna, pescoço erguido até a copa"""
    v = il.m('pecas', 'vert'); CO = lambda k: mis(OSSO, '#d8c39a', (.06, .12, .18)[int(k) % 3])

    def vertebra(m, p, t, r, alto, larg=0., k=0):
        """centro, espinho em cima e processos dos lados"""
        t = np.array(t) / np.linalg.norm(t); up = np.array([0, 0, 1.]) - t * t[2]; up /= np.linalg.norm(up); la = np.cross(t, up); c = CO(k); M = np.eye(4); M[:3, 0] = la; M[:3, 1] = up; M[:3, 2] = t; M[:3, 3] = p; L = r * 1.55
        torno(m, [(0, -L / 2), (r, -L / 2), (r * .80, 0), (r, L / 2), (0, L / 2)], 11, c, M)
        if alto: folha(m, Polygon([(-L * .34, r * .5), (L * .30, r * .5), (L * .05, r * .7 + alto), (-L * .40, r * .7 + alto * .96)]), -r * .13, r * .26, c, '#fffaf0', True, M @ ry(-90))
        if larg:
            for s in (-1, 1): folha(m, Polygon([(s * r * .6, -L * .26), (s * (r * .6 + larg), -L * .12), (s * (r * .6 + larg), L * .06), (s * r * .6, L * .26)][::s]), -r * .07, r * .14, c, '#fffaf0', True, M @ desl(0, r * .35, 0) @ rx(90))
        return M

    def segue(P, n, ini=0., fim=1.):
        P = np.array(suave(P, 160)); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s = ini + (fim - ini) * np.linspace(0, 1, n); pos = lambda q: np.array([np.interp(q * d[-1], d, P[:, j]) for j in range(3)]); return [(pos(q), pos(min(1, q + .01)) - pos(max(0, q - .01)), q) for q in s]
    q0, o0 = np.array([10.3, 4.9]), np.array([6.0, 5.5]); dc = (o0 - q0) / np.linalg.norm(o0 - q0); la = np.array([-dc[1], dc[0]])      # quadril, ombro, rumo do corpo
    zq = z0 + 4.75
    # dorso
    D = segue([(*q0, zq + .1), (*(q0 * .66 + o0 * .34), zq + .55), (*(q0 * .33 + o0 * .67), zq + .62), (*(o0 + dc * .1), zq + .35)], 11)
    for k, (p, t, u) in enumerate(D):
        M = vertebra(v, p, t, .30, .52 + .12 * math.sin(math.pi * u), .30, k)
        if 1 <= k <= 9:      # costelas
            q = math.sin(math.pi * (k + .8) / 11.2); w, h = 1.42 * q ** .7, 2.75 * q ** .55
            for s in (-1, 1): R = [aplica(M, [(s * (.18 + (w - .18) * math.sin(b) ** .8 * (1 if b < 1.57 else (.62 + .38 * math.sin(b)))), .28 - h * .5 * (1 - math.cos(b)), -.16 * b)])[0] for b in np.linspace(.12, 2.55 if 2 < k < 9 else 2.0, 9)]; tubo(v, R, list(np.linspace(.10, .055, 9)), CO(k + 3), 6)
    for k in range(4): p = np.array([*(q0 - dc * (.02 + .42 * k)), zq + .06 - .05 * k]); vertebra(v, p, (*dc, .05), .29, .5, .5, k + 5)      # sacro
    for s in (-1, 1):      # bacia
        B = np.array([*(q0 - dc * .55 + la * s * .62), zq - .1]); M = np.eye(4); M[:3, 0] = [*dc, 0]; M[:3, 1] = [0, 0, 1]; M[:3, 2] = np.cross(M[:3, 0], M[:3, 1]); M[:3, 3] = B
        folha(v, Polygon(suave([(-.95, .10), (-.7, .62), (0, .86), (.85, .74), (1.12, .30), (.55, -.02), (.32, -.30), (-.22, -.30), (-.5, -.02)], 45, True)), -.07, .14, CO(s + 2), '#fffaf0', True, M); osso(v, B + [*(dc * .25), -.2], B + [*(dc * 1.0), -1.35], .13, CO(4)); osso(v, B + [*(-dc * .12), -.2], B + [*(-dc * .95), -1.2], .10, CO(1))

    def pata(p, alt, tras, passo):
        """coluna: um osso em cima, dois embaixo e o pé"""
        x, y = p; j = np.array([x + dc[0] * (.25 if tras else -.22) + dc[0] * passo * .5, y + dc[1] * .2 + dc[1] * passo * .5, z0 + alt * .455]); t = np.array([x + dc[0] * passo, y + dc[1] * passo, z0 + alt * (.13 if tras else .20)]); r = .21 if tras else .175
        osso(v, (x, y, z0 + alt), j, r, CO(int(alt * 7))); s = la * .13; osso(v, j + [*s, 0], t + [*s, 0], r * .66, CO(3)); osso(v, j - [*s, 0], t - [*s, 0], r * .5, CO(6))
        for q in range(5):
            a = -1.1 + 2.2 * q / 4; f = dc * math.cos(a) + la * math.sin(a); b = t + [*(f * .10), -.02]
            if tras: osso(v, b, (t[0] + f[0] * .50, t[1] + f[1] * .50, z0 + .10), .085, CO(q)); conta(v, (t[0] + f[0] * .62, t[1] + f[1] * .62, z0 + .10), .13, CO(q + 2))
            else: osso(v, b, (t[0] + f[0] * .22, t[1] + f[1] * .22, z0 + .04), .075, CO(q))
    for s, k in ((-1, .55), (1, -.35)): pata(q0 - dc * .5 + la * s * .85, 3.55 + .85, True, k)
    for s, k in ((-1, -.45), (1, .40)):
        p = o0 + dc * .05 + la * s * 1.0; pata(p, 3.55, False, k); M = np.eye(4); M[:3, 0] = [*dc, 0]; M[:3, 1] = [0, 0, 1]; M[:3, 2] = np.cross(M[:3, 0], M[:3, 1]); M[:3, 3] = [*(p - la * s * .06), z0 + 3.6]      # escápula
        folha(v, Polygon(suave([(.42, -.12), (.30, .30), (-.05, .62), (-.45, 1.25), (-.95, 1.62), (-1.10, 1.45), (-.66, .92), (-.40, .30), (-.22, -.10), (.05, -.30)], 44, True)), -.06, .12, CO(5), '#fffaf0', True, M @ rz(-10))
    # pescoço e cabeça: uma peça só, que olha em volta
    pb = np.array([*(o0 + dc * .55), zq + .42]); pe = il.peca('pescoco', tuple(pb), fixa=1); NK = [tuple(pb), (*(o0 + dc * 1.60 + la * .10), zq + 1.10), (*(o0 + dc * 2.35 + la * .45), zq + 2.65), (*(o0 + dc * 2.55 + la * 1.10), zq + 4.50), (*(o0 + dc * 2.55 + la * 1.95), zq + 6.05), (*(o0 + dc * 2.95 + la * 2.70), zq + 6.85)]
    N_ = segue(NK, 15)
    for k, (p, t, u) in enumerate(N_):
        r = .285 - .13 * u; M = vertebra(pe, p, t, r, .34 * (1 - .75 * u), .22 * (1 - .5 * u), k)
        for s in (-1, 1): cil(pe, aplica(M, [(s * r * .9, -r * .55, r * .5)])[0], aplica(M, [(s * r * .95, -r * 1.05, -r * 2.6)])[0], .034, CO(k + 1), 4, .012, tampa=False)      # costelas do pescoço
    p, t, _ = N_[-1]; d = np.array([-.90, -.36, -.22]); d /= np.linalg.norm(d); up = np.array([0, 0, 1.]) - d * d[2]; up /= np.linalg.norm(up); M = np.eye(4); M[:3, 0] = d; M[:3, 1] = up; M[:3, 2] = np.cross(d, up); M[:3, 3] = p + d * .10 + up * .02; M = M @ esc(1.32)
    cr = Polygon(suave([(-.10, -.06), (-.12, .22), (.10, .40), (.42, .43), (.62, .33), (.86, .22), (1.13, .16), (1.20, .02), (1.05, -.07), (.60, -.08), (.25, -.12)], 48, True)); fu = unary_union([affinity.scale(circ(.115, 16), 1, 1.1).buffer(0), Point(.0, .0).buffer(.001)]); cr = cr.difference(affinity.translate(fu, .24, .20)).difference(affinity.translate(affinity.scale(circ(.075, 14), 1.35, .8), .56, .17)).difference(affinity.translate(affinity.scale(circ(.05, 12), 1.5, .8), .47, .33))
    for s in (-1, 1): folha(pe, cr, -.05, .10, OSSO, '#fffaf0', True, M @ desl(0, 0, s * .15) @ ry(-s * 7))      # duas metades recortadas, com o vão dos olhos
    folha(pe, ret(.95, .26, .46, 0, .1), 0, .07, CO(2), '#fffaf0', True, M @ desl(0, .36, 0) @ rz(-13) @ rx(90)); esfera(pe, aplica(M, [(-.05, .12, 0)])[0], .2, CO(1), 8)
    J = M @ desl(.02, -.13, 0) @ rz(-11)
    for s in (-1, 1): folha(pe, Polygon(suave([(-.05, .10), (.06, -.10), (.55, -.13), (1.02, -.06), (1.10, .06), (.80, .02), (.30, .0)], 30, True)), -.035, .07, CO(3), '#fffaf0', True, J @ desl(0, 0, s * .13) @ ry(-s * 6))
    for i in range(7):
        for s in (-1, 1): cil(pe, aplica(M, [(.62 + i * .085, -.05, s * (.105 - .004 * i))])[0], aplica(M, [(.64 + i * .085, -.17, s * (.105 - .004 * i))])[0], .022, '#fffdf4', 4, .012)
    # cauda: outra peça
    cb = np.array([*(q0 - dc * 1.75), zq - .10]); ca = il.peca('cauda', tuple(cb), fixa=1)
    for k, (p, t, u) in enumerate(segue([tuple(cb), (12.95, 3.55, zq - .55), (13.75, 1.60, zq - 1.45), (13.75, -.60, zq - 2.25), (13.0, -2.7, zq - 2.65), (11.7, -4.3, zq - 2.55), (10.2, -5.1, zq - 2.15)], 27)): r = .275 * (1 - u) ** .8 + .055; vertebra(ca, p, t, r, .40 * (1 - u) ** 1.2, .30 * (1 - u) ** 1.6 if u < .7 else 0, k); (cil(ca, p - [0, 0, r * .8], p - [0, 0, r * .8 + .42 * (1 - u)], .045, CO(k), 5, .02) if u < .72 else None)
    for (x, y, z) in ((*(q0 - dc * .3), zq - .2), (*(o0 - dc * .1), zq + .1), (13.75, .5, zq - 1.95 - .22)): cil(v, (x, y, z0 - .3 if x < 13 else -.4), (x, y, z), .05, '#2b3a55', 6)      # os suportes do museu
    folha(v, ret(1.9, 1.0, 0, 0, .06), 0, .09, '#fdf9ee', LAT, True, desl(9.0, 2.5, z0 + .55) @ rz(-6) @ rx(52)); Mp = desl(9.0, 2.5, z0 + .55) @ rz(-6) @ rx(52); imprime(v, affinity.translate(texto('Titanossauro', 'averia-700', .27, 2), 0, .24), .11, AZ, Mp); [imprime(v, ret(w, .05, (w - 1.45) / 2, -.03 - i * .13), .11, '#7f93b3', Mp) for i, w in enumerate((1.45, 1.3, .8))]; [cil(v, (9.0 + s * .6, 2.6, z0), (9.0 + s * .6, 2.6, z0 + .6), .05, LAT, 6) for s in (-1, 1)]
    for p, w in (((8.2, 2.4, z0 + 1.6), 60), ((11.6, 2.4, z0 + 1.6), 46), ((6.4, 3.2, z0 + 6.2), 60), ((3.6, 2.6, z0 + 9.8), 46), ((2.2, 1.8, z0 + 12.4), 50), ((13.6, -2.6, z0 + .9), 26)): il.luz(p, w, '#ffeccb', .4)


def araucaria(il, x, y, z, h, rn, raio=3.3):
    """pinheiro-do-paraná: o tronco reto e a copa em taça, de braços erguidos"""
    v = il.m('pecas', 'vert'); fo = il.m('folhas', 'vert'); tubo(v, [(x + .10 * math.sin(k * 1.3), y, z - .1 + (h + .1) * k / 9) for k in range(10)], list(np.linspace(.40, .17, 10)), '#76604f', 9)
    for k in range(9): torno(v, [(.40 - .023 * k * 1.0, -.04), (.43 - .023 * k, 0), (.40 - .023 * k, .04)], 10, '#5e4a3c', desl(x + .10 * math.sin(k * .9), y, z + h * (.08 + .08 * k)))

    def tufo(p, r, n, cz=0.):
        for _ in range(n):
            d = rn.normal(size=3); d[2] = d[2] * .75 + .35; d /= np.linalg.norm(d); a = np.cross(d, rn.normal(size=3)); a /= np.linalg.norm(a); q = np.array(p) + d * r * .15; e = np.array(p) + d * r * rn.uniform(.8, 1.12); w = r * .24; c = mis(['#1f5f42', '#2b7550', '#3a8c58'][int(rn.integers(3))], '#9fd07a', .12 * int(3 * max(0, d[2]))); V = [q, (q + e) / 2 + a * w, e, (q + e) / 2 - a * w]; nm = np.cross(V[1] - V[0], V[2] - V[0]); nm *= .006 / max(1e-9, np.linalg.norm(nm)); fo.add([b_ + nm for b_ in V] + [b_ - nm for b_ in V], [(0, 1, 2, 3), (7, 6, 5, 4)], [c, mis(c, '#000000', .12)])
    for zt, n, L, sobe, cai in ((.985, 9, .74, 1.0, .1), (.93, 11, 1.0, 1.25, .25), (.84, 9, .90, 1.3, .45)):
        for k in range(n):
            a = TAU * k / n + zt * 9 + rn.uniform(-.12, .12); L_ = raio * L * rn.uniform(.92, 1.06); P = suave([(x, y, z + h * zt), (x + .45 * L_ * math.cos(a), y + .45 * L_ * math.sin(a), z + h * zt - cai), (x + .85 * L_ * math.cos(a), y + .85 * L_ * math.sin(a), z + h * zt - cai * .6 + .25), (x + L_ * math.cos(a), y + L_ * math.sin(a), z + h * zt + sobe * .8)], 9); tubo(v, P, list(np.linspace(.085, .045, len(P))), '#6b5a45', 5); tufo(P[-1], .66, 21); tufo(P[-5], .32, 6)
    tufo((x, y, z + h + .35), .8, 24)
    for k in range(4): a = 1.2 + 1.6 * k; esfera(v, (x + 1.5 * math.cos(a), y + 1.5 * math.sin(a), z + h * .93 - .3), .24, '#a8743f', 9)      # pinhas
    il.luz((x - 1.2, y - 4.2, z + h - .6), 95, '#ffeccb', .6); il.luz((x + .2, y - 1.6, z + h - 2.6), 40, '#fff0d8', .5)


def xaxim(il, x, y, z, h, rn, L=3.2, n=10, r=.34):
    v = il.m('pecas', 'vert'); fo = il.m('folhas', 'vert'); a0 = rn.uniform(0, TAU); d = rn.uniform(-.35, .35, 2); P = [(x + d[0] * t * t, y + d[1] * t * t, z - .1 + (h + .1) * t) for t in np.linspace(0, 1, 9)]; tubo(v, P, [r * q for q in (1.5, 1.15, 1.0, .95, .92, .95, .92, .95, .8)], '#5a3d2b', 9); t = P[-1]
    for i in range(int(h * 6)):      # bases das folhas que caíram
        q = (i + .5) / int(h * 6); a = i * 2.4; p = np.array([np.interp(q, np.linspace(0, 1, 9), [s[j] for s in P]) for j in range(3)]); e = np.array([math.cos(a), math.sin(a), 0]); la = np.array([-e[1], e[0], 0]) * .10; v.add([p + e * r * .8 - la, p + e * r * .8 + la, p + e * r * .8 + [0, 0, .20], p + e * r * 1.42 + [0, 0, .16]], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], '#7a5438')
    for k in range(n): a = a0 + TAU * k / n + rn.uniform(-.12, .12); fronde(fo, t, a, L * rn.uniform(.86, 1.08), rn, .60, rn.uniform(48, 66), rn.uniform(-62, -40))
    for k in range(3): a = a0 + 2.1 * k; Q, _ = espiral((t[0] + .1 * math.cos(a), t[1] + .1 * math.sin(a), t[2] - .1), a, .9 + .25 * k, .2, 1.6, 12); tubo(v, Q, list(np.linspace(.07, .025, len(Q))), '#a9c95a', 5)


# ================================================================ o microscópio
def microscopio(il, x, y, z0, g):
    m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); T = desl(x, y, z0) @ rz(g); BC, AE = '#f7f2e4', '#24406f'
    pe = ret(3.5, 2.5, -.25, 0, .55, 6).difference(ret(1.7, 1.15, -1.35, 0, .3, 5)); parede(v, pe, 0, .34, LAT, T); ladrilhos(v, pe.difference(pe.buffer(-.13)), .34, AE, T); parede(v, pe.buffer(-.14), .34, .40, LAT, T); ladrilhos(v, pe.buffer(-.14), .40, mis(AE, BR, .14), T)
    for s in (-1, 1): vara(v, (.72, s * .42, .38), (.72, s * .42, 1.75), .17, LAT, 12, .05, .25, T); esfera(v, (.72, s * .42, 1.85), .33, LAT, 14, T=T); cil(v, (.72, s * .42, 1.85), (.72, s * .86, 1.85), .13, AE, 10, T=T)
    J = T @ desl(.72, 0, 1.85) @ ry(17); lado = J @ rx(90)      # daqui para cima tudo se inclina para o olho
    br = LineString(suave([(-.05, -.55), (.12, .5), (.55, 1.7), (.62, 2.9), (.20, 3.9), (-.55, 4.35)], 40)).buffer(.30, quad_segs=6); parede(v, br, -.24, .24, LAT, lado)
    for M, f in ((lado, 1), (lado @ rx(180), -1)): b_ = affinity.scale(br, 1, f, origin=(0, 0)); ladrilhos(v, b_.difference(b_.buffer(-.15)), .24, BC, M, .3); ladrilhos(v, b_.buffer(-.15), .25, mis(BC, LAT, .22), M, .3)
    u = -1.15; E = J @ desl(u, 0, 0); caixa(m, .52, 0, 3.75, .95, .5, .95, BC, E)
    torno(v, [(0, 2.62), (.46, 2.62), (.46, 2.82), (.40, 2.86), (.40, 6.15), (.47, 6.18), (.47, 6.40), (.31, 6.44), (.31, 7.05), (.43, 7.10), (.43, 7.45), (.30, 7.52), (0, 7.5)], 24, [LAT, LAT, LAT, BC, LAT, LAT, LAT, BC, AE, AE, AE, '#0a1526'], E)
    for w in (3.3, 5.2, 5.55): torno(v, [(.40, w), (.44, w + .03), (.44, w + .11), (.40, w + .14)], 24, LAT, E)
    torno(v, [(0, 2.30), (.56, 2.34), (.60, 2.46), (.46, 2.64)], 22, LAT, E)
    for a, k, c in ((0, 1., '#dfe5ee'), (125, .72, '#dfe5ee'), (235, .82, '#dfe5ee')): M = E @ rz(a) @ (desl(0, 0, 2.36) if a == 0 else desl(.34, 0, 2.42) @ ry(142)) @ (rx(180) if a == 0 else I4()); torno(v, [(0, 0), (.22, 0), (.22, .42 * k), (.17, .5 * k), (.17, .8 * k), (.09, 1.02 * k), (0, 1.02 * k)], 14, [c, LAT, c, c, c, AE], M)
    folha(m, ret(2.7, 2.1, .1, 0, .12), 1.08, .16, AE, LAT, True, E); [caixa(v, .85, s * .72, 1.24, .9, .08, .05, '#dfe5ee', E) for s in (-1, 1)]; caixa(v, .95, 0, .7, .5, .6, .4, BC, E)
    folha(m, ret(.85, 2.5, -.02, 0, .03), 1.25, .05, '#d3ecf7', '#ffffff', True, E); imprime(l, circ(.34, 22), 1.315, '#a8ff8a', E, LUZ, 2.0); imprime(l, desenho('alga', .5, .5)[1], 1.33, '#1f7a4a', E, LUZ, .5)      # a lâmina
    torno(v, [(0, .45), (.30, .45), (.36, .95), (.36, 1.08)], 18, LAT, E); M = E @ desl(0, 0, -.42) @ ry(24); torno(v, [(0, -.1), (.52, -.08), (.58, .02), (.52, .06)], 24, LAT, M); imprime(l, circ(.5, 24), .065, '#fff2c4', M, LUZ, 2.8); tubo(v, [aplica(M, [(0, .62 * math.cos(t), .62 * math.sin(t) * .3 - .1)])[0] for t in np.linspace(0, math.pi, 9)], .05, LAT, 6)
    b0 = aplica(J, [(.60, 0, 2.75)])[0]; bo = il.peca('botao', tuple(b0), eixo=[float(q) for q in J[:3, 1]], fixa=1)
    for s in (-1, 1): Q = J @ desl(.60, s * .27, 2.75) @ rx(-90 * s); folha(bo, estrela(18, .44, .38), 0, .22, LAT, '#ffe6ae', True, Q); torno(bo, [(0, .22), (.2, .22), (.2, .34), (0, .36)], 14, AE, Q)
    il.luz(aplica(E, [(0, -.05, .1)])[0], 34, '#fff0c0', .3); il.luz(aplica(T, [(-1.2, -3.2, 5.2)])[0], 85, '#ffeccb', .5); il.luz(aplica(T, [(-2.6, -1.2, 3.0)])[0], 26, '#ffeccb', .4); il.luz(aplica(E, [(-.1, -.7, 1.9)])[0], 9, '#b9ff9c', .2)


# ================================================================ o jardim
def maracuja(il, x, y, z0, h, R, g, tomba, rn):
    """flor do maracujá, com a coroa de filamentos, os cinco estames e os três estigmas"""
    v = il.m('pecas', 'vert'); fo = il.m('folhas', 'vert'); T = desl(x, y, z0 + h) @ rz(g) @ rx(90 - tomba)
    for k in range(5): petala(v, T @ rz(72 * k) @ rx(-4), R, R * .30, ['#cfe3a8', '#eef3dc', '#f6f3fa', '#e9e0f6'], -.02, .16, 7, verso='#9fc27a')
    for k in range(5): petala(v, T @ desl(0, 0, .06) @ rz(72 * k + 36) @ rx(3), R * .95, R * .27, ['#e6d6f6', '#f3ecfb', '#fbf9ff', '#efe6fa'], .0, .16, 7, verso='#e2d6ef')

    def coroa(n, r0, r1, z, sobe, cs, w):
        for j in range(n):
            a = 360 * j / n + rn.uniform(-1.5, 1.5); L = (r1 - r0) * rn.uniform(.92, 1.06); V = []; k = len(cs)
            for i in range(k + 1): t = i / k; V += [(-w * (1 - .5 * t), r0 + L * t, z + sobe * t * t + .05 * math.sin(6 * t + j)), (w * (1 - .5 * t), r0 + L * t, z + sobe * t * t + .05 * math.sin(6 * t + j))]
            v.add(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], list(cs), 0, T @ rz(a))
    coroa(72, R * .16, R * .74, .24, .30, ['#4b1f86', '#6a2fb0', '#ffffff', '#ffffff', '#7a52d6', '#4f63f0'], .040); coroa(46, R * .14, R * .40, .30, .42, ['#3b1370', '#5a2799', '#d9c8f6'], .034); torno(v, [(R * .20, .16), (R * .17, .34), (R * .12, .38), (0, .30)], 24, ['#5a2799', '#e4f0b8', '#cfe08a'], T)
    cil(v, (0, 0, .2), (0, 0, R * .46), .085, '#d9ea9a', 9, T=T)
    for k in range(5): M = T @ desl(0, 0, R * .40) @ rz(72 * k + 18); tubo(v, [(0, 0, 0), (0, R * .13, .03), (0, R * .24, -.05)], .045, '#cfe38a', 6, T=M); folha(v, ret(R * .15, R * .30, 0, 0, .06), -.05, .1, '#f0e86a', '#fffbd0', True, M @ desl(0, R * .27, -.09) @ rz(90) @ rx(12))
    esfera(v, (0, 0, R * .52), .20, '#a9d05a', 12, T=T, sz=1.25)
    for k in range(3): M = T @ desl(0, 0, R * .58) @ rz(120 * k + 50); tubo(v, [(0, 0, 0), (0, R * .10, .16), (0, R * .22, .13), (0, R * .28, .05)], .038, '#b06fd6', 6, T=M); esfera(v, (0, R * .30, .03), .10, '#7a3bab', 8, T=M)
    pc = aplica(T, [(0, 0, -.1)])[0]; Q = suave([(x + .5, y + .7, z0 - .1), (x + .9, y + 1.0, z0 + h * .3), (x + .1, y + .9, z0 + h * .62), (pc[0] - .1, pc[1] + .9, pc[2] - .25), tuple(pc)], 36); tubo(v, Q, .085, '#5f8f45', 7); cil(v, (x + .55, y + .95, z0 - .2), (x + .55, y + .95, z0 + h + .6), .07, MAD, 7)

    def tres(M, s):
        for a, L in ((0, 1.0), (58, .82), (-58, .82)): petala(fo, M @ rz(a), s * L, s * .27, ['#2f6b43', '#3f8a4a', '#55a052'], -.10, .25, 5)
    for i, (q, a, s, t) in enumerate(((7, 160, 1.25, 38), (12, -30, 1.35, 30), (18, 200, 1.3, 42), (23, 20, 1.15, 30), (29, 150, 1.1, 50))): p = Q[q]; tres(desl(*p) @ rz(a - 90) @ rx(t), s)
    for q, a in ((15, 2.6), (25, -.4)):      # gavinhas
        p = Q[q]; d = np.array([math.cos(a), math.sin(a), 0]); tubo(v, [np.array(p) + d * (.25 + 1.0 * t) + [.13 * math.sin(26 * t) * t, 0, .35 * t + .13 * math.cos(26 * t) * t] for t in np.linspace(0, 1, 34)], .022, '#a9c95a', 4)
    for q, dx in ((10, .55), (20, -.65)): p = np.array(Q[q]) + [dx, -.35, -.55]; tubo(v, [Q[q], p + [0, 0, .75], p + [0, 0, .42]], .035, '#5f8f45', 5); esfera(v, p, .44, '#f7c23a', 14, sz=1.12)      # frutos
    il.anc['flor'] = [float(q) for q in aplica(T, [(0, 0, R * .9)])[0]]; c = aplica(T, [(0, -.6, 3.0)])[0]; il.luz(c, 95, '#fff0e2', .5); il.luz(aplica(T, [(0, 0, 1.5)])[0], 24, '#e9d6ff', .4)


def heliconia(il, x, y, z, h, rn, g=0.):
    """bananeira-do-mato: brácteas vermelhas em zigue-zague, flor de beija-flor"""
    v = il.m('pecas', 'vert'); fo = il.m('folhas', 'vert')
    for k in range(4): a = 40 + 90 * k + rn.uniform(-15, 15); M = desl(x, y, z + .2) @ rz(a) @ rx(66 + rn.uniform(-6, 8)); petala(fo, M, h * rn.uniform(.86, 1.05), .52, ['#2f6b43', '#3f8a4a', '#6fae52'], -.10, .3, 7)
    P = [(x, y, z), (x, y, z + h * .55), (x + .05, y, z + h * .72)]; q = np.array([x, y, z + h * .52]); tubo(v, [(x, y, z - .1), (x, y, z + h * .3), tuple(q)], .085, '#4f8f4a', 7); M0 = desl(*q) @ rz(g)
    for i in range(7):
        s = 1 if i % 2 else -1; L = 1.45 * (1 - .10 * i); b = M0 @ desl(s * -.05 + .05 * (i % 2), 0, i * .37) @ ry(s * (58 - 4 * i)); g_ = Polygon([(-.16, 0), (.20, 0), (.16, L * .45), (0, L), (-.13, L * .5)])
        for d in (-1, 1): folha(v, g_, -.02, .04, '#f2382e' if d > 0 else '#ff5a3c', '#ffe08a', True, b @ rz(0) @ rx(90) @ desl(0, 0, d * .07) @ rx(-d * 7))
        cil(v, aplica(b, [(-.04, 0, L * .3)])[0], aplica(b, [(-.24, 0, L * .62)])[0], .05, '#ffd23c', 5)
    for i in range(6): cil(v, aplica(M0, [(.03 * (-1) ** i, 0, i * .37 - .05)])[0], aplica(M0, [(.03 * (-1) ** (i + 1), 0, (i + 1) * .37)])[0], .07, '#d8281f', 6)
    il.luz((x - .4, y - 2.0, z + h * .75), 40, '#ffe9cf', .4); return aplica(M0, [(-1.5, -.2, 1.0)])[0]


def borboleta(il, k, p, t):
    """morfo-azul: duas asas que batem na página"""
    ant = suave([(0, .10), (.30, .62), (.80, .92), (1.08, .86), (.98, .40), (.62, .02), (0, -.06)], 24, True); pos = suave([(0, .02), (.55, .06), (.84, -.22), (.74, -.62), (.40, -.80), (.14, -.50)], 22, True); G = Polygon(ant).buffer(0).union(Polygon(pos).buffer(0)); I = unary_union([Polygon(ant).buffer(-.10), Polygon(pos).buffer(-.10)])
    for s, nm in ((-1, 'e'), (1, 'd')):
        w = il.peca(f'bor{nm}{k}', p, k=k, lado=s); M = desl(*p) @ esc(t); f = lambda g: affinity.scale(g, s, 1, origin=(0, 0)); folha(w, f(G), -.02, .04, '#0a1a33', '#24406f', True, M, cb='#7a5a3c'); imprime(w, f(I), .034, '#2fa4ff', M, LUZ, 1.05)
        for (a_, b_), r in (((.56, -.40), .085), ((.70, -.18), .06), ((.74, .50), .075)): g_ = f(circ(1, 9)); [imprime(w, affinity.translate(affinity.scale(g_, r * e, r * e, origin=(0, 0)), s * a_, -b_), z, c, M @ rx(180)) for e, z, c in ((1.35, .032, '#e9c27a'), (.92, .042, '#1a1210'), (.32, .052, '#ffffff'))]
        for q, r in (((.86, .72), .05), ((.92, .55), .04), ((.70, .80), .035)): imprime(w, f(circ(r, 8, *q)), .046, '#ffffff', M, LUZ, 1.1)
    c = il.peca(f'borc{k}', p, k=k, lado=0); cil(c, np.array(p) + [0, -.38 * t, .02], np.array(p) + [0, .30 * t, .03], .055 * t, TI, 7, .035 * t)
    for s in (-1, 1): tubo(c, [np.array(p) + t * np.array(q) for q in ((.02 * s, .30, .03), (.10 * s, .52, .08), (.20 * s, .70, .10))], .012, TI, 4)


def vitoria(il, k, x, y, r, rn, sapo=False, flor=None):
    """vitória-régia: a folha de borda erguida que boia. o sapo e a flor vão com ela"""
    p = il.peca(f'folha{k}', (x, y, .3), fase=k * 1.4); T = desl(x, y, .34) @ rz(rn.uniform(0, 360)); n = 40; prof = [(r, .34), (r * .93, .07), (r * .7, .05), (r * .35, .05), (0, .06)]; cs = ['#7fc05a', '#4a9845', '#55a448', '#5fae4a']
    torno(p, prof, n, cs, T); torno(p, [(r * .95, -.62), (r * .99, -.12), (r + .05, .10), (r + .03, .36), (r, .34)], n, ['#8e2a54', '#c23a6a', '#d8567f', '#f2a0b4'], T)
    for j in range(16): a = 360 * j / 16; V = [(-.035, r * .06, .075), (.035, r * .06, .075), (.012, r * .92, .092), (-.012, r * .92, .092)]; p.add(V, [(0, 1, 2, 3)], '#a5d873', 0, T @ rz(a))
    for q in (.42, .70): torno(p, [(q * r + .022, .068), (q * r - .022, .068)], 24, '#a5d873', T)
    if flor:
        fx, fy, cs_ = flor; M = desl(x + fx, y + fy, .36)
        for c, (m_, L, inc, w) in enumerate(((11, .95, 18, .24), (10, .85, 38, .22), (8, .68, 58, .19), (6, .48, 74, .14))):
            for j in range(m_): petala(p, M @ rz(360 * j / m_ + c * 17) @ desl(0, .06, .02 * c) @ rx(inc), L, w, cs_[c], .12, .7, 4, verso=mis(cs_[c][-1], '#ffffff', .2))
        esfera(p, aplica(M, [(0, 0, .22)])[0], .17, '#ffd24a', 8)
    if sapo:
        S = desl(x - r * .12, y + r * .10, .39) @ rz(-28); V1, V2, AM = '#7bd13f', '#5bb236', '#f7e9a0'
        esfera(p, (0, 0, 0), 1, V1, 16, T=S @ desl(0, .10, .34) @ rx(-24) @ esc(.42, .58, .30)); esfera(p, (0, 0, 0), 1, V1, 14, T=S @ desl(0, -.34, .52) @ esc(.36, .30, .23)); pa = il.peca('papo', tuple(aplica(S, [(0, -.42, .36)])[0]), fase=k * 1.4, folha=[x, y, .3]); esfera(pa, (0, 0, 0), 1, AM, 12, T=S @ desl(0, -.42, .36) @ esc(.27, .22, .17))
        for s in (-1, 1):
            esfera(p, aplica(S, [(s * .22, -.36, .74)])[0], .125, V1, 10); esfera(p, aplica(S, [(s * .255, -.43, .76)])[0], .088, '#ff7a2c', 9); caixa(p, s * .285, -.505, .735, .035, .02, .06, '#1a1016', S)
            tubo(p, [aplica(S, [q])[0] for q in ((s * .32, .42, .24), (s * .66, .12, .34), (s * .50, .52, .10), (s * .74, .22, .05))], [.15, .12, .08, .05], V2, 7); tubo(p, [aplica(S, [q])[0] for q in ((s * .27, -.20, .34), (s * .46, -.34, .18), (s * .40, -.54, .04))], [.09, .07, .05], V2, 6)
            for j in (-1, 0, 1): esfera(p, aplica(S, [(s * (.40 + .06 * j), -.60 - .02 * abs(j), .04)])[0], .045, '#ff9a4a', 5); esfera(p, aplica(S, [(s * (.78 + .02 * j), .16 + .09 * j, .04)])[0], .05, '#ff9a4a', 5)


def amonite(m, T, r=.8, voltas=2.7, c='#e2b98a'):
    """concha em espiral logarítmica, com costelas"""
    n = 58; b = math.log(3.0) / TAU; P, R = [], []; k0 = r / math.exp(b * TAU * voltas)
    for i in range(n): t = TAU * voltas * i / (n - 1); q = k0 * math.exp(b * t); P.append((q * math.cos(t), q * math.sin(t), 0)); R.append(q * .335 * (1.07 if i % 2 else .97))
    tubo(m, P, R, c, 8, T=T)


def beijaflor(il, p, t, g):
    """beija-flor-tesoura parado no ar. asas e corpo são peças"""
    T = desl(*p) @ rz(g) @ esc(t); co = il.peca('bfcorpo', p, giro=g); VE, AZ_, VI = '#1f8f5f', '#2456c8', '#3a2f9f'
    Q = suave([(0, -.52, -.62), (0, -.30, -.40), (0, .02, -.08), (0, .26, .20), (0, .42, .42)], 16); tubo(co, Q, [.03, .06, .095, .13, .16, .185, .205, .215, .22, .215, .205, .19, .17, .155, .15, .15, .15][:len(Q)], VE, 10, T=T); esfera(co, (0, 0, 0), .185, VI, 12, T=T @ desl(0, .47, .52)); tubo(co, [(0, .60, .54), (0, .92, .57), (0, 1.22, .55)], [.035, .02, .008], TI, 6, T=T)
    for s in (-1, 1): esfera(co, (s * .13, .54, .57), .035, '#ffffff', 6, T=T); esfera(co, (s * .145, .555, .575), .024, '#0a0f1c', 5, T=T); petala(co, T @ desl(s * .03, -.46, -.56) @ rz(180 - s * 9) @ rx(-38), 1.35, .11, [AZ_, VI, '#1b1f5c'], -.14, .2, 6)
    esfera(co, (0, 0, 0), 1, '#2fd0c0', 10, T=T @ desl(0, .44, .40) @ esc(.15, .13, .13))
    for s, nm in ((-1, 'e'), (1, 'd')):
        q = tuple(aplica(T, [(s * .15, .26, .30)])[0]); w = il.peca(f'bfasa{nm}', q, giro=g, lado=s); g_ = Polygon(suave([(0, .16), (.55, .30), (1.15, .20), (1.42, .02), (1.0, -.16), (.5, -.24), (0, -.18)], 30, True)); M = T @ desl(s * .15, .26, .30); f = lambda a: affinity.scale(a, s, 1, origin=(0, 0)); folha(w, f(g_), -.012, .024, '#5a6f8f', '#cfe0f2', True, M)
        for k in range(6): imprime(w, f(LineString([(.12 + .1 * k, .10 - .03 * k), (.52 + .17 * k, .22 - .075 * k)]).buffer(.012)), .02, '#c9d8ec', M)


def mamangava(il, p, t):
    """a abelha grande que poliniza o maracujá"""
    T = desl(*p) @ esc(t); co = il.peca('abelha', p); esfera(co, (0, 0, 0), 1, '#1c1a24', 14, T=T @ desl(0, -.30, -.03) @ esc(.25, .36, .23)); esfera(co, (0, 0, 0), .24, '#f2b21c', 12, T=T @ desl(0, .10, .04)); esfera(co, (0, 0, 0), .15, '#1c1a24', 10, T=T @ desl(0, .36, 0))
    for y in (-.22, -.42): torno(co, [(.245 - abs(y + .3) * .16, -.03), (.255 - abs(y + .3) * .16, 0), (.245 - abs(y + .3) * .16, .03)], 14, '#f2b21c', T @ desl(0, y, -.03) @ rx(90))
    for s in (-1, 1):
        esfera(co, (s * .10, .43, .04), .055, '#8a3a2a', 6, T=T); tubo(co, [(s * .05, .47, .06), (s * .12, .60, .12), (s * .20, .68, .08)], .014, '#1c1a24', 4, T=T); [tubo(co, [(s * .14, .16 - .14 * j, -.14), (s * .30, .18 - .18 * j, -.24), (s * .28, .14 - .22 * j, -.40)], .02, '#1c1a24', 4, T=T) for j in range(3)]
    for s, nm in ((-1, 'e'), (1, 'd')):
        q = tuple(aplica(T, [(s * .12, .12, .20)])[0]); w = il.peca(f'abasa{nm}', q, lado=s); M = T @ desl(s * .12, .12, .20) @ rz(-s * 14); folha(w, affinity.scale(Polygon(suave([(0, .06), (.42, .20), (.80, .12), (.74, -.08), (.36, -.16), (0, -.06)], 24, True)), s, 1, origin=(0, 0)), -.01, .02, '#dcecf8', '#ffffff', True, M)


def letras(il, v, l, z):
    """V I D A em relevo; na frente de cada letra, os cubos do códon que a escreve"""
    P = suave([(-1.7, -8.75), (.6, -9.25), (2.9, -9.2), (5.0, -8.7)], 60); L = LineString([p[:2] for p in P])
    for k, (ch, cod, d) in enumerate(zip('VIDA', ('GTT', 'ATT', 'GAT', 'GCT'), (.11, .36, .60, .88))):
        p, q = L.interpolate(d, True), L.interpolate(min(1, d + .01), True); a = math.degrees(math.atan2(q.y - p.y, q.x - p.x)); g = texto(ch, 'averia-700', 2.75, 4).simplify(.008); b = g.bounds; g = affinity.translate(g, -(b[0] + b[2]) / 2, -b[1]); M = em_pe(p.x, p.y, z, a)
        folha(v, g, -.24, .48, CIT, '#ffffff', True, M); imprime(l, g.buffer(-.10), .252, '#e6ea62', M, LUZ, .92)
        for j, c in enumerate(cod): s = .50; C = desl(p.x, p.y, z) @ rz(a) @ desl((j - 1) * .60, -.98, 0) @ rz((-7, 5, -4)[(j + k) % 3]); caixa(v, 0, 0, 0, s, s, s, BASE[c][0], C, lados={'topo': mis(BASE[c][0], '#ffffff', .4), 'esq': mis(BASE[c][0], '#000000', .12), 'dir': mis(BASE[c][0], '#000000', .12)}); imprime(v, texto(c, 'averia-700', .46, 3), s / 2 + .008, AZ, C @ desl(0, 0, s / 2) @ rx(90)); imprime(v, texto(c, 'averia-700', .40, 3), s + .008, AZ, C)
    for x, y in ((.2, -11.4), (3.6, -11.3)): il.luz((x, y, z + 2.3), 52, '#fff3dc', .4)


def varal_pranchas(il, v, chao, rn):
    """cinco cianotipias lavadas, secando ao vento"""
    p0, p1 = np.array([5.7, -6.9, 0]), np.array([13.0, -4.3, 0]); p0[2] = chao(*p0[:2]) + 3.75; p1[2] = chao(*p1[:2]) + 3.85; g = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])); ba = .42
    for p in (p0, p1): vara(v, (p[0], p[1], p[2] - 4.2), tuple(p + [0, 0, .25]), .085, MAD, 8, .3, .02); esfera(v, p + [0, 0, .28], .12, LAT, 8); w = np.array([math.cos(math.radians(g)), math.sin(math.radians(g)), 0]) * (1 if p is p1 else -1); tubo(v, [p, p + w * .75 - [0, 0, 1.9], p + w * 1.35 - [0, 0, 3.8]], .02, '#e9e2cf', 4)
    fio = [p0 * (1 - t) + p1 * t - [0, 0, ba * 4 * t * (1 - t)] for t in np.linspace(0, 1, 25)]; tubo(v, fio, .024, '#e9e2cf', 4)
    for k, (nome, w, h) in enumerate((('alga', 1.18, 1.42), ('libelula', 1.18, 1.42), ('aguaviva', 1.18, 1.42), ('cavalo', 1.18, 1.42), ('amonite', 1.18, 1.42))):
        t = (k + .5) / 5; q = p0 * (1 - t) + p1 * t - [0, 0, ba * 4 * t * (1 - t)]; pc = il.peca(f'pano{k}', tuple(q), fase=k * 1.1, dir=g); T = desl(*q) @ rz(g) @ rx(90) @ desl(0, -h * .58 - .05, 0); prancha(pc, T, w, h, nome, rn)
        for s in (-1, 1): folha(pc, ret(.07, .26, s * w * .38, h * .58 + .02), -.06, .12, '#d9a86a', '#f6dcb0', True, T)
        c = q + [-.35 * -math.sin(math.radians(g)), -1.9, -.2]; il.luz(c, 34 if k == 4 else 24, '#fff1dc', .3)


def tecido(m, v, R, z0):
    """caminho de células, do trapiche até a célula aberta"""
    from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint
    rn = np.random.default_rng(12); L = LineString([p[:2] for p in suave([(-4.2, -12.2), (-4.0, -10.6), (-3.4, -8.4), (-2.1, -6.6), (-.5, -5.4)], 40)]); area = L.buffer(1.05, quad_segs=6); pts = []
    for i in range(-16, 6):
        for j in range(-22, -4): pts.append(((i + .5 * (j % 2)) * .74 + rn.uniform(-.17, .17), j * .66 + rn.uniform(-.15, .15)))
    for c in voronoi_diagram(MultiPoint(pts)).geoms:
        ce = c.centroid
        if not area.contains(ce) or R.chao(ce.x, ce.y) < z0 - .1 or any(R.chao(*q) < z0 - .1 for q in list(c.exterior.coords)): continue
        g = c.buffer(-.10).buffer(.055, quad_segs=3); co = ['#ffc9d6', '#ffb7c9', '#ffd9de', '#f9b0c8'][int(rn.integers(4))]; folha(v, g, z0, .07, co, '#ffffff', False); q = rn.uniform(-.06, .06, 2); imprime(v, circ(.125, 12, ce.x + q[0], ce.y + q[1]), z0 + .085, '#8a4fb8')


def impressos(v, R, z0, livres, rn):
    """o chão também é uma prancha: folhas e algas que o sol gravou em branco"""
    def samambaia(L, n=17):
        g = [LineString([(0, 0), (.02 * L, L * .5), (0, L)]).buffer(.018 * L)]
        for i in range(1, n):
            u = i / n; l = L * .30 * math.sin(math.pi * min(1, .1 + .92 * u)) ** .8
            for s in (-1, 1): g.append(Polygon([(0, u * L - .022 * L), (s * l * .5, u * L + l * .10 - .026 * L), (s * l, u * L + l * .36), (s * l * .5, u * L + l * .22 + .012 * L), (0, u * L + .018 * L)]))
        return unary_union([q.buffer(0) for q in g])

    def folhinha(L):
        g = Polygon(suave([(0, 0), (.24 * L, .30 * L), (.20 * L, .66 * L), (0, L), (-.20 * L, .66 * L), (-.24 * L, .30 * L)], 30, True)); g = g.difference(LineString([(0, .03 * L), (0, .93 * L)]).buffer(.012 * L))
        for i in range(1, 6):
            for s in (-1, 1): g = g.difference(LineString([(0, L * .14 * i), (s * L * .3, L * (.14 * i + .16))]).buffer(.008 * L))
        return unary_union([g.buffer(0), LineString([(0, -.16 * L), (0, .02 * L)]).buffer(.014 * L)])
    postos = []
    for x, y, t, L, a in livres:
        if t == 's': g = samambaia(L)
        elif t == 'f': g = folhinha(L)
        else: q = desenho(t, L, L); g = q[1].union(q[0]) if t != 'amonite' else q[1]
        g = affinity.translate(affinity.rotate(g, a, origin=(0, 0)), x, y); g = g.intersection(R.pol[-1].buffer(-.35)); postos.append(g)
        imprime(v, g, z0 + .015, '#bcd9ef')


def faz():
    il = Ilha('biologia', -37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); fo = il.m('folhas', 'vert'); rn = np.random.default_rng(31)
    h = ilha_h(77, 14.8, 1.5, .92); niv = RASO + [.22, .74, 1.25]; R = Relevo(h, 24, niv, 300); il.R = R; z0 = 1.25
    # as três cores da cianotipia: o papel sensível, o que o sol já bronzeou e o azul da Prússia
    R.faz(m, lambda i, z: seca(i) if i < 3 else ['#e9ea7c', '#88977f', AZM][i - 3], mv=v, bordas=lambda i, z: '#fbfaf0' if i > 2 else mis(seca(i), '#ffffff', .6), grade=1.15)
    chao = lambda x, y: max(.22, R.chao(x, y))
    impressos(v, R, z0, [(-8.0, -5.2, 's', 4.2, 118), (-6.0, -4.3, 'f', 1.7, 20), (-11.8, -5.6, 'f', 1.8, 40), (-7.4, -9.2, 'alga', 3.0, 14), (-1.6, 1.4, 's', 3.6, 28), (6.0, -2.2, 's', 4.6, -62), (5.0, 1.4, 'f', 1.9, -30), (7.6, -4.0, 'f', 1.6, 70), (11.6, .6, 'alga', 2.6, -20), (7.6, 1.8, 'libelula', 2.2, -50), (12.4, -2.4, 'f', 1.5, 20), (2.6, -6.6, 's', 3.4, -98), (7.0, -9.2, 'f', 1.7, -120), (9.4, -7.6, 's', 3.0, -75), (-12.6, -.4, 's', 3.0, 60), (3.8, 4.4, 's', 3.4, 10), (-10.0, 6.4, 'f', 1.8, 0), (8.2, 8.0, 's', 3.4, 60)], rn)
    hx_, hy_ = -5.3, 5.0; zt = toco(il, m, v, hx_, hy_, z0); helice(il, hx_, hy_, zt + .25); torno(v, [(0, 0), (1.25, 0), (1.25, .1), (.9, .22), (0, .24)], 30, LAT, desl(hx_, hy_, zt)); il.anc['helice'] = [hx_, hy_, zt]
    celula(il, .9, -1.3, z0 + 3.25, 3.75, 60, -4)
    titanossauro(il, z0); araucaria(il, -.4, 9.2, z0, 11.0, rn)
    microscopio(il, -9.8, -1.7, z0, -24)
    maracuja(il, -12.3, 3.4, z0, 5.4, 1.9, 14, 14, rn); bf = heliconia(il, -13.0, -2.3, z0, 5.6, rn, 6)
    beijaflor(il, tuple(float(q) for q in bf + [-.95, -.5, .30]), 1.28, -82); f = il.anc['flor']; mamangava(il, (f[0] + .9, f[1] - 1.5, f[2] - .2), .85)
    letras(il, v, l, z0); varal_pranchas(il, v, chao, rn); tecido(m, v, R, z0)
    for x, y, hh, L, n in ((-12.6, 6.6, 5.4, 3.0, 10), (-9.4, 9.4, 7.0, 3.4, 10), (8.8, 9.6, 7.2, 3.4, 10), (12.6, 6.4, 5.0, 2.9, 10), (-8.6, 1.9, 3.0, 2.3, 9)): xaxim(il, x, y, chao(x, y), hh, rn, L, n)
    for x, y, q, a in ((-6.4, -10.3, 2.5, .3), (-2.0, -4.9, 2.2, 3.0), (-5.6, -7.0, 2.6, .2), (6.7, -9.9, 1.2, 2.6), (12.2, -.9, 2.5, 3.0), (-12.2, -4.9, 2.4, .2)): baculo(il, x, y, chao(x, y), q, a, 27)
    for x, y, q, r_, t, a in ((-2.45, 3.0, 1.0, .46, 14, -40), (-2.0, 3.7, .7, .34, 20, 10), (-2.75, 2.45, .62, .30, 24, -80), (-1.85, 4.5, .9, .40, 16, 30), (-8.35, 3.35, .8, .38, 12, 200), (-8.0, 2.7, .55, .28, 20, 240), (-3.6, 1.55, .7, .34, 18, -60), (-4.2, 1.25, .5, .25, 22, -100), (-6.6, 1.35, .62, .30, 16, -110), (-7.1, 1.75, .85, .38, 10, -140)): cogumelo(il, x, y, z0, q * 1.2, r_ * 1.15, rn, t, a)
    for p, w in (((-2.0, 2.2, z0 + 1.0), 20), ((-3.9, .7, z0 + .9), 14), ((-7.0, .8, z0 + .9), 16)): il.luz(p, w, '#a8ff8f', .3)
    amonite(v, desl(6.9, .2, z0 + .62) @ rz(24) @ rx(74), 1.0, 2.8, '#e8c49a'); amonite(v, desl(11.0, -1.9, z0 + .06) @ rz(140), .62, 2.6, '#d9b48c')
    vitoria(il, 0, 9.4, -14.2, 1.95, rn, sapo=True); LI = [['#ffd3e4', '#ff9fc6'], ['#ffdcea', '#ffb0cf'], ['#ffe8f1', '#ffc6dc'], ['#fff6e0', '#ffe28a']]; LB = [['#fff6fb', '#ffffff'], ['#fff2f7', '#ffffff'], ['#fff8f0', '#ffffff'], ['#fff6e0', '#ffe28a']]
    vitoria(il, 1, 12.7, -12.3, 1.45, rn, flor=(-1.9, -1.0, LI)); vitoria(il, 2, 6.3, -15.4, 1.30, rn, flor=(-1.5, .6, LB))
    il.luz((9.0, -17.6, 3.6), 150, '#fff0dc', .5)
    for k in range(6): a = TAU * k / 6; borboleta(il, k, (1.4 + 8.6 * math.cos(a), -.8 + 3.9 * math.sin(a), 11.0 + 1.6 * math.sin(k * 2.1)), .82 + .22 * ((k * .618) % 1))
    il.anc['voo'] = [1.4, -.8, 11.0]
    for i in range(70):      # capim e florzinhas, na beira
        a = rn.uniform(0, TAU); q = rn.uniform(11.2, 13.6); x, y = q * math.cos(a), q * .92 * math.sin(a); z = R.chao(x, y)
        if z < .7 or math.hypot((x + 4.2) / 2.0, (y + 11) / 3.0) < 1 or (-2.6 < x < 6.2 and y < -8): continue
        moita(v, x, y, z, rn.uniform(.3, .5), VS, rn, 10, .66)
        for _ in range(int(rn.integers(0, 4))): b = rn.uniform(0, TAU); flor(v, (x + .4 * math.cos(b), y + .4 * math.sin(b), z + rn.uniform(.4, .66)), .17, [CIT, BR, ROS, COR][int(rn.integers(4))], None, rn)
    for i in range(16): a = rn.uniform(0, TAU); x, y = rn.uniform(13.2, 15.0) * math.cos(a), rn.uniform(12.0, 13.6) * math.sin(a); (pedra(v, x, y, -.1, rn.uniform(.3, .75), mis('#5f7f9f', '#c9d6e4', rn.random()), 700 + i % 4, .65, 1) if math.hypot(x + 4.4, y + 13) > 4 and math.hypot(x - 9, y + 14) > 5 else None)
    il.anc['rotulo'] = [-1, 4, 19.5]; il.h = h
    cais(il, -4.3, -11.9, 5.0, -8, '#d9b183', 2.3, .8)
    il.luz((-9, -26, 16), 2000, '#ffe0c2', 3, alvo=(-3, 0, 3), ang=54); il.luz((12, -25, 15), 1300, '#ffe6d4', 2.4, alvo=(6, -1, 5), ang=48)
    return il
