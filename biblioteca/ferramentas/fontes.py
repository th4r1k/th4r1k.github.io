"""Troca as fontes do Google e do jsDelivr por cópias servidas aqui, com as mesmas espessuras e eixos pedidos pela página.

As fontes vêm dos pacotes @fontsource (npm install, nesta pasta). Só entra o que a página usa: para cada alfabeto do
pacote, a regra só é escrita se algum caractere da página precisar dele."""
import html, json, re, shutil
from functools import lru_cache
from pathlib import Path
from fontTools.ttLib import TTFont

AQUI = Path(__file__).resolve().parent
NM = AQUI / 'node_modules'
DESTINO = AQUI.parent / 'fontes'
usadas = set()      # arquivos que alguma página pede: o resto é apagado no fim


def _id(familia):
    return familia.lower().replace(' ', '-')


@lru_cache(None)
def _regras(css):
    """[(arquivo, faixa de caracteres, largura)] das @font-face de um css do @fontsource"""
    r = []
    for b in re.findall(r'@font-face\s*{(.*?)}', css.read_text(encoding='utf8'), re.S):
        u = re.search(r'url\(\./files/([^)]+\.woff2)\)', b)
        if not u: continue
        f = re.search(r'unicode-range:\s*([^;]+);', b); s = re.search(r'font-stretch:\s*([^;]+);', b)
        r.append((css.parent / 'files' / u[1], f[1].strip() if f else '', s[1] if s else ''))
    return r


@lru_cache(None)
def _letras(arq):
    return frozenset(TTFont(arq).getBestCmap())


def _faixa(txt):
    s = set()
    for p in txt.replace('U+', '').split(','):
        a, _, b = p.strip().partition('-')
        if a: s.update(range(int(a, 16), int(b or a, 16) + 1))
    return s


def caracteres(pagina):
    """tudo que a página pode escrever, contando entidades e escapes de javascript"""
    t = html.unescape(pagina)
    t += ''.join(chr(int(x, 16)) for x in re.findall(r'\\u([0-9a-fA-F]{4})', pagina))
    t += ''.join(chr(int(x, 16)) for x in re.findall(r'\\u\{([0-9a-fA-F]{1,5})\}', pagina))
    return {ord(c) for c in t}


def _face(nome, estilo, peso, regras, letras):
    r = []
    for arq, faixa, larg in regras:
        latim = re.search(r'-latin-(?!ext)', arq.name)
        if not latim and not (letras & _faixa(faixa) & _letras(arq)): continue
        usadas.add(arq.name); DESTINO.mkdir(exist_ok=True)
        if not (DESTINO / arq.name).exists(): shutil.copy(arq, DESTINO / arq.name)
        r.append(f"@font-face{{font-family:'{nome}';font-style:{estilo};font-weight:{peso};" + (f'font-stretch:{larg};' if larg else '')
                 + f"font-display:swap;src:url(../fontes/{arq.name}) format('woff2')" + (f';unicode-range:{faixa.replace(" ", "")}' if faixa else '') + '}')
    return r


def familia(nome, pesos, letras, eixos=(), apelido=None):
    """pesos: [(italico, '400' ou '400 700')]"""
    var, fixa = NM / '@fontsource-variable' / _id(nome), NM / '@fontsource' / _id(nome); r = []
    for it, peso in pesos:
        if fixa.exists() and not var.exists():
            css = fixa / f"{peso}{'-italic' if it else ''}.css"
        else:
            if not var.exists(): raise SystemExit(f'falta a fonte {nome}: npm install @fontsource-variable/{_id(nome)} (ou @fontsource/{_id(nome)}) em {AQUI}')
            e = next((x for x in ('opsz', 'wdth') if x in eixos), 'wght'); css = var / f"{e}{'-italic' if it else ''}.css"
        if not css.exists(): raise SystemExit(f'falta {css}')
        r += _face(apelido or nome, 'italic' if it else 'normal', peso, _regras(css), letras)
    return r


def do_google(url, letras):
    r = []
    for q in re.findall(r'family=([^&]+)', html.unescape(url)):
        nome, _, esp = q.partition(':'); nome = nome.replace('+', ' ')
        if not esp: r += familia(nome, [(0, '400')], letras); continue
        eixos, _, vals = esp.partition('@'); eixos = eixos.split(','); pesos = []
        for v in vals.split(';'):
            d = dict(zip(eixos, v.split(','))); pesos.append((d.get('ital') == '1', d.get('wght', '400').replace('..', ' ')))
        r += familia(nome, list(dict.fromkeys(pesos)), letras, eixos)
    return r


