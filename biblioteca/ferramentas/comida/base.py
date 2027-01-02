"""Comidas em 3D para o livro Alimentação: prato visto de cima, cada alimento em camada própria (fundo transparente, com sombra).
Uma unidade do Blender = 1 cm. Câmera ortográfica de 30 cm."""
import bpy, math, sys, time, random
import numpy as np
from mathutils import Vector, Euler, noise

QUADRO = 28.0      # lado do quadro, em cm
R = random.Random(7); RN = np.random.default_rng(7)


def semente(s):
    global R, RN
    R = random.Random(s); RN = np.random.default_rng(s)


# ------------------------------------------------------------------ cena
def altura_prato(r):
    """altura da superfície de cima do prato a r cm do centro"""
    if r < 9.4: return .0
    t = min(1, (r - 9.4) / 3.3); return 1.25 * (t * t * (3 - 2 * t))


def cena(px=1300, amostras=160, sombra=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = amostras; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 8; c.transparent_max_bounces = 12; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = px; s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = -.38
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; n = w.node_tree.nodes; n['Background'].inputs[0].default_value = (.93, .95, 1, 1); n['Background'].inputs[1].default_value = .62
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = QUADRO; cam.clip_end = 400; co = bpy.data.objects.new('cam', cam); co.location = (0, 0, 120); s.collection.objects.link(co); s.camera = co
    def luz(pos, e, tam, cor):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = tam; l.color = cor; o = bpy.data.objects.new('l', l); o.location = pos; o.rotation_euler = (Vector((0, 0, 0)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    luz((-30, 29, 54), 76000, 24, (1, .96, .89)); luz((40, -20, 50), 9000, 40, (.88, .94, 1))
    return s


def liga(o):
    bpy.context.scene.collection.objects.link(o); return o


def malha(nome, v, f, mat=None, liso=True, uv=None):
    m = bpy.data.meshes.new(nome); m.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); m.update()
    if liso: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    if uv is not None:
        l = m.uv_layers.new(name='uv'); idx = np.zeros(len(m.loops), dtype=int); m.loops.foreach_get('vertex_index', idx); l.data.foreach_set('uv', np.asarray(uv)[idx].ravel().astype(float))
    if mat: m.materials.append(mat)
    return m


def objeto(m, pos=(0, 0, 0), rot=(0, 0, 0), esc=(1, 1, 1)):
    o = bpy.data.objects.new(m.name, m); o.location = pos; o.rotation_euler = rot; o.scale = esc if hasattr(esc, '__len__') else (esc,) * 3; return liga(o)


def torno(perfil, n=160):
    """sólido de revolução a partir de [(r, z)]"""
    v = []; f = []; k = len(perfil)
    for i in range(n):
        a = 2 * math.pi * i / n
        for r, z in perfil: v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n):
        for j in range(k - 1): a = i * k + j; b = ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    return v, f


def prato(mat, sombra=False, raio=13.5, esc=1.0):
    P = [(0.001, 0)] + [(r, altura_prato(r)) for r in np.linspace(.6, 12.6, 60)] + [(12.74, 1.28), (12.84, 1.21), (12.79, 1.05), (11.9, .7), (8.7, -.55), (7.1, -.75), (0.001, -.75)]
    v, f = torno([(r * esc, z * esc) for r, z in P]); o = objeto(malha('prato', v, f, mat))
    if sombra: o.is_shadow_catcher = True
    return o


# ------------------------------------------------------------------ materiais
def mat(nome, cor, rug=.5, sss=0., raio=(1, .5, .25), escala=.4, spec=.5, verniz=0., varia=.0, ruido=None, relevo=0., relevo_esc=6., borda=None, trans=0., tom=None, ior=1.45):
    """cor base; varia: diferença de claro/escuro entre peças; ruido=(cor2, escala, força); borda=(cor, força) doura as quinas; tom: outra cor sorteada por peça"""
    m = bpy.data.materials.new(nome); m.use_nodes = True; t = m.node_tree; N = t.nodes; K = t.links; b = N['Principled BSDF']
    def I(n): return b.inputs[n]
    I('Roughness').default_value = rug; I('IOR').default_value = ior; I('Specular IOR Level').default_value = spec
    if sss: I('Subsurface Weight').default_value = sss; I('Subsurface Radius').default_value = raio; I('Subsurface Scale').default_value = escala
    if verniz: I('Coat Weight').default_value = verniz; I('Coat Roughness').default_value = .08
    if trans: I('Transmission Weight').default_value = trans
    rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*cor, 1); sai = rgb.outputs[0]
    def mistura(fac, a, c2, modo='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = modo; K.new(fac, x.inputs['Factor']) if not isinstance(fac, float) else setattr(x.inputs['Factor'], 'default_value', fac)
        K.new(a, x.inputs['A'])
        if isinstance(c2, tuple): x.inputs['B'].default_value = (*c2, 1)
        else: K.new(c2, x.inputs['B'])
        return x.outputs['Result']
    info = N.new('ShaderNodeObjectInfo'); co = N.new('ShaderNodeTexCoord')
    if tom: sai = mistura(info.outputs['Random'], sai, tom)
    if ruido:
        c2, e, fo = ruido; z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = e; z.inputs['Detail'].default_value = 6; K.new(co.outputs['Object'], z.inputs['Vector']); rp = N.new('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = .42; rp.inputs['From Max'].default_value = .66; rp.inputs['To Max'].default_value = fo; K.new(z.outputs['Fac'], rp.inputs['Value']); sai = mistura(rp.outputs['Result'], sai, c2)
    if borda:
        c3, fo = borda; g = N.new('ShaderNodeNewGeometry'); rp = N.new('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = .5; rp.inputs['From Max'].default_value = .62; rp.inputs['To Max'].default_value = fo; K.new(g.outputs['Pointiness'], rp.inputs['Value']); sai = mistura(rp.outputs['Result'], sai, c3)
    if varia:
        h = N.new('ShaderNodeHueSaturation'); rp = N.new('ShaderNodeMapRange'); rp.inputs['To Min'].default_value = 1 - varia; rp.inputs['To Max'].default_value = 1 + varia; K.new(info.outputs['Random'], rp.inputs['Value']); K.new(rp.outputs['Result'], h.inputs['Value']); K.new(sai, h.inputs['Color']); sai = h.outputs['Color']
    K.new(sai, I('Base Color'))
    if relevo:
        z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = relevo_esc; z.inputs['Detail'].default_value = 8; K.new(co.outputs['Object'], z.inputs['Vector']); q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = min(1, relevo); q.inputs['Distance'].default_value = .12; K.new(z.outputs['Fac'], q.inputs['Height']); K.new(q.outputs['Normal'], I('Normal'))
    return m


def mat_img(nome, img, rug=.35, sss=.3, escala=.3, alt=None, forca=.5, raio=(1, .4, .2), verniz=0., spec=.5, alfa=False):
    """material com a cor pintada numa imagem numpy (h, w, 3 ou 4), em valores lineares"""
    def im(a, n, cor=True):
        h, w = a.shape[:2]; i = bpy.data.images.new(n, w, h, alpha=True, float_buffer=True); i.colorspace_settings.name = 'Linear Rec.709' if cor else 'Non-Color'
        q = np.ones((h, w, 4), dtype=np.float32); q[..., :a.shape[2] if a.ndim == 3 else 1] = a if a.ndim == 3 else a[..., None]
        if a.ndim == 2: q[..., 1] = q[..., 2] = a
        i.pixels.foreach_set(q[::-1].ravel()); i.update(); return i
    m = bpy.data.materials.new(nome); m.use_nodes = True; t = m.node_tree; N = t.nodes; K = t.links; b = N['Principled BSDF']
    x = N.new('ShaderNodeTexImage'); x.image = im(img, nome); x.extension = 'EXTEND'; K.new(x.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug; b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = raio; b.inputs['Subsurface Scale'].default_value = escala; b.inputs['Specular IOR Level'].default_value = spec
    if verniz: b.inputs['Coat Weight'].default_value = verniz; b.inputs['Coat Roughness'].default_value = .06
    if alfa: K.new(x.outputs['Alpha'], b.inputs['Alpha'])
    if alt is not None:
        y = N.new('ShaderNodeTexImage'); y.image = im(alt, nome + 'a', False); y.extension = 'EXTEND'; q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = forca; q.inputs['Distance'].default_value = .18; K.new(y.outputs['Color'], q.inputs['Height']); K.new(q.outputs['Normal'], b.inputs['Normal'])
    return m


# ------------------------------------------------------------------ formas
def esfera(nome, mt, sub=3, fn=None):
    """icosfera de raio 1, com os pontos passados por fn"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; m = o.data; bpy.data.objects.remove(o); m.name = nome
    if fn:
        for v in m.vertices: v.co = fn(Vector(v.co))
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.update(); m.materials.append(mt); return m


def ru(p, e=1., s=0):
    """ruído suave entre -1 e 1"""
    return noise.noise(Vector((p[0] * e + s * 7.13, p[1] * e - s * 3.7, p[2] * e + s * 1.9)))


class Monte:
    """mapa de altura: cada peça cai em cima das que já estão ali"""
    def __init__(s, passo=.12, base=True):
        s.p = passo; s.n = int(QUADRO / passo); x = (np.arange(s.n) + .5) * passo - QUADRO / 2; s.X, s.Y = np.meshgrid(x, x, indexing='ij')
        r = np.hypot(s.X, s.Y); t = np.clip((r - 9.4) / 3.3, 0, 1); s.H = 1.25 * (t * t * (3 - 2 * t)) if base else np.zeros_like(r)

    def cai(s, x, y, a, b, ang, esp, afunda=.75):
        """pousa uma elipse de semieixos a, b e meia espessura esp; devolve a altura do centro"""
        i0 = max(0, int((x - a + QUADRO / 2) / s.p)); i1 = min(s.n, int((x + a + QUADRO / 2) / s.p) + 2); j0 = max(0, int((y - a + QUADRO / 2) / s.p)); j1 = min(s.n, int((y + a + QUADRO / 2) / s.p) + 2)
        X = s.X[i0:i1, j0:j1] - x; Y = s.Y[i0:i1, j0:j1] - y; u = (X * math.cos(ang) + Y * math.sin(ang)) / a; v = (-X * math.sin(ang) + Y * math.cos(ang)) / b; d = u * u + v * v; q = d < 1
        if not q.any(): return s.H[min(s.n - 1, i0), min(s.n - 1, j0)] + esp
        H = s.H[i0:i1, j0:j1]; z = np.percentile(H[q], 78) + esp * afunda; novo = z + esp * np.sqrt(np.clip(1 - d, 0, 1)); H[q] = np.maximum(H[q], novo[q]); return z

    def em(s, x, y): return s.H[min(s.n - 1, max(0, int((x + QUADRO / 2) / s.p))), min(s.n - 1, max(0, int((y + QUADRO / 2) / s.p)))]


def disco(cx, cy, rx, ry=None, ang=0, pot=.5):
    """ponto sorteado numa elipse; pot menor que .5 espalha mais na borda, maior junta no centro"""
    ry = ry or rx; r = R.random() ** pot; a = R.random() * 2 * math.pi; x = r * rx * math.cos(a); y = r * ry * math.sin(a); return cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang)


def fio(pts, raio, mt, res=3, achata=1.0, raios=None, nome='fio'):
    """tubo ao longo de pontos"""
    c = bpy.data.curves.new(nome, 'CURVE'); c.dimensions = '3D'; c.resolution_u = 3; c.bevel_depth = raio; c.bevel_resolution = res; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1)
    for k, p in enumerate(pts): s.points[k].co = (*p, 1); s.points[k].radius = raios[k] if raios else 1
    s.use_endpoint_u = True; s.order_u = 4; c.use_fill_caps = True; c.materials.append(mt); o = bpy.data.objects.new(nome, c); return liga(o)


def fita(pts, larg, mt, dz=0., torce=0., nome='fita', ondas=0., amp=0., ncol=5):
    """tira fina ao longo de pontos (folha cortada, repolho)"""
    P = [Vector(p) for p in pts]; n = len(P); v = []; f = []; tor = R.random() * 6.28; fs = R.random() * 6.28
    for k in range(n):
        d = (P[min(n - 1, k + 1)] - P[max(0, k - 1)]).normalized(); la = d.cross(Vector((0, 0, 1))); la = la.normalized() if la.length > 1e-4 else Vector((1, 0, 0)); up = la.cross(d).normalized(); a = tor + torce * k / max(1, n - 1); la2 = la * math.cos(a) + up * math.sin(a); w = larg * (1 - .75 * abs(2 * k / max(1, n - 1) - 1) ** 6)
        for c in range(ncol):
            u = c / (ncol - 1) - .5; q = P[k] + la2 * w * u + up * (amp * math.sin(ondas * k + fs) * (2 * u)); v.append(tuple(q))
    for k in range(n - 1):
        for c in range(ncol - 1): a = k * ncol + c; f.append((a, a + 1, a + ncol + 1, a + ncol))
    return objeto(malha(nome, v, f, mt))


def fatia(nome, raio, esp, mt_face, mt_lado, n=72, forma=None, domo=.0):
    """rodela: face de cima com a imagem, lado com outro material. forma(a) multiplica o raio"""
    forma = forma or (lambda a: 1); v = []; f = []; uv = []; an = 14; mi = []
    for j in range(an + 1):
        t = j / an
        for i in range(n): a = 2 * math.pi * i / n; r = raio * t * forma(a); v.append((r * math.cos(a), r * math.sin(a), esp / 2 + domo * (1 - t * t))); uv.append((.5 + .5 * t * math.cos(a) * .985, .5 + .5 * t * math.sin(a) * .985))
    for j in range(an):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, a + n, b + n, b)); mi.append(0)
    base = len(v)
    for z, k in ((esp / 2 - .03, 1.012), (-esp / 2 + .05, 1.012), (-esp / 2, .98)):
        for i in range(n): a = 2 * math.pi * i / n; r = raio * k * forma(a); v.append((r * math.cos(a), r * math.sin(a), z)); uv.append((0, 0))
    o = an * n
    for c in range(3):
        b0 = o if c == 0 else base + (c - 1) * n; b1 = base + c * n
        for i in range(n): q = (i + 1) % n; f.append((b0 + i, b1 + i, b1 + q, b0 + q)); mi.append(1)
    m = malha(nome, v, f, None, True, uv); m.materials.append(mt_face); m.materials.append(mt_lado); m.polygons.foreach_set('material_index', mi); m.update(); return m


def pedaco(nome, a, b, c, mt, s=0, rug=.1, cant=.18, sub=4, corte=None):
    """cubo irregular de quinas arredondadas: legume ou carne em pedaços"""
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub * 2, use_grid_fill=True); rr = random.Random(s * 31 + 5); ca = [(rr.uniform(.78, 1.12), rr.uniform(.78, 1.12), rr.uniform(.85, 1.1)) for _ in range(8)]
    for v in bm.verts:
        p = v.co * 2; w = [((1 + (1 if k & 1 else -1) * p.x) / 2) * ((1 + (1 if k & 2 else -1) * p.y) / 2) * ((1 + (1 if k & 4 else -1) * p.z) / 2) for k in range(8)]
        fx, fy, fz = (sum(w[k] * ca[k][e] for k in range(8)) for e in range(3)); q = Vector(p); L = max(abs(q.x), abs(q.y), abs(q.z)); esf = q.normalized() * 1.25 if q.length else q; q = q.lerp(esf, cant * (q.length / 1.732) ** 3)
        d = ru(q, 1.6, s) * rug + ru(q, 4.5, s + 3) * rug * .35; q = q * (1 + d); v.co = Vector((q.x * fx * a / 2, q.y * fy * b / 2, q.z * fz * c / 2))
    m = bpy.data.meshes.new(nome); bm.to_mesh(m); bm.free(); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.materials.append(mt); return m


def salsa(mo, cx, cy, r, n=26, cor=(.05, .2, .025)):
    """cheiro-verde picado por cima"""
    mt = mat('salsa', cor, .6, .2, varia=.35)
    ms = [malha(f'sl{k}', *_lasca(k), mt) for k in range(5)]
    for k in range(n): x, y = disco(cx, cy, r); z = mo.em(x, y); objeto(ms[k % 5], (x, y, z + .05), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.random() * 6.28), R.uniform(.6, 1.25))


def _lasca(k):
    rr = random.Random(k + 90); n = 7; v = [(0, 0, .04)]; f = []
    for i in range(n): a = 2 * math.pi * i / n; r = rr.uniform(.08, .24); v.append((r * math.cos(a), r * math.sin(a) * .7, rr.uniform(-.03, .05)))
    for i in range(n): f.append((0, 1 + i, 1 + (i + 1) % n))
    return v, f


def grava(s, arq, provas=()):
    t = time.time(); s.render.filepath = arq; bpy.ops.render.render(write_still=True)
    for k, (vt, lk, ex) in enumerate(provas):
        s.view_settings.view_transform = vt; s.view_settings.look = lk; s.view_settings.exposure = ex; bpy.data.images['Render Result'].save_render(arq.replace('.png', f'_{k}.png')); print(f'{arq} {time.time() - t:.0f}s', flush=True)


def amplia(centro, k, move=(0, 0)):
    """aumenta tudo que já está na cena em volta de um ponto do prato, acompanhando a altura da louça"""
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'CURVE'): continue
        q = [o.matrix_world @ Vector(c) for c in o.bound_box]; m = sum(q, Vector()) / 8; x, y, z = o.location
        nx = centro[0] + move[0] + (m.x - centro[0]) * k; ny = centro[1] + move[1] + (m.y - centro[1]) * k; h0 = altura_prato(math.hypot(m.x, m.y)); h1 = altura_prato(math.hypot(nx, ny)); maior = max((a - m).length for a in q)
        o.location = (centro[0] + move[0] + (x - centro[0]) * k, centro[1] + move[1] + (y - centro[1]) * k, z * k + (h1 - h0 * k if maior < 3.5 else 0)); o.scale = [e * k for e in o.scale]
