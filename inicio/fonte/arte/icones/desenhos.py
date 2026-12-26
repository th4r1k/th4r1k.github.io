"""O desenho de cada ícone. Todos seguem a mesma receita: uma cor de fundo por app, uma peça só no meio, recorte de papel em camadas e a luz vindo do alto, à esquerda."""
import json
from shapely.geometry import shape
from base import *
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'
SITE = os.path.abspath(AQUI + '../../../..') + '/'          # raiz do repositório


def ferias(C):
    C.fundo('#ffdc4e', c2='#ffbe0c', grad=('l', 150, 0, 850, 1000))
    cx, cy, R, e = 500, 862, 400, 58; cs = ['#e8392e', '#ff8a24', '#ffe15c', '#36b06c', '#2f6fe4']
    def arco(r): return circ(cx, cy, r, n=160).intersection(box(0, 0, 1000, cy)).union(box(cx - r, cy - 1, cx + r, 900))
    for i, c in enumerate(cs[::-1]): j = len(cs) - 1 - i; C.folha(arco(R - j * e).difference(arco(R - (j + 1) * e - (8 if j < 4 else 0))), .10 + i * .17, .22, c, .05)
    nuv = lambda *b: macio(unary_union([circ(x, y, r) for x, y, r in b] + [box(min(x for x, y, r in b), 860, max(x for x, y, r in b), 930)]).intersection(box(-300, 0, 1300, 930)), 14)
    C.folha(nuv((112, 870, 60), (204, 824, 98), (330, 862, 72)), 1.15, .36, '#ffffff', .15); C.folha(nuv((668, 864, 72), (790, 816, 106), (890, 870, 60)), 1.15, .36, '#ffffff', .15)
    z, k = 1.15, 1.13; T = lambda g: af.affine_transform(g, [k, 0, 0, k, 500 - 501 * k, 466 - 472 * k])          # o carrinho, apoiado no alto do arco
    corpo = P('M292 404 C284 344 304 316 350 308 L398 300 C414 238 444 204 506 202 C572 200 612 236 638 297 L676 305 C710 313 722 352 712 404 Q708 424 690 424 H314 Q296 424 292 404 Z')
    C.folha(T(macio(corpo, 6)), z, .36, '#ec3b30', .12); C.folha(T(corpo.intersection(box(0, 368, 1000, 500)).buffer(-1)), z + .32, .10, '#c4281f', .04)
    C.folha(T(macio(P('M424 296 C438 252 460 234 493 233 V296 Z'), 5)), z + .34, .08, '#c9e8ff', .03); C.folha(T(macio(P('M516 233 C558 234 584 256 602 296 H516 Z'), 5)), z + .34, .08, '#c9e8ff', .03)
    C.folha(T(circ(684, 346, 17)), z + .34, .10, '#ffe27a', .04, luz=.35); C.folha(T(ret(296, 336, 22, 30, 8)), z + .34, .08, '#ffb0a0', .03)
    for x in (392, 612): C.folha(T(circ(x, 420, 52)), z + .30, .28, '#16244f', .09); C.folha(T(circ(x, 420, 22)), z + .56, .09, '#fff6dc', .035)
    C.folha(T(ret(432, 136, 140, 64, 14)), z + .02, .28, '#2f6fe4', .08); C.folha(T(ret(456, 136, 15, 64)), z + .28, .05, '#ffd94a', .015); C.folha(T(ret(533, 136, 15, 64)), z + .28, .05, '#ffd94a', .015); C.folha(T(ret(474, 114, 56, 34, 13).difference(ret(487, 127, 30, 34, 6))), z, .16, '#1b2f7d', .04)


