'use strict';
/* Motores puros: exemplos de kana, conjugação, números, datas e eras. */
const KINFO = {};
('あ安あめ:chuva|い以いぬ:cão|う宇うみ:mar|え衣えき:estação|お於おちゃ:chá|か加かさ:guarda-chuva|き幾きって:selo|く久くつ:sapato|け計けむり:fumaça|こ己こども:criança|' +
 'さ左さかな:peixe|し之しお:sal|す寸すし:sushi|せ世せんせい:professor|そ曽そら:céu|た太たまご:ovo|ち知ちず:mapa|つ川つき:lua|て天て:mão|と止とり:pássaro|' +
 'な奈なつ:verão|に仁にく:carne|ぬ奴ぬいぐるみ:bicho de pelúcia|ね祢ねこ:gato|の乃のり:alga nori|は波はな:flor|ひ比ひと:pessoa|ふ不ふゆ:inverno|へ部へや:quarto|ほ保ほん:livro|' +
 'ま末まど:janela|み美みず:água|む武むし:inseto|め女め:olho|も毛もり:floresta|や也やま:montanha|ゆ由ゆき:neve|よ与よる:noite|ら良らいねん:ano que vem|り利りんご:maçã|' +
 'る留るす:ausência (não estar em casa)|れ礼れきし:história|ろ呂ろうそく:vela|わ和わたし:eu|を遠ほんをよむ:ler um livro (partícula)|ん无みかん:tangerina|' +
 'が がっこう:escola|ぎ ぎんこう:banco|ぐ ぐあい:estado, condição|げ げんき:disposto, bem|ご ごはん:arroz cozido, refeição|ざ ざっし:revista|じ じしょ:dicionário|ず ずっと:o tempo todo|ぜ ぜんぶ:tudo|ぞ ぞう:elefante|' +
 'だ だいがく:universidade|ぢ はなぢ:sangramento nasal|づ つづく:continuar|で でんしゃ:trem|ど どうぶつ:animal|ば ばしょ:lugar|び びょういん:hospital|ぶ ぶどう:uva|べ べんきょう:estudo|ぼ ぼうし:chapéu|' +
 'ぱ いっぱい:cheio|ぴ えんぴつ:lápis|ぷ きっぷ:bilhete|ぺ ぺこぺこ:faminto|ぽ さんぽ:passeio|きゃ きゃく:cliente|きゅ きゅうり:pepino|きょ きょう:hoje|しゃ しゃしん:foto|しゅ しゅくだい:lição de casa|' +
 'しょ しょくじ:refeição|ちゃ おちゃ:chá|ちゅ ちゅうい:atenção|ちょ ちょっと:um pouco|にゃ こんにゃく:konnyaku|にゅ ぎゅうにゅう:leite|ひゃ ひゃく:cem|ひょ ひょう:tabela; granizo|みゃ みゃく:pulso|みょ みょうじ:sobrenome|' +
 'りゃ りゃく:abreviação|りゅ りゅう:dragão|りょ りょこう:viagem|ぎゃ ぎゃく:inverso|ぎゅ ぎゅうにく:carne bovina|ぎょ きんぎょ:peixinho dourado|じゃ じゃま:estorvo|じゅ じゅぎょう:aula|じょ じょうず:habilidoso|' +
 'びょ びょうき:doença|ぴょ はっぴょう:apresentação|びゃ さんびゃく:trezentos|ぴゃ ろっぴゃく:seiscentos').split('|').forEach(x => {
  const [a, m] = x.split(':');
  const sp = a.indexOf(' ');
  let k, o, w;
  if (sp > 0) { k = a.slice(0, sp); o = ''; w = a.slice(sp + 1); } else { k = a[0]; o = a[1]; w = a.slice(2); }
  KINFO[k] = {o, w, m};
});
('ア阿アイス:sorvete|イ伊イタリア:Itália|ウ宇ウイルス:vírus|エ江エアコン:ar-condicionado|オ於オレンジ:laranja|カ加カメラ:câmera|キ幾キロ:quilo|ク久クラス:turma|ケ介ケーキ:bolo|コ己コーヒー:café|' +
 'サ散サッカー:futebol|シ之シャツ:camisa|ス須スープ:sopa|セ世セーター:suéter|ソ曽ソファ:sofá|タ多タクシー:táxi|チ千チーズ:queijo|ツ川ツアー:excursão|テ天テレビ:televisão|ト止トマト:tomate|' +
 'ナ奈ナイフ:faca|ニ仁ニュース:notícia|ヌ奴ヌードル:macarrão (noodle)|ネ祢ネクタイ:gravata|ノ乃ノート:caderno|ハ八ハンバーガー:hambúrguer|ヒ比ヒーター:aquecedor|フ不フランス:França|ヘ部ヘリコプター:helicóptero|ホ保ホテル:hotel|' +
 'マ末マスク:máscara|ミ三ミルク:leite|ム牟ムービー:filme|メ女メール:e-mail|モ毛モデル:modelo|ヤ也タイヤ:pneu|ユ由ユニフォーム:uniforme|ヨ與ヨーグルト:iogurte|ラ良ラジオ:rádio|リ利リモコン:controle remoto|' +
 'ル流ルール:regra|レ礼レストラン:restaurante|ロ呂ロボット:robô|ワ和ワイン:vinho|ヲ乎ヲ:quase só em textos antigos|ン尓パン:pão (do português)|' +
 'ガ ガス:gás|ギ ギター:violão|グ グラス:copo|ゲ ゲーム:jogo|ゴ ゴルフ:golfe|ザ ピザ:pizza|ジ ジュース:suco|ズ ズボン:calça|ゼ ゼロ:zero|ゾ ゾーン:zona|ダ ダンス:dança|デ デパート:loja de departamentos|ド ドア:porta|' +
 'バ バス:ônibus|ビ ビール:cerveja|ブ ブラジル:Brasil|ベ ベッド:cama|ボ ボタン:botão (do português)|パ パン:pão (do português)|ピ ピアノ:piano|プ プール:piscina|ペ ペン:caneta|ポ ポスト:caixa de correio|' +
 'キャ キャンプ:acampamento|キュ バーベキュー:churrasco|シャ シャワー:chuveiro|シュ シューズ:tênis (calçado)|ショ ショッピング:compras|チャ チャンス:chance|チュ チューリップ:tulipa|チョ チョコレート:chocolate|' +
 'ニュ ニュース:notícia|ヒュ ヒューズ:fusível|ミャ ミャンマー:Mianmar|ミュ ミュージカル:musical|リュ リュック:mochila|ギャ ギャグ:piada|ギョ ギョーザ:guioza|ジャ ジャズ:jazz|ジュ ジュース:suco|ジョ ジョギング:corrida (jogging)|' +
 'ビュ レビュー:resenha|ピュ コンピューター:computador|ファ ファイル:arquivo|フィ フィルム:filme (película)|フェ カフェ:café (lugar)|フォ フォーク:garfo|フュ フュージョン:fusão|ティ パーティー:festa|ディ ディナー:jantar|' +
 'トゥ タトゥー:tatuagem|デュ デュエット:dueto|ウィ ウィンドウ:janela (de computador)|ウェ ウェブ:web|ウォ ウォッチ:relógio|ヴァ ヴァイオリン:violino|ヴィ ヴィーナス:Vênus|ヴ ヴ:som “vu”|ヴェ ヴェネツィア:Veneza|ヴォ ヴォーカル:vocal|' +
 'シェ シェフ:chef|ジェ ジェット:jato|チェ チェック:verificação|ツァ モーツァルト:Mozart|ツォ カンツォーネ:canção italiana|クァ クァルテット:quarteto|グァ グァテマラ:Guatemala').split('|').forEach(x => {
  const [a, m] = x.split(':');
  const sp = a.indexOf(' ');
  let k, o, w;
  if (sp > 0) { k = a.slice(0, sp); o = ''; w = a.slice(sp + 1); } else { k = a[0]; o = a[1]; w = a.slice(2); }
  KINFO[k] = {o, w, m};
});

