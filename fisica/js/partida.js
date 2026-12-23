'use strict';
/* partida.js — liga os botões do cabeçalho e abre a primeira tela. */
$('#b-busca').onclick = () => livro.busca();
$('#b-prof').onclick = () => professor.abre();
$('#b-ajustes').onclick = () => ajustes();
document.addEventListener('click', e => { const b = e.target.closest('[data-prof]'); if (b) professor.abre(b.dataset.prof); });
nuvem.liga();
mostra();
