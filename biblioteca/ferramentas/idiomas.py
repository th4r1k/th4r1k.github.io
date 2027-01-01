"""Outros idiomas. O português é a origem; cada idioma é um mapa de trechos, em idiomas/<língua>/<livro>.json.

    python3 idiomas.py en tchau-chupeta            # lista, numerado, o que falta traduzir
    python3 idiomas.py en tchau-chupeta < feito    # lê as linhas “número<tab>tradução” e guarda no mapa

O trecho é o texto entre etiquetas, com o negrito e os links de dentro. Se o português mudar, o trecho
deixa de casar, a montagem avisa e a página traduzida mostra o português daquele pedaço até alguém traduzir.
As frases que se repetem em todo livro ficam em idiomas/<língua>/_comum.json. Tradução “=” repete o original.
Os nomes, a busca e as frases da biblioteca ficam em idiomas/<língua>.json."""
import json, re, sys
import sys; sys.setrecursionlimit(20000)   # livros com blocos muito aninhados
from pathlib import Path

AQUI = Path(__file__).resolve().parent; BIB = AQUI.parent
DENTRO = {'a', 'b', 'strong', 'em', 'i', 'small', 'span', 'sup', 'sub', 'code', 'br', 'mark', 'abbr', 'time', 'kbd', 'q', 'cite', 'u', 's', 'wbr', 'var', 'dfn', 'samp', 'del', 'ins'}
ATRIB = re.compile(r'(\s(?:aria-label|aria-valuetext|aria-roledescription|alt|title|placeholder|data-txt|data-anota|data-l|data-rotulo|data-label)=)("[^"]*"|\'[^\']*\')')
CORTE = re.compile(r'(<!--.*?-->|<style\b.*?</style>|<script\b.*?</script>|<template\b.*?</template>|<[^>]+>)', re.S | re.I); LETRA = re.compile(r'[^\W\d_]')
BLOCOS = re.compile(r'<!--(cabeca|topo|fim)-->.*?<!--/\1-->\n?', re.S); JS = re.compile(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"|`(?:[^`\\]|\\.)*`")
chave = lambda t: re.sub(r'\s+', ' ', t).strip()
gente = lambda t: bool(re.search(r'[À-ÿ]|[^\W\d_]{2,}[,.:;!?]? [^\W\d_]|^\s?[A-Z][a-zà-ÿ]{2,}[.…]?\s?$', t)) and not re.fullmatch(r'[\w\-.#\[\]=:>~+*()\s"]*', t, re.A) or bool(re.fullmatch(r'\s?[A-ZÀ-Ý][a-zà-ÿ]+(?: [\wÀ-ÿ]+)*[.…:]?\s?', t))