def do_jsdelivr(urls, letras):
    """<link> para css de @fontsource no jsDelivr"""
    r = []
    for u in urls:
        m = re.search(r'/@fontsource/([\w-]+)@[^/]+/(\d+)(-italic)?\.css', u)
        nome = {'source-serif-4': 'Source Serif 4', 'jetbrains-mono': 'JetBrains Mono', 'atkinson-hyperlegible': 'Atkinson Hyperlegible', 'bodoni-moda': 'Bodoni Moda'}.get(m[1]) or m[1].replace('-', ' ').title()
        r += familia(nome, [(bool(m[3]), m[2])], letras)
    return r


GOOGLE = re.compile(r'<link\b[^>]*href="(https://fonts\.googleapis\.com/css2\?[^"]+)"[^>]*>\s*')
IMPORTA = re.compile(r'@import\s+url\(\s*["\']?(https://fonts\.googleapis\.com/css2\?[^"\')]+)["\']?\s*\)\s*;?')
CDN = re.compile(r'<link\b[^>]*href="(https://cdn\.jsdelivr\.net/npm/@fontsource/[^"]+\.css)"[^>]*>\s*')
ARQ = re.compile(r'https://cdn\.jsdelivr\.net/npm/@fontsource(?:-variable)?/[^/]+/files/([\w.-]+\.woff2)')
PRE = re.compile(r'<link\b[^>]*rel="(?:preconnect|dns-prefetch)"[^>]*href="https://(?:fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)[^"]*"[^>]*>\s*')
MARCA = re.compile(r'<!--fontes ([^>]*?)-->.*?<!--/fontes-->\s*', re.S)


def troca(p):
    """devolve a página com as fontes daqui. Guarda num comentário o que foi pedido, para poder refazer"""
    letras = caracteres(p); m = MARCA.search(p)
    if m: ped = json.loads(html.unescape(m[1])); p = MARCA.sub('', p)
    else:
        ped = {'g': [html.unescape(u) for u in dict.fromkeys(GOOGLE.findall(p) + IMPORTA.findall(p))], 'c': list(dict.fromkeys(CDN.findall(p)))}
        for x in (GOOGLE, CDN, PRE): p = x.sub('', p)
        p = IMPORTA.sub('', p)
    regras = [x for u in ped['g'] for x in do_google(u, letras)] + do_jsdelivr(ped['c'], letras)
    for nome in ARQ.findall(p):      # @font-face que a própria página já traz
        a = next(iter(NM.glob(f'@fontsource*/*/files/{nome}')), None)
        if not a: raise SystemExit(f'falta {nome}')
        DESTINO.mkdir(exist_ok=True); shutil.copy(a, DESTINO / nome); usadas.add(nome)
    p = ARQ.sub(r'../fontes/\1', p); usadas.update(re.findall(r'\.\./fontes/([\w.-]+\.woff2)', p))
    if regras:
        bloco = f"<!--fontes {html.escape(json.dumps(ped), quote=False).replace('--', '-&#45;')}--><style>{''.join(regras)}</style><!--/fontes-->\n"
        i = re.search(r'<title', p, re.I).start(); p = p[:i] + bloco + p[i:]
    return p


def limpa():
    for a in DESTINO.glob('*.woff2'):
        if a.name not in usadas: a.unlink(); print('fonte sem uso:', a.name)


def licencas(titulos):
    """copyright de cada família usada nas páginas e nos títulos"""
    r = []
    for pac in sorted([*NM.glob('@fontsource-variable/*'), *NM.glob('@fontsource/*')], key=lambda x: x.name):
        if pac.name not in titulos and not any((pac / 'files' / n).exists() for n in usadas): continue
        t = next((x.strip() for x in (pac / 'LICENSE').read_text(encoding='utf8').splitlines() if re.match(r'\s*Copyright\b.*\d{4}', x)), '')
        if not t: t = TTFont(next(pac.glob('files/*-latin-*-normal.woff2')))['name'].getDebugName(0) or pac.name      # a licença do pacote não diz: a própria fonte diz
        r.append((pac.name, re.split(r'\s+[\w-]+(?:\[[\w,]+\])?\.ttf:', re.sub(r'\s+', ' ', t))[0]))
    return r
