"""Os compêndios (Matemática, Física, Química, Biologia) em outros idiomas: muitos arquivos, com fórmulas.

    python3 idiomas/compendio.py en matematica

Refaz <língua>/<app>/ com index.html, js/, livro/ e dados/; o resto (css, letras, KaTeX, ícones) vem da pasta do original.
idiomas/<língua>/<app>.json tem "trechos" (texto), "texto" (o que vai em \\text{} nas fórmulas), "formulas" (pares trocados
dentro das fórmulas, com expressão regular, por capítulo ou em "*") e "depois" (pedaços do código, já com os trechos trocados); "fim" troca pedaços do resultado pronto.
O que falta traduzir sai em português e é contado no fim."""
import hashlib, html, json, re, subprocess, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(RAIZ / 'biblioteca/ferramentas'))
import idiomas as I
import seo
SITE = 'https://th4r1k.github.io'
FORM = re.compile(r'(<(span|div|p) class="(?:m|md)"[^>]*>)(.*?)(</\2>)', re.S)
# ]a, b[ do português vira (a, b)
ABRE = re.compile(r'(?<![\w}^)])\](?=[^\[\]]{1,25},\s?[^\[\],]{1,25}[\[\]])'); FECHA = re.compile(r'([(\[][^()\[\]]{1,25},\s?[^()\[\],]{1,25})\[')


def formula(x, D, cap):
    x = x.replace('{,}', '.')
    x = re.sub(r'\\text(bf|rm|it)?\{([^{}]*)\}', lambda m: f'\\text{m[1] or ""}{{{D.get("texto", {}).get(m[2], m[2])}}}', x)
    if cap not in D.get('sem_intervalo', []): x = FECHA.sub(r'\1)', ABRE.sub('(', x))
    for c in ('*', cap):
        for a, b in D.get('formulas', {}).get(c, []): x = re.sub(a, b, x)
    return x

NUM = re.compile(r'(>[\s(≈~<]*[−+\-±]?)(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+(?:e[+−-]?\d+)?)(?=[\s)…%°]*<)')
numero = lambda m: m[1] + m[2].translate(str.maketrans('.,', ',.'))
def celulas(p, o):
    """Textos iguais aos do original que têm número à brasileira (células como 88,0 d ou 1 084,6): vírgula vira ponto, milhar ganha vírgula."""
    limpa = lambda x: re.split(r'<[^>]*>', FORM.sub('<>', x))
    PT = {t for t in limpa(o) if re.search(r'\d,\d|\d[\u00a0\u202f\u2009 ]\d{3}(?!\d)|\d\.\d{3}(?!\d)', t) and not re.search(r'[A-Za-zà-ÿ]{4}', t)}
    def troca(t):
        if t not in PT: return t
        t = re.sub(r'(?<=\d)\.(?=\d{3}(?!\d))', '\x00', t); t = re.sub(r'(?<=\d),(?=\d)', '\x04', t); t = t.replace('\x00', '\x05')
        return re.sub(r'(?<![\d\x04\x05])(?<!\d[\u00a0\u202f\u2009 ])(\d{1,3})[\u00a0\u202f\u2009 ](\d{3})(?!\d)', '\\1\x05\\2', t)   # \x04 e \x05: ponto e vírgula já resolvidos
    F = []; p = FORM.sub(lambda m: F.append(m[0]) or f'<\x01{len(F) - 1}>', p); p = re.sub(r'(?<=>)[^<>]+(?=<)', lambda m: troca(m[0]), p)
    return re.sub('<\x01(\\d+)>', lambda m: F[int(m[1])], p)


precisa = lambda x: bool(re.search(r'[A-Za-zÀ-ÿ]{2}', re.sub(r'<[^>]*>', '', FORM.sub(' ', x)))) and not re.search(r'\\[a-zA-Z]', FORM.sub(' ', x))


