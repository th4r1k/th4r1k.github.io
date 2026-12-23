/* Guarda o Compêndio inteiro no aparelho e responde dali, com ou sem internet.
   Cada arquivo leva a sua impressão digital (SHA-256): numa versão nova só baixa o que mudou, e a troca só acontece
   quando tudo chegou certo. A lista abaixo é escrita por ferramentas/versao.py. */
const COFRE = 'matematica-1';
const ARQUIVOS = {
 "index.html": "e8d86b538ba3",
 "manifest.webmanifest": "9bdeffa35596",
 "css/aparelho.css": "5d7de27d2808",
 "css/app.css": "32a140ef9ee2",
 "dados/busca.json": "fab3131d90f8",
 "fontes/libre-caslon-display-latin-400-normal.woff2": "84267e937417",
 "fontes/libre-caslon-display-latin-ext-400-normal.woff2": "7a17a86fb7c3",
 "fontes/source-serif-4-greek-opsz-italic.woff2": "d29b0cfc1b6b",
 "fontes/source-serif-4-greek-opsz-normal.woff2": "d69b8909cbcc",
 "fontes/source-serif-4-latin-ext-opsz-italic.woff2": "2078240cee94",
 "fontes/source-serif-4-latin-ext-opsz-normal.woff2": "155f6e701097",
 "fontes/source-serif-4-latin-opsz-italic.woff2": "96e639320972",
 "fontes/source-serif-4-latin-opsz-normal.woff2": "f2ea9c12d2fe",
 "icones/icone-180.png": "dd4d13582f32",
 "icones/icone-192.png": "a7b9d3b3f3a1",
 "icones/icone-512.png": "263b75401afe",
 "icones/icone-mascara-512.png": "6c027df0e8c0",
 "js/algebra.js": "f0bd95a4946d",
 "js/antes.js": "42ae701e8e43",
 "js/aparelho.js": "9c7160400d6f",
 "js/base.js": "3137df507cbd",
 "js/calcular.js": "587665b6dc83",
 "js/figura.js": "b0a28a96e203",
 "js/hoje.js": "1b35b55a4d5f",
 "js/lab-acaso.js": "26d9acb2472e",
 "js/lab-calculo.js": "c3e2df0e82d1",
 "js/lab-estruturas.js": "3bcebf3d88d0",
 "js/lab-geometria.js": "8f0b5b2b88aa",
 "js/lab-numeros.js": "a2e3d7012e12",
 "js/livro.js": "98e5e935d482",
 "js/praticar.js": "be950e7f6e30",
 "js/problemas.js": "3673a90fa0ff",
 "js/professor.js": "bd219601e74b",
 "js/provas.js": "1ac52e21e9c1",
 "js/treinos.js": "d9530ae6a192",
 "js/treinos2.js": "8b8ecd4234aa",
 "js/treinos3.js": "4851317cb345",
 "katex/fonts/KaTeX_AMS-Regular.woff2": "0cdd387c9590",
 "katex/fonts/KaTeX_Caligraphic-Bold.woff2": "de7701e42cf1",
 "katex/fonts/KaTeX_Caligraphic-Regular.woff2": "5d53e70ad607",
 "katex/fonts/KaTeX_Fraktur-Bold.woff2": "74444efd593c",
 "katex/fonts/KaTeX_Fraktur-Regular.woff2": "51814d270d06",
 "katex/fonts/KaTeX_Main-Bold.woff2": "0f60d1b89793",
 "katex/fonts/KaTeX_Main-BoldItalic.woff2": "99cd42a3c072",
 "katex/fonts/KaTeX_Main-Italic.woff2": "97479ca6cce9",
 "katex/fonts/KaTeX_Main-Regular.woff2": "c2342cd8b869",
 "katex/fonts/KaTeX_Math-BoldItalic.woff2": "dc47344dbb6c",
 "katex/fonts/KaTeX_Math-Italic.woff2": "7af58c5ec8f1",
 "katex/fonts/KaTeX_SansSerif-Bold.woff2": "e99ae51144bf",
 "katex/fonts/KaTeX_SansSerif-Italic.woff2": "00b26ac825e2",
 "katex/fonts/KaTeX_SansSerif-Regular.woff2": "68e8c73ef42a",
 "katex/fonts/KaTeX_Script-Regular.woff2": "036d4e95149b",
 "katex/fonts/KaTeX_Size1-Regular.woff2": "6b47c40166b6",
 "katex/fonts/KaTeX_Size2-Regular.woff2": "d04c54219f9e",
 "katex/fonts/KaTeX_Size3-Regular.woff2": "73d591271b16",
 "katex/fonts/KaTeX_Size4-Regular.woff2": "a4af7d414440",
 "katex/fonts/KaTeX_Typewriter-Regular.woff2": "71d517d67827",
 "katex/katex.min.css": "b075123b50e5",
 "katex/katex.min.js": "e8d885505949",
 "livro/01.html": "10dedff26412",
 "livro/02.html": "7f076d45600f",
 "livro/03.html": "ebf8a9bbd2e6",
 "livro/04.html": "7f04941c1507",
 "livro/05.html": "61acc861aadd",
 "livro/06.html": "247ed1c4a24d",
 "livro/07.html": "014d2fc34716",
 "livro/08.html": "836795efe3f8",
 "livro/09.html": "3e61154839a6",
 "livro/10.html": "4399a9addfa7",
 "livro/11.html": "38287a1f0b53",
 "livro/12.html": "ffa3e6b447cd",
 "livro/13.html": "ad905ede5ff4",
 "livro/14.html": "0649900c602d",
 "livro/15.html": "fd9297fae170",
 "livro/16.html": "1bbfdfe9aad9",
 "livro/17.html": "aae21719fc95",
 "livro/18.html": "e9557ac1dc9c",
 "livro/19.html": "74664ca60363",
 "livro/20.html": "40055eee77e7",
 "livro/21.html": "c68d8d41f68e",
 "livro/22.html": "e5bf14a4b388",
 "livro/23.html": "4585446e96fe",
 "livro/24.html": "f59ca2fd4eca",
 "livro/25.html": "3ab7cd1ace17",
 "livro/26.html": "3e805cb061ea",
 "livro/27.html": "8f9817df224e",
 "livro/28.html": "97b7518e6c9c",
 "livro/29.html": "70c485f94ac5",
 "livro/30.html": "689aa46e7e28",
 "livro/31.html": "b915494542ab",
 "livro/32.html": "c668a4b7f937",
 "livro/33.html": "565c2d2ba72c",
 "livro/34.html": "eafc78d91746",
 "livro/35.html": "a7a9e377cc43",
 "livro/36.html": "41968d97a1b1",
 "livro/37.html": "65d75e7ff30d",
 "livro/38.html": "f4c6de4c070b",
 "livro/39.html": "caa39dbdd54a",
 "livro/40.html": "3690a39a4d68",
 "livro/41.html": "55ce0d701cef",
 "livro/42.html": "e86691c2201b"
};
const BASE = new URL('./', self.location).href;
const chave = a => BASE + a + '?h=' + ARQUIVOS[a];
const digital = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');

