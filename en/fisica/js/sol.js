'use strict';
/* sol.js — o espectro real do Sol (atlas do telescópio McMath-Pierce, Kitt Peak: 388 a 692 nm em passos de 0,005 nm)
   e as faixas de luz do livro. A cor de cada ponto é a do seu comprimento de onda; o escuro é luz que faltou. */
let SOL = null;
const trazSol = () => SOL ? Promise.resolve(SOL) : traz('/fisica/dados/sol.json').then(d => { if (SOL) return SOL; const b = atob(d.b), v = new Float32Array(d.n + 1); for (let i = 0; i < d.n; i++) v[i + 1] = v[i] + b.charCodeAt(i) / 255 * d.m; SOL = {a: d.a, p: d.p, n: d.n, s: v}; return SOL; });
/* fração da luz do contínuo que chega entre os comprimentos de onda x e y (soma acumulada: conta rápida) */
function luzSol(x, y) {
  if (x > y) [x, y] = [y, x]; const i = lim((x - SOL.a) / SOL.p, 0, SOL.n - 1), j = lim((y - SOL.a) / SOL.p, i + 1e-6, SOL.n), f = q => { const k = Math.floor(q), r = q - k; return SOL.s[k] + (k < SOL.n ? (SOL.s[k + 1] - SOL.s[k]) * r : 0); };
  return j - i < 1 ? SOL.s[Math.floor(i) + 1] - SOL.s[Math.floor(i)] : (f(j) - f(i)) / (j - i);
}
/* pinta a faixa de a até b (nm) num canvas; realce > 1 escurece as linhas como numa foto bem revelada */
function pintaSol(cv, a, b, {realce = 2, k = Math.min(2, devicePixelRatio || 1)} = {}) {
  const r = cv.getBoundingClientRect(), W = Math.round(r.width * k), H = Math.round(r.height * k); if (!W || !H) return; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
  const c = cv.getContext('2d'), im = c.createImageData(W, 1), d = im.data;
  for (let x = 0; x < W; x++) { const n = a + (b - a) * (x + .5) / W, q = corNm(n), I = SOL ? Math.min(1, Math.pow(luzSol(a + (b - a) * x / W, a + (b - a) * (x + 1) / W), realce)) : 1; d[4 * x] = q[0] * I; d[4 * x + 1] = q[1] * I; d[4 * x + 2] = q[2] * I; d[4 * x + 3] = 255; }
  const t = document.createElement('canvas'); t.width = W; t.height = 1; t.getContext('2d').putImageData(im, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, W, 1, 0, 0, W, H);
}
/* linhas identificadas: [nm no ar, elemento, nome popular] */
const LINHAS_SOL = [[686.72, 'O₂', 'B band of oxygen in the air'], [671.77, 'Ca'], [667.80, 'Fe'], [664.36, 'Ni'], [656.28, 'H', 'hydrogen α, C line'], [654.62, 'Fe'], [649.50, 'Fe'], [643.91, 'Ca'], [640.00, 'Fe'], [639.36, 'Fe'], [630.25, 'Fe'], [630.15, 'Fe'], [627.80, 'O₂', 'oxygen in the air'], [625.26, 'Fe'], [623.07, 'Fe'], [619.16, 'Fe'], [616.22, 'Ca'], [614.17, 'Ba'], [613.66, 'Fe'], [612.22, 'Ca'], [610.27, 'Ca'], [606.55, 'Fe'], [602.41, 'Fe'], [598.48, 'Fe'], [595.67, 'Fe'], [591.42, 'Fe'], [589.59, 'Na', 'sodium, D₁ line'], [589.00, 'Na', 'sodium, D₂ line'], [586.24, 'Fe'], [585.75, 'Ca'], [578.21, 'Cu'], [576.30, 'Fe'], [571.11, 'Mg'], [568.82, 'Na'], [568.26, 'Na'], [561.56, 'Fe'], [558.88, 'Ca'], [558.68, 'Fe'], [552.84, 'Mg'], [544.69, 'Fe'], [540.58, 'Fe'], [537.15, 'Fe'], [532.80, 'Fe'], [526.95, 'Fe', 'iron, E line'], [520.84, 'Cr'], [520.60, 'Cr'], [518.36, 'Mg', 'magnesium, b₁ line'], [517.27, 'Mg', 'magnesium, b₂ line'], [516.73, 'Mg', 'magnesium, b₄ line'], [513.95, 'Fe'], [510.55, 'Cu'], [504.98, 'Fe'], [501.84, 'Fe'], [499.95, 'Ti'], [495.76, 'Fe', 'iron, c line'], [493.41, 'Ba'], [492.05, 'Fe'], [489.15, 'Fe'], [486.13, 'H', 'hydrogen β, F line'], [482.35, 'Mn'], [478.34, 'Mn'], [470.30, 'Mg'], [466.81, 'Fe', 'iron, d line'], [460.73, 'Sr'], [455.40, 'Ba'], [452.86, 'Fe'], [448.17, 'Fe'], [445.48, 'Ca'], [442.54, 'Ca'], [440.48, 'Fe'], [438.35, 'Fe', 'iron, e line'], [434.05, 'H', 'hydrogen γ'], [432.58, 'Fe'], [430.79, 'Fe', 'iron and calcium, G line'], [427.18, 'Fe'], [425.43, 'Cr'], [422.67, 'Ca', 'calcium, g line'], [421.55, 'Sr'], [414.39, 'Fe'], [410.17, 'H', 'hydrogen δ, h line'], [407.77, 'Sr'], [406.36, 'Fe'], [404.58, 'Fe'], [403.08, 'Mn'], [400.52, 'Fe'], [396.85, 'Ca', 'ionized calcium, H line'], [396.15, 'Al'], [394.40, 'Al'], [393.37, 'Ca', 'ionized calcium, K line']];
const NOMEQ = {H: 'hydrogen', Na: 'sodium', Mg: 'magnesium', Ca: 'calcium', Fe: 'iron', Ni: 'nickel', Ba: 'barium', Cu: 'copper', Cr: 'chromium', Ti: 'titanium', Mn: 'manganese', Sr: 'strontium', Al: 'aluminum', 'O₂': 'oxygen in the air'};
/* régua em nanômetros sob a faixa, com as linhas famosas nomeadas */
function reguaNm(svg, a, b, nomes = true) {
  const W = svg.clientWidth || 360, H = svg.clientHeight || 26, X = n => (n - a) / (b - a) * W, passo = Math.abs(b - a) / W * 70, p = [.5, 1, 2, 5, 10, 20, 50].find(x => x >= passo) || 100; let s = '';
  for (let n = Math.ceil(Math.min(a, b) / p) * p; n <= Math.max(a, b) + 1e-6; n += p) { const x = X(n); if (x < 16 || x > W - 30) continue; s += `<path d="M${x.toFixed(1)} 0V6" stroke="currentColor"/><text x="${x.toFixed(1)}" y="20" text-anchor="middle" font-size="13" fill="currentColor">${nf(n, 1)}${n + p > Math.max(a, b) - 1e-6 || X(n - p) < 16 && a > b ? '' : ''}</text>`; }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
}
const linhasEntre = (a, b) => LINHAS_SOL.filter(l => l[0] <= Math.max(a, b) && l[0] >= Math.min(a, b));