def calistenia(C):
    import re
    C.fundo('#2b8fe8', c2='#0b56a5', grad=('l', 150, 0, 850, 1000))
    for r, z, c in ((430, .05, '#3f9cec'), (330, .17, '#5fb2f5'), (228, .29, '#8accfb')): C.folha(circ(500, 560, r), z, .12, c, .03)
    t = open(AQUI + 'atleta.svg').read(); k = 17.6; cx, by = 500, 330; F = lambda d: af.affine_transform(P(d), [k, 0, 0, k, cx, by]); G = {}
    for cl, d in re.findall(r'<path class="(\w+)" d="([^"]+)"', t):
        g = F(d)
        if not g.is_empty and g.area > 30 and g.bounds[1] < (850 if cl != 'ro' else 1150): G.setdefault(cl, []).append(g)
    C.folha(box(-500, by - 24, 1500, by + 24), .62, .30, '#ffc928', .14)
    tronco, cabeca, *bracos = G['pe']; C.folha(tronco, .55, .34, '#fffaf0', .10); C.folha(cabeca, .91, .34, '#fffaf0', .10)
    for g in bracos: C.folha(g, .85, .34, '#fffaf0', .10)
    for x in (cx - 15 * k, cx + 15 * k):      # as costas da mão fechada, com os nós dos dedos por cima da barra
        C.folha(macio(ret(x - 50, by - 34, 100, 82, 34).union(unary_union([circ(x + d, by - 34 + e, 17) for d, e in ((-36, 5), (-12, -2), (12, -2), (36, 5))])), 4), 1.02, .30, '#fffaf0', .10)
    for j, cl in enumerate(('mu1', 'mu2')):
        for g in G[cl]:
            for q in polis(g): a, b, c, d = q.bounds; C.folha(macio(q, 3), .86 + .30 * (c < 420 or a > 580), .08 + .05 * j, '#ffc928', .04)
    for g in G['ro']: C.folha(g, .70, .34, '#d8412a', .10)
    for g in G['ca']: C.folha(g, 1.02, .36, '#12233f', .12)


def matematica(C):
    C.fundo('#ffffff', c2='#eef2fa', grad=('l', 150, 0, 850, 1000)); u = 74
    T = lambda g: af.affine_transform(g, [u, 0, 0, -u, 500 - 2 * u, 500 + 1.5 * u])
    def quad(o, ex, n, c, c2, z):
        o = np.array(o, float); ex = np.array(ex, float); ey = np.array([-ex[1], ex[0]]); q = T(Polygon([o, o + n * ex, o + n * (ex + ey), o + n * ey])); C.folha(q, z, .20, c2, .02); f = .022
        for i in range(n):
            for j in range(n): a = o + ex * (i + f) + ey * (j + f); w = 1 - 2 * f; C.folha(T(Polygon([a, a + w * ex, a + w * (ex + ey), a + w * ey])), z + .16, .10, c, .018)
    quad((0, 3), (4 / 5, -3 / 5), 5, '#f6b820', '#d18f00', .10); quad((-3, 0), (1, 0), 3, '#da3a22', '#a3220f', .10); quad((0, -4), (1, 0), 4, '#205cbb', '#123f8a', .10)
    C.folha(T(Polygon([(0, 0), (4, 0), (0, 3)])), .10, .60, '#17130f', .05)


