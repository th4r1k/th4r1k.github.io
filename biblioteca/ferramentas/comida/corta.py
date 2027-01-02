"""Recorta as camadas de roda.py e milho.py: some com a emenda da sombra, corta a sobra e grava em WebP.
Uso: python3 corta.py pasta [pasta…] (a última ganha). No fim mostra as posições, em % do quadro, para o CAM da página."""
import json, os, re, sys
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent; SAI = AQUI.parent.parent / 'alimentacao/prato'; SAI.mkdir(exist_ok=True); Q = 28.0
FRUTA = ('laranja', 'mamao', 'banana', 'melancia', 'goiaba', 'maca', 'uva'); MILHO = ('espiga', 'lata', 'salgadinho')
# centro de cada parte do prato, em cm, tirado de comidas.py
fonte = (AQUI / 'comidas.py').read_text(encoding='utf8'); CENTRO = {m[1]: eval(m[2]) for m in re.finditer(r'\b([ABCDF]) = (\([^)]*\))', fonte)}
ZONA = {n.replace('_', '-'): CENTRO[z] for z, l in re.findall(r'\*\*_z\((\w), ([^)]*)\)', fonte) for n in re.findall(r'(\w+)=', l)}


def passo(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def some(a, m):
    """apaga a sombra onde m vai a zero; a comida, opaca, fica"""
    al = a[..., 3]; op = passo((al - .80) / .15); a[..., 3] = al * (m * (1 - op) + op); a[..., 3][a[..., 3] < .012] = 0; return a


def grava(a, nome, lado=None, k=1., caixa=None):
    b = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').crop(caixa) if caixa else Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    b = b.resize((lado, lado) if lado else (max(1, round(b.width * k)), max(1, round(b.height * k))), Image.LANCZOS); b.save(SAI / f'{nome}.webp', quality=80, method=6, alpha_quality=80)


if __name__ == '__main__':
    achados = {a.stem: a for p in sys.argv[1:] for a in sorted(Path(p).glob('*.png'))}; CAM = {}
    for n, arq in sorted(achados.items()):
        im = Image.open(arq).convert('RGBA'); px = im.width; a = np.asarray(im).astype(np.float32) / 255; y, x = np.mgrid[0:px, 0:px]; beira = np.minimum.reduce([x, y, px - 1 - x, px - 1 - y]) / px
        if n in MILHO:
            a = some(a, passo(beira / .09)); o = np.argwhere(a[..., 3] > .9); c0, c1 = (o.min(0) + o.max(0)) / 2; l = int(max(o.max(0) - o.min(0)) * 1.22); X0, Y0 = round(c1 - l / 2), round(c0 - l / 2)
            q = np.zeros((l, l, 4), np.float32); u0, v0 = max(0, X0), max(0, Y0); u1, v1 = min(px, X0 + l), min(px, Y0 + l); q[v0 - Y0:v1 - Y0, u0 - X0:u1 - X0] = a[v0:v1, u0:u1]
            yy, xx = np.mgrid[0:l, 0:l]; grava(some(q, passo(np.clip(1 - np.hypot(xx - l / 2, yy - l / 2) / (l / 2), 0, 1) / .30)), 'milho-' + n, 500); continue
        if n == 'prato': grava(some(a, passo(beira * Q / 2.2)), n, k=min(1, 1000 / px)); continue
        cx, cy = (0, 0) if n in FRUTA else ZONA[n]; X = ((x + .5) / px - .5) * Q; Y = (.5 - (y + .5) / px) * Q; m = np.ones((px, px), np.float32)
        for lim, d in ((cx - 7.4, X - (cx - 7.4)), (cx + 9.4, (cx + 9.4) - X), (cy - 9.4, Y - (cy - 9.4)), (cy + 7.4, (cy + 7.4) - Y)):
            if abs(lim) < Q / 2: m *= passo(d / 1.5)
        a = some(a, m); bb = Image.fromarray((a[..., 3] > 4 / 255).astype(np.uint8) * 255).getbbox(); grava(a, n, k=min(1, 920 / px), caixa=bb); l, t, w = bb[0] / px * 100, bb[1] / px * 100, (bb[2] - bb[0]) / px * 100
        if n in FRUTA: e = .84; l, t, w = max(-2.2, (l - 50) * e + 50 - 10.1 / Q * 100), (t - 50) * e + 50 + 9.3 / Q * 100, w * e      # a fruta vai para a beirada, embaixo à esquerda
        CAM[n] = [round(l, 2), round(t, 2), round(w, 2)]
    print(json.dumps(CAM, separators=(',', ':')))
