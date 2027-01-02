"""O mesmo milho, três vezes: espiga, lata e salgadinho. Uso em roda.py."""
import os, sys, time
import base, comidas
from base import *
import mathutils

def grao(nome, mt, k, dente=.0):
    def fn(p):
        q = Vector((math.copysign(abs(p.x) ** .72, p.x) * .36, math.copysign(abs(p.y) ** .66, p.y) * .41, math.copysign(abs(p.z) ** .8, p.z) * .52))
        if p.z > 0: q.z -= dente * math.exp(-((p.x / .45) ** 2 + (p.y / .55) ** 2))
        if p.z < 0: q.x *= 1 + .35 * p.z; q.y *= 1 + .35 * p.z
        return q * (1 + .05 * ru(p, 1.3, k))
    return esfera(nome, mt, 3, fn)
def espiga():
    mt = mat('gr', (.83, .50, .045), .30, .45, (1, .6, .15), .28, varia=.10, tom=(.90, .60, .09), verniz=.35); ms = [grao(f'gr{k}', mt, k, .05) for k in range(5)]
    L = 15.2; ax = math.radians(38); D1 = Vector((math.cos(ax), math.sin(ax), 0)); S = Vector((-math.sin(ax), math.cos(ax), 0)); Z = Vector((0, 0, 1)); o0 = Vector((-1.0, -.7, 2.35)) - D1 * L * .5
    perf = lambda t: 2.12 * (1 - .18 * t - .62 * max(0, (t - .72) / .28) ** 2.2) * min(1, .86 + t * 2)
    nr = 16; n = 40
    for i in range(n):
        t = (i + .5) / n; c = o0 + D1 * L * t
        for j in range(nr):
            a = 2 * math.pi * (j + .05 * math.sin(i * .5)) / nr + .03 * ru((i * .3, j, 0), 1)
            if math.sin(a) < -.45: continue
            r = perf(t); N = S * math.cos(a) + Z * math.sin(a); e = 2 * math.pi * r / nr / .80; p = c + N * (r - .30)
            X = D1; Y = N.cross(X).normalized(); M = mathutils.Matrix((X, Y, N)).transposed().to_euler()
            objeto(ms[R.randrange(5)], p, tuple(M), (L / n / .70 * R.uniform(.96, 1.04), e * R.uniform(.96, 1.03), .85 * R.uniform(.95, 1.05)))
    sab = mat('sb', (.60, .42, .16), .7); v, f = torno([(.001, 0), (1.9, 0), (1.9, L * .6), (1.2, L * .9), (.001, L)], 40); o = objeto(malha('sb', v, f, sab), o0, (0, 0, 0)); o.rotation_euler = D1.to_track_quat('Z', 'Y').to_euler(); o.scale = (.8, .8, .98)
    # palha: folhas que saem da base e se abrem
    for k, (lado, abre, comp, alt) in enumerate(((1, .55, 10.5, .5), (-1, .60, 10.0, .4), (1, .20, 12.0, .25), (-1, .24, 11.4, .2))):
        pl = mat(f'pl{k}', (.34, .47, .10), .5, .35, (.6, .9, .2), .2, ruido=((.56, .62, .24), 1.4, .8), relevo=.25, relevo_esc=6); v = []; f = []; a = 46; b = 13
        for i in range(a):
            t = i / (a - 1); cur = abre * t ** 1.25 * 1.25; d = (D1 * math.cos(cur) + S * lado * math.sin(cur)).normalized()
            c = o0 - D1 * .9 + (D1 * math.cos(cur * .5) + S * lado * math.sin(cur * .5)) * comp * t + S * lado * (1.0 * min(1, t * 6)) + Z * (-1.5 + alt + 1.1 * math.sin(math.pi * min(1, t * 1.1)) - .6 * t); q = d.cross(Z).normalized(); w = 1.75 * math.sin(math.pi * min(1, (t * .93 + .07)) ** .62) ** .8 + .03
            for j in range(b): u = j / (b - 1) * 2 - 1; v.append(tuple(c + q * u * w + Z * (.55 * u * u * (1 - .5 * t) + .035 * math.cos(u * 26) + .10 * math.sin(t * 9 + k) * u)))
        for i in range(a - 1):
            for j in range(b - 1): z = i * b + j; f.append((z, z + 1, z + b + 1, z + b))
        o = objeto(malha(f'pl{k}', v, f, pl)); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .07
    tl = mat('tl', (.42, .50, .16), .6, relevo=.3); v, f = torno([(.001, 0), (.95, 0), (1.15, 1.6), (.001, 1.8)], 30); o = objeto(malha('tl', v, f, tl), o0 - D1 * 1.9 + Z * (-.5)); o.rotation_euler = D1.to_track_quat('Z', 'Y').to_euler()
