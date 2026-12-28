#!/usr/bin/env python3
"""Monta a biblioteca a partir de ../acervo.json. Pode rodar quantas vezes quiser: o resultado é sempre o mesmo.

    cd biblioteca/ferramentas
    npm install && pip install fonttools brotli beautifulsoup4 lxml      # só na primeira vez
    python3 monta.py

Prepara cada livro (../<id>/index.html), escreve ../index.html, ../lista.html, ../estante.css e ../busca/.
Depois rode a montagem da página principal, que embute a lista: node inicio/fonte/web/monta.mjs"""
import hashlib, html, json, re, shutil, subprocess
from pathlib import Path
import desenhos, fontes, idiomas, pecas, texto, titulos

AQUI = Path(__file__).resolve().parent; BIB = AQUI.parent; SITE = 'https://th4r1k.github.io'
AC = json.loads((BIB / 'acervo.json').read_text(encoding='utf8')); E = {e['id']: e for e in AC['estantes']}
AC['livros'].sort(key=lambda x: list(E).index(x['estante'])); L = AC['livros']; x_ = html.escape
# ---------------------------------------------------------------- idiomas: nomes de livros e estantes em idiomas/<língua>.json, textos em idiomas/<língua>/
PT = dict(lang='pt-BR', og='pt_BR', raiz='', bib='Biblioteca', busca='Procurar na biblioteca', mesma='Na mesma estante', mais='Mais livros', todas='Todas as estantes', erro='Achou um erro? Avise', procura='Procurar um assunto', procura2='Procurar um assunto na biblioteca', limpa='Limpar a busca', est='Estantes', abre='Abrir a biblioteca',
    resumo='{n} livros para ler e consultar, em oito estantes, com busca por assunto.', leitura='', so='', outro=('en', 'English', 'EN'), nome=lambda x: (x['nome'], x['txt'], x['busca']), estante=lambda e: (e['curto'], e['nome']), tem=lambda i: True)
_en = json.loads((AQUI / 'idiomas/en.json').read_text(encoding='utf8')); PRONTOS = {'en': {f.stem for f in (AQUI / 'idiomas/en').glob('[!_]*.json') if '.' not in f.stem}}
EN = dict(lang='en', og='en_US', raiz='/en', bib='Library', busca='Search the library', mesma='On the same shelf', mais='More books', todas='All shelves', erro='Found an error? Tell us', procura='Search for a topic', procura2='Search for a topic in the library', limpa='Clear the search', est='Shelves', abre='Open the library',
    resumo='{n} books to read and look things up, on eight shelves.' + ('' if len(PRONTOS['en']) >= 53 else ' ' + str(len(PRONTOS['en'])) + ' in English so far; the others open in Portuguese.'), leitura=' read', so=', in Portuguese', outro=('pt', 'Português', 'PT'), nome=lambda x: _en['livros'][x['id']], estante=lambda e: _en['estantes'][e['id']], tem=lambda i: i in PRONTOS['en'])
end = lambda i, S: f"{S['raiz'] if S['tem'](i) else ''}/biblioteca/{i}/"
TROCA = lambda S, para: f'<a class="i" href="{para}" lang="{S["outro"][0]}" hreflang="{S["outro"][0]}" onclick="try{{localStorage.idioma=\'{S["outro"][0]}\'}}catch(e){{}}">'
# ---------------------------------------------------------------- dados estruturados (Google)
AUTOR = {'@type': 'Person', 'name': 'Tharik', 'url': SITE + '/'}
LICENCA = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
def datas():
    """Publicação e última mudança de cada livro, do próprio histórico do Git. O que está mudado agora conta como hoje."""
    try:
        g = lambda *a: subprocess.run(['git', *a], cwd=BIB.parent, capture_output=True, text=True, timeout=30).stdout
        o = g('log', '--format=c|%cI', '--name-only', '--diff-filter=AM', '--', 'biblioteca/*/index.html'); D = {}; q = None
        for l in o.split('\n'):
            if l.startswith('c|'): q = l[2:12]
            elif l.endswith('/index.html') and q:
                i = l.split('/')[1]
                if i in D: D[i][1] = q
                else: D[i] = [q, q]
        hoje = (g('log', '-1', '--format=%cI') or '2026-01-01')[:10]
        for l in g('status', '--porcelain', '--', 'biblioteca').split('\n'):
            if l[3:].endswith('/index.html'):
                i = l[3:].split('/')[1]
                if i in D: D[i][0] = hoje
        return D
    except Exception: return {}
