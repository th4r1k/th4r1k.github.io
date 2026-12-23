'use strict';
/* cor.js — cor como grandeza física: comprimento de onda → cor na tela; temperatura → cor de corpo negro. */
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
if (typeof module !== 'undefined') module.exports = {corNm, corTemp, cieXYZ};
