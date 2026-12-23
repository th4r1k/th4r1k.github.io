'use strict';
/* laboratorio.js — a folha de contato com todas as simulações e a página de cada uma. */
TELAS.laboratorio = (r, t) => {
  abaAtiva('laboratorio'); cabeca('Laboratório');
  const tot = LABS.reduce((s, x) => s + x.metas.length, 0), fez = LABS.reduce((s, x) => { const b = estado.le('m:' + x.id, 0); return s + x.metas.filter((_, i) => b & (1 << i)).length; }, 0);
  const d = el(`<div class="contato noite"><div class="abre dentro"><h1>Laboratório</h1><p>${LABS.length} experimentos com as equações de verdade. Toque numa foto, mexa e cumpra as missões${fez ? `: ${fez} de ${tot} feitas` : ''}.</p></div></div>`);
  PARTES.forEach((p, i) => {
    const l = LABS.filter(x => x.p === i + 1); if (!l.length) return;
    d.append(el(`<section class="dentro p${i + 1}"><h2>${esc(p.t)}</h2><ul class="fotos">${l.map(foto).join('')}</ul></section>`));
  });
  t.append(d); document.body.style.background = 'light-dark(#000,#000)'; return () => { document.body.style.background = ''; };
};
document.addEventListener('error', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.closest('.foto')) i.remove(); }, true); /* sem a foto, fica o fundo preto */
const foto = x => { const b = estado.le('m:' + x.id, 0); return `<li><a class="foto" href="#lab-${x.id}"><span class="q"><img src="img/lab-${x.id}.webp" alt="" loading="lazy" width="480" height="360"><span class="ok" aria-label="${x.metas.filter((_, i) => b & (1 << i)).length} de ${x.metas.length} missões">${x.metas.map((_, i) => `<i${b & (1 << i) ? ' class="s"' : ''}></i>`).join('')}</span></span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></a></li>`; };
TELAS['lab-'] = (id, t) => {
  const x = porId(LABS, id); if (!x) { vai('laboratorio', true); return; }
  abaAtiva('laboratorio'); cabeca(x.t); const b = estado.le('m:' + x.id, 0), c = capN(x.cap);
  const d = el(`<article class="lab p${x.p}"><div class="duo"><div class="inst noite p${x.p}"><div class="cena" style="height:min(${Math.round((x.h || .95) * 100)}vw,${x.alto || 54}vh);min-height:270px"></div><div class="leit"></div><div class="ctls"></div></div>
<div class="corpo"><h1>${esc(x.t)}</h1><p class="sub leia">${rico(x.d || x.s)}</p><ul class="metas" aria-label="Missões">${x.metas.map((m, i) => `<li${b & (1 << i) ? ' class="s"' : ''}><span>${rico(m)}</span></li>`).join('')}</ul>
<div class="prosa">${rico(x.texto || '')}</div>
<div class="elos">${(x.elos || []).map(([h, a, s]) => `<a href="#${h}"><span>${esc(a)}${s ? `<small>${esc(s)}</small>` : ''}</span></a>`).join('')}<a href="#${c.id}"><span>${esc(c.t)}<small>Capítulo ${c.n} do livro</small></span></a><button type="button" data-prof="lab"><span>Perguntar ao Claude<small>Sobre este experimento</small></span></button></div></div></div></article>`);
  t.append(d); if (innerWidth >= 1000) $('.cena', d).style.height = 'calc(100vh - 340px)';
  estado.poe('vl', id); return montaLab(x, d, false);
};
