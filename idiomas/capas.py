"""Imagens de compartilhar dos apps em inglês: <app>/capa-en.jpg, feitas a partir de <app>/capa.jpg com o texto trocado.
    python3 -m http.server 8000      # na raiz do repositório, em outro terminal
    python3 idiomas/capas.py         # ou só alguns: capas.py quimica
O letreiro da biblioteca é parte do cenário em 3D e continua em português, com o nome em inglês por cima. A de biologia é uma foto da própria página em inglês."""
import io, sys, pathlib, re
import cv2, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[1]; U = 'http://localhost:8000'
F = lambda n, p, w='400': f'@font-face{{font-family:{n};src:url({U}/{p});font-weight:{w}}}'
# app: fontes, retângulos que cobrem o texto antigo (x, y, largura, altura, cor), texto novo
CAPAS = {
    'quimica': (F('T', 'quimica/fontes/tex.woff2', '100 900') + F('Y', 'quimica/fontes/ysa.woff2', '100 900'), [(0, 120, 610, 400, '#fff')],
        '<h1 style="left:68px;top:142px;font:600 87px/1.06 T;color:#1b1b2b;letter-spacing:-.01em">Chemistry<br>Compendium</h1><p style="left:66px;top:366px;font:500 36px/45px Y;color:#1b1b2b">A workbench with<br>43 experiments, exercises<br>and a 53-chapter book</p>'),
    'matematica': (F('C', 'matematica/fontes/libre-caslon-display-latin-400-normal.woff2') + F('S', 'matematica/fontes/source-serif-4-latin-opsz-normal.woff2', '200 900'), [(0, 140, 660, 420, '#efb21b')],
        '<h1 style="left:72px;top:152px;font:400 104px/1.02 C;color:#16130f">Mathematics<br>Compendium</h1><p style="left:74px;top:396px;font:400 30.5px/44px S;color:#16130f">Proofs that move, labs,<br>exercises, a calculator<br>and a 42-chapter book</p>'),
    'fisica': (F('N', 'fisica/fontes/np.woff2', '200 800'), [(170, 50, 1000, 225, '#000')], '<h1 style="left:180px;top:62px;font:700 104px/1.05 N;color:#fff;letter-spacing:-.01em">Physics<br>Compendium</h1>'),
    'xadrez': (None, [(0, 170, 630, 300, '#1c44ad')], '<h1 style="left:70px;top:178px;font:600 124px/1 Jost;color:#fff;letter-spacing:-.02em">Chess</h1><p style="left:70px;top:324px;width:540px;font:500 35px/1.3 Figtree;color:#dfe8ff">Play, train tactics and analyze your games. Works offline.</p>'),
    'calistenia': (None, [], '<h1 style="left:66px;top:97px;font:400 118px/1.03 \'Special Gothic Expanded One\';color:#fff;letter-spacing:-.01em;font-size:106px;line-height:121px">Calisthenics<br>from scratch</h1><p style="left:70px;top:364px;font:700 40px/1.2 \'Special Gothic\';color:#fff">Guided training at your level</p>'),
    'biblioteca': (F('B', 'biblioteca/fontes/titulos/l-bib.woff2') + F('A', 'inicio/fontes/atkinson.woff2', '200 800'), [(0, 0, 560, 630, 'linear-gradient(90deg,rgb(14 13 38/.72),rgb(14 13 38/0))')], '<h1 style="left:56px;top:52px;font:400 46px/1 B;color:#ffe3a3">Library</h1><p style="left:60px;top:112px;font:600 32px/1.3 A;color:#fff">53 free books</p>'),
}
so = sys.argv[1:]
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def grava(n, q): im = Image.open(io.BytesIO(q)).convert('RGB').resize((1200, 630), Image.LANCZOS); im.save(R / n / 'capa-en.jpg', quality=90, optimize=True, progressive=True); print(n, (R / n / 'capa-en.jpg').stat().st_size // 1024, 'KB')
    for n, (fontes, tapa, texto) in CAPAS.items():
        if so and n not in so: continue
        g = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2)
        if fontes is None: s = (R / n / 'index.html').read_text(encoding='utf8'); fontes = ''.join(re.findall(r'@font-face\s*{[^}]*}', s))
        im = cv2.imread(str(R / n / 'capa.jpg'))
        if n == 'calistenia':          # a segunda linha passa por cima das árvores: apaga só as letras
            im[100:215, 40:745] = im[100:215, 745:746]; im[215:342, 40:600] = im[215:342, 600:601]          # céu e barra
            m = np.zeros(im.shape[:2], np.uint8); m[362:416, 60:570] = (im[362:416, 60:570].min(2) > 95) * 255; im = cv2.inpaint(im, cv2.dilate(m, np.ones((7, 7))), 5, cv2.INPAINT_TELEA)
        import base64; d = base64.b64encode(cv2.imencode('.png', im)[1]).decode()
        g.goto(U + '/licencas/'); g.set_content(f'<style>{fontes}*{{margin:0}}body{{background:url(data:image/png;base64,{d}) 0 0/1200px 630px}}body>*{{position:absolute;white-space:nowrap}}p[style*=width]{{white-space:normal}}</style>' + ''.join(f'<div style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{c}"></div>' for x, y, w, h, c in tapa) + texto)
        g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); grava(n, g.screenshot()); g.close()
    if not so or 'biologia' in so:
        g = b.new_context(viewport={'width': 1200, 'height': 630}, device_scale_factor=2, color_scheme='dark', locale='en-US', service_workers='block').new_page(); g.goto(U + '/en/biologia/'); g.wait_for_timeout(2500)
        for _ in range(90):
            if 'butterfly' in g.inner_text('h1').lower(): break
            g.get_by_role('button', name='Another plate').click(); g.wait_for_timeout(120)
        print(g.inner_text('h1')); g.mouse.move(5, 5); g.evaluate('document.activeElement.blur()'); g.wait_for_timeout(5000); grava('biologia', g.screenshot())
    b.close()
