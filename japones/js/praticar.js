'use strict';
/* Praticar: baralhos, repetição espaçada (FSRS) e a sessão de revisão. */

/* ---------- FSRS 4.5: estabilidade em dias e dificuldade de 1 a 10 ---------- */
const FW = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const dia = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - 4 * 36e5) / 864e5); /* o dia vira às 4 h */
const D0 = g => Math.min(10, Math.max(1, FW[4] - (g - 3) * FW[5]));
function agenda(c, g, hj = dia()) { /* c = [S, D, vence, último, vezes, lapsos, hora] */
  let S, D, lap = c ? c[5] : 0;
  if (!c) { S = FW[g - 1]; D = D0(g); }
  else {
    const t = Math.max(0, hj - c[3]), R = Math.pow(1 + 19 / 81 * t / c[0], -0.5);
    D = Math.min(10, Math.max(1, FW[7] * D0(3) + (1 - FW[7]) * (c[1] - FW[6] * (g - 3))));
    if (g === 1) { S = Math.min(c[0], FW[11] * Math.pow(c[1], -FW[12]) * (Math.pow(c[0] + 1, FW[13]) - 1) * Math.exp(FW[14] * (1 - R))); lap++; }
    else S = c[0] * (Math.exp(FW[8]) * (11 - c[1]) * Math.pow(c[0], -FW[9]) * (Math.exp(FW[10] * (1 - R)) - 1) * (g === 2 ? FW[15] : 1) * (g === 4 ? FW[16] : 1) + 1);
  }
  S = Math.max(.1, Math.min(3650, S));
  const iv = g === 1 ? 0 : Math.max(1, Math.round(S));
  return [+S.toFixed(3), +D.toFixed(3), hj + iv, hj, (c ? c[4] : 0) + 1, lap, Date.now()];
}
const intervalo = n => n <= 0 ? 'já' : n < 30 ? plural(n, 'dia', 'dias') : n < 365 ? plural(Math.round(n / 30), 'mês', 'meses') : (n / 365).toFixed(1).replace('.', ',').replace(',0', '') + (n < 547 ? ' ano' : ' anos');

/* ---------- baralhos ---------- */
const semVazio = s => [...s].filter(x => x.trim());
const KANA_H = [...KB, ...KD].flatMap(x => semVazio(x[1])).concat([...KY].flatMap(k => ['ゃ', 'ゅ', 'ょ'].map(y => k + y)));
const FIXOS = [
  ['kana:h', 'Hiragana', '46 sinais, ゛゜ e combinações', 'E'], ['kana:k', 'Katakana', 'os mesmos sons, para palavras estrangeiras', 'E'],
  ...[5, 4, 3, 2].map(n => ['p:' + n, 'Palavras N' + n, {5: '714 palavras', 4: '663 palavras', 3: '2.051 palavras', 2: '1.738 palavras'}[n], 'V']),
  ...[5, 4, 3, 2, 1].map(n => ['j:' + n, 'Kanji N' + n, {5: '79 kanji', 4: '166 kanji', 3: '367 kanji', 2: '367 kanji', 1: '985 kanji'}[n], 'E']),
  ...[5, 4, 3, 2, 1].map(n => ['g:' + n, 'Gramática N' + n, 'padrão, sentido e exemplo', 'G'])];
