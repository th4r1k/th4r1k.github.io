'use strict';
/* partida.js — liga os botões do cabeçalho e abre a primeira tela. */
$('#b-busca').onclick = () => livro.busca();
$('#b-prof').onclick = () => professor.abre();
$('#b-ajustes').onclick = () => ajustes();
$('#b-tabela').onclick = () => { const c = abreFolha('Quick table', '<p class="sub">Opening…</p>'); let fim = null, morto = false; folhaFim = () => { morto = true; if (fim) fim(); }; trazQuimica().then(() => { if (morto) return; c.innerHTML = ''; fim = montaTabela(c); }, () => { c.innerHTML = '<p>The data didn’t open. Check your connection.</p>'; }); };
document.addEventListener('click', e => { const b = e.target.closest('[data-prof]'); if (b) professor.abre(b.dataset.prof); const a = e.target.closest('#folha a[href^="#"]'); if (a) fechaFolha(); });
{ const T0 = $('#topo'), f = () => T0.classList.toggle('rolou', scrollY > 6); addEventListener('scroll', f, {passive: true}); f(); }
document.addEventListener('click', e => { const a = e.target.closest('[data-lingua]'); if (a) a.href = a.getAttribute('href').split('#')[0] + location.hash; }, true);
nuvem.liga();
/* Quando a página recarrega (saiu uma versão nova, ou o celular a descartou enquanto estava em segundo plano), voltam os campos
   preenchidos, a posição dos controles e a altura da leitura. Nos exercícios sorteados não: a questão já seria outra.
   O retrato vale uma vez só, para uma tela que travasse não abrir de novo sozinha. No app instalado ele fica no localStorage,
   porque o iPhone apaga o sessionStorage quando fecha o app (aparelho.js escolhe a rota antes de chegar aqui). */
{
  const quente = window.claude && window.claude.hot, campos = () => $$('#tela input:not([type=search]):not([type=file]), #tela textarea, #tela select'), valor = e => /checkbox|radio/.test(e.type) ? e.checked : e.value, K = 'compqui:tela', loja = () => typeof instalado !== 'undefined' && instalado ? localStorage : sessionStorage; let comecou = false, voltou = false, tg = 0;
  const retrato = () => ({r: rota, y: scrollY, s: sessao, c: /^(rodada|conceitos|erros|treino-|cartao-)/.test(rota) ? [] : campos().map(valor), t: Date.now()}), guarda = () => { try { loja().setItem(K, JSON.stringify(retrato())); } catch (e) {} };
  const deAntes = () => { try { const d = JSON.parse(loja().getItem(K)); loja().removeItem(K); return d && Date.now() - d.t < 36e5 && d.r === rotaDe(location.hash) ? d : null; } catch (e) { return null; } };
  const devolve = d => { let n = 0; const tenta = () => { const C = campos(); if (rota !== d.r || n++ > 30) return; if (d.c.length && C.length !== d.c.length) { setTimeout(tenta, 120); return; } if (d.c.length) C.forEach((e, i) => { const v = d.c[i]; if (valor(e) === v) return; if (typeof v === 'boolean') { e.click(); return; } const antes = e.value; e.value = v; if (e.value !== String(v)) { e.value = antes; return; } e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }); if (d.y) setTimeout(() => { if (rota === d.r && scrollY < 4) scrollTo(0, d.y); }, 60); }; tenta(); };
  /* o que estava na tela pode chegar depois de a página já ter aberto: aí ela é redesenhada com ele */
  const comeca = d0 => { const d = d0 && d0.r ? d0 : comecou ? null : deAntes(); if (comecou && (!d || voltou)) return; comecou = true; if (d) { voltou = true; if (d.s) Object.assign(sessao, d.s); if (d.y) { rolagem[d.r] = d.y; voltando = true; } } mostra(); if (d && d.c) devolve(d); };
  addEventListener('input', () => { if (quente && quente.snapshot) quente.snapshot(retrato); clearTimeout(tg); tg = setTimeout(guarda, 400); }, true); addEventListener('pagehide', guarda); document.addEventListener('visibilitychange', () => { if (document.hidden) guarda(); });
  if (quente && quente.ready) { quente.ready(comeca); setTimeout(comeca, 1200); } else comeca(quente && quente.data);
}
