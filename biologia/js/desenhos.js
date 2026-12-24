'use strict';
/* desenhos.js — figuras dos exercícios em SVG, feitas na hora e nas cores do tema.
   dz(w,h,corpo,alt) embrulha. Cada função devolve o texto da figura pronta. */
const dz = (w, h, s, alt, mx = 420) => `<figure><svg class="dz" viewBox="0 0 ${w} ${h}" style="max-width:${mx}px" role="img" aria-label="${esc(alt)}">${s}</svg></figure>`;
const r1 = x => +x.toFixed(1), tx = (x, y, s, o = '') => `<text x="${r1(x)}" y="${r1(y)}" ${o}>${s}</text>`, li = (a, b, c, d, o = '') => `<path d="M${r1(a)} ${r1(b)}L${r1(c)} ${r1(d)}" ${o}/>`, ci = (x, y, r, o = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" ${o}/>`;
const MEIO = 'text-anchor="middle"', FIM_ = 'text-anchor="end"';

/* ---------- quadro de cruzamento ---------- */
const punnett = (g1, g2, junta, marca) => `<div class="punn"><table><caption class="sr">Quadro de cruzamento</caption><tr><td></td>${g1.map(g => `<th scope="col">${g}</th>`).join('')}</tr>${g2.map(h => `<tr><th scope="row">${h}</th>${g1.map(g => { const s = junta(g, h); return `<td${marca && marca(s) ? ' class="m"' : ''}>${s}</td>`; }).join('')}</tr>`).join('')}</table></div>`;

/* ---------- heredograma ----------
   pessoa {s:'h'|'m', a:doente, q:'?'|número} · casal {c:[do sangue, de fora], f:[filhos]} */
function heredo(raiz, alt) {
  const P = [], L = [], W = 46, H = 74, larg = n => n.c ? Math.max(2, n.f.reduce((s, x) => s + larg(x), 0)) : 1; let g1 = 0, xm = 0;
  const poe = (n, x0, g) => {
    g1 = Math.max(g1, g); if (!n.c) { const x = x0 + .5; P.push([n, x, g]); return x; }
    const w = larg(n), wf = n.f.reduce((s, x) => s + larg(x), 0); let x = x0 + (w - wf) / 2; const xs = n.f.map(f => { const r = poe(f, x, g + 1); x += larg(f); return r; }), m = n.f.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : x0 + w / 2;
    P.push([n.c[0], m - .5, g], [n.c[1], m + .5, g]); L.push([m - .5, g, m + .5, g]); if (n.f.length) { const yb = g + .56; L.push([m, g, m, yb], [Math.min(m, ...xs), yb, Math.max(m, ...xs), yb]); xs.forEach(q => L.push([q, yb, q, g + 1])); } return m - .5;
  };
  poe(raiz, 0, 0); xm = Math.max(...P.map(p => p[1])) + .5; const x0 = Math.min(...P.map(p => p[1])) - .5, X = x => (x - x0) * W + 8, Y = g => g * H + 22, r = 12.5;
  return dz((xm - x0) * W + 16, g1 * H + 46, L.map(l => li(X(l[0]), Y(l[1]), X(l[2]), Y(l[3]), 'class="f"')).join('') + P.map(([p, x, g]) => { const k = p.a ? 'class="ch"' : 'class="va"'; return (p.s === 'h' ? `<rect x="${r1(X(x) - r)}" y="${r1(Y(g) - r)}" width="${2 * r}" height="${2 * r}" ${k}/>` : ci(X(x), Y(g), r + .8, k)) + (p.q ? tx(X(x), Y(g) + 5.6, p.q, MEIO + (p.a ? ' class="inv"' : '')) : ''); }).join(''), alt || 'Heredograma: quadrado é homem, círculo é mulher, cheio é doente', Math.min(420, ((xm - x0) * W + 16) * 1.12));
}

/* ---------- árvore de parentesco ----------
   nó = 'nome' ou [nó, nó, letra?] ; as folhas ficam à direita, uma embaixo da outra */
function clado(raiz, o = {}) {
  const F = [], N = [], L = [], prof = n => typeof n === 'string' ? 0 : 1 + Math.max(prof(n[0]), prof(n[1])), D = prof(raiz), H = 34, XF = 188, X = d => 14 + (XF - 26) * (D - d) / D;
  const anda = n => { if (typeof n === 'string') { const y = F.length * H + 20; F.push([n, y]); return [XF, y]; } const a = anda(n[0]), b = anda(n[1]), x = X(prof(n)), y = (a[1] + b[1]) / 2; L.push(`M${r1(a[0])} ${a[1]}H${r1(x)}V${b[1]}H${r1(b[0])}`); if (n[2]) N.push([n[2], x, y]); return [x, y]; };
  const [rx, ry] = anda(raiz); return dz(330, F.length * H + 8, `<path class="f" d="${L.join('')}M${r1(rx)} ${r1(ry)}H2"/>` + N.map(([l, x, y]) => ci(x, y, 10.5, 'class="ch"') + tx(x, y + 5, l, MEIO + ' class="inv" font-size="14"')).join('') + F.map(([n, y]) => tx(XF + 8, y + 5.5, esc(n), o.m && o.m.includes(n) ? 'font-weight="700"' : '')).join(''), o.alt || 'Árvore de parentesco', 380);
}

/* ---------- gráfico pequeno ---------- */
function grafq({x, y, rx = '', ry = '', s = [], tx: TX = [], ty: TY = [], extra = '', w = 340, h = 210, alt = 'Gráfico', grade = 1}) {
  const E = 44, B = 34, T = ry ? 26 : 14, R = 12, X = v => E + (v - x[0]) / (x[1] - x[0]) * (w - E - R), Y = v => h - B - (v - y[0]) / (y[1] - y[0]) * (h - B - T);
  let o = TY.map(t => { const [v, l] = Array.isArray(t) ? t : [t, nf(t, 2)]; return (grade ? li(E, Y(v), w - R, Y(v), 'class="g"') : '') + tx(E - 6, Y(v) + 5, l, FIM_ + ' font-size="13.5"'); }).join('') + TX.map(t => { const [v, l] = Array.isArray(t) ? t : [t, nf(t, 2)]; return (grade ? li(X(v), T, X(v), h - B, 'class="g"') : '') + tx(X(v), h - B + 17, l, MEIO + ' font-size="13.5"'); }).join('');
  s.forEach(k => { const d = k.p.map((p, i) => (i ? 'L' : 'M') + r1(X(p[0])) + ' ' + r1(Y(p[1]))).join(''); if (k.area) o += `<path d="${d}L${r1(X(k.p[k.p.length - 1][0]))} ${r1(Y(y[0]))}L${r1(X(k.p[0][0]))} ${r1(Y(y[0]))}Z" class="ar"/>`; if (k.pts) o += k.p.map(p => ci(X(p[0]), Y(p[1]), 4, 'class="ch"')).join(''); if (!k.so) o += `<path d="${d}" class="${k.c || 'cv'}"${k.dash ? ' stroke-dasharray="6 5"' : ''}/>`; if (k.n) { const u = k.np || k.p[k.p.length - 1]; o += tx(X(u[0]) + (k.dx || -4), Y(u[1]) + (k.dy || -8), k.n, (k.an || FIM_) + ' font-size="14"'); } });
  o += `<path class="f" d="M${E} ${T}V${h - B}H${w - R}"/>` + (rx ? tx(w - R, h - 3, rx, FIM_ + ' font-size="13.5" class="cz"') : '') + (ry ? tx(4, 12, ry, 'font-size="13.5" class="cz"') : '') + (typeof extra === 'function' ? extra(X, Y) : extra); return dz(w, h, o, alt);
}

/* ---------- lâminas de tipagem sanguínea ---------- */
function tipagem(a, b, d, sem) {
  const r = semente(sem || 7), gota = (cx, junta) => { let o = ci(cx, 48, 38, 'class="sg"'); if (junta) for (let k = 0; k < 9; k++) { const an = r() * TAU, q = Math.sqrt(r()) * 27, x = cx + Math.cos(an) * q, y = 48 + Math.sin(an) * q; for (let i = 0; i < 9; i++) o += ci(x + (r() - .5) * 11, y + (r() - .5) * 9, 2.3, 'class="gl"'); } else for (let i = 0; i < 110; i++) { const an = r() * TAU, q = Math.sqrt(r()) * 34; o += ci(cx + Math.cos(an) * q, 48 + Math.sin(an) * q, 1.7, 'class="gl" opacity=".75"'); } return o; };
  return dz(300, 112, [['anti-A', a], ['anti-B', b], ['anti-D (Rh)', d]].map(([n, j], i) => gota(52 + i * 98, j) + tx(52 + i * 98, 105, n, MEIO + ' font-size="15"')).join(''), `Três gotas de sangue: com anti-A, ${a ? 'grumos' : 'liso'}; com anti-B, ${b ? 'grumos' : 'liso'}; com anti-D, ${d ? 'grumos' : 'liso'}`, 380);
}

/* ---------- a flor cortada ao meio ---------- */
const FLOR = {sepala: 'sépala', petala: 'pétala', antera: 'antera', filete: 'filete', estigma: 'estigma', estilete: 'estilete', ovario: 'ovário', ovulo: 'óvulo', receptaculo: 'receptáculo'};
function flor(p) {
  const c = k => k === p ? 'class="al"' : 'class="va"', A = {sepala: [62, 150], petala: [52, 62], antera: [104, 66], filete: [113, 104], estigma: [160, 48], estilete: [160, 76], ovario: [176, 138], ovulo: [160, 132], receptaculo: [160, 174]};
  const pet = s => `<path d="M160 168C${160 + s * 40} 150 ${160 + s * 128} 128 ${160 + s * 132} 60C${160 + s * 132} 30 ${160 + s * 96} 22 ${160 + s * 78} 52C${160 + s * 62} 84 ${160 + s * 40} 130 160 168Z" ${c('petala')}/>`, sep = s => `<path d="M160 172C${160 + s * 34} 172 ${160 + s * 92} 176 ${160 + s * 116} 142C${160 + s * 86} 146 ${160 + s * 40} 150 160 166Z" ${c('sepala')}/>`;
  const est = s => `<path d="M${160 + s * 12} 160C${160 + s * 30} 140 ${160 + s * 44} 110 ${160 + s * 50} 76" class="${p === 'filete' ? 'al2' : 'f'}" stroke-width="${p === 'filete' ? 4 : 2.4}"/><ellipse cx="${160 + s * 52}" cy="66" rx="8" ry="13" transform="rotate(${s * 14} ${160 + s * 52} 66)" ${c('antera')}/>`;
  const o = pet(-1) + pet(1) + sep(-1) + sep(1) + `<path d="M146 172Q160 192 174 172L170 160H150Z" ${c('receptaculo')}/><path d="M154 188L155 214H165L166 188Q160 192 154 188Z" class="va"/>` + est(-1) + est(1) + `<path d="M156 58H164V112H156Z" ${c('estilete')}/><path d="M156 110C132 122 134 160 160 162C186 160 188 122 164 110Z" ${c('ovario')}/>` + [[151, 128], [169, 128], [151, 143], [169, 143]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="6.6" ${c('ovulo')}/>`).join('') + `<ellipse cx="160" cy="52" rx="15" ry="8" ${c('estigma')}/>`;
  const [x, y] = A[p] || [0, 0]; return dz(320, 218, o, 'Flor cortada ao meio, com uma peça pintada', 360);
}

/* ---------- fases da divisão ---------- */
const FASES = {interfase: 'Interfase', profase: 'Prófase', metafase: 'Metáfase', anafase: 'Anáfase', telofase: 'Telófase'};
function faseCel(f, cx = 0, cy = 0, R = 60, sem = 3) {
  const r = semente(sem), X2 = (x, y, an, l, k) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(an)})"><path d="M${-l * .22} ${-l}Q0 0 ${-l * .22} ${l}M${l * .22} ${-l}Q0 0 ${l * .22} ${l}" class="k${k}" stroke-width="${r1(R * .085)}"/></g>`, V = (x, y, an, l, k) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(an)})"><path d="M${-l * .8} ${l * .75}Q0 ${-l * .7} ${l * .8} ${l * .75}" class="k${k}" stroke-width="${r1(R * .085)}"/></g>`;
  let o = ''; const polo = (x, y) => ci(x, y, r1(R * .05), 'class="ch"'), fio = (x1, y1, x2, y2) => li(x1, y1, x2, y2, 'class="g"');
  if (f === 'telofase') o += `<path d="M${cx} ${cy - R * .34}C${cx - R * .3} ${cy - R * .8} ${cx - R * 1.3} ${cy - R * .8} ${cx - R * 1.3} ${cy}S${cx - R * .3} ${cy + R * .8} ${cx} ${cy + R * .34}C${cx + R * .3} ${cy + R * .8} ${cx + R * 1.3} ${cy + R * .8} ${cx + R * 1.3} ${cy}S${cx + R * .3} ${cy - R * .8} ${cx} ${cy - R * .34}Z" class="ce"/>`; else o += `<ellipse cx="${cx}" cy="${cy}" rx="${f === 'anafase' ? r1(R * 1.18) : R}" ry="${f === 'anafase' ? r1(R * .88) : R}" class="ce"/>`;
  if (f === 'interfase') { o += ci(cx, cy, r1(R * .5), 'class="nu"') + ci(cx + R * .16, cy - R * .1, r1(R * .13), 'class="ch"'); if (R < 30) return o; let d = ''; for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R * .42; d += `M${r1(cx + Math.cos(a) * q)} ${r1(cy + Math.sin(a) * q)}q${r1((r() - .5) * 9)} ${r1((r() - .5) * 9)} ${r1((r() - .5) * 13)} ${r1((r() - .5) * 13)}`; } o += `<path d="${d}" class="f" stroke-width="1.1"/>`; }
  if (f === 'profase') { o += ci(cx, cy, r1(R * .6), 'class="g" stroke-dasharray="5 7" style="fill:none"'); [[-.24, -.2, 30, .24, 1], [.24, .22, -50, .24, 2], [.24, -.24, 80, .17, 1], [-.24, .26, 10, .17, 2]].forEach(([x, y, a, l, k]) => { o += X2(cx + x * R, cy + y * R, a, l * R, k); }); }
  if (f === 'metafase') { const p = [cx - R * .82, cx + R * .82]; [-.48, -.16, .16, .48].forEach((y, i) => { p.forEach(q => { o += fio(q, cy, cx, cy + y * R); }); }); [-.48, -.16, .16, .48].forEach((y, i) => { o += X2(cx, cy + y * R, 0, (i % 2 ? .1 : .12) * R, i % 2 ? 1 : 2); }); o += polo(p[0], cy) + polo(p[1], cy); }
  if (f === 'anafase') { const p = [cx - R * 1.02, cx + R * 1.02]; [-1, 1].forEach((s, j) => [-.42, -.14, .14, .42].forEach((y, i) => { const x = cx + s * R * .5; o += fio(p[j], cy, x, cy + y * R) + V(x, cy + y * R, s * 90 * (s > 0 ? 1 : 1), (i % 2 ? .13 : .16) * R, i % 2 ? 1 : 2); })); o += polo(p[0], cy) + polo(p[1], cy); }
  if (f === 'telofase') [-1, 1].forEach(s => { const x = cx + s * R * .72; o += ci(x, cy, r1(R * .36), 'class="nu"'); [[-.12, -.1, 20, 1], [.12, .1, -40, 2], [.1, -.14, 70, 2], [-.12, .14, 110, 1]].forEach(([a, b, g, k]) => { o += `<g transform="translate(${r1(x + a * R)} ${r1(cy + b * R)}) rotate(${g})"><path d="M0 ${r1(-R * .09)}V${r1(R * .09)}" class="k${k}" stroke-width="${r1(R * .075)}"/></g>`; }); });
  return o;
}
const faseFig = f => dz(200, 144, faseCel(f, 100, 72, 62, 5), 'Célula em divisão', 260);
/* muitas células vistas ao microscópio, algumas dividindo */
function campo(nDiv, n = 40, sem = 1) {
  const r = semente(sem), col = 8, lin = Math.ceil(n / col), tipos = misturar([...Array(nDiv).fill(0).map(() => ['profase', 'metafase', 'anafase', 'telofase'][Math.floor(r() * 4)]), ...Array(n - nDiv).fill('interfase')]); let o = '';
  tipos.forEach((f, i) => { const x = 25 + (i % col) * 42, y = 25 + Math.floor(i / col) * 42; o += faseCel(f, x, y, f === 'telofase' ? 14 : f === 'anafase' ? 15.5 : 18, i + 2); }); return dz(col * 42 + 8, lin * 42 + 8, o, `Campo de microscópio com ${n} células`, 420);
}

