# Plantas em 3D para o livro das plantas: folha, pétala, caule, fruto e terra feitos por conta, e a luz de estúdio
import bpy, numpy as np, cv2, math, os, sys, time
from mathutils import Vector, Matrix, Quaternion
from scipy.spatial import Voronoi
from scipy.ndimage import distance_transform_edt, gaussian_filter
AQ = os.path.dirname(os.path.abspath(__file__)); PX = 700
rad = math.radians
def lin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16) for i in (0, 2, 4)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def rgba(h): return (*lin(h), 1)
def mix(a, b, k): return np.asarray(a) * (1 - k) + np.asarray(b) * k

def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ------------------------------------------------------------- contornos: base em (0,0), ponta em (0,1)
def perfil(w, larg, margem=None, base=0., n=400):
    """contorno simétrico a partir da meia-largura w(y); margem(t)->desvio para fora, t de 0 a 1"""
    y = np.linspace(0, 1, n); x = np.array([w(v) for v in y]) * larg; P = np.stack([x, y], 1)
    if margem is not None:
        d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; N = np.stack([d[:, 1], -d[:, 0]], 1); P = P + N * np.array([margem(v) for v in y])[:, None]
    E = P[::-1] * [-1, 1]; return np.concatenate([P, E])
def suaviza(P, k=6):
    """fecha e arredonda um polígono de poucos pontos (Catmull-Rom)"""
    P = np.asarray(P, float); n = len(P); R = []
    for i in range(n):
        a, b, c, d = P[i-1], P[i], P[(i+1) % n], P[(i+2) % n]
        for t in np.linspace(0, 1, 14, endpoint=False): R.append(.5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3))
    return np.array(R)

_im = {}
def imagem(nome, A, cor=True):
    A = np.asarray(A, np.float32); h, w = A.shape[:2]; im = bpy.data.images.new(nome, w, h, alpha=True, float_buffer=not cor); B = np.ones((h, w, 4), np.float32)
    if A.ndim == 2: B[..., :3] = A[..., None]
    else: B[..., :A.shape[2]] = A
    if not cor: im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(B.ravel()); im.pack(); return im

