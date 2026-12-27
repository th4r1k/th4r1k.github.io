// Leitura dos livros: índice sempre à mão, capítulo atual, avançar e voltar, e o lugar onde a pessoa parou.
// Vale para todo livro que não tenha "leitor": false no acervo.json. Os capítulos vêm dos links dentro de
// [data-leitor-indice], se o livro tiver esse bloco, ou dos títulos h2, com o nome curto do índice do próprio livro. Nada sai do aparelho: tudo fica em localStorage.
const EN = document.documentElement.lang === 'en', t_ = (pt, en) => EN ? en : pt, CASA = EN ? '/en/biblioteca/' : '/biblioteca/';
const CHAVE = 'bib-leitura', livro = location.pathname.split('/').filter(Boolean).pop() === 'index.html' ? location.pathname.split('/').at(-2) : location.pathname.split('/').filter(Boolean).pop();
const le = () => { try { const o = JSON.parse(localStorage.getItem(CHAVE)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {} } catch { return {} } };
const grava = v => { try { const o = le(); if (v) o[livro] = v; else delete o[livro]; localStorage.setItem(CHAVE, JSON.stringify(o)); return true } catch { return false } };
const limpo = t => t.replace(/\s+/g, ' ').trim().replace(/^(\d{1,2}|[IVX]{1,5})\s*[.):·–-]?\s+(?=\S)/, ''), casa = document.querySelector('bib-leitor'), $ = (q, r = raiz) => r.querySelector(q);

// ---------------------------------------------------------------- capítulos
const titulos = [...document.querySelectorAll('h2[id],h3[id]')].filter(h => !h.closest('[data-leitor-indice],nav,aside,dialog,[role=dialog],[hidden],bib-fim') && (h.getClientRects().length || h.closest('details')));
const doc = document.querySelector('[data-leitor-indice]');
// texto com espaço entre os pedaços (“10” e “Sanidade” vêm em elementos separados)
const texto = e => { const p = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement.closest('svg,script,style')) p.push(w.currentNode.data); return limpo(p.join(p.length > 1 && /^\s*\d+\s*$/.test(p[0]) ? ' ' : '')) };
const curtos = new Map(); for (const a of document.querySelectorAll('nav a[href^="#"],aside a[href^="#"]')) { const i = decodeURIComponent(a.hash.slice(1)), t = texto(a); if (i && t.length > 2 && !curtos.has(i)) curtos.set(i, t) }
const nome = h => { const s = h.closest('section[id],article[id]'), c = curtos.get(h.id) || (s && s.querySelector('h2') === h && curtos.get(s.id)), t = texto(h); return c && c.length < t.length ? c : t };
const caps = (doc ? [...doc.querySelectorAll('a[href^="#"]')].map(a => ({ e: document.getElementById(a.hash.slice(1)), t: texto(a) })) : titulos.filter(h => h.tagName === 'H2').map(e => ({ e, t: nome(e) }))).filter(c => c.e);
const depois = (a, b) => !!(a.compareDocumentPosition(b) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY));
caps.forEach((c, i) => { c.id = c.e.id; const fim = caps[i + 1]?.e; c.sub = titulos.filter(h => h.tagName === 'H3' && depois(c.e, h) && !(fim && (fim === h || depois(fim, h)))).map(h => ({ id: h.id, t: texto(h) }));
  const r = document.createRange(), pe = document.querySelector('bib-fim'); r.setStartBefore(c.e); fim ? r.setEndBefore(fim) : pe && depois(c.e, pe) ? r.setEndBefore(pe) : r.setEndAfter(document.body.lastChild); const f = r.cloneContents(); f.querySelectorAll('script,style,svg,template').forEach(x => x.remove()); c.n = (f.textContent.match(/\S+/g) || []).length });
