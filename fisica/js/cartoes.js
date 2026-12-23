'use strict';
/* cartoes.js — cartões de memória: cada fórmula do compêndio e os números que vale saber de cor. */
const NUMEROS = [
[4, 'Velocidade da luz no vácuo', '$c=3{,}00\\times10^8\\,\\mathrm{m/s}$', 'Exatamente 299.792.458 m/s. Um pé por nanossegundo.'],
[4, 'Constante de Planck', '$h=6{,}63\\times10^{-34}\\,\\mathrm{J\\,s}$', 'Em elétron-volts: $4{,}14\\times10^{-15}\\,\\mathrm{eV\\,s}$.'],
[4, 'Produto $hc$ em eV e nm', '$hc=1240\\,\\mathrm{eV\\,nm}$', 'Divida pelo comprimento de onda e tenha a energia do fóton na hora.'],
[4, '$k_BT$ à temperatura ambiente', '$\\tfrac1{40}\\,\\mathrm{eV}=25\\,\\mathrm{meV}$', 'Diz o que a agitação térmica consegue ou não consegue quebrar.'],
[4, 'Carga elementar', '$e=1{,}60\\times10^{-19}\\,\\mathrm C$', ''],
[4, 'Número de Avogadro', '$N_A=6{,}02\\times10^{23}\\,\\mathrm{mol^{-1}}$', ''],
[4, 'Constante dos gases', '$R=8{,}31\\,\\mathrm{J/(mol\\,K)}$', 'Um mol de gás a 0 °C e 1 atm ocupa 22,4 L.'],
[4, 'Energia de repouso do elétron', '$0{,}511\\,\\mathrm{MeV}$', ''],
[4, 'Energia de repouso do próton', '$938\\,\\mathrm{MeV}$', '1.836 vezes a do elétron.'],
[4, 'Uma unidade de massa atômica em energia', '$1\\,\\mathrm u=931{,}5\\,\\mathrm{MeV}/c^2$', ''],
[4, 'Constante de estrutura fina', '$\\alpha\\approx\\frac1{137}$', 'A força do eletromagnetismo, sem unidade.'],
[4, 'Raio de Bohr', '$a_0=0{,}053\\,\\mathrm{nm}$', 'Metade de um ângstrom, com folga.'],
[4, 'Energia para ionizar o hidrogênio', '$13{,}6\\,\\mathrm{eV}$', 'Luz com menos de 91 nm.'],
[4, 'Segundos em um ano', '$\\approx\\pi\\times10^7$', 'O erro é de meio por cento.'],
[4, 'Raio da Terra', '$6{,}37\\times10^6\\,\\mathrm m$', 'A volta tem 40 mil km: foi assim que se definiu o metro.'],
[4, 'Massa da Terra', '$6\\times10^{24}\\,\\mathrm{kg}$', ''],
[4, 'Massa do Sol', '$2\\times10^{30}\\,\\mathrm{kg}$', '333 mil Terras.'],
[4, 'Distância da Terra ao Sol', '$1{,}5\\times10^{11}\\,\\mathrm m$', '8 minutos e 20 segundos de luz.'],
[4, 'Velocidade do som no ar', '$340\\,\\mathrm{m/s}$', 'Um quilômetro a cada três segundos.'],
[4, 'Pressão atmosférica', '$10^5\\,\\mathrm{Pa}$', 'O peso de 10 toneladas em cada metro quadrado.'],
[19, 'Calor para aquecer 1 g de água em 1 °C', '$4{,}19\\,\\mathrm J$', 'É a caloria. As calorias dos alimentos são mil vezes maiores.'],
[26, 'Faixa da luz visível', '$400$ a $700\\,\\mathrm{nm}$', 'Fótons de 1,8 a 3,1 eV.'],
[41, 'Idade do Universo', '13,8 bilhões de anos', ''],
[41, 'Do que é feito o Universo', '5% matéria comum, 27% matéria escura, 68% energia escura', '']];
const LEIS = [
[6, 'O que dizem as três leis de Newton?', 'Sem força, a velocidade não muda. A resultante dá $\\vec F=m\\vec a$. Toda força vem em par, igual e oposta, em corpos diferentes.', ''],
[13, 'Princípio da ação mínima', 'O caminho real torna estacionária a ação: $\\delta\\int L\\,dt=0$', 'Dele saem a mecânica, o eletromagnetismo, a relatividade e a teoria de campos.'],
[13, 'Equação de Euler-Lagrange', '$$\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot q}=\\frac{\\partial L}{\\partial q}$$', '$L=T-V$'],
[13, 'Teorema de Noether', 'Cada simetria contínua dá uma lei de conservação', 'Tempo: energia. Espaço: momento. Rotação: momento angular.'],
[16, 'Equação de Navier-Stokes', '$$\\rho\\left(\\frac{\\partial\\mathbf v}{\\partial t}+\\mathbf v\\cdot\\nabla\\mathbf v\\right)=-\\nabla p+\\eta\\nabla^2\\mathbf v+\\mathbf f$$', 'É a segunda lei de Newton para um fluido.'],
[17, 'Equação de onda', '$$\\frac{\\partial^2y}{\\partial t^2}=v^2\\frac{\\partial^2y}{\\partial x^2}$$', ''],
[20, 'Segunda lei da termodinâmica', 'A entropia total de um sistema isolado nunca diminui', 'Em outras palavras: calor não passa sozinho do frio para o quente.'],
[26, 'As quatro equações de Maxwell', '$$\\begin{aligned}\\nabla\\cdot\\mathbf E&=\\rho/\\varepsilon_0&\\nabla\\cdot\\mathbf B&=0\\\\\\nabla\\times\\mathbf E&=-\\partial_t\\mathbf B&\\nabla\\times\\mathbf B&=\\mu_0\\mathbf J+\\mu_0\\varepsilon_0\\partial_t\\mathbf E\\end{aligned}$$', 'Cargas criam campo elétrico; não há carga magnética; campos que mudam criam um ao outro.'],
[30, 'Os dois postulados da relatividade restrita', 'As leis da física são as mesmas em todo referencial inercial, e a luz anda a $c$ em todos', ''],
[30, 'Intervalo no espaço-tempo', '$$s^2=(ct)^2-x^2-y^2-z^2$$', 'Todos os observadores concordam com ele.'],
[31, 'Equação de Einstein', '$$G_{\\mu\\nu}+\\Lambda g_{\\mu\\nu}=\\frac{8\\pi G}{c^4}T_{\\mu\\nu}$$', 'Matéria diz ao espaço-tempo como se curvar; o espaço-tempo diz à matéria como se mover.'],
[33, 'Equação de Schrödinger', '$$i\\hbar\\frac{\\partial\\psi}{\\partial t}=\\hat H\\psi$$', ''],
[33, 'O que é $|\\psi|^2$?', 'A densidade de probabilidade de achar a partícula em cada ponto', 'Regra de Born, 1926.'],
[33, 'Princípio de exclusão de Pauli', 'Dois férmions idênticos nunca ocupam o mesmo estado', 'Sustenta a tabela periódica e as anãs brancas.'],
[38, 'Os seis quarks', 'up, down, charm, strange, top e bottom', 'O próton é uud, e o nêutron, udd.'],
[38, 'As partículas que levam as forças', 'Fóton (eletromagnética), glúons (forte), W e Z (fraca)', 'O gráviton nunca foi visto. O Higgs dá massa, mas não é força de calibre.'],
[41, 'Equação de Friedmann', '$$\\left(\\frac{\\dot a}{a}\\right)^2=\\frac{8\\pi G}{3}\\rho-\\frac{kc^2}{a^2}+\\frac{\\Lambda c^2}{3}$$', 'O conteúdo do Universo decide como ele se expande.']];
/* baralhos: cartão = {id, c, f frente, v verso, o observação, x fórmula do resolvedor} */
const maiusc = s => s[0].toUpperCase() + s.slice(1);
let CARTOES_ = null;
const CARTOES = () => CARTOES_ || (CARTOES_ = [
  ...FORMULAS.map(f => ({id: 'c:' + f.id, c: f.c, f: f.n, v: () => TD(texF(f)), o: f.o, x: f})),
  ...LEIS.map(([c, f, v, o], i) => ({id: 'c:l' + c + '-' + i, c, f, v: () => rico(v), o})),
  ...NUMEROS.map(([c, f, v, o], i) => ({id: 'c:n' + i, c, f, v: () => rico(v), o, n: 1}))]);
