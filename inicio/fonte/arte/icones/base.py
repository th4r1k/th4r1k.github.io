"""Ícones de papel: recortes empilhados, com luz de verdade (Cycles). Tela de 1000 x 1000, y para baixo, como num SVG."""
import bpy, math, os, sys, time
import numpy as np
from mathutils import Vector
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box
from shapely import affinity as af
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
import shapely, mapbox_earcut as earcut
from fontTools.svgLib.path.parser import parse_path
from fontTools.pens.recordingPen import RecordingPen, DecomposingRecordingPen
from fontTools.ttLib import TTFont

U = 100.0                                   # 100 px da tela = 1 unidade do Blender


def lin(c):
    if isinstance(c, str): h = c.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


# ------------------------------------------------------------------ desenho plano
def _aneis(ops, n):
    A, r, p0 = [], [], None
    for op, a in ops:
        if op == 'moveTo':
            if len(r) > 2: A.append(r)
            r = [a[0]]; p0 = a[0]
        elif op == 'lineTo': r.append(a[0]); p0 = a[0]
        elif op == 'curveTo':
            p = [p0, *a]
            for i in range(1, n + 1):
                t = i / n; u = 1 - t; r.append(tuple(u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k] for k in (0, 1)))
            p0 = a[-1]
        elif op == 'qCurveTo':
            q = list(a); pts = [p0]
            for i in range(len(q) - 1):
                c = q[i]; e = q[i + 1] if i == len(q) - 2 else ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); s = pts[-1]
                for j in range(1, n + 1):
                    t = j / n; u = 1 - t; r.append((u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]))
                pts.append(e)
            p0 = a[-1]
        elif op in ('closePath', 'endPath'):
            if len(r) > 2: A.append(r)
            r = []
    if len(r) > 2: A.append(r)
    return A


def P(d, n=18, furo=False):
    """caminho de SVG vira forma. furo: subcaminhos sobrepostos abrem buraco; sem furo, eles se somam"""
    pen = RecordingPen(); parse_path(d, pen); fs = [Polygon(r).buffer(0) for r in _aneis(pen.value, n)]
    if not furo: return unary_union(fs)
    g = Polygon()
    for f in fs: g = g.symmetric_difference(f)
    return g


def letra(fonte, s, h, x, y, n=14):
    """texto centrado em x,y com altura de maiúscula h (ou do desenho, para um caractere só)"""
    f = TTFont(fonte) if isinstance(fonte, str) else fonte; gs = f.getGlyphSet(); cm = f.getBestCmap(); dx = 0; g = Polygon()
    for ch in s:
        nome = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[nome].draw(pen); q = Polygon()
        for r in _aneis(pen.value, n): q = q.symmetric_difference(Polygon(r).buffer(0))
        g = g.union(af.translate(q, dx, 0)); dx += gs[nome].width
    a, b, c, d = g.bounds; k = h / (d - b); g = af.scale(g, k, -k, origin=(0, 0)); a, b, c, d = g.bounds
    return af.translate(g, x - (a + c) / 2, y - (b + d) / 2)


def circ(x, y, r, ry=None, n=96):
    ry = ry or r; return Polygon([(x + r * math.cos(math.tau * i / n), y + ry * math.sin(math.tau * i / n)) for i in range(n)])


def ret(x, y, w, h, r=0):
    if not r: return box(x, y, x + w, y + h)
    r = min(r, w / 2 - .01, h / 2 - .01); return box(x + r, y + r, x + w - r, y + h - r).buffer(r, 16)


def linha(pts, w, pontas=True): return LineString(pts).buffer(w / 2, 16, cap_style=1 if pontas else 2)


def onda(pts, n=12):
    """curva suave que passa pelos pontos (Catmull-Rom)"""
    P_ = [np.array(p, float) for p in pts]; P_ = [2 * P_[0] - P_[1], *P_, 2 * P_[-1] - P_[-2]]; r = []
    for i in range(1, len(P_) - 2):
        a, b, c, d = P_[i - 1:i + 3]
        for j in range(n): t = j / n; r.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return r + [tuple(P_[-2])]


def macio(g, r):
    """arredonda cantos de fora e de dentro"""
    return g.buffer(-r, 16).buffer(2 * r, 16).buffer(-r, 16)