const ativo = k => !!estado.le('deck:' + k, 0);
const ativos = () => { const f = FIXOS.map(x => x[0]).filter(ativo), t = estado.chaves('deck:tema:').map(k => k.slice(5)); return [...f, ...t, ...(estado.chaves('meu:').length ? ['meus'] : [])]; };
let temasC = null;
function temas() { if (!temasC) { temasC = new Map(); ESTACOES.forEach(s => { if (s.n.vi) blocos(s.id).forEach(b => temasC.set(b.chave, b)); }); } return temasC; }
const VOCAB = new Map();
const idVocab = v => { const id = 'w:' + v.w + '|' + v.r; if (!VOCAB.has(id)) VOCAB.set(id, v); return id; };
async function idsDe(k) {
  if (k === 'meus') return estado.chaves('meu:').map(x => x.slice(4));
  const [a, b] = k.split(':');
  if (a === 'kana') return KANA_H.map(x => 'k:' + (b === 'k' ? h2k(x) : x));
  if (a === 'p') { /* primeiro as palavras que o guia ensina; depois o resto, em ordem embaralhada mas fixa */
    const l = (await palavras()).filter(p => p.n === +b), g = new Map(); await tudo(); ['palavras-base', 'expressoes', 'demonstrativos', 'numeros', 'tematico'].forEach(s => $$('.vi', secao(s)).forEach((v, i) => { const w = semRt($('.w', v)); if (!g.has(w)) g.set(w, i); }));
    const h = p => { let x = 7; for (const c of p.id) x = (x * 33 + c.codePointAt(0)) % 99991; return x; };
    return l.map(p => [g.has(p.w) ? g.get(p.w) : 1e3 + h(p), p.id]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  }
  if (a === 'j') return (await kanjis()).filter(x => x.n === +b).map(x => 'j:' + x.k);
  await tudo();
  if (a === 'g') return gramatica().filter(x => x.n === +b).map(x => `g:${x.n}:${x.p}`);
  const t = temas().get(k); return t ? t.itens.map(idVocab) : [];
}
async function cartao(id) {
  const t = id[0];
  if (t === 'k') { const k = id.slice(2), x = KINFO[k] || {}; return {tipo: /[ァ-ヶ]/.test(k) ? 'Katakana' : 'Hiragana', f: `<span class="g um" lang="ja"${k.length > 1 ? ' style="font-size:110px"' : ''}>${k}</span>`, v: `<span class="g um" lang="ja" style="font-size:86px">${k}</span><p class="sig">${rk(k)}</p>${x.w ? `<p><span lang="ja">${esc(x.w)}</span> <span class="nota">${esc(romaji(x.w))}</span>, ${esc(x.m)}</p>` : ''}`, fala: k, l: 'E', r: rk(k)}; }
  if (t === 'j') { await kanjis(); const k = KMAPA.get(id.slice(2)); if (!k) return null; const ps = (await palavras()).filter(p => p.w.includes(k.k)).slice(0, 3);
    return {tipo: 'Kanji', f: `<span class="g um" lang="ja">${k.k}</span>`, v: `<span class="g um" lang="ja" style="font-size:86px">${k.k}</span><p class="sig">${esc(k.m.slice(0, 4).join(', '))}</p><p lang="ja">${esc([...k.on.slice(0, 3), ...k.kun.slice(0, 3)].join('、'))}</p>${ps.map(p => `<p><span lang="ja" style="font-size:20px">${rubi(p.w, p.r)}</span> ${esc(p.m)}</p>`).join('')}`, fala: ps[0] ? ps[0].r : (k.kun[0] || k.on[0] || k.k).replace(/[()\-]/g, ''), w: ps[0] ? ps[0].w : k.k, l: 'E', r: k.m[0]}; }
  if (t === 'g') { await tudo(); const g = gramatica().find(x => `g:${x.n}:${x.p}` === id); if (!g) return null;
    return {tipo: `Gramática N${g.n}`, f: `<span class="g fr" lang="ja" style="font-size:30px;font-weight:700">${g.ph}</span>${g.ja ? `<p class="g fr ja semrub">${g.ja}</p>` : ''}`, v: `<span class="g fr" lang="ja" style="font-size:28px;font-weight:700">${g.ph}</span><p class="sig">${esc(g.m)}</p>${g.ja ? `<p class="g fr ja" style="font-size:22px">${g.ja}</p><p>${esc(g.tr)}</p>` : ''}`, fala: g.ja ? semRt(Object.assign(document.createElement('p'), {innerHTML: g.ja})) : g.p, l: 'G', r: g.m}; }
  await palavras(); let p = PMAPA.get(id) || VOCAB.get(id);
  if (!p) { await tudo(); temas().forEach(b => b.itens.forEach(idVocab)); p = VOCAB.get(id); }
  if (!p) return null;
  return {tipo: p.n && +p.n ? 'Palavra N' + p.n : 'Palavra', f: `<span class="g" lang="ja">${esc(p.w)}</span>`, v: `<span class="g" lang="ja">${rubi(p.w, p.r)}</span><p class="ro">${esc(romaji(p.r))}</p><p class="sig">${esc(p.m)}</p>${typeof p.n === 'string' && p.n ? `<p class="nota">${esc(p.n)}</p>` : ''}`, fala: p.r, w: p.w, l: 'V', r: p.m};
}

/* ---------- fila do dia ---------- */
const novosDia = () => estado.le('cfg:novos', 10);
const feitosHoje = () => { const v = estado.le('novosHoje', [0, 0]); return v[0] === dia() ? v[1] : 0; };
async function fila() {
  const hj = dia(), dev = [], novos = [], vis = new Set(), listas = [];
  for (const k of ativos()) { let l = []; try { l = await idsDe(k); } catch (e) {} listas.push(l.filter(id => { if (vis.has(id)) return false; vis.add(id); const s = estado.srs(id); if (s) { if (s[2] <= hj) dev.push([s[2], id]); return false; } return true; })); }
  const cabe = Math.max(0, novosDia() - feitosHoje());
  for (let i = 0; novos.length < cabe && listas.some(l => i < l.length); i++) for (const l of listas) if (i < l.length && novos.length < cabe) novos.push(l[i]);
  dev.sort((a, b) => a[0] - b[0]);
  return {dev: dev.map(x => x[1]), novos};
}
let dvT = 0;
function atualizaDevidos() {
  clearTimeout(dvT); dvT = setTimeout(async () => {
    const hj = dia(); let n = 0; const at = ativos(); if (at.length) { const f = await fila().catch(() => null); if (f) n = f.dev.length; }
    $$('[data-devidos]').forEach(e => { e.hidden = !n; e.textContent = n > 99 ? '99+' : n; });
    if (vista === 'praticar' && $('#pr-n')) pintaNumeros(); if (vista === 'inicio') pintaPainel();
  }, 60);
}
function presenca(n = 0) { const k = 'dia:' + dia(); estado.poe(k, estado.le(k, 0) + n || 1); }
function sequencia() { let d = dia(), n = 0; if (!estado.le('dia:' + d, 0)) d--; while (estado.le('dia:' + d, 0)) { n++; d--; } return n; }

/* ---------- vista ---------- */
const TREINOS_MENU = [
  ['kana', 'か', 'Kana', 'reconhecer cada sinal num segundo', 'E'], ['escrita', '書', 'Escrever à mão', 'com o dedo; confere cada traço', 'E'], ['kanji', '読', 'Ler kanji', 'escolha a leitura certa', 'E'],
  ['significado', '語', 'Significado', 'palavra e tradução', 'V'], ['escuta', '聴', 'Escuta', 'ouça e entenda', 'V'], ['particulas', '助', 'Partículas', 'complete a frase', 'G'],
  ['conjugacao', '活', 'Conjugação', 'verbos e adjetivos', 'G'], ['frases', '文', 'Montar frases', 'ponha as palavras em ordem', 'G'], ['numeros', '数', 'Números', 'horas, dias e contadores', 'G'],
  ['simulado', '試', 'Simulado JLPT', '20 questões do seu nível', 'R'], ['professor', '師', 'Professor Claude', 'corrige e conversa', 'C']];
function abrePraticar(h) {
  const m = h.slice(9); /* praticar-xxx */
  if (m === 'revisao') { revisao(); return; }
  if (m === 'professor') { abreProfessor(); return; }
  if (m === 'escrita') { abreEscrita(); return; }
  if (m && TREINOS[m]) { treino(m); return; }
  hub();
}
function hub() {
  const v = $('#v-praticar'), at = ativos(), nunca = !at.length;
  v.dataset.l = 'F';
  v.innerHTML = `<div class="pr-topo"><div><h1>${nunca ? 'Por onde você quer começar?' : 'Revisão do dia'}</h1>${nunca ? `<p class="nota" style="margin:10px 0 16px;font-size:16.5px">Escolha o ponto de partida e o guia monta a sua revisão: cada cartão volta pouco antes de você esquecer.</p><div class="pilulas">${[['Do zero', 'kana:h kana:k'], ['Já leio kana', 'p:5 j:5 g:5'], ['N4', 'p:4 j:4 g:4'], ['N3', 'p:3 j:3 g:3'], ['N2', 'p:2 j:2 g:2'], ['N1', 'j:1 g:1']].map(([t, d]) => `<button type="button" class="pilula" data-comeca="${d}" style="background:#fff;color:#111;min-height:50px;font-size:17px">${t}</button>`).join('')}</div>`
    : `<div class="pr-num" id="pr-n"><div><b>–</b>para rever</div><div><b>–</b><span>novos</span></div><div><b>${sequencia()}</b><span>${sequencia() === 1 ? 'dia seguido' : 'dias seguidos'}</span></div></div><a class="bt cor" id="pr-ir" href="#praticar-revisao">Começar a revisão</a><p class="nota" id="pr-m"></p>`}</div></div>
    <div class="meio"><h2>Treinos rápidos</h2><p>Dez perguntas por rodada. O que você errar pode ir para a revisão.</p><div class="treinos">${TREINOS_MENU.map(([k, i, t, d, l]) => `<a href="#praticar-${k}" data-l="${l}"${k === 'professor' ? ' id="ir-professor"' : ''}><i lang="ja">${i}</i><b>${t}</b><span>${d}</span></a>`).join('')}</div>
    <h2>O que entra na revisão</h2><p>Ligue só o que está estudando agora. Os temas de vocabulário entram pelas próprias estações.</p><div class="decks" id="pr-d"></div>
    <h2>Cartões novos por dia</h2><p>Cada cartão novo gera cerca de dez revisões nas semanas seguintes.</p><div class="passo" style="margin-top:12px"><button type="button" class="bt" data-novos="-5" aria-label="Menos cinco">−</button><output id="pr-q">${novosDia()}</output><button type="button" class="bt" data-novos="5" aria-label="Mais cinco">+</button></div>
    <h2>Presença</h2><p>Como o cartão de carimbos do rádio-ginástica das férias escolares japonesas: um carimbo por dia de estudo.</p><div class="presenca" id="pr-p" aria-hidden="true"></div></div>`;
  scrollTo(0, 0); pintaDecks(); pintaPresenca(); if (!nunca) pintaNumeros();
  if (!FORA) claude.use('sample').then(s => { const a = $('#ir-professor'); if (a) a.hidden = !s; }).catch(() => {});
  if (!temVoz()) { const a = $('.treinos a[href="#praticar-escuta"]'); if (a) a.hidden = true; }
}
async function pintaNumeros() {
  const f = await fila().catch(() => ({dev: [], novos: []})), b = $$('#pr-n b'); if (!b.length) return;
  b[0].textContent = nfmt(f.dev.length); b[1].textContent = f.novos.length; b[2].textContent = sequencia();
  const s = $$('#pr-n span'); s[0].textContent = f.novos.length === 1 ? 'novo' : 'novos'; s[1].textContent = sequencia() === 1 ? 'dia seguido' : 'dias seguidos';
  const n = f.dev.length + f.novos.length; $('#pr-ir').hidden = !n;
  $('#pr-m').textContent = n ? `Uns ${Math.max(1, Math.round((f.dev.length * 8 + f.novos.length * 25) / 60))} minutos.` : 'Tudo em dia. Volte amanhã, faça um treino rápido ou aumente os cartões novos.';
}
function pintaDecks() {
  const l = (k, t, s, c) => `<label class="interruptor" data-l="${c}"><span>${esc(t)}<small>${esc(s)}</small></span><input type="checkbox" data-baralho="${esc(k)}"${ativo(k) ? ' checked' : ''}></label>`;
  $('#pr-d').innerHTML = FIXOS.map(x => l(...x)).join('') + '<div id="pr-t"></div>'; const n = estado.chaves('meu:').length;
  const tm = estado.chaves('deck:tema:').map(k => k.slice(5));
  if (n) $('#pr-t').innerHTML = `<p style="padding:14px 0"><b>Meus itens</b>: ${plural(n, 'cartão guardado', 'cartões guardados')} pelo dicionário e pelos treinos.</p>`;
  if (tm.length) tudo().then(() => { const d = $('#pr-t'); if (d) d.insertAdjacentHTML('afterbegin', tm.map(k => { const t = temas().get(k); return t ? l(k, t.titulo, `${EST.get(t.id).t}, ${t.itens.length} itens`, EST.get(t.id).l) : ''; }).join('')); }).catch(() => {});
}
function pintaPresenca() {
  const hj = new Date(Date.now() - 4 * 36e5), D = dia(), ini = D - hj.getDay() - 28; let h = 'dom seg ter qua qui sex sáb'.split(' ').map(x => `<span class="dw">${x}</span>`).join('');
  for (let d = ini; d < ini + 35; d++) { const x = new Date(hj); x.setDate(hj.getDate() - (D - d)); const s = estado.le('dia:' + d, 0); h += `<span class="${s ? 'sim' : ''}${d === D ? ' hj' : ''}"${d > D ? ' style="opacity:.4"' : ''}${s ? ' lang="ja"' : ''}>${s ? '済' : x.getDate()}</span>`; }
  $('#pr-p').innerHTML = h;
}
$('#v-praticar').addEventListener('change', e => { const k = e.target.dataset.baralho; if (!k) return; estado.poe('deck:' + k, e.target.checked ? 1 : 0); if ($('#pr-n')) atualizaDevidos(); else { const y = scrollY; hub(); scrollTo(0, y); atualizaDevidos(); } });
$('#v-praticar').addEventListener('click', e => {
  const c = e.target.closest('[data-comeca]'); if (c) { c.dataset.comeca.split(' ').forEach(k => estado.poe('deck:' + k, 1)); hub(); atualizaDevidos(); return; }
  const n = e.target.closest('[data-novos]'); if (n) { const v = Math.max(0, Math.min(60, novosDia() + +n.dataset.novos)); estado.poe('cfg:novos', v); $('#pr-q').textContent = v; atualizaDevidos(); }
});

/* ---------- sessão de revisão ---------- */
let rev = null;
const topoSessao = (n, tot, txt) => `<div class="ss-topo"><a class="fechar" href="#praticar" aria-label="Sair"></a><div class="barra"><i style="width:${tot ? 100 * n / tot : 0}%"></i></div><span>${txt}</span></div>`;
async function revisao() {
  const v = $('#v-praticar'); v.innerHTML = '<div class="carregando">Separando os cartões…</div>'; scrollTo(0, 0);
  const f = await fila(); if (hashAntes !== 'praticar-revisao') return;
  const l = [...f.dev]; f.novos.forEach((x, i) => l.splice(Math.min(l.length, Math.round((i + 1) * (l.length + 1) / (f.novos.length + 1)) + i), 0, x));
  rev = {l, tot: l.length, n: 0, certo: 0, novos: new Set(f.novos), feitos: new Set()};
  if (!l.length) { location.hash = '#praticar'; return; }
  vira(false);
}
async function vira(aberto) {
  const id = rev.l[0], v = $('#v-praticar');
  if (!id) { fimRevisao(); return; }
  if (!rev.c || rev.c.id !== id) { const c = await cartao(id).catch(() => null); if (!c) { rev.l.shift(); rev.tot--; vira(false); return; } rev.c = {...c, id}; }
  const c = rev.c, s = estado.srs(id); v.dataset.l = c.l;
  v.innerHTML = `<div class="sessao">${topoSessao(rev.n, rev.tot, `${Math.min(rev.n + 1, rev.tot)} de ${rev.tot}`)}<div class="cartao${aberto ? '' : ' fechado'}"><span class="tipo">${c.tipo}${s ? '' : ', novo'}</span>${aberto ? c.v + `<button type="button" class="ouvir" data-fala="${esc(c.fala)}" data-w="${esc(c.w || '')}" aria-label="Ouvir"></button>` : c.f}</div>
    ${aberto ? `<div class="notas">${[[1, 'De novo'], [2, 'Difícil'], [3, 'Bom'], [4, 'Fácil']].map(([g, t]) => `<button type="button" data-g="${g}">${t}<small>${intervalo(agenda(s, g)[2] - dia())}</small></button>`).join('')}</div>` : '<button type="button" class="bt forte" id="rv-abre" style="width:100%;min-height:58px;margin-top:12px">Mostrar a resposta</button>'}</div>`;
  prontos(v); if (aberto) fala(c.fala, null, 0, c.w);
}
function avalia(g) {
  const id = rev.l.shift(), s = estado.srs(id), novo = !s; estado.poeSrs(id, agenda(s, g)); rev.c = null;
  if (novo && rev.novos.has(id)) { estado.poe('novosHoje', [dia(), feitosHoje() + 1]); }
  if (g === 1) rev.l.splice(Math.min(4, rev.l.length), 0, id); else { rev.n++; if (!rev.feitos.has(id)) rev.certo++; }
  rev.feitos.add(id); presenca(1); vira(false);
}
function fimRevisao() {
  const n = rev.feitos.size, p = n ? Math.round(100 * rev.certo / n) : 0;
  $('#v-praticar').innerHTML = `<div class="sessao"><div class="placar">${GATO}<b>${n}</b><p>${n === 1 ? 'cartão revisto' : 'cartões revistos'}, ${p}% de primeira</p><p class="nota" style="margin-top:8px">${plural(sequencia(), 'dia seguido', 'dias seguidos')} de estudo. Os próximos voltam na hora certa.</p></div><div class="ops"><a class="bt forte" href="#praticar">Voltar a Praticar</a><a class="bt" href="#inicio">Ir para o mapa</a></div></div>`; atualizaDevidos();
}
const GATO = '<svg viewBox="-62 -124 126 132" width="150" height="157" aria-hidden="true" style="display:block;margin:0 auto 6px"><use href="#gato"/></svg>';
document.addEventListener('click', e => { if (!rev || vista !== 'praticar') return; if (e.target.closest('#rv-abre,.cartao.fechado')) { vira(true); return; } const g = e.target.closest('.notas [data-g]'); if (g) avalia(+g.dataset.g); });
addEventListener('keydown', e => { if (vista !== 'praticar' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey) return;
  if ($('#rv-abre') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); vira(true); } else if ($('.notas') && /^[1-4]$/.test(e.key)) avalia(+e.key); else if ($('.ops button:not(:disabled)') && /^[1-4]$/.test(e.key)) { const b = $$('.ops button')[+e.key - 1]; if (b) b.click(); } else if ($('#qz-segue') && e.key === 'Enter') { e.preventDefault(); $('#qz-segue').click(); } });
