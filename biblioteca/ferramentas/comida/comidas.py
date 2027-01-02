"""Cada função monta um alimento na sua parte do prato. Nomes iguais aos usados na página."""
from base import *
import base

A = (-4.7, 4.7); B = (-4.8, -4.5); C = (4.5, 5.4); D = (6.2, -2.2); F = (2.3, -7.3)      # folhas, legumes, proteína, base, feijão


# ------------------------------------------------------------------ grãos
def _graos(centro, rx, ry, n, cor, cor2=None, comp=.42, larg=.125, rug=.38, sss=.55, varia=.07, pico=.9, ang=0):
    cx, cy = centro; mo = Monte(.07); mt = mat('grao', cor, rug, sss, (1, .85, .6), .25, varia=varia, tom=cor2, spec=.45)
    ms = []
    for k in range(6):
        cu = R.uniform(.02, .1); af = R.uniform(.72, .9)
        ms.append(esfera(f'g{k}', mt, 2, lambda p, cu=cu, af=af, k=k: Vector((p.x * comp, p.y * larg * (1 - .22 * abs(p.x)) + cu * (p.x * p.x - .4), p.z * larg * af * (1 - .15 * abs(p.x) ** 2) + ru(p, 2, k) * .008))))
    for k in range(n):
        x, y = disco(cx, cy, rx, ry, ang, pico if k > n * .32 else .52); a = R.random() * math.pi; z = mo.cai(x, y, comp, larg * 1.15, a, larg, .55); objeto(ms[k % 6], (x, y, z), (R.uniform(-.45, .45), R.uniform(-.4, .4), a), R.uniform(.9, 1.1))
    return mo


def arroz(): _graos(D, 4.3, 3.9, 2600, (.83, .80, .72))
def arroz_integral(): _graos(D, 4.3, 3.9, 2400, (.40, .225, .075), (.30, .145, .042), rug=.45, sss=.3, varia=.18)


def _feijao(cor, cor2, caldo, n=150, comp=.62, larg=.37, alt=.33, listra=False):
    cx, cy = F; rx, ry = 4.0, 2.55; mo = Monte(.1); ang = .16
    # caldo: poça grossa de borda irregular
    nn = 120; v = []; f = []; an = 12
    for j in range(an + 1):
        t = j / an
        for i in range(nn):
            a = 2 * math.pi * i / nn; e = 1 + .05 * ru((math.cos(a), math.sin(a), 0), 1.6, 3) + .025 * ru((math.cos(a), math.sin(a), 0), 4, 5); r = t * e; x = r * (rx + .35) * math.cos(a); y = r * (ry + .35) * math.sin(a); X = cx + x * math.cos(ang) - y * math.sin(ang); Y = cy + x * math.sin(ang) + y * math.cos(ang); v.append((X, Y, altura_prato(math.hypot(X, Y)) + .34 * (1 - t ** 5) ** .5 - .02))
    for j in range(an):
        for i in range(nn): a = j * nn + i; b = j * nn + (i + 1) % nn; f.append((a, a + nn, b + nn, b))
    objeto(malha('caldo', v, f, mat('caldo', caldo, .16, .25, (1, .5, .25), .2, verniz=.5, ruido=(tuple(c * .55 for c in caldo), .9, .6))))
    for p in v: mo.H[int((p[0] + 15) / mo.p), int((p[1] + 15) / mo.p)] = max(p[2], 0)
    mo.H = np.maximum(mo.H, 0); X, Y = mo.X - cx, mo.Y - cy; d = ((X * math.cos(ang) + Y * math.sin(ang)) / rx) ** 2 + ((-X * math.sin(ang) + Y * math.cos(ang)) / ry) ** 2; mo.H = np.maximum(mo.H, np.where(d < 1, mo.H * 0 + .22 + np.vectorize(altura_prato)(np.hypot(mo.X, mo.Y)), 0))
    mt = mat('feijao', cor, .3, .2, (1, .5, .3), .2, tom=cor2, varia=.13, verniz=.35, ruido=(tuple(c * .62 for c in cor), 2.6 if listra else 1.2, .55 if listra else .2))
    ms = [esfera(f'f{k}', mt, 3, lambda p, k=k: Vector((p.x * comp, p.y * larg * (1 + .06 * p.x) + .09 * (p.x * p.x - .35) - (.07 * math.exp(-(p.x / .28) ** 2) if p.y < 0 else 0) * -1, p.z * alt)) * (1 + .02 * ru(p, 2.2, k))) for k in range(5)]
    for k in range(n):
        x, y = disco(cx, cy, rx * .95, ry * .93, ang, .56); a = R.random() * 6.28; z = mo.cai(x, y, comp, larg, a, alt, .1 if k < n * .6 else .45); objeto(ms[k % 5], (x, y, z), (R.uniform(-.5, .5), R.uniform(-.25, .25), a), R.uniform(.9, 1.08))
    return mo


def feijao(): mo = _feijao((.27, .100, .036), (.34, .145, .058), (.19, .062, .018), listra=True); salsa(mo, F[0], F[1], 2.2, 10)
def feijao_preto(): mo = _feijao((.030, .016, .017), (.045, .022, .02), (.045, .018, .014)); salsa(mo, F[0], F[1], 2.2, 10)
def lentilha(): mo = _feijao((.24, .15, .045), (.17, .10, .035), (.20, .115, .035), n=380, comp=.33, larg=.32, alt=.13); salsa(mo, F[0], F[1], 2.2, 10)


def grao_de_bico():
    cx, cy = C; mo = Monte(.1); mt = mat('gb', (.50, .255, .075), .5, .35, (1, .6, .3), .2, tom=(.60, .34, .12), varia=.16, verniz=.1, relevo=.3, relevo_esc=3.5, ruido=((.36, .15, .035), 1.3, .55))
    ms = [esfera(f'b{k}', mt, 3, lambda p, k=k: Vector((p.x * .50, p.y * .44, p.z * .42)) * (1 + .07 * ru(p, 1.7, k) + .34 * math.exp(-((p.x - 1) ** 2 + p.y ** 2 * 3 + p.z ** 2 * 3) / .07) - .13 * math.exp(-(p.y / .13) ** 2) * (p.x > -.4))) for k in range(6)]
    for k in range(230): x, y = disco(cx, cy, 4.0, 3.5, .3, .6); a = R.random() * 6.28; z = mo.cai(x, y, .50, .44, a, .42, .55); objeto(ms[k % 6], (x, y, z), (R.random() * 6.28, R.random() * 6.28, a), R.uniform(.88, 1.08))
    salsa(mo, cx, cy, 3.4, 42)


def cuscuz():
    cx, cy = D; mo = Monte(.07); X, Y = mo.X - cx, mo.Y - cy; d = np.hypot(X / 3.9, Y / 3.5); mo.H = np.maximum(mo.H, np.where(d < 1, 2.0 * np.sqrt(np.clip(1 - d ** 2.6, 0, 1)) + 0, 0))
    mt = mat('cz', (.80, .41, .035), .7, .4, (1, .6, .2), .25, tom=(.86, .52, .09), varia=.14); ms = [esfera(f'z{k}', mt, 1, lambda p, k=k: Vector((p.x * .105, p.y * .09, p.z * .08)) * (1 + .45 * ru(p, 1.7, k))) for k in range(6)]
    n = 130; v = []; f = []
    for j in range(15):
        t = j / 14
        for i in range(n): a = 2 * math.pi * i / n; x = cx + 3.9 * t * math.cos(a); y = cy + 3.5 * t * math.sin(a); v.append((x, y, max(altura_prato(math.hypot(x, y)), 1.94 * math.sqrt(max(0, 1 - t ** 2.6)))))
    for j in range(14):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, a + n, b + n, b))
    objeto(malha('dz', v, f, mat('dz', (.76, .38, .03), .75, .35, relevo=.9, relevo_esc=7)))
    for k in range(9500): x, y = disco(cx, cy, 4.05, 3.65, 0, .5); z = mo.cai(x, y, .105, .09, 0, .08, .3) - .035; objeto(ms[k % 6], (x, y, z), (R.random() * 6, R.random() * 6, R.random() * 6), R.uniform(.75, 1.2))


# ------------------------------------------------------------------ raízes e massa
def _pedacos(centro, rx, ry, n, tam, mt, rug=.1, cant=.16, alt=.8, pot=.5, tipos=7, gira=.25, afunda=.8):
    cx, cy = centro; mo = Monte(.12); ms = [pedaco(f'p{k}', tam * R.uniform(.9, 1.25), tam * R.uniform(.8, 1.05), tam * alt * R.uniform(.85, 1.1), mt, k, rug, cant) for k in range(tipos)]; postos = []
    for k in range(n):
        for tent in range(60):
            x, y = disco(cx, cy, rx, ry, 0, pot)
            if all(math.hypot(x - a, y - b) > tam * (.93 - tent * .009) for a, b in postos): break
        postos.append((x, y)); a = R.random() * 6.28; z = mo.cai(x, y, tam * .6, tam * .52, a, tam * alt * .5, afunda); objeto(ms[k % tipos], (x, y, z), (R.uniform(-gira, gira), R.uniform(-gira, gira), a))
    return mo


