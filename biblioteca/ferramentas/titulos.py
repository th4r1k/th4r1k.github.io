"""As letras dos títulos: cada lombada usa a fonte da própria página, recortada só com o que está escrito nela."""
import re, subprocess
from collections import defaultdict
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontes import NM, _id

PACOTES = set()      # famílias usadas nos títulos, para a lista de licenças
DEST = Path(__file__).resolve().parent.parent / 'fontes' / 'titulos'


def abre(nome, peso, larg):
    PACOTES.add(_id(nome))
    var, fixa = NM / '@fontsource-variable' / _id(nome) / 'files', NM / '@fontsource' / _id(nome) / 'files'
    if var.exists():
        eixo = 'wdth' if larg else next((e for e in ('opsz', 'wght') if list(var.glob(f'*-latin-{e}-normal.woff2'))), 'wght')
        a = next(var.glob(f'{_id(nome)}-latin-{eixo}-normal.woff2')); f = TTFont(a, recalcTimestamp=False); lim = {}
        for e in f['fvar'].axes: v = {'wght': peso, 'wdth': larg or 100, 'opsz': 28}.get(e.axisTag, e.defaultValue); lim[e.axisTag] = max(e.minValue, min(e.maxValue, v))
        return instancer.instantiateVariableFont(f, lim)
    a = fixa / f'{_id(nome)}-latin-{peso}-normal.woff2'
    if not a.exists(): a = min(fixa.glob(f'{_id(nome)}-latin-*-normal.woff2'), key=lambda x: abs(int(re.search(r'-(\d+)-normal', x.name)[1]) - peso))
    return TTFont(a, recalcTimestamp=False)


def faz(livros, extra):
    """grava um woff2 por letra e devolve ({id: classe}, css). extra: [(classe, fonte, peso, texto)]"""
    DEST.mkdir(parents=True, exist_ok=True); g = defaultdict(set); de = {}
    for x in livros: k = tuple(x['fonte']); g[k].update(x['nome']); de[x['id']] = k
    nomes, css, usados = {}, [], set()
    for k in sorted(g, key=str): nomes[k] = 'l-' + _id(k[0]).replace('-', '')[:3] + ''.join(p[0] for p in _id(k[0]).split('-')[1:]) + str(k[1] // 100) + (f'-{k[2]}' if len(k) > 2 else '')
    assert len(set(nomes.values())) == len(nomes), nomes
    fila = [(nomes[k], *k[:2], k[2] if len(k) > 2 else None, ''.join(sorted(g[k]))) for k in nomes] + [(c, f, p, None, ''.join(sorted(set(t)))) for c, f, p, t in extra]
    for c, fonte, peso, larg, txt in fila:
        f = abre(fonte, peso, larg); o = subset.Options(); o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']; o.hinting = False; o.name_IDs = [0, 13, 14]; o.notdef_outline = True
        s = subset.Subsetter(o); s.populate(text=txt); s.subset(f); falta = {ord(q) for q in txt} - set(f.getBestCmap()) - {32}
        if falta: raise SystemExit(f'{fonte} não tem {[chr(q) for q in falta]}')
        for n, v in ((1, c), (2, 'Regular'), (4, c), (6, c)): f['name'].setName(v, n, 3, 1, 0x409)      # recorte não leva o nome da fonte original
        f.flavor = 'woff2'; f.save(DEST / f'{c}.woff2'); usados.add(f'{c}.woff2'); css.append(f'@font-face{{font-family:{c};src:url(/biblioteca/fontes/titulos/{c}.woff2);font-display:swap}}.{c}{{font-family:{c}}}')
    for a in DEST.glob('*.woff2'):
        if a.name not in usados: a.unlink()
    return {i: nomes[k] for i, k in de.items()}, ''.join(css)
