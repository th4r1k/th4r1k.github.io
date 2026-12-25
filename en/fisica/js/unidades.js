'use strict';
/* unidades.js — contas com grandezas: unidades, constantes, incertezas, conversão e isolamento de variáveis.
   A vírgula é decimal, o ponto separa milhares, e o ; separa argumentos de função. */
class ErroU extends Error {}
const U = (() => {
  /* dimensão = expoentes de m, kg, s, A, K, mol, cd */
  const Z = [0, 0, 0, 0, 0, 0, 0], dm = s => { const d = Z.slice(); for (const m of s.matchAll(/(kg|mol|cd|m|s|A|K)(-?\d+)?/g)) d['m kg s A K mol cd'.split(' ').indexOf(m[1])] += m[2] ? +m[2] : 1; return d; };
  const ig = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6), puro = d => ig(d, Z), sd = (a, b, k = 1) => a.map((v, i) => { const r = v + k * b[i]; return Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : r; });

  /* ---------- grandezas ---------- e guarda, para cada fonte de incerteza, quanto ela desloca o valor (1σ) */
  class Q {
    constructor(v, d = Z, e = null) { this.v = v; this.d = d; this.e = e; }
    get s() { if (!this.e) return 0; let t = 0; for (const k in this.e) t += this.e[k] ** 2; return Math.sqrt(t); }
  }
  const je = (a, ka, b, kb) => { if (!a && !b) return null; const o = {}; for (const k in a || {}) o[k] = a[k] * ka; for (const k in b || {}) o[k] = (o[k] || 0) + b[k] * kb; return o; };
  const soma = (a, b, k = 1) => { if (!ig(a.d, b.d)) throw new ErroU(`You can’t ${k > 0 ? 'add' : 'subtract'} ${nomeD(a.d)} and ${nomeD(b.d)}.`); return new Q(a.v + k * b.v, a.d, je(a.e, 1, b.e, k)); };
  const mul = (a, b) => new Q(a.v * b.v, sd(a.d, b.d), je(a.e, b.v, b.e, a.v)), div = (a, b) => { if (b.v === 0) throw new ErroU('Division by zero.'); return new Q(a.v / b.v, sd(a.d, b.d, -1), je(a.e, 1 / b.v, b.e, -a.v / b.v / b.v)); };
  const pot = (a, b) => {
    if (!puro(b.d)) throw new ErroU(`The exponent has to be a pure number, and this one is ${nomeD(b.d)}.`); let n = b.v; if (!puro(a.d) && b.e) throw new ErroU('An exponent with an uncertainty is valid only for a pure number.');
    for (const q of [1, 2, 3, 4, 5, 6]) if (Math.abs(n * q - Math.round(n * q)) < 1e-9) { n = Math.round(n * q) / q; break; }
    let v = Math.pow(a.v, n); if (isNaN(v) && a.v < 0) { const q = [3, 5].find(q => Math.abs(n * q - Math.round(n * q)) < 1e-9); if (q) v = (Math.round(n * q) % 2 ? -1 : 1) * Math.pow(-a.v, n); else throw new ErroU('Even root of a negative number.'); }
    return new Q(v, a.d.map(x => { const r = x * n; return Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : r; }), je(a.e, n * Math.pow(a.v, n - 1), b.e, v * Math.log(Math.abs(a.v) || 1)));
  };
  const f1 = (f, g, qual) => a => { if (!puro(a.d)) throw new ErroU(`${qual} needs a pure number${/sin|cos|tan/.test(qual) ? ' or an angle' : ''}, and received ${nomeD(a.d)}.`); const v = f(a.v); if (isNaN(v)) throw new ErroU(`${qual} doesn’t exist for this value.`); return new Q(v, Z, je(a.e, g(a.v), null, 0)); };
  const raiz = n => a => pot(a, new Q(1 / n));
  const FN = {sen: f1(Math.sin, Math.cos, 'sin'), cos: f1(Math.cos, x => -Math.sin(x), 'cos'), tg: f1(Math.tan, x => 1 / Math.cos(x) ** 2, 'tan'), arcsen: f1(Math.asin, x => 1 / Math.sqrt(1 - x * x), 'arcsin'), arccos: f1(Math.acos, x => -1 / Math.sqrt(1 - x * x), 'arccos'), arctg: f1(Math.atan, x => 1 / (1 + x * x), 'arctan'),
    senh: f1(Math.sinh, Math.cosh, 'sinh'), cosh: f1(Math.cosh, Math.sinh, 'cosh'), tgh: f1(Math.tanh, x => 1 / Math.cosh(x) ** 2, 'tanh'), artgh: f1(Math.atanh, x => 1 / (1 - x * x), 'artanh'), ln: f1(x => x > 0 ? Math.log(x) : NaN, x => 1 / x, 'ln'), log: f1(x => x > 0 ? Math.log10(x) : NaN, x => 1 / x / Math.LN10, 'log'), log2: f1(x => x > 0 ? Math.log2(x) : NaN, x => 1 / x / Math.LN2, 'log2'), exp: f1(Math.exp, Math.exp, 'exp'),
    raiz: raiz(2), cbrt: raiz(3), abs: a => new Q(Math.abs(a.v), a.d, je(a.e, Math.sign(a.v), null, 0)), gama: a => { const c = ig(a.d, V1) ? div(a, new Q(299792458, V1)) : a; return f1(x => 1 / Math.sqrt(1 - x * x), x => x / (1 - x * x) ** 1.5, 'gamma')(c); }};
  const APEL = {arcsin: 'arcsen', artanh: 'artgh', sin: 'sen', tan: 'tg', asin: 'arcsen', asen: 'arcsen', acos: 'arccos', atan: 'arctg', atg: 'arctg', arctan: 'arctg', sinh: 'senh', tanh: 'tgh', sqrt: 'raiz', '√': 'raiz', atanh: 'artgh', arctgh: 'artgh', gamma: 'gama'};
  const V1 = dm('m s-1');

  /* ---------- unidades ---------- nome: [fator SI, dimensão, aceita prefixo?] */
  const J_ = 'kg m2 s-2', UNI = {};
  const un = (ns, f, d, p) => ns.split(' ').forEach((n, i) => { UNI[n] = {f, d: dm(d), p: !!p && (i === 0 || p === 2), n: ns.split(' ')[0]}; });
  [['m meter meters metre metres metro metros', 1, 'm', 1], ['g gram grams grama gramas', 1e-3, 'kg', 1], ['s sec second seconds seg segundo segundos', 1, 's', 1], ['A ampere', 1, 'A', 1], ['K kelvin', 1, 'K', 1], ['mol mole moles mols', 1, 'mol', 1], ['cd', 1, 'cd', 1],
    ['Hz', 1, 's-1', 1], ['N', 1, 'kg m s-2', 1], ['J', 1, J_, 1], ['W', 1, 'kg m2 s-3', 1], ['Pa', 1, 'kg m-1 s-2', 1], ['C', 1, 'A s', 1], ['V', 1, 'kg m2 s-3 A-1', 1], ['Ω ohm ohms Ohm', 1, 'kg m2 s-3 A-2', 2], ['S', 1, 'kg-1 m-2 s3 A2', 1], ['F', 1, 'kg-1 m-2 s4 A2', 1], ['Wb', 1, 'kg m2 s-2 A-1', 1], ['T', 1, 'kg s-2 A-1', 1], ['H', 1, 'kg m2 s-2 A-2', 1], ['lm', 1, 'cd', 1], ['lx', 1, 'cd m-2', 1], ['Bq', 1, 's-1', 1], ['Gy', 1, 'm2 s-2', 1], ['Sv', 1, 'm2 s-2', 1], ['rad', 1, '', 1], ['sr', 1, ''],
    ['L l liter liters litre litres litro litros', 1e-3, 'm3', 2], ['t ton tons tonne tonnes tonelada toneladas', 1e3, 'kg', 1], ['eV', 1.602176634e-19, J_, 1], ['u Da', 1.66053906892e-27, 'kg', 2], ['min', 60, 's'], ['h hour hours hora horas', 3600, 's'], ['d day days dia dias', 86400, 's'], ['week weeks semana semanas', 604800, 's'], ['month months mês mes meses', 2629800, 's'], ['year years yr a ano anos', 31557600, 's', 2], ['century centuries século séculos', 3155760000, 's'],
    ['AU au ua UA', 1.495978707e11, 'm'], ['ly al', 9.4607304725808e15, 'm', 2], ['pc', 3.0856775814913673e16, 'm', 1], ['Å', 1e-10, 'm'], ['inch inches polegada polegadas pol', .0254, 'm'], ['ft foot feet pé pés', .3048, 'm'], ['yd yard yards jarda', .9144, 'm'], ['mi mile miles milha milhas', 1609.344, 'm'], ['nmi', 1852, 'm'], ['knot knots kn nó nós', 1852 / 3600, 'm s-1'], ['mph', .44704, 'm s-1'], ['ha hectare hectares', 1e4, 'm2'], ['alqueire', 24200, 'm2'], ['gallon gallons gal galão galões', 3.785411784e-3, 'm3'],
    ['atm', 101325, 'kg m-1 s-2'], ['bar', 1e5, 'kg m-1 s-2', 1], ['mmHg', 133.322387415, 'kg m-1 s-2'], ['torr Torr', 101325 / 760, 'kg m-1 s-2'], ['psi', 6894.757293168, 'kg m-1 s-2'], ['mca', 9806.65, 'kg m-1 s-2'], ['cal', 4.184, J_, 1], ['Cal', 4184, J_], ['Wh', 3600, J_, 1], ['BTU', 1055.05585262, J_], ['erg', 1e-7, J_], ['tTNT', 4.184e9, J_, 1], ['cv', 735.49875, 'kg m2 s-3'], ['hp', 745.6998715822702, 'kg m2 s-3'], ['kgf', 9.80665, 'kg m s-2'], ['dyn', 1e-5, 'kg m s-2'], ['lbf', 4.4482216152605, 'kg m s-2'], ['lb pound pounds libra libras', .45359237, 'kg'], ['oz ounce ounces onça onças', .028349523125, 'kg'], ['arroba arrobas', 15, 'kg'], ['carat carats quilate quilates', 2e-4, 'kg'],
    ['G gauss', 1e-4, 'kg s-2 A-1', 1], ['Ci', 3.7e10, 's-1', 1], ['rem', .01, 'm2 s-2', 1], ['barn b', 1e-28, 'm2', 2], ['Ah', 3600, 'A s', 1], ['debye', 3.3356409519815204e-30, 'A s m'], ['° degree degrees deg grau graus', Math.PI / 180, ''], ['arcmin', Math.PI / 10800, ''], ['arcsec', Math.PI / 648e3, '', 1], ['turn turns volta voltas', TAU, ''], ['rpm', TAU / 60, 's-1'], ['%', .01, ''], ['ppm', 1e-6, ''], ['dB', 1, ''], ['di', 1, 'm-1'], ['jansky Jy', 1e-26, 'kg s-2', 2], ['Tm', 1, 'kg m s-2 A-1']].forEach(a => un(...a));
  const PREF = {q: -30, r: -27, y: -24, z: -21, a: -18, f: -15, p: -12, n: -9, 'µ': -6, 'μ': -6, u: -6, m: -3, c: -2, d: -1, da: 1, h: 2, k: 3, M: 6, G: 9, T: 12, P: 15, E: 18, Z: 21, Y: 24, R: 27, Q: 30};
  const unidade = n => { if (Object.hasOwn(UNI, n)) return {f: UNI[n].f, d: UNI[n].d, n}; for (const k of [1, 2]) { const p = n.slice(0, k), r = n.slice(k); if (r && Object.hasOwn(PREF, p) && Object.hasOwn(UNI, r) && UNI[r].p) return {f: UNI[r].f * 10 ** PREF[p], d: UNI[r].d, n: (p === 'u' ? 'μ' : p) + r}; } return null; };

  /* ---------- constantes ---------- CODATA 2022 e UAI: [símbolos, nome, valor, incerteza, dimensão, LaTeX] */
  const CTE = [['c', 'Speed of light in vacuum', 299792458, 0, 'm s-1', 'c'], ['h', 'Planck constant', 6.62607015e-34, 0, 'kg m2 s-1', 'h'], ['hbar ℏ', 'Reduced Planck constant', 1.054571817646156e-34, 0, 'kg m2 s-1', '\\hbar'], ['e qe', 'Elementary charge', 1.602176634e-19, 0, 'A s', 'e'], ['k kB', 'Boltzmann constant', 1.380649e-23, 0, 'kg m2 s-2 K-1', 'k_B'], ['NA', 'Avogadro’s number', 6.02214076e23, 0, 'mol-1', 'N_A'], ['R', 'Gas constant', 8.31446261815324, 0, 'kg m2 s-2 K-1 mol-1', 'R'], ['F', 'Faraday constant', 96485.33212331002, 0, 'A s mol-1', 'F'],
    ['G', 'Gravitational constant', 6.6743e-11, .00015e-11, 'kg-1 m3 s-2', 'G'], ['g g0', 'Standard gravity', 9.80665, 0, 'm s-2', 'g'], ['eps0 ε0 ε₀', 'Vacuum permittivity', 8.8541878188e-12, 1.4e-21, 'kg-1 m-3 s4 A2', '\\varepsilon_0'], ['mu0 μ0 μ₀', 'Vacuum permeability', 1.25663706127e-6, 2e-16, 'kg m s-2 A-2', '\\mu_0'], ['ke k0', 'Coulomb constant', 8987551786.2, 1.4, 'kg m3 s-4 A-2', 'k_e'],
    ['me', 'Electron mass', 9.1093837139e-31, 2.8e-40, 'kg', 'm_e'], ['mp', 'Proton mass', 1.67262192595e-27, 5.2e-37, 'kg', 'm_p'], ['mn', 'Neutron mass', 1.67492750056e-27, 8.5e-37, 'kg', 'm_n'], ['mmuon', 'Muon mass', 1.883531627e-28, 4.2e-36, 'kg', 'm_\\mu'], ['malfa', 'Mass of the alpha particle', 6.644657345e-27, 2.1e-36, 'kg', 'm_\\alpha'],
    ['alpha alfa α', 'Fine-structure constant', 7.2973525643e-3, 1.1e-12, '', '\\alpha'], ['a0 a₀', 'Bohr radius', 5.29177210544e-11, 8.2e-21, 'm', 'a_0'], ['Ry', 'Rydberg energy', 2.179872361103e-18, 2.4e-30, J_, '\\mathrm{Ry}'], ['Rinf R∞', 'Rydberg constant', 10973731.568157, 1.2e-5, 'm-1', 'R_\\infty'], ['muB μB', 'Bohr magneton', 9.2740100657e-24, 2.9e-33, 'A m2', '\\mu_B'], ['muN μN', 'Nuclear magneton', 5.0507837393e-27, 1.6e-36, 'A m2', '\\mu_N'], ['sigma σ', 'Stefan–Boltzmann constant', 5.670374419184429e-8, 0, 'kg s-3 K-4', '\\sigma'], ['bW', 'Wien constant', 2.897771955185173e-3, 0, 'm K', 'b'], ['phi0 Φ0', 'Magnetic flux quantum', 2.067833848461929e-15, 0, 'kg m2 s-2 A-1', '\\Phi_0'], ['RK', 'Von Klitzing constant', 25812.807459304513, 0, 'kg m2 s-3 A-2', 'R_K'], ['sigmaT σT', 'Thomson cross section', 6.6524587051e-29, 6.2e-38, 'm2', '\\sigma_T'],
    ['Msun Msol', 'Mass of the Sun', 1.98841e30, 4e25, 'kg', 'M_\\odot'], ['Rsun Rsol', 'Radius of the Sun', 6.957e8, 0, 'm', 'R_\\odot'], ['Lsun Lsol', 'Luminosity of the Sun', 3.828e26, 0, 'kg m2 s-3', 'L_\\odot'], ['Tsun Tsol', 'Effective temperature of the Sun', 5772, 0, 'K', 'T_\\odot'], ['Mearth Mterra', 'Mass of the Earth', 5.9722e24, 6e20, 'kg', 'M_\\oplus'], ['Rearth Rterra', 'Mean radius of the Earth', 6.371e6, 0, 'm', 'R_\\oplus'], ['Mmoon Mlua', 'Mass of the Moon', 7.346e22, 0, 'kg', 'M_{\\text{Moon}}'], ['Rmoon Rlua', 'Radius of the Moon', 1.7374e6, 0, 'm', 'R_{\\text{Moon}}'], ['Dmoon Dlua', 'Mean distance to the Moon', 3.844e8, 0, 'm', 'd_{\\text{Moon}}'], ['Mjup', 'Mass of Jupiter', 1.89813e27, 1.9e23, 'kg', 'M_{\\text{Jup}}'], ['Rjup', 'Radius of Jupiter', 6.9911e7, 0, 'm', 'R_{\\text{Jup}}'], ['H0 H₀', 'Hubble constant (Planck)', 67.4e3 / 3.0856775814913673e22, .5e3 / 3.0856775814913673e22, 's-1', 'H_0'], ['Tcmb', 'Temperature of the background radiation', 2.7255, 6e-4, 'K', 'T_{\\text{CMB}}'],
    ['lP', 'Planck length', 1.616255e-35, 1.8e-40, 'm', '\\ell_P'], ['tP', 'Planck time', 5.391247e-44, 6e-49, 's', 't_P'], ['mP', 'Planck mass', 2.176434e-8, 2.4e-13, 'kg', 'm_P'], ['vsom', 'Speed of sound in air at 20 °C', 343.2, 0, 'm s-1', 'v_{\\text{sound}}'], ['pi π', 'Pi', Math.PI, 0, '', '\\pi']].map(([s, n, v, u, d, x]) => ({s: s.split(' ')[0], ns: s.split(' '), n, v, u, d: dm(d), x}));
  const CT = {}; CTE.forEach(c => c.ns.forEach(n => { CT[n] = c; }));

  /* ---------- leitura ---------- */
  const NUM = '(?:\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?(?!\\d)|\\d+(?:\\.\\d+)?|\\.\\d+)(?:[eE][-+−]?\\d+)?', NOME = "[A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ωµΩÅ°%ℏħ√∞][A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ωµ0-9₀-₉_∞]*";
  const TK = new RegExp(`\\s*(?:(${NUM})(?:\\s*[×x·*]\\s*10\\s*(\\^\\s*[-+−]?\\s*\\d+|[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?|(${NOME})|([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)|(\\*\\*|\\+-|\\+/-|->|[-+−–*×·⋅/÷:^()\\[\\]{}=;±→≈|!]))`, 'y');
  const deSup = s => [...s].map(c => '-+0123456789'['⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]).join('');
  const valN = s => { s = s.replace(/−/g, '-'); const [m, e] = s.split(/[eE]/); const k = m.replace(/,/g, ''); return Number(k + (e !== undefined ? 'e' + e : '')); };
  function tokens(s, xis) {
    const o = []; TK.lastIndex = 0; s = s.replace(/\s+$/, ''); let i = 0;
    while (i < s.length) { TK.lastIndex = i; const m = TK.exec(s); if (!m) throw new ErroU(`I didn’t understand "${s.slice(i).trim()[0]}".`); i = TK.lastIndex;
      if (m[1] !== undefined) { let v = valN(m[1]), x = m[1]; if (m[2]) { const e = m[2][0] === '^' ? Number(m[2].slice(1).replace(/\s/g, '').replace('−', '-')) : Number(deSup(m[2])); v = Number(v + 'e' + e); if (!isFinite(v)) v = valN(m[1]) * 10 ** e; x += 'e' + e; } o.push({k: 'n', v, x}); }
      else if (m[3] !== undefined) { const n = m[3]; if (n === 'x' && !xis && o.length && o[o.length - 1].k !== 'o' && /^\s*[\d(A-Za-zÀ-ÿ]/.test(s.slice(i))) o.push({k: 'o', o: '*'}); else o.push({k: 'm', n}); } else if (m[4] !== undefined) o.push({k: 'p', v: Number(deSup(m[4]))});
      else { let c = m[5]; c = {'×': '*', '⋅': '·', '−': '-', '–': '-', '÷': '/', ':': '/', '**': '^', '+-': '±', '+/-': '±', '[': '(', '{': '(', ']': ')', '}': ')', '->': '→'}[c] || c; o.push({k: 'o', o: c}); } }
    return o;
  }
  /* árvore: n número · u unidade · c constante · v variável · op + - * / ^ · neg · fn · pm */
  const AMB = {g: 'gram', h: 'hour', G: 'gauss', F: 'farad', d: 'day', a: 'year', b: 'barn', u: 'atomic mass unit', k: ''};
  function analisa(txt, vars, forca) {
    let i = 0; const notas = new Set(), lidos = new Set(), v_ = n => vars && (vars.has ? vars.has(n) : Object.hasOwn(vars, n)), T_ = tokens(txt, forca === 'f' || v_('x')); if (!T_.length) throw new ErroU('');
    const ve = o => T_[i] && T_[i].k === 'o' && T_[i].o === o, come = o => ve(o) && ++i; let cu = false, amb = false; /* cu: o contexto pede unidade */
    const resolve = n => {
      if (forca === 'f') return v_(n) ? {t: 'v', n} : Object.hasOwn(CT, n) ? {t: 'c', n, c: CT[n]} : null; /* dentro de uma fórmula não há unidades */
      const u = unidade(n), c = Object.hasOwn(CT, n) ? CT[n] : null; if (cu && u && !(forca && c && AMB[n])) { if (c && AMB[n]) { amb = true; lidos.add(`${n} was read as ${AMB[n]}`); } return {t: 'u', n: u.n, f: u.f, d: u.d}; }
      if (v_(n)) return {t: 'v', n}; if (c) { if (cu && u && AMB[n]) lidos.add(`${n} was read as ${c.n[0].toLowerCase() + c.n.slice(1)}`); return {t: 'c', n, c}; } if (u) return {t: 'u', n: u.n, f: u.f, d: u.d};
      const m = n.match(/^(.*?)(\d)$/); if (m) { const w = unidade(m[1]); if (w) return {t: 'op', o: '^', a: {t: 'u', n: w.n, f: w.f, d: w.d}, b: {t: 'n', v: +m[2], x: m[2]}}; } return null;
    };
    /* depois de uma barra, (kg K) são unidades; (h c) não, porque c não é unidade */
    const soUnidades = j => { let n = 1; for (; j < T_.length && n; j++) { const t = T_[j]; if (t.k === 'o') { if (t.o === '(') n++; else if (t.o === ')') n--; else if (t.o === '+' || t.o === '-' || t.o === '±') return false; } else if (t.k === 'm' && (v_(t.n) || !unidade(t.n) && !unidade(t.n.replace(/\d$/, '')))) return false; } return true; };
    const comecaP = () => { const t = T_[i]; return t && (t.k === 'n' || t.k === 'm' && !/^(in|to)$/.test(t.n) || t.k === 'o' && t.o === '('); };
    function primario() {
      const t = T_[i]; if (!t) throw new ErroU('The calculation is incomplete.');
      if (t.k === 'n') { i++; let r = {t: 'n', v: t.v, x: t.x}; if (ve('±')) { i++; const s = T_[i]; if (!s || s.k !== 'n') throw new ErroU('A number must follow the ±.'); i++; let u = s.v, x = s.x; if (T_[i] && T_[i].k === 'm' && T_[i].n === '%') { i++; u = Math.abs(t.v) * u / 100; x += '%'; } r = {t: 'pm', v: t.v, u, x: t.x, y: x, id: 'e' + i}; } cu = true; return r; }
      if (t.k === 'm') {
        const nf = APEL[t.n] || t.n; if (Object.hasOwn(FN, nf) && !(v_(t.n))) { i++; let a; if (come('(')) { cu = false; a = [expr()]; while (come(';')) a.push(expr()); if (!come(')') && T_[i]) throw new ErroU('A closing parenthesis is missing.'); } else { cu = false; a = [cadeia()]; } cu = false; if (/^(sen|cos|tg)$/.test(nf) && a[0].t === 'n' && a[0].v > 6.3) notas.add(`The angle was read in radians. For degrees, write ${a[0].x}°`); return {t: 'fn', f: nf, a: a[0]}; }
        const r = resolve(t.n);
        if (!r) throw new ErroU(`I don’t know "${t.n}".`); i++;
        if (forca !== 'f' && r.t === 'c' && r.n === 'e' && ve('^') && T_[i + 1] && !(T_[i + 1].k === 'n' && Number.isInteger(T_[i + 1].v))) { i++; const p = unario(); notas.add('e^ was read as an exponential'); cu = false; return {t: 'fn', f: 'exp', a: p}; }
        cu = r.t === 'u' || r.t === 'op'; return r;
      }
      if (come('(')) { const a = cu; if (cu && !soUnidades(i)) cu = false; const r = expr(); if (!come(')') && T_[i]) throw new ErroU('A closing parenthesis is missing.'); cu = a || r.t === 'n' || r.t === 'pm' || r.t === 'neg' && r.a.t === 'n'; return {...r, par: true}; }
      if (come('|')) { cu = false; const r = expr(); come('|'); return {t: 'fn', f: 'abs', a: r}; }
      throw new ErroU(t.k === 'p' ? 'Exponent without a base.' : `I didn’t expect "${t.o}" here.`);
    }
    function potencia() { let b = primario(); const c0 = cu; for (;;) { if (T_[i] && T_[i].k === 'p') { const v = T_[i++].v; b = {t: 'op', o: '^', a: b, b: {t: 'n', v, x: String(v)}}; } else if (ve('^')) { i++; const e = unario(true); b = {t: 'op', o: '^', a: b, b: e}; } else break; } cu = c0; return b; }
    function unario(so) { if (come('-')) return {t: 'neg', a: unario(so)}; if (come('+')) return unario(so); return so ? (() => { const p = primario(); return p; })() : potencia(); }
    const ehUni = a => a.t === 'u' || a.t === 'op' && a.o === '^' && ehUni(a.a) || a.t === 'op' && (a.o === '*' || a.o === '/') && ehUni(a.a) && ehUni(a.b);
    const soNum = a => a.t === 'n' || a.t === 'pm' || a.t === 'neg' && soNum(a.a) || a.t === 'op' && soNum(a.a) && soNum(a.b);
    const proxU = () => { const t = T_[i]; if (!t || t.k !== 'm' || /^(in|to)$/.test(t.n)) return false; const a = cu; cu = true; const r = !v_(t.n) && resolve(t.n); cu = a; return r && (r.t === 'u' || r.t === 'op'); };
    /* número com a unidade colada: 5 km, 3 m/s fica para o termo */
    function cadeia() { let a = unario(); while (comecaP() && !ve('(') && T_[i].k === 'm') a = {t: 'op', o: '*', i: 1, a, b: potencia()}; return a; }
    function termo() {
      let a = unario();
      for (;;) {
        if (ve('*') || ve('·')) { const pt = T_[i++].o === '·'; if (!pt || !ultU) cu = false; const b = unario(); ultU = ehUni(b); a = {t: 'op', o: '*', a, b}; }
        else if (ve('/')) { i++; const eraU = ultU || fimU(a); if (!eraU) cu = soNum(a); let b = unario(); if (!(soNum(a) && soNum(b))) while (proxU()) { cu = true; b = {t: 'op', o: '*', i: 1, a: b, b: potencia()}; } ultU = ehUni(b); a = {t: 'op', o: '/', a, b, u: eraU && ehUni(b) ? 1 : 0}; cu = ultU; }
        else if (comecaP()) { const b = potencia(); ultU = ehUni(b); a = {t: 'op', o: '*', i: 1, a, b}; }
        else break;
      } return a;
    }
    let ultU = false; const fimU = a => a.par ? false : a.t === 'op' && (a.o === '*' || a.o === '/') ? fimU(a.b) : ehUni(a);
    function expr() { let a = termo(); while (ve('+') || ve('-')) { const o = T_[i++].o; cu = false; ultU = false; a = {t: 'op', o, a, b: termo()}; } return a; }
    let nome = null; if (T_[0].k === 'm' && T_[1] && T_[1].k === 'o' && T_[1].o === '=' && !v_(T_[0].n + '=')) { nome = T_[0].n; i = 2; if (!T_[2]) throw new ErroU('The calculation is incomplete.'); }
    const a = expr(); let em = null, dir = null;
    if (ve('=')) { i++; if (T_[i]) { cu = false; dir = expr(); } }
    if (T_[i] && (ve('→') || T_[i].k === 'm' && /^(in|to)$/.test(T_[i].n))) { i++; if (T_[i]) { cu = true; em = expr(); } }
    if (T_[i]) throw new ErroU(T_[i].k === 'o' && T_[i].o === ')' ? 'There is an extra parenthesis.' : 'I didn’t understand the end of the calculation.');
    return {a, em, nome, dir, amb, lidos: [...lidos], notas: [...notas]};
  }

  /* ---------- conta ---------- */
  let comInc = false, avisos = null;
  function conta(a, env) {
    switch (a.t) {
      case 'n': return new Q(a.v); case 'pm': return new Q(a.v, Z, {[a.id]: a.u});
      case 'u': return new Q(a.f, a.d); case 'c': return new Q(a.c.v, a.c.d, comInc && a.c.u ? {['c' + a.c.s]: a.c.u} : null);
      case 'v': { const q = env && (env.get ? env.get(a.n) : env[a.n]); if (q === undefined || q === null) throw new ErroU(`Missing the value of ${a.n}.`); return q; }
      case 'neg': { const q = conta(a.a, env); return new Q(-q.v, q.d, je(q.e, -1, null, 0)); } case 'fn': return FN[a.f](conta(a.a, env));
      case 'op': { if (a.o === '*' && a.b.t === 'gc') { const n = conta(a.a, env); return a.b.f(n); } const x = conta(a.a, env), y = conta(a.b, env); return a.o === '+' ? soma(x, y) : a.o === '-' ? soma(x, y, -1) : a.o === '*' ? mul(x, y) : a.o === '/' ? div(x, y) : pot(x, y); }
      case 'gc': throw new ErroU('°C needs a number before it.');
    }
  }
  /* número seguido de °C ou °F vira temperatura absoluta; em unidade composta, °C vale um kelvin */
  const temPM = a => a && (a.t === 'pm' || a.t === 'op' && (temPM(a.a) || temPM(a.b)) || (a.t === 'neg' || a.t === 'fn') && temPM(a.a));
  un('°C', 1, 'K'); un('°F', 5 / 9, 'K'); UNI['ºC'] = UNI['°C']; UNI['ºF'] = UNI['°F']; UNI['º'] = UNI['°'];
  const GC = {'°C': n => new Q(n.v + 273.15, dm('K'), n.e), '°F': n => new Q((n.v + 459.67) * 5 / 9, dm('K'), je(n.e, 5 / 9, null, 0))};
  const litN = a => a.t === 'n' || a.t === 'pm' || a.t === 'neg' && litN(a.a);
  function graus(a, prod) { if (!a || typeof a !== 'object') return a; if (a.t === 'op' && a.o === '*' && a.i && a.b.t === 'u' && GC[a.b.n] && litN(a.a)) { if (prod && avisos) avisos.push('The temperature in °C became absolute (273.15 was added). For a difference, write it in K.'); return {...a, b: {t: 'gc', n: a.b.n, f: GC[a.b.n]}}; } if (avisos && a.t === 'op' && a.o === '*' && a.i && a.b.t === 'u' && GC[a.b.n] && a.a.t === 'op' && (a.a.o === '*' || a.a.o === '/') && litN(a.a.b)) avisos.push(`In the middle of a product, ${a.b.n} was read as a temperature difference. For the absolute temperature, put it in parentheses: (${a.a.b.x || a.a.b.a.x} ${a.b.n})`); if (a.t === 'op') { const p = a.o === '*' || a.o === '/'; return {...a, a: graus(a.a, p || prod && a.o === '^'), b: graus(a.b, p)}; } if (a.t === 'neg' || a.t === 'fn') return {...a, a: graus(a.a, prod)}; return a; }

  /* ---------- nomes das grandezas ---------- */
  const GR = [['', 'pure number', ''], ['m', 'length', 'm'], ['m2', 'area', 'm²'], ['m3', 'volume', 'm³'], ['s', 'time', 's'], ['s-1', 'frequency', 's⁻¹'], ['m s-1', 'velocity', 'm/s'], ['m s-2', 'acceleration', 'm/s²'], ['m s-3', 'jerk', 'm/s³'], ['s-2', 'angular acceleration', 's⁻²'], ['kg', 'mass', 'kg'], ['kg m s-1', 'linear momentum', 'kg·m/s'], ['kg m s-2', 'force', 'N'], [J_, 'energy', 'J'], ['kg m2 s-3', 'power', 'W'], ['kg m-1 s-2', 'pressure', 'Pa'], ['kg m-3', 'density', 'kg/m³'], ['kg m-2', 'mass per area', 'kg/m²'], ['kg m-1', 'mass per length', 'kg/m'], ['kg m2 s-1', 'angular momentum', 'J·s'], ['kg m2', 'moment of inertia', 'kg·m²'], ['kg s-2', 'spring constant', 'N/m'], ['kg m-1 s-1', 'viscosity', 'Pa·s'], ['m2 s-1', 'diffusivity', 'm²/s'], ['m3 s-1', 'flow rate', 'm³/s'], ['kg s-1', 'mass flow rate', 'kg/s'], ['m2 s-2', 'energy per mass', 'J/kg'], ['m3 kg-1 s-2', 'gravitational constant', 'N·m²/kg²'], ['m3 s-2', 'gravitational parameter', 'm³/s²'],
    ['A', 'electric current', 'A'], ['A s', 'electric charge', 'C'], ['kg m2 s-3 A-1', 'voltage', 'V'], ['kg m2 s-3 A-2', 'electrical resistance', 'Ω'], ['kg-1 m-2 s3 A2', 'conductance', 'S'], ['kg-1 m-2 s4 A2', 'capacitance', 'F'], ['kg m2 s-2 A-2', 'inductance', 'H'], ['kg s-2 A-1', 'magnetic field', 'T'], ['kg m2 s-2 A-1', 'magnetic flux', 'Wb'], ['kg m s-3 A-1', 'electric field', 'V/m'], ['kg m3 s-3 A-1', 'electric flux', 'V·m'], ['A m-1', 'magnetic field H', 'A/m'], ['A m-2', 'current density', 'A/m²'], ['A s m-1', 'charge per length', 'C/m'], ['A s m-2', 'charge per area', 'C/m²'], ['A s m-3', 'charge per volume', 'C/m³'], ['A s m', 'electric dipole', 'C·m'], ['A m2', 'magnetic moment', 'A·m²'], ['kg-1 m-3 s4 A2', 'permittivity', 'F/m'], ['kg m s-2 A-2', 'permeability', 'H/m'], ['kg m3 s-3 A-2', 'resistivity', 'Ω·m'], ['kg-1 m-3 s3 A2', 'electrical conductivity', 'S/m'], ['kg-1 s2 A', 'mobility', 'm²/(V·s)'], ['A s kg-1', 'charge per mass', 'C/kg'], ['m3 A-1 s-1', 'Hall coefficient', 'm³/C'],
    ['K', 'temperature', 'K'], ['K-1', 'coefficient of expansion', 'K⁻¹'], [J_ + ' K-1', 'entropy', 'J/K'], ['m2 s-2 K-1', 'specific heat', 'J/(kg·K)'], ['kg m s-3 K-1', 'thermal conductivity', 'W/(m·K)'], ['kg s-3', 'intensity', 'W/m²'], ['kg s-3 K-4', 'radiation constant', 'W/(m²·K⁴)'], ['kg s-3 K-1', 'heat transfer coefficient', 'W/(m²·K)'], ['m K', 'length times temperature', 'm·K'], ['K m-1', 'temperature gradient', 'K/m'], ['K W-1', 'thermal resistance', 'K/W'], ['mol', 'amount of substance', 'mol'], ['mol-1', 'number per mole', 'mol⁻¹'], ['kg mol-1', 'molar mass', 'kg/mol'], [J_ + ' mol-1', 'energy per mole', 'J/mol'], [J_ + ' K-1 mol-1', 'molar heat', 'J/(mol·K)'], ['mol m-3', 'concentration', 'mol/m³'], ['A s mol-1', 'charge per mole', 'C/mol'], ['m3 mol-1', 'molar volume', 'm³/mol'],
    ['m-1', 'wavenumber', 'm⁻¹'], ['m-2', 'per area', 'm⁻²'], ['m-3', 'particle density', 'm⁻³'], ['cd', 'luminous intensity', 'cd'], ['cd m-2', 'illuminance', 'lx'], ['m2 kg-1', 'area per mass', 'm²/kg'], ['kg m3 s-2', 'energy times distance', 'J·m'], ['kg-1', 'per mass', 'kg⁻¹'], ['kg m4 s-1', '', ''], ['kg m4 s-3 A-1', '', ''], ['m2 s-3', 'dissipation', 'W/kg'], ['m-2 s-1', 'particle flux', 'm⁻²·s⁻¹']].map(([d, n, u]) => ({d: dm(d), n, u}));
  const grandeza = d => GR.find(g => ig(g.d, d)) || null;
  const baseU = d => { const N = ['m', 'kg', 's', 'A', 'K', 'mol', 'cd'], o = [1, 0, 2, 3, 4, 5, 6].filter(i => d[i]); const exp = v => v === 1 ? '' : Number.isInteger(v) ? sup(v) : '^' + nf(v, 3); return o.sort((a, b) => (d[b] > 0) - (d[a] > 0)).map(i => N[i] + exp(d[i])).join('·'); };
  const nomeD = d => { const g = grandeza(d); return g && g.n ? g.n : baseU(d); }, unidadeDe = d => { const g = grandeza(d); return g && (g.u || puro(d)) ? g.u : baseU(d); };
  const dimTxt = d => { const N = ['L', 'M', 'T', 'I', 'Θ', 'N', 'J'], o = [1, 0, 2, 3, 4, 5, 6].filter(i => d[i]); return o.length ? o.map(i => N[i] + (d[i] === 1 ? '' : Number.isInteger(d[i]) ? sup(d[i]) : '^' + nf(d[i], 2))).join(' ') : ''; };

  /* ---------- escrita ---------- */
  const PX = [[-15, 'f'], [-12, 'p'], [-9, 'n'], [-6, 'μ'], [-3, 'm'], [0, ''], [3, 'k'], [6, 'M'], [9, 'G'], [12, 'T'], [15, 'P']];
  const PREFIXA = new Set(['m', 's', 'N', 'J', 'W', 'Pa', 'C', 'V', 'Ω', 'F', 'H', 'T', 'A', 'Wb', 'S']);
  const limpo = (v, sig) => { const t = sg(v, sig); return t.replace(/(\.\d*?)0+(?=$| )/, '$1').replace(/\.(?=$| )/, ''); };
  /* valor com incerteza: 9,81 ± 0,05 — a incerteza com 1 ou 2 algarismos e o valor nas mesmas casas */
  function escreve(v, s, sig = 6) {
    if (!s || !isFinite(s)) return limpo(v, sig); let e = Math.floor(Math.log10(Math.abs(s))); const l = s / 10 ** e; const n = l < 2.95 ? 1 : 0; let c = n - e; const ev = v ? Math.floor(Math.log10(Math.abs(v))) : 0;
    if (Math.abs(ev) > 4 || c > 6 || -c > 1) { const k = 10 ** ev, cc = Math.max(0, n - (e - ev)); return `(${nx(v / k, cc)} ± ${nx(s / k, cc)}) × 10${sup(ev)}`; } c = Math.max(0, c); return `${nx(v, c)} ± ${nx(s, c)}`;
  }
  /* escolhe unidade e prefixo e devolve {t: texto, u: unidade, v} */
  function mostraQ(q, sig = 6) {
    const u = unidadeDe(q.d), av = Math.abs(q.v), f = (k, n) => ({t: escreve(q.v / k, q.s / k, sig), u: n});
    if (u === 'm²' && av) { if (av < 1e-5) return f(1e-6, 'mm²'); if (av < .1) return f(1e-4, 'cm²'); if (av >= 1e6) return f(1e6, 'km²'); } if (u === 'm³' && av) { if (av < 1e-6) return f(1e-9, 'mm³'); if (av < 1e-3) return f(1e-6, 'cm³'); if (av < 1) return f(1e-3, 'L'); if (av >= 1e9) return f(1e9, 'km³'); } if (u === 'kg' && av && av < 1 && av >= 1e-9) return av >= 1e-3 ? f(1e-3, 'g') : av >= 1e-6 ? f(1e-6, 'mg') : f(1e-9, 'μg'); if (PREFIXA.has(u) && q.v !== 0) { const l = Math.floor(Math.log10(Math.abs(q.v)) + 1e-9), k = PX.filter(p => p[0] <= l).pop() || PX[0]; if (l >= -15 && l < 18 && !(u === 's' && l > 0) && !(u === 'm' && l > 6) && !(l >= -2 && l < 0 && u !== 's' && u !== 'F' && u !== 'H') && !(l >= 0 && l < 4)) return {t: escreve(q.v / 10 ** k[0], q.s / 10 ** k[0], sig), u: k[1] + u}; }
    return {t: escreve(q.v, q.s, sig), u};
  }
  /* outras formas de dizer a mesma grandeza */
  const EQV = [[J_, ['J', 'kJ', 'eV', 'keV', 'MeV', 'GeV', 'kWh', 'cal', 'kcal', 'tTNT']], ['m', ['km', 'm', 'cm', 'nm', 'Å', 'inch', 'ft', 'AU', 'ly', 'Mpc']], ['kg', ['kg', 'g', 't', 'u', 'Msol', 'Mterra']], ['s', ['s', 'min', 'h', 'days', 'years']], ['m s-1', ['m/s', 'km/h', 'km/s', 'c']], ['kg m-1 s-2', ['atm', 'bar', 'mmHg', 'psi']], ['kg m2 s-3', ['W', 'hp', 'Lsol']], ['kg m s-2', ['N', 'kgf']], ['s-1', ['Hz', 'rpm', 'kHz', 'MHz', 'THz']], ['m3', ['L', 'mL', 'cm³']], ['m2', ['cm²', 'ha', 'km²', 'barn']], ['K', ['°C', 'K']], ['kg m2 s-1', ['hbar', 'h']], ['m s-2', ['g']], ['A s', ['e', 'mAh']], ['kg s-2 A-1', ['gauss']], ['kg m-3', ['g/cm³']], ['m2 s-2', ['Gy', 'eV/u']]].map(([d, l]) => [dm(d), l]);
  const ROT = {hbar: 'ℏ', h: 'h (Planck)', e: 'elementary charges', c: 'of the speed of light', Msol: 'solar masses', Mterra: 'Earth masses', Lsol: 'Suns', tTNT: 't of TNT'};
  function equivalentes(q) {
    const e = EQV.find(x => ig(x[0], q.d)); if (!e) return []; return e[1].map(n => { let v, s = 0; if (n === '°C') { v = q.v - 273.15; s = q.s; } else { const a = conta(analisa('1 ' + n).a, null), b = n === 'g' && ig(q.d, dm('m s-2')) ? new Q(9.80665) : n === 'e' || n === 'h' && ig(q.d, dm('kg m2 s-1')) ? new Q(CT[n].v) : a; v = q.v / b.v; s = q.s / b.v; } return {u: ROT[n] && !(n === 'h' && ig(q.d, dm('s'))) ? ROT[n] : n, v, t: escreve(v, s, 4)}; }).filter(x => x.u === '°C' ? q.v < 1e5 : Math.abs(x.v) >= .01 && Math.abs(x.v) < 1e7 || q.v === 0);
  }

  /* ---------- LaTeX ---------- */
  const GREGO = {alpha: 'alpha', gamma: 'gamma', theta: 'theta', kappa: 'kappa', lambda: 'lambda', mu: 'mu', nu: 'nu', rho: 'rho', sigma: 'sigma', phi: 'phi', omega: 'omega', epsilon: 'varepsilon', tau: 'tau', alfa: 'alpha', beta: 'beta', gama: 'gamma', delta: 'delta', eps: 'varepsilon', eta: 'eta', teta: 'theta', capa: 'kappa', lam: 'lambda', mi: 'mu', ni: 'nu', ro: 'rho', sig: 'sigma', fi: 'phi', psi: 'psi', om: 'omega', Om: 'Omega', Fi: 'Phi', qsi: 'xi', L_: 'Lambda'};
  function simb(n) { /* v0 → v_0, DT → ΔT, lam1 → λ₁, x_max → x_{máx} */
    let m; if (n === 'pl') return "p'"; if (n === 'k') return 'k'; /* aqui é a letra de uma fórmula (mola, condução); a constante de Boltzmann passa por outro caminho */ if (Object.hasOwn(CT, n)) return CT[n].x; if ((m = n.match(/^D([A-Za-z]\w*)$/)) && n !== 'D' && n !== 'Da') return '\\Delta ' + simb(m[1]); if ((m = n.match(/^(.+?)_(.+)$/))) return simb(m[1]) + '_{\\text{' + m[2] + '}}'; if ((m = n.match(/^([A-Za-zÀ-ÿ]+?)(\d+)$/))) return simb(m[1]) + '_{' + m[2] + '}';
    if (Object.hasOwn(GREGO, n)) return '\\' + GREGO[n]; return n.length > 1 ? '\\text{' + n + '}' : n;
  }
  const numT = a => { const [m, e] = a.x.split(/[eE]/); const k = m.replace(/,/g, '{,}'); return k + (e !== undefined ? `\\times10^{${+e.replace('−', '-')}}` : ''); };
  const uT = n => n === '%' ? '\\%' : n === '°' || n === 'º' ? '^{\\circ}' : /^[°º]/.test(n) ? `{}^{\\circ}\\mathrm{${n.slice(1)}}` : `\\mathrm{${n.replace('μ', '\\mu ').replace('µ', '\\mu ').replace('Ω', '\\Omega ').replace('Å', '\\AA ')}}`;
  const PREC = a => a.t === 'op' ? a.o === '+' || a.o === '-' ? 1 : a.o === '^' ? 4 : a.o === '/' ? 5 : 2 : a.t === 'neg' ? 1.5 : 5;
  const ehU = a => a.t === 'u' || a.t === 'gc' || a.t === 'op' && a.o !== '+' && a.o !== '-' && ehU(a.a) && (a.o === '^' || ehU(a.b));
  /* expressão solta ou expoente: (−k)·t vira −(k·t), com o sinal na frente de tudo */
  const texS = (a, mv) => { const s = semNeg(a); return !s ? tex(a, mv) : PREC(s) < 1.8 ? `-\\left(${tex(s, mv)}\\right)` : '-' + tex(s, mv); };
  const semNeg = x => { if (x.t === 'neg') return x.a; if (x.t !== 'op' || x.o !== '*' && x.o !== '/') return null; const l = semNeg(x.a); return l && {...x, a: l}; };
  /* mostra(v): como escrever cada variável (padrão, o símbolo) */
  function tex(a, mv) {
    const p = (x, n) => { const s = tex(x, mv); return PREC(x) < n ? `\\left(${s}\\right)` : s; };
    switch (a.t) {
      case 'n': return numT(a); case 'pm': return `\\left(${numT(a)}\\pm${numT({x: a.y.replace('%', '')})}${/%/.test(a.y) ? '\\%' : ''}\\right)`; case 'u': case 'gc': return uT(a.n); case 'c': return a.c.x; case 'v': return mv ? mv(a.n) : simb(a.n); case 'lit': return a.x;
      case 'neg': return '-' + p(a.a, 1.8); case 'fn': { if (a.f === 'raiz') return `\\sqrt{${tex(a.a, mv)}}`; if (a.f === 'cbrt') return `\\sqrt[3]{${tex(a.a, mv)}}`; if (a.f === 'abs') return `\\left|${tex(a.a, mv)}\\right|`; if (a.f === 'exp') return `e^{${texS(a.a, mv)}}`; if (a.f === 'gama') return `\\gamma\\left(${tex(a.a, mv)}\\right)`; const n = {sen: '\\sin', tg: '\\tan', cos: '\\cos', arcsen: '\\arcsin', arccos: '\\arccos', arctg: '\\arctan', senh: '\\sinh', cosh: '\\cosh', tgh: '\\tanh', artgh: '\\operatorname{artanh}', ln: '\\ln', log: '\\log', log2: '\\log_2'}[a.f] || `\\operatorname{${a.f}}`; return a.a.t === 'op' && !(a.a.o === '/') || a.a.t === 'neg' || mv ? `${n}\\left(${tex(a.a, mv)}\\right)` : `${n} ${tex(a.a, mv)}`; }
      case 'op': {
        if (a.o === '/') { if (ehU(a.a) && ehU(a.b) || a.u && a.a.t === 'op' && a.a.i) { const d = tex(a.b, mv); return `${tex(a.a, mv)}/${a.b.t === 'op' && a.b.o !== '^' ? `(${d})` : d}`; } return `\\frac{${tex(a.a, mv)}}{${tex(a.b, mv)}}`; }
        if (a.o === '^') { if (a.b.t === 'op' && a.b.o === '/' && a.b.a.t === 'n' && a.b.a.v === 1 && a.b.b.t === 'n') return `\\sqrt${a.b.b.v === 2 ? '' : `[${a.b.b.x}]`}{${tex(a.a, mv)}}`; const b = a.a; if (b.t === 'fn' && /^(sen|cos|tg)$/.test(b.f) && a.b.t === 'n') { const n = {sen: '\\sin', tg: '\\tan', cos: '\\cos'}[b.f]; const s = tex(b.a, mv); return `${n}^{${tex(a.b, mv)}}${b.a.t === 'op' || mv ? `\\left(${s}\\right)` : ' ' + s}`; } return `${b.t === 'op' || b.t === 'neg' || b.t === 'fn' && b.f !== 'raiz' || b.t === 'lit' && b.g || b.t === 'n' && /e/i.test(b.x) || b.t === 'v' && mv && mv(b.n) !== simb(b.n) ? `\\left(${tex(b, mv)}\\right)` : tex(b, mv)}^{${texS(a.b, mv)}}`; }
        if (a.o === '*') { const x = p(a.a, 1.9), y = p(a.b, 1.9); const nB = /^[\d(]/.test(y) || a.b.t === 'n' || a.b.t === 'pm' || a.b.t === 'lit' || a.b.t === 'v' && mv && /^[\d\\(]*\\?[\d(]/.test(y); if (ehU(a.b)) return x + (a.b.t === 'u' && /^(°|º|%)$/.test(a.b.n) ? '' : ehU(a.a) ? '{\\cdot}' : '\\,') + y; return x + (nB || mv ? '\\cdot ' : a.i ? '\\,' : a.a.t === 'n' ? '\\,' : '\\,') + y; }
        const fraco = PREC(a.b) === 1 && a.o === '-' || a.b.t === 'neg'; return `${tex(a.a, mv)}${a.o}${fraco ? `\\left(${tex(a.b, mv)}\\right)` : tex(a.b, mv)}`;
      }
    } return '';
  }

  /* ---------- isolar uma variável ---------- */
  const tem = (a, n) => !a ? 0 : a.t === 'v' ? +(a.n === n) : a.t === 'op' ? tem(a.a, n) + tem(a.b, n) : a.t === 'neg' || a.t === 'fn' ? tem(a.a, n) : 0;
  const N_ = v => ({t: 'n', v, x: String(v)}), op = (o, a, b) => ({t: 'op', o, a, b}), umS = a => a.t === 'n' && a.v === 1;
  const mul_ = (a, b) => umS(a) ? b : umS(b) ? a : a.t === 'op' && a.o === '/' ? op('/', mul_(a.a, b), a.b) : b.t === 'op' && b.o === '/' ? op('/', mul_(a, b.a), b.b) : a.t === 'n' && b.t !== 'n' || b.t !== 'n' ? op('*', a, b) : op('*', b, a);
  const div_ = (a, b) => umS(b) ? a : a.t === 'op' && a.o === '/' ? op('/', a.a, mul_(a.b, b)) : b.t === 'op' && b.o === '/' ? op('/', mul_(a, b.b), b.a) : op('/', a, b);
  const INV = {raiz: x => op('^', x, N_(2)), cbrt: x => op('^', x, N_(3)), ln: x => ({t: 'fn', f: 'exp', a: x}), exp: x => ({t: 'fn', f: 'ln', a: x}), log: x => op('^', N_(10), x), log2: x => op('^', N_(2), x), sen: x => ({t: 'fn', f: 'arcsen', a: x}), cos: x => ({t: 'fn', f: 'arccos', a: x}), tg: x => ({t: 'fn', f: 'arctg', a: x}), arcsen: x => ({t: 'fn', f: 'sen', a: x}), arccos: x => ({t: 'fn', f: 'cos', a: x}), arctg: x => ({t: 'fn', f: 'tg', a: x}), tgh: x => ({t: 'fn', f: 'artgh', a: x})};
  function isola(e, d, n) { /* e = d; devolve a árvore de n, ou null se não der para isolar */
    let a = e, r = d; if (tem(e, n) + tem(d, n) !== 1) return null; if (tem(d, n)) { a = d; r = e; }
    for (let k = 0; k < 60; k++) {
      if (a.t === 'v') return r; if (a.t === 'neg') { r = r.t === 'neg' ? r.a : {t: 'neg', a: r}; a = a.a; continue; } if (a.t === 'fn') { if (!INV[a.f]) return null; r = INV[a.f](r); a = a.a; continue; } if (a.t !== 'op') return null; const e1 = tem(a.a, n) > 0, x = a.a, y = a.b;
      if (a.o === '+') { r = op('-', r, e1 ? y : x); a = e1 ? x : y; } else if (a.o === '-') { if (e1) { r = op('+', r, y); a = x; } else { r = op('-', x, r); a = y; } }
      else if (a.o === '*') { r = div_(r, e1 ? y : x); a = e1 ? x : y; } else if (a.o === '/') { if (e1) { r = mul_(r, y); a = x; } else { r = div_(x, r); a = y; } }
      else if (a.o === '^') { if (e1) { if (y.t === 'n' && y.v === 2) r = {t: 'fn', f: 'raiz', a: r}; else if (y.t === 'n' && y.v === 3) r = {t: 'fn', f: 'cbrt', a: r}; else if (y.t === 'n' || y.t === 'neg' && y.a.t === 'n') { const v = y.t === 'n' ? y.v : -y.a.v; r = v < 0 ? op('^', div_(N_(1), r), op('/', N_(1), N_(-v))) : op('^', r, op('/', N_(1), N_(v))); } else r = op('^', r, div_(N_(1), y)); a = x; } else { r = op('/', {t: 'fn', f: 'ln', a: r}, {t: 'fn', f: 'ln', a: x}); a = y; } } else return null;
    } return null;
  }
  /* procura numérica, para quando a variável aparece mais de uma vez */
  function procura(f, n, env, d) {
    const F = v => { try { const q = f({...env, [n]: new Q(v, d)}); return q.v; } catch (e) { return NaN; } }, sols = [];
    for (const s of [1, -1]) { let a = null, fa = NaN; for (let i = 0; i <= 2400; i++) { const x = s * 10 ** (-30 + i * .025), y = F(x); if (isFinite(y) && isFinite(fa) && a !== null && (y === 0 || y * fa < 0)) { let l = a, h = x, fl = fa; for (let k = 0; k < 200; k++) { const m = (l + h) / 2, fm = F(m); if (fm === 0) { l = h = m; break; } if (fm * fl < 0) h = m; else { l = m; fl = fm; } } const m = (l + h) / 2; if (Math.abs(F(m)) <= 1e-6 * (Math.abs(F(a)) + Math.abs(y))) sols.push(m); } a = x; fa = y; } if (sols.length && s > 0) break; } return sols;
  }

  /* conta completa a partir do texto digitado */
  function calcula(txt, env) {
    const tenta = p => {
      avisos = []; comInc = temPM(p.a); if (!comInc && env) { for (const k in env) if (env[k] && env[k].e && tem(p.a, k)) comInc = true; } let q, em = null; try { q = conta(graus(p.a), env); } finally { comInc = false; }
      const av = [...new Set(avisos)]; if (!isFinite(q.v)) throw new ErroU(isNaN(q.v) ? 'This calculation has no real value.' : 'The result is too large.');
      if (p.em) {
        const alvo = p.em; if (alvo.t === 'u' && GC[alvo.n]) { if (!ig(q.d, dm('K'))) throw new ErroU(`${nomeD(q.d)} can’t become a temperature.`); const v = alvo.n[1] === 'C' ? q.v - 273.15 : q.v * 9 / 5 - 459.67; em = {v, s: alvo.n[1] === 'C' ? q.s : q.s * 1.8, u: alvo.n, x: uT(alvo.n)}; }
        else { const u = conta(alvo, env); if (!ig(u.d, q.d)) throw new ErroU(`You can’t convert ${nomeD(q.d)} to ${nomeD(u.d)}.`); em = {v: q.v / u.v, s: q.s / Math.abs(u.v), u: txt.slice(txt.search(/(?:\sin\s|\sto\s|→|->)/)).replace(/^\s*(in|to|→|->)\s*/, '').trim(), x: tex(alvo)}; } em.t = escreve(em.v, em.s, 6);
      } return {q, em, av, ok: p.em || !!(grandeza(q.d) || {}).n};
    };
    let p = analisa(txt, env), r = null, falha = null, lidos = []; try { r = tenta(p); } catch (e) { falha = e; }
    /* g depois de número é grama; se isso não der grandeza conhecida e gravidade der, vale a gravidade (idem h, G, F…) */
    if (p.amb && !(p.a.t === 'op' && p.a.i && litN(p.a.a) && p.a.b.t === 'u' && r)) { try { const p2 = analisa(txt, env, true), r2 = tenta(p2); if (falha || !r.ok && r2.ok) { p = p2; r = r2; falha = null; lidos = p2.lidos; } else if (r.ok && r2.ok) lidos = p.lidos; } catch (e) {} }
    if (falha) throw falha;
    return {q: r.q, em: r.em, nome: p.nome, a: p.a, notas: [...lidos, ...p.notas, ...r.av], tex: tex(p.a) + (p.em ? '\\;\\to\\;' + tex(p.em) : '')};
  }
  return {Q, analisa, conta: (a, env, inc) => { avisos = null; comInc = !!inc; try { return conta(graus(a), env); } finally { comInc = false; } }, calcula, tex: texS, simb, isola, tem, procura, grandeza, nomeD, unidadeDe, dimTxt, escreve, mostraQ, equivalentes, CTE, CT, unidade, dm, ig, puro, UNI, uT, limpo};
})();
/* como tn, sem zeros à toa no fim */
const tl = (x, s = 4) => tn(x, s).replace(/(\.\d*?)0+(?=$|\\times)/, '$1').replace(/\.(?=$|\\times)/, '');
