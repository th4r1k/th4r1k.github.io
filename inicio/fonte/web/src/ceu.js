// Céu do anoitecer: gradiente pintado, Via Láctea, estrelas de verdade, lua de papel, nuvens e estrelas cadentes
import * as T from 'three';

const EL = [0, 2, 5, 9, 14, 22, 35, 58, 90];
const TEMPOS = [
  // fim de tarde
  [[['#ff8a45', 1.30], ['#ff9d5a', 1.22], ['#ffb27c', 1.08], ['#f9b79d', .95], ['#dba6b6', .82], ['#a294c8', .70], ['#6877bd', .58], ['#3d55a6', .46], ['#2b4394', .40]],
   [['#5a74aa', .62], ['#7180b4', .64], ['#a98fbd', .70], ['#d09cb9', .72], ['#b494c2', .66], ['#7f86c2', .58], ['#5269b4', .50], ['#3850a0', .44], ['#2b4394', .40]]],
  // hora azul
  [[['#f2703a', 1.02], ['#f58a58', .92], ['#e79a80', .78], ['#bd8ea2', .62], ['#8880b3', .50], ['#5b6bb0', .42], ['#3a519c', .34], ['#223a82', .27], ['#1a3074', .23]],
   [['#35508f', .44], ['#3f5a9a', .44], ['#5566a4', .44], ['#6a6fae', .42], ['#5f6cae', .39], ['#475ea6', .35], ['#334c96', .31], ['#223a82', .26], ['#1a3074', .23]]],
  // noite
  [[['#5a7fb0', .52], ['#4d76aa', .47], ['#4169a2', .42], ['#355a94', .37], ['#2c4e88', .33], ['#24447c', .30], ['#1d3a6e', .27], ['#162f60', .235], ['#122855', .21]],
   [['#34578a', .38], ['#315387', .36], ['#2d4d82', .34], ['#29477a', .32], ['#254174', .30], ['#203a6b', .28], ['#1a3462', .255], ['#152d5a', .23], ['#122855', .21]]],
  // amanhecer
  [[['#ffb07a', 1.10], ['#ffc090', 1.06], ['#ffcaa8', 1.0], ['#f4c3bb', .92], ['#d3b3cc', .82], ['#a3a4d2', .70], ['#7690ca', .58], ['#5577ba', .47], ['#4668ae', .42]],
   [['#6d8bb8', .60], ['#7d93bf', .62], ['#a59cc4', .66], ['#c0a4c4', .67], ['#aca0c8', .63], ['#8898ca', .57], ['#6a86c4', .51], ['#5275ba', .45], ['#4668ae', .42]]],
];
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const cor = ([h, k]) => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255) * k);
const PAR = TEMPOS.map(t => t.map(l => l.map(cor)));
const N = 64;

export const GLSL_CEU = `
uniform sampler2D uCeu; uniform vec2 uSol;
vec3 ceu(vec3 d){
  float v = sqrt(asin(clamp(d.y, 0., 1.)) * .63661977) * ${((N - 1) / N).toFixed(6)} + ${(.5 / N).toFixed(6)};
  float w = .5 + .5 * dot(d.xz / max(length(d.xz), 1e-4), uSol); w = w * w * (3. - 2. * w); w = pow(w, 1.25);
  return mix(texture(uCeu, vec2(.75, v)).rgb, texture(uCeu, vec2(.25, v)).rgb, w);
}`;

