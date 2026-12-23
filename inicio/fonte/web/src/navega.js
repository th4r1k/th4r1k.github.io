// Barquinho, rastro, bichos e objetos que boiam
import * as T from 'three';
import { abre, geometria, material, comum } from './papel.js';
import { altura } from './mar.js';
import { cu } from './ceu.js';
const { sin, cos, PI, max, min, hypot, atan2, abs } = Math, G = PI / 180, lim = (x, a, b) => max(a, min(b, x)), volta = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a };

function recorta(m, nome) { // separa uma peça do pacote comum
  const g = m.grupos[0], k = m.partes.findIndex(p => p.nome === nome), p = m.partes[k].pivo, mp = new Map(), ix = [], nt1 = []; for (let t = 0; t < g.nt; t++) if (g.a[g.i[t * 3] * 4 + 3] === k) for (let c = 0; c < 3; c++) { const v = g.i[t * 3 + c]; let n = mp.get(v); if (n === undefined) { n = mp.size; mp.set(v, n) } ix.push(n) }
  const nv = mp.size, a = new Int16Array(nv * 4), b = new Uint8Array(nv * 4), d = new Uint8Array(nv * 8); mp.forEach((n, v) => { a.set(g.a.subarray(v * 4, v * 4 + 3), n * 4); b.set(g.b.subarray(v * 4, v * 4 + 4), n * 4); d.set(g.d.subarray(v * 8, v * 8 + 8), n * 8) });
  return { geo: geometria({ a, b, d, i: new Uint32Array(ix), nv }, false), cen: new T.Vector3(m.centro[0] - p[0], m.centro[1] - p[2], m.centro[2] + p[1]) };
}