def polis(g):
    if g.is_empty: return []
    return [g] if isinstance(g, Polygon) else [p for p in g.geoms if isinstance(p, Polygon) and p.area > .5]


def polis2(g):
    """como polis, mas sem jogar fora as faixas finas da borda"""
    if g.is_empty: return []
    return [g] if isinstance(g, Polygon) else [p for p in g.geoms if isinstance(p, Polygon) and p.area > 1e-5]


def perto(borda, pp):
    """ponto da borda mais próximo de cada ponto"""
    return shapely.get_coordinates(shapely.shortest_line(pp, borda))[1::2]


def normal_na_borda(g, pts):
    """direção para fora em pontos que estão em cima da borda"""
    r = np.zeros((len(pts), 2)); S = []
    for p in polis2(g):
        for a in [p.exterior, *p.interiors]: q = np.array(a.coords)[:, :2]; S.append(np.c_[q[:-1], q[1:]])
    S = np.vstack(S); e = S[:, 2:] - S[:, :2]; L = np.maximum(np.hypot(*e.T), 1e-9); e = e / L[:, None]; ne = np.c_[e[:, 1], -e[:, 0]]
    for i, v in enumerate(pts):
        w = v - S[:, :2]; t = np.clip((w * e).sum(1), 0, L); d = np.hypot(*(w - e * t[:, None]).T); k = d < d.min() + .02; r[i] = ne[k].sum(0)
    return r