def batata():
    mt = mat('bt', (.72, .46, .14), .42, .4, (1, .65, .25), .4, varia=.08, ruido=((.50, .22, .045), 1.1, .75), borda=((.42, .16, .03), .85), relevo=.25, relevo_esc=5, verniz=.2); mo = _pedacos(D, 3.7, 3.3, 17, 2.15, mt, .07, .2, .8); salsa(mo, D[0], D[1], 3.6, 46, (.07, .16, .03))


def mandioca():
    mt = mat('md', (.74, .54, .20), .5, .45, (1, .8, .4), .4, varia=.07, ruido=((.64, .40, .11), .8, .7), borda=((.50, .26, .05), .6), relevo=.5, relevo_esc=2.4); cx, cy = D; mo = Monte(.12); ms = []
    for k in range(5):
        m = pedaco(f'm{k}', 4.4 * R.uniform(.85, 1.1), 1.75 * R.uniform(.85, 1.1), 1.5, mt, k + 20, .09, .2, 5); ms.append(m)
        for v in m.vertices: p = v.co; p.y += .11 * ru((p.x * .4, p.y * 4, p.z * 4), 1, k); p.z += .09 * ru((p.x * .35, p.y * 5, 0), 1, k + 9)
    for x, y, a, z in ((-2.3, 1.3, .5, 0), (1.2, 2.3, -.25, 0), (-1.9, -1.4, -.45, 0), (2.5, -1.3, .7, 0), (.3, -2.6, .05, 0), (2.9, .9, 1.35, 0), (-.5, .3, 1.15, .95), (1.3, -.3, 2.5, 1.0), (.5, 1.1, .15, 1.6)): q = mo.cai(cx + x, cy + y, 2.1, .85, a, .75, .9); objeto(ms[R.randrange(5)], (cx + x, cy + y, q), (R.uniform(-.1, .1), R.uniform(-.08, .08), a))
    salsa(mo, cx, cy, 3.4, 24)


def _pinta(n=512):
    y, x = np.mgrid[0:n, 0:n]; u = (x + .5) / n * 2 - 1; v = (y + .5) / n * 2 - 1; return u, v, np.hypot(u, v), np.arctan2(v, u)


def _rd(u, v, e, s=0):
    """ruído 2D suave, em numpy"""
    g = np.random.default_rng(s + 11).random((64, 64)); X = (u * e * 4 + 100) % 64; Y = (v * e * 4 + 100) % 64; i = X.astype(int); j = Y.astype(int); a = X - i; b = Y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); i2 = (i + 1) % 64; j2 = (j + 1) % 64
    return (g[i, j] * (1 - a) + g[i2, j] * a) * (1 - b) + (g[i, j2] * (1 - a) + g[i2, j2] * a) * b


lerp = lambda a, b, t: np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]
degrau = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def _rodelas(centro, lista, m, esp, incl=.16):
    cx, cy = centro; mo = Monte(.12)
    for k, (x, y, r) in enumerate(lista): z = mo.cai(cx + x, cy + y, r, r, 0, esp / 2, .55); objeto(m[k % len(m)], (cx + x, cy + y, z), (R.uniform(-incl, incl), R.uniform(-incl, incl), R.random() * 6.28), R.uniform(.92, 1.06))
    return mo


def _leque(n, r, raio, a0=0, pares=True): return [(r * math.cos(a0 + 2 * math.pi * k / n), r * math.sin(a0 + 2 * math.pi * k / n), raio) for k in range(n)]


def batata_doce():
    u, v, r, a = _pinta(); cor = lerp((.80, .47, .12), (.70, .35, .07), _rd(u, v, 2.2, 1) * .8); cor = lerp(cor, (.46, .19, .035), degrau(.55, .75, _rd(u, v, 3, 2)) * degrau(.2, .9, r) * .7); cor = lerp(cor, (.86, .60, .22), degrau(.80, .84, r) * (1 - degrau(.87, .9, r)) * .6); cor = lerp(cor, (.23, .035, .055), degrau(.91, .96, r))
    f = mat_img('bdf', cor, .45, .4, .4, _rd(u, v, 7, 3) * .5 + _rd(u, v, 2, 4), .35, verniz=.12); l = mat('bdl', (.24, .035, .06), .55, .2, varia=.15, relevo=.4, relevo_esc=3); ms = [fatia(f'bd{k}', 1.95, .95, f, l, forma=lambda a, k=k: 1 + .05 * math.sin(a * 2 + k) + .03 * math.sin(a * 3 + 2 * k)) for k in range(3)]
    mo = _rodelas(D, [(-2.3, 1.4, 1.9), (.4, 2.0, 1.9), (2.5, .5, 1.9), (-1.6, -1.5, 1.9), (1.2, -1.9, 1.9), (.1, .1, 1.9), (-2.9, -.2, 1.9)], ms, .95); salsa(mo, D[0], D[1], 3.3, 18, (.06, .15, .03))


def macarrao():
    cx, cy = D; mt = mat('mc', (.76, .45, .105), .36, .45, (1, .75, .35), .3, varia=.07, verniz=.2)
    for k in range(95):
        raio = R.uniform(.9, 3.75); px, py = disco(0, 0, 3.9 - raio * .93); a0 = R.random() * 6.28; volta = R.uniform(2.6, 6.8) * R.choice((-1, 1)); n = int(abs(volta) * 7) + 6; niv = k / 95; fa = R.random() * 6; e1 = R.uniform(.72, 1.05); pts = []
        for i in range(n):
            t = i / (n - 1); a = a0 + volta * t; rr = raio * (1 + .1 * math.sin(3 * t * 6.28 + fa) - .18 * t); x = cx + px + rr * math.cos(a); y = cy + py + rr * e1 * math.sin(a); d = math.hypot(x - cx, y - cy) / 4.1; h = (.18 + 1.75 * niv) * math.sqrt(max(0, 1 - min(1, d) ** 2.4)) + .16 * math.sin(7 * t * 6.28 * abs(volta) / 6 + fa); pts.append((x, y, max(.12, h) + altura_prato(math.hypot(x, y))))
        fio(pts, .115, mt, 3)
    molho = mat('ml', (.46, .045, .012), .22, .3, (1, .35, .15), .3, verniz=.45, ruido=((.60, .11, .02), 1.3, .7), relevo=.5, relevo_esc=2.6); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = bpy.context.object
    for v in o.data.vertices:
        p = v.co.copy(); q = Vector((p.x, p.y, 0)); s = 1 + .2 * ru(q, 1.7, 4) + .12 * ru(q, 4, 6); v.co = Vector((cx + .1 + p.x * 2.25 * s, cy + .25 + p.y * 2.0 * s, 1.75 + p.z * .55 + .2 * ru((p.x, p.y, 0), 2.6, 8) + .1 * ru((p.x, p.y, 0), 7, 2)))
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(molho)
    mj = mat('mj', (.045, .20, .03), .38, .3, (.4, 1, .2), .2, verniz=.15, varia=.1)
    for x, y, a, e in ((-.25, .35, .5, 1.15), (.55, .1, -1.0, .95), (.1, -.35, 2.6, .8)): _folhinha((cx + x, cy + y, 2.45), a, e, mj)


def _folhinha(pos, ang, e, mt):
    """folha de manjericão"""
    v = []; f = []; nu, nv = 14, 9
    for i in range(nu + 1):
        t = i / nu; w = .62 * math.sin(math.pi * t ** .8) ** .9
        for j in range(nv): s = j / (nv - 1) * 2 - 1; v.append((t * 1.75, s * w, .22 * math.sin(math.pi * t) + .22 * s * s * w + .03 * math.sin(t * 22) * abs(s)))
    for i in range(nu):
        for j in range(nv - 1): a = i * nv + j; f.append((a, a + 1, a + nv + 1, a + nv))
    objeto(malha('mjr', v, f, mt), pos, (R.uniform(-.1, .1), R.uniform(-.15, .05), ang), e)


# ------------------------------------------------------------------ verduras e legumes crus
def _folha_alface(comp, larg, mt, s):
    nu, nv = 44, 41; v = []; uv = []; f = []
    for i in range(nu + 1):
        t = i / nu; w = larg * (.22 + .78 * math.sin(min(1, t * 1.08) * math.pi * .56) ** 1.1) * (1 - .55 * max(0, t - .82) / .18 * .9)
        for j in range(nv):
            q = j / (nv - 1) * 2 - 1; x = t * comp + .25 * ru((t * 6, q * 2, 0), 1, s); y = q * w; ab = abs(q); ond = ab ** 2.2 * (.34 + .25 * t); z = .55 * math.sin(t * 2.3) + .30 * ab * ab * w * .5 + ond * (.75 * math.sin(t * 27 + s + q * 3) + .55 * math.sin(t * 44 + 2 * s)) + .55 * max(0, t - .6) * math.sin(q * 15 + s) * .8 - .12 * math.exp(-(q / .07) ** 2); v.append((x, y, z)); uv.append((t, q * .5 + .5))
    for i in range(nu):
        for j in range(nv - 1): a = i * nv + j; f.append((a, a + 1, a + nv + 1, a + nv))
    return malha(f'al{s}', v, f, mt, True, uv)