def _passa(p, f):
    """chama f(trecho, tipo) em cada pedaço de texto da página e devolve a página com o que f responder"""
    guarda = []; p = BLOCOS.sub(lambda m: guarda.append(m[0]) or f'<!--@{len(guarda) - 1}-->', p); T = CORTE.split(p); sai = []; fila = []

    def solta(q):
        """q: pedaços seguidos de texto e etiquetas de dentro da linha. Etiqueta sem par corta o trecho"""
        pilha, corta = [], set()
        for k, x in enumerate(q):
            m = re.match(r'<(/?)(\w+)', x)
            if not m or m[2].lower() in ('br', 'wbr'): continue
            if not m[1]: pilha.append((m[2], k))
            elif pilha and pilha[-1][0] == m[2]: pilha.pop()
            else: corta.add(k)
        corta |= {k for _, k in pilha}
        if corta:
            r, g = '', []
            for k, x in enumerate(q):
                if k in corta: r += solta(g) + x; g = []
                else: g.append(x)
            return r + solta(g)
        txt = ''.join(q)
        if not LETRA.search(re.sub(r'<[^>]+>', '', txt)): return txt
        while q and not LETRA.search(q[0]) or q and q[0].startswith('<'):       # tira das pontas o que não é texto
            if q[0].startswith('<') and not q[0].startswith('</') and not q[0].startswith('<!') and not q[0][1:3].lower() in ('br', 'wb'):
                n, nome = 0, re.match(r'<(\w+)', q[0])[1]
                for k, x in enumerate(q):
                    m = re.match(r'<(/?)(\w+)', x)
                    if m and m[2] == nome: n += -1 if m[1] else 1
                    if not n: break
                else: break
                resto = q[k + 1:]
                if not LETRA.search(re.sub(r'<[^>]+>', '', ''.join(resto))) or _soltos(q): return q[0] + solta(q[1:k]) + q[k] + solta(resto)      # um elemento só, ou elementos lado a lado
                break
            if q[0].startswith('<') or not q[0].strip(): return q[0] + solta(q[1:])
            break
        fim = ''
        while q and (not q[-1].strip() or re.match(r'<(br|wbr)\b', q[-1])): fim = q.pop() + fim
        t = ''.join(q); a = re.match(r'\s*', t)[0]; z = re.search(r'\s*$', t)[0]; return a + f(t.strip(), 'html') + z + fim

    def _soltos(q):
        n = 0
        for x in q:
            if x.startswith('</'): n -= 1
            elif x.startswith('<'): n += not re.match(r'<(br|wbr)\b|<!', x)
            elif not n and re.search(r'\w', x): return False
        return True
    svg = 0
    for x in T:
        nome = re.match(r'</?(\w+)', x); nome = nome[1].lower() if nome else ''
        if x.startswith('<') and not x.startswith('<!--') and nome not in ('style', 'template', 'script'): x = ATRIB.sub(lambda m: m[1] + m[2][0] + (f(m[2][1:-1], 'atributo') if LETRA.search(m[2]) else m[2][1:-1]) + m[2][0], x)
        if x.startswith('<') and nome not in DENTRO: sai.append(solta(fila)); fila = []; sai.append(_script(x, f) if nome == 'script' else x)
        elif x: fila.append(x)
    sai.append(solta(fila)); return re.sub(r'<!--@(\d+)-->', lambda m: guarda[int(m[1])], ''.join(sai))


def _aspas(antes, depois, a):
    """protege a aspa que fecha o texto do código e devolve os espaços das pontas"""
    if antes == depois: return antes
    depois = re.sub(r'(?<!\\)' + a, '\\' + a, depois.strip()); return re.match(r'\s*', antes)[0] + depois + re.search(r'\s*$', antes)[0]


def confere(p):
    """os scripts da página traduzida ainda são código válido? (precisa do node)"""
    import shutil, subprocess
    if not shutil.which('node'): return ''
    for x in re.findall(r'<script(?![^>]*(?:src=|json))[^>]*>(.*?)</script>', BLOCOS.sub('', p), re.S | re.I):
        r = subprocess.run(['node', '--input-type=module', '--check'], input=x, text=True, capture_output=True)
        if r.returncode: return r.stderr[:300]
    return ''


