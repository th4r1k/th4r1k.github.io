'use strict';
/* Treinos: perguntas geradas do conteúdo do guia, simulado, quiz de kana e escrita à mão. */

/* ---------- frases divididas em palavras ---------- */
let FRASES = null;
const PART = 'は が を に へ で と も の から まで より'.split(' ');
async function frases() {
  if (FRASES) return FRASES; await tudo(); const o = [];
  ESTACOES.forEach(s => $$('.ex', secao(s.id)).forEach(x => {
    const j = $('.ja', x), t = $('.tr', x); if (!t) return;
    const lv = x.closest('details.lv'), n = lv ? +$('summary', lv).textContent.match(/N(\d)/)[1] : s.l === 'G' ? 5 : 4;
    const html = j.innerHTML.replace(/<\/?b>/g, ''), ps = html.split(/(<wbr>|<i><\/i>)/), tk = [];
    for (let i = 0; i < ps.length; i += 2) if (ps[i]) tk.push({h: ps[i], cola: ps[i - 1] === '<i></i>', s: ps[i].replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '')});
    if (tk.length > 1) o.push({tk, tr: t.textContent.trim(), n, txt: semRt(j), est: s.id});
  }));
  return FRASES = o;
}
const htmlFrase = (f, furo) => f.tk.map((t, i) => (i ? (t.cola ? '' : '<wbr>') : '') + (i === furo ? `<span class="lacuna">${'　'}</span>${t.s.replace(/^[ぁ-ん]+/, '')}` : t.h)).join('');
const DICA = {は: 'marca o tópico: “quanto a…”', が: 'marca o sujeito, a informação nova ou o alvo de 好き, 分かる, ほしい', を: 'marca o objeto direto ou o espaço percorrido', に: 'marca destino, momento, alvo ou lugar onde algo está', へ: 'marca a direção', で: 'marca o lugar da ação, o meio ou a causa', と: 'é “com”, “e” ou citação', も: 'é “também” ou “nem”', の: 'liga substantivos', から: 'é “de, desde” ou “porque”', まで: 'é “até”', より: 'é “do que”'};
const CONFUNDE = {は: 'がもを', が: 'はもの', を: 'はも', に: 'へはから', へ: 'には', で: 'には', と: 'やもに', も: 'はが', の: 'が', から: 'よりにが', まで: 'に', より: 'から'};

/* ---------- geradores: devolvem {perg, h, ops:[{t, ja, ok}], fala, nota, id} ---------- */
const op = (t, ok, ja) => ({t, ok: !!ok, ja: !!ja});
const monta4 = (certa, erradas, ja) => mistura([op(certa, 1, ja), ...[...new Set(erradas)].filter(x => x && x !== certa).slice(0, 3).map(x => op(x, 0, ja))]);
const niveis = (k, a) => ({k, v: a.map(n => [n, 'N' + n])});
const sentidos = m => new Set(String(m || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean)), mesmoSentido = (a, b) => { const s = sentidos(b); return [...sentidos(a)].some(x => s.has(x)); };
function outras(l, p, campo, filtro) { const o = [], v = new Set([p[campo]]); let g = 0; while (o.length < 3 && g++ < 400) { const x = sorteia(l); if (v.has(x[campo]) || (filtro && !filtro(x) && g < 200) || (p.m && mesmoSentido(x.m, p.m))) continue; v.add(x[campo]); o.push(x[campo]); } return o; }
const resumo = p => p.m;
/* alternativas de leitura: separa a palavra pelos kanji (毎朝 → まい + あさ) e troca uma parte por outra leitura do mesmo kanji */
const VOZ = {か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ'}, SURDA = Object.fromEntries(Object.entries(VOZ).map(([k, v]) => [v, k])), MEIO = {は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ'};
const TAMBEM = {明日: 'あす みょうにち', 昨日: 'さくじつ', 今日: 'こんにち', 私: 'わたくし', 日本: 'にっぽん', 昨夜: 'さくや', 大人: 'だいにん', 上手: 'うわて', 下手: 'したて', 九: 'く', 四: 'よん', 七: 'なな', 何: 'なん', 他: 'た', 家: 'うち や', 後: 'のち うしろ', 市場: 'しじょう', 牧場: 'まきば', 生物: 'なまもの いきもの', 工場: 'こうば', 外: 'ほか', 中: 'ちゅう', 上: 'じょう', 下: 'げ', 前: 'ぜん', 体: 'たい', 年月: 'ねんげつ としつき', 国境: 'くにざかい', 最中: 'さなか もなか', 夕飯: 'ゆうめし', 父母: 'ちちはは', 身体: 'からだ', 十分: 'じっぷん じゅっぷん', 一時: 'ひととき いっとき', 白髪: 'はくはつ', 梅雨: 'ばいう', 博士: 'はくし', 上下: 'うえした', 足跡: 'そくせき', 種: 'しゅ', 寒気: 'さむけ', 毎年: 'まいとし まいねん', 毎月: 'まいつき まいげつ', 去年: 'きょねん', 頭: 'かしら ず', 魚: 'うお', 米: 'べい', 一昨日: 'いっさくじつ', 一昨年: 'いっさくねん', 明後日: 'みょうごにち'};
function leiturasDe(k, soltas) { const o = KMAPA && KMAPA.get(k), s = new Set(); if (!o) return []; o.on.forEach(x => s.add(paraHira(x).replace(/-/g, '')));
  o.kun.forEach(x => { const [, r, k2] = x.replace(/-/g, '').match(/^([^(]*)(?:\(([^)]*)\))?/) || []; if (!r) return; if (!k2 || !soltas) s.add(r); if (k2 && k2.length < 3) { const f = r + k2, u = 'うくぐすつぬぶむる'.indexOf(f.slice(-1)); s.add(/[いきぎしじちにひびみりえけげせぜてでねへべめれ]る$/.test(f) ? f.slice(0, -1) : u < 0 ? f : f.slice(0, -1) + 'いきぎしちにびみり'[u]); } }); return [...s].filter(Boolean); }
