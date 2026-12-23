'use strict';
/* Voz do guia: lê palavras e frases sem depender da voz do aparelho, com ou sem internet.
   texto → leitura em kana com a queda de tom (voz/leituras.json ou as regras daqui) → sons e tons → áudio (voz/motor.js) → <audio>.
   Na leitura, ' vem depois da mora em que o tom cai, / separa grupos de entonação, _ é pausa e ー alonga a vogal: ワタシワ/ブラジル'ジンデス。
   As tabelas de sons e as funções camada() e surdas() são adaptadas de chibi-runtime 0.4.0, js/layer1.mjs e js/frontend.js
   (Copyright Simulacra, licença Apache 2.0, ver voz/LICENCAS.txt); aqui recebem a leitura já pronta e foram encurtadas. */

/* ---------- sons do japonês ---------- */
const MORA = {}, VOGAL = {};
('ア a イ i ウ u エ e オ o カ k_a キ k_i ク k_u ケ k_e コ k_o ガ g_a ギ g_i グ g_u ゲ g_e ゴ g_o サ s_a シ sh_i ス s_u セ s_e ソ s_o ザ z_a ジ j_i ズ z_u ゼ z_e ゾ z_o タ t_a チ ch_i ツ ts_u テ t_e ト t_o ダ d_a ヂ j_i ヅ z_u デ d_e ド d_o ' +
 'ナ n_a ニ n_i ヌ n_u ネ n_e ノ n_o ハ h_a ヒ h_i フ f_u ヘ h_e ホ h_o バ b_a ビ b_i ブ b_u ベ b_e ボ b_o パ p_a ピ p_i プ p_u ペ p_e ポ p_o マ m_a ミ m_i ム m_u メ m_e モ m_o ヤ y_a ユ y_u ヨ y_o ラ r_a リ r_i ル r_u レ r_e ロ r_o ' +
 'ワ w_a ヰ i ヱ e ヲ o ン N ッ cl ヴ v_u ァ a ィ i ゥ u ェ e ォ o ャ y_a ュ y_u ョ y_o ヮ w_a ヶ k_a ヵ k_a ファ f_a フィ f_i フェ f_e フォ f_o フュ fy_u フャ fy_a フョ fy_o ティ t_i ディ d_i トゥ t_u ドゥ d_u テュ ty_u デュ dy_u テャ ty_a テョ ty_o デャ dy_a デョ dy_o ' +
 'ウィ w_i ウェ w_e ウォ w_o ヴァ v_a ヴィ v_i ヴェ v_e ヴォ v_o ツァ ts_a ツィ ts_i ツェ ts_e ツォ ts_o スィ s_i ズィ z_i イェ y_e クァ kw_a クィ kw_i クェ kw_e クォ kw_o クヮ kw_a グァ gw_a グィ gw_i グェ gw_e グォ gw_o グヮ gw_a').split(' ').forEach((x, i, l) => { if (i % 2) MORA[l[i - 1]] = x.split('_'); });
