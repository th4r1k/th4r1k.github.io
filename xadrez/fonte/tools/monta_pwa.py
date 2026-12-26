"""Monta a versão instalável na pasta de cima (rode monta.py antes): index.html com cabeçalho próprio, manifesto e sw.js."""
import hashlib, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.dirname(R); L = lambda p: open(os.path.join(R, p), encoding='utf8').read(); URL = 'https://th4r1k.github.io/xadrez/'
DESC = 'Jogue contra adversários de vários níveis, resolva problemas de tática, treine finais e aberturas e analise as suas partidas. Funciona sem internet.'
telas = [tuple(map(int, l.split())) for l in L('tools/telas.txt').strip().split('\n')]
cab = ['<title>Xadrez</title>', '<meta name="description" content="%s">' % DESC, '<meta name="robots" content="noindex">', '<meta name="theme-color" content="#1c44ad" media="(prefers-color-scheme: light)">', '<meta name="theme-color" content="#17317a" media="(prefers-color-scheme: dark)">',
       '<link rel="alternate" hreflang="pt" href="https://th4r1k.github.io/xadrez/">', '<link rel="alternate" hreflang="en" href="https://th4r1k.github.io/en/xadrez/">', '<link rel="manifest" href="manifest.webmanifest">', '<link rel="icon" type="image/png" sizes="192x192" href="icone-192.png?v=2">', '<link rel="apple-touch-icon" href="icone-180.png?v=2">', '<meta name="apple-mobile-web-app-capable" content="yes">', '<meta name="mobile-web-app-capable" content="yes">', '<meta name="apple-mobile-web-app-title" content="Xadrez">', '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">', '<meta name="format-detection" content="telephone=no">',
       '<meta property="og:type" content="website">', '<meta property="og:title" content="Xadrez">', '<meta property="og:description" content="%s">' % DESC, '<meta property="og:url" content="%s">' % URL, '<meta property="og:image" content="%scapa.jpg">' % URL, '<meta property="og:locale" content="pt_BR">', '<meta name="twitter:card" content="summary_large_image">'] + [
       '<link rel="apple-touch-startup-image" media="screen and (device-width:%dpx) and (device-height:%dpx) and (-webkit-device-pixel-ratio:%d) and (orientation:portrait)" href="abertura/%dx%d.png">' % (w, h, d, w * d, h * d) for w, h, d in telas]
h = L('out/index.html'); h, n = re.subn(r'<title>.*?</title>\n<meta name="claude:search"[^>]*>', lambda m: '\n'.join(cab), h, count=1, flags=re.S); assert n == 1
assert h.count('<claude-header class="topo" id="topo">') == 1 and h.count('</claude-header>') == 1; h = h.replace('<claude-header class="topo" id="topo">', '<header class="topo" id="topo">').replace('</claude-header>', '</header>')
a = '<script>App.inicia();</script>'; assert h.count(a) == 1; h = h.replace(a, '<script>\n%s\n</script>\n<script>App.inicia(); Pwa.liga();</script>' % L('src/js/pwa.js').strip()); assert 'claude-header' not in h.split('<style>')[0]
open(P + '/index.html', 'w', encoding='utf8').write(h)
json.dump({'name': 'Xadrez', 'short_name': 'Xadrez', 'description': DESC, 'lang': 'pt-BR', 'id': '/xadrez/', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#1c44ad', 'theme_color': '#1c44ad', 'categories': ['games', 'education'],
    'icons': [{'src': 'icone-192.png?v=2', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icone-512.png?v=2', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icone-mascara.png?v=2', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
    'shortcuts': [{'name': 'Resolver problemas', 'url': './#tatica'}, {'name': 'Jogar', 'url': './#jogar'}, {'name': 'Analisar', 'url': './#analisar'}]}, open(P + '/manifest.webmanifest', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
tudo = ['./', 'manifest.webmanifest', 'dados/problemas.csv', 'dados/aberturas.csv', 'motor/stockfish.js', 'icone-180.png', 'icone-192.png', 'icone-512.png']
H = hashlib.sha256(); [H.update(open(P + '/' + ('index.html' if f == './' else f), 'rb').read()) for f in tudo]; v = H.hexdigest()[:10]
open(P + '/sw.js', 'w', encoding='utf8').write('''/* Guarda o app inteiro no aparelho. V muda a cada publicação; a versão nova só entra quando a pessoa toca em Atualizar.
   O nome do cache leva o prefixo xadrez- porque outros apps moram no mesmo endereço. */
const V = '%s', C = 'xadrez-' + V, TUDO = %s;
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all(TUDO.map(u => fetch(u + '?v=' + V, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r); }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('xadrez-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data === 'ja') skipWaiting(); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), raiz = new URL('./', location).pathname; if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(raiz)) return;
  const chave = q.mode === 'navigate' ? './' : raiz + u.pathname.slice(raiz.length); e.respondWith(caches.open(C).then(c => c.match(chave, { ignoreSearch: true })).then(r => r || fetch(q)));
});
''' % (v, json.dumps(tudo)))
print('versão', v, '|', sum(os.path.getsize(P + '/' + ('index.html' if f == './' else f)) for f in tudo) // 1024, 'KB guardados no aparelho')
