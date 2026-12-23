"""Física: papel preto e prata; cor só quando é luz decomposta."""
from onde import CASA, SITE
import json, base64
from papel import *
PR, CI, CL, BR = '#17181d', '#2b2d35', '#c9ced8', '#f3f4f7'


def espectro(n=51):
    d = json.load(open(SITE + 'fisica/dados/sol.json')); I = np.frombuffer(base64.b64decode(d['b']), np.uint8) * d['m'] / 255
    L = d['a'] + d['p'] * np.arange(len(I)); r = []
    for q in np.array_split(np.arange(len(I)), n):
        lm = L[q].mean(); c = onda_cor(lm); c = c / c.max(); r.append((lm, I[q].mean(), c * (.45 + .55 * min(1, onda_cor(lm).max() / .9)) * (.55 + .5 * I[q].mean())))
    return r


def faz():
    il = Ilha('fisica', -37); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(5)

    def extra(x, y):
        a = 5.4 * np.exp(-(((x + 7.2) / 5.4) ** 2 + ((y - 5.6) / 4.6) ** 2) ** 1.6) + .6
        b = 3.4 * np.exp(-(((x - 8.6) / 4.2) ** 2 + ((y - 6.4) / 3.8) ** 2) ** 1.5) + .4
        c = 2.4 * np.exp(-(((x - 1.4) / 3.2) ** 2 + ((y - 4.4) / 3.4) ** 2) ** 2)
        return np.maximum(np.maximum(a, b), c)
    h = ilha_h(8, 14.6, 1.7, .92, extra)
    niv = RASO + [.22, .74, 1.25, 1.75, 2.25, 2.75, 3.3, 3.9, 4.5, 5.1]
    R = Relevo(h, 24, niv, 300)
    R.faz(m, lambda i, z: seca(i) if i < 3 else mis(PR, '#3a3d49', .0 + .10 * ((i - 3) % 2) + .03 * (i - 3)), mv=v, bordas=lambda i, z: '#eef0f5', espaco='#0c0d11')
    # ---------------------------------------- observatório
    ox, oy = -7.2, 5.6; oz = R.chao(ox, oy); T = desl(ox, oy, oz); rb = 3.15; hb = 2.7
    torno(m, [(rb + .5, 0), (rb + .5, .22), (rb + .2, .22), (rb, .5), (rb, hb), (rb + .25, hb + .1), (rb + .25, hb + .34), (0, hb + .34)], 44, [BR, BR, CL, BR, BR, CL, CI], T)
    for k in range(16):   # pilastras
        a = 360 * k / 16; folha(v, ret(.22, hb - .55, 0, hb / 2 + .25), 0, .09, CL, BR, False, T @ rz(a) @ em_pe(0, -rb + .01, 0))
    for k in range(-2, 3):
        if k == 0: continue
        janela(il, v, T @ rz(k * 22.5 + 11.25 * np.sign(k) * 0 + 11.25) @ em_pe(0, -rb - .02, 1.65), .62, 1.1, '#ffd9a6', PR, 2.6, 2, 3)
    dr = unary_union([ret(.95, 1.6, 0, .8), circ(.475, 18, 0, 1.6)]); folha(v, dr, .02, .08, PR, CL, False, T @ em_pe(0, -rb - .02, .22)); folha(l, ret(.5, .5, 0, 1.45), .11, .01, '#ffd9a6', '#ffd9a6', False, T @ em_pe(0, -rb - .02, .22), LUZ, 2.4)
    il.luz((ox, oy - rb - .9, oz + 1.7), 34, '#ffd2a0', .3)
    zc = oz + hb + .34; rd = rb + .12
    cu = il.peca('cupula', (ox, oy, zc), fixa=1); Tc = desl(ox, oy, zc) @ rz(-90 + 14)   # a fenda olha para a frente
    pf = [(rd, 0), (rd, .35)] + [(rd * math.cos(t), .35 + rd * math.sin(t)) for t in np.linspace(.12, 1.42, 9)]
    ab = .23
    casca(cu, pf, 46, BR, .1, Tc, ab, TAU - ab, .012, '#8d2a22')
    tp = pf[-1]; torno(cu, [(tp[0], tp[1]), (tp[0] * .5, tp[1] + .12), (0, tp[1] + .14)], 40, CL, Tc)
    for s in (-1, 1):   # trilhos da fenda
        tubo(cu, [(r_ * math.cos(s * ab) * 1.012, r_ * math.sin(s * ab) * 1.012, z_) for r_, z_ in pf], .075, PR, 6, T=Tc)
    for k in range(11):  # nervuras
        a = ab + (TAU - 2 * ab) * (k + .5) / 11; tubo(cu, [(r_ * math.cos(a) * 1.01, r_ * math.sin(a) * 1.01, z_) for r_, z_ in pf], .035, CL, 4, T=Tc)
    # telescópio apontado para fora da fenda
    Tt = Tc @ desl(.2, 0, 1.1) @ ry(48)
    torno(cu, [(0, -1.3), (.5, -1.3), (.5, .5), (.42, .6), (.42, 3.1), (.56, 3.15), (.56, 3.5), (.44, 3.5), (.44, 3.2), (0, 3.2)], 22, [CI, BR, CL, BR, CL, CL, BR, PR, '#5d7fb8'], Tt)
    for z_ in (.0, 1.5, 2.6): torno(cu, [(.44 if z_ > .5 else .52, z_), (.56 if z_ < .5 else .5, z_), (.56 if z_ < .5 else .5, z_ + .14), (.44 if z_ > .5 else .52, z_ + .14)], 22, PR, Tt)
    il.luz((ox + .4, oy - .8, zc + .8), 130, '#ff4a2c', .5)   # luz vermelha, para não ofuscar quem observa
    il.anc['fenda'] = [ox, oy, zc + 2]
    # ---------------------------------------- prisma em pé e o espectro do Sol descendo até o mar
    px, py = 1.5, 4.5; pz = R.chao(px, py)
    folha(m, regular(3, 2.5, -90, px, py).buffer(.3), pz, .45, CI, BR); folha(m, regular(3, 2.1, -90, px, py), pz + .45, .3, PR, BR)
    pb, ph, pr = pz + .75, 6.6, 1.55; tri = regular(3, pr, -90, px, py); q = np.array(tri.exterior.coords)[:-1]
    pm = il.m('prisma', 'vert')
    for i in range(3):
        a, b = q[i], q[(i + 1) % 3]
        for k in range(6):
            z0, z1 = pb + ph * k / 6, pb + ph * (k + 1) / 6; f = k / 5
            pm.add([(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)], [(0, 1, 2, 3)], mis('#7fa6e6', '#e8f1ff', .25 + .5 * f + .1 * i), LUZ, None, .42 + .22 * f)
        for s in (0,): cil(v, (a[0], a[1], pb), (a[0], a[1], pb + ph), .07, '#ffffff', 6)
    for z_ in (pb, pb + ph): tubo(v, [(p[0], p[1], z_) for p in q], .07, '#ffffff', 6, fechado=True)
    folha(pm, tri, pb + ph - .01, .02, '#f4f8ff', '#ffffff', True, None, LUZ, .9)
    il.luz((px, py, pb + ph * .55), 150, '#bcd6ff', .6)
    # feixe branco que chega ao prisma
    cil(l, (ox + 2.9, oy - 1.6, oz + 2.4), (px - .7, py - .4, pb + ph * .52), .055, '#ffffff', 6, K=LUZ, B=3.2)
    caixa(v, ox + 2.95, oy - 1.62, oz + 1.5, .7, .7, 1.1, CI, giro=20); cil(v, (ox + 2.95, oy - 1.62, oz - 1.2), (ox + 2.95, oy - 1.62, oz + 1.5), .1, CL, 7)
    E = espectro(51); n = len(E)
    CT = np.array(suave([(px + .55, py - .95, pb + ph * .50), (px + 1.7, py - 3.4, pb + ph * .30), (px + 3.4, py - 7.0, 2.7), (px + 5.1, py - 11.0, 2.15), (px + 7.0, py - 15.6, 1.0), (px + 7.9, py - 18.2, .34)], 40)); L = len(CT)
    tg = np.gradient(CT, axis=0); lat = np.c_[tg[:, 1], -tg[:, 0]]; lat /= np.linalg.norm(lat, axis=1)[:, None]; lat = -lat      # para a direita de quem desce
    S = np.linspace(0, 1, L); W = .95 + 7.6 * S ** 1.25
    for i, (lm, it, c) in enumerate(E):
        f0, f1 = i / n - .5, (i + .9) / n - .5; fim = int(L * (.80 + .20 * min(1, it / .92) ** 2.2 * (1 if i % 2 else .985))); fim = max(12, min(L, fim))
        # vermelho à esquerda, violeta à direita
        g = lambda f: np.c_[CT[:fim, 0] - lat[:fim, 0] * W[:fim] * f, CT[:fim, 1] - lat[:fim, 1] * W[:fim] * f, CT[:fim, 2] + .10 * np.sin(S[:fim] * 9 + i * .35) * S[:fim]]
        tiras(l, g(-f0), g(-f1), srgb(c), .05, LUZ, 1.25)
    for k in range(7):
        i = int((k + .5) / 7 * n); c = srgb(E[i][2])
        for s in (.35, .62, .88):
            j = int(L * s) - 1; f = i / n - .5; p = (CT[j, 0] + lat[j, 0] * W[j] * f, CT[j, 1] + lat[j, 1] * W[j] * f, CT[j, 2] + .5); il.luz(p, 26 * (.6 + s), c, .45)
            il.luz((p[0], p[1], CT[j, 2] - .55), 16 * (.6 + s), c, .4)
    for s in (.36, .52, .68, .82):   # cavaletes
        j = int(L * s)
        for f in (-.42, .42):
            x, y = CT[j, 0] + lat[j, 0] * W[j] * f, CT[j, 1] + lat[j, 1] * W[j] * f; cil(v, (x, y, -1.4), (x, y, CT[j, 2] - .1), .07, CL, 6)
        a = CT[j] + np.r_[lat[j] * W[j] * .5, -.12]; b = CT[j] - np.r_[lat[j] * W[j] * .5, .12]; cil(v, a, b, .06, CL, 6)
    # ---------------------------------------- pêndulos de comprimentos escolhidos (51 a 65 balanços por minuto, em escala)
    bx, by, bz = -8.6, -4.4, 1.25; Tg = desl(bx, by, bz) @ rz(58); comp = 7.2; alt = 4.9
    for s in (-1, 1):
        for q_ in (-1, 1): cil(v, (s * comp / 2, q_ * 1.35, 0), (s * comp / 2, 0, alt), .11, BR, 8, T=Tg)
        cil(v, (s * comp / 2, -.75, alt * .44), (s * comp / 2, .75, alt * .44), .06, CL, 6, T=Tg)
    cil(v, (-comp / 2 - .4, 0, alt), (comp / 2 + .4, 0, alt), .12, BR, 10, T=Tg)
    folha(m, ret(comp + 1.6, 3.4, 0, 0, .25), .0, .12, CI, BR, True, Tg)
    N = 15
    for i in range(N):
        osc = 51 + i; Lp = 3.7 * (51 / osc) ** 2; u = -comp / 2 + .5 + (comp - 1.) * i / (N - 1); c = srgb(E[int((i + .5) / N * n)][2])
        tp = aplica(Tg, [(u, 0, alt)])[0]; pc = il.peca(f'pend{i}', tuple(tp), osc=osc, dir=58)
        cil(pc, (u, 0, alt), (u, 0, alt - Lp + .2), .018, CL, 4, T=Tg); esfera(pc, (u, 0, alt - Lp), .235, mis(c, '#ffffff', .1), 14, T=Tg)
    il.luz(aplica(Tg, [(0, -2.2, .7)])[0], 70, '#ffe1bd', .4); il.luz(aplica(Tg, [(0, 2.4, .9)])[0], 55, '#ffe1bd', .4)
    # ---------------------------------------- planetário mecânico
    qx, qy, qz = -1.7, -3.5, 1.25; torno(v, [(0, 0), (1.05, 0), (1.05, .18), (.5, .34), (.16, .6), (.13, 2.3), (.22, 2.35), (.22, 2.5), (0, 2.5)], 22, [BR, BR, CL, CL, BR, CL, CL, CL], desl(qx, qy, qz))
    esfera(l, (qx, qy, qz + 3.15), .66, '#ffc65c', 20, LUZ, B=2.7); il.luz((qx, qy, qz + 3.15), 300, '#ffcf8a', .66); il.anc['sol'] = [qx, qy, qz + 3.15]
    for k, (r_, z_, rp, c, a, per) in enumerate(((1.45, 2.5, .13, '#b9a58c', 200, 2.4), (2.05, 2.35, .21, '#ecd2a0', 80, 6.2), (2.75, 2.2, .24, '#4d86d6', 320, 10.), (3.35, 2.05, .17, '#d2613a', 150, 18.8), (4.25, 1.9, .5, '#d9b48a', 262, 40.), (5.3, 1.75, .42, '#e6cf98', 24, 66.))):
        pc = il.peca(f'plan{k}', (qx, qy, qz), per=per); M = desl(qx, qy, qz) @ rz(a)
        cil(pc, (.1, 0, z_), (r_, 0, z_), .035, CL, 6, T=M); torno(pc, [(.16, z_ - .07), (.24, z_ - .07), (.24, z_ + .07), (.16, z_ + .07)], 14, BR, M); cil(pc, (r_, 0, z_), (r_, 0, z_ + .95 - rp), .03, CL, 5, T=M)
        esfera(pc, (r_, 0, z_ + .95), rp, c, 16, T=M)
        if k == 2: esfera(pc, (r_ + .42, .1, z_ + 1.02), .07, BR, 8, T=M); tubo(pc, [(r_ + .42 * math.cos(t), .42 * math.sin(t), z_ + .98) for t in np.linspace(0, TAU, 19)[:-1]], .012, CL, 4, T=M, fechado=True)
        if k == 5:
            Q = M @ desl(r_, 0, z_ + .95) @ rx(24)
            folha(pc, circ(.86, 40).difference(circ(.56, 40)), -.012, .024, '#f1e2bd', '#ffffff', True, Q)
        if k == 4:
            for zz in (-.17, .06, .2): torno(pc, [(math.sqrt(max(0, .5 ** 2 - zz ** 2)) + .008, zz - .035), (math.sqrt(max(0, .5 ** 2 - (zz + .035) ** 2)) + .008, zz + .035)], 18, '#a9714a', M @ desl(r_, 0, z_ + .95))
    for r_ in (1.45, 2.05, 2.75, 3.35, 4.25, 5.3): folha(v, circ(r_ + .02, 60, qx, qy).difference(circ(r_ - .02, 60, qx, qy)), qz, .03, '#8b90a0', '#8b90a0', False)
    # ---------------------------------------- bola quicando, uma imagem a cada instante
    x, z, vx, vz, g, dt = -3.6, 7.6, 2.6, 5.4, 9.8, .125; piso = 3.45; k = 0; y = 8.4; B0 = []
    while x < 13.2 and k < 70:
        B0.append((x, y, z)); vz -= g * dt; z += vz * dt; x += vx * dt; k += 1
        if z < piso + .3 and vz < 0: z = piso + .3; vz = -vz * .83; piso = max(1.6, piso - .55)
    for i, p in enumerate(B0):
        f = i / len(B0); c = mis('#6a7182', '#ffffff', f ** .7)
        if f > .55: esfera(l, p, .27, mis('#aebfe6', '#ffffff', f), 14, LUZ, B=.25 + 1.1 * f)
        else: esfera(v, p, .27, c, 14)
        cil(v, (p[0], p[1], h(p[0], p[1]) if h(p[0], p[1]) > 0 else -1), (p[0], p[1], p[2] - .25), .014, '#7d8496', 4, tampa=False)
    il.luz(B0[-1], 60, '#dfe8ff', .4)
    # ---------------------------------------- radiotelescópio
    dx, dy = 9.4, 5.4; dz = R.chao(dx, dy); alt = 3.4
    for a in range(4):
        t = math.radians(45 + 90 * a); cil(v, (dx + 1.35 * math.cos(t), dy + 1.35 * math.sin(t), dz), (dx + .3 * math.cos(t), dy + .3 * math.sin(t), dz + alt), .08, CL, 6)
        for zz in (.33, .66):
            r0 = 1.35 - 1.05 * zz; t2 = math.radians(135 + 90 * a); cil(v, (dx + r0 * math.cos(t), dy + r0 * math.sin(t), dz + alt * zz), (dx + r0 * math.cos(t2), dy + r0 * math.sin(t2), dz + alt * zz), .045, CL, 5)
    pr_ = il.peca('prato', (dx, dy, dz + alt), fixa=1); Td = desl(dx, dy, dz + alt + .35) @ rz(-28) @ rx(50); rp = 2.75
    pf = [(rp * f, .16 + 1.15 * f * f) for f in np.linspace(.04, 1, 9)]
    q = Malha('x'); torno(q, pf, 40, BR); pr_.add(q.verts(), [f[::-1] for f in q.f], list(q.c), 0, Td); torno(pr_, [(r_, z_ - .07) for r_, z_ in pf], 40, CL, Td)
    tubo(pr_, [(rp * math.cos(TAU * i / 40), rp * math.sin(TAU * i / 40), 1.29) for i in range(40)], .07, PR, 6, T=Td, fechado=True)
    for k in range(16): tubo(pr_, [(r_ * math.cos(TAU * k / 16), r_ * math.sin(TAU * k / 16), z_ + .012) for r_, z_ in pf], .018, '#9aa1b1', 3, T=Td)
    for a in range(3): t = TAU * a / 3 + .5; cil(pr_, (rp * .8 * math.cos(t), rp * .8 * math.sin(t), .9), (0, 0, 2.75), .035, PR, 5, T=Td)
    cil(pr_, (0, 0, 2.6), (0, 0, 3.0), .16, PR, 10, T=Td); esfera(l, aplica(Td, [(0, 0, 3.05)])[0], .1, '#ff3a26', 8, LUZ, B=5); cil(pr_, (0, 0, -.5), (0, 0, .2), .45, CI, 12, .3, T=Td)
    il.luz((dx - 1.6, dy - 3.4, dz + 1.2), 90, '#dbe6ff', .4); il.luz(aplica(Td, [(0, 0, 2.2)])[0], 40, '#dbe6ff', .3)
    # ---------------------------------------- constelações no chão: Cruzeiro do Sul, Órion e Escorpião
    D = CASA + 'web/node_modules/d3-celestial/data/'
    lin_ = {f['id']: f['geometry']['coordinates'] for f in json.load(open(D + 'constellations.lines.json'))['features']}; est = [(f['geometry']['coordinates'], f['properties']['mag']) for f in json.load(open(D + 'stars.6.json'))['features']]
    for nome, X, Y, esc_, gi in (('Ori', 5.4, 1.6, .20, 0), ('Cru', -11.9, -1.0, .34, 20), ('Sco', -3.6, -8.6, .125, 95)):
        P = [p for s in lin_[nome] for p in s]; ce = np.mean(P, axis=0); cd = math.cos(math.radians(ce[1])); a = math.radians(gi)

        def pj(p):
            u, w = -((p[0] - ce[0] + 180) % 360 - 180) * cd * esc_, (p[1] - ce[1]) * esc_; return X + u * math.cos(a) - w * math.sin(a), Y + u * math.sin(a) + w * math.cos(a)
        for s in lin_[nome]:
            for p0, p1 in zip(s[:-1], s[1:]):
                a0, a1 = pj(p0), pj(p1); zz = R.chao(*a0)
                if zz < 1 or abs(zz - R.chao(*a1)) > .01: continue
                folha(v, LineString([a0, a1]).buffer(.022, cap_style=2), zz, .02, '#9aa6c8', '#9aa6c8', False)
        r0 = max(np.hypot(np.array([pj(p) for p in P]) [:, 0] - X, np.array([pj(p) for p in P])[:, 1] - Y)) + .15
        for co, mg in est:
            if abs((co[0] - ce[0] + 180) % 360 - 180) > 25 or abs(co[1] - ce[1]) > 25 or mg > 4.4: continue
            u = pj(co)
            if math.hypot(u[0] - X, u[1] - Y) > r0 or R.chao(*u) < 1: continue
            folha(l, estrela(4, .30 - .045 * mg, .11 - .017 * mg, 45), R.chao(*u) + .02, .02, '#dfe9ff', '#dfe9ff', False, desl(u[0], u[1], 0), LUZ, 1.9 - .3 * mg)
    # ---------------------------------------- leis escritas na borda
    bd = lambda a0, a1: [(12.7 * math.cos(math.radians(a)), 11.2 * math.sin(math.radians(a)), 1.25) for a in np.linspace(a0, a1, 30)]
    formula(v, 'F=ma', bd(203, 229), 1.75, BR, 'np'); formula(v, 'E=mc', bd(261.5, 286), 1.75, BR, 'np')
    p = bd(287.6, 288)[0]; folha(v, texto('2', 'np', .95, 3), -.07, .14, BR, '#ffffff', True, em_pe(p[0], p[1] + .05, 1.25 + 1.22, 16))
    # ---------------------------------------- pinheiros de papel cinza e postes
    for x, y, r, a in ((-12.4, 4.2, .9, 3.6), (-11.4, 9.2, 1.0, 4.2), (-3.0, 10.6, .95, 3.8), (-12.9, 1.6, .7, 2.6), (4.6, 10.2, 1., 4.0), (12.9, 2.2, .85, 3.2), (12.6, 7.4, .9, 3.5), (5.6, 7.6, .8, 3.0), (-2.9, 4.6, .7, 2.5)):
        z = R.chao(x, y); prega(v, x, y, z, r, a, mis('#5b6274', '#8b93a8', rn.random()), 12, camadas=4, tronco=CL)
    cais(il, -4.0, -12.2, 5.4, -6, '#9ea5b5', 2.3, .8)
    for x, y in ((-6.0, -9.9), (-2.1, -10.6), (-12.0, -6.4), (-4.6, 1.6), (4.4, -1.6)): poste(il, x, y, R.chao(x, y), 1.8, CL, '#ffe0b4', 24, .17)
    il.luz((-10, -26, 16), 1500, '#ffdcb8', 3, alvo=(-3, 2, 3), ang=52); il.luz((-6, -13, 12), 500, '#ffe6cc', 2, alvo=(-7, 5, 8), ang=50)
    il.anc['rotulo'] = [-1, 4, 17]; il.h = h
    return il