def alface():
    n = 512; yy, xx = np.mgrid[0:n, 0:n]; t = (xx + .5) / n; q = 1 - (yy + .5) / n * 2; ab = np.abs(q); cor = lerp((.50, .62, .20), (.14, .36, .035), degrau(.05, .75, t * .55 + ab * .7)); cor = lerp(cor, (.24, .50, .06), _rd(t * 2, q, 2.4, 1) * .5); vei = np.zeros_like(t)
    for k in range(9): x0 = .04 + k * .1; vei = np.maximum(vei, np.exp(-((t - x0 - ab * .22) / .006) ** 2) * (1 - ab) * .8)
    cor = lerp(cor, (.60, .70, .30), np.clip(vei, 0, 1) * .6); cor = lerp(cor, (.74, .80, .50), np.exp(-(q / (.075 * (1.1 - t))) ** 2) * (1 - t * .8)); m = mat_img('alf', cor, .36, .0, .2, -vei + _rd(t * 2, q, 9, 4) * .5, .5, spec=.45); _translucida(m)
    cx, cy = A
    for k in range(11):
        a = k * 2.39996 + .4; d = .9 - .07 * k; c = 4.5 - .17 * k; objeto(_folha_alface(c, 1.95 - .05 * k, m, k), (cx + d * math.cos(a), cy + d * math.sin(a), .25 + k * .2), (R.uniform(-.12, .12), -.05 - .05 * k + R.uniform(-.05, .05), a))


def _translucida(m):
    t = m.node_tree; N = t.nodes; b = N['Principled BSDF']; out = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTranslucent'); mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .32; cor = b.inputs['Base Color'].links[0].from_socket; t.links.new(cor, tr.inputs['Color']); t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])


def _tomate_img(loc=6, s=0):
    u, v, r, a = _pinta(640); g = _rd(u, v, 2, s); carne = lerp((.60, .065, .025), (.72, .15, .055), g); cor = carne; alt = np.full_like(r, .8); k = (a / (2 * math.pi) * loc + .1 * np.sin(a * 2 + s)) % 1; cen = np.abs(k - .5) * 2; dentro = (1 - degrau(.72, .84, cen + .25 * degrau(.55, .25, r))) * degrau(.27, .34, r) * (1 - degrau(.74, .80, r + .03 * np.sin(a * loc))); gel = lerp((.50, .085, .012), (.66, .24, .03), _rd(u, v, 3.2, s + 2)); cor = lerp(cor, gel, dentro); alt = alt - dentro * .55
    rr = np.random.default_rng(s + 3)
    for L in range(loc):
        for q in range(9):
            aa = 2 * math.pi * (L + .5 + rr.uniform(-.24, .24)) / loc; ra = rr.uniform(.38, .70); x0 = ra * math.cos(aa); y0 = ra * math.sin(aa); an = aa + rr.uniform(-.4, .4); du = (u - x0) * math.cos(an) + (v - y0) * math.sin(an); dv = -(u - x0) * math.sin(an) + (v - y0) * math.cos(an); d = np.hypot(du / .045, dv / .026); sem = (1 - degrau(.75, 1.05, d)) * (dentro > .4); cor = lerp(cor, (.80, .58, .22), sem * .9); alt = alt + sem * .35
    cor = lerp(cor, (.80, .30, .16), (1 - degrau(.06, .2, r)) * .8); cor = lerp(cor, (.46, .018, .010), degrau(.90, .965, r)); return cor, alt + g * .08


def tomate():
    l = mat('tml', (.50, .022, .012), .2, .25, (1, .3, .15), .3, verniz=.5); ms = []
    for k in range(3): c, h = _tomate_img(5 + k % 2, k); ms.append(fatia(f'tm{k}', 2.3, .62, mat_img(f'tmf{k}', c, .2, .35, .35, h, .7, verniz=.5), l, forma=lambda a, k=k: 1 + .025 * math.sin(a * 5 + k) + .02 * math.sin(a * 2 + k)))
    mo = _rodelas(A, [(-2.5, 1.5, 2.3), (-2.7, -1.6, 2.3), (.3, 2.7, 2.3), (1.9, .2, 2.3), (.2, -2.3, 2.3), (-.5, .2, 2.3)], ms, .62, .13); salsa(mo, A[0], A[1], 3.6, 22)


def pepino():
    l = mat('ppl', (.055, .16, .02), .35, .2, varia=.1, verniz=.25, ruido=((.15, .30, .05), 2, .6)); ms = []
    for k in range(3):
        u, v, r, a = _pinta(); cor = lerp((.55, .68, .30), (.42, .58, .17), degrau(.3, .85, r) * .9); tri = .5 + .5 * np.cos(a * 3 + k); miolo = 1 - degrau(.40, .56, r + .07 * tri); cor = lerp(cor, (.62, .70, .36), miolo * .8); alt = 1 - miolo * .2; rr = np.random.default_rng(k)
        for q in range(30):
            aa = 2 * math.pi * (q / 30 + rr.uniform(-.01, .01)); ra = rr.uniform(.28, .47); du = (u - ra * math.cos(aa)) * math.cos(aa) + (v - ra * math.sin(aa)) * math.sin(aa); dv = -(u - ra * math.cos(aa)) * math.sin(aa) + (v - ra * math.sin(aa)) * math.cos(aa); d = np.hypot(du / .075, dv / .026); sem = 1 - degrau(.7, 1.05, d); cor = lerp(cor, (.80, .82, .55), sem * .75); alt = alt + sem * .25
        cor = lerp(cor, (.20, .42, .06), degrau(.86, .93, r) * .9); cor = lerp(cor, (.04, .12, .015), degrau(.945, .975, r)); ms.append(fatia(f'pp{k}', 1.72, .42, mat_img(f'ppf{k}', cor, .46, .4, .35, alt, .5, (.6, 1, .35), verniz=.05), l))
    _rodelas(A, [(-3.2, 1.6, 1.7), (-3.5, -1.0, 1.7), (-1.3, 2.9, 1.7), (1.2, 2.7, 1.7), (-2.0, -2.9, 1.7), (.4, -2.7, 1.7), (2.3, -.7, 1.7), (2.4, 1.2, 1.7), (-1.3, .9, 1.7), (-.9, -1.0, 1.7), (.6, .3, 1.7)], ms, .42, .15)


def cenoura():
    cx, cy = A; mt = mat('cn', (.80, .21, .012), .36, .45, (1, .45, .1), .3, tom=(.86, .29, .03), varia=.12, verniz=.2); mo = Monte(.1)
    for k in range(430):
        x, y = disco(cx, cy, 4.0, 3.7, 0, .62 if k > 130 else .5); a = R.random() * 6.28; c = R.uniform(1.3, 3.1); z = mo.cai(x, y, c * .42, .2, a, .12, .45); cu = R.uniform(-.55, .55); n = 7; pts = []
        for i in range(n): t = i / (n - 1) - .5; lx = t * c; ly = cu * (1 - 4 * t * t) * .9 + .08 * math.sin(t * 9 + k); pts.append((x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + .1 + .12 * math.sin(t * 5 + k)))
        fio(pts, .105, mt, 1, raios=[.55, .9, 1, 1, 1, .9, .45])


def beterraba():
    l = mat('brl', (.08, .002, .010), .3, .3, verniz=.3); ms = []
    for k in range(3): u, v, r, a = _pinta(); an = .5 + .5 * np.cos(r * 34 + .5 * np.sin(a * 3 + k)); cor = lerp((.105, .002, .012), (.20, .006, .026), an * degrau(.08, .3, r)); cor = lerp(cor, (.075, .002, .009), _rd(u, v, 2.5, k) * .5); cor = lerp(cor, (.06, .002, .008), degrau(.93, .98, r)); ms.append(fatia(f'br{k}', 2.0, .6, mat_img(f'brf{k}', cor, .2, .35, .3, an * .4, .25, (1, .15, .25), verniz=.5), l, forma=lambda a, k=k: 1 + .03 * math.sin(a * 2 + k)))
    mo = _rodelas(A, [(-2.9, 1.3, 2), (-2.6, -1.7, 2), (-.4, 2.8, 2), (2.0, 1.6, 2), (.2, -2.6, 2), (2.1, -1.1, 2), (-.3, .1, 2)], ms, .6, .13); salsa(mo, A[0], A[1], 3.5, 20)