def veias(M, tipo, r, n=9, ang=48, arco=.35, rede=1., centro=None, pontas=None):
    """desenha as nervuras na máscara M (linha 0 = base). devolve mapa 0..1"""
    H, W = M.shape; V = np.zeros((H, W), np.float32); cx = r['cx']; s = r['s']; oy = r['oy']
    def tr(P, w0, w1, f=1.):
        P = np.asarray(P); m = len(P)
        for i in range(m-1):
            a = (int((cx + P[i][0]*s)*8), int((oy + P[i][1]*s)*8)); b = (int((cx + P[i+1][0]*s)*8), int((oy + P[i+1][1]*s)*8)); L = np.zeros_like(V) if 0 else V
            cv2.line(L, a, b, float(f), max(1, int(round(w0 + (w1-w0)*i/m))), cv2.LINE_AA, 3)
    k = s / 700; ys = np.arange(H); meia = np.array([(np.nonzero(M[y] > .5)[0].max() - cx) / s if (M[y] > .5).any() else 0 for y in ys])
    def larg(y): return meia[int(np.clip(oy + y*s, 0, H-1))]
    if tipo in ('pena', 'arco'):
        for i in range(n):
            y0 = .03 + .86 * (i + .5) / n
            for q in (-1, 1):
                a = rad(ang * (1 - .25 * i / n)); P = []; y1 = y0 + (.5 / n * .5 if q > 0 else 0)
                for t in np.linspace(0, 1, 60): R_ = t * 1.2; P.append((q * R_ * math.sin(a) * (1 - arco * .35 * t), y1 + R_ * math.cos(a) * (.62 + arco * 1.5 * t)))
                m = next((i for i, p in enumerate(P) if i > 2 and abs(p[0]) > larg(p[1]) * .92), len(P)); P = P[:m]; tr(P, 3.6*k, 1.*k, .72)
                for j in range(3, len(P)-1, 4):   # terciárias
                    for g in (-1, 1): b = a + g * .95; L_ = .055; tr([(P[j][0] + q*math.sin(b)*L_*u, P[j][1] + math.cos(b)*L_*u) for u in (0, .5, 1)], 1.*k, 1, .3)
        tr([(0, 0), (0, .5), (0, .965)], 8*k, 1.6*k)
    elif tipo == 'paralela':
        for f in np.linspace(-.92, .92, n): tr([(f * larg(y) , y) for y in np.linspace(.0, .97, 60)], 2.4*k, 1.4*k, .55)
        tr([(0, 0), (0, .97)], 9*k, 2*k)
    elif tipo == 'palma':
        c = np.array(centro or (0, 0))
        for px, py in pontas:
            d = np.array([px, py]) - c; tr([c + d*t for t in np.linspace(0, .95, 12)], 6.5*k, 1.6*k); L_ = np.linalg.norm(d); d /= L_ + 1e-9; o = np.array([-d[1], d[0]])
            for t in np.linspace(.18, .85, n):
                for q in (-1, 1): p = c + d * L_ * t; l = L_ * .42 * (1.1 - t); tr([p + (d*(.5+.45*u) + o*q*.85) * l * u for u in np.linspace(0, 1, 7)], 2.6*k, 1., .5)
    elif tipo == 'leque':
        rn = np.random.default_rng(3)
        for a in np.linspace(-1, 1, n):
            a = a * ang; g = rn.uniform(.35, .7); tr([(math.sin(rad(a*u**.6))*u, math.cos(rad(a*u**.6))*u) for u in np.linspace(.02, 1.1, 30)], 2*k, 1.4*k, .55)
    V = V.astype(np.float32)
    if rede:
        rn = np.random.default_rng(7); q = max(10, int(17*k)); gy, gx = np.mgrid[0:H:q, 0:W:q]; Pt = np.stack([gx.ravel(), gy.ravel()], 1) + rn.uniform(-.48, .48, (gx.size, 2)) * q; vo = Voronoi(Pt); R = np.zeros((H, W), np.float32)
        for a, b in vo.ridge_vertices:
            if a >= 0 and b >= 0:
                p, w_ = vo.vertices[a], vo.vertices[b]
                if abs(p).max() < 9999 and abs(w_).max() < 9999: cv2.line(R, (int(p[0]*8), int(p[1]*8)), (int(w_[0]*8), int(w_[1]*8)), .26*rede, 1, cv2.LINE_AA, 3)
        V = np.maximum(V, R)
    return V

