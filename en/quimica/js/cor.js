'use strict';
/* cor.js — cor como grandeza física: comprimento de onda, temperatura e absorção de uma solução → cor na tela. */
/* Luz pura: nenhuma tela alcança as cores espectrais. A tabela dá a cor de tela mais próxima em matiz;
   as pontas (vermelho e violeta profundos) escurecem como escurecem para o olho. */
const LUZ = [[385, 60, 0, 100], [400, 92, 0, 158], [410, 112, 0, 196], [420, 116, 0, 228], [430, 92, 0, 246], [440, 60, 14, 255], [450, 26, 48, 255], [460, 0, 88, 255], [470, 0, 134, 255], [480, 0, 184, 255], [486, 0, 212, 255], [491, 0, 232, 244], [496, 0, 240, 206], [502, 0, 246, 158], [510, 0, 250, 98], [520, 12, 252, 40], [532, 56, 255, 0], [546, 116, 255, 0], [558, 172, 255, 0], [568, 220, 255, 0], [575, 255, 248, 0], [581, 255, 222, 0], [589, 255, 180, 0], [596, 255, 142, 0], [606, 255, 88, 0], [614, 255, 48, 0], [624, 255, 14, 0], [640, 250, 0, 0], [660, 226, 0, 4], [680, 184, 0, 6], [700, 140, 0, 6]];
const luzCache = new Map();
function corNm(n) {
  const k = Math.round(n * 2); let c = luzCache.get(k); if (c) return c;
  let i = 1; while (i < LUZ.length - 1 && LUZ[i][0] < n) i++;
  const a = LUZ[i - 1], b = LUZ[i], t = Math.min(1, Math.max(0, (n - a[0]) / (b[0] - a[0])));
  c = [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * t)); luzCache.set(k, c); return c;
}
const rgbTxt = (c, a = 1) => a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/* Corpo negro: integra a curva de Planck com as curvas do olho humano (CIE 1931, ajuste de Wyman et al., 2013)
   e normaliza pelo canal mais forte. */
const cieG = (x, m, a, b) => { const t = (x - m) / (x < m ? a : b); return Math.exp(-.5 * t * t); };
const cieXYZ = n => [
  1.056 * cieG(n, 599.8, 37.9, 31) + .362 * cieG(n, 442, 16, 26.7) - .065 * cieG(n, 501.1, 20.4, 26.2),
  .821 * cieG(n, 568.8, 46.9, 40.5) + .286 * cieG(n, 530.9, 16.3, 31.1),
  1.217 * cieG(n, 437, 11.8, 36) + .681 * cieG(n, 459, 26, 13.8)];
const xyzRGB = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z];
const gama = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055;
const negroCache = new Map();
function corTemp(T) {
  const k = Math.round(T / 25); let c = negroCache.get(k); if (c) return c; T = Math.max(500, k * 25);
  let X = 0, Y = 0, Z = 0; for (let n = 380; n <= 780; n += 5) { const p = Math.pow(n / 560, -5) / (Math.exp(1.4387769e7 / (n * T)) - 1), q = cieXYZ(n); X += p * q[0]; Y += p * q[1]; Z += p * q[2]; }
  const v = xyzRGB([X, Y, Z]).map(a => Math.max(0, a)), M = Math.max(...v); c = v.map(a => Math.round(255 * gama(a / M))); negroCache.set(k, c); return c;
}
/* o que sobra da luz do dia (D65) depois de atravessar algo com transmitância T(nm): a cor de uma solução */
const D65 = [49.98, 54.65, 82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81, 114.86, 115.92, 108.81, 109.35, 107.8, 104.79, 107.69, 104.41, 104.05, 100, 96.33, 95.79, 88.69, 90.01, 89.6, 87.7, 83.29, 83.7, 80.03, 80.21, 82.28, 78.28, 69.72, 71.61, 74.35, 61.6, 69.89, 75.09, 63.59, 46.42, 66.81, 63.38];
const XYZ10 = D65.map((v, i) => cieXYZ(380 + i * 10).map(x => x * v)), BRANCO = XYZ10.reduce((a, x) => a.map((v, i) => v + x[i]), [0, 0, 0]), BRGB = xyzRGB(BRANCO);
function corTrans(T) { let X = 0, Y = 0, Z = 0; for (let i = 0; i < 41; i++) { const t = T(380 + i * 10), q = XYZ10[i]; X += t * q[0]; Y += t * q[1]; Z += t * q[2]; } return xyzRGB([X, Y, Z]).map((v, i) => Math.round(255 * gama(Math.min(1, Math.max(0, v / BRGB[i]))))); }
/* cor de uma luz feita de linhas ou bandas [nm, intensidade, largura]; a cor mais forte vai ao máximo, com um pouco de branco no lugar do que a tela não alcança */
function corEmissao(l) { let X = 0, Y = 0, Z = 0; for (const [n, i, w] of l) { const m = w ? 5 : 1; for (let k = 0; k < m; k++) { const q = cieXYZ(n + (m > 1 ? (k - 2) * w * .55 : 0)), a = i * (m > 1 ? Math.exp(-(((k - 2) * .55) ** 2)) : 1); X += a * q[0]; Y += a * q[1]; Z += a * q[2]; } } let v = xyzRGB([X, Y, Z]); const mn = Math.min(...v); if (mn < 0) v = v.map(a => a - mn * .8); v = v.map(a => Math.max(0, a)); const M = Math.max(...v) || 1; return v.map(a => Math.round(255 * gama(a / M))); }
/* bandas [centro nm, largura nm, altura]; A = soma × fator */
const absB = (B, n) => { let a = 0; for (const [m, w, h] of B) a += h * Math.exp(-(((n - m) / w) ** 2)); return a; };
const corBandas = (B, f = 1) => corTrans(n => Math.pow(10, -f * absB(B, n)));
if (typeof module !== 'undefined') module.exports = {corNm, corTemp, cieXYZ, corTrans, corBandas, absB, corEmissao};
