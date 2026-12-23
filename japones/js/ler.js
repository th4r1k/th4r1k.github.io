'use strict';
/* Ler: textos graduados com tradução por frase, e a página de cada nível do JLPT. */
let TEXTOS = null;
const textos = async () => TEXTOS || (TEXTOS = (await busca('data/textos.json')).map(t => { t.v.forEach(([w, r, m]) => { const id = 'w:' + w + '|' + r; if (!VOCAB.has(id)) VOCAB.set(id, {w, r, m, n: ''}); }); return t; }));
const itemTexto = t => { const l = estado.le('lido:' + t.id, 0); return `<li><a href="#ler-${t.id}" data-l="C"><span class="nv">N${t.n}</span><span><b lang="ja">${marca(t.t)}</b><span>${esc(t.p)}, ${t.tipo}</span></span><em lang="ja">${l ? '済' : ''}</em></a></li>`; };
async function abreLer(h) {
  const v = $('#v-ler'); v.dataset.l = 'C';
  if (h.startsWith('nivel')) { abreNivel(+h.slice(6) || 5); return; }
  v.innerHTML = '<div class="carregando">Abrindo…</div>'; scrollTo(0, 0);
  let T; try { T = await textos(); } catch (e) { v.innerHTML = '<div class="carregando"><p>Não consegui carregar os textos. Confira a conexão.</p><button type="button" class="bt" data-rota>Tentar de novo</button></div>'; return; }
  if (!hashAntes.startsWith('ler')) return;
  const t = T.find(x => x.id === +h.slice(4)); if (t) { abreTexto(t); return; }
  v.innerHTML = `<div class="meio"><h1 class="t" style="font:700 clamp(28px,6vw,38px)/1.1 var(--f);margin:28px 0 6px">Ler</h1><p style="color:var(--cinza);max-width:62ch">Textos curtos escritos para este guia, do mais fácil ao mais difícil. Toque numa frase para ouvir e ver a tradução; o furigana liga e desliga ali mesmo.</p>
    ${[5, 4, 3, 2, 1].map(n => `<ul class="textos">${T.filter(x => x.n === n).map(itemTexto).join('')}</ul>`).join('')}
    <h2>Quando acabar</h2><p style="color:var(--tinta);margin-top:8px">Continue com o japonês de verdade: os leitores graduados gratuitos de <a href="https://tadoku.org/japanese/" target="_blank" rel="noopener">tadoku.org</a> e as notícias fáceis do <a href="https://news.web.nhk/news/easy/" target="_blank" rel="noopener">NHK やさしいことばニュース</a>. A lista completa está em <a href="#recursos">Livros, apps, sites e canais</a>.</p></div>`;
  prontos(v);
}
let tocando = 0;
function abreTexto(t) {
  const v = $('#v-ler'), T = TEXTOS, i = T.indexOf(t); tocando++;
  v.innerHTML = `<article class="meio" id="lt" style="max-width:720px"><p style="margin:18px 0 10px"><a class="pilula" href="#ler" style="display:inline-flex;align-items:center;text-decoration:none">Todos os textos</a></p>
    <span class="nota">N${t.n}, ${t.tipo}</span><h1 lang="ja" style="font:900 clamp(30px,8vw,44px)/1.55 var(--f-placa)">${marca(t.t)}</h1><p style="font-size:19px;color:var(--cinza)">${esc(t.p)}</p>
    <div class="fixo"><button type="button" class="pilula semvoz-some" id="lt-t">Ouvir tudo</button><button type="button" class="pilula" id="lt-f" aria-pressed="${prefs.furi}">Furigana</button><button type="button" class="pilula" id="lt-p" aria-pressed="false">Tradução</button></div>
    ${t.f.map(([j, p, q], k) => `<div class="frase" data-k="${k}">${q ? `<span class="quem" lang="ja">${marca(q)}</span>` : ''}<p class="ja">${marca(j)}</p><p class="tr">${esc(p)}</p></div>`).join('')}
    <h2>Palavras do texto</h2><ul class="lp">${t.v.map(([w, r, m]) => `<li data-fala="${esc(r)}"><b lang="ja">${rubi(w, r)}</b><span>${esc(m)}</span></li>`).join('')}</ul><p><button type="button" class="bt" id="lt-v">Pôr as ${t.v.length} na revisão</button></p>
    <h2>Você entendeu?</h2>${t.q.map(([p, o], k) => `<div data-q="${k}" style="margin:16px 0 22px"><p style="font-weight:650;font-size:18.5px;color:var(--tinta)">${marca(p)}</p><div class="ops">${o.map((x, z) => `<button type="button" data-z="${z}"${/^[ぁ-ヶ一-鿿]/.test(x) ? ' lang="ja"' : ''}>${esc(x)}</button>`).join('')}</div></div>`).join('')}
    ${T[i + 1] ? `<a class="proxima" data-l="C" href="#ler-${T[i + 1].id}"><small>Próximo texto, N${T[i + 1].n}</small><b lang="ja">${marca(T[i + 1].t)}</b><span>${esc(T[i + 1].p)}</span></a>` : ''}</article>`;
  prontos(v); scrollTo(0, 0); t.r = {};
}
$('#v-ler').addEventListener('click', async e => {
  const a = $('#lt'); if (!a) return; const x = e.target, t = TEXTOS.find(y => '#ler-' + y.id === location.hash); if (!t) return;
  const f = x.closest('.frase'); if (f) { if (x.closest('ruby') && document.body.classList.contains('semfuri')) return; const ab = f.classList.toggle('aberta'); if (ab) { tocando++; $$('.frase.tocando').forEach(z => z.classList.remove('tocando')); fala(marcaTexto(t.f[f.dataset.k][0])); } return; }
  if (x.id === 'lt-f') { prefs.furi = !prefs.furi; aplicaPrefs(); x.setAttribute('aria-pressed', prefs.furi); }
  if (x.id === 'lt-p') { const on = x.getAttribute('aria-pressed') !== 'true'; x.setAttribute('aria-pressed', on); $$('.frase').forEach(z => z.classList.toggle('aberta', on)); }
  if (x.id === 'lt-t') {
    const n = ++tocando; if (x.dataset.on) { delete x.dataset.on; x.textContent = 'Ouvir tudo'; calaVoz(); $$('.frase.tocando').forEach(z => z.classList.remove('tocando')); return; }
    x.dataset.on = 1; x.textContent = 'Parar';
    for (const z of $$('.frase')) { if (n !== tocando || !z.isConnected) break; $$('.frase.tocando').forEach(y => y.classList.remove('tocando')); z.classList.add('tocando'); z.scrollIntoView({block: 'nearest', behavior: calmo ? 'auto' : 'smooth'}); if (await fala(marcaTexto(t.f[z.dataset.k][0])) === 'parou') break; await new Promise(r => setTimeout(r, 260)); }
    if (x.isConnected) { delete x.dataset.on; x.textContent = 'Ouvir tudo'; } if (n === tocando) $$('.frase.tocando').forEach(z => z.classList.remove('tocando'));
  }
  if (x.id === 'lt-v') { t.v.forEach(([w, r]) => estado.poe('meu:w:' + w + '|' + r, 1)); x.disabled = true; x.textContent = 'Guardadas em “Meus itens”'; atualizaDevidos(); }
  const o = x.closest('[data-q] [data-z]'); if (o) { const d = o.closest('[data-q]'), k = +d.dataset.q, c = t.q[k][2]; if (t.r[k] != null) return; t.r[k] = +o.dataset.z === c; $$('button', d).forEach(b => { b.disabled = true; if (+b.dataset.z === c) b.classList.add('bom'); else if (b === o) b.classList.add('mau'); });
    if (Object.keys(t.r).length === t.q.length) { const n = Object.values(t.r).filter(Boolean).length; estado.poe('lido:' + t.id, 1); presenca(5); avisa(n === t.q.length ? 'Entendeu tudo. Texto carimbado: 済' : `${n} de ${t.q.length}. Releia as frases marcadas.`); } }
});

