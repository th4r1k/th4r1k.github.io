'use strict';
/* Núcleo: utilidades, rōmaji, furigana, estado salvo, voz e janelas. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nfmt = n => n.toLocaleString('pt-BR');
const plural = (n, um, varios) => `${nfmt(n)} ${n === 1 ? um : varios}`;
const INDICE = JSON.parse($('#indice').textContent);
const ESTACOES = INDICE.flatMap(p => p.s.map(s => ({...s, l: p.l, linha: p.n})));
const EST = new Map(ESTACOES.map((s, i) => [s.id, {...s, i}]));
/* o mesmo código roda no Claude (artefato) e fora dele (app instalável, js/aparelho.js) */
const FORA = !(window.claude && claude.use);

/* ---------- rōmaji ---------- */
const H2R = {};
('あ a い i う u え e お o か ka き ki く ku け ke こ ko さ sa し shi す su せ se そ so た ta ち chi つ tsu て te と to な na に ni ぬ nu ね ne の no ' +
 'は ha ひ hi ふ fu へ he ほ ho ま ma み mi む mu め me も mo や ya ゆ yu よ yo ら ra り ri る ru れ re ろ ro わ wa ゐ wi ゑ we を o ん n ' +
 'が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo だ da ぢ ji づ zu で de ど do ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po ゔ vu ' +
 'ぁ a ぃ i ぅ u ぇ e ぉ o ゃ ya ゅ yu ょ yo ゎ wa').split(' ').forEach((v, i, a) => { if (i % 2 === 0) H2R[v] = a[i + 1]; });
const YOON = {};
[['き', 'ky'], ['ぎ', 'gy'], ['に', 'ny'], ['ひ', 'hy'], ['び', 'by'], ['ぴ', 'py'], ['み', 'my'], ['り', 'ry']].forEach(([k, b]) => { YOON[k + 'ゃ'] = b + 'a'; YOON[k + 'ゅ'] = b + 'u'; YOON[k + 'ょ'] = b + 'o'; });
[['し', 'sh'], ['ち', 'ch'], ['じ', 'j'], ['ぢ', 'j']].forEach(([k, b]) => { YOON[k + 'ゃ'] = b + 'a'; YOON[k + 'ゅ'] = b + 'u'; YOON[k + 'ょ'] = b + 'o'; YOON[k + 'ぇ'] = b + 'e'; });
Object.assign(YOON, {'ふぁ': 'fa', 'ふぃ': 'fi', 'ふぇ': 'fe', 'ふぉ': 'fo', 'ふゅ': 'fyu', 'てぃ': 'ti', 'でぃ': 'di', 'とぅ': 'tu', 'どぅ': 'du', 'うぃ': 'wi', 'うぇ': 'we', 'うぉ': 'wo',
  'ゔぁ': 'va', 'ゔぃ': 'vi', 'ゔぇ': 've', 'ゔぉ': 'vo', 'つぁ': 'tsa', 'つぃ': 'tsi', 'つぇ': 'tse', 'つぉ': 'tso', 'いぇ': 'ye', 'くぁ': 'kwa', 'ぐぁ': 'gwa', 'でゅ': 'dyu', 'てゅ': 'tyu'});
