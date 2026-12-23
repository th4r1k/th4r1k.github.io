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
    const k = String(txt); if (cacheF.has(k)) return cacheF.get(k); let s = limpa(txt).replace(/\((s|l|g|aq|v)\)\s*$/i, '').replace(/\s/g, ''), q = 0; if (!s) throw new ErroQ('Escreva uma fórmula.');
    if (/^e(\^?-)?$/.test(s)) { const r = {n: {}, q: -1, f: 'e^-'}; cacheF.set(k, r); return r; }
    let m = s.match(/\^\{?(\d*)([+-])\}?$/) || s.match(/\^\{?([+-])(\d*)\}?$/); if (m) { q = /[+-]/.test(m[1]) ? (m[1] === '-' ? -1 : 1) * (+m[2] || 1) : (m[2] === '-' ? -1 : 1) * (+m[1] || 1); s = s.slice(0, m.index); }
    else if (m = s.match(/^(.*[A-Za-z)\]])(\d+)([+-])$/)) { /* Fe2+, SO42-, [Fe(CN)6]4-, NH4+ */ const u = /^[A-Z][a-z]?$/.test(m[1]) || /\]$/.test(m[1]), k = u ? m[2] : m[2].length > 1 ? m[2].slice(-1) : ''; q = (m[3] === '-' ? -1 : 1) * (+k || 1); s = m[1] + m[2].slice(0, m[2].length - k.length); }
    else if (m = s.match(/([A-Za-z\d)\]])([+-]+)$/)) { q = (m[2][0] === '-' ? -1 : 1) * m[2].length; s = s.slice(0, s.length - m[2].length); }
    const n = {}; for (let p of s.split(/·|\.(?=\d*[A-Z(])/)) { let c = 1; const a = p.match(/^(\d+)(?=[A-Z([])/); if (a) { c = +a[1]; p = p.slice(a[0].length); } if (!p) throw new ErroQ('Falta algo depois do ponto.'); const t = parte(p); for (const e in t) n[e] = (n[e] || 0) + c * t[e]; }
    const r = {n, q, f: k.trim()}; cacheF.set(k, r); return r;
  }
  function parte(s) {
    const pilha = [{}], fecha = []; let i = 0; const num = () => { const m = s.slice(i).match(/^_?\{?(\d+)\}?/); if (!m) return 1; i += m[0].length; return +m[1]; };
    while (i < s.length) {
      const c = s[i]; if (c === '(' || c === '[') { pilha.push({}); fecha.push(c === '(' ? ')' : ']'); i++; }
      else if (c === ')' || c === ']') { if (fecha.pop() !== c) throw new ErroQ('Os parênteses não fecham.'); i++; const k = num(), t = pilha.pop(), b = pilha[pilha.length - 1]; for (const e in t) b[e] = (b[e] || 0) + t[e] * k; }
      else { const m = s.slice(i).match(/^[A-Z][a-z]?/); if (!m) throw new ErroQ(`Não entendi "${s.slice(i, i + 3)}". Símbolos começam com maiúscula: Na, Cl, O.`); let e = m[0]; if (!EL[e] && EL[e[0]] ) e = e[0]; if (e === 'D' || e === 'T') e = 'H'; if (!EL[e]) throw new ErroQ(`"${m[0]}" não é símbolo de elemento.`); i += e.length; const k = num(), b = pilha[pilha.length - 1]; b[e] = (b[e] || 0) + k; }
    }
    if (fecha.length) throw new ErroQ('Falta fechar um parêntese.'); return pilha[0];
  }
  const massa = f => { const n = typeof f === 'string' ? formula(f).n : f.n || f; let t = 0; for (const e in n) t += EL[e].m * n[e]; return t; };
  const HILL = n => { const k = Object.keys(n), o = k.includes('C') ? ['C', ...(k.includes('H') ? ['H'] : []), ...k.filter(e => e !== 'C' && e !== 'H').sort()] : k.sort(); return o.map(e => e + (n[e] > 1 ? n[e] : '')).join(''); };
  const mesma = (a, b) => { const x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every(k => a[k] === b[k]); };

  /* ---------- equação ---------- */
  function lados(txt) {
    const s = limpa(txt).replace(/⇌|↔|<=>|<->|⇄/g, '→').replace(/-+>|=+>|⟶|➔/g, '→').replace(/=/, m => txt.includes('→') ? m : '→'), p = s.split('→'); if (p.length !== 2) throw new ErroQ('Separe reagentes e produtos com uma seta: H2 + O2 -> H2O');
    const le = l => { const o = []; for (let t of l.split(/\s\+\s|\+(?=\s*\d*\s*[A-Z([e])(?<![\^\d]\+)/)) { t = t.trim(); if (!t) continue; const m = t.match(/^(\d+(?:[.,/]\d+)?)\s*(?=[A-Z([e])/); let c = null; if (m) { c = m[1].includes('/') ? m[1].split('/').reduce((a, b) => a / b) : +m[1].replace(',', '.'); t = t.slice(m[0].length); } const est = (t.match(/\((s|l|g|aq|v)\)\s*$/i) || [])[1]; const f = formula(t); o.push({f: t.replace(/\s*\((s|l|g|aq|v)\)\s*$/i, '').trim(), n: f.n, q: f.q, c, est: est ? est.toLowerCase() : null}); } return o; };
    const r = le(p[0]), q = le(p[1]); if (!r.length || !q.length) throw new ErroQ('Falta um dos lados da equação.'); return {r, p: q};
  }
  /* espaço nulo inteiro da matriz átomos × espécies, com frações exatas */
  function nulo(A, n) {
    const F = (a, b = 1) => { if (b < 0) { a = -a; b = -b; } const g = mdc(a, b) || 1; return [a / g, b / g]; }, M = A.map(l => l.map(v => F(v))), piv = []; let r = 0;
    for (let c = 0; c < n && r < M.length; c++) { let p = r; while (p < M.length && !M[p][c][0]) p++; if (p === M.length) continue; [M[r], M[p]] = [M[p], M[r]]; const d = M[r][c]; M[r] = M[r].map(v => F(v[0] * d[1], v[1] * d[0])); for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0]) { const k = M[i][c]; M[i] = M[i].map((v, j) => F(v[0] * M[r][j][1] * k[1] - k[0] * M[r][j][0] * v[1], v[1] * M[r][j][1] * k[1])); } piv.push(c); r++; }
    const livres = [...Array(n).keys()].filter(c => !piv.includes(c)); return livres.map(l => { const v = Array(n).fill(null).map(() => F(0)); v[l] = F(1); piv.forEach((c, i) => { v[c] = F(-M[i][l][0], M[i][l][1]); }); const m = v.reduce((a, x) => mmc(a, x[1]), 1), z = v.map(x => x[0] * (m / x[1])), g = z.reduce((a, x) => mdc(a, x), 0) || 1; return z.map(x => x / g); });
  }
  function balanceia(e) {
    const E = typeof e === 'string' ? lados(e) : e, T = [...E.r, ...E.p], nr = E.r.length, els = [...new Set(T.flatMap(t => Object.keys(t.n)))]; for (const x of els) { const a = E.r.some(t => t.n[x]), b = E.p.some(t => t.n[x]); if (a !== b) throw new ErroQ(`${EL[x].n} (${x}) só aparece de um lado. Confira as fórmulas.`); }
    const A = els.map(x => T.map((t, i) => (i < nr ? 1 : -1) * (t.n[x] || 0))); if (T.some(t => t.q)) A.push(T.map((t, i) => (i < nr ? 1 : -1) * t.q)); const N = nulo(A, T.length); if (!N.length) throw new ErroQ('Não há coeficientes que igualem os dois lados. Falta alguma substância, ou a carga não fecha.');
    let c = null; if (N.length === 1) { const v = N[0], s = v.find(x => x) < 0 ? -1 : 1; c = v.map(x => x * s); if (c.some(x => x <= 0)) throw new ErroQ(c.some(x => x < 0) ? 'Para igualar, uma das substâncias teria de estar do outro lado.' : 'Uma das substâncias não participa.'); }
    else { /* mais de uma solução independente: a menor combinação inteira positiva */
      let best = null; const L = N.length > 3 ? 4 : N.length > 2 ? 7 : 14; const rec = (i, v) => { if (i === N.length) { if (v.every(x => x > 0)) { const g = v.reduce((a, x) => mdc(a, x), 0), z = v.map(x => x / g), s = z.reduce((a, x) => a + x, 0); if (!best || s < best.s) best = {s, z}; } return; } for (let k = -L; k <= L; k++) rec(i + 1, v.map((x, j) => x + k * N[i][j])); }; rec(0, Array(T.length).fill(0)); if (!best) throw new ErroQ('Não achei coeficientes inteiros pequenos para essa equação.'); c = best.z;
    }
    return {r: E.r.map((t, i) => ({...t, c: c[i]})), p: E.p.map((t, i) => ({...t, c: c[nr + i]})), livre: N.length > 1, els};
  }
  const txtLado = l => l.map(t => (t.c > 1 ? t.c + ' ' : '') + t.f + (t.est ? `(${t.est})` : '')).join(' + '), txtEq = (E, s = '->') => `${txtLado(E.r)} ${s} ${txtLado(E.p)}`;

  /* ---------- íons ---------- [fórmula, carga, nome, nox do elemento central quando não óbvio] */
  const CAT = `NH4|1|amônio;H|1|hidrogênio;H3O|1|hidrônio;Li|1|lítio;Na|1|sódio;K|1|potássio;Rb|1|rubídio;Cs|1|césio;Fr|1|frâncio;Ag|1|prata;Be|2|berílio;Mg|2|magnésio;Ca|2|cálcio;Sr|2|estrôncio;Ba|2|bário;Ra|2|rádio;Zn|2|zinco;Cd|2|cádmio;Al|3|alumínio;Ga|3|gálio;In|3|índio;Sc|3|escândio;Y|3|ítrio;La|3|lantânio;Ce|3,4|cério;Bi|3|bismuto;Cu|2,1|cobre|cuproso,cúprico;Fe|2,3|ferro|ferroso,férrico;Co|2,3|cobalto|cobaltoso,cobáltico;Ni|2,3|níquel|niqueloso,niquélico;Cr|3,2,6|cromo|cromoso,crômico;Mn|2,3,4,7|manganês|manganoso,mangânico;Sn|2,4|estanho|estanoso,estânico;Pb|2,4|chumbo|plumboso,plúmbico;Hg|2,1|mercúrio|mercuroso,mercúrico;Au|3,1|ouro|auroso,áurico;Pt|2,4|platina|platinoso,platínico;Pd|2,4|paládio;Ti|4,3,2|titânio;V|5,4,3,2|vanádio;Zr|4|zircônio;W|6|tungstênio;Mo|6,4|molibdênio;Nb|5|nióbio;Ta|5|tântalo;Ag|1|prata;Th|4|tório;U|4,6|urânio;Pu|4|plutônio`.split(';').map(l => { const [f, q, n, a] = l.split('|'); return {f, q: q.split(',').map(Number), n, a: a ? a.split(',') : null}; });
  const ANI = `F|-1|fluoreto;Cl|-1|cloreto;Br|-1|brometo;I|-1|iodeto;O|-2|óxido;S|-2|sulfeto;Se|-2|seleneto;Te|-2|telureto;N|-3|nitreto;P|-3|fosfeto;C|-4|carbeto;H|-1|hidreto;OH|-1|hidróxido;CN|-1|cianeto;SCN|-1|tiocianato;OCN|-1|cianato;O2|-2|peróxido;NO2|-1|nitrito;NO3|-1|nitrato;SO3|-2|sulfito;SO4|-2|sulfato;HSO3|-1|hidrogenossulfito;HSO4|-1|hidrogenossulfato;S2O3|-2|tiossulfato;S2O8|-2|persulfato;HS|-1|hidrogenossulfeto;CO3|-2|carbonato;HCO3|-1|hidrogenocarbonato;C2O4|-2|oxalato;C2H3O2|-1|acetato;CH3COO|-1|acetato;HCOO|-1|formiato;PO4|-3|fosfato;HPO4|-2|hidrogenofosfato;H2PO4|-1|di-hidrogenofosfato;PO3|-1|metafosfato;HPO3|-2|fosfito;H2PO2|-1|hipofosfito;P2O7|-4|pirofosfato;ClO|-1|hipoclorito;ClO2|-1|clorito;ClO3|-1|clorato;ClO4|-1|perclorato;BrO|-1|hipobromito;BrO3|-1|bromato;BrO4|-1|perbromato;IO|-1|hipoiodito;IO3|-1|iodato;IO4|-1|periodato;MnO4|-1|permanganato;MnO4|-2|manganato;CrO4|-2|cromato;Cr2O7|-2|dicromato;BO3|-3|borato;B4O7|-2|tetraborato;SiO3|-2|metassilicato;SiO4|-4|ortossilicato;AlO2|-1|aluminato;ZnO2|-2|zincato;SnO3|-2|estanato;PbO3|-2|plumbato;AsO4|-3|arseniato;AsO3|-3|arsenito;MoO4|-2|molibdato;WO4|-2|tungstato;VO3|-1|metavanadato;Fe(CN)6|-3|ferricianeto;Fe(CN)6|-4|ferrocianeto;C6H5O7|-3|citrato;C6H5COO|-1|benzoato`.split(';').map(l => { const [f, q, n] = l.split('|'); return {f, q: +q, n, a: formula(f).n}; });
  const ACI = `HF|fluorídrico;HCl|clorídrico;HBr|bromídrico;HI|iodídrico;H2S|sulfídrico;HCN|cianídrico;H2SO4|sulfúrico;H2SO3|sulfuroso;H2S2O3|tiossulfúrico;H2S2O7|pirossulfúrico;HNO3|nítrico;HNO2|nitroso;H3PO4|fosfórico;H3PO3|fosforoso;H3PO2|hipofosforoso;HPO3|metafosfórico;H4P2O7|pirofosfórico;H2CO3|carbônico;HClO|hipocloroso;HClO2|cloroso;HClO3|clórico;HClO4|perclórico;HBrO|hipobromoso;HBrO3|brômico;HIO|hipoiodoso;HIO3|iódico;HIO4|periódico;H3BO3|bórico;H2CrO4|crômico;H2Cr2O7|dicrômico;HMnO4|permangânico;H2MnO4|mangânico;H4SiO4|ortossilícico;H2SiO3|metassilícico;H3AsO4|arsênico;H3AsO3|arsenioso;CH3COOH|acético;HCOOH|fórmico;H2C2O4|oxálico;C6H8O7|cítrico;HSCN|tiociânico;C6H5COOH|benzoico`.split(';').map(l => { const [f, n] = l.split('|'); return {f, n, a: formula(f).n}; });
  const SOB = `H2O|água;H2O2|peróxido de hidrogênio;NH3|amônia;CH4|metano;PH3|fosfina;SiH4|silano;O3|ozônio;N2H4|hidrazina;C2H6O|etanol;C2H5OH|etanol;CH3OH|metanol;C6H12O6|glicose;C12H22O11|sacarose;C2H4|eteno;C2H2|etino;C2H6|etano;C3H8|propano;C4H10|butano;C6H6|benzeno;C8H18|octano;CO|monóxido de carbono;NaCl|cloreto de sódio`.split(';').map(l => l.split('|'));
  const APELIDO = {'sal de cozinha': 'NaCl', 'soda cáustica': 'NaOH', 'potassa cáustica': 'KOH', 'cal virgem': 'CaO', 'cal viva': 'CaO', 'cal hidratada': 'Ca(OH)2', 'cal apagada': 'Ca(OH)2', 'bicarbonato de sódio': 'NaHCO3', 'bicarbonato de cálcio': 'Ca(HCO3)2', 'barrilha': 'Na2CO3', 'leite de magnésia': 'Mg(OH)2', 'ácido muriático': 'HCl', 'água oxigenada': 'H2O2', 'gelo-seco': 'CO2', 'gelo seco': 'CO2', 'gás carbônico': 'CO2', 'amoníaco': 'NH3', 'gesso': 'CaSO4·2H2O', 'calcário': 'CaCO3', 'mármore': 'CaCO3', 'ferrugem': 'Fe2O3', 'magnetita': 'Fe3O4', 'hematita': 'Fe2O3', 'quartzo': 'SiO2', 'areia': 'SiO2', 'sílica': 'SiO2', 'alumina': 'Al2O3', 'ozônio': 'O3', 'gás oxigênio': 'O2', 'gás hidrogênio': 'H2', 'gás nitrogênio': 'N2', 'gás cloro': 'Cl2', 'oxigênio': 'O2', 'hidrogênio': 'H2', 'nitrogênio': 'N2', 'cloro': 'Cl2', 'flúor': 'F2', 'bromo': 'Br2', 'iodo': 'I2', 'vinagre': 'CH3COOH', 'salitre': 'KNO3', 'salitre do chile': 'NaNO3', 'hipoclorito': 'NaClO', 'glicose': 'C6H12O6', 'açúcar': 'C12H22O11', 'sacarose': 'C12H22O11', 'etanol': 'C2H5OH', 'álcool': 'C2H5OH', 'metano': 'CH4', 'propano': 'C3H8', 'butano': 'C4H10', 'ureia': 'CO(NH2)2', 'cafeína': 'C8H10N4O2', 'aspirina': 'C9H8O4', 'pirita': 'FeS2', 'galena': 'PbS', 'bauxita': 'Al2O3·2H2O', 'bórax': 'Na2B4O7·10H2O', 'sal amargo': 'MgSO4·7H2O', 'sulfato de cobre penta-hidratado': 'CuSO4·5H2O', 'criolita': 'Na3AlF6', 'água': 'H2O', 'amônia': 'NH3', 'peróxido de hidrogênio': 'H2O2', 'ácido acético': 'CH3COOH', 'octano': 'C8H18', 'gasolina': 'C8H18', 'benzeno': 'C6H6'};
  const PRE = ['', 'mono', 'di', 'tri', 'tetra', 'pent', 'hexa', 'hept', 'octa', 'nona', 'deca'], ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], RAIZ = {F: 'fluoreto', Cl: 'cloreto', Br: 'brometo', I: 'iodeto', O: 'óxido', S: 'sulfeto', N: 'nitreto', P: 'fosfeto', C: 'carbeto', Se: 'seleneto', H: 'hidreto', Si: 'silicieto', B: 'boreto', As: 'arseneto'}, NAOM = new Set('H He B C N O F Ne Si P S Cl Ar As Se Br Kr Te I Xe At Rn'.split(' '));
  const pref = (k, raiz) => k === 1 ? raiz : PRE[k] ? (PRE[k] + raiz).replace(/^pent([^aóo])/, 'penta$1').replace(/^hept([^aóo])/, 'hepta$1').replace(/^tetraó/, 'tetró').replace(/^(di|tri)s/, '$1ss').replace(/^dió/, 'dió') : k + ' ' + raiz;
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
    if (F.q) { if (F.q > 0) { const c = CAT.find(c => mesma(formula(c.f).n, n)); return c ? `íon ${nomeCat(c, F.q)}` : null; } const a = ANI.find(a => a.q === F.q && mesma(a.a, n)); return a ? `íon ${a.n}` : null; }
    if (s.includes('·')) { const [b, w] = s.split('·'), m = w.match(/^(\d*)H2O$/); if (m) { const x = nome(b); return x ? `${x} ${['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca', 'undeca', 'dodeca'][+m[1] || 1]}-hidratado` : null; } return null; }
    const so = SOB.find(x => mesma(formula(x[0]).n, n) && (x[0] !== 'C2H6O' || /^C2H6O$|^C2H5OH$|^CH3CH2OH$/.test(s))); if (so) return so[1]; const ac = ACI.find(a => mesma(a.a, n) && s[0] !== 'N'); if (ac) return `ácido ${ac.n}`;
    if (K.length === 1) return EL[K[0]].n.toLowerCase(); if (mesma(n, {Fe: 3, O: 4})) return 'óxido de ferro(II, III)'; if (mesma(n, {Pb: 3, O: 4})) return 'óxido de chumbo(II, IV)';
    if (K.length === 2 && K.every(e => NAOM.has(e))) { const [a, b] = K.sort((x, y) => ordemB(x) - ordemB(y)), r = RAIZ[b]; if (r) return `${n[b] === 1 && b === 'O' && (a === 'C' || a === 'N') ? 'mon' + r : pref(n[b], r)} de ${pref(n[a], EL[a].n.toLowerCase())}`; }
    const i = ionico(F); if (i) return `${i.a.n} de ${nomeCat(i.c, i.q)}`; return null;
  }
  const ordemB = e => 'B Si C As P N H Te Se S At I Br Cl O F'.split(' ').indexOf(e);
  const nomePopular = {hidrogenocarbonato: 'bicarbonato', hidrogenossulfato: 'bissulfato', hidrogenossulfito: 'bissulfito'};
  const sf = (f, k) => k === 1 ? f : (/^[A-Z][a-z]?$/.test(f) ? f + k : `(${f})${k}`);
  const montaIon = (c, q, a) => { if (c.f === 'Hg' && q === 1) return `Hg2${sf(a.f, 2 / Math.abs(a.q))}`; const g = mdc(q, a.q); return sf(c.f, Math.abs(a.q) / g) + sf(a.f, q / g); };
  const semAc = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  /* nome → fórmula */
  function deNome(txt) {
    let s = semAc(txt).replace(/\s*\(\s*(i{1,3}|iv|vi{0,2})\s*\)/g, '($1)'); for (const k in APELIDO) if (semAc(k) === s) return APELIDO[k]; let agua = 0; const h = s.match(/\s(mono|di|tri|tetra|penta|hexa|hepta|octa|nona|deca)-?hidratad[oa]$/); if (h) { agua = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'].indexOf(h[1]); s = s.slice(0, h.index); } const poe = f => agua ? `${f}·${agua > 1 ? agua : ''}H2O` : f;
    let m = s.match(/^acido (.+)$/); if (m) { const a = ACI.find(a => semAc(a.n) === m[1] || semAc('orto' + a.n) === m[1]); return a ? a.f : null; }
    s = s.replace(/^bicarbonato/, 'hidrogenocarbonato').replace(/^bissulfato/, 'hidrogenossulfato').replace(/^bissulfito/, 'hidrogenossulfito').replace(/^ferro cianeto/, 'ferrocianeto'); const e = ELS.find(e => semAc(e.n) === s); if (e) return ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'].includes(e.s) ? e.s + '2' : e.s;
    m = s.match(/^(mon|mono|di|tri|tetra|tetr|penta|pent|hexa|hepta|hept|octa|deca)?-?(oxido|fluoreto|cloreto|brometo|iodeto|sulfeto|nitreto|hidreto|carbeto) de (mono|di|tri|tetra|penta|hexa)?(.+)$/);
    if (m) { const el = ELS.find(e => semAc(e.n) === m[4]), an = Object.keys(RAIZ).find(k => semAc(RAIZ[k]) === m[2]), num = p => ({mon: 1, mono: 1, di: 2, tri: 3, tetra: 4, tetr: 4, penta: 5, pent: 5, hexa: 6, hepta: 7, hept: 7, octa: 8, deca: 10}[p] || 1); if (el && NAOM.has(el.s) && el.s !== 'H' && (m[1] || m[3] || !CAT.some(c => semAc(c.n) === m[4]))) return poe(el.s + (num(m[3]) > 1 ? num(m[3]) : '') + an + (num(m[1]) > 1 ? num(m[1]) : '')); }
    m = s.match(/^(.+?) (?:de )?([^()]+?)(?:\((i{1,3}|iv|vi{0,2}|v)\))?$/); if (!m) return null; let a = null, resto = null; for (const x of ANI) { const k = semAc(x.n); if (s.startsWith(k + ' ') && (!a || k.length > semAc(a.n).length)) { a = x; resto = s.slice(k.length + 1).replace(/^de /, ''); } } if (!a) return null;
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
    if (r.some(t => t.n.C && Object.keys(t.n).every(e => 'CHO'.includes(e)) && t.n.H) && tem(r, 'O2') && (tem(p, 'CO2') || tem(p, 'CO')) && tem(p, 'H2O')) T.push(tem(p, 'CO') || tem(p, 'C') ? 'combustão incompleta' : 'combustão completa'); else if (r.length === 2 && r.some(ac) && r.some(ba)) T.push('neutralização'); else if (r.length > 1 && p.length === 1) T.push('síntese'); else if (r.length === 1 && p.length > 1) T.push('decomposição'); else if (r.length === 2 && p.length === 2 && r.filter(simples).length === 1 && p.filter(simples).length === 1) T.push('simples troca'); else if (r.length === 2 && p.length >= 2 && !R.tem) T.push('dupla troca');
    if (R.tem) T.push('oxirredução'); return {nomes: T, redox: R};
  }

  /* ---------- ácidos e bases ---------- pKa a 25 °C */
  const PKA = `HCl|clorídrico|-7;HBr|bromídrico|-9;HI|iodídrico|-10;HNO3|nítrico|-1.4;HClO4|perclórico|-10;H2SO4|sulfúrico|-3,1.99;H2SO3|sulfuroso|1.85,7.2;H3PO4|fosfórico|2.15,7.20,12.35;H2CO3|carbônico|6.35,10.33;H2S|sulfídrico|7.05,13;HF|fluorídrico|3.17;HNO2|nitroso|3.25;HClO|hipocloroso|7.53;HCN|cianídrico|9.21;H3BO3|bórico|9.24;CH3COOH|acético|4.76;HCOOH|fórmico|3.75;C6H5COOH|benzoico|4.20;H2C2O4|oxálico|1.25,4.27;C6H8O7|cítrico|3.13,4.76,6.40;C3H6O3|lático|3.86;C6H8O6|ascórbico|4.10,11.8;C6H5OH|fenol|9.99;H2C4H4O6|tartárico|3.04,4.37;H2O2|peróxido de hidrogênio|11.65`.split(';').map(l => { const [f, n, k] = l.split('|'); return {f, n, k: k.split(',').map(Number)}; });
  const PKB = `NaOH|hidróxido de sódio|f1;KOH|hidróxido de potássio|f1;Ca(OH)2|hidróxido de cálcio|f2;Ba(OH)2|hidróxido de bário|f2;NH3|amônia|9.25;CH3NH2|metilamina|10.66;(CH3)2NH|dimetilamina|10.73;(CH3)3N|trimetilamina|9.80;C5H5N|piridina|5.23;C6H5NH2|anilina|4.60;N2H4|hidrazina|8.1`.split(';').map(l => { const [f, n, k] = l.split('|'); return {f, n, forte: k[0] === 'f' ? +k[1] : 0, k: k[0] === 'f' ? [] : [+k]}; });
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