def lata():
    mt = mat('gl', (.86, .56, .06), .22, .5, (1, .6, .15), .28, varia=.08, tom=(.90, .64, .11), verniz=.7); ms = [grao(f'gl{k}', mt, k, .10) for k in range(6)]
    me = bpy.data.materials.new('me'); me.use_nodes = True; b = me.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.66, .67, .69, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .27
    ro = mat('ro', (.012, .125, .055), .62, spec=.25); pai = bpy.data.objects.new('pai', None); liga(pai); filhos = []
    def g(o): o.parent = pai; filhos.append(o); return o
    r = 4.3; h = 9.6
    P = [(.001, .1), (r - .25, .1), (r, 0), (r + .07, .12), (r, .3)]; z = .3
    for k in range(3): P += [(r, z + .12), (r, z + .2)]; z += .2
    Q = [(r, 1.0), (r, 1.01)] + [(r, 8.4)]
    for k in range(6): a = 8.4 + k * .13; Q += [(r - .05 * (k % 2), a)]
    Q += [(r, 9.3), (r + .12, 9.38), (r + .14, 9.52), (r + .05, 9.6), (r - .06, 9.55), (r - .1, 9.3), (r - .12, 1.0)]
    v, f = torno(P + Q, 180); g(objeto(malha('corpo', v, f, me)))
    v, f = torno([(r + .035, 1.15), (r + .035, 8.25)], 180); g(objeto(malha('rot', v, f, ro)))
    am = mat('am', (.86, .50, .02), .6, spec=.25); v, f = torno([(r + .05, 2.2), (r + .05, 2.9)], 180); g(objeto(malha('fx1', v, f, am))); v, f = torno([(r + .05, 7.0), (r + .05, 7.5)], 180); g(objeto(malha('fx2', v, f, am)))
    mo = Monte(.1, False); mo.H += 8.75
    for k in range(520):
        x, y = disco(0, 0, r - .5, r - .5, 0, .5); a = R.random() * 6.28; zz = mo.cai(x, y, .40, .38, a, .36, .5)
        if zz > 9.95: continue
        g(objeto(ms[k % 6], (x, y, zz), (R.uniform(-1.3, 1.3), R.uniform(-1.3, 1.3), a), R.uniform(.88, 1.04)))
    v, f = torno([(.001, 8.2), (r - .1, 8.2)], 60); g(objeto(malha('agua', v, f, mat('ag', (.62, .36, .05), .08, .3))))
    pai.scale = (.97, .97, .97)
    pai.rotation_euler = mathutils.Quaternion(Vector((1, 1, 0)).normalized(), math.radians(36)).to_euler(); pai.location = (-2.9, 2.9, 1.9)
def salgadinho():
    mt = mat('sg', (.84, .37, .035), .78, .25, (1, .5, .15), .2, varia=.10, tom=(.88, .46, .06), ruido=((.93, .58, .12), 1.1, .6), relevo=1., relevo_esc=3.2)
    def puff(k):
        cv = R.uniform(.5, 1.5); c = R.uniform(2.1, 3.1); n = 34; m = 26; v = []; f = []; s = k * 3.3
        for i in range(n):
            t = i / (n - 1); a = (t - .5) * cv; rr = c / cv; x = rr * math.sin(a); y = rr * (math.cos(a) - 1) + .2; r = .74 * (1 - abs(2 * t - 1) ** 5) ** .42 * (1 + .10 * ru((t * 4, s, 0), 1.3)) + .01; dx, dy = math.cos(a), -math.sin(a)
            for j in range(m):
                q = 2 * math.pi * j / m; w = r * (1 + .17 * ru((x * 1.5, math.cos(q) * 1.2, math.sin(q) * 1.2), 1.4, s) + .07 * ru((x * 4, math.cos(q) * 3, math.sin(q) * 3), 1.6, s)); v.append((x - dy * w * math.cos(q), y + dx * w * math.cos(q), w * math.sin(q)))
        for i in range(n - 1):
            for j in range(m): a = i * m + j; b = i * m + (j + 1) % m; f.append((a, b, b + m, a + m))
        return malha(f'pf{k}', v, f, mt)
    ms = [puff(k) for k in range(11)]; mo = Monte(.1, False)
    for k in range(46):
        x, y = disco(-.4, .3, 5.3, 4.7, .5, .62); a = R.random() * 6.28; z = mo.cai(x, y, 1.45, .74, a, .66, .62); objeto(ms[k % 11], (x, y, z), (R.uniform(-.35, .35), R.uniform(-.25, .25), a), R.uniform(.86, 1.08))
    pq = [esfera(f'pq{k}', mt, 2, lambda p, k=k: p * .16 * (1 + .4 * ru(p, 1.6, k))) for k in range(4)]
    for k in range(40): a = R.random() * 6.28; d = R.uniform(4.5, 7.1); objeto(pq[k % 4], (d * math.cos(a) - .4, d * math.sin(a) * .9 + .3, .1), (a, a, a), R.uniform(.4, 1.1))
TUDO = {'espiga': espiga, 'lata': lata, 'salgadinho': salgadinho}
if __name__ == '__main__':
    px = int(sys.argv[1]); am = int(sys.argv[2]); d = sys.argv[3]; os.makedirs(d, exist_ok=True); base.QUADRO = 19.5
    for nome in sys.argv[4:]:
        t = time.time(); s = cena(px, am); s.camera.data.ortho_scale = 19.5; base.semente(sum(map(ord, nome))); globals()['R'] = base.R; comidas.R = base.R
        TUDO[nome](); bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True; grava(s, f'{d}/{nome}.png'); print(nome, f'{time.time() - t:.0f}s', flush=True)