def _tiras(centro, n, mt, larg, comp, rx, ry, curva=.8, amp=.0, ondas=1., alt=.1, mts=None, pot=.58):
    cx, cy = centro; mo = Monte(.1)
    for k in range(n):
        x, y = disco(cx, cy, rx, ry, 0, pot if k > n * .3 else .5); a = R.random() * 6.28; c = R.uniform(*comp); z = mo.cai(x, y, c * .4, larg * .8, a, alt, .55); cu = R.uniform(-curva, curva); m = 13; pts = []; f0 = R.random() * 6
        for i in range(m): t = i / (m - 1) - .5; lx = t * c; ly = cu * (1 - 4 * t * t) + .13 * math.sin(t * 11 + f0); pts.append((x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + .1 + .2 * math.sin(t * 6 + f0)))
        fita(pts, larg * R.uniform(.7, 1.2), (mts or [mt])[k % len(mts or [mt])], torce=R.uniform(-1.2, 1.2), ondas=ondas, amp=amp)
    return mo


def repolho_roxo():
    a = mat('rr1', (.17, .018, .11), .32, .3, (.9, .2, .8), .25, varia=.2, verniz=.25, ruido=((.34, .07, .26), .9, .6)); b = mat('rr2', (.56, .40, .52), .35, .4, (1, .6, .9), .3, varia=.1, verniz=.2, ruido=((.30, .06, .22), 1.3, .9)); _tiras(A, 300, a, .42, (1.8, 4.2), 3.9, 3.6, 1.1, .05, 1.2, .1, [a, a, a, b])


def couve():
    a = mat('cv1', (.022, .105, .012), .32, .15, (.4, 1, .2), .2, varia=.25, verniz=.35, ruido=((.05, .19, .025), 1.6, .7)); b = mat('cv2', (.055, .20, .022), .34, .2, (.4, 1, .2), .2, varia=.2, verniz=.3); mo = _tiras(B, 420, a, .40, (1.8, 4.0), 3.9, 3.5, 1.2, .07, 1.5, .09, [a, a, b]); _alho(mo, B, 26)


def _alho(mo, c, n):
    mt = mat('ah', (.74, .47, .14), .4, .4, varia=.15, borda=((.48, .19, .03), .9)); ms = [pedaco(f'ah{k}', .5, .36, .18, mt, k + 40, .2, .2, 2) for k in range(4)]
    for k in range(n): x, y = disco(c[0], c[1], 3.5, 3.1); objeto(ms[k % 4], (x, y, mo.em(x, y) + .1), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.random() * 6), R.uniform(.7, 1.15))


# ------------------------------------------------------------------ legumes cozidos
def _floretes(centro, cor, cor2, talo, lugares, gr=.088, flor=True):
    cx, cy = centro; mt = mat('br', cor, .6, .25, (.5, 1, .25), .15, tom=cor2, varia=.22); mk = mat('tl', talo, .45, .4, (.6, 1, .35), .3, ruido=(cor2, 1.5, .3)); ms = [esfera(f'bt{k}', mt, 1, lambda p, k=k: p * gr * (1 + .15 * ru(p, 2, k))) for k in range(4)]
    bolo = mat('bl', tuple(c * .7 for c in cor), .8, .1)
    for (x, y, raio, tomba, dirc) in lugares:
        z0 = altura_prato(math.hypot(cx + x, cy + y)) * .8; M = Euler((tomba * math.cos(dirc), tomba * math.sin(dirc), R.random() * 6)).to_matrix(); base_ = Vector((cx + x, cy + y, z0 + raio * .62)); nb = 15; cen = []
        for k in range(nb): t = k / (nb - 1); inc = math.acos(1 - t * 1.02) * .97; az = k * 2.39996; cen.append((Vector((math.sin(inc) * math.cos(az), math.sin(inc) * math.sin(az), math.cos(inc) * .82)) * raio * .66, raio * R.uniform(.38, .46)))
        talo_ = fio([tuple(base_ + M @ Vector((0, 0, h * raio))) for h in (-1.1, -.7, -.3, .1)], raio * .3, mk, 4)
        for q, rb in cen:
            fio([tuple(base_ + M @ Vector((0, 0, -raio * .35))), tuple(base_ + M @ (q * .55)), tuple(base_ + M @ (q * .95))], raio * .1, mk, 2); objeto(esfera('mi', bolo, 2, lambda p: p * rb * .9), tuple(base_ + M @ q)); n = int(150 * (rb / .6) ** 2)
            for i in range(n):
                h = 1 - 2 * (i + .5) / n; az = i * 2.39996 + R.random() * .5; d = Vector((math.sqrt(1 - h * h) * math.cos(az), math.sqrt(1 - h * h) * math.sin(az), h)); p = q + d * rb * (1 + .05 * ru(d, 3, i % 3))
                if p.length < raio * .62 and d.dot(q) < 0: continue
                if (M @ d).z < -.35: continue
                objeto(ms[i % 4], tuple(base_ + M @ p), (0, 0, 0), R.uniform(.8, 1.25))


LUG = [(-2.6, 1.5, 1.75, .35, 2.5), (.9, 2.2, 1.7, .3, 1.0), (-2.3, -1.9, 1.7, .4, 3.9), (1.2, -1.6, 1.8, .35, 5.3), (-.6, .1, 1.55, .12, .4), (2.9, .5, 1.45, .6, .1), (-.6, -3.1, 1.3, .6, 4.6)]
def brocolis(): _floretes(B, (.040, .150, .014), (.085, .215, .022), (.34, .50, .12), LUG)
def couve_flor(): _floretes(B, (.76, .67, .43), (.62, .44, .18), (.60, .62, .30), [(x, y, r, t * 1.5, d) for x, y, r, t, d in LUG], .135)


def abobora():
    mt = mat('ab', (.72, .215, .012), .36, .45, (1, .45, .1), .45, varia=.1, ruido=((.56, .12, .008), 1.0, .7), borda=((.30, .065, .008), .9), verniz=.12, relevo=.2, relevo_esc=4); mo = _pedacos(B, 3.7, 3.4, 18, 2.05, mt, .06, .2, .8); salsa(mo, B[0], B[1], 3.5, 30, (.06, .13, .03))


def vagem():
    cx, cy = B; mt = mat('vg', (.060, .165, .016), .42, .3, (.5, 1, .2), .2, tom=(.095, .22, .03), varia=.2, verniz=.12, ruido=((.11, .20, .03), 1.6, .5), relevo=.12, relevo_esc=5); mo = Monte(.1)
    for k in range(74):
        x, y = disco(cx, cy, 2.5, 3.0, 0, .6); a = R.gauss(.35, .5) + (math.pi if R.random() < .5 else 0); c = R.uniform(4.0, 6.6); z = mo.cai(x, y, c * .47, .27, a, .25, .7); cu = R.uniform(-.65, .65); n = 17; pts = []; rs = []
        for i in range(n): t = i / (n - 1) - .5; lx = t * c; ly = cu * (1 - 4 * t * t) + .05 * math.sin(t * 13 + k); pts.append((x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + .1 * math.sin(t * 4 + k))); rs.append((.28 if i in (0, n - 1) else .74 if i in (1, n - 2) else 1) * (1 + .09 * math.sin(i * 2.1 + k)))
        fio(pts, .215, mt, 4, raios=rs)
    _alho(mo, B, 20)


def abobrinha():
    l = mat('azl', (.03, .11, .012), .4, .2, varia=.15, ruido=((.10, .24, .035), 2, .6)); ms = []
    for k in range(3):
        u, v, r, a = _pinta(); cor = lerp((.72, .68, .26), (.62, .58, .17), _rd(u, v, 2, k)); mi = 1 - degrau(.45, .62, r); cor = lerp(cor, (.66, .60, .22), mi * .7); rr = np.random.default_rng(k + 5)
        for q in range(16): aa = rr.random() * 6.28; ra = rr.uniform(.15, .48); d = np.hypot(((u - ra * math.cos(aa)) * math.cos(aa) + (v - ra * math.sin(aa)) * math.sin(aa)) / .06, (-(u - ra * math.cos(aa)) * math.sin(aa) + (v - ra * math.sin(aa)) * math.cos(aa)) / .025); cor = lerp(cor, (.80, .74, .42), (1 - degrau(.7, 1.05, d)) * .7)
        g = np.exp(-(((u * math.cos(.5 + k) + v * math.sin(.5 + k)) * 3.1 + .15 * _rd(u, v, 3, k)) % 1 - .5) ** 2 / .012); cor = lerp(cor, (.16, .055, .010), g * .85 * (.5 + .5 * _rd(u, v, 2, 9))); cor = lerp(cor, (.34, .14, .02), degrau(.55, .8, _rd(u, v, 1.7, k + 3)) * .5); cor = lerp(cor, (.035, .13, .012), degrau(.90, .955, r)); ms.append(fatia(f'az{k}', 1.85, .62, mat_img(f'azf{k}', cor, .3, .4, .35, -g * .5, .4, (.8, 1, .35), verniz=.35), l))
    mo = _rodelas(B, [(-2.9, 1.5, 1.85), (-3.1, -1.3, 1.85), (-.6, 2.8, 1.85), (1.8, 2.0, 1.85), (-1.1, -3.0, 1.85), (1.5, -2.4, 1.85), (2.7, -.2, 1.85), (-.9, .1, 1.85), (.9, -.4, 1.85)], ms, .62, .14); salsa(mo, B[0], B[1], 3.5, 18)


