/* Roda antes de a página aparecer: marca se o app abriu pelo ícone da Tela de Início. */
if (navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode:' + m + ')').matches; })) document.documentElement.classList.add('app');
