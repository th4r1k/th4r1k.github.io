'use strict';
/* base.js — utilidades, números em português, fórmulas, progresso salvo, rotas, folha e avisos.
   Tudo o que as outras partes usam mora aqui. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORA = !(window.claude && claude.use); /* aberto fora do visualizador do Claude */
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2, GRAU = Math.PI / 180;
const mistura = (a, b, t) => a + (b - a) * t;

/* ---------- acaso ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rs = a => a[Math.floor(Math.random() * a.length)];
const misturar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = (r = Math.random) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());

/* ---------- números em português ---------- */
const FMT = {};
const sup = n => String(n).replace(/[-0-9]/g, d => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(d)]);
/* x com no máximo c casas, sem zeros inúteis */
function nf(x, c = 2) {
  if (!isFinite(x)) return isNaN(x) ? '—' : x > 0 ? '∞' : '−∞';
  const f = FMT[c] || (FMT[c] = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: c}));
  return f.format(Object.is(x, -0) || Math.abs(x) < .5 * 10 ** -c ? 0 : x).replace('-', '−');
}
/* x com exatamente c casas (leituras que não podem tremer de largura) */
const nx = (x, c = 1) => isFinite(x) ? (Math.abs(x) < .5 * 10 ** -c ? 0 : x).toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c}).replace('-', '−') : nf(x);
/* x com s algarismos significativos; fora de 0,001 a 99 999 vira notação científica */
function sg(x, s = 3) {
  if (!isFinite(x) || x === 0) return x === 0 ? '0' : nf(x);
  const a = Math.abs(x);
  if (a >= 99999.5 || a < .000999) { const [m, e] = x.toExponential(s - 1).split('e'); return m.replace('.', ',').replace('-', '−') + ' × 10' + sup(+e); }
  const e = Math.floor(Math.log10(a) + 1e-12), c = Math.max(0, s - 1 - e); return Number(x.toPrecision(Math.max(s, e + 1))).toLocaleString('pt-BR', {minimumFractionDigits: Math.min(c, 12), maximumFractionDigits: Math.min(c, 12)}).replace('-', '−');
}
/* os mesmos, para dentro de uma fórmula */
function tn(x, s = 3) {
  const t = sg(x, s), m = t.match(/^(−?)([\d.]+)(,\d+)?(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/); if (!m) return t === '∞' ? '\\infty' : t;
  const e = m[4] ? '\\times10^{' + [...m[4]].map(d => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d) ? String('⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d) - 1) : '-').join('') + '}' : '';
  return (m[1] ? '-' : '') + m[2].replace(/\./g, '\\,') + (m[3] ? '{,}' + m[3].slice(1) : '') + e;
}
/* x arredondado a s algarismos, sem zeros à toa: 25 em vez de 25,0; 10⁶ em vez de 1,00 × 10⁶ */
function nb(x, s = 3) {
  if (!isFinite(x) || x === 0) return x === 0 ? '0' : nf(x); const a = Math.abs(x), y = Number(x.toPrecision(s));
  if (a >= .000999 && (a < 99999.5 || a < 1e7 && Math.abs(x - y) < 1e-9 * a)) { const e = Math.floor(Math.log10(a) + 1e-12); return nf(Number(x.toPrecision(Math.max(s, e + 1))), Math.max(0, s - 1 - e)); }
  const [m, e] = x.toExponential(s - 1).split('e'), k = nf(+m, s - 1); return (k === '1' ? '10' : k + ' × 10') + sup(+e);
}
const SUPS = '⁻⁰¹²³⁴⁵⁶⁷⁸⁹', tb = (x, s = 3) => nb(x, s).replace(',', '§').replace(/\./g, '\\,').replace('§', '{,}').replace('−', '-').replace('∞', '\\infty').replace(/(?: × )?10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/, (m, e) => (m[0] === ' ' ? '\\times' : '') + '10^{' + [...e].map(d => SUPS.indexOf(d) ? String(SUPS.indexOf(d) - 1) : '-').join('') + '}');
const plural = (n, um, mais) => nf(n, 0) + ' ' + (n === 1 ? um : mais);
/* lê número digitado à brasileira: 1.234,5 · 6,02e23 · 6,02×10^23 · 3·10⁸ */
function lerNumero(s) {
  s = String(s).trim().replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(d => '-0123456789'['⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)]).join('')).replace(/[−–]/g, '-').replace(/\s+/g, '');
  s = s.replace(/(?:[x×·*]|\\times|\\cdot)10\^?\{?([-+]?\d+)\}?/i, 'e$1').replace(/^([-+]?)10\^\{?([-+]?\d+)\}?$/, '$11e$2');
  if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^[-+]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? Number(s) : NaN;
}

/* ---------- dias ---------- */
const hojeData = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const diaN = (d = hojeData()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/* ---------- fórmulas químicas: nos textos, {H2SO4}, {SO4^2-}, {2 H2 + O2 -> 2 H2O} ---------- */
function Q(s) {
  s = String(s).trim(); let o = '', i = 0, ant = ''; /* ant: última coisa escrita: 'a' átomo ou parêntese, 'n' número, '' outra */
  const poe = (x, t = '') => { o += x; ant = t; };
  while (i < s.length) {
    const r = s.slice(i); let m;
    if (m = r.match(/^\s*(<=>|<->|->|<-)\s*/)) { poe({'<=>': ' ⇌ ', '->': ' → ', '<-': ' ← ', '<->': ' ↔ '}[m[1]]); i += m[0].length; continue; }
    if (m = r.match(/^\s*\|\|\s*/)) { poe(' ‖ '); i += m[0].length; continue; }
    if (m = r.match(/^\^\{([^}]*)\}|^\^(\d*[+\-−•]+|\d+)/)) { poe(`<sup>${esc((m[1] || m[2]).replace(/-/g, '−'))}</sup>`, 'a'); i += m[0].length; continue; }
    if (m = r.match(/^_\{([^}]*)\}|^_(\w+)/)) { poe(`<sub>${esc(m[1] || m[2])}</sub>`, 'a'); i += m[0].length; continue; }
    if (m = r.match(/^\((s|l|g|aq|v|conc|dil|excesso)\)/)) { poe(`<i class="est">(${m[1]})</i>`); i += m[0].length; continue; }
    if (m = r.match(/^\d+([.,]\d+)?/)) { if (ant === 'a') poe(`<sub>${m[0]}</sub>`, 'a'); else poe(m[0].replace('.', ','), 'n'); i += m[0].length; continue; }
    if (ant === 'a' && (m = r.match(/^[nxym](?![a-z])/)) && /[)\]]$/.test(s.slice(0, i))) { poe(`<sub><i>${m[0]}</i></sub>`, 'a'); i++; continue; }
    if (ant === 'a' && (m = r.match(/^[+−-](?=$|[\s,;:)\]]|\((?:s|l|g|aq)\))/))) { poe(`<sup>${m[0].replace('-', '−')}</sup>`, 'a'); i++; continue; }
    if (m = r.match(/^\s*([·*])\s*/)) { poe('·'); i += m[0].length; continue; }
    if (m = r.match(/^[A-Z][a-z]?|^[()[\]]/)) { poe(esc(m[0]), 'a'); i += m[0].length; continue; }
    if (r[0] === '-') { poe('–'); i++; continue; } if (r[0] === '#') { poe('≡'); i++; continue; }
    if (r[0] === ' ') { poe(ant === 'n' ? '\u00a0' : ' '); i++; continue; } poe(esc(r[0])); i++;
  }
  return o;
}
const QF = s => `<span class="q${/->|<=>|<->/.test(s) ? ' lq' : ''}">${Q(s)}</span>`; /* equação comprida pode quebrar a linha entre as substâncias */
/* fórmula química como texto puro, para rótulos em canvas e leitores de tela */
const SUBN = '₀₁₂₃₄₅₆₇₈₉', Qt = s => { const d = document.createElement('i'); d.innerHTML = Q(s).replace(/<sub>(.*?)<\/sub>/g, (_, x) => x.replace(/<[^>]+>/g, '').replace(/\d/g, c => SUBN[c])).replace(/<sup>(.*?)<\/sup>/g, (_, x) => [...x].map(c => ({'+': '⁺', '−': '⁻', '•': '•'}[c] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || c)).join('')); return d.textContent; };