# ------------------------------------------------------------------ proteínas
def ovo_frito():
    cx, cy = C; n = 180; an = 46; v = []; f = []; uv = []; rf = lambda a: 1 + .10 * math.sin(2 * a + .6) + .07 * math.sin(3 * a + 2) + .05 * ru((math.cos(a), math.sin(a), 0), 3.1, 2) + .035 * ru((math.cos(a), math.sin(a), 0), 9, 4)
    for j in range(an + 1):
        t = j / an
        for i in range(n): a = 2 * math.pi * i / n; r = 4.25 * t * rf(a); x = cx + r * math.cos(a); y = cy + r * .93 * math.sin(a); h = .48 * (1 - t ** 3.2) ** .6 + .07 + .09 * ru((x, y, 0), .9, 3) * (.4 + t) + (.16 * math.exp(-((t - .965) / .035) ** 2)) * (1 + .8 * ru((x, y, 0), 2.6, 7)); v.append((x, y, altura_prato(math.hypot(x, y)) * .85 + h)); uv.append((.5 + .5 * t * math.cos(a), .5 + .5 * t * math.sin(a)))
    for j in range(an):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, a + n, b + n, b))
    u, w, r, a = _pinta(); g = _rd(u, w, 5, 2); cor = np.ones((512, 512, 3)) * np.array((.86, .84, .78)); cor = lerp(cor, (.78, .62, .33), degrau(.84, .93, r + .07 * (g - .5)) * .85); cor = lerp(cor, (.34, .13, .025), degrau(.93, .985, r + .06 * (g - .5))); objeto(malha('ov', v, f, mat_img('ovb', cor, .22, .5, .35, _rd(u, w, 8, 6) * .6, .25, (1, .9, .75), verniz=.35), True, uv))
    gm = mat('gm', (.90, .33, .012), .12, .45, (1, .5, .1), .5, verniz=.7, ruido=((.93, .42, .02), .5, .5)); o = objeto(esfera('gm', gm, 5, lambda p: Vector((p.x * 1.72, p.y * 1.68, max(p.z, -.2) * 1.0)) * (1 + .012 * ru(p, 1.5, 3))), (cx - .35, cy + .15, .52)); mo = Monte(.1)
    pi = mat('pi', (.03, .02, .015), .6, varia=.5); m = esfera('pm', pi, 1, lambda p: p * .055 * (1 + .4 * ru(p, 2, 1)))
    for k in range(60): x, y = disco(cx, cy, 3.3, 3.1); d = math.hypot(x - cx + .35, y - cy - .15) / 1.7; objeto(m, (x, y, .5 + (1.0 * math.sqrt(1 - d * d) if d < 1 else .12)), (0, 0, 0), R.uniform(.5, 1.3))


def ovo_cozido():
    cx, cy = C; n = 128; br = mat('bc', (.73, .71, .67), .34, .55, (1, .9, .8), .4, verniz=.12); u, v, r, a = _pinta(); cor = np.ones((512, 512, 3)) * np.array((.70, .685, .64)); d = np.hypot(u - .06, v * .93) / .60; cor = lerp(cor, lerp((.86, .45, .055), (.80, .36, .035), _rd(u, v, 3, 2) * .8), 1 - degrau(.965, 1.0, d)); cor = lerp(cor, (.58, .46, .18), np.exp(-((d - 1) / .018) ** 2) * .55); alt = .7 - .2 * (d < 1) + _rd(u, v, 14, 5) * .12 * (d < 1); mf = mat_img('ocf', cor, .34, .5, .35, alt, .4, (1, .85, .6), verniz=.1)
    for x, y, an, ti in ((-1.9, 1.3, .5, (.10, -.06)), (1.9, 1.6, 2.3, (-.05, .12)), (-.9, -2.0, -.35, (.08, .1)), (2.6, -1.3, 1.1, (.1, .08))):
        v_ = []; f_ = []; uv = []; A_, B_ = 2.55, 1.95; k_ = 10; forma = lambda q: 1 + .09 * math.cos(q)
        for j in range(k_ + 1):
            t = j / k_
            for i in range(n): q = 2 * math.pi * i / n; X = t * math.cos(q) * forma(q); Y = t * math.sin(q); v_.append((X * A_, Y * B_, 0)); uv.append((.5 + .5 * t * math.cos(q) * .99, .5 + .5 * t * math.sin(q) * .99))
        nf = k_ * n
        for j in range(k_):
            for i in range(n): a0 = j * n + i; b0 = j * n + (i + 1) % n; f_.append((a0, a0 + n, b0 + n, b0))
        for j in range(1, 9):
            t = math.cos(j / 8 * math.pi / 2); h = math.sin(j / 8 * math.pi / 2)
            for i in range(n): q = 2 * math.pi * i / n; v_.append((t * math.cos(q) * forma(q) * A_, t * math.sin(q) * B_, -h * 1.85)); uv.append((0, 0))
        b1 = k_ * n
        for j in range(8):
            b2 = (k_ + 1 + j) * n
            for i in range(n): q = (i + 1) % n; f_.append((b1 + i, b2 + i, b2 + q, b1 + q))
            b1 = b2
        m = malha('oc', v_, f_, None, True, uv); m.materials.append(mf); m.materials.append(br); m.polygons.foreach_set('material_index', [0] * nf + [1] * (len(f_) - nf)); objeto(m, (cx + x, cy + y, 1.75 + altura_prato(math.hypot(cx + x, cy + y)) * .6), (*ti, an))
    pi = mat('pi', (.03, .02, .015), .6); pm = esfera('pm', pi, 1, lambda p: p * .05)
    


def _file(nome, pts, alt, mt, s=0, aspero=.07, res=90, ang=0, pos=(0, 0), escal=1.):
    """filé: contorno suave, topo arredondado"""
    n = len(pts); P = []
    for i in range(res):
        t = i / res * n; k = int(t); q = t - k; a, b, c, d = (Vector((*pts[(k + e) % n], 0)) for e in (-1, 0, 1, 2)); P.append(.5 * ((2 * b) + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q * q + (3 * b - a - 3 * c + d) * q ** 3))
    cen = sum(P, Vector()) / res; v = []; f = []; uv = []; an = 34; ex = max((p - cen).length for p in P)
    for j in range(an + 1):
        t = j / an
        for p in P: q = cen + (p - cen) * t; h = alt * (1 - t ** 3.6) ** .55; h += aspero * ru((q.x, q.y, 0), 1.3, s) * (1 - t ** 8) + aspero * .5 * ru((q.x, q.y, 0), 3.4, s + 2) * (1 - t ** 8); v.append((q.x, q.y, h)); uv.append((.5 + (q.x - cen.x) / ex / 2, .5 + (q.y - cen.y) / ex / 2))
    for j in range(an):
        for i in range(res): a = j * res + i; b = j * res + (i + 1) % res; f.append((a, a + res, b + res, b))
    b0 = an * res; b1 = len(v)
    for p in P: q = cen + (p - cen) * .96; v.append((q.x, q.y, -.35)); uv.append((.5, .5))
    for i in range(res): f.append((b0 + i, b1 + i, b1 + (i + 1) % res, b0 + (i + 1) % res))
    o = objeto(malha(nome, v, f, mt, True, uv), (pos[0], pos[1], .35), (0, 0, ang), escal); return o


def frango():
    cx, cy = C; u, v, r, a = _pinta(700); g = _rd(u, v, 2.3, 1); g2 = _rd(u, v, 7, 2); cor = lerp((.56, .28, .075), (.38, .135, .024), degrau(.25, .72, g)); cor = lerp(cor, (.70, .44, .17), degrau(.60, .82, _rd(u, v, 1.6, 8)) * .6); k = u * math.cos(.75) + v * math.sin(.75); li = np.exp(-(((k * 3.3 + .1 * (g - .5)) % 1 - .5) / .115) ** 2); li = li * degrau(.12, .45, _rd(u, v, 1.8, 12) + .35); cor = lerp(cor, (.075, .024, .008), li * .93); cor = lerp(cor, (.25, .08, .014), degrau(.55, .8, g2) * .5)
    mt = mat_img('fr', cor, .36, .25, .3, -li * .7 + g2 * .4, .6, verniz=.3); pts = [(-4.1, -.3), (-3.1, 1.75), (-.9, 2.35), (1.5, 2.1), (3.5, 1.0), (4.3, -.35), (3.2, -1.35), (1.1, -1.75), (-1.3, -2.2), (-3.2, -1.9)]; _file('fr', pts, 1.35, mt, 3, .09, ang=.42, pos=(cx - .1, cy + .1)); mo = Monte(.12); X, Y = mo.X - cx, mo.Y - cy; mo.H = np.where(np.hypot(X / 4, Y / 2.6) < .85, 1.65, 0); salsa(mo, cx, cy, 2.5, 34)


