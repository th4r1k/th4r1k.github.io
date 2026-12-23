"""Oficina de papel: recorta, dobra, empilha e guarda malhas em numpy.
Sistema: x para a direita, y para o fundo, z para cima, nível do mar em z=0. A frente da ilha olha para -y."""
import math, random, os
import numpy as np
import mapbox_earcut as earcut
import contourpy
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box as sbox
from shapely.geometry.polygon import orient
from shapely import affinity
from shapely.ops import unary_union
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

AQUI = os.path.dirname(os.path.abspath(__file__))
TAU = math.tau

# ---------------------------------------------------------------- tipos de superfície (vão no canal alfa da cor)
LISO, QUADRIC, PAUTA, LUZ, TEXTO, GENKO, FOLHAS, FOSCO = range(8)
# LISO papel comum; QUADRIC papel quadriculado; PAUTA linhas; LUZ emite; TEXTO página impressa; GENKO papel japonês de escrita;
# FOLHAS corte de páginas de um livro (linhas finas na horizontal); FOSCO sem grão


def hx(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def mis(a, b, t):
    a = hx(a) if isinstance(a, str) else np.asarray(a, float)
    b = hx(b) if isinstance(b, str) else np.asarray(b, float)
    return a * (1 - t) + b * t


def cor(c):
    return hx(c) if isinstance(c, str) else np.asarray(c, float)


def nucleo(c, t=.80):
    """cor da borda cortada: o miolo do papel é quase branco"""
    return mis(c, '#fbf8f4', t)


# ---------------------------------------------------------------- matrizes
def I4():
    return np.eye(4)


def desl(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m


def esc(x, y=None, z=None):
    y = x if y is None else y; z = x if z is None else z
    return np.diag([x, y, z, 1.])


def rot(eixo, a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4)
    if eixo == 'x': m[1:3, 1:3] = [[c, -s], [s, c]]
    elif eixo == 'y': m[0, 0] = c; m[0, 2] = s; m[2, 0] = -s; m[2, 2] = c
    else: m[:2, :2] = [[c, -s], [s, c]]
    return m


def rx(g): return rot('x', math.radians(g))
def ry(g): return rot('y', math.radians(g))
def rz(g): return rot('z', math.radians(g))


def em_pe(x, y, z, giro=0, tomba=0):
    """leva uma folha desenhada em XY para a vertical, de frente para -y. giro em graus, tomba para trás"""
    return desl(x, y, z) @ rz(giro) @ rx(90 - tomba)


def junta(*ms):
    r = np.eye(4)
    for m in ms: r = r @ m
    return r


def aplica(T, V):
    V = np.asarray(V, float).reshape(-1, 3)
    return V if T is None else V @ T[:3, :3].T + T[:3, 3]


def eixo_para(p0, p1):
    """matriz que leva o eixo z para a direção p0->p1, com origem em p0"""
    p0 = np.asarray(p0, float); p1 = np.asarray(p1, float)
    d = p1 - p0; L = np.linalg.norm(d); d = d / max(L, 1e-9)
    a = np.array([0, 0, 1.]) if abs(d[2]) < .95 else np.array([1., 0, 0])
    u = np.cross(a, d); u /= np.linalg.norm(u); v = np.cross(d, u)
    m = np.eye(4); m[:3, 0] = u; m[:3, 1] = v; m[:3, 2] = d; m[:3, 3] = p0
    return m, L


# ---------------------------------------------------------------- malha
class Malha:
    """tipo 'mapa' recebe luz em textura; 'vert' recebe luz por vértice (folhagem e peças que se mexem)"""

    def __init__(s, nome, tipo='mapa', pivo=(0, 0, 0), vaza=False):
        s.nome, s.tipo, s.pivo, s.vaza = nome, tipo, tuple(pivo), vaza
        s.v, s.f, s.c, s.k, s.b, s.n, s.dados = [], [], [], [], [], 0, {}

    def add(s, V, F, C, K=0, T=None, B=0.):
        """V vértices, F faces, C cor única ou por face, K tipo, B brilho próprio (só LUZ)"""
        V = aplica(T, V)
        if T is not None and np.linalg.det(T[:3, :3]) < 0: F = [tuple(reversed(f)) for f in F]
        b = s.n
        s.v.append(V); s.n += len(V)
        s.f.extend([tuple(int(i) + b for i in f) for f in F])
        C = cor(C) if not isinstance(C, list) else C
        if isinstance(C, list): s.c.extend([cor(x) for x in C])
        else: s.c.extend([C] * len(F))
        s.k.extend([K] * len(F) if not isinstance(K, list) else K)
        s.b.extend([B] * len(F) if not isinstance(B, list) else B)

    def verts(s):
        return np.vstack(s.v) if s.v else np.zeros((0, 3))

    def tri(s):
        return sum(len(f) - 2 for f in s.f)

    def junta(s, o, T=None):
        s.add(o.verts(), o.f, list(o.c), list(o.k), T, list(o.b))


class Ilha:
    def __init__(s, nome, giro=0):
        s.nome, s.giro = nome, giro
        s.malhas, s.luzes, s.anc = {}, [], {}

    def m(s, nome='chao', tipo='mapa', pivo=(0, 0, 0), vaza=False):
        if nome not in s.malhas: s.malhas[nome] = Malha(nome, tipo, pivo, vaza)
        return s.malhas[nome]

    def peca(s, nome, pivo=(0, 0, 0), vaza=False, **dados):
        """peça rígida que se mexe na página; a luz é assada na posição inicial"""
        m = s.m(nome, 'vivo', pivo, vaza); m.dados = dados; return m

    def luz(s, p, w=60, c='#ffb36b', r=.18, alvo=None, ang=None, area=None):
        """lâmpada que ilumina a ilha; w em watts do Blender"""
        s.luzes.append(dict(p=[float(x) for x in p], w=w, c=cor(c).tolist(), r=r, alvo=alvo, ang=ang, area=area))


# ---------------------------------------------------------------- formas planas
def polis(g):
    if g is None or g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon) and p.area > 1e-6]


