// Estantes e busca da biblioteca. O mesmo código serve à lista da página principal e a /biblioteca/
const EN = document.documentElement.lang === 'en', t_ = (pt, en) => EN ? en : pt, CASA = EN ? '/en/biblioteca/' : '/biblioteca/', V = (() => { try { return new URL(import.meta.url).search } catch { return '' } })();
const PARADAS = new Set((EN ? 'a about above after again all also am an and any are as at be because been before being below between both but by can could did do does down each few for from further had has have he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your' : 'a ao aos aquela aquelas aquele aqueles aquilo as ate cada com como da das de dela delas dele deles depois do dos e ela elas ele eles em entre era essa essas esse esses esta estas este estes eu foi for foram ha isso isto ja la lhe lhes mais mas me mesmo meu minha muito na nao nas nem no nos nossa nosso num numa o os ou para pela pelas pelo pelos por porque qual quando que quem se seja sem ser seu seus sua suas so sao tambem tao te tem tinha um uma umas uns voce voces').split(' '));
const simples = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// singular aproximado. A mesma regra existe em ferramentas/texto.py: mudou aqui, mude lá
const um = p => { if (p.length < 4 || p.at(-1) !== 's' || p.at(-2) === 's' || p === 'deus' || p === 'zeus' || /[^aeo]us$|[^aeou]is$/.test(p)) return p; for (const [a, b] of [['oes', 'ao'], ['aes', 'ao'], ['ais', 'al'], ['eis', 'el'], ['ois', 'ol'], ['uis', 'ul'], ['ns', 'm'], ['res', 'r'], ['zes', 'z']]) if (p.endsWith(a) && p.length > a.length + 1) return p.slice(0, -a.length) + b; return p.slice(0, -1) };
const raiz = p => { if (EN) return p.length < 4 || !p.endsWith('s') || 'sui'.includes(p.at(-2)) ? p : p.endsWith('ies') && p.length > 4 ? p.slice(0, -3) + 'y' : p.slice(0, -1); const r = um(p); return r.length > 4 && r.endsWith('re') ? r.slice(0, -1) : r };      // árvore e árvores
const no = t => t.normalize('NFC').toLowerCase().replace(/[\p{L}\p{N}]+/gu, w => w === 'nó' || w === 'nós' ? 'noh' : w);      // o nó da corda não é o “no” que a busca ignora
const palavras = t => (simples(no(t)).match(/[a-z0-9]+/g) || []).filter(p => !PARADAS.has(p) && (p.length > 1 || /\d/.test(p))).map(raiz);
const limpo = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------------------------------------------------------------- índice: capítulos de uma vez, texto completo por letra
let ind = null; const letras = {};
const pega = f => fetch(CASA + 'busca/' + f + '.json' + V).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json() });
export const indice = () => ind ||= pega('indice').then(L => { const S = []; L.forEach((l, k) => { S.push({ k, i: '', t: '', w: [] }); for (const [i, t, n] of l.cap) S.push({ k, i, t, n: n || 2, w: palavras(t) }) }); return { L, S } }).catch(e => { ind = null; throw e });
const letra = c => letras[c] ||= pega(c).catch(() => { delete letras[c]; return {} });