// peso de cada capítulo na porcentagem: as palavras à vista (o que está em aba ou caixa fechada não conta). As fontes no fim são consulta e não pesam
caps.forEach(c => c.v = 0); { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), pe = document.querySelector('bib-fim'), ve = new Map(); let k = -1;
  while (w.nextNode()) { const x = w.currentNode; if (pe && depois(pe, x)) break; while (caps[k + 1] && (caps[k + 1].e.contains(x) || depois(caps[k + 1].e, x))) k++; if (k < 0) continue; const n = (x.data.match(/\S+/g) || []).length, m = x.parentElement; if (!n || m.closest('script,style,svg,template')) continue; if (!ve.has(m)) ve.set(m, m.getClientRects().length > 0); if (ve.get(m)) caps[k].v += n } }
caps.forEach(c => c.v = Math.max(c.v, 20)); for (let i = caps.length - 1; i > 0 && /^(fontes|refer[eê]ncias|cr[eé]ditos|bibliografia|sources|references|credits|bibliography)(?!.*(pr[oó]ximos|next))/i.test(caps[i].t); i--) caps[i].v = 0;
const valem = caps.filter(c => c.v), total = valem.reduce((s, c) => s + c.v, 0) || 1, marcos = [...new Set([...caps.map(c => c.e), ...titulos])].sort((a, b) => depois(a, b) ? -1 : 1);

