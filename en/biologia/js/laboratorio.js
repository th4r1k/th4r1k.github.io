'use strict';
/* laboratorio.js — índice dos experimentos e a página de cada um. */
const metasFeitas = x => { const b = estado.le('m:' + x.id, 0); return x.metas.filter((_, i) => b & (1 << i)).length; };
const fotoLab = x => `<img src="/biologia/img/${/^(altitude|amostra|bicoid|carbono|coracao|cria|deriva|dobra|engelmann|enzima|epidemia|fita|folha|gel|glicose|lac|lince|malaria|monstro|moscas|musculo|nefron|neuronio|parentes|pesca|placa|pressao|reflexo|regua|teia|usina|vacina)$/.test(x.id) ? 'en/' : ''}lab-${x.id}.webp" alt="" loading="lazy" width="360" height="360">`;
const foto = x => { const n = metasFeitas(x); return `<li><a class="foto p${x.p}" href="#lab-${x.id}"><span class="q1">${fotoLab(x)}</span><span class="ok">${anel(n, x.metas.length, x.p, `${n} of ${x.metas.length} missions`)}</span><b>${esc(x.t)}</b><small>${rico(x.s)}</small></a></li>`; };
document.addEventListener('error', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.closest('.foto,.vivo')) i.style.visibility = 'hidden'; }, true);
TELAS.laboratorio = (r, t) => {
  abaAtiva('laboratorio'); cabeca('Lab'); const tot = LABS.reduce((s, x) => s + x.metas.length, 0), fez = LABS.reduce((s, x) => s + metasFeitas(x), 0);
  t.append(el(`<div class="bancada"><div class="abre dentro"><h1>Lab</h1><p>${LABS.length} experiments with the real math behind them. Each mission completed unrolls another piece of the fiddlehead${fez ? `: ${fez} of ${tot}` : ''}.</p></div>${PARTES.map((p, i) => { const l = LABS.filter(x => x.p === i + 1); return l.length ? `<section class="dentro p${i + 1}"><h2>${esc(p.t)}</h2><ul class="fotos">${l.map(foto).join('')}</ul></section>` : ''; }).join('')}</div>`));
};
TELAS['lab-'] = (id, t) => {
  const x = porId(LABS, id); if (!x) { vai('laboratorio', true); return; }
  abaAtiva('laboratorio'); cabeca(x.t); const b = estado.le('m:' + x.id, 0), c = capI(x.cap);
  const d = el(`<article class="lab p${x.p}"><div class="duo"><div class="inst"><div class="cena" style="height:min(${Math.round((x.h || .95) * 100)}vw,${x.alto || 54}vh);min-height:290px"></div><div class="leit"></div><div class="ctls"></div></div>
<div class="corpo"><h1>${esc(x.t)}</h1><p class="sub leia">${rico(x.d || x.s)}</p><ul class="metas" aria-label="Missions">${x.metas.map((m, i) => { const s = b & (1 << i); return `<li${s ? ' class="s"' : ''}>${anel(s ? 1 : 0, 1, x.p)}<span>${rico(m)}</span></li>`; }).join('')}</ul>
<div class="prosa">${rico(x.texto || '')}</div>
<div class="elos">${(x.elos || []).map(([h, a, s]) => `<a href="#${h}"><span>${esc(a)}${s ? `<small>${esc(s)}</small>` : ''}</span></a>`).join('')}<a href="#${c.id}"><span>${esc(c.t)}<small>Chapter ${c.n} of the book</small></span></a><button type="button" data-prof="lab"><span>Ask Claude<small>About this experiment</small></span></button></div></div></div></article>`);
  t.append(d); if (innerWidth >= 1000) $('.cena', d).style.height = 'calc(100vh - 330px)';
  estado.poe('vl', id); return montaLab(x, d, false);
};
