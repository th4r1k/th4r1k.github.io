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
const ultimaCopia = () => { const t = leLocal('copia', 0); return t ? `Última cópia: ${new Date(t).toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'})}.` : 'Você ainda não guardou nenhuma cópia.'; };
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
  if (!o || o.app !== 'compendio-biologia' || !o.banco) { avisa('Este arquivo não é uma cópia do Compêndio de Biologia.'); return; }
  let n = 0; DOCS.forEach(d => { const v = o.banco[d]; if (v && typeof v === 'object' && nuvem.junta(d, v)) n++; }); poeTema(); poeZoom();
  if (n) { fechaFolha(); mostra(); } avisa(n ? 'Cópia trazida. O progresso foi juntado.' : 'Esta cópia não traz nada mais novo.');
}

/* ---------- uso sem internet e versão nova (sw.js) ---------- */
let semRede = 'Guardando o app neste aparelho…';
function ligaSW() {
  const diz = t => { semRede = t; const e = $('#aj-rede'); if (e) e.textContent = t; }, sw = navigator.serviceWorker;
  if (!sw) { diz('Este navegador não guarda o app para uso sem internet.'); return; }
  document.body.append(el('<div id="nova" role="status" hidden><span>Chegou uma versão nova.</span><button type="button" class="bt">Atualizar</button></div>'));
  let espera = null, quero = false, ult = Date.now(); const oferece = w => { espera = w; $('#nova').hidden = false; };
  $('#nova button').addEventListener('click', e => { quero = true; e.target.disabled = true; e.target.textContent = 'Um instante…'; espelho.descarrega(); espera.postMessage('atualiza'); });
  sw.addEventListener('controllerchange', () => { if (quero) location.reload(); });
  sw.register('sw.js', {updateViaCache: 'none'}).then(r => {
    if (r.waiting && sw.controller) oferece(r.waiting);
    const segue = w => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && sw.controller) oferece(w);
      if (w.state === 'redundant' && !r.active) diz('Não deu para guardar o app agora. Ele tenta de novo quando você abrir com internet.');
    });
    segue(r.installing); r.addEventListener('updatefound', () => segue(r.installing));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 18e5) { ult = Date.now(); r.update().catch(() => {}); } });
  }).catch(() => diz('O uso sem internet não pôde ser ligado aqui.'));
  sw.ready.then(() => diz('Guardado neste aparelho: abre sem internet.'));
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
const ONDE_INST = NAVEG === 'mac' ? 'no Dock' : ehIOS ? 'na Tela de Início' : /Android/.test(navigator.userAgent) ? 'na tela inicial' : 'neste computador';
const passosInst = () => { const li = (...x) => `<ol>${x.map(t => `<li>${t}</li>`).join('')}</ol>`, fim = 'Abra pelo ícone novo, com internet na primeira vez. Depois ele funciona sem sinal.', ap = n => `<p class="nota">Instale antes de começar: o progresso do app fica separado do que você fizer aqui no ${n}.</p>`;
  const add = 'Escolha <b>Adicionar à Tela de Início</b>. Se houver a opção “Abrir como app web”, deixe ligada.';
  return NAVEG === 'dentro' ? li('Esta página abriu dentro de outro app, e daqui não dá para instalar. Toque no menu, nos três pontinhos.', `Escolha <b>Abrir no ${ehIOS ? 'Safari' : 'Chrome'}</b> ou <b>Abrir no navegador</b>.`, 'Lá, este convite aparece de novo com os passos certos.')
    : NAVEG === 'safari' ? li(`Toque em Compartilhar ${ICO_COMP}. Se ele não aparecer, está no menu ao lado do endereço.`, add, fim) + ap('Safari')
    : NAVEG === 'ios' ? li(`Toque em Compartilhar ${ICO_COMP}, junto do endereço ou no menu.`, add + ' Se a de adicionar não aparecer, abra esta página no Safari.', fim) + ap('navegador')
    : NAVEG === 'mac' ? li('Na barra de menus do Safari, abra <b>Arquivo</b>.', 'Escolha <b>Adicionar ao Dock</b>.', fim) + ap('Safari')
    : li('Abra o menu do navegador, em geral nos três pontinhos.', 'Escolha <b>Instalar</b> ou <b>Adicionar à tela inicial</b>.', fim) };
function convite(t) {
  const v = $('#convite'); if (v) v.remove();
  if (instalado || leLocal('semconvite', 0) || !daPraInstalar()) return;
  (t || $('#tela')).prepend(el(`<aside id="convite" aria-labelledby="cv-t"><img src="icones/icone-180.png" alt="" width="64" height="64"><h2 id="cv-t">Ponha o Compêndio ${ONDE_INST}</h2>
    ${pedeInstalar ? '<p>Ele abre em tela cheia, como um app, e funciona sem internet.</p>' : passosInst()}
    <div class="cvb">${pedeInstalar ? '<button type="button" class="bt f" id="cv-i">Instalar</button>' : ''}<button type="button" class="bt" id="cv-n">Agora não</button></div></aside>`));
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
  return `<p class="nota" style="margin-top:8px">Fica só neste aparelho. Se você apagar o app, vai junto: guarde uma cópia de vez em quando.</p>
    <div class="linhabt" style="margin-top:14px"><button type="button" class="bt" id="cp-g">Guardar cópia</button><button type="button" class="bt" id="cp-t">Trazer cópia</button><input type="file" id="cp-a" accept=".json,.txt,application/json,text/plain" hidden></div><p class="nota" id="aj-copia" style="margin-top:8px">${ultimaCopia()}</p>
    <h3 style="margin-top:30px">Sem internet</h3><p class="nota" id="aj-rede" style="margin-top:8px">${semRede}</p>${!instalado && (pedeInstalar || NAVEG) ? '<div class="linhabt" style="margin-top:14px"><button type="button" class="bt" id="aj-inst">Instalar ' + ONDE_INST + '</button></div>' : ''}
    <h3 style="margin-top:30px">Progresso feito no Claude</h3><p class="nota" style="margin-top:8px">No artefato, abra Ajustes e toque em Copiar meu progresso. Aqui, toque em Usar um código. O caminho contrário também funciona.</p>`;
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
