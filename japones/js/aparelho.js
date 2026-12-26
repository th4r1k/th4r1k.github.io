'use strict';
/* Só existe na versão instalável, fora do Claude: segunda cópia do progresso, cópia de segurança, uso sem internet,
   convite para a Tela de Início e professor com chave própria. O resto do código é o mesmo do artefato. */
const instalado = document.documentElement.classList.contains('app');

/* ---------- progresso em dois lugares ----------
   O localStorage é lido na partida. O IndexedDB guarda o mesmo e cobre o caso de o aparelho perder a última gravação. */
const espelho = {
  bd: null, fila: new Map(), t: 0, falhas: 0, lido: null,
  abre() {
    return this.bd || (this.bd = new Promise(ok => {
      const d = setTimeout(() => ok(null), 4000);
      try {
        const r = indexedDB.open('jpguia', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('itens');
        r.onsuccess = () => { clearTimeout(d); r.result.onclose = () => { this.bd = null; }; ok(r.result); };
        r.onerror = () => { clearTimeout(d); ok(null); };
      } catch (e) { clearTimeout(d); ok(null); }
    }));
  },
  guarda(k, v) { if (k === 'chave') return; this.fila.set(k, v); clearTimeout(this.t); this.t = setTimeout(() => this.descarrega(), 250); },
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
{
  const semPrefs = disco.le('prefs', null) === null;
  disco.eco = (k, v) => espelho.guarda(k, v);
  espelho.lido = espelho.le().then(m => {
    DOCS.forEach(d => { const v = m.get('b:' + d); if (v) nuvem.junta(d, filtra(d, v)); if (Object.keys(banco[d]).length) espelho.fila.set('b:' + d, banco[d]); });
    if (semPrefs && m.has('prefs')) { Object.assign(prefs, prefsBoas(m.get('prefs'))); aplicaPrefs(); }
    setTimeout(() => espelho.descarrega(), 0);
  }).catch(() => {});
}
addEventListener('visibilitychange', () => { if (document.hidden) espelho.descarrega(); });
if (instalado && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- cópia de segurança: um arquivo que a pessoa guarda onde quiser ---------- */
function filtra(d, o) { /* só entra o que tem a forma certa */
  const b = {}, num = n => typeof n === 'number' && isFinite(n), agora = Date.now();
  if (o && typeof o === 'object') for (const k of Object.keys(o)) {
    const v = o[k]; if (k.length > 120 || k === '__proto__' || !Array.isArray(v)) continue;
    if (d === 'geral') { const x = v[0]; if (v.length === 2 && num(v[1]) && (num(x) || typeof x === 'boolean' || (typeof x === 'string' && x.length < 60 && !/[<>&]/.test(x)) || (Array.isArray(x) && x.every(num)))) b[k] = [x, Math.min(v[1], agora)]; }
    else if (v.length === 7 && v.every(num)) b[k] = [...v.slice(0, 6), Math.min(v[6], agora)];
  }
  return b;
}
const prefsBoas = p => { const o = {}; if (p && typeof p === 'object') { ['furi', 'ro', 'tr'].forEach(k => { if (typeof p[k] === 'boolean') o[k] = p[k]; }); if (p.vel > .4 && p.vel < 1.6) o.vel = p.vel; } return o; };
const vazio = () => !estado.todosSrs().length && !ESTACOES.some(s => temCarimbo(s.id));
const quantoTem = () => `${plural(estado.todosSrs().length, 'cartão', 'cartões')} em revisão e ${plural(ESTACOES.filter(s => temCarimbo(s.id)).length, 'carimbo', 'carimbos')}`;
function baixa(arq) { const u = URL.createObjectURL(arq), a = Object.assign(document.createElement('a'), {href: u, download: arq.name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
async function guardaCopia() {
  const d = new Date(), nome = `japones-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const texto = JSON.stringify({app: 'guia-japones', versao: 1, quando: d.toISOString(), banco, prefs});
  const l = [['json', 'application/json'], ['txt', 'text/plain']].map(([e, t]) => new File([texto], `${nome}.${e}`, {type: t}));
  const manda = matchMedia('(pointer:coarse)').matches && navigator.canShare && l.find(a => { try { return navigator.canShare({files: [a]}); } catch (e) { return false; } });
  if (manda) { try { await navigator.share({files: [manda]}); } catch (e) { if (e && e.name === 'AbortError') return; baixa(l[0]); } } else baixa(l[0]);
  disco.grava('copia', Date.now()); const q = $('#aj-copia'); if (q) q.textContent = ultimaCopia();
}
const ultimaCopia = () => { const t = disco.le('copia', 0); return t ? `Última cópia: ${new Date(t).toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'})}.` : 'Você ainda não guardou nenhuma cópia.'; };
async function trazCopia(arq) {
  let o = null; try { o = JSON.parse(await arq.text()); } catch (e) {}
  if (!o || o.app !== 'guia-japones' || !o.banco) { avisa('Este arquivo não é uma cópia do guia.'); return; }
  DOCS.forEach(d => { if (o.banco[d]) nuvem.junta(d, filtra(d, o.banco[d])); });
  Object.assign(prefs, prefsBoas(o.prefs)); aplicaPrefs(); rota(); abreAjustes('#aj-prog'); avisa(`Cópia trazida. Agora são ${quantoTem()}.`);
}

/* ---------- uso sem internet e versão nova (sw.js) ---------- */
let semRede = 'Guardando o guia neste aparelho…';
function ligaSW() {
  const diz = t => { semRede = t; const e = $('#aj-rede'); if (e) e.textContent = t; }, sw = navigator.serviceWorker;
  if (!sw) { diz('Este navegador não guarda o guia para uso sem internet.'); return; }
  document.body.insertAdjacentHTML('beforeend', '<div id="nova" role="status" hidden><span>Chegou uma versão nova do guia.</span><button type="button" class="bt fino">Atualizar</button></div>');
  let espera = null, quero = false, ult = Date.now(); const oferece = w => { espera = w; $('#nova').hidden = false; };
  $('#nova button').addEventListener('click', e => { quero = true; e.target.disabled = true; espera.postMessage('atualiza'); });
  sw.addEventListener('controllerchange', () => { if (quero) location.reload(); });
  sw.register('sw.js', {updateViaCache: 'none'}).then(r => {
    if (r.waiting && sw.controller) oferece(r.waiting);
    const segue = w => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && sw.controller) oferece(w);
      if (w.state === 'redundant' && !r.active) diz('Não deu para guardar o guia agora. Ele tenta de novo quando você abrir com internet.');
    });
    segue(r.installing); r.addEventListener('updatefound', () => segue(r.installing));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 18e5) { ult = Date.now(); r.update().catch(() => {}); } });
  }).catch(() => diz('O uso sem internet não pôde ser ligado aqui.'));
  sw.ready.then(() => diz('Guardado neste aparelho: abre sem internet.'));
}
if (document.readyState === 'complete') ligaSW(); else addEventListener('load', ligaSW);
/* com o guia já guardado no aparelho, a voz abre logo depois da tela, para o primeiro toque sair na hora */
if (navigator.serviceWorker && navigator.serviceWorker.controller) addEventListener('load', () => setTimeout(() => abreMotor().catch(() => {}), 2000));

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
function convite() {
  const v = $('#convite'); if (v) v.remove();
  if (instalado || disco.le('semconvite', 0) || !daPraInstalar()) return;
  $('#v-inicio').insertAdjacentHTML('afterbegin', `<aside id="convite" aria-labelledby="cv-t"><div class="cv"><img src="icones/icone-180.png" alt="" width="60" height="60"><div><h2 id="cv-t">Coloque o guia ${ONDE_INST}</h2><p lang="ja">ホーム<ruby>画面<rt>がめん</rt></ruby>に<ruby>追加<rt>ついか</rt></ruby></p></div>
    ${pedeInstalar ? '<p class="nota">Ele abre em tela cheia, como um app, e funciona sem internet.</p>' : passosInst()}
    <div class="cv-b">${pedeInstalar ? '<button type="button" class="bt forte" id="cv-i">Instalar</button>' : ''}<button type="button" class="bt" id="cv-n">Agora não</button></div></div></aside>`);
}
convite();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedeInstalar = e; convite(); });
if (NAVEG === 'android') setTimeout(() => { esperouInst = true; if (!pedeInstalar) convite(); }, 5000);
addEventListener('appinstalled', () => { pedeInstalar = null; disco.grava('semconvite', 1); convite(); });
document.addEventListener('click', e => {
  if (e.target.closest('#cv-n')) { disco.grava('semconvite', 1); convite(); }
  if (e.target.closest('#cv-i') && pedeInstalar) { const p = pedeInstalar; pedeInstalar = null; p.prompt(); convite(); }
});
/* a faixa atrás do relógio do iPhone leva a cor da linha em que a pessoa está */
if (instalado) {
  const r = document.documentElement, f = $('#cabeceira');
  const pinta = () => { r.dataset.linha = vista === 'inicio' ? 'F' : $('#v-' + vista).dataset.l || 'F'; };
  addEventListener('hashchange', pinta); document.addEventListener('DOMContentLoaded', pinta);
  /* algumas versões do iOS 26 e 27 põem a página por baixo do relógio e informam margem zero: aí vale a altura comum */
  if (ehIOS) { const mede = () => { r.style.removeProperty('--st'); if (!f.offsetHeight && innerHeight > innerWidth && screen.height > 800 && innerHeight > screen.height - 3) r.style.setProperty('--st', '59px'); }; mede(); setTimeout(mede, 600); addEventListener('resize', mede); }
}

