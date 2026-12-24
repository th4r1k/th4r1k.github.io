"""Títulos, âncoras e texto de cada livro, e o índice da busca."""
import json, re, unicodedata
from collections import Counter, defaultdict
from bs4 import BeautifulSoup, Comment, NavigableString

PARADAS = set('''a ao aos aquela aquelas aquele aqueles aquilo as ate cada com como da das de dela delas dele deles depois do dos e ela elas ele eles em entre era essa essas esse esses esta estas este estes eu foi for foram ha isso isto ja la lhe lhes mais mas me mesmo meu minha muito na nao nas nem no nos nossa nosso num numa o os ou para pela pelas pelo pelos por porque qual quando que quem se seja sem ser seu seus sua suas so sao tambem tao te tem tinha um uma umas uns voce voces'''.split())


PARADAS_PT = PARADAS; PARADAS_EN = set('a about above after again all also am an and any are as at be because been before being below between both but by can could did do does down each few for from further had has have he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your'.split()); LINGUA = 'pt'


def idioma(l):
    global LINGUA, PARADAS; LINGUA = l; PARADAS = PARADAS_EN if l == 'en' else PARADAS_PT


def simples(t):
    """minúsculas e sem acento"""
    return ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))


def raiz(p):
    """singular aproximado. A mesma regra existe em estante.js: mudou aqui, mude lá"""
    if LINGUA == 'en': return p if len(p) < 4 or not p.endswith('s') or p[-2] in 'sui' else p[:-3] + 'y' if p.endswith('ies') and len(p) > 4 else p[:-1]
    r = _um(p); return r[:-1] if len(r) > 4 and r.endswith('re') else r      # árvore e árvores


def _um(p):
    if len(p) < 4 or p[-1] != 's' or p[-2] == 's' or p in ('deus', 'zeus') or re.search(r'[^aeo]us$|[^aeou]is$', p): return p      # vírus, lápis
    for a, b in (('oes', 'ao'), ('aes', 'ao'), ('ais', 'al'), ('eis', 'el'), ('ois', 'ol'), ('uis', 'ul'), ('ns', 'm'), ('res', 'r'), ('zes', 'z')):
        if p.endswith(a) and len(p) > len(a) + 1: return p[:-len(a)] + b
    return p[:-1]


def palavras(t):
    t = re.sub(r'[^\W_]+', lambda m: 'noh' if m[0] in ('nó', 'nós') else m[0], unicodedata.normalize('NFC', t).lower())      # o nó da corda não é o “no” que a busca ignora
    return [raiz(p) for p in re.findall(r'[a-z0-9]+', simples(t)) if p not in PARADAS and (len(p) > 1 or p.isdigit())]


FORA = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<template\b.*?</template>|<!--.*?-->|<svg\b.*?</svg>)', re.S | re.I)


def ancoras(p):
    """dá id aos h2 e h3 que não têm, para a busca poder abrir a página no lugar certo"""
    usados = set(re.findall(r'\bid=["\']([^"\']+)', p)); partes = FORA.split(p)

    def poe(m):
        if re.search(r'\sid=', m[2]): return m[0]
        t = re.sub(r'<[^>]+>', ' ', m[3]); s = re.sub(r'[^a-z0-9]+', '-', simples(__import__('html').unescape(t))).strip('-')[:46].strip('-') or 'parte'; i = 's-' + s; n = 2
        while i in usados: i = f's-{s}-{n}'; n += 1
        usados.add(i); return f'<{m[1]} id="{i}"{m[2]}>{m[3]}</{m[1]}>'
    for k in range(0, len(partes), 2): partes[k] = re.sub(r'<(h[23])((?:\s[^>]*)?)>(.*?)</\1>', poe, partes[k], flags=re.S | re.I)
    return ''.join(partes)


def titulo(h):
    """texto de um título, sem número de capítulo solto na frente nem enfeites"""
    h = BeautifulSoup(str(h), 'lxml')
    for x in h.select('svg,script,style,.so-leitor,[aria-hidden=true],.sev,.tag,.badge,.v'): x.extract()
    t = re.sub(r'\s+', ' ', h.get_text(' ')).strip(); t = re.sub(r'\s+([,.;:?!»”)])', r'\1', t)
    return re.sub(r'^(?:cap[ií]tulo\s+)?\d{1,2}(?:\.\d+)?[.)]?\s+(?=[^\W\d_])', '', t, flags=re.I) or t


def secoes(p):
    """[(id, título, nível, texto)], na ordem da página. A primeira é a abertura, sem id"""
    b = BeautifulSoup(p, 'lxml'); corpo = b.body
    for x in corpo.select('script,style,template,svg,bib-topo,bib-fim,noscript'): x.extract()
    r = [['', '', 1, []]]; h1 = corpo.find('h1'); dentro = None
    for n in corpo.descendants:
        if getattr(n, 'name', None) in ('h2', 'h3') and not n.find_parent(['dialog', 'nav']):
            t = titulo(n); i = n.get('id')
            if not i:
                q = n.parent
                while q is not None and q.name != 'body' and not q.get('id'): q = q.parent
                i = q.get('id') if q is not None and q.name != 'body' else None
            if t and i: r.append([i, t, int(n.name[1]), []]); dentro = n
        elif isinstance(n, NavigableString) and not isinstance(n, Comment):
            if n.find_parent(['h1', 'nav', 'button', 'dialog']) or (dentro is not None and dentro in n.parents): continue
            r[-1][3].append(str(n))
    return [(i, t, k, ' '.join(x)) for i, t, k, x in r if simples(t) not in ('sumario', 'indice', 'rota de estudo')]      # lista de capítulos não é capítulo


def indexa(livros, paginas):
    """livros: lista do acervo; paginas: {id: html}. Devolve (índice, pedaços por letra)"""
    ind, post, ns = [], defaultdict(dict), 0
    for x in livros:
        S = secoes(paginas[x['id']]); n = 0; cap = []
        for k, (i, t, niv, txt) in enumerate(S):
            w = palavras(txt); n += len(re.findall(r'\w+', txt)); c = Counter(w); c.update({q: 3 for q in palavras(t)})
            for q, v in c.items():
                if len(q) < 25: post[q][ns + k] = 1 if v > 2 else 0
            if k: cap.append([i, t] if niv == 2 else [i, t, 3])
        ind.append(dict(id=x['id'], min=max(3, round(n / 200)), cap=cap)); ns += len(S)
    lim = ns * .35; ped = defaultdict(dict)
    for q in sorted(post):
        if len(post[q]) > lim: continue
        d, a = [], 0
        for s in sorted(post[q]): v = s * 2 + post[q][s]; d.append(v - a); a = v     # seção * 2 + (aparece bastante?), em diferenças
        ped['0' if q[0].isdigit() else q[0]][q] = d
    return ind, ped, ns
