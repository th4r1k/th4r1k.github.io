// comprime os blocos crus com meshoptimizer e gzip. uso: node empacota.mjs nome...
import fs from 'fs'; import zlib from 'zlib'; import { MeshoptEncoder as E } from 'meshoptimizer';
await E.ready; const S = new URL('../saida/', import.meta.url).pathname;
for (const nome of process.argv.slice(2)) {
  const m = JSON.parse(fs.readFileSync(S + 'cru/' + nome + '.json')), bin = fs.readFileSync(S + 'cru/' + nome + '.bin'), out = []; let off = 0;
  const poe = b => { const r = [off, b.length]; out.push(Buffer.from(b)); off += b.length; const f = (4 - off % 4) % 4; if (f) { out.push(Buffer.alloc(f)); off += f } return r };
  for (const g of m.grupos) {
    const pega = (k, T) => new T(bin.buffer.slice(bin.byteOffset + g[k][0], bin.byteOffset + g[k][0] + g[k][1])); const I = pega('i', Uint32Array), dl = g.g === 'mapa' ? 4 : 8;
    const partes = [[0, g.nt1 * 3], [g.nt1 * 3, g.nt * 3]], remapa = new Uint32Array(g.nv).fill(0xffffffff), novo = new Uint32Array(I.length); let prox = 0;
    for (const [a, b] of partes) {
      if (b <= a) continue; const s = I.slice(a, b), usados = new Map(), loc = new Uint32Array(s.length), volta = [];
      for (let i = 0; i < s.length; i++) { let k = usados.get(s[i]); if (k === undefined) { k = volta.length; usados.set(s[i], k); volta.push(s[i]) } loc[i] = k }
      const [rm, un] = E.reorderMesh(loc, true, true); for (let i = 0; i < loc.length; i++) novo[a + i] = loc[i] + prox;
      volta.forEach((v, i) => { if (rm[i] !== 0xffffffff) { if (remapa[v] !== 0xffffffff) throw Error('vertice em duas partes'); remapa[v] = rm[i] + prox } }); prox += un;
    }
    const reord = (src, st) => { const u = new Uint8Array(src.buffer), r = new Uint8Array(prox * st); for (let v = 0; v < g.nv; v++) if (remapa[v] !== 0xffffffff) r.set(u.subarray(v * st, v * st + st), remapa[v] * st); return r };
    const q = { g: g.g, nv: prox, nt: g.nt, nt1: g.nt1, dl }; q.a = poe(E.encodeVertexBuffer(reord(pega('a', Uint8Array), 8), prox, 8)); q.b = poe(E.encodeVertexBuffer(reord(pega('b', Uint8Array), 4), prox, 4)); q.d = poe(E.encodeVertexBuffer(reord(pega('d', Uint8Array), dl), prox, dl));
    q.i = poe(E.encodeIndexBuffer(new Uint8Array(novo.buffer), novo.length, 4)); Object.keys(g).forEach(k => delete g[k]); Object.assign(g, q);
  }
  if (m.raso) { const [o, n] = m.raso; m.raso = [...poe(bin.subarray(o, o + n * n)), n] }
  const h = Buffer.from(JSON.stringify(m)), pad = (4 - (h.length + 4) % 4) % 4, cab = Buffer.alloc(4 + h.length + pad, 32); cab.writeUInt32LE(h.length + pad, 0); h.copy(cab, 4);
  const z = zlib.gzipSync(Buffer.concat([cab, ...out]), { level: 9 }); fs.writeFileSync(S + 'site/' + nome + '.bin', z); console.log(nome, 'final', (z.length / 1024).toFixed(0), 'KB', m.grupos.map(g => `${g.g}:${g.nv}v ${g.nt}t`).join(' '));
}
