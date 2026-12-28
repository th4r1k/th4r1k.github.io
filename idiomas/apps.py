"""Os apps em outros idiomas. O português é a origem: cada app sai em <língua>/<app>/ a partir de idiomas/<língua>/<app>.json.

    python3 idiomas/apps.py              # refaz tudo o que tem tradução
    python3 idiomas/apps.py calistenia   # só um

O mapa tem "trechos" (texto da página e dos scripts, como nos livros), "pecas" (pedaços do código, tal como estão,
trocados antes dos trechos, na ordem), "pagina" (o mesmo, fora do código), "depois" (o mesmo, já com os trechos trocados) e "manifesto". O que falta traduzir sai em português e aparece no aviso.
O app traduzido usa as imagens do original e a mesma memória do aparelho: o progresso vale nas duas línguas."""
import hashlib, json, re, shutil, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(RAIZ / 'biblioteca/ferramentas'))
import idiomas as I
import seo
from compendio import compendio
SITE = 'https://th4r1k.github.io'


def app(lingua, nome):
    D = json.loads((RAIZ / 'idiomas' / lingua / f'{nome}.json').read_text(encoding='utf8')); p = (RAIZ / nome / 'index.html').read_text(encoding='utf8'); falta = []
    for a, b in D.get('pagina', []):       # na página toda
        if a not in p: print('   não achei na página:', a[:90])
        p = p.replace(a, b)
    def script(m):
        x = m[2]
        for a, b in D['pecas']: usadas.update([a] if a in x else []); x = x.replace(a, b)
        return m[1] + x + m[3]
    usadas = set(); p = re.sub(r'(<script(?![^>]*src=)[^>]*>)(.*?)(</script>)', script, p, flags=re.S)
    for a, _ in D['pecas']:
        if a not in usadas: print('   não achei no código:', a[:90])
    p = I.traduz(p, D['trechos'], falta)
    for a, b in D.get('depois', []):
        if a not in p: print('   não achei depois:', a[:90])
        p = p.replace(a, b)
    p = re.sub(r'(data-n=")([^"]+)"', lambda m: m[1] + D['trechos'].get(m[2], m[2]) + '"', p)   # nomes que os scripts leem
    p = p.replace('<html lang="pt-BR">', f'<html lang="{lingua}">').replace('content="pt_BR"', 'content="en_US"').replace(f'{SITE}/{nome}/capa.jpg', f'{SITE}/{nome}/capa-{lingua}.jpg').replace(f'property="og:url" content="{SITE}/{nome}/"', f'property="og:url" content="{SITE}/{lingua}/{nome}/"').replace(f'rel="canonical" href="{SITE}/{nome}/"', f'rel="canonical" href="{SITE}/{lingua}/{nome}/"')
    p = seo.app(p, lingua, nome)
    p = re.sub(r'(<link rel="(?:icon|apple-touch-icon|apple-touch-startup-image)"[^>]*href=")(?!/)', rf'\1/{nome}/', p)
    s = RAIZ / lingua / nome; s.mkdir(parents=True, exist_ok=True); (s / 'index.html').write_text(p, encoding='utf8')
    m = json.loads((RAIZ / nome / 'manifest.webmanifest').read_text(encoding='utf8')); m.update(D['manifesto']); m['lang'] = lingua; m['id'] = f'/{lingua}/{nome}/'
    for i in m['icons']: i['src'] = f'/{nome}/' + i['src']
    (s / 'manifest.webmanifest').write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf8')
    # o cache é do site inteiro: cada língua com o seu nome, para uma não apagar o da outra
    w = (RAIZ / nome / 'sw.js').read_text(encoding='utf8').replace(f"'{nome}-", f"'{lingua}-{nome}-"); w = re.sub(r"(['\"])((?:icone|dados/|motor/)[\w./-]*)\1", rf'\1/{nome}/\2\1', w)
    extra = RAIZ / 'idiomas' / lingua / f'{nome}-dados'      # dados próprios da língua, em <língua>/<app>/dados
    if extra.is_dir():
        shutil.copytree(extra, s / 'dados', dirs_exist_ok=True)
        for f in extra.iterdir(): w = w.replace(f'"/{nome}/dados/{f.name}"', f'"dados/{f.name}"')
    # arquivos que ficam na pasta do original também saem do que está guardado; a versão acompanha o conteúdo daqui
    w = w.replace('!u.pathname.startsWith(raiz))', '!(u.pathname.startsWith(raiz) || TUDO.includes(u.pathname)))').replace('raiz + u.pathname.slice(raiz.length)', 'u.pathname')
    w = re.sub(r"const V = '\w+'", "const V = '" + hashlib.sha256((w + p).encode()).hexdigest()[:10] + "'", w); (s / 'sw.js').write_text(w, encoding='utf8')
    e = I.confere(re.sub(r'<script type="text/plain".*?</script>', '', p, flags=re.S)); print(f'{lingua}/{nome}: {len(p) // 1024} KB' + (f', {len(falta)} sem tradução, como “{falta[0][:80]}”' if falta else '') + (f'\n   CÓDIGO COM ERRO {e}' if e else '')); return falta


if __name__ == '__main__':
    for f in sorted((RAIZ / 'idiomas').glob('*/*.json')):
        if len(sys.argv) < 2 or f.stem in sys.argv[1:]: (compendio if (RAIZ / f.stem / 'livro').is_dir() else app)(f.parent.name, f.stem)   # os compêndios têm muitos arquivos