def peixe():
    cx, cy = C; u, v, r, a = _pinta(700); g = _rd(u, v, 1.8, 21); q = _rd(u, v, 5, 22); q2 = _rd(u, v, 12, 23); cor = lerp((.74, .50, .20), (.52, .235, .045), degrau(.28, .72, g)); cor = lerp(cor, (.84, .70, .42), degrau(.60, .82, _rd(u, v, 2.6, 41)) * .8); cor = lerp(cor, (.30, .105, .018), degrau(.55, .8, q) * degrau(.25, .9, r + .25 * g) * .85); cor = lerp(cor, (.90, .78, .52), degrau(.72, .9, q2) * .35); mt = mat_img('px', cor, .42, .3, .35, q * .55 + q2 * .45, .7, verniz=.2)
    _file('px', [(-4.3, .9), (-3.0, 2.0), (-.8, 2.25), (1.6, 1.85), (3.7, .95), (4.7, .15), (3.9, -.65), (1.9, -1.2), (-.6, -1.75), (-2.9, -1.75), (-4.3, -.6)], .95, mt, 8, .10, ang=.42, pos=(cx - .3, cy + .6)); mo = Monte(.12); X, Y = mo.X - cx, mo.Y - cy; mo.H = np.where(np.hypot(X / 4, Y / 2.6) < .8, 1.2, 0); salsa(mo, cx - .3, cy + .6, 2.5, 34)
    lm = mat('ll', (.13, .27, .012), .3, .2, verniz=.4)
    u, v, r, a = _pinta(); s = (a / (2 * math.pi) * 9) % 1; par = np.exp(-(np.minimum(s, 1 - s) * r * 9 / .55) ** 2); cor = lerp((.50, .58, .13), (.60, .68, .22), _rd(u, v, 5, 1)); cor = lerp(cor, (.82, .84, .58), np.clip(par + (r < .09) + degrau(.80, .84, r), 0, 1)); cor = lerp(cor, (.11, .27, .012), degrau(.91, .95, r)); mf = mat_img('lf', cor, .18, .5, .4, 1 - par * .5, .4, (.8, 1, .3), verniz=.5); m = fatia('lim', 1.25, .36, mf, lm)
    for x, y, z, t in ((1.9, -2.35, .35, (.12, .05)), (3.6, -1.5, .7, (.3, -.16))): objeto(m, (cx + x, cy + y, z + altura_prato(math.hypot(cx + x, cy + y)) * .7), (*t, R.random() * 6))


def carne_moida():
    cx, cy = C; mo = Monte(.1); mt = mat('cm', (.19, .075, .030), .5, .15, (1, .4, .2), .2, tom=(.27, .115, .05), varia=.28, relevo=.9, relevo_esc=5, verniz=.14, ruido=((.11, .035, .014), 1.6, .8)); ms = [esfera(f'cm{k}', mt, 3, lambda p, k=k: Vector((p.x * .48, p.y * .36, p.z * .3)) * (1 + .5 * ru(p, 1.5, k) + .25 * ru(p, 3.7, k + 7))) for k in range(9)]
    for k in range(560): x, y = disco(cx, cy, 4.0, 3.5, .3, .62 if k > 170 else .5); a = R.random() * 6.28; z = mo.cai(x, y, .46, .34, a, .28, .5); objeto(ms[k % 9], (x, y, z), (R.random() * 6, R.random() * 6, a), R.uniform(.7, 1.3))
    for nome, cor, n in (('to', (.56, .05, .018), 30), ('pv', (.10, .27, .03), 18), ('cb', (.74, .60, .36), 22)):
        q = mat(nome, cor, .3, .4, varia=.12, verniz=.3); pp = [pedaco(f'{nome}{k}', .62, .5, .32, q, k + 60, .1, .15, 2) for k in range(4)]
        for k in range(n): x, y = disco(cx, cy, 3.7, 3.2, .3); objeto(pp[k % 4], (x, y, mo.em(x, y) + .06), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.random() * 6), R.uniform(.75, 1.15))
    salsa(mo, cx, cy, 3.5, 34)


def bife():
    cx, cy = C; u, v, r, a = _pinta(700); g = _rd(u, v, 2.6, 31); q = _rd(u, v, 8, 32); cor = lerp((.13, .042, .016), (.25, .098, .038), degrau(.3, .8, g)); cor = lerp(cor, (.055, .018, .008), degrau(.5, .8, q) * .75); k = u * math.cos(-.6) + v * math.sin(-.6); li = np.exp(-(((k * 3.1) % 1 - .5) / .12) ** 2) * degrau(.1, .5, _rd(u, v, 2, 33) + .3); cor = lerp(cor, (.018, .008, .005), li * .85); mt = mat_img('bf', cor, .36, .12, .2, -li * .5 + q * .8, .8, verniz=.25); _file('bf', [(-4.2, .4), (-3.3, 2.1), (-1.2, 2.5), (.8, 1.9), (2.8, 2.1), (4.1, .7), (3.6, -1.2), (1.6, -1.9), (-.8, -1.6), (-3.0, -1.9)], .85, mt, 12, .07, ang=.35, pos=(cx, cy + .1)); mo = Monte(.12); X, Y = mo.X - cx, mo.Y - cy; mo.H = np.where(np.hypot(X / 4, Y / 2.5) < .8, 1.15, .1)
    m1 = mat('cb1', (.64, .29, .05), .3, .55, (1, .7, .35), .35, verniz=.3, varia=.22, ruido=((.33, .115, .02), 1.0, .9)); m2 = mat('cb2', (.78, .50, .17), .3, .6, (1, .8, .5), .4, verniz=.3, varia=.15, ruido=((.48, .20, .045), 1.2, .8))
    for k in range(44):
        x, y = disco(cx, cy, 2.7, 1.45, .35, .6); ra = R.uniform(.8, 1.7); a0 = R.random() * 6.28; ab = R.uniform(1.6, 3.6); n = 20; z = 1.28 + k * .016; e1 = R.uniform(.45, .9); gi = R.random() * 3; pts = []
        for i in range(n): a = a0 + ab * i / (n - 1); X1 = ra * math.cos(a) * (1 + .08 * math.sin(3 * a + k)); Y1 = ra * e1 * math.sin(a); pts.append((x + X1 * math.cos(gi) - Y1 * math.sin(gi), y + X1 * math.sin(gi) + Y1 * math.cos(gi), z + .14 * math.sin(a * 2 + k)))
        fita(pts, R.uniform(.28, .5), m2 if k % 3 == 0 else m1, torce=R.uniform(-1, 1), ondas=1.2, amp=.05, nome='cb')
    salsa(mo, cx, cy, 2.6, 20)


def tofu():
    mt = mat('tf', (.72, .50, .22), .46, .35, (1, .8, .5), .3, varia=.07, ruido=((.50, .21, .035), .62, .95), borda=((.27, .085, .012), .95), relevo=.3, relevo_esc=6, verniz=.1); cx, cy = C; mo = Monte(.12); ms = [pedaco(f'tf{k}', 2.2, 2.0, 1.6, mt, k + 70, .035, .1, 5) for k in range(5)]
    for k, (x, y) in enumerate([(-2.6, .9), (-.3, 1.9), (2.1, 1.9), (-1.9, -1.5), (.5, -.6), (2.8, -.4), (1.3, -2.5)]): z = mo.cai(cx + x, cy + y, 1.1, 1.1, 0, .8, .95); objeto(ms[k % 5], (cx + x, cy + y, z), (R.uniform(-.06, .06), R.uniform(-.06, .06), R.uniform(-.6, .6)))
    gg = mat('gg', (.80, .62, .34), .4, .3, varia=.15); gm = esfera('gg', gg, 2, lambda p: Vector((p.x * .17, p.y * .1, p.z * .055))); ceb = mat('cbl', (.10, .30, .035), .35, .3, varia=.25); cm = malha('cbn', *torno([(.16, 0), (.19, .1), (.16, .2), (.11, .2), (.10, 0)], 14), ceb)
    for k in range(70): x, y = disco(cx, cy, 3.3, 2.9); objeto(gm, (x, y, mo.em(x, y) + .04), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.random() * 6))
    for k in range(44): x, y = disco(cx, cy, 3.5, 3.1); objeto(cm, (x, y, mo.em(x, y) + .02), (R.uniform(-.9, .9), R.uniform(-.9, .9), R.random() * 6), R.uniform(.9, 1.4))