/* ---------- cariótipo ---------- */
const CARIO = [[249, .5], [242, .385], [198, .46], [190, .265], [182, .267], [171, .355], [159, .375], [145, .315], [138, .35], [134, .3], [135, .396], [133, .27], [114, .155], [107, .16], [102, .19], [90, .41], [83, .29], [80, .215], [59, .45], [64, .44], [47, .28], [51, .29]], CX = [156, .39], CY_ = [57, .18];
function cariotipo(n = {}, sx = 'XX') {
  let o = '', x = 10, y = 0; const K = .235, um = (cx, by, [m, p], k) => { const h = m * K, c = by - h * (1 - p); return `<path d="M${r1(cx)} ${r1(by)}V${r1(c + 2)}M${r1(cx)} ${r1(c - 2)}V${r1(by - h)}" class="k${k}" stroke-width="6.4"/>`; };
  const linhas = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 12], [13, 14, 15, 16, 17, 18], [19, 20, 21, 22, 'S']], alt = [66, 48, 38, 42];
  linhas.forEach((L, i) => { y += alt[i] + 8; const w = 340 / L.length; L.forEach((c, j) => { const cx = w * (j + .5) + 2, cs = c === 'S' ? [...sx].map(q => q === 'X' ? CX : CY_) : Array(n[c] === undefined ? 2 : n[c]).fill(CARIO[c - 1]), g = 10.5; cs.forEach((q, k) => { o += um(cx + (k - (cs.length - 1) / 2) * g, y, q, k % 2 + 1); }); o += li(cx - 17, y + 6, cx + 17, y + 6, 'class="g"') + tx(cx, y + 21, c === 'S' ? 'X e Y' : c, MEIO + ' font-size="13"'); }); y += 24; });
  return dz(344, y + 4, o, 'Cariótipo: os cromossomos em pares, do maior para o menor', 420);
}

