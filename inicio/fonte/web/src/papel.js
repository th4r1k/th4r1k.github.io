// Papel: material único das ilhas (luz assada + céu do momento + facho do farol + grão), carregador e peças vivas
import * as T from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { cu, GLSL_CEU } from './ceu.js';

export const comum = { ...cu, uFeixe: { value: new T.Vector4(1, 0, 0, 0) }, uFarol: { value: new T.Vector3() }, uCam: { value: new T.Vector3() }, uCorte: { value: 0 }, uGrao: { value: null }, uNevoa: { value: .00115 } };

// ------------------------------------------------------------ grão: fibras de papel desenhadas na hora, repetível
export function fazGrao(n = 512) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 260; i++) { const a = r() * n, b = r() * n, q = 20 + r() * 70, k = r() < .5; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, q); g.addColorStop(0, k ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.045)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.fillRect(a + dx - q, b + dy - q, 2 * q, 2 * q) } }
  x.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const a = r() * n, b = r() * n, t = r() * 6.283, L = 5 + r() * 22, cu_ = (r() - .5) * 14, k = r() < .52; x.strokeStyle = k ? `rgba(255,255,255,${.05 + r() * .13})` : `rgba(0,0,0,${.04 + r() * .11})`; x.lineWidth = .6 + r() * 1.1; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { if (a + dx < -40 || a + dx > n + 40 || b + dy < -40 || b + dy > n + 40) continue; x.beginPath(); x.moveTo(a + dx, b + dy); x.quadraticCurveTo(a + dx + Math.cos(t) * L * .5 - Math.sin(t) * cu_, b + dy + Math.sin(t) * L * .5 + Math.cos(t) * cu_, a + dx + Math.cos(t) * L, b + dy + Math.sin(t) * L); x.stroke() } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; comum.uGrao.value = t;
}

