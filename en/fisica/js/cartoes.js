'use strict';
/* cartoes.js — cartões de memória: cada fórmula do compêndio e os números que vale saber de cor. */
const NUMEROS = [
[4, 'Speed of light in vacuum', '$c=3.00\\times10^8\\,\\mathrm{m/s}$', 'Exactly 299,792,458 m/s. One foot per nanosecond.'],
[4, 'Planck constant', '$h=6.63\\times10^{-34}\\,\\mathrm{J\\,s}$', 'In electronvolts: $4.14\\times10^{-15}\\,\\mathrm{eV\\,s}$.'],
[4, 'The product $hc$ in eV and nm', '$hc=1240\\,\\mathrm{eV\\,nm}$', 'Divide by the wavelength and you have the photon’s energy right away.'],
[4, '$k_BT$ at room temperature', '$\\tfrac1{40}\\,\\mathrm{eV}=25\\,\\mathrm{meV}$', 'It tells what thermal agitation can and can’t break.'],
[4, 'Elementary charge', '$e=1.60\\times10^{-19}\\,\\mathrm C$', ''],
[4, 'Avogadro’s number', '$N_A=6.02\\times10^{23}\\,\\mathrm{mol^{-1}}$', ''],
[4, 'Gas constant', '$R=8.31\\,\\mathrm{J/(mol\\,K)}$', 'One mole of gas at 0 °C and 1 atm takes up 22.4 L.'],
[4, 'Rest energy of the electron', '$0.511\\,\\mathrm{MeV}$', ''],
[4, 'Rest energy of the proton', '$938\\,\\mathrm{MeV}$', '1,836 times that of the electron.'],
[4, 'One atomic mass unit as energy', '$1\\,\\mathrm u=931.5\\,\\mathrm{MeV}/c^2$', ''],
[4, 'Fine-structure constant', '$\\alpha\\approx\\frac1{137}$', 'The strength of electromagnetism, with no unit.'],
[4, 'Bohr radius', '$a_0=0.053\\,\\mathrm{nm}$', 'Half an angstrom, and a bit.'],
[4, 'Energy to ionize hydrogen', '$13.6\\,\\mathrm{eV}$', 'Light below 91 nm.'],
[4, 'Seconds in a year', '$\\approx\\pi\\times10^7$', 'The error is half a percent.'],
[4, 'Radius of the Earth', '$6.37\\times10^6\\,\\mathrm m$', 'The way around is 40 thousand km: that is how the meter was defined.'],
[4, 'Mass of the Earth', '$6\\times10^{24}\\,\\mathrm{kg}$', ''],
[4, 'Mass of the Sun', '$2\\times10^{30}\\,\\mathrm{kg}$', '333 thousand Earths.'],
[4, 'Distance from the Earth to the Sun', '$1.5\\times10^{11}\\,\\mathrm m$', '8 minutes and 20 seconds of light.'],
[4, 'Speed of sound in air', '$340\\,\\mathrm{m/s}$', 'One kilometer every three seconds.'],
[4, 'Atmospheric pressure', '$10^5\\,\\mathrm{Pa}$', 'The weight of 10 tons on every square meter.'],
[19, 'Heat to warm 1 g of water by 1 °C', '$4.19\\,\\mathrm J$', 'That is the calorie. Food Calories are a thousand times larger.'],
[26, 'Range of visible light', '$400$ a $700\\,\\mathrm{nm}$', 'Photons of 1.8 to 3.1 eV.'],
[41, 'Age of the Universe', '13.8 billion years', ''],
[41, 'What the Universe is made of', '5% ordinary matter, 27% dark matter, 68% dark energy', '']];
const LEIS = [
[6, 'What do Newton’s three laws say?', 'With no force, velocity doesn’t change. The net force gives $\\vec F=m\\vec a$. Every force comes in a pair, equal and opposite, on different bodies.', ''],
[13, 'The principle of least action', 'The real path makes the action stationary: $\\delta\\int L\\,dt=0$', 'From it come mechanics, electromagnetism, relativity and field theory.'],
[13, 'The Euler–Lagrange equation', '$$\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot q}=\\frac{\\partial L}{\\partial q}$$', '$L=T-V$'],
[13, 'Noether’s theorem', 'Every continuous symmetry gives a conservation law', 'Time: energy. Space: momentum. Rotation: angular momentum.'],
[16, 'The Navier–Stokes equation', '$$\\rho\\left(\\frac{\\partial\\mathbf v}{\\partial t}+\\mathbf v\\cdot\\nabla\\mathbf v\\right)=-\\nabla p+\\eta\\nabla^2\\mathbf v+\\mathbf f$$', 'It is Newton’s second law for a fluid.'],
[17, 'The wave equation', '$$\\frac{\\partial^2y}{\\partial t^2}=v^2\\frac{\\partial^2y}{\\partial x^2}$$', ''],
[20, 'The second law of thermodynamics', 'The total entropy of an isolated system never decreases', 'In other words: heat doesn’t pass by itself from cold to hot.'],
[26, 'Maxwell’s four equations', '$$\\begin{aligned}\\nabla\\cdot\\mathbf E&=\\rho/\\varepsilon_0&\\nabla\\cdot\\mathbf B&=0\\\\\\nabla\\times\\mathbf E&=-\\partial_t\\mathbf B&\\nabla\\times\\mathbf B&=\\mu_0\\mathbf J+\\mu_0\\varepsilon_0\\partial_t\\mathbf E\\end{aligned}$$', 'Charges create an electric field; there is no magnetic charge; changing fields create one another.'],
[30, 'The two postulates of special relativity', 'The laws of physics are the same in every inertial frame, and light travels at $c$ in all of them', ''],
[30, 'The spacetime interval', '$$s^2=(ct)^2-x^2-y^2-z^2$$', 'All observers agree on it.'],
[31, 'Einstein’s equation', '$$G_{\\mu\\nu}+\\Lambda g_{\\mu\\nu}=\\frac{8\\pi G}{c^4}T_{\\mu\\nu}$$', 'Matter tells spacetime how to curve; spacetime tells matter how to move.'],
[33, 'The Schrödinger equation', '$$i\\hbar\\frac{\\partial\\psi}{\\partial t}=\\hat H\\psi$$', ''],
[33, 'What is $|\\psi|^2$?', 'The probability density of finding the particle at each point', 'Born rule, 1926.'],
[33, 'The Pauli exclusion principle', 'Two identical fermions never occupy the same state', 'It holds up the periodic table and white dwarfs.'],
[38, 'The six quarks', 'up, down, charm, strange, top and bottom', 'The proton is uud, and the neutron, udd.'],
[38, 'The particles that carry the forces', 'Photon (electromagnetic), gluons (strong), W and Z (weak)', 'The graviton has never been seen. The Higgs gives mass, but it isn’t a gauge force.'],
[41, 'The Friedmann equation', '$$\\left(\\frac{\\dot a}{a}\\right)^2=\\frac{8\\pi G}{3}\\rho-\\frac{kc^2}{a^2}+\\frac{\\Lambda c^2}{3}$$', 'The contents of the Universe decide how it expands.']];
/* baralhos: cartão = {id, c, f frente, v verso, o observação, x fórmula do resolvedor} */
const maiusc = s => s[0].toUpperCase() + s.slice(1);
let CARTOES_ = null;
const CARTOES = () => CARTOES_ || (CARTOES_ = [
  ...FORMULAS.map(f => ({id: 'c:' + f.id, c: f.c, f: f.n, v: () => TD(texF(f)), o: f.o, x: f})),
  ...LEIS.map(([c, f, v, o], i) => ({id: 'c:l' + c + '-' + i, c, f, v: () => rico(v), o})),
  ...NUMEROS.map(([c, f, v, o], i) => ({id: 'c:n' + i, c, f, v: () => rico(v), o, n: 1}))]);