/* ---------- página do nível ---------- */
const NIVEL = {
  5: ['Iniciante', '入門', 'Frases e expressões básicas, conversas lentas do cotidiano.', '325 a 600 horas', 80, 'hiragana katakana pronuncia estrutura copula particulas demonstrativos numeros adjetivos verbos forma-te expressoes tematico kanji'],
  4: ['Básico', '初級', 'Textos simples do dia a dia e conversas lentas.', '575 a 1.000 horas', 90, 'dar-receber modalidade condicionais oracoes voz palavras-base pronomes tratamento'],
  3: ['Intermediário', '中級', 'Textos e conversas do cotidiano em velocidade quase natural.', '950 a 1.700 horas', 95, 'keigo casual onomatopeias emprestimos calendario convencoes'],
  2: ['Avançado', '中上級', 'Jornais, artigos e conversas naturais em muitos contextos.', '1.600 a 2.800 horas', 90, 'idiomas etiqueta keigo metodo'],
  1: ['Proficiente', '上級', 'Textos abstratos e complexos, editoriais, palestras e debates.', '3.000 a 4.800 horas', 100, 'idiomas girias recursos exames']};
async function abreNivel(n) {
  const v = $('#v-ler'), d = NIVEL[n]; if (!d) { location.hash = '#inicio'; return; } v.dataset.l = 'F'; v.innerHTML = '<div class="carregando">Abrindo…</div>'; scrollTo(0, 0);
  const T = await textos().catch(() => []), firmes = l => l.filter(id => { const s = estado.srs(id); return s && s[0] >= 21; }).length, vistos = l => l.filter(id => estado.srs(id)).length;
  const g = []; for (const [k, t, h] of [['p:' + n, 'Palavras', '#dicionario-palavras-n' + n], ['j:' + n, 'Kanji', '#dicionario-kanji-n' + n], ['g:' + n, 'Gramática', '#jlpt-gramatica-n' + n]]) { if (n === 1 && k[0] === 'p') continue; const l = await idsDe(k).catch(() => []); g.push([k, t, h, l.length, vistos(l), firmes(l)]); }
  if (hashAntes !== 'nivel-' + n) return;
  v.innerHTML = `<div class="est-topo" style="padding-bottom:18px"><div class="placa"><div class="pl-corpo"><span class="pl-cod">JLPT<b>N${n}</b></span><div class="pl-meio"><p class="pl-kana">nível</p><h1 class="pl-kj" lang="ja">${d[1]}</h1><p class="pl-pt">${d[0]}</p></div></div><div class="pl-faixa"></div><nav class="pl-viz" aria-label="Níveis vizinhos">${NIVEL[n + 1] ? `<a href="#nivel-${n + 1}"><b>N${n + 1}</b><span>${NIVEL[n + 1][0]}</span></a>` : ''}${NIVEL[n - 1] ? `<a href="#nivel-${n - 1}"><b>N${n - 1}</b><span>${NIVEL[n - 1][0]}</span></a>` : ''}</nav></div></div>
    <div class="meio"><p style="font-size:18.5px;margin-top:22px">${d[2]} Em média, ${d[3]} de estudo acumulado. Para passar: ${d[4]} de 180 pontos e o mínimo em cada seção.</p>
    <h2>Seu avanço</h2>${g.map(([k, t, h, tot, vi, fi]) => `<div style="padding:14px 0;border-bottom:1px solid var(--regua)"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><a href="${h}" style="font-weight:700;font-size:19px;min-height:44px;display:inline-flex;align-items:center">${t}</a><button type="button" class="pilula" data-deck="${k}" aria-pressed="${!!ativo(k)}">${ativo(k) ? 'Na revisão' : 'Pôr na revisão'}</button></div><div class="barra" style="margin:10px 0 5px"><i style="width:${tot ? 100 * vi / tot : 0}%"></i></div><p class="nota">${nfmt(vi)} de ${nfmt(tot)} já vistos, ${nfmt(fi)} firmes na memória</p></div>`).join('')}
    <h2>Meça-se</h2><p style="margin:8px 0 0"><button type="button" class="bt cor" data-sim="${n}">${n === 1 ? 'Treinar com o simulado do N2' : 'Fazer o simulado do N' + n}</button></p>
    <h2>Estações para este nível</h2><ul class="textos">${d[5].split(' ').map(id => EST.get(id)).map(s => `<li><a href="#${s.id}" data-l="${s.l}"><span class="nv" style="font-size:19px">${s.c}</span><span><b lang="ja">${esc(s.k)}</b><span>${esc(s.t)}</span></span><em lang="ja">${temCarimbo(s.id) ? '済' : ''}</em></a></li>`).join('')}</ul>
    <h2>Textos</h2><ul class="textos">${T.filter(t => t.n === n).map(itemTexto).join('')}</ul></div>`;
  prontos(v);
}
$('#v-ler').addEventListener('click', e => { const b = e.target.closest('[data-sim]'); if (b) { estado.poe('cfg:simulado', {nivel: Math.max(2, +b.dataset.sim)}); location.hash = '#praticar-simulado'; } });
