"""O que navega: barquinho de papel, pássaros dobrados, boias, lanternas flutuantes, garrafa com recado e a baleia."""
from papel import *
from papel import TEXTO


def faz():
    il = Ilha('comum', 0); D = 60
    # ---------------------------------------- barquinho: uma folha impressa, dobrada (proa para +y)
    pc = il.peca('barco', (0, 0, 0)); pc.vaza = True; F = '#fffdf8'
    def face(pts, c=F, K=TEXTO, dentro=True, e=.03):
        P = np.array(pts, float); n = np.cross(P[1] - P[0], P[2] - P[0]); n /= np.linalg.norm(n); k = len(P)
        pc.add(P + n * e / 2, [tuple(range(k))], c, K)
        if dentro: pc.add(P - n * e / 2, [tuple(range(k - 1, -1, -1))], mis(c, '#e9e3d6', .4), 0); pc.add(np.vstack([P + n * e / 2, P - n * e / 2]), [(i + k, (i + 1) % k + k, (i + 1) % k, i) for i in range(k)], '#ffffff', 0)
    B, S = (0, 2.05, 1.12), (0, -2.05, 1.12); K1, K2 = (0, 1.0, -.30), (0, -1.0, -.30)
    for s in (1, -1):
        M, R = (s * .46, 0, -.30), (s * .86, 0, .70); o = 1 if s > 0 else -1
        for f in ((B, R, M), (B, M, K1), (R, S, K2), (R, K2, M)): face(f[::-o])
        # aba dobrada na beirada
        R2, B2, S2 = (s * .80, 0, .42), (s * .06, 1.80, .80), (s * .06, -1.80, .80); q = np.array([s * .035, 0, .0])
        for f in ((B, B2, R2, R), (R, R2, S2, S)):
            P = [np.array(p) + q for p in f]; face(P[::o], '#ffffff', 0, False)
    face([K1, (.46, 0, -.30), K2, (-.46, 0, -.30)][::-1])
    # vela central
    T = (0, 0, 2.05); a, b = (0, 1.02, .30), (0, -1.02, .30); c1, c2 = (.40, 0, .22), (-.40, 0, .22)
    for f in ((T, c1, a), (T, a, c2), (T, c2, b), (T, b, c1)): face(f[::-1], dentro=False)
    # lanterninha pendurada na proa
    cil(pc, (0, 1.55, .85), (0, 1.72, 2.25), .028, '#6b4a34', 6); cil(pc, (0, 1.72, 2.25), (0, 2.08, 2.33), .022, '#6b4a34', 6); cil(pc, (0, 2.06, 2.32), (0, 2.06, 2.16), .01, '#6b4a34', 4)
    torno(pc, [(0, 1.78), (.13, 1.80), (.17, 1.90), (.17, 2.02), (.13, 2.12), (0, 2.14)], 12, '#ffd08a', desl(0, 2.06, 0), LUZ, 5.5)
    il.luz((0, 1.55, 1.75), 26, '#ffc27a', .16); il.luz((0, -.35, .95), 7, '#ffc88a', .2)
    # ---------------------------------------- pássaro dobrado
    pc = il.peca('tsuru', (D, 0, 0)); tsuru(pc, desl(D, 0, 0), '#ffffff')
    # ---------------------------------------- boias de canal
    for k, (nome, c, cl) in enumerate((('boiav', '#d8402f', '#ff6a4a'), ('boiaa', '#1f8a5a', '#6affb0'))):
        x = D * (2 + k); pc = il.peca(nome, (x, 0, 0)); Q = desl(x, 0, 0)
        torno(pc, [(0, -.45), (.85, -.4), (.95, -.05), (.95, .22), (.78, .34), (0, .34)], 20, [c, c, c, '#ffffff', c], Q); n_ = 4
        for a_ in range(n_):
            t0, t1 = math.radians(45 + 90 * a_), math.radians(135 + 90 * a_); P0, P1 = (x + .58 * math.cos(t0), .58 * math.sin(t0), .3), (x + .22 * math.cos(t0), .22 * math.sin(t0), 1.75); R0, R1 = (x + .58 * math.cos(t1), .58 * math.sin(t1), .3), (x + .22 * math.cos(t1), .22 * math.sin(t1), 1.75)
            cil(pc, P0, P1, .05, c, 6); mid = lambda A, B_, f: tuple(A[q] * (1 - f) + B_[q] * f for q in range(3)); cil(pc, mid(P0, P1, .38), mid(R0, R1, .38), .035, c, 5); cil(pc, mid(P0, P1, .72), mid(R0, R1, .72), .035, c, 5); cil(pc, mid(P0, P1, .05), mid(R0, R1, .38), .028, c, 4)
        if k == 0: torno(pc, [(.30, .95), (.42, .95), (.40, 1.35), (.28, 1.35)], 4, '#ffffff', Q)
        else: torno(pc, [(.40, .95), (.42, .95), (.42, 1.35), (.40, 1.35)], 14, '#ffffff', Q)
        torno(pc, [(0, 1.72), (.34, 1.72), (.34, 1.82), (0, 1.82)], 14, c, Q); esfera(pc, (x, 0, 2.02), .19, cl, 12, LUZ, B=4.5); il.luz((x + .5, .5, 2.02), 6, cl, .2)
    # ---------------------------------------- lanterna que boia
    x = D * 4; pc = il.peca('lanterna', (x, 0, 0)); caixa(pc, x, 0, -.08, .95, .95, .14, '#7a5138'); caixa(pc, x, 0, .06, .62, .62, .86, '#ffc679', K=LUZ, B=2.3)
    for a_ in (-1, 1):
        for b_ in (-1, 1): caixa(pc, x + a_ * .32, b_ * .32, .06, .05, .05, .9, '#5a3a28')
    for g in range(4):
        for z in (.08, .92): caixa(pc, 0, -.33, z, .7, .05, .05, '#5a3a28', desl(x, 0, 0) @ rz(90 * g))
    il.luz((x + .8, 0, .5), 8, '#ffc27a', .2); il.luz((x - .8, 0, .5), 8, '#ffc27a', .2)
    # ---------------------------------------- garrafa com recado
    x = D * 5; pc = il.peca('garrafa', (x, 0, 0)); Q = desl(x, 0, .12) @ rx(-68)
    torno(pc, [(0, -1.1), (.40, -1.1), (.44, -1.0), (.44, .35), (.17, .85), (.15, 1.35), (.2, 1.38), (.2, 1.5), (0, 1.5)], 20, '#8fd6c4', Q); cil(pc, (0, 0, 1.45), (0, 0, 1.72), .13, '#b98552', 10, T=Q)
    torno(pc, [(.20, -.85), (.20, .30)], 14, '#fffdf5', Q @ desl(0, .27, 0)); folha(pc, ret(.62, .95), .455, .02, '#fffdf5', '#ffffff', False, Q @ desl(0, 0, -.35) @ rx(-90) @ ry(0), TEXTO); folha(pc, ret(.74, 1.08), .44, .01, '#ffffff', '#ffffff', False, Q @ desl(0, 0, -.35) @ rx(-90))
    il.luz((x + .6, -.9, 1.3), 6, '#ffe0b0', .2)
    # ---------------------------------------- baleia de papel azul, 15 m, cabeça para +y
    x = D * 7; pc = il.peca('baleia', (x, 0, 0)); ny = 15; nr = 14; V = []; AZ, BC = '#2a4f96', '#dfe8fb'
    ys = np.linspace(7.6, -7.2, ny); raio = [.25, 1.35, 1.95, 2.25, 2.35, 2.3, 2.15, 1.95, 1.7, 1.42, 1.12, .84, .6, .42, .3]
    for i, y in enumerate(ys):
        zc = .10 * math.sin(i * .42) + (.9 * max(0, (i - 9) / 5) ** 2); r = raio[i]
        for j in range(nr):
            a_ = TAU * j / nr + math.pi / nr; V.append((x + r * 1.02 * math.cos(a_), y, zc + r * (.80 if math.sin(a_) > 0 else .92) * math.sin(a_)))
    Fc, C = [], []
    for i in range(ny - 1):
        for j in range(nr):
            k = (j + 1) % nr; f = (i * nr + j, i * nr + k, (i + 1) * nr + k, (i + 1) * nr + j); m_ = math.sin(TAU * (j + 1) / nr); q = [f[::-1]] if False else [f]
            Fc += [(f[0], f[1], f[2]), (f[0], f[2], f[3])]; c = BC if m_ < -.32 and i < 10 else AZ
            if c == BC and j % 2: c = mis(BC, AZ, .18)
            C += [c, mis(c, '#ffffff', .07) if (i + j) % 2 else mis(c, '#000000', .08)]
    Fc.append(tuple(range(nr))[::-1]); C.append(cor(AZ)); pc.add(V, Fc, [cor(c) for c in C])
    for s in (-1, 1):
        nad = Polygon([(0, 0), (s * 1.6, -.9), (s * 3.1, -2.6), (s * 2.9, -3.0), (s * 1.2, -2.0), (0, -1.4)]).buffer(0); folha(pc, nad, -.07, .14, AZ, BC, True, desl(x + s * 1.75, 3.6, -.9) @ ry(s * 24))
        cau = Polygon([(0, .5), (s * 1.3, .2), (s * 2.9, -1.1), (s * 2.5, -1.35), (s * 1.0, -.9), (0, -.75)]).buffer(0); folha(pc, cau, -.07, .14, AZ, BC, True, desl(x, -7.3, 1.05) @ ry(-s * 9) @ rx(-8))
        esfera(pc, (x + s * 1.86, 5.5, .05), .14, '#0c1530', 10); esfera(pc, (x + s * 1.95, 5.54, .10), .05, '#ffffff', 6)
        tubo(pc, [(x + s * q_[0], q_[1], q_[2]) for q_ in ((.28, 7.62, -.15), (1.1, 6.9, -.45), (1.75, 5.9, -.62), (2.05, 5.0, -.45))], .03, '#16306a', 4)
    il.R = None
    return il