# ------------------------------------------------------------------ frutas: num pires próprio, no centro do quadro
def _laranja_img(n=10, s=0):
    u, v, r, a = _pinta(640); k = (a / (2 * math.pi) * n + .04 * np.sin(a * 3)) % 1; par = np.exp(-((np.minimum(k, 1 - k) * r * 2 * math.pi / n) / .016) ** 2); fib = _rd(a * 2.2, r * 1.0, 3.5, s); cor = lerp((.88, .30, .012), (.93, .44, .035), fib); cor = lerp(cor, (.90, .62, .25), np.clip(par * .9 + (1 - degrau(.05, .11, r)), 0, 1)); cor = lerp(cor, (.92, .76, .46), degrau(.835, .865, r)); cor = lerp(cor, (.86, .27, .010), degrau(.935, .965, r)); return cor, 1 - par * .5 + fib * .25 - degrau(.83, .87, r) * .1


def laranja():
    l = mat('lrl', (.86, .25, .008), .35, .3, (1, .4, .1), .3, verniz=.3, relevo=.6, relevo_esc=9); ms = []
    for k in range(2): c, h = _laranja_img(10 + k, k); ms.append(fatia(f'lr{k}', 3.1, .95, mat_img(f'lrf{k}', c, .16, .55, .45, h, .45, (1, .55, .15), verniz=.55), l))
    for x, y, z, t in ((-2.5, 1.2, .5, (.05, -.1)), (2.2, 1.9, .9, (.1, .2)), (.3, -2.1, 1.45, (.18, .05))): objeto(ms[int(x > 0)], (x, y, z), (*t, R.random() * 6))


def mamao():
    n = 120; cas = mat('mmc', (.62, .30, .02), .4, .3, varia=.1, ruido=((.25, .33, .03), .5, .7)); u, v, r, a = _pinta(700); d = np.hypot(u / .60, v / .40); cor = lerp((.82, .20, .025), (.90, .32, .05), _rd(u, v, 2, 3)); cor = lerp(cor, (.72, .12, .02), np.exp(-((d - 1.03) / .1) ** 2) * .8); cor = lerp(cor, (.62, .10, .015), (d < 1) * .8); cor = lerp(cor, (.88, .52, .10), degrau(.93, .965, r)); cor = lerp(cor, (.55, .34, .03), degrau(.975, .99, r)); mf = mat_img('mm', cor, .28, .5, .5, None, .3, (1, .45, .15), verniz=.35)
    sem = mat('ms', (.012, .012, .010), .18, 0, varia=.4, verniz=.8); sm = [esfera(f'ms{k}', sem, 2, lambda p, k=k: Vector((p.x * .30, p.y * .24, p.z * .23)) * (1 + .06 * ru(p, 2, k))) for k in range(3)]
    for (x, y, an) in ((-.3, 2.35, .22), (.4, -2.5, .10)):
        L, W = 4.6, 2.3; v = []; f = []; uv = []; an_ = 22; fo = lambda q: 1 + .07 * math.cos(q)
        for j in range(an_ + 1):
            t = j / an_
            for i in range(n): q = 2 * math.pi * i / n; X = t * math.cos(q) * fo(q); Y = t * math.sin(q); dd = math.hypot(X / .60, Y / .40); v.append((X * L, Y * W, -1.05 * math.sqrt(max(0, 1 - dd * dd)) if dd < 1 else 0)); uv.append((.5 + .5 * t * math.cos(q) * .99, .5 + .5 * t * math.sin(q) * .99))
        nf = an_ * n
        for j in range(an_):
            for i in range(n): a0 = j * n + i; b0 = j * n + (i + 1) % n; f.append((a0, a0 + n, b0 + n, b0))
        b1 = an_ * n
        for j in range(1, 8):
            t = math.cos(j / 8 * math.pi / 2); h = math.sin(j / 8 * math.pi / 2); b2 = len(v)
            for i in range(n): q = 2 * math.pi * i / n; v.append((t * math.cos(q) * fo(q) * L, t * math.sin(q) * W, -h * 1.9)); uv.append((0, 0))
            for i in range(n): q = (i + 1) % n; f.append((b1 + i, b2 + i, b2 + q, b1 + q))
            b1 = b2
        m = malha('mm', v, f, None, True, uv); m.materials.append(mf); m.materials.append(cas); m.polygons.foreach_set('material_index', [0] * nf + [1] * (len(f) - nf)); objeto(m, (x, y, 1.9), (0, 0, an)); M = Euler((0, 0, an)).to_matrix()
        for k in range(95): X, Y = disco(0, 0, .53 * L, .34 * W, 0, .5); dd = math.hypot(X / L / .6, Y / W / .4); p = M @ Vector((X, Y, 0)); objeto(sm[k % 3], (x + p.x, y + p.y, 1.9 - 1.0 * math.sqrt(max(0, 1 - dd * dd)) + .2 + R.random() * .28), (R.random() * 6, R.random() * 6, R.random() * 6), R.uniform(.85, 1.15))


def banana():
    mt = mat('bn', (.84, .53, .035), .42, .35, (1, .7, .2), .35, varia=.04, ruido=((.78, .44, .025), .5, .5), verniz=.12); pt = mat('bp', (.045, .025, .012), .7); ve = mat('bv', (.42, .42, .05), .5)
    for (cx, cy, z, raio, a0, a1) in ((.6, -3.6, 1.25, 5.6, 2.52, .74), (.2, -6.0, 1.3, 5.7, 2.35, .62)):
        n = 30; P = []; rs = []
        for i in range(n): t = i / (n - 1); a = a0 + (a1 - a0) * t; P.append((cx + raio * math.cos(a), cy + raio * math.sin(a), z)); rs.append(1.28 * (min(1, (t / .17)) ** .6 * min(1, ((1 - t) / .13)) ** .55 * .97 + .20))
        v = []; f = []; m = 40
        for i in range(n):
            T = (Vector(P[min(n - 1, i + 1)]) - Vector(P[max(0, i - 1)])).normalized(); S = Vector((0, 0, 1)); Q = T.cross(S)
            for k in range(m): q = 2 * math.pi * k / m; fa = 1 - .075 * (.5 - .5 * math.cos(5 * q)) ** 2 + .0; p = Vector(P[i]) + (Q * math.cos(q) + S * math.sin(q)) * rs[i] * fa; v.append(tuple(p))
        for i in range(n - 1):
            for k in range(m): a = i * m + k; b = i * m + (k + 1) % m; f.append((a, b, b + m, a + m))
        objeto(malha('bn', v, f, mt)); E0 = Vector(P[0]); d0 = (Vector(P[0]) - Vector(P[2])).normalized(); E1 = Vector(P[-1]); d1 = (Vector(P[-1]) - Vector(P[-3])).normalized(); fio([tuple(E0 - d0 * .2), tuple(E0 + d0 * .6), tuple(E0 + d0 * 1.25)], .30, ve, 4, raios=[1.15, .85, .95]); fio([tuple(E0 + d0 * 1.2), tuple(E0 + d0 * 1.38)], .29, pt, 3); fio([tuple(E1 - d1 * .1), tuple(E1 + d1 * .22)], .26, pt, 3)