/* ---------- a ilha deste app, na página principal ----------
   O barco na barra de cima fica só nas telas das abas: numa estação, num treino ou num texto, voltar é voltar no guia.
   Ele e os botões no fim do mapa não aparecem no app instalado. */
const rema = () => { $('#barco').hidden = vista === 'estacao' || /^(praticar|ler)-|^nivel/.test(hashAntes); };
addEventListener('hashchange', rema); addEventListener('DOMContentLoaded', rema);
/* o guia só existe em português: quem veio da página em inglês volta para ela */
let deEN = /\/en\/$/.test(document.referrer); try { deEN = deEN || localStorage.idioma === 'en'; } catch (e) {}
if (deEN) $$('#barco,#ilhas a').forEach(a => { a.href = '/en/' + a.hash; });
/* se a página das ilhas ficou aberta antes desta, volta para ela como estava, sem carregar de novo */
document.addEventListener('click', e => {
  const a = e.target.closest('#barco,#ilhas a'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  try { const n = navigation, v = n.entries().slice(0, n.currentEntry.index).reverse().find(x => x.url === a.href); if (v) { e.preventDefault(); n.traverseTo(v.key); } } catch (x) {}
});

/* ---------- professor com chave da API ----------
   A chave é digitada pela pessoa, fica só neste aparelho e só vai para api.anthropic.com. */
const MODELOS = [['claude-haiku-5-5', 'Haiku 5.5, o mais barato'], ['claude-sonnet-5-6', 'Sonnet 5.6, equilibrado'], ['claude-opus-5-6', 'Opus 5.6, o mais cuidadoso']];
const TX = {type: 'string'}, OB = p => ({type: 'object', properties: p, required: Object.keys(p), additionalProperties: false}), LI = p => ({type: 'array', items: OB(p)});
const ESQUEMA = {
  corrigir: OB({certa: {type: 'boolean'}, correta: TX, natural: TX, traducao: TX, pontos: LI({trecho: TX, porque: TX, certo: TX})}),
  explicar: OB({traducao: TX, palavras: LI({jp: TX, pt: TX, funcao: TX}), gramatica: LI({ponto: TX, explicacao: TX, nivel: TX})}),
  conversar: OB({jp: TX, pt: TX, correcao: TX})
};
async function pedeAPI(p) {
  const c = disco.le('chave', null), corta = new AbortController(), t = setTimeout(() => corta.abort(), 9e4); let r, o;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', signal: corta.signal,
      headers: {'content-type': 'application/json', 'x-api-key': c.k, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true'},
      body: JSON.stringify({model: c.m, max_tokens: 8000, messages: typeof p === 'string' ? [{role: 'user', content: p}] : p,
        output_config: {effort: PF.modo === 'conversar' ? 'low' : 'medium', format: {type: 'json_schema', schema: ESQUEMA[PF.modo]}}})});
    o = await r.json();
  } catch (e) { throw {code: r || corta.signal.aborted ? 'outro' : 'sem_rede'}; } finally { clearTimeout(t); }
  if (!r.ok) { const m = (o.error && o.error.message) || ''; throw {code: /credit balance|billing/i.test(m) ? 'saldo' : r.status === 401 || r.status === 403 ? 'chave' : r.status === 429 ? 'rate_limited' : r.status === 529 ? 'cheio' : 'outro'}; }
  if (o.stop_reason === 'refusal') throw {code: 'recusou'};
  const x = (o.content || []).filter(b => b.type === 'text').pop(); if (o.stop_reason !== 'end_turn' || !x) throw {code: 'outro'};
  return JSON.parse(x.text);
}
professorProprio = () => { const c = disco.le('chave', null); return c && c.k ? {json: pedeAPI} : null; };

