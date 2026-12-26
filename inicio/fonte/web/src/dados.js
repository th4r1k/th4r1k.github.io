// O que existe no site: ordem da rota, textos, cores e posições
export const EMAIL = 'honda.tharik@gmail.com';
export const APPS = [
  { id: 'ferias', url: '/ferias/', nome: 'Férias aos 2 anos e meio', curto: 'Férias', txt: '84 brincadeiras e um plano de seis semanas para as férias com criança pequena.', cor: '#ffcb22', tinta: '#1b2f7d', faixa: '#1b2f7d', fonte: 'fe', lado: -1 },
  { id: 'calistenia', url: '/calistenia/', nome: 'Calistenia do zero', curto: 'Calistenia', txt: 'Treino guiado no seu nível, só com o peso do corpo, com exercícios animados.', cor: '#0c62ae', tinta: '#ffffff', faixa: '#ffd23c', fonte: 'ca', lado: 1 },
  { id: 'matematica', url: '/matematica/', nome: 'Compêndio de Matemática', curto: 'Matemática', txt: 'Provas que se movem, exercícios resolvidos passo a passo e um livro de 42 capítulos.', cor: '#efb11d', tinta: '#171410', faixa: '#171410', fonte: 'ma', lado: -1 },
  { id: 'fisica', url: '/fisica/', nome: 'Compêndio de Física', curto: 'Física', txt: '40 experimentos para mexer com os dedos, exercícios resolvidos e um livro de 51 capítulos.', cor: '#0d0e12', tinta: '#ffffff', faixa: '#ffffff', fonte: 'fi', lado: 1 },
  { id: 'quimica', url: '/quimica/', nome: 'Compêndio de Química', curto: 'Química', txt: '43 experimentos, moléculas em 3D, exercícios resolvidos e um livro de 53 capítulos.', cor: '#e08a3a', tinta: '#1a1c2a', faixa: '#123c8c', fonte: 'qu', lado: -1 },
  { id: 'biologia', url: '/biologia/', nome: 'Compêndio de Biologia', curto: 'Biologia', txt: '55 experimentos, a árvore da vida, o corpo em 3D, exercícios resolvidos e um livro de 64 capítulos.', cor: '#0b2e5e', tinta: '#f1f7fb', faixa: '#dbe04e', fonte: 'bo', lado: 1 },
  { id: 'xadrez', url: '/xadrez/', nome: 'Xadrez', curto: 'Xadrez', txt: 'Jogue contra adversários de vários níveis, treine tática e analise suas partidas.', cor: '#1c44ad', tinta: '#ffffff', faixa: '#ffffff', fonte: 'xa', lado: -1 },
  { id: 'japones', url: '/japones/', nome: 'Guia Completo de Japonês', curto: 'Japonês', txt: 'Do hiragana ao N1, em português: 46 estações, revisão, escrita à mão e dicionário.', cor: '#ffffff', tinta: '#17191e', faixa: '#e60012', fonte: 'ja', lado: 1 },
  { id: 'poker', url: '/poker/', nome: 'Poker para campeões', curto: 'Poker', txt: 'Treine contra cinco adversários e veja a nota de cada decisão. Sem dinheiro.', cor: '#5c1029', tinta: '#ffffff', faixa: '#e9a7b8', fonte: 'po', lado: -1 },
  // na lista ela tem um bloco próprio, que abre e mostra as estantes (biblioteca/lista.html)
  { id: 'biblioteca', url: '/biblioteca/', nome: 'Biblioteca', curto: 'Biblioteca', txt: '53 livros para ler e consultar, da arte à computação, com busca por assunto.', cor: '#1f5c46', tinta: '#fff6e0', faixa: '#e3b04b', fonte: 'bi', lado: 0 },
];
// Os mesmos apps em inglês: nome, nome curto e frase. Os que ainda não foram traduzidos por dentro avisam no fim da frase (SO_PT)
export const EN = {
  ferias: ['Holidays at two and a half', 'Holidays', '84 activities and a six-week plan for the holidays with a small child.'],
  calistenia: ['Calisthenics from scratch', 'Calisthenics', 'Guided training at your level, using only your body weight, with animated exercises.'],
  matematica: ['Mathematics Compendium', 'Mathematics', 'Proofs that move, exercises solved step by step and a 42-chapter book.'],
  fisica: ['Physics Compendium', 'Physics', '40 experiments to play with, solved exercises and a 51-chapter book.'],
  quimica: ['Chemistry Compendium', 'Chemistry', '43 experiments, molecules in 3D, solved exercises and a 53-chapter book.'],
  biologia: ['Biology Compendium', 'Biology', '55 experiments, the tree of life, the body in 3D, solved exercises and a 64-chapter book.'],
  xadrez: ['Chess', 'Chess', 'Play against opponents of many levels, train tactics and analyze your games.'],
  japones: ['Complete Guide to Japanese', 'Japanese', 'From hiragana to N1: 46 stations, spaced review, handwriting and a dictionary.'],
  poker: ['Poker for champions', 'Poker', 'Train against five opponents and see the grade of each decision. No money involved.'],
  biblioteca: ['Library', 'Library', '53 books to read and look things up, from art to computing, with search by topic.'],
};
export const TRADUZIDOS = ['biblioteca', 'matematica', 'fisica', 'quimica', 'biologia', 'calistenia', 'xadrez', 'ferias'], SO_PT = ' In Portuguese for now.';
/** o app no idioma da página */
export const no = (a, l) => l !== 'en' ? a : { ...a, nome: EN[a.id][0], curto: EN[a.id][1], txt: EN[a.id][2] + (TRADUZIDOS.includes(a.id) ? '' : SO_PT), url: (TRADUZIDOS.includes(a.id) ? '/en' : '') + a.url };
/** o cartão de uma ilha: [estilo, html]. monta.mjs também o põe pronto na página, para quem volta de um app não esperar o código */
export const cartao = (a, l) => [`--c:${a.cor};--t:${a.tinta};--f:${a.faixa}`, `<h2 class="f-${a.fonte}">${a.nome}</h2><p>${a.txt}</p><div class="bts"><a class="bt" href="${a.url}">${l === 'en' ? 'Open' : 'Abrir'}</a></div>`];
// x é a abertura do canal (cresce em tela larga), z é o avanço rumo ao poente. az: de onde a câmera olha, em graus
// meia e alto: meia largura e altura que a câmera precisa enquadrar
export const ILHAS = [
  { id: 'farol', x: 0, z: 0, az: 6, el: 9, alvo: 17.3, dist: 74, r: 14.5, meia: 10.5, alto: 47.2 },
  { id: 'ferias', x: -31, z: -72, az: 37, el: 15, alvo: 6.6, dist: 60, r: 16.5 },
  { id: 'calistenia', x: 31, z: -102, az: -37, el: 12, alvo: 7.6, dist: 60, r: 16.5 },
  { id: 'matematica', x: -33, z: -150, az: 37, el: 13, alvo: 7.8, dist: 60, r: 16.5 },
  { id: 'fisica', x: 34, z: -182, az: -37, el: 14, alvo: 5.8, dist: 60, r: 16.5 },
  { id: 'quimica', x: -33, z: -230, az: 37, el: 14, alvo: 6.0, dist: 60, r: 16.5 },
  { id: 'biologia', x: 33, z: -262, az: -36, el: 14, alvo: 7.6, dist: 60, r: 16.5, meia: 16.6, alto: 22 },
  { id: 'xadrez', x: -33, z: -310, az: 36, el: 17, alvo: 5.2, dist: 58, r: 16.5 },
  { id: 'japones', x: 33, z: -342, az: -37, el: 14, alvo: 5.8, dist: 60, r: 17.5 },
  { id: 'poker', x: -33, z: -390, az: 35, el: 13, alvo: 9.6, dist: 64, r: 16.5, meia: 15.5, alto: 29 },
  { id: 'biblioteca', x: -8, z: -462, az: -8, el: 13, alvo: 7.6, dist: 60, r: 17, meia: 17, alto: 22 },
];