/* ---------- faixas de DNA no gel ---------- */
function gelq(cols, nomes) {
  const w = 340, c = w / cols.length, h = 190; let o = `<rect x="1" y="26" width="${w - 2}" height="${h}" rx="8" class="cp"/>`; cols.forEach((b, i) => { const x = c * (i + .5); o += tx(x, 17, nomes[i], MEIO + ' font-size="14.5"') + `<rect x="${r1(x - c * .3)}" y="34" width="${r1(c * .6)}" height="6" rx="2" class="po"/>` + b.map(y => `<rect x="${r1(x - c * .3)}" y="${r1(52 + y * 150)}" width="${r1(c * .6)}" height="5.5" rx="2.6" class="bd"/>`).join(''); }); return dz(w, h + 30, o, 'Gel com as faixas de DNA de cada pessoa', 400);
}

/* ---------- placa com colônias ---------- */
function placaq(n, sem = 1) { const r = semente(sem), p = []; let t = 0; while (p.length < n && t++ < 9000) { const a = r() * TAU, q = Math.sqrt(r()) * 82, x = 100 + Math.cos(a) * q, y = 100 + Math.sin(a) * q, k = 3 + r() * 2.4; if (p.every(z => Math.hypot(z[0] - x, z[1] - y) > z[2] + k + 3)) p.push([x, y, k]); } return dz(200, 200, ci(100, 100, 97, 'class="cp"') + ci(100, 100, 91, 'class="po" style="fill:none"') + p.map(z => ci(z[0], z[1], r1(z[2]), 'class="bd"')).join(''), `Placa com ${n} colônias`, 250); }