/* ---------- ajustes ---------- */
maisAjustes = () => {
  const c = disco.le('chave', null), modelo = `<label class="campo" style="margin-top:10px">Modelo<select id="ch-m">${MODELOS.map(([k, t]) => `<option value="${k}"${k === (c ? c.m : 'claude-sonnet-5-6') ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  return `<section class="aj" id="aj-prog"><h3>Seu progresso</h3><p class="nota">${vazio() ? 'Fica guardado neste aparelho.' : `${quantoTem()}, guardados neste aparelho.`} Se você apagar o app, o progresso vai junto: guarde uma cópia de vez em quando.</p>
    <div class="pilulas"><button type="button" class="bt fino" id="cp-g">Guardar cópia</button><button type="button" class="bt fino" id="cp-t">Trazer cópia</button><input type="file" id="cp-a" accept=".json,.txt,application/json,text/plain" hidden></div><p class="nota" id="aj-copia">${ultimaCopia()}</p></section>
  <section class="aj"><h3>Sem internet</h3><p class="nota" id="aj-rede">${semRede}</p>${!instalado && (pedeInstalar || NAVEG) ? '<div class="pilulas"><button type="button" class="bt fino" id="aj-inst">Instalar ' + ONDE_INST + '</button></div>' : ''}</section>
  <section class="aj" id="aj-prof"><h3>Professor dentro do guia</h3><p class="nota">Sem chave, o professor leva o pedido pronto para o app do Claude. Com uma chave da API da Anthropic, ele responde aqui, e o uso é cobrado à parte do plano do Claude.</p>
    ${c && c.k ? `<p style="margin-top:8px"><b>Chave guardada</b>, terminada em ${esc(c.k.slice(-4))}.</p>${modelo}<div class="pilulas" style="margin-top:10px"><button type="button" class="bt fino" id="ch-x">Apagar a chave</button></div>`
    : `<label class="campo" style="margin-top:10px">Chave da API<input id="ch-k" class="oculta" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="sk-ant-…"></label>${modelo}<div class="pilulas" style="margin-top:10px"><button type="button" class="bt fino" id="ch-g">Guardar a chave</button></div>`}
    <p class="nota">A chave fica só neste aparelho e não entra na cópia do progresso. Crie uma só para o guia, com limite de gasto, em <a href="https://platform.claude.com/keys/api-keys" target="_blank" rel="noopener">platform.claude.com</a>.</p></section>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ajuste) abreAjustes(b.dataset.ajuste);
  else if (b.id === 'cp-g') guardaCopia();
  else if (b.id === 'cp-t') $('#cp-a').click();
  else if (b.id === 'aj-inst') { esperouInst = true; disco.grava('semconvite', 0); fecha(folha); if (location.hash && location.hash !== '#inicio') location.hash = '#inicio'; convite(); scrollTo(0, 0); }
  else if (b.id === 'ch-g') {
    const k = $('#ch-k').value.trim(); if (!/^sk-ant-\S{20,}$/.test(k)) { avisa('A chave da API começa com sk-ant-. Confira se copiou inteira.'); return; }
    disco.grava('chave', {k, m: $('#ch-m').value}); abreAjustes('#aj-prof'); refazProfessor(); avisa('Chave guardada. O professor já responde dentro do guia.');
  } else if (b.id === 'ch-x') { try { localStorage.removeItem('jpguia:chave'); } catch (x) {} abreAjustes('#aj-prof'); refazProfessor(); avisa('Chave apagada deste aparelho.'); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'cp-a' && e.target.files[0]) trazCopia(e.target.files[0]);
  if (e.target.id === 'ch-m') { const c = disco.le('chave', null); if (c && c.k) disco.grava('chave', {k: c.k, m: e.target.value}); }
});
function refazProfessor() { if (vista === 'praticar' && hashAntes === 'praticar-professor') { const t = $('#pf-t') && $('#pf-t').value; PF.s = professorProprio(); PF.msgs = []; pintaProfessor(); if (t) $('#pf-t').value = t; } }
