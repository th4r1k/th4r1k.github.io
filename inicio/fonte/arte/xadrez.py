"""Xadrez: tabuleiro erguido sobre azulejos azuis; peças de cartão encaixado, com luz por dentro, jogam uma partida clássica."""
from papel import *
AZ, BR, ES, CE = '#1f49b6', '#f6f7fb', '#122a6e', '#8fb0f2'
LADO = 2.05          # casa do tabuleiro


def azulejo(i):
    """módulos geométricos: devolve [(polígono, cor)] num quadrado de lado 1 centrado"""
    q = ret(1, 1); r = []
    if i == 0: r = [(circ(1, 40, -.5, -.5).intersection(q), AZ), (circ(.5, 30, -.5, -.5).intersection(q), BR)]
    elif i == 1: r = [(Polygon([(-.5, -.5), (.5, -.5), (.5, .5)]), AZ)]
    elif i == 2: r = [(circ(.36, 30), AZ), (circ(.17, 20), BR)]
    elif i == 3: r = [(unary_union([ret(1, .32), ret(.32, 1)]), AZ)]
    elif i == 4: r = [(unary_union([circ(.5, 30, -.5, .0).intersection(q), circ(.5, 30, .5, 0).intersection(q)]), AZ)]
    elif i == 5:
        o = circ(.62, 40, .0, .45).intersection(circ(.62, 40, .0, -.45)); r = [(o, AZ), (affinity.rotate(o, 90, origin=(0, 0)), AZ), (circ(.13, 16), BR)]
    elif i == 6: r = [(unary_union([Polygon([(-.5, -.5), (0, -.5), (-.5, 0)]), Polygon([(.5, .5), (0, .5), (.5, 0)])]), AZ), (LineString([(-.5, .5), (.5, -.5)]).buffer(.11, cap_style=2).intersection(q), AZ)]
    else: r = [(sbox(-.5, -.5, 0, .5), AZ), (circ(.5, 30, 0, 0).intersection(sbox(0, -1, 1, 1)).intersection(q), AZ)]
    return r


PERFIS = {  # (raio, altura) de cada peça torneada, em casas
    'P': [(.0, 0), (.30, 0), (.31, .07), (.25, .13), (.17, .22), (.115, .45), (.105, .52), (.19, .56), (.19, .60), (.11, .63), (.15, .68), (.185, .77), (.175, .86), (.12, .94), (0, .97)],
    'B': [(.0, 0), (.33, 0), (.34, .08), (.27, .15), (.18, .26), (.12, .62), (.11, .80), (.21, .85), (.21, .89), (.12, .93), (.17, 1.02), (.185, 1.12), (.15, 1.24), (.07, 1.35), (.045, 1.38), (.06, 1.42), (.045, 1.46), (0, 1.48)],
    'R': [(.0, 0), (.34, 0), (.35, .08), (.28, .15), (.21, .26), (.175, .62), (.18, .72), (.27, .78), (.275, .98), (.19, .98), (.19, .88), (0, .88)],
    'Q': [(.0, 0), (.36, 0), (.37, .08), (.30, .16), (.20, .30), (.125, .80), (.115, 1.05), (.23, 1.10), (.23, 1.14), (.13, 1.18), (.17, 1.32), (.25, 1.50), (.20, 1.52), (.09, 1.55), (.075, 1.60), (.05, 1.67), (0, 1.69)],
    'K': [(.0, 0), (.37, 0), (.38, .08), (.31, .16), (.21, .30), (.135, .85), (.125, 1.12), (.24, 1.17), (.24, 1.21), (.14, 1.25), (.18, 1.40), (.23, 1.56), (.18, 1.62), (0, 1.66)],
}