def fisica(C, luz=1.):
    C.fundo('#0b0a12', c2='#010102', grad=('r', 500, 500, 640), esp=.0)
    d = json.load(open(AQUI + 'buraco.json')); esc_ = 62.; giro = -18; gira = lambda g: af.rotate(af.affine_transform(g, [esc_, 0, 0, -esc_, 500, 500]), giro, origin=(500, 500))
    nivel = lambda q, r: shape(d[q][str(r)])
    C.folha(gira(circ(0, 0, 2.62)), .02, .06, '#000000', .0, esp=0., rug=1.)
    # a imagem de baixo do disco, que a gravidade traz para a frente: um arco fino por baixo da sombra
    for i, (r, c, l) in enumerate(((9.5, '#7a1c08', .16), (6.6, '#c4400c', .4), (4.9, '#f58a22', .85), (3.8, '#ffc860', 1.25))): C.folha(macio(gira(nivel('baixo', r)).intersection(gira(box(-20, -20, 20, -1.2))), 1.2), .08 + .05 * i, .06, c, .02, luz=l * luz)
    C.folha(gira(circ(0, 0, 2.70)).difference(gira(circ(0, 0, 2.58))), .10, .06, '#ffe9c0', .02, luz=1.6 * luz)
    rs = [9.6, 8.2, 7.0, 5.9, 4.95, 4.2, 3.6]; cs = ['#5e1408', '#9c2408', '#d9480c', '#f77f16', '#ffb03a', '#ffd97a', '#fff6da']; ls = [.10, .22, .45, .8, 1.1, 1.5, 2.2]
    for i, (r, c, l) in enumerate(zip(rs, cs, ls)): C.folha(macio(gira(nivel('cima', r)), 1.5), .30 + i * .13, .13, c, .03, luz=l * luz)
    for x, y, r in ((150, 190, 7), (300, 110, 4), (820, 150, 5), (900, 300, 3.5), (120, 760, 4), (240, 880, 6), (700, 880, 4.5), (860, 780, 7), (560, 80, 3.5), (430, 930, 3.5), (640, 180, 3.5)): C.folha(circ(x, y, r), .02, .02, '#ffffff', .004, luz=3.)


def quimica(C):
    C.fundo('#ffab4a', c2='#e5752a', grad=('l', 150, 0, 850, 1000)); dy = 24
    corpo = P('M414 158 H586 C612 158 626 174 626 196 C626 217 612 231 594 234 V412 L806 764 C844 830 806 896 736 896 H264 C194 896 156 830 194 764 L406 412 V234 C388 231 374 217 374 196 C374 174 388 158 414 158 Z')
    dentro = P('M456 234 H544 V426 L754 776 C780 820 758 848 716 848 H284 C242 848 220 820 246 776 L456 426 Z')
    C.folha(corpo.buffer(-12), 0, .16, '#fff4df', .02)
    liq = lambda y, a, f, q: dentro.buffer(16).intersection(Polygon([(0, 1100)] + [(x, y + a * math.sin(x / f + q)) for x in range(0, 1001, 8)] + [(1000, 1100)]))
    for i, (y, a, f, q, c) in enumerate(((548, 15, 52, .4, '#7cc6fb'), (632, 17, 58, 2.2, '#3f8bea'), (722, 17, 50, 4.4, '#1a50b4'))): C.folha(liq(y, a, f, q), .16 + i * .2, .2, c, .045)
    for x, y, r, c in ((452, 668, 30, '#eef8ff'), (566, 742, 40, '#eef8ff'), (420, 790, 22, '#7cc6fb'), (642, 806, 18, '#7cc6fb'), (524, 580, 17, '#eef8ff')): C.folha(circ(x, y, r), .72, .2, c, .07)
    C.folha(macio(corpo.difference(dentro), 4), .95, .32, '#ffffff', .11)
    for x, y, r in ((560, 92, 36), (478, 62, 21)): C.folha(circ(x, y, r), .95, .3, '#ffffff', .11)


