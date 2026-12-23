/* pecas.js — desenho das peças, dos tabuleiros e dos azulejos. Tudo vira imagem em variável CSS, então trocar de tema é trocar um <style>. */
const Pecas = (() => {
  'use strict';
  /* conjunto Azulejo: silhuetas em 100×100. s = corpo, d = traços, o = olho */
  const FORMA = {
    p: { s: ['M50 18a14 14 0 0 1 9.500 24.300c-1 1-1.500 1.700-1.500 2.700h4a4.500 4.500 0 0 1 0 9h-3c.8 9 5.500 15.500 12 20.500H29c6.500-5 11.200-11.500 12-20.500h-3a4.500 4.500 0 0 1 0-9h4c0-1-.5-1.700-1.500-2.700A14 14 0 0 1 50 18z', 'M28 74.500h44a5 5 0 0 1 5 5V88H23v-8.500a5 5 0 0 1 5-5z'], d: ['M41 54h18'] },
    r: { s: ['M27 15h11v8h6.500v-8h11v8H62v-8h11v18l-7.500 8 2.500 33.500H32L34.500 41 27 33z', 'M27 74.500h46a5 5 0 0 1 5 5V88H22v-8.500a5 5 0 0 1 5-5z'], d: ['M34.500 41h31', 'M27.500 31h45'] },
    b: { s: ['M50 8a6 6 0 0 1 3.600 10.800C64.500 26 71 36 71 46c0 8-4.500 13.500-10.500 16.500H62a4.500 4.500 0 0 1 0 9h-3c1 1 2.500 2.500 4.500 3h-27c2-.5 3.500-2 4.500-3h-3a4.500 4.500 0 0 1 0-9h1.500C33.500 59.500 29 54 29 46c0-10 6.500-20 17.400-27.200A6 6 0 0 1 50 8z', 'M27 74.500h46a5 5 0 0 1 5 5V88H22v-8.500a5 5 0 0 1 5-5z'], d: ['M40 62.500h20', 'M50 32v18', 'M41.500 41h17'] },
    n: { s: ['M33 74.500c0-13.500 12-18.500 13-29.500-4 5-9 7-14 8.500-1.500 4-5 6.500-9 6-6-.7-9.500-6-8-12C17 39 25 33 28 25l-1-12 11 6c22-4 38 14 38 40 0 6-.5 11-1.500 15.500z', 'M27 74.500h46a5 5 0 0 1 5 5V88H22v-8.500a5 5 0 0 1 5-5z'], d: ['M52 27c9 6 14 17 14 33'], o: ['M37 31.500a3.200 3.200 0 1 0 .1 0z'] },
    q: { s: ['M17 26a6 6 0 1 1 6 6l9.500 18L33 24.500a6 6 0 1 1 6.500-.5L50 45l10.500-21a6 6 0 1 1 6.500.5l.5 25.500L77 32a6 6 0 1 1 5.500-.5L71 63.500v11H29v-11L17.500 31.500z', 'M27 74.500h46a5 5 0 0 1 5 5V88H22v-8.500a5 5 0 0 1 5-5z'], d: ['M29.500 63.500h41'] },
    k: { s: ['M45.500 6h9v7h7.500v8.500h-7.500V30c3-3 7-4.500 11.500-4.500C75 25.500 82 32 82 41c0 9.500-7 16-11 22.500v11H29v-11C25 57 18 50.500 18 41c0-9 7-15.500 16-15.500 4.500 0 8.500 1.500 11.500 4.500v-8.500H38V13h7.500z', 'M27 74.500h46a5 5 0 0 1 5 5V88H22v-8.500a5 5 0 0 1 5-5z'], d: ['M29.500 63.500h41', 'M50 36v18'] }
  };
  const INK = '#0c1a3d';
  function moderna(t, w) {
    const f = FORMA[t], S = f.s.map(d => `<path d="${d}"/>`).join(''), c = 'c' + t + (w ? 1 : 0);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4.500 1.500 91 91"><clipPath id="${c}">${S}</clipPath><g fill="${w ? '#fff' : INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${S}</g><g clip-path="url(#${c})">${w ? '<path d="M60 0h40v100H54c12-30 12-70 6-100z" fill="#d3dcf0"/>' : '<path d="M0 0h52c-8 30-8 70-14 100H0z" fill="#33467a"/>'}</g><g fill="none" stroke="${w ? INK : '#fff'}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round">${f.d.map(d => `<path d="${d}"/>`).join('')}<path d="${w ? 'M24 74.500h52' : 'M28 77h44'}"/></g>${(f.o || []).map(d => `<path d="${d}" fill="${w ? INK : '#fff'}"/>`).join('')}</svg>`;
  }
  const classica = (t, w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="1.500 1.500 42 42">${PECAS_CLASSICAS[(w ? 'w' : 'b') + t]}</svg>`;
  const impressa = (t, w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -870 1020 1020">${w ? `<path d="${PECAS_IMPRESSAS['S' + t]}" fill="#fff" stroke="#fff" stroke-width="70" stroke-linejoin="round"/><path d="${PECAS_IMPRESSAS['L' + t]}" fill="#111"/>` : `<path d="${PECAS_IMPRESSAS['S' + t]}" fill="#111" stroke="#fff" stroke-width="60" stroke-linejoin="round" paint-order="stroke"/>`}</svg>`;
  const CONJ = { azulejo: { n: 'Azulejo', f: moderna }, classica: { n: 'Clássicas', f: classica }, impressa: { n: 'Impressas', f: impressa } };

  /* pontinhos do granilite, sempre os mesmos */
  const graos = (() => { let s = 11, o = ['', '', '']; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const x = (r() * 8).toFixed(2), y = (r() * 8).toFixed(2), a = .02 + r() * .045; o[i % 3] += `M${x} ${y}l${a.toFixed(3)} ${(a * .4).toFixed(3)}l${(-a * .3).toFixed(3)} ${(a * .8).toFixed(3)}z`; } return o; })();
  const ESCURAS = (() => { let o = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) o += `M${x} ${y}h1v1h-1z`; return o; })();
  const TEMA = {
    azulejo: { n: 'Azulejo', c: '#f1f5fc', e: '#7c9fdb', nc: '#c5d1e8', ne: '#5f7fbe' }, madeira: { n: 'Madeira', c: '#efd9b4', e: '#b98a5e', nc: '#cdb48d', ne: '#8d6643' },
    praca: { n: 'Mesa de praça', c: '#e4e2da', e: '#8fa59a', nc: '#bfbdb4', ne: '#6d8378', graos: 1 }, impresso: { n: 'Impresso', c: '#ffffff', e: '#ffffff', nc: '#e2e2e2', ne: '#e2e2e2', risco: 1 }
  };
  function tabuleiro(id, noite) {
    const t = TEMA[id] || TEMA.azulejo, c = noite ? t.nc : t.c, e = noite ? t.ne : t.e;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" preserveAspectRatio="none">${t.risco ? '<pattern id="h" width=".1" height=".1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v.1" stroke="#222" stroke-width=".045"/></pattern>' : ''}<path d="M0 0h8v8H0z" fill="${c}"/><path d="${ESCURAS}" fill="${e}" shape-rendering="crispEdges"/>${t.risco ? `<path d="${ESCURAS}" fill="url(#h)"/>` : ''}${t.graos ? `<path d="${graos[0]}" fill="#fff" opacity=".7"/><path d="${graos[1]}" fill="#3d4a44" opacity=".55"/><path d="${graos[2]}" fill="#b4552f" opacity=".45"/>` : ''}</svg>`;
  }
  const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/%3B/g, ';').replace(/'/g, '%27') + '")';

  /* azulejos: cada módulo é o caminho de uma peça */
  const AZ = {
    r: 'M29 0h22v29h29v22H51v29H29V51H0V29h29z', b: 'M0 0h26l54 54v26H54L0 26z', n: 'M0 27h27V0h26v53H0z', q: 'M40 0c20 22 20 58 0 80C20 58 20 22 40 0zM0 40c22-20 58-20 80 0-22 20-58 20-80 0z',
    k: 'M40 0a40 40 0 0 1 0 80 40 40 0 0 1 0-80zm0 24a16 16 0 1 0 0 32 16 16 0 0 0 0-32z', p: 'M0 80V0a80 80 0 0 1 80 80z', t: 'M0 0h80L0 80z', o: 'M0 40a40 40 0 0 1 80 0zM0 80a40 40 0 0 1 80 0z'
  };
  const azulejo = (k, inv, rot, cls) => `<svg class="az ${cls || ''}" viewBox="0 0 80 80" aria-hidden="true"><path class="fu" d="M-.4-.4h80.8v80.8H-.4z"/><path class="fo" d="${inv ? 'M-.4-.4h80.8v80.8H-.4z' : ''}${AZ[k]}" fill-rule="evenodd"${rot ? ` transform="rotate(${rot} 40 40)"` : ''}/></svg>`;
  /* parede de n azulejos; a semente fixa mantém o mesmo desenho */
  function parede(n, sem, cols) { let s = sem || 7, o = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, K = 'rnbqkbnrptpoptnb'; for (let i = 0; i < n; i++) { const x = i % (cols || 8), y = i / (cols || 8) | 0; o += azulejo(K[r() * K.length | 0], (x + y) % 2 === 0, [0, 90, 180, 270][r() * 4 | 0]); } return o; }

  function aplica(cfg, noite) {
    const c = (CONJ[cfg.pecas] || CONJ.azulejo).f; let o = ':root{--tab:' + uri(tabuleiro(cfg.tab, noite)) + '}'; for (const t of 'pnbrqk') o += `.p.w${t}{background-image:${uri(c(t, true))}}.p.b${t}{background-image:${uri(c(t, false))}}`;
    let e = document.getElementById('estilo-pecas'); if (!e) { e = document.createElement('style'); e.id = 'estilo-pecas'; document.head.append(e); } e.textContent = o;
  }
  const amostra = (conj, t, w) => CONJ[conj].f(t, w);
  return { aplica, azulejo, parede, tabuleiro, amostra, CONJ, TEMA, uri };
})();