def peca(pc, tipo, T, c, c2, brilho, m_luz):
    """cartão encaixado: fatias em volta do eixo, anéis e um miolo aceso"""
    s = LADO
    if tipo == 'N':
        # cavalo: silhueta em camadas paralelas
        g = Polygon(suave([(-.26, .16), (-.25, .30), (-.10, .52), (-.02, .70), (-.13, .66), (-.27, .57), (-.37, .62), (-.38, .72), (-.27, .86), (-.17, 1.02), (-.10, 1.12), (-.07, 1.26), (.0, 1.15), (.12, 1.08), (.25, .90), (.29, .66), (.25, .36), (.25, .16)], 70)).buffer(0)
        g = affinity.scale(g, s, s, origin=(0, 0))
        for k in range(-3, 4):
            e = .062 * s * k; f = 1 - .055 * abs(k); gg = g if k == 0 else g.buffer(-.035 * s * abs(k)); gg = limpa(gg, .012)
            if gg.is_empty: continue
            folha(pc, gg, e - .023 * s, .046 * s, c if k % 2 == 0 else c2, nucleo(c, .55), True, T @ rx(90))
        for sg in (-1, 1): folha(pc, circ(.028 * s, 10, -.155 * s, .90 * s), 0, .02, ES if c == BR or brilho > .5 else BR, BR, True, T @ rx(90) @ desl(0, 0, sg * .195 * s + (-.02 if sg < 0 else 0)))
        torno(pc, [(0, 0), (.35 * s, 0), (.36 * s, .08 * s), (.29 * s, .15 * s), (.27 * s, .18 * s), (0, .18 * s)], 24, c, T)
        return
    pf = PERFIS[tipo]; n = 12 if tipo in 'KQ' else 10
    P = [(r * s, z * s) for r, z in pf]
    torno(pc, [(0, 0), (P[1][0], 0), (P[2][0], P[2][1]), (P[3][0], P[3][1]), (P[4][0] * .96, P[4][1]), (0, P[4][1])], 24, c, T)
    corpo = [(r, z) for r, z in P if z >= P[4][1] - 1e-6]
    if corpo[0][0] > 0: corpo = [(0, corpo[0][1])] + corpo
    if corpo[-1][0] > 0: corpo = corpo + [(0, corpo[-1][1])]
    alma = .32
    for k in range(n):
        a = 360 * k / n; g = [(r, z) for r, z in corpo]; e = .032 * s
        V, F = [], []
        q = len(g)
        for sgn in (-1, 1): V += [(r, sgn * e / 2, z) for r, z in g]
        F = [tuple(range(q)), tuple(range(2 * q - 1, q - 1, -1))] + [(i + q, i + 1 + q, i + 1, i) for i in range(q - 1)]
        pc.add(V, F, [c, c] + [nucleo(c, .5)] * (q - 1), 0, T @ rz(a))
    if brilho > 0:   # miolo aceso entre as fatias
        torno(pc, [(0, P[4][1])] + [(max(.02, r * .55), z) for r, z in corpo[1:-1]] + [(0, corpo[-1][1] * .985)], 10, '#ffcf8a' if brilho > .5 else '#7fa4ff', T, LUZ, brilho)
    # discos de encaixe
    for f in ((.40, .62) if tipo in 'PR' else (.32, .50, .68)):
        z = P[-1][1] * f; r = np.interp(z, [p[1] for p in P[1:-1]], [p[0] for p in P[1:-1]]); torno(pc, [(0, z), (r * .985, z), (r * .985, z + .03 * s), (0, z + .03 * s)], 24, c2, T)
    if tipo == 'R':
        for k in range(5): caixa(pc, 0, 0, .98 * s, .09 * s, .16 * s, .10 * s, c, T @ rz(72 * k) @ desl(0, -.225 * s, 0))
    if tipo == 'Q':
        for k in range(9): esfera(pc, (.215 * s * math.cos(TAU * k / 9), .215 * s * math.sin(TAU * k / 9), 1.53 * s), .034 * s, c, 8, T=T)
    if tipo == 'K':
        for w, h_, z in ((.055, .24, 1.77), (.17, .055, 1.79)): folha(pc, ret(w * s, h_ * s, 0, z * s), -.022 * s, .044 * s, c, nucleo(c), True, T @ rx(90))


