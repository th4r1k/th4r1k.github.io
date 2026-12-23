"""Biblioteca: um portal aceso com oito estantes em meia-lua, um livro aberto do tamanho de uma praça e a luminária que o ilumina.
A terceira prateleira traz os livros de verdade, com título e cores, lidos de biblioteca/acervo.json."""
from papel import *
from papel import FOLHAS
from onde import SITE
import json
AC = json.load(open(SITE + 'biblioteca/acervo.json', encoding='utf8'))
VE, VF, OU, CR, MD, ME, VM, TI = '#1f5c46', '#12382b', '#e3b04b', '#f8f0dc', '#a5713f', '#5a3524', '#c8302a', '#1c1a2a'
CX, YP, RI, RO = 2.3, 3.0, 8.1, 9.75      # meio e plano do portal, frente dos livros e lado de fora
AA = 28.                                  # a parede vai de 28 a 152 graus: um arco raso, para todas as estantes olharem para quem chega
CY = YP + 1.0 - RI * math.sin(math.radians(AA)); LP = RI * math.cos(math.radians(AA))   # centro do arco e meia largura do salão
NB = len(AC['estantes'])


def anel(r0, r1, a0, a1, n=48):
    """setor de anel, em graus, em volta do centro da meia-lua"""
    a = np.radians(np.linspace(a0, a1, n)); return Polygon(np.r_[np.c_[CX + r1 * np.cos(a), CY + r1 * np.sin(a)], np.c_[CX + r0 * np.cos(a), CY + r0 * np.sin(a)][::-1]])


def polar(r, a, z=0.): return CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a)), z
def dentro(r, a, z): return desl(*polar(r, a, z)) @ rz(a - 90)          # peça encostada na parede, de frente para o salão: -y local olha para o centro


def curva_(m, r, z0, z1, a0, a1, c, n=48, fora=False):
    """parede em arco; fora: de costas para o salão"""
    a = np.radians(np.linspace(a0, a1, n + 1)); q = np.c_[CX + r * np.cos(a), CY + r * np.sin(a)]; V = np.vstack([np.c_[q, np.full(n + 1, z0)], np.c_[q, np.full(n + 1, z1)]])
    F = [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)]; m.add(V, F if fora else [f[::-1] for f in F], c)


def carimbo(m, g, T, c, off=.008, K=0, B=0.):
    """desenho impresso: só a face da frente"""
    for p in polis(g):
        an, pts, tr = tria(p)
        if len(tr): m.add(np.c_[pts, np.full(len(pts), off)], [tuple(t) for t in tr], c, K, T, B)


def atras(r, folga=0., n=60):
    """contorno do salão: o arco do fundo, fechado na frente"""
    a = np.radians(np.linspace(AA, 180 - AA, n)); x = r * math.cos(math.radians(AA)); return Polygon([(CX + r * math.cos(t), CY + r * math.sin(t)) for t in a] + [(CX - x, YP - folga), (CX + x, YP - folga)])


def lombada(m, T, w, h, d, c, faixas=0, cf=OU, rn=None):
    """livro em pé: lombada levemente redonda, miolo claro em cima"""
    folha(m, Polygon([(-w / 2, d), (-w / 2, .07), (-w * .27, 0), (w * .27, 0), (w / 2, .07), (w / 2, d)]), 0, h, '#efe3c8', c, False, T)
    for q in {1: (.8,), 2: (.14, .84), 3: (.12, .2, .86), 4: (.1, .16, .8, .86)}.get(faixas, ()): carimbo(m, ret(w * .54, .05, 0, h * q), T @ rx(90), cf, .008)


def deitado(il, m, w, d, h, c, T, cf=OU, titulo=None, ct=CR, corpo=.5, fonte='piazzolla-900'):
    """livro deitado e simples, com a lombada para -y; com título, usa o livro completo da oficina"""
    if titulo: b = texto(titulo, fonte, corpo, 2).bounds; return livro(il, m, w, d, h, c, titulo, fonte, corpo * min(1, (w - 1.5) / (b[2] - b[0])), ct, T, 1)
    e = .09
    for z in (0, h - e): folha(m, ret(w, d, 0, .03, .05), z, e, c, mis(c, '#ffffff', .2), True, T)
    parede(m, ret(w - .16, d - .14, 0, .04), e, h - e, '#f1e6cd', T, FOLHAS); n = 6; V = []
    for x in (-w / 2, w / 2):
        for i in range(n + 1): a = math.pi * i / n; V.append((x, -d / 2 + .04 - .2 * math.sin(a), h / 2 - h / 2 * math.cos(a)))
    m.add(V, [(i, i + n + 1, i + n + 2, i + 1) for i in range(n)], c, 0, T); m.add(V, [tuple(range(n + 1)), tuple(range(2 * n + 1, n, -1))], mis(c, '#000000', .1), 0, T)
    for s in (-1, 1): m.add([(x + s * (w / 2 - .26), y - .012 * math.sin(math.pi * i / n), z) for x in (-.05, .05) for i, (_, y, z) in enumerate(V[:n + 1])], [(i, i + n + 1, i + n + 2, i + 1) for i in range(n)], cf, 0, T)


def aberto(m, T, w, d, capa, cs='#6b6478', linhas=4):
    """livrinho aberto"""
    for s in (-1, 1):
        Q = T @ ry(-s * 9); folha(m, ret(w, d, s * w / 2, 0), 0, .03, capa, capa, True, Q); folha(m, ret(w * .92, d * .92, s * w * .48, 0), .03, .05, '#fff9ea', '#f1e6cd', False, Q); [carimbo(m, g, Q, '#fffdf4', .084) for g in quadros(ret(w * .9, d * .9, s * w * .48, 0), .15)]
        for i in range(linhas): folha(m, ret(w * (.7 if i < linhas - 1 else .4), d * .05, s * w * .48, d * (.3 - .6 * i / max(1, linhas - 1))), .09, .006, cs, cs, False, Q)


def abajur(il, v, l, T, k=1., w=15):
    """luminária de mesa de leitura, a de cúpula verde"""
    torno(v, [(0, 0), (.3 * k, 0), (.3 * k, .05 * k), (.06 * k, .1 * k), (.035 * k, .16 * k), (.035 * k, .72 * k), (0, .74 * k)], 12, OU, T)
    n = 7; V = []
    for x in (-.42 * k, .42 * k):
        for i in range(n + 1): a = math.pi * (.02 + .96 * i / n); V.append((x, -.2 * k * math.cos(a), .72 * k + .17 * k * math.sin(a)))
    l.add(V, [(i + n + 1, i + n + 2, i + 1, i) for i in range(n)], '#1f8f55', LUZ, T, .62); l.add(V, [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)], '#fff3cf', LUZ, T, 2.6)
    for s in (0, n + 1): q = list(range(s, s + n + 1)); l.add(V, [tuple(q if s else q[::-1]), tuple(q[::-1] if s else q)], '#1f8f55', LUZ, T, .55)
    cil(l, *[aplica(T, [(x, -.2 * k, .715 * k)])[0] for x in (-.40 * k, .40 * k)], .034 * k, '#ffe9b8', 6, K=LUZ, B=3.)
    if w: il.luz(aplica(T, [(0, 0, .6 * k)])[0], w, '#ffd9a0', .12 * k)


