#!/usr/bin/env python3
"""Monta o sitemap.xml e o robots.txt a partir das páginas publicadas.

Página publicada é todo HTML versionado que tem <link rel="canonical">.
As versões em outra língua saem dos próprios <link rel="alternate"> da página.
A data vem do último commit que mudou o arquivo."""
import html, re, subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = 'https://th4r1k.github.io'
FRAGMENTOS = ['/biblioteca/lista.html']        # pedaços de página, não páginas
VIZINHAS = [                                   # ilhas que moram em outro repositório
    ('/ferias/', [('x-default', '/ferias/'), ('pt', '/ferias/'), ('en', '/en/ferias/')]),
    ('/poker/', []),
]


def versionados():
    s = subprocess.run(['git', 'ls-files', '-z', '*.html'], cwd=RAIZ, capture_output=True, text=True, check=True)
    return [RAIZ / x for x in s.stdout.split('\0') if x]


def datas():
    """Dia do último commit de cada arquivo, e hoje para o que ainda não foi enviado."""
    s = subprocess.run(['git', 'log', '--format=c|%cI', '--name-only'], cwd=RAIZ, capture_output=True, text=True, check=True)
    d, dia = {}, ''
    for l in s.stdout.splitlines():
        if l.startswith('c|'): dia = l[2:12]
        elif l.strip(): d.setdefault(l.strip(), dia)
    hoje = subprocess.run(['git', 'log', '-1', '--format=%cI'], cwd=RAIZ, capture_output=True, text=True).stdout[:10]
    for l in subprocess.run(['git', 'status', '--porcelain'], cwd=RAIZ, capture_output=True, text=True).stdout.splitlines():
        d[l[3:].strip().strip('"')] = hoje
    return d


def paginas():
    D, fora = datas(), set(FRAGMENTOS)
    for f in versionados():
        t = f.read_text(encoding='utf8', errors='ignore')
        m = re.search(r'<link rel="canonical" href="([^"]+)"', t)
        if not m or 'content="noindex"' in t: continue
        c = f.relative_to(RAIZ).as_posix()
        endereco = SITE + '/' + (c[:-len('index.html')] if c.endswith('index.html') else c)
        if html.unescape(m[1]) != endereco: continue          # modelo ou fonte, não é a página servida
        alt = [(l, u) for l, u in re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', t)]
        yield {'url': html.unescape(m[1]), 'alt': alt, 'dia': D.get(str(f.relative_to(RAIZ)), ''),
               'peso': peso(html.unescape(m[1]))}


def peso(u):
    c = u[len(SITE):].strip('/').split('/')
    c = c[1:] if c[:1] == ['en'] else c
    return '1.0' if c == [''] else '0.9' if len(c) == 1 else '0.8' if len(c) == 2 else '0.6'


def main():
    fora = [{'url': SITE + u, 'alt': [(l, SITE + x) for l, x in a], 'dia': '', 'peso': peso(SITE + u)} for u, a in VIZINHAS]
    ps = sorted(list(paginas()) + fora, key=lambda p: (p['peso'] != '1.0', p['url']))
    L = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for p in ps:
        L.append('<url>')
        L.append(f'<loc>{p["url"]}</loc>')
        if p['dia']: L.append(f'<lastmod>{p["dia"]}</lastmod>')
        L.append(f'<priority>{p["peso"]}</priority>')
        for l, u in p['alt']: L.append(f'<xhtml:link rel="alternate" hreflang="{l}" href="{u}"/>')
        L.append('</url>')
    L.append('</urlset>')
    (RAIZ / 'sitemap.xml').write_text('\n'.join(L) + '\n', encoding='utf8')
    (RAIZ / 'robots.txt').write_text('\n'.join([
        'User-agent: *', 'Allow: /', *[f'Disallow: {x}' for x in FRAGMENTOS], '',
        f'Sitemap: {SITE}/sitemap.xml', '']), encoding='utf8')
    print(f'sitemap.xml: {len(ps)} páginas, {sum(len(p["alt"]) for p in ps)} ligações de idioma')


if __name__ == '__main__':
    main()
