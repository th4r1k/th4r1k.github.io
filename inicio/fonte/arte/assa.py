"""Assa a luz de uma ilha e exporta tudo em .npz. uso: assa.py nome [tamanho_L] [amostras_L]"""
import sys, importlib, time, math, json, os
import numpy as np, bpy
import luz, papel as pp, ceu
from papel import LUZ
import pyoidn
nome = sys.argv[1]; TL = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; NL = int(sys.argv[3]) if len(sys.argv) > 3 else 64
TS = TL // 2; NS = 40; NV = int(sys.argv[4]) if len(sys.argv) > 4 else 200
t0 = time.time(); M = importlib.import_module(nome); il = M.faz(); luz.conta(il)


def poda(il):
    """tira o que nunca aparece (faces encostadas ou fechadas) e passa para luz por vértice o que quase não aparece"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    est = [(k, m) for k, m in il.malhas.items() if m.tipo in ('mapa', 'vert') and m.f]; VV, FF, dono, b = [], [], [], 0
    for k, m in est:
        V = m.verts(); VV.append(V); FF += [tuple(i + b for i in f) for f in m.f]; dono += [(k, i) for i in range(len(m.f))]; b += len(V)
    VV = np.vstack(VV); arv = BVHTree.FromPolygons([tuple(v) for v in VV], FF); rn = np.random.default_rng(1)
    u = rn.random((64, 2)); ph = u[:, 0] * 2 * np.pi; r = np.sqrt(u[:, 1]); D = np.c_[r * np.cos(ph), r * np.sin(ph), np.sqrt(1 - u[:, 1])]
    vis = np.zeros(len(FF)); area = np.zeros(len(FF)); q = 0
    for i, f in enumerate(FF):
        P = VV[list(f)]; c = P.mean(0); n = np.zeros(3)
        for j in range(1, len(f) - 1): n += np.cross(P[j] - P[0], P[j + 1] - P[0])
        a = np.linalg.norm(n); area[i] = a / 2
        if a < 1e-12: continue
        n /= a
        if P[:, 2].max() < .05 and n[2] < -.5: continue   # fundo debaixo d'água
        h = np.array([0, 0, 1.]) if abs(n[2]) < .9 else np.array([1., 0, 0]); tx = np.cross(h, n); tx /= np.linalg.norm(tx); ty = np.cross(n, tx); B = np.c_[tx, ty, n]
        pts = [c] + [c * .22 + p_ * .78 for p_ in P[:4]]; extra = int(min(18, area[i] * .8))
        for _ in range(extra):
            w = rn.dirichlet(np.ones(min(3, len(P)))); pts.append((P[rn.permutation(len(P))[:len(w)]] * w[:, None]).sum(0))
        ok = 0; tot = 0
        for p_ in pts:
            o = Vector(p_ + n * .004)
            for k_ in range(7):
                d = B @ D[q % 64]; q += 1; tot += 1
                if arv.ray_cast(o, Vector(d), 90.)[0] is None: ok += 1
        if not ok and area[i] > .02:   # faces compridas quase cobertas: procura melhor a nesga que aparece
            nb = int(min(90, 14 + area[i] * 60)); w = rn.dirichlet(np.full(len(P), .7), nb) if len(P) < 5 else rn.dirichlet(np.full(len(P), .25), nb)
            for p_ in w @ P:
                o = Vector(p_ + n * .004)
                for k_ in range(9):
                    d = B @ D[q % 64]; q += 1; tot += 1
                    if arv.ray_cast(o, Vector(d), 90.)[0] is None: ok += 1
                if ok: break
        vis[i] = ok / tot
    novos = {k: pp.Malha(k, m.tipo, m.pivo, m.vaza) for k, m in est}; fino = {}
    cont = [0, 0]
    base = 0
    for k, m in est:
        V = m.verts(); nf = len(m.f); idx = np.arange(base, base + nf); base += nf; K = np.array(m.k)
        vive = (vis[idx] > 0) | (K == LUZ) | (k == 'dentro');   # a folha de dentro do farol fica inteira: a luz passa por ela
        mv = vive & (m.tipo == 'mapa') & ((vis[idx] < .10) | (area[idx] < .010)) & (K != pp.FOLHAS)
        cont[0] += int((~vive).sum()); cont[1] += int(mv.sum())
        for sel, dest in ((vive & ~mv, novos[k]), (mv, fino.setdefault(m.vaza, pp.Malha(f'fino{int(m.vaza)}', 'vert', (0, 0, 0), m.vaza)))):
            j = np.where(sel)[0]
            if len(j): dest.add(V, [m.f[i] for i in j], [m.c[i] for i in j], [m.k[i] for i in j], None, [m.b[i] for i in j])
    for k in novos: il.malhas[k] = novos[k]
    for m in fino.values():
        if m.f: il.malhas[m.nome] = m
    print(f'poda: {cont[0]} faces escondidas, {cont[1]} passadas para vertice, de {len(FF)}')


def funde(ms):
    """junta várias malhas, separando papel de luz"""
    r = {'papel': [[], [], [], [], [], [], [], 0], 'luz': [[], [], [], [], [], [], [], 0]}
    for pid, m in ms:
        V = m.verts(); K = np.array(m.k)
        for parte, sel in (('papel', np.where(K != LUZ)[0]), ('luz', np.where(K == LUZ)[0])):
            if not len(sel): continue
            F = [m.f[i] for i in sel]; us = np.unique(np.concatenate([np.array(f) for f in F])); mp = np.full(len(V), -1); mp[us] = np.arange(len(us))
            V2, F2, bons = luz.solda(V[us], [tuple(int(mp[j]) for j in f) for f in F]); a = r[parte]; b = a[7]
            a[0].append(V2); a[1] += [tuple(i + b for i in f) for f in F2]; a[2] += [m.c[sel[k]] for k in bons]; a[3] += [m.k[sel[k]] for k in bons]; a[4] += [m.b[sel[k]] for k in bons]; a[5] += [1 if m.vaza else 0] * len(F2); a[6] += [pid] * len(F2); a[7] += len(V2)
    return r


def cria(nm, a, lz):
    if not a[7]: return None
    o = luz.objeto(nm, np.vstack(a[0]), a[1], a[2], a[3], a[4], 'luz' if lz else 'papel')
    n = len(o.data.polygons)
    if not lz:
        o.data.materials.append(luz._mats['vaza']); o.data.polygons.foreach_set('material_index', np.array(a[5][:n], np.int32))
    x = o.data.attributes.new('pid', 'INT', 'FACE'); x.data.foreach_set('value', np.array(a[6][:n], np.int32))
    if lz: o.visible_diffuse = False; o.visible_shadow = False; o.visible_transmission = False
    return o


COMUM = nome == 'comum'
tp = time.time()
if not COMUM: poda(il)
pass; print(f'poda {time.time() - tp:.0f}s'); luz.conta(il)
s = luz.cena(NL, 5); luz.materiais()
vivos = [k for k, m in il.malhas.items() if m.tipo == 'vivo']; objs = {}
for tipo in ('mapa', 'vert', 'vivo', 'vivof'):   # vivof: mexe pouco, então pode fazer sombra nas coisas paradas
    r = funde([(vivos.index(k) if tipo[:4] == 'vivo' else (1 if k in ('folhas', 'flores') else 0), m) for k, m in il.malhas.items() if m.tipo == tipo[:4] and m.f and (tipo[:4] != 'vivo' or bool(m.dados.get('fixa')) == (tipo == 'vivof'))])
    for p in ('papel', 'luz'): objs[(tipo, p)] = cria(f'{tipo}_{p}', r[p], p == 'luz')
if objs[('mapa', 'luz')]: print('AVISO: luz em malha de mapa')
# lâmpadas
guarda = il.malhas; il.malhas = {}; luz_mats = dict(luz._mats); 
import types
def lampadas():
    for i, l in enumerate(il.luzes):
        if l['ang']: L = bpy.data.lights.new(f'l{i}', 'SPOT'); L.spot_size = math.radians(l['ang']); L.spot_blend = .8; L.shadow_soft_size = l['r']
        else: L = bpy.data.lights.new(f'l{i}', 'POINT'); L.shadow_soft_size = l['r']
        L.energy = l['w']; L.color = luz.lin(l['c']); o = bpy.data.objects.new(f'l{i}', L); s.collection.objects.link(o); o.location = l['p']
        if l['alvo']:
            from mathutils import Vector
            o.rotation_euler = (Vector(l['alvo']) - Vector(l['p'])).to_track_quat('-Z', 'Y').to_euler()
        lamps.append(o)
lamps = []; lampadas(); il.malhas = guarda


def ativa(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o


om = objs[('mapa', 'papel')]
if om is None:   # peças soltas: sem textura de luz
    me = bpy.data.meshes.new('nada'); me.from_pydata([(0, 0, -500), (1, 0, -500), (0, 1, -500)], [], [(0, 1, 2)]); om = bpy.data.objects.new('nada', me); s.collection.objects.link(om)
    for n_, ty in (('cor', 'FLOAT_COLOR'), ('tipo', 'INT'), ('brilho', 'FLOAT'), ('pid', 'INT')): me.attributes.new(n_, ty, 'FACE')
    me.materials.append(luz._mats['papel']); TL = TS = 64
uvm = om.data.uv_layers.new(name='luz'); om.data.uv_layers.active = uvm; ativa(om)
t = time.time(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(48), island_margin=0.0, area_weight=0.0, correct_aspect=False, scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, rotate_method='CARDINAL', margin_method='FRACTION', margin=3.2 / TL, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
me = om.data; uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers['luz'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
ar = sum(abs(np.sum((q := uv[p.loop_start:p.loop_start + p.loop_total])[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])) / 2 for p in me.polygons); A3 = sum(p.area for p in me.polygons)
print(f'uv {time.time() - t:.0f}s  cobertura {ar * 100:.0f}%  area {A3:.0f} m2  texels/m {math.sqrt(ar * TL * TL / A3):.0f}  uv {uv.min():.3f} {uv.max():.3f}')


def assa_mapa(tam, n):
    s.cycles.samples = n; im = bpy.data.images.new('b', tam, tam, alpha=False, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    for k in ('papel', 'vaza'): nt = luz._mats[k].node_tree; nt.nodes['alvo'].image = im; nt.nodes.active = nt.nodes['alvo']
    b = s.render.bake; b.target = 'IMAGE_TEXTURES'; b.margin_type = 'EXTEND'; b.margin = 6; b.use_clear = True; ativa(om); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
    px = np.empty(tam * tam * 4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im); return px.reshape(tam, tam, 4)[:, :, :3].copy()


def assa_vert(o, n):
    s.cycles.samples = n; me = o.data; a = me.color_attributes.get('assado') or me.color_attributes.new('assado', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = a; me.attributes.active_color_name = 'assado'
    s.render.bake.target = 'VERTEX_COLORS'; ativa(o); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
    c = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['assado'].data.foreach_get('color', c); return c.reshape(-1, 4)[:, :3].copy()


res = {}
for passe in ('L', 'S'):
    if passe == 'L': luz.mundo(0, 0)
    elif COMUM:
        luz.mundo(.35, 1.); bg = s.world.node_tree.nodes['Background'] if 'Background' in s.world.node_tree.nodes else [n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND'][0]
        for lk in list(bg.inputs[0].links): s.world.node_tree.links.remove(lk)
        bg.inputs[0].default_value = (1, 1, 1, 1)
    else: luz.mundo(.35, 1., il.giro)
    for o in lamps: o.hide_render = passe == 'S'
    solto = [o for o in (objs[('vivo', 'papel')],) if o and not COMUM]
    def mostra(v):
        for o in solto: o.visible_diffuse = v; o.visible_shadow = v; o.visible_transmission = v
    mostra(False); t = time.time(); im = assa_mapa(TL if passe == 'L' else TS, NL if passe == 'L' else NS); t1 = time.time()
    im = pyoidn.denoise(np.ascontiguousarray(im), filter_type='RTLightmap'); res['m' + passe] = im; t2 = time.time()
    for k in ('vert', 'vivo', 'vivof'):
        if k != 'vert': mostra(True)
        if objs[(k, 'papel')]: res[k + passe] = assa_vert(objs[(k, 'papel')], NV)
    print(f'passe {passe}: mapa {t1 - t:.0f}s, ruido {t2 - t1:.0f}s, vertices {time.time() - t2:.0f}s, media {im.mean():.3f} p99 {np.percentile(im, 99):.2f} max {im.max():.1f}')


def solta(o, extra=None):
    """por canto de face: posição, normal, cor, tipo, brilho, pid; triângulos"""
    me = o.data; nl = len(me.loops); vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    nr = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nr); np_ = len(me.polygons); lt = np.empty(np_, np.int32); me.polygons.foreach_get('loop_total', lt); fl = np.repeat(np.arange(np_), lt)
    c = np.empty(np_ * 4, np.float32); me.attributes['cor'].data.foreach_get('color', c); g = lambda n, d: (a := np.empty(np_, d), me.attributes[n].data.foreach_get('value', a))[0]
    me.calc_loop_triangles(); tr = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tr)
    return dict(pos=co[vi], nor=nr.reshape(-1, 3), cor=pp.srgb(c.reshape(-1, 4)[fl, :3]).astype(np.float32), tipo=g('tipo', np.int32)[fl], brilho=g('brilho', np.float32)[fl], pid=g('pid', np.int32)[fl], tri=tr.reshape(-1, 3))


out = {}
for (k, p), o in objs.items():
    if o is None: continue
    for q, a in solta(o).items(): out[f'{k}_{p}_{q}'] = a
    if p == 'papel' and k != 'mapa': out[f'{k}_{p}_S'] = res[k + 'S']; out[f'{k}_{p}_L'] = res[k + 'L']
out['mapa_papel_uv'] = uv
g = np.linspace(-30, 30, 320); X, Y = np.meshgrid(g, g); out['raso'] = il.h(X, Y).astype(np.float32) if hasattr(il, 'h') else np.zeros(1)
meta = dict(nome=il.nome, giro=il.giro, anc=il.anc, partes=[dict(nome=k, pivo=[float(x) for x in il.malhas[k].pivo], **il.malhas[k].dados) for k in vivos], luzes=[dict(p=l['p'], w=l['w'], c=l['c']) for l in il.luzes if not l['alvo']])
np.savez_compressed(f'{luz.SAIDA}/{nome}.npz', mL=res['mL'].astype(np.float16), mS=res['mS'].astype(np.float16), **out); json.dump(meta, open(f'{luz.SAIDA}/{nome}.json', 'w'), default=lambda o: o.tolist() if hasattr(o, 'tolist') else float(o))
print(f'{nome} pronto em {time.time() - t0:.0f}s', os.path.getsize(f'{luz.SAIDA}/{nome}.npz') // 1024, 'KB')
