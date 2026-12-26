"""Desenha a capa, a imagem que aparece ao compartilhar o link, com os azulejos do próprio app. Saída: pasta de cima.
Os ícones e as telas de abertura do iPhone saem de inicio/fonte/arte/icones/, na raiz do repositório."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ve import servidor, R; from playwright.sync_api import sync_playwright
D = os.path.dirname(R); porta = servidor()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); p = b.new_page(); p.goto('http://127.0.0.1:%d/index.html' % porta); p.wait_for_timeout(800)
    cav = p.evaluate("Pecas.amostra('azulejo', 'n', true)"); fundo = p.evaluate("[...'rnbqtpkorqnbopkt'].map((k, i) => Pecas.azulejo(k, false, i % 4 * 90)).join('')"); parede = p.evaluate("Pecas.parede(24, 41, 8)"); par2 = p.evaluate("Pecas.parede(48, 97, 8)"); css = p.evaluate("[...document.querySelectorAll('style')][0].textContent.split('@font-face').slice(1, 3).map(x => '@font-face' + x.split('}')[0] + '}').join('')"); p.close()
    BASE = '<!DOCTYPE html><style>*{box-sizing:border-box;margin:0}body{background:#1c44ad;overflow:hidden;width:100vw;height:100vh}.az{display:block;width:100%%}.f{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);--fu:transparent;--fo:rgb(255 255 255/.17)}.c{position:absolute;inset:0;display:grid;place-items:center}.fu{fill:var(--fu,#fff)}.fo{fill:var(--fo,#1c44ad)}%s</style>' % css
    def foto(html, w, h, dsf, arq, jpg=False):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf); q = c.new_page(); q.set_content(BASE + html); q.wait_for_timeout(120); q.screenshot(path=D + '/' + arq, **({'type': 'jpeg', 'quality': 88} if jpg else {})); c.close()
    foto('<div style="position:absolute;right:0;top:0;width:560px;height:630px;display:grid;grid-template-columns:repeat(8,1fr);background:#fff;overflow:hidden;align-content:start">%s</div><div style="position:absolute;left:70px;top:178px;width:540px;color:#fff"><h1 style="font:600 124px/1 Jost;letter-spacing:-.02em">Xadrez</h1><p style="font:500 35px/1.3 Figtree;margin-top:22px;color:#dfe8ff">Jogue, treine tática e analise as suas partidas. Funciona sem internet.</p></div>' % (par2 + par2), 1200, 630, 1, 'capa.jpg', True)
    b.close()
print('capa')