def busca(S):
    """dados/busca.json: cada seção do livro com o texto corrido e os nomes dos quadros; as fórmulas viram texto simples."""
    js = (S / 'js/livro.js').read_text(encoding='utf8')
    if '/*PLANO*/' not in js: return busca2(S)
    plano = js[js.index('/*PLANO*/'):js.index('/*/PLANO*/')]; L = []; F = []
    for f in sorted((S / 'livro').glob('*.html')):
        for m in re.finditer(r'<h3 class="st" id="([^"]+)">(?:<span class="n">.*?</span>)?<span>(.*?)</span></h3>(.*?)(?=<h3 class="st"|\Z)', f.read_text(encoding='utf8'), re.S):
            def texto(x):
                def form(k): F.append(html.unescape(k[1])); return f' \x01{len(F) - 1}\x02 ' if k[0].startswith('<div') else f'\x01{len(F) - 1}\x02'
                x = re.sub(r'<(?:span|div) class="[mM]\w*">(.*?)</(?:span|div)>', form, x, flags=re.S); x = re.sub(r'<svg.*?</svg>', ' ', x, flags=re.S)
                return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'</(?:p|td|th|li|div|h\d|tr|b)>|<br>', ' ', x))).split())
            teo = ' | '.join(texto(b) for b in re.findall(r'<p class="bx-t"><b>(.*?)</b>', m[3], re.S)); L.append([m[1], texto(m[2]), texto(m[3])] + ([teo] if teo else []))
    r = subprocess.run(['node', '-e', plano + ";process.stdout.write(JSON.stringify(JSON.parse(require('fs').readFileSync(0,'utf8')).map(x=>planoTex(x))))"], input=json.dumps(F), capture_output=True, text=True, check=True)
    P = json.loads(r.stdout); L = [[re.sub('\x01(\\d+)\x02', lambda k: P[int(k[1])], x) for x in s] for s in L]
    (S / 'dados').mkdir(exist_ok=True); (S / 'dados/busca.json').write_text(json.dumps(L, ensure_ascii=False, separators=(',', ':')), encoding='utf8')


def busca2(S):
    """O mesmo para os livros que não levam as fórmulas à busca: [âncora, título, capítulo, texto]."""
    I_ = json.loads(re.search(r'id="indice">(.*?)</script>', (S / 'index.html').read_text(encoding='utf8'), re.S)[1]); L = []
    def texto(x):
        x = FORM.sub(' ', x); x = re.sub(r'<(svg|figure|button)\b.*?</\1>', ' ', x, flags=re.S)
        return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'</(?:p|td|th|li|div|h\d|tr|dt|dd|caption|figcaption)>|<br>', ' ', x))).split())
    for c in [c for p in I_ for c in p['c']]:
        h = (S / 'livro' / f"{c['n']:02d}.html").read_text(encoding='utf8'); i = h.find('<section id="'); t = {k[0]: k[1] for k in c['s']}
        L.append([f"c{c['n']}", c['t'], c['n'], texto(h[:i])])
        for m in re.finditer(r'<section id="([^"]+)"[^>]*>\s*<h2.*?</h2>(.*?)</section>', h, re.S): L.append([m[1], t.get(m[1], ''), c['n'], texto(m[2])])
    v = RAIZ / S.name / 'dados/busca.json'; v = {x[0] for x in json.loads(v.read_text(encoding='utf8'))} if v.exists() else None; L = [x for x in L if v is None or x[0] in v]   # as mesmas seções do original
    (S / 'dados').mkdir(exist_ok=True); (S / 'dados/busca.json').write_text(json.dumps(L, ensure_ascii=False, separators=(',', ':')), encoding='utf8')


def guarda(O, S, l, nome):
    """sw.js: os arquivos desta língua com a sua impressão digital; os comuns saem da pasta do original."""
    w = (O / 'sw.js').read_text(encoding='utf8'); A = json.loads(re.search(r'const ARQUIVOS = (\{.*?\});', w, re.S)[1])
    dig = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()[:12]; B = {a if (S / a).exists() else f'/{nome}/{a}': dig(S / a if (S / a).exists() else O / a) for a in A}
    w = re.sub(r'const ARQUIVOS = \{.*?\};', lambda m: 'const ARQUIVOS = ' + json.dumps(B, indent=1, ensure_ascii=False) + ';', w, flags=re.S)
    for a, b in [(f"'{nome}-", f"'{l}-{nome}-"), ("BASE + a + '?h='", "new URL(a, BASE).href + '?h='"), (" || !u.startsWith(BASE)) return;", ") return;"),
                 ("const a = u.slice(BASE.length) || 'index.html';", "const a = u.startsWith(BASE) ? u.slice(BASE.length) || 'index.html' : u.startsWith(self.location.origin) ? u.slice(self.location.origin.length) : '';")]:
        assert a in w, a; w = w.replace(a, b)
    (S / 'sw.js').write_text(w, encoding='utf8')


def _nome(x):
    import unicodedata as u
    return ''.join(c for c in u.normalize('NFD', re.sub(r'<[^>]+>', '', re.search(r'<td[^>]*>(.*?)</td>', x, re.S)[1])).lower() if c.isalnum() or c == ' ')