/* ---------- eletrocardiograma em papel quadriculado: q = quadrados grandes entre picos ---------- */
function ecg(q, marca) {
  const w = 340, h = 128, g = 20, ini = 26, b = 82; let o = ''; for (let x = 0; x <= w; x += g) o += li(x, 0, x, h, 'class="g"'); for (let y = 4; y <= h; y += g) o += li(0, y, w, y, 'class="g"'); const z = Math.min(1, q / 4.2), onda = x => `L${r1(x - 34 * z)} ${b}Q${r1(x - 28 * z)} ${b - 14} ${r1(x - 21 * z)} ${b}L${r1(x - 9)} ${b}L${r1(x - 5)} ${b + 7}L${x} ${b - 66}L${r1(x + 5)} ${b + 15}L${r1(x + 9)} ${b}L${r1(x + 18 * z)} ${b}Q${r1(x + 28 * z)} ${b - 23} ${r1(x + 39 * z)} ${b}`; let d = `M0 ${b}`, xs = []; for (let x = g * 2 + ini - 26 + 4 - 4; x < w - 4; x += q * g) { xs.push(x); d += onda(x); } d += `L${w} ${b}`; const m = {P: [-36, 14, 24], QRS: [-10, 20, 88], T: [17, 24, 34]}[marca]; if (m) { const x = xs[Math.min(1, xs.length - 1)]; o += `<rect x="${r1(x + (marca === 'QRS' ? m[0] : m[0] * z))}" y="${marca === 'QRS' ? 8 : b - m[2]}" width="${marca === 'P' ? 17 : m[1]}" height="${marca === 'QRS' ? 98 : m[2] + 8}" rx="5" class="mk"/>`; }
  return dz(w, h, o + `<path d="${d}" class="cv"/>`, 'Traçado de eletrocardiograma em papel quadriculado', 420);
}