// ---------------------------------------------------------------- aparência
const raiz = casa.attachShadow({ mode: 'open' }), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const SETA = svg('M20 12H5M11 6l-6 6 6 6'), ESTANTE = svg('M3 20h18M5 20V5h4v15M9 8h4v12M14.2 8.6l3.6-1 3.2 11.6-3.4.8z');
raiz.innerHTML = `<style>
:host{--v:#143d30;--c1:#fbf2dc;--o:#e3b04b;font:500 16px/1.35 system-ui,sans-serif;color:var(--c1)}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}button,a{font:inherit;color:inherit;touch-action:manipulation}button{border:0;background:none;padding:0;cursor:pointer}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
:focus-visible{outline:3px solid #ffd23c;outline-offset:-3px;border-radius:4px}
nav{position:relative;display:flex;align-items:stretch;height:49px;background:var(--v);padding:0 max(4px,env(safe-area-inset-right)) 0 max(4px,env(safe-area-inset-left));box-shadow:0 2px 10px #0004}
.abre{flex:1;min-width:0;display:flex;align-items:center;gap:11px;padding:0 12px;text-align:left}.abre b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.abre small{font-size:14px;opacity:.85;white-space:nowrap;flex:none}.abre i{display:none;font-style:normal;font-weight:700;flex:none;padding-right:12px;border-right:1px solid #fbf2dc55}
.sai{display:flex;align-items:center;gap:5px;padding:0 11px 0 7px;border-right:1px solid #fbf2dc40;text-decoration:none;font-weight:700;flex:none}.sai span{display:none}.sai svg+svg{width:24px;height:24px;stroke-width:2.1}
.vai{min-width:48px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 10px}.vai span{display:none}.vai[disabled]{opacity:.3;cursor:default}
.fio{position:absolute;left:0;right:0;bottom:0;height:3px;background:#fbf2dc2e}.fio i{display:block;height:100%;width:100%;background:var(--o);transform-origin:0 0;transform:scaleX(0)}
@media(max-width:479px){.abre{gap:9px;padding:0 8px 0 11px}.abre small{display:none}.vai{min-width:44px;padding:0 8px}}
@media(min-width:760px){.sai{gap:8px;padding:0 16px 0 10px}.sai span{display:block}.sai svg+svg{display:none}.abre i:not([hidden]){display:block}.vai span{display:block;max-width:15em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vai{padding:0 14px}}
@media(hover:hover){.sai:hover,.abre:hover,.vai:not([disabled]):hover{background:#ffffff14}}
dialog{position:fixed;inset:0 auto 0 0;width:min(100%,440px);height:100%;max-width:none;max-height:none;border:0;padding:0;background:var(--c1);color:#14213f;overflow:hidden;box-shadow:0 0 40px #0008}
dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#0b1f18a6}
header{display:grid;grid-template-columns:1fr 48px;align-items:center;gap:2px 8px;padding:max(10px,env(safe-area-inset-top)) 8px 12px max(20px,env(safe-area-inset-left));background:var(--v);color:var(--c1)}
header h2{font:800 22px/1.2 system-ui,sans-serif}header button{width:48px;height:48px;display:grid;place-items:center}header p{grid-column:1/-1;padding-right:12px}
ol{list-style:none;padding:8px 0;flex:1;overflow:auto;overscroll-behavior:contain}
.cap{display:grid;grid-template-columns:1fr 48px;align-items:stretch}.cap>a,.sub a{text-decoration:none}
.cap>a{display:grid;grid-template-columns:30px 1fr;align-items:center;gap:4px;min-height:48px;padding:8px 4px 8px max(16px,env(safe-area-inset-left));font-weight:650}
.n{font-size:14px;color:#4c5a53;font-variant-numeric:tabular-nums}.n svg{width:20px;height:20px;color:#1b6b4c;stroke-width:3}
.cap>button{display:grid;place-items:center}.cap>button svg{width:18px;height:18px;transition:rotate .2s}.cap>button[aria-expanded=true] svg{rotate:180deg}
.aqui>.cap{background:#ffe3a3}.aqui>.cap .n{color:#14213f}
.sub{list-style:none;padding:2px 0 8px;margin:0 0 0 max(50px,calc(34px + env(safe-area-inset-left)))}.sub[hidden]{display:none}.sub a{display:flex;align-items:center;min-height:42px;padding:6px 16px 6px 2px;line-height:1.3}
@media(hover:hover){.casa:hover,.cap>a:hover,.sub a:hover{text-decoration:underline;text-underline-offset:4px}}
.casa{display:flex;align-items:center;gap:10px;min-height:50px;padding:0 20px 0 max(16px,env(safe-area-inset-left));font-weight:700;text-decoration:none;border-bottom:1px solid #14213f2e}
footer{padding:10px 20px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #14213f2e;font-size:15px}footer button{min-height:44px;text-decoration:underline;text-underline-offset:4px;font-weight:600}
.volta{position:fixed;z-index:2;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));max-width:470px;margin:0 auto;background:var(--v);border-radius:14px;padding:14px 8px 14px 18px;box-shadow:0 0 0 2px var(--o),0 10px 34px #0007;display:grid;grid-template-columns:1fr 44px;gap:10px 6px;align-items:start}.volta[hidden]{display:none}
.volta p{line-height:1.4}.volta .x{width:44px;height:44px;display:grid;place-items:center;margin-top:-8px}.volta .ok{justify-self:start;background:var(--o);color:#14213f;font-weight:750;min-height:46px;padding:0 22px;border-radius:10px}
.marca{position:fixed;left:0;right:0;pointer-events:none;border-top:3px solid var(--o);opacity:0}.marca span{position:absolute;right:12px;top:0;background:var(--o);color:#14213f;font-weight:700;font-size:14px;padding:4px 12px 5px;border-radius:0 0 8px 8px}.marca.on{animation:m 3.2s}@keyframes m{0%,75%{opacity:1}100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.cap>button svg{transition:none}}
@media print{:host{display:none!important}}
</style>
<nav aria-label="${t_('Leitura', 'Reading')}"><a class="sai" href="${CASA}" aria-label="${t_('Voltar à biblioteca', 'Back to the library')}">${SETA}${ESTANTE}<span>${t_('Biblioteca', 'Library')}</span></a><button class="abre" type="button" aria-haspopup="dialog">${svg('M4 6h16M4 12h16M4 18h10')}<i>${t_('Índice', 'Contents')}</i><b></b><small></small></button><button class="vai" type="button" data-d="-1">${svg('M15 5l-7 7 7 7')}</button><button class="vai" type="button" data-d="1"><span></span>${svg('M9 5l7 7-7 7')}</button><div class="fio" aria-hidden="true"><i></i></div></nav>
<dialog aria-label="${t_('Índice do livro', 'Book contents')}"><header><h2>${t_('Índice', 'Contents')}</h2><button type="button" class="fecha" aria-label="${t_('Fechar o índice', 'Close the contents')}">${svg('M6 6l12 12M18 6L6 18')}</button><p></p></header><a class="casa" href="${CASA}">${SETA}${t_('Voltar à biblioteca', 'Back to the library')}</a><ol></ol><footer><button type="button" class="zera">${t_('Começar de novo', 'Start over')}</button></footer></dialog>
<div class="volta" role="region" aria-label="${t_('Continuar a leitura', 'Resume reading')}" hidden><p></p><button type="button" class="x" aria-label="${t_('Dispensar', 'Dismiss')}">${svg('M6 6l12 12M18 6L6 18')}</button><button type="button" class="ok">${t_('Continuar daqui', 'Resume from here')}</button></div>
<div class="marca" aria-hidden="true"><span>${t_('Você parou aqui', 'You stopped here')}</span></div>`;
const nav = $('nav'), dlg = $('dialog'), lista = $('ol'), cartao = $('.volta');
caps.forEach((c, i) => { const li = document.createElement('li'); li.innerHTML = `<div class="cap"><a><span class="n"></span><span></span></a></div>`; const a = $('a', li); a.href = '#' + c.id; a.lastElementChild.textContent = c.t; c.li = li;
  if (c.sub.length > 1) { const b = document.createElement('button'), u = document.createElement('ul'); b.type = 'button'; b.innerHTML = svg('M5 9l7 7 7-7'); b.setAttribute('aria-label', t_('Partes de ', 'Parts of ') + c.t); u.className = 'sub'; u.id = 'p' + i; b.setAttribute('aria-controls', u.id); for (const s of c.sub) { const l = document.createElement('li'), x = document.createElement('a'); x.href = '#' + s.id; x.textContent = s.t; l.append(x); u.append(l) } c.abre = v => { u.hidden = !v; b.setAttribute('aria-expanded', v) }; c.abre(false); b.onclick = () => c.abre(u.hidden); $('.cap', li).append(b); li.append(u) }
  lista.append(li) });