const PONT = {'。': '.', '、': ', ', '？': '?', '！': '!', '「': '“', '」': '”', '（': ' (', '）': ')', '・': ' ', '〜': '~', '～': '~', '　': ' '};
const k2h = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const h2k = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
function romaji(str) {
  const s = k2h(String(str || '').replace(/[.\-]/g, ''));
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], dois = s.substr(i, 2);
    if (YOON[dois]) { out += YOON[dois]; i++; continue; }
    if (c === 'っ') { const nx = YOON[s.substr(i + 1, 2)] || H2R[s[i + 1]] || ''; out += nx.startsWith('ch') ? 't' : (nx && !'aiueon'.includes(nx[0]) ? nx[0] : "'"); continue; }
    if (c === 'ん') { const r = H2R[s[i + 1]] || ''; out += (/^[aiueoy]/.test(r) && !'ゃゅょ'.includes(s[i + 1])) ? "n'" : 'n'; continue; }
    if (c === 'ー') { const m = out.match(/[aiueo](?=[^aiueo]*$)/); out += m ? m[0] : ''; continue; }
    out += H2R[c] || PONT[c] || c;
  }
  return out;
}
/* rōmaji digitado → hiragana (para respostas e buscas) */
const R2H = {};
Object.entries(H2R).forEach(([k, r]) => { if (!R2H[r] && !'ぁぃぅぇぉゃゅょゎゐゑを'.includes(k)) R2H[r] = k; });
Object.entries(YOON).forEach(([k, r]) => { if (!R2H[r]) R2H[r] = k; });
Object.assign(R2H, {si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', di: 'ぢ', du: 'づ', wo: 'を', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', ja: 'じゃ', ju: 'じゅ', jo: 'じょ', ji: 'じ', zu: 'ず', thi: 'てぃ', dhi: 'でぃ', o: 'お'});
function paraHira(t) {
  t = k2h(String(t).toLowerCase()).replace(/ō/g, 'ou').replace(/ū/g, 'uu').replace(/ā/g, 'aa').replace(/ē/g, 'ee').replace(/ī/g, 'ii');
  let o = '';
  for (let i = 0; i < t.length;) {
    if (!/[a-z']/.test(t[i])) { o += t[i++]; continue; }
    if (t[i] === "'") { i++; continue; }
    if (t[i] === t[i + 1] && !'aiueon'.includes(t[i]) || t.startsWith('tch', i)) { o += 'っ'; i++; continue; }
    if (t[i] === 'n' && (i + 1 >= t.length || !/[aiueoy]/.test(t[i + 1]))) { o += 'ん'; i += t[i + 1] === 'n' && !/[aiueoy]/.test(t[i + 2] || 'x') ? 2 : 1; if (t[i] === "'") i++; continue; }
    let ok = 0;
    for (const n of [4, 3, 2, 1]) { const p = t.substr(i, n); if (p.length === n && R2H[p]) { o += R2H[p]; i += n; ok = 1; break; } }
    if (!ok) o += t[i++];
  }
  return o;
}
const norma = s => k2h(String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'));
const semRt = el => { const c = el.cloneNode(true); $$('rt', c).forEach(r => r.remove()); return c.textContent.trim(); };
const leitura = el => { const c = el.cloneNode(true); $$('ruby', c).forEach(r => { r.replaceWith([...r.querySelectorAll('rt')].map(x => x.textContent).join('')); }); return c.textContent.trim(); };

/* ---------- furigana ---------- */
const RK = '一-鿿㐀-䶿々〆ヶ〇';
const temKanji = s => new RegExp(`[${RK}]`).test(s);
function rubi(w, r) {
  if (!r || w === r || !temKanji(w)) return esc(w);
  const partes = w.match(new RegExp(`[${RK}]+|[^${RK}]+`, 'g'));
  const eK = partes.map(temKanji);
  const m = k2h(r).match(new RegExp('^' + partes.map((p, i) => eK[i] ? '(.+?)' : '(' + k2h(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')').join('') + '$'));
  if (!m) return `<ruby>${esc(w)}<rt>${esc(r)}</rt></ruby>`;
  let p = 0;
  return partes.map((x, i) => { const L = m[i + 1].length, le = r.substr(p, L); p += L; return eK[i] ? `<ruby>${esc(x)}<rt>${esc(le)}</rt></ruby>` : esc(x); }).join('');
}
/* {漢字|かんじ} → ruby (com escape) */
const marca = t => esc(t).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
const marcaTexto = t => String(t).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1');

/* ---------- estado salvo: aparelho + conta ----------
   Cada item leva o horário da última mudança; ao juntar aparelhos, vence o mais recente. */
const disco = {
  eco: null, /* segunda cópia de tudo o que é gravado; a versão instalável liga */
  le(k, d) { try { const v = localStorage.getItem('jpguia:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  grava(k, v) { try { localStorage.setItem('jpguia:' + k, JSON.stringify(v)); } catch (e) {} if (this.eco) this.eco(k, v); }
};
const NS = 16;
const shard = id => { let h = 7; for (const c of id) h = (h * 31 + c.codePointAt(0)) >>> 0; return 'srs' + (h % NS); };
const DOCS = ['geral', ...Array.from({length: NS}, (_, i) => 'srs' + i)];
const banco = {};
DOCS.forEach(d => { banco[d] = disco.le('b:' + d, {}); });
{ // progresso da versão antiga do guia
  const v = disco.le('chk:roteiro', null);
  if (v) Object.keys(v).forEach(k => { const c = 'chk:' + k; if (v[k] && !banco.geral[c]) banco.geral[c] = [1, 1]; });
}
const estado = {
  /* geral: chave → [valor, horário] */
  le(k, d) { const v = banco.geral[k]; return v ? v[0] : d; },
  poe(k, v) { banco.geral[k] = [v, Date.now()]; nuvem.muda('geral'); },
  chaves(pref) { return Object.keys(banco.geral).filter(k => k.startsWith(pref) && banco.geral[k][0]); },
  srs(id) { return banco[shard(id)][id]; },
  poeSrs(id, v) { const d = shard(id); banco[d][id] = v; nuvem.muda(d); },
  todosSrs() { const o = []; DOCS.slice(1).forEach(d => { for (const k in banco[d]) o.push([k, banco[d][k]]); }); return o; }
};
const horaDe = (d, v) => d === 'geral' ? (v && v[1]) || 0 : (v && v[6]) || 0;
const nuvem = {
  col: null, pronta: false, sujos: new Set(), gravando: new Set(), t: 0, situacao: 'aparelho', ouvintes: [],
  muda(d) { disco.grava('b:' + d, banco[d]); this.sujos.add(d); clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 2500); },
  junta(d, dados) {
    let novo = false, falta = false;
    const b = banco[d]; if (!b) return;
    for (const k in dados) { if (horaDe(d, dados[k]) > horaDe(d, b[k])) { b[k] = JSON.parse(JSON.stringify(dados[k])); novo = true; } }
    for (const k in b) if (horaDe(d, b[k]) > horaDe(d, dados[k])) { falta = true; break; }
    if (novo) { disco.grava('b:' + d, b); this.ouvintes.forEach(f => f()); }
    if (falta) this.sujos.add(d); else this.sujos.delete(d);
  },
  async envia() {
    if (!this.col || !this.pronta) return;
    for (const d of [...this.sujos]) {
      if (this.gravando.has(d)) continue;
      this.sujos.delete(d); this.gravando.add(d);
      try { await this.col.doc(d).set(banco[d]); this.situacao = 'conta'; }
      catch (e) { if (e && e.code === 'unavailable') { this.sujos.add(d); clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 9000); } else { this.situacao = 'aparelho'; this.col = null; } }
      this.gravando.delete(d);
      if (!this.col) return;
    }
  },
  async liga() {
    try {
      if (FORA) return;
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!id) return;
      this.col = db.collection('data/users/' + id);
      this.col.onSnapshot(s => {
        s.docs.forEach(x => { if (x.exists) this.junta(x.id, x.data()); });
        if (!s.metadata.fromCache && !this.pronta) {
          this.pronta = true; this.situacao = 'conta';
          const tem = new Set(s.docs.map(x => x.id));
          DOCS.forEach(d => { if (!tem.has(d) && Object.keys(banco[d]).length) this.sujos.add(d); });
        }
        if (this.pronta && this.sujos.size) { clearTimeout(this.t); this.t = setTimeout(() => this.envia(), 1500); }
      }, () => { this.col = null; this.situacao = 'aparelho'; });
    } catch (e) {}
  }
};
addEventListener('visibilitychange', () => { if (document.hidden) nuvem.envia(); });

/* ---------- exibição ---------- */
const prefs = Object.assign({furi: true, ro: true, tr: true, vel: 0.9}, disco.le('prefs', {}));
function aplicaPrefs() {
  const c = document.body.classList;
  c.toggle('semfuri', !prefs.furi); c.toggle('semro', !prefs.ro); c.toggle('semtr', !prefs.tr);
  disco.grava('prefs', prefs);
}

/* ---------- avisos e janelas ---------- */
let avT = 0;
function avisa(m) { /* com uma janela aberta, o aviso entra nela; fora, ficaria atrás */
  const a = $('#aviso'), onde = $('dialog[open]') || document.body; if (a.parentNode !== onde) onde.append(a);
  a.textContent = m; void a.offsetWidth; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 3200);
}
document.addEventListener('close', () => { const a = $('#aviso'); if (a.parentNode !== document.body) document.body.append(a); }, true);
const folha = $('#folha');
function abreFolha(titulo, html, linha) {
  $('#fl-titulo').innerHTML = titulo; $('#fl-corpo').innerHTML = html; folha.dataset.l = linha || 'F';
  if (!folha.open) { folha.showModal ? folha.showModal() : folha.setAttribute('open', ''); }
  folha.scrollTop = 0; prontos($('#fl-corpo'));
}
function fecha(d) { if (d.open) d.close ? d.close() : d.removeAttribute('open'); }
document.addEventListener('click', e => {
  const f = e.target.closest('[data-fecha]'); if (f) { fecha(f.closest('dialog')); return; }
  if (e.target === folha) { const r = folha.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) fecha(folha); }
});

/* ---------- voz ----------
   Quem lê é a voz do guia (voz.js), que toca como música e não depende do aparelho. A voz do aparelho e a do Claude ficam
   de reserva, para navegador antigo ou para quem preferir; prefs.fala guarda a escolha ('' é a voz do guia). */
const ehIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const sintese = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
let vozJa = null, vozes = [], tts = null, botaoVoz = null, calado = false, som = null, dizendo = null, soltou = false, erroVoz = '';
/* o iPhone também lista vozes robóticas (Eddy, Flo…) e vozes que ainda não foram baixadas, que ficam mudas */
const notaVoz = v => {
  const n = v.name + ' ' + v.voiceURI;
  if (/eloquence/i.test(n) || /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name)) return 0;
  const boa = /premium|natural|neural|siri/i.test(n) ? 4 : /enhanced|aprimorad|melhorad/i.test(n) ? 3 : 2; return ehIOS && boa > 2 ? 1 : boa;
};
function achaVoz() {
  try { vozes = sintese.getVoices().filter(v => /^ja/i.test(v.lang)).sort((a, b) => notaVoz(b) - notaVoz(a)); } catch (e) {}
  vozJa = vozes.find(v => v.voiceURI === prefs.fala) || vozes[0] || null; poeVoz();
}
const vozUsada = () => vozJa && (!ehIOS || vozJa.voiceURI === prefs.fala) ? vozJa : null;
const temVoz = () => TEM_MOTOR || (!calado && !!(vozJa || tts || sintese));
function poeVoz() { document.body.classList.toggle('semvoz', !temVoz()); }
if (sintese) { achaVoz(); try { sintese.addEventListener('voiceschanged', achaVoz); } catch (e) {} } else poeVoz();
if (!FORA) claude.use('tts').then(t => { tts = t; if (t && t.onSound) t.onSound(e => { som = e; }); poeVoz(); }).catch(() => {});

/* um som feito na hora: [frequência, segundos] em sequência; frequência 0 é silêncio */
const onda = notas => arquivoWav(notas.flatMap(([f, s]) => { const n = Math.round(16000 * s); return Array.from({length: n}, (_, i) => f ? .5 * Math.sin(2 * Math.PI * f * i / 16000) * Math.min(1, i / 160) * Math.exp(-4 * i / n) : 0); }), 16000);
/* o navegador só deixa sair som depois de um toque: o primeiro libera o tocador, e a página se declara como mídia para não calar no modo silencioso */
let mudo = '';
function abreSom() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (solto || largaSom) return;
  try { tocador.src = mudo = mudo || onda([[0, .06]]); const p = tocador.play(); if (p) p.then(() => { solto = true; }, () => {}); } catch (e) {}
}
addEventListener('click', () => {
  abreSom(); if (ehIOS && sintese && !soltou && !sintese.speaking && !sintese.pending) try { sintese.speak(new SpeechSynthesisUtterance('')); } catch (e) {}
  soltou = true;
}, {capture: true});
document.addEventListener('visibilitychange', () => { if (document.hidden) calaVoz(); });