def torre(il, x, y, z, c, h_, giro=0):
    v = il.m('pecas', 'vert'); m = il.m(); T = desl(x, y, z) @ rz(giro)
    torno(m, [(1.15, 0), (1.15, .25), (.95, .5), (.88, h_), (1.2, h_ + .35), (1.2, h_ + .85), (.98, h_ + .85), (.98, h_ + .5), (0, h_ + .5)], 28, [ES, ES, c, c, c, BR, BR, c], T)
    for k in range(8): caixa(v, 0, -1.09, h_ + .85, .42, .22, .4, BR, T @ rz(45 * k))
    for zz, a in ((h_ * .36, 0), (h_ * .72, 0), (h_ * .55, 90), (h_ * .55, -90)):
        g = unary_union([ret(.34, .5), circ(.17, 14, 0, .25)]); q = T @ rz(a) @ em_pe(0, -.925, zz); folha(il.m('luzes', 'vert'), g, 0, .03, '#ffce86', '#ffce86', False, q, LUZ, 3.); folha(v, g.buffer(.07).difference(g), 0, .06, BR, BR, False, q)
    il.luz(aplica(T, [(0, -1.7, h_ * .5)])[0], 22, '#ffc27c', .25)
    cil(v, (x, y, z + h_ + .5), (x, y, z + h_ + 3.0), .05, BR, 6)
    pc = il.peca(f'flam{len([k for k in il.malhas if k.startswith("flam")])}', (x, y, z + h_ + 2.6)); tiras(pc, [(x + .05 + i * .22, y + .13 * math.sin(i * .9), z + h_ + 2.95 - .0045 * i * i) for i in range(9)], [(x + .05 + i * .22, y + .13 * math.sin(i * .9), z + h_ + 1.95 + .0085 * i * i) for i in range(9)], CE if c != BR else AZ, .03)


INICIO = 'RNBQKBNR'


