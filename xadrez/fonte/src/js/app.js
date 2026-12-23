/* app.js — rotas pelo #endereço, tema claro e escuro, início */
const App = (() => {
  'use strict';
  const TELAS = ['hoje', 'jogar', 'treinar', 'temas', 'finais', 'aberturas', 'abertura', 'classicas', 'visao', 'progresso', 'guia', 'capitulo', 'relogio', 'mesa'], rolagem = {}; let atual = '', ant = '';
  /* endereço -> [tela, aba, função] */
  const FIXAS = {
    hoje: ['hoje', 'hoje', () => Hoje.tela()], jogar: ['jogar', 'jogar', () => Jogar.sala()], partida: ['mesa', 'jogar', () => Jogar.tela()], revisao: ['mesa', 'jogar', () => Revisao.tela()], relogio: ['relogio', 'jogar', () => Relogio.tela()], analisar: ['mesa', 'analisar', () => Analisar.tela()],
    treinar: ['treinar', 'treinar', () => Treinar.tela()], temas: ['temas', 'treinar', () => Treinar.temas()], tatica: ['mesa', 'treinar', () => Tatica.tela({ tipo: 'livre' })], erros: ['mesa', 'treinar', () => Tatica.tela({ tipo: 'erros' })], corrida: ['mesa', 'treinar', () => Tatica.tela({ tipo: 'corrida' })], sobre: ['mesa', 'treinar', () => Tatica.tela({ tipo: 'sobre' })],
    finais: ['finais', 'treinar', () => Finais.lista()], aberturas: ['aberturas', 'treinar', () => Aber.lista()], classicas: ['classicas', 'treinar', () => Classicas.lista()], visao: ['visao', 'treinar', () => Visao.lista()], progresso: ['progresso', 'hoje', () => Progresso.tela()], guia: ['guia', 'guia', () => Guia.indice()]
  };
  function acha(h) {
    if (FIXAS[h]) return FIXAS[h]; let m; if ((m = /^tatica-(\w+)$/.exec(h)) && TEMAS[m[1]]) return ['mesa', 'treinar', () => Tatica.tela({ tipo: 'tema', tema: m[1] })]; if ((m = /^final-(.+)$/.exec(h))) return ['mesa', 'treinar', () => Finais.tela(m[1])];
    if ((m = /^abertura-(.+?)(?:-(\d+)-([at]))?$/.exec(h))) return m[2] ? ['mesa', 'treinar', () => Aber.tela(m[1], +m[2], m[3])] : ['abertura', 'treinar', () => Aber.ficha(m[1])]; if ((m = /^classica-(.+)$/.exec(h))) return ['mesa', 'treinar', () => Classicas.tela(m[1])]; if ((m = /^visao-(.+)$/.exec(h))) return ['mesa', 'treinar', () => Visao.abre(m[1])];
    if ((m = /^guia-([a-z0-9]+)(?:-(.+))?$/.exec(h)) && Guia.tem(m[1])) return ['capitulo', 'guia', () => Guia.capitulo(m[1], m[2])]; return null;
  }
  function rota(fica) {
    let h = decodeURIComponent(location.hash.slice(1)) || 'hoje', r = acha(h); if (!r) { h = 'hoje'; r = FIXAS.hoje; } if (atual) rolagem[atual] = scrollY; const [tela, aba, f] = r, mudou = h !== atual; if ($('dFolha').open && !fica) Folha.fecha(); Mesa.fecha(); if (atual === 'relogio' && h !== 'relogio') Relogio.sai(); if (mudou) { ant = atual; atual = h; }
    TELAS.forEach(t => { $('t-' + t).hidden = t !== tela; }); document.documentElement.classList.toggle('foco', tela === 'mesa' || tela === 'relogio'); qa('[data-aba]').forEach(a => { if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); f(); if (fica) return; const volta = rolagem[h] && voltando; voltando = false; if (tela !== 'capitulo' || !/^guia-\w+-/.test(h)) scrollTo(0, volta || 0); if (mudou && ant) { const t = $('t-' + tela).querySelector('h1'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  }
  let voltando = false; addEventListener('popstate', () => { voltando = true; }); document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) voltando = false; const a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); }, true);
  const noite = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  function tema() { const R = document.documentElement, n = noite(); R.toggleAttribute('data-noite', n); R.dataset.tab = S.cfg.tab; Pecas.aplica(S.cfg, n); R.classList.toggle('semborda', !S.cfg.coord); R.classList.toggle('rapido', !!S.cfg.rapido); }
  /* largura útil sem a barra de rolagem, que no computador ocupa espaço e cortaria a coluna h */
  function largura() { const r = document.documentElement, f = () => r.style.setProperty('--vw', r.clientWidth + 'px'); f(); if (window.ResizeObserver) new ResizeObserver(f).observe(r); else addEventListener('resize', f); }
  function inicia() {
    largura();
    tema(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tema); new MutationObserver(tema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    qa('[data-ic]').forEach(e => { e.innerHTML = IC(e.dataset.ic); }); qa('[data-az]').forEach(e => { e.insertAdjacentHTML('afterbegin', Pecas.azulejo(e.dataset.az)); }); $('fio').innerHTML = [...'rnbqkbnrpt'].map((k, i) => Pecas.azulejo(k, false, i % 4 * 90)).join(''); $('bAj').addEventListener('click', () => Ajustes.abre()); Folha.liga(); Mesa.liga(); Guia.liga(); addEventListener('hashchange', () => rota());
    rota(); if (!guarda.le(CHAVE)) Cofre.le().then(v => { if (v && v.prog) { if (recebe(v)) { Object.assign(S.loc, v.loc || {}, { plano: null }); tema(); Hoje.refaz(); rota(true); } } }); Conta.liga(() => { if (!$('t-mesa').hidden || !$('t-relogio').hidden || document.querySelector('dialog[open]')) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; rota(true); }); Claude.liga(); setTimeout(() => Motor.liga(), 1200);
    try { const h = window.claude && window.claude.hot; if (h && h.snapshot) h.snapshot(() => { guarda.poe(CHAVE, S); return { h: location.hash }; }); } catch (e) { }
  }
  return { rota, tema, noite, inicia };
})();