const BARALHOS = () => [...PARTES.map((p, i) => ({id: 'p' + (i + 1), t: p.t, p: i + 1, l: CARTOES().filter(k => !k.n && capN(k.c).p === i + 1)})).filter(b => b.l.length), {id: 'num', t: 'Números que valem decorar', p: 1, l: CARTOES().filter(k => k.n)}];
/* repetição espaçada: [intervalo em dias, facilidade, dia da próxima, acertos seguidos] */
const vence = k => { const s = estado.srs(k.id); return s ? s[2] <= diaN() : false; };
function anota(k, nota) { /* 0 errei, 1 custou, 2 sabia */
  const s = estado.srs(k.id) || [0, 2.4, diaN(), 0]; let [i, e, , n] = s;
  if (nota === 0) { i = 0; n = 0; e = Math.max(1.4, e - .2); } else { n++; i = n === 1 ? (nota === 2 ? 2 : 1) : n === 2 ? (nota === 2 ? 5 : 3) : Math.round(i * (nota === 2 ? e : 1.25)); if (nota === 1) e = Math.max(1.4, e - .12); else e = Math.min(2.8, e + .05); i = Math.min(i, 240); }
  estado.poeSrs(k.id, [i, +e.toFixed(2), diaN() + i, n]); return i;
}