/* ---------- fórmulas de conta: $…$ fica na linha e $$…$$ fica destacada ---------- */
const MACROS = {'\\sen': '\\operatorname{sen}', '\\tg': '\\operatorname{tg}', '\\dd': '\\mathrm{d}', '\\un': '\\,\\mathrm{#1}', '\\vb': '\\mathbf{#1}', '\\ket': '\\left|#1\\right\\rangle', '\\eps': '\\varepsilon_0'};
const tex1 = e => { try { katex.render(e.dataset.t || (e.dataset.t = e.textContent), e, {displayMode: e.classList.contains('md'), macros: {...MACROS}, throwOnError: false, strict: false, trust: false}); } catch (x) {} e.classList.add('k'); };
function prontos(r = document) { if (window.katex) $$('.m:not(.k),.md:not(.k)', r).forEach(tex1); return r; }
const T = s => `<span class="m">${esc(s)}</span>`, TD = s => `<span class="md">${esc(s)}</span>`;
function rico(s) {
  const G = [], g = h => { G.push(h); return `\u0001${G.length - 1}\u0002`; };
  return String(s).replace(/\$\$([^$]+)\$\$/g, (_, f) => g(TD(f))).replace(/\$([^$]+)\$/g, (_, f) => g(T(f))).replace(/\{\{([^{}]+(?:\{[^{}]*\}[^{}]*)*)\}\}/g, (_, f) => g(`<span class="eq">${Q(f)}</span>`)).replace(/\{((?:[^{}]|\{[^{}]*\})+)\}/g, (_, f) => g(QF(f))).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(—"“'>])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/\u0001(\d+)\u0002/g, (_, i) => G[i]);
}
{ const s = document.createElement('script'); s.src = 'katex/katex.min.js'; s.async = true; s.onload = () => { prontos(); dispatchEvent(new Event('katex')); }; document.head.append(s); }

/* ---------- progresso: aparelho + conta ----------
   Cada item leva o horário da última mudança; ao juntar aparelhos, vence o mais recente. */
const disco = {
  pre: 'compbio:', eco: null,
  le(k, d) { try { const v = localStorage.getItem(this.pre + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  grava(k, v) { try { localStorage.setItem(this.pre + k, JSON.stringify(v)); } catch (e) {} if (this.eco) this.eco(k, v); }
};
const DOCS = ['geral', 'srs0', 'srs1', 'srs2', 'srs3', 'dias'];
const banco = {}; DOCS.forEach(d => { const v = disco.le('b:' + d, {}); banco[d] = v && typeof v === 'object' ? v : {}; });
const cacho = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'srs' + (h % 4); };
const estado = {
  le(k, d) { const v = banco.geral[k]; return v && v[0] !== null ? v[0] : d; },
  poe(k, v) { banco.geral[k] = [v, Date.now()]; nuvem.muda('geral'); },
  chaves(p) { return Object.keys(banco.geral).filter(k => k.startsWith(p) && banco.geral[k][0]); },
  srs(id) { const v = banco[cacho(id)][id]; return v ? v[0] : null; },
  poeSrs(id, v) { const d = cacho(id); banco[d][id] = [v, Date.now()]; nuvem.muda(d); },
  todosSrs(p) { const o = []; for (let i = 0; i < 4; i++) for (const k in banco['srs' + i]) if (k.startsWith(p)) o.push([k, banco['srs' + i][k][0]]); return o; },
  dia(n = diaN()) { const v = banco.dias['d' + n]; return v ? v[0] : [0, 0]; }, /* [questões, certas] */
  conta(certo) { const n = 'd' + diaN(), v = this.dia(); banco.dias[n] = [[v[0] + 1, v[1] + (certo ? 1 : 0)], Date.now()]; nuvem.muda('dias'); }
};
const nuvem = {
  col: null, pronta: false, sujos: new Set(), gravando: new Set(), t: 0, onde: 'aparelho', ouvintes: [],
  muda(d) { disco.grava('b:' + d, banco[d]); this.sujos.add(d); clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 2500); },
  junta(d, dados) {
    let novo = false, falta = false; const b = banco[d]; if (!b || !dados) return false; const h = v => Array.isArray(v) && +v[1] || 0;
    for (const k in dados) if (h(dados[k]) > h(b[k])) { b[k] = JSON.parse(JSON.stringify(dados[k])); novo = true; }
    for (const k in b) if (h(b[k]) > h(dados[k])) { falta = true; break; }
    if (novo) { disco.grava('b:' + d, b); this.ouvintes.forEach(f => f()); }
    falta ? this.sujos.add(d) : this.sujos.delete(d); return novo;
  },
  async envia() {
    if (!this.col || !this.pronta) return;
    for (const d of [...this.sujos]) {
      if (this.gravando.has(d)) continue; this.sujos.delete(d); this.gravando.add(d);
      try { await this.col.doc(d).set(banco[d]); this.onde = 'conta'; }
      catch (e) { if (e && e.code === 'unavailable') { this.sujos.add(d); clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 9000); } else { this.onde = 'aparelho'; this.col = null; } }
      this.gravando.delete(d); if (!this.col) return;
    }
  },
  async liga() {
    if (FORA) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user ? await user.id() : null; if (!id) return;
      this.col = db.collection('data/users/' + id);
      this.col.onSnapshot(s => {
        s.docs.forEach(x => { if (x.exists && DOCS.includes(x.id)) this.junta(x.id, x.data()); });
        if (!s.metadata.fromCache && !this.pronta) { this.pronta = true; this.onde = 'conta'; const tem = new Set(s.docs.map(x => x.id)); DOCS.forEach(d => { if (!tem.has(d) && Object.keys(banco[d]).length) this.sujos.add(d); }); }
        if (this.pronta && this.sujos.size) { clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 1500); }
      }, () => { this.col = null; this.onde = 'aparelho'; });
    } catch (e) {}
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) nuvem.envia(); });