function apagaBotao() { if (botaoVoz) botaoVoz.classList.remove('tocando'); botaoVoz = null; }
/* devolve 'fim' (falou), 'parou' (interrompida) ou 'nada' (o aparelho não respondeu) */
function falaAparelho(texto, v) {
  return new Promise(ok => {
    const tenta = (voz, ultima) => {
      let comecou = false, acabou = false, vigia = 0;
      const u = dizendo = new SpeechSynthesisUtterance(texto); u.lang = 'ja-JP'; u.rate = v; if (voz) u.voice = voz;
      const larga = () => { acabou = true; clearTimeout(vigia); clearTimeout(limite); };
      const fim = r => { if (acabou) return; larga(); ok(r); };
      const falhou = m => {
        if (acabou) return; erroVoz = m; if (dizendo !== u) { fim('parou'); return; }
        if (ultima) { fim('nada'); return; }
        larga(); sintese.cancel(); setTimeout(() => { if (dizendo === u) tenta(null, true); else ok('parou'); }, 150); /* de novo, com a voz padrão do sistema */
      };
      const limite = setTimeout(() => fim(comecou || !ehIOS ? 'fim' : 'nada'), 5000 + texto.length * 450 / v); /* há navegador que não avisa quando termina */
      u.onstart = () => { comecou = true; clearTimeout(vigia); };
      u.onend = () => fim('fim');
      u.onerror = e => { const m = (e && e.error) || 'erro'; comecou || /interrupted|cancell?ed/.test(m) ? fim('parou') : falhou(m); };
      const diz = () => { if (dizendo !== u) { fim('parou'); return; } if (sintese.paused) sintese.resume(); sintese.speak(u); if (ehIOS) vigia = setTimeout(() => { if (!comecou) falhou('sem resposta'); }, 3500); };
      /* falar logo depois de cancelar pode engolir a frase no Safari: espera um instante, se a voz já foi liberada por um toque */
      if (sintese.speaking || sintese.pending) { sintese.cancel(); soltou || !ehIOS ? setTimeout(diz, 120) : diz(); } else diz();
    };
    try { if (!vozJa) achaVoz(); tenta(vozUsada(), false); } catch (e) { erroVoz = String(e); ok('nada'); }
  });
}
function falaClaude(texto, v) {
  /* em alguns aparelhos o Claude desenha um botão de som próprio, que começa desligado */
  setTimeout(() => { if (som && som.drawn && !som.on) avisa('Toque no botão de som que apareceu na tela para ligar a voz.'); }, 700);
  return tts.speak(texto, {language: 'ja', rate: Math.max(.7, v)}).then(() => 'fim', e => {
    const c = e && e.code; if (c === 'not_granted') { tts = null; calado = !vozJa; poeVoz(); } else if (c === 'unavailable') { tts = null; poeVoz(); } else if (c === 'rate_limited') avisa('Muitos áudios seguidos. Espere um pouco e toque de novo.'); return 'nada';
  });
}
/* texto: o que aparece ou a leitura em kana. escrita: a palavra em kanji, que separa 箸 de 橋. marcado: o texto com {漢字|かな}, quando existe */
let vezBotao = 0;
async function fala(texto, botao, vel, escrita, marcado) {
  texto = LIMPA(texto); if (!texto || document.hidden) return 'parou';
  const v = vel || prefs.vel; let r = 'nada'; calaVoz(); apagaBotao(); if (botao) { botao.classList.add('tocando'); botaoVoz = botao; } erroVoz = ''; abreSom();
  const n = vezFala, b = ++vezBotao; if (vozDoGuia()) r = await falaGuia(texto, v, escrita, marcado);
  if (r === 'nada' && (vezFala === n || vezFala === n + 1)) r = sintese && (vozJa || !tts) && !(tts && prefs.fala === 'claude') ? await falaAparelho(texto, v) : tts ? await falaClaude(texto, v) : 'nada';
  if (b === vezBotao) apagaBotao();
  if (r === 'nada' && !(folha.open && $('#aj-som'))) avisa(erroVoz === 'NotAllowedError' ? 'Toque de novo para ouvir.' : 'A voz não saiu. Abra あ, no alto, e toque em “Testar o som”.');
  return r;
}
/* sinal de estação e depois a voz, pelo mesmo caminho */
async function testaSom() {
  const e = $('#aj-som'), diz = t => { if (e) e.textContent = t; }, seg = x => (x / 1000).toFixed(1).replace('.', ',') + ' s'; calaVoz(); erroVoz = '';
  diz('Tocando o sinal…'); const sinal = await tocaSom(onda([[659, .28], [523, .28], [587, .28], [784, .55]]), 1.4), es = erroVoz; if (sinal === 'parou') return;
  diz('Agora a voz…'); const t0 = performance.now(), r = await fala('こんにちは。日本語を勉強しましょう。'), g = vozDoGuia(), u = vozUsada();
  diz((r === 'fim' ? `${sinal === 'fim' ? 'O sinal e a voz tocaram' : 'A voz tocou'}. Se você não ouviu, aumente o volume com o guia aberto.` : r === 'parou' ? 'A voz foi interrompida. Toque de novo.' : `${sinal === 'fim' ? 'O sinal tocou, mas a' : 'A'} voz não saiu.`) +
    ` (${sinal === 'fim' ? 'sinal ok' : 'sinal bloqueado: ' + es}, ${g ? `voz do guia: ${g[2].split(',')[0]}, ${motorOnde ? `abriu em ${seg(motorMs)}${motorOnde === 'página' ? ', na página' : ''}` : 'não abriu'}` : u ? nomeVoz(u) : 'voz do aparelho'}, ${seg(performance.now() - t0)}${erroVoz ? ', ' + erroVoz : ''})`);
}
const BT_OUVIR = '<button type="button" class="ouvir" aria-label="Ouvir em japonês"></button>';

