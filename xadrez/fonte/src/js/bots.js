/* bots.js — adversários. Cada um pensa até certa fundura, tem um estilo e um jeito próprio de errar.
   cego: chance de escolher o lance que "parece bom" sem olhar a resposta. T: quanto aceita jogar abaixo do melhor (centipeões). */
const BOTS = [
  { id: 'pingo', n: 'Pingo', f: 350, az: 'p', d: 'Aprendeu as regras ontem. Come o que vê e esquece as próprias peças.', dica: 'Depois de cada lance dele, veja se a peça ficou sem defesa.', prof: 1, cego: .7, T: 170, livro: 1, estilo: { mob: .4 } },
  { id: 'cida', n: 'Dona Cida', f: 600, az: 'o', d: 'Joga na praça às quintas e nunca perde a chance de dar um xeque.', dica: 'Xeque sem plano só gasta tempo. Desenvolva enquanto ela passeia com a dama.', prof: 1, cego: .3, T: 110, livro: 2, xeque: 60, estilo: { dama: 1 } },
  { id: 'beto', n: 'Beto', f: 850, az: 't', d: 'Ataca sempre. A defesa fica para depois, e às vezes o depois não chega.', dica: 'Segure o primeiro ataque com calma e conte as peças: ele costuma ficar devendo.', prof: 2, cego: .2, T: 90, livro: 4, xeque: 25, estilo: { rei: 2.2, peao: .5 }, fav: ['e2e4', 'f2f4', 'e7e5', 'g7g6'] },
  { id: 'nina', n: 'Nina', f: 1100, az: 'b', d: 'Paciente. Troca peças, fecha a posição e espera você errar.', dica: 'Não force. Melhore uma peça por vez e crie duas ameaças ao mesmo tempo.', prof: 2, cego: .12, T: 60, livro: 6, estilo: { rei: .6, peao: 1.5, troca: 1.5 }, fav: ['d2d4', 'c7c6', 'e7e6'] },
  { id: 'osvaldo', n: 'Seu Osvaldo', f: 1300, az: 'r', d: 'Café, boina e gambitos do século XIX. Entrega peões sem remorso.', dica: 'Aceite o peão e devolva na hora certa para terminar o desenvolvimento.', prof: 3, cego: .065, T: 42, livro: 8, estilo: { rei: 1.8, peao: .6 }, fav: ['e2e4', 'f2f4', 'e7e5', 'b2b4'] },
  { id: 'lia', n: 'Lia', f: 1500, az: 'n', d: 'Jogadora de clube. Abre certo, roca cedo e raramente pendura peça.', dica: 'Aqui os planos contam. Procure a peça dela que está pior e jogue contra ela.', prof: 4, cego: .045, T: 32, livro: 10, estilo: {} },
  { id: 'caio', n: 'Caio', f: 1700, az: 'q', d: 'Viciado em blitz. Vê tática em toda parte.', dica: 'Antes de cada lance, confira xeques, capturas e ameaças. As dele e as suas.', prof: 5, cego: .025, T: 18, livro: 10, estilo: { mob: 1.4, rei: 1.4 }, fav: ['c7c5', 'e2e4'] },
  { id: 'iara', n: 'Professora Iara', f: 1900, az: 'k', d: 'Pune plano malfeito e conhece os finais.', dica: 'Chegue ao final com a estrutura inteira. Ela não perdoa peão fraco.', prof: 6, ms: 900, cego: 0, T: 13, livro: 12, estilo: { peao: 1.3 } },
  { id: 'tobias', n: 'Mestre Tobias', f: 2150, az: 'b', d: 'Calcula fundo e quase não erra. Ganhar dele é para contar.', dica: 'Prepare a abertura e escolha posições que você entende.', prof: 14, ms: 1500, cego: 0, T: 4, livro: 14, estilo: {} },
  { id: 'stockfish', n: 'Stockfish', f: 3000, az: 'q', d: 'O motor de verdade, sem freio. Nem o campeão mundial ganha.', dica: 'Use para testar defesas, finais e posições que você acha ganhas.', sf: 1, livro: 14 }
];
const Bots = (() => {
  'use strict';
  const B = typeof Busca !== 'undefined' ? Busca : require('./busca.js');
  /* pos é alterada e devolvida; sorte permite repetir nos testes */
  function lance(pos, bot, sorte) {
    const r = sorte || Math.random, L = pos.legais(); if (L.length < 2) return L[0] || 0;
    if (r() < bot.cego) { let v = -1e9, b = L[0]; B.estilo(bot.estilo); for (const m of L) { pos.joga(m); let x = -B.avalia(pos); if (pos.xeque()) x += 25 + (bot.xeque || 0); if (pos.mate()) x += r() < .6 ? 5000 : 0; pos.volta(); x += (r() - .5) * bot.T * 1.4; if (x > v) { v = x; b = m; } } B.estilo(null); return b; }
    let pc = 0; for (let k = 0; k < 120; k++) if (!(k & 136) && pos.t[k] && (pos.t[k] & 7) > 1 && (pos.t[k] & 7) < 6) pc++; const fundo = pc < 5 && bot.f > 500 ? 3 : pc < 7 && bot.f > 800 ? 1 : 0;   // poucas peças: enxerga um pouco mais longe e consegue dar mate
    const folga = Math.min(420, bot.T * 4), o = B.pensa(pos, { prof: bot.prof + fundo, ms: bot.ms || 1200, folga, n: 1, estilo: bot.estilo }).linhas; if (!o.length) return L[0]; const top = o[0].v; if (top > 9000) return o[0].m;
    let s = 0; const w = o.map(l => { let v = l.v; pos.joga(l.m); if (bot.xeque && pos.xeque()) v += bot.xeque; if (top > 150 && pos.repete() > 1) v -= 200; pos.volta(); if (l.v < -9000 || l.v <= top - folga) return 0; const p = Math.exp((v - top) / bot.T); s += p; return p; }); let k = r() * s; for (let i = 0; i < w.length; i++) { k -= w[i]; if (k <= 0) return o[i].m; } return o[0].m;
  }
  return { lance };
})();
if (typeof module !== 'undefined') module.exports = { BOTS, Bots };