/* ---------- arquivos do compêndio ---------- */
const guardados = {};
const traz = (arq, tipo = 'json') => guardados[arq] || (guardados[arq] = fetch(arq).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r[tipo](); }).catch(e => { delete guardados[arq]; throw e; }));

/* ---------- avisos e folha ---------- */
let avT = 0;
function avisa(m) { const a = $('#aviso'), onde = $('dialog[open]') || document.body; if (a.parentNode !== onde) onde.append(a); a.textContent = m; void a.offsetWidth; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 3400); }
const folha = $('#folha'); let folhaFim = null;
function abreFolha(titulo, html, fim) {
  if (folhaFim) { folhaFim(); folhaFim = null; }
  $('#fl-t').textContent = titulo; const c = $('#fl-c'); c.innerHTML = ''; typeof html === 'string' ? c.innerHTML = html : c.append(html);
  if (!folha.open) folha.showModal ? folha.showModal() : folha.setAttribute('open', '');
  folha.scrollTop = 0; prontos(c); folhaFim = fim || null; return c;
}
const fechaFolha = () => { if (folha.open) folha.close ? folha.close() : folha.removeAttribute('open'); };
/* o aviso de fechada chega depois: se outra folha já abriu no lugar, a limpeza da antiga já foi feita */
folha.addEventListener('close', () => { if (folha.open) return; document.body.append($('#aviso')); if (folhaFim) { folhaFim(); folhaFim = null; } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-fecha]')) { fechaFolha(); return; }
  if (e.target === folha) { const r = folha.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) fechaFolha(); }
});