const BARALHOS = () => [...PARTES.map((p, i) => ({id: 'p' + (i + 1), t: p.t, p: i + 1, l: CARTOES().filter(k => !k.n && capN(k.c).p === i + 1)})).filter(b => b.l.length), {id: 'num', t: 'Numbers worth memorizing', p: 1, l: CARTOES().filter(k => k.n)}];
/* repetição espaçada: [intervalo em dias, facilidade, dia da próxima, acertos seguidos] */
const vence = k => { const s = estado.srs(k.id); return s ? s[2] <= diaN() : false; };
function anota(k, nota) { /* 0 errei, 1 custou, 2 sabia */
  const s = estado.srs(k.id) || [0, 2.4, diaN(), 0]; let [i, e, , n] = s;
  if (nota === 0) { i = 0; n = 0; e = Math.max(1.4, e - .2); } else { n++; i = n === 1 ? (nota === 2 ? 2 : 1) : n === 2 ? (nota === 2 ? 5 : 3) : Math.round(i * (nota === 2 ? e : 1.25)); if (nota === 1) e = Math.max(1.4, e - .12); else e = Math.min(2.8, e + .05); i = Math.min(i, 240); }
  estado.poeSrs(k.id, [i, +e.toFixed(2), diaN() + i, n]); return i;
}
