'use strict';
/* base.js — utilidades, estado salvo, fórmulas, rotas, folha e avisos.
   Tudo o que as outras partes usam mora aqui. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORA = !(window.claude && claude.use); /* aberto fora do visualizador do Claude */
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2;

/* ---------- acaso ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rs = a => a[Math.floor(Math.random() * a.length)];
const mist = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnz = (a, b) => { let x; do x = ri(a, b); while (!x); return x; };
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- números em português ---------- */
const FMT = {};
/* arredonda a c casas, sem zeros inúteis; muito grandes ou pequenos viram notação científica */
function nf(x, c = 4) {
  if (typeof x === 'bigint') return x.toLocaleString('pt-BR').replace('-', '−');
  if (!isFinite(x)) return isNaN(x) ? '—' : x > 0 ? '∞' : '−∞';
  const a = Math.abs(x);
  if (a && (a >= 1e15 || a < 10 ** -(c + 1))) { const [m, e] = x.toExponential(Math.min(c, 5)).split('e'); return m.replace(/\.?0+$/, '').replace('.', ',').replace('-', '−') + '·10' + sup(+e); }
  const f = FMT[c] || (FMT[c] = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: c}));
  return f.format(Object.is(x, -0) || a < .5 * 10 ** -c ? 0 : x).replace('-', '−');
}
const nfx = (x, c = 2) => (Math.abs(x) < .5 * 10 ** -c ? 0 : x).toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c}).replace('-', '−');
const sup = n => String(n).replace(/[-0-9]/g, d => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(d)]);
/* dinheiro: o cifrão vai como entidade para não ser lido como início de fórmula */
const reais = (v, c) => 'R&#36;\u00a0' + (c === undefined ? Number.isInteger(v) ? nf(v, 0) : nfx(v, 2) : nfx(v, c));
const plural = (n, um, mais) => nf(n, 0) + ' ' + (n === 1 ? um : mais);
/* o mesmo, para dentro de uma fórmula: vírgula decimal e espaço fino nos milhares */
function tn(x, c = 4) {
  if (typeof x === 'bigint' || Number.isInteger(x) && Math.abs(x) < 1e15) { const s = String(x < 0 ? -x : x); return (x < 0 ? '-' : '') + (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\\,') : s); }
  if (!isFinite(x)) return isNaN(x) ? '?' : x > 0 ? '\\infty' : '-\\infty';
  const a = Math.abs(x); if (a && (a >= 1e15 || a < 10 ** -(c + 1))) { const [m, e] = x.toExponential(Math.min(c, 5)).split('e'); return m.replace(/\.?0+$/, '').replace('.', '{,}') + '\\cdot10^{' + (+e) + '}'; }
  let s = x.toFixed(c).replace(/\.?0+$/, ''); if (s === '-0') s = '0'; const [i, d] = s.split('.'); const n = i.replace('-', '');
  return (i[0] === '-' ? '-' : '') + (n.length > 4 ? n.replace(/\B(?=(\d{3})+$)/g, '\\,') : n) + (d ? '{,}' + d : '');
}
const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const mmc = (a, b) => a / mdc(a, b) * b;
const binom = (n, k) => { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
const normalD = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(TAU));

/* ---------- dias ---------- */
const hojeData = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const diaN = (d = hojeData()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/* ---------- fórmulas ----------
   Nos textos, $…$ é fórmula na linha e $$…$$ é fórmula destacada. */
const MACROS = JSON.parse($('#macros').textContent);
const tex1 = (e) => { try { katex.render(e.dataset.t || (e.dataset.t = e.textContent), e, {displayMode: e.classList.contains('md'), macros: {...MACROS}, throwOnError: false, strict: false, trust: false}); } catch (x) {} e.classList.add('k'); };
function prontos(r = document) {
  if (!window.katex) return r; const L = $$('.m:not(.k),.md:not(.k)', r); L.forEach(tex1);
  /* fórmula que não quebra e não cabe na linha ganha rolagem própria, para não alargar a página */
  if (L.length < 90) for (const m of L) { let p = m.parentElement; while (p && !p.clientWidth && p !== document.body) p = p.parentElement; if (p && m.classList.contains('m') && m.offsetWidth > p.clientWidth + 1) m.classList.add('larga'); }
  return r;
}
const T = s => `<span class="m">${esc(s)}</span>`, TD = s => `<span class="md">${esc(s)}</span>`;
/* {q:r:chave} vira a peça desenhada; $…$ vira fórmula */
const PECAS = {
  q: c => `<svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" class="${c}-"/></svg>`,
  R: c => `<svg viewBox="0 0 30 20"><rect x="1" y="3" width="28" height="14" class="${c}-"/></svg>`,
  t: c => `<svg viewBox="0 0 24 20"><path d="M1 19 23 19 8 1Z" class="${c}-"/></svg>`,
  c: c => `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" class="${c}-"/></svg>`,
  s: c => `<svg viewBox="0 0 28 20"><path d="M2 10H26" stroke-width="4.500" stroke-linecap="round" class="s${c}-"/></svg>`,
  a: c => `<svg viewBox="0 0 22 20"><path d="M1 18 21 18A20 20 0 0 0 14.500 3.500Z" class="${c}-"/></svg>`,
  p: c => `<svg viewBox="0 0 16 20"><circle cx="8" cy="11" r="5" ${c === 'g' ? 'fill="var(--cinza)"' : `class="${c}-"`}/></svg>`,
  L: c => `<svg viewBox="0 0 20 20"><path d="M1 1H7V13H19V19H1Z" class="${c}-"/></svg>`
};
const NOMEP = {q: 'quadrado', R: 'retângulo', t: 'triângulo', c: 'círculo', s: 'segmento', a: 'ângulo', p: 'ponto', L: 'esquadro'}, NOMEC = {r: 'vermelho', y: 'amarelo', b: 'azul', k: 'preto', n: 'branco', g: 'cinza'};
const pecas = s => s.replace(/\{([qRtcsapL]):([rybkng])(?::([\w.-]+))?\}/g, (_, f, c, k) => `<button type="button" class="pc"${k ? ` data-k="${k}"` : ' tabindex="-1"'} aria-label="${NOMEP[f]} ${NOMEC[c]}">${PECAS[f](c)}</button>`);
/* a pontuação não se separa da fórmula ou da peça que vem antes dela */
const rico = s => pecas(String(s).replace(/\$\$([^$]+)\$\$/g, (_, f) => TD(f)).replace(/\$([^$]+)\$/g, (_, f) => T(f))).replace(/(<span class="m">[^<]{1,34}<\/span>|<button type="button" class="pc"[^>]*>(?:(?!<\/button>).)*<\/button>)([.,;:!?)”]+)/g, '<span class="nq">$1$2</span>');
{ /* o KaTeX chega depois do primeiro desenho da tela; o que já estiver nela é refeito */
  const s = document.createElement('script'); s.src = window.KATEX_JS || 'https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.js'; s.crossOrigin = 'anonymous'; s.async = true;
  s.onload = () => { prontos(); dispatchEvent(new Event('katex')); }; document.head.append(s);
}

/* ---------- estado salvo: aparelho + conta ----------
   Cada item leva o horário da última mudança; ao juntar aparelhos, vence o mais recente. */
const disco = {
  pre: 'compmat:', eco: null,
  le(k, d) { try { const v = localStorage.getItem(this.pre + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  grava(k, v) { try { localStorage.setItem(this.pre + k, JSON.stringify(v)); } catch (e) {} if (this.eco) this.eco(k, v); }
};
const DOCS = ['geral', 'srs0', 'srs1', 'srs2', 'srs3', 'dias'];
const banco = {}; DOCS.forEach(d => { const v = disco.le('b:' + d, {}); banco[d] = v && typeof v === 'object' ? v : {}; });
const cacho = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'srs' + (h % 4); };
const estado = {
  le(k, d) { const v = banco.geral[k]; return v && v[0] !== null && v[0] !== undefined ? v[0] : d; },
  poe(k, v) { banco.geral[k] = [v, Date.now()]; nuvem.muda('geral'); },
  chaves(p) { return Object.keys(banco.geral).filter(k => k.startsWith(p) && banco.geral[k][0]); },
  srs(id) { const v = banco[cacho(id)][id]; return v ? v[0] : null; },
  poeSrs(id, v) { const d = cacho(id); banco[d][id] = [v, Date.now()]; nuvem.muda(d); },
  todosSrs(p) { const o = []; for (let i = 0; i < 4; i++) for (const k in banco['srs' + i]) if (k.startsWith(p) && banco['srs' + i][k][0]) o.push([k, banco['srs' + i][k][0]]); return o; },
  /* contagem do dia: [questões, certas] */
  dia(n = diaN()) { const v = banco.dias['d' + n]; return v ? v[0] : [0, 0]; },
  conta(certo) { const n = 'd' + diaN(), v = this.dia(); banco.dias[n] = [[v[0] + 1, v[1] + (certo ? 1 : 0)], Date.now()]; nuvem.muda('dias'); }
};
const nuvem = {
  col: null, pronta: false, sujos: new Set(), gravando: new Set(), t: 0, onde: 'aparelho', ouvintes: [],
  muda(d) { disco.grava('b:' + d, banco[d]); this.sujos.add(d); clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 2500); },
  junta(d, dados) {
    let novo = false, falta = false; const b = banco[d]; if (!b || !dados) return false;
    const h = v => Array.isArray(v) && +v[1] || 0;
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
const cache = {};
const busca = (arq, tipo = 'json') => cache[arq] || (cache[arq] = fetch(arq).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r[tipo](); }).catch(e => { delete cache[arq]; throw e; }));

/* ---------- avisos e folha ---------- */
let avT = 0;
function avisa(m) { const a = $('#aviso'), onde = $('dialog[open]') || document.body; if (a.parentNode !== onde) onde.append(a); a.textContent = m; void a.offsetWidth; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 3400); }
const folha = $('#folha');
let folhaFim = null;
function abreFolha(titulo, html, fim) {
  if (folhaFim) { folhaFim(); folhaFim = null; }
  $('#fl-t').textContent = titulo; const c = $('#fl-c'); c.innerHTML = ''; typeof html === 'string' ? c.innerHTML = html : c.append(html);
  if (!folha.open) folha.showModal ? folha.showModal() : folha.setAttribute('open', '');
  folha.scrollTop = 0; prontos(c); folhaFim = fim || null; return c;
}
const fechaFolha = () => { if (folha.open) folha.close ? folha.close() : folha.removeAttribute('open'); };
folha.addEventListener('close', () => { const a = $('#aviso'); document.body.append(a); if (folhaFim) { folhaFim(); folhaFim = null; } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-fecha]')) { fechaFolha(); return; }
  if (e.target === folha) { const r = folha.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) fechaFolha(); }
});