// ---------------------------------------------------------------- lugar na página
const semMovimento = { behavior: 'instant' }, linha = () => 49 + (innerHeight - 49) * .22, topo = e => e.getBoundingClientRect().top;
const vai = e => { for (let p = e.closest('details:not([open])'); p; p = p.parentElement?.closest('details:not([open])')) p.open = true; const i = atual(); if (caps[i + 1]?.e === e) acaba(i); pulo(); if (location.hash !== '#' + e.id) history.pushState(null, '', '#' + e.id); e.scrollIntoView(semMovimento); requestAnimationFrame(mostra) };
const visiveis = () => marcos.filter(m => m.getClientRects().length), rodape = () => document.querySelector('bib-fim')?.getBoundingClientRect().top ?? document.documentElement.getBoundingClientRect().bottom;
const lugar = () => { const y = linha(), V = visiveis(); let i = -1; V.forEach((m, k) => { if (topo(m) <= y) i = k }); if (i < 0) return null; const a = topo(V[i]), b = V[i + 1] ? topo(V[i + 1]) : rodape(); return { m: V[i].id, f: +Math.min(1, Math.max(0, (y - a) / Math.max(1, b - a))).toFixed(3) } };
const alvo = p => { const m = document.getElementById(p.m); if (!m) return null; for (let d = m.closest('details:not([open])'); d; d = d.parentElement?.closest('details:not([open])')) d.open = true; const V = visiveis(), i = V.indexOf(m); if (i < 0) return null; const a = topo(m), b = V[i + 1] ? topo(V[i + 1]) : rodape(); return a + (b - a) * p.f - linha() + scrollY };