DATAS = datas()
def ld(o):
    """<script> com JSON-LD, escapado para não fechar a tag."""
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + '</script>'
def trilha(itens):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'name': n, **({'item': i} if i else {})} for k, (n, i) in enumerate(itens)]}

cores = lambda x: f"--c:{x['cor']};--t:{x['tinta']}" + (f";--f:{x['faixa']}" if 'faixa' in x else '')


def bloco(p, nome, conteudo, onde):
    """põe um trecho marcado na página, no lugar do anterior. onde: função que diz a posição"""
    p = re.sub(rf'<!--{nome}-->.*?<!--/{nome}-->\n?', '', p, flags=re.S); i = onde(p); return p[:i] + f'<!--{nome}-->{conteudo}<!--/{nome}-->\n' + p[i:]


# índice, capítulo atual e lugar em que a pessoa parou: em todo livro, menos nos que têm "leitor": false no acervo
PECAS = {f: hashlib.sha256((BIB / f).read_bytes()).hexdigest()[:8] for f in ('pecas.js', 'pecas.css')}; LEITOR = hashlib.sha256((BIB / 'leitor.js').read_bytes()).hexdigest()[:8]; CSSLEITOR = '<style>bib-leitor{display:none}@media screen and (scripting:enabled){bib-leitor{display:block;position:sticky;top:0;z-index:60;height:49px;grid-column:1/-1}[data-leitor-indice]{display:none!important}html{scroll-padding-top:64px}/*LIVRO*/}</style>'
ROLA = lambda *q: ','.join(q) + '{position:relative!important;top:0!important}'                                   # barra que só repete o índice: rola com a página
ABAIXO = lambda *q: ','.join(q) + '{top:49px!important}html{scroll-padding-top:112px}'                          # barra com busca, botões ou telefone de ajuda: fica logo abaixo
LADO = lambda *q: '@media(min-width:760px){' + ','.join(q) + '{top:49px!important;max-height:calc(100vh - 49px)!important;overflow-y:auto}}'
SOME = lambda *q: ','.join(q) + '{display:none!important}'                                                     # fio de progresso repetido
LEITURA = {**{i: LADO('nav.indice') for i in 'decisao alimentacao condicao-fisica foco habitos memoria habilidades comunicacao financas calma sono relacoes'.split()},
    **{i: ROLA('nav.navrow') for i in 'inteligencia-artificial programacao-competitiva postgresql'.split()}, **{i: ROLA('nav.toc') for i in 'preparar-tela tempo aves rsa bitcoin desfralde'.split()}, **{i: ROLA('#sumario') for i in 'acrilica-em-madeira filosofia plantas'.split()},
    'teoria-da-cor': ROLA('body>nav,main~nav,header~nav'), 'lean': ROLA('#indice'), 'cerebro': ROLA('#trilha'), 'ler-melhor': ROLA('nav.rumo'), 'tchau-chupeta': ROLA('nav.secnav'), 'terapia-de-casal': ROLA('header.topo'), 'mente-em-forma': ROLA('header.topbar') + SOME('#progress'), 'escrever-melhor': ROLA('div.barra') + SOME('.traco'),
    'estrelas': ABAIXO('header.barra'), 'soja': ABAIXO('header.top'), 'corpo-humano': ABAIXO('header.topbar'), 'depressao': ABAIXO('.helpbar'), **{i: '@media(max-width:759px){' + ROLA(q) + '}@media(min-width:760px){' + ABAIXO(q) + '}' for i, q in (('cancer', 'header.topbar'), ('plantas-medicinais', '#bar'))},
    'hashimoto': ROLA('header.topbar') + LADO('#toc'), 'demencia': ROLA('div.barra') + LADO('#sumario') + SOME('.progresso'), 'hipnoterapia': ROLA('header.topo') + LADO('#sumario') + SOME('#progresso'), 'alzheimer': LADO('#sumario'), 'programar-com-ia': LADO('#toc') + SOME('#progress'),
    'escalada': LADO('nav.toc'), 'parar-de-fumar': LADO('nav.toc'), 'ansiedade': LADO('nav.toc'), 'servidores-mcp': LADO('nav.toc'), 'frangos-de-corte': LADO('nav.sumario'), 'ia-local': LADO('aside.toc-side'), 'pentest': LADO('aside.toc-side')}


