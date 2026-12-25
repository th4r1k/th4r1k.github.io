#!/usr/bin/env python3
"""Fotografa a própria página para fazer capa.jpg (a imagem de compartilhar), fundo.jpg (quem não tem 3D) e as fotos da biblioteca.

Refaça quando mudar o farol, a biblioteca ou uma ilha que aparece na abertura. Precisa do Playwright, do Pillow e do Chrome.
    python3 -m http.server 8000      # na raiz do repositório, em outro terminal
    python3 inicio/fonte/web/capa.py          # ou só as que têm este nome: capa.py biblioteca, capa.py en.jpg
"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

INICIO = pathlib.Path(__file__).resolve().parents[2]
ESCONDE = '*{transition:none!important;animation:none!important}#abertura p,.acoes,#topo,#pe,.lingua,#rotulos,#cartao{display:none!important}'
TITULO = '.js #abertura{padding:58px 0 0 60px!important}.js #abertura h1{font-size:118px!important;max-width:none!important;line-height:.88}'
# à noite, de frente, na hora em que nenhum livro voa na frente do letreiro
BIB = '''const i = K.ilhas.por.biblioteca; for (const q of K.ilhas.l) q.nasce.value = 1.2; Object.assign(K.nav.b, { x: i.cais.x, z: i.cais.z }); K.comeca(); K.chega(i); await K.ilhas.afina(i); K.ceuEm(1.9);
  const r = K.r.render; K.r.render = () => { }; for (let n = 0; n < 400; n++) K.desenha(.05); K.r.render = r; Object.assign(K.C, { ox: 0, oy: 0, D: %s });'''
# página, nome, largura, altura, pontos por pixel, hora do céu e direção do facho, ajuste da câmera, título, qualidade
FOTOS = [('/', 'capa.jpg', 1200, 630, 2, 'ceu=.14&t=20&feixe=3.7', '', 'Tudo aqui<br>é de graça', 88),
         ('/en/', 'capa-en.jpg', 1200, 630, 2, 'ceu=.14&t=20&feixe=3.7', '', 'Everything<br>here is free', 88),
         *[(u, n, 1400, 1400, 1.5, 'ceu=.16&t=20&feixe=3.75', 'K.C.ox=0;K.C.oy=-.15;K.C.D=124;K.C.fov=44;', '', 80) for u, n in (('/', 'fundo.jpg'), ('/en/', 'fundo-en.jpg'))],
         ('/', '../biblioteca/capa.jpg', 1200, 630, 2, 'ceu=.16', BIB % 40, '', 88),
         ('/', '../biblioteca/ilha.webp', 1500, 1100, 1.5, 'ceu=.16', BIB % 43, '', 80)]

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for pagina, nome, w, h, dpr, q, camera, titulo, qual in FOTOS:
        if len(sys.argv) > 1 and sys.argv[1] not in nome: continue
        g = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, locale='pt-BR' if pagina == '/' else 'en-US').new_page(); g.set_default_timeout(400000)
        g.goto(f'http://localhost:8000{pagina}?parado&dpr={dpr}&{q}'); g.wait_for_function('window.__pronto === true')
        g.evaluate('''async ([css, camera, titulo]) => {
            const K = window.__casa; for (const s of [5, 5, .5]) K.desenha(s);
            document.documentElement.classList.add('pronto'); document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
            if (titulo) document.querySelector('h1').innerHTML = titulo;
            if (camera) await new Function('K', 'return (async () => {' + camera + '})()')(K); K.desenha(0);
        }''', [ESCONDE + (TITULO if titulo else '#abertura{display:none!important}'), camera, titulo]); g.wait_for_timeout(500)
        im = Image.open(io.BytesIO(g.screenshot(timeout=400000))).convert('RGB').resize((w, h), Image.LANCZOS)
        im.save(INICIO / nome, quality=qual, **({'method': 6} if nome.endswith('webp') else {'optimize': True, 'progressive': True})); print(nome, im.size, (INICIO / nome).stat().st_size // 1024, 'KB')
    b.close()