def biologia(C):
    C.fundo('#0e4f9c', c2='#021638', grad=('r', 500, 420, 760)); cx, by = 500, 456
    def fita(pts, w0, w1, z, t, c, ch):
        c_ = onda(pts); n = len(c_); q = np.array(c_); tg = np.gradient(q, axis=0); tg /= np.hypot(*tg.T)[:, None]; no = np.c_[-tg[:, 1], tg[:, 0]]; w = np.linspace(w0, w1, n)[:, None]; C.folha(Polygon(np.vstack([q + no * w, (q - no * w)[::-1]])).buffer(0).union(circ(*q[-1], w1)), z, t, c, ch)
    for i, x in enumerate((226, 300, 376, 624, 700, 774)):
        L = [330, 440, 370, 460, 350, 410][i]; f = [1, -1][i % 2]; fita([(x + (x - 500) * .10 * t / 5 + f * 27 * math.sin(t * 1.35 + i), by + L * t / 6) for t in range(7)], 13, 4, .18 + .17 * (i % 3), .14, ['#5fb0e6', '#93d4f5', '#4391d2'][i % 3], .05)
    for i, (x, L) in enumerate(((440, 330), (560, 350), (500, 420))):
        fita([(x + (x - 500) * .12 * t + [1, -1, 1][i] * 24 * math.sin(t * 1.25), by + L * t / 6) for t in range(7)], 34, 7, .62 + .12 * (i == 2), .16, ['#bfe6f8', '#bfe6f8', '#e6f7fd'][i], .07)
    sino = lambda k, y0=by: P(f'M{cx - 340 * k} {y0} C{cx - 340 * k} {y0 - 236 * k} {cx - 206 * k} {y0 - 356 * k} {cx} {y0 - 356 * k} C{cx + 206 * k} {y0 - 356 * k} {cx + 340 * k} {y0 - 236 * k} {cx + 340 * k} {y0} C{cx + 200 * k} {y0 + 74 * k} {cx - 200 * k} {y0 + 74 * k} {cx - 340 * k} {y0} Z', 40)
    for k, z, c in ((1., .86, '#3f97d8'), (.78, 1.05, '#6fbeee'), (.55, 1.24, '#a6dcf7'), (.32, 1.43, '#e2f6fd')): C.folha(macio(sino(k, by - (1 - k) * 40), 6), z, .20, c, .07)
    for i in range(13):
        a = math.radians(180 - 180 * i / 12); C.folha(circ(cx + 326 * math.cos(a), by + 8 + 54 * math.sin(a), 22), 1.10, .24, '#eef58a', .10, luz=1.2)


def xadrez(C):
    C.fundo('#2d64e0', c2='#1438ac', grad=('l', 150, 0, 850, 1000)); s = 280
    for i in range(-1, 5):
        for j in range(-1, 5):
            x, y = i * s - 60, j * s - 60; q = (i * 7 + j * 3) % 4; b_ = box(x + 2, y + 2, x + s - 2, y + s - 2); g = b_.intersection(circ(*[(x, y), (x + s, y), (x + s, y + s), (x, y + s)][q], s * .98))
            C.folha(g, 0, .07, '#2450c0', .02)
    cav = P('M338 748 C344 652 418 610 446 540 C454 518 450 504 438 500 C404 512 380 536 346 562 C324 578 294 580 274 562 C242 536 230 504 243 474 C262 428 304 394 324 340 C338 300 352 262 392 232 L372 128 C424 150 462 180 480 212 C610 214 706 318 718 480 C726 590 696 672 684 748 Z', 40); cav = macio(cav, 5)
    C.folha(cav, .55, .42, '#ffffff', .13)
    crina = cav.difference(af.translate(cav, -76, 22)).intersection(box(486, 120, 900, 752)); crina = max(polis(crina), key=lambda p: p.area); C.folha(macio(crina.buffer(-3), 3), .93, .16, '#c3d4f7', .06)
    C.folha(circ(392, 328, 22), .93, .13, '#12255c', .05); C.folha(af.rotate(circ(282, 484, 14, 10), -30), .93, .09, '#12255c', .035)
    boca = onda([(254, 544), (282, 530), (310, 522), (340, 517)]); C.folha(unary_union([LineString(boca[i:i + 2]).buffer(5.5 * (1 - .5 * i / len(boca)), 8) for i in range(len(boca) - 1)]).intersection(cav.buffer(-6)), .93, .06, '#12255c', .02)
    face = cav.buffer(-20).intersection(circ(452, 408, 112)).difference(af.translate(cav, 330, 0).buffer(1)); C.folha(macio(face, 14), .93, .08, '#ffffff', .06)
    C.folha(ret(296, 728, 410, 74, 26), .62, .52, '#ffffff', .15); C.folha(ret(244, 792, 514, 92, 30), .70, .60, '#ffffff', .17)