/* ---------- arquivos do guia ---------- */
const cache = {};
function busca(arq, texto, prog) {
  if (cache[arq]) return cache[arq];
  return cache[arq] = (async () => {
    const r = await fetch(arq); if (!r.ok) throw new Error('HTTP ' + r.status);
    if (!r.body || !r.body.getReader || !prog) return texto ? r.text() : r.json();
    const lt = r.body.getReader(), ps = []; let n = 0;
    for (;;) { const {done, value} = await lt.read(); if (done) break; ps.push(value); n += value.length; prog(n); }
    const tudo = new Uint8Array(n); let o = 0; ps.forEach(p => { tudo.set(p, o); o += p.length; });
    const t = new TextDecoder().decode(tudo); return texto ? t : JSON.parse(t);
  })().catch(e => { delete cache[arq]; throw e; });
}

/* deixa pronto um trecho recém-colocado na tela */
function prontos(r) {
  $$('ruby:not([lang]),.ja:not([lang]),.w:not([lang]),.gp:not([lang])', r).forEach(x => x.lang = 'ja');
  $$('.ex', r).forEach(x => { if (!$('.ouvir', x)) x.insertAdjacentHTML('afterbegin', BT_OUVIR); });
  $$('table.stack', r).forEach(t => { const h = t.rows[0] ? [...t.rows[0].cells].map(c => c.textContent.trim()) : []; $$('tbody tr', t).forEach(tr => [...tr.cells].forEach((c, i) => { c.dataset.l = h[i] || ''; })); });
}
/* toques em frases e palavras */
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return;
  const tapa = t.closest('.tr,.vi .m,.gm');
  if (tapa && document.body.classList.contains('semtr') && !tapa.classList.contains('ver')) { tapa.classList.add('ver'); return; }
  const o = t.closest('.ouvir');
  if (o) { const ex = o.closest('.ex,.frase'); if (o.dataset.fala) fala(o.dataset.fala, o, 0, o.dataset.w, o.dataset.m); else if (ex) fala(semRt($('.ja', ex)), o); return; }
  const r = t.closest('ruby'); if (r && document.body.classList.contains('semfuri')) r.classList.toggle('ver');
  const v = t.closest('.vi'); if (v) { const w = semRt($('.w', v)); fala(v.dataset.say || w, v, 0, LIMPA(w)); return; }
  const s = t.closest('[data-fala]'); if (s) { const w = $('[lang=ja]', s); fala(s.dataset.fala, s, 0, s.dataset.w || LIMPA(w ? semRt(w) : ''), s.dataset.m); }
});
