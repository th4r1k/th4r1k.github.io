/* Guarda o app inteiro no aparelho. V muda a cada publicação; a versão nova só entra quando a pessoa toca em Atualizar.
   O nome do cache leva o prefixo xadrez- porque outros apps moram no mesmo endereço. */
const V = '16c3b7545e', C = 'xadrez-' + V, TUDO = ["./", "manifest.webmanifest", "dados/problemas.csv", "dados/aberturas.csv", "motor/stockfish.js", "icone-180.png", "icone-192.png", "icone-512.png"];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all(TUDO.map(u => fetch(u + '?v=' + V, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r); }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('xadrez-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data === 'ja') skipWaiting(); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), raiz = new URL('./', location).pathname; if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(raiz)) return;
  const chave = q.mode === 'navigate' ? './' : raiz + u.pathname.slice(raiz.length); e.respondWith(caches.open(C).then(c => c.match(chave, { ignoreSearch: true })).then(r => r || fetch(q)));
});