/* ---------- rotas ----------
   #hoje, #laboratorio, #vida, #praticar, #calcular, #livro; #lab-…, #especie-…, #organela-…, #orgao-…, #treino-…, #problema-…, #conta-…
   e as âncoras da documentação antiga (#citologia, #genetica…), que abrem o capítulo na seção certa. */
try { history.scrollRestoration = 'manual'; } catch (e) {}
const TELAS = {}; /* nome ou prefixo → função(resto, tela) que desenha e devolve a limpeza */
const tela = $('#tela'); let rota = null, limpa = null, voltando = false; const rolagem = {};
const rotaDe = h => { try { return decodeURIComponent((h || '').replace(/^#/, '')) || 'hoje'; } catch (e) { return 'hoje'; } };
function vai(r, troca) { if (rotaDe(location.hash) === r) { mostra(); return; } if (troca) { history.replaceState(null, '', '#' + r); mostra(); } else location.hash = r; }
const cabeca = t => { $('#topo .marca span').textContent = t || (innerWidth < 460 ? 'Biologia' : 'Compêndio de Biologia'); };
const abaAtiva = a => $$('#abas a').forEach(x => x.dataset.a === a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
function mostra() {
  const nova = rotaDe(location.hash), mesma = nova === rota;
  const [pre, resto] = TELAS[nova] ? [nova, ''] : (() => { const i = nova.indexOf('-'), p = nova.slice(0, i); return i > 0 && TELAS[p + '-'] ? [p + '-', nova.slice(i + 1)] : ['*', nova]; })();
  if (pre === '*' && rota !== null && livro.rola(nova)) { rota = nova; voltando = false; try { history.replaceState({v: 1}, ''); } catch (e) {} return; } /* âncora no capítulo já aberto: só rola */
  if (!mesma && rota !== null) rolagem[rota] = scrollY;
  if (limpa) { try { limpa(); } catch (e) { console.error(e); } limpa = null; }
  document.body.classList.remove('foco'); fechaFolha(); rota = nova; cabeca(); tela.replaceChildren();
  try { const f = (TELAS[pre] || TELAS.hoje)(resto, tela); limpa = typeof f === 'function' ? f : null; }
  catch (e) { console.error(e); tela.innerHTML = '<div class="carrega"><p>Esta tela não abriu.</p><p><a class="bt" href="#hoje">Voltar ao início</a></p></div>'; }
  prontos(tela); if (!mesma) scrollTo(0, voltando ? rolagem[nova] || 0 : 0); voltando = false; try { if (!history.state || !history.state.v) history.replaceState({v: 1}, ''); } catch (e) {}
}
/* só as telas já vistas têm estado no histórico: assim se separa voltar de abrir um link */
addEventListener('popstate', e => { voltando = !!(e.state && e.state.v); });
addEventListener('hashchange', mostra);

/* ---------- cópia e texto ---------- */
const copia = t => { try { return navigator.clipboard.writeText(t).then(() => true, () => false); } catch (e) { return Promise.resolve(false); } };
const normal = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- registros preenchidos pelas outras partes ---------- */
const LABS = [], TREINOS = [], CONTAS = [];
const porId = (l, id) => l.find(x => x.id === id);
const PARTES = JSON.parse($('#indice').textContent); /* partes → capítulos → seções */
const CAPS = PARTES.flatMap((p, i) => p.c.map(c => ({...c, parte: p.t, p: i + 1})));
const SECOES = new Map(); CAPS.forEach(c => { SECOES.set(c.id, {c, s: null}); c.s.forEach((s, i) => SECOES.set(s[0], {c, s, i})); });
const capN = n => CAPS[n - 1], capI = id => CAPS.find(c => c.id === id), ALIAS = JSON.parse($('#alias').textContent);

/* ---------- tema: claro ou escuro, pelo visualizador, pelo ajuste da pessoa ou pelo aparelho ---------- */
const escuro = () => { const m = document.documentElement.style.colorScheme || document.documentElement.dataset.theme; return m ? m === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const aoTema = new Set(); let temaAnt = null; const confereTema = () => { const e = escuro(); if (e !== temaAnt) { temaAnt = e; aoTema.forEach(f => f(e)); } };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', confereTema); new MutationObserver(confereTema).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'style']});