/* ---------- mono ou eudicotiledônea ---------- */
function monoeudi(peca, mono) {
  let o = ''; const w = 180, h = 170;
  if (peca === 'folha') { o = mono ? `<path d="M90 164C74 120 72 50 90 6C108 50 106 120 90 164Z" class="va"/>` + [-11, -7.5, -4, 0, 4, 7.5, 11].map(k => `<path d="M${90 + k * .35} 160C${90 + k * 1.15} 115 ${90 + k * 1.15} 55 ${90 + k * .2} 12" class="f" stroke-width="1.1"/>`).join('') : `<path d="M90 166V146M90 146C36 136 30 70 90 10C150 70 144 136 90 146Z" class="va"/><path d="M90 146V14" class="f"/>` + [30, 50, 70, 90, 110, 128].map(y => { const l = [8, 21, 30, 35, 35, 27][[30, 50, 70, 90, 110, 128].indexOf(y)]; return [-1, 1].map(s => `<path d="M90 ${y + 8}Q${90 + s * l * .5} ${y - 1} ${90 + s * l} ${y - 8}M${90 + s * l * .45} ${y + .5}q${s * 5} 6 ${s * 11} 5" class="f" stroke-width="1.1"/>`).join(''); }).join(''); }
  if (peca === 'raiz') { o = `<path d="M20 34H160" class="g"/><path d="M90 6V36" class="f" stroke-width="5"/>`; const r = semente(mono ? 4 : 9); if (mono) for (let i = -7; i <= 7; i++) o += `<path d="M90 36C${90 + i * 5} ${62 + r() * 10} ${90 + i * 8 + (r() - .5) * 10} 110 ${90 + i * 9.5 + (r() - .5) * 8} ${138 + r() * 22}" class="f" stroke-width="1.6"/>`; else { o += `<path d="M87 36C88 90 89 130 90 164C91 130 93 90 94 36Z" class="ch"/>`; for (let i = 0; i < 12; i++) { const y = 48 + i * 8.4, s = i % 2 ? 1 : -1, l = 52 - i * 3; o += `<path d="M90 ${y}q${s * l * .5} ${6 + r() * 6} ${s * l} ${14 + r() * 14}" class="f" stroke-width="1.5"/>`; } } }
  if (peca === 'petalas') { const n = mono ? 3 : 5; for (let i = 0; i < n; i++) o += `<path d="M90 85C${mono ? 52 : 62} ${mono ? 60 : 62} ${mono ? 56 : 66} 12 90 8C${mono ? 124 : 114} 12 ${mono ? 128 : 118} ${mono ? 60 : 62} 90 85Z" class="va" transform="rotate(${i * 360 / n} 90 85)"/>`; o += ci(90, 85, 9, 'class="ch"'); }
  if (peca === 'caule') { o = ci(90, 85, 72, 'class="va"'); if (mono) { const r = semente(3); for (let i = 0; i < 30; i++) { const a = i * 2.39996, q = Math.sqrt((i + .6) / 30) * 64; o += `<ellipse cx="${r1(90 + Math.cos(a) * q)}" cy="${r1(85 + Math.sin(a) * q)}" rx="4.4" ry="5.6" class="ch"/>`; } } else for (let i = 0; i < 10; i++) { const a = i * TAU / 10; o += `<ellipse cx="${r1(90 + Math.cos(a) * 52)}" cy="${r1(85 + Math.sin(a) * 52)}" rx="11" ry="6.4" transform="rotate(${r1(a / GRAU)} ${r1(90 + Math.cos(a) * 52)} ${r1(85 + Math.sin(a) * 52)})" class="ch"/>`; } }
  return dz(w, h, o, {folha: 'Folha com as nervuras', raiz: 'Raiz', petalas: 'Flor vista de cima', caule: 'Caule cortado, visto ao microscópio'}[peca], 230);
}

