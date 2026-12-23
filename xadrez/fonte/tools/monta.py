"""Junta tudo em out/ (a versão do artefato do Claude): index.html com CSS, fontes e scripts dentro; dados e motor ao lado."""
import base64, os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.dirname(R); L = lambda p: open(os.path.join(R, p), encoding='utf8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
jost, fig = R + '/letras/jost-latin-wght-normal.woff2', R + '/letras/figtree-latin-wght-normal.woff2'
fontes = ("@font-face{font-family:Jost;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
          "@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
          "@font-face{font-family:Figurinhas;font-display:block;unicode-range:U+2654-265F;src:url(data:font/woff2;base64,%s) format('woff2')}") % (b64(jost), b64(fig), L('letras/figurinhas.b64').strip())
# problemas de reserva dentro da página: 90, espalhados por dificuldade e tema
linhas = L('../dados/problemas.csv').strip().split('\n'); cab, linhas = linhas[0], linhas[1:]
linhas.sort(key=lambda l: int(l.split(',')[3])); passo = max(1, len(linhas) // 90); reserva = '\n'.join([cab] + linhas[::passo][:90])
JS = [('js-regras', 'regras'), ('js-busca', 'busca'), ('js-bots', 'bots'), ('js-operario', 'operario'), ('', 'base'), ('', 'd_pecas'), ('', 'pecas'), ('', 'tabuleiro'), ('', 'treinador'), ('', 'motor'), ('', 'mesa'), ('', 'd_aberturas'), ('', 'd_finais'), ('', 'd_classicas'), ('', 'jogar'), ('', 'analisar'), ('', 'tatica'), ('', 'treinos'), ('', 'visao'), ('', 'd_guia1'), ('', 'd_guia2'), ('', 'd_guia3'), ('', 'guia'), ('', 'hoje'), ('', 'app')]
s = ''
for i, n in JS:
    t = L('src/js/%s.js' % n).strip(); assert '</script' not in t.lower(), n
    s += ('<script id="%s" type="text/plain">\n%s\n</script>\n' % (i, t) if n == 'operario' else '<script%s>\n%s\n</script>\n' % (' id="%s"' % i if i else '', t))
s += '<script>App.inicia();</script>'
css = L('src/css/app.css').strip()
# navegadores sem light-dark() (Safari antes do 17.5): as mesmas cores, escritas do jeito antigo
pares = re.findall(r'(--[\w]+):light-dark\(([^,()]+),([^()]+)\)', css); claro, escuro = (''.join('%s:%s;' % (x[0], x[i]) for x in pares) for i in (1, 2)); assert len(pares) == css.count('light-dark('), 'light-dark fora da :root'
css += '\n@supports not (color:light-dark(#000,#fff)){:root{%s}@media (prefers-color-scheme:dark){:root{%s}}:root[data-theme=light]{%s}:root[data-theme=dark]{%s}}' % (claro, escuro, claro, escuro)
h = L('src/index.html')
for k, v in (('/*@fontes@*/', fontes), ('/*@css@*/', css), ('/*@problemas@*/', reserva), ('/*@scripts@*/', s)):
    assert h.count(k) == 1, k; h = h.replace(k, v)
shutil.rmtree(R + '/out', ignore_errors=True); shutil.copytree(A + '/dados', R + '/out/dados'); shutil.copytree(A + '/motor', R + '/out/motor'); open(R + '/out/index.html', 'w', encoding='utf8').write(h)
print('index.html', round(len(h.encode()) / 1024), 'KB')
