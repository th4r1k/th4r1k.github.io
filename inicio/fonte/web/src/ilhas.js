// Ilhas no mundo: posição conforme a tela, carga em etapas, luz fina ao chegar perto, vida própria
import * as T from 'three';
import { abre, geometria, material, imagem, Partes, B, comum } from './papel.js';
import { VIDA } from './vida.js';
import { ILHAS } from './dados.js';
import { cu } from './ceu.js';
import ANC from './ancoras.json';

export const RASO = { x: -110, z: -498, w: 220, h: 554, W: 1024, H: 2048 };
// em inglês, o farol tem os títulos dos livros em inglês
const arq = id => id === 'farol' && document.documentElement.lang === 'en' ? 'farol_en' : id;
export class Ilhas {
  constructor(cena, base) {
    this.cena = cena; this.base = base; this.dadosRaso = new Uint8Array(RASO.W * RASO.H); this.raso = new T.DataTexture(this.dadosRaso, RASO.W, RASO.H, T.RedFormat, T.UnsignedByteType); this.raso.minFilter = this.raso.magFilter = T.LinearFilter; this.raso.needsUpdate = true; this.rasoM = new T.Vector4(RASO.x, RASO.z, 1 / RASO.w, 1 / RASO.h);
    this.l = ILHAS.map(d => ({ ...d, g: new T.Group(), malhas: [], pronta: false, nasce: { value: 0 }, giro: (ANC[d.id]?.giro || 0) * Math.PI / 180, perto: 0, desde: 0 })); this.por = Object.fromEntries(this.l.map(i => [i.id, i])); this.l.forEach(i => { i.g.visible = false; cena.add(i.g) }); this.abre_ = 1;
  }
  /** abre o canal em telas largas */
  posiciona(larg) { this.abre_ = larg; for (const i of this.l) { i.px = i.x * larg; i.pz = i.z; i.g.position.set(i.px, 0, i.pz); i.g.rotation.y = i.giro; i.g.updateMatrixWorld(true); this.ancora(i) } this.refazRaso() }
  ancora(i) { const m = i.g.matrixWorld, w = p => B(p).applyMatrix4(m); i.cais = ANC[i.id] ? w(ANC[i.id].cais) : null; if (!i.meta) return; i.rot = i.meta.anc.rotulo ? w(i.meta.anc.rotulo) : new T.Vector3(i.px, 38, i.pz); if (i.id === 'farol') { const l = w(i.meta.anc.lente); comum.uFarol.value.copy(l); i.rot.set(l.x, l.y + 9, l.z) } }
  refazRaso() {
    const D = this.dadosRaso; D.fill(0); const ex = RASO.w / RASO.W, ez = RASO.h / RASO.H;
    for (const i of this.l) { if (!i.meta) continue; const c = Math.cos(i.giro), s = Math.sin(i.giro), R = 29, x0 = Math.max(0, Math.floor((i.px - R - RASO.x) / ex)), x1 = Math.min(RASO.W - 1, Math.ceil((i.px + R - RASO.x) / ex)), z0 = Math.max(0, Math.floor((i.pz - R - RASO.z) / ez)), z1 = Math.min(RASO.H - 1, Math.ceil((i.pz + R - RASO.z) / ez)), q = i.meta.raso, n = q ? q.n : 0;
      for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) { const wx = RASO.x + (a + .5) * ex - i.px, wz = RASO.z + (b + .5) * ez - i.pz, lx = wx * c - wz * s, lz = wx * s + wz * c; let v;
        if (q) { const u = (lx + 30) / 60 * (n - 1), w = (-lz + 30) / 60 * (n - 1); if (u < 0 || w < 0 || u >= n - 1 || w >= n - 1) continue; const ui = u | 0, wi = w | 0, fu = u - ui, fw = w - wi, o = wi * n + ui; v = (q.dados[o] * (1 - fu) + q.dados[o + 1] * fu) * (1 - fw) + (q.dados[o + n] * (1 - fu) + q.dados[o + n + 1] * fu) * fw }
        else { const h = (1 - Math.hypot(lx / 12.8, lz / 11.2)) * 6.2; v = Math.max(0, Math.min(255, (h + 4) / 5 * 255)) }
        const o = b * RASO.W + a; if (v > D[o]) D[o] = v } }
    this.raso.needsUpdate = true;
  }
  async carrega(id) {
    const i = this.por[id]; if (i.vindo) return i.vindo; return i.vindo = (async () => {
      const [m, L, S] = await Promise.all([abre(arq(id), this.base), imagem(`${this.base}${arq(id)}-lp.webp`), imagem(`${this.base}${arq(id)}-sp.webp`)]); i.meta = m; i.giro = m.giro * Math.PI / 180; i.uL = { value: L }; i.uS = { value: S };
      const uni = { uPal: { value: m.texPal }, uCentro: { value: new T.Vector3(...m.centro) }, uEsc: { value: m.escala }, uFat: { value: new T.Vector2(m.fL, m.fS) }, uNasce: i.nasce, uL: i.uL, uS: i.uS };
      if (m.partes.length) { i.partes = new Partes(m.partes); uni.uPartes = { value: i.partes.tex }; i.anima = VIDA[id]?.(i.partes, m) }
      for (const g of m.grupos) { const geo = geometria(g, g.nome === 'mapa'); geo.boundingSphere = new T.Sphere(new T.Vector3(...m.centro), m.escala * 1.25); const o = new T.Mesh(geo, material(g.nome === 'mapa' ? { MAPA: 1 } : g.nome === 'vivo' ? { PARTES: 1 } : {}, uni)); o.userData = { nt: g.nt * 3, nt1: g.nt1 * 3 }; o.matrixAutoUpdate = true; i.malhas.push(o); i.g.add(o) }
      i.pronta = true; i.g.visible = true; i.desde = cu.uT.value; this.posiciona(this.abre_); if (i.anima) { i.anima(cu.uT.value, 0); i.partes.manda() } return i;
    })();
  }
  async afina(i) { // troca pelos mapas de luz em resolução cheia
    if (i.fina || !i.pronta) return; i.fina = 1; try { const [L, S] = await Promise.all([imagem(`${this.base}${arq(i.id)}-l.webp`, 8), imagem(`${this.base}${arq(i.id)}-s.webp`, 8)]); i.ant = [i.uL.value, i.uS.value]; i.uL.value = L; i.uS.value = S; i.fina = 2 } catch { i.fina = 0 }
  }
  engrossa(i) { if (i.fina !== 2) return; const [a, b] = [i.uL.value, i.uS.value]; i.uL.value = i.ant[0]; i.uS.value = i.ant[1]; a.dispose(); b.dispose(); i.fina = 0 }
  detalhe(cam, reflexo) { for (const i of this.l) { if (!i.pronta) continue; const d = Math.hypot(cam.position.x - i.px, cam.position.z - i.pz), longe = reflexo || d > 150; for (const o of i.malhas) o.geometry.setDrawRange(0, longe ? o.userData.nt1 : o.userData.nt) } }
  passo(t, dt, cam, memoria) {
    const o = []; for (const i of this.l) { if (!i.pronta) continue; i.nasce.value = Math.min(1.2, i.nasce.value + dt * .55); i.d = Math.hypot(cam.position.x - i.px, cam.position.z - i.pz); o.push(i); if (i.anima && i.d < 230) { if (i.d > 118) i.rel = undefined; else if (i.rel === undefined) i.rel = t; i.anima(t, i.rel === undefined ? 0 : t - i.rel); i.partes.manda() } }
    o.sort((a, b) => a.d - b.d); o.forEach((i, k) => { if (k < memoria && i.d < 105) this.afina(i); else if (i.d > 190 || k > memoria + 1) this.engrossa(i) });
  }
}
