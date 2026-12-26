"""Imagens de compartilhar de Férias (nas duas línguas) e Poker: o desenho do ícone à direita e o nome à esquerda.
    python capas.py            precisa do site servido em localhost:8000, por causa das fontes, e de ../ferias e ../poker ao lado deste repositório"""
import base64
from gera import *
from playwright.sync_api import sync_playwright

CRU = os.environ.get('CRU', '/tmp/icones/'); os.makedirs(CRU, exist_ok=True)
fonte = lambda n, p: f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{base64.b64encode(open(p, 'rb').read()).decode()});font-weight:100 900;font-stretch:62% 125%}}"
FE, PK = FORA + 'ferias/', FORA + 'poker/'
CAPAS = [('ferias', FE + 'capa.jpg', fonte('T', FE + 'gabarito.woff2') + fonte('X', FE + 'atkinson.woff2'), '#14204a', 'Férias aos<br>2 anos e meio', 'Brincadeiras do dia, plano,<br>guia e diário'),
         ('ferias', FE + 'fonte/en/capa.jpg', fonte('T', FE + 'gabarito.woff2') + fonte('X', FE + 'atkinson.woff2'), '#14204a', 'Holidays at<br>two and a half', 'Activities for the day, a plan,<br>a guide and a diary'),
         ('poker', PK + 'capa.jpg', fonte('T', PK + 'fonts/archivo.woff2') + fonte('X', PK + 'fonts/archivo.woff2'), '#fff', 'Poker para<br>campeões', 'Mesa com cinco bots, treinos,<br>calculadoras e guia')]
if __name__ == '__main__':
    for nome, esc_, cx in (('ferias', 18.6, 80), ('poker', 17.6, 110)):
        if os.path.exists(f'{CRU}{nome}-capa.png') and 'refaz' not in sys.argv: continue
        C = Cena(); globals()[nome](C)
        # o papel do fundo, maior que o do ícone, com a mesma cor nas pontas
        cor = {'ferias': ('#ffdc4e', '#ffbe0c'), 'poker': ('#b01c48', '#5a0a24')}[nome]; C.folha(box(-1500, -1500, 2500, 2500), -.19, .2, cor[0], 0., c2=cor[1], grad=('l', 150, 0, 850, 1000))
        C.foto(f'{CRU}{nome}-capa.png', 1200, 40, esc_, cx=cx)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('CHROME'))
        for nome, arq, f, cor, t, s in CAPAS:
            g = b.new_page(viewport={'width': 1200, 'height': 630}); d = base64.b64encode(open(f'{CRU}{nome}-capa.png', 'rb').read()).decode()
            g.set_content(f'<style>{f}*{{margin:0}}body{{height:630px;background:url(data:image/png;base64,{d}) center/1200px 1200px;color:{cor}}}div{{position:absolute;left:64px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center;gap:26px}}h1{{font:800 84px/1 T;letter-spacing:-.015em{";font-stretch:118%;font-size:74px" if nome == "poker" else ""}}}p{{font:500 32px/1.35 X}}</style><div><h1>{t}</h1><p>{s}</p></div>')
            g.evaluate('document.fonts.ready'); g.wait_for_timeout(300); g.screenshot(path=arq, type='jpeg', quality=90); print(arq, os.path.getsize(arq) // 1024, 'KB')
        b.close()
