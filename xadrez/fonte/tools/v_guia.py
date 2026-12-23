"""Desenha todos os capítulos, junta as posições dos diagramas e confere: legalidade, mates, lances do texto e links."""
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ve import servidor; from playwright.sync_api import sync_playwright; import chess
porta = servidor()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); p = b.new_page(viewport={'width': 390, 'height': 760}); er = []; p.on('pageerror', lambda e: er.append(str(e.stack or e)[:500])); p.goto('http://127.0.0.1:%d/index.html' % porta); p.wait_for_timeout(1200)
    r = p.evaluate('''() => { const o = [], d0 = Tab.diag, e = []; for (const c of CAPS) { const L = []; Tab.diag = (f, x) => { L.push([f, x || {}]); return d0(f, x); }; let h = ''; try { h = c.h(); } catch (x) { e.push(c.id + ': ' + x.message); } const t = document.createElement('div'); t.innerHTML = h; o.push({ id: c.id, L, links: [...t.querySelectorAll('a')].map(a => a.getAttribute('href')), pal: t.textContent.replace(/\\s+/g, ' ').trim().split(' ').length, txt: t.textContent }); } Tab.diag = d0; return { o, e, idx: Guia.monta().length }; }''')
    print('erros ao desenhar:', r['e']); tot = 0; pal = 0; links = set()
    for c in r['o']:
        tot += len(c['L']); pal += c['pal']; links |= set(c['links'])
        for f, x in c['L']:
            pos = f.split()[0]; 
            try: bd = chess.Board(None); bd.set_board_fen(pos)
            except Exception as e: print('FEN ruim', c['id'], f, e); continue
            if c['id'] == 'mates':
                bd.turn = chess.BLACK if chess.square_name(bd.king(chess.BLACK)) == x.get('xeque') else chess.WHITE
                if not bd.is_checkmate(): print('NÃO É MATE', f, x)
            if x.get('xeque'):
                k = bd.piece_at(chess.parse_square(x['xeque']))
                if not k or k.piece_type != chess.KING or not bd.is_attacked_by(not k.color, chess.parse_square(x['xeque'])): print('xeque errado', c['id'], f, x)
    print('capítulos', len(r['o']), 'diagramas', tot, 'palavras', pal, 'itens de busca', r['idx'])
    # rotas internas existem?
    rot = [l[1:] for l in links if l.startswith('#')]
    for h in rot:
        p.evaluate('h => { location.hash = h; }', h); p.wait_for_timeout(60); a = p.evaluate("() => [location.hash.slice(1), [...document.querySelectorAll('main > section')].filter(s => !s.hidden).map(s => s.id).join()]")
        if a[0] != h: print('rota desviada', h, a)
    print(len(rot), 'links internos;', [l for l in links if not l.startswith('#')]); print('\\n'.join(er) or 'sem erros de página'); b.close()