def faz():
    il = Ilha('xadrez', 8); m = il.m(); v = il.m('pecas', 'vert'); l = il.m('luzes', 'vert'); rn = np.random.default_rng(6)
    cx, cy, zb = 0., 1.6, 3.35; S = LADO; M8 = 8 * S

    def extra(x, y):
        a = 2.9 * sua(10.2, 9.2, np.maximum(np.abs(x - cx), np.abs(y - cy) + .2)); return a
    h = ilha_h(31, 14.8, 1.3, .93, extra)
    niv = RASO + [.22, .74, 1.25, 1.75]
    R = Relevo(h, 24, niv); R.faz(m, lambda i, z: seca(i) if i < 3 else ['#dfe8fb', '#b9ccf6', '#7f9fea', '#5a80e0'][i - 3], mv=v)
    # ---------------------------------------- pódio revestido de azulejos
    w = M8 + 1.3; z0 = 1.75; hp = zb - .2 - z0
    folha(m, ret(w + 1.1, w + 1.1, cx, cy, .25), z0, .22, ES, BR); folha(m, ret(w + .5, w + .5, cx, cy, .2), zb - .2, .2, BR, '#ffffff')
    parede(m, ret(w, w, cx, cy), z0 + .2, zb - .2, BR)
    un = hp - .22; k = 0
    for lado in range(4):
        n = int(w / un); T = desl(cx, cy, z0 + .22 + un / 2) @ rz(90 * lado) @ em_pe(0, -w / 2 - .005, 0)
        for i in range(n):
            u = (i + .5) * un - n * un / 2
            for g, c in azulejo(int(rn.integers(8))): folha(v, limpa(affinity.rotate(affinity.scale(g, un * .97, un * .97, origin=(0, 0)), 90 * int(rn.integers(4)), origin=(0, 0)), .004), .0 if c == AZ else .012, .014, c, c, False, T @ desl(u, 0, 0))
    # escadaria da frente
    for i in range(8):
        zt = z0 + .22 + (zb - z0 - .22) * (i + 1) / 8; caixa(m, cx, cy - w / 2 - .25 - (7 - i) * .36 - .18 + .36, z0 - .5, 5.2, .38, zt - z0 + .5, mis(BR, CE, .16 * (i % 2)), lados={'frente': CE})
    for s in (-1, 1):
        caixa(m, cx + s * 2.85, cy - w / 2 - 1.3, z0 - .5, .5, 3.1, 1.25, AZ, lados={'topo': BR}); poste(il, cx + s * 2.85, cy - w / 2 - 2.6, z0 + .75, 1.5, ES, w=30, r=.2)
    # ---------------------------------------- tabuleiro
    folha(m, ret(M8 + .5, M8 + .5, cx, cy, .1), zb, .12, ES, BR)
    zt = zb + .12
    for i in range(8):
        for j in range(8):
            esc_ = (i + j) % 2 == 0
            folha(m, ret(S - .05, S - .05, cx + (i - 3.5) * S, cy + (j - 3.5) * S, .05, 2), zt, .1, '#2f5fd0' if esc_ else '#f4f6fc', mis('#2f5fd0' if esc_ else '#ffffff', '#ffffff', .6), False)
    zt += .1
    for i in range(8):
        folha(v, texto('abcdefgh'[i], 'jost-700', .62, 3), 0, .02, BR, BR, False, desl(cx + (i - 3.5) * S, cy - M8 / 2 - .47, zb)); folha(v, texto(str(i + 1), 'jost-700', .6, 3), 0, .02, BR, BR, False, desl(cx - M8 / 2 - .47, cy + (i - 3.5) * S, zb))
    # ---------------------------------------- peças na posição inicial
    casa = lambda f, r: (cx + (f - 3.5) * S, cy + (r - 3.5) * S, zt)
    il.anc['casa'] = [cx - 3.5 * S, cy - 3.5 * S, zt, S]
    for f in range(8):
        for cor_, r, tp in (('b', 0, INICIO[f]), ('b', 1, 'P'), ('p', 6, 'P'), ('p', 7, INICIO[f])):
            p = casa(f, r); pc = il.peca(f'x{cor_}{tp}{f}{r}', p, tipo=tp, lado=cor_, casa=[f, r]); T = desl(*p) @ rz(0 if tp != 'N' else (14 if cor_ == 'b' else 206)) @ esc(1.08, 1.08, 1.34)
            if cor_ == 'b': peca(pc, tp, T, '#fdfaf3', '#ece6d8', 1.5, l)
            else: peca(pc, tp, T, '#274fae', '#1b3a88', .8, l)
    for f in (0, 1.8, 3.5, 5.2, 7): il.luz((cx + (f - 3.5) * S, cy - 3.0 * S, zt + 1.4), 34, '#ffc98a', .4); il.luz((cx + (f - 3.5) * S, cy + 3.0 * S, zt + 1.3), 26, '#9db9ff', .4)
    # ---------------------------------------- torres nos cantos e o relógio
    for x, y, c, hh, g in ((-10.6, 11.2, AZ, 7.0, 12), (10.6, 11.2, AZ, 7.0, -12), (-12.2, -6.0, AZ, 3.0, 20), (12.2, -6.0, AZ, 3.0, -20)): torre(il, x, y, R.chao(x, y), c, hh, g)
    # muralha com azulejos e o relógio de xadrez no alto
    qx, qy = 0, 12.1; zq = 1.25; T = desl(qx, qy, zq); hm = 4.3; lm = 19.0
    arco = unary_union([sbox(-1.35, -1, 1.35, 1.9), circ(1.35, 26, 0, 1.9)])
    mur = sbox(-lm / 2, 0, lm / 2, hm).difference(arco)
    folha(m, mur, -.6, 1.2, BR, '#ffffff', True, T @ rx(90)); folha(v, arco.buffer(.22).difference(arco).intersection(sbox(-5, 0, 5, 9)), .6, .12, AZ, BR, False, T @ rx(90))
    for k in range(int(lm / .95)): caixa(v, -lm / 2 + .48 + k * .95, 0, hm, .56, 1.3, .62, BR, T, lados={'topo': '#ffffff'})
    for s in (-1, 1):
        for a_ in range(6):
            for b_ in range(2):
                for g, c in azulejo(int(rn.integers(8))): folha(v, limpa(affinity.rotate(affinity.scale(g, 1.2, 1.2, origin=(0, 0)), 90 * int(rn.integers(4)), origin=(0, 0)), .004), .0 if c == AZ else .012, .014, c, c, False, T @ em_pe(s * (2.45 + a_ * 1.23), -.61, 1.35 + b_ * 1.23))
        for x_ in (3.4, 6.6): il.luz(aplica(T, [(s * x_, -1.6, .5)])[0], 60, '#ffc98a', .3)
        il.luz(aplica(T, [(s * 1.9, -1.3, 2.6)])[0], 20, '#ffc27c', .2)
    zc = hm + .1
    folha(m, unary_union([ret(8.4, 3.7, 0, 1.85, .55), ret(6.6, .6, 0, 3.8, .25)]), -.85, 1.7, AZ, BR, True, T @ desl(0, 0, zc) @ rx(90)); caixa(m, 0, 0, zc - .1, 9.2, 2.2, .45, ES, T, lados={'topo': BR})
    for s in (-1, 1):
        Q = T @ em_pe(s * 2.08, -.86, zc + 2.05); folha(v, circ(1.56, 44).difference(circ(1.4, 44)), 0, .14, BR, BR, False, Q); folha(l, circ(1.4, 40), 0, .02, '#ffeccb', '#ffeccb', False, Q, LUZ, 1.35)
        for k in range(12): folha(v, ret(.05 if k % 3 else .1, .17 if k % 3 else .27, 0, 1.18), .02, .02, ES, ES, False, Q @ rz(30 * k))
        for nome, comp, larg, a0, vel in (('min', 1.08, .08, 20 if s < 0 else -140, 1), ('hor', .68, .12, 62 if s < 0 else 40, 1 / 12)):
            pc = il.peca(f'pont{nome}{"e" if s < 0 else "d"}', tuple(aplica(Q, [(0, 0, .06)])[0]), vel=vel, lado=s); folha(pc, Polygon([(-larg / 2, -.12), (larg / 2, -.12), (larg * .3, comp), (-larg * .3, comp)]), .05, .03, ES, ES, True, Q @ rz(a0))
        folha(v, circ(.1, 12), .09, .02, '#d8402f', '#d8402f', False, Q); cil(v, aplica(T, [(s * 2.08, 0, zc + 3.95)])[0], aplica(T, [(s * 2.08, 0, zc + 4.6 - (.3 if s > 0 else 0))])[0], .32, BR, 14)
        il.luz(aplica(Q, [(0, .2, 2.0)])[0], 60, '#ffe0b0', .5)
    # ---------------------------------------- ciprestes, laranjeiras em vaso, bancos
    for x, y, r, a, c in ((-13.0, 2.0, .8, 4.6, '#2c57c4'), (13.0, 2.2, .8, 4.8, '#2c57c4'), (-12.8, 6.0, .7, 3.6, '#3d6bdb'), (12.9, 6.0, .7, 3.7, '#3d6bdb'), (-12.9, -1.8, .65, 3.2, '#3d6bdb'), (12.9, -1.8, .65, 3.2, '#3d6bdb')):
        z = R.chao(x, y); prega(v, x, y, z, r, a, c, 13, camadas=1, tronco=BR)
    for x, y in ((-5.0, -10.3), (5.0, -10.3), (-8.6, -9.3), (8.6, -9.3)):
        z = R.chao(x, y); torno(v, [(0, 0), (.42, 0), (.56, .6), (.62, .62), (.62, .74), (0, .74)], 18, [AZ, BR, AZ, AZ, '#5a3a2a'], desl(x, y, z)); cil(v, (x, y, z + .7), (x, y, z + 1.4), .05, '#7a5a3c', 6); bola_favo(v, x, y, z + 1.95, .72, '#3aa57a', 14, '#2f8f6b')
        for k in range(9): t = rn.uniform(0, TAU); p = rn.uniform(-.4, .5); esfera(v, (x + .7 * math.cos(t) * math.cos(p), y + .7 * math.sin(t) * math.cos(p), z + 1.95 + .7 * math.sin(p)), .1, '#ff9d2e', 8)
    cais(il, 0, -12.3, 5.4, 0, '#c9b08d', 2.6, .8)
    # calçada de pedra portuguesa: ondas brancas e azuis do cais à escada
    y0, y1 = -12.4, cy - w / 2 - 3.2
    for k in range(-3, 4):
        L_ = [(k * .55 + .22 * math.sin((y - y0) * 1.9), y) for y in np.linspace(y0, y1, 26)]; folha(v, LineString(L_).buffer(.14, cap_style=2).intersection(sbox(-2.1, y0, 2.1, y1)), 1.28, .025, AZ if k % 2 == 0 else ES, BR, False)
    folha(m, ret(4.4, y1 - y0, 0, (y0 + y1) / 2, .1), 1.25, .03, '#f4f6fd', '#ffffff', False)
    for i in range(26):
        a_ = rn.uniform(0, TAU); q = rn.uniform(12.2, 13.9); x, y = q * math.cos(a_), q * .92 * math.sin(a_); z = R.chao(x, y)
        if z < 1.2 or abs(x) < 3: continue
        moita(v, x, y, z, .4, ['#3aa57a', '#2f8f6b', '#5fc096'], rn, 12, .6)
        if i % 2 == 0: flor(v, (x, y, z + .55), .2, ['#ffffff', '#ffd34d', '#8fb0f2'][i % 3], None, rn)
    il.luz((-9, -24, 19), 3300, '#ffd3a2', 3., alvo=(0, 1, 4), ang=56); il.luz((12, -20, 12), 1500, '#ffdcb8', 3., alvo=(1, 6, 4), ang=60)
    il.anc['rotulo'] = [0, 8, 14.5]; il.h = h; il.R = R
    return il