/** procura em títulos, assuntos, capítulos e no texto. livros: [{id, nome, busca, txt}] na ordem do índice */
export async function procura(q, livros) {
  const T = [...new Set(palavras(q))].slice(0, 6); if (!T.length) return null; const [{ S }, ...P] = await Promise.all([indice(), ...T.map(t => letra(/\d/.test(t[0]) ? '0' : t[0]))]); const N = S.length, D = livros.map(() => ({ p: 0, tem: new Set(), cap: new Set(), s: new Map() }));
  T.forEach((t, n) => {
    const exato = t.length < 6 && (t in P[n] || S.some(s => s.w.includes(t)) || livros.some(l => palavras(l.nome + ' ' + l.busca + ' ' + l.txt).includes(t)));      // “cor” não traz “corda”; “corr”, ainda sendo digitado, traz
    const casa = w => w === t ? 1 : t.length > 2 && !exato && w.startsWith(t) ? .6 : 0, ach = new Map();
    for (const w in P[n]) { const f = casa(w); if (!f) continue; let a = 0; for (const d of P[n][w]) { a += d; const s = a >> 1, v = f * (a & 1 ? 1.7 : 1); if (v > (ach.get(s) || 0)) ach.set(s, v) } }
    const raro = Math.log(1 + N / (4 + ach.size));      // palavra que aparece em todo canto vale menos
    S.forEach((s, j) => { const h = Math.max(0, ...s.w.map(casa)); if (h) ach.set(j, (ach.get(j) || 0) + h * (s.n === 2 ? 9 : 7) / (1 + .06 * s.w.length)) });
    for (const [j, v] of ach) { const d = D[S[j].k]; if (!d) continue; d.tem.add(n); const s = d.s.get(j) || { v: 0, n: 0 }; s.v += v * raro; s.n++; d.s.set(j, s) }
    livros.forEach((l, k) => { const melhor = x => Math.max(0, ...palavras(x).map(casa)), a = melhor(l.nome), b = melhor(l.busca), c = melhor(l.txt); if (a || b || c) { D[k].tem.add(n); D[k].cap.add(n); D[k].p += raro * (a * 60 + b * 34 + c * 14) } });
  });
  const R = D.map((d, k) => { if (d.tem.size < T.length) return null; const s = [...d.s].map(([j, x]) => ({ ...S[j], v: x.v * x.n * x.n, q: x.n })).sort((a, b) => b.v - a.v); return { k, p: d.p + s.slice(0, 5).reduce((a, x) => a + x.v, 0) + Math.min(12, s.length * .3), junto: d.cap.size === T.length || s.some(x => x.q === T.length), cap: s.filter(x => x.i).slice(0, 3) } }).filter(Boolean).sort((a, b) => b.junto - a.junto || b.p - a.p);
  const j = R.filter(x => x.junto).length; return j > 2 ? R.slice(0, j) : R;      // com várias palavras, vale o livro que fala delas no mesmo capítulo
}
// o que não é livro, mas mora no mesmo site
const APPS_EN = { matematica: ['Mathematics Compendium', 'math algebra geometry calculus trigonometry equation'], fisica: ['Physics Compendium', 'mechanics optics electricity'], quimica: ['Chemistry Compendium', 'molecule periodic table'], japones: ['Complete Guide to Japanese', 'hiragana katakana kanji japan'], xadrez: ['Chess', 'xadrez'], poker: ['Poker for champions', 'cards'], calistenia: ['Calisthenics from zero', 'training push-up muscle bar abs workout'], ferias: ['Holidays at two and a half', 'play games toddler'] };
const APPS = [['matematica', 'Compêndio de Matemática', 'álgebra geometria cálculo trigonometria equação'], ['fisica', 'Compêndio de Física', 'mecânica óptica eletricidade'], ['quimica', 'Compêndio de Química', 'molécula tabela periódica'], ['japones', 'Guia Completo de Japonês', 'hiragana katakana kanji japão'], ['xadrez', 'Xadrez', 'chess'], ['poker', 'Poker para campeões', 'cartas'], ['calistenia', 'Calistenia do zero', 'treino flexão musculação barra abdominal'], ['ferias', 'Férias aos 2 anos e meio', 'brincadeira brincar']].map(([id, nome, w]) => ({ id, nome: EN ? APPS_EN[id][0] : nome, w: palavras(EN ? APPS_EN[id].join(' ') : id + ' ' + w) }));
const marca = (t, T) => t.split(/([\p{L}\p{N}]+)/u).map(p => T.some(q => { const w = raiz(simples(no(p))); return w === q || q.length > 2 && w.startsWith(q) }) ? `<mark>${limpo(p)}</mark>` : limpo(p)).join('');