def melancia():
    u, v, r, a = _pinta(700)
    for (x, y, g, z) in ((-1.5, 1.0, .35, .7), (1.7, -1.3, -2.5, 1.25)):
        n = 60; P = [(0, 0)]; ab = .92
        for i in range(n + 1): q = -ab / 2 + ab * i / n; P.append((7.2 * math.cos(q), 7.2 * math.sin(q)))
        # face triangular pintada por distância ao vértice
        v_ = []; f_ = []; uv = []; an = 40
        for j in range(an + 1):
            t = j / an
            for i in range(n + 1): q = -ab / 2 + ab * i / n; v_.append((7.2 * t * math.cos(q) - 4.2, 7.2 * t * math.sin(q), .7)); uv.append((t, i / n))
        for j in range(an):
            for i in range(n): a0 = j * (n + 1) + i; f_.append((a0, a0 + n + 1, a0 + n + 2, a0 + 1))
        H = 512; yy, xx = np.mgrid[0:H, 0:H]; t = (xx + .5) / H; w = (yy + .5) / H; cor = lerp((.74, .050, .035), (.84, .12, .08), _rd(t * 3, w * 3, 2, 5)); cor = lerp(cor, (.90, .46, .36), degrau(.83, .875, t)); cor = lerp(cor, (.86, .88, .70), degrau(.875, .90, t)); cor = lerp(cor, (.30, .50, .12), degrau(.935, .955, t)); cor = lerp(cor, (.035, .13, .018), degrau(.965, .98, t)); mf = mat_img(f'mlf{x}', cor, .2, .55, .5, _rd(t * 3, w * 3, 8, 6) * (t < .85), .25, (1, .3, .2), verniz=.45); cas = mat(f'mlc{x}', (.035, .13, .018), .35, .1, verniz=.3); lad = mat(f'mll{x}', (.74, .07, .045), .3, .4, verniz=.3); nf = len(f_); k0 = len(v_)
        bor = [(0, 0)] + [(7.2 * math.cos(-ab / 2 + ab * i / n), 7.2 * math.sin(-ab / 2 + ab * i / n)) for i in range(n + 1)]
        for zz in (.7, -.7):
            for p in bor: v_.append((p[0] - 4.2, p[1], zz)); uv.append((0, 0))
        nb = len(bor); mi = [0] * nf
        for i in range(nb): q = (i + 1) % nb; f_.append((k0 + i, k0 + nb + i, k0 + nb + q, k0 + q)); mi.append(1 if 1 <= i < nb - 1 else 2)
        m = malha('ml', v_, f_, None, False, uv); m.materials.append(mf); m.materials.append(cas); m.materials.append(lad); m.polygons.foreach_set('material_index', mi); objeto(m, (x, y, z), (R.uniform(-.05, .05), R.uniform(-.05, .05), g)); M = Euler((0, 0, g)).to_matrix(); sem = mat(f'mls{x}', (.018, .010, .007), .25, 0, verniz=.6); sm = esfera('mls', sem, 2, lambda p: Vector((p.x * .30, p.y * .19, p.z * .07)))
        for k in range(15):
            t = R.uniform(.42, .78); q = R.uniform(-.36, .36); p = M @ Vector((7.2 * t * math.cos(q) - 4.2, 7.2 * t * math.sin(q), 0)); objeto(sm, (x + p.x, y + p.y, z + .71), (0, 0, g + q))


def goiaba():
    cas = mat('gbc', (.42, .50, .10), .45, .3, varia=.1, relevo=.3, relevo_esc=4); u, v, r, a = _pinta(700); cor = lerp((.74, .115, .085), (.80, .19, .13), _rd(u, v, 2.4, 2)); mio = 1 - degrau(.50, .60, r + .03 * np.sin(a * 5)); cor = lerp(cor, (.64, .065, .05), mio * .8); alt = np.full_like(r, .7); rr = np.random.default_rng(4)
    for k in range(85): q = rr.random() * 6.28; ra = .5 * rr.random() ** .42 + .03; an = rr.random() * 3; x0 = ra * math.cos(q); y0 = ra * math.sin(q); d = np.hypot(((u - x0) * math.cos(an) + (v - y0) * math.sin(an)) / .030, (-(u - x0) * math.sin(an) + (v - y0) * math.cos(an)) / .021); se = 1 - degrau(.75, 1.05, d); cor = lerp(cor, (.80, .62, .32), se * .95); alt = alt + se * .3
    cor = lerp(cor, (.88, .52, .34), degrau(.86, .92, r)); cor = lerp(cor, (.45, .52, .10), degrau(.955, .98, r)); mf = mat_img('gbf', cor, .3, .5, .45, alt, .5, (1, .4, .3), verniz=.3); m = fatia('gob', 2.75, 2.0, mf, cas, domo=.12)
    for x, y, z, t in ((-2.6, 1.7, 1.0, (.06, -.05)), (2.7, 1.3, 1.05, (.05, .1)), (.1, -2.6, 1.1, (-.1, .05))): objeto(m, (x, y, z), (*t, R.random() * 6), R.uniform(.95, 1.03))


def maca():
    def im(n=800):
        u, v, r, a = _pinta(n); g = _rd(a * 1.6 + 5, r * .25, 5, 3); ris = _rd(a * 9 + 20, r * .5, 4, 4); cor = lerp((.36, .010, .010), (.50, .030, .016), g); cor = lerp(cor, (.66, .30, .04), degrau(.58, .85, ris) * .4 * (1 - degrau(.45, .9, r))); cor = lerp(cor, (.72, .55, .13), np.exp(-(r / .145) ** 2) * .9); rr = np.random.default_rng(6)
        for k in range(150): q = rr.random() * 6.28; ra = .15 + .8 * rr.random() ** .7; d = np.hypot(u - ra * math.cos(q), v - ra * math.sin(q)) / .0055; cor = lerp(cor, (.82, .62, .36), np.exp(-d ** 2) * .8)
        return cor
    mf = mat_img('mc', im(), .32, .12, .2, None, .3, (1, .3, .15), verniz=.18, spec=.35); cb = mat('mcc', (.10, .05, .02), .7)
    for x, y, e in ((-2.4, 1.3, 1.0), (2.3, -1.1, .97)):
        n = 120; an = 50; v = []; f = []; uv = []; s = R.random() * 6
        for j in range(an + 1):
            t = j / an; th = t * math.pi * .62; rr = 3.25 * (math.sin(th) ** .92 if th > 0 else 0); h = 2.55 * math.cos(th) - 1.9 * math.exp(-(t / .135) ** 2) + .55
            for i in range(n): a = 2 * math.pi * i / n; w = 1 + .022 * math.cos(5 * a + s) * t; v.append((rr * w * math.cos(a), rr * w * math.sin(a), h + .05 * math.cos(5 * a + s) * math.sin(t * 3))); uv.append((.5 + .49 * t * math.cos(a), .5 + .49 * t * math.sin(a)))
        for j in range(an):
            for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, a + n, b + n, b))
        objeto(malha('mac', v, f, mf, True, uv), (x, y, 2.2), (R.uniform(-.1, .1), R.uniform(-.1, .1), R.random() * 6), e); q = R.random() * 6; fio([(x, y, 3.2), (x + .12 * math.cos(q), y + .12 * math.sin(q), 4.6), (x + .75 * math.cos(q), y + .75 * math.sin(q), 5.8)], .13, cb, 3, raios=[1, .85, 1.35])


def uva():
    mt = mat('uv', (.085, .010, .050), .22, .35, (1, .3, .5), .4, tom=(.17, .018, .065), varia=.3, verniz=.3, ruido=((.30, .18, .30), .7, .30)); mo = Monte(.1, False); g = esfera('uv', mt, 4, lambda p: Vector((p.x * .98, p.y * .92, p.z * .92))); cb = mat('uvc', (.25, .22, .05), .6); k = 0
    for t in range(260): q = R.random(); x = -4.4 + 8.8 * q; la = 3.9 * math.sin(math.pi * min(1, .22 + .82 * q)) ** .8 * (1 - .25 * q); y = R.uniform(-la, la); a = R.random() * 6; X, Y = x * math.cos(-.5) - y * math.sin(-.5), x * math.sin(-.5) + y * math.cos(-.5); z = mo.cai(X, Y, .92, .92, 0, .9, .62); objeto(g, (X, Y, z), (R.random() * 6, R.random() * 6, a), R.uniform(.86, 1.06)) if z < 3.9 else None
    fio([(-3.0, 1.9, 1.5), (-4.2, 2.6, 2.6), (-5.2, 3.0, 3.0)], .17, cb, 3, raios=[1, 1, 1.4])


PRATO = dict(alface=alface, tomate=tomate, pepino=pepino, cenoura=cenoura, beterraba=beterraba, **{'repolho-roxo': repolho_roxo}, brocolis=brocolis, couve=couve, abobora=abobora, vagem=vagem, abobrinha=abobrinha, **{'couve-flor': couve_flor, 'ovo-frito': ovo_frito, 'ovo-cozido': ovo_cozido}, frango=frango, peixe=peixe, **{'carne-moida': carne_moida}, bife=bife, tofu=tofu, **{'grao-de-bico': grao_de_bico}, arroz=arroz, **{'arroz-integral': arroz_integral}, macarrao=macarrao, batata=batata, mandioca=mandioca, **{'batata-doce': batata_doce}, cuscuz=cuscuz, feijao=feijao, **{'feijao-preto': feijao_preto}, lentilha=lentilha)
FRUTA = dict(laranja=laranja, mamao=mamao, banana=banana, melancia=melancia, goiaba=goiaba, maca=maca, uva=uva)

def _z(c, **k): return {n.replace('_', '-'): (c, e) for n, e in k.items()}


ZONA = {**_z(A, alface=1.18, tomate=1.25, pepino=1.25, cenoura=1.22, beterraba=1.25, repolho_roxo=1.22), **_z(B, brocolis=1.2, couve=1.2, abobora=1.2, vagem=1.18, abobrinha=1.2, couve_flor=1.2), **_z(C, ovo_frito=1.28, ovo_cozido=1.22, frango=1.36, peixe=1.26, carne_moida=1.2, bife=1.34, tofu=1.28, grao_de_bico=1.18), **_z(D, arroz=1.16, arroz_integral=1.16, macarrao=1.14, batata=1.16, mandioca=1.16, batata_doce=1.18, cuscuz=1.18), **_z(F, feijao=1.2, feijao_preto=1.2, lentilha=1.2)}