def tempo(m): return f'{m} min' if m < 60 else f'{m // 60} h' + (f' {m % 60:02d}' if m % 60 else '') if m < 600 else f'{m // 60} h'


# ---------------------------------------------------------------- 1. cada livro
LETRA, CSSLETRA = titulos.faz([{**x, 'nome': x['nome'] + EN['nome'](x)[0]} for x in L], [('l-bib', 'Diplomata SC', 400, 'BIBLIOTECAbibliotecaLIBRARYlibrary')]); REGRA = dict(re.findall(r'(@font-face\{font-family:([\w-]+);[^}]*\})', CSSLETRA) and [(b, a) for a, b in re.findall(r'(@font-face\{font-family:([\w-]+);[^}]*\})', CSSLETRA)])
SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>'; LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>'
CSSTOPO = ':host{all:initial;display:block;position:relative;z-index:1;grid-column:1/-1;flex:none;width:100%}@media print{:host{display:none}}*{box-sizing:border-box}nav{display:flex;align-items:center;gap:4px;height:44px;padding:0 max(6px,env(safe-area-inset-right)) 0 max(6px,env(safe-area-inset-left));background:#143d30;color:#fbf2dc;border-bottom:3px solid var(--c);font:600 15px/1 system-ui,sans-serif}a{color:inherit;text-decoration:none;height:41px;display:flex;align-items:center;padding:0 9px}a:focus-visible{outline:3px solid #ffd23c;outline-offset:-3px}.b{font:400 min(16px,3.7vw)/1 l-bib,Georgia,serif;gap:3px;flex:none}.e{margin-right:auto;min-width:0;white-space:nowrap;overflow:hidden;opacity:.86}.e::before{content:"/";margin-right:min(12px,2.6vw);opacity:.5}.q{flex:none}.i{flex:none;font-size:14px}.i b{display:none;font-weight:600}@media(min-width:560px){.i b{display:block}.i i{display:none}}.i i{font-style:normal}@media(max-width:380px){nav{gap:0}a{padding:0 7px}}svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}@media(hover:hover){a:hover{text-decoration:underline;text-underline-offset:4px}}'
CSSFIM = ':host{all:initial;display:block;position:relative;z-index:1;grid-column:1/-1;flex:none;width:100%;clear:both}@media print{:host{display:none}}*{box-sizing:border-box;margin:0}section{background:#143d30;color:#fbf2dc;font:400 17px/1.45 system-ui,sans-serif;padding:34px max(20px,env(safe-area-inset-right)) calc(82px + env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));border-top:6px solid var(--c)}div{max-width:46rem;margin:0 auto}h2{font:700 21px/1.2 system-ui,sans-serif;margin-bottom:16px}a{color:inherit}.l{display:grid;grid-template-columns:1fr 42px;gap:0 12px;align-items:center;position:relative;background:var(--c);color:var(--t);text-decoration:none;padding:13px 27px 14px 28px;border-radius:3px;box-shadow:inset 0 1px 0 #fff4,inset 0 -7px 9px -7px #0006}.l:nth-of-type(2){margin:0 0 0 8px}.l:nth-of-type(3){margin:0 9px 0 3px}.l::before,.l::after{content:"";position:absolute;top:0;bottom:0;width:6px;border:solid var(--f);border-width:0 1.5px}.l::before{left:10px}.l::after{right:10px}.l b{font-weight:400;font-size:21px;line-height:1.1}.l span{font-size:15px;line-height:1.32;margin-top:3px}.l svg{grid-column:2;grid-row:1/3;width:42px;height:42px;fill:currentColor;overflow:visible;stroke-width:5}.l .b{fill:var(--f)}.l .e{fill:var(--c)}.l .c,.l .d{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}.l .d{stroke:var(--f)}p{display:flex;flex-wrap:wrap;gap:0 26px;margin-top:16px}p a{padding:11px 0;text-underline-offset:4px}a:focus-visible{outline:3px solid #ffd23c;outline-offset:3px}@media(hover:hover){.l:hover{translate:6px 0}}.l{transition:translate .18s}'
# abre o que estiver recolhido e leva ao capítulo que a busca pediu; enquanto a página se ajeita (letras, desenhos), segura o lugar
ANCORA = """<script>(()=>{const v=q=>{let e,a=!q;try{e=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(!e)return;for(let p=e.closest('details:not([open])');p;p=p.parentElement&&p.parentElement.closest('details:not([open])')){p.open=true;a=true}if(a&&e.getClientRects().length)e.scrollIntoView({behavior:'instant'})};addEventListener('hashchange',()=>v(true));if(location.hash.length<2)return;let on=true;const solta=()=>{on=false};for(const t of ['wheel','touchstart','keydown','pointerdown'])addEventListener(t,solta,{once:true,passive:true});const r=new ResizeObserver(()=>{if(on)v()});addEventListener('load',()=>{if(on)v();r.observe(document.body);setTimeout(()=>{on=false;r.disconnect()},2500)})})()</script>"""

