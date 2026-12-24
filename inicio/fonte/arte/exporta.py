"""Do .npz assado para blocos crus (posição, normal, paleta, luz) + mapas de luz em WebP. uso: exporta.py nome..."""
from onde import CASA, SITE
import sys, json, os, math
import numpy as np, cv2
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
S = CASA + 'saida/'; C = S + 'cru/'; T = S + 'site/'; os.makedirs(C, exist_ok=True); os.makedirs(T, exist_ok=True)
eixo = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)


def paleta(cor, tipo, brilho):
    """até 256 combinações de cor, tipo e brilho"""
    c = np.round(np.clip(cor, 0, 1) * 255).astype(int); b = np.round(np.clip(brilho, 0, 8) / 8 * 255).astype(int)
    for passo in (1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 28):
        q = np.c_[c // passo, tipo, b // max(1, passo // 2)]; u, inv = np.unique(q, axis=0, return_inverse=True)
        if len(u) <= 256: break
    inv = inv.ravel(); n = np.bincount(inv, minlength=len(u)).astype(float); pal = np.zeros((256, 5))
    for k in range(3): pal[:len(u), k] = np.bincount(inv, c[:, k], len(u)) / n
    pal[:len(u), 3] = u[:, 3]; pal[:len(u), 4] = np.bincount(inv, b, len(u)) / n
    return inv.astype(np.uint8), np.round(pal).astype(int).tolist()[:len(u)], passo


def preenche(im, masc):
    """espalha a cor das bordas pelo vazio do mapa, para as miniaturas não escurecerem"""
    niv = [(im * masc[..., None], masc.astype(np.float32))]
    while niv[-1][0].shape[0] > 2:
        a, m = niv[-1]; h = a.shape[0] // 2; a2 = a.reshape(h, 2, h, 2, 3).sum((1, 3)); m2 = m.reshape(h, 2, h, 2).sum((1, 3)); k = np.maximum(m2, 1e-6)
        niv.append((np.where(m2[..., None] > 0, a2 / k[..., None], 0) * (m2 > 0)[..., None], (m2 > 0).astype(np.float32)))
    cor = niv[-1][0]
    for a, m in reversed(niv[:-1]):
        up = cv2.resize(cor, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR); cor = np.where(m[..., None] > 0, a, up)
    return cor


for nome in sys.argv[1:]:
    z = np.load(S + nome + '.npz'); meta = json.load(open(S + nome + '.json')); grupos = []; blob = []; off = 0
    P = [eixo(z[k]) for k in z.files if k.endswith('_pos')]; todos = np.vstack(P); lo, hi = todos.min(0), todos.max(0); cen = (lo + hi) / 2; esc = float((hi - lo).max() / 2 * 1.0001)
    comb = {}
    for g in ('mapa', 'vert', 'vivo'):
        ps = [f'{h}_{p}' for p in ('papel', 'luz') for h in ((g, 'vivof') if g == 'vivo' else (g,)) if f'{h}_{p}_pos' in z.files]
        if ps: comb[g] = {a: np.concatenate([z[f'{p}_{a}'] for p in ps]) for a in ('pos', 'nor', 'cor', 'tipo', 'brilho', 'pid')}; comb[g]['n'] = [len(z[f'{p}_pos']) for p in ps]; comb[g]['ps'] = ps
    idx, pal, passo = paleta(np.concatenate([c['cor'] for c in comb.values()]), np.concatenate([c['tipo'] for c in comb.values()]), np.concatenate([c['brilho'] for c in comb.values()])); ini = 0
    fatorL = fatorS = 1.
    if nome != 'comum':
        L, Sx = z['mL'].astype(np.float32), z['mS'].astype(np.float32); masc = (cv2.resize(Sx, L.shape[:2][::-1], interpolation=cv2.INTER_NEAREST).sum(-1) + L.sum(-1)) > 2e-4
        fatorL = float(np.clip(np.percentile(L[masc].max(-1), 99.6), .6, 5.)); fatorS = float(np.percentile(Sx.max(-1), 99.95) * 1.02)
        L = preenche(np.clip(L, 0, None), masc); ms = Sx.sum(-1) > 2e-4; Sx = preenche(np.clip(Sx, 0, None), ms); kb = []
        for a, f, nm, tams, q in ((L, fatorL, 'l', (2048, 768), 84), (Sx, fatorS, 's', (1024, 384), 82)):
            for i, t in enumerate(tams):
                b = a if a.shape[0] == t else cv2.resize(a, (t, t), interpolation=cv2.INTER_AREA); u = np.sqrt(np.clip(b / f, 0, 1)); u8 = np.round(u * 255 + 0).astype(np.uint8)[::-1]
                Image.fromarray(u8).save(f'{T}{nome}-{nm}{"" if i == 0 else "p"}.webp', quality=q, method=6); kb.append(os.path.getsize(f'{T}{nome}-{nm}{"" if i == 0 else "p"}.webp') // 1024)
        print(nome, 'mapas KB', kb, 'fatorL %.2f fatorS %.2f' % (fatorL, fatorS))
    for g, c in comb.items():
        n = len(c['pos']); im = idx[ini:ini + n]; ini += n; p = np.round((eixo(c['pos']) - cen) / esc * 32767).astype(np.int16)
        A = np.zeros((n, 4), np.int16); A[:, :3] = p; A[:, 3] = c['pid']; B = np.zeros((n, 4), np.uint8); B[:, :3] = np.round((np.clip(eixo(c['nor']), -1, 1) * .5 + .5) * 255); B[:, 3] = im
        if g == 'mapa': D = np.round(np.clip(np.c_[z['mapa_papel_uv'][:, 0], 1 - z['mapa_papel_uv'][:, 1]], 0, 1) * 65535).astype(np.uint16)
        else:
            q = lambda a, f: np.round(np.sqrt(np.clip(a / f, 0, 1)) * 255).astype(np.uint8); s_, l_ = [], []
            for p_ in c['ps']:
                if p_.endswith('papel'): s_.append(z[p_ + '_S']); l_.append(z[p_ + '_L'])
                else: k = len(z[p_ + '_pos']); s_.append(np.zeros((k, 3), np.float32)); l_.append(np.zeros((k, 3), np.float32))
            D = np.zeros((n, 8), np.uint8); D[:, :3] = q(np.concatenate(s_), fatorS if nome != 'comum' else 1.); D[:, 4:7] = q(np.concatenate(l_), fatorL)
        if g == 'vivo':   # ladrilhos que mudam de lugar: não levam junto a sombra do canto onde estavam
            for k, pt in enumerate(meta['partes']):
                if not pt['nome'].startswith('lad'): continue
                q = c['pid'] == k
                for nr in np.unique(B[q, :3], axis=0):
                    r = q & (B[:, :3] == nr).all(1)
                    if r.sum() > 5: D[r] = np.maximum(D[r], (.80 * np.percentile(D[r], 70, axis=0)).astype(np.uint8))
        tri = []; b = 0
        for p_, k in zip(c['ps'], c['n']): tri.append(z[f'{p_}_tri'] + b); b += k
        tri = np.vstack(tri)
        if g == 'vert' and (c['pid'] == 1).any():   # florzinhas: uma normal e uma luz só para cada uma
            _, ip = np.unique(A, axis=0, return_inverse=True); ip = ip.ravel(); m = ip.max() + 1; e = np.vstack([ip[tri[:, [0, 1]]], ip[tri[:, [1, 2]]]]); _, cc = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)), directed=False); npos = np.bincount(cc); q = (npos[cc[ip]] <= 7) & (c['pid'] == 1); k = cc[ip][q]; w = np.maximum(np.bincount(k, minlength=len(npos)), 1)
            for M in (B, D):
                for col in range(M.shape[1]):
                    if M is B and col == 3: continue
                    f = np.bincount(k, M[q, col].astype(float), len(npos)) / w; M[q, col] = np.round(f[k]).astype(M.dtype)
        if g != 'mapa':   # cantos no mesmo ponto, com a mesma normal e a mesma cor, só diferem pelo ruído da luz: ficam com a média
            ch = np.concatenate([A.view(np.uint8).reshape(n, -1), B], 1); _, iv = np.unique(np.ascontiguousarray(ch).view(np.dtype((np.void, ch.shape[1]))).ravel(), return_inverse=True); iv = iv.ravel(); w = np.bincount(iv)[:, None]; me = np.stack([np.bincount(iv, D[:, k].astype(float)) for k in range(D.shape[1])], 1) / w; perto = np.abs(D - me[iv]).max(1) <= 14; D[perto] = np.round(me[iv][perto]).astype(np.uint8)
        jun = np.concatenate([A.view(np.uint8).reshape(n, -1), B.view(np.uint8).reshape(n, -1), D.view(np.uint8).reshape(n, -1)], 1); v = np.ascontiguousarray(jun).view(np.dtype((np.void, jun.shape[1]))).ravel()
        _, pri, inv = np.unique(v, return_index=True, return_inverse=True); inv = inv.ravel(); tri = inv[tri]; tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]; A, B, D = A[pri], B[pri], D[pri]; nv = len(A)
        # tamanho de cada pecinha solta: as pequenas ficam no fim e somem de longe
        _, ip = np.unique(A, axis=0, return_inverse=True); ip = ip.ravel(); m = ip.max() + 1; e = np.vstack([ip[tri[:, [0, 1]]], ip[tri[:, [1, 2]]]]); _, cc = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)), directed=False)
        pw = A[:, :3].astype(float) / 32767 * esc; cv_ = cc[ip]; lo_ = np.full((cc.max() + 1, 3), 1e9); hi_ = -lo_; np.minimum.at(lo_, cv_, pw); np.maximum.at(hi_, cv_, pw); tam = np.linalg.norm(hi_ - lo_, axis=1); tt = tam[cv_[tri[:, 0]]]
        gr = tt >= .62; tri = np.vstack([tri[gr], tri[~gr]]); arrs = dict(a=A, b=B, d=D, i=tri.astype(np.uint32)); info = dict(g=g, nv=nv, nt=len(tri), nt1=int(gr.sum()))
        for k, a in arrs.items(): by = np.ascontiguousarray(a).tobytes(); info[k] = [off, len(by)]; blob.append(by); off += len(by)
        grupos.append(info)
    meta.update(centro=cen.tolist(), escala=esc, paleta=pal, grupos=grupos, fL=fatorL, fS=fatorS)
    if len(z['raso']) > 1:
        r = np.clip((z['raso'] + 4) / 5 * 255, 0, 255).astype(np.uint8); by = r.tobytes(); meta['raso'] = [off, r.shape[0]]; blob.append(by); off += len(by)
    open(C + nome + '.bin', 'wb').write(b''.join(blob)); json.dump(meta, open(C + nome + '.json', 'w')); print(nome, [(g['g'], g['nv'], g['nt'], g['nt1']) for g in grupos], 'paleta', len(pal), 'passo', passo, off // 1024, 'KB cru')
