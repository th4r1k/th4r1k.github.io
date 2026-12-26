'use strict';
/* aparelho.js — só existe na versão instalável, fora do Claude: segunda cópia do progresso, cópia de segurança em arquivo,
   uso sem internet, aviso de versão nova e convite para a Tela de Início. O resto do código é o mesmo do artefato. */
const instalado = document.documentElement.classList.contains('app');
const ehIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- progresso em dois lugares ----------
   O localStorage é lido na partida. O IndexedDB guarda o mesmo e cobre o caso de o aparelho perder a última gravação. */
const espelho = {
  bd: null, fila: new Map(), t: 0, falhas: 0, lido: null,
  abre() {
    return this.bd || (this.bd = new Promise(ok => {
      const d = setTimeout(() => ok(null), 4000);
      try {
        const r = indexedDB.open('compbio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('itens');
        r.onsuccess = () => { clearTimeout(d); r.result.onclose = () => { this.bd = null; }; ok(r.result); };
        r.onerror = () => { clearTimeout(d); ok(null); };
      } catch (e) { clearTimeout(d); ok(null); }
    }));
  },
  guarda(k, v) { this.fila.set(k, v); clearTimeout(this.t); this.t = setTimeout(() => this.descarrega(), 250); },
  async descarrega() {
    await this.lido; if (!this.fila.size) return;
    const bd = await this.abre(), l = [...this.fila]; this.fila.clear();
    try {
      const tx = bd.transaction('itens', 'readwrite'), o = tx.objectStore('itens');
      l.forEach(([k, v]) => o.put(JSON.stringify(v), k));
      await new Promise((ok, no) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error); }); this.falhas = 0;
    } catch (e) { /* o iPhone derruba a conexão quando o app passa muito tempo em segundo plano: abre outra */
      this.bd = null; l.forEach(([k, v]) => { if (!this.fila.has(k)) this.fila.set(k, v); });
      if (this.falhas++ < 5) { clearTimeout(this.t); this.t = setTimeout(() => this.descarrega(), 1500); }
    }
  },
  async le() {
    const m = new Map(), bd = await this.abre(); if (!bd) return m;
    await new Promise(ok => {
      try { const c = bd.transaction('itens').objectStore('itens').openCursor(); c.onerror = ok; c.onsuccess = () => { const x = c.result; if (!x) return ok(); try { m.set(x.key, JSON.parse(x.value)); } catch (e) {} x.continue(); }; } catch (e) { ok(); }
    });
    return m;
  }
};
disco.eco = (k, v) => espelho.guarda(k, v);
espelho.lido = espelho.le().then(m => {
  let novo = false; DOCS.forEach(d => { const v = m.get('b:' + d); if (v && typeof v === 'object' && nuvem.junta(d, v)) novo = true; if (Object.keys(banco[d]).length) espelho.fila.set('b:' + d, banco[d]); });
  if (novo) { poeTema(); poeZoom(); if (rota === 'hoje') mostra(); } setTimeout(() => espelho.descarrega(), 0);
}).catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.hidden) espelho.descarrega(); });
if (instalado && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- cópia de segurança: um arquivo que a pessoa guarda onde quiser ---------- */
const leLocal = (k, d) => { try { const v = localStorage.getItem('compbio:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const poeLocal = (k, v) => { try { localStorage.setItem('compbio:' + k, JSON.stringify(v)); } catch (e) {} };
function baixa(arq) { const u = URL.createObjectURL(arq), a = Object.assign(document.createElement('a'), {href: u, download: arq.name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
const ultimaCopia = () => { const t = leLocal('copia', 0); return t ? `Last copy: ${new Date(t).toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric'})}.` : 'You haven’t saved a copy yet.'; };
async function guardaCopia() {
  const d = new Date(), z = n => String(n).padStart(2, '0'), nome = `biologia-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  const texto = JSON.stringify({app: 'compendio-biologia', versao: 1, quando: d.toISOString(), banco});
  const l = [['json', 'application/json'], ['txt', 'text/plain']].map(([e, t]) => new File([texto], `${nome}.${e}`, {type: t}));
  const manda = matchMedia('(pointer:coarse)').matches && navigator.canShare && l.find(a => { try { return navigator.canShare({files: [a]}); } catch (e) { return false; } });
  if (manda) { try { await navigator.share({files: [manda]}); } catch (e) { if (e && e.name === 'AbortError') return; baixa(l[0]); } } else baixa(l[0]);
  poeLocal('copia', Date.now()); const q = $('#aj-copia'); if (q) q.textContent = ultimaCopia();
}
async function trazCopia(arq) {
  let o = null; try { o = JSON.parse(await arq.text()); } catch (e) {}
  if (!o || o.app !== 'compendio-biologia' || !o.banco) { avisa('This file isn’t a copy of the Biology Compendium.'); return; }
  let n = 0; DOCS.forEach(d => { const v = o.banco[d]; if (v && typeof v === 'object' && nuvem.junta(d, v)) n++; }); poeTema(); poeZoom();
  if (n) { fechaFolha(); mostra(); } avisa(n ? 'Copy loaded. The progress was merged.' : 'This copy has nothing newer.');
}

/* ---------- uso sem internet e versão nova (sw.js) ---------- */
let semRede = 'Saving the app on this device…';
function ligaSW() {
  const diz = t => { semRede = t; const e = $('#aj-rede'); if (e) e.textContent = t; }, sw = navigator.serviceWorker;
  if (!sw) { diz('This browser can’t save the app for offline use.'); return; }
  document.body.append(el('<div id="nova" role="status" hidden><span>A new version has arrived.</span><button type="button" class="bt">Update</button></div>'));
  let espera = null, quero = false, ult = Date.now(); const oferece = w => { espera = w; $('#nova').hidden = false; };
  $('#nova button').addEventListener('click', e => { quero = true; e.target.disabled = true; e.target.textContent = 'One moment…'; espelho.descarrega(); espera.postMessage('atualiza'); });
  sw.addEventListener('controllerchange', () => { if (quero) location.reload(); });
  sw.register('sw.js', {updateViaCache: 'none'}).then(r => {
    if (r.waiting && sw.controller) oferece(r.waiting);
    const segue = w => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && sw.controller) oferece(w);
      if (w.state === 'redundant' && !r.active) diz('The app couldn’t be saved right now. It will try again the next time you open it online.');
    });
    segue(r.installing); r.addEventListener('updatefound', () => segue(r.installing));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 18e5) { ult = Date.now(); r.update().catch(() => {}); } });
  }).catch(() => diz('Offline use couldn’t be turned on here.'));
  sw.ready.then(() => diz('Saved on this device: it opens offline.'));
}
if (document.readyState === 'complete') ligaSW(); else addEventListener('load', ligaSW);

/* ---------- Tela de Início ---------- */
let pedeInstalar = null;
const ICO_COMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 6.500 12 2.800l4 3.700M7 10H5.500v10.500h13V10H17"/></svg>';
/* cada navegador instala de um jeito; dentro de outro app (WhatsApp, Instagram) não instala. O Chrome do Android manda o convite pronto, e os passos só valem se ele não vier */
let esperouInst = false;
const NAVEG = (() => { const u = navigator.userAgent, android = /Android/.test(u), sf = /Safari\//.test(u);
  if (/FBAN|FBAV|Instagram|WhatsApp|LinkedInApp|TikTok|musical_ly/.test(u) || (android && /; wv\)/.test(u)) || (ehIOS && !sf)) return ehIOS || android ? 'dentro' : '';
  if (ehIOS) return /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\//.test(u) ? 'ios' : 'safari';
  if (android) return /Firefox/.test(u) ? 'firefox' : 'android';
  return /Macintosh/.test(u) && sf && !/Chrome|Chromium|Edg|OPR/.test(u) ? 'mac' : ''; })();
const daPraInstalar = () => !!(pedeInstalar || (NAVEG && (NAVEG !== 'android' || esperouInst)));
const ONDE_INST = NAVEG === 'mac' ? 'in the Dock' : ehIOS ? 'on the Home Screen' : /Android/.test(navigator.userAgent) ? 'on the Home screen' : 'on this computer';
const passosInst = () => { const li = (...x) => `<ol>${x.map(t => `<li>${t}</li>`).join('')}</ol>`, fim = 'Open it from the new icon, online the first time. After that it works without a signal.', ap = n => `<p class="nota">Install it before you start: the app’s progress is kept separate from what you do here in ${n}.</p>`;
  const add = 'Choose <b>Add to Home Screen</b>. If there is an “Open as Web App” option, leave it on.';
  return NAVEG === 'dentro' ? li('This page opened inside another app, and you can’t install from here. Tap the menu, the three dots.', `Choose <b>Open in ${ehIOS ? 'Safari' : 'Chrome'}</b> or <b>Open in browser</b>.`, 'There, this invitation appears again with the right steps.')
    : NAVEG === 'safari' ? li(`Tap Share ${ICO_COMP}. If it doesn’t show up, it is in the menu next to the address.`, add, fim) + ap('Safari')
    : NAVEG === 'ios' ? li(`Tap Share ${ICO_COMP}, next to the address or in the menu.`, add + ' If the add option doesn’t show up, open this page in Safari.', fim) + ap('browser')
    : NAVEG === 'mac' ? li('In Safari’s menu bar, open <b>File</b>.', 'Choose <b>Add to Dock</b>.', fim) + ap('Safari')
    : li('Open the browser menu, usually the three dots.', 'Choose <b>Install</b> or <b>Add to Home screen</b>.', fim) };
function convite(t) {
  const v = $('#convite'); if (v) v.remove();
  if (instalado || leLocal('semconvite', 0) || !daPraInstalar()) return;
  (t || $('#tela')).prepend(el(`<aside id="convite" aria-labelledby="cv-t"><img src="/biologia/icones/icone-180.png" alt="" width="64" height="64"><h2 id="cv-t">Put the Compendium ${ONDE_INST}</h2>
    ${pedeInstalar ? '<p>It opens full screen, like an app, and works offline.</p>' : passosInst()}
    <div class="cvb">${pedeInstalar ? '<button type="button" class="bt f" id="cv-i">Install</button>' : ''}<button type="button" class="bt" id="cv-n">Not now</button></div></aside>`));
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedeInstalar = e; if (rota === 'hoje') convite(); });
addEventListener('appinstalled', () => { pedeInstalar = null; poeLocal('semconvite', 1); convite(); });
if (NAVEG === 'android') setTimeout(() => { esperouInst = true; if (!pedeInstalar && rota === 'hoje' && !$('#convite')) convite(); }, 5000);

/* a faixa atrás do relógio do iPhone: algumas versões do iOS 26 e 27 põem a página por baixo dele e informam margem zero; aí vale a altura comum */
if (instalado && ehIOS) {
  const r = document.documentElement, f = $('#cabeceira'), mede = () => { r.style.removeProperty('--st'); if (!f.offsetHeight && innerHeight > innerWidth && screen.height > 800 && innerHeight > screen.height - 3) r.style.setProperty('--st', '59px'); };
  mede(); setTimeout(mede, 600); addEventListener('resize', mede);
}

/* o iPhone fecha o app em segundo plano quando precisa de memória: quem volta em até uma hora cai onde estava.
   Aqui só se escolhe a tela; partida.js, que roda em seguida, devolve os campos e a altura e apaga o retrato. */
if (instalado && !location.hash) {
  const u = leLocal('tela', null); if (u && typeof u.r === 'string' && u.r !== 'hoje' && Date.now() - u.t < 36e5) history.replaceState({v: 1}, '', '#' + u.r);
}

/* a barra do navegador acompanha a aparência escolhida nos ajustes, e não só a do aparelho */
{ const pinta = e => $$('meta[name=theme-color]').forEach(m => { m.content = e ? '#06111f' : '#ffffff'; }); aoTema.add(pinta); pinta(escuro()); }

/* ---------- a ilha deste app, na página principal ----------
   O barco na barra de cima e os botões no fim de Hoje voltam para ela. No app instalado não aparecem. */
const barco = $('#barco'), ilhas = $('#ilhas'), nomeApp = $('#topo .marca span'), nomeCheio = nomeApp.textContent, nomeCurto = nomeApp.innerHTML;
function fimIlhas(t) { if (instalado) return; ilhas.hidden = false; t.append(ilhas); }
if (!instalado) {
  new MutationObserver(() => {
    barco.hidden = !$$('#abas a').some(a => a.dataset.a === rota); /* só nas telas das abas: num capítulo ou exercício, voltar é voltar no app */
    if (nomeApp.textContent === nomeCheio) nomeApp.innerHTML = nomeCurto; /* com o barco ao lado, o celular só mostra o nome da matéria */
  }).observe(tela, {childList: true});
  /* se a página das ilhas ficou aberta antes desta, volta para ela como estava, sem carregar de novo */
  document.addEventListener('click', e => {
    const a = e.target.closest('#barco,#ilhas a'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try { const n = navigation, v = n.entries().slice(0, n.currentEntry.index).reverse().find(x => x.url === a.href); if (v) { e.preventDefault(); n.traverseTo(v.key); } } catch (x) {}
  });
}

/* ---------- parte dos ajustes que só existe aqui ---------- */
function ajustesAparelho() {
  return `<p class="nota" style="margin-top:8px">It stays only on this device. If you delete the app, it goes too: save a copy from time to time.</p>
    <div class="linhabt" style="margin-top:14px"><button type="button" class="bt" id="cp-g">Save a copy</button><button type="button" class="bt" id="cp-t">Bring in a copy</button><input type="file" id="cp-a" accept=".json,.txt,application/json,text/plain" hidden></div><p class="nota" id="aj-copia" style="margin-top:8px">${ultimaCopia()}</p>
    <h3 style="margin-top:30px">Offline</h3><p class="nota" id="aj-rede" style="margin-top:8px">${semRede}</p>${!instalado && (pedeInstalar || NAVEG) ? '<div class="linhabt" style="margin-top:14px"><button type="button" class="bt" id="aj-inst">Install ' + ONDE_INST + '</button></div>' : ''}
    <h3 style="margin-top:30px">Progress made in Claude</h3><p class="nota" style="margin-top:8px">In the artifact, open Settings and tap Copy my progress. Here, tap Use a code. The other way around works too.</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'cp-g') guardaCopia();
  else if (b.id === 'cp-t') $('#cp-a').click();
  else if (b.id === 'cv-n') { poeLocal('semconvite', 1); convite(); }
  else if (b.id === 'cv-i' && pedeInstalar) { const p = pedeInstalar; pedeInstalar = null; p.prompt(); convite(); }
  else if (b.id === 'aj-inst') { esperouInst = true; poeLocal('semconvite', 0); fechaFolha(); if (rota === 'hoje') convite($('#tela>div')); else vai('hoje'); scrollTo(0, 0); }
});
document.addEventListener('change', e => { if (e.target.id === 'cp-a' && e.target.files[0]) { trazCopia(e.target.files[0]); e.target.value = ''; } });