const VS = `precision highp float; precision highp int;
in vec4 a; in vec4 b;
#ifdef MAPA
in vec2 d; out vec2 vU;
#else
in vec4 d0; in vec4 d1; out vec3 vS; out vec3 vL;
#endif
#ifdef BANDO
in vec4 iPos; in vec4 iVel;
#endif
#ifdef INST
in vec4 iPos;
#endif
uniform mat4 projectionMatrix, viewMatrix, modelMatrix; uniform vec3 uCentro, uCam; uniform float uEsc, uT, uNasce; uniform sampler2D uPal;
#ifdef PARTES
uniform sampler2D uPartes;
#endif
out vec3 vCor, vN, vNl, vW, vP; flat out float vTipo, vBri;
vec3 li(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
void main(){
  vec3 p = a.xyz * uEsc + uCentro, n = normalize(b.xyz * 2. - 1.); int id = int(b.w * 255. + .5); vec4 q = texelFetch(uPal, ivec2(id, 0), 0); vCor = li(q.rgb); vTipo = floor(q.a * 255. + .5); vBri = texelFetch(uPal, ivec2(id, 1), 0).r * 8.; vP = p; vNl = n;
#ifdef PARTES
  int k = int(a.w * 32767. + .5); mat4 M = mat4(texelFetch(uPartes, ivec2(0, k), 0), texelFetch(uPartes, ivec2(1, k), 0), texelFetch(uPartes, ivec2(2, k), 0), texelFetch(uPartes, ivec2(3, k), 0)); p = (M * vec4(p, 1.)).xyz; n = mat3(M) * n;
#elif !defined(MAPA) && !defined(BANDO)
  if (a.w > 0.) { float f = smoothstep(1.2, 9., p.y); p.xz += vec2(sin(uT * 1.1 + p.x * .45 + p.z * .3), cos(uT * .9 + p.z * .5)) * .10 * f + vec2(sin(uT * 2.7 + p.x * 2.1 + p.y), sin(uT * 2.3 + p.z * 2.4)) * .022 * (.3 + f); }
#endif
#ifdef BANDO
  { float bat = iVel.w; float x = abs(p.x); float an = bat * smoothstep(.10, .16, x); float s = sign(p.x); p = vec3(s * (x * cos(an)), p.y + x * sin(an), p.z); vec3 fr = normalize(iVel.xyz); vec3 la = normalize(cross(fr, vec3(0., 1., 0.))); vec3 ci = cross(la, fr); mat3 B = mat3(la, ci, -fr); p = B * p * iPos.w * smoothstep(7., 17., distance(iPos.xyz, uCam)) + iPos.xyz; n = B * n; }
#endif
#ifdef INST
  { float co = cos(iPos.w + .15 * sin(uT * .3 + iPos.x)), si = sin(iPos.w + .15 * sin(uT * .3 + iPos.x)); float ba = .07 * sin(uT * 1.3 + iPos.x * .7 + iPos.z); p.xy = mat2(cos(ba), sin(ba), -sin(ba), cos(ba)) * p.xy; p.xz = mat2(co, -si, si, co) * p.xz; n.xz = mat2(co, -si, si, co) * n.xz; p += iPos.xyz; p.y += .09 * sin(uT * .87 + iPos.x * .4 + iPos.z * .2) + .05 * sin(uT * 1.31 - iPos.z * .5); }
#elif !defined(BANDO) && !defined(AR_LIVRE)
  { float t = clamp(uNasce * 1.15, 0., 1.); float e = t >= 1. ? 1. : 1. - pow(2., -8.5 * t) * cos(t * 9.5) * (1. - t); p.y = p.y * e - (1. - min(e, 1.)) * 2.2; }   // abre como livro de dobraduras
#endif
#ifdef MAPA
  vU = d;
#else
  vS = d0.rgb; vL = d1.rgb;
#endif
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FS = `precision highp float; ${GLSL_CEU}
#ifdef MAPA
in vec2 vU; uniform sampler2D uL, uS;
#else
in vec3 vS, vL;
#endif
in vec3 vCor, vN, vNl, vW, vP; flat in float vTipo, vBri; out vec4 c;
uniform vec3 uCam, uCeuTom, uFarol, uAmb, uQuente, uFrio; uniform vec4 uFeixe; uniform vec2 uFat; uniform float uLamp, uCorte, uT, uNevoa, uNoite; uniform sampler2D uGrao;
float h1(float n){ return fract(sin(n * 91.345) * 47453.5453); }
void main(){
  if (uCorte > .5 && vW.y < -.03) discard;
  vec3 V = vW - uCam; float dist = length(V); V /= dist; vec3 k; vec3 N = normalize(vN);
  if (vTipo > 2.5 && vTipo < 3.5) k = vCor * vBri * (1. + .035 * sin(uT * 3.1 + vP.x * 2.3) * sin(uT * 4.7 + vP.z * 1.9));
  else {
    vec3 nl = abs(vNl); vec2 g = nl.y > .62 ? vP.xz : (nl.x > nl.z ? vP.zy : vP.xy); vec3 alb = vCor;
    float gr = texture(uGrao, g * .235).r * .6 + texture(uGrao, g * .071 + .37).r * .4; alb *= .80 + .40 * gr;
    if (vTipo > .5 && vTipo < 1.5) { vec2 q = abs(fract(g / .5 - .5) - .5) / fwidth(g / .5), q5 = abs(fract(g / 2.5 - .5) - .5) / fwidth(g / 2.5); float l = 1. - min(min(q.x, q.y), 1.), l5 = 1. - min(min(q5.x, q5.y) * .62, 1.); float f = clamp(1.6 - dist * .010, .0, 1.); alb = mix(alb, alb * .74, max(l * .42, l5 * .75) * f); }
    else if (vTipo > 3.5 && vTipo < 4.5) { // página impressa
      vec2 t = vec2(nl.x > nl.z ? vP.z : vP.x, vP.y) / vec2(.034, .098); float li = floor(t.y), fr = fract(t.y); float pal = h1(floor(t.x * .19 + h1(li) * 9.) + li * 7.1); float ci = floor(t.x), r1 = h1(ci * 1.7 + li * 3.1); float l = step(mix(.30, .16, step(.84, r1)), fr) * step(fr, mix(.56, .74, step(.55, r1) * step(r1, .84))) * step(.20, fract(t.x)) * step(.17, fract(t.x * .19 + h1(li) * 9.)) * step(.10, pal); float f = 1. - smoothstep(.22, .70, max(fwidth(t.y), .55 * fwidth(t.x))); alb *= 1. - mix(.17, .62 * l, f); }
    else if (vTipo > 5.5 && vTipo < 6.5) { float y = vP.y * 15.; float f = 1. - smoothstep(.3, 1., fwidth(y)); float l = h1(floor(y)); alb *= mix(.86, .70 + .34 * l - .16 * smoothstep(.82, 1., fract(y)), f); }
#ifdef MAPA
    vec3 L = texture(uL, vU).rgb, S = texture(uS, vU).rgb;
#else
    vec3 L = clamp(vL, 0., 1.), S = clamp(vS, 0., 1.);
#endif
    L *= L * uFat.x; S *= S * uFat.y;
#ifdef AR_LIVRE
    // peças que navegam: só a oclusão foi assada; o céu entra pela normal
    S = S * 1.5 * (mix(uFrio, uAmb, .5 - .3 * N.y) + uQuente * max(0., dot(N, vec3(0., .15, -1.))) * .55 + uFrio * max(0., N.y) * .30 + .03); vec3 E = S + L * uLamp;
#else
    vec3 E = S * uCeuTom + L * uLamp;
#endif
    vec3 df = vW - uFarol; float r = length(df.xz); vec2 dh = df.xz / max(r, .01); float af = abs(dot(dh, uFeixe.xy)); float vt = (df.y / max(r, 1.) + .05) / .13; E += uFeixe.w * vec3(1., .85, .60) * smoothstep(.9950, 1., af) * exp(-vt * vt - r * .0035) * (.10 + 1.25 * max(0., -dot(N.xz, dh)));
    k = alb * E;
  }
  float nev = 1. - exp(-max(0., dist - 85.) * uNevoa); k = mix(k, ceu(normalize(vec3(V.x, .035, V.z))) * .90, nev);
  c = vec4(k, 1.);
}`;

export function material(defs, uni) {
  return new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, defines: defs, uniforms: { ...comum, ...uni }, side: T.FrontSide });
}

// o mesmo número de versão do app.js vai em cada arquivo, para nunca misturar versões guardadas pelo navegador
export const VERSAO = (() => { try { return new URL(import.meta.url).search } catch { return '' } })();
// o que o farol precisa já vem sendo baixado desde o topo da página (window.cedo), junto com este código
export const pega = url => { const k = url.replace('mundo/../', '').replace(/^\/?inicio\//, ''), p = window.cedo?.[k]; if (!p) return fetch(url + VERSAO); delete window.cedo[k]; return p.catch(() => fetch(url + VERSAO)) };
export async function baixa(url) {
  const r = await pega(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function abre(nome, base) {
  await MeshoptDecoder.ready; const ab = await baixa(`${base}${nome}.bin`), n = new DataView(ab).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), o0 = 4 + n;
  const vb = ([o, l], n, s) => { const t = new Uint8Array(n * s); MeshoptDecoder.decodeVertexBuffer(t, n, s, new Uint8Array(ab, o0 + o, l)); return t };
  h.grupos = h.grupos.map(g => { const a = vb(g.a, g.nv, 8), b = vb(g.b, g.nv, 4), d = vb(g.d, g.nv, g.dl), it = new Uint8Array(g.nt * 12); MeshoptDecoder.decodeIndexBuffer(it, g.nt * 3, 4, new Uint8Array(ab, o0 + g.i[0], g.i[1])); return { nome: g.g, nv: g.nv, nt: g.nt, nt1: g.nt1, a: new Int16Array(a.buffer), b, d: g.dl === 4 ? new Uint16Array(d.buffer) : d, i: new Uint32Array(it.buffer) } });
  if (h.raso) h.raso = { n: h.raso[2], dados: new Uint8Array(ab, o0 + h.raso[0], h.raso[2] ** 2).slice() };
  const pal = new Uint8Array(256 * 2 * 4); h.paleta.forEach((p, i) => { pal.set([p[0], p[1], p[2], p[3]], i * 4); pal[(256 + i) * 4] = p[4] });
  h.texPal = new T.DataTexture(pal, 256, 2, T.RGBAFormat, T.UnsignedByteType); h.texPal.needsUpdate = true; return h;
}
export function geometria(g, uv) {
  const q = new T.BufferGeometry(); q.setAttribute('a', new T.BufferAttribute(g.a, 4, true)); q.setAttribute('b', new T.BufferAttribute(g.b, 4, true));
  if (uv) q.setAttribute('d', new T.BufferAttribute(g.d, 2, true)); else { const ib = new T.InterleavedBuffer(g.d, 8); q.setAttribute('d0', new T.InterleavedBufferAttribute(ib, 4, 0, true)); q.setAttribute('d1', new T.InterleavedBufferAttribute(ib, 4, 4, true)) }
  q.setIndex(new T.BufferAttribute(g.nv < 65536 ? new Uint16Array(g.i) : g.i, 1)); q.boundingSphere = new T.Sphere(new T.Vector3(), 1e6); return q;
}
export async function imagem(url, anis = 4) {
  const r = await pega(url); if (!r.ok) throw new Error(url + ' ' + r.status); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const t = new T.Texture(b); t.flipY = false; t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true; t.onUpdate = () => { b.close?.(); t.onUpdate = null }; return t;
}

// ------------------------------------------------------------ peças rígidas que se mexem (uma chamada de desenho por ilha)
const _a = new T.Matrix4(), _b = new T.Matrix4(), _q = new T.Quaternion(), _v = new T.Vector3(), EIXO = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
export const B = ([x, y, z]) => new T.Vector3(x, z, -y); // do sistema da oficina para o da página
export class Partes {
  constructor(lista) { this.n = lista.length; this.dados = new Float32Array(this.n * 16); this.tex = new T.DataTexture(this.dados, 4, this.n, T.RGBAFormat, T.FloatType); this.tex.needsUpdate = true; this.id = {}; this.info = {}; const I = new T.Matrix4(); lista.forEach((p, i) => { this.id[p.nome] = i; this.info[p.nome] = { ...p, pivo: B(p.pivo) }; I.toArray(this.dados, i * 16) }) }
  poe(nome, m) { const i = this.id[nome]; if (i !== undefined) m.toArray(this.dados, i * 16) }
  /** gira em torno do pivô e desloca */
  gira(nome, eixo, ang, desl, esc) { const p = this.info[nome]; if (!p) return; const e = typeof eixo === 'string' ? EIXO[eixo] : eixo; _q.setFromAxisAngle(e, ang); this.quat(nome, _q, desl, esc) }
  quat(nome, q, desl, esc = 1) { const p = this.info[nome]; if (!p) return; _v.copy(p.pivo); if (desl) _v.add(desl); _a.makeRotationFromQuaternion(q); if (esc !== 1) _a.scale(esc.x ? esc : { x: esc, y: esc, z: esc }); _a.setPosition(_v); _b.makeTranslation(-p.pivo.x, -p.pivo.y, -p.pivo.z); _a.multiply(_b); this.poe(nome, _a) }
  manda() { this.tex.needsUpdate = true }
}
