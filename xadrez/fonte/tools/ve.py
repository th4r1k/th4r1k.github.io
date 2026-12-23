"""Abre out/ num servidor local e executa um roteiro curto: ve.py <largora>x<altura> <tema> <saida> rota1 rota2 ..."""
import http.server, os, socketserver, sys, threading, functools
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def servidor():
    os.makedirs(R + '/shots', exist_ok=True)
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=R + '/out')); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]
if __name__ == '__main__':
    tam, tema, saida, rotas = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]; w, h = map(int, tam.split('x')); porta = servidor()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run']); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1.5 if w < 600 else 1, has_touch=w < 600, is_mobile=w < 600, color_scheme=tema, locale='pt-BR', timezone_id='America/Sao_Paulo'); p = c.new_page(); er = []
        p.on('console', lambda m: m.type == 'error' and er.append(m.text)); p.on('pageerror', lambda e: er.append('ERRO ' + str(e.stack or e)[:600]))
        for i, r in enumerate(rotas):
            cheia = r.endswith('!'); r = r.rstrip('!'); p.goto('http://127.0.0.1:%d/index.html#%s' % (porta, r)); 
            if i == 0: p.wait_for_timeout(400)
            else: p.evaluate('()=>0')
            p.wait_for_timeout(1700); f = '%s_%s.png' % (saida, r or 'hoje'); p.screenshot(path=f, full_page=cheia)
            ov = p.evaluate('()=>document.documentElement.scrollWidth-innerWidth'); print(r, 'sobra', ov, 'altura', p.evaluate('()=>document.documentElement.scrollHeight'))
        print('\n'.join(er) or 'sem erros'); b.close()
