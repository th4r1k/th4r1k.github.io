'use strict';
/* partida.js — liga os botões do cabeçalho e abre a primeira tela. */
$('#b-busca').onclick = () => livro.busca();
$('#b-prof').onclick = () => professor.abre();
$('#b-ajustes').onclick = () => ajustes();
document.addEventListener('click', e => { const b = e.target.closest('[data-prof]'); if (b) professor.abre(b.dataset.prof); });
/* trocar de idioma continua na mesma tela */
document.addEventListener('click', e => { const a = e.target.closest('[data-lingua]'); if (a) a.href = a.getAttribute('href').split('#')[0] + location.hash; }, true);
nuvem.liga();
mostra();
