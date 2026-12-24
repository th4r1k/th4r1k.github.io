"""Peças que a biblioteca acrescenta a um livro, sem mexer no texto dele. O conteúdo fica em pecas/<id>.txt:

    abre: id-do-capítulo      a abertura entra antes dele
    fim: id-do-capítulo       o “Veja o que ficou” entra antes dele (com + na frente, depois)

    classe: band              se a vizinha não servir de molde, a classe da seção
    caixa: wrap               e a da caixa de dentro

    # essencial               cinco frases, com **negrito**
    - **Ideia.** Explicação.
    # atalhos                 #âncora | título | o que há lá
    - #sinais | Não sei se é rinite | Compare com resfriado
    # perguntas               + certa, - errada, = por quê | #capítulo
    ? Pergunta
    + certa
    - errada
    = Porque sim. | #sinais
    # extra antes #id         html livre, uma seção inteira (também “depois #id” e “dentro #id”)

A seção criada copia a etiqueta e as classes da vizinha, para pegar a largura e o fundo do livro."""
import html, json, re
from pathlib import Path

PASTA = Path(__file__).resolve().parent / 'pecas'; CAIXA = {'wrap', 'in', 'w', 'inner'}
rico = lambda t: re.sub(r'`(.+?)`', r'<code>\1</code>', re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html.escape(t.strip(), quote=False)))


def le(ident):
    f = PASTA / f'{ident}.txt'
    if not f.exists(): return None
    o = {'extra': []}; parte = None; q = None
    for l in f.read_text(encoding='utf8').splitlines():
        m = re.match(r'# (essencial|atalhos|perguntas|extra (antes|depois|dentro) #(\S+))\s*$', l)
        if m:
            parte = m[1].split()[0]
            if parte == 'extra': o['extra'].append([m[2], m[3], ''])
            else: o[parte] = []
        elif parte is None:
            if ':' in l: a, b = l.split(':', 1); o[a.strip()] = b.strip()
        elif parte == 'extra': o['extra'][-1][2] += l + '\n'
        elif not l.strip(): continue
        elif parte == 'essencial': o[parte].append(l[2:])
        elif parte == 'atalhos': o[parte].append([x.strip() for x in l[2:].split('|')])
        elif l[0] == '?': q = {'p': l[2:].strip(), 'o': []}; o[parte].append(q)
        elif l[0] in '+-': q['o'].insert(0, l[2:].strip()) if l[0] == '+' else q['o'].append(l[2:].strip())
        elif l[0] == '=': a, _, b = l[2:].rpartition('|'); q['r'] = (a or b).strip(); q['i'] = b.strip() if a else ''
    return o


def secao(p, ident, o={}):
    """posição da seção com esse id e a moldura (abre, fecha) para uma vizinha igual"""
    m = re.search(rf'<(section|article|div|footer|header)\b[^>]*\bid="{re.escape(ident)}"[^>]*>', p)
    if not m:      # o id está no título: vale a seção em volta
        k = p.find(f'id="{ident}"'); k = p.rfind('<section', 0, k) if k > 0 else -1
        if k < 0: raise SystemExit(f'não achei a seção #{ident}')
        m = re.compile(r'<(section)\b[^>]*>').match(p, k)
    c = re.search(r'class="([^"]*)"', m[0]); c = c[1] if c else ''; tag = m[1] if m[1] in ('section', 'article') else 'section'
    resto = p[m.end():m.end() + 900]; d = re.search(r'<div class="([^"]*)"', resto); dentro = d[1] if d and CAIXA & set(d[1].split()) else ''; c = o.get('classe', c); dentro = o.get('caixa', dentro)
    return m.start(), lambda i, h: f'<{tag} id="{i}"' + (f' class="{c}"' if c else '') + '>' + (f'<div class="{dentro}">' if dentro else '') + f'<div class="pc">{h}</div>' + ('</div>' if dentro else '') + f'</{tag}>'


def fecha(p, i):
    """fim da seção que começa em i"""
    tag = re.match(r'<(\w+)', p[i:])[1]; n = 0
    for m in re.finditer(rf'<(/?){tag}\b', p[i:]):
        n += -1 if m[1] else 1
        if not n: return i + p.index('>', i + m.start()) - i + 1
    raise SystemExit('seção sem fim')


def poe(p, ident, bloco):
    o = le(ident)
    for n in ('abre', 'treino', *(f'extra{k}' for k in range(9))): p = re.sub(rf'<!--{n}-->.*?<!--/{n}-->\n?', '', p, flags=re.S)
    if not o: return p
    if o.get('essencial') or o.get('atalhos'):
        i, mold = secao(p, o['abre'], o); h = ''
        if o.get('essencial'): h += '<h2 id="em-um-minuto">O essencial em um minuto</h2><ol class="pc-min">' + ''.join(f'<li><span>{rico(x)}</span></li>' for x in o['essencial']) + '</ol>'
        if o.get('atalhos'): h += ('<h3' if o.get('essencial') else '<h2') + ' id="va-direto">Vá direto ao que você precisa' + ('</h3>' if o.get('essencial') else '</h2>') + '<ul class="pc-rumo">' + ''.join(f'<li><a href="{a}"><b>{rico(b)}</b>{rico(c)}</a></li>' for a, b, c in o['atalhos']) + '</ul>'
        p = bloco(p, 'abre', mold('comece', h), lambda p: i)
    for k, (onde, alvo, h) in enumerate(o['extra']):
        if onde == 'dentro': i = fecha(p, secao(p, alvo)[0]); i = p.rindex('</', 0, i); d = p.rfind('</div>', 0, i); i = d if d > 0 and not p[d + 6:i].strip() and secao(p, alvo)[1]('x', '').count('<div') > 1 else i; c = f'<div class="pc">{h.strip()}</div>'
        else:
            i, mold = secao(p, alvo); i = i if onde == 'antes' else fecha(p, i); nome = re.search(r'<!--\s*id:\s*(\S+)\s*-->', h); c = mold(nome[1] if nome else f'mais-{k + 1}', re.sub(r'<!--.*?-->\s*', '', h).strip())
        p = bloco(p, f'extra{k}', c, lambda p: i)
    if o.get('perguntas'):
        depois = o['fim'][0] == '+'; i, mold = secao(p, o['fim'].lstrip('+'), o); i = fecha(p, i) if depois else i; n = len(o['perguntas'])
        for q in o['perguntas']: assert len(q['o']) > 1 and 'r' in q, (ident, q['p'])
        h = f'<h2 id="veja-o-que-ficou">Veja o que ficou</h2><p>{n} perguntas rápidas. Lembrar com esforço fixa mais do que reler. Se errar, a resposta explica e leva ao capítulo.</p><div class="pc-quiz"></div><script type="application/json" class="pc-dados">{json.dumps(o["perguntas"], ensure_ascii=False, separators=(",", ":")).replace("`", "").replace("</", "<\\/")}</script>'
        p = bloco(p, 'treino', mold('fixar', h), lambda p: i)
    ids = set(re.findall(r'\bid=["\']([^"\']+)', p))
    for a in [x[0] for x in o.get('atalhos', [])] + [q['i'] for q in o.get('perguntas', [])] + re.findall(r'href="(#[^"]+)"', ''.join(x[2] for x in o['extra'])):
        if a and a[1:] not in ids: print(f'   {ident}: o atalho {a} não existe')
    return p
