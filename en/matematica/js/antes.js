/* Roda antes de a página aparecer: diz onde estão as fórmulas e marca se o app abriu pelo ícone da Tela de Início. */
window.KATEX_JS = '/matematica/katex/katex.min.js';
if (navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode:' + m + ')').matches; })) document.documentElement.classList.add('app');
