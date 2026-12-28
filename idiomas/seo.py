"""Dados estruturados (JSON-LD) refeitos no idioma da página, a partir das próprias metatags."""
import html, json, re
SITE = 'https://th4r1k.github.io'
LICENCA = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
AUTOR = {'@type': 'Person', 'name': 'Tharik', 'url': SITE + '/'}
CASA = {'pt-BR': 'Tudo aqui é de graça', 'en': 'Everything here is free'}
BLOCO = re.compile(r'<script type="application/ld\+json">.*?</script>', re.S)
def _m(p, pad, pad2=None):
    m = re.search(pad, p) or (re.search(pad2, p) if pad2 else None)
    return html.unescape(m[1]) if m else ''
def escreve(o):
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + '</script>'
def app(p, lingua, nome_app):
    """Troca o bloco do app pelo mesmo em outra língua: nome, descrição, imagem e endereço saem da própria página."""
    if not BLOCO.search(p): return p
    u = f'{SITE}/{lingua}/{nome_app}/'
    nome = _m(p, r'<meta property="og:title" content="([^"]*)"', r'<title>([^<]*)</title>')
    desc = _m(p, r'<meta name="description" content="([^"]*)"')
    img = _m(p, r'<meta property="og:image" content="([^"]*)"')
    o = {'@context': 'https://schema.org', '@graph': [
        {'@type': ['WebApplication', 'LearningResource'], '@id': u + '#app', 'name': nome, 'description': desc, 'url': u,
         'inLanguage': lingua, 'image': img, 'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Web',
         'isAccessibleForFree': True, 'license': LICENCA, 'author': AUTOR, 'publisher': AUTOR,
         'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'BRL'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': CASA.get(lingua, CASA['en']), 'item': f'{SITE}/{lingua}/'},
            {'@type': 'ListItem', 'position': 2, 'name': nome}]}]}
    return BLOCO.sub(lambda _: escreve(o), p, count=1)