# ------------------------------------------------------------------ cena
class Cena:
    def __init__(s, amb=.34, camb='#dfe9ff', chave=.68, cchave='#fff4e6', tam=9.4, dire=(-.55, .95, 1.25)):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.s = sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'
        c.max_bounces = 6; c.diffuse_bounces = 5; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 5
        sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.render.film_transparent = False
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin(camb), 1); bg.inputs[1].default_value = amb
        s.n = 0; s.lampada(dire, chave, cchave, tam)

    def lampada(s, dire, forca, cor, tam, dist=30., alvo=(0, 0, 0)):
        d = Vector(dire).normalized(); L = bpy.data.lights.new('k', 'AREA'); L.shape = 'DISK'; L.size = tam; L.color = lin(cor)
        # potência que deixa um papel branco virado para a câmera com luz 1
        L.energy = forca * math.pi * math.pi * dist ** 2 / max(.2, d.z) ; o = bpy.data.objects.new('k', L); s.s.collection.objects.link(o); o.location = Vector(alvo) + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); return o

    def ponto(s, x, y, z, w, cor, r=.3):
        L = bpy.data.lights.new('p', 'POINT'); L.energy = w; L.color = lin(cor); L.shadow_soft_size = r; o = bpy.data.objects.new('p', L); s.s.collection.objects.link(o); o.location = ((x - 500) / U, (500 - y) / U, z); return o

    def material(s, c, c2=None, grad=None, luz=0., rug=.66, esp=.16, fibra=.10, nucleo=.0, trans=0., cor_nucleo='#fffaf2', brilho=0.):
        """c, c2: cor e segunda cor do degradê. grad: ('l', x0,y0,x1,y1) reto ou ('r', x,y,r) redondo, em pixels da tela"""
        m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
        b.inputs['Roughness'].default_value = rug; b.inputs['Specular IOR Level'].default_value = esp
        saida = None
        if c2 is None: rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*lin(c), 1); saida = rgb.outputs[0]
        else:
            geo = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeVectorMath'); q = grad or ('l', 0, 0, 0, 1000)
            if q[0] == 'l':
                x0, y0, x1, y1 = (q[1] - 500) / U, (500 - q[2]) / U, (q[3] - 500) / U, (500 - q[4]) / U; dx, dy = x1 - x0, y1 - y0; k = dx * dx + dy * dy
                mp.operation = 'DOT_PRODUCT'; mp.inputs[1].default_value = (dx / k, dy / k, 0); L.new(geo.outputs['Position'], mp.inputs[0]); ad = N.new('ShaderNodeMath'); ad.operation = 'SUBTRACT'; ad.inputs[1].default_value = (x0 * dx + y0 * dy) / k; L.new(mp.outputs['Value'], ad.inputs[0]); fac = ad.outputs[0]
            else:
                x0, y0, r = (q[1] - 500) / U, (500 - q[2]) / U, q[3] / U; sx = N.new('ShaderNodeVectorMath'); sx.operation = 'MULTIPLY'; sx.inputs[1].default_value = (1, 1, 0); L.new(geo.outputs['Position'], sx.inputs[0]); mp.operation = 'DISTANCE'; mp.inputs[1].default_value = (x0, y0, 0); L.new(sx.outputs[0], mp.inputs[0]); dv = N.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = r; L.new(mp.outputs['Value'], dv.inputs[0]); fac = dv.outputs[0]
            rp = N.new('ShaderNodeValToRGB'); L.new(fac, rp.inputs[0]); cs = [c, *(c2 if isinstance(c2, (list, tuple)) else [c2])]; e = rp.color_ramp.elements
            while len(e) < len(cs): e.new(.5)
            for i, x in enumerate(cs):
                p, x = (x if isinstance(x, tuple) else (i / (len(cs) - 1), x)); e[i].position = p; e[i].color = (*lin(x), 1)
            rp.color_ramp.interpolation = 'EASE' if len(cs) == 2 else 'LINEAR'; saida = rp.outputs[0]
        if nucleo:
            g2 = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g2.outputs['True Normal'], sp.inputs[0]); lt = N.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .5; L.new(sp.outputs[2], lt.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = nucleo; L.new(lt.outputs[0], mu.inputs[0])
            mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(mu.outputs[0], mx.inputs['Factor']); L.new(saida, mx.inputs[6]); mx.inputs[7].default_value = (*lin(cor_nucleo), 1); saida = mx.outputs[2]
        L.new(saida, b.inputs['Base Color'])
        if luz: L.new(saida, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = luz
        if fibra:
            tc = N.new('ShaderNodeNewGeometry'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 6; no.inputs['Roughness'].default_value = .7; L.new(tc.outputs['Position'], no.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = fibra; bp.inputs['Distance'].default_value = .02; L.new(no.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
        if trans:
            t = N.new('ShaderNodeBsdfTranslucent'); L.new(saida, t.inputs[0]); mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans; L.new(b.outputs[0], mx.inputs[1]); L.new(t.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0])
        return m

    def folha(s, g, z, t, c, chanfro=.03, seg=6, **k):
        """recorta a forma g (em pixels) e a põe na altura z, com espessura t e borda arredondada de raio chanfro.
        A borda é feita de faixas entre contornos cada vez mais recuados, e cada ponto leva a normal exata do arco: não falha em canto vivo nem em furo"""
        mat = c if isinstance(c, bpy.types.Material) else s.material(c, **k); s.n += 1
        g = MultiPolygon([orient(p) for p in polis(g.buffer(0).simplify(.08))]); ch = min(chanfro, t * .98) * U; V, F, N = [], [], []; n0 = 0
        if g.is_empty: return None
        borda = g.boundary
        def poe(v, z_, nn, f):
            nonlocal n0; V.append(np.c_[(v[:, 0] - 500) / U, (500 - v[:, 1]) / U, np.broadcast_to(z_, len(v))]); N.append(nn); F.extend([tuple(int(i) + n0 for i in q) for q in f]); n0 += len(v)
        def tri(p):
            an = [np.array(p.exterior.coords)[:-1, :2]] + [np.array(i.coords)[:-1, :2] for i in p.interiors]; pts = np.vstack(an); t_ = earcut.triangulate_float64(pts, np.cumsum([len(r) for r in an]).astype(np.uint32)).reshape(-1, 3).astype(int)
            if len(t_): q = pts[t_]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 1, 1] - q[:, 0, 1]) * (q[:, 2, 0] - q[:, 0, 0]); t_ = np.where((ar > 0)[:, None], t_[:, ::-1], t_)[np.abs(ar) > 1e-9]   # y da tela aponta para baixo
            return pts, t_
        # parede
        for p in g.geoms:
            for r in [p.exterior, *p.interiors]:
                q = np.array(r.coords)[:-1, :2]; L = len(q); e = np.roll(q, -1, 0) - q; e /= np.maximum(np.hypot(*e.T), 1e-9)[:, None]; ne = np.c_[e[:, 1], -e[:, 0]]; m = ne + np.roll(ne, 1, 0); m /= np.maximum(np.hypot(*m.T), 1e-9)[:, None]; vivo = (ne * np.roll(ne, 1, 0)).sum(1) < .82
                a_ = np.where(vivo[:, None], ne, m); b_ = np.where(np.roll(vivo, -1)[:, None], ne, np.roll(m, -1, 0)); v = np.vstack([q, np.roll(q, -1, 0), np.roll(q, -1, 0), q]); nn = np.vstack([a_, b_, b_, a_]); zz = np.r_[np.full(2 * L, z), np.full(2 * L, z + t - ch / U)]
                poe(v, zz, np.c_[nn[:, 0], -nn[:, 1], np.zeros(4 * L)], [(i + 3 * L, i + 2 * L, i + L, i) for i in range(L)])
        G = g
        seg = 14 if ch > 9 else 10 if ch > 5 else seg
        for k_ in range(seg if ch > .01 else 0):
            t0, t1 = math.pi / 2 * k_ / seg, math.pi / 2 * (k_ + 1) / seg; d1 = ch * (1 - math.cos(t1)); H = g.buffer(-d1, 12); H = MultiPolygon(polis(H)) if not H.is_empty else H; faixa = G.difference(H); hb = H.boundary if not H.is_empty else None
            for p in polis2(faixa):
                pts, t_ = tri(orient(p))
                if not len(t_): continue
                pp = shapely.points(pts); da = shapely.distance(pp, G.boundary); db = shapely.distance(pp, hb) if hb is not None else np.full(len(pts), 1e9); dentro = db < da
                q = perto(borda, pp); d = q - pts; l = np.hypot(*d.T); ok = l > .02
                if (~ok).any(): d[~ok] = normal_na_borda(g, pts[~ok])
                d /= np.maximum(np.hypot(*d.T), 1e-9)[:, None]; th = np.where(dentro, t1, t0); poe(pts, z + t - ch / U + ch / U * np.sin(th), np.c_[d[:, 0] * np.cos(th), -d[:, 1] * np.cos(th), np.sin(th)], t_)
            G = H
        for p in polis2(G):
            pts, t_ = tri(orient(p))
            if len(t_): poe(pts, z + t, np.tile([0, 0, 1.], (len(pts), 1)), t_)
        V, N = np.vstack(V), np.vstack(N); me = bpy.data.meshes.new(f'f{s.n}'); me.from_pydata(V.tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.materials.append(mat); me.normals_split_custom_set_from_vertices(N.tolist()); me.update()
        ob = bpy.data.objects.new(me.name, me); s.s.collection.objects.link(ob); return ob

    def fundo(s, c, c2=None, z=0, **k):
        return s.folha(box(-500, -500, 1500, 1500), z - .2, .2, c, 0.0, c2=c2, **k)

    def foto(s, arq, px=512, n=64, escala=10., incl=0., expo=1.06, halo=1., cx=500, cy=500):
        sc = s.s; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = escala; cam.clip_end = 200; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
        a = math.radians(incl); d = Vector((0, math.sin(a), math.cos(a))); al = Vector(((cx - 500) / U, (500 - cy) / U, 0)); co.location = al + d * 60; co.rotation_euler = (-a, 0, 0)
        sc.render.resolution_x = sc.render.resolution_y = px; sc.render.resolution_percentage = 100; sc.cycles.samples = n; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = True
        sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.filepath = f'/tmp/ico_{os.getpid()}.exr'; t0 = time.time(); bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(sc.render.filepath); v = np.empty(px * px * 4, np.float32); im.pixels.foreach_get(v); v = v.reshape(px, px, 4)[::-1, :, :3].copy(); bpy.data.images.remove(im)
        import cv2
        if halo:
            h = np.clip(v - 1., 0, 8).astype(np.float32); v = v + halo * sum(cv2.GaussianBlur(h, (0, 0), k * px / 1000) * p for k, p in ((6, .30), (20, .22), (60, .20)))
        v = v * expo; x = np.where(v < .8, v, .8 + .2 * (1 - np.exp(-(v - .8) / .2 * 1.0)))      # ombro suave só no alto
        q = np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-6, None) ** (1 / 2.4) - .055); q = (np.clip(q, 0, 1) * 255 + .5).astype(np.uint8)
        cv2.imwrite(arq, q[..., ::-1]); print(arq, f'{time.time() - t0:.0f}s', flush=True); return q