def glossario(p):
    """Verbetes <li><strong>Nome</strong>: …</li> agrupados por letra em <h4>: refaz a ordem alfabética na outra língua."""
    import unicodedata as u
    if '<li><strong>' not in p:   # glossário em tabela: ordena as linhas pela primeira célula
        if p.count('<tbody>') > 1:   # uma tabela por faixa de letras (A to B, C…): cada linha vai para a faixa da sua letra
            L = sorted((x for t in re.findall(r'<tbody>(.*?)</tbody>', p, re.S)[1 if 'id="como-usar"' in p else 0:] for x in re.findall(r'<tr>.*?</tr>', t, re.S)), key=lambda x: _nome(x))
            def faixa(m):
                k = re.search(r'<span class="t">([A-Z])(?: to ([A-Z]))?</span>', m[0])
                if not k: return m[0]
                a, b = k[1].lower(), (k[2] or k[1]).lower(); return re.sub(r'(<tbody>).*?(</tbody>)', lambda t: t[1] + ''.join(x for x in L if a <= _nome(x)[0] <= b) + t[2], m[0], count=1, flags=re.S)
            return re.sub(r'<section .*?</section>', faixa, p, flags=re.S)
        i, f = p.index('<tbody>') + 7, p.index('</tbody>'); nome = lambda x: ''.join(c for c in u.normalize('NFD', re.sub(r'<[^>]+>', '', re.search(r'<td[^>]*>(.*?)</td>', x, re.S)[1])).lower() if c.isalnum() or c == ' ')
        return p[:i] + ''.join(sorted(re.findall(r'<tr>.*?</tr>', p[i:f], re.S), key=nome)) + p[f:]
    chave = lambda x: ''.join(c for c in u.normalize('NFD', re.sub(r'<[^>]+>', '', re.search(r'<strong>(.*?)</strong>', x, re.S)[1])).lower() if c.isalnum() or c == ' ')
    L = sorted(re.findall(r'<li><strong>.*?</li>', p, re.S), key=chave); G = {}
    for x in L: G.setdefault(chave(x)[0].upper(), []).append(x)
    i, f = p.index('<h4>'), p.rindex('</ul>') + 5
    return p[:i] + '\n'.join(f'<h4>{k}</h4>\n<ul>\n' + '\n'.join(v) + '\n</ul>' for k, v in sorted(G.items())) + p[f:]


def partes(p):
    """Pedaços de texto fixos do JavaScript: (posição, texto), inclusive os do meio dos modelos com ${}."""
    i=0;n=len(p);out=[];pilha=[];ini=None
    modo='c'
    while i<n:
        c=p[i]
        if modo=='c':
            if c=='/' and p[i+1:i+2]=='*': i=p.find('*/',i)+2; continue
            if c=='/' and re.search(r'[(,=:[!&|?{};]\s*$|=>\s*$|return\s*$',p[max(0,i-8):i]):
                m=re.match(r'/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n])+/[a-z]*',p[i:])
                if m: i+=len(m[0]); continue
            if c in '\'"':
                m=re.match(r"%s(?:\\.|[^%s\\])*%s"%(c,c,c),p[i:],re.S); out.append((i,m[0][1:-1])); i+=len(m[0]); continue
            if c=='`': pilha.append(0); modo='t'; ini=i+1; i+=1; continue
            if c=='{' and pilha: pilha[-1]+=1
            if c=='}' and pilha:
                pilha[-1]-=1
                if pilha[-1]==0: modo='t'; ini=i+1
            i+=1; continue
        if c=='\\': i+=2; continue
        if c=='`': out.append((ini,p[ini:i])); pilha.pop(); modo='c'; i+=1; continue
        if p[i:i+2]=='${': out.append((ini,p[ini:i])); pilha[-1]=1; modo='c'; i+=2; continue
        i+=1
    return out

