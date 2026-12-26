/* Guarda o Compêndio inteiro no aparelho e responde dali, com ou sem internet.
   Cada arquivo leva a sua impressão digital (SHA-256): numa versão nova só baixa o que mudou, e a troca só acontece
   quando tudo chegou certo. A lista abaixo é escrita por ferramentas/versao.py. */
const COFRE = 'en-matematica-1';
const ARQUIVOS = {
 "index.html": "5f0e36dae0f7",
 "manifest.webmanifest": "8b2c99550278",
 "/matematica/css/aparelho.css": "496e60dc4e0a",
 "/matematica/css/app.css": "32a140ef9ee2",
 "dados/busca.json": "faf67987623b",
 "/matematica/fontes/libre-caslon-display-latin-400-normal.woff2": "84267e937417",
 "/matematica/fontes/libre-caslon-display-latin-ext-400-normal.woff2": "7a17a86fb7c3",
 "/matematica/fontes/source-serif-4-greek-opsz-italic.woff2": "d29b0cfc1b6b",
 "/matematica/fontes/source-serif-4-greek-opsz-normal.woff2": "d69b8909cbcc",
 "/matematica/fontes/source-serif-4-latin-ext-opsz-italic.woff2": "2078240cee94",
 "/matematica/fontes/source-serif-4-latin-ext-opsz-normal.woff2": "155f6e701097",
 "/matematica/fontes/source-serif-4-latin-opsz-italic.woff2": "96e639320972",
 "/matematica/fontes/source-serif-4-latin-opsz-normal.woff2": "f2ea9c12d2fe",
 "/matematica/icones/icone-180.png": "a933c4e4cbf5",
 "/matematica/icones/icone-192.png": "04433878ae77",
 "/matematica/icones/icone-512.png": "01896479b5b7",
 "/matematica/icones/icone-mascara-512.png": "13284e9b3fca",
 "js/algebra.js": "58336eb13fb8",
 "js/antes.js": "69e130919c33",
 "js/aparelho.js": "f697bc25cb38",
 "js/base.js": "fc0d3485a5d3",
 "js/calcular.js": "62b443a6532b",
 "js/figura.js": "145d84a0cc53",
 "js/hoje.js": "dc82c8cbdd5d",
 "js/lab-acaso.js": "073bfebfc35d",
 "js/lab-calculo.js": "5b9cc6df1b64",
 "js/lab-estruturas.js": "826601bcbb15",
 "js/lab-geometria.js": "58621e1e566b",
 "js/lab-numeros.js": "2c7dc461b28b",
 "js/livro.js": "936e8759a4b2",
 "js/praticar.js": "fde9fcaf4155",
 "js/problemas.js": "ba3bff7d82e1",
 "js/professor.js": "cb9f441d7e98",
 "js/provas.js": "8b613bd66a0a",
 "js/treinos.js": "55e656201893",
 "js/treinos2.js": "85855a7b9e85",
 "js/treinos3.js": "6f316677748d",
 "/matematica/katex/fonts/KaTeX_AMS-Regular.woff2": "0cdd387c9590",
 "/matematica/katex/fonts/KaTeX_Caligraphic-Bold.woff2": "de7701e42cf1",
 "/matematica/katex/fonts/KaTeX_Caligraphic-Regular.woff2": "5d53e70ad607",
 "/matematica/katex/fonts/KaTeX_Fraktur-Bold.woff2": "74444efd593c",
 "/matematica/katex/fonts/KaTeX_Fraktur-Regular.woff2": "51814d270d06",
 "/matematica/katex/fonts/KaTeX_Main-Bold.woff2": "0f60d1b89793",
 "/matematica/katex/fonts/KaTeX_Main-BoldItalic.woff2": "99cd42a3c072",
 "/matematica/katex/fonts/KaTeX_Main-Italic.woff2": "97479ca6cce9",
 "/matematica/katex/fonts/KaTeX_Main-Regular.woff2": "c2342cd8b869",
 "/matematica/katex/fonts/KaTeX_Math-BoldItalic.woff2": "dc47344dbb6c",
 "/matematica/katex/fonts/KaTeX_Math-Italic.woff2": "7af58c5ec8f1",
 "/matematica/katex/fonts/KaTeX_SansSerif-Bold.woff2": "e99ae51144bf",
 "/matematica/katex/fonts/KaTeX_SansSerif-Italic.woff2": "00b26ac825e2",
 "/matematica/katex/fonts/KaTeX_SansSerif-Regular.woff2": "68e8c73ef42a",
 "/matematica/katex/fonts/KaTeX_Script-Regular.woff2": "036d4e95149b",
 "/matematica/katex/fonts/KaTeX_Size1-Regular.woff2": "6b47c40166b6",
 "/matematica/katex/fonts/KaTeX_Size2-Regular.woff2": "d04c54219f9e",
 "/matematica/katex/fonts/KaTeX_Size3-Regular.woff2": "73d591271b16",
 "/matematica/katex/fonts/KaTeX_Size4-Regular.woff2": "a4af7d414440",
 "/matematica/katex/fonts/KaTeX_Typewriter-Regular.woff2": "71d517d67827",
 "/matematica/katex/katex.min.css": "b075123b50e5",
 "/matematica/katex/katex.min.js": "e8d885505949",
 "livro/01.html": "662cac09d4e7",
 "livro/02.html": "f6ceab7548ce",
 "livro/03.html": "672647fe0507",
 "livro/04.html": "05469637379d",
 "livro/05.html": "fb9dd9f6a5f0",
 "livro/06.html": "3e2180945d7f",
 "livro/07.html": "658d9eea1a85",
 "livro/08.html": "2326ccf6f826",
 "livro/09.html": "ff70a7120a39",
 "livro/10.html": "9b0fbf381851",
 "livro/11.html": "07dc186465a0",
 "livro/12.html": "550c7a2e1ec8",
 "livro/13.html": "87236d754386",
 "livro/14.html": "23b44e4be1f7",
 "livro/15.html": "fbbca937013c",
 "livro/16.html": "72b749f7f60c",
 "livro/17.html": "9f451125a444",
 "livro/18.html": "08ee4a4407d8",
 "livro/19.html": "99e87c3b1df5",
 "livro/20.html": "88229b890a11",
 "livro/21.html": "7b26c170c213",
 "livro/22.html": "dfa0a64ad7d6",
 "livro/23.html": "43368cfeea41",
 "livro/24.html": "b96de1e77478",
 "livro/25.html": "cf2031267a3e",
 "livro/26.html": "8b491dca3212",
 "livro/27.html": "5fe561e6a274",
 "livro/28.html": "b4fefc096037",
 "livro/29.html": "42760f4f18f3",
 "livro/30.html": "60fdee2dc79b",
 "livro/31.html": "a936d9e3271b",
 "livro/32.html": "7e362f4290a4",
 "livro/33.html": "4b30d3b9f3d9",
 "livro/34.html": "23eb47803cfd",
 "livro/35.html": "ebe9617690a1",
 "livro/36.html": "0a556befce30",
 "livro/37.html": "62bdc426fcd7",
 "livro/38.html": "18dfbd968a99",
 "livro/39.html": "c548e7b46aaf",
 "livro/40.html": "d4497722dcc2",
 "livro/41.html": "321c02856187",
 "livro/42.html": "7b1679cfe7b2"
};
const BASE = new URL('./', self.location).href;
const chave = a => new URL(a, BASE).href + '?h=' + ARQUIVOS[a];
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
  for (const k of await caches.keys()) if (k.startsWith('en-matematica-') && k !== COFRE) await caches.delete(k); /* os outros apps do endereço têm os seus */
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'atualiza') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET') return;
  const a = u.startsWith(BASE) ? u.slice(BASE.length) || 'index.html' : u.startsWith(self.location.origin) ? u.slice(self.location.origin.length) : ''; if (!ARQUIVOS[a]) return;
  e.respondWith(caches.open(COFRE).then(c => c.match(chave(a))).then(x => x || fetch(r)));
});
