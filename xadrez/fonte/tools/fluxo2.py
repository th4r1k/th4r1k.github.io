"""Fluxos restantes: erros, corrida, sobrevivência, visão até o fim, montar posição, relógio, dois jogadores, tempo, revanche."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ve import servidor, R as RAIZ; from playwright.sync_api import sync_playwright
porta = servidor()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); c = b.new_context(viewport={'width': 375, 'height': 640}, device_scale_factor=1.5, has_touch=True, is_mobile=True, locale='pt-BR', timezone_id='America/Sao_Paulo'); p = c.new_page(); er = []
    p.on('console', lambda m: m.type == 'error' and '404' not in m.text and er.append(m.text)); p.on('pageerror', lambda e: er.append('ERRO ' + str(e.stack or e)[:700])); p.goto('http://127.0.0.1:%d/index.html' % porta); p.wait_for_timeout(1300)
    foto = lambda n: p.screenshot(path=RAIZ + '/shots/u_%s.png' % n); txt = lambda s: p.evaluate('s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, " ").trim().slice(0, 230) : null; }', s); vai = lambda h, t=900: (p.evaluate('h => { location.hash = h; }', h), p.wait_for_timeout(t)); barra = lambda i: (p.locator('#mAc button').nth(i).click(), p.wait_for_timeout(350))
    def lance(sel, u, t=110):
        r = p.evaluate('''([s, u]) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), g = /class="co"[^>]*><i[^>]*>1</.test(e.innerHTML), q = r.width / 8, f = c => { let x = c.charCodeAt(0) - 97, y = +c[1] - 1; if (g) x = 7 - x; else y = 7 - y; return [r.left + (x + .5) * q, r.top + (y + .5) * q]; }; return [f(u.slice(0, 2)), f(u.slice(2, 4) || u.slice(0, 2))]; }''', [sel, u]); r = r if len(u) > 2 else r[:1]
        for x, y in r: p.touchscreen.tap(x, y); p.wait_for_timeout(t)
    SOL = '() => { const D = Mesa.tab.pos.fen().split(" ").slice(0, 2).join(); return Dados.problemas().then(L => { const x = L.find(q => { const z = new Regras.Pos(q.fen + " 0 1"); z.joga(z.deUci(ucis(q.mv)[0])); return z.fen().split(" ").slice(0, 2).join() === D; }); return x ? ucis(x.mv) : null; }); }'
    ERRADO = 'b => { const q = Mesa.tab.pos, L = q.legais().filter(m => { q.joga(m); const x = q.mate(); q.volta(); return !x; }).map(m => q.uci(m)).filter(u => u !== b && u.length < 5); return L[0]; }'
    # corrida: acerta 2, erra 3
    vai('corrida', 1700); ok = 0
    for k in range(5):
        s = p.evaluate(SOL)
        if not s: print('sem solução', txt('#mFx')); break
        if k < 2:
            for u in s[1::2]: lance('#mTab', u, 60); p.wait_for_timeout(420)
        else: lance('#mTab', p.evaluate(ERRADO, s[1]), 60)
        p.wait_for_timeout(1500)
    print('corrida', txt('#mFx'), '|', txt('#mPn')); foto('corrida')
    vai('erros', 900); print('erros hoje', txt('#mFx')); p.evaluate('() => { for (const e of Object.values(S.prog.erros)) e.v = diaK(); }'); vai('treinar', 300); print('  treinar', txt('#t-treinar .ls')); vai('erros', 1700); s = p.evaluate(SOL); print('  sol', s)
    for u in s[1::2]: lance('#mTab', u); p.wait_for_timeout(800)
    print('  revisto', txt('#mFx'), '|', txt('#mPn')); vai('sobre', 1600); foto('sobre'); print('sobre', txt('#mFx')); barra(0); print('  parar', txt('#mFx'))
    # visão até o fim
    vai('visao-coordenadas', 700)
    for k in range(4): lance('#mTab', p.evaluate('() => document.querySelector("#mFx b.num").innerText')); p.wait_for_timeout(60)
    print('coord', txt('#mPn')); vai('visao-cavalo', 700); barra(1); print('cavalo', txt('#mFx')); foto('cavalo')
    vai('visao-soltas', 1200); R = p.evaluate('() => { const q = Mesa.tab.pos, o = []; for (let s = 0; s < 120; s++) if (!(s & 136) && q.t[s] && (q.t[s] & 7) > 1 && (q.t[s] & 7) < 6 && !Trei.defesas(q, s)) o.push(Regras.nome(s)); return o; }')
    for s in R: lance('#mTab', s)
    barra(0); print('soltas', R, txt('#mFx')); foto('soltas')
    vai('visao-xeques', 1200); R = p.evaluate('() => { const q = Mesa.tab.pos.copia(); return q.legais().filter(m => { q.joga(m); const x = q.xeque(); q.volta(); return x; }).map(m => q.uci(m)).filter(u => !/[rbn]$/.test(u) || u.length < 5); }')
    for u in R[:-1] if len(R) > 1 else R: lance('#mTab', u); p.wait_for_timeout(120)
    barra(0); print('xeques', R, txt('#mFx')); foto('xeques')
    vai('visao-trocas', 1200); p.locator('#mFx [data-x=a]').first.click(); p.wait_for_timeout(300); print('trocas', txt('#mFx')); foto('trocas'); vai('visao-reipeao', 900); p.locator('#mFx [data-x=a]').first.click(); p.wait_for_timeout(300); print('rei e peão', txt('#mFx')); foto('reipeao'); vai('visao-memoria', 900); barra(0); print('memória', txt('#mFx')); lance('#mTab', 'd4'); p.wait_for_timeout(200); foto('memoria')
    # montar posição e jogar dela
    vai('analisar', 700); p.evaluate('Mesa.modo.x.montar()'); p.wait_for_timeout(300); barra(0); p.locator('[data-x=p][data-p="5"]').click(); lance('#mTab', 'd1'); p.wait_for_timeout(200); foto('montar'); print('montar', txt('#mFx')); barra(2); p.wait_for_timeout(2500); print('  análise', txt('#mFx'))
    # dois jogadores
    vai('jogar', 500); p.locator('#jgDois').click(); p.wait_for_timeout(700); [lance('#mTab', u) or p.wait_for_timeout(250) for u in ['f2f3', 'e7e5', 'g2g4', 'd8h4']]; p.wait_for_timeout(500); print('dois', txt('#mFx')); foto('dois')
    # com relógio, abandono e revanche
    vai('jogar', 500); p.locator('#jgB [data-b=cida]').click(); p.locator('.seg[data-g=rit] [data-v="3+2"]').click(); p.locator('.seg[data-g=cor] [data-v=b]').click(); p.locator('#jgVai').click(); p.wait_for_timeout(2500); print('relógio', txt('#mCima'), '|', txt('#mBaixo'), '|', txt('#mLances')); foto('rel'); barra(3); barra(3); print('  abandono', txt('#mFx')); p.locator('[data-x=revanche]').click(); p.wait_for_timeout(900); print('  revanche', txt('#mFx'), txt('#mBaixo'))
    vai('relogio', 500); foto('rlg0'); p.locator('#rlB').dispatch_event('pointerdown'); p.wait_for_timeout(1300); print('relógio de mesa', txt('#rlA'), '|', txt('#rlB')); foto('rlg1'); p.locator('#rlC').click(); p.wait_for_timeout(300); foto('rlg2'); p.locator('[data-f=pre]').nth(1).click(); print('  ', txt('#rlA')); vai('hoje', 600); print('hoje', txt('#hjA'), '|', txt('#hjC')); print('\n'.join(er) or 'sem erros'); b.close()
