'use strict';
/* Dicionário: 5.166 palavras (N5–N2) e 2.136 kanji, com ficha de cada um. */
let PAL = null, PMAPA = null, KAN = null, KMAPA = null, RAD = null;
/* palavra: [palavra, leitura, nível, classe, português] · kanji: [kanji, traços, série, nível, frequência, radical, on, kun, português, palavras extras] */
async function palavras(prog) {
  if (PAL) return PAL; const a = await busca('data/palavras.json', false, prog); if (PAL) return PAL;
  PMAPA = new Map(); a.forEach((p, i) => { const o = {i, w: p[0], r: p[1] || p[0], n: p[2], c: p[3], m: p[4]}; o.id = 'w:' + o.w + '|' + o.r; o.k = norma([o.w, o.r, romaji(o.r), o.m].join(' ')); a[i] = o; PMAPA.set(o.id, o); });
  return PAL = a;
}
async function kanjis(prog) {
  if (KAN) return KAN; const a = await busca('data/kanji.json', false, prog); if (KAN) return KAN;
  KMAPA = new Map(); a.forEach((x, i) => { const o = {i, k: x[0], s: x[1], g: x[2], n: x[3], f: x[4], r: x[5], on: x[6], kun: x[7], m: x[8], ex: x[9] || []}; o.b = norma([o.k, o.m.join(' '), o.on.join(' '), o.kun.join(' ').replace(/[()\-]/g, ''), [...o.on, ...o.kun].map(y => romaji(y.replace(/[()\-]/g, ''))).join(' ')].join(' ')); a[i] = o; KMAPA.set(o.k, o); });
  return KAN = a;
}
const leituraDic = w => { if (!PAL) return ''; const p = PAL.find(x => x.w === w); return p ? p.r : ''; };
const CL = [[/pré-nominal/, 'pré-nominal'], [/v\. godan/, 'verbo godan (grupo 1)'], [/v\. ichidan/, 'verbo ichidan (grupo 2)'], [/v\. kuru/, 'verbo irregular 来る'], [/adj\. い/, 'adjetivo い'], [/adj\. な/, 'adjetivo な'], [/subst/, 'substantivo'], [/v\. suru/, 'vira verbo com する'], [/adj\. の/, 'liga com の'], [/adv/, 'advérbio'], [/pron/, 'pronome'], [/conj/, 'conjunção'], [/interj/, 'interjeição'], [/num/, 'número'], [/expr/, 'expressão'], [/contador/, 'contador'], [/prefixo/, 'prefixo'], [/sufixo/, 'sufixo'], [/intr\./, 'intransitivo'], [/(^|[^n])tr\./, 'transitivo']];
const classes = c => CL.filter(([r]) => r.test(c)).map(x => x[1]);
const tipoClasse = p => /v\. godan/.test(p.c) ? 'godan' : /v\. ichidan/.test(p.c) ? 'ichidan' : /v\. kuru/.test(p.c) ? 'kuru' : /adj\. い/.test(p.c) ? 'i' : p.w.endsWith('する') ? 'suru' : /v\. suru/.test(p.c) ? 'nsuru' : /adj\. な/.test(p.c) ? 'na' : '';
const formasDe = p => { const t = tipoClasse(p); return !t ? null : t === 'nsuru' ? conjugate(p.w + 'する', p.r + 'する', 'suru') : conjugate(p.w, p.r, t); };
/* forma conjugada → palavra de dicionário */
let FORMAS = null;
function achaForma(q) {
  if (!PAL) return null;
  if (!FORMAS) { FORMAS = new Map(); PAL.forEach(p => { const f = formasDe(p); if (f) f.forEach(([l, w, r], i) => { if (!i) return; for (const x of [w, r]) if (!FORMAS.has(x)) FORMAS.set(x, [p, l]); }); }); }
  for (const x of [q, paraHira(q)]) {
    const a = FORMAS.get(x); if (a) return a;
    /* formas encadeadas: 食べてください → forma て + ください */
    for (const [re, base] of CAUDAS) { const m = x.match(re); if (!m) continue; const f = FORMAS.get(x.slice(0, m.index) + (base || m[1])); if (f) return [f[0], f[1] + ' + ' + (base ? m[0] : m[2])]; }
  }
  return null;
}
const CAUDAS = [[/(て|で)(ください|くださいませんか|いる|います|いた|いました|いない|いません|る|ます|た|ない|ある|おく|おきます|みる|みたい|みます|しまう|しまった|しまいました|から|も|は)$/, 0], [/(?:たくない|たくなかった|たかった|たくて|たければ)$/, 'たい'], [/(?:なくて|なければ|ないで|なきゃ|なくちゃ)$/, 'ない'], [/(?:ましょう|ましょうか)$/, 'ます']];

