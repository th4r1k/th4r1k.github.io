"""Leva as malhas para o Blender, faz prévias e assa a luz (céu e lâmpadas separados)."""
from onde import CASA, SITE
import bpy, math, time, os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import papel as pp
from papel import LUZ
import ceu

SAIDA = CASA + 'saida'
os.makedirs(SAIDA, exist_ok=True)


def lin(c):
    c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((np.clip(c, 0, None) + .055) / 1.055) ** 2.4)


def cena(n=32, rebates=5):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = n; c.max_bounces = rebates; c.diffuse_bounces = rebates; c.glossy_bounces = 2; c.transmission_bounces = rebates
    c.use_adaptive_sampling = False; c.sample_clamp_indirect = 6; c.sample_clamp_direct = 0; c.use_light_tree = True
    c.caustics_reflective = False; c.caustics_refractive = False
    s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'
    s.render.threads_mode = 'AUTO'
    return s


def mundo(t, forca, giro=0, W=1024):
    s = bpy.context.scene
    w = bpy.data.worlds.get('ceu') or bpy.data.worlds.new('ceu'); s.world = w
    try: w.use_nodes = True
    except Exception: pass
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground'); nt.links.new(bg.outputs[0], out.inputs[0])
    if forca <= 0:
        bg.inputs[0].default_value = (0, 0, 0, 1); bg.inputs[1].default_value = 0; return
    a = math.radians(giro)
    sol = (math.sin(a), math.cos(a))   # o céu gira ao contrário da ilha
    im = ceu.equirect(t, W, W // 2, sol, chao=(.03, .05, .09))
    img = bpy.data.images.new('ceu', W, W // 2, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    px = np.ones((W // 2, W, 4), np.float32); px[..., :3] = im[::-1]; img.pixels.foreach_set(px.ravel())
    tx = nt.nodes.new('ShaderNodeTexEnvironment'); tx.image = img; nt.links.new(tx.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = forca


_mats = {}


def materiais():
    _mats.clear()
    for nome in ('papel', 'vaza', 'luz'):
        m = bpy.data.materials.new(nome)
        try: m.use_nodes = True
        except Exception: pass
        nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial')
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'cor'
        if nome == 'luz':
            b = nt.nodes.new('ShaderNodeAttribute'); b.attribute_name = 'brilho'
            e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(a.outputs['Color'], e.inputs[0]); nt.links.new(b.outputs['Fac'], e.inputs[1]); nt.links.new(e.outputs[0], o.inputs[0])
            try: m.cycles.emission_sampling = 'NONE'
            except Exception: pass
        else:
            d = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(a.outputs['Color'], d.inputs[0]); f = d
            if nome == 'vaza':
                t = nt.nodes.new('ShaderNodeBsdfTranslucent'); nt.links.new(a.outputs['Color'], t.inputs[0])
                x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = .42; nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); f = x
            nt.links.new(f.outputs[0], o.inputs[0])
            im = nt.nodes.new('ShaderNodeTexImage'); im.name = 'alvo'; nt.nodes.active = im
        _mats[nome] = m


def objeto(nome, V, F, C, K, B, mat, liso=35, T=None):
    me = bpy.data.meshes.new(nome); me.from_pydata(V.tolist(), [], F); me.update()
    n = len(me.polygons)
    if n != len(F): print('  aviso: faces', nome, n, len(F))
    a = me.attributes.new('cor', 'FLOAT_COLOR', 'FACE'); c = np.ones((n, 4), np.float32); c[:, :3] = lin(np.array(C)[:n]); a.data.foreach_set('color', c.ravel())
    a = me.attributes.new('tipo', 'INT', 'FACE'); a.data.foreach_set('value', np.array(K[:n], np.int32))
    a = me.attributes.new('brilho', 'FLOAT', 'FACE'); a.data.foreach_set('value', np.array(B[:n], np.float32))
    me.polygons.foreach_set('use_smooth', np.ones(n, bool)); me.set_sharp_from_angle(angle=math.radians(liso))
    me.materials.append(_mats[mat])
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    return o


def solda(V, F):
    """junta vértices coincidentes para o sombreado liso funcionar"""
    q = np.round(V, 4); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    G, bons = [], []
    for k, f in enumerate(F):
        g = [int(inv[j]) for j in f]; h = [g[j] for j in range(len(g)) if g[j] != g[j - 1]]
        if len(set(h)) >= 3 and len(set(h)) == len(h): G.append(tuple(h)); bons.append(k)
    return V[i], G, bons


def monta(il, luzes=True, ganho=1.):
    materiais(); s = bpy.context.scene; objs = {}
    for nome, m in il.malhas.items():
        if not m.f: continue
        V = m.verts(); K = np.array(m.k)
        for parte, sel in (('papel', np.where(K != LUZ)[0]), ('luz', np.where(K == LUZ)[0])):
            if not len(sel): continue
            F = [m.f[i] for i in sel]; us = np.unique(np.concatenate([np.array(f) for f in F])); mp = np.full(len(V), -1); mp[us] = np.arange(len(us))
            F = [tuple(int(mp[j]) for j in f) for f in F]; V2, F2, bons = solda(V[us], F)
            C = [m.c[sel[k]] for k in bons]; Kf = [m.k[sel[k]] for k in bons]; B = [m.b[sel[k]] for k in bons]
            mat = 'luz' if parte == 'luz' else ('vaza' if m.vaza else 'papel')
            o = objeto(nome + ('' if parte == 'papel' else '_luz'), V2, F2, C, Kf, B, mat)
            if parte == 'luz': o.visible_diffuse = False; o.visible_shadow = False; o.visible_transmission = False
            objs[o.name] = (o, m, parte)
    if luzes:
        for i, l in enumerate(il.luzes):
            if l['area']:
                L = bpy.data.lights.new(f'l{i}', 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = l['area']
            elif l['ang']:
                L = bpy.data.lights.new(f'l{i}', 'SPOT'); L.spot_size = math.radians(l['ang']); L.spot_blend = .8; L.shadow_soft_size = l['r']
            else:
                L = bpy.data.lights.new(f'l{i}', 'POINT'); L.shadow_soft_size = l['r']
            L.energy = l['w'] * ganho; L.color = lin(l['c'])
            o = bpy.data.objects.new(f'l{i}', L); s.collection.objects.link(o); o.location = l['p']
            if l['alvo']:
                from mathutils import Vector
                o.rotation_euler = (Vector(l['alvo']) - Vector(l['p'])).to_track_quat('-Z', 'Y').to_euler()
    return objs


def tom(x):
    x = np.clip(x, 0, None); x = np.where(x < .72, x, .72 + .28 * (1 - np.exp(-(x - .72) / .42)))
    return np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-6, 1) ** (1 / 2.4) - .055)


def previa(il, arq, az=0, el=11, dist=66, alvo=(0, 0, 8), fov=42, res=(540, 960), n=24, t=.35, ceuf=1., lamp=1., agua=True, expo=1.):
    s = cena(n, 4); mundo(t, ceuf, il.giro); monta(il, True, lamp)
    s.render.resolution_x, s.render.resolution_y = res; s.render.resolution_percentage = 100
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
    a, e = math.radians(az), math.radians(el); p = np.array(alvo) + dist * np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])
    co.location = p
    from mathutils import Vector
    co.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(fov); cam.clip_end = 30000
    if agua:
        me = bpy.data.meshes.new('agua'); q = 9000; me.from_pydata([(-q, -q, 0), (q, -q, 0), (q, q, 0), (-q, q, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('agua', me); s.collection.objects.link(o)
        m = bpy.data.materials.new('agua')
        try: m.use_nodes = True
        except Exception: pass
        nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.004, .02, .05, 1)
        g = nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .06; fr = nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.33
        x = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(fr.outputs[0], x.inputs[0]); nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(g.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], out.inputs[0])
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .55; no.inputs['Detail'].default_value = 3; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .5; nt.links.new(no.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], g.inputs['Normal'])
        me.materials.append(m)
    s.cycles.use_denoising = True
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; s.render.filepath = '/tmp/previa.exr'
    t0 = time.time(); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load('/tmp/previa.exr'); px = np.empty(res[0] * res[1] * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(res[1], res[0], 4)[::-1, :, :3]
    # halo simples, para julgar as luzes como no site
    import cv2
    h = np.clip(px - 1., 0, 6).astype(np.float32); g = sum(cv2.GaussianBlur(h, (0, 0), k * res[1] / 960) * p for k, p in ((3, .22), (9, .16), (26, .12)))
    v = (tom((px + g) * expo) * 255).clip(0, 255).astype(np.uint8)
    cv2.imwrite(arq, v[..., ::-1]); print(f'previa {arq} {time.time() - t0:.0f}s')


def conta(il):
    print(il.nome, {k: m.tri() for k, m in il.malhas.items()}, 'total', sum(m.tri() for m in il.malhas.values()), 'luzes', len(il.luzes))