function variantes(x, i) { const s = [x]; if (i && VOZ[x[0]]) s.push(VOZ[x[0]] + x.slice(1)); if (i && MEIO[x[0]]) s.push(MEIO[x[0]] + x.slice(1)); return s.concat(s.filter(y => y.length > 1 && /[つくきち]$/.test(y)).map(y => y.slice(0, -1) + 'っ')); }
function separa(w, r) {
  const cs = [...w], vai = (i, p) => { if (i === cs.length) return p === r.length ? [] : null; const c = cs[i] === '々' ? cs[i - 1] : cs[i], kj = temKanji(c);
    for (const x of kj ? [...new Set(leiturasDe(c).flatMap(y => variantes(y, i)))].sort((a, b) => b.length - a.length) : [paraHira(c)]) if (r.startsWith(x, p)) { const z = vai(i + 1, p + x.length); if (z) return [{c, kj, x}, ...z]; } return null; };
  return vai(0, 0);
}
function engana(p, l) {
  const s = separa(p.w, p.r), fora = new Set([p.r, ...(TAMBEM[p.w] || '').split(' ')]), troca = [], som = [], oku = /[ぁ-ん]$/.test(p.w), fim = p.r.slice(-1), pode = x => !fora.has(x) && !PMAPA.has('w:' + p.w + '|' + x);
  if (s) s.forEach((y, i) => { if (!y.kj) return; const com = x => s.map((z, j) => j === i ? x : z.x).join(''), v = y.x[0], u = y.x.slice(-1), seg = s[i + 1];
    if (s.length > 1 || !oku) leiturasDe(y.c, 1).filter(x => x.length < 5 && !variantes(x, 1).includes(y.x) && (!oku || i < s.length - 2)).forEach(x => troca.push(com(x)));
    if (i && VOZ[v]) som.push(com(VOZ[v] + y.x.slice(1))); else if (i && SURDA[v]) som.push(com(SURDA[v] + y.x.slice(1)));
    if (s.length > 1 && !(oku && i === s.length - 2)) { if (/[ゅょおこそとのほもよろごぞどぼぽ]う$/.test(y.x)) som.push(com(y.x.slice(0, -1))); else if (/[ゅょ]$/.test(u) || (y.x.length === 1 && /[こそとほもよろごふゆ]/.test(u))) som.push(com(y.x + 'う'));
      if (seg && seg.kj && u === 'っ') { const b = leiturasDe(y.c).find(x => variantes(x, i).includes(y.x) && x !== y.x); if (b) som.push(com(b)); } else if (seg && seg.kj && y.x.length > 1 && /[つくち]$/.test(u) && /^[かきくけこさしすせそたちつてと]/.test(seg.x)) som.push(com(y.x.slice(0, -1) + 'っ')); } });
  const perto = d => mistura(l.filter(x => x.r !== p.r && Math.abs(x.r.length - p.r.length) <= d && (oku ? x.r.endsWith(fim) && /[ぁ-ん]$/.test(x.w) : !/[ぁ-ん]$/.test(x.w)) && (oku || [...x.w].some(c => p.w.includes(c)) || d)).map(x => x.r));
  const t = mistura(troca), m = mistura(som); return [...new Set([...(oku ? [...perto(0), ...m, ...t] : [...m.slice(0, 1), ...t.slice(0, 2), ...m.slice(1), ...t.slice(2)]), ...perto(0), ...perto(1), ...perto(2), ...mistura(l.filter(x => x.r !== p.r && Math.abs(x.r.length - p.r.length) < 2 && /[ぁ-ん]$/.test(x.w) === oku).map(x => x.r))])].filter(pode);
}
const FORMAS_T = {5: ['Polido (ます)', 'Forma て', 'Passado', 'Negativo', 'Polido passado', 'Desejo (たい)'], 4: ['Potencial', 'Volitivo', 'Passivo', 'Causativo', 'Condicional ば', 'Condicional たら', 'Forma て', 'Negativo', 'Imperativo', 'Causativo-passivo']};
const ADJ_T = ['Negativo', 'Passado', 'Passado negativo', 'Forma て', 'Advérbio', 'Condicional ば', 'Condicional', 'Excesso (すぎる)', 'Aparência (そう)'];
const G = {
  async particulas(c) {
    const l = (await frases()).filter(f => (c.nivel === 5 ? f.n >= 4 : f.n < 4) && f.tk.length < 15); let f, is;
    do { f = sorteia(l); is = f.tk.map((t, i) => [t.s.replace(/[、。？！」]/g, ''), i, t]).filter(([s, i, t]) => PART.includes(s) && i && t.cola && !/[。？！]$/.test(t.s)); } while (!is.length);
    const [p, i] = sorteia(is), er = mistura(PART.slice(0, 11).filter(x => x !== p && !CONFUNDE[p].includes(x)));
    return {perg: 'Qual partícula completa a frase?', h: `<p class="g fr ja">${htmlFrase(f, i)}</p><p>${esc(f.tr)}</p>`, ops: monta4(p, er, 1), duas: 1, fala: f.txt, nota: `<p class="ja">${htmlFrase(f)}</p><p><span lang="ja">${p}</span> ${DICA[p]}.</p>`, l: 'G'};
  },
  async conjugacao(c) {
    const l = (await palavras()).filter(p => p.n >= (c.nivel || 5) && /v\. (godan|ichidan|kuru)|adj\. (い|な)/.test(p.c) && !/pré-nominal|sufixo/.test(p.c)); let p, t, f, alvo, q;
    do { p = sorteia(l); t = tipoClasse(p); f = formasDe(p); const v = /godan|ichidan|kuru|suru/.test(t), quer = v ? FORMAS_T[c.nivel === 5 ? 5 : 4] : ADJ_T; q = sorteia(quer); alvo = f && f.find(x => x[0] === q); } while (!alvo);
    let er; const s = alvo[1];
    if (/^(Forma て|Passado)$/.test(q) && t === 'godan') { const b = p.w.slice(0, -1); er = (q === 'Passado' ? ['った', 'んだ', 'いた', 'した', 'いだ', 'きた', 'りた'] : ['って', 'んで', 'いて', 'して', 'いで', 'きて', 'りて']).map(x => b + x); }
    else er = f.filter(x => x[0] !== q && x[1] !== s && !/Nota|Dicionário|Presente$/.test(x[0])).map(x => x[1]);
    if (t === 'godan' && /る$/.test(p.w)) { const w = conjugate(p.w, p.r, 'ichidan').find(x => x[0] === q); if (w) er = [w[1], ...mistura(er)]; } else if (t === 'ichidan') { const w = conjugate(p.w, p.r, 'godan').find(x => x[0] === q); if (w) er = [w[1], ...mistura(er)]; } else er = mistura(er);
    return {perg: `Qual é a forma: ${q.toLowerCase()}?`, h: `<p class="g" lang="ja">${rubi(p.w, p.r)}</p><p>${esc(p.m)}</p><p class="nota">${TIPOS[t] || ''}</p>`, ops: monta4(s, er, 1), duas: 1, fala: (ensinaFormas(p.w, p.r, t, f), alvo[2]), nota: `<p><span lang="ja" style="font-size:21px">${rubi(alvo[1], alvo[2])}</span> <span class="ro">${esc(romaji(alvo[2]))}</span></p>`, id: p.id, l: 'G'};
  },
  async kanji(c) {
    await kanjis(); const l = (await palavras()).filter(p => p.n === (c.nivel || 5) && temKanji(p.w) && !/～/.test(p.w) && p.r.length > 1 && !/[ァ-ヶ]/.test(p.r)), p = sorteia(l);
    return {perg: 'Como se lê?', h: `<p class="g" lang="ja">${esc(p.w)}</p>`, ops: monta4(p.r, engana(p, l), 1), duas: 1, fala: p.r, w: p.w, nota: `<p><span lang="ja" style="font-size:21px">${rubi(p.w, p.r)}</span> ${esc(p.m)}</p>`, id: p.id, l: 'E'};
  },
  async significado(c) {
    const l = (await palavras()).filter(p => p.n === (c.nivel || 5) && !/～/.test(p.w)), p = sorteia(l), k = classes(p.c)[0], inv = c.dir === 'pt', f = x => classes(x.c)[0] === k;
    return inv ? {perg: 'Qual palavra corresponde?', h: `<p class="sig" style="font-size:27px">${esc(p.m)}</p>`, ops: monta4(p.w, outras(l, p, 'w', f), 1), duas: 1, fala: p.r, w: p.w, nota: `<p><span lang="ja" style="font-size:21px">${rubi(p.w, p.r)}</span> <span class="ro">${esc(romaji(p.r))}</span></p>`, id: p.id, l: 'V'}
      : {perg: 'O que significa?', h: `<p class="g" lang="ja">${rubi(p.w, p.r)}</p>`, ops: monta4(p.m, outras(l, p, 'm', f)), fala: p.r, w: p.w, nota: `<p><span lang="ja" style="font-size:21px">${rubi(p.w, p.r)}</span> <span class="ro">${esc(romaji(p.r))}</span></p>`, id: p.id, l: 'V'};
  },
  async escuta(c) {
    if (c.que === 'frases') { const l = (await frases()).filter(f => f.n >= 4 && f.tr.length < 70 && f.tk.length > 3), f = sorteia(l); return {perg: 'Ouça e escolha a tradução.', ouvir: f.txt, ops: monta4(f.tr, outras(l, f, 'tr', x => Math.abs(x.tk.length - f.tk.length) < 3)), fala: f.txt, nota: `<p class="ja">${htmlFrase(f)}</p>`, l: 'V'}; }
    const l = (await palavras()).filter(p => p.n >= 4 && p.r.length > 1 && !/～/.test(p.w)), p = sorteia(l);
    return {perg: 'Ouça e escolha o significado.', ouvir: p.r, ops: monta4(p.m, outras(l, p, 'm')), fala: p.r, w: p.w, nota: `<p><span lang="ja" style="font-size:21px">${rubi(p.w, p.r)}</span> <span class="ro">${esc(romaji(p.r))}</span></p>`, id: p.id, l: 'V'};
  },
  async gramatica(c) {
    await tudo(); const l = gramatica().filter(g => g.n === (c.nivel || 5)), g = sorteia(l);
    return {perg: 'Qual é o sentido deste padrão?', h: `<p class="g fr" lang="ja" style="font-size:29px;font-weight:700">${g.ph}</p>${g.ja ? `<p class="g fr ja" style="font-size:21px">${g.ja}</p>` : ''}`, ops: monta4(g.m, outras(l, g, 'm')), fala: g.ja ? g.ja.replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '') : '', nota: g.tr ? `<p>${esc(g.tr)}</p>` : '', id: `g:${g.n}:${g.p}`, l: 'G'};
  },
  async numeros() {
    const t = sorteia(['num', 'num', 'hora', 'dia', 'cont', 'cont']), jn = x => `<p class="g" lang="ja">${x}</p>`;
    if (t === 'hora') { const h = 1 + Math.floor(Math.random() * 12), r = HOURR[h] + 'じ'; const e = [DIG[h] + 'じ', {4: 'しじ', 7: 'ななじ', 9: 'きゅうじ'}[h], HOURR[h % 12 + 1] + 'じ', HOURR[(h + 5) % 12 + 1] + 'じ', HOURR[(h + 8) % 12 + 1] + 'じ'].filter(x => x && !x.startsWith('undefined')); return {perg: 'Como se diz esta hora?', h: jn(h + '時'), ops: monta4(r, e, 1), duas: 1, fala: r, w: '#', nota: `<p class="ro">${romaji(r)}, ${plural(h, 'hora', 'horas')}</p>`, l: 'G'}; }
    if (t === 'dia') { const d = Math.random() < .75 ? 1 + Math.floor(Math.random() * 10) : sorteia([14, 20, 24, 11, 17, 19]), r = DAYR[d]; return {perg: 'Como se lê este dia do mês?', h: jn(d + '日'), ops: monta4(r, [(readNumber(d) || {}).reading + 'にち', DAYR[d % 10 + 1], DAYR[(d + 3) % 10 + 1], DAYR[(d + 6) % 10 + 1]], 1), duas: 1, fala: r, w: '#', nota: `<p class="ro">${romaji(r)}, dia ${d}</p>`, l: 'G'}; }
    if (t === 'cont') { await linha('G'); const lin = $$('table', secao('numeros')).map(x => [...x.rows]).find(x => x[0].cells.length > 11).slice(1), row = sorteia(lin), i = 1 + Math.floor(Math.random() * 10), k = semRt(row.cells[0]), r = row.cells[i + 1].textContent.trim();
      const e = new Set(); for (const c2 of [...row.cells].slice(2, 13)) { const s = c2.textContent.trim(), suf = s.slice(-(s.match(/(にん|り|[ほぼぽ]ん|まい|[ひびぴ]き|さつ|こ|だい|[かが]い|さい|[はばぱ]い|[ふぷ]ん|[そぞ]く|[けげ]ん|とう)$/) || [''])[0].length || undefined); [DIG[i], {1: 'いっ', 6: 'ろっ', 8: 'はっ', 10: 'じゅっ'}[i], i === 10 ? 'じゅう' : null].filter(Boolean).forEach(b => suf && e.add(b + suf)); }
      e.delete(r); return {perg: `Como se conta: ${row.cells[1].textContent.replace(/\(.*/, '').trim()}?`, h: jn(i + k), ops: monta4(r, [...mistura([...e]).slice(0, 3), ...mistura([...row.cells].slice(2, 12).map(x => x.textContent.trim()))], 1), duas: 1, fala: r, w: '#', nota: `<p class="ro">${romaji(r)}</p>`, l: 'G'}; }
    const n = sorteia([() => 11 + Math.floor(Math.random() * 89), () => 100 * (1 + Math.floor(Math.random() * 9)) + Math.floor(Math.random() * 10) * 10, () => 1000 * (1 + Math.floor(Math.random() * 9)) + 100 * Math.floor(Math.random() * 10), () => 1e4 * (1 + Math.floor(Math.random() * 99)), () => 1e6 * (1 + Math.floor(Math.random() * 9))])(), r = readNumber(n).reading;
    const v = [n * 10, Math.max(1, Math.round(n / 10)), n + (n > 999 ? 1000 : n > 99 ? 100 : 10), n + (n > 9999 ? 1e4 : n > 99 ? 200 : 1), n > 99 ? n - 100 : n - 1].filter(x => x > 0 && x !== n).map(x => readNumber(x).reading);
    return {perg: 'Como se lê?', h: `<p class="g">${nfmt(n)}</p>`, ops: monta4(r, mistura(v), 1), fala: r, w: '#', nota: `<p class="ro">${esc(romaji(emPartes(r)))}</p><p lang="ja">${readNumber(n).kanji}</p>`, l: 'G'};
  },
  async frases(c) {
    const l = (await frases()).filter(f => (c.nivel === 5 ? f.n >= 4 : f.n < 4) && f.tk.length > 3 && f.tk.length < 10 && !/[「―]/.test(f.txt)); return {monta: sorteia(l), perg: 'Monte a frase em japonês.', l: 'G'};
  }
};
const TREINOS = {
  kana: {t: 'Kana'}, particulas: {t: 'Partículas', ops: [{k: 'nivel', v: [[5, 'Frases simples'], [3, 'Avançadas']]}], pad: {nivel: 5}}, conjugacao: {t: 'Conjugação', ops: [{k: 'nivel', v: [[5, 'Formas básicas'], [4, 'Todas as formas']]}], pad: {nivel: 5}},
  kanji: {t: 'Ler kanji', ops: [niveis('nivel', [5, 4, 3, 2])], pad: {nivel: 5}}, significado: {t: 'Significado', ops: [niveis('nivel', [5, 4, 3, 2]), {k: 'dir', v: [['ja', 'Do japonês'], ['pt', 'Do português']]}], pad: {nivel: 5, dir: 'ja'}},
  escuta: {t: 'Escuta', ops: [{k: 'que', v: [['palavras', 'Palavras'], ['frases', 'Frases']]}], pad: {que: 'palavras'}}, frases: {t: 'Montar frases', ops: [{k: 'nivel', v: [[5, 'Frases simples'], [3, 'Avançadas']]}], pad: {nivel: 5}}, numeros: {t: 'Números'},
  simulado: {t: 'Simulado JLPT', ops: [niveis('nivel', [5, 4, 3, 2])], pad: {nivel: 5}, tot: 20}
};
/* composição do simulado, por seção */
const SECOES = n => [...Array(5).fill(['Kanji', 'kanji']), ...Array(5).fill(['Vocabulário', 'significado']), ...Array(6).fill(['Gramática', 'gramatica']), ...Array(4).fill(['Partículas', 'particulas'])].map(([s, g], i) => ({s, g, c: {nivel: g === 'particulas' ? (n >= 4 ? 5 : 3) : n, dir: i % 2 ? 'pt' : 'ja'}}));