Object.entries({キ: 'ky', ギ: 'gy', シ: 'sh', ジ: 'j', チ: 'ch', ニ: 'ny', ヒ: 'hy', ビ: 'by', ピ: 'py', ミ: 'my', リ: 'ry', ヂ: 'j'}).forEach(([k, c]) => Object.entries({ャ: 'a', ュ: 'u', ョ: 'o', ェ: 'e'}).forEach(([p, v]) => { MORA[k + p] = [c, v]; }));
Object.entries({ア: 'アカガサザタダナハバパマヤラワァャヮ', イ: 'イキギシジチヂニヒビピミリィ', ウ: 'ウクグスズツヅヌフブプムユルゥュヴ', エ: 'エケゲセゼテデネヘベペメレェ', オ: 'オコゴソゾトドノホボポモヨロヲォョ'}).forEach(([v, l]) => [...l].forEach(c => { VOGAL[c] = v; }));
const paraKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
const emMoras = k => k.match(/.[ァィゥェォャュョヮ]?/gu) || [];
const nMoras = k => emMoras(k.replace(/[^ァ-ヺー]/g, '')).reduce((n, m) => n + (m.length > 1 && !MORA[m] ? 2 : 1), 0);
/* kana → katakana com vogal longa: とうきょう → トーキョー. O ponto trava: おも.う → オモウ */
function alonga(kana) {
  let r = '', trava = false, ant = '';
  for (const c of paraKata(kana)) {
    if (c === '.') { trava = true; continue; } if (/['\/_]/.test(c)) { r += c; trava = false; if (c !== "'") ant = ''; continue; }
    const v = VOGAL[ant], longa = !trava && v && (c === v ? v !== 'イ' : (v === 'オ' && c === 'ウ') || (v === 'エ' && c === 'イ'));
    r += ant = longa ? 'ー' : c; trava = false;
  }
  return r;
}
function moras(kana) {
  const o = [];
  for (const m of emMoras(kana)) for (const x of MORA[m] || m.length < 2 ? [m] : [...m]) {
    if (x !== 'ー') { if (MORA[x]) o.push(MORA[x]); continue; }
    const a = o[o.length - 1]; if (a) o.push([a[a.length - 1] === 'N' ? 'N' : o.flat().filter(p => /^[aiueo]$/.test(p)).pop() || 'a']);
  }
  return o;
}
/* tons: 1 grave, 2 agudo, 3 agudo com queda logo depois; fim: _ ? ou ! */
function camada(leitura, fim) {
  const M = [], S = ['<bos>'], T = [0];
  leitura.split(/([\/_])/).forEach((x, i, l) => {
    if (i % 2) return; const m = moras(x.replace(/'/g, '')), n = m.length, q = x.indexOf("'"), k = q < 0 ? 0 : moras(x.slice(0, q)).length;
    m.forEach((s, j) => M.push({s, t: k && j + 1 === k ? 3 : (k ? k === 1 ? j === 0 : j > 0 && j < k : j > 0) ? 2 : 1, sep: j + 1 === n ? l[i + 1] || '' : ''}));
  });
  if (!M.length) return null; M[M.length - 1].sep = '';
  M.forEach(m => { m.s.forEach(s => { S.push(s); T.push(m.t); }); if (m.sep) { S.push(m.sep === '/' ? '<sp>' : '_'); T.push(0); } });
  S.push(fim, '<eos>'); T.push(0, 0); return {S, T, n: M.length};
}
/* vogais i e u que quase somem entre consoantes surdas: です soa “des”, 好き soa “ski” */
function surdas(S, T) {
  const FIM = ['_', '?', '!', '<eos>'], SEP = ['<sp>', ...FIM], FECHA = /^([aiueo]|N|cl)$/, SURDO = /^(k|s|t|h|p|f|sh|ch|ts|ky|hy|py|fy|ty|kw)$/, SOPRO = /^(s|sh|h|f|hy|fy)$/, m = [], o = S.slice(), foi = []; let ini = [];
  S.forEach((s, i) => { if (SEP.includes(s)) { const u = m[m.length - 1]; if (u && (!u.dep || u.dep === '<sp>')) u.dep = s; } else if (FECHA.test(s)) { m.push({ini, i, t: T[i], dep: ''}); ini = []; } else if (s !== '<bos>') ini.push(s); });
  const pode = x => /^[iu]$/.test(S[x.i]) && x.ini.length && SURDO.test(x.ini[x.ini.length - 1]);
  const vai = k => { const x = m[k], y = m[k + 1]; if (FIM.includes(x.dep) || !y) return x.ini[x.ini.length - 1] === 's' && S[x.i] === 'u'; return x.t !== 3 && S[y.i] !== 'cl' && y.ini.length > 0 && SURDO.test(y.ini[0]); };
  for (let k = 0; k < m.length;) {
    if (!pode(m[k]) || (k && foi[k - 1]) || !vai(k)) { k++; continue; } const y = m[k + 1];
    if (y && !FIM.includes(m[k].dep) && SOPRO.test(y.ini[0] || '') && pode(y) && vai(k + 1)) { foi[k + 1] = true; k += 2; continue; }
    foi[k] = true; k++;
  }
  m.forEach((x, j) => { if (foi[j]) o[x.i] = o[x.i].toUpperCase(); }); return o;
}

/* ---------- do texto à leitura ---------- */
const LEITURAS = {f: null, p: new Map()}, DITAS = new Map();
function abreLeituras(o) {
  LEITURAS.f = new Map(Object.entries(o.f));
  o.p.split(' ').forEach(x => { const [k, v] = x.split('='), j = k.indexOf('|'), l = k.slice(j + 1); LEITURAS.p.set((j < 0 ? '' : k.slice(0, j + 1)) + l.replace(/[.']/g, ''), v || alonga(l)); });
}
const LIMPA = t => String(t || '').replace(/[〜～]/g, '').trim();
const lePalavra = (r, w) => (w && LEITURAS.p.get(w + '|' + r)) || LEITURAS.p.get(r) || null;
const quedaDe = l => { const q = l.indexOf("'"); return q < 0 ? 0 : nMoras(l.slice(0, q)); };
const comQueda = (l, n) => { const p = l.replace(/'/g, ''), m = emMoras(p); if (n < 1 || n >= nMoras(p)) return p; let r = '', k = 0; for (const x of m) { r += x; k += nMoras(x); if (k === n) r += "'"; } return r; };

/* acento das formas: [verbo sem queda, verbo com queda]; n = a do dicionário, t = a da forma て, -k = k moras antes do fim, 0 = sem queda */
const QUEDA_V = {'Negativo': [0, -2], 'Passado': [0, 't'], 'Passado negativo': [-3, -4], 'Polido (ます)': [-1, -1], 'Polido negativo': [-1, -1], 'Polido passado': [-2, -2], 'Polido passado negativo': [-4, -4], 'Radical (連用形)': [0, 't'], 'Forma て': [0, 't'],
  'Forma て negativa': [0, -3], 'Progressivo/estado (ている)': [0, 't'], 'Desejo (たい)': [-1, -1], 'Volitivo': [-1, -1], 'Volitivo polido': [-1, -1], 'Potencial': [0, -1], 'Passivo': [0, -1], 'Causativo': [0, -1], 'Causativo-passivo': [0, -1], 'Condicional ば': [-1, 'n'],
  'Condicional ば negativo': [-3, -4], 'Condicional たら': [-1, 't'], 'Enumeração (たり)': [-1, 't'], 'Simultâneo (ながら)': [-2, -2], 'Imperativo': [0, 'n'], 'Imperativo suave': [-1, -1], 'Proibitivo': [-1, 'n'], 'Potencial coloquial': [0, -1], 'Causativo-passivo longo': [0, -1], 'Imperativo escrito': [-1, -1]};
const QUEDA_I = {'Presente polido': [-2, 'n'], 'Negativo': [-1, 'n'], 'Negativo polido': [-3, 'n'], 'Passado': [-3, 'n'], 'Passado polido': [-5, 'n'], 'Passado negativo': [-3, 'n'], 'Passado negativo polido': [-5, 'n'], 'Forma て': [-2, 'n'], 'Advérbio': [0, 'n'], 'Condicional ば': [-3, 'n'], 'Condicional たら': [-4, 'n'], 'Aparência (そう)': [0, -1], 'Excesso (すぎる)': [0, -1], 'Substantivo (さ)': [0, 'n'], 'Tornar-se': [0, 'n']};
const QUEDA_NA = {'Presente polido': [-1, 'n'], 'Negativo': [-1, 'n'], 'Negativo polido': [-1, 'n'], 'Passado': [-2, 'n'], 'Passado polido': [-2, 'n'], 'Passado negativo': [-3, 'n'], 'Passado negativo polido': [-4, 'n'], 'Condicional': [-1, 'n'], 'Aparência (そう)': [-1, 'n'], 'Excesso (すぎる)': [0, -1]};
/* leitura de uma forma conjugada, a partir da palavra no dicionário: 食べる タベ'ル + forma て → タ'ベテ */
function leForma(rot, r, W, R, tipo) {
  const b = lePalavra(R, W) || alonga(tipo === 'godan' ? R.replace(/う$/, '.う') : R), kr = paraKata(R), kf = paraKata(r), n = quedaDe(b), sur = /suru/.test(tipo), P = b.replace(/'/g, ''); if (/[\/_]/.test(b)) return null;
  let i = 0; while (i < kr.length && i < kf.length && kr[i] === kf[i]) i++; /* o começo igual guarda a pronúncia do dicionário */
  let base = '', k = 0; for (const c of P) { if (k >= i) break; base += c; k++; }
  let resto = kf.slice(i).replace(/([ョヨソ])ウ/g, '$1ー'); if (rot === 'Volitivo') resto = resto.replace(/ウ$/, 'ー');
  const f = base + resto, L = nMoras(f);
  const q = (tipo === 'i' ? QUEDA_I : tipo === 'na' ? QUEDA_NA : QUEDA_V)[rot]; if (!q) return comQueda(f, n);
  const nomeCai = sur && n && n < nMoras(P) - 2, x = nomeCai ? 'n' : q[n ? 1 : 0];
  return comQueda(f, x === 0 ? 0 : x === 'n' ? n : x === 't' ? (tipo === 'ichidan' ? Math.max(1, n - 1) : sur ? Math.max(1, n - 2) : n) : L + x);
}
/* as formas que aparecem na tela já saem com o acento certo quando a pessoa toca */
function ensinaFormas(W, R, tipo, formas) { R = R || W; if (!/^[ぁ-ゖァ-ヶー]+$/.test(R)) return; formas.forEach(([rot, , r]) => DITAS.set(r, () => rot === 'Dicionário (presente)' || rot === 'Presente' && tipo === 'i' || rot === 'Nota' ? lePalavra(R, W) || alonga(R) : leForma(rot, r, W, R, tipo))); }

/* números em kana: cada casa é um grupo de entonação; まん, おく e ちょう grudam na casa anterior */
const UNID = 'マイナス ゼ\'ロ レ\'ー テ\'ン イッセ\'ン ニセ\'ン サンゼ\'ン ヨンセ\'ン ゴセ\'ン ロクセ\'ン ナナセ\'ン ハッセ\'ン キューセ\'ン セ\'ン ニヒャク\' サ\'ンビャク ヨ\'ンヒャク ゴヒャク\' ロッピャク\' ナナ\'ヒャク ハッピャク\' キュ\'ーヒャク ヒャク\' ニ\'ジュー サ\'ンジュー ヨ\'ンジュー ゴジュ\'ー ロクジュ\'ー ナナ\'ジュー ハチジュ\'ー キュ\'ージュー ジュ\'ー ニ\'ジュッ サ\'ンジュッ ヨ\'ンジュッ ゴジュ\'ッ ロクジュ\'ッ ナナ\'ジュッ ハチジュ\'ッ キュ\'ージュッ ジュ\'ッ イチ\' イッ ニ\' サ\'ン ヨ\'ン ヨ\' ゴ\' ロク\' ナ\'ナ シチ\' ハチ\' ハッ キュ\'ー ク\''.split(' ').map(x => [x.replace(/'/g, ''), x]);
function leNumero(k) {
  const o = []; let r = alonga(k.replace(/おく/g, '.おく')).replace(/'/g, ''), ult = '';
  while (r) {
    const m = /^(マン|オク|チョー)/.exec(r);
    if (m && o.length) { const a = o.pop().replace(/'/g, ''); o.push(m[1] === 'マン' ? a + "マ'ン" : comQueda(a + m[1], nMoras(a) - (/[ーンッ]$/.test(a) ? 1 : 0))); r = r.slice(m[1].length); ult = 'g'; continue; }
    const f = /^(ネン|サイ|エン|ニン|ニチ|ド|カイ|ジ|フン|プン|ガツ)$/.exec(r); if (f && o.length) { const a = o.pop().replace(/'/g, ''); o.push(comQueda(a + r, nMoras(a) - (/[ーンッ]$/.test(a) && nMoras(a) > 1 ? 1 : 0))); return o.join('/'); }
    const u = UNID.find(x => r.startsWith(x[0])); if (!u) return null;
    if (/ジュー$/.test(ult) && u[0].length < 4 && !/ッ$/.test(u[0])) o.push(o.pop().replace(/'/g, '') + u[1]); else o.push(u[1]); /* 十五 é um grupo só */
    ult = u[0]; r = r.slice(u[0].length);
  }
  return o.length ? o.join('/') : null;
}
/* finais que mandam no tom de qualquer frase em kana */
const FINAIS = [[/マセンデシタ$/, 4], [/マショー$/, 1], [/マショーカ$/, 2], [/マシタ$/, 2], [/マシタカ$/, 3], [/マス$/, 1], [/マスカ$/, 2], [/マセン$/, 1], [/マセンカ$/, 2], [/デス$/, 1], [/デスカ$/, 2], [/デシタ$/, 2], [/クダサイ$/, 1], [/タイデス$/, 3], [/ナサイ$/, 1]];
function leGrupo(l) { /* um grupo sem acento conhecido */
  if (l.includes("'")) return l; for (const [re, n] of FINAIS) if (re.test(l)) return comQueda(l, nMoras(l) - n); return l;
}
/* só kana, sem frase pronta: escolhe o corte com menos sobras, em palavras do guia + partículas e です; は, へ e を de partícula soam wa, e, o */
const CAUDA = /^(?:には|では|とは|へは|のは|からは|までは|から|まで|より|だけ|しか|ばかり|ので|のに|けど|は|が|を|に|で(?![すし])|と|も|の|へ|や|し)*(?:です|でした|でしょう|だった|だ)?(?:から|が|けど|し)?(?:か|ね|よ|よね)?/;
const somPart = s => s.replace(/は/g, 'わ').replace(/へ/g, 'え').replace(/を/g, 'お');
const solta = s => s.replace(/([てで])い/g, '$1.い').replace(/を/g, 'お');
const gruda = (l, s) => l + alonga(l.replace(/'/g, '').slice(-1) + s).slice(l ? 1 : 0);
function leKana(o, l) { /* l: leitura já achada para o começo (a palavra com kanji), à qual as partículas se juntam */
  const N = o.length, melhor = Array(N + 1).fill(null); melhor[N] = [0, []];
  if (l && /[テデ]$/.test(l)) return [leGrupo(gruda(l, solta(o)))]; /* 咲いて + います */
  const caudas = i => { const m = CAUDA.exec(o.slice(i))[0], r = ['']; for (let n = 1; n <= m.length; n++) if (!/^[ぁぃぅぇぉゃゅょっー]/.test(o.slice(i + n)) && CAUDA.exec(m.slice(0, n))[0].length === n) r.push(m.slice(0, n)); return r; };
  for (let i = N - 1; i >= (l ? 1 : 0); i--) for (let n = 1; i + n <= N; n++) {
    const p = o.slice(i, i + n), a = n > 1 && p !== 'ます' && lePalavra(p), fim = !a && FINAIS.some(x => x[0].test(alonga(p))); /* uma palavra conhecida, ou um trecho qualquer, que custa mais */
    for (const c of a ? caudas(i + n) : ['']) { const f = melhor[i + n + c.length]; if (!f) continue; const v = f[0] + (a ? (n > 2 ? 1 : 1.7) + (c || i + n === N ? 0 : .5) - n * .01 : 1.2 + n * (fim ? .35 : .5)); if (!melhor[i] || v < melhor[i][0]) melhor[i] = [v, [a ? gruda(a, somPart(c)) : leGrupo(alonga(solta(p))), ...f[1]]]; }
  }
  if (!l) return melhor[0][1].map(leGrupo);
  let b = null; for (const c of caudas(0)) { const f = melhor[c.length]; if (f && (!b || f[0] < b[0])) b = [f[0], [gruda(l, somPart(c)), ...f[1]]]; }
  return b[1].map(leGrupo);
}
/* a palavra do dicionário, ou uma forma dela, que começa um trecho: 思 + ったより → 思った */
function achaForma(w, k, o) {
  if (!achaForma.m) { achaForma.m = new Map(); PAL.forEach(p => { const c = p.w[0]; if (!achaForma.m.has(c)) achaForma.m.set(c, []); achaForma.m.get(c).push(p); }); }
  const T = w + o, R = k + o; let b = null;
  for (const p of achaForma.m.get(w[0]) || []) {
    const serve = (fw, fr) => fw.length >= w.length && T.startsWith(fw) && R.startsWith(fr) && (!b || fw.length > b.n) && T.length - fw.length === R.length - fr.length;
    if (serve(p.w, p.r)) b = {n: p.w.length, l: lePalavra(p.r, p.w)};
    if (o) for (const [rot, fw, fr] of formasDe(p) || []) if (serve(fw, fr)) b = {n: fw.length, l: leForma(rot, fr, p.w, p.r, tipoClasse(p)) || alonga(fr)};
  }
  if (o && (!b || b.n === w.length)) { let m = k.length; for (const p of achaForma.m.get(w[0]) || []) if (p.r.length > m && R.startsWith(p.r)) { m = p.r.length; b = {n: w.length + m - k.length, l: lePalavra(p.r, p.w)}; } } /* 友だち = 友達 */
  return b && b.l ? {l: b.l, o: T.slice(b.n), n: b.n} : null;
}
/* texto com a leitura marcada, {漢字|かな}: cada palavra com kanji, katakana ou número abre um grupo de entonação */
function leMarcado(t) {
  const g = []; let novo = true;
  for (const p of t.match(/\{[^{}|]+\|[^{}|]*\}|[ァ-ヺー]+|[ぁ-ゖ]+|[0-9０-９]+(?:[.,][0-9]+)?|[^]/gu) || []) {
    const m = /^\{([^|]+)\|(.*)\}$/.exec(p), u = g[g.length - 1];
    if (m) { if (u && u.n && !u.o && /^(ねん|さい|えん|にん|にち|ど|かい|じ|ふん|ぷん|がつ)$/.test(m[2])) u.k += m[2]; else g.push({w: m[1], k: m[2], o: '', junto: !novo && !!u && !u.o && !u.n}); novo = false; }
    else if (/^[ァ-ヺ]/.test(p)) { g.push({w: p, k: p, o: ''}); novo = false; }
    else if (/^[0-9０-９]/.test(p)) { const n = readNumber(p.normalize('NFKC')); if (n && n.reading) { g.push({k: n.reading, o: '', n: 1}); novo = false; } }
    else if (/^[ぁ-ゖ]/.test(p)) { if (u && !novo) u.o += p; else g.push({w: '', k: '', o: p}); novo = false; }
    else if (/[、，・…「」『』（）()\s]/.test(p)) { novo = true; if (u && /[、，・…]/.test(p)) u.pausa = 1; }
  }
  /* um kanji solto colado ao anterior é parte da mesma palavra: 日本 + 人 */
  for (let i = 1; i < g.length;) { const x = g[i], u = g[i - 1], f = x.junto && x.w.length < 2 && /[一-鿿々]$/.test(u.w) && !u.o && achaForma(x.w, x.k, x.o); if (x.junto && x.w.length < 2 && /[一-鿿々]$/.test(u.w) && !u.o && !(f && f.n > 1)) { u.w += x.w; u.k += x.k; u.o = x.o; u.pausa = x.pausa; g.splice(i, 1); } else i++; }
  return g.map((x, i) => {
    let r; const o = x.o;
    if (x.n) r = leKana(o, leNumero(x.k) || alonga(x.k)); else if (!x.k) r = leKana(o);
    else {
      const a = achaForma(x.w, x.k, o); if (a) r = leKana(a.o, a.l);
      else { const v = /^[ァ-ヺ]/.test(x.w) ? '' : /^(?:[ぁ-ゖ]*?(?:ません|ませんでした|ました|ます|ましょう|ない|なかった|かった|たい|い|る|う|く|す|む|ぶ|つ|ぐ|た|だ|て|で))?(?=(?:のは|には|では|とは|のが|のを|のに|ので|から|まで|が|を|は|に|と|も|の|か|ね|よ|です)|$)/.exec(o)[0], pt = CAUDA.exec(o)[0].length === o.length; r = leKana(pt ? o : o.slice(v.length), pt ? LEITURAS.p.get(x.w + '|' + x.k) || (x.k.length > 2 && LEITURAS.p.get(x.k)) || alonga(x.k) : gruda(alonga(x.k), (/^[うい]/.test(v) ? '.' : '') + solta(v))); }
    }
    return r.join('/') + (i + 1 === g.length ? '' : x.pausa ? '_' : '/');
  }).join('');
}
/* texto com kanji e sem leitura: procura no dicionário do guia */
function marcaPorDic(t) {
  const W = marcaPorDic.w || (marcaPorDic.w = new Map(PAL.map(p => [p.w, p.r]).reverse())), cs = [...t], kj = c => /[一-鿿々]/.test(c || ''); let o = '', i = 0;
  while (i < cs.length) {
    if (!kj(cs[i])) { o += cs[i++]; continue; }
    let n = Math.min(8, cs.length - i); for (; n > 0; n--) { const w = cs.slice(i, i + n).join(''); if (W.has(w) && (n > 1 || !(kj(cs[i - 1]) || kj(cs[i + 1])))) { o += `{${w}|${W.get(w)}}`; break; } }
    if (n) { i += n; continue; }
    const k = KMAPA.get(cs[i]), s = cs[i + 1], kun = k && !kj(cs[i - 1]) && k.kun.map(x => x.replace(/-/g, '')).find(x => { const q = /\((.*?)\)/.exec(x); return q && (s === q[1][0] || [GA, GI, GE, GO].some(T => T[q[1].slice(-1)] === s) || (q[1].length < 2 && /[っんい]/.test(s || ''))); });
    const r = !k ? '' : kun ? kun.replace(/\(.*/, '') : kj(cs[i - 1]) || kj(s) ? k.on[0] || k.kun[0] || '' : k.kun[0] || k.on[0] || '';
    if (r) o += `{${cs[i]}|${paraHira(r).replace(/[()\-]/g, '')}}`; i++;
  }
  return o;
}
/* devolve [{l: leitura, f: '_' '?' ou '!'}], uma por frase */
function leTexto(t, w, marcado) {
  let l = (DITAS.has(t) && DITAS.get(t)()) || lePalavra(t, w) || LEITURAS.f.get(t);
  if (!l) l = (marcado || t).split(/([。．！？!?\n]+|[、，・…／\/]+\s*|\s+)/).map((p, i, a) => {
    if (i % 2) return /[？?]/.test(p) ? '？' : /[！!]/.test(p) ? '！' : /[。．\n]/.test(p) ? '。' : /^\s+$/.test(p) ? '/' : '_'; if (!p) return '';
    if (/^[ぁ-ゖァ-ヶー]+$/.test(p)) return lePalavra(p, a.length > 1 ? '#' : w) || leNumero(p) || leKana(p).join('/');
    return LEITURAS.f.get(p) || LEITURAS.f.get(p + '。') || leMarcado(p);
  }).join('');
  return (l.match(/[^。？！]+[。？！]*/g) || []).map(x => ({l: x.replace(/[。？！]/g, '').replace(/^[_\/]+|[_\/]+$/g, ''), f: /？/.test(x) ? '?' : /！/.test(x) ? '!' : '_'})).filter(x => moras(x.l.replace(/['\/_]/g, '')).length);
}

/* ---------- motor: abre uma vez, numa thread separada; se ela falhar, na própria página ---------- */
const TEM_MOTOR = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } })();
let motorP = null, motorOnde = '', motorMs = 0;
const pegaVoz = async (a, texto) => { const r = await fetch('voz/' + a); if (!r.ok) throw new Error(a + ': HTTP ' + r.status); return texto ? r.text() : r.arrayBuffer(); };
function noOperario(cod, wasm, rede) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(new Blob([cod], {type: 'text/javascript'})), w = new Worker(url), fila = new Map(); let n = 0;
    const acaba = e => { clearTimeout(limite); w.terminate(); fila.forEach(f => f[1](e)); fila.clear(); no(e); if (motorOnde === 'thread') motorP = null; }, limite = setTimeout(() => acaba(new Error('a thread não respondeu')), 15000);
    const pede = d => new Promise((a, b) => { fila.set(++n, [a, b]); w.postMessage({...d, n}); }), espera = p => { const t = setTimeout(() => acaba(new Error('a thread parou')), 7000); return p.finally(() => clearTimeout(t)); };
    w.onmessage = e => { const f = fila.get(e.data.n); fila.delete(e.data.n); if (f) e.data.erro ? f[1](new Error(e.data.erro)) : f[0](e.data.ok); };
    w.onerror = e => { if (e.preventDefault) e.preventDefault(); acaba(new Error(e.message || 'a thread não abriu')); };
    pede({wasm, rede}).then(i => { clearTimeout(limite); URL.revokeObjectURL(url); motorOnde = 'thread'; ok({...i, diz: (ids, tons, voz, vel) => espera(pede({ids, tons, voz, vel}))}); }, acaba);
  });
}
async function naPagina(wasm, rede) {
  if (!window.motorVoz) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'voz/motor.js'; s.onload = ok; s.onerror = () => no(new Error('motor.js não abriu')); document.head.append(s); });
  const m = await window.motorVoz(wasm, rede); motorOnde = 'página'; return {...m, diz: async (...a) => m.diz(...a)};
}
function abreMotor() {
  if (motorP) return motorP; if (!TEM_MOTOR) return Promise.reject(new Error('este navegador não roda a voz do guia'));
  const t0 = performance.now();
  motorP = (async () => {
    const [wasm, rede, cod, lei] = await Promise.all([pegaVoz('chibi_tts.wasm'), pegaVoz('rede.wasm'), pegaVoz('motor.js', 1), LEITURAS.f ? null : pegaVoz('leituras.json', 1)]);
    if (lei) abreLeituras(JSON.parse(lei));
    const m = await noOperario(cod, wasm, rede).catch(() => naPagina(wasm, rede)); m.id = new Map(m.simbolos.map((s, i) => [s, i])); motorMs = performance.now() - t0; return m;
  })();
  motorP.catch(() => { motorP = null; }); return motorP;
}

/* ---------- da leitura ao som ---------- */
function arquivoWav(am, taxa) {
  const b = new DataView(new ArrayBuffer(44 + am.length * 2)), tx = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  tx(0, 'RIFF'); b.setUint32(4, 36 + am.length * 2, true); tx(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, taxa, true); b.setUint32(28, taxa * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); tx(36, 'data'); b.setUint32(40, am.length * 2, true);
  for (let i = 0; i < am.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, am[i])) * 32767, true);
  return URL.createObjectURL(new Blob([b.buffer], {type: 'audio/wav'}));
}
/* corta o silêncio das pontas e deixa todo áudio na mesma altura */
function apara(a, taxa) {
  let pk = 0; for (const x of a) pk = Math.max(pk, Math.abs(x)); if (!(pk > .001)) throw new Error('a voz saiu muda');
  const g = Math.min(6, .95 / pk), corte = pk * .02; let i = 0, j = a.length - 1; while (Math.abs(a[i]) < corte) i++; while (Math.abs(a[j]) < corte) j--;
  i = Math.max(0, i - Math.round(taxa * .06)); j = Math.min(a.length, j + Math.round(taxa * .12)); const o = a.slice(i, j), f = Math.round(taxa * .006);
  for (let k = 0; k < o.length; k++) o[k] *= g * Math.min(1, k / f, (o.length - k) / f); return o;
}
const SONS = new Map();
async function somDe(frases, voz, vel) {
  const c = [voz, vel, ...frases.map(x => x.l + x.f)].join('|'); if (SONS.has(c)) { const s = SONS.get(c); SONS.delete(c); SONS.set(c, s); return s; }
  const m = await abreMotor(), am = []; let n = 0;
  for (const x of frases) {
    /* a rede lê até 512 sons de uma vez; frase muito longa vai em pedaços, nas pausas */
    const ps = x.l.length < 180 ? [x.l] : x.l.split('_').reduce((o, p) => { if (o.length && o[o.length - 1].length + p.length < 180) o[o.length - 1] += '_' + p; else o.push(p); return o; }, []);
    for (let i = 0; i < ps.length; i++) {
      const k = camada(ps[i], i + 1 < ps.length ? '_' : x.f); if (!k) continue; const so = k.n === 1; if (so) k.T = k.T.map(t => t && 2); /* um kana sozinho: agudo, sem engolir a vogal nem arrastar */
      const S = so ? k.S : surdas(k.S, k.T), a = apara(await m.diz(S.map(s => m.id.has(s) ? m.id.get(s) : m.id.get('<unk>')), k.T, voz, so ? Math.max(.7, vel) : vel), m.taxa);
      if (am.length) { const v = new Float32Array(Math.round(m.taxa * .22)); am.push(v); n += v.length; } am.push(a); n += a.length;
    }
  }
  const tudo = new Float32Array(n); let o = 0; am.forEach(a => { tudo.set(a, o); o += a.length; });
  const s = {url: arquivoWav(tudo, m.taxa), seg: n / m.taxa}; SONS.set(c, s);
  if (SONS.size > 60) { const [k, v] = SONS.entries().next().value; SONS.delete(k); setTimeout(() => URL.revokeObjectURL(v.url), 6e4); } return s;
}

/* ---------- tocador: um só <audio>, liberado no primeiro toque, por onde passa todo som do guia ---------- */
const tocador = new Audio(); tocador.preload = 'auto';
let largaSom = null, solto = false, vezFala = 0;
function tocaSom(url, seg) {
  return new Promise(ok => {
    if (largaSom) largaSom('parou'); let t = 0;
    const fim = r => { if (largaSom !== fim) return; largaSom = null; clearTimeout(t); tocador.onended = tocador.onerror = tocador.onpause = null; ok(r); }; largaSom = fim;
    tocador.onended = () => fim('fim'); tocador.onerror = () => { erroVoz = 'áudio ' + ((tocador.error || {}).code || '?'); fim('nada'); };
    tocador.onpause = () => setTimeout(() => fim(tocador.ended ? 'fim' : 'parou'), 80); /* ligação, outro app */
    tocador.src = url; const p = tocador.play(); if (p) p.then(() => { solto = true; t = setTimeout(() => fim('fim'), seg * 1000 + 2500); }, e => { erroVoz = e.name; if (e.name === 'NotAllowedError') solto = false; fim(e.name === 'AbortError' ? 'parou' : 'nada'); });
  });
}
function calaVoz() {
  vezFala++; if (largaSom) { largaSom('parou'); tocador.pause(); } dizendo = null; if (sintese && (sintese.speaking || sintese.pending)) sintese.cancel(); if (tts && tts.stop) try { tts.stop(); } catch (e) {}
}
/* no reconhecimento automático de 320 frases, Yamato errou 1,0% das moras e Mio 1,9%: ele é o padrão */
const VOZES_GUIA = [['', 0, 'Yamato, voz masculina'], ['guia:1', 1, 'Mio, voz feminina']];
let guiaFalhou = 0;
/* a rede fala depressa: 1 dá umas 10 moras por segundo. Lenta fica perto de 5, Normal de 7, Rápida de 9 */
const ritmo = v => +(v * .8).toFixed(3);
const vozDoGuia = () => TEM_MOTOR && guiaFalhou < 3 ? VOZES_GUIA.find(v => v[0] === (prefs.fala || '')) : null;
/* devolve 'fim', 'parou' ou 'nada', como as outras vozes */
async function falaGuia(t, v, w, marcado, denovo) {
  const n = ++vezFala, voz = vozDoGuia()[1], demora = setTimeout(() => { if (n === vezFala) avisa('Preparando a voz do guia…'); }, 1200);
  try {
    await abreMotor(); if (n !== vezFala) return 'parou';
    if (!DITAS.has(t) && !LEITURAS.f.has(t) && !lePalavra(t, w)) { /* texto que o guia não conhece */
      await palavras().catch(() => {}); if (!marcado && /[一-鿿々]/.test(t)) { await kanjis(); marcado = marcaPorDic(t); } if (n !== vezFala) return 'parou';
    }
    const fs = leTexto(t, w, marcado), gr = []; if (!fs.length) return 'nada'; let m = 99;
    fs.forEach(f => { const q = nMoras(f.l.replace(/['\/_]/g, '')); if (m + q > 70) { gr.push([]); m = 0; } gr[gr.length - 1].push(f); m += q; });
    let prox = somDe(gr[0], voz, ritmo(v)), r = 'nada';
    for (let i = 0; i < gr.length; i++) { const s = await prox; clearTimeout(demora); if (n !== vezFala || document.hidden) return 'parou'; if (gr[i + 1]) { prox = somDe(gr[i + 1], voz, ritmo(v)); prox.catch(() => {}); } r = await tocaSom(s.url, s.seg); if (r !== 'fim') return r; }
    guiaFalhou = 0; return r;
  } catch (e) { /* a thread pode ter sido encerrada em segundo plano: abre outra e tenta mais uma vez */
    erroVoz = String((e && e.message) || e).slice(0, 80); clearTimeout(demora); if (n !== vezFala) return 'parou'; if (!denovo) { motorP = null; vezFala--; return falaGuia(t, v, w, marcado, true); } guiaFalhou++; return 'nada';
  } finally { clearTimeout(demora); }
}