def _script(x, f):
    a = x.index('>') + 1; z = x.rindex('</'); corpo = x[a:z]
    if 'pc-dados' in x[:a]:
        Q = json.loads(corpo)
        for q in Q: q['p'] = f(q['p'], 'json'); q['o'] = [f(o, 'json') for o in q['o']]; q['r'] = f(q['r'], 'json')
        return x[:a] + json.dumps(Q, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + x[z:]
    if 'src=' in x[:a] or 'ld+json' in x[:a]: return x
    return x[:a] + JS.sub(lambda m: m[0][0] + (_aspas(m[0][1:-1], f(m[0][1:-1], 'js' if gente(m[0][1:-1]) else 'talvez'), m[0][0]) if gente(m[0][1:-1]) or ' ' in m[0][1:-1] else m[0][1:-1]) + m[0][0], corpo) + x[z:]


def trechos(p):
    r = {}; _passa(p, lambda t, k: (k == 'talvez' or r.setdefault(chave(t), k), t)[1]); return r


def mapa(lingua, nome):
    f = AQUI / 'idiomas' / lingua / f'{nome}.json'; return {**(json.loads((f.parent / '_comum.json').read_text(encoding='utf8')) if nome[0] != '_' else {}), **json.loads(f.read_text(encoding='utf8'))} if f.exists() else None


def traduz(p, M, falta=None):
    """troca cada trecho pelo do mapa. falta: lista que recebe o que não tem tradução. Chave “cru:...” troca um pedaço do código, tal como está"""
    for a, b in M.items():
        if a.startswith('cru:'):
            if a[4:] in p: p = p.replace(a[4:], b)
            elif falta is not None: falta.append(a)
    def f(t, k):
        q = chave(t)
        if q in M: return t if chave(M[q]) == q else M[q]      # igual nas duas línguas: fica como está, com as quebras de linha
        if falta is not None and k != 'talvez' and (k != 'js' or re.search('[À-ÿ]', q)): falta.append(q)
        return t
    return _passa(p, f)


def codigo(js, M):
    """arquivo .js de um livro com textos dentro. Mapa em idiomas/<língua>/<livro>.<arquivo>.json; as chaves “cru:...” valem para pedaços do código"""
    falta = [a[4:] for a in M if a.startswith('cru:') and a[4:] not in js]
    for a, b in M.items():
        if a.startswith('cru:'): js = js.replace(a[4:], b)
    if falta: print(f'   {len(falta)} pedaços de código não casaram, como “{falta[0][:70]}”')
    def g(m):
        a = m[0][0]; t = m[0][1:-1]; q = t.replace('\\' + a, a); return a + M[q].replace('\\', '\\\\').replace(a, '\\' + a) + a if q in M else m[0]
    return JS.sub(g, js)


def entre(p, lingua):
    """link de um livro para outro fica na mesma língua, se o outro já foi traduzido"""
    return re.sub(r'(<a\s[^>]*?href=["\'])/biblioteca/([a-z0-9-]+)/(?=[#"\'])', lambda m: f'{m[1]}/{lingua}/biblioteca/{m[2]}/' if (AQUI / 'idiomas' / lingua / f'{m[2]}.json').exists() else m[0], p)


def fora(p, ident, lingua='en'):
    """a página muda de pasta: endereços relativos passam a apontar para o original"""
    def u(e):
        if re.match(r'[a-z][a-z0-9+.-]*:|[/#$]|$', e, re.I): return e
        c = ['biblioteca', ident]
        while e.startswith(('../', './')):
            if e.startswith('../'): c.pop()
            e = e.split('/', 1)[1]
        return '/' + '/'.join(c + [e])
    p = re.sub(r'(\s(?:src|href|poster|data-src)=["\'])([^"\']*)', lambda m: m[1] + u(m[2]), p); p = entre(p, lingua); return re.sub(r'(url\(["\']?)([^)"\']+)', lambda m: m[1] + u(m[2]), p)


if __name__ == '__main__':
    lingua, nome = sys.argv[1:3]; p = (AQUI / 'pagina.html' if nome == '_pagina' else BIB / nome / 'index.html').read_text(encoding='utf8'); T = trechos(p); C = mapa(lingua, '_comum') or {}; M = mapa(lingua, nome) or dict(C); resta = [t for t in T if t not in M]
    if sys.stdin.isatty() or len(sys.argv) > 3:
        for i, t in enumerate(resta): print(f'{i}\t{"js " if T[t] == "js" else ""}{t}')
    else:
        M = {k: v for k, v in M.items() if (k in T or k.startswith('cru:')) and C.get(k) != v}
        for l in sys.stdin:
            if '\t' in l: i, v = l.rstrip('\n').split('\t', 1); M[resta[int(i)]] = resta[int(i)] if v == '=' else v
        for k, v in M.items() if not nome.startswith('_') else ():      # as etiquetas têm de ser as mesmas
            if sorted(re.findall(r'<[^>]+>', k)) != sorted(re.findall(r'<[^>]+>', v)): print('ETIQUETAS', k[:90], '→', v[:90])
        (AQUI / 'idiomas' / lingua / f'{nome}.json').write_text(json.dumps(M, ensure_ascii=False, indent=0), encoding='utf8'); print(len(M), 'guardados; faltam', len([t for t in T if t not in M and t not in C]))