/* ---------- rodada ---------- */
let qz = null;
async function treino(k) {
  const T = TREINOS[k], v = $('#v-praticar');
  if (k === 'kana') { v.dataset.l = 'E'; v.innerHTML = `<div class="sessao"><div class="ss-topo"><a class="fechar" href="#praticar" aria-label="Sair"></a><h2 style="flex:1;font:700 21px/1.2 var(--f)">Kana</h2></div><div id="kn"></div></div>`; scrollTo(0, 0); montaQuizKana($('#kn')); return; }
  qz = {k, T, c: Object.assign({}, T.pad, estado.le('cfg:' + k, {})), n: 0, ok: 0, tot: T.tot || 10, er: [], sec: {}};
  if (k === 'simulado') qz.plano = SECOES(qz.c.nivel);
  scrollTo(0, 0); pergunta();
}
async function testeEstacao(id) {
  await linha(EST.get(id).l); const c = secao(id), ps = [];
  const vs = $$('.vi', c).map(vocab).filter(v => !/[〜/]/.test(v.w)), gs = $$('.gi', c), xs = $$('.ex', c).filter(x => $('.tr', x));
  const doV = p => ({perg: 'O que significa?', h: `<p class="g" lang="ja" style="font-size:${p.w.length > 7 ? 30 : 44}px">${rubi(p.w, p.r)}</p>`, ops: monta4(p.m, mistura(vs.filter(x => !mesmoSentido(x.m, p.m))).map(x => x.m)), fala: p.r, w: p.w, nota: `<p class="ro">${esc(romaji(p.r))}</p>`, l: EST.get(id).l});
  const doG = g => ({perg: 'Qual é o sentido deste padrão?', h: `<p class="g fr" lang="ja" style="font-size:28px;font-weight:700">${$('.gp', g).innerHTML}</p><p class="g fr ja" style="font-size:21px">${$('.ja', g).innerHTML}</p>`, ops: monta4($('.gm', g).textContent, mistura(gs).map(x => $('.gm', x).textContent)), nota: `<p>${esc($('.tr', g).textContent)}</p>`, l: 'G'});
  const doX = x => ({perg: 'Qual é a tradução?', h: `<p class="g fr ja">${$('.ja', x).innerHTML}</p>`, ops: monta4($('.tr', x).textContent, mistura(xs).map(y => $('.tr', y).textContent)), fala: semRt($('.ja', x)), nota: $('.nt', x) ? `<p>${$('.nt', x).innerHTML}</p>` : '', l: EST.get(id).l});
  const pool = [...mistura(vs).slice(0, 5).map(p => () => doV(p)), ...mistura(gs).slice(0, 5).map(g => () => doG(g)), ...mistura(gs.length ? [] : xs).slice(0, 5).map(x => () => doX(x))];
  qz = {k: 'estacao', est: id, T: {t: 'Teste da estação'}, c: {}, n: 0, ok: 0, tot: 5, er: [], sec: {}, lista: mistura(pool).slice(0, 5)}; qz.tot = qz.lista.length;
  troca('praticar', 'inicio'); scrollTo(0, 0); pergunta();
}
async function pergunta() {
  const z = qz, v = $('#v-praticar'); if (z.n >= z.tot) { placar(); return; }
  if (!z.pronta) v.innerHTML = '<div class="carregando">Preparando…</div>';
  let p; try { if (z.lista) p = z.lista[z.n](); else if (z.plano) { const s = z.plano[z.n]; p = await G[s.g](s.c); p.sec = s.s; } else { let g = 0; do p = await G[z.k](z.c); while (g++ < 8 && z.vistas && z.vistas.has(p.fala)); } }
  catch (e) { v.innerHTML = '<div class="carregando"><p>Não consegui preparar o treino. Confira a conexão.</p><a class="bt" href="#praticar">Voltar</a></div>'; return; }
  if (qz !== z || vista !== 'praticar') return; z.pronta = 1; z.p = p; (z.vistas = z.vistas || new Set()).add(p.fala); v.dataset.l = p.l;
  const cfg = !z.n && z.T.ops ? z.T.ops.map(o => `<div class="rolar" style="margin:0 0 12px" data-cfg="${o.k}">${o.v.map(([x, t]) => `<button type="button" class="pilula" data-x="${x}" aria-pressed="${String(z.c[o.k]) === String(x)}">${t}</button>`).join('')}</div>`).join('') : '';
  const sai = z.est ? `<a class="fechar" href="#${z.est}" aria-label="Sair"></a>` : '<a class="fechar" href="#praticar" aria-label="Sair"></a>';
  v.innerHTML = `<div class="sessao"><div class="ss-topo">${sai}<div class="barra"><i style="width:${100 * z.n / z.tot}%"></i></div><span>${z.n + 1} de ${z.tot}</span></div>${cfg}<p class="perg">${p.sec ? p.sec + ': ' : ''}${esc(p.perg)}</p>` + (p.monta ? telaMonta(p.monta) :
    `<div class="cartao" style="min-height:${p.ouvir ? 150 : 210}px">${p.ouvir ? `<button type="button" class="ouvir" data-fala="${esc(p.ouvir)}" data-w="${esc(p.w || '')}" style="width:92px;height:92px;transform-origin:center" aria-label="Ouvir de novo"></button>` : p.h}</div><div class="ops${p.duas ? ' duas' : ''}">${p.ops.map((o, i) => `<button type="button" data-o="${i}"${o.ja ? ' lang="ja"' : ''}>${esc(o.t)}</button>`).join('')}</div>`) + '<div class="retorno" id="qz-r"></div></div>';
  prontos(v); if (p.ouvir) fala(p.ouvir, null, 0, p.w);
}
function responde(i) {
  const p = qz.p; if (p.dada != null) return; p.dada = i; const ok = p.ops[i].ok;
  $$('.sessao > .ops button', $('#v-praticar')).forEach((b, j) => { b.disabled = true; if (p.ops[j].ok) b.classList.add('bom'); else if (j === i) b.classList.add('mau'); });
  if (!p.ouvir) fala(p.fala, null, 0, p.w); conta(ok, p.nota, p.ops.find(o => o.ok).t);
}
function conta(ok, nota, certa) {
  const z = qz, p = z.p; if (ok) z.ok++; else z.er.push({p, certa}); if (p.sec) { const s = z.sec[p.sec] = z.sec[p.sec] || [0, 0]; s[1]++; if (ok) s[0]++; }
  $('#qz-r').innerHTML = `<p style="font-weight:700;color:var(--${ok ? 'certo' : 'errado'})">${ok ? sorteia(['Certo!', 'Isso mesmo.', 'Exato.', 'Muito bem.']) : 'Não foi desta vez.'}</p>${nota || ''}<button type="button" class="bt forte" id="qz-segue">${z.n + 1 < z.tot ? 'Próxima' : 'Ver o resultado'}</button>`;
  prontos($('#qz-r')); $('#qz-segue').scrollIntoView({block: 'nearest', behavior: calmo ? 'auto' : 'smooth'});
}
function placar() {
  const z = qz, pc = Math.round(100 * z.ok / z.tot), ids = z.er.map(e => e.p.id).filter(Boolean); presenca(z.tot);
  const rec = estado.le('rec:' + z.k, 0); if (!z.est && pc > rec) estado.poe('rec:' + z.k, pc);
  const bom = pc >= 60, sec = Object.entries(z.sec);
  $('#v-praticar').innerHTML = `<div class="sessao"><div class="placar">${pc >= 60 ? GATO : ''}<b>${z.ok}/${z.tot}</b><p>${z.est ? (bom ? 'Passagem liberada.' : 'Vale reler a estação e tentar de novo.') : z.k === 'simulado' ? (bom ? `Neste ritmo, o N${z.c.nivel} está ao alcance.` : `O N${z.c.nivel} ainda pede mais estudo. Veja abaixo onde.`) : pc === 100 ? 'Rodada perfeita!' : bom ? 'Boa rodada.' : 'Errar faz parte: repita e veja a diferença.'}</p></div>
    ${sec.length ? `<div class="hbars">${sec.map(([s, [a, b]]) => `<div class="hb" style="grid-template-columns:110px minmax(0,1fr) 44px"><b>${s}</b><div class="barra" style="height:16px"><i style="width:${100 * a / b}%"></i></div><span class="v">${a}/${b}</span></div>`).join('')}</div>` : ''}
    ${z.er.length ? `<h2 class="t" style="font:700 21px/1.2 var(--f);margin-top:18px">Para rever</h2><ul class="erros">${z.er.map(e => `<li>${e.p.nota || ''}${e.p.ops ? `<span class="nota">Resposta: <span${/[ぁ-ヶ一-鿿]/.test(e.certa) ? ' lang="ja"' : ''}>${esc(e.certa)}</span></span>` : ''}</li>`).join('')}</ul>` : ''}
    <div class="ops">${z.est ? `<button type="button" class="bt cor" id="qz-carimba">${bom ? 'Carimbar e voltar' : 'Voltar à estação'}</button>` : '<button type="button" class="bt forte" id="qz-dnv">Mais uma rodada</button>'}${ids.length ? '<button type="button" class="bt" id="qz-guarda">Pôr os erros na revisão</button>' : ''}${z.est ? '' : '<a class="bt" href="#praticar">Voltar a Praticar</a>'}</div></div>`;
  prontos($('#v-praticar')); scrollTo(0, 0);
}
/* montar frases */
function telaMonta(f) {
  const ps = f.tk.map((t, i) => ({i, h: t.h, s: t.s})); f.ps = mistura(ps); f.uso = [];
  return `<p class="sig" style="font:650 21px/1.35 var(--f);text-align:center;margin-bottom:14px">${esc(f.tr)}</p><div class="monta" id="mt"></div><div class="pecas" id="pc">${f.ps.map((p, i) => `<button type="button" class="peca" data-p="${i}" lang="ja">${p.h}</button>`).join('')}</div><button type="button" class="bt forte" id="mt-ok" style="width:100%;margin-top:16px" disabled>Conferir</button>`;
}
function pintaMonta() { const f = qz.p.monta; $('#mt').innerHTML = f.uso.map(i => `<button type="button" class="peca" data-t="${i}" lang="ja">${f.ps[i].h}</button>`).join(''); $$('#pc .peca').forEach((b, i) => b.classList.toggle('usada', f.uso.includes(i))); $('#mt-ok').disabled = f.uso.length < f.ps.length; }
function confereMonta() {
  const f = qz.p.monta, u = f.uso.map(i => f.ps[i].s).join(''), c = f.tk.map(t => t.s).join(''); let ok = u === c, alt = false;
  if (!ok) { /* outra ordem de blocos também vale, se o verbo segue no fim e quem modifica segue ligado */
    const B = []; f.tk.forEach(t => { if (t.cola || !B.length) B[Math.max(0, B.length - 1)] = (B.length ? B[B.length - 1] : '') + t.s; else B.push(t.s); });
    const lig = []; B.forEach((b, i) => { const s = b.replace(/[、。]/g, ''); if (lig.length && lig[lig.length - 1].m) { const x = lig[lig.length - 1]; x.s += b; x.m = /[のなるたい]$|^[このあど]の$/.test(s) && i < B.length - 1; } else lig.push({s: b, m: /[のなるたい]$|^[こそあど]の$/.test(s) && i < B.length - 1}); });
    const ult = lig.pop().s; if (u.endsWith(ult)) { let r = u.slice(0, -ult.length); const l = lig.map(x => x.s).sort((a, b) => b.length - a.length); const tenta = (r, l) => !r ? !l.length : l.some((x, i) => r.startsWith(x) && tenta(r.slice(x.length), l.filter((_, j) => j !== i))); alt = ok = !/、/.test(c) && tenta(r, l); }
  }
  $$('#mt .peca,#pc .peca').forEach(b => b.disabled = true); $('#mt-ok').remove(); fala(f.txt); qz.p.nota = `<p class="ja">${htmlFrase(f)}</p><p>${esc(f.tr)}</p>`;
  conta(ok, `${alt ? '<p>Essa ordem também é possível. A mais comum:</p>' : ''}<p class="ja">${htmlFrase(f)}</p>`, c);
}
$('#v-praticar').addEventListener('click', e => {
  const t = e.target; if (!qz) return;
  const o = t.closest('.ops [data-o]'); if (o) { responde(+o.dataset.o); return; }
  if (t.closest('#qz-segue')) { qz.n++; pergunta(); return; }
  const c = t.closest('[data-cfg] button'); if (c) { const k = c.parentElement.dataset.cfg, x = c.dataset.x; qz.c[k] = isNaN(+x) ? x : +x; estado.poe('cfg:' + qz.k, {...qz.c}); treino(qz.k); return; }
  const p = t.closest('#pc .peca'); if (p) { qz.p.monta.uso.push(+p.dataset.p); pintaMonta(); return; }
  const m = t.closest('#mt .peca'); if (m) { const u = qz.p.monta.uso; u.splice(u.indexOf(+m.dataset.t), 1); pintaMonta(); return; }
  if (t.closest('#mt-ok')) { confereMonta(); return; }
  if (t.closest('#qz-dnv')) { treino(qz.k); return; }
  const g = t.closest('#qz-guarda'); if (g) { qz.er.forEach(x => x.p.id && estado.poe('meu:' + x.p.id, 1)); g.disabled = true; g.textContent = 'Guardados em “Meus itens”'; atualizaDevidos(); return; }
  if (t.closest('#qz-carimba')) { const id = qz.est; if (qz.ok / qz.tot >= .6) { estado.poe('carimbo:' + id, Date.now()); pintaCarimbos(); rolarPara = 'fim'; } if (location.hash === '#' + id) { pintaFim(id, true); rota(); } else location.hash = '#' + id; pintaFim(id, true); }
});

