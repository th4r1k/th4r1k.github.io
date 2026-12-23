/* Guarda o guia inteiro no aparelho e responde dali, com ou sem internet.
   Cada arquivo leva a sua impressão digital (SHA-256): numa versão nova só baixa o que mudou, e a troca só acontece
   quando tudo chegou certo. A lista abaixo é escrita por ferramentas/versao.py. */
const COFRE = 'japones-1';
const ARQUIVOS = {
 "index.html": "9b4292a650e0",
 "manifest.webmanifest": "ff1fad530b5c",
 "conteudo/c.html": "55c6b4d6bca4",
 "conteudo/e.html": "d3c5ea33e733",
 "conteudo/f.html": "82d1feb2f418",
 "conteudo/g.html": "0b29273669c4",
 "conteudo/r.html": "34d409684365",
 "conteudo/v.html": "525a76a3c506",
 "css/aparelho.css": "dc1e98b7fa3c",
 "css/estilo.css": "71791a2a887d",
 "data/kanji.json": "3dc431b18ee5",
 "data/palavras.json": "5004b6e97051",
 "data/radicais.json": "b6d6a948eb97",
 "data/textos.json": "ee9c4e43ea49",
 "data/tracos-0.json": "d8a4ebd2240f",
 "data/tracos-1.json": "2a079bd7a5d6",
 "data/tracos-10.json": "2aa39eba5f33",
 "data/tracos-2.json": "b0a2fd51e52f",
 "data/tracos-3.json": "86b1d4e3033e",
 "data/tracos-4.json": "905b40f6f395",
 "data/tracos-5.json": "9b627fe357bf",
 "data/tracos-6.json": "4169b2376bca",
 "data/tracos-7.json": "fd97cdbef0fd",
 "data/tracos-8.json": "2800eb965564",
 "data/tracos-9.json": "04453be6cb0a",
 "data/tracos-kana.json": "fc8c84c1eb1a",
 "fontes/dot-400.woff2": "9a3a03fdef9a",
 "fontes/hind-400-macron.woff2": "7300761fc94b",
 "fontes/hind-400.woff2": "5d502d2a88bd",
 "fontes/hind-500-macron.woff2": "ac593908b7dc",
 "fontes/hind-500.woff2": "90122c4694ba",
 "fontes/hind-600-macron.woff2": "f2ff3b5140f6",
 "fontes/hind-600.woff2": "4b5ee09551dc",
 "fontes/hind-700-macron.woff2": "e83d161d79b9",
 "fontes/hind-700.woff2": "76b0db85dd6b",
 "fontes/klee-400.woff2": "5bf0146dcc04",
 "fontes/zen-500.woff2": "4f93d62124ff",
 "fontes/zen-700.woff2": "08e51ad4ccbb",
 "fontes/zen-900.woff2": "07e13f31707e",
 "icones/icone-180.png": "ce621f8a3249",
 "icones/icone-192.png": "2ea94302a3fd",
 "icones/icone-512.png": "b40f52dc6399",
 "icones/icone-mascara-512.png": "d2ee8dd8ce44",
 "js/antes.js": "4f935b3d958d",
 "js/aparelho.js": "6f22fa953a21",
 "js/dicionario.js": "2b1ccc4c329c",
 "js/guia.js": "ea01108b6f96",
 "js/inicio.js": "c82b9f5393a2",
 "js/ler.js": "76922e63685b",
 "js/motores.js": "fd49c5dd4d49",
 "js/nucleo.js": "09a342811f28",
 "js/praticar.js": "e56ec5aa7ae3",
 "js/professor.js": "0a3e8ae289d6",
 "js/treinos.js": "a261ff934509",
 "js/voz.js": "53404d7f7654",
 "voz/chibi_tts.wasm": "b167491f258b",
 "voz/leituras.json": "62d68d16b7d0",
 "voz/motor.js": "3e36bc1645b9",
 "voz/rede.wasm": "8a7a4560245e"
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
  for (const k of await caches.keys()) if (k.startsWith('japones-') && k !== COFRE) await caches.delete(k); /* os outros apps do endereço têm os seus */
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'atualiza') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET' || !u.startsWith(BASE)) return;
  const a = u.slice(BASE.length) || 'index.html'; if (!ARQUIVOS[a]) return;
  e.respondWith(caches.open(COFRE).then(c => c.match(chave(a))).then(x => x || fetch(r)));
});