let guardado = le()[livro]; if (!guardado || typeof guardado.m !== 'string') guardado = null;
const lidos = new Set(guardado?.lidos?.filter(x => caps.some(c => c.id === x))); let at = -2, preso = false, longe = 0;
// quanto de cada capítulo já passou pela tela: trechos [de, até], de 0 a 1. Pular pelo índice não conta o que ficou para trás
const visto = new Map(caps.map(c => { const v = guardado?.visto?.[c.id]; return [c.id, Array.isArray(v) ? v.filter(x => x?.length === 2 && x[0] < x[1]) : lidos.has(c.id) ? [[0, 1]] : []] }));
const parte = c => Math.min(1, visto.get(c.id).reduce((s, [a, b]) => s + b - a, 0)), junta = (c, a, b) => { const V = [...visto.get(c.id), [Math.max(0, a), Math.min(1, b)]].sort((x, y) => x[0] - y[0]), R = []; for (const [x, y] of V) { const u = R.at(-1); u && x <= u[1] + .004 ? u[1] = Math.max(u[1], y) : R.push([x, y]) } visto.set(c.id, R.map(x => x.map(n => +n.toFixed(4)))); if (parte(c) >= .97) lidos.add(c.id) };
const inteiro = () => valem.every(c => lidos.has(c.id)), pct = () => { const p = valem.reduce((s, c) => s + (lidos.has(c.id) ? 1 : parte(c)) * c.v, 0) / total; return inteiro() ? 100 : p > 0 ? Math.min(99, Math.max(1, Math.round(p * 100))) : 0 };
const passa = (y1, y2) => caps.forEach((c, i) => { const a = topo(c.e), b = caps[i + 1] ? topo(caps[i + 1].e) : rodape(), h = Math.max(1, b - a); if (y2 > a && y1 < b) junta(c, (y1 - a) / h, (y2 - a) / h) });
let antes = null; const pulo = () => { antes = null }, acaba = i => { const f = caps[i + 1] ? topo(caps[i + 1].e) : rodape(); if (caps[i] && f <= innerHeight + 4) passa(linha(), f) };
const conta = () => { const y = scrollY, d = antes === null ? 0 : y - antes; antes = y; if (d <= 0 || d > innerHeight * 1.2) return; const f = rodape(); passa(84 - d, f <= innerHeight + 4 ? f : linha()) };
const atual = () => { let n = -1; const y = linha(); caps.forEach((c, i) => { if (topo(c.e) <= y) n = i }); return n };
const pinta = () => { const c = caps[at], h = $('.abre b'); h.textContent = c ? c.t : t_('Índice', 'Contents'); $('.abre i').hidden = !c; $('.abre small').textContent = c ? `${at + 1} ${t_('de', 'of')} ${caps.length}` : ''; $('.abre').setAttribute('aria-label', t_(`Abrir o índice. ${c ? `Capítulo ${at + 1} de ${caps.length}: ${c.t}` : 'Início do livro'}`, `Open the contents. ${c ? `Chapter ${at + 1} of ${caps.length}: ${c.t}` : 'Start of the book'}`));
  nav.querySelectorAll('.vai').forEach(b => { const d = +b.dataset.d, o = caps[at + d]; b.disabled = !o && !(d < 0 && at === 0); const t = o ? o.t : d < 0 ? t_('Início', 'Start') : ''; b.setAttribute('aria-label', d > 0 ? (t ? t_('Próximo capítulo: ', 'Next chapter: ') + t : t_('Último capítulo', 'Last chapter')) : t_('Capítulo anterior', 'Previous chapter') + (t ? ': ' + t : '')); if (d > 0) $('span', b).textContent = t }) };