def limpa(g, tol=.01):
    g = g.buffer(0)
    return g.simplify(tol) if tol else g


def tria(p):
    p = orient(p, 1.)
    an = [np.array(p.exterior.coords)[:-1, :2]] + [np.array(i.coords)[:-1, :2] for i in p.interiors]
    pts = np.vstack(an)
    fins = np.cumsum([len(r) for r in an]).astype(np.uint32)
    t = earcut.triangulate_float64(pts.astype(np.float64), fins).reshape(-1, 3).astype(int)
    if len(t):
        a, b, c = pts[t[:, 0]], pts[t[:, 1]], pts[t[:, 2]]
        ar = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
        t = t[np.abs(ar) > 1e-9]; ar = ar[np.abs(ar) > 1e-9]
        t[ar < 0] = t[ar < 0][:, ::-1]
    return an, pts, t


def quadros(p, passo):
    """corta um polígono grande em ladrilhos: triângulo comprido, meio coberto, guarda luz errada"""
    if not passo: return [p]
    a, b, c, d = p.bounds; r = []
    for i in range(math.floor(a / passo), math.ceil(c / passo)):
        for j in range(math.floor(b / passo), math.ceil(d / passo)): r += polis(p.intersection(sbox(i * passo, j * passo, (i + 1) * passo, (j + 1) * passo)))
    return r


def folha(m, g, z, t, c, borda=None, baixo=True, T=None, K=0, B=0., cb=None):
    """folha recortada: polígono extrudado de z a z+t. borda = cor do corte; baixo: False para não fazer o verso"""
    borda = nucleo(c) if borda is None else borda
    cb = c if cb is None else cb
    for p in polis(g):
        an, pts, tr = tria(p)
        n = len(pts)
        V = np.vstack([np.c_[pts, np.full(n, z + t)], np.c_[pts, np.full(n, z)]])
        F, C, KK, BB = [], [], [], []
        for a in tr: F.append(tuple(a)); C.append(cor(c)); KK.append(K); BB.append(B)
        if baixo:
            for a in tr: F.append((a[2] + n, a[1] + n, a[0] + n)); C.append(cor(cb)); KK.append(0 if K != LUZ else K); BB.append(B)
        i0 = 0
        cbd = cor(borda)
        for r in an:
            L = len(r)
            for i in range(L):
                j = (i + 1) % L
                F.append((i0 + i + n, i0 + j + n, i0 + j, i0 + i)); C.append(cbd); KK.append(0 if K != LUZ else K); BB.append(B)
            i0 += L
        m.add(V, F, C, KK, T, BB)


def parede(m, g, z0, z1, c, T=None, K=0):
    """só as laterais de um polígono, viradas para fora"""
    for p in polis(g):
        p = orient(p, 1.)
        for r in [p.exterior, *p.interiors]:
            q = np.array(r.coords)[:-1, :2]; L = len(q)
            V = np.vstack([np.c_[q, np.full(L, z0)], np.c_[q, np.full(L, z1)]])
            m.add(V, [(i, (i + 1) % L, (i + 1) % L + L, i + L) for i in range(L)], c, K, T)


def cartao(m, g, T, t=.06, c='#ffffff', verso=None, borda=None, K=0, B=0.):
    """folha fina solta no espaço, frente e verso"""
    folha(m, g, -t / 2, t, c, borda, True, T, K, B, verso if verso is not None else c)