def japones(C):
    C.fundo('#f64c3c', c2='#cc122c', grad=('l', 150, 0, 850, 1000)); f = TTFont(SITE + FONTE_JA)
    a = letra(f, 'あ', 384, 446, 420); C.folha(circ(446, 416, 316).difference(a), .34, .32, '#fff7ea', .07)
    # o monte Fuji, de lado, com a neve recortada
    C.folha(P('M-300 1200 C100 1090 330 960 470 800 C520 742 560 676 606 634 Q628 616 652 624 L684 636 L714 622 L744 634 Q766 632 784 654 C850 736 930 850 1300 1010 V1200 Z', 30), .95, .30, '#2a59ad', .07)
    neve = P('M470 800 C520 742 560 676 606 634 Q628 616 652 624 L684 636 L714 622 L744 634 Q766 632 784 654 C822 700 860 752 912 806 L858 796 L824 846 L776 782 L734 862 L684 788 L636 868 L596 800 L548 842 L524 792 Z', 30); C.folha(macio(neve, 3), 1.20, .14, '#ffffff', .05)
    C.folha(P('M-300 1300 V940 C-60 890 120 872 300 922 C520 984 700 900 1300 948 V1300 Z', 30), 1.42, .3, '#17306b', .08)


def poker(C):
    C.fundo('#b01c48', c2='#5a0a24', grad=('l', 150, 0, 850, 1000)); f = TTFont(FONTE_PK)
    esp = P('M500 380 C540 440 650 490 650 580 C650 640 580 668 530 624 C532 672 548 702 580 722 H420 C452 702 468 672 470 624 C420 668 350 640 350 580 C350 490 460 440 500 380 Z', 30); cor_ = P('M500 720 C440 640 340 580 340 480 C340 390 460 364 500 460 C540 364 660 390 660 480 C660 580 560 640 500 720 Z', 30)
    def carta(cx, cy, ang, z, naipe, c, grande=True):
        T = lambda g: af.rotate(af.translate(g, cx - 500, cy - 500), ang, origin=(cx, cy)); C.folha(T(ret(314, 242, 372, 516, 46)), z, .16, '#ffffff', .06)
        C.folha(T(letra(f, 'A', 122, 404, 344)), z + .14, .07, c, .025); m = lambda k, x, y: af.translate(af.scale(naipe, k, k, origin=(500, 550)), x - 500, y - 550)
        C.folha(T(m(.27, 404, 462)), z + .14, .07, c, .02)
        if grande: C.folha(T(m(.74, 540, 586)), z + .14, .09, c, .035)
    carta(372, 470, -15, .30, cor_, '#d8202f', False); carta(604, 500, 8, .85, esp, '#17131a')
    x, y, r = 292, 742, 150; C.folha(circ(x, y, r), 1.35, .36, '#2f86e0', .10)
    for i in range(6):
        a = math.radians(60 * i + 12); w = math.radians(13); g = Polygon([(x, y)] + [(x + 220 * math.cos(a - w + 2 * w * j / 8), y + 220 * math.sin(a - w + 2 * w * j / 8)) for j in range(9)]).intersection(circ(x, y, r - 1)).difference(circ(x, y, r * .72)); C.folha(g, 1.37, .36, '#ffffff', .08)
    C.folha(circ(x, y, r * .60), 1.55, .22, '#ffffff', .06); C.folha(circ(x, y, r * .50), 1.70, .13, '#2f86e0', .05)