/* ---------- vista ---------- */
const dicFiltro = {modo: 'palavras', n: 0, q: '', serie: 0, tr: '', radical: 0, ordem: 'nivel', ver: 60};
let dicLista = [], dicT = 0;
const NIV = [[0, 'Todos'], [5, 'N5'], [4, 'N4'], [3, 'N3'], [2, 'N2'], [1, 'N1']];
function abreDic(h, mudou) {
  const v = $('#v-dicionario'), m = h.match(/^dicionario-(palavras|kanji)(?:-n(\d))?/);
  if (m) { dicFiltro.modo = m[1]; if (m[2]) dicFiltro.n = +m[2]; }
  if (!v.firstChild) {
    v.innerHTML = `<div class="meio" data-l="E"><h2 class="t">Dicionário</h2><p class="nota">5.166 palavras do N5 ao N2 e os 2.136 kanji de uso comum.</p>
      <div class="busca"><input id="dic-q" type="search" placeholder="português, kanji, kana ou rōmaji" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Buscar no dicionário">
      <div class="rolar" id="dic-f"></div></div><p class="nota" id="dic-n" role="status"></p><div id="dic-l"></div><div class="mais"><button type="button" class="bt" id="dic-mais" hidden>Mostrar mais</button></div></div>`;
    $('#dic-q').addEventListener('input', e => { clearTimeout(dicT); dicT = setTimeout(() => { dicFiltro.q = e.target.value; dicFiltro.ver = 60; listaDic(); }, 130); });
    $('#dic-f').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; dicFiltro.ver = 60;
      if (b.dataset.modo) { dicFiltro.modo = b.dataset.modo; history.replaceState(null, '', '#dicionario-' + b.dataset.modo); hashAntes = 'dicionario-' + b.dataset.modo; }
      else if (b.dataset.n) dicFiltro.n = +b.dataset.n; else if (b.id === 'dic-mf') { filtrosKanji(); return; }
      listaDic();
    });
    $('#dic-n').addEventListener('click', e => { if (e.target.id === 'dic-fora') { dicFiltro.n = 0; dicFiltro.ver = 60; listaDic(); } });
    $('#dic-mais').addEventListener('click', () => { dicFiltro.ver += 120; pintaDic(); });
    $('#dic-l').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) fichaDic(b.dataset.id); });
  }
  listaDic(); if (mudou || m) scrollTo(0, m ? 0 : POS.dicionario || 0);
}
async function listaDic() {
  const f = dicFiltro, kj = f.modo === 'kanji', extra = kj && (f.serie || f.tr || f.radical);
  $('#dic-f').innerHTML = [['palavras', 'Palavras'], ['kanji', 'Kanji']].map(([k, t]) => `<button type="button" class="pilula" data-modo="${k}" aria-pressed="${f.modo === k}">${t}</button>`).join('') + '<span style="width:6px"></span>' +
    NIV.filter(x => kj || x[0] !== 1).map(([n, t]) => `<button type="button" class="pilula" data-n="${n}" aria-pressed="${f.n === n}">${t}</button>`).join('') + (kj ? `<button type="button" class="pilula" id="dic-mf" aria-pressed="${!!extra}">Filtros</button>` : '');
  const n = $('#dic-n');
  const prog = b => { n.textContent = `Carregando… ${Math.round(b / 1024)} KB`; };
  try { if (kj) { await kanjis(prog); if (f.radical && !RAD) RAD = await busca('data/radicais.json'); } else await palavras(prog); }
  catch (e) { n.innerHTML = '<span class="erro">Não consegui carregar o dicionário. Confira a conexão e toque em um filtro para tentar de novo.</span>'; return; }
  if (dicFiltro.modo !== (kj ? 'kanji' : 'palavras')) return;
  const q = norma(f.q.trim()), ts = q.split(/\s+/).filter(Boolean); let aviso = '', fora = 0;
  if (kj) {
    const [a, b] = f.tr ? f.tr.split('-').map(Number) : [0, 99], so = [...f.q].filter(temKanji);
    let l = KAN.filter(k => (!f.n || k.n === f.n) && (!f.serie || k.g === f.serie) && k.s >= a && k.s <= b && (!f.radical || k.r === f.radical) && (so.length ? so.includes(k.k) : ts.every(t => k.b.includes(t))));
    if (q && f.n) fora = KAN.filter(k => k.n !== f.n && (so.length ? so.includes(k.k) : ts.every(t => k.b.includes(t)))).length;
    if (q && !so.length) { const nota = k => (k.m.some(m => norma(m) === q) ? 0 : k.b.split(' ').includes(q) ? 1 : 2) * 1e4 + (k.f || 3000); l.sort((x, y) => nota(x) - nota(y)); }
    else if (f.ordem !== 'nivel') { const c = {freq: k => k.f || 3000, serie: k => k.g * 1e4 + (k.f || 3000), tracos: k => k.s * 1e4 + (k.f || 3000)}[f.ordem]; l = l.slice().sort((x, y) => c(x) - c(y)); }
    dicLista = l;
  } else {
    let l = PAL.filter(p => (!f.n || p.n === f.n) && ts.every(t => p.k.includes(t)));
    if (q) {
      l = l.map(p => [pontua({k: p.k, w: p.n / 2, j: p.w, r: p.r, t: p.m}, q, ts), p]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
      if (f.n) fora = PAL.filter(p => p.n !== f.n && ts.every(t => p.k.includes(t))).length;
      const a = achaForma(f.q.trim()); if (a && !l.slice(0, 1).some(p => p.w === norma(f.q.trim()))) { l = [a[0], ...l.filter(p => p !== a[0])]; aviso = `“${f.q.trim()}” é uma forma de ${a[0].w} (${a[1].toLowerCase()}). `; }
    }
    dicLista = l;
  }
  const rd = kj && f.radical && RAD ? `Radical ${RAD[f.radical - 1][0]} (${RAD[f.radical - 1][1]}). ` : '';
  n.textContent = aviso + rd + (kj ? plural(dicLista.length, 'kanji', 'kanji') : plural(dicLista.length, 'palavra', 'palavras')) + (f.n ? ` no N${f.n}` : '') + '.';
  if (fora) n.insertAdjacentHTML('beforeend', ` <button type="button" class="elo" id="dic-fora">Ver mais ${fora} nos outros níveis</button>`);
  pintaDic();
}
function pintaDic() {
  const kj = dicFiltro.modo === 'kanji', l = dicLista.slice(0, dicFiltro.ver), d = $('#dic-l');
  d.className = kj ? 'kgrade' : 'palavras';
  d.innerHTML = l.map(kj ? k => `<button type="button" data-id="j:${k.k}"><b lang="ja">${k.k}</b><span>${esc((k.m[0] || '').replace(/(.)\s*\([^)]*\)$/, '$1'))}</span></button>` : p => `<button type="button" data-id="${esc(p.id)}"><b lang="ja">${rubi(p.w, p.r)}</b><span>${esc(p.m)}</span><em>N${p.n}</em></button>`).join('') || '<p class="nota">Nada com esses filtros.</p>';
  $('#dic-mais').hidden = dicLista.length <= dicFiltro.ver;
}
async function filtrosKanji() {
  const f = dicFiltro; if (!RAD) RAD = await busca('data/radicais.json').catch(() => null);
  const p = (k, ops) => `<div class="pilulas" data-fk="${k}">${ops.map(([v, t]) => `<button type="button" class="pilula" data-v="${v}" aria-pressed="${String(f[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  abreFolha('Filtrar kanji', `<h3>Série escolar no Japão</h3>${p('serie', [[0, 'Todas'], [1, '1ª'], [2, '2ª'], [3, '3ª'], [4, '4ª'], [5, '5ª'], [6, '6ª'], [8, 'Secundário']])}<h3 style="margin-top:20px">Número de traços</h3>${p('tr', [['', 'Todos'], ['1-4', '1 a 4'], ['5-8', '5 a 8'], ['9-12', '9 a 12'], ['13-16', '13 a 16'], ['17-30', '17 ou mais']])}<h3 style="margin-top:20px">Ordem</h3>${p('ordem', [['nivel', 'Nível JLPT'], ['freq', 'Frequência'], ['serie', 'Série'], ['tracos', 'Traços']])}
    ${f.radical ? `<h3 style="margin-top:20px">Radical</h3><div class="pilulas" data-fk="radical"><button type="button" class="pilula" data-v="0">Tirar o filtro do radical ${RAD ? RAD[f.radical - 1][0] : ''}</button></div>` : ''}<p style="margin-top:22px"><button type="button" class="bt forte" data-fecha>Ver os kanji</button></p>`, 'E');
}
$('#fl-corpo').addEventListener('click', e => { const b = e.target.closest('[data-fk] button'); if (!b) return; const k = b.parentElement.dataset.fk; dicFiltro[k] = k === 'serie' || k === 'radical' ? +b.dataset.v : b.dataset.v; dicFiltro.ver = 60; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b)); listaDic(); });

/* ---------- fichas ---------- */
const btMeu = id => { const on = estado.le('meu:' + id, 0); return `<button type="button" class="bt ${on ? '' : 'cor'}" data-meu="${esc(id)}">${on ? 'Tirar da minha revisão' : 'Pôr na minha revisão'}</button>`; };
document.addEventListener('click', e => { const b = e.target.closest('[data-meu]'); if (!b) return; const id = b.dataset.meu, on = !estado.le('meu:' + id, 0); estado.poe('meu:' + id, on ? 1 : 0); b.outerHTML = btMeu(id); avisa(on ? 'Guardado em “Meus itens”.' : 'Saiu dos seus itens.'); atualizaDevidos(); });
async function fichaDic(id) {
  if (id[0] === 'j') { await kanjis(); fichaKanji(id.slice(2)); return; }
  await palavras(); const p = PMAPA.get(id); if (!p) return;
  const fs = formasDe(p), sr = tipoClasse(p) === 'nsuru' ? 'する' : ''; if (fs) ensinaFormas(p.w + sr, p.r + sr, sr ? 'suru' : tipoClasse(p), fs);
  const ks = [...new Set([...p.w].filter(temKanji))];
  abreFolha('Palavra', `<p style="font:500 38px/1.7 var(--f-jp)" lang="ja">${rubi(p.w, p.r)}</p><div style="display:flex;gap:12px;align-items:center"><button type="button" class="ouvir" data-fala="${esc(p.r)}" data-w="${esc(p.w)}" aria-label="Ouvir"></button><span class="ro">${esc(romaji(p.r))}</span></div>
    <p style="font:650 22px/1.3 var(--f);margin:14px 0 0">${esc(p.m)}</p><div class="etiq"><span>N${p.n}</span>${classes(p.c).map(c => `<span>${esc(c)}</span>`).join('')}</div><p style="margin:18px 0">${btMeu(p.id)}</p>
    <div id="fx-k"></div><div id="fx-e"></div>${fs ? `<h3 style="margin-top:22px">Formas</h3><div class="formas">${fs.map(([l, w, r]) => `<div data-fala="${esc(r)}"><small>${esc(l)}</small><b lang="ja">${rubi(w, r)}</b></div>`).join('')}</div>` : ''}`, 'V');
  if (ks.length) kanjis().then(() => { const d = $('#fx-k'); if (d) d.innerHTML = '<h3>Kanji</h3><ul class="lp">' + ks.map(k => KMAPA.get(k)).filter(Boolean).map(k => `<li data-abre="j:${k.k}"><b lang="ja" style="font:400 32px/1.2 var(--f-mao)">${k.k}</b><span>${esc(k.m.slice(0, 3).join(', '))}</span></li>`).join('') + '</ul>'; }).catch(() => {});
  tudo().then(() => { const d = $('#fx-e'); if (!d) return; const rz = p.w.length > 2 && /[うくぐすつぬぶむるい]$/.test(p.w) ? p.w.slice(0, -1) : p.w; if (rz.length < 2 && !temKanji(rz)) return;
    const o = []; for (const s of ESTACOES) { for (const x of $$('.ex', secao(s.id))) if (semRt($('.ja', x)).includes(rz) && $('.tr', x)) { o.push(x); if (o.length > 2) break; } if (o.length > 2) break; }
    if (o.length) { d.innerHTML = '<h3 style="margin-top:20px">Em frases do guia</h3><div class="exs">' + o.map(x => `<div class="ex">${x.innerHTML}</div>`).join('') + '</div>'; prontos(d); } }).catch(() => {});
}
const tracosDe = async k => { const o = KMAPA.get(k); return o ? (await busca(`data/tracos-${Math.floor(o.i / 200)}.json`)).find(x => x[0] === k)?.[1] : (await tracosKana()).get(k); };
async function fichaKanji(c) {
  const k = KMAPA.get(c); if (!k) return; if (!RAD) RAD = await busca('data/radicais.json').catch(() => null);
  const i = dicFiltro.modo === 'kanji' ? dicLista.indexOf(k) : -1, viz = i < 0 ? '' : `<div class="pilulas" style="justify-content:space-between;margin-top:18px">${dicLista[i - 1] ? `<button type="button" class="pilula" data-abre="j:${dicLista[i - 1].k}">Anterior: ${dicLista[i - 1].k}</button>` : '<span></span>'}${dicLista[i + 1] ? `<button type="button" class="pilula" data-abre="j:${dicLista[i + 1].k}">Próximo: ${dicLista[i + 1].k}</button>` : ''}</div>`;
  const lt = (t, a) => a.length ? `<p>${t}: <span lang="ja">${esc(a.join('、'))}</span> <span class="ro">${esc(a.map(x => romaji(x.replace(/[()]/g, ''))).join(', '))}</span></p>` : '';
  const rd = RAD && RAD[k.r - 1];
  abreFolha('Kanji', `<div class="k-cab"><b lang="ja">${k.k}</b><div><h3>${esc(k.m.join(', '))}</h3><div class="etiq"><span>${k.n ? 'N' + k.n : 'sem nível JLPT'}</span><span>${plural(k.s, 'traço', 'traços')}</span><span>${k.g === 8 ? 'ensino secundário' : k.g + 'ª série'}</span>${k.f ? `<span>${k.f}º mais usado</span>` : ''}${rd ? `<span>radical <span lang="ja">${rd[0]}</span> ${esc(rd[1])}</span>` : ''}</div></div></div>
    <div class="leit">${lt("On'yomi", k.on)}${lt("Kun'yomi", k.kun)}</div><p style="margin:0 0 18px">${btMeu('j:' + k.k)}</p><div class="caixa-tracos" data-g="${k.k}"><p class="carregando" style="padding:20px">Carregando os traços…</p></div><div id="fk-p"></div>${viz}`, 'E');
  tracosDe(c).then(p => { const d = $('.caixa-tracos', folha); if (d && d.dataset.g === c) { d.innerHTML = blocoTracos(p); anima($('.tracos', d)); } }).catch(() => { const d = $('.caixa-tracos', folha); if (d) d.innerHTML = '<p class="nota">Não consegui carregar os traços agora.</p>'; });
  palavras().then(() => { const d = $('#fk-p'); if (!d || !folha.open) return; const ps = PAL.filter(p => p.w.includes(c)).sort((a, b) => b.n - a.n).slice(0, 8), ex = k.ex.slice(0, Math.max(0, 8 - ps.length));
    d.innerHTML = '<h3 style="margin-top:22px">Palavras com este kanji</h3><ul class="lp">' + ps.map(p => `<li data-abre="${esc(p.id)}"><b lang="ja">${rubi(p.w, p.r)}</b><span>${esc(p.m)}</span></li>`).join('') + ex.map(x => `<li data-fala="${esc(x[1])}"><b lang="ja">${rubi(x[0], x[1])}</b><span>${esc(x[2])}</span></li>`).join('') + '</ul>'; }).catch(() => {});
}
document.addEventListener('click', e => { const a = e.target.closest('[data-abre]'); if (a) fichaDic(a.dataset.abre); });

/* resultados para a busca geral */
async function buscaDic(q, ts) {
  await Promise.all([palavras(), kanjis()]); const o = [];
  const ps = PAL.map(p => [pontua({k: p.k, w: 2 + p.n / 5, j: p.w, r: p.r, t: p.m}, q, ts), p]).filter(x => x[0] >= 0); const a = achaForma(q); if (a) ps.push([22, a[0]]);
  ps.sort((x, y) => y[0] - x[0]);
  if (ps.length) o.push(['Dicionário', ps.map(([n, p]) => [n, {j: p.w, r: p.r, t: p.m, s: 'N' + p.n + ', ' + (classes(p.c)[0] || 'palavra'), dic: p.id}]), ps[0][0]]);
  const ks = KAN.filter(k => ts.every(t => k.b.includes(t)) || q.includes(k.k)).map(k => [(k.k === q ? 20 : q.includes(k.k) ? 9 : k.m.some(m => norma(m) === q) ? 15 : k.b.split(' ').includes(q) ? 7 : 2) - (k.f || 2500) / 2500, k]).sort((x, y) => y[0] - x[0]);
  if (ks.length) o.push(['Kanji', ks.map(([n, k]) => [n, {j: k.k, t: k.m.join(', '), s: (k.n ? 'N' + k.n : 'sem nível JLPT') + ', ' + k.on.concat(k.kun).slice(0, 4).join('、'), dic: 'j:' + k.k}]), ks[0][0]]);
  return o;
}