/* ---------- quiz de kana ---------- */
const ALT = {shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi', 'di'], zu: ['du'], wo: ['o'], n: ['nn', "n'"], sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'], ja: ['jya', 'zya'], ju: ['jyu', 'zyu'], jo: ['jyo', 'zyo']};
function montaQuizKana(d) {
  const st = Object.assign({script: 'h', sets: {b: true, d: false, y: false}, mode: 'mc', ok: 0, no: 0, streak: 0, best: 0, miss: []}, disco.le('quiz', {})); let cur = null, ult = null, dada = false, T0 = 0;
  const ch = (g, v, t) => `<button type="button" class="pilula" data-g="${g}" data-v="${v}">${t}</button>`;
  d.innerHTML = `<div class="rolar" style="margin:0 0 8px">${ch('script', 'h', 'ひらがな')}${ch('script', 'k', 'カタカナ')}${ch('script', 'hk', 'Os dois')}</div><div class="rolar" style="margin:0 0 14px">${ch('sets', 'b', 'Básicos')}${ch('sets', 'd', '゛ e ゜')}${ch('sets', 'y', 'Combinados')}${ch('mode', 'mc', 'Escolher')}${ch('mode', 'type', 'Digitar')}</div>
    <div class="cartao" style="min-height:190px"><span class="g um" lang="ja" id="kq"></span></div><div id="ki"></div><p class="retorno" id="kf" style="min-height:30px;font-weight:650" role="status"></p><p id="ks" class="nota"></p><div class="pilulas" id="km" style="margin-top:8px"></div>`;
  const base = () => { let p = []; if (st.sets.b) p.push(...KB.flatMap(x => semVazio(x[1]))); if (st.sets.d) p.push(...KD.flatMap(x => semVazio(x[1]))); if (st.sets.y) p.push(...[...KY].flatMap(k => ['ゃ', 'ゅ', 'ょ'].map(y => k + y))); if (!p.length) p = KB.flatMap(x => semVazio(x[1])); const r = p.map(k => [k, rk(k)]); return st.script === 'h' ? r : st.script === 'k' ? r.map(([k, x]) => [h2k(k), x]) : r.concat(r.map(([k, x]) => [h2k(k), x])); };
  const sinc = () => { $$('[data-g]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === 'sets' ? !!st.sets[b.dataset.v] : st[b.dataset.g] === b.dataset.v)); $('#ks', d).textContent = `${plural(st.ok, 'certo', 'certos')}, ${plural(st.no, 'errado', 'errados')}. Sequência ${st.streak}, recorde ${st.best}.`; $('#km', d).innerHTML = st.miss.length ? '<span class="nota">Voltam mais vezes:</span>' + st.miss.slice(0, 12).map(k => `<button type="button" class="kc" data-k="${k}" style="width:46px;min-height:44px"><b lang="ja" style="font-size:22px">${k}</b></button>`).join('') : ''; disco.grava('quiz', st); };
  const prox = () => {
    const p = base(), er = p.filter(([k]) => st.miss.includes(k)); for (let i = 0; i < 6; i++) { cur = er.length && Math.random() < .3 ? sorteia(er) : sorteia(p); if (!ult || cur[0] !== ult) break; } ult = cur[0]; dada = false; T0 = Date.now();
    $('#kq', d).textContent = cur[0]; $('#kf', d).textContent = '';
    if (st.mode === 'mc') { const o = new Set([cur[1]]); let g = 0; while (o.size < 4 && g++ < 200) o.add(sorteia(p)[1]); $('#ki', d).innerHTML = `<div class="ops duas">${mistura([...o]).map(x => `<button type="button" data-a="${x}">${x}</button>`).join('')}</div>`; }
    else { $('#ki', d).innerHTML = '<input class="digita" id="kd" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="rōmaji e Enter" aria-label="Digite o rōmaji" style="margin-top:14px;text-align:center">'; if (d.id === 'kn') $('#kd', d).focus({preventScroll: true}); }
  };
  const ve = a => { if (dada) return; dada = true; a = a.trim().toLowerCase(); const ok = a === cur[1] || (ALT[cur[1]] || []).includes(a), f = $('#kf', d), s = ((Date.now() - T0) / 1000).toFixed(1).replace('.', ',');
    if (ok) { st.ok++; st.streak++; st.best = Math.max(st.best, st.streak); st.miss = st.miss.filter(k => k !== cur[0]); f.innerHTML = `<span style="color:var(--certo)">Certo: ${cur[0]} = ${cur[1]}, em ${s} s</span>`; } else { st.no++; st.streak = 0; st.miss = [cur[0], ...st.miss.filter(k => k !== cur[0])].slice(0, 24); f.innerHTML = `<span style="color:var(--errado)">${cur[0]} é “${cur[1]}”</span>`; }
    $$('[data-a]', d).forEach(b => { if (b.dataset.a === cur[1]) b.classList.add('bom'); else if (b.dataset.a === a) b.classList.add('mau'); }); fala(cur[0]); sinc(); if (st.ok % 10 === 1) presenca(1); setTimeout(() => { if (dada && d.isConnected) prox(); }, ok ? 850 : 1900); };
  d.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g) { if (g.dataset.g === 'sets') { st.sets[g.dataset.v] = !st.sets[g.dataset.v]; if (!Object.values(st.sets).some(Boolean)) st.sets.b = true; } else st[g.dataset.g] = g.dataset.v; sinc(); prox(); return; } const a = e.target.closest('[data-a]'); if (a) ve(a.dataset.a); });
  d.addEventListener('keydown', e => { if (e.target.id === 'kd' && e.key === 'Enter') { e.preventDefault(); if (dada) prox(); else if (e.target.value.trim()) ve(e.target.value); } });
  sinc(); prox();
}