/* ---------- rotas ----------
   #hoje, #livro, #praticar, #explorar, #calcular; #lab-…, #prova-…, #treino-…, #calc-…
   e as âncoras antigas do compêndio, que abrem o capítulo na seção certa. */
const TELAS = Object.create(null); /* prefixo → função(resto, tela) que desenha e devolve a limpeza */
const tela = $('#tela');
let rota = '', limpa = null, rolagem = {};
const rotaDe = h => { h = (h || '').replace(/^#/, ''); try { return decodeURIComponent(h) || 'hoje'; } catch (e) { return 'hoje'; } };
/* o navegador avisa popstate também quando se segue um link; “ida” separa seguir de voltar */
let ida = false;
function vai(r, troca) { ida = true; if (rotaDe(location.hash) === r) { mostra(); return; } troca ? history.replaceState(null, '', '#' + r) : (location.hash = r); if (troca) mostra(); }
const cabeca = (t) => { $('#topo .marca span').textContent = t || 'Compêndio de Matemática'; };
const abaAtiva = a => $$('#abas a').forEach(x => x.dataset.a === a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
function mostra() {
  const nova = rotaDe(location.hash), mesma = nova === rota;
  const [pre, resto] = TELAS[nova] ? [nova, ''] : (() => { const i = nova.indexOf('-'), p = nova.slice(0, i); return i > 0 && TELAS[p + '-'] ? [p + '-', nova.slice(i + 1)] : ['*', nova]; })();
  /* âncora dentro do capítulo já aberto: só rola */
  if (pre === '*' && window.livroRola && livroRola(nova)) { rota = nova; voltando = ida = false; return; }
  if (!mesma) rolagem[rota] = scrollY;
  if (limpa) { try { limpa(); } catch (e) { console.error(e); } limpa = null; }
  document.body.classList.remove('foco'); $('#aviso').classList.remove('on'); if (folha.open) fechaFolha(); rota = nova; cabeca();
  tela.replaceChildren(); const f = TELAS[pre] || TELAS.hoje;
  try { limpa = f(resto, tela) || null; } catch (e) { console.error(e); tela.innerHTML = '<div class="carrega"><p>Esta tela não abriu.</p><p><a class="bt" href="#hoje">Voltar ao início</a></p></div>'; }
  prontos(tela);
  if (!mesma) scrollTo(0, voltando ? rolagem[nova] || 0 : 0);
  voltando = ida = false;
}
let voltando = false;
addEventListener('popstate', () => { voltando = !ida; });
addEventListener('hashchange', mostra);
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { ida = true; setTimeout(() => { ida = false; }, 400); } }, true);

/* toque numa peça da frase acende a peça da figura */
document.addEventListener('click', e => { const p = e.target.closest('.pc[data-k]'); if (!p) return; p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 700); dispatchEvent(new CustomEvent('peca', {detail: p.dataset.k})); });