# livros com cabeçalho preso no topo da tela: enquanto a barra da biblioteca aparece, ele desce junto
AJUSTE = {'computacao': '<style>.topbar{top:var(--desce,0px)}#progress,#sidebar{top:calc(var(--top) + var(--desce,0px))}@media(min-width:1100px){bib-fim{margin-left:var(--side);width:auto!important}}</style><script>{const r=document.documentElement;let a;const f=()=>{const d=Math.max(49,93-scrollY);if(d!==a)r.style.setProperty("--desce",(a=d)+"px")};addEventListener("scroll",f,{passive:true});f()}</script>'}


def livro(k, x, S=PT, base=None):
    i_ = x['id']; pt = S is PT; p = (BIB / i_ / 'index.html').read_text(encoding='utf8') if pt else base; e = E[x['estante']]; curto, nome_e = S['estante'](e); nome, txt, _ = S['nome'](x)
    if pt: p = fontes.troca(p); p = p.replace('https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js', '../fontes/highlight-11.9.0.min.js'); p = texto.ancoras(pecas.poe(p, i_, bloco))
    else:
        falta = []; p = idiomas.fora(idiomas.traduz(p, idiomas.mapa(S['lang'], i_), falta), i_); p = re.sub(r'<html[^>]*>', f'<html lang="{S["lang"]}">', p, count=1)
        for js in re.findall(rf'src="/biblioteca/{i_}/([\w-]+)\.js"', p):      # .js com textos: a tradução ganha arquivo próprio
            if (m_ := AQUI / 'idiomas' / S['lang'] / f'{i_}.{js}.json').exists():
                t_ = idiomas.codigo((BIB / i_ / f'{js}.js').read_text(encoding='utf8'), json.loads(m_.read_text(encoding='utf8'))); d = CASA_EN / i_; d.mkdir(parents=True, exist_ok=True); (d / f'{js}.js').write_text(t_, encoding='utf8'); p = p.replace(f'src="/biblioteca/{i_}/{js}.js"', f'src="{js}.js?v={hashlib.sha256(t_.encode()).hexdigest()[:8]}"')
        if (erro := idiomas.confere(p)): raise SystemExit(f'{S["lang"]}/{i_}: script quebrado\n{erro}')
        if falta: print(f'   {S["lang"]}/{i_}: {len(falta)} trechos sem tradução, como “{falta[0][:70]}”')
    tem_pecas = 'class="pc' in p or 'class="ex"><span class="rot"' in p
    irmaos = [y for y in L if y['estante'] == x['estante']]; i = irmaos.index(x); perto = (irmaos[i + 1:] + irmaos[:i])[:3]; u = f"{SITE}{end(i_, S)}"; dois = i_ in PRONTOS['en']
    if '<html' in p[:400] and 'lang=' not in p[:400]: p = p.replace('<html', '<html lang="pt-BR"', 1)
    f_ = '../fontes/' if pt else '/biblioteca/fontes/'; r_ = '../' if pt else '/biblioteca/'
    letras = ''.join(REGRA[c] for c in dict.fromkeys(['l-bib', *(LETRA[y['id']] for y in perto)])).replace('/biblioteca/fontes/', f_)
    tem = lambda pad: re.search(pad, re.sub(r'<!--cabeca-->.*?<!--/cabeca-->', '', p, flags=re.S), re.I)
    cab = ''.join([
        '' if tem(r'<meta[^>]+name=["\']description') else f'<meta name="description" content="{x_(txt)}">',
        f'<link rel="canonical" href="{u}">' + (f'<link rel="alternate" hreflang="x-default" href="{SITE}{end(i_, PT)}"><link rel="alternate" hreflang="pt" href="{SITE}{end(i_, PT)}"><link rel="alternate" hreflang="en" href="{SITE}{end(i_, EN)}">' if dois else '') + f'<meta property="og:type" content="article"><meta property="og:locale" content="{S["og"]}"><meta property="og:url" content="{u}"><meta property="og:title" content="{x_(nome)}"><meta property="og:description" content="{x_(txt)}"><meta property="og:image" content="{SITE}/biblioteca/capas/{"" if S is PT else "en/"}{i_}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">',
        ld({'@context': 'https://schema.org', '@graph': [
            {'@type': 'Article', '@id': u + '#livro', 'headline': nome, 'name': nome, 'description': txt, 'url': u,
             'image': f'{SITE}/biblioteca/capas/{"" if S is PT else "en/"}{i_}.jpg', 'inLanguage': S['lang'], 'isAccessibleForFree': True,
             'isPartOf': {'@type': 'CollectionPage', '@id': f'{SITE}{S["raiz"]}/biblioteca/#acervo'}, 'license': LICENCA,
             'author': AUTOR, 'publisher': AUTOR, 'mainEntityOfPage': {'@type': 'WebPage', '@id': u},
             **({'datePublished': DATAS[i_][1], 'dateModified': DATAS[i_][0]} if i_ in DATAS else {})},
            trilha([(S['bib'], f'{SITE}{S["raiz"]}/biblioteca/'), (nome_e, f'{SITE}{S["raiz"]}/biblioteca/#{e["id"]}'), (nome, None)])]}),
        '' if tem(r'<link[^>]+rel=["\'](?:shortcut )?icon') else f'<link rel="icon" type="image/png" sizes="192x192" href="{r_}icone-192.png?v=2"><link rel="apple-touch-icon" href="{r_}icone-180.png?v=2">',
        f'<style>{letras}:where(h2[id],h3[id]){{scroll-margin-top:84px}}</style>', AJUSTE.get(i_, ''), CSSLEITOR.replace('/*LIVRO*/', LEITURA.get(i_, '')) if x.get('leitor', True) else '', f'<link rel="stylesheet" href="{r_}pecas.css?v={PECAS["pecas.css"]}">' if tem_pecas else ''])
    p = bloco(p, 'cabeca', cab, lambda p: re.search(r'</head>', p, re.I).start()); b_ = S['raiz'] + '/biblioteca/'; O = EN if pt else PT
    troca = f'{TROCA(S, end(i_, O))}<b>{S["outro"][1]}</b><i aria-hidden="true">{S["outro"][2]}</i></a>' if dois else ''
    topo = f'<bib-topo style="display:block"><template shadowrootmode="open"><style>{CSSTOPO}</style><nav aria-label="{S["bib"]}" style="--c:{e["cor"]}"><a class="b" href="{b_}">{SETA}{S["bib"]}</a><a class="e" href="{b_}#{e["id"]}">{curto}</a>{troca}<a class="q" href="{b_}?buscar" aria-label="{S["busca"]}">{LUPA}</a></nav></template></bib-topo>' + ('<bib-leitor></bib-leitor>' if x.get('leitor', True) else '')
    p = bloco(p, 'topo', topo, lambda p: re.search(r'<body[^>]*>', p, re.I).end())
    fim = f'<bib-fim style="display:block"><template shadowrootmode="open"><style>{CSSFIM}</style><section style="--c:{e["cor"]}" aria-label="{S["mais"]}"><div><h2>{S["mesma"]}</h2>' + ''.join(f'<a class="l" href="{end(y["id"], S)}" style="{cores(y)}"><b style="font-family:{LETRA[y["id"]]}">{x_(S["nome"](y)[0])}</b><span>{x_(S["nome"](y)[1])}{" (In Portuguese)" if not S["tem"](y["id"]) else ""}</span>{desenhos.svg(y["id"], "")}</a>' for y in perto) + f'<p><a href="{b_}#{e["id"]}">{nome_e}</a><a href="{b_}">{S["todas"]}</a><a href="{S["raiz"]}/#contato">{S["erro"]}</a></p></div></section></template></bib-fim>{ANCORA}' + (f'<script type="module" src="{r_}leitor.js?v={LEITOR}"></script>' if x.get('leitor', True) else '') + (f'<script type="module" src="{r_}pecas.js?v={PECAS["pecas.js"]}"></script>' if tem_pecas else '')
    p = bloco(p, 'fim', fim, lambda p: [m.start() for m in re.finditer(r'</body>', p, re.I)][-1]); d = BIB / i_ if pt else CASA_EN / i_; d.mkdir(parents=True, exist_ok=True); (d / 'index.html').write_text(p, encoding='utf8'); return p


