// Peças dos livros: perguntas com explicação, listas para marcar, contas e anotações dos exercícios.
// O que a pessoa responde fica só no aparelho dela (localStorage, chave "bib-pecas").
const EN = document.documentElement.lang === 'en', t_ = (pt, en) => EN ? en : pt;
const livro = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop(), CHAVE = 'bib-pecas';
const tudo = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {} } catch { return {} } }, le = k => tudo()[livro]?.[k];
const grava = (k, v) => { try { const o = tudo(); (o[livro] ||= {})[k] = v; if (v === null) delete o[livro][k]; localStorage.setItem(CHAVE, JSON.stringify(o)); return true } catch { return false } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e };
const mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };

// ---------------------------------------------------------------- perguntas
for (const casa of document.querySelectorAll('.pc-quiz')) {
  const Q = JSON.parse(casa.parentElement.querySelector('.pc-dados').textContent); let fila, k, certas, erradas;
  const comeca = lista => { fila = lista; k = certas = 0; erradas = []; mostra() };
  const mostra = foco => {
    const q = fila[k], c = el('div', 'pc-q'), onde = el('p', 'pc-onde', t_(`Pergunta ${k + 1} de ${fila.length}`, `Question ${k + 1} of ${fila.length}`)), p = el('p', 'pc-p', q.p), ops = el('div', 'pc-ops'), r = el('div', 'pc-r'); p.tabIndex = -1; r.setAttribute('role', 'status');
    ops.setAttribute('role', 'group'); ops.setAttribute('aria-label', t_('Respostas', 'Answers')); const certa = q.o[0];
    for (const t of mistura(q.o)) { const b = el('button', '', t); b.type = 'button'; ops.append(b); b.onclick = () => {
      const ok = t === certa; ok ? certas++ : erradas.push(q); for (const x of ops.children) { x.disabled = true; if (x.textContent === certa) x.className = 'certa' } if (!ok) b.className = 'errada';
      const m = el('p'), s = el('strong', '', ok ? t_('Isso. ', 'That’s it. ') : t_('Ainda não. ', 'Not yet. ')); m.style.margin = 0; m.append(s, q.r + ' '); if (q.i) { const a = el('a', '', t_('Rever no livro', 'Review in the book')); a.href = q.i; m.append(a) } r.append(m);
      const n = el('button', 'pc-bt', k + 1 < fila.length ? t_('Próxima', 'Next') : t_('Ver o resultado', 'See the result')); n.type = 'button'; n.onclick = () => { k++; k < fila.length ? mostra(true) : fim() }; r.append(n); n.focus({ preventScroll: true }) } }
    const f = el('div', 'pc-fio'), i = el('i'); i.style.width = k / fila.length * 100 + '%'; f.append(i); c.append(onde, p, ops, r, f); casa.replaceChildren(c); if (foco) p.focus({ preventScroll: true });
  };
  const fim = () => {
    const c = el('div', 'pc-q'), t = fila.length, inteiro = t === Q.length; if (inteiro) grava('teste', { c: certas, t, d: Date.now() });
    const p = el('p', 'pc-p', `${certas} ${t_('de', 'of')} ${t}`), x = el('p', '', certas === t ? t_('Tudo certo. Volte daqui a alguns dias: lembrar de novo é o que fixa.', 'All correct. Come back in a few days: remembering again is what makes it stick.') : t_(`Vale rever ${erradas.length === 1 ? 'um ponto' : erradas.length + ' pontos'}:`, `Worth reviewing ${erradas.length === 1 ? 'one point' : erradas.length + ' points'}:`)); p.tabIndex = -1; c.append(p, x);
    if (erradas.length) { const u = el('ul'); for (const q of erradas) { const l = el('li'); if (q.i) { const a = el('a', '', q.p); a.href = q.i; a.style.color = 'inherit'; l.append(a) } else l.textContent = q.p; u.append(l) } c.append(u); const b = el('button', 'pc-bt', t_('Refazer só essas', 'Retry just these')); b.type = 'button'; const e = erradas; b.onclick = () => comeca(e); c.append(b) }
    const b = el('button', 'pc-bt', t_('Começar de novo', 'Start over')); b.type = 'button'; b.onclick = () => comeca(Q); c.append(b); casa.replaceChildren(c); p.focus({ preventScroll: true });
  };
  const v = le('teste'); comeca(Q); if (v) { const o = casa.querySelector('.pc-onde'); o.textContent += t_(`. Da última vez, ${v.c} de ${v.t}`, `. Last time, ${v.c} of ${v.t}`) }
}