export class Navega {
  constructor(cena, ilhas, mar) { this.cena = cena; this.ilhas = ilhas; this.mar = mar; this.b = { x: 3.2, z: 88, r: -.95, v: 0, gira: 0, alvo: null, incl: 0 }; this.teclas = { f: 0, l: 0 }; this.aoChegar = null }
  async carrega(base) {
    const m = await abre('comum', base); this.m = m; const mk = (nome, defs = {}) => { const { geo, cen } = recorta(m, nome); const o = new T.Mesh(geo, material({ AR_LIVRE: 1, ...defs }, { uPal: { value: m.texPal }, uCentro: { value: cen }, uEsc: { value: m.escala }, uFat: { value: new T.Vector2(m.fL * 1.7, 1) }, uNasce: { value: 2 } })); o.frustumCulled = false; this.cena.add(o); return o };
    this.barco = mk('barco'); this.baleia = mk('baleia'); this.baleia.visible = false;
    const inst = (nome, pos) => { const o = mk(nome, { INST: 1 }), g = new T.InstancedBufferGeometry(); g.index = o.geometry.index; for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]); const d = new Float32Array(pos.length * 4); pos.forEach((p, i) => d.set(p, i * 4)); g.setAttribute('iPos', new T.InstancedBufferAttribute(d, 4)); g.instanceCount = pos.length; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6); o.geometry = g; return o }; this.inst = inst;
    // bando de pássaros
    const n = this.nb = 46, o = mk('tsuru', { BANDO: 1 }), g = new T.InstancedBufferGeometry(); g.index = o.geometry.index; for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]); this.bp = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.bv = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.bp.setUsage(T.DynamicDrawUsage); this.bv.setUsage(T.DynamicDrawUsage); g.setAttribute('iPos', this.bp); g.setAttribute('iVel', this.bv); g.instanceCount = n; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6); o.geometry = g; o.material.side = T.DoubleSide; this.bando = o; this.bi = Array.from({ length: n }, (_, i) => ({ f: (i * .6180339) % 1, h: (i * .7548776) % 1, r: (i * .5698402) % 1, g: Math.floor(i / 12) }));
    this.rastroFaz(); return this;
  }
  rota() { // lanternas que boiam marcam o caminho; boias marcam o canal
    const I = this.ilhas, P = [new T.Vector3(3, 0, 92), new T.Vector3(20, 0, 34), new T.Vector3(21, 0, -4)]; for (const i of I.l) if (i.id !== 'farol') { const c = Math.cos(i.az * G), s = Math.sin(i.az * G); P.push(new T.Vector3(i.px + s * 25, 0, i.pz + c * 25)) }
    const cv = new T.CatmullRomCurve3(P, false, 'centripetal'), n = 58, L = []; for (let k = 0; k < n; k++) { const p = cv.getPointAt((k + .5) / n), t = cv.getTangentAt((k + .5) / n), l = (k % 2 ? 1 : -1) * (2.6 + 1.3 * sin(k * 2.7)); const x = p.x - t.z * l, z = p.z + t.x * l; if (I.l.every(i => hypot(x - i.px, z - i.pz) > (i.id === 'farol' ? 17 : 19.5) && (!i.cais || hypot(x - i.cais.x, z - i.cais.z) > 7))) L.push([x, 0, z, k * 1.9]) }
    if (this.lan) for (const o of [this.lan, this.bv1, this.bv2, this.gar]) { this.cena.remove(o); o.geometry.dispose(); o.material.dispose() } this.lan = this.inst('lanterna', L); this.bv1 = this.inst('boiav', [[-8, 0, 62, 0], [-24 * I.abre_ * .6, 0, -46, 1], [-20, 0, -290, 2]]); this.bv2 = this.inst('boiaa', [[9, 0, 62, 0], [26 * I.abre_ * .7, 0, -62, 1], [14, 0, -296, 2]]); this.gar = this.inst('garrafa', [[-15.5, 0, 9.5, .6], [4.5, 0, 21.5, 2.4]]);
  }
  rastroFaz() {
    const n = this.nr = 72, g = new T.BufferGeometry(); this.rp = new Float32Array(n * 2 * 3); this.ra = new Float32Array(n * 2 * 3); g.setAttribute('position', new T.BufferAttribute(this.rp, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('info', new T.BufferAttribute(this.ra, 3).setUsage(T.DynamicDrawUsage)); const ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
    this.rastro = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uT: cu.uT, uNoite: cu.uNoite, uAmb: cu.uAmb, uGrao: comum.uGrao },
      vertexShader: `precision highp float; in vec3 position, info; uniform mat4 projectionMatrix, viewMatrix; out vec3 vI; out vec2 vP; void main(){ vI = info; vP = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); gl_Position.z -= .0004 * gl_Position.w; }`,
      fragmentShader: `precision highp float; in vec3 vI; in vec2 vP; uniform float uT, uNoite; uniform vec3 uAmb; uniform sampler2D uGrao; out vec4 c; void main(){
  float v = clamp(vI.x, -1., 1.), id = clamp(vI.y, 0., 30.), f = clamp(vI.z, 0., 1.); float n = texture(uGrao, vP * .115).r, n2 = texture(uGrao, vP * .47 + vec2(uT * .013, -uT * .009)).r, n3 = texture(uGrao, vP * 1.7 - uT * .02).r;
  float x = abs(v) + (n - .5) * .55 + (n2 - .5) * .22; float br = smoothstep(.16, .0, abs(x - .82)) * smoothstep(.40, .60, n2 + .05); float mi = smoothstep(.62, .05, abs(v) + (n2 - .5) * .9) * exp(-id * 1.9) * smoothstep(.42, .62, n2); float pts_ = smoothstep(.62, .74, n3) * smoothstep(1., .5, abs(v));
  float vida = f * smoothstep(0., .18, id) * exp(-id * .36) * smoothstep(9., 5., id); float esp = (br * .50 + mi * .55 * smoothstep(.42, .60, n2)) * vida; float bio = (br * .42 + mi * .6 * (.35 + .9 * n3) + pts_ * smoothstep(.50, .66, n) * 1.3 * exp(-id * .25)) * vida;
  vec3 k = uAmb * 1.35 * esp * mix(.75, .22, uNoite) + mix(vec3(.05, .60, 1.), vec3(.35, .95, 1.), n3) * bio * (.16 + 1.15 * uNoite); c = vec4(k, esp * mix(.75, .22, uNoite)); }` })); this.rastro.frustumCulled = false; this.rastro.renderOrder = 12; this.cena.add(this.rastro); this.hist = [];
  }
  vaiPara(x, z, r, chegou) { this.b.alvo = { x, z, r }; this.aoChegar = chegou || null }
  para() { this.b.alvo = null; this.aoChegar = null }
  passo(t, dt) {
    const b = this.b, F = this.teclas; let empuxo = 0, giro = 0;
    if (F.f || F.l) { this.para(); empuxo = F.f * (F.f > 0 ? 11 : 4); giro = F.l * 1.25; b.v += (empuxo - b.v) * min(1, dt * 1.1) }
    else if (b.alvo) {
      let ax = b.alvo.x, az = b.alvo.z; const D = hypot(ax - b.x, az - b.z);
      // contorna a ilha que estiver no caminho
      let q = null; for (const i of this.ilhas.l) { const R = i.r + 3.4; if (hypot(ax - i.px, az - i.pz) < R - .5) continue; const dx = ax - b.x, dz = az - b.z, L2 = dx * dx + dz * dz || 1, u = lim(((i.px - b.x) * dx + (i.pz - b.z) * dz) / L2, 0, 1), cx = b.x + dx * u - i.px, cz = b.z + dz * u - i.pz, d = hypot(cx, cz); if (d < R && u > .01 && (!q || u < q.u)) q = { u, i, R, cx, cz, d, dx, dz } }
      if (q) { let nx = q.cx, nz = q.cz; if (q.d < .5) { nx = -q.dz; nz = q.dx } const n = hypot(nx, nz) || 1; ax = q.i.px + nx / n * (q.R + 2.2); az = q.i.pz + nz / n * (q.R + 2.2) }
      const rd = atan2(ax - b.x, -(az - b.z)), e = volta(rd - b.r), vm = lim(D * .62, .9, 15.5 + min(11, max(0, D - 110) * .1)) * (abs(e) > 1.3 ? .30 : 1 - .42 * min(1, abs(e))); giro = lim(e * 2.1, -1.55, 1.55); b.v += (vm - b.v) * min(1, dt * (vm > b.v ? .85 : 2.2));
      if (D < 1.4) { const c = this.aoChegar, r = b.alvo.r; b.atraca = r; this.para(); c && c() }
    } else { b.v *= Math.exp(-dt * .95); if (b.atraca !== undefined) { const e = volta(b.atraca - b.r); giro = lim(e * 1.1, -.7, .7); if (abs(e) < .02) b.atraca = undefined } }
    if (F.f || F.l || b.alvo) b.atraca = undefined;
    b.gira += (giro - b.gira) * min(1, dt * 3.2); b.r = volta(b.r + b.gira * dt); b.x += sin(b.r) * b.v * dt; b.z -= cos(b.r) * b.v * dt;
    for (const i of this.ilhas.l) { const dx = b.x - i.px, dz = b.z - i.pz, d = hypot(dx, dz), R = i.r + .6; if (d < R) { b.x = i.px + dx / d * R; b.z = i.pz + dz / d * R; b.v *= .9 } } b.x = lim(b.x, -260, 260); b.z = lim(b.z, -470, 260);
    // balanço
    const o = this.barco, f = 1.5, h0 = altura(b.x, b.z, t), hf = altura(b.x + sin(b.r) * f, b.z - cos(b.r) * f, t), ht = altura(b.x - sin(b.r) * f, b.z + cos(b.r) * f, t), hd = altura(b.x + cos(b.r) * .8, b.z + sin(b.r) * .8, t), he = altura(b.x - cos(b.r) * .8, b.z - sin(b.r) * .8, t); b.incl += (lim(-b.gira * b.v * .030, -.26, .26) - b.incl) * min(1, dt * 3);
    o.position.set(b.x, h0 + .02 + .05 * min(1, b.v / 12), b.z); o.rotation.order = 'YXZ'; o.rotation.set(atan2(hf - ht, 2 * f) + .035 * min(1, b.v / 12) + .02 * sin(t * 1.7), -b.r, b.incl + atan2(hd - he, 1.6) * .8 + .03 * sin(t * 1.25)); this.mar.u.uBarco.value.set(b.x, b.z, min(1, b.v / 9), 0);
    // rastro
    const H = this.hist, ul = H[0]; if (!ul || hypot(b.x - ul.x, b.z - ul.z) > .55) { H.unshift({ x: b.x - sin(b.r) * 1.7, z: b.z + cos(b.r) * 1.7, nx: cos(b.r), nz: sin(b.r), t, v: min(1, b.v / 8) }); if (H.length > this.nr) H.length = this.nr }
    for (let i = 0; i < this.nr; i++) { const p = H[min(i, H.length - 1)], id = t - p.t, w = .34 + 1.15 * Math.pow(id, .82) * (.35 + .65 * p.v); for (let s = 0; s < 2; s++) { const j = (i * 2 + s) * 3, l = s ? 1 : -1; let x = p.x + p.nx * w * l, z = p.z + p.nz * w * l; if (i === 0) { x = b.x - sin(b.r) * 1.2 + cos(b.r) * .3 * l; z = b.z + cos(b.r) * 1.2 + sin(b.r) * .3 * l } this.rp[j] = x; this.rp[j + 1] = altura(x, z, t) * .9 + .05; this.rp[j + 2] = z; this.ra[j] = l; this.ra[j + 1] = i === 0 ? 0 : id; this.ra[j + 2] = i >= H.length - 1 ? 0 : p.v } } this.rastro.geometry.attributes.position.needsUpdate = true; this.rastro.geometry.attributes.info.needsUpdate = true;
    this.passaros(t); this.baleiaPasso(t, dt);
  }
  passaros(t) { // laços largos em volta do farol e do canal, em grupos
    const P = this.bp.array, V = this.bv.array, C = [[0, 26, 0, 24, 19], [0, 23, -70, 46, 60], [0, 19, -170, 44, 74], [-6, 24, -290, 36, 46]], pos = (b, s) => { const c = C[b.g % 4], a = s * 2 * PI + (b.g % 2 ? 0 : PI), l = 1 + .16 * sin(a * 2 + b.g); return [c[0] + sin(a) * c[3] * l + (b.h - .5) * 9, c[1] + 5.5 * sin(a * 1.5 + b.g * 2) + (b.r - .5) * 6 + .5 * sin(t * .8 + b.f * 20), c[2] + cos(a * (b.g % 2 ? 1 : 1)) * c[4] * l + (b.f - .5) * 9] };
    for (let i = 0; i < this.nb; i++) { const b = this.bi[i], per = 34 + b.g * 9, s = t / per + b.f * .19, p = pos(b, s), q = pos(b, s + .004), dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], pl = .5 + .5 * sin(t * .43 + b.h * 9 + b.g); P[i * 4] = p[0]; P[i * 4 + 1] = p[1]; P[i * 4 + 2] = p[2]; P[i * 4 + 3] = .92 + .3 * b.r; V[i * 4] = dx; V[i * 4 + 1] = dy; V[i * 4 + 2] = dz; V[i * 4 + 3] = -.18 + .62 * sin(t * (6.2 + b.h * 1.4) + b.f * 40) * (pl > .42 ? 1 : .16) }
    this.bp.needsUpdate = this.bv.needsUpdate = true }
  baleiaPasso(t, dt) { // sobe, respira e mergulha, sempre um pouco à frente e ao lado
    const w = this.bw ||= { ini: 24, em: false }, o = this.baleia; if (!w.em && t > w.ini) { const b = this.b, l = Math.random() < .5 ? 1 : -1; for (let k = 0; k < 14; k++) { const d = 34 + Math.random() * 26, a = b.r + l * (.35 + Math.random() * .75), x = b.x + sin(a) * d, z = b.z - cos(a) * d, r = b.r + (Math.random() - .5) * 1.2 + (l > 0 ? -.5 : .5); let ok = true; for (let s = 0; s <= 4; s++) for (const i of this.ilhas.l) if (hypot(x + sin(r) * s * 13 - i.px, z - cos(r) * s * 13 - i.pz) < i.r + 15) ok = false; if (ok) { Object.assign(w, { em: true, x, z, r, t0: t, jato: 0, soprou: 0 }); o.visible = true; break } } if (!w.em) w.ini = t + 6 }
    if (!w.em) return; const u = t - w.t0, dur = 17, s = u * 3.1, x = w.x + sin(w.r) * s, z = w.z - cos(w.r) * s, f = u / dur, arco = sin(PI * lim(f * 1.12, 0, 1)), y = -4.6 + 4.75 * Math.pow(max(0, arco), .7) + .22 * sin(u * 1.1), inc = .30 * cos(PI * lim(f * 1.12, 0, 1)); const me = f > .74 ? (f - .74) / .26 : 0; o.position.set(x, y - me * me * 3.2, z); o.rotation.order = 'YXZ'; o.rotation.set(inc - me * .55, -w.r, .06 * sin(u * .7)); if (u > 4.2 && !w.soprou) { w.soprou = 1; this.aoSoprar?.(x + sin(w.r) * 6, y + 1.7, z - cos(w.r) * 6) } if (u > w.jato * 1.3 && u < dur - 1) { w.jato += 1; if (w.jato > 2 && y > -2.6) this.mar.gota(x, z, .75) } if (f >= 1) { w.em = false; o.visible = false; w.ini = t + 38 + Math.random() * 30 } }
}