// ---------------------------------------------------------------- liga um bloco .bib da página
export function liga(bib) {
  if (bib.viva) return bib.viva; const $ = s => bib.querySelector(s), $$ = s => [...bib.querySelectorAll(s)], campo = $('.bib-busca input'), limpa = $('.bib-busca button'), conta = $('.bib-conta'), achados = $('.bib-achados'), temas = $$('.bib-temas [data-e]'), paineis = $$('.bib-painel');
  const itens = $$('.bib-painel [data-l]'), livros = itens.map(a => ({ id: a.dataset.l, el: a, nome: a.querySelector('b').textContent, txt: a.querySelector('span').textContent, busca: a.dataset.b, e: a.closest('.bib-painel').dataset.e })), abas = $('.bib-temas').dataset.modo === 'abas'; bib.classList.add('viva');
  // ordem do índice = ordem do acervo; na página ela é a mesma, estante por estante
  function escolhe(e, foco) { if (!abas) return; temas.forEach(t => { const s = t.dataset.e === e; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; if (s && foco) t.focus() }); paineis.forEach(p => p.hidden = p.dataset.e !== e); bib.dataset.aberta = e }
  if (abas) {
    temas.forEach((t, i) => { t.addEventListener('click', () => { if (campo.value) { campo.value = ''; busca() } escolhe(t.dataset.e) }); t.addEventListener('keydown', ev => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (d) { ev.preventDefault(); escolhe(temas[(i + d + temas.length) % temas.length].dataset.e, true) } }) });
    escolhe(temas[0].dataset.e);
  }
  let vez = 0, espera = 0;
  async function busca() {
    const q = campo.value.trim(), n = ++vez; limpa.hidden = !campo.value; bib.classList.toggle('buscando', !!palavras(q).length);
    if (!palavras(q).length) { achados.replaceChildren(); conta.textContent = ''; temas.forEach(t => t.classList.remove('sem')); return }
    let r; try { r = await procura(q, livros) } catch { if (n === vez) conta.textContent = t_('A busca não carregou. Confira a internet e tente de novo.', 'The search did not load. Check your connection and try again.'); return } if (n !== vez) return;
    const T = palavras(q), tem = new Set(r.map(x => livros[x.k].e)); temas.forEach(t => t.classList.toggle('sem', !tem.has(t.dataset.e)));
    const app = APPS.filter(a => a.w.some(w => T.some(t => w === t || t.length > 3 && w.startsWith(t)))), extra = app.map(a => { const li = document.createElement('li'); li.className = 'bib-nada'; li.innerHTML = `${t_('No mesmo site', 'On the same site')}: <a href="/${a.id}/">${a.nome}</a>`; return li });
    if (!r.length) { conta.textContent = t_(`Nenhum livro fala de “${q}”.`, `No book talks about “${q}”.`); const li = document.createElement('li'); li.className = 'bib-nada'; li.innerHTML = t_('Tente outra palavra ou <a href="/#contato">peça este assunto</a>.', 'Try another word or <a href="/en/#contato">request this topic</a>.'); achados.replaceChildren(...(app.length ? extra : [li])); return }
    conta.textContent = t_(r.length === 1 ? `1 livro fala de “${q}”` : `${r.length} livros falam de “${q}”`, r.length === 1 ? `1 book talks about “${q}”` : `${r.length} books talk about “${q}”`);
    achados.replaceChildren(...extra, ...r.map((x, o) => { const l = livros[x.k], li = document.createElement('li'), a = l.el.cloneNode(true); a.removeAttribute('id'); li.append(a); if (x.cap.length && o < 9) { const u = document.createElement('ul'); u.className = 'bib-caps'; u.innerHTML = x.cap.map(c => `<li><a href="${CASA}${l.id}/#${encodeURIComponent(c.i)}">${marca(c.t, T)}</a></li>`).join(''); li.append(u) } return li }));
  }
  campo.addEventListener('input', () => { clearTimeout(espera); limpa.hidden = !campo.value; if (!campo.value.trim()) busca(); espera = setTimeout(busca, 110) });
  campo.addEventListener('focus', () => { indice().catch(() => { }) }, { once: true });
  campo.addEventListener('keydown', e => { if (e.key === 'Escape' && campo.value) { e.stopPropagation(); campo.value = ''; busca() } });
  $('.bib-busca').addEventListener('submit', e => { e.preventDefault(); clearTimeout(espera); busca(); campo.blur() });
  limpa.addEventListener('click', () => { campo.value = ''; busca(); campo.focus() });
  return bib.viva = { busca: t => { campo.value = t; return busca() }, escolhe, campo };
}