/* ---------- teia alimentar ---------- */
function teia(T, marca) {
  const W = 340, H = 60 + (Math.max(...T.n.map(n => n[2])) ) * 72, P = {}; const niv = {}; T.n.forEach(n => (niv[n[2]] = niv[n[2]] || []).push(n)); Object.values(niv).forEach(l => l.forEach((n, i) => { P[n[0]] = [W * (i + .5) / l.length, H - 26 - n[2] * 72, n[1]]; }));
  let o = `<defs><marker id="pt" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" class="ch"/></marker></defs>`; T.s.forEach(([a, b]) => { const p = P[a], q = P[b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), f = 17 / d; o += `<path d="M${r1(p[0] + (q[0] - p[0]) * f)} ${r1(p[1] + (q[1] - p[1]) * f)}L${r1(q[0] - (q[0] - p[0]) * (f * 1.12))} ${r1(q[1] - (q[1] - p[1]) * (f * 1.12))}" class="f" stroke-width="1.3" marker-end="url(#pt)"/>`; });
  Object.entries(P).forEach(([k, [x, y, n]]) => { const l = n.length * 7.6 + 16; o += `<rect x="${r1(x - l / 2)}" y="${r1(y - 14)}" width="${r1(l)}" height="28" rx="14" class="${k === marca ? 'al' : 'va'}"/>` + tx(x, y + 5, n, MEIO + ' font-size="14.5"' + (k === marca ? ' class="sal"' : '')); }); return dz(W, H, o, 'Teia alimentar: ' + T.s.map(([a, b]) => `${P[a][2]} é comido por ${P[b][2]}`).join('; '), 420);
}

