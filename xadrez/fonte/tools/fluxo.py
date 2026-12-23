"""Percorre os fluxos principais como uma pessoa: problema do dia, tática, partida, final, abertura, clássica, visão, análise, ajustes."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ve import servidor, R as RAIZ; from playwright.sync_api import sync_playwright
porta = servidor(); quais = sys.argv[1:]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); c = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=1.5, has_touch=True, is_mobile=True, locale='pt-BR', timezone_id='America/Sao_Paulo'); p = c.new_page(); er = []
    p.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and er.append(m.text)); p.on('pageerror', lambda e: er.append('ERRO ' + str(e.stack or e)[:700]))
    U = 'http://127.0.0.1:%d/index.html' % porta; p.goto(U); p.wait_for_timeout(1500)
    foto = lambda n: p.screenshot(path=RAIZ + '/shots/t_%s.png' % n); txt = lambda s: p.evaluate('s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, " ").trim().slice(0, 260) : null; }', s); vai = lambda h, t=900: (p.evaluate('h => { location.hash = h; }', h), p.wait_for_timeout(t))
    # toca em duas casas do tabuleiro dado
    def lance(sel, u):
        r = p.evaluate('''([s, u]) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), g = /class="co"[^>]*><i[^>]*>1</.test(e.innerHTML), q = r.width / 8, f = c => { let x = c.charCodeAt(0) - 97, y = +c[1] - 1; if (g) { x = 7 - x; } else y = 7 - y; return [r.left + (x + .5) * q, r.top + (y + .5) * q]; }; return [f(u.slice(0, 2)), f(u.slice(2, 4))]; }''', [sel, u])
        for x, y in r: p.touchscreen.tap(x, y); p.wait_for_timeout(110)
    def tem(k): return not quais or k in quais
    if tem('dia'):
        s = p.evaluate('async () => { const d = await Tatica.doDia(); return [d.id, ucis(d.mv), d.r]; }'); print('dia', s, '|', txt('#hjTx')); foto('dia0')
        p.evaluate('document.querySelector("[data-nv=\\"900\\"]").click()'); p.wait_for_timeout(300); p.evaluate('scrollTo(0,0)')
        for u in s[1][1::2]: lance('#hjTab', u); p.wait_for_timeout(1000)
        print('  depois:', txt('#hjTx'), '| rating', p.evaluate('S.prog.tat')); foto('dia1')
    if tem('tatica'):
        vai('tatica', 1600)
        for k in range(3):
            s = p.evaluate('() => { const D = Mesa.tab.pos.fen(); return Dados.problemas().then(L => { const x = L.find(q => { const z = new Regras.Pos(q.fen + " 0 1"); z.joga(z.deUci(ucis(q.mv)[0])); return z.fen().split(" ").slice(0, 2).join() === D.split(" ").slice(0, 2).join(); }); return x ? [x.id, ucis(x.mv), x.r, x.tm] : null; }); }')
            if not s: print('  problema não achado'); break
            if k == 1:   # erra de propósito
                m = p.evaluate('b => { const q = Mesa.tab.pos, L = q.legais().map(m => q.uci(m)).filter(u => u !== b && u.length < 5); return L[Math.floor(L.length / 2)]; }', s[1][1]); lance('#mTab', m); p.wait_for_timeout(2300); print('  errado', m, '|', txt('#mFx')); foto('tat_erro')
                p.locator('#mFx [data-x=linha]').click(); p.wait_for_timeout(4800)
            for u in s[1][1::2]: lance('#mTab', u); p.wait_for_timeout(900)
            print('  tática', s[0], s[2], '|', txt('#mFx'), '|', txt('#mPn')); foto('tat_%d' % k); p.locator('#mAc .pr').click(); p.wait_for_timeout(1500)
        print('  rating', p.evaluate('S.prog.tat'), 'erros', p.evaluate('Object.keys(S.prog.erros).length'))
    if tem('partida'):
        vai('jogar'); p.locator('#jgB [data-b=pingo]').click(); p.locator('.seg[data-g=cor] [data-v=w]').click(); p.locator('.seg[data-g=trein] [data-v=sempre]').click(); p.locator('#jgVai').click(); p.wait_for_timeout(1200); print('partida', txt('#mFx')); foto('par0')
        lance('#mTab', 'e2e4'); p.wait_for_timeout(3200); print('  1.', txt('#mFx'), '|', txt('#mLances')); foto('par1')
        lance('#mTab', 'd1h5'); p.wait_for_timeout(3600); print('  2.', txt('#mFx'), '|', txt('#mLances')); foto('par2')
        p.evaluate('() => { const b = [...document.querySelectorAll("#mAc button")].find(b => /Seguir/.test(b.innerText)); if (b) b.click(); }'); p.wait_for_timeout(2500)
        # segue a partida deixando o motor escolher, para chegar ao fim
        for k in range(60):
            if p.evaluate('S.loc.jogo.fim'): break
            u = p.evaluate('async () => { const j = S.loc.jogo, l = Mesa.tab.pos; if (l.vez !== 0) return ""; const r = await Motor.analisa(l, { prof: 10, ms: 200, prio: 8, dono: "teste" }); return r && r.linhas[0] ? r.linhas[0].pv[0] : ""; }')
            if u: lance('#mTab', u); 
            if u and len(u) > 4: p.wait_for_timeout(200); p.evaluate('() => { const b = document.querySelector(".promo button"); if (b) b.dispatchEvent(new PointerEvent("click", { bubbles: true })); }')
            for _ in range(24):
                p.wait_for_timeout(160)
                if p.evaluate('S.loc.jogo.fim || (Mesa.tab.pos.vez === 0 && ![...document.querySelectorAll("#mAc button")].find(b => /Seguir/.test(b.innerText)) && S.loc.jogo.h.length % 2 === 0)'): break
            p.evaluate('() => { const b = [...document.querySelectorAll("#mAc button")].find(b => /Seguir/.test(b.innerText)); if (b) b.click(); }')
        p.wait_for_timeout(600); print('  fim', p.evaluate('[S.loc.jogo.fim, S.loc.jogo.mot, S.loc.jogo.h.length]'), txt('#mFx')); foto('par3')
        p.locator('#mAc .pr').click(); p.wait_for_timeout(9000); print('  revisão', txt('#mFx'), '|', txt('#mPn')); foto('rev0'); p.locator('#mAc .pr').click(); p.wait_for_timeout(500); print('  erro', txt('#mFx')); foto('rev1')
    if tem('final'):
        vai('final-duas-torres', 900); 
        for k in range(30):
            if p.evaluate('!!document.querySelector("#mAc .pr") && /Próximo final/.test(document.querySelector("#mAc").innerText)'): break
            u = p.evaluate('async () => { const r = await Motor.analisa(Mesa.tab.pos, { prof: 14, ms: 300, prio: 8, dono: "teste" }); return r.linhas[0].pv[0]; }'); lance('#mTab', u); p.wait_for_timeout(1700)
        print('final', k, txt('#mFx'), p.evaluate('S.prog.fin')); foto('final')
        vai('final-oposicao', 900); m = p.evaluate('() => { const q = Mesa.tab.pos; return q.legais().map(m => q.uci(m)); }'); print('  oposição', m[:8]); lance('#mTab', m[-1]); p.wait_for_timeout(2200); print('  ', m[-1], txt('#mFx')); foto('final_erro')
    if tem('abertura'):
        vai('abertura-italiana-0-a', 900); L = p.evaluate('Aber.lances("italiana", 0).ucis')
        for i in range(0, len(L), 2): lance('#mTab', L[i]); p.wait_for_timeout(2700)
        print('abertura', txt('#mFx'), '|', txt('#mLances')); foto('ab_a')
        vai('abertura-italiana-0-t', 900); lance('#mTab', 'd2d4'); p.wait_for_timeout(2300); print('  sai da linha', txt('#mFx')); foto('ab_erro')
        for i in range(0, len(L), 2): lance('#mTab', L[i]); p.wait_for_timeout(1500)
        print('  de memória', txt('#mFx'), p.evaluate('S.prog.ab')); foto('ab_t')
    if tem('classica'):
        vai('classica-opera', 900); p.locator('#mAc button').nth(3).click(); p.wait_for_timeout(300); print('clássica', txt('#mFx')); p.locator('#mAc .pr').click(); p.wait_for_timeout(900); print('  ', txt('#mFx')); foto('cla0'); L = p.evaluate('() => { const d = Classicas.dados("opera"), q = new Regras.Pos(), o = []; for (const m of d.ms) { o.push(q.uci(m)); q.joga(m); } return o; }'); n = p.evaluate('Mesa.tab.pos.pilha.length'); lance('#mTab', L[n]); p.wait_for_timeout(900); print('  certo', txt('#mFx')); p.locator('#mAc .pr').click(); p.wait_for_timeout(900); m = p.evaluate('() => { const q = Mesa.tab.pos; return q.legais().map(m => q.uci(m)); }'); lance('#mTab', m[3]); p.wait_for_timeout(2600); print('  outro', m[3], txt('#mFx'), '|', txt('#mPn')); foto('cla1')
    if tem('visao'):
        for v in ['coordenadas', 'cor', 'cavalo', 'notacao', 'soltas', 'xeques', 'trocas', 'reipeao', 'memoria']: vai('visao-' + v, 1000); print('visão', v, '|', txt('#mFx')); foto('vis_' + v)
    if tem('analise'):
        vai('analisar', 2500); print('análise', txt('#mFx'), '|', txt('#mPn')); foto('ana0'); p.locator('#mAc button').nth(3).click(); p.wait_for_timeout(300); p.locator('[data-f=exp]').click(); p.locator('[data-f=usa]').click(); p.wait_for_timeout(600); p.evaluate('Mesa.modo.anda(9)'); p.wait_for_timeout(2500); print('  colada', txt('#mLances'), '|', txt('#mFx'), '|', txt('#mPn')); foto('ana1')
    if tem('ajustes'):
        vai('hoje'); p.locator('#bAj').click(); p.wait_for_timeout(400); foto('aju'); p.locator('[data-f=tab][data-v=madeira]').click(); p.locator('[data-f=pecas][data-v=classica]').click(); p.locator('.seg[data-g=nota] [data-v=fig]').click(); p.wait_for_timeout(300); p.locator('#dFolha [data-fecha]').first.click(); vai('guia-notacao', 700); foto('nota'); vai('abertura-siciliana', 700); foto('madeira')
    print('\n'.join(er) or 'sem erros'); b.close()