/* ---------- cores para o canvas ---------- */
let CORES = null; const ouvemTema = new Set();
function cores() {
  if (CORES) return CORES;
  const s = document.createElement('span'); s.hidden = false; s.style.cssText = 'position:absolute;visibility:hidden'; document.body.append(s); CORES = {};
  for (const [k, v] of Object.entries({papel: '--papel', tinta: '--tinta', cinza: '--cinza', fio: '--fio', suave: '--suave', suave2: '--suave2', r: '--fr', y: '--fy', b: '--fb', k: '--fk', lr: '--red', ly: '--yel', lb: '--blu'})) { s.style.color = `var(${v})`; CORES[k] = getComputedStyle(s).color; }
  s.remove(); CORES.noite = lumin(CORES.papel) < .4; return CORES;
}
const rgbDe = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const lumin = c => { const [r, g, b] = rgbDe(c); return (.299 * r + .587 * g + .114 * b) / 255; };
const comAlfa = (c, a) => { const [r, g, b] = rgbDe(c); return `rgba(${r},${g},${b},${a})`; };
const mudouTema = () => { CORES = null; ouvemTema.forEach(f => f()); };
new MutationObserver(mudouTema).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', mudouTema);

/* ---------- cópia ---------- */
const copia = t => { try { return navigator.clipboard.writeText(t).then(() => true, () => false); } catch (e) { return Promise.resolve(false); } };
const normal = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* registros preenchidos pelas outras partes */
const LABS = [], PROVAS = [], TREINOS = [], FERRAMENTAS = [];
const porId = (l, id) => l.find(x => x.id === id);
const INDICE = JSON.parse($('#indice').textContent); /* partes → capítulos → seções */
const CAPS = INDICE.flatMap((p, i) => p.c.map(c => ({...c, parte: p.n, cor: p.k, ip: i})));
const SECOES = new Map(); CAPS.forEach(c => { SECOES.set(c.id, {c, s: null}); c.s.forEach((s, i) => SECOES.set(s[0], {c, s, i})); });