/* ---------- pirâmide de quatro andares ---------- */
const piram = (l, alt) => dz(340, l.length * 38 + 8, l.map(([n, f], i) => { const w = 118 + f * 214, y = (l.length - 1 - i) * 38 + 4; return `<rect x="${r1(170 - w / 2)}" y="${y}" width="${r1(w)}" height="33" rx="4" class="va"/>` + tx(170, y + 22, n, MEIO + ' font-size="15"'); }).join(''), alt || 'Pirâmide ecológica', 400);

/* ---------- camadas de rocha ---------- */
function camadas(L, o = {}) { let y = 26, s = ''; const w = 300, pads = ['va', 'cam2', 'cam3', 'cam4']; L.forEach(([n, h], i) => { const f = (x, k) => y + k + Math.sin(x / 34 + i * 1.7) * 4; let d = `M0 ${r1(f(0, 0))}`; for (let x = 20; x <= w; x += 20) d += `L${x} ${r1(f(x, 0))}`; d += `L${w} ${r1(y + h + 14)}L0 ${r1(y + h + 14)}Z`; s += `<path d="${d}" class="${pads[i % 4]}"/>` + tx(12, y + h / 2 + 8, n, 'font-size="15" font-weight="600"'); y += h; }); if (o.dique) { s += `<path d="M212 ${y + 14}L${o.dique[0]} ${26 + o.dique[1]}L${o.dique[0] + 20} ${26 + o.dique[1]}L238 ${y + 14}Z" class="ch"/>` + tx(o.dique[0] + 34, 26 + o.dique[1] + 22, o.dique[2], 'font-size="15" font-weight="600"'); } return dz(w, y + 8, `<g>${s}</g>`, 'Corte de um barranco, com as camadas de rocha', 360); }