CASA_EN = BIB.parent / 'en' / 'biblioteca'
hl = fontes.NM / '@highlightjs/cdn-assets/highlight.min.js'; fontes.DESTINO.mkdir(exist_ok=True)
if hl.exists(): shutil.copy(hl, fontes.DESTINO / 'highlight-11.9.0.min.js')
PAG = {x['id']: livro(k, x) for k, x in enumerate(L)}; fontes.limpa()

# ---------------------------------------------------------------- 2. busca e 3. estantes, em cada idioma
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')); n = len(L); ch = lambda e: [x for x in L if x['estante'] == e['id']]
grosso = lambda m: min(9, round(m ** .5 / 1.7, 1))      # a raiz do tempo de leitura vira grossura
PAGEN = {x['id']: livro(k, x, EN, PAG[x['id']]) for k, x in enumerate(L) if EN['tem'](x['id'])}
CSS = CSSLETRA + (AQUI / 'estante.css').read_text(encoding='utf8'); (BIB / 'estante.css').write_text(re.sub(r'\n+', '\n', re.sub(r'/\*.*?\*/', '', CSS)), encoding='utf8')


def casa(S, casa_, paginas, minutos=None):
    texto.idioma(S['lang'][:2]); ind, ped, ns = texto.indexa(L, paginas); B = casa_ / 'busca'; shutil.rmtree(B, ignore_errors=True); B.mkdir(parents=True)
    if minutos: ind = [{**i, 'min': i['min'] if S['tem'](i['id']) else minutos[i['id']]} for i in ind]
    (B / 'indice.json').write_text(j(ind), encoding='utf8'); MIN = {i['id']: i['min'] for i in ind}
    for c, o in ped.items(): (B / f'{c}.json').write_text(j(o), encoding='utf8')
    soma = hashlib.sha256((BIB / 'estante.js').read_bytes())
    for a in sorted(B.glob('*.json')): soma.update(a.read_bytes())
    ver = soma.hexdigest()[:8]; b_ = S['raiz'] + '/biblioteca/'
    def item(x): a, b, c = S['nome'](x); so = '' if S['tem'](x['id']) else S['so']; return f'<li><a data-l="{x["id"]}" data-b="{x_(c)}" href="{end(x["id"], S)}"' + (' hreflang="pt"' if so else '') + f' style="{cores(x)};--h:{grosso(MIN[x["id"]])}"><b class="{LETRA[x["id"]]}">{x_(a)}</b><span>{x_(b)}</span>{desenhos.svg(x["id"])}<small>{tempo(MIN[x["id"]])}' + (f'<i>{S["leitura"]}{so}</i>' if S['leitura'] else '') + '</small></a></li>'
    busca = lambda i: f'<form class="bib-busca" role="search">{LUPA}<input id="{i}" type="search" placeholder="{S["procura"]}" aria-label="{S["procura2"]}" autocomplete="off" enterkeyhint="search"><button type="button" hidden aria-label="{S["limpa"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form><p class="bib-conta" role="status"></p><ul class="bib-achados"></ul>'
    est = [(e, *S['estante'](e)) for e in AC['estantes']]
    lista = f'''<details class="bib" id="livros" data-ver="{ver}">
      <summary><b class="l-bib">{S["bib"]}</b><span>{S["resumo"].format(n=n)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 8 8 8 8-8"/></svg></summary>
      <div class="bib-sala">{busca("bib-q")}
      <div class="bib-temas" data-modo="abas" role="tablist" aria-label="{S["est"]}">{"".join(f'<button type="button" role="tab" id="aba-{e["id"]}" aria-controls="est-{e["id"]}" data-e="{e["id"]}" style="{cores(e)}"><span>{a}</span></button>' for e, a, _ in est)}</div>
      {"".join(f'<section class="bib-painel" id="est-{e["id"]}" role="tabpanel" aria-labelledby="aba-{e["id"]}" data-e="{e["id"]}"><h3>{b}</h3><ul class="bib-pilha">{"".join(map(item, ch(e)))}</ul></section>' for e, _, b in est)}
      <a class="bib-tudo" href="{b_}">{S["abre"]}</a></div>
    </details>'''
    (casa_ / 'lista.html').write_text(lista, encoding='utf8'); pag = (AQUI / 'pagina.html').read_text(encoding='utf8')
    if S is not PT:
        falta = []; pag = idiomas.traduz(pag, idiomas.mapa(S['lang'], '_pagina'), falta).replace('/*T*/', str(len(PRONTOS[S['lang']]))); pag = re.sub(r'((?:href|src)="|url\(|from \')\.?/?(icone|ilha|estante\.js)', r'\1/biblioteca/\2', pag)
        pag = pag.replace('/biblioteca/capa.jpg', '/biblioteca/capa-en.jpg')
        if falta: print(f'   {S["lang"]}: a página da biblioteca tem {len(falta)} trechos sem tradução: {falta[:5]}')
    O = EN if S is PT else PT
    acervo = ld({'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', '@id': f'{SITE}{S["raiz"]}/biblioteca/#acervo', 'name': S['bib'], 'description': S['resumo'].format(n=n),
         'url': f'{SITE}{S["raiz"]}/biblioteca/', 'inLanguage': S['lang'], 'isAccessibleForFree': True, 'license': LICENCA, 'author': AUTOR, 'publisher': AUTOR,
         'mainEntity': {'@type': 'ItemList', 'numberOfItems': n, 'itemListElement': [
            {'@type': 'ListItem', 'position': k + 1, 'url': f'{SITE}{end(x["id"], S)}', 'name': S['nome'](x)[0]} for k, x in enumerate(L)]}},
        trilha([(S['bib'], None)])]})
    for a, b in {'<!--DADOS-->': acervo, '/*ESTANTE*/': CSS, '<!--BUSCA-->': busca('q'), '/*N*/': str(n), '/*VER*/': ver, '<!--IDIOMA-->': f'{TROCA(S, O["raiz"] + "/biblioteca/")}{S["outro"][1]}</a>', '<!--ALT-->': f'<link rel="alternate" hreflang="x-default" href="{SITE}/biblioteca/"><link rel="alternate" hreflang="pt" href="{SITE}/biblioteca/"><link rel="alternate" hreflang="en" href="{SITE}/en/biblioteca/">',
                 '<!--TEMAS-->': f'<nav class="bib-temas" data-modo="links" aria-label="{S["est"]}">{"".join(f"""<a data-e="{e["id"]}" href="#{e["id"]}" style="{cores(e)}"><span>{a}</span></a>""" for e, a, _ in est)}</nav>',
                 '<!--ESTANTES-->': '\n'.join(f'<section class="bib-painel estante" id="{e["id"]}" data-e="{e["id"]}" style="{cores(e)};--n:{len(ch(e))}"><h2>{b}</h2><ul class="capas">{"".join(map(item, ch(e)))}</ul></section>' for e, _, b in est)}.items(): assert a in pag, a; pag = pag.replace(a, b)
    (casa_ / 'index.html').write_text(pag, encoding='utf8'); return MIN, ver, ns, lista, pag


MIN, VER, NS, lista, pag = casa(PT, BIB, PAG); B = BIB / 'busca'
casa(EN, CASA_EN, {x['id']: PAGEN.get(x['id'], '<html><body></body></html>') for x in L}, MIN)

# ---------------------------------------------------------------- 4. licenças das fontes
lic = AQUI / 'licencas.txt'
if fontes.NM.exists(): (BIB / 'LICENCAS.txt').write_text(lic.read_text(encoding='utf8').replace('<<fontes>>', '\n'.join(f'{a}: {b}' for a, b in dict(fontes.licencas(titulos.PACOTES)).items())), encoding='utf8')
print(f'{n} livros, {NS} capítulos, busca {sum(a.stat().st_size for a in B.glob("*")) // 1024} KB, fontes {sum(a.stat().st_size for a in fontes.DESTINO.rglob("*") if a.is_file()) // 1024} KB, lista {len(lista) // 1024} KB, página {len(pag) // 1024} KB, versão {VER}, em inglês {len(PRONTOS["en"])}')
