'use strict';
/* raio.js — peças em três dimensões vistas como num raio X azul: cada superfície soma um pouco de branco, e soma mais onde está de perfil.
   Raio(host, {rotulo, gira, toque(id|null), alvo}) ; pecas: {id, pos Int16Array ou Float32Array ×3, idx Uint16Array, cor, f: força, solido, some} */
const VS_ = 'attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform mat4 P;uniform float inc;varying vec3 N;varying vec3 Q;void main(){vec4 q=M*vec4(p+n*inc,1.);Q=q.xyz;N=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;gl_Position=P*q;}';
const FS_ = `precision highp float;varying vec3 N;varying vec3 Q;uniform vec3 cor;uniform vec3 papel;uniform float f;uniform float so;uniform float ex;uniform vec2 zz;uniform float al;
void main(){vec3 n=normalize(N);vec3 v=normalize(-Q);float d=dot(n,v);if(d<0.){n=-n;d=-d;}float r=pow(1.-d,ex);float z=clamp((-Q.z-zz.x)/(zz.y-zz.x),0.,1.);
if(so>.5){float l=dot(n,normalize(vec3(-.45,.7,.75)))*.5+.5;vec3 k=mix(papel*.9,cor,.18+.82*l*l);k=mix(k,vec3(1.),r*.45);k=mix(k,papel,z*.32);gl_FragColor=vec4(k*al,al);}
else gl_FragColor=vec4(cor*f*(.035+r)*mix(1.25,.5,z),0.);}`;
const mat4 = {
  persp: (fov, a, n, f) => { const t = 1 / Math.tan(fov / 2), q = 1 / (n - f); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * q, -1, 0, 0, 2 * f * n * q, 0]); },
  vista: (gy, gx, dist, alvo, dx, dy) => { const c = Math.cos(gy), s = Math.sin(gy), C = Math.cos(gx), S = Math.sin(gx), r = [c, S * s, -C * s, 0, 0, C, S, 0, s, -S * c, C * c, 0, 0, 0, 0, 1], t = i => r[i] * -alvo[0] + r[i + 4] * -alvo[1] + r[i + 8] * -alvo[2]; r[12] = t(0) + dx; r[13] = t(1) + dy; r[14] = t(2) - dist; return new Float32Array(r); }
};
/* normais suaves a partir dos triângulos */
function normaisDe(pos, idx) { const n = new Float32Array(pos.length); for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } } for (let i = 0; i < n.length; i += 3) { const m = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= m; n[i + 1] /= m; n[i + 2] /= m; } return n; }
class Raio {
  constructor(host, o = {}) {
    this.host = host; this.o = o; const cv = this.cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.rotulo || 'Modelo em três dimensões'); cv.style.touchAction = 'none'; host.prepend(cv);
    const g = this.g = cv.getContext('webgl', {antialias: true, alpha: false, preserveDrawingBuffer: !!o.guarda}); if (!g) throw new Error('sem WebGL');
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, pr = this.pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS_)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS_)); g.bindAttribLocation(pr, 0, 'p'); g.bindAttribLocation(pr, 1, 'n'); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr) || 'shader'); g.useProgram(pr);
    this.u = {}; for (const k of ['M', 'P', 'cor', 'papel', 'f', 'so', 'ex', 'zz', 'al', 'inc']) this.u[k] = g.getUniformLocation(pr, k); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1);
    this.pecas = []; this.papel = rgbDe(PAL.papel).map(v => v / 255); this.cam = {gy: o.gy || 0, gx: o.gx || 0, d: o.d || 100, a: (o.alvo || [0, 0, 0]).slice(), dx: 0, dy: 0}; this.meta = null; this.raio = o.raio || 30; this.gira = !calmo && o.gira !== false; this.vivo = true; this.pede = 0; this.vis = true; this.ant = 0;
    this.ro = new ResizeObserver(() => this.mede()); this.ro.observe(host); this.io = new IntersectionObserver(e => { this.vis = e[e.length - 1].isIntersecting; this.sujo(); }); this.io.observe(host); this.ac = new AbortController(); this.dedos(); this.mede();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.morto = true; }, {signal: this.ac.signal}); cv.addEventListener('webglcontextrestored', () => { if (o.perdeu) o.perdeu(); }, {signal: this.ac.signal});
  }
  poe(l) { const g = this.g, buf = (t, d) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; }; for (const x of l) { x.nor = x.nor || normaisDe(x.pos, x.idx); const n8 = new Int8Array(x.nor.length); for (let i = 0; i < n8.length; i++) n8[i] = Math.round(x.nor[i] * 127); x.vp = buf(g.ARRAY_BUFFER, x.pos); x.vn = buf(g.ARRAY_BUFFER, n8); x.vi = buf(g.ELEMENT_ARRAY_BUFFER, x.idx); x.tp = x.pos instanceof Float32Array ? g.FLOAT : g.SHORT; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < x.pos.length; i++) { const k = i % 3; if (x.pos[i] < a[k]) a[k] = x.pos[i]; if (x.pos[i] > b[k]) b[k] = x.pos[i]; } x.ce = a.map((v, i) => (v + b[i]) / 2); x.ra = Math.hypot(...a.map((v, i) => (b[i] - v) / 2)); this.pecas.push(x); } this.sujo(); }
  tira(f) { const g = this.g; this.pecas = this.pecas.filter(x => { if (!f(x)) return true; [x.vp, x.vn, x.vi].forEach(b => g.deleteBuffer(b)); return false; }); }
  mede() { const r = this.host.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!r.width) return; this.W = r.width; this.H = r.height; this.cv.width = r.width * k; this.cv.height = r.height * k; this.pinta(); }
  sujo() { if (!this.pede && this.vivo) this.pede = requestAnimationFrame(t => this.quadro(t)); }
  quadro(t) {
    this.pede = 0; if (!this.vivo || !this.vis || document.hidden) { this.ant = 0; return; } const dt = this.ant ? Math.min(.05, (t - this.ant) / 1000) : .016; this.ant = t; let segue = false;
    if (this.gira && !this.mao) { if (this.o.balanca) { this.tb = (this.tb || 0) + dt; this.cam.gy = (this.o.gy || 0) + Math.sin(this.tb * .45) * this.o.balanca; } else this.cam.gy += dt * .2; segue = true; }
    if (this.meta) { const m = this.meta, k = 1 - Math.exp(-dt * 6), c = this.cam; let f = 0; for (const q of ['d', 'dx', 'dy', 'gx', 'gy']) if (m[q] !== undefined) { c[q] += (m[q] - c[q]) * k; f += Math.abs(m[q] - c[q]) / (q === 'd' ? m.d : q[0] === 'g' ? 1 : this.raio); } if (m.a) for (let i = 0; i < 3; i++) { c.a[i] += (m.a[i] - c.a[i]) * k; f += Math.abs(m.a[i] - c.a[i]) / this.raio; } if (f < .002) this.meta = null; else segue = true; }
    if (this.o.anima && this.o.anima(dt)) segue = true;
    this.pinta(); if (segue) this.sujo(); else this.ant = 0;
  }
  pinta() {
    const g = this.g, u = this.u, c = this.cam; if (!this.W || !this.vivo || this.morto) return; g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(...this.papel, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const asp = this.W / this.H, fov = .62; this.P = mat4.persp(fov, asp, c.d * .02, c.d * 4 + this.raio * 4); this.M = mat4.vista(c.gy, c.gx, c.d, c.a, c.dx, c.dy); g.uniformMatrix4fv(u.P, false, this.P); g.uniformMatrix4fv(u.M, false, this.M); g.uniform3fv(u.papel, this.papel); g.uniform2f(u.zz, Math.max(.01, c.d - this.raio), c.d + this.raio);
    const vai_ = (x, so, f, ex, cr) => { g.bindBuffer(g.ARRAY_BUFFER, x.vp); g.vertexAttribPointer(0, 3, x.tp, false, 0, 0); g.bindBuffer(g.ARRAY_BUFFER, x.vn); g.vertexAttribPointer(1, 3, g.BYTE, true, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, x.vi); const q = rgbDe(cr || x.cor || BRANCO_); g.uniform3f(u.cor, q[0] / 255, q[1] / 255, q[2] / 255); g.uniform1f(u.so, so); g.uniform1f(u.f, f); g.uniform1f(u.ex, ex); g.uniform1f(u.al, 1); g.uniform1f(u.inc, x.inc || 0); g.drawElements(g.TRIANGLES, x.idx.length, g.UNSIGNED_SHORT, 0); };
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); for (const x of this.pecas) if (x.solido && !x.some) vai_(x, 1, 1, 2.2);
    g.depthMask(false); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (const x of this.pecas) if (!x.solido && !x.some && x.f !== 0) vai_(x, 0, x.f == null ? .5 : x.f, x.ex || 2.4); g.depthMask(true); g.disable(g.BLEND);
  }
  /* raio do toque contra os triângulos das peças à vista; devolve a mais próxima */
  acha(px, py, pode = x => !x.surdo) {
    const M = this.M, P = this.P; if (!M) return null; const nx_ = (px / this.W * 2 - 1) / P[0], ny = (1 - py / this.H * 2) / P[5], dv = [nx_, ny, -1], inv = v => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[4] * v[0] + M[5] * v[1] + M[6] * v[2], M[8] * v[0] + M[9] * v[1] + M[10] * v[2]], O = inv([-M[12], -M[13], -M[14]]), D = inv(dv), dl = Math.hypot(...D); D.forEach((v, i) => D[i] = v / dl); let mel = null;
    const toca = (x, folga) => { const p = x.pos, id = x.idx, L = [x.ce[0] - O[0], x.ce[1] - O[1], x.ce[2] - O[2]], tc = L[0] * D[0] + L[1] * D[1] + L[2] * D[2], d2 = L[0] ** 2 + L[1] ** 2 + L[2] ** 2 - tc * tc; if (d2 > (x.ra + folga) ** 2) return; if (folga) { let m = 1e9, tt = 0; for (let i = 0; i < p.length; i += 3) { const a = p[i] - O[0], b = p[i + 1] - O[1], c = p[i + 2] - O[2], t = a * D[0] + b * D[1] + c * D[2], e = a * a + b * b + c * c - t * t; if (e < m) { m = e; tt = t; } } if (m < folga * folga && (!mel || tt < mel.t)) mel = {x, t: tt}; return; }
      for (let i = 0; i < id.length; i += 3) { const a = id[i] * 3, b = id[i + 1] * 3, c = id[i + 2] * 3, e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2], hx = D[1] * e2z - D[2] * e2y, hy = D[2] * e2x - D[0] * e2z, hz = D[0] * e2y - D[1] * e2x, k = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(k) < 1e-9) continue; const f = 1 / k, sx = O[0] - p[a], sy = O[1] - p[a + 1], sz = O[2] - p[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (D[0] * qx + D[1] * qy + D[2] * qz); if (v < 0 || u + v > 1) continue; const t = f * (e2x * qx + e2y * qy + e2z * qz); if (t > 0 && (!mel || t < mel.t)) mel = {x, t}; } };
    const L = this.pecas.filter(x => !x.some && pode(x)); L.forEach(x => toca(x, 0)); if (!mel) { const fol = this.cam.d * .62 / this.H * 16; L.forEach(x => toca(x, fol)); } return mel && mel.x;
  }
  dedos() {
    const cv = this.cv, s = {signal: this.ac.signal}, D = new Map(); let ini = null, andou = 0; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { D.set(e.pointerId, pos(e)); try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (D.size === 1) andou = 0; this.mao = true; this.meta = null; ini = performance.now(); }, s);
    cv.addEventListener('pointermove', e => {
      const a = D.get(e.pointerId); if (!a) return; const b = pos(e), c = this.cam, dx = b[0] - a[0], dy = b[1] - a[1], esc_ = c.d * .64 / this.H;
      if (D.size === 1) { andou += Math.hypot(dx, dy); if (andou > 5) { this.gira = false; c.gy += dx * .0085; c.gx = lim(c.gx + dy * .0085, -1.45, 1.45); } }
      else { const o = [...D].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); andou = 99; this.gira = false; if (d0 > 8) c.d = lim(c.d * d0 / d1, this.raio * .12, this.raio * 7); c.dx += dx / 2 * esc_; c.dy -= dy / 2 * esc_; }
      D.set(e.pointerId, b); this.sujo();
    }, s);
    const fim = e => { if (!D.has(e.pointerId)) return; const p = pos(e); D.delete(e.pointerId); if (!D.size) { this.mao = false; if (e.type === 'pointerup' && andou <= 5 && this.o.toque) { this.gira = false; const x = this.acha(...p); this.o.toque(x ? x.id : null, x); } } this.sujo(); }; cv.addEventListener('pointerup', fim, s); cv.addEventListener('pointercancel', fim, s);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.gira = false; this.meta = null; this.cam.d = lim(this.cam.d * Math.exp(e.deltaY * .0012), this.raio * .12, this.raio * 7); this.sujo(); }, {passive: false, signal: this.ac.signal});
  }
  /* aproxima a câmera de uma ou mais peças */
  foca(l, folga = 2.6, extra = {}) { if (!l.length) return; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const x of l) for (let i = 0; i < x.pos.length; i++) { const k = i % 3; if (x.pos[i] < a[k]) a[k] = x.pos[i]; if (x.pos[i] > b[k]) b[k] = x.pos[i]; } const r = Math.hypot(...a.map((v, i) => (b[i] - v) / 2)), as = Math.min(1, this.W / this.H); this.meta = {a: a.map((v, i) => (v + b[i]) / 2), d: Math.max(r * folga / as, this.raio * .35), dx: 0, dy: 0, ...extra}; if (calmo) { Object.assign(this.cam, this.meta); this.cam.a = this.meta.a.slice(); this.meta = null; } this.sujo(); }
  fim() { this.vivo = false; cancelAnimationFrame(this.pede); this.ro.disconnect(); this.io.disconnect(); this.ac.abort(); const e = this.g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); this.cv.remove(); }
}
