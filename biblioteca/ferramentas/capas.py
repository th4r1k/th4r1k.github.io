#!/usr/bin/env python3
"""Faz ../capas/<id>.jpg, a imagem que aparece quando alguém compartilha um livro, e ../icone-180.png. Refaça quando mudar nome, cor, letra ou desenho.

    python3 -m http.server 8000      # na raiz do repositório, em outro terminal
    python3 monta.py && python3 capas.py          # ou só alguns: capas.py sono memoria
Precisa do Playwright, do Pillow e do Chrome."""
import html, io, json, re, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import desenhos

BIB = Path(__file__).resolve().parent.parent; L = json.loads((BIB / 'acervo.json').read_text(encoding='utf8'))['livros']; so = sys.argv[1:]
CLASSE = dict(re.findall(r'data-l="([\w-]+)"[^>]*><b class="([\w-]+)"', (BIB / 'lista.html').read_text(encoding='utf8')))
CSS = (BIB / 'estante.css').read_text(encoding='utf8') + '''
@font-face{font-family:Atkinson;src:url(/inicio/fontes/atkinson.woff2) format("woff2");font-weight:200 800}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden}
.capa{position:relative;width:1200px;height:630px;background:linear-gradient(90deg,#0003,#ffffff24 12px,#0000 30px,#0003 34px,#0000 40px),var(--c);color:var(--t);padding:58px 60px 0 100px}
.capa b{display:block;font-weight:400;font-size:var(--s,112px);line-height:1.03;max-width:var(--l,960px);letter-spacing:-.005em;text-wrap:balance}
.capa p{position:absolute;left:100px;bottom:122px;width:610px;font:500 34px/1.32 Atkinson;text-wrap:balance}
.capa i{position:absolute;left:100px;bottom:52px;font:400 34px/1 l-bib;color:var(--t);border-top:3px solid var(--f);padding-top:17px;width:610px}
.capa .des{position:absolute;right:64px;bottom:52px;width:350px;height:350px;color:var(--t)}'''

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport={'width': 1200, 'height': 630}); g.goto('http://localhost:8000/biblioteca/icone.svg'); (BIB / 'capas').mkdir(exist_ok=True)
    if not so:
        g.set_viewport_size({'width': 180, 'height': 180}); g.goto('http://localhost:8000/biblioteca/'); g.set_content('<base href="http://localhost:8000/"><style>body{margin:0}img{display:block;width:180px;height:180px}</style><img src="/biblioteca/icone.svg">'); g.wait_for_timeout(300)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(BIB / 'icone-180.png'); g.set_viewport_size({'width': 1200, 'height': 630})
    for x in L:
        if so and x['id'] not in so: continue
        g.goto('http://localhost:8000/biblioteca/icone.svg'); g.goto('http://localhost:8000/biblioteca/lista.html')
        g.set_content(f'''<base href="http://localhost:8000/"><style>{CSS}</style><div class="capa" style="--c:{x['cor']};--t:{x['tinta']};--f:{x['faixa']}"><b class="{CLASSE[x['id']]}">{html.escape(x['nome'])}</b><p>{html.escape(x['txt'])}</p><i>Biblioteca</i>{desenhos.svg(x['id'])}</div>'''); g.evaluate('document.fonts.ready')
        # o título encolhe até caber em duas linhas, ou três quando é curto o bastante para não encostar no texto
        g.evaluate('''() => { const b = document.querySelector('b'), c = document.querySelector('.capa'), p = document.querySelector('p'), d = document.querySelector('.des').getBoundingClientRect(), f = document.createRange(); f.selectNodeContents(b); let s = 128; do { c.style.setProperty('--s', (s -= 4) + 'px') } while (s > 60 && ([...f.getClientRects()].some(q => q.right > d.left - 14 && q.bottom - s * .2 > d.top) || b.getBoundingClientRect().height > s * 1.03 * 2.2 || b.scrollWidth > b.clientWidth || b.getBoundingClientRect().bottom > p.getBoundingClientRect().top - 26)) }''')
        im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); a = BIB / 'capas' / f"{x['id']}.jpg"; im.save(a, quality=86, optimize=True, progressive=True, subsampling=0); print(x['id'], a.stat().st_size // 1024, 'KB')
    b.close()