def faz():
    il = Ilha('biblioteca', -8); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(7)
    h0 = ilha_h(29, 14.8, 1.3, .92); rd = Ruido(41)

    def h(x, y):      # a ilha avança na frente, à esquerda, para o livro aberto caber inteiro
        x = np.asarray(x, float); y = np.asarray(y, float); d = 6.9 + .55 * rd.fbm(x * .22, y * .22, 3) - np.hypot(x + 8.7, (y + 5.0) / .95); return np.maximum(h0(x, y), np.where(d < 0, d * .62, np.minimum(d / 1.1, 1.) * 1.25 + np.clip(d - 1.1, 0, None) * .012))
    niv = RASO + [.22, .74, 1.25]; R = Relevo(h, 24, niv, 300)
    R.faz(m, lambda i, z: seca(i) if i < 3 else ['#f3dfb4', '#7fcfa2', '#3f9d6e'][i - 3], mv=v, bordas=lambda i, z: '#fdf6e6' if i > 2 else mis(seca(i), '#ffffff', .6), grade=1.15)
    z0 = 1.25; zf = z0 + .42                                       # gramado e piso do salão
    # ---------------------------------------- base e escadaria
    for k, (r, q) in enumerate(((RO + 1.0, 3.3), (RO + .6, 2.8))):
        lx_ = LP + 2.15 - k * .35; g = unary_union([atras(r, .9).buffer(.01), Polygon([(CX + lx_ * math.cos(t), YP - .85 - q * math.sin(t)) for t in np.linspace(0, math.pi, 40)]).buffer(0), sbox(CX - lx_, YP - 1.2, CX + lx_, YP + 1.2)]); folha(m, limpa(g, .01), z0 + .21 * k, .21, ['#e9d8b8', '#f6ead0'][k], '#fffaf0', False)
    piso = atras(RI + .95, .6); yt = YP + 1.7
    for k, (r, c) in enumerate(((RI + 1., '#b98455'), (5.7, OU), (5.5, '#7d2430'), (4.4, OU), (4.24, '#24634c'), (1.7, OU), (1.56, '#7d2430'))):
        g = piso if k == 0 else affinity.scale(circ(r, 56, CX, yt), 1, .62).intersection(piso.buffer(-.05)); ab = [5.7, 5.5, 4.4, 4.24, 1.7, 1.56]
        if k < 6: g = g.difference(affinity.scale(circ(ab[k], 56, CX, yt), 1, .62))
        for p in polis(g):
            for q in quadros(p, 1.1): an, pts, tr = tria(q); m.add(np.c_[pts, np.full(len(pts), zf + .02)], [tuple(a) for a in tr], c)
    # ---------------------------------------- estantes: quatro prateleiras, oito vãos
    HP = [1.50, 1.36, 1.30, 1.20]; zp = [zf + .30]
    for q in HP: zp.append(zp[-1] + q + .1)
    zt = zp[-1]; zs_ = [zf]
    for a_, b_ in zip(zp[:-1], zp[1:]): zs_ += [a_ + .05, (a_ + b_) / 2, b_ - .16]
    for a_, b_ in zip(zs_, zs_[1:] + [zt + .9]): curva_(v, RI + .92, a_, b_, AA, 180 - AA, ME, 48)
    for k, z in enumerate(zp): folha(v, anel(RI - .06, RI + .92, AA, 180 - AA, 49), z - .1, .1, MD, mis(MD, '#ffffff', .35))
    curva_(v, RI - .03, zf, zp[0] - .1, AA, 180 - AA, mis(MD, '#000000', .25), 48); da = (180 - 2 * AA) / NB; A9 = 180 - AA
    for k in range(NB + 1):
        a = A9 - k * da; H = zt - zf - .1; [parede(v, ret(.2, 1.0, 0, .45), H * i / 13, H * (i + 1) / 13, CR, dentro(RI - .1, a, zf)) for i in range(13)]; folha(v, ret(.34, .16, 0, 0, .03), zt - zf - .24, .14, OU, OU, True, dentro(RI - .1, a, zf))
        if 0 < k < NB: q = polar(RI - .42, a, zt - .62); esfera(l, q, .13, '#ffd9a0', 10, LUZ, B=5.); cil(v, polar(RI - .1, a, zt - .8), polar(RI - .42, a, zt - .76), .03, OU, 5); il.luz(polar(RI - .62, a, zt - .75), 13, '#ffc98a', .13)
    reais = {e['id']: [x for x in AC['livros'] if x['estante'] == e['id']] for e in AC['estantes']}

    def enche(b, k, c, z, H):
        """enche um vão de uma prateleira com livros na cor da estante"""
        a1 = A9 - b * da; a0 = a1 - da; g_ = math.degrees(.15 / RI); a = a1 - g_; fim = a0 + g_; r0 = RI + .04
        while True:
            livre = math.radians(a - fim) * RI
            if livre < .13: break
            t = rn.random(); w = min(livre, rn.uniform(.15, .36)); hh = H * rn.uniform(.68, .95); base = cor(c); cc = mis(base, '#ffffff', round(rn.uniform(0, .42) * 7) / 7) if t < .45 else mis(base, '#0d0a1a', round(rn.uniform(0, .5) * 6) / 6) if t < .84 else [cor(CR), cor(OU), mis(base, '#f8f0dc', .6)][int(rn.integers(3))]
            if t > .93 and livre > .95:      # pilha deitada
                L = rn.uniform(.62, .85); am = a - math.degrees(L / 2 / RI); q = 0.
                for _ in range(int(rn.integers(2, 5))): e = rn.uniform(.14, .24); caixa(v, 0, .34, q, L * rn.uniform(.82, 1), .62, e, mis(base, '#ffffff' if rn.random() < .5 else '#0d0a1a', round(rn.uniform(.05, .45) * 6) / 6), dentro(r0, am, z), rn.uniform(-5, 5)); q += e
                a -= math.degrees((L + .05) / RI); continue
            if t < .05 and livre > .7: a -= math.degrees(rn.uniform(.1, .2) / RI); w = min(w, .24); T = dentro(r0 + rn.uniform(0, .1), a - math.degrees((w / 2 + hh * .12) / RI), z) @ desl(w / 2, 0, 0) @ ry(-8) @ desl(-w / 2, 0, 0); lombada(v, T, w, hh * .97, .66, cc, int(rn.integers(0, 4))); a -= math.degrees((w + hh * .13) / RI); continue
            lombada(v, dentro(r0 + rn.uniform(0, .13), a - math.degrees(w / 2 / RI), z), w - .012, hh, .66, cc, int(rn.integers(0, 5)) if w > .18 else 0, OU if t < .8 else VF); a -= math.degrees(w / RI)

    def titulo(T, x, w, H):
        """o nome do livro na lombada, de cima para baixo, como manda a norma brasileira"""
        g = texto(x['nome'], 'np', .5, 1).simplify(.006); b = g.bounds; e = min(w * .56 / max(.36, b[3] - b[1]), H * .72 / (b[2] - b[0])); g = affinity.rotate(affinity.scale(g, e, e, origin=(0, 0)), -90, origin=(0, 0)); b = g.bounds
        carimbo(v, affinity.translate(g, -(b[0] + b[2]) / 2, H * .5 - (b[1] + b[3]) / 2), T @ rx(90), x['tinta'], .012)
    for b, e in enumerate(AC['estantes']):
        for k in range(4):
            if k != 2: enche(b, k, e['cor'], zp[k], HP[k]); continue
            L = reais[e['id']]; vao = math.radians(da) * RI - .32; w = min(.40, vao / len(L)); H = HP[k]; a = A9 - b * da - math.degrees(.16 / RI)
            for j, x in enumerate(L):
                q = H * (.80 + .15 * ((j * .618 + b * .37) % 1)); T = dentro(RI, a - math.degrees(w / 2 / RI), zp[k]); lombada(v, T, w - .012, q, .7, x['cor']); titulo(T, x, w, q)
                for f in (.05, .92): carimbo(v, ret(w * .62, .05, 0, q * f), T @ rx(90), x['faixa'], .008)
                a -= math.degrees(w / RI)
            sobra = vao - w * len(L)
            if sobra > .5: am = a - math.degrees(sobra / 2 / RI); T = dentro(RI + .32, am, zp[k]); (esfera(v, aplica(T, [(0, 0, .52)])[0], .3, '#5ba3e6', 14), torno(v, [(0, 0), (.2, 0), (.2, .05), (.04, .12), (.04, .24)], 10, OU, T)) if b % 2 else (torno(v, [(0, 0), (.17, 0), (.23, .34), (0, .34)], 12, '#c8643a', T), moita(v, *aplica(T, [(0, 0, .3)])[0], .2, ['#3aa57a', '#7cc79a', '#2f8f6b'], rn, 16, .62))
    # friso com o nome de cada estante
    for r, z, q, c in ((RI - .22, zt, .16, VE), (RI - .28, zt + .16, .07, OU), (RI - .16, zt + .78, .12, VE)): folha(v, anel(r, RI + .92, AA, 180 - AA, 49), z, q, c, c)
    for b, e in enumerate(AC['estantes']):
        a = A9 - (b + .5) * da; T = dentro(RI - .2, a, zt + .5) @ rx(90 - 8); folha(v, ret(1.98, .56, 0, 0, .06), 0, .07, e['cor'], CR, False, T); g = texto(e['curto'], 'jost-700', .47, 2); q = g.bounds; f = min(1, 1.8 / (q[2] - q[0])); carimbo(l, affinity.scale(g, f, f, origin=(0, 0)), T, '#fff3d8', .078, LUZ, 1.5)
    # ---------------------------------------- fora: oito livros gigantes fazem a parede
    for b, e in enumerate(AC['estantes']):
        a = A9 - (b + .5) * da; w = 2 * RO * math.sin(math.radians(da / 2)) * 1.0; H = zt + 1.0 - z0 + [.5, .1, .7, .3, .8, .2, .6, .35][b]; T = desl(*polar(RI + .93, a, z0 + .3)) @ rz(a + 90); d = RO - RI - .93; n = 8
        # lombada redonda virada para fora (-y local)
        P = [(w / 2 * math.cos(t), -d - .30 * math.sin(t) ** .8) for t in np.linspace(math.pi, 0, n + 1)]; g = Polygon(P + [(w / 2 - .02, 0), (-w / 2 + .02, 0)]).buffer(0); parede(m, g, 0, H, e['cor'], T); [carimbo(v, q, T, mis(e['cor'], '#ffffff', .2), H) for q in quadros(g, .6)]; [carimbo(v, q, T, '#f3e8d0', H + .012) for q in quadros(g.buffer(-.17), .6)]
        yb = lambda x: -d - .30 * math.sin(math.acos(max(-1, min(1, x / (w / 2))))) ** .8

        def grava(g, c, off=.03):
            for p in polis(g.segmentize(.3)):
                an, pts, tr = tria(p)
                if len(tr): v.add(np.c_[pts[:, 0], [yb(x) - off for x in pts[:, 0]], pts[:, 1]], [tuple(t) for t in tr], c, 0, T)
        t = affinity.rotate(texto(e['curto'], 'piazzolla-900', 1.85, 3), -90, origin=(0, 0)); q = t.bounds; f = min(1, (H - 2.2) / (q[3] - q[1])); t = affinity.translate(affinity.scale(t, f, f, origin=(0, 0)), 0, H * .5); grava(t, CR if e['tinta'] == '#ffffff' else TI)
        for z in (.45, .7, H - .85, H - .6): grava(ret(w * .93, .1, 0, z), OU)
        il.luz(aplica(T, [(0, -d - 3.4, 1.0)])[0], 50, '#ffdcae', .4)
    # ---------------------------------------- cúpula sanfonada, que acende como lanterna
    zd = zt + .9; HD = 3.55; yo = YP + .95; cu = il.m('cupula', 'vert', vaza=True); n = 56; nv = 9; V, F, C = [], [], []
    for i in range(nv + 1):
        t = math.pi / 2 * i / nv
        for j in range(n + 1):
            x, y, _ = polar(RI + .12, AA + (180 - 2 * AA) * j / n); k = math.cos(t) * (1 - (.05 if j % 2 else 0)); V.append((CX + (x - CX) * k, yo + (y - yo) * k, zd + HD * math.sin(t)))
    for i in range(nv):
        for j in range(n): q = i * (n + 1) + j; F.append((q, q + 1, q + n + 2, q + n + 1)); C.append(cor('#fff0cf' if j % 2 else '#ffdf9e'))
    cu.add(V, F, C); cu.add(np.array(V) - [0, .04, .05], [f[::-1] for f in F], C); folha(v, anel(RI - .1, RO - .2, AA, 180 - AA, 49), zd - .05, .1, OU, OU)
    # ---------------------------------------- portal: colunas de livros empilhados e o arco com o letreiro
    yp = YP - .35; pr = 1.25; cols = [e['cor'] for e in AC['estantes']]
    for s in (-1, 1):
        z = zf; k = 0
        while z < zd - .3:
            e = min(rn.uniform(.62, .84), zd - z); e = zd - z if zd - z - e < .45 else e; c = cols[(k * 3 + (0 if s < 0 else 4)) % 8]; deitado(il, v, 1.72, 1.36, e, c, desl(CX + s * (LP + .60), yp + .62, z) @ rz(rn.uniform(-6, 6)), [OU, CR, VF][k % 3]); z += e; k += 1
        folha(v, ret(1.95, 1.6, CX + s * (LP + .60), yp + .62, .08), zd - .02, .16, CR, OU)
    A0, B0, A1, B1 = LP - .04, HD + .12, LP + 1.30, HD + 1.42
    meia = lambda a, b, n=72: Polygon([(CX + a * math.cos(t), b * math.sin(t)) for t in np.linspace(0, math.pi, n)]); arco = meia(A1, B1).difference(meia(A0, B0).buffer(1e-6)); arco = arco.intersection(sbox(-50, 0, 50, 50)); Tp = desl(0, yp, zd + .14) @ rx(90)
    folha(m, arco, -pr, pr, VE, mis(VE, '#ffffff', .12), True, Tp)
    for a, b, e in ((A0 + .11, B0 + .11, .11), (A1, B1, .13)): folha(v, meia(a, b).difference(meia(a - e, b - e)).intersection(sbox(-50, 0, 50, 50)), 0, .1, OU, '#f6d487', False, Tp)
    am, bm = (A0 + A1) / 2, (B0 + B1) / 2 + .02; ts = np.linspace(math.radians(165), math.radians(15), 600); P = np.c_[am * np.cos(ts), bm * np.sin(ts)]; ac = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    s_ = 'BIBLIOTECA'; f, gs, cm, upm = _fonte_('diplomata'); hc = 1.22; av = [gs[cm[ord(c)]].width * hc / upm for c in s_]; esp = .20; tot = sum(av) + esp * (len(s_) - 1); x = (ac[-1] - tot) / 2
    for c, w in zip(s_, av):
        q = np.interp(x + w / 2, ac, np.arange(len(ac))); i = int(q); p = P[i]; nrm = np.array([p[0] / am ** 2, p[1] / bm ** 2]); g = math.degrees(math.atan2(nrm[1], nrm[0])) - 90; x += w + esp
        folha(l, affinity.translate(affinity.rotate(texto(c, 'diplomata', hc, 4), g, origin=(0, 0)), CX + p[0], p[1]), .02, .14, '#ffd98c', '#ffedc0', False, Tp, LUZ, 2.5)
    for a in (160, 128, 97, 66, 34): t = math.radians(a); il.luz((CX + am * math.cos(t), yp - 1.5, zd + .14 + bm * math.sin(t)), 26, '#ffd08a', .3)
    ztopo = zd + .14 + B1
    # ---------------------------------------- lustre de argola e luz do salão
    zl = zd + 1.75; yl = YP + 2.5; q = [(CX + 2.3 * math.cos(TAU * i / 40), yl + 1.05 * math.sin(TAU * i / 40), zl) for i in range(40)]; tubo(v, q, .07, OU, 6, fechado=True)
    for i in range(0, 40, 4): esfera(l, (q[i][0], q[i][1], zl + .24), .17, '#ffe2ae', 10, LUZ, B=5.5); cil(v, q[i], (CX, yl - .3, zd + HD - .35), .014, OU, 4, tampa=False)
    for x, y, z, w in ((-2.6, 1.7, zl - .4, 120), (2.6, 1.7, zl - .4, 120), (0, 2.8, zl - .6, 120), (0, 1.2, zl + .5, 80), (-4.6, 1.3, zf + 2.6, 62), (4.6, 1.3, zf + 2.6, 62), (-1.8, 2.7, zf + 2.4, 50), (1.8, 2.7, zf + 2.4, 50)): il.luz((CX + x, YP + y, z), w, '#ffcf92', .5)
    # ---------------------------------------- mesa de leitura e leitores
    mx, my, zm = CX, YP + 1.75, zf + 1.05; tampo = affinity.scale(circ(1, 40), 2.7, .92, origin=(0, 0)); folha(v, affinity.translate(tampo, mx, my), zm, .13, '#8f5a34', '#c98f5c')
    for x, y in ((-1.8, -.42), (1.8, -.42), (-1.8, .42), (1.8, .42)): cil(v, (mx + x, my + y, zf), (mx + x * .96, my + y * .96, zm), .09, '#6d4126', 7)
    for i, x in enumerate((-1.5, 0, 1.5)): abajur(il, v, l, desl(mx + x, my + .1, zm + .13), 1.1, 16)
    for x, y, g, c in ((-.75, -.5, 6, '#cf3f1d'), (.72, -.5, -8, '#2264cf'), (2.0, -.2, 14, '#8a4fc4'), (-2.05, -.18, -14, '#0b7a72')): aberto(v, desl(mx + x, my + y, zm + .15) @ rz(g), .3, .42, c, linhas=3)
    for x, y, g, c, c2 in ((-.8, -1.5, 0, '#ffffff', '#cfd9ee'), (.85, -1.55, 8, '#ffd23c', '#f3a93a'), (2.9, -.95, 40, '#ff9bb0', '#e66f8d')):
        cil(v, (mx + x, my + y, zf), (mx + x, my + y, zf + .62), .06, '#6d4126', 6); torno(v, [(0, .6), (.36, .6), (.36, .7), (0, .7)], 14, '#c98f5c', desl(mx + x, my + y, zf)); tsuru(v, desl(mx + x, my + y, zf + .92) @ rz(g) @ esc(.62), c, c2, .5)
    # escada de rodinhas, que corre pelo trilho
    e_ = il.peca('escada', polar(0, 0, zf), fixa=1); a = 64; tubo(v, [polar(RI - .3, t, zt - .1) for t in np.linspace(AA + 1, 179 - AA, 40)], .035, OU, 5); wd = 2.6
    for s in (-1, 1): p0, p1 = polar(RI - 1.35, a + s * wd * 1.15, zf + .08), polar(RI - .32, a + s * wd, zt + .1); vara(e_, p0, p1, .055, '#d9a15e', 6, .1, .1); esfera(e_, polar(RI - 1.35, a + s * wd * 1.15, zf + .1), .1, '#2b2f3a', 8)
    for i in range(11): q = (i + .7) / 11.2; r = RI - 1.35 + 1.03 * q; z = zf + .08 + (zt + .02 - zf) * q; cil(e_, polar(r, a - wd * (1.15 - .15 * q), z), polar(r, a + wd * (1.15 - .15 * q), z), .038, '#f0c48a', 6)
    # ---------------------------------------- coruja no alto do arco
    ox, oy, oz = CX, yp + .55, ztopo - .04
    for k, (w, d, e, c, g) in enumerate(((2.0, 1.4, .34, '#c43a70', 4), (1.75, 1.25, .3, OU, -7))): deitado(il, v, w, d, e, c, desl(ox, oy, oz) @ rz(g), CR); oz += e
    To = desl(ox, oy, oz); BC, BE = '#7a5236', '#f3dcb4'
    torno(v, [(0, 0), (.42, 0), (.60, .22), (.66, .6), (.60, 1.0), (.46, 1.24), (0, 1.3)], 22, BC, To @ esc(1, .86, 1))
    for i in range(4):   # peito em escamas de papel
        for j in range(4 - (i % 2)): x = (j - (3 - (i % 2)) / 2) * .23; z = .92 - i * .21; r = np.interp(z, [0, .22, .6, 1.0, 1.24], [.42, .6, .66, .6, .46]); y = -.86 * math.sqrt(max(.01, r * r - x * x)); folha(v, circ(.14, 12), 0, .03, BE if (i + j) % 2 else '#e7c48d', '#fff6e2', False, To @ em_pe(x, y - .02 - .01 * (3 - i), z, math.degrees(math.atan2(x, -y / .86)), -6))
    for s in (-1, 1): folha(v, Polygon([(0, .1), (.17, .0), (.24, -.45), (.1, -.86), (-.06, -.5)]).buffer(.03), -.03, .06, mis(BC, '#000000', .22), BE, True, To @ desl(s * .62, -.05, 1.02) @ rz(90 * s + s * 12) @ rx(90)); [cil(v, aplica(To, [(s * .22 + d_, -.5, .03)])[0], aplica(To, [(s * .22 + d_ * 1.6, -.68, .03)])[0], .035, OU, 5) for d_ in (-.08, 0, .08)]
    co = il.peca('coruja', (ox, oy, oz + 1.2)); Tc = To @ desl(0, 0, 1.2)
    torno(co, [(0, -.1), (.42, -.06), (.55, .16), (.52, .42), (.34, .62), (0, .68)], 22, BC, Tc @ esc(1.08, .9, 1))
    for s in (-1, 1):
        folha(co, Polygon([(0, 0), (.3, .02), (.24, .42)]), -.04, .08, mis(BC, '#000000', .22), BE, True, Tc @ desl(s * .20 if s > 0 else -.20, -.12, .46) @ (I4() if s > 0 else esc(-1, 1, 1)) @ rx(90)); E = Tc @ em_pe(s * .235, -.47, .25, s * 14, -4)
        folha(co, estrela(14, .29, .24), 0, .03, BE, '#fffaf0', False, E); folha(co, circ(.185, 20), .03, .02, '#ffd24a', '#ffd24a', False, E, LUZ, 1.7); folha(co, circ(.085, 14), .052, .012, '#14101c', '#14101c', False, E)
    co.add([(-.07, -.50, .16), (.07, -.50, .16), (0, -.66, .02), (0, -.5, .22)], [(0, 2, 3), (3, 2, 1), (1, 2, 0)], '#f2a93a', 0, Tc); il.luz((ox, oy - 2.2, oz + 1.1), 34, '#ffe0b0', .4)
    # ---------------------------------------- o livro aberto do tamanho de uma praça
    bx, by, gb = -8.5, -5.2, 13; Tb = desl(bx, by, z0) @ rz(gb); PX, PZ = [0, .22, .6, 1.2, 2.0, 2.9, 3.7, 4.15], [.46, .74, .96, 1.04, .99, .86, .73, .66]; D = 5.5
    folha(m, ret(8.9, D + .5, 0, 0, .15), .02, .2, '#8c2430', '#d98a7a', False, Tb); folha(v, ret(8.5, D + .1, 0, 0), .22, .05, '#f3e4c4', OU, False, Tb); alt = lambda x: float(np.interp(abs(x), PX, PZ))
    xs = [s * x for s in (-1, 1) for x in PX]; xs = sorted(set(xs)); ny = 6
    for i in range(len(xs) - 1):
        for j in range(ny): y0, y1 = -D / 2 + D * j / ny, -D / 2 + D * (j + 1) / ny; m.add([(xs[i], y0, alt(xs[i])), (xs[i + 1], y0, alt(xs[i + 1])), (xs[i + 1], y1, alt(xs[i + 1])), (xs[i], y1, alt(xs[i]))], [(0, 1, 2, 3)], '#fff8e8', 0, Tb)
        for y, o in ((-D / 2, 1), (D / 2, -1)): v.add([(xs[i], y, .25), (xs[i + 1], y, .25), (xs[i + 1], y, alt(xs[i + 1])), (xs[i], y, alt(xs[i]))], [(0, 1, 2, 3)[::o]], '#f1e4c8', FOLHAS, Tb)
    for s in (-1, 1): v.add([(s * 4.15, -D / 2, .25), (s * 4.15, D / 2, .25), (s * 4.15, D / 2, .66), (s * 4.15, -D / 2, .66)], [(0, 1, 2, 3)[::s]], '#f1e4c8', FOLHAS, Tb)

    def imprime(g, c, off=.012, mm=v, T=Tb, z=alt):
        for a_, b_ in zip(xs[:-1], xs[1:]):
            for p in polis(g.intersection(sbox(a_, -9, b_, 9))):
                an, pts, tr = tria(p)
                if len(tr): mm.add(np.c_[pts, [z(x) + off for x in pts[:, 0]]], [tuple(t) for t in tr], c, 0, T)
    r2 = np.random.default_rng(3); TT = '#4b4460'

    def linhas(x0, x1, y0, n, passo=.27, fim=.55):
        L = []
        for i in range(n):
            x = x0; lim_ = x1 if i < n - 1 else x0 + (x1 - x0) * fim
            while x < lim_ - .12: w = min(lim_ - x, r2.uniform(.16, .62)); L.append(sbox(x, y0 - i * passo, x + w, y0 - i * passo + .105)); x += w + .10
        return unary_union(L)
    imprime(unary_union([affinity.translate(texto('Era uma vez', 'piazzolla-900', .66, 3), -2.15, 2.12), sbox(-3.75, 1.62, -.55, 1.66)]), '#8c2430')
    imprime(affinity.translate(texto('T', 'piazzolla-900', 1.05, 3), -3.42, 1.05), '#2264cf'); imprime(unary_union([linhas(-2.95, -.55, 1.24, 3, fim=1), linhas(-3.75, -.55, .43, 5), linhas(-3.75, -.55, -1.1, 6, fim=.4)]), TT)
    imprime(ret(3.1, 2.35, 2.2, 1.18, .1), '#bfe0f2'); imprime(unary_union([circ(.42, 26, 3.05, 1.72)]), '#ffcf5a', .02)      # a gravura: um barco de papel e o farol
    imprime(unary_union([Polygon([(.65, .02), (3.75, .02), (3.75, .55), (3.2, .47), (2.6, .57), (2.0, .47), (1.3, .57), (.65, .47)])]), '#2f6fb0', .018); imprime(Polygon([(1.5, .66), (2.8, .66), (2.5, .36), (1.8, .36)]), '#ffffff', .026); imprime(Polygon([(1.78, .72), (2.52, .72), (2.15, 1.42)]), '#f2efe9', .026); imprime(Polygon([(2.15, .72), (2.52, .72), (2.15, 1.42)]), '#d5dbe8', .03)
    imprime(unary_union([linhas(.55, 3.75, -.42, 4), linhas(.55, 3.75, -1.72, 4, fim=.7)]), TT); imprime(unary_union([texto_(str(q), x) for q, x in ((48, -2.15), (49, 2.15))]), '#8c2430')
    # folha solta, que a brisa levanta
    fp = il.peca('folha', tuple(aplica(Tb, [(0, 0, alt(0))])[0]), giro=gb); inc = 30
    xf = np.array([0, .12, .3, .6, 1.0, 1.5, 2.1, 2.8, 3.5, 4.05]); nf = len(xf) - 1; pf = np.c_[xf, [alt(x) + .035 for x in xf]] - [0, alt(0)]; ci, si = math.cos(math.radians(inc)), math.sin(math.radians(inc)); pf = np.c_[pf[:, 0] * ci - pf[:, 1] * si, pf[:, 0] * si + pf[:, 1] * ci + alt(0)]      # em repouso acompanha a página; a luz é calculada com ela levantada
    tg = np.gradient(pf, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; Vf = np.array([(x, y, z) for x, z in pf for y in (-D / 2 + .06, D / 2 - .06)]); Nf = np.repeat(np.c_[-tg[:, 1], np.zeros(nf + 1), tg[:, 0]], 2, 0)
    Ff = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(nf)]; fp.add(Vf + Nf * .01, Ff, '#fff8e8', 0, Tb); fp.add(Vf - Nf * .01, [f[::-1] for f in Ff], '#fff8e8', 0, Tb); il.anc['inc'] = inc

    def na_folha(g, c, lado):
        """imprime na folha solta: lado 1 é a frente (página da direita), -1 o verso"""
        for i in range(nf):
            for p in polis(g.intersection(sbox(xf[i], -9, xf[i + 1], 9))):
                an, pts, tr = tria(p)
                if not len(tr): continue
                f_ = ((pts[:, 0] - xf[i]) / (xf[i + 1] - xf[i]))[:, None]; q = (Vf[2 * i] + Nf[2 * i] * .022 * lado)[None] * (1 - f_) + (Vf[2 * i + 2] + Nf[2 * i + 2] * .022 * lado)[None] * f_; q[:, 1] = pts[:, 1]; fp.add(q, [tuple(t if lado > 0 else t[::-1]) for t in tr], c, 0, Tb)
    na_folha(linhas(.55, 3.7, 2.1, 7), TT, 1); na_folha(linhas(.55, 3.7, .05, 8, fim=.5), TT, 1); na_folha(affinity.scale(linhas(-3.7, -.55, 2.1, 8), -1, 1, origin=(0, 0)), TT, -1); na_folha(affinity.scale(linhas(-3.7, -.55, -.3, 7, fim=.6), -1, 1, origin=(0, 0)), TT, -1)
    # fita marca-página, que sai da dobra e cai na areia
    P = suave([tuple(aplica(Tb, [q])[0]) for q in ((.06, -1.2, .62), (.07, -2.4, .62), (.10, -2.84, .50), (.16, -3.10, .16), (.34, -3.45, .035), (.72, -4.0, .03), (1.22, -4.5, .03))], 34); q0 = aplica(rz(gb), [(.17, 0, 0)])[0]; tiras(v, [np.array(p) - q0 + [0, 0, .03] for p in P], [np.array(p) + q0 + [0, 0, .03] for p in P], OU, .03)
    # ---------------------------------------- a luminária gigante de cúpula verde
    lx, ly, zs = -7.75, -1.5, 6.75; Tl = desl(-9.35, -4.35, zs) @ rz(-15) @ rx(-38); rs, hs, Lc, n = 1.35, 1.25, 2.3, 14
    torno(m, [(0, 0), (1.25, 0), (1.25, .16), (1.0, .3), (.42, .42), (.22, .62), (.22, 1.0), (.32, 1.12), (.2, 1.24), (.14, 1.5)], 30, OU, desl(lx, ly, z0)); fim = aplica(Tl, [(0, 0, hs - .06)])[0]
    q = suave([(lx, ly, z0 + 1.4), (lx, ly, zs - .9), (lx - .06, ly - .1, zs + .8), (lx - .5, ly - .7, zs + 1.75), tuple(fim + [.45, .6, .62]), tuple(fim)], 34); tubo(v, q, .13, OU, 10); esfera(v, fim, .22, OU, 12)
    sh = il.m('verde', 'mapa', vaza=True); V = []; xk = np.linspace(-1, 1, 9)
    corte = lambda a, k: (-rs * k * math.cos(a), hs * k * math.sin(a) ** .8)      # meia-cana mais alta que funda, um pouco menor nas pontas
    for x in xk:
        k = 1 - .10 * abs(x) ** 3
        for i in range(n + 1): V.append((x * Lc, *corte(math.pi * i / n, k)))
    F = [((k + 1) * (n + 1) + i, (k + 1) * (n + 1) + i + 1, k * (n + 1) + i + 1, k * (n + 1) + i) for k in range(8) for i in range(n)]; sh.add(V, F, '#1f9a5e', 0, Tl); vi = il.m('verdedentro', 'vert', vaza=True); vi.add(np.array(V) * [.995, .965, .965], [f[::-1] for f in F], '#f2fff4', 0, Tl)
    for s_ in (-1, 1):
        bd = [corte(a, .9) for a in np.linspace(0, math.pi, 16)]; g = Polygon(bd); folha(sh, g if s_ > 0 else affinity.scale(g, -1, 1, origin=(0, 0)), 0, .05, '#1f9a5e', OU, True, Tl @ desl(s_ * Lc, 0, 0) @ rz(90 * s_) @ rx(90)); tubo(v, [aplica(Tl, [(s_ * Lc, y * 1.02, z * 1.02)])[0] for y, z in bd], .065, OU, 6)
        tubo(v, [aplica(Tl, [(x * Lc, -s_ * rs * (1 - .10 * abs(x) ** 3), 0)])[0] for x in xk], .065, OU, 6)
    cil(l, aplica(Tl, [(-1.45, 0, .36)])[0], aplica(Tl, [(1.45, 0, .36)])[0], .24, '#fff0cf', 14, K=LUZ, B=3.6); [cil(v, aplica(Tl, [(s_ * 1.45, 0, .36)])[0], aplica(Tl, [(s_ * 2.05, 0, .36)])[0], .12, OU, 8) for s_ in (-1, 1)]; c0 = aplica(Tl, [(1.0, -rs * .8, .05)])[0]; cil(v, c0, c0 - [0, 0, 1.25], .018, OU, 4); esfera(v, c0 - [0, 0, 1.35], .1, OU, 8)
    for x in (-1.5, -.5, .5, 1.5): il.luz(aplica(Tl, [(x, 0, .02)])[0], 78, '#ffdca6', .3)
    il.luz(aplica(Tl, [(0, 0, .8)])[0], 26, '#fff0c8', .3)
    # ---------------------------------------- fichário de biblioteca, com uma gaveta que abre
    kx, ky, gk = 9.3, -4.3, -14; Tk = desl(kx, ky, z0) @ rz(gk); W, Dk, Hk = 4.3, 1.7, 2.75; nx, nz = 5, 4
    caixa(v, 0, 0, .35, W, Dk, Hk, '#a8683a', Tk, lados={'topo': '#c98a55', 'esq': '#8f5530', 'dir': '#8f5530'}); folha(v, ret(W + .3, Dk + .3, 0, 0, .05), .35 + Hk, .12, '#c98a55', '#e6b27c', True, Tk)
    for x in (-1, 1):
        for y in (-1, 1): cil(v, aplica(Tk, [(x * (W / 2 - .2), y * (Dk / 2 - .2), 0)])[0], aplica(Tk, [(x * (W / 2 - .25), y * (Dk / 2 - .25), .36)])[0], .1, '#6d4126', 7)
    lw, lh = (W - .3) / nx, (Hk - .25) / nz; letras_ = 'ABCDEFGHIJLMNOPQRSTUVZ'

    def frente(mm, x, z, T, k):
        folha(mm, ret(lw - .1, lh - .1, x, z, .03), 0, .07, '#d79a62', '#f1c391', False, T); folha(mm, ret(lw * .56, lh * .3, x, z + lh * .14), .072, .02, OU, OU, False, T); folha(mm, ret(lw * .48, lh * .22, x, z + lh * .14), .094, .008, '#fff8e8', '#fff8e8', False, T); folha(mm, affinity.translate(texto(letras_[k % 22], 'jost-700', .2, 2), x, z + lh * .14), .104, .006, TI, TI, False, T); esfera(mm, aplica(T, [(x, z - lh * .2, .12)])[0], .06, OU, 8)
    Tf = Tk @ em_pe(0, -Dk / 2, .35 + .12)
    for i in range(nz):
        for j in range(nx):
            x, z, k = -W / 2 + .15 + lw * (j + .5), lh * (nz - i - .5), i * nx + j
            if (i, j) == (1, 1):
                gv = il.peca('gaveta', tuple(aplica(Tk, [(x, -Dk / 2, z + .47)])[0]), giro=gk, fixa=1); Q = Tf @ desl(0, 0, .95); frente(gv, x, z, Q, k)   # aberta .95 na posição inicial
                caixa(gv, x, -Dk / 2 - .46, .47 + z - lh / 2 + .08, lw - .16, .94, .06, '#c98a55', Tk)
                for s in (-1, 1): caixa(gv, x + s * (lw / 2 - .1), -Dk / 2 - .46, .47 + z - lh / 2 + .08, .05, .94, lh * .55, '#c98a55', Tk)
                for q in range(9): folha(gv, ret(lw - .3, lh * .62, x, .47 + z + .02), 0, .02, ['#fffaf0', '#fbe9b8', '#d9ecf5'][q % 3], '#ffffff', True, Tk @ desl(0, -Dk / 2 - .12 - q * .085, 0) @ rx(90 - 7))
                folha(v, ret(lw - .1, lh - .1, x, z), -.02, .025, '#3a2114', '#3a2114', False, Tf)
            else: frente(v, x, z, Tf, k)
    for k, (w, d, e, c, g) in enumerate(((1.3, 1.0, .26, '#2264cf', 12), (1.15, .9, .22, '#eda81c', -8), (1.0, .8, .2, '#cf3f1d', 20))): deitado(il, v, w, d, e, c, Tk @ desl(-1.2, .05, .47 + Hk + [0, .26, .48][k]) @ rz(g), CR)
    abajur(il, v, l, Tk @ desl(1.05, .05, .47 + Hk) @ rz(-6), 1.75, 30)
    # ---------------------------------------- globo aceso por dentro
    gx, gy, rg_ = 12.1, -1.9, 1.45; zg = z0 + 3.15; ei = np.array([math.sin(math.radians(23.4)), 0, math.cos(math.radians(23.4))]); gl = il.peca('globo', (gx, gy, zg), eixo=[float(q) for q in ei])
    esfera(gl, (0, 0, 0), rg_, '#3f8fc4', 40, LUZ, B=.78, T=desl(gx, gy, zg) @ ry(23.4)); terra = json.load(open(AQUI + '/terra.json')); Tg = desl(gx, gy, zg) @ ry(23.4) @ rz(-38)
    for p in terra:
        g = Polygon(p[0], p[1:]).buffer(0)
        if g.area < 14 or g.bounds[3] < -60: continue
        g = g.simplify(1.1).segmentize(9)
        for q in polis(g):
            for w in quadros(q, 14):
                an, pts, tr = tria(w)
                if not len(tr): continue
                lo, la = np.radians(pts[:, 0]), np.radians(pts[:, 1]); r = rg_ + .035; gl.add(np.c_[r * np.cos(la) * np.cos(lo), r * np.cos(la) * np.sin(lo), r * np.sin(la)], [tuple(t) for t in tr], '#f4d58a', LUZ, Tg, 1.15)
    tubo(v, [aplica(desl(gx, gy, zg) @ ry(23.4), [((rg_ + .22) * math.cos(t), 0, (rg_ + .22) * math.sin(t))])[0] for t in np.linspace(-math.pi / 2, math.pi / 2, 24)], .06, OU, 7)
    for s in (-1, 1): a, b = aplica(desl(gx, gy, zg) @ ry(23.4), [(0, 0, s * rg_), (0, 0, s * (rg_ + .3))]); cil(v, a, b, .05, OU, 6)
    torno(v, [(0, 0), (.95, 0), (.95, .12), (.5, .26), (.16, .4), (.12, .9), (.2, 1.0), (.1, 1.15), (.1, 1.52)], 24, '#8a5230', desl(gx + .62, gy, z0)); il.luz((gx - 1.0, gy - 2.1, zg - .6), 44, '#9fd6ff', .5); il.luz((gx + .4, gy + 1.9, zg), 26, '#9fd6ff', .5)
    # ---------------------------------------- pilha de clássicos, com o gato dormindo em cima
    px, py, z = -11.45, 1.35, z0
    for k, (t, w, d, e, c, ct, g, fo) in enumerate((('Os Sertões', 3.5, 2.7, .74, '#7d2430', '#f7e3b8', 5, 'piazzolla-900'), ('O Guarani', 3.3, 2.6, .62, '#24634c', '#f7e3b8', -7, 'caslon'), ('Iracema', 3.2, 2.5, .60, '#eda81c', '#1c1a2a', 9, 'piazzolla-900'), ('O Cortiço', 3.0, 2.4, .66, '#2a3b9f', '#ffffff', -3, 'np'), ('Dom Casmurro', 2.95, 2.3, .58, '#f3e6cc', '#7d2430', 6, 'caslon'))): deitado(il, v, w, d, e, c, desl(px + rn.uniform(-.12, .12), py + rn.uniform(-.1, .1), z) @ rz(g), OU, t, ct, .5, fo); z += e
    for q in (-1, 1): tubo(v, [aplica(desl(px, py - .3, z) @ rz(-12), [(q * .42 + .34 * math.cos(t), .30 * math.sin(t), .05 + .1 * (q > 0))])[0] for t in np.linspace(0, TAU, 21)[:-1]], .045, '#2b2130', 5, fechado=True)      # óculos de leitura
    tubo(v, [aplica(desl(px, py - .3, z) @ rz(-12), [(x, .06, .12)])[0] for x in (-.10, 0, .10)], .04, '#2b2130', 5); [tubo(v, [aplica(desl(px, py - .3, z) @ rz(-12), [(q * .76, y, .06 + .02 * y)])[0] for y in (0, .5, 1.0, 1.25)], .035, '#2b2130', 5) for q in (-1, 1)]
    # ---------------------------------------- o gato, dormindo onde todo gato dorme: em cima do livro, na luz
    Tga = Tb @ desl(-1.95, .30, alt(-1.95) - .02) @ rz(4) @ esc(1.22); ga = il.peca('gato', tuple(aplica(Tga, [(0, 0, 0)])[0])); LJ, LE, LC = '#f39237', '#bf5a1e', '#fff0d8'
    esfera(ga, (0, 0, 0), 1, LJ, 20, T=Tga @ desl(.14, .06, .40) @ rz(-6) @ esc(.98, .60, .47)); esfera(ga, (0, 0, 0), 1, LJ, 16, T=Tga @ desl(.68, -.06, .34) @ esc(.46, .50, .37)); esfera(ga, (0, 0, 0), 1, LC, 12, T=Tga @ desl(-.50, -.32, .24) @ esc(.32, .26, .22))
    for x in (-.28, .02, .32, .62):      # listras nas costas
        k = math.sqrt(max(.02, 1 - ((x - .14) / .98) ** 2)); tubo(ga, [(x + .03 * math.cos(t), .06 + .615 * k * math.cos(t), .40 + .485 * k * math.sin(t)) for t in np.linspace(.35, 2.75, 9)], [.03, .045, .055, .06, .06, .06, .055, .045, .03], LE, 5, T=Tga)
    Th = Tga @ desl(-.74, -.34, .55) @ rz(-10) @ rx(8); esfera(ga, (0, 0, 0), 1, LJ, 18, T=Th @ esc(.43, .37, .36)); esfera(ga, (0, 0, 0), 1, LC, 12, T=Th @ desl(0, -.27, -.11) @ esc(.21, .14, .13)); esfera(ga, (0, -.415, -.045), .045, '#e0607a', 8, T=Th)
    for q in (-1, 1):
        ga.add([(q * .08, .02, .29), (q * .40, .05, .14), (q * .34, -.02, .60), (q * .22, .17, .24)], [(0, 1, 2)[::q], (1, 3, 2)[::q], (3, 0, 2)[::q]], LJ, 0, Th); ga.add([(q * .14, .005, .30), (q * .35, .02, .20), (q * .31, -.035, .50)], [(0, 1, 2)[::q]], '#f7b7a0', 0, Th)
        tubo(ga, [(q * .17 + .085 * math.cos(t), -.325 - .03 * math.sin(-t), .045 + .05 * math.sin(t)) for t in np.linspace(math.pi, TAU, 7)], .019, '#4a2210', 5, T=Th)
        tubo(ga, [(q * .12, -.02, .345), (q * .10, -.18, .315), (q * .09, -.27, .25)], .024, LE, 5, T=Th); esfera(ga, (0, 0, 0), 1, LC, 10, T=Tga @ desl(-.52 + q * .15, -.62, .10) @ esc(.13, .19, .10))
    ra = il.peca('rabo', tuple(aplica(Tga, [(1.02, -.10, .16)])[0])); Q = suave([(.92, .0, .20), (1.16, -.30, .16), (.98, -.66, .13), (.52, -.84, .13), (.12, -.80, .13)], 16); tubo(ra, Q, list(np.linspace(.15, .115, len(Q) - 2)) + [.10, .06], LJ, 9, T=Tga); tubo(ra, Q[-4:], [.118, .116, .104, .064], LC, 9, T=Tga)
    il.luz((px + .3, py - 3.0, z0 + 2.6), 60, '#ffe0b4', .4)
    # ---------------------------------------- poltrona, mesinha e chá
    sx, sy, gs_ = 5.6, -7.9, 24; Ts = desl(sx, sy, z0) @ rz(gs_); PO = '#c43a70'
    folha(m, circ(2.35, 36, sx + .2, sy - .2), z0, .06, '#f3e2bd', OU, False); folha(m, circ(1.9, 36, sx + .2, sy - .2).difference(circ(1.6, 36, sx + .2, sy - .2)), z0 + .06, .02, '#c43a70', '#c43a70', False)
    caixa(v, 0, 0, .32, 1.7, 1.5, .5, PO, Ts); folha(v, ret(1.5, 1.35, 0, -.08, .15), .82, .16, mis(PO, '#ffffff', .22), mis(PO, '#ffffff', .4), True, Ts)
    folha(v, Polygon([(-.95, 0), (.95, 0), (1.02, 1.1), (.72, 1.62), (0, 1.78), (-.72, 1.62), (-1.02, 1.1)]).buffer(.05), -.17, .34, PO, mis(PO, '#ffffff', .3), True, Ts @ em_pe(0, .66, .4, 0, 12))
    for s in (-1, 1): folha(v, unary_union([ret(1.5, .62, 0, .31), circ(.27, 18, -.52, .62), circ(.2, 16, .5, .6)]).convex_hull, -.15, .3, mis(PO, '#000000', .1), mis(PO, '#ffffff', .3), True, Ts @ desl(s * .92, -.02, .38) @ rz(90) @ rx(90)); [cil(v, aplica(Ts, [(s * .75, y, 0)])[0], aplica(Ts, [(s * .75, y, .34)])[0], .07, '#6d4126', 6) for y in (-.6, .6)]
    tsuru(v, Ts @ desl(0, -.05, 1.32) @ rz(180) @ esc(.78), '#ffffff', '#c9d6ee', .55); aberto(v, Ts @ desl(0, -.74, 1.28) @ rx(38), .34, .46, '#2264cf', linhas=4)
    tx, ty = aplica(Ts, [(1.75, -.1, 0)])[0][:2]; cil(v, (tx, ty, z0), (tx, ty, z0 + 1.0), .07, '#6d4126', 7); torno(v, [(0, 1.0), (.55, 1.0), (.55, 1.1), (0, 1.1)], 20, '#c98a55', desl(tx, ty, z0)); torno(v, [(0, 0), (.13, 0), (.17, .26), (.14, .26), (.11, .05), (0, .05)], 14, '#ffffff', desl(tx - .12, ty - .12, z0 + 1.1)); il.anc['vapor'] = [float(tx - .12), float(ty - .12), z0 + 1.42]
    fx, fy = aplica(Ts, [(-1.7, .75, 0)])[0][:2]; torno(v, [(0, 0), (.4, 0), (.4, .06), (.05, .14), (.045, 3.0)], 12, OU, desl(fx, fy, z0)); torno(l, [(.66, 2.75), (.36, 3.45)], 20, '#ffdca0', desl(fx, fy, z0), LUZ, 1.9); torno(l, [(.36, 3.45), (0, 3.45)], 20, '#ffe9c4', desl(fx, fy, z0), LUZ, 2.2); il.luz((fx, fy, z0 + 2.6), 62, '#ffcf92', .3)
    # ---------------------------------------- tapete vermelho do trapiche até o portal
    P = suave([(-1.7, -11.5), (-.9, -9.2), (.9, -5.6), (CX, -2.6), (CX, .1)], 50); caminho(v, P, 1.75, z0, OU, .05, OU); L = LineString([(p[0], p[1]) for p in P]); g = L.buffer(.76, quad_segs=6)
    for p in polis(g):
        for q in quadros(p, 1.3): an, pts, tr = tria(q); m.add(np.c_[pts, np.full(len(pts), z0 + .062)], [tuple(a) for a in tr], '#b3262b')
    for (x, y) in ((-2.7, -9.7), (.75, -9.1), (-.55, -4.6), (3.6, -4.3)): poste(il, x, y, R.chao(x, y), 2.5, w=30, r=.23)
    # ---------------------------------------- árvores de páginas e jardim
    fo = il.m('folhas', 'vert')

    def arvore(x, y, hh, larg, cs, sem, n=300):
        r3 = np.random.default_rng(sem); z = R.chao(x, y); pontas = []; ramo(v, (x, y, z - .1), (r3.uniform(-.15, .15), r3.uniform(-.1, .1), 1), hh * .40, .17 * hh / 5, '#6b4430', 3, r3, pontas, .66 * larg, .05, 6); P_ = np.array([p for p, _ in pontas])
        for i in range(n):
            p = P_[r3.integers(len(P_))] + r3.normal(size=3) * [.46, .46, .36] * larg; M = desl(*p) @ rz(r3.uniform(0, 360)) @ rx(r3.uniform(-60, 60)) @ ry(r3.uniform(-60, 60)); s = r3.uniform(.19, .31); q = cs[int(r3.integers(len(cs)))]; W_ = [(-s, -s * .7, 0), (s, -s * .7, 0), (s, s * .7, 0), (-s, s * .7, 0)]
            fo.add(W_ * 2, [(0, 1, 2, 3), (7, 6, 5, 4)], [cor(q), mis(q, '#000000', .08)], 0, M)
        il.luz((x + 1.0, y - 2.6 * larg, z + hh * .72), 95, '#ffe6c0', .7)
    CL = ['#fff6e0', '#ffe9b8', '#fdf0d0', '#f6d98c', '#ffd1a0']; CV = ['#4fae7b', '#7cc79a', '#2f8f6b', '#bfe3b0', '#fff6e0']
    arvore(-8.8, 6.2, 6.6, 1.15, CL, 5, 620); arvore(-5.6, 10.6, 5.2, 1.0, CV, 12, 420); arvore(12.6, 3.7, 5.4, 1.05, CV, 15, 520); arvore(10.4, 9.4, 5.4, 1.0, CL, 21, 420)
    for x, y, r in ((-6.9, .9, .42), (-7.6, 2.7, .5), (-11.8, -9.0, .5), (-3.4, -6.6, .4), (3.0, -10.2, .45), (9.0, -8.6, .55), (12.9, -5.2, .5), (-13.1, -3.4, .5), (6.9, -10.4, .4), (-4.8, -10.4, .45), (13.6, .9, .4), (11.6, 1.2, .4)):
        z = R.chao(x, y)
        if z < .7: continue
        moita(v, x, y, z, r, ['#3aa57a', '#2f8f6b', '#7cc79a', '#1f7a58'], rn, 18, .62)
        for _ in range(3): a = rn.uniform(0, TAU); flor(v, (x + r * .8 * math.cos(a), y + r * .8 * math.sin(a), z + rn.uniform(.4, .62)), .15, ['#ffffff', '#ffd23c', '#ff8fa3', '#ffb46a'][int(rn.integers(4))], None, rn)
    # ---------------------------------------- livros que voam em volta da cúpula
    il.anc['voo'] = [CX, YP - .5, 13.4]
    for k in range(7):
        c = cols[(k * 3 + 1) % 8]; a = TAU * k / 7; p = (CX + 11.5 * math.cos(a), YP - .5 + 8.5 * math.sin(a), 13.4 + 1.5 * math.sin(k * 2.3)); t = 1.05 + .25 * ((k * .618) % 1)
        for lado, nm in ((-1, 'e'), (1, 'd')):      # duas asas em V, que batem na página
            w = il.peca(f'voa{nm}{k}', p, k=k, lado=lado); T = desl(*p) @ esc(t) @ ry(-24 * lado); folha(w, ret(.70, .92, lado * .35, 0), -.05, .05, c, mis(c, '#ffffff', .3), True, T); folha(w, ret(.63, .84, lado * .32, 0), 0, .07, '#fff8e8', '#f1e4c8', False, T)
            for i in range(4): carimbo(w, ret(.45, .05, lado * .33, .28 - i * .18), T, '#8a8296', .074)
        il.luz((p[0], p[1] - 1.8, p[2] + .8), 12, '#ffe6c4', .3); il.luz((p[0], p[1] - 1.2, p[2] - 1.7), 13, '#ffe6c4', .3)
    # ---------------------------------------- trapiche e luz de palco
    cais(il, -2.0, -11.9, 5.2, -9, '#d2a878', 2.3, .8)
    il.luz((-12, -27, 15), 1700, '#ffdcb8', 3, alvo=(-8, -4, 2), ang=46); il.luz((9, -27, 16), 1900, '#ffdcc0', 3, alvo=(6, -1, 5), ang=50)
    for x, y, z, w in ((-10.6, 2.6, 5.6, 60), (-12.0, -.6, 3.4, 40)): il.luz((x, y, z), w, '#ffe2b8', .6)
    il.anc['rotulo'] = [CX, 3, 19.8]; il.h = h
    return il


def _fonte_(n):
    import papel
    return papel._fonte(n)


def texto_(s, x):
    """número de página, no pé"""
    return affinity.translate(texto(s, 'jost-700', .3, 2), x, -2.48)
