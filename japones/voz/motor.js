/* Motor da voz do guia: a rede chibi-tts, da Simulacra, em WebAssembly. Transforma sons e tons em áudio, no próprio aparelho.
   Adaptado de chibi-runtime 0.4.0, dist/tts/web/simd/chibi_tts.js (Copyright Simulacra, licença Apache 2.0, ver LICENCAS.txt).
   Mudanças: deixou de ser módulo ES, ficou só com o que o guia usa e ganhou a parte que conversa com a página.
   O mesmo arquivo roda numa thread separada (Worker) ou, se ela falhar, na própria página. */
(function (raiz) {
  'use strict';
  async function motorVoz(bytesWasm, bytesRede) {
    let W = null, tam = 0; const tx = new TextDecoder('utf-8', {ignoreBOM: true});
    const u8 = () => new Uint8Array(W.memory.buffer), u32 = () => new Uint32Array(W.memory.buffer), f32 = () => new Float32Array(W.memory.buffer);
    const texto = (p, n) => tx.decode(u8().slice(p >>> 0, (p >>> 0) + n));
    const tira = i => { const v = W.__wbindgen_externrefs.get(i); W.__externref_table_dealloc(i); return v; };
    const poe = (a, vista) => { const p = W.__wbindgen_malloc(a.length * 4, 4) >>> 0; vista().set(a, p / 4); tam = a.length; return p; };
    const lista = (p, n) => { const m = new DataView(W.memory.buffer), o = []; p >>>= 0; for (let i = 0; i < n; i++) o.push(W.__wbindgen_externrefs.get(m.getUint32(p + 4 * i, true))); W.__externref_drop_slice(p, n); W.__wbindgen_free(p, n * 4, 4); return o; };
    const imp = {
      __wbg_Error_208446807d0d1e30: (a, b) => Error(texto(a, b)),
      __wbg___wbindgen_memory_17a1178bc3328ea3: () => W.memory,
      __wbg___wbindgen_throw_4c88d8bf264fd984: (a, b) => { throw new Error(texto(a, b)); },
      __wbindgen_generic_0000000000000001: (a, b) => texto(a, b),
      __wbindgen_init_externref_table: () => { const t = W.__wbindgen_externrefs; t.set(0, undefined); t.set(1024, undefined); t.set(1025, null); t.set(1026, true); t.set(1027, false); }
    };
    W = (await WebAssembly.instantiate(bytesWasm, {'./chibi_tts_bg.js': imp})).instance.exports; W.__wbindgen_start();
    /* rede.wasm só carrega os pesos: exporta a memória m, com n bytes do arquivo chibi-tts-int4.gguf */
    const rd = (await WebAssembly.instantiate(bytesRede)).instance.exports, modelo = new Uint8Array(rd.m.buffer, 0, rd.n.value);
    const r = W.reserve(modelo.length); if (r[2]) throw tira(r[1]);
    u8().set(modelo, r[0] >>> 0);
    const s = W.synthesizer_from_reserved(); if (s[2]) throw tira(s[1]);
    const eu = s[0], sb = W.synthesizer_symbols(eu), vz = W.synthesizer_voices(eu);
    return {
      simbolos: lista(sb[0], sb[1]), vozes: lista(vz[0], vz[1]), taxa: W.synthesizer_sample_rate(eu) >>> 0, maximo: W.synthesizer_max_tokens(eu) >>> 0, niveis: W.synthesizer_pitch_values(eu) >>> 0,
      /* ids: os sons; tons: a altura de cada um; voz: índice; vel: 1 é a velocidade da rede */
      diz(ids, tons, voz, vel) {
        const a = poe(ids, u32), na = tam, b = poe(tons, u32), nb = tam, c = poe([], f32), d = poe([], f32);
        const o = W.synthesizer_synthesize(eu, a, na, b, nb, +voz, +vel, 0, 1, 0, c, 0, d, 0); if (o[3]) throw tira(o[2]);
        const som = f32().slice((o[0] >>> 0) / 4, (o[0] >>> 0) / 4 + o[1]); W.__wbindgen_free(o[0], o[1] * 4, 4); return som;
      }
    };
  }
  raiz.motorVoz = motorVoz;
  if (typeof document !== 'undefined') return;
  let m = null;
  raiz.onmessage = async e => {
    const d = e.data;
    try {
      if (d.rede) { m = await motorVoz(d.wasm, d.rede); raiz.postMessage({n: d.n, ok: {simbolos: m.simbolos, vozes: m.vozes, taxa: m.taxa, maximo: m.maximo, niveis: m.niveis}}); }
      else { const a = m.diz(d.ids, d.tons, d.voz, d.vel); raiz.postMessage({n: d.n, ok: a}, [a.buffer]); }
    } catch (x) { raiz.postMessage({n: d.n, erro: String((x && x.message) || x)}); }
  };
})(self);
