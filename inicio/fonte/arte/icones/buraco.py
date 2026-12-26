"""Contornos do disco de um buraco negro, vistos com a luz dobrada pela gravidade (geodésicas de Schwarzschild, rs = 1)"""
import numpy as np, json, contourpy, os
from shapely.geometry import Polygon, mapping
from shapely.ops import unary_union


def traca(N=800, D=60., incl=77., meia=11.5, r0=3., r1=10.):
    y, x = np.mgrid[0:N, 0:N]; X = (x + .5 - N / 2) / (N / 2) * meia; Y = -(y + .5 - N / 2) / (N / 2) * meia
    e = np.radians(90 - incl); cam = np.array([0, -D * np.cos(e), D * np.sin(e)]); f = -cam / D; dr = np.array([1., 0, 0]); up = np.cross(dr, f)
    # câmera ortográfica: raios paralelos, vindos de longe
    p = cam[:, None, None] + dr[:, None, None] * X + up[:, None, None] * Y; v = np.broadcast_to(f[:, None, None], p.shape).copy(); p = p.reshape(3, -1); v = v.reshape(3, -1)
    h2 = (np.cross(p.T, v.T) ** 2).sum(1); n = p.shape[1]; R = [np.full(n, np.nan), np.full(n, np.nan)]; k = np.zeros(n, int); vivo = np.ones(n, bool); preso = np.zeros(n, bool)
    acc = lambda q: -1.5 * h2[idx] * q / (np.sqrt((q ** 2).sum(0)) ** 5)
    for it in range(2600):
        idx = np.where(vivo)[0]
        if not len(idx): break
        q, w = p[:, idx], v[:, idx]; r = np.sqrt((q ** 2).sum(0)); dt = np.clip(.045 * r, .012, .6)
        k1v = acc(q); k1p = w; k2v = acc(q + dt / 2 * k1p); k2p = w + dt / 2 * k1v; k3v = acc(q + dt / 2 * k2p); k3p = w + dt / 2 * k2v; k4v = acc(q + dt * k3p); k4p = w + dt * k3v
        q2 = q + dt / 6 * (k1p + 2 * k2p + 2 * k3p + k4p); w2 = w + dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        cz = (q[2] * q2[2] < 0)
        if cz.any():
            t = q[2] / (q[2] - q2[2] + 1e-30); c = q + (q2 - q) * t; rc = np.hypot(c[0], c[1])
            for m in (0, 1):
                s = cz & (k[idx] == m); R[m][idx[s]] = rc[s]
            k[idx[cz]] += 1
        p[:, idx], v[:, idx] = q2, w2; r2 = np.sqrt((q2 ** 2).sum(0)); cap = r2 < 1.02; preso[idx[cap]] = True
        vivo[idx[cap | ((r2 > D * 1.6) & ((q2 * w2).sum(0) > 0)) | (k[idx] >= 2)]] = False
    return X, Y, R[0].reshape(N, N), R[1].reshape(N, N), preso.reshape(N, N)


def nivel(X, Y, R, r1, r0=3.):
    """região do céu onde se vê o disco entre os raios r0 e r1"""
    gen = contourpy.contour_generator(X[0], Y[:, 0], np.where(np.isnan(R), 1e3, np.clip(R, 0, 1e3)), fill_type='OuterOffset'); P, O = gen.filled(r0, r1); r = []
    for p, o in zip(P, O):
        an = [p[o[i]:o[i + 1]] for i in range(len(o) - 1)]
        if len(an[0]) > 40: r.append(Polygon(an[0], [q for q in an[1:] if len(q) > 40]).buffer(0))
    return unary_union([q for p in r for q in getattr(p, 'geoms', [p]) if q.area > .4]).simplify(.004)      # sem as lascas do anel de fótons


if __name__ == '__main__':
    X, Y, cima, baixo, _ = traca(); arred = lambda g: json.loads(json.dumps(mapping(g)), parse_float=lambda v: round(float(v), 3))
    d = {'cima': {str(r): arred(nivel(X, Y, cima, r)) for r in (9.6, 8.2, 7.0, 5.9, 4.95, 4.2, 3.6)}, 'baixo': {str(r): arred(nivel(X, Y, baixo, r)) for r in (9.5, 6.6, 4.9, 3.8)}}
    json.dump(d, open(os.path.dirname(os.path.abspath(__file__)) + '/buraco.json', 'w'), separators=(',', ':'))
