'use strict';
/* Início: placa da estação atual, painel de partidas, relógio e partida do app. */
const DIAS_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
function atual() {
  const u = EST.get(estado.le('ultima', '')); if (u && !temCarimbo(u.id)) return u;
  const i = u ? u.i : -1; return ESTACOES.slice(i + 1).find(s => !temCarimbo(s.id)) || ESTACOES.find(s => !temCarimbo(s.id)) || ESTACOES[0];
}
function pintaInicio() {
  const s = EST.get(atual().id), nunca = !estado.le('ultima', ''), n = pintaCarimbos();
  $('#plataforma').dataset.l = s.l; $('#placa-atual').outerHTML = placa(s, 'pendura').replace('<div class="placa pendura">', '<div class="placa pendura" id="placa-atual">').replace(/<h1 class="pl-kj([^>]*)>(.*?)<\/h1>/, '<p class="pl-kj$1>$2</p>');
  const c = $('#continuar'); c.href = '#' + s.id; c.textContent = nunca ? 'Começar pela primeira estação' : n === 46 ? 'Rever a rede' : `Continuar em ${s.c}`;
  $$('.est').forEach(e => e.classList.toggle('aqui', e.dataset.est === s.id && !nunca));
  const d = new Date(), x = dataJa(d); $('#data-ja').innerHTML = x.curto; $('#data-ja').lang = 'ja'; $('#ouvir-data').dataset.fala = x.falaCurta;
  $('#data-pt').textContent = `${DIAS_PT[d.getDay()]}, ${d.toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'})}${x.era ? `, ano ${x.era.n} da era Reiwa` : ''}`;
  pintaPainel(); relogio(); prontos($('#v-inicio'));
}
async function pintaPainel() {
  const s = atual(), nunca = !estado.le('ultima', ''), D = dia(), l = [];
  l.push(['次', '#e60012', `Estação ${s.c}`, s.t, nunca ? 'começar' : 'continuar', '#' + s.id]);
  let r = ['montar', 'escolha o que quer revisar', '#praticar'];
  if (ativos().length) { const f = await fila().catch(() => ({dev: [], novos: []})), n = f.dev.length + f.novos.length; r = n ? [plural(n, 'cartão', 'cartões'), `${f.dev.length} para rever, ${plural(f.novos.length, 'novo', 'novos')}`, '#praticar-revisao'] : ['em dia', `${plural(sequencia(), 'dia seguido', 'dias seguidos')} de estudo`, '#praticar']; }
  l.push(['復', '#0080bb', 'Revisão do dia', r[1], r[0], r[2]]);
  const T = await textos().catch(() => []), niv = Math.min(5, ...ativos().map(k => k.match(/^[pjg]:(\d)/)).filter(Boolean).map(m => +m[1])), t = T.find(x => x.n <= Math.max(niv, 1) && !estado.le('lido:' + x.id, 0)) || T.find(x => !estado.le('lido:' + x.id, 0)) || T[D % (T.length || 1)];
  if (t) l.push(['読', '#96582c', 'Ler', `${t.p}, N${t.n}`, 'abrir', '#ler-' + t.id]);
  const op = [['escrita', 'Escrever à mão', 'o guia confere cada traço'], ['particulas', 'Partículas', 'dez frases para completar'], ['numeros', 'Números', 'horas, dias e contadores'], ['conjugacao', 'Conjugação', 'dez formas'], ['kanji', 'Ler kanji', 'dez leituras'], ['frases', 'Montar frases', 'as palavras em ordem'], ['kana', 'Kana', 'reconhecer em um segundo']], x = op[D % op.length];
  l.push(['練', '#00904a', x[1], x[2], 'treinar', '#praticar-' + x[0]]);
  $('#partidas').innerHTML = l.map(([i, c, a, b, e, h]) => `<li><a href="${h}"><i lang="ja" style="--pc:${c}">${i}</i><span>${esc(a)}<small>${esc(b)}</small></span><em>${esc(e)}</em></a></li>`).join('');
}
const relogio = () => { const d = new Date(); $('#relogio').textContent = p2(d.getHours()) + ':' + p2(d.getMinutes()); };
setInterval(relogio, 15000);
addEventListener('claude:export', e => { try { if (PAL) e.detail.setRows('.palavras', PAL.map(p => ({Palavra: p.w, Leitura: p.r, Nível: 'N' + p.n, Significado: p.m}))); if (KAN) e.detail.setRows('.kgrade', KAN.map(k => ({Kanji: k.k, Significado: k.m.join(', '), "On'yomi": k.on.join('、'), "Kun'yomi": k.kun.join('、'), Nível: k.n ? 'N' + k.n : ''}))); } catch (x) {} });

/* o que estava digitado volta se a página for atualizada */
const CAMPOS = ['cj-w', 'cj-r', 'nm', 'dt', 'hr', 'dic-q', 'q', 'pf-t', 'pf-p'];
function parte(d) {
  aplicaPrefs(); pintaInicio(); rota(); atualizaDevidos(); nuvem.ouvintes.push(() => { pintaCarimbos(); atualizaDevidos(); if (vista === 'inicio') pintaInicio(); }); nuvem.liga();
  const c = d && d.campos; if (c) setTimeout(() => Object.keys(c).forEach(i => { const e = document.getElementById(i); if (e && c[i] !== e.value) { e.value = c[i]; e.dispatchEvent(new Event('input', {bubbles: true})); } }), 900);
  const ocioso = window.requestIdleCallback || (f => setTimeout(f, 1200)); ocioso(() => tudo().catch(() => {}));
}
const quente = window.claude && claude.hot;
if (quente && quente.snapshot) { try { quente.snapshot(() => ({campos: Object.fromEntries(CAMPOS.map(i => [i, document.getElementById(i)]).filter(x => x[1] && x[1].value).map(([i, e]) => [i, e.value]))})); } catch (e) {} }
if (quente && quente.ready) quente.ready(parte); else parte();