export const cu = { // uniformes divididos por todo mundo
  uCeu: { value: null }, uSol: { value: new T.Vector2(0, -1) }, uT: { value: 0 }, uNoite: { value: 0 },
  uCeuTom: { value: new T.Color(1, 1, 1) }, uLamp: { value: 1 }, uAmb: { value: new T.Color() }, uFrio: { value: new T.Color() }, uQuente: { value: new T.Color() },
};
const dados = new Float32Array(2 * N * 4), tex = new T.DataTexture(dados, 2, N, T.RGBAFormat, T.FloatType);
{ // meia precisão: filtragem linear garantida em qualquer aparelho
  tex.type = T.HalfFloatType; tex.image.data = new Uint16Array(2 * N * 4); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; cu.uCeu.value = tex;
}
function amostra(t, lado, el) {
  const i = Math.floor(t) % 4, j = (i + 1) % 4, f = t - Math.floor(t); let k = 0; while (k < EL.length - 2 && el > EL[k + 1]) k++;
  const q = Math.min(1, Math.max(0, (el - EL[k]) / (EL[k + 1] - EL[k]))), a = PAR[i][lado], b = PAR[j][lado];
  return [0, 1, 2].map(c => (a[k][c] * (1 - q) + a[k + 1][c] * q) * (1 - f) + (b[k][c] * (1 - q) + b[k + 1][c] * q) * f);
}
const media = t => { let r = [0, 0, 0], p = 0; for (const [e, w] of [[1, .1], [6, .2], [14, .3], [30, .5], [60, .6]]) for (const l of [0, 1]) { const c = amostra(t, l, e); r = r.map((v, i) => v + c[i] * w); p += w } return r.map(v => v / p) };
const BASE = media(.35); // o céu com que a luz das ilhas foi assada
let ult = -9;
export function hora(t) { // t: 0 tarde, 1 hora azul, 2 noite, 3 amanhecer, 4 = 0
  t = ((t % 4) + 4) % 4; const u = t < 2 ? Math.min(1, Math.max(0, (t - .5) / 1.1)) : t < 3 ? Math.max(0, 1 - (t - 2) / .75) : 0; cu.uNoite.value = u;
  if (Math.abs(t - ult) < .002) return; ult = t;
  const c = [0, 1].map(l => Array.from({ length: N }, (_, j) => amostra(t, l, (j / (N - 1)) ** 2 * 90)));
  for (let p = 0; p < 2; p++) for (const l of [0, 1]) c[l] = c[l].map((v, j) => v.map((x, k) => (c[l][Math.max(0, j - 1)][k] + 2 * x + c[l][Math.min(N - 1, j + 1)][k]) / 4));
  for (let j = 0; j < N; j++) for (const l of [0, 1]) for (let k = 0; k < 4; k++) tex.image.data[(j * 2 + l) * 4 + k] = T.DataUtils.toHalfFloat(k < 3 ? c[l][j][k] : 1);
  tex.needsUpdate = true;
  const m = media(t); cu.uCeuTom.value.setRGB(m[0] / BASE[0], m[1] / BASE[1], m[2] / BASE[2]); cu.uAmb.value.setRGB(...m);
  cu.uQuente.value.setRGB(...amostra(t, 0, 5)); cu.uFrio.value.setRGB(...amostra(t, 1, 30)); cu.uLamp.value = 1 + .12 * u;
}

const TRI = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9); return g };
const V_CEU = `precision highp float; in vec3 position; uniform mat4 uInvP; uniform mat4 uInvV; out vec3 vD;
void main(){ vec4 p = uInvP * vec4(position.xy, 1., 1.); vD = mat3(uInvV) * (p.xyz / p.w); gl_Position = vec4(position.xy, 1., 1.); }`;
function domo(frag, uni, ordem, extra = {}) {
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_CEU, fragmentShader: frag, uniforms: { uInvP: { value: new T.Matrix4() }, uInvV: { value: new T.Matrix4() }, ...uni }, depthTest: false, depthWrite: false, ...extra });
  const o = new T.Mesh(TRI(), m); o.frustumCulled = false; o.renderOrder = ordem;
  o.onBeforeRender = (r, s, c) => { m.uniforms.uInvP.value.copy(c.projectionMatrixInverse); m.uniforms.uInvV.value.copy(c.matrixWorld); m.uniformsNeedUpdate = true };
  return o;
}

export const LUA = new T.Vector3(-.40, .52, .80).normalize(); // do lado oposto ao poente, como toda lua cheia que nasce
export const giraCeu = { value: new T.Matrix3() };

