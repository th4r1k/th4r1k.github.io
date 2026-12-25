/* Guarda o app no aparelho. Com internet, usa sempre a versão nova; sem sinal ou com rede lenta, abre a guardada. */
const C='en-calistenia-1',TUDO=['./','manifest.webmanifest','/calistenia/icone.svg','/calistenia/icone-180.png','/calistenia/icone-192.png','/calistenia/icone-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(TUDO)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('en-calistenia-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const chave=q.mode==='navigate'?'./':q;
  e.respondWith((async()=>{
    const c=await caches.open(C),guardada=await c.match(chave,{ignoreSearch:true});
    const rede=(chave==='./'?fetch(u.pathname,{cache:'no-cache'}):fetch(q)).then(r=>{if(r.ok)c.put(chave,r.clone());return r});
    if(!guardada)return rede;
    e.waitUntil(rede.catch(()=>{}));
    return Promise.race([rede.then(r=>r.ok?r:guardada),new Promise(f=>setTimeout(f,3000,guardada))]).catch(()=>guardada);
  })());
});