/* ---------- conjugação ---------- */
const GA = {う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら'};
const GI = {う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り'};
const GE = {う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ'};
const GO = {う: 'お', く: 'こ', ぐ: 'ご', す: 'そ', つ: 'と', ぬ: 'の', ぶ: 'ぼ', む: 'も', る: 'ろ'};
const GTE = {う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して'};
const GODAN_RU = '帰る 返る 入る 走る 知る 切る 要る 減る 蹴る 滑る 喋る 限る 参る 握る 散る 焦る 照る 茂る 湿る 練る 陥る 嘲る 覆る 翻る 遮る 罵る 捻る 弄る 混じる 交じる 甦る 蘇る 煎る 侮る 耽る 漲る 詰る 毟る 齧る 捩じる 野次る 愚痴る 遮る 入る 茂る 走る'.split(' ');
const NA_I = ['きれい', '綺麗', 'きらい', '嫌い', 'ゆうめい', '有名', 'ていねい', '丁寧', 'しつれい', '失礼', 'とくい', '得意', 'あいまい', '曖昧', 'さいわい', '幸い', 'ふめい', '不明', 'せいけつ'];
function detectType(w, r) {
  if (/する$/.test(w)) return 'suru';
  if (/(来る|くる)$/.test(w) && (w === 'くる' || /来る$/.test(w))) return 'kuru';
  if (NA_I.includes(w) || /[なだ]$/.test(w) && !/[るうくぐすつぬぶむ]$/.test(w)) return 'na';
  if (/い$/.test(w) && !/[いきぎしちにひびみりえけげせてねへべめれ]い$/.test(r || w)) return 'i';
  if (/い$/.test(w)) return 'i';
  if (/る$/.test(w)) {
    if (GODAN_RU.some(g => w.endsWith(g))) return 'godan';
    const pr = (r || w).slice(-2, -1);
    return /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]/.test(pr) ? 'ichidan' : 'godan';
  }
  if (/[うくぐすつぬぶむ]$/.test(w)) return 'godan';
  return /[ぁ-ゖ]$/.test(w) ? 'na' : 'na';
}
function conjugate(W, R, type) {
  const F = [];
  const add = (label, w, r, note) => F.push([label, w, r, note || '']);
  if (type === 'i' || type === 'na') {
    if (type === 'i') {
      const ii = /(いい|良い|よい)$/.test(W) && (R.endsWith('いい') || R.endsWith('よい'));
      const sw = ii ? (W.endsWith('いい') ? W.slice(0, -2) + 'よ' : W.slice(0, -1)) : W.slice(0, -1);
      const sr = ii ? R.slice(0, -2) + 'よ' : R.slice(0, -1);
      const nai = /ない$/.test(R) && R.length <= 3;
      const A = (lab, suf, note) => add(lab, sw + suf, sr + suf, note);
      add('Presente', W, R, 'forma de dicionário'); add('Presente polido', W + 'です', R + 'です');
      A('Negativo', 'くない'); A('Negativo polido', 'くないです', 'ou 〜くありません');
      A('Passado', 'かった'); A('Passado polido', 'かったです');
      A('Passado negativo', 'くなかった'); A('Passado negativo polido', 'くなかったです', 'ou 〜くありませんでした');
      A('Forma て', 'くて', 'liga frases: “… e …”'); A('Advérbio', 'く', 'ex.: 〜く なる = tornar-se');
      A('Condicional ば', 'ければ'); A('Condicional たら', 'かったら');
      add('Aparência (そう)', (ii || nai) ? sw + 'さそう' : sw + 'そう', (ii || nai) ? sr + 'さそう' : sr + 'そう', 'parece …');
      A('Excesso (すぎる)', 'すぎる', 'demais'); A('Substantivo (さ)', 'さ', 'grau, medida');
      A('Tornar-se', 'くなる');
    } else {
      const b = W.replace(/[なだ]$/, ''), br = R.replace(/[なだ]$/, '');
      const A = (lab, suf, note) => add(lab, b + suf, br + suf, note);
      A('Presente', 'だ'); A('Presente polido', 'です'); A('Antes de substantivo', 'な', 'ex.: 〜な ひと');
      A('Negativo', 'じゃない', 'formal: 〜ではない'); A('Negativo polido', 'じゃありません', 'ou 〜ではありません / 〜じゃないです');
      A('Passado', 'だった'); A('Passado polido', 'でした');
      A('Passado negativo', 'じゃなかった'); A('Passado negativo polido', 'じゃありませんでした');
      A('Forma て', 'で'); A('Advérbio', 'に', 'ex.: 〜に なる = tornar-se');
      A('Condicional', 'なら', 'ou 〜だったら'); A('Aparência (そう)', 'そう'); A('Excesso (すぎる)', 'すぎる'); A('Substantivo (さ)', 'さ');
    }
    return F;
  }
  let neg, masu, te, ta, pot, pas, cau, caupas, vol, imp, ba, extra = [];
  if (type === 'suru') {
    const pw = W.slice(0, -2), pr = R.slice(0, -2);
    const S = suf => [pw + suf, pr + suf];
    neg = S('しない'); masu = S('します'); te = S('して'); ta = S('した'); pot = S('できる'); pas = S('される'); cau = S('させる'); caupas = S('させられる'); vol = S('しよう'); imp = S('しろ'); ba = S('すれば');
    extra.push(['Imperativo escrito', ...S('せよ'), 'formal/escrito']);
  } else if (type === 'kuru') {
    const kan = /来る$/.test(W);
    const pw = W.slice(0, -2), pr = R.slice(0, -2);
    const K = (kana, suf) => [pw + (kan ? '来' : kana) + suf, pr + kana + suf];
    neg = K('こ', 'ない'); masu = K('き', 'ます'); te = K('き', 'て'); ta = K('き', 'た'); pot = K('こ', 'られる'); pas = K('こ', 'られる'); cau = K('こ', 'させる'); caupas = K('こ', 'させられる'); vol = K('こ', 'よう'); imp = K('こ', 'い'); ba = K('く', 'れば');
    W = K('く', 'る')[0];
  } else if (type === 'ichidan') {
    const sw = W.slice(0, -1), sr = R.slice(0, -1);
    const S = suf => [sw + suf, sr + suf];
    neg = S('ない'); masu = S('ます'); te = S('て'); ta = S('た'); pot = S('られる'); pas = S('られる'); cau = S('させる'); caupas = S('させられる'); vol = S('よう'); imp = S('ろ'); ba = S('れば');
    extra.push(['Potencial coloquial', ...S('れる'), 'ら抜き言葉: muito comum na fala']);
  } else {
    const e = W.slice(-1), sw = W.slice(0, -1), sr = R.slice(0, -1);
    if (!GA[e]) return null;
    const S = suf => [sw + suf, sr + suf];
    const iku = /行く$/.test(W) || /^(いく|ゆく)$/.test(R) || /ていく$/.test(R);
    const tou = /(問う|請う|乞う|恋う)$/.test(W);
    const aru = /^(ある|有る|在る)$/.test(W);
    const hon = /(いらっしゃる|おっしゃる|くださる|なさる|ござる)$/.test(R);
    const tt = iku ? 'って' : tou ? 'うて' : GTE[e];
    neg = aru ? ['ない', 'ない'] : S(GA[e] + 'ない');
    masu = S((hon ? 'い' : GI[e]) + 'ます'); te = S(tt); ta = S(tt.slice(0, -1) + (tt.endsWith('で') ? 'だ' : 'た'));
    pot = S(GE[e] + 'る'); pas = S(GA[e] + 'れる'); cau = S(GA[e] + 'せる');
    caupas = S(GA[e] + (e === 'す' ? 'せられる' : 'される')); vol = S(GO[e] + 'う'); imp = S(hon ? 'い' : GE[e]); ba = S(GE[e] + 'ば');
    if (e !== 'す') extra.push(['Causativo-passivo longo', ...S(GA[e] + 'せられる'), 'forma completa, mais formal']);
    if (hon) extra.push(['Nota', W, R, 'verbo honorífico: radical em い (〜います, 〜い)']);
  }
  const base = (lab, p, note) => add(lab, p[0], p[1], note);
  const stemOf = p => [p[0].slice(0, -2), p[1].slice(0, -2)]; // 〜ます → radical
  const ms = stemOf(masu);
  const nb = [neg[0].slice(0, -1), neg[1].slice(0, -1)]; // 〜な
  add('Dicionário (presente)', W, R, 'informal; também futuro');
  base('Negativo', neg, 'não faz');
  add('Passado', ta[0], ta[1], 'fez');
  add('Passado negativo', nb[0] + 'かった', nb[1] + 'かった', 'não fez');
  base('Polido (ます)', masu, 'faz (formal)');
  add('Polido negativo', ms[0] + 'ません', ms[1] + 'ません');
  add('Polido passado', ms[0] + 'ました', ms[1] + 'ました');
  add('Polido passado negativo', ms[0] + 'ませんでした', ms[1] + 'ませんでした');
  add('Radical (連用形)', ms[0], ms[1], 'base para 〜たい, 〜ながら, 〜に行く…');
  base('Forma て', te, 'conecta; pedidos com ください');
  add('Forma て negativa', nb[0] + 'いで', nb[1] + 'いで', 'sem fazer; 〜ないでください = não faça');
  add('Progressivo/estado (ている)', te[0] + 'いる', te[1] + 'いる', 'está fazendo / resultado');
  add('Desejo (たい)', ms[0] + 'たい', ms[1] + 'たい', 'quero fazer');
  add('Volitivo', vol[0], vol[1], 'vamos…; pretendo… (com と思う)');
  add('Volitivo polido', ms[0] + 'ましょう', ms[1] + 'ましょう', 'vamos…');
  base('Potencial', pot, 'conseguir / poder fazer');
  base('Passivo', pas, 'ser feito; também respeitoso');
  base('Causativo', cau, 'fazer/deixar alguém fazer');
  base('Causativo-passivo', caupas, 'ser obrigado a fazer');
  base('Condicional ば', ba, 'se …');
  add('Condicional ば negativo', nb[0] + 'ければ', nb[1] + 'ければ', 'se não …');
  add('Condicional たら', ta[0] + 'ら', ta[1] + 'ら', 'se/quando …');
  add('Enumeração (たり)', ta[0] + 'り', ta[1] + 'り', 'faz coisas como …');
  add('Simultâneo (ながら)', ms[0] + 'ながら', ms[1] + 'ながら', 'enquanto faz');
  base('Imperativo', imp, 'rude; ordens, placas');
  add('Imperativo suave', ms[0] + 'なさい', ms[1] + 'なさい', 'pais/professores');
  add('Proibitivo', W + 'な', R + 'な', 'não faça! (rude)');
  extra.forEach(x => add(...x));
  return F;
}

/* ---------- números ---------- */
const DIG = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const KDIG = '〇一二三四五六七八九';
const HUN = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const THO = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
function group4(n, big) {
  const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
  let r = [];
  if (th) r.push(th === 1 && big ? 'いっせん' : THO[th]);
  if (h) r.push(HUN[h]);
  if (t) r.push((t === 1 ? '' : DIG[t]) + 'じゅう');
  if (o) r.push(DIG[o]);
  return r;
}
function kanjiGroup(n) {
  const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
  let s = '';
  if (th) s += (th > 1 ? KDIG[th] : '') + '千';
  if (h) s += (h > 1 ? KDIG[h] : '') + '百';
  if (t) s += (t > 1 ? KDIG[t] : '') + '十';
  if (o) s += KDIG[o];
  return s;
}
function readNumber(str) {
  let s = String(str).replace(/[\s.,_]/g, m => m === ',' ? '.' : (m === '.' ? '.' : ''));
  s = String(str).trim().replace(/\s|_/g, '');
  let neg = false;
  if (s.startsWith('-')) { neg = true; s = s.slice(1); }
  let [ip, dp] = s.replace(/\./g, '|').split(/[|,]/).length > 2 ? [s.replace(/[.,]/g, ''), ''] : s.split(/[.,]/);
  if (!/^\d+$/.test(ip || '') || (dp && !/^\d+$/.test(dp))) return null;
  ip = ip.replace(/^0+(?=\d)/, '');
  if (ip.length > 16) return {err: 'Até 16 dígitos (menos de 1 京).'};
  const units = [['', ''], ['まん', '万'], ['おく', '億'], ['ちょう', '兆']];
  const groups = [];
  for (let i = ip.length; i > 0; i -= 4) groups.unshift(parseInt(ip.slice(Math.max(0, i - 4), i), 10));
  let rd = [], kj = '', mix = '';
  groups.forEach((g, gi) => {
    const u = groups.length - 1 - gi;
    if (!g) return;
    let parts = group4(g, u > 0);
    if (u === 3) { // 兆: いっちょう, はっちょう, じゅっちょう
      const lastp = parts[parts.length - 1];
      if (lastp === 'いち') parts[parts.length - 1] = 'いっ';
      else if (lastp === 'はち') parts[parts.length - 1] = 'はっ';
      else if (lastp && lastp.endsWith('じゅう') && g % 10 === 0) parts[parts.length - 1] = lastp.slice(0, -1) + 'っ';
    }
    if (u > 0 && g === 1 && u !== 3) parts = ['いち'];
    if (u === 3 && g === 1) parts = ['いっ'];
    rd.push(parts.join('') + units[u][0]);
    kj += (g === 1 && u > 0 ? '一' : kanjiGroup(g)) + units[u][1];
    mix += g + units[u][1];
  });
  if (!rd.length) { rd = ['ゼロ']; kj = '零'; mix = '0'; }
  let rdec = '', kdec = '';
  if (dp) { rdec = 'てん' + [...dp].map(d => d === '0' ? 'ゼロ' : DIG[+d]).join(''); kdec = '・' + [...dp].map(d => KDIG[+d]).join(''); }
  const reading = (neg ? 'マイナス' : '') + rd.join('') + rdec;
  return {reading, kanji: (neg ? 'マイナス' : '') + kj + kdec, mixed: (neg ? '−' : '') + mix + (dp ? '.' + dp : ''), groups: rd};
}

/* separa a leitura de um número nas casas, para respirar: いちおく にせん さんびゃく… */
const emPartes = k => k.replace(/(マイナス|ちょう|おく|まん|てん|[せぜ]ん|[ひびぴ]ゃく)(?=.)/g, '$1 ');

/* ---------- datas, horas e eras ---------- */
const DAYR = ['', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか', 'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか',
  'じゅうごにち', 'じゅうろくにち', 'じゅうしちにち', 'じゅうはちにち', 'じゅうくにち', 'はつか', 'にじゅういちにち', 'にじゅうににち', 'にじゅうさんにち', 'にじゅうよっか', 'にじゅうごにち',
  'にじゅうろくにち', 'にじゅうしちにち', 'にじゅうはちにち', 'にじゅうくにち', 'さんじゅうにち', 'さんじゅういちにち'];
const MONR = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
const WK = [['日', 'にちようび', 'domingo'], ['月', 'げつようび', 'segunda'], ['火', 'かようび', 'terça'], ['水', 'すいようび', 'quarta'], ['木', 'もくようび', 'quinta'], ['金', 'きんようび', 'sexta'], ['土', 'どようび', 'sábado']];
const HOURR = ['れい', 'いち', 'に', 'さん', 'よ', 'ご', 'ろく', 'しち', 'はち', 'く', 'じゅう', 'じゅういち', 'じゅうに'];
const ERAS = [['令和', 'れいわ', '2019-05-01'], ['平成', 'へいせい', '1989-01-08'], ['昭和', 'しょうわ', '1926-12-25'], ['大正', 'たいしょう', '1912-07-30'], ['明治', 'めいじ', '1868-01-25']];
function yearReading(y) {
  const r = readNumber(String(y));
  let s = r ? r.reading : String(y);
  if (y % 10 === 4 && Math.floor(y / 10) % 10 !== 1 || y === 4) s = s.replace(/よん$/, 'よ');
  if (y % 100 === 14) s = s.replace(/よん$/, 'よ');
  return s + 'ねん';
}
function minuteReading(m) {
  if (m === 0) return '';
  const t = Math.floor(m / 10), o = m % 10;
  const tens = t ? (t === 1 ? '' : DIG[t]) + 'じゅう' : '';
  if (o === 0) return tens.slice(0, -1) + 'っぷん';
  const OM = ['', 'いっぷん', 'にふん', 'さんぷん', 'よんぷん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん', 'きゅうふん'];
  return tens + OM[o];
}
function eraOf(d) {
  const iso = d.toISOString ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
  for (const [k, r, start] of ERAS) if (iso >= start) {
    const n = d.getFullYear() - +start.slice(0, 4) + 1;
    return {k, r, n, label: k + (n === 1 ? '元' : n) + '年', read: r + (n === 1 ? 'がんねん' : yearReading(n))};
  }
  return null;
}