export function fazCeu(cena, D) {
  // 1. gradiente, Via Láctea e lua
  const fundo = domo(`precision highp float; in vec3 vD; out vec4 c; ${GLSL_CEU}
uniform sampler2D uVia; uniform mat3 uGira; uniform float uNoite, uCorte; uniform vec3 uLua, uAmb; uniform float uT;
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rd(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); vec3 k = ceu(d);
  float alto = smoothstep(.02, .45, d.y);
  if (uNoite > .01) { // Via Láctea, em coordenadas do céu
    vec3 q = transpose(uGira) * d; vec2 uv = vec2(atan(q.y, q.x) * .15915494 + .5, .5 - asin(clamp(q.z, -1., 1.)) * .31830989);
    vec3 v = textureLod(uVia, uv, 0.).rgb; v *= v; k += v * vec3(.62, .70, .95) * uNoite * alto * .85;
  }
  // lua: disco de papel com manchas recortadas
  float a = acos(clamp(dot(d, uLua), -1., 1.)); 
  if (a < .30) {
    vec3 u = normalize(cross(vec3(0,1,0), uLua)), w = cross(uLua, u); vec2 p = vec2(dot(d, u), dot(d, w)) / .033; float r = length(p);
    float e = fwidth(r); float disco = 1. - smoothstep(1. - e, 1. + e, r);
    float m = rd(p * 1.9 + 7.) * .65 + rd(p * 4.1 + 3.) * .35; float mancha = smoothstep(.50, .56, m); float m2 = smoothstep(.62, .66, m);
    vec3 cl = mix(vec3(1.02, .95, .80), vec3(.80, .75, .68), mancha * .55); cl = mix(cl, vec3(.66, .63, .62), m2 * .5); cl *= 1. - .10 * smoothstep(.75, 1., r);
    float sobe = mix(.80, 1.15, uNoite); k = mix(k, cl * sobe, disco * mix(.86, 1., uNoite)); k += vec3(1., .86, .66) * (exp(-a * 26.) * .16 + max(0., exp(-a * 9.) - .0672) * .050) * (1. - disco) * mix(.55, 1., uNoite);
  }
  if (uCorte < .5) k = mix(k, uAmb * vec3(.030, .085, .135), smoothstep(-.002, -.012, d.y));   // visto através da água, o fundo é escuro
  c = vec4(k, 1.);
}`, { ...cu, uCorte: D.uCorte, uVia: { value: D.via }, uGira: giraCeu, uLua: { value: LUA } }, -100);
  cena.add(fundo);

  // 2. estrelas do catálogo
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(D.estrelas.dir, 3)); g.setAttribute('info', new T.BufferAttribute(D.estrelas.info, 2)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9);
  const me = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...cu, uGira: giraCeu, uPx: D.px }, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `precision highp float; in vec3 position; in vec2 info; uniform mat4 projectionMatrix, viewMatrix; uniform mat3 uGira; uniform float uT, uNoite, uPx; out vec3 vC; out float vA;
void main(){ vec3 d = uGira * position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.); gl_Position = p.xyww; float m = info.x, b = info.y;
  float lim = mix(1.6, 6.4, uNoite); float vis = smoothstep(lim + .6, lim - 1.2, m) * smoothstep(.0, .16, d.y);
  float cint = 1. + .35 * sin(uT * (3. + fract(m * 71.3) * 5.) + m * 91.) * (1. - smoothstep(.05, .7, d.y));
  float I = pow(10., -.4 * (m - 1.4)); float s = clamp(1.15 * pow(I, .30), .75, 3.6); gl_PointSize = s * 2.2 * uPx; vA = vis * cint * clamp(I * 1.6 / (s * s), .10, 1.9);
  vC = mix(mix(vec3(.72, .82, 1.), vec3(1.), smoothstep(-.2, .4, b)), vec3(1., .78, .55), smoothstep(.5, 1.6, b)); if (vis < .002) gl_Position = vec4(9., 9., 9., 1.); }`,
    fragmentShader: `precision highp float; in vec3 vC; in float vA; out vec4 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = exp(-r * r * 4.5) - .011; if (a < 0.) discard; c = vec4(vC * a * vA, 1.); }` });
  const est = new T.Points(g, me); est.frustumCulled = false; est.renderOrder = -90; cena.add(est);

  // 3. nuvens
  const nuv = domo(`precision highp float; in vec3 vD; out vec4 c; ${GLSL_CEU} uniform sampler2D uNuvem; uniform float uT, uNoite; uniform vec3 uQuente, uFrio; uniform float uTemNuvem;
void main(){ vec3 d = normalize(vD); if (uTemNuvem < .5 || d.y < -.004 || d.y > .87) discard; float el = asin(clamp(d.y, 0., 1.)); vec2 uv = vec2(fract(atan(d.x, -d.z) * .15915494 + .5 + uT * .00006), 1. - sqrt(el / 1.0472));
  vec2 dx = dFdx(uv), dy = dFdy(uv); if (abs(dx.x) > .5) dx.x = 0.; if (abs(dy.x) > .5) dy.x = 0.; vec3 n = textureGrad(uNuvem, uv, dx, dy).rgb; float a = n.b; if (a < .004) discard;
  vec3 base = ceu(normalize(vec3(d.x, .10 + d.y * .6, d.z))); vec3 luz = uQuente * vec3(1.25, .92, .80); vec3 k = n.r * n.r * luz * mix(1.5, .28, uNoite) + n.g * mix(uFrio, base, .55) * mix(1.18, 1.05, uNoite);
  float longe = exp(-el * 16.); k = mix(k, ceu(d), longe * .42); c = vec4(k * a, a); }`, { ...cu, uNuvem: { value: D.nuvem || null }, uTemNuvem: { value: D.nuvem ? 1 : 0 } }, -80, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  cena.add(nuv);

  // 4. estrela cadente de vez em quando
  const gc = new T.BufferGeometry(); gc.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); gc.setIndex([0, 1, 2, 0, 2, 3]);
  const mc = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { uA: { value: new T.Vector3(0, 1, 0) }, uB: { value: new T.Vector3(1, 0, 0) }, uF: { value: 2 }, uNoite: cu.uNoite }, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: `precision highp float; in vec3 position; uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uA, uB; uniform float uF; out vec2 vU; void main(){ vec3 d0 = normalize(mix(uA, uB, max(0., uF - .32))), d1 = normalize(mix(uA, uB, uF)); vec3 d = normalize(mix(d0, d1, position.x)); vec3 l = normalize(cross(d0, d1)); d += l * position.y * .0016 * (.2 + position.x); vU = position.xy; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `precision highp float; in vec2 vU; uniform float uF, uNoite; out vec4 c; void main(){ float a = pow(vU.x, 2.4) * (1. - vU.y * vU.y) * sin(3.14159 * clamp(uF, 0., 1.)); c = vec4(vec3(1.3, 1.35, 1.5) * a * (.35 + .9 * uNoite), 1.); }` });
  const cad = new T.Mesh(gc, mc); cad.frustumCulled = false; cad.renderOrder = -85; cad.visible = false; cena.add(cad); let prox = 9, ini = 0;
  return {
    nuvem(t) { nuv.material.uniforms.uNuvem.value = t; nuv.material.uniforms.uTemNuvem.value = 1 },
    passo(t, cam) {
      if (!cad.visible && t > prox) { const az = Math.atan2(cam.x, cam.z) + (Math.random() - .5) * .9, e = .35 + Math.random() * .4, s = Math.random() < .5 ? -1 : 1; mc.uniforms.uA.value.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)); const a2 = az + s * (.25 + Math.random() * .3), e2 = e - .16 - Math.random() * .12; mc.uniforms.uB.value.set(Math.sin(a2) * Math.cos(e2), Math.sin(e2), Math.cos(a2) * Math.cos(e2)); ini = t; cad.visible = true }
      if (cad.visible) { const f = (t - ini) / .95; mc.uniforms.uF.value = f; if (f > 1.02) { cad.visible = false; prox = t + 7 + Math.random() * 16 } }
    }
  };
}

// Céu visto do centro do Brasil neste exato momento (tempo sideral)
export function apontaCeu(ms = Date.now()) {
  const dias = ms / 864e5 - 10957.5, tsg = (280.46061837 + 360.98564736629 * dias) % 360, lst = (tsg - 47.9) * Math.PI / 180, lat = -15.8 * Math.PI / 180, sl = Math.sin(lat), cl = Math.cos(lat), s = Math.sin(lst), c = Math.cos(lst);
  // colunas: para onde vão os eixos equatoriais. O Sol se põe em -z, então -z é oeste, x é norte e z é leste
  const f = (x, y, z) => { const h1 = c * x + s * y, h2 = -s * x + c * y; const leste = h2, norte = -sl * h1 + cl * z, alto = cl * h1 + sl * z; return [norte, alto, leste] };
  const a = f(1, 0, 0), b = f(0, 1, 0), d = f(0, 0, 1); giraCeu.value.set(a[0], b[0], d[0], a[1], b[1], d[1], a[2], b[2], d[2]);
}