/* ---------- escrita à mão ----------
   Cada traço é comparado ao do KanjiVG: posição, direção e forma, com tolerância de dedo. */
let ec = null;
const ESC_SETS = [['h', 'Hiragana'], ['k', 'Katakana'], ['5', 'Kanji N5'], ['4', 'N4'], ['3', 'N3'], ['2', 'N2'], ['1', 'N1']];
const amostra = (d, n = 24) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(); return Array.from({length: n}, (_, i) => { const q = p.getPointAtLength(L * i / (n - 1)); return [q.x, q.y]; }); };
const reamostra = (ps, n = 24) => { const ac = [0]; for (let i = 1; i < ps.length; i++) ac.push(ac[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1])); const L = ac[ac.length - 1] || 1, o = []; let j = 0; for (let i = 0; i < n; i++) { const a = L * i / (n - 1); while (j < ac.length - 2 && ac[j + 1] < a) j++; const t = (a - ac[j]) / ((ac[j + 1] - ac[j]) || 1); o.push([ps[j][0] + (ps[j + 1] ? (ps[j + 1][0] - ps[j][0]) * t : 0), ps[j][1] + (ps[j + 1] ? (ps[j + 1][1] - ps[j][1]) * t : 0)]); } return o; };
const media = (a, b) => a.reduce((s, p, i) => s + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;
const centro = a => { const x = a.reduce((s, p) => s + p[0], 0) / a.length, y = a.reduce((s, p) => s + p[1], 0) / a.length; return a.map(p => [p[0] - x, p[1] - y]); };
const compr = a => a.reduce((s, p, i) => i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0, 0);
function confereTraco(meu, ref) {
  if (meu.length < 2) return compr(ref) < 14 ? 'ok' : 'curto';
  const a = reamostra(meu), d = media(a, ref), inv = media(a.slice().reverse(), ref), f = media(centro(a), centro(ref)), la = compr(a), lr = compr(ref);
  if (inv < d * .6 && inv < 20 && lr > 14) return 'direção';
  if (la < lr * .4 && lr > 16) return 'curto';
  return d < 17 && f < Math.max(9, lr * .17) && Math.hypot(a[0][0] - ref[0][0], a[0][1] - ref[0][1]) < 30 ? 'ok' : 'forma';
}
async function abreEscrita() {
  const v = $('#v-praticar'), c = Object.assign({set: 'h', guia: true}, estado.le('cfg:escrita', {})); v.dataset.l = 'E'; v.innerHTML = '<div class="carregando">Afiando o pincel…</div>'; scrollTo(0, 0);
  try {
    let l; if (c.set === 'h' || c.set === 'k') { await tracosKana(); l = [...KB, ...KD].flatMap(x => semVazio(x[1])).map(x => c.set === 'k' ? h2k(x) : x); if (ec && ec.um && ec.um.length) { l = ec.um; } }
    else { await kanjis(); l = KAN.filter(k => k.n === +c.set).map(k => k.k); }
    ec = {c, l: ec && ec.um ? ec.um : mistura(l).slice(0, 10), i: 0, er: 0, res: [], um: null}; if (temKanji(ec.l.join(''))) await kanjis(); await letra();
  } catch (e) { v.innerHTML = '<div class="carregando"><p>Não consegui carregar os traços. Confira a conexão.</p><a class="bt" href="#praticar">Voltar</a></div>'; }
}
function escreveUm(g) { ec = {um: [g]}; if (location.hash === '#praticar-escrita') rota(); else location.hash = '#praticar-escrita'; }
async function letra() {
  const v = $('#v-praticar'); if (ec.i >= ec.l.length) { fimEscrita(); return; }
  const g = ec.l[ec.i], ps = await tracosDeQualquer(g); if (hashAntes !== 'praticar-escrita') return;
  if (!ps) { ec.i++; letra(); return; }
  ec.g = g; ec.ps = ps; ec.refs = ps.map(p => amostra(p)); ec.n = 0; ec.falhas = 0; ec.erLetra = 0;
  const k = KMAPA && KMAPA.get(g), kn = KINFO[g];
  v.innerHTML = `<div class="sessao"><div class="ss-topo"><a class="fechar" href="#praticar" aria-label="Sair"></a><div class="barra"><i style="width:${100 * ec.i / ec.l.length}%"></i></div><span>${ec.i + 1} de ${ec.l.length}</span></div>
    ${!ec.i ? `<div class="rolar" style="margin:0 0 12px" id="ec-s">${ESC_SETS.map(([s, t]) => `<button type="button" class="pilula" data-s="${s}" aria-pressed="${ec.c.set === s}">${t}</button>`).join('')}</div>` : ''}
    <div class="esc-info"><button type="button" class="ouvir" data-fala="${esc(k ? (k.kun[0] || k.on[0]).replace(/[()\-]/g, '') : g)}" data-w="${esc(g)}" aria-label="Ouvir"></button><div><b>${k ? esc(k.m.slice(0, 2).join(', ')) : rk(g)}</b><br><span class="nota">${k ? `<span lang="ja">${esc([...k.on.slice(0, 2), ...k.kun.slice(0, 2)].join('、'))}</span>, ` : kn && kn.w ? `<span lang="ja">${esc(kn.w)}</span> ${esc(kn.m)}, ` : ''}${plural(ps.length, 'traço', 'traços')}</span></div></div>
    <div class="quadro" id="qd" aria-label="Quadro para escrever ${g}"><svg viewBox="0 0 109 109"><path class="gr" d="M54.500 3V106M3 54.500H106"/><g id="qg">${ec.c.guia ? ps.map(p => `<path class="fa" d="${esc(p)}"/>`).join('') : ''}</g><g id="qt"></g><g id="qv"></g></svg></div>
    <p class="retorno" id="ec-r" role="status" style="text-align:center;min-height:54px;font-weight:600">${ec.c.guia ? 'Siga a sombra, na ordem certa.' : 'De memória. Se travar, peça a dica.'}</p>
    <div class="pilulas" style="justify-content:center"><button type="button" class="pilula" id="ec-g" aria-pressed="${ec.c.guia}">Sombra</button><button type="button" class="pilula" id="ec-d">Dica</button><button type="button" class="pilula" id="ec-z">Recomeçar</button><button type="button" class="pilula" id="ec-p">Pular</button></div></div>`;
  const q = $('#qd'), vivo = $('#qv'); let pts = null;
  const xy = e => { const r = q.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
  const des = () => { vivo.innerHTML = pts && pts.length ? `<path class="meu" d="M${pts.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')}${pts.length < 2 ? 'h.1' : ''}"/>` : ''; };
  q.addEventListener('pointerdown', e => { if (ec.n >= ec.ps.length) return; e.preventDefault(); try { q.setPointerCapture(e.pointerId); } catch (x) {} pts = [xy(e)]; des(); });
  q.addEventListener('pointermove', e => { if (!pts) return; const n = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (n.length ? n : [e]).forEach(x => { const p = xy(x), u = pts[pts.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > .8) pts.push(p); }); des(); });
  const solta = () => { if (!pts) return; const m = pts; pts = null; traco(m); }; q.addEventListener('pointerup', solta); q.addEventListener('pointercancel', () => { pts = null; des(); });
}
const tracosDeQualquer = async g => { const t = (await tracosKana()).get(g); return t || (await kanjis(), tracosDe(g)); };
function dicaTraco() { const p = ec.ps[ec.n]; if (!p) return; const g = $('#qv'); g.innerHTML = `<path class="di" d="${esc(p)}"/>`; const x = g.firstChild, L = x.getTotalLength(); if (!calmo && x.animate) { x.style.strokeDasharray = L; x.animate([{strokeDashoffset: L}, {strokeDashoffset: 0}], {duration: Math.max(420, L * 11), easing: 'ease-in-out'}); } }
function traco(m) {
  const r = confereTraco(m, ec.refs[ec.n]), msg = $('#ec-r');
  if (r === 'ok') {
    $('#qt').insertAdjacentHTML('beforeend', `<path class="ti" d="${esc(ec.ps[ec.n])}"/>`); $('#qv').innerHTML = ''; ec.n++; ec.falhas = 0;
    if (ec.n < ec.ps.length) { msg.textContent = `Traço ${ec.n} de ${ec.ps.length}.`; return; }
    ec.res.push([ec.g, ec.erLetra]); msg.innerHTML = `<span style="color:var(--certo)">${ec.erLetra ? 'Completo.' : 'Perfeito, na ordem certa!'}</span>`; fala($('.esc-info .ouvir').dataset.fala, null, 0, ec.g);
    setTimeout(() => { if (vista === 'praticar' && $('#qd')) { ec.i++; letra(); } }, 1300);
  } else {
    ec.falhas++; ec.erLetra++; const v = $('#qv .meu'); if (v) v.setAttribute('class', 'ruim'); setTimeout(() => { const x = $('#qv .ruim'); if (x) x.remove(); if (ec.falhas >= 2) dicaTraco(); }, 340);
    const o = ec.refs.findIndex((x, i) => i > ec.n && confereTraco(m, x) === 'ok');
    msg.innerHTML = `<span style="color:var(--errado)">${r === 'direção' ? 'Forma certa, direção trocada: comece pela outra ponta.' : o > 0 ? `Esse é o ${o + 1}º traço. Falta o ${ec.n + 1}º antes.` : r === 'curto' ? 'Traço curto demais.' : 'Ainda não. Tente de novo.'}</span>`;
  }
}
function fimEscrita() {
  const um = ec.l.length === 1, p = ec.res.filter(x => !x[1]).length; presenca(ec.res.length || 1);
  $('#v-praticar').innerHTML = `<div class="sessao"><div class="placar">${GATO}<b>${p}/${ec.l.length}</b><p>${um ? (p ? 'Escrito sem nenhum erro.' : 'Escrito. Repita sem a sombra para fixar.') : 'escritos sem nenhum erro'}</p></div><div class="kgrade">${ec.res.map(([g, e]) => `<button type="button" data-um="${g}"><b lang="ja">${g}</b><span>${e ? plural(e, 'erro', 'erros') : 'perfeito'}</span></button>`).join('')}</div><div class="ops"><button type="button" class="bt forte" id="ec-n">${um ? 'Escrever de novo' : 'Mais dez'}</button><a class="bt" href="#praticar">Voltar a Praticar</a></div></div>`; scrollTo(0, 0);
}
$('#v-praticar').addEventListener('click', e => {
  const t = e.target; if (!ec || !ec.l) return;
  const s = t.closest('#ec-s [data-s]'); if (s) { estado.poe('cfg:escrita', {...ec.c, set: s.dataset.s}); ec = null; abreEscrita(); return; }
  if (t.closest('#ec-g')) { ec.c.guia = !ec.c.guia; estado.poe('cfg:escrita', {...ec.c}); letra(); }
  else if (t.closest('#ec-d')) { ec.erLetra++; dicaTraco(); } else if (t.closest('#ec-z')) letra(); else if (t.closest('#ec-p')) { ec.i++; letra(); }
  else if (t.closest('#ec-n')) { ec = ec.l.length === 1 ? {um: ec.l} : null; abreEscrita(); }
  const u = t.closest('[data-um]'); if (u) { ec = {um: [u.dataset.um]}; abreEscrita(); }
});