def compendio(l, nome):
    D = json.loads((RAIZ / 'idiomas' / l / f'{nome}.json').read_text(encoding='utf8')); O = RAIZ / nome; S = RAIZ / l / nome; T = D['trechos']; falta = {}; usadas = set()
    for f in [O / 'index.html', *sorted((O / 'livro').glob('*.html')), *sorted((O / 'js').glob('*.js'))]:
        p = f.read_text(encoding='utf8'); fl = []; js = f.suffix == '.js'
        if js: p = '<script>' + p + '</script>'
        p = I.traduz(p, T, fl)
        if js:
            for a, b in D.get('js', []): p = p.replace(a, b)
            for a, b in D.get('js_re', []): p = re.sub(a, b, p)
        if js: p = re.sub(r'([\'"`])(?=(?:css|katex|fontes|icones|abertura|img)/|dados/(?!busca' + ''.join('|' + re.escape(x) for x in D.get('dados', {})) + '))', rf'\1/{nome}/', p[8:-9])
        else: p = FORM.sub(lambda m: m[1] + formula(m[3], D, f.stem) + m[4], NUM.sub(numero, celulas(p, f.read_text(encoding='utf8')) if '/livro/' in f.as_posix() else p)).replace('\x04', '.').replace('\x05', ',')
        if js: p = re.sub(r'(\.\d+(?:\\\\,\d+)*)|(?<![\d.,}])(\d{1,3}(?:\\\\,\d{3})+)(?!\d)', lambda m: m[1] or m[2].replace('\\\\,', '{,}'), p)
        for a, b in D.get('depois', {}).get(f.name, []):
            if isinstance(a, list): p, n = re.subn(re.escape(a[1]) + r'\{.*?\};', lambda m: a[1] + b + ';', p, count=1); a = '' if n else a[1]; b = ''   # troca a tabela inteira
            if not a: continue
            if a not in p: print(f'   {f.name}: não achei', a[:80])
            p = p.replace(a, b)
        if f.name in D.get('ordena', []): p = glossario(p)   # glossário na ordem alfabética desta língua
        T2 = D.get('partes', {}).get(f.name, {}) if js else {}
        for i, t in sorted(partes(p) if T2 else [], reverse=True):
            if t in T2: usadas.add((f.name, t)); p = p[:i + (p[i] in '\'"' and p[i + 1:].startswith(t))] + T2[t] + p[i + (p[i] in '\'"' and p[i + 1:].startswith(t)) + len(t):]
        for t in T2: (f.name, t) in usadas or print(f'   {f.name}: pedaço sem uso', t[:60])
        for a, b in D.get('fim', {}).get(f.name, []):   # acertos no texto já pronto (ordem das palavras, plurais)
            if a not in p: print(f'   {f.name}: fim, não achei', a[:80])
            p = p.replace(a, b)
        for a, b in D.get('fim_re', {}).get(f.name, []):
            p, n = re.subn(a, b, p); n or print(f'   {f.name}: fim_re, não achei', a[:80])
        if not js and l == 'en': p = re.sub(r'(?<=>)((?:≈ )?[−-]?\d[\d.,]*) a ([−-]?\d)', r'\1 to \2', p)   # faixas de números sozinhas numa célula
        if f.name == 'index.html': p = p.replace('<html lang="pt-BR">', f'<html lang="{l}">'); p = re.sub(r'((?:href|src)=")(?=(?:css|katex|fontes|icones|abertura|img)/)', rf'\1/{nome}/', p)
        d = S / f.relative_to(O); d.parent.mkdir(parents=True, exist_ok=True); d.write_text(p, encoding='utf8')
        n = sum(map(precisa, fl)); falta.update({f.name: n} if n else {})
    # dados traduzidos: cada texto igual ao da chave vira o da outra língua; o resto do arquivo fica como está
    for a, M in D.get('dados', {}).items():
        troca = lambda x: M.get(x, x) if isinstance(x, str) else [troca(y) for y in x] if isinstance(x, list) else {k: troca(y) for k, y in x.items()} if isinstance(x, dict) else x
        (S / 'dados').mkdir(exist_ok=True); (S / 'dados' / a).write_text(json.dumps(troca(json.loads((O / 'dados' / a).read_text(encoding='utf8'))), ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    # página: endereços, língua e o que vem do original
    f = S / 'index.html'; p = f.read_text(encoding='utf8')
    for a, b in D.get('pagina', []):
        if a not in p: print('   index.html: não achei', a[:80])
        p = p.replace(a, b)
    p = p.replace(f'rel="canonical" href="{SITE}/{nome}/"', f'rel="canonical" href="{SITE}/{l}/{nome}/"').replace('content="pt_BR"', 'content="en_US"').replace(f'{SITE}/{nome}/capa.jpg', f'{SITE}/{nome}/capa-{l}.jpg').replace(f'property="og:url" content="{SITE}/{nome}/"', f'property="og:url" content="{SITE}/{l}/{nome}/"')
    p = seo.app(p, l, nome)
    if D.get('macros'):      # nomes das funções nas fórmulas
        p = re.sub(r'(id="macros">)(.*?)(</script>)', lambda m: m[1] + json.dumps(json.loads(m[2]) | D['macros'], ensure_ascii=False, separators=(',', ':')) + m[3], p, flags=re.S)
    f.write_text(p, encoding='utf8')
    m = json.loads((O / 'manifest.webmanifest').read_text(encoding='utf8')); m.update(D['manifesto']); m['lang'] = l; m['id'] = f'/{l}/{nome}/'
    for i in m['icons']: i['src'] = f'/{nome}/' + i['src']
    (S / 'manifest.webmanifest').write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf8')
    busca(S); guarda(O, S, l, nome)
    print(f'{l}/{nome}:', sum(falta.values()), 'trechos em português', falta); return falta


if __name__ == '__main__': compendio(*sys.argv[1:3])