// ---------------------------------------------------------------- listas para marcar: <ul class="pc-lista" data-nome="..."> <li>texto</li>
for (const u of document.querySelectorAll('.pc-lista[data-nome]')) {
  const n = 'lista-' + u.dataset.nome, feito = new Set(le(n) || []), c = el('p', 'pc-conta'), L = [...u.children]; c.setAttribute('role', 'status'); u.after(c);
  const conta = () => { c.textContent = `${feito.size} ${t_('de', 'of')} ${L.length}` + (feito.size === L.length ? t_('. Tudo pronto.', '. All done.') : '') };
  L.forEach((l, i) => { const b = el('label'), x = el('input'), s = el('span'); x.type = 'checkbox'; x.checked = feito.has(i); s.append(...l.childNodes); b.append(x, s); l.append(b); x.onchange = () => { x.checked ? feito.add(i) : feito.delete(i); grava(n, [...feito]); conta() } }); conta();
}

// ---------------------------------------------------------------- contas: <div class="pc-calc" data-conta="js que devolve html"> com campos name=""
const num = v => { v = String(v).trim().replace(/\s|R?\$/g, ''); if (EN) v = v.replace(/,/g, ''); else if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); return v === '' ? NaN : Number(v) };
export const br = (n, c = 0) => n.toLocaleString(t_('pt-BR', 'en-US'), { minimumFractionDigits: 0, maximumFractionDigits: c }), reais = n => n.toLocaleString(t_('pt-BR', 'en-US'), { style: 'currency', currency: 'BRL' });
for (const d of document.querySelectorAll('.pc-calc[data-conta]')) {
  const nome = 'conta-' + (d.dataset.nome || 1), F = [...d.querySelectorAll('input,select')], s = d.querySelector('output'), f = new Function('v', 'br', 'reais', 'return (' + d.dataset.conta + ')'), velho = le(nome) || {};
  F.forEach(e => { if (velho[e.name] !== undefined) e.value = velho[e.name] }); s.setAttribute('aria-live', 'polite');
  const faz = () => { const v = {}; for (const e of F) v[e.name] = e.tagName === 'SELECT' ? (isNaN(e.value) ? e.value : +e.value) : num(e.value); const ok = F.every(e => e.tagName === 'SELECT' || e.hasAttribute('data-livre') || v[e.name] >= 0); s.innerHTML = ok ? f(v, br, reais) : t_('Preencha os campos com números.', 'Fill in the fields with numbers.') };
  F.forEach(e => e.addEventListener('input', () => { faz(); grava(nome, Object.fromEntries(F.map(e => [e.name, e.value]))) })); faz();
}

// ---------------------------------------------------------------- anotações: nos exercícios dos manuais (.ex) e em qualquer [data-anota]
[...document.querySelectorAll('.ex,[data-anota]')].filter(e => e.dataset.anota || e.querySelector('.rot')).forEach((e, i) => {
  const r = e.querySelector('.rot')?.textContent.trim() || e.dataset.anota || t_('Exercício ', 'Exercise ') + (i + 1), k = 'nota-' + r.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').slice(0, 50), c = el('div', 'pc-nota'), velho = le(k), id = 'pc-n' + i;
  const abre = () => { const l = el('label', '', t_('Suas anotações', 'Your notes')), t = el('textarea'), s = el('small', '', t_('Fica guardado só neste aparelho.', 'Kept only on this device.')); l.htmlFor = t.id = id; t.value = le(k) || ''; let z; t.oninput = () => { clearTimeout(z); z = setTimeout(() => { s.textContent = grava(k, t.value.trim() ? t.value : null) ? t_('Guardado neste aparelho.', 'Saved on this device.') : t_('Este navegador não deixou guardar.', 'This browser did not allow saving.') }, 400) }; c.replaceChildren(l, t, s); return t };
  if (velho) abre(); else { const b = el('button', 'pc-bt', t_('Anotar aqui', 'Take notes here')); b.type = 'button'; b.setAttribute('aria-label', t_('Anotar: ', 'Take notes: ') + r); b.style.marginTop = 0; b.onclick = () => abre().focus(); c.append(b) } e.append(c);
});
