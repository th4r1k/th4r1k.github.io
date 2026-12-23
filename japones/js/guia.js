'use strict';
/* Guia: rotas, estações, carimbos, ferramentas das estações, busca geral e exibição. */

/* ---------- conteúdo ---------- */
const linhas = {};
async function linha(l) {
  if (linhas[l]) return linhas[l];
  const t = await busca('conteudo/' + l.toLowerCase() + '.html', true);
  if (linhas[l]) return linhas[l];
  const d = new DOMParser().parseFromString(t, 'text/html'), m = new Map();
  $$('section', d).forEach(s => {
    $$('.vi', s).forEach((x, i) => x.id = `v-${s.id}-${i}`); $$('.gi', s).forEach((x, i) => x.id = `g-${s.id}-${i}`); $$('.exs .ex', s).forEach((x, i) => x.id = `x-${s.id}-${i}`);
    m.set(s.id, s);
  });
  return linhas[l] = m;
}
const tudo = () => Promise.all(INDICE.map(p => linha(p.l))).then(() => linhas);
const secao = id => linhas[EST.get(id).l].get(id);

/* temas de vocabulário e níveis de gramática que podem ir para a revisão */
function blocos(id) {
  return $$('.vblock', secao(id)).map((b, i) => {
    const t = $('.vt', b); let h = b; while (h && !/^H[34]$/.test(h.tagName)) h = h.previousElementSibling;
    return {chave: `tema:${id}:${i}`, id, titulo: t ? semRt(t) : h ? semRt(h) : EST.get(id).t, itens: $$('.vi', b).map(vocab)};
  });
}
function vocab(v) {
  const w = $('.w', v), m = $('.m', v), n = $('.nt', v), p = semRt(w), r = v.dataset.say || p;
  return {w: p, r, m: m.textContent.trim(), n: n ? semRt(n) : '', el: v.id};
}
let gramCache = null;
function gramatica() {
  if (gramCache) return gramCache;
  gramCache = [];
  $$('details.lv', secao('jlpt-gramatica')).forEach(d => {
    const n = +$('summary', d).textContent.match(/N(\d)/)[1];
    $$('.gi', d).forEach(g => { const e = $('.ex', g); gramCache.push({n, p: semRt($('.gp', g)), ph: $('.gp', g).innerHTML, m: $('.gm', g).textContent.trim(), ja: e && $('.ja', e).innerHTML, tr: e && $('.tr', e).textContent, el: g.id}); });
  });
  return gramCache;
}

/* ---------- placa ---------- */
const placaViz = (s, lado) => s ? `<a href="#${s.id}" data-l="${s.l}"><b lang="ja">${esc(s.k)}</b><span>${esc(s.t)}</span></a>` : '';
function placa(s, extra = '') {
  return `<div class="placa ${extra}"><div class="pl-corpo"><span class="pl-cod">${s.l}<b>${s.c.slice(1)}</b></span><div class="pl-meio"><p class="pl-kana" lang="ja">${esc(s.y)}</p><h1 class="pl-kj${s.k.length > 5 ? ' longo' : ''}" lang="ja">${esc(s.k)}</h1><p class="pl-pt">${esc(s.t)}</p></div></div>
  <div class="pl-faixa"></div><nav class="pl-viz" aria-label="Estações vizinhas">${placaViz(ESTACOES[EST.get(s.id).i - 1])}${placaViz(ESTACOES[EST.get(s.id).i + 1])}</nav></div>`;
}

