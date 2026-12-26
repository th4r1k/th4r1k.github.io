/* pwa.js — só na versão instalada: guarda o app no aparelho, avisa de versão nova e cuida das cópias de segurança */
window.SOLTO = true;
window.Pwa = (() => {
  'use strict';
  const st = { off: false, reg: null, pede: null, vez: 0 }, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const pinta = () => qa('[data-off]').forEach(e => { e.textContent = st.off ? 'Guardado neste aparelho: abre sem internet.' : 'Guardando o app para abrir sem internet…'; });
  /* ---------- versão nova: espera a pessoa tocar ---------- */
  function nova(w) { if ($('nova')) return; const e = document.createElement('div'); e.id = 'nova'; e.className = 'nova'; e.setAttribute('role', 'status'); e.innerHTML = '<span>Chegou uma versão nova</span><button type="button" class="bt m">Atualizar</button>'; e.querySelector('button').addEventListener('click', () => { guarda.poe(CHAVE, S); Cofre.grava(); w.postMessage('ja'); e.querySelector('button').textContent = 'Um instante…'; }); document.body.append(e); }
  async function liga() {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); if (!('serviceWorker' in navigator)) return; const tinha = !!navigator.serviceWorker.controller; let ja = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !ja) { ja = true; location.reload(); } });
    try { const r = st.reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); if (r.waiting && tinha) nova(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) nova(w); }); }); await navigator.serviceWorker.ready; st.off = true; st.vez = Date.now(); pinta(); } catch (e) { }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && st.reg && Date.now() - st.vez > 36e5) { st.vez = Date.now(); st.reg.update().catch(() => { }); } });
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); st.pede = e; const x = $('hjA'); if (x) convite(x); });
  /* ---------- convite para instalar: o que se treina no navegador não vai junto para o app ---------- */
  function convite(el) {
    const v = $('conv'); if (v) v.remove(); if (app || S.loc.semConvite || (!ios && !st.pede)) return; el.insertAdjacentHTML('afterbegin', `<div class="quadro" id="conv" style="max-width:none;margin:0 0 28px"><h3>Instale antes de treinar</h3>${st.pede ? '<p>Fica na tela inicial, em tela cheia, e abre sem internet.</p><div class="bts"><button type="button" class="bt m" data-conv="sim">Instalar</button><button type="button" class="bt q m" data-conv="nao">Agora não</button></div>' : '<ol style="margin-bottom:.6em"><li>No Safari, toque em <b>Compartilhar</b>. Se não aparecer, está no menu ao lado do endereço.</li><li>Escolha <b>Adicionar à Tela de Início</b>. Se houver a opção de abrir como app, deixe ligada.</li><li>Abra pelo ícone, na primeira vez com internet.</li></ol><p>O app instalado guarda o progresso separado do Safari.</p><div class="bts"><button type="button" class="bt s m" data-conv="nao">Entendi</button></div>'}</div>`);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-conv]'); if (!b) return; if (b.dataset.conv === 'sim' && st.pede) { const p = st.pede; st.pede = null; p.prompt(); } S.loc.semConvite = 1; salva(false); $('conv').remove(); });
  /* ---------- a ilha deste app, na página principal ----------
     No celular, o barco na barra de cima fica só nas telas das abas; os botões, no fim de Hoje. No app instalado não aparecem. */
  const barco = $('barco'), ilhas = $('ilhas'), abas = ['hoje', 'jogar', 'treinar', 'guia'].map(t => $('t-' + t)), rema = () => $('topo').classList.toggle('dentro', abas.every(t => t.hidden));
  abas.forEach(t => new MutationObserver(rema).observe(t, { attributeFilter: ['hidden'] })); rema(); barco.hidden = app;
  const fim = el => { if (!app) { ilhas.hidden = false; el.append(ilhas); } };
  /* se a página das ilhas ficou aberta antes desta, volta para ela como estava, sem carregar de novo */
  document.addEventListener('click', e => { const a = e.target.closest('#barco,#ilhas a'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; try { const n = navigation, v = n.entries().slice(0, n.currentEntry.index).reverse().find(x => x.url === a.href); if (v) { e.preventDefault(); n.traverseTo(v.key); } } catch (x) { } });
  /* ---------- cópia em arquivo ---------- */
  async function guardar() {
    const nome = 'xadrez-' + diaK() + '.json', t = JSON.stringify(Mala.dados()), f = new File([t], nome, { type: 'application/json' }); S.loc.copia = Date.now(); salva(false);
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); aviso('Cópia guardada');
  }
  let fimR = null; document.addEventListener('change', async e => { if (e.target.id !== 'ajF' || !e.target.files[0]) return; const ok = await Mala.abre(await e.target.files[0].text()); if (ok && fimR) fimR(); else aviso('Esse arquivo não é uma cópia do Xadrez.', 4000); });
  return { liga, convite, fim, ajustes: () => { setTimeout(pinta); return `<p class="nt" data-off></p><div class="bts"><button type="button" class="bt s m" data-f="guardar">Guardar cópia</button><label class="bt s m" style="cursor:pointer">Restaurar cópia<input type="file" id="ajF" accept=".json,application/json,text/plain" class="so-leitor"></label></div><p class="nt" style="margin:8px 0 0">A cópia é um arquivo que você salva onde quiser. ${S.loc.copia ? 'A última foi em ' + new Date(S.loc.copia).toLocaleDateString('pt-BR') + '.' : 'Apagar o ícone do app apaga o progresso, então vale guardar uma de vez em quando.'}</p>`; }, acoes: fim => { fimR = fim; return { guardar }; } };
})();