def inicio(C):
    C.fundo('#4b3f8f', c2=['#4b3f8f', (.42, '#b9628f'), (.72, '#ff9a5a'), (1., '#ffc36b')], grad=('l', 500, 0, 500, 760))
    for r, z, c in ((330, .04, '#ffb35e'), (250, .14, '#ffd07a'), (170, .24, '#ffe9a8')): C.folha(circ(500, 560, r), z, .1, c, .03, luz=.25)
    for s in (-1, 1): C.folha(Polygon([(500, 262), (500 + s * 700, 136), (500 + s * 700, 330)]), .42, .05, '#fffbe0', .01, c2=['#fffbe0', (.45, '#ffeaa0'), (1., '#ffae78')], grad=('r', 500, 262, 540), luz=.45)
    C.folha(P('M432 700 L456 330 H544 L568 700 Z'), .75, .4, '#fffaf0', .08)
    for y0, y1 in ((420, 486), (570, 640)): C.folha(P('M432 700 L456 330 H544 L568 700 Z').buffer(1).intersection(box(0, y0, 1000, y1)), 1.12, .06, '#e4573d', .02)
    C.folha(ret(424, 306, 152, 34, 10), .85, .42, '#23346e', .07); C.folha(ret(458, 220, 84, 92, 8), .75, .34, '#ffe27a', .05, luz=2.4); C.folha(P('M438 224 C446 176 474 146 500 134 C526 146 554 176 562 224 Z'), .85, .42, '#e4573d', .08); C.folha(circ(500, 126, 13), .95, .2, '#23346e', .06)
    for y, w, c, dx in ((700, 380, '#ffbf2e', 8), (768, 430, '#e0432f', -10), (836, 470, '#2f7be8', 6)): C.folha(ret(500 - w / 2 + dx, y, w, 62, 12), .75, .55, c, .08); C.folha(ret(500 + w / 2 + dx - 40, y + 1, 12, 60), 1.28, .05, '#fff3d6', .015)
    for d, c, z in (('M96 806 L178 846 H262 L344 806 L306 902 H134 Z', '#ffffff', 1.62), ('M220 700 L262 846 H178 Z', '#e3e8f8', 1.50), ('M96 806 L178 846 L152 902 H134 Z', '#d3dbf2', 1.78), ('M344 806 L262 846 L288 902 H306 Z', '#d3dbf2', 1.78)): C.folha(af.scale(af.translate(P(d), 0, 0), .86, .86, origin=(220, 890)), z, .13, c, .03)
    for i, (y, a, c) in enumerate(((872, 12, '#5a4fa8'), (920, 13, '#3c3a8c'))): C.folha(Polygon([(-500, 1500)] + [(x, y + a * math.sin(x / 62 + i * 2.2)) for x in range(-500, 1501, 10)] + [(1500, 1500)]), 1.2 + i * .85, .26, c, .06)


def biblioteca(C):
    C.fundo('#26936a', c2='#0c4a35', grad=('l', 150, 0, 850, 1000)); base = 806
    def livro(x, w, h, c, z, ang=0, faixas=((.12, .03), (.17, .012), (.82, .03)), cf='#ffe2a0', selo=None):
        R = lambda g: af.rotate(g, ang, origin=(x, base)); C.folha(R(ret(x, base - h, w, h, 18)), z, .58, c, .18)
        for q, e in faixas: C.folha(R(box(x + 2, base - h + h * q, x + w - 2, base - h + h * (q + e))), z + .56, .05, cf, .015)
        if selo: C.folha(R(selo(x + w / 2, base - h * .52)), z + .56, .06, cf, .02)
    livro(160, 150, 590, '#dc4429', .3, selo=lambda x, y: circ(x, y, 34)); livro(316, 122, 500, '#f2b12a', .3, cf='#8a3d10'); livro(444, 146, 640, '#fff1d6', .3, cf='#d6452b', selo=lambda x, y: af.rotate(box(x - 26, y - 26, x + 26, y + 26), 45)); livro(706, 136, 560, '#2f6fd4', .3, ang=-11.4, selo=lambda x, y: circ(x, y, 32))
    C.folha(ret(70, 806, 860, 78, 20), .2, 1.1, '#dca067', .12)


FONTE_JA = 'japones/fontes/zen-900.woff2'
FONTE_PK = SITE + 'inicio/fonte/arte/fontes/archivo.ttf'
HALO = dict(fisica=.42)          # menos clarão em volta da luz, para o buraco ficar preto
