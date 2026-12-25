'use strict';
/* quimica.js — o motor: lê fórmulas, balanceia, acha números de oxidação, dá e entende nomes, resolve equilíbrios ácido-base.
   Não toca na página: roda igual no navegador e no Node, onde é testado. */
class ErroQ extends Error {}
const Qm = (() => {
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹', mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, mmc = (a, b) => a / mdc(a, b) * b;
  const limpa = s => String(s).replace(/[₀-₉]/g, c => SUBS.indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+[⁺⁻]|[⁺⁻]/g, m => '^' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '-' : SUPS.indexOf(c)).join('')).replace(/[−–]/g, '-').replace(/[•∙⋅*]/g, '·').replace(/\s+/g, ' ').trim();

  /* ---------- fórmula → contagem de átomos ---------- */
  const cacheF = new Map();
  function formula(txt) {
    const k = String(txt); if (cacheF.has(k)) return cacheF.get(k); let s = limpa(txt).replace(/\((s|l|g|aq|v)\)\s*$/i, '').replace(/\s/g, ''), q = 0; if (!s) throw new ErroQ('Type a formula.');
    if (/^e(\^?-)?$/.test(s)) { const r = {n: {}, q: -1, f: 'e^-'}; cacheF.set(k, r); return r; }
    let m = s.match(/\^\{?(\d*)([+-])\}?$/) || s.match(/\^\{?([+-])(\d*)\}?$/); if (m) { q = /[+-]/.test(m[1]) ? (m[1] === '-' ? -1 : 1) * (+m[2] || 1) : (m[2] === '-' ? -1 : 1) * (+m[1] || 1); s = s.slice(0, m.index); }
    else if (m = s.match(/^(.*[A-Za-z)\]])(\d+)([+-])$/)) { /* Fe2+, SO42-, [Fe(CN)6]4-, NH4+ */ const u = /^[A-Z][a-z]?$/.test(m[1]) || /\]$/.test(m[1]), k = u ? m[2] : m[2].length > 1 ? m[2].slice(-1) : ''; q = (m[3] === '-' ? -1 : 1) * (+k || 1); s = m[1] + m[2].slice(0, m[2].length - k.length); }
    else if (m = s.match(/([A-Za-z\d)\]])([+-]+)$/)) { q = (m[2][0] === '-' ? -1 : 1) * m[2].length; s = s.slice(0, s.length - m[2].length); }
    const n = {}; for (let p of s.split(/·|\.(?=\d*[A-Z(])/)) { let c = 1; const a = p.match(/^(\d+)(?=[A-Z([])/); if (a) { c = +a[1]; p = p.slice(a[0].length); } if (!p) throw new ErroQ('Something is missing after the dot.'); const t = parte(p); for (const e in t) n[e] = (n[e] || 0) + c * t[e]; }
    const r = {n, q, f: k.trim()}; cacheF.set(k, r); return r;
  }
  function parte(s) {
    const pilha = [{}], fecha = []; let i = 0; const num = () => { const m = s.slice(i).match(/^_?\{?(\d+)\}?/); if (!m) return 1; i += m[0].length; return +m[1]; };
    while (i < s.length) {
      const c = s[i]; if (c === '(' || c === '[') { pilha.push({}); fecha.push(c === '(' ? ')' : ']'); i++; }
      else if (c === ')' || c === ']') { if (fecha.pop() !== c) throw new ErroQ('The parentheses don’t close.'); i++; const k = num(), t = pilha.pop(), b = pilha[pilha.length - 1]; for (const e in t) b[e] = (b[e] || 0) + t[e] * k; }
      else { const m = s.slice(i).match(/^[A-Z][a-z]?/); if (!m) throw new ErroQ(`I didn’t understand "${s.slice(i, i + 3)}”. Symbols start with a capital letter: Na, Cl, O.`); let e = m[0]; if (!EL[e] && EL[e[0]] ) e = e[0]; if (e === 'D' || e === 'T') e = 'H'; if (!EL[e]) throw new ErroQ(`"${m[0]}” is not the symbol of an element.`); i += e.length; const k = num(), b = pilha[pilha.length - 1]; b[e] = (b[e] || 0) + k; }
    }
    if (fecha.length) throw new ErroQ('A closing parenthesis is missing.'); return pilha[0];
  }
  const massa = f => { const n = typeof f === 'string' ? formula(f).n : f.n || f; let t = 0; for (const e in n) t += EL[e].m * n[e]; return t; };
  const HILL = n => { const k = Object.keys(n), o = k.includes('C') ? ['C', ...(k.includes('H') ? ['H'] : []), ...k.filter(e => e !== 'C' && e !== 'H').sort()] : k.sort(); return o.map(e => e + (n[e] > 1 ? n[e] : '')).join(''); };
  const mesma = (a, b) => { const x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every(k => a[k] === b[k]); };

  /* ---------- equação ---------- */
  function lados(txt) {
    const s = limpa(txt).replace(/⇌|↔|<=>|<->|⇄/g, '→').replace(/-+>|=+>|⟶|➔/g, '→').replace(/=/, m => txt.includes('→') ? m : '→'), p = s.split('→'); if (p.length !== 2) throw new ErroQ('Separate reactants and products with an arrow: H2 + O2 -> H2O');
    const le = l => { const o = []; for (let t of l.split(/\s\+\s|\+(?=\s*\d*\s*[A-Z([e])(?<![\^\d]\+)/)) { t = t.trim(); if (!t) continue; const m = t.match(/^(\d+(?:[.,/]\d+)?)\s*(?=[A-Z([e])/); let c = null; if (m) { c = m[1].includes('/') ? m[1].split('/').reduce((a, b) => a / b) : +m[1].replace(',', '.'); t = t.slice(m[0].length); } const est = (t.match(/\((s|l|g|aq|v)\)\s*$/i) || [])[1]; const f = formula(t); o.push({f: t.replace(/\s*\((s|l|g|aq|v)\)\s*$/i, '').trim(), n: f.n, q: f.q, c, est: est ? est.toLowerCase() : null}); } return o; };
    const r = le(p[0]), q = le(p[1]); if (!r.length || !q.length) throw new ErroQ('One side of the equation is missing.'); return {r, p: q};
  }
  /* espaço nulo inteiro da matriz átomos × espécies, com frações exatas */
  function nulo(A, n) {
    const F = (a, b = 1) => { if (b < 0) { a = -a; b = -b; } const g = mdc(a, b) || 1; return [a / g, b / g]; }, M = A.map(l => l.map(v => F(v))), piv = []; let r = 0;
    for (let c = 0; c < n && r < M.length; c++) { let p = r; while (p < M.length && !M[p][c][0]) p++; if (p === M.length) continue; [M[r], M[p]] = [M[p], M[r]]; const d = M[r][c]; M[r] = M[r].map(v => F(v[0] * d[1], v[1] * d[0])); for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0]) { const k = M[i][c]; M[i] = M[i].map((v, j) => F(v[0] * M[r][j][1] * k[1] - k[0] * M[r][j][0] * v[1], v[1] * M[r][j][1] * k[1])); } piv.push(c); r++; }
    const livres = [...Array(n).keys()].filter(c => !piv.includes(c)); return livres.map(l => { const v = Array(n).fill(null).map(() => F(0)); v[l] = F(1); piv.forEach((c, i) => { v[c] = F(-M[i][l][0], M[i][l][1]); }); const m = v.reduce((a, x) => mmc(a, x[1]), 1), z = v.map(x => x[0] * (m / x[1])), g = z.reduce((a, x) => mdc(a, x), 0) || 1; return z.map(x => x / g); });
  }
  function balanceia(e) {
    const E = typeof e === 'string' ? lados(e) : e, T = [...E.r, ...E.p], nr = E.r.length, els = [...new Set(T.flatMap(t => Object.keys(t.n)))]; for (const x of els) { const a = E.r.some(t => t.n[x]), b = E.p.some(t => t.n[x]); if (a !== b) throw new ErroQ(`${EL[x].n} (${x}) appears on only one side. Check the formulas.`); }
    const A = els.map(x => T.map((t, i) => (i < nr ? 1 : -1) * (t.n[x] || 0))); if (T.some(t => t.q)) A.push(T.map((t, i) => (i < nr ? 1 : -1) * t.q)); const N = nulo(A, T.length); if (!N.length) throw new ErroQ('There are no coefficients that make both sides equal. A substance is missing, or the charge doesn’t balance.');
    let c = null; if (N.length === 1) { const v = N[0], s = v.find(x => x) < 0 ? -1 : 1; c = v.map(x => x * s); if (c.some(x => x <= 0)) throw new ErroQ(c.some(x => x < 0) ? 'To balance, one of the substances would have to be on the other side.' : 'One of the substances doesn’t take part.'); }
    else { /* mais de uma solução independente: a menor combinação inteira positiva */
      let best = null; const L = N.length > 3 ? 4 : N.length > 2 ? 7 : 14; const rec = (i, v) => { if (i === N.length) { if (v.every(x => x > 0)) { const g = v.reduce((a, x) => mdc(a, x), 0), z = v.map(x => x / g), s = z.reduce((a, x) => a + x, 0); if (!best || s < best.s) best = {s, z}; } return; } for (let k = -L; k <= L; k++) rec(i + 1, v.map((x, j) => x + k * N[i][j])); }; rec(0, Array(T.length).fill(0)); if (!best) throw new ErroQ('I found no small whole-number coefficients for this equation.'); c = best.z;
    }
    return {r: E.r.map((t, i) => ({...t, c: c[i]})), p: E.p.map((t, i) => ({...t, c: c[nr + i]})), livre: N.length > 1, els};
  }
  const txtLado = l => l.map(t => (t.c > 1 ? t.c + ' ' : '') + t.f + (t.est ? `(${t.est})` : '')).join(' + '), txtEq = (E, s = '->') => `${txtLado(E.r)} ${s} ${txtLado(E.p)}`;

  /* ---------- íons ---------- [fórmula, carga, nome, nox do elemento central quando não óbvio] */
  const CAT = `NH4|1|ammonium;H|1|hydrogen;H3O|1|hydronium;Li|1|lithium;Na|1|sodium;K|1|potassium;Rb|1|rubidium;Cs|1|cesium;Fr|1|francium;Ag|1|silver;Be|2|beryllium;Mg|2|magnesium;Ca|2|calcium;Sr|2|strontium;Ba|2|barium;Ra|2|radium;Zn|2|zinc;Cd|2|cadmium;Al|3|aluminum;Ga|3|gallium;In|3|indium;Sc|3|scandium;Y|3|yttrium;La|3|lanthanum;Ce|3,4|cerium;Bi|3|bismuth;Cu|2,1|copper|cuprous,cupric;Fe|2,3|iron|ferrous,ferric;Co|2,3|cobalt|cobaltous,cobaltic;Ni|2,3|nickel|nickelous,nickelic;Cr|3,2,6|chromium|chromous,chromic;Mn|2,3,4,7|manganese|manganous,manganic;Sn|2,4|tin|stannous,stannic;Pb|2,4|lead|plumbous,plumbic;Hg|2,1|mercury|mercurous,mercuric;Au|3,1|gold|aurous,auric;Pt|2,4|platinum|platinous,platinic;Pd|2,4|palladium;Ti|4,3,2|titanium;V|5,4,3,2|vanadium;Zr|4|zirconium;W|6|tungsten;Mo|6,4|molybdenum;Nb|5|niobium;Ta|5|tantalum;Ag|1|silver;Th|4|thorium;U|4,6|uranium;Pu|4|plutonium`.split(';').map(l => { const [f, q, n, a] = l.split('|'); return {f, q: q.split(',').map(Number), n, a: a ? a.split(',') : null}; });
  const ANI = `F|-1|fluoride;Cl|-1|chloride;Br|-1|bromide;I|-1|iodide;O|-2|oxide;S|-2|sulfide;Se|-2|selenide;Te|-2|telluride;N|-3|nitride;P|-3|phosphide;C|-4|carbide;H|-1|hydride;OH|-1|hydroxide;CN|-1|cyanide;SCN|-1|thiocyanate;OCN|-1|cyanate;O2|-2|peroxide;NO2|-1|nitrite;NO3|-1|nitrate;SO3|-2|sulfite;SO4|-2|sulfate;HSO3|-1|hydrogen sulfite;HSO4|-1|hydrogen sulfate;S2O3|-2|thiosulfate;S2O8|-2|persulfate;HS|-1|hydrogen sulfide;CO3|-2|carbonate;HCO3|-1|hydrogen carbonate;C2O4|-2|oxalate;C2H3O2|-1|acetate;CH3COO|-1|acetate;HCOO|-1|formate;PO4|-3|phosphate;HPO4|-2|hydrogen phosphate;H2PO4|-1|dihydrogen phosphate;PO3|-1|metaphosphate;HPO3|-2|phosphite;H2PO2|-1|hypophosphite;P2O7|-4|pyrophosphate;ClO|-1|hypochlorite;ClO2|-1|chlorite;ClO3|-1|chlorate;ClO4|-1|perchlorate;BrO|-1|hypobromite;BrO3|-1|bromate;BrO4|-1|perbromate;IO|-1|hypoiodite;IO3|-1|iodate;IO4|-1|periodate;MnO4|-1|permanganate;MnO4|-2|manganate;CrO4|-2|chromate;Cr2O7|-2|dichromate;BO3|-3|borate;B4O7|-2|tetraborate;SiO3|-2|metasilicate;SiO4|-4|orthosilicate;AlO2|-1|aluminate;ZnO2|-2|zincate;SnO3|-2|stannate;PbO3|-2|plumbate;AsO4|-3|arsenate;AsO3|-3|arsenite;MoO4|-2|molybdate;WO4|-2|tungstate;VO3|-1|metavanadate;Fe(CN)6|-3|ferricyanide;Fe(CN)6|-4|ferrocyanide;C6H5O7|-3|citrate;C6H5COO|-1|benzoate`.split(';').map(l => { const [f, q, n] = l.split('|'); return {f, q: +q, n, a: formula(f).n}; });
  const ACI = `HF|hydrofluoric;HCl|hydrochloric;HBr|hydrobromic;HI|hydroiodic;H2S|hydrosulfuric;HCN|hydrocyanic;H2SO4|sulfuric;H2SO3|sulfurous;H2S2O3|thiosulfuric;H2S2O7|pyrosulfuric;HNO3|nitric;HNO2|nitrous;H3PO4|phosphoric;H3PO3|phosphorous;H3PO2|hypophosphorous;HPO3|metaphosphoric;H4P2O7|pyrophosphoric;H2CO3|carbonic;HClO|hypochlorous;HClO2|chlorous;HClO3|chloric;HClO4|perchloric;HBrO|hypobromous;HBrO3|bromic;HIO|hypoiodous;HIO3|iodic;HIO4|periodic;H3BO3|boric;H2CrO4|chromic;H2Cr2O7|dichromic;HMnO4|permanganic;H2MnO4|manganic;H4SiO4|orthosilicic;H2SiO3|metasilicic;H3AsO4|arsenic;H3AsO3|arsenous;CH3COOH|acetic;HCOOH|formic;H2C2O4|oxalic;C6H8O7|citric;HSCN|thiocyanic;C6H5COOH|benzoic`.split(';').map(l => { const [f, n] = l.split('|'); return {f, n, a: formula(f).n}; });
  const SOB = `H2O|water;H2O2|hydrogen peroxide;NH3|ammonia;CH4|methane;PH3|phosphine;SiH4|silane;O3|ozone;N2H4|hydrazine;C2H6O|ethanol;C2H5OH|ethanol;CH3OH|methanol;C6H12O6|glucose;C12H22O11|sucrose;C2H4|ethylene;C2H2|acetylene;C2H6|ethane;C3H8|propane;C4H10|butane;C6H6|benzene;C8H18|octane;CO|carbon monoxide;NaCl|sodium chloride`.split(';').map(l => l.split('|'));
  const APELIDO = {'table salt': 'NaCl', 'caustic soda': 'NaOH', 'lye': 'NaOH', 'caustic potash': 'KOH', 'quicklime': 'CaO', 'burnt lime': 'CaO', 'slaked lime': 'Ca(OH)2', 'hydrated lime': 'Ca(OH)2', 'sodium bicarbonate': 'NaHCO3', 'baking soda': 'NaHCO3', 'calcium bicarbonate': 'Ca(HCO3)2', 'soda ash': 'Na2CO3', 'washing soda': 'Na2CO3', 'milk of magnesia': 'Mg(OH)2', 'muriatic acid': 'HCl', 'dry ice': 'CO2', 'gypsum': 'CaSO4·2H2O', 'limestone': 'CaCO3', 'marble': 'CaCO3', 'chalk': 'CaCO3', 'rust': 'Fe2O3', 'magnetite': 'Fe3O4', 'hematite': 'Fe2O3', 'quartz': 'SiO2', 'sand': 'SiO2', 'silica': 'SiO2', 'alumina': 'Al2O3', 'ozone': 'O3', 'oxygen gas': 'O2', 'hydrogen gas': 'H2', 'nitrogen gas': 'N2', 'chlorine gas': 'Cl2', 'oxygen': 'O2', 'hydrogen': 'H2', 'nitrogen': 'N2', 'chlorine': 'Cl2', 'fluorine': 'F2', 'bromine': 'Br2', 'iodine': 'I2', 'vinegar': 'CH3COOH', 'saltpeter': 'KNO3', 'chile saltpeter': 'NaNO3', 'bleach': 'NaClO', 'hypochlorite': 'NaClO', 'glucose': 'C6H12O6', 'sugar': 'C12H22O11', 'sucrose': 'C12H22O11', 'ethanol': 'C2H5OH', 'alcohol': 'C2H5OH', 'methane': 'CH4', 'propane': 'C3H8', 'butane': 'C4H10', 'urea': 'CO(NH2)2', 'caffeine': 'C8H10N4O2', 'aspirin': 'C9H8O4', 'pyrite': 'FeS2', 'galena': 'PbS', 'bauxite': 'Al2O3·2H2O', 'borax': 'Na2B4O7·10H2O', 'epsom salt': 'MgSO4·7H2O', 'copper sulfate pentahydrate': 'CuSO4·5H2O', 'cryolite': 'Na3AlF6', 'water': 'H2O', 'ammonia': 'NH3', 'hydrogen peroxide': 'H2O2', 'acetic acid': 'CH3COOH', 'octane': 'C8H18', 'gasoline': 'C8H18', 'benzene': 'C6H6', 'hydrogen sulfide': 'H2S', 'ethylene': 'C2H4', 'acetylene': 'C2H2'};
  const PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'], ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], RAIZ = {F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide', O: 'oxide', S: 'sulfide', N: 'nitride', P: 'phosphide', C: 'carbide', Se: 'selenide', H: 'hydride', Si: 'silicide', B: 'boride', As: 'arsenide'}, NAOM = new Set('H He B C N O F Ne Si P S Cl Ar As Se Br Kr Te I Xe At Rn'.split(' '));
  const pref = (k, raiz) => k === 1 ? raiz : PRE[k] ? (/^o/.test(raiz) ? PRE[k].replace(/[ao]$/, '') : PRE[k]) + raiz : k + ' ' + raiz;
  /* sais e bases: cátion + ânion conhecidos cuja soma de cargas é zero */
  function ionico(f) {
    const F = typeof f === 'string' ? formula(f) : f, n = F.n; if (F.q) return null;
    for (const c of CAT) {
      const cn = formula(c.f).n; if (!Object.keys(cn).every(e => n[e] >= cn[e])) continue;
      for (const a of [...ANI].sort((x, y) => Object.keys(y.a).length - Object.keys(x.a).length || y.f.length - x.f.length)) {
        if (c.f === 'H' || c.f === 'H3O' || a.f === 'O2' && !(EL[c.f] && EL[c.f].f <= 2)) continue; const els = new Set([...Object.keys(cn), ...Object.keys(a.a)]); if (els.size !== Object.keys(n).length) continue;
        for (const q of c.q) { const g = mdc(q, a.q), x = Math.abs(a.q) / g, y = q / g; if ([...els].every(e => (cn[e] || 0) * x + (a.a[e] || 0) * y === n[e])) return {c, q, a, x, y}; }
        if (c.f === 'Hg' && c.q.includes(1)) { const y = 2 / Math.abs(a.q) ; if (Number.isInteger(y) && n.Hg === 2 && Object.keys(a.a).every(e => a.a[e] * y === n[e]) && els.size === Object.keys(n).length) return {c, q: 1, a, x: 2, y}; }
      }
    }
    return null;
  }
  const nomeCat = (c, q) => c.n + (c.q.length > 1 ? `(${ROM[q]})` : '');
  /* nome de uma substância inorgânica (ou nulo quando as regras não alcançam) */
  function nome(txt) {
    let F; try { F = formula(txt); } catch (e) { return null; } const n = F.n, K = Object.keys(n), s = limpa(txt).replace(/\s/g, '');
    if (F.q) { if (F.q > 0) { const c = CAT.find(c => mesma(formula(c.f).n, n)); return c ? `${nomeCat(c, F.q)} ion` : null; } const a = ANI.find(a => a.q === F.q && mesma(a.a, n)); return a ? `${a.n} ion` : null; }
    if (s.includes('·')) { const [b, w] = s.split('·'), m = w.match(/^(\d*)H2O$/); if (m) { const x = nome(b); return x ? `${x} ${['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca', 'undeca', 'dodeca'][+m[1] || 1]}hydrate` : null; } return null; }
    const so = SOB.find(x => mesma(formula(x[0]).n, n) && (x[0] !== 'C2H6O' || /^C2H6O$|^C2H5OH$|^CH3CH2OH$/.test(s))); if (so) return so[1]; const ac = ACI.find(a => mesma(a.a, n) && s[0] !== 'N'); if (ac) return `${ac.n} acid`;
    if (K.length === 1) return EL[K[0]].n.toLowerCase(); if (mesma(n, {Fe: 3, O: 4})) return 'iron(II,III) oxide'; if (mesma(n, {Pb: 3, O: 4})) return 'lead(II,IV) oxide';
    if (K.length === 2 && K.every(e => NAOM.has(e))) { const [a, b] = K.sort((x, y) => ordemB(x) - ordemB(y)), r = RAIZ[b]; if (r) return `${pref(n[a], EL[a].n.toLowerCase())} ${n[b] === 1 && b === 'O' && (a === 'C' || a === 'N') ? 'mon' + r : pref(n[b], r)}`; }
    const i = ionico(F); if (i) return `${nomeCat(i.c, i.q)} ${i.a.n}`; return null;
  }
  const ordemB = e => 'B Si C As P N H Te Se S At I Br Cl O F'.split(' ').indexOf(e);
  const nomePopular = {'hydrogen carbonate': 'bicarbonate', 'hydrogen sulfate': 'bisulfate', 'hydrogen sulfite': 'bisulfite'};
  const sf = (f, k) => k === 1 ? f : (/^[A-Z][a-z]?$/.test(f) ? f + k : `(${f})${k}`);
  const montaIon = (c, q, a) => { if (c.f === 'Hg' && q === 1) return `Hg2${sf(a.f, 2 / Math.abs(a.q))}`; const g = mdc(q, a.q); return sf(c.f, Math.abs(a.q) / g) + sf(a.f, q / g); };
  const semAc = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  /* nome → fórmula */
  function deNome(txt) {
    let s = semAc(txt).replace(/\s*\(\s*(i{1,3}|iv|vi{0,2})\s*\)/g, '($1)').replace(/aluminium/, 'aluminum').replace(/caesium/, 'cesium').replace(/sulph/g, 'sulf'); for (const k in APELIDO) if (semAc(k) === s) return APELIDO[k];
    const PF = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca']; let agua = 0; const h = s.match(/\s(mono|di|tri|tetra|penta|hexa|hepta|octa|nona|deca)?-?hydrate$/); if (h) { agua = h[1] ? PF.indexOf(h[1]) : 1; s = s.slice(0, h.index); } const poe = f => agua ? `${f}·${agua > 1 ? agua : ''}H2O` : f;
    let m = s.match(/^(.+) acid$/); if (m) { const a = ACI.find(a => semAc(a.n) === m[1] || 'ortho' + a.n === m[1]); return a ? a.f : null; }
    s = s.replace(/\s*ion$/, '').replace(/ bicarbonate$/, ' hydrogen carbonate').replace(/ bisulfate$/, ' hydrogen sulfate').replace(/ bisulfite$/, ' hydrogen sulfite').replace(/ hydrogen(carbonate|sulfate|sulfite|phosphate)$/, ' hydrogen $1'); const e = ELS.find(e => semAc(e.n) === s); if (e) return ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'].includes(e.s) ? e.s + '2' : e.s;
    m = s.match(/^(mono|di|tri|tetra|penta|hexa)?(.+?) (mon|mono|di|tri|tetra|tetr|penta|pent|hexa|hex|hepta|hept|octa|deca)?-?(oxide|fluoride|chloride|bromide|iodide|sulfide|nitride|hydride|carbide)$/);
    if (m) { const el = ELS.find(e => semAc(e.n) === m[2]), an = Object.keys(RAIZ).find(k => RAIZ[k] === m[4]), num = p => ({mon: 1, mono: 1, di: 2, tri: 3, tetra: 4, tetr: 4, penta: 5, pent: 5, hexa: 6, hex: 6, hepta: 7, hept: 7, octa: 8, deca: 10}[p] || 1); if (el && NAOM.has(el.s) && el.s !== 'H' && (m[1] || m[3] || !CAT.some(c => semAc(c.n) === m[2]))) return poe(el.s + (num(m[1]) > 1 ? num(m[1]) : '') + an + (num(m[3]) > 1 ? num(m[3]) : '')); }
    let a = null, resto = null; for (const x of ANI) { const k = semAc(x.n); if (s.endsWith(' ' + k) && (!a || k.length > a.n.length)) { a = x; resto = s.slice(0, -k.length - 1); } } if (!a) return null;
    const r = resto.match(/^([^()]+?)(?:\((i{1,3}|iv|vi{0,2}|v)\))?$/); if (!r) return null; let c = CAT.find(c => semAc(c.n) === r[1]), q = r[2] ? ROM.indexOf(r[2].toUpperCase()) : null; if (!c) { c = CAT.find(c => c.a && c.a.some(x => semAc(x) === r[1])); if (!c) return null; const i = c.a.findIndex(x => semAc(x) === r[1]), o = [...c.q].filter(v => v <= 4).sort((x, y) => x - y).slice(0, 2); q = c.f === 'Cr' ? [2, 3][i] : c.f === 'Au' ? [1, 3][i] : o[i]; }
    if (q == null) q = c.q[0]; if (a.f === 'C2H3O2') a = ANI.find(x => x.f === 'CH3COO'); return poe(montaIon(c, q, a));
  }
  /* aceita fórmula ou nome */
  const entende = t => { const s = String(t).trim(); try { const F = formula(s); if (/^[A-Z([\d]/.test(limpa(s))) return {f: s, ...F}; } catch (e) { const f = deNome(s); if (f) return {...formula(f), f}; throw e; } const f = deNome(s); if (f) return {...formula(f), f}; return formula(s); };

  /* ---------- número de oxidação ---------- devolve {El: [valores]} */
  function nox(txt) {
    { /* hidrato: o sal de um lado, a água do outro */ const h = limpa(typeof txt === 'string' ? txt : txt.f || '').match(/^(.+?)·\d*H2O$/); if (h) { const o = {...nox(h[1])}; o.H = [...new Set([...(o.H || []), 1])]; o.O = [...new Set([...(o.O || []), -2])]; return o; } }
    const F = typeof txt === 'string' ? formula(txt) : txt, n = F.n, K = Object.keys(n), s = limpa(F.f || '').replace(/\s/g, ''); if (!K.length) return {}; if (K.length === 1) { const v = F.q / n[K[0]]; return {[K[0]]: [v]}; }
    const um = (n, q, dentro) => { /* um conjunto de átomos com carga total q */
      const o = {}, K = Object.keys(n); let r = q; const poe = (e, v) => { o[e] = [v]; r -= v * n[e]; }, falta = () => K.filter(e => !o[e]); if (K.length === 1) return {[K[0]]: [q / n[K[0]]]};
      const chave = K.slice().sort().map(e => e + n[e]).join(''); const esp = {H2O2: {H: 1, O: -1}, Na2O2: {Na: 1, O: -1}, K2O2: {K: 1, O: -1}, Ba1O2: {Ba: 2, O: -1}, K1O2: {K: 1, O: -.5}, F2O1: {F: -1, O: 2}, H1N1C1: null, C1N1: {C: 2, N: -3}, C1N1S1: {S: -2, C: 4, N: -3}, C1N1O1: {O: -2, C: 4, N: -3}, O3S2: {S: 2, O: -2}}[chave]; if (esp) { for (const e in esp) if (n[e]) o[e] = [esp[e]]; if (chave !== 'O3S2' || q === -2) return o; for (const e in o) delete o[e]; }
      for (const e of K) { const x = EL[e]; if (e === 'F') poe(e, -1); else if (x.f === 1) poe(e, 1); else if (x.f === 2) poe(e, 2); else if (e === 'Al') poe(e, 3); else if (e === 'Zn' || e === 'Cd') poe(e, 2); else if (e === 'Ag') poe(e, 1); }
      if (n.H && !o.H) { const outros = K.filter(e => e !== 'H'); poe('H', outros.every(e => (EL[e].f <= 4 && EL[e].f >= 1) || e === 'B') ? -1 : 1); } if (n.O && !o.O && falta().length > 1) poe('O', -2);
      let f = falta(); if (f.length === 1) { poe(f[0], r / n[f[0]]); return o; } if (f.length > 1) { /* o mais eletronegativo fica com a carga de ânion */ f.sort((a, b) => (EL[b].en || 0) - (EL[a].en || 0)); const CA = {Cl: -1, Br: -1, I: -1, S: -2, Se: -2, N: -3, P: -3, O: -2, C: -4, Te: -2}; while (f.length > 1) { const e = f.shift(); if (CA[e] == null) break; poe(e, CA[e]); } f = falta(); if (f.length === 1) poe(f[0], r / n[f[0]]); } return o;
    };
    /* complexos [M(CN)6], [M(NH3)4]… */ const lig = s.match(/\[?([A-Z][a-z]?)\((CN|NH3|H2O|CO|SCN|OH)\)(\d)/); if (lig && EL[lig[1]] && EL[lig[1]].f === 3) { const cl = {CN: -1, NH3: 0, H2O: 0, CO: 0, SCN: -1, OH: -1}[lig[2]], o = lig[2] === 'CN' ? {C: [2], N: [-3]} : lig[2] === 'NH3' ? {N: [-3], H: [1]} : lig[2] === 'CO' ? {C: [2], O: [-2]} : lig[2] === 'SCN' ? {S: [-2], C: [4], N: [-3]} : {H: [1], O: [-2]}; let r = F.q - cl * +lig[3]; for (const e of K) if (e !== lig[1] && !o[e]) { const v = EL[e].f === 1 ? 1 : EL[e].f === 2 ? 2 : -1; o[e] = [v]; r -= v * n[e]; } o[lig[1]] = [r]; return o; }
    const io = F.q ? null : ionico(F); if (io && Object.keys(io.a.a).length > 0) { const c = formula(io.c.f), A = um(io.a.a, io.a.q, true), C = Object.keys(c.n).length > 1 ? um(c.n, io.q, true) : {[io.c.f]: [io.q]}, o = {}; for (const e of K) o[e] = [...new Set([...(C[e] || []), ...(A[e] || [])])]; return o; }
    return um(n, F.q);
  }
  /* quem oxida e quem reduz numa equação balanceada */
  function redox(E) {
    const v = l => { const o = {}; l.forEach(t => { let x; try { x = nox(t); } catch (e) { return; } for (const e in x) (o[e] = o[e] || []).push(...x[e].map(k => [k, t.f])); }); return o; }, a = v(E.r), b = v(E.p), ox = [], re = [];
    for (const e in a) { const A = [...new Set(a[e].map(x => x[0]))], B = [...new Set((b[e] || []).map(x => x[0]))]; for (const x of a[e]) for (const y of b[e] || []) { if (x[0] === y[0]) continue; if (A.length > 1 && B.includes(x[0]) || B.length > 1 && A.includes(y[0])) { /* só conta o que mudou mesmo */ if (B.includes(x[0]) && A.includes(y[0])) continue; } const q = {e, de: x[0], para: y[0], f: x[1], g: y[1]}; const L = y[0] > x[0] ? ox : re; if (!L.some(z => z.e === e && z.de === q.de && z.para === q.para)) L.push(q); } }
    return {ox, re, tem: !!(ox.length && re.length)};
  }
  function tipo(E) {
    const r = E.r, p = E.p, simples = t => Object.keys(t.n).length === 1 && !t.q, R = redox(E), T = [], tem = (l, f) => l.some(t => { try { return mesma(t.n, formula(f).n) && !t.q; } catch (e) { return false; } }), ac = t => ACI.some(a => mesma(a.a, t.n)), ba = t => { const i = ionico(t); return !!i && i.a.f === 'OH' || mesma(t.n, {N: 1, H: 3}); };
    if (r.some(t => t.n.C && Object.keys(t.n).every(e => 'CHO'.includes(e)) && t.n.H) && tem(r, 'O2') && (tem(p, 'CO2') || tem(p, 'CO')) && tem(p, 'H2O')) T.push(tem(p, 'CO') || tem(p, 'C') ? 'incomplete combustion' : 'complete combustion'); else if (r.length === 2 && r.some(ac) && r.some(ba)) T.push('neutralization'); else if (r.length > 1 && p.length === 1) T.push('synthesis'); else if (r.length === 1 && p.length > 1) T.push('decomposition'); else if (r.length === 2 && p.length === 2 && r.filter(simples).length === 1 && p.filter(simples).length === 1) T.push('single replacement'); else if (r.length === 2 && p.length >= 2 && !R.tem) T.push('double replacement');
    if (R.tem) T.push('redox'); return {nomes: T, redox: R};
  }

  /* ---------- ácidos e bases ---------- pKa a 25 °C */
  const PKA = `HCl|hydrochloric|-7;HBr|hydrobromic|-9;HI|hydroiodic|-10;HNO3|nitric|-1.4;HClO4|perchloric|-10;H2SO4|sulfuric|-3,1.99;H2SO3|sulfurous|1.85,7.2;H3PO4|phosphoric|2.15,7.20,12.35;H2CO3|carbonic|6.35,10.33;H2S|hydrosulfuric|7.05,13;HF|hydrofluoric|3.17;HNO2|nitrous|3.25;HClO|hypochlorous|7.53;HCN|hydrocyanic|9.21;H3BO3|boric|9.24;CH3COOH|acetic|4.76;HCOOH|formic|3.75;C6H5COOH|benzoic|4.20;H2C2O4|oxalic|1.25,4.27;C6H8O7|citric|3.13,4.76,6.40;C3H6O3|lactic|3.86;C6H8O6|ascorbic|4.10,11.8;C6H5OH|phenol|9.99;H2C4H4O6|tartaric|3.04,4.37;H2O2|hydrogen peroxide|11.65`.split(';').map(l => { const [f, n, k] = l.split('|'); return {f, n, k: k.split(',').map(Number)}; });
  const PKB = `NaOH|sodium hydroxide|f1;KOH|potassium hydroxide|f1;Ca(OH)2|calcium hydroxide|f2;Ba(OH)2|barium hydroxide|f2;NH3|ammonia|9.25;CH3NH2|methylamine|10.66;(CH3)2NH|dimethylamine|10.73;(CH3)3N|trimethylamine|9.80;C5H5N|pyridine|5.23;C6H5NH2|aniline|4.60;N2H4|hydrazine|8.1`.split(';').map(l => { const [f, n, k] = l.split('|'); return {f, n, forte: k[0] === 'f' ? +k[1] : 0, k: k[0] === 'f' ? [] : [+k]}; });
  /* espécie da mistura: {c mol/L, k: [pKa…], z: carga da forma toda protonada} ; fixo: soma das cargas de íons que não reagem.
     acha o pH em que a solução fica neutra, por bissecção: a carga total só cai quando o pH sobe */
  function pH(sist, fixo = 0, pKw = 14) {
    const Kw = 10 ** -pKw, carga = p => { const h = 10 ** -p; let q = h - Kw / h + fixo; for (const s of sist) q += s.c * mediaZ(s, h); return q; }; let a = -2, b = 16.5; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (carga(m) > 0) a = m; else b = m; } return (a + b) / 2;
  }
  function fracoes(s, h) { const n = s.k.length, t = [1]; for (let i = 0; i < n; i++) t.push(t[i] * 10 ** -s.k[i] / h); const S = t.reduce((a, b) => a + b, 0); return t.map(x => x / S); }
  const mediaZ = (s, h) => fracoes(s, h).reduce((t, x, i) => t + x * (s.z - i), 0);
  /* traduz [{f, c}] (fórmula e concentração) para o sistema: ácidos, bases, sais e tampões juntos */
  function mistura(l) {
    const S = [], add = (k, z, c) => { const e = S.find(x => x.id === k.join() + z); if (e) e.c += c; else S.push({id: k.join() + z, k, z, c}); }; let fixo = 0; const nd = [];
    for (const {f, c} of l) {
      if (!(c > 0)) continue; const n = formula(f).n, a = PKA.find(x => mesma(formula(x.f).n, n)); if (a) { add(a.k, 0, c); continue; } const b = PKB.find(x => mesma(formula(x.f).n, n)); if (b) { if (b.forte) fixo += b.forte * c; else add(b.k, 1, c); continue; }
      const i = ionico(f); if (!i) { nd.push(f); continue; } const cat = i.c.f, an = i.a; if (cat === 'NH4') add([9.25], 1, c * i.x); else fixo += i.q * i.x * c;
      if (an.f === 'OH') { fixo += 0; continue; } if (/^(Cl|Br|I|NO3|ClO4)$/.test(an.f)) { fixo -= c * i.y; continue; }
      const h = an.a.H || 0, pai = PKA.find(x => { const m = formula(x.f).n, d = (m.H || 0) - h; return d >= 1 && d <= x.k.length && Object.keys(m).every(e => e === 'H' || m[e] === an.a[e]) && Object.keys(an.a).every(e => e === 'H' || m[e] === an.a[e]) && d === -an.q; }); if (pai) add(pai.k, 0, c * i.y); else { nd.push(f); fixo += an.q * i.y * c; }
    }
    return {S, fixo, nd};
  }
  const pHde = l => { const m = mistura(l); return {pH: pH(m.S, m.fixo), ...m}; };
  return {formula, massa, HILL, lados, balanceia, txtEq, nome, deNome, entende, ionico, nox, redox, tipo, pH, fracoes, mediaZ, mistura, pHde, PKA, PKB, CAT, ANI, ACI, APELIDO, NAOM, mdc, mmc, mesma, limpa, montaIon, nomeCat, nomePopular, ROM, semAc, nulo};
})();
if (typeof module !== 'undefined') module.exports = Qm;