/* ---------- carimbos ---------- */
const temCarimbo = id => estado.le('carimbo:' + id, 0);
const dataCarimbo = t => { const d = new Date(t), e = eraOf(d); return `${e ? e.n : d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };
const curto = k => k.replace(/[・。、]/g, '').slice(0, 2);
function pintaCarimbos() {
  let n = 0;
  ESTACOES.forEach(s => {
    const t = temCarimbo(s.id); if (t) n++;
    const giro = `--giro:${(s.i || EST.get(s.id).i) * 37 % 23 - 11}deg`;
    $$(`[data-est="${s.id}"] .carimbo,[data-selo="${s.id}"] .carimbo`).forEach(c => { c.classList.toggle('tem', !!t); c.textContent = t ? curto(s.k) : s.c; c.style.cssText = t ? giro : ''; if (t) c.lang = 'ja'; else c.removeAttribute('lang'); });
  });
  INDICE.forEach(p => { const k = p.s.filter(s => temCarimbo(s.id)).length; $$(`[data-cont="${p.l}"]`).forEach(c => c.textContent = k ? `${k} de ${p.s.length}` : `${p.s.length} estações`); });
  const c = $('#carimbos-n'); if (c && n) c.textContent = n === 46 ? 'Rede completa: os 46 carimbos são seus. おめでとう！' : `${plural(n, 'carimbo', 'carimbos')} de 46. No Japão, cada estação tem um para o viajante colecionar.`;
  return n;
}

/* ---------- página da estação ---------- */
let rolarPara = null, espiao = null;
async function abreEstacao(id, alvo) {
  const s = EST.get(id), v = $('#v-estacao');
  v.dataset.l = s.l; document.title = s.t + ' · Guia Completo de Japonês';
  estado.le('ultima') !== id && estado.poe('ultima', id);
  if (v.dataset.id !== id) {
    v.dataset.id = id;
    const sum = s.h.map(h => `<a href="#${h[0]}">${esc(h[1])}</a>`);
    v.innerHTML = `<div class="est-topo">${placa(s)}<nav class="sumario" aria-label="Nesta estação">${sum.join('')}</nav></div>
      <div class="corpo-est"><aside class="lateral"><ul>${sum.map(x => `<li>${x}</li>`).join('')}</ul></aside><article class="leitura"><div class="carregando">Chegando…<div class="barra"><i></i></div></div></article></div>`;
    let sec;
    try { sec = (await linha(s.l)).get(id); }
    catch (e) { if (v.dataset.id === id) { v.dataset.id = ''; $('.leitura', v).innerHTML = '<div class="carregando"><p>Não consegui carregar esta estação. Confira a conexão.</p><button type="button" class="bt" data-rota>Tentar de novo</button></div>'; } return; }
    if (v.dataset.id !== id) return;
    const a = $('.leitura', v), prox = ESTACOES[s.i + 1];
    a.replaceChildren(document.importNode(sec, true));
    a.insertAdjacentHTML('beforeend', `<div class="fim" id="fim"></div>${prox ? `<a class="proxima" data-l="${prox.l}" href="#${prox.id}"><small lang="ja">次は</small><b lang="ja">${esc(prox.k)}</b><span>Próxima estação: ${esc(prox.t)}</span></a>` : ''}`);
    prontos(a); monta(a, id); pintaFim(id); vigia(v);
  }
  const el = alvo && document.getElementById(alvo);
  if (el) mostra(el); else if (rolarPara) { const x = document.getElementById(rolarPara); rolarPara = null; x ? mostra(x, true) : scrollTo(0, 0); } else scrollTo(0, 0);
}
function mostra(el, pisca) {
  if (el.tagName === 'DETAILS') el.open = true;
  for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
  el.scrollIntoView({block: pisca ? 'center' : 'start'});
  if (pisca) { el.classList.remove('acende'); void el.offsetWidth; el.classList.add('acende'); }
}
function vigia(v) {
  if (espiao) espiao.disconnect();
  if (!('IntersectionObserver' in window)) return;
  espiao = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; $$('.lateral a', v).forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), {rootMargin: '-12% 0px -72% 0px'});
  $$('.leitura h3', v).forEach(h => espiao.observe(h));
}
function pintaFim(id, novo) {
  const s = EST.get(id), t = temCarimbo(id), f = $('#fim'); if (!f) return;
  const da = testavel(id);
  f.innerHTML = t
    ? `<div class="carimbo tem${novo ? ' bate' : ''}" style="--giro:-8deg"><span lang="ja">${esc(curto(s.k))}<small>${dataCarimbo(t)}</small></span></div><p>Estação carimbada.</p><div class="pilulas">${da ? '<button type="button" class="pilula" data-teste>Fazer o teste da estação</button>' : ''}<button type="button" class="pilula" data-descarimba>Tirar o carimbo</button></div>`
    : `<div class="carimbo">carimbo<br>${s.c}</div><p>Terminou por aqui? Carimbe para marcar a passagem.</p><div class="pilulas"><button type="button" class="bt cor" data-carimba>Carimbar</button>${da ? '<button type="button" class="bt" data-teste>Testar antes</button>' : ''}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-carimba],[data-descarimba],[data-teste]'); if (!t) return;
  const id = $('#v-estacao').dataset.id;
  if (t.matches('[data-teste]')) { testeEstacao(id); return; }
  estado.poe('carimbo:' + id, t.matches('[data-carimba]') ? Date.now() : 0); pintaFim(id, true); pintaCarimbos(); presenca();
});
const testavel = id => { const n = EST.get(id).n; return n.vi + n.ex + n.gi >= 8; };

