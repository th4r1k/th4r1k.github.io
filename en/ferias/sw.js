/* Guarda o app inteiro no aparelho. Depois da primeira abertura com internet, ele abre sem nenhuma.
   A versão muda sozinha quando fonte/monta.py roda e algum arquivo mudou. */
const VERSAO = 'en-ferias-c4b45d842c', ARQUIVOS = ['./', 'manifest.webmanifest', 'gabarito.woff2', 'atkinson.woff2', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('en-ferias-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'troca') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSAO).then(async c => (e.request.mode === 'navigate' ? await c.match('./') : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