const mostra = () => { const n = atual(); if (n !== at) { at = n; pinta() } const y = linha(), p = rodape() <= innerHeight + 4 ? 1 : caps.slice(0, n + 1).reduce((s, c, i) => { const a = topo(c.e), b = caps[i + 1] ? topo(caps[i + 1].e) : rodape(); return s + c.v * Math.min(1, Math.max(0, (y - a) / Math.max(1, b - a))) }, 0) / total; $('.fio i').style.transform = `scaleX(${p})` };
let pede = 0; const depressa = () => { pede ||= requestAnimationFrame(() => { pede = 0; conta(); mostra() }) }; addEventListener('scroll', depressa, { passive: true }); addEventListener('resize', depressa);

// enquanto o convite para continuar está na tela, o lugar antigo não se perde: só depois de meio minuto lendo em outra parte
const salva = () => { if (preso) return; const p = lugar(), n = atual(); if (!p || n < 0) return; const V = document.getElementById(p.m), s = V?.tagName === 'H3' ? texto(V) : ''; guardado = { ...p, c: caps[n].t, s, p: pct(), lidos: [...lidos], visto: Object.fromEntries([...visto].filter(x => x[1].length)), d: Date.now() }; grava(guardado) };
let parado = 0, onde = -1; setInterval(() => { if (document.hidden || dlg.open) return; const n = atual(), c = caps[n]; if (!c) return; if (preso && ++longe > 30) solta();
  const fim = caps[n + 1] ? topo(caps[n + 1].e) : rodape(); parado = fim <= innerHeight + 4 && scrollY === onde ? parado + 1 : 0; onde = scrollY; if (parado === 3) acaba(n);      // o fim do capítulo ficou na tela: foi lido
  salva() }, 1000);
addEventListener('pagehide', salva); document.addEventListener('visibilitychange', () => { if (document.hidden) salva() });

// ---------------------------------------------------------------- índice
const abre = () => { const p = pct(), falta = Math.max(1, Math.round(valem.reduce((s, c) => s + (lidos.has(c.id) ? 0 : 1 - parte(c)) * c.n, 0) / 200)); $('header p').textContent = inteiro() ? t_('Você leu o livro inteiro.', 'You have read the whole book.') : p ? t_(`${p}% lido, ${lidos.size} de ${caps.length} capítulos. Faltam uns ${falta} min.`, `${p}% read, ${lidos.size} of ${caps.length} chapters. About ${falta} min left.`) : t_(`${caps.length} capítulos, uns ${falta} min de leitura.`, `${caps.length} chapters, about ${falta} min to read.`);
  caps.forEach((c, i) => { const n = $('.n', c.li), l = lidos.has(c.id); n.innerHTML = l ? svg('M5 13l5 5L19 7') : i + 1; $('a', c.li).setAttribute('aria-label', c.t + (l ? t_(', lido', ', read') : '')); c.li.classList.toggle('aqui', i === at); i === at ? $('a', c.li).setAttribute('aria-current', 'true') : $('a', c.li).removeAttribute('aria-current'); c.abre?.(i === at) });
  $('footer').hidden = !p && !guardado; dlg.showModal(); (caps[at]?.li || lista.firstElementChild)?.scrollIntoView({ block: 'center', behavior: 'instant' }); $('.fecha').focus({ preventScroll: true }) };
$('.abre').onclick = abre; $('.fecha').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
lista.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); dlg.close(); vai(document.getElementById(a.hash.slice(1))) });
nav.addEventListener('click', e => { const b = e.target.closest('.vai'); if (!b) return; const c = caps[at + +b.dataset.d]; if (c) vai(c.e); else { history.pushState(null, '', location.pathname); scrollTo({ top: 0, ...semMovimento }) } });
let certeza = 0; const zera = $('.zera'), calma = () => { clearTimeout(certeza); certeza = 0; zera.textContent = t_('Começar de novo', 'Start over') };
zera.onclick = () => { if (!certeza) { zera.textContent = t_('Toque de novo para apagar o progresso', 'Tap again to erase your progress'); certeza = setTimeout(calma, 4000); return } calma(); lidos.clear(); caps.forEach(c => visto.set(c.id, [])); pulo(); guardado = null; grava(null); solta(); dlg.close(); history.replaceState(null, '', location.pathname); scrollTo({ top: 0, ...semMovimento }) };