def caixa(m, x, y, z, sx, sy, sz, c, T=None, giro=0, K=0, lados=None, B=0., fundo=True):
    """caixa com base em z, centrada em x,y. lados: dict com cores de 'topo','frente','tras','esq','dir'"""
    a, b = sx / 2, sy / 2
    V = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, sz), (a, -b, sz), (a, b, sz), (-a, b, sz)]
    F = [(4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (3, 0, 4, 7), (1, 2, 6, 5)]
    nomes = ['topo', 'frente', 'tras', 'esq', 'dir']
    C = [cor((lados or {}).get(q, c)) for q in nomes]
    if fundo: F.append((3, 2, 1, 0)); C.append(cor(c))
    M = desl(x, y, z) @ rz(giro)
    m.add(V, F, C, K, M if T is None else T @ M, B)


def torno(m, perfil, n, c, T=None, K=0, B=0., a0=0., a1=TAU, prega=0.):
    """sólido de revolução. perfil: [(r,z)] do centro de baixo, por fora, até o centro de cima. c: cor ou lista por trecho.
    prega: fração do raio para papel sanfonado"""
    cheio = abs(a1 - a0 - TAU) < 1e-6
    na = n if cheio else n + 1
    V = []
    for r, z in perfil:
        for j in range(na):
            a = a0 + (a1 - a0) * j / n
            rr = r * (1 - (prega if j % 2 else 0))
            V.append((rr * math.cos(a), rr * math.sin(a), z))
    F, C = [], []
    for i in range(len(perfil) - 1):
        r0, r1 = perfil[i][0], perfil[i + 1][0]
        if r0 < 1e-6 and r1 < 1e-6: continue
        ci = c[i] if isinstance(c, list) else c
        for j in range(n):
            k = (j + 1) % na
            q = (i * na + j, i * na + k, (i + 1) * na + k, (i + 1) * na + j)
            if r0 < 1e-6: q = (q[0], q[2], q[3])
            elif r1 < 1e-6: q = (q[0], q[1], q[2])
            F.append(q); C.append(cor(ci))
    m.add(V, F, C, K, T, B)


def cil(m, p0, p1, r, c, n=8, r1=None, K=0, B=0., T=None, tampa=True):
    M, L = eixo_para(p0, p1)
    r1 = r if r1 is None else r1
    pf = [(r, 0), (r1, L)]
    if tampa: pf = [(0, 0)] + pf + [(0, L)]
    torno(m, pf, n, c, M if T is None else T @ M, K, B)


def vara(m, a, b, r, c, n=8, e0=0., e1=0., T=None):
    """cilindro comprido em trechos. A luz é guardada por vértice: sem trechos, a ponta metida noutra peça escurece a vara inteira. e0, e1: quanto de cada ponta fica escondido"""
    M, L = eixo_para(a, b); zs = [0.] + ([e0] if e0 else []) + list(np.linspace(e0 + .07, L - e1 - .07, max(2, math.ceil((L - e0 - e1) / .6) + 1))) + ([L - e1] if e1 else []) + [L]
    torno(m, [(0, 0)] + [(r, q) for q in zs] + [(0, L)], n, c, M if T is None else T @ M)


def tubo(m, pts, r, c, n=6, K=0, B=0., T=None, fechado=False):
    """fio ou cano ao longo de um caminho. r pode ser lista"""
    P = np.asarray(pts, float); N = len(P)
    R = r if isinstance(r, (list, tuple, np.ndarray)) else [r] * N
    V, F = [], []
    u = None
    for i in range(N):
        a = P[(i - 1) % N] if (fechado or i > 0) else P[i]
        b = P[(i + 1) % N] if (fechado or i < N - 1) else P[i]
        d = b - a; d = d / max(np.linalg.norm(d), 1e-9)
        if u is None:
            q = np.array([0, 0, 1.]) if abs(d[2]) < .9 else np.array([1., 0, 0]); u = np.cross(q, d)
        u = u - d * np.dot(u, d); u /= max(np.linalg.norm(u), 1e-9); w = np.cross(d, u)
        for j in range(n):
            t = TAU * j / n
            V.append(P[i] + R[i] * (math.cos(t) * u + math.sin(t) * w))
    for i in range(N if fechado else N - 1):
        for j in range(n):
            k = (j + 1) % n; i2 = (i + 1) % N
            F.append((i * n + j, i * n + k, i2 * n + k, i2 * n + j))
    if not fechado:
        F.append(tuple(range(n - 1, -1, -1))); F.append(tuple((N - 1) * n + j for j in range(n)))
    m.add(V, F, c, K, T, B)


def esfera(m, p, r, c, n=12, K=0, B=0., T=None, sz=1.):
    k = max(4, n // 2)
    pf = [(r * math.sin(math.pi * i / k), -r * sz * math.cos(math.pi * i / k)) for i in range(k + 1)]
    pf[0] = (0, pf[0][1]); pf[-1] = (0, pf[-1][1])
    M = desl(*p)
    torno(m, pf, n, c, M if T is None else T @ M, K, B)


def poliedro(tipo):
    """V, F dos cinco sólidos de Platão, com raio 1"""
    p = (1 + 5 ** .5) / 2
    if tipo == 4: V = [(1, 1, 1), (1, -1, -1), (-1, 1, -1), (-1, -1, 1)]
    elif tipo == 6: V = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    elif tipo == 8: V = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
    elif tipo == 20: V = [(0, a, b * p) for a in (-1, 1) for b in (-1, 1)] + [(a, b * p, 0) for a in (-1, 1) for b in (-1, 1)] + [(b * p, 0, a) for a in (-1, 1) for b in (-1, 1)]
    else:
        V = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        V += [(0, a / p, b * p) for a in (-1, 1) for b in (-1, 1)] + [(a / p, b * p, 0) for a in (-1, 1) for b in (-1, 1)] + [(b * p, 0, a / p) for a in (-1, 1) for b in (-1, 1)]
    V = np.array(V, float); V /= np.linalg.norm(V[0])
    from scipy.spatial import ConvexHull
    h = ConvexHull(V); grupos = {}
    for s, e in zip(h.simplices, h.equations):
        grupos.setdefault(tuple(np.round(e, 4)), set()).update(s.tolist())
    F = []
    for e, g in grupos.items():
        nrm = np.array(e[:3]); g = list(g); ce = V[g].mean(0)
        a = np.array([0, 0, 1.]) if abs(nrm[2]) < .9 else np.array([1., 0, 0])
        u = np.cross(a, nrm); u /= np.linalg.norm(u); w = np.cross(nrm, u)
        g.sort(key=lambda i: math.atan2(np.dot(V[i] - ce, w), np.dot(V[i] - ce, u)))
        F.append(tuple(g))
    return V, F


# ---------------------------------------------------------------- desenhos
def circ(r, n=48, x=0, y=0):
    return Polygon([(x + r * math.cos(TAU * i / n), y + r * math.sin(TAU * i / n)) for i in range(n)])


def ret(w, h, x=0, y=0, r=0, seg=4):
    """retângulo centrado, com cantos arredondados se r>0"""
    if r <= 0: return sbox(x - w / 2, y - h / 2, x + w / 2, y + h / 2)
    p = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            t = math.radians(a + 90 * i / seg); p.append((x + cx + r * math.cos(t), y + cy + r * math.sin(t)))
    return Polygon(p)


def regular(n, r, a=90, x=0, y=0):
    return Polygon([(x + r * math.cos(math.radians(a + 360 * i / n)), y + r * math.sin(math.radians(a + 360 * i / n))) for i in range(n)])


def estrela(n, r, ri, a=90):
    p = []
    for i in range(2 * n):
        q = r if i % 2 == 0 else ri; t = math.radians(a + 180 * i / n); p.append((q * math.cos(t), q * math.sin(t)))
    return Polygon(p)


def faixa(pts, w):
    return LineString(pts).buffer(w / 2, cap_style=2, join_style=1, quad_segs=6)


_fontes = {}


def _fonte(n):
    if n not in _fontes:
        f = TTFont(f'{AQUI}/fontes/{n}.ttf'); _fontes[n] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    return _fontes[n]


def _aneis(ops, passos):
    an, at, p0 = [], [], None
    for op, a in ops:
        if op == 'moveTo': at = [a[0]]
        elif op == 'lineTo': at.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); ini = at[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; f = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                for k in range(1, passos + 1):
                    t = k / passos; u = 1 - t
                    at.append((u * u * ini[0] + 2 * u * t * c[0] + t * t * f[0], u * u * ini[1] + 2 * u * t * c[1] + t * t * f[1]))
                ini = f
        elif op == 'curveTo':
            ini = at[-1]; c1, c2, f = a
            for k in range(1, passos + 1):
                t = k / passos; u = 1 - t
                at.append(tuple(u ** 3 * ini[q] + 3 * u * u * t * c1[q] + 3 * u * t * t * c2[q] + t ** 3 * f[q] for q in (0, 1)))
        elif op in ('closePath', 'endPath'):
            if len(at) > 2: an.append(at)
            at = []
    return an


def texto(s, fonte, h, passos=3, centro=True, esp=0):
    """texto como polígono; h é a altura do corpo (em)"""
    f, gs, cm, upm = _fonte(fonte); k = h / upm; x = 0; g = []
    for ch in s:
        if ord(ch) not in cm:
            x += upm * .3; continue
        nome = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[nome].draw(pen)
        an_ = [(a, sum(a[i - 1][0] * a[i][1] - a[i][0] * a[i - 1][1] for i in range(len(a)))) for a in _aneis(pen.value, passos)]
        r = None
        if an_:
            sg = max(an_, key=lambda q: abs(q[1]))[1]   # o maior contorno diz qual sentido é o de fora
            r = unary_union([Polygon(a).buffer(0) for a, q in an_ if q * sg > 0])
            for a, q in an_:   # sentido contrário: é furo se estiver dentro da letra; solto (pingo do i, acento) é cheio
                if q * sg < 0:
                    f_ = Polygon(a).buffer(0); r = r.difference(f_) if r.contains(f_.representative_point()) else r.union(f_)
        if r is not None and not r.is_empty: g.append(affinity.translate(r, x, 0))
        x += gs[nome].width + esp * upm
    if not g: return Polygon()
    u = unary_union(g)
    u = affinity.scale(u, k, k, origin=(0, 0))
    if centro:
        a = u.bounds; u = affinity.translate(u, -(a[0] + a[2]) / 2, -(a[1] + a[3]) / 2)
    return u


def bezier(p, n=10):
    P = [np.array(q, float) for q in p]
    return [tuple((1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]) for t in np.linspace(0, 1, n)]


def naipe(q, h=1.):
    """'e'spadas, 'c'opas, 'o'uros, 'p'aus, altura h, centrado"""
    if q == 'o': g = Polygon([(0, .5), (.36, 0), (0, -.5), (-.36, 0)])
    elif q in 'ce':
        d = bezier([(0, -.5), (.12, -.26), (.5, -.06), (.5, .2)]) + bezier([(.5, .2), (.5, .52), (.1, .56), (0, .24)])[1:]
        g = Polygon(d + [(-x, y) for x, y in reversed(d[:-1])][:-1] if False else d + [(-x, y) for x, y in reversed(d)][1:-1])
        if q == 'e':
            g = affinity.translate(affinity.scale(g, 1, -.86, origin=(0, 0)), 0, .07)
            g = unary_union([g, Polygon(bezier([(-.2, -.5), (-.06, -.42), (-.03, -.3), (-.03, -.1)], 6) + bezier([(.03, -.1), (.03, -.3), (.06, -.42), (.2, -.5)], 6))])
    else:
        g = unary_union([circ(.225, 28, 0, .27), circ(.225, 28, -.26, -.08), circ(.225, 28, .26, -.08), circ(.1, 12, 0, 0),
                         Polygon(bezier([(-.2, -.5), (-.06, -.42), (-.03, -.3), (-.03, 0)], 6) + bezier([(.03, 0), (.03, -.3), (.06, -.42), (.2, -.5)], 6))])
    return affinity.scale(g.buffer(0), h, h, origin=(0, 0))


# ---------------------------------------------------------------- ruído e relevo
class Ruido:
    def __init__(s, semente=0):
        r = np.random.default_rng(semente); s.p = r.permutation(256); s.p = np.r_[s.p, s.p]
        a = r.random(256) * TAU; s.g = np.c_[np.cos(a), np.sin(a)]

    def __call__(s, x, y):
        x = np.asarray(x, float); y = np.asarray(y, float)
        xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); xf = x - xi; yf = y - yi
        u = xf ** 3 * (xf * (xf * 6 - 15) + 10); v = yf ** 3 * (yf * (yf * 6 - 15) + 10)

        def g(ix, iy, dx, dy):
            h = s.g[s.p[(s.p[ix & 255] + iy) & 255]]; return h[..., 0] * dx + h[..., 1] * dy
        a = g(xi, yi, xf, yf); b = g(xi + 1, yi, xf - 1, yf); c = g(xi, yi + 1, xf, yf - 1); d = g(xi + 1, yi + 1, xf - 1, yf - 1)
        return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v * 1.0

    def fbm(s, x, y, o=4, g=.5):
        r = 0; a = 1; t = 0
        for i in range(o):
            r = r + a * s(x * 2 ** i + i * 17.3, y * 2 ** i - i * 9.1); t += a; a *= g
        return r / t * 1.6


def sua(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Relevo:
    """relevo em folhas empilhadas, com um vão entre elas, como maquete de curvas de nível"""

    def __init__(s, h, R, niveis, res=260):
        s.h, s.R, s.niv = h, R, list(niveis)
        g = np.linspace(-R, R, res); X, Y = np.meshgrid(g, g); Z = h(X, Y)
        ger = contourpy.contour_generator(g, g, Z, fill_type='OuterOffset')
        s.pol = []
        for L in s.niv:
            ps = []
            pts, off = ger.filled(L, 1e9)
            for p, o in zip(pts, off):
                an = [p[o[i]:o[i + 1]] for i in range(len(o) - 1)]
                if len(an[0]) < 5: continue
                q = Polygon(an[0], [a for a in an[1:] if len(a) > 4]).buffer(0)
                if q.area > .25: ps.append(q)
            s.pol.append(limpa(unary_union(ps), .035) if ps else Polygon())

    def chao(s, x, y):
        z = s.niv[0]; q = Point(x, y)
        for L, p in zip(s.niv, s.pol):
            if p.contains(q): z = L
        return z

    def faz(s, m, cores, t=.14, recuo=.34, bordas=None, K=0, espaco=None, mv=None, grade=None):
        """cores: função(i, z) -> cor da folha i"""
        for i, (L, p) in enumerate(zip(s.niv, s.pol)):
            if p.is_empty: continue
            c = cor(cores(i, L)); b = nucleo(c, .72) if bordas is None else bordas(i, L)
            ac = s.pol[i + 1] if i + 1 < len(s.pol) else Polygon()
            tapa = p if ac.is_empty else p.difference(ac.buffer(-(recuo + .12)))
            k = K(i, L) if callable(K) else K
            folha_vao(m, p, tapa, L - t, t, c, b, recuo, L - (s.niv[i - 1] if i else L - 1.2), k, espaco, mv or m, grade)


def folha_vao(m, p, tapa, z, t, c, b, recuo, alt, K=0, espaco=None, mv=None, grade=None):
    """uma folha do relevo: em cima só o que se vê, embaixo um anel, e um miolo recuado que a sustenta"""
    for q in [x for y in polis(tapa) for x in quadros(y, grade)]:
        an, pts, tr = tria(q)
        m.add(np.c_[pts, np.full(len(pts), z + t)], [tuple(a) for a in tr], c, K)
    mv = mv or m
    parede(mv, p, z, z + t, b)
    dentro = limpa(p.buffer(-recuo), .03)
    while dentro.area < .3 * p.area and recuo > .04: recuo *= .6; dentro = limpa(p.buffer(-recuo), .02)   # anel estreito, como a cratera: apoio mais fino
    for q in polis(p.difference(dentro)):
        an, pts, tr = tria(q)
        mv.add(np.c_[pts, np.full(len(pts), z)], [tuple(a[::-1]) for a in tr], mis(c, '#000000', .1))
    parede(mv, dentro, z - (alt - t), z, mis(c, '#000000', .25) if espaco is None else espaco)


# ---------------------------------------------------------------- peças comuns
def pedra(m, x, y, z, r, c, sem=0, ach=.72, sub=2):
    """bola de papel amassado"""
    V, F = poliedro(20); V = V.tolist(); F = [tuple(f) for f in F]
    for _ in range(sub):
        cache, G = {}, []

        def meio(a, b):
            k = (min(a, b), max(a, b))
            if k not in cache:
                p = (np.array(V[a]) + np.array(V[b])) / 2; V.append((p / np.linalg.norm(p)).tolist()); cache[k] = len(V) - 1
            return cache[k]
        for a, b, d in F:
            ab, bd, da = meio(a, b), meio(b, d), meio(d, a); G += [(a, ab, da), (ab, b, bd), (da, bd, d), (ab, bd, da)]
        F = G
    V = np.array(V); rn = np.random.default_rng(sem)
    d = np.zeros(len(V))
    for _ in range(9):
        n = rn.normal(size=3); n /= np.linalg.norm(n); q = V @ n - rn.uniform(.25, .75); d += np.maximum(q, 0) * rn.uniform(.55, .95)
    d += rn.random(len(V)) * .11
    V = V * (1 - np.clip(d, 0, .55))[:, None] * np.array([1, rn.uniform(.75, 1.1), ach]) * r
    cs = [mis(c, '#ffffff', rn.uniform(0, .18)) if rn.random() < .6 else mis(c, '#000000', rn.uniform(0, .12)) for _ in F]
    m.add(V, F, cs, 0, desl(x, y, z) @ rz(rn.uniform(0, 360)))


def poste(il, x, y, z, h=2.6, c='#2b2f3a', cl='#ffc98a', w=26, r=.24, m=None, forma='globo'):
    m = m or il.m('pecas', 'vert'); l = il.m('luzes', 'vert')
    cil(m, (x, y, z), (x, y, z + .18), .17, c, 8); cil(m, (x, y, z + .18), (x, y, z + h), .05, c, 6)
    if forma == 'globo': esfera(l, (x, y, z + h + r * .8), r, cl, 10, LUZ, B=5.)
    else:
        torno(l, [(0, 0), (r * .8, 0), (r, r * .5), (r, r * 1.6), (r * .8, r * 2.1), (0, r * 2.1)], 10, cl, desl(x, y, z + h), LUZ, 5.)
        torno(m, [(0, r * 2.1), (r * 1.25, r * 2.1), (0, r * 2.9)], 10, c, desl(x, y, z + h))
    il.luz((x, y, z + h + r), w, cl, r)


def varal(il, p0, p1, n=8, barriga=1., c='#ffc67d', r=.1, w=5, cor2=None):
    """fio de luzinhas"""
    m = il.m('pecas', 'vert'); l = il.m('luzes', 'vert')
    p0, p1 = np.array(p0, float), np.array(p1, float); P = []
    for i in range(17):
        t = i / 16; q = p0 * (1 - t) + p1 * t; q[2] -= barriga * 4 * t * (1 - t); P.append(q)
    tubo(m, P, .018, '#20242e', 4)
    for i in range(n):
        t = (i + .5) / n; q = p0 * (1 - t) + p1 * t; q[2] -= barriga * 4 * t * (1 - t) + .13
        cc = cor2[i % len(cor2)] if cor2 else c
        esfera(l, q, r, cc, 8, LUZ, B=6.)
        if w and i % 2 == 0: il.luz(q, w, cc, r)


def degraus(m, p0, p1, larg, n, c, t=.1, borda=None):
    """escada reta de lâminas"""
    p0, p1 = np.array(p0, float), np.array(p1, float); d = p1 - p0; a = math.degrees(math.atan2(d[1], d[0]))
    comp = math.hypot(d[0], d[1]) / n
    for i in range(n):
        q = p0 + d * (i + .5) / n
        folha(m, ret(comp * 1.25, larg), 0, t, c, borda, True, desl(q[0], q[1], p0[2] + d[2] * (i + 1) / n - t) @ rz(a))


def cais(il, x, y, comp, giro=0, c='#c9a27a', larg=2.2, z=.75, luzes=True):
    """trapiche de tiras de papelão, saindo para a frente"""
    m = il.m(); T = desl(x, y, 0) @ rz(giro)
    n = int(comp / .36); rn = random.Random(int(x * 7 + y * 3))
    for i in range(n):
        folha(m, ret(larg + rn.uniform(-.08, .08), .31), z - .1, .1, mis(c, '#5b3f2a', rn.uniform(0, .28)), mis(c, '#ffffff', .55), True, T @ desl(rn.uniform(-.04, .04), -(i + .5) * .36, 0) @ rz(rn.uniform(-1, 1)))
    for s in (-1, 1):
        caixa(m, s * larg * .36, -comp / 2, z - .24, .13, comp * .98, .14, mis(c, '#3a2a20', .5), T)
        for k in range(int(comp / 2) + 1):
            q = aplica(T, [(s * larg * .45, -.4 - k * (comp - .8) / max(1, int(comp / 2)), 0)])[0]
            cil(m, (q[0], q[1], -1.6), (q[0], q[1], z + (.55 if k % 2 == 0 else .05)), .1, mis(c, '#3a2a20', .35), 7)
    if luzes:
        for s in (-1, 1):
            q = aplica(T, [(s * larg * .45, -comp + .35, z)])[0]; poste(il, q[0], q[1], q[2], 1.5, w=16, r=.2, forma='lanterna')
    il.anc['cais'] = aplica(T, [(0, -comp - 2.6, 0)])[0].tolist()


def prega(m, x, y, z, r, h, c, n=22, T=None, tronco=None, camadas=1):
    """cone de papel sanfonado (cipreste, topiaria)"""
    M = desl(x, y, z)
    if T is not None: M = T @ M
    if tronco: cil(m, (x, y, z), (x, y, z + h * .16), r * .12, tronco, 6); M = M @ desl(0, 0, h * .12)
    for i in range(camadas):
        z0 = h * i / camadas * .82; rr = r * (1 - i / camadas * .8)
        torno(m, [(rr * .2, z0 + .02), (rr, z0), (rr * .12 if i < camadas - 1 else 0, z0 + h / camadas * (1.25 if i < camadas - 1 else 1))], n * 2, mis(c, '#ffffff', .1 * i / max(1, camadas)), M, prega=.2)


def bola_favo(m, x, y, z, r, c, n=20, c2=None):
    """bola de papel de seda em favo: meias-luas em volta do eixo"""
    for i in range(n):
        a = 180 * i / n
        g = [(r * math.cos(t), r * math.sin(t)) for t in np.linspace(0, TAU, 15)[:-1]]
        V = [(px, 0, pz) for px, pz in g]; k = len(V)
        cc = c if (i % 2 == 0 or c2 is None) else c2
        m.add(V + V, [tuple(range(k - 1, -1, -1)), tuple(range(k, 2 * k))], cc, 0, desl(x, y, z) @ rz(a))


def ramo(m, p, d, L, r, c, niv, rn, pontas, abre=.62, curva=.0, n=5):
    """galho que se divide; guarda as pontas"""
    p = np.array(p, float); d = np.array(d, float); d /= np.linalg.norm(d)
    P, R = [p], [r]; k = 4
    for i in range(k):
        d = d + rn.normal(size=3) * .13 + np.array([0, 0, curva]); d /= np.linalg.norm(d)
        p = p + d * L / k; P.append(p); R.append(r * (1 - .38 * (i + 1) / k))
    tubo(m, P, R, c, n)
    if niv <= 0:
        pontas.append((p, d)); return
    pontas.append((P[-2], d))
    for i in range(rn.integers(2, 4)):
        e = d + rn.normal(size=3) * abre; ramo(m, p, e, L * rn.uniform(.62, .84), R[-1], c, niv - 1, rn, pontas, abre, curva, n)


def moita(m, x, y, z, r, cs, rn, n=26, h=.6):
    """tufo de tiras de papel em pé"""
    for i in range(n):
        a = rn.uniform(0, TAU); q = r * math.sqrt(rn.random()); hh = h * rn.uniform(.5, 1.15); w = .05 + .05 * rn.random()
        inc = rn.uniform(.1, .5); b = a + rn.uniform(-.7, .7); px, py = x + q * math.cos(a), y + q * math.sin(a)
        dx, dy = -math.sin(b) * w, math.cos(b) * w; tx, ty = math.cos(b) * inc * hh, math.sin(b) * inc * hh
        V = [(px - dx, py - dy, z), (px + dx, py + dy, z), (px + dx * .7 + tx * .45, py + dy * .7 + ty * .45, z + hh * .6), (px - dx * .7 + tx * .45, py - dy * .7 + ty * .45, z + hh * .6), (px + tx, py + ty, z + hh)]
        m.add(V, [(0, 1, 2, 3), (3, 2, 4)], cs[rn.integers(len(cs))])


def flor(m, p, r, c, miolo, rn, pet=5, T=None):
    """florzinha de pétalas"""
    n = rn.normal(size=3) * .5 + np.array([0, 0, 1.]); M, _ = eixo_para(p, np.array(p) + n)
    g = estrela(pet, r, r * .45, rn.uniform(0, 360)); q = np.array(g.exterior.coords)[:-1]
    V = [(0, 0, 0)] + [(a, b, r * .3) for a, b in q]; k = len(q)
    m.add(V, [(0, i + 1, (i + 1) % k + 1) for i in range(k)], c, 0, M)


def tsuru(m, T, c='#ffffff', c2=None, asa=.35):
    """pássaro de papel dobrado, de bico para +y, envergadura 2"""
    c2 = c2 or mis(c, '#9fb3d9', .25)
    V = [(0, .15, .3), (0, -.2, .28), (0, .9, .42), (0, 1.12, .22), (0, -1.05, .5), (0, .05, -.18), (-1, .05, .3 + asa), (1, .05, .3 + asa), (-.12, .1, .05), (.12, .1, .05), (0, .7, .5)]
    F = [(0, 6, 1), (0, 1, 7), (8, 6, 0), (1, 6, 8), (0, 7, 9), (9, 7, 1), (0, 10, 8), (8, 10, 2), (9, 10, 0), (2, 10, 9), (10, 3, 2), (2, 3, 10), (1, 8, 4), (4, 9, 1), (8, 5, 4), (4, 5, 9), (8, 2, 5), (5, 2, 9)]
    m.add(V, F, [c if i % 2 == 0 else c2 for i in range(len(F))], 0, T)


def janela(il, m, T, w, h, cl='#ffcf8f', cm='#ffffff', b=3.2, nx=2, ny=3, moldura=.09, prof=.07):
    """janela acesa com caixilho; T leva o plano XY para a parede"""
    l = il.m('luzes', 'vert')
    folha(l, ret(w, h), .005, .015, cl, cl, False, T, LUZ, b)
    folha(m, ret(w + 2 * moldura, h + 2 * moldura).difference(ret(w, h)), 0, prof, cm, cm, False, T)
    for i in range(1, nx): folha(m, ret(.05, h, -w / 2 + w * i / nx), .01, prof * .7, cm, cm, False, T)
    for i in range(1, ny): folha(m, ret(w, .05, 0, -h / 2 + h * i / ny), .01, prof * .7, cm, cm, False, T)


def livro(il, m, w, d, h, capa, titulo, fonte, corpo, ct, T, faixas=2, miolo='#f4ead6', cs=None):
    """livro deitado, com a lombada virada para -y. w largura da lombada, d profundidade, h grossura"""
    e = .2; lomb = cs or capa; esc_ = mis(capa, '#000000', .12)
    for z in (0, h - e): folha(m, ret(w, d, 0, .1, .18), z, e, capa, mis(capa, '#ffffff', .25), True, T)
    # páginas: três lados à mostra, levemente recuados
    g = ret(w - .5, d - .42, 0, .12)
    parede(m, g, e, h - e, miolo, T, FOLHAS)
    # lombada arredondada
    n = 10; V, F = [], []; bj = .5
    for x in (-w / 2, w / 2):
        for i in range(n + 1):
            a = math.pi * i / n; V.append((x, -d / 2 + .1 - bj * math.sin(a), h / 2 - h / 2 * math.cos(a)))
    for i in range(n): F.append((i, i + n + 1, i + n + 2, i + 1))
    m.add(V, F, lomb, 0, T)
    for k, s in ((0, 1), (n + 1, -1)):
        q = [i + k for i in range(n + 1)]; m.add(V, [tuple(q if s > 0 else q[::-1])], esc_, 0, T)

    def curva(g, ele, c):
        """imprime um desenho plano sobre a lombada curva"""
        for p in polis(g):
            b = p.bounds; ys = [-h / 2 * math.cos(math.pi * i / n) for i in range(n + 1)]   # mesmos vincos da lombada
            for y0, y1 in zip(ys[:-1], ys[1:]):
                if y1 < b[1] or y0 > b[3]: continue
                for q in polis(p.intersection(sbox(b[0] - 1, y0, b[2] + 1, y1))):
                    an, pts, tr = tria(q)
                    if not len(tr): continue
                    cs_ = np.clip(-pts[:, 1] / (h / 2), -1, 1); sn = np.sqrt(np.maximum(0, 1 - cs_ ** 2))
                    V2 = np.c_[pts[:, 0], -d / 2 + .1 - (bj + ele) * sn, h / 2 + (pts[:, 1])]
                    m.add(V2, [tuple(t) for t in tr], c, 0, T)
    curva(texto(titulo, fonte, corpo), .025, ct)
    for i in range(faixas):
        for s in (-1, 1): curva(ret(.12, h * .99, s * (w / 2 - .55 - i * .32)), .03, ct)


# ---------------------------------------------------------------- base comum das ilhas
RASO = [-1.75, -1.05, -.42]          # folhas debaixo d'água, vistas através do raso


def ilha_h(sem, R=14.6, ondas=1.5, achata=.92, extra=None, praia=1.1, alto=1.25):
    """função de altura: contorno orgânico, praia em degraus, platô e o que vier em extra(x,y)"""
    rd = Ruido(sem)

    def h(x, y):
        x = np.asarray(x, float); y = np.asarray(y, float); yy = y / achata
        r = np.hypot(x, yy); a = np.arctan2(yy, x)
        Re = R + ondas * rd.fbm(np.cos(a) * 1.6 + 5, np.sin(a) * 1.6 + 5, 3) + .35 * rd.fbm(x * .5, y * .5, 2)
        d = Re - r
        z = np.where(d < 0, d * .62, np.minimum(d / praia, 1.) * alto + np.clip(d - praia, 0, None) * .012)
        if extra is not None: z = np.where(d > 0, np.maximum(z, np.minimum(extra(x, y), d * 2.2 + .3)), z)
        return z
    return h


def seca(i):
    """cores das três folhas submersas"""
    return ['#3f9fb4', '#6cc3c8', '#a9e2da'][i]


def digitos(m, s, pts, h, c, fonte='piazzolla-900', esp=.16, giro=None):
    """algarismos em pé ao longo de um caminho"""
    L = LineString(pts); n = len(s)
    for i, ch in enumerate(s):
        d = L.length * (i + .5) / n; p = L.interpolate(d); q = L.interpolate(min(L.length, d + .05)); o = L.interpolate(max(0, d - .05)); a = math.degrees(math.atan2(q.y - o.y, q.x - o.x))
        g = texto(ch, fonte, h, 3)
        if g.is_empty: continue
        b = g.bounds; g = affinity.translate(g, 0, -b[1]) if ch not in ',.' else affinity.translate(g, 0, -b[1])
        z = p.z if p.has_z else 0
        folha(m, g, -esp / 2, esp, c if not isinstance(c, list) else c[i % len(c)], '#ffffff', True, em_pe(p.x, p.y, z, a if giro is None else giro))


def formula(m, s, pts, h, c, fonte, esp=.16, folga=.07):
    """texto em pé num caminho, com a largura de cada letra e o sinal de igual na altura do meio"""
    f, gs, cm, upm = _fonte(fonte); L = LineString(pts); av = [gs[cm[ord(ch)]].width * h / upm for ch in s]; x = (L.length - sum(av) - folga * h * (len(s) - 1)) / 2
    for ch, w in zip(s, av):
        d = x + w / 2; x += w + folga * h; p = L.interpolate(d); q = L.interpolate(min(L.length, d + .05)); o = L.interpolate(max(0, d - .05)); g = texto(ch, fonte, h, 3); b = g.bounds
        folha(m, affinity.translate(g, 0, -b[1] + (.19 * h if ch in '=-+' else 0)), -esp / 2, esp, c, '#ffffff', True, em_pe(p.x, p.y, p.z, math.degrees(math.atan2(q.y - o.y, q.x - o.x))))


def caminho(m, pts, w, z, c, t=.07, borda='#ffffff'):
    folha(m, LineString(pts).buffer(w / 2, quad_segs=8), z, t, c, borda)


def suave(pts, n=60, fechado=False):
    """Catmull-Rom"""
    P = [np.array(p, float) for p in pts]; N = len(P); r = []
    seg = N if fechado else N - 1
    for k in range(seg):
        p0 = P[(k - 1) % N] if (fechado or k > 0) else 2 * P[0] - P[1]; p1 = P[k]; p2 = P[(k + 1) % N]; p3 = P[(k + 2) % N] if (fechado or k < N - 2) else 2 * P[-1] - P[-2]
        for t in np.linspace(0, 1, max(2, n // seg), endpoint=False):
            r.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    if not fechado: r.append(P[-1])
    return [tuple(q) for q in r]


def casca(m, perfil, n, c, esp=.08, T=None, a0=0., a1=TAU, prega=0., ci=None):
    """superfície de revolução com frente e verso. perfil de baixo para cima, sem fechar no eixo"""
    torno(m, perfil, n, c, T, a0=a0, a1=a1, prega=prega)
    q = Malha('x'); torno(q, [(max(0, r - esp), z - (esp if r < 1e-6 else 0)) for r, z in perfil], n, ci if ci is not None else c, None, a0=a0, a1=a1, prega=prega)
    m.add(q.verts(), [f[::-1] for f in q.f], list(q.c), 0, T)


def onda_cor(nm):
    """cor (linear, vívida) de um comprimento de onda; ajuste de Wyman, Sloan e Shirley para as curvas CIE 1931"""
    g = lambda x, m, a, b: math.exp(-.5 * ((x - m) * (a if x < m else b)) ** 2)
    X = 1.056 * g(nm, 599.8, .0264, .0323) + .362 * g(nm, 442.0, .0624, .0374) - .065 * g(nm, 501.1, .0490, .0382)
    Y = .821 * g(nm, 568.8, .0213, .0247) + .286 * g(nm, 530.9, .0613, .0322)
    Z = 1.217 * g(nm, 437.0, .0845, .0278) + .681 * g(nm, 459.0, .0385, .0725)
    r = np.array([3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .2040 * Y + 1.0570 * Z])
    return np.clip(r, 0, None)


def srgb(l):
    l = np.clip(np.asarray(l, float), 0, 1); return np.where(l <= .0031308, l * 12.92, 1.055 * np.clip(l, 1e-6, 1) ** (1 / 2.4) - .055)


def tiras(m, borda_e, borda_d, c, esp=.05, K=0, B=0., lado=None):
    """fita entre duas polilinhas 3D de mesmo tamanho, com espessura"""
    A = np.asarray(borda_e, float); D = np.asarray(borda_d, float); n = len(A)
    nm = []
    for i in range(n):
        t = A[min(n - 1, i + 1)] - A[max(0, i - 1)]; w = D[i] - A[i]; q = np.cross(w, t); L = np.linalg.norm(q); nm.append(q / L if L > 1e-9 else np.array([0, 0, 1.]))
    nm = np.array(nm)
    if abs(nm[0][2]) > .2:
        nm[nm[:, 2] < 0] *= -1; up = np.cross(D[0] - A[0], A[1] - A[0])[2] > 0
    else: up = True      # fita em pé (bandeira): a normal calculada já é a da frente
    V = np.vstack([A, D, A - nm * esp, D - nm * esp]); F = []; C = []; lado = nucleo(c) if lado is None else lado
    for i in range(n - 1):
        a, b, a2, b2 = i, i + n, i + 1, i + 1 + n
        q = [(a, b, b2, a2), (a2 + 2 * n, b2 + 2 * n, b + 2 * n, a + 2 * n), (b, b + 2 * n, b2 + 2 * n, b2), (a2, a2 + 2 * n, a + 2 * n, a)]
        if not up: q = [f[::-1] for f in q]
        F += q; C += [c, c, lado, lado]
    e0 = [(0, 2 * n, 3 * n, n), (n - 1, 2 * n - 1, 4 * n - 1, 3 * n - 1)]
    if not up: e0 = [f[::-1] for f in e0]
    m.add(V, F + e0, C + [lado, lado], K, None, B)