/* ---------- peças das estações ---------- */
const KB = [['', 'あいうえお'], ['k', 'かきくけこ'], ['s', 'さしすせそ'], ['t', 'たちつてと'], ['n', 'なにぬねの'], ['h', 'はひふへほ'], ['m', 'まみむめも'], ['y', 'や ゆ よ'], ['r', 'らりるれろ'], ['w', 'わ   を'], ['n', 'ん    ']];
const KD = [['g', 'がぎぐげご'], ['z', 'ざじずぜぞ'], ['d', 'だぢづでど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ']];
const KY = 'きしちにひみりぎじびぴ';
const KX = 'ファ フィ フェ フォ フュ ティ ディ トゥ ドゥ デュ ウィ ウェ ウォ ヴァ ヴィ ヴ ヴェ ヴォ シェ ジェ チェ ツァ ツィ ツェ ツォ イェ クァ グァ'.split(' ');
const rk = k => k === 'を' || k === 'ヲ' ? 'wo' : romaji(k);
const kc = k => k.trim() ? `<button type="button" class="kc" data-k="${k}"><b lang="ja">${k}</b><span>${rk(k)}</span></button>` : '';
function tabelaKana(tipo) {
  const c = tipo[0] === 'k' ? h2k : x => x;
  if (tipo === 'kx') return `<div class="kext">${KX.map(kc).join('')}</div>`;
  const cab = tipo[1] === 'y' ? ['ya', 'yu', 'yo'] : ['a', 'i', 'u', 'e', 'o'];
  const l = tipo[1] === 'y' ? [...KY].map(k => [romaji(k + 'ゃ').slice(0, -1), ['ゃ', 'ゅ', 'ょ'].map(y => c(k + y))]) : (tipo[1] === 'b' ? KB : KD).map(([r, ks]) => [r, [...ks].map(c)]);
  return `<table class="kt"><thead><tr><th></th>${cab.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(([r, ks]) => `<tr><th>${r}</th>${ks.map(k => `<td>${kc(k)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
let TK = null;
const tracosKana = async () => TK || (TK = new Map(await busca('data/tracos-kana.json')));
const svgTracos = (p, cl = 'tracos') => `<svg class="${cl}" viewBox="0 0 109 109" role="img" aria-label="Ordem dos traços: ${p.length}"><path class="gr" d="M54.500 3V106M3 54.500H106"/>${p.map(d => `<path class="fa" d="${esc(d)}"/>`).join('')}${p.map(d => `<path class="ti" d="${esc(d)}"/>`).join('')}</svg>`;
const quadros = p => p.length < 2 || p.length > 30 ? '' : `<div class="quadros" aria-hidden="true">${p.map((_, i) => `<svg viewBox="0 0 109 109">${p.slice(0, i + 1).map(d => `<path d="${esc(d)}"/>`).join('')}</svg>`).join('')}</div>`;
function anima(svg) {
  if (!svg || calmo) return; let at = 150;
  $$('.ti', svg).forEach(p => {
    if (!p.animate) return; p.getAnimations().forEach(a => a.cancel());
    const L = p.getTotalLength() || 100, dur = Math.max(260, Math.min(900, L * 9));
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    const a = p.animate([{strokeDashoffset: L}, {strokeDashoffset: 0}], {duration: dur, delay: at, fill: 'forwards', easing: 'ease-in-out'});
    a.onfinish = () => { p.style.strokeDashoffset = 0; p.style.strokeDasharray = ''; }; at += dur + 120;
  });
}
const blocoTracos = p => p ? svgTracos(p) + `<div class="pilulas" style="justify-content:center;margin-top:10px"><button type="button" class="pilula" data-repete>Ver de novo</button><button type="button" class="pilula" data-escreve>Escrever</button></div>` + quadros(p) : '<p class="nota">Sem ordem de traços para este sinal.</p>';
document.addEventListener('click', e => {
  const r = e.target.closest('[data-repete]'); if (r) { anima($('.tracos', r.closest('.caixa-tracos') || document)); return; }
  const w = e.target.closest('[data-escreve]'); if (w) { const c = w.closest('.caixa-tracos').dataset.g; fecha(folha); escreveUm(c); return; }
  const k = e.target.closest('.kc'); if (k) { folhaKana(k.dataset.k); return; }
  const g = e.target.closest('figure[data-stroke]'); if (g) anima($('svg', g));
});
async function folhaKana(k) {
  fala(k); const kat = /[ァ-ヶ]/.test(k), x = KINFO[k] || {}, t = await tracosKana().catch(() => new Map());
  const um = k.length === 1, p = um ? t.get(k) : null;
  abreFolha(kat ? 'Katakana' : 'Hiragana', `<div class="k-cab"><b lang="ja"${um ? '' : ' style="font-size:74px"'}>${k}</b><div><h3>${rk(k)}</h3><button type="button" class="ouvir" data-fala="${k}" aria-label="Ouvir"></button></div></div>
    ${um ? `<div class="caixa-tracos" data-g="${k}">${blocoTracos(p)}</div>` : '<p class="nota">Combinação: escreva os dois sinais, o segundo em tamanho pequeno. Contam como uma mora só.</p>'}
    <div class="leit">${x.w ? `<p>Exemplo: <span lang="ja" data-fala="${esc(x.w)}">${esc(x.w)}</span> <span class="nota">${esc(romaji(x.w))}</span>, ${esc(x.m)}</p>` : ''}
    <p>${kat ? 'Em hiragana' : 'Em katakana'}: <span lang="ja">${kat ? k2h(k) : h2k(k)}</span></p>${x.o ? `<p>Nasceu do kanji <span lang="ja">${esc(x.o)}</span></p>` : ''}</div>`, 'E');
  anima($('.tracos', folha));
}
function monta(r, id) {
  $$('[data-kana]', r).forEach(d => { d.outerHTML = tabelaKana(d.dataset.kana); });
  $$('.kanawrap', r).forEach(w => { const a = $('aside', w); if (a) a.remove(); });
  $$('.vblock', r).forEach((b, i) => {
    const t = $('.vt', b), n = $$('.vi', b).length, k = `tema:${id}:${i}`, on = estado.le('deck:' + k, 0);
    const c = document.createElement('div'); c.className = 'vcab';
    if (t) c.append(t);
    if (n >= 6) c.insertAdjacentHTML('beforeend', `<button type="button" class="pilula" data-deck="${k}" aria-pressed="${!!on}">${on ? 'Na revisão' : `Revisar estas ${n}`}</button>`);
    if (c.childNodes.length) b.prepend(c);
  });
  $$('details.lv', r).forEach(d => {
    const m = $('summary', d).textContent.match(/^N(\d)/); if (!m) return;
    const on = estado.le('deck:g:' + m[1], 0);
    $('summary', d).insertAdjacentHTML('afterend', `<p><button type="button" class="pilula" data-deck="g:${m[1]}" aria-pressed="${!!on}">${on ? 'Na revisão' : 'Pôr o N' + m[1] + ' na revisão'}</button></p>`);
  });
  $$('ul.chk', r).forEach(etapas);
  const f = {'kana-quiz': montaQuizKana, conjugador: montaConjugador, 'numeros-tool': montaNumeros, 'datas-tool': montaDatas, 'kanji-explorer': d => atalho(d, '#dicionario-kanji', 'Abrir o dicionário de kanji'), 'jlpt-words': d => atalho(d, '#dicionario-palavras', 'Abrir o dicionário de palavras')};
  Object.keys(f).forEach(k => { const d = $('#' + k, r); if (d) f[k](d); });
  const dr = $('[data-radicais]', r); if (dr) dr.closest('details').addEventListener('toggle', () => montaRadicais(dr), {once: true});
  if ($('figure[data-stroke]', r)) tracosKana().then(async t => {
    for (const g of $$('figure[data-stroke]', r)) { const p = t.get(g.dataset.stroke); g.innerHTML = (p ? svgTracos(p) : '') + `<figcaption>${g.innerHTML}</figcaption>`; }
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { anima($('svg', e.target)); ob.unobserve(e.target); } }), {threshold: .6}); $$('figure[data-stroke]', r).forEach(g => ob.observe(g));
  }).catch(() => {});
}
function atalho(d, h, t) { d.className = ''; d.innerHTML = `<p><a class="bt cor" href="${h}">${t}</a></p>`; }
async function montaRadicais(d) {
  d.className = 'radicais';
  try { d.innerHTML = (await busca('data/radicais.json')).map(([g, n, t, q], i) => `<button type="button" data-radical="${i + 1}"${q ? '' : ' disabled'}><b lang="ja">${g}</b><span>${esc(n)}<br><small>nº ${i + 1}, ${plural(t, 'traço', 'traços')}</small></span><small>${q ? q + ' kanji' : ''}</small></button>`).join(''); }
  catch (e) { d.innerHTML = '<p class="erro">Não consegui carregar a lista.</p>'; }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-deck]');
  if (b) { const on = !estado.le('deck:' + b.dataset.deck, 0); estado.poe('deck:' + b.dataset.deck, on ? 1 : 0); b.setAttribute('aria-pressed', on); if (b.dataset.nome == null) b.textContent = on ? 'Na revisão' : 'Pôr na revisão'; avisa(on ? 'Entrou na sua revisão. Veja em Praticar.' : 'Saiu da sua revisão.'); atualizaDevidos(); return; }
  const r = e.target.closest('[data-radical]'); if (r) { dicFiltro.radical = +r.dataset.radical; location.hash = '#dicionario-kanji'; }
});
function etapas(ul) {
  const it = $$('input', ul), bar = ul.previousElementSibling;
  const pinta = () => { const n = it.filter(i => i.checked).length; $('i', bar).style.width = 100 * n / it.length + '%'; $('span', bar).textContent = `${n} de ${it.length}`; };
  it.forEach(i => { i.checked = !!estado.le('chk:' + i.dataset.id, 0); i.addEventListener('change', () => { estado.poe('chk:' + i.dataset.id, i.checked ? 1 : 0); pinta(); }); }); pinta();
}

/* ---------- conjugador, números e datas ---------- */
const TIPOS = {godan: 'godan (grupo 1)', ichidan: 'ichidan (grupo 2)', suru: 'irregular する', kuru: 'irregular 来る', i: 'adjetivo い', na: 'adjetivo な'};
const LEIT = {'書く': 'かく', '待つ': 'まつ', '問う': 'とう', '高い': 'たかい', '静か': 'しずか', '有る': 'ある', '要る': 'いる', '居る': 'いる', '着る': 'きる', '切る': 'きる', '寝る': 'ねる', '入る': 'はいる', '知る': 'しる', '走る': 'はしる', '出る': 'でる', '来る': 'くる', '帰る': 'かえる'};
let verbos = null;
async function dicVerbos() {
  if (verbos) return verbos; await linha('V'); verbos = {};
  $$('.vblock.verbs .vi', secao('palavras-base')).concat($$('.vblock.verbs .vi', secao('tematico'))).forEach(v => { const x = vocab(v); if (!verbos[x.w]) verbos[x.w] = {r: x.r, t: x.n, m: x.m}; });
  return verbos;
}
function tipoDe(W, R, tag = '') {
  if (/出来る$|^できる$/.test(W)) return 'ichidan'; if (/来る$|^くる$/.test(W)) return 'kuru';
  if (/^(要る|切る|入る|帰る|知る|走る)$/.test(W)) return 'godan'; if (/^(居る|着る|寝る|出る|見る)$/.test(W)) return 'ichidan';
  return /godan/i.test(tag) ? 'godan' : /ichidan/i.test(tag) ? 'ichidan' : /irregular する/.test(tag) ? 'suru' : detectType(W, R || W);
}
async function montaConjugador(d) {
  d.innerHTML = `<div class="linhaform"><label class="campo" style="flex:1 1 170px">Verbo ou adjetivo<input id="cj-w" lang="ja" value="書く" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label class="campo" style="flex:1 1 120px">Leitura em kana<input id="cj-r" lang="ja" placeholder="automática" autocomplete="off"></label>
    <label class="campo" style="flex:1 1 170px">Tipo<select id="cj-t"><option value="">Automático</option>${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label></div>
    <div class="rolar">${'書く 食べる する 来る 行く 待つ 買う 帰る 高い いい 静か'.split(' ').map(w => `<button type="button" class="pilula" lang="ja" data-w="${w}">${w}</button>`).join('')}</div><p class="nota" id="cj-i"></p><div class="formas" id="cj-o"></div>`;
  const vd = await dicVerbos().catch(() => ({}));
  const roda = () => {
    const W = $('#cj-w', d).value.trim().replace(/\s+/g, ''), o = $('#cj-o', d), i = $('#cj-i', d); if (!W) { o.innerHTML = i.textContent = ''; return; }
    const R = $('#cj-r', d).value.trim() || (vd[W] || {}).r || LEIT[W] || leituraDic(W) || (temKanji(W) ? '' : W);
    const t = $('#cj-t', d).value || tipoDe(W, R, (vd[W] || {}).t), f = conjugate(W, R || W, t);
    if (!f) { o.innerHTML = ''; i.innerHTML = '<span class="erro">Use a forma de dicionário, terminada em u: 書く, 食べる, する.</span>'; return; }
    i.textContent = `Tipo: ${TIPOS[t]}.${R ? '' : ' Digite a leitura em kana para ver o rōmaji.'}`; if (R) ensinaFormas(W, R, t, f);
    o.innerHTML = f.map(([l, w, r, n]) => `<div data-fala="${esc(R ? r : w)}"><small>${esc(l)}${n ? ', ' + esc(n) : ''}</small><b lang="ja">${R ? rubi(w, r) : esc(w)}</b>${R ? `<small class="ro">${esc(romaji(r))}</small>` : ''}</div>`).join('');
  };
  d.addEventListener('input', e => { if (e.target.id === 'cj-w') $('#cj-r', d).value = ''; roda(); });
  d.addEventListener('click', e => { const c = e.target.closest('[data-w]'); if (c) { $('#cj-w', d).value = c.dataset.w; $('#cj-r', d).value = ''; $('#cj-t', d).value = ''; roda(); } });
  roda();
}
function montaNumeros(d) {
  d.innerHTML = `<div class="linhaform"><label class="campo" style="flex:1 1 200px">Número<input id="nm" inputmode="decimal" value="123456789" autocomplete="off"></label></div><div class="rolar">${['17', '300', '1600', '8000', '45000', '3.14', '1000000000000'].map(n => `<button type="button" class="pilula" data-n="${n}">${Number(n).toLocaleString('pt-BR')}</button>`).join('')}</div><div id="nm-o" aria-live="polite"></div>`;
  const roda = () => {
    const r = readNumber($('#nm', d).value), o = $('#nm-o', d);
    o.innerHTML = !r ? '<p class="erro">Digite só algarismos; vírgula ou ponto para decimais.</p>' : r.err ? `<p class="erro">${esc(r.err)}</p>` : `<p class="saida" lang="ja" data-fala="${esc(r.reading)}">${emPartes(r.reading).split(' ').map(esc).join('<wbr>')}</p><p class="ro">${esc(romaji(emPartes(r.reading)))}</p><p>Em kanji: <span lang="ja" class="big">${esc(r.kanji)}</span></p><p>Misto: <span lang="ja" class="big">${esc(r.mixed)}</span></p>`;
  };
  d.addEventListener('input', roda); d.addEventListener('click', e => { const c = e.target.closest('[data-n]'); if (c) { $('#nm', d).value = c.dataset.n; roda(); } }); roda();
}
const p2 = n => String(n).padStart(2, '0');
function dataJa(d) {
  const y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate(), w = WK[d.getDay()], e = eraOf(d);
  return {txt: `${y}年${m}月${dd}日（${w[0]}）`, html: `<ruby>${y}年<rt>${yearReading(y)}</rt></ruby><wbr><ruby>${m}月<rt>${MONR[m]}</rt></ruby><wbr><ruby>${dd}日<rt>${DAYR[dd]}</rt></ruby><wbr>（<ruby>${w[0]}<rt>${w[1].replace('ようび', '')}</rt></ruby>）`,
    curto: `<ruby>${m}月<rt>${MONR[m]}</rt></ruby><ruby>${dd}日<rt>${DAYR[dd]}</rt></ruby>（<ruby>${w[0]}<rt>${w[1].replace('ようび', '')}</rt></ruby>）`, falaCurta: `${MONR[m]} ${DAYR[dd]}、${w[1]}`, le: `${yearReading(y)} ${MONR[m]} ${DAYR[dd]} ${w[1]}`, pt: w[2], era: e};
}
function montaDatas(d) {
  const a = new Date();
  d.innerHTML = `<div class="linhaform"><label class="campo" style="flex:1 1 150px">Data<input type="date" id="dt" value="${a.getFullYear()}-${p2(a.getMonth() + 1)}-${p2(a.getDate())}"></label><label class="campo" style="flex:1 1 110px">Hora<input type="time" id="hr" value="${p2(a.getHours())}:${p2(a.getMinutes())}"></label></div><div id="dt-o" aria-live="polite"></div>`;
  const roda = () => {
    let h = ''; const v = $('#dt', d).value, t = $('#hr', d).value;
    if (v) { const [y, m, dd] = v.split('-').map(Number), x = dataJa(new Date(y, m - 1, dd)); h += `<p class="saida" style="font-size:27px;line-height:1.9" lang="ja" data-fala="${esc(x.le)}">${x.html}</p><p class="ro">${esc(romaji(x.le))}</p>${x.era ? `<p>Pela era japonesa: <span lang="ja" class="big">${x.era.label}${m}月${dd}日</span> <span class="nota" lang="ja">${esc(x.era.read)}</span></p>` : ''}`; }
    if (t) { const [H, M] = t.split(':').map(Number), ap = H < 12 ? ['午前', 'ごぜん'] : ['午後', 'ごご'], h12 = H % 12, mr = M === 30 ? 'はん' : minuteReading(M), r = `${ap[1]}${HOURR[h12]}じ${mr}`; h += `<p class="saida" style="font-size:27px;line-height:1.9" lang="ja" data-fala="${ap[1]} ${HOURR[h12]}じ ${mr}"><ruby>${ap[0]}<rt>${ap[1]}</rt></ruby><ruby>${h12}時<rt>${HOURR[h12]}じ</rt></ruby>${M === 30 ? '<ruby>半<rt>はん</rt></ruby>' : M ? `<ruby>${M}分<rt>${minuteReading(M)}</rt></ruby>` : ''}</p><p class="ro">${esc(romaji(r))}</p>`; }
    $('#dt-o', d).innerHTML = h;
  };
  d.addEventListener('input', roda); roda();
}

/* ---------- busca geral ---------- */
let IDX = null; const dlgBusca = $('#busca');
async function indexa() {
  if (IDX) return IDX; await tudo(); const o = [];
  ESTACOES.forEach(s => { o.push({g: 'Estações', t: s.t, j: s.k, s: `Estação ${s.c}`, h: s.id, k: norma(s.t + ' ' + s.k + ' ' + s.y), w: 6}); s.h.forEach(h => o.push({g: 'Estações', t: h[1], s: s.t, h: h[0], k: norma(h[1]), w: 4})); });
  ESTACOES.forEach(s => {
    const c = secao(s.id);
    $$('.vi', c).forEach(v => { const x = vocab(v); o.push({g: 'Vocabulário do guia', j: x.w, r: x.r, t: x.m, s: s.t, h: s.id, el: v.id, k: norma([x.w, x.r, romaji(x.r), x.m].join(' ')), w: 3}); });
    $$('.gi', c).forEach(g => o.push({g: 'Gramática', j: semRt($('.gp', g)), t: $('.gm', g).textContent, s: 'Gramática por nível', h: s.id, el: g.id, k: norma([semRt($('.gp', g)), romaji(semRt($('.gp', g))), $('.gm', g).textContent].join(' ')), w: 3}));
    $$('.exs .ex', c).forEach(x => o.push({g: 'Frases', j: semRt($('.ja', x)), t: $('.tr', x) ? $('.tr', x).textContent : '', s: s.t, h: s.id, el: x.id, k: norma([semRt($('.ja', x)), $('.ro', x).textContent, $('.tr', x) ? $('.tr', x).textContent : ''].join(' ')), w: 1}));
    $$('p,li,td', c).forEach(p => { if (p.closest('.ex,.vi,.gi')) return; const t = semRt(p); if (t.length > 25) o.push({g: 'No texto', t: t, s: s.t, h: s.id, txt: t.slice(0, 40), k: norma(t), w: 0}); });
  });
  return IDX = o;
}
function pontua(it, q, ts, min) {
  const tem = ts.filter(t => it.k.includes(t)).length; if (tem < (min || ts.length)) return -99;
  let s = it.w - (ts.length - tem) * 8; if (min) { const c = norma((it.j || '') + ' ' + (it.t || '')); s += 7 * ts.filter(t => c.includes(t)).length - 3; } const j = norma(it.j || ''), t = norma(it.t || ''), r = norma(it.r || ''), ps = t.split(/[;,()/]+/).map(x => x.trim());
  if (j === q || r === q || t === q || romaji(r) === q) s += 14; else if (ps.includes(q)) s += 10; else if (j.startsWith(q) || t.startsWith(q) || r.startsWith(q)) s += 5; else if (new RegExp('(^|[^a-z])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t)) s += 2;
  return s - Math.min(4, t.length / 60);
}
let bT = 0, bN = 0;
async function procura(txt) {
  const q = norma(txt.trim()).replace(/\bforma (te|ta|nai|masu|tai|ba)\b/, (m, x) => 'forma ' + {te: 'て', ta: 'た', nai: 'ない', masu: 'ます', tai: 'たい', ba: 'ば'}[x]), alvo = $('#achados'), n = ++bN;
  if (!q) { alvo.innerHTML = `<p class="nota" style="margin-top:14px">Busque em português, kanji, kana ou rōmaji. Alguns exemplos:</p><div class="pilulas" style="margin-top:10px">${['obrigado', '食べる', 'forma te', 'mizu', 'は × が', 'keigo', 'números'].map(x => `<button type="button" class="pilula" data-q="${x}">${x}</button>`).join('')}</div>`; return; }
  if (!IDX) alvo.innerHTML = '<p class="carregando">Procurando…</p>';
  let ix = []; try { ix = await indexa(); } catch (e) {}
  if (n !== bN) return;
  const roda = (q, ts, min) => { const g = new Map(); ix.forEach(it => { const p = pontua(it, q, ts, min && /^(No texto|Frases)$/.test(it.g) ? ts.length : min); if (p >= (min ? -9 : 0)) { if (!g.has(it.g)) g.set(it.g, []); g.get(it.g).push([p, it]); } }); return [...g].map(([x, l]) => { l.sort((a, b) => b[0] - a[0]); return [x, l, l[0][0]]; }); };
  const pinta = (grupos, nota) => {
    let h = nota || '';
    grupos.sort((a, b) => b[2] - a[2]).forEach(([x, l]) => { h += `<h3>${x}${l.length > 6 ? ` (${nfmt(l.length)})` : ''}</h3><ul>` + l.slice(0, x === 'No texto' ? 4 : 6).map(([, it]) => `<li><a href="${it.dic ? '#dicionario' : '#' + it.h}"${it.el ? ` data-el="${it.el}"` : ''}${it.dic ? ` data-dic="${esc(it.dic)}"` : ''}${it.txt ? ` data-txt="${esc(it.txt)}"` : ''}><b>${it.j ? `<span lang="ja">${it.r ? rubi(it.j, it.r) : esc(it.j)}</span>` : ''}${esc(it.t.length > 150 ? it.t.slice(0, 150) + '…' : it.t)}</b><small>${esc(it.s)}</small></a></li>`).join('') + '</ul>'; });
    alvo.innerHTML = h; prontos(alvo);
  };
  const ts = q.split(/\s+/), g = roda(q, ts); if (g.length) pinta(g.slice());
  const noDic = async (q, ts) => { try { return await buscaDic(q, ts); } catch (e) { return []; } }, quantos = l => l.reduce((t, x) => t + x[1].length, 0);
  const dic = await noDic(q, ts); if (n !== bN) return; const tudoG = g.concat(dic); if (dic.length) pinta(tudoG.slice());
  if (quantos(tudoG) > 3 || (tudoG.length && ts.length < 2)) return;
  /* pouco ou nada com a frase inteira: tira as palavras de ligação; se ainda faltar, aceita metade dos termos */
  const vistos = new Set(tudoG.flatMap(x => x[1].map(y => y[1].h + y[1].t))), novos = l => l.map(([x, y]) => { const z = y.filter(k => !vistos.has(k[1].h + k[1].t)); return [x, z, z.length ? z[0][0] : 0]; }).filter(x => x[1].length);
  const junto = (l, nota) => { if (!tudoG.length) { pinta(l, `<p class="nota" style="margin-top:14px">${nota}</p>`); return; } const antes = alvo.innerHTML; pinta(l, '<p class="nota" style="margin-top:26px">Também pode ajudar:</p>'); alvo.innerHTML = antes + alvo.innerHTML; prontos(alvo); };
  const t2 = ts.map(t => t.replace(/[?!.,:]/g, '')).filter(t => t && !LIGA.has(t)).map(t => /^[a-z]{5,}s$/.test(t) ? t.slice(0, -1) : t), q2 = t2.join(' ');
  if (t2.length && q2 !== q) { const l = novos(roda(q2, t2)).concat(!dic.length && t2.some(t => t.length > 1) ? await noDic(q2, t2) : []); if (n !== bN) return; if (l.length) { junto(l, `Resultados para “${esc(q2)}”.`); return; } }
  if (t2.length > 1 || (t2[0] || '').length > 5) { const raiz = t2.map(t => /^[a-z]{6,}$/.test(t) ? t.slice(0, Math.max(4, t.length - 2)) : t), l = novos(roda(q2, raiz, Math.ceil(t2.length / 2))); if (l.length) { junto(l, 'Nada com todos os termos. Estes são os mais próximos.'); return; } }
  if (tudoG.length) return;
  alvo.innerHTML = '<p class="nota" style="margin-top:16px">Nada encontrado. Tente outra grafia: “taberu”, “たべる” ou “comer”.</p>';
}
const LIGA = new Set('como de da do das dos a o as os e em no na nos nas para pra por com que qual quais se um uma eu voce ser dizer diz digo falar fala significa significado quer entre diferenca uso usar usa quando onde japones japonesa em portugues quero queria aprender estudar saber ver sobre me ensina explica explicar mostrar'.split(' '));
function abreBusca(q) { dlgBusca.showModal ? dlgBusca.showModal() : dlgBusca.setAttribute('open', ''); const i = $('#q'); if (q != null) i.value = q; i.focus(); i.select(); procura(i.value); }
$('#ab-buscar').addEventListener('click', () => abreBusca());
$('#q').addEventListener('input', e => { clearTimeout(bT); bT = setTimeout(() => procura(e.target.value), 140); });
$('#achados').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'); if (q) { $('#q').value = q.dataset.q; procura(q.dataset.q); return; }
  const a = e.target.closest('a'); if (!a) return;
  if (a.dataset.dic) { e.preventDefault(); fichaDic(a.dataset.dic); return; }
  fecha(dlgBusca);
  if (a.dataset.el || a.dataset.txt) { e.preventDefault(); const id = a.hash.slice(1); rolarPara = a.dataset.el; if (location.hash === a.hash) rota(); else location.hash = a.hash;
    if (a.dataset.txt) setTimeout(() => { const p = $$('#v-estacao :is(p,li,td)').find(x => semRt(x).startsWith(a.dataset.txt)); if (p) mostra(p, true); }, 350); }
  else if (location.hash === a.hash) rota();
});
addEventListener('keydown', e => { if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !dlgBusca.open) { e.preventDefault(); abreBusca(); } });

/* ---------- exibição ---------- */
let maisAjustes = null; /* a versão instalável acrescenta cópia do progresso, uso sem internet e professor */
const nomeVoz = v => v.name.replace(/\s*\((Japanese|Japonês|日本語)[^]*$/i, '').replace(/^(Google|Microsoft) /, '') + (notaVoz(v) ? '' : ' (robótica)');
const notaDaVoz = () => !temVoz() ? 'Este aparelho não oferece leitura em voz alta.' : vozDoGuia() ? 'Esta voz vem dentro do guia e não depende das vozes do aparelho.' : prefs.fala === 'claude' && tts ? 'Quem lê é a voz do Claude.' : vozJa ? 'Quem lê é a voz japonesa do aparelho.' : 'Quem lê é a voz do navegador.';
function abreAjustes(alvo) {
  if (sintese) achaVoz();
  const l = (k, t, s) => `<label class="interruptor"><span>${t}<small>${s}</small></span><input type="checkbox" data-pref="${k}"${prefs[k] ? ' checked' : ''}></label>`;
  abreFolha(maisAjustes ? 'Ajustes' : 'Exibição e voz', l('furi', 'Furigana', 'leitura em cima dos kanji; desligado, toque no kanji para ver') + l('ro', 'Rōmaji', 'desligue assim que souber o kana') + l('tr', 'Tradução', 'desligada, fica coberta até você tocar') +
    `<h3 style="margin:20px 0 8px">Velocidade da voz</h3><div class="pilulas">${[[.65, 'Lenta'], [.9, 'Normal'], [1.1, 'Rápida']].map(([v, t]) => `<button type="button" class="pilula" data-vel="${v}" aria-pressed="${prefs.vel === v}">${t}</button>`).join('')}</div>
    ${temVoz() ? `<label class="campo" style="margin-top:14px">Voz<select id="aj-voz">${[...(TEM_MOTOR ? VOZES_GUIA.map(v => [v[0], v[2]]) : [['', 'Automática']]), ...vozes.map(v => [v.voiceURI, `${nomeVoz(v)}, do aparelho`]), ...(tts ? [['claude', 'Voz do Claude']] : [])].map(([v, t]) => `<option value="${esc(v)}"${v === (prefs.fala || '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <div class="pilulas" style="margin-top:12px"><button type="button" class="bt fino" id="aj-teste">Testar o som</button></div>` : ''}
    <p class="nota" id="aj-som" style="margin-top:10px" aria-live="polite">${notaDaVoz()}</p>
    ${maisAjustes ? maisAjustes() : `<p class="nota" style="margin-top:14px">${nuvem.situacao === 'conta' ? 'Seu progresso fica salvo na sua conta e aparece em todos os seus aparelhos.' : 'Seu progresso está salvo só neste aparelho.'}</p>`}`);
  const x = alvo && $(alvo); if (x) x.scrollIntoView({block: 'start'});
}
$('#ab-exibir').addEventListener('click', () => abreAjustes());
document.addEventListener('change', e => {
  const p = e.target.dataset && e.target.dataset.pref; if (p) { prefs[p] = e.target.checked; aplicaPrefs(); }
  if (e.target.id === 'aj-voz') { prefs.fala = e.target.value; aplicaPrefs(); achaVoz(); $('#aj-som').textContent = notaDaVoz(); fala('こんにちは。日本語を勉強しましょう。'); }
});
document.addEventListener('click', e => { if (e.target.closest('#aj-teste')) { testaSom(); return; } const b = e.target.closest('[data-vel]'); if (b) { prefs.vel = +b.dataset.vel; aplicaPrefs(); $$('[data-vel]').forEach(x => x.setAttribute('aria-pressed', x === b)); fala('こんにちは。日本語を勉強しましょう。'); } });

/* ---------- rotas ---------- */
const VISTAS = ['inicio', 'estacao', 'praticar', 'ler', 'dicionario'];
const POS = {}; let vista = 'inicio', hashAntes = '';
function troca(v, aba) {
  if (vista !== v) POS[vista] = scrollY;
  VISTAS.forEach(x => { $('#v-' + x).hidden = x !== v; }); $('.rodape').hidden = v === 'praticar' || v === 'dicionario';
  $$('[data-aba]').forEach(a => { const on = a.dataset.aba === (aba || v); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const mudou = vista !== v; vista = v; return mudou;
}
function estacaoDe(h) { if (EST.has(h)) return h; if (h === 'datas-tool') return 'numeros'; let m = ''; for (const k of EST.keys()) if (h.startsWith(k + '-') && k.length > m.length) m = k; return m; }
const VELHOS = {'kanji-explorer': 'dicionario-kanji', 'jlpt-words': 'dicionario-palavras', conjugador: 'verbos-conjugador', 'kana-quiz': 'hiragana-pratique-quiz-de-kana'};
function rota() {
  let h = decodeURIComponent(location.hash.slice(1)) || 'inicio'; h = VELHOS[h] || h;
  if (dlgBusca.open) fecha(dlgBusca); if (folha.open) fecha(folha);
  const antes = hashAntes; hashAntes = h; document.title = 'Guia Completo de Japonês';
  const e = estacaoDe(h);
  if (e) { troca('estacao', 'inicio'); abreEstacao(e, h === e ? null : h); return; }
  if (/^praticar/.test(h)) { troca('praticar'); abrePraticar(h); return; }
  if (/^(ler|nivel)/.test(h)) { troca('ler', h.startsWith('nivel') ? 'inicio' : 'ler'); abreLer(h); return; }
  if (/^dicionario/.test(h)) { const m = troca('dicionario'); abreDic(h, m); return; }
  const m = troca('inicio'); pintaInicio();
  const el = h !== 'inicio' && document.getElementById(h);
  if (el) mostra(el); else if (m && EST.has(estacaoDe(antes))) scrollTo(0, POS.inicio || 0); else scrollTo(0, 0);
}
addEventListener('hashchange', rota);
document.addEventListener('click', e => { if (e.target.closest('[data-rota]')) { rota(); return; } const a = e.target.closest('a[href^="#"]'); if (a && a.hash && a.hash === location.hash && !a.closest('#achados')) { e.preventDefault(); rota(); } });