// ---------------------------------------------------------------- continuar de onde parou
function solta() { preso = false; cartao.hidden = true }
const continua = () => { const p = guardado; solta(); if (!p) return; const leva = () => { const y = alvo(p); if (y !== null) pulo(), scrollTo({ top: y, ...semMovimento }) }; leva(); mostra();
  let on = true; const larga = () => { on = false; r.disconnect() }, r = new ResizeObserver(() => { if (on) leva() }); for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, larga, { once: true, passive: true }); r.observe(document.body); setTimeout(larga, 2500);
  const m = $('.marca'); m.style.top = linha() + 'px'; m.classList.remove('on'); m.offsetWidth; m.classList.add('on') };
$('.ok').onclick = continua; $('.x').onclick = solta;
const quando = d => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? t_('hoje', 'today') : n === 1 ? t_('ontem', 'yesterday') : n < 30 ? t_(`há ${n} dias`, `${n} days ago`) : t_('em ', 'on ') + new Date(d).toLocaleDateString(t_('pt-BR', 'en-US')) };
const pedido = new URLSearchParams(location.search).has('continuar'); if (pedido) history.replaceState(null, '', location.pathname + location.hash);
const longeDoComeco = guardado && document.getElementById(guardado.m) && (caps.findIndex(c => c.id === guardado.m) !== 0 || guardado.f > .5); preso = !!longeDoComeco;
// guardado pela versão antiga, que só somava capítulos inteiros: vale o que vem antes do lugar em que a pessoa parou
const converte = () => { if (!guardado || guardado.visto) return; const m = document.getElementById(guardado.m), k = m ? caps.findLastIndex(c => c.e === m || depois(c.e, m)) : -1; if (guardado.p >= 100) caps.forEach(c => junta(c, 0, 1)); else if (k >= 0) { caps.slice(0, k).forEach(c => junta(c, 0, 1)); const V = visiveis(), i = V.indexOf(m), a = topo(caps[k].e), b = caps[k + 1] ? topo(caps[k + 1].e) : rodape(), y = i < 0 ? a : topo(m) + ((V[i + 1] ? topo(V[i + 1]) : rodape()) - topo(m)) * guardado.f; if (y > a) junta(caps[k], 0, (y - a) / Math.max(1, b - a)) }
  guardado = { ...guardado, p: pct(), lidos: [...lidos], visto: Object.fromEntries([...visto].filter(x => x[1].length)) }; grava(guardado) };
const chega = () => setTimeout(() => { converte(); antes = scrollY; mostra(); if (!longeDoComeco) { preso = false; return } if (pedido) return continua(); if (scrollY > 300 && !location.hash) return solta();      // o navegador já voltou ao lugar
  const p = $('p', cartao); p.textContent = t_(`Você parou ${quando(guardado.d)} em `, `You stopped ${quando(guardado.d)} at `); const b = document.createElement('b'); const aqui = document.getElementById(guardado.m), parte_ = guardado.s && aqui ? texto(aqui) : ''; b.textContent = (caps.filter(c => c.e === aqui || aqui && depois(c.e, aqui)).at(-1) || guardado).t || guardado.c; p.append(b, parte_ && parte_ !== b.textContent ? t_(`, na parte “${parte_}”.`, `, in the part “${parte_}”.`) : '.'); cartao.hidden = false }, 250);
document.readyState === 'complete' ? chega() : addEventListener('load', chega); mostra(); pinta();
