/* Roda antes de a página aparecer: marca se o guia abriu pelo ícone da Tela de Início, sem o navegador em volta. */
if (navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode:' + m + ')').matches; })) document.documentElement.classList.add('app');