async function guarda(cofre, a) {
  const k = chave(a); if (await cofre.match(k)) return;
  const r = await fetch(k, {cache: 'reload'}); if (!r.ok) throw new Error(a + ': HTTP ' + r.status);
  const b = await r.arrayBuffer(); if (await digital(b) !== ARQUIVOS[a]) throw new Error(a + ': chegou outra versão');
  await cofre.put(k, new Response(b, {headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}}));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const cofre = await caches.open(COFRE), fila = Object.keys(ARQUIVOS);
  await Promise.all(Array.from({length: 6}, async () => { while (fila.length) await guarda(cofre, fila.shift()); }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const cofre = await caches.open(COFRE), valem = new Set(Object.keys(ARQUIVOS).map(chave));
  for (const r of await cofre.keys()) if (!valem.has(r.url)) await cofre.delete(r);
  for (const k of await caches.keys()) if (k.startsWith('matematica-') && k !== COFRE) await caches.delete(k); /* os outros apps do endereço têm os seus */
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'atualiza') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET' || !u.startsWith(BASE)) return;
  const a = u.slice(BASE.length) || 'index.html'; if (!ARQUIVOS[a]) return;
  e.respondWith(caches.open(COFRE).then(c => c.match(chave(a))).then(x => x || fetch(r)));
});