def folha(contorno, tipo='pena', cor=('#1f5a22', '#4f9a35'), nerv='#a9cf7d', dobra=.25, curva=.5, onda=.0, nond=5, torce=0., brilho=.42, luz=.28, relevo=1., grade=34, furo=None, pinta=None, avesso=.35, nome='folha', **kv):
    """folha solta: base na origem, cresce em +Y, face para +Z"""
    C = np.asarray(contorno, float); x0, y0 = C.min(0) - .02; x1, y1 = C.max(0) + .02; s = PX / max(1., (y1-y0)); W, H = int((x1-x0)*s), int((y1-y0)*s); r = dict(cx=-x0*s, oy=-y0*s, s=s)
    M = np.zeros((H, W), np.uint8); cv2.fillPoly(M, [np.round((C - [x0, y0]) * s * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); M = M.astype(np.float32) / 255
    V = veias(M, tipo, r, **kv) if tipo else np.zeros((H, W), np.float32); rn = np.random.default_rng(abs(hash(nome)) % 999)
    ru = gaussian_filter(rn.normal(size=(H, W)), 26); ru = ru / (abs(ru).max() + 1e-6); fi = gaussian_filter(rn.normal(size=(H, W)), 2.2); fi /= abs(fi).max() + 1e-6
    dv = gaussian_filter(V, 7); dv /= dv.max() + 1e-6; bd = np.clip(distance_transform_edt(M > .5) / (.05*s), 0, 1); a, b = lin(cor[0]), lin(cor[1])
    K = np.clip(.42 + .38*ru + .16*fi + .35*dv, 0, 1)[..., None]; A = a*(1-K) + b*K; A = A * (.78 + .22*bd[..., None]); q = np.clip(V, 0, 1)[..., None] * .55; A = A*(1-q) + lin(nerv)*q
    yy = (np.arange(H) - r['oy'])[:, None] / s; xx = (np.arange(W) - r['cx'])[None] / s
    if pinta: A, M = pinta(A, M, np.broadcast_to(xx, M.shape), np.broadcast_to(yy, M.shape), V, bd, rn)
    A = np.clip(A, 0, 1); srgb = np.where(A <= .0031308, A*12.92, 1.055*np.power(np.maximum(A, 1e-9), 1/2.4) - .055); T = np.dstack([srgb, M]); alt = gaussian_filter(-V*.9, 1.2) + .35*(1 - np.exp(-3*(1-gaussian_filter(V, 5)))) + .05*fi
    im = imagem(nome, T); hm = imagem(nome + '-h', np.clip(alt*.5 + .5, 0, 1), False)
    n = grade; X = np.linspace(x0, x1, n); Y = np.linspace(y0, y1, n); me = bpy.data.meshes.new(nome); vs = []; larg = max(abs(x0), x1); ph = rn.uniform(0, 6)
    for y in Y:
        th = curva * max(0, y); R_ = curva if abs(curva) > 1e-4 else 1e-4; cy, cz = (math.sin(R_*y)/R_, -(1-math.cos(R_*y))/R_)
        for x in X:
            u = abs(x)/larg; z = dobra*abs(x)*(1 - .35*u) + onda*math.sin(y*nond*6.28 + ph + (0 if x > 0 else 1.7))*u**1.6; tw = torce*y; X_, Z_ = x*math.cos(tw) - z*math.sin(tw), x*math.sin(tw) + z*math.cos(tw)
            vs.append((X_, cy + Z_*math.sin(th), cz + Z_*math.cos(th)))
    fs = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(n-1) for i in range(n-1)]; me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    U = np.array([[(i % n)/(n-1), (i//n)/(n-1)] for f in fs for i in f], np.float32); uv.data.foreach_set('uv', U.ravel()); me.shade_smooth()
    ma = bpy.data.materials.new(nome); ma.use_nodes = True; N = ma.node_tree.nodes; L = ma.node_tree.links; P = N['Principled BSDF']; out = N['Material Output']
    ti = N.new('ShaderNodeTexImage'); ti.image = im; ti.interpolation = 'Cubic'; th = N.new('ShaderNodeTexImage'); th.image = hm; bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .55*relevo; bu.inputs['Distance'].default_value = .012*relevo; L.new(th.outputs[0], bu.inputs['Height'])
    ge = N.new('ShaderNodeNewGeometry'); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = rgba('#b9cf9a'); L.new(ti.outputs[0], mx.inputs[6]); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = avesso; L.new(ge.outputs['Backfacing'], mm.inputs[0]); L.new(mm.outputs[0], mx.inputs[0])
    L.new(mx.outputs[2], P.inputs['Base Color']); L.new(bu.outputs[0], P.inputs['Normal']); P.inputs['Roughness'].default_value = brilho; P.inputs['Specular IOR Level'].default_value = .45
    tl = N.new('ShaderNodeBsdfTranslucent'); hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.25; hs.inputs['Value'].default_value = 1.9; L.new(ti.outputs[0], hs.inputs['Color']); L.new(hs.outputs[0], tl.inputs[0]); m1 = N.new('ShaderNodeMixShader'); m1.inputs[0].default_value = luz; L.new(P.outputs[0], m1.inputs[1]); L.new(tl.outputs[0], m1.inputs[2])
    tr = N.new('ShaderNodeBsdfTransparent'); m2 = N.new('ShaderNodeMixShader'); L.new(ti.outputs[1], m2.inputs[0]); L.new(tr.outputs[0], m2.inputs[1]); L.new(m1.outputs[0], m2.inputs[2]); L.new(m2.outputs[0], out.inputs['Surface']); me.materials.append(ma)
    o = bpy.data.objects.new(nome, me); return o

def poe(o, p=(0, 0, 0), d=(0, 0, 1), n=(0, -1, 0), e=1., esp=1):
    """põe uma cópia: +Y da peça aponta para d, +Z (a face) para n"""
    d = Vector(d).normalized(); n = Vector(n); x = d.cross(n)
    if x.length < 1e-5: x = d.orthogonal()
    x.normalize(); z = x.cross(d).normalized(); M = Matrix((x*esp, d, z)).transposed().to_4x4(); M.translation = Vector(p); c = bpy.data.objects.new(o.name, o.data); c.matrix_world = M @ Matrix.Scale(e, 4); bpy.context.scene.collection.objects.link(c); return c

def materia(cor, cor2=None, rug=.5, esc=8., relevo=.0, esc2=None, sss=0., estica=None, nome='m', brilho=.4, transl=0.):
    ma = bpy.data.materials.new(nome); ma.use_nodes = True; N = ma.node_tree.nodes; L = ma.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = rug; P.inputs['Specular IOR Level'].default_value = brilho
    co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = estica or (1, 1, 1); L.new(co.outputs['Object'], mp.inputs[0]); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = esc; no.inputs['Detail'].default_value = 7; L.new(mp.outputs[0], no.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = rgba(cor); cr.color_ramp.elements[1].color = rgba(cor2 or cor); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .68; L.new(no.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], P.inputs['Base Color'])
    if relevo: n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = esc2 or esc*3; n2.inputs['Detail'].default_value = 8; L.new(mp.outputs[0], n2.inputs['Vector']); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = min(1, relevo); bu.inputs['Distance'].default_value = .02*max(1, relevo); L.new(n2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], P.inputs['Normal'])
    if sss: P.inputs['Subsurface Weight'].default_value = sss; P.inputs['Subsurface Radius'].default_value = (.08, .05, .03); P.inputs['Subsurface Scale'].default_value = .6
    return ma

def tubo(P, r, ma, nome='tubo', suave=1, lados=5):
    """caule ou raiz: pontos e raio (número ou lista)"""
    cu = bpy.data.curves.new(nome, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = lados; cu.use_fill_caps = True; cu.resolution_u = 10; P = [Vector(p) for p in P]; R = [r]*len(P) if np.isscalar(r) else r
    s = cu.splines.new('NURBS' if suave else 'POLY'); s.points.add(len(P)-1)
    for q, p, a in zip(s.points, P, R): q.co = (*p, 1); q.radius = a
    if suave: s.order_u = 3; s.use_endpoint_u = True
    cu.materials.append(ma); o = bpy.data.objects.new(nome, cu); bpy.context.scene.collection.objects.link(o); return o

def solido(f, ma, nu=64, nv=40, nome='solido', liso=1, sub=0):
    """superfície fechada: f(u em volta 0..2pi, v de 0 a 1) -> ponto"""
    vs = [f(2*math.pi*i/nu, j/(nv-1)) for j in range(nv) for i in range(nu)]; fs = [(j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+(i+1) % nu, (j+1)*nu+i) for j in range(nv-1) for i in range(nu)]; me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); me.validate(); me.materials.append(ma)
    if liso: me.shade_smooth()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    return o
def bola(p, r, ma, e=(1, 1, 1), nome='bola', q=None, seg=28):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, radius=1, location=p); o = bpy.context.object; o.scale = [r*k for k in e]; o.data.materials.append(ma); o.data.shade_smooth()
    if q: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
    return o

def sim(P):
    P = [tuple(p) for p in P]; return P + [(-x, y) for x, y in reversed(P) if abs(x) > 1e-6]
# ---------------------------------------------- peças prontas
VERDE = ('#1d5a24', '#58a03a')
def FORMA(n):
    return {'linear': lambda: perfil(lambda y: min(1, (1-y)*2.2)**.8 * min(1, .55+y*4), .038), 'lanceolada': lambda: perfil(lambda y: (y**.62*(1-y)**.95)/.47, .115), 'eliptica': lambda: perfil(lambda y: math.sin(math.pi*y)**.82, .235), 'ovada': lambda: perfil(lambda y: (y**.42*(1-y)**.85)/.545, .30), 'obovada': lambda: perfil(lambda y: ((1-y)**.42*y**.85)/.545, .29),
      'cordada': lambda: suaviza(sim([(0, .13), (.1, .015), (.25, .0), (.38, .13), (.40, .34), (.30, .58), (.14, .83), (.03, .975), (0, 1)])), 'sagitada': lambda: suaviza(sim([(0, .3), (.07, .2), (.17, .03), (.24, -.03), (.255, .06), (.215, .3), (.19, .5), (.12, .75), (.03, .96), (0, 1)])), 'orbicular': lambda: suaviza([(.42*math.sin(a), .42-.42*math.cos(a)) for a in np.linspace(0, 2*math.pi, 20, endpoint=False)]),
      'reniforme': lambda: suaviza(sim([(0, .27), (.08, .1), (.24, .0), (.44, .08), (.54, .32), (.45, .57), (.24, .72), (0, .76)])), 'espatulada': lambda: perfil(lambda y: .16+.84*max(0, min(1, (y-.28)/.42))**1.3 if y < .74 else math.sqrt(max(0, 1-((y-.74)/.26)**2)), .17)}[n]()
def dentes(tipo, f=13, a=.016):
    def g(t):
        k = min(1, t*7, (1-t)*7); u = t*f % 1
        return k*{'serra': a*(1-u)*1.5*(1 if u > .12 else u/.12), 'dente': a*(1-abs(2*u-1))*1.25, 'crena': a*abs(math.sin(math.pi*t*f))**.55, 'onda': a*1.2*math.sin(2*math.pi*t*f/2.2), 'lobo': 5.4*a*math.sin(2*math.pi*(t*f/3.1)-.7)}[tipo]
    return g
def talo(cor='#4c8a35', cor2='#7fb555', **k): return materia(cor, cor2, rug=.5, esc=14, nome='talo', **k)
def planta_ramo(P, r, ma=None): return tubo(P, r, ma or talo())

from mathutils import noise
def terra(larg=1.1, h=.6, frente=.05, fundo=.42, topo=0., cor=('#4a2f1c','#8a6341'), pedras=26, sem=1, nivel=lambda x: 0.):
    nx, nz = 90, 50; vs = []; fs = []; rn = np.random.default_rng(sem)
    def anel(x, z, y): q = noise.fractal(Vector((x*7, z*7, 3+sem)), 1, 2, 5); return y - .02*q
    for j in range(nz+1):
        for i in range(nx+1):
            x = -larg/2 + larg*i/nx; z = topo + nivel(x) - h*j/nz; e = max(0, abs(x)/(larg/2) - .9)*10; b = max(0, j/nz - .86)*7; vs.append((x*(1-.03*b*b), anel(x, z, frente + .10*e*e + .10*b*b), z + .012*noise.fractal(Vector((x*9, 0, sem)), 1, 2, 4)*(j == 0)))
    for j in range(nz):
        for i in range(nx): a = j*(nx+1)+i; fs.append((a, a+1, a+nx+2, a+nx+1))
    m = len(vs)
    for j in range(13):
        for i in range(nx+1): x = -larg/2 + larg*i/nx; y = frente + (fundo-frente)*j/12; vs.append((x, y if j else vs[i][1], (topo + nivel(x) + .03*noise.fractal(Vector((x*6, y*6, sem)), 1, 2, 5)) if j else vs[i][2]))
    for j in range(12):
        for i in range(nx): a = m+j*(nx+1)+i; fs.append((a, a+nx+1, a+nx+2, a+1))
    me = bpy.data.meshes.new('terra'); me.from_pydata(vs, [], fs); me.shade_smooth(); ma = materia(*cor, rug=.95, esc=9, relevo=2.2, esc2=30, brilho=.15, nome='terra'); ma.use_backface_culling = False; me.materials.append(ma); o = bpy.data.objects.new('terra', me); bpy.context.scene.collection.objects.link(o); pd = materia('#8d8377', '#c9bda9', rug=.8, esc=6, relevo=.6, nome='pedra')
    for _ in range(pedras): x, z = rn.uniform(-.46, .46)*larg, rn.uniform(.08, .9); r = rn.uniform(.006, .02); bola((x, frente, topo + nivel(x) - z*h), r, pd, (1.3, .8, .9), seg=10)
    return o
def raizes(p, n, comp, abre, r, ma, cai=1., ram=0, sem=1, y=.02):
    rn = np.random.default_rng(sem)
    for i in range(n):
        a = (i/(max(1, n-1)) - .5)*2*abre + rn.uniform(-.12, .12); L = comp*rn.uniform(.75, 1.05); P = [Vector(p)]; d = a
        for j in range(8): d += rn.uniform(-.22, .22) - d*.12*cai; P.append(P[-1] + Vector((math.sin(d), 0, -math.cos(d)))*L/8 + Vector((0, rn.uniform(-.008, .008), 0)))
        for q in P: q.y = y + rn.uniform(-.012, .006)
        tubo(P, [r*(1-.85*k/8) for k in range(9)], ma, lados=3)
        for k in range(ram): j = rn.integers(2, 7); s_ = rn.choice([-1, 1]); q = P[j]; l = comp*.2*rn.uniform(.5, 1.1); e = d + s_*rn.uniform(.6, 1.2); tubo([q, q + Vector((math.sin(e), 0, -math.cos(e)))*l*.5, q + Vector((math.sin(e*.8), 0, -math.cos(e*.8)))*l], [r*.4, r*.3, r*.1], ma, lados=2)
def flor(c, ax, e, pet, n=5, abre=1.15, miolo=None, gira=0., base=None):
    c = Vector(c); ax = Vector(ax).normalized(); u = ax.orthogonal().normalized(); v = ax.cross(u)
    for i in range(n): a = gira + i*2*math.pi/n; d = u*math.cos(a) + v*math.sin(a); poe(pet, c, d*math.sin(abre) + ax*math.cos(abre), ax*math.sin(abre) - d*math.cos(abre), e)
    if base: bola(c - ax*e*.08, e*.13, base, seg=12)
    if miolo:
        for i in range(12): a = i*2.4; r = e*.16*math.sqrt(i/12); bola(c + ax*e*(.2 - .06*(i/12)) + (u*math.cos(a) + v*math.sin(a))*r, e*.055, miolo, seg=8)
def petala(cor, forma='obovada', nerv=None, larg=None, **k):
    return folha(FORMA(forma) if isinstance(forma, str) else forma, 'leque', cor=cor, nerv=nerv or cor[0], n=25, ang=26, rede=0, **{**dict(dobra=.1, curva=.45, onda=.03, nond=1.6, brilho=.6, luz=.4, relevo=.6, avesso=.12, grade=20, nome='petala'), **k})
def placa(P, ma, y=0., esp=.004, chanfro=.004, c=(0, 0), e=1., furos=()):
    """chapa recortada no plano xz, virada para a câmera"""
    cu = bpy.data.curves.new('placa', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = esp; cu.bevel_depth = chanfro; cu.bevel_resolution = 2
    for F in (P, *furos): s = cu.splines.new('POLY'); s.points.add(len(F)-1); s.use_cyclic_u = True; [setattr(q, 'co', (p[0]*e, p[1]*e, 0, 1)) for q, p in zip(s.points, F)]
    cu.materials.append(ma); o = bpy.data.objects.new('placa', cu); o.rotation_euler = (math.pi/2, 0, 0); o.location = (c[0], y, c[1]); bpy.context.scene.collection.objects.link(o); return o
def torno(R, ma, meia=0, **k):
    """sólido de revolução em z: R = lista de (raio, z). meia=1 deixa só a metade de trás"""
    from scipy.interpolate import PchipInterpolator as PI; R = np.array(R); s = np.linspace(0, 1, len(R)); fr, fz = PI(s, R[:, 0]), PI(s, R[:, 1])
    return solido((lambda u, v: (float(fr(v))*math.cos(u*.5), abs(float(fr(v))*math.sin(u*.5)), float(fz(v)))) if meia else (lambda u, v: (float(fr(v))*math.cos(u), float(fr(v))*math.sin(u), float(fz(v)))), ma, **k)
def mola(p, d, r, voltas, comp, ma, esp=.004, lado=(0, 0, 1)):
    p = Vector(p); d = Vector(d).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); v = d.cross(u); N = int(voltas*14); tubo([p + d*comp*i/N + (u*math.cos(i*.449) + v*math.sin(i*.449))*r*min(1, i/8)*(1-.5*i/N) for i in range(N+1)], esp, ma, lados=3)

def estudio(larg=640, alt=640, amostras=48, centro=(0, 0, .5), tam=1.3, olho=(0, -6, .25), chave=1., fundo=None, orto=1, sombra=None):
    """câmera de frente (olhando para +Y), luz grande de cima e da esquerda, fundo transparente"""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = amostras; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 8; cy.transparent_max_bounces = 40; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
    sc.render.resolution_x = larg; sc.render.resolution_y = alt; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.86, .93, 1, 1); bg.inputs[1].default_value = .55
    def area(p, alvo, t, e, c):
        l = bpy.data.lights.new('l', 'AREA'); l.size = t; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    C = Vector(centro); area(C + Vector((-3*tam, -3.2*tam, 4*tam)), C, 2.2*tam, 300*tam*tam*chave, (1, .955, .88)); area(C + Vector((4*tam, -2.5*tam, 1*tam)), C, 4*tam, 55*tam*tam*chave, (.85, .93, 1)); area(C + Vector((1.5*tam, 4*tam, 3*tam)), C, 2.5*tam, 130*tam*tam*chave, (1, .98, .9))
    ca = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', ca); sc.collection.objects.link(o); sc.camera = o; o.location = C + Vector(olho) * (tam if not orto else 1)
    o.rotation_euler = (C - o.location).to_track_quat('-Z', 'Y').to_euler()
    if orto: ca.type = 'ORTHO'; ca.ortho_scale = tam
    else: ca.lens = 85
    if sombra is not None:
        bpy.ops.mesh.primitive_plane_add(size=40*tam, location=(0, 0, sombra)); bpy.context.object.is_shadow_catcher = True
ANC = {}
def marca(nome, *p): ANC.setdefault(nome, []).append([round(float(v), 4) for v in p])
def faz(nome):
    t = time.time(); sc = bpy.context.scene; sc.render.filepath = f'{AQ}/cru/{nome}.png'; so = os.dup(1); nu = os.open(os.devnull, os.O_WRONLY); os.dup2(nu, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(so, 1); os.close(nu); os.close(so)
    print(nome, f'{time.time()-t:.1f}s', flush=True)
