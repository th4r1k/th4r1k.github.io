// Mar: ondas de um espectro de verdade (FFT), reflexo plano, raso transparente, espuma na praia e brilho das algas (ardentia)
import * as T from 'three';
import { cu, GLSL_CEU } from './ceu.js';

// ------------------------------------------------------------ ondulação grande, igual aqui e no shader
export const ONDAS = [[.93, .37, .19, .10, .62], [-.45, .89, .27, .07, .87], [.62, -.78, .38, .045, 1.05], [-.87, -.49, .55, .030, 1.31], [.12, .99, .11, .11, .43]]; // dir x, dir z, k, amplitude, ω
export function altura(x, z, t) { let h = 0; for (const [a, b, k, A, w] of ONDAS) h += A * Math.sin(k * (a * x + b * z) - w * t); return h }
const GLSL_ONDA = `vec3 onda(vec2 p, float t){ vec3 r = vec3(0.); ${ONDAS.map(([a, b, k, A, w]) => `{ float f = ${k.toFixed(4)} * dot(p, vec2(${a.toFixed(4)}, ${b.toFixed(4)})) - ${w.toFixed(4)} * t; r += vec3(${(A * k * a).toFixed(5)} * cos(f), ${A.toFixed(4)} * sin(f), ${(A * k * b).toFixed(5)} * cos(f)); }`).join(' ')} return r; }`;

// ------------------------------------------------------------ inclinações das ondas miúdas em textura 3D que se repete no espaço e no tempo
export function texturaOndas(half, N = 128, M = 32) {
  const L = 22, per = 11, g = 9.81, re = new Float32Array(N * N), im = new Float32Array(N * N), w0 = new Int16Array(N * N); let sem = 7; const al = () => ((sem = (sem * 16807) % 2147483647) - 1) / 2147483646, ga = () => Math.sqrt(-2 * Math.log(al() + 1e-9)) * Math.cos(6.28318 * al());
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const kx = (i < N / 2 ? i : i - N) * 2 * Math.PI / L, kz = (j < N / 2 ? j : j - N) * 2 * Math.PI / L, k = Math.hypot(kx, kz), q = j * N + i; if (k < .2 || k > 14) continue;
    const c = (kx * .83 + kz * .56) / k, dir = .22 + .78 * Math.max(0, c) ** 2, kp = .95; const P = Math.exp(-1.1 * (kp / k) ** 2) / k ** 4 * dir * Math.exp(-((k / 11) ** 2)), a = Math.sqrt(P); re[q] = a * ga(); im[q] = a * ga(); w0[q] = Math.round(Math.sqrt(g * k) * per / (2 * Math.PI));
  }
  const cs = new Float32Array(N / 2), sn = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N) }
  const rev = new Uint16Array(N), lb = Math.log2(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < lb; b++) r |= ((i >> b) & 1) << (lb - 1 - b); rev[i] = r }
  const lr = new Float32Array(N), li = new Float32Array(N);
  const fft1 = (R, I, o, s) => { for (let i = 0; i < N; i++) { lr[rev[i]] = R[o + i * s]; li[rev[i]] = I[o + i * s] } for (let m = 1; m < N; m <<= 1) { const d = N / (2 * m); for (let k = 0; k < N; k += 2 * m) for (let j = 0; j < m; j++) { const c = cs[j * d], z = sn[j * d], a = k + j, b = a + m, tr = lr[b] * c - li[b] * z, ti = lr[b] * z + li[b] * c; lr[b] = lr[a] - tr; li[b] = li[a] - ti; lr[a] += tr; li[a] += ti } } for (let i = 0; i < N; i++) { R[o + i * s] = lr[i]; I[o + i * s] = li[i] } };
  const R = new Float32Array(N * N), I = new Float32Array(N * N), out = half ? new Uint16Array(N * N * M * 4) : new Uint8Array(N * N * M * 4), H1 = T.DataUtils.toHalfFloat(1), hf = T.DataUtils.toHalfFloat; let esc = 0;
  for (let f = 0; f < M; f++) {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const q = j * N + i, i2 = (N - i) % N, j2 = (N - j) % N, q2 = j2 * N + i2, kx = (i < N / 2 ? i : i - N) * 2 * Math.PI / L, kz = (j < N / 2 ? j : j - N) * 2 * Math.PI / L, a = 2 * Math.PI * w0[q] * f / M, b = 2 * Math.PI * w0[q2] * f / M;
      // h(k,t) = h0 e^{-iwt} + conj(h0(-k)) e^{iwt}
      const hr = re[q] * Math.cos(a) + im[q] * Math.sin(a) + re[q2] * Math.cos(b) + im[q2] * Math.sin(b), hi = im[q] * Math.cos(a) - re[q] * Math.sin(a) - (im[q2] * Math.cos(b) - re[q2] * Math.sin(b));
      // sx + i sz, com s = i k h
      R[q] = -kx * hi - kz * hr; I[q] = kx * hr - kz * hi;
    }
    for (let j = 0; j < N; j++) fft1(R, I, j * N, 1); for (let i = 0; i < N; i++) fft1(R, I, i, N);
    if (!f) { let s = 0; for (let q = 0; q < N * N; q++) s += R[q] * R[q] + I[q] * I[q]; esc = 1 / (3.2 * Math.sqrt(s / (2 * N * N))) }
    for (let q = 0; q < N * N; q++) { const o = (f * N * N + q) * 4, u = Math.max(-1, Math.min(1, R[q] * esc)), v = Math.max(-1, Math.min(1, I[q] * esc)); if (half) { out[o] = hf(u); out[o + 1] = hf(v); out[o + 3] = H1 } else { out[o] = (u * .5 + .5) * 255; out[o + 1] = (v * .5 + .5) * 255; out[o + 3] = 255 } }
  }
  const t = new T.Data3DTexture(out, N, N, M); t.format = T.RGBAFormat; t.type = half ? T.HalfFloatType : T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

export function fazMar(cena, D) {
  // malha polar em volta da câmera: fina perto, enorme longe
  const RA = 120, AN = 144, pos = new Float32Array((RA * AN + 1) * 3), ind = []; for (let r = 0; r < RA; r++) for (let a = 0; a < AN; a++) { const q = 1.1 * (Math.exp((r + 1) * .0718) - 1) * 1.0, t = a / AN * 2 * Math.PI, o = (1 + r * AN + a) * 3; pos[o] = Math.cos(t) * q; pos[o + 2] = Math.sin(t) * q }
  for (let a = 0; a < AN; a++) ind.push(0, 1 + (a + 1) % AN, 1 + a); for (let r = 0; r < RA - 1; r++) for (let a = 0; a < AN; a++) { const b = (a + 1) % AN, i = 1 + r * AN, j = i + AN; ind.push(i + a, i + b, j + a, i + b, j + b, j + a) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ind);
  const u = { ...cu, uEsp: { value: null }, uEspM: { value: new T.Matrix4() }, uOnda: { value: texturaOndas(D.half) }, uOE: { value: new T.Vector2(D.half ? 1 : 2, D.half ? 0 : -1) }, uCam: { value: new T.Vector3() }, uRaso: { value: D.raso }, uRasoM: { value: D.rasoM }, uGotas: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0)) }, uBarco: { value: new T.Vector4(0, 0, 0, 0) }, uFov: { value: .8 }, uFeixe: D.uFeixe, uFarol: D.uFarol, uQual: { value: 1 } };
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, transparent: true, depthWrite: true, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `precision highp float; in vec3 position; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; uniform float uT; uniform vec3 uCam; out vec3 vW; out vec2 vS; ${GLSL_ONDA}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); float d = length(w.xz - uCam.xz); float f = exp(-d * .009); vec3 o = onda(w.xz, uT); w.y += o.y * f; vS = o.xz; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; precision highp sampler3D; in vec3 vW; in vec2 vS; out vec4 c; ${GLSL_CEU}
uniform sampler2D uEsp, uRaso; uniform sampler3D uOnda; uniform vec2 uOE; uniform mat4 uEspM; uniform vec3 uCam, uAmb, uQuente, uFrio; uniform vec4 uRasoM, uGotas[8], uBarco; uniform float uT, uNoite, uFov, uQual; uniform vec4 uFeixe; uniform vec3 uFarol;
void main(){
  vec3 V = uCam - vW; float dist = length(V); V /= dist; vec2 p = vW.xz; float f1 = exp(-dist * .0035), f2 = exp(-dist * .020);
  vec2 w1 = texture(uOnda, vec3(p * .0455, uT * .0909)).xy * uOE.x + uOE.y; vec2 w2 = texture(uOnda, vec3(mat2(.8, .6, -.6, .8) * p * .171 + .3, uT * .167)).xy * uOE.x + uOE.y; vec2 w3 = texture(uOnda, vec3(mat2(.6, -.8, .8, .6) * p * .0093, uT * .021)).xy * uOE.x + uOE.y;
  float calma = .62 + .55 * smoothstep(-.35, .55, w3.x + w3.y * .5);                    // manchas de vento
  vec2 s = (w1 * .135 * mix(.72, 1., f1) + w2 * .075 * f2) * calma + w3 * .030 + vS * exp(-dist * .009);
  float brilho = 0.;
  for (int i = 0; i < 8; i++) { float dt = uT - uGotas[i].z; if (dt > 0. && dt < 5.) { vec2 q = p - uGotas[i].xy; float r = length(q), R = dt * 2.6, e = exp(-abs(r - R) * 1.5) * exp(-dt * .9) * uGotas[i].w * smoothstep(0., .25, dt); s += q / max(r, .1) * cos((r - R) * 5.2) * e * .34; brilho += e * (.55 + .45 * cos((r - R) * 5.2)); } }
  vec3 N = normalize(vec3(-s.x, 1., -s.y));
  // reflexo: cada onda inclina o raio; perto do horizonte o borrão é vertical, como na água de verdade
  vec4 q = uEspM * vec4(vW.x, 0., vW.z, 1.); vec2 uv = q.xy / q.w; vec2 dv = normalize(V.xz + 1e-5); float el = asin(clamp(V.y, .0005, 1.)); float a = -dot(s, dv), lado = dot(s, vec2(-dv.y, dv.x));
  float e = max(2. * a, -el * .85), sl = lado * (V.y * 1.6 + .10); vec3 R = vec3(0.); float abre = .010 + .030 * (1. - f1); 
  if (uQual > .5) { R += texture(uEsp, uv + vec2(sl, -max(e * .45, -el * .85) / uFov)).rgb * .24; R += texture(uEsp, uv + vec2(sl, -(e + abre * .15) / uFov)).rgb * .32; R += texture(uEsp, uv + vec2(sl * 1.3, -(max(e * 1.5, -el * .85) + abre * .7) / uFov)).rgb * .26; R += texture(uEsp, uv + vec2(sl * .6, -(max(e * .8, -el * .85) + abre * 1.7) / uFov)).rgb * .18; }
  else { R += texture(uEsp, uv + vec2(sl, -max(e * .7, -el * .85) / uFov)).rgb * .55; R += texture(uEsp, uv + vec2(sl * 1.2, -(e + abre) / uFov)).rgb * .45; }
  float co = max(dot(N, V), 0.); float F = .02 + .98 * pow(1. - co, 5.); F = min(F, mix(.90, .74, 1. - f1));
  // corpo da água e raso
  vec2 ru = (p - uRasoM.xy) * uRasoM.zw; float h = (ru.x > 0. && ru.y > 0. && ru.x < 1. && ru.y < 1.) ? texture(uRaso, ru).r * 5. - 4. : -4.; float d = max(-h, 0.);
  vec3 fundo = uAmb * vec3(.022, .062, .115) + uFrio * vec3(.004, .010, .018); float rs = 1. - smoothstep(.2, 3.4, d); vec3 corpo = mix(fundo, uAmb * vec3(.060, .34, .38), rs * .62);
  float tr = exp(-d * 1.05) * (1. - smoothstep(2.4, 3.7, d)); vec3 k = R * F + corpo * (1. - F) * (1. - tr); float alfa = 1. - (1. - F) * tr;
  // luz que atravessa a crista das ondinhas perto da câmera
  k += uAmb * vec3(.02, .11, .13) * max(0., a) * 1.6 * f2 * (1. - F);
  // espuma: três linhas finas que chegam à praia
  float ds = d * 1.61; if (ds < 7. && h < .25) { float n = w1.x * .5 + w2.y * .5; float li = 0.; float l0 = .34 + .16 * sin(uT * .7 + p.x * .15 + n * 2.); li += smoothstep(.17, .05, abs(ds - l0 + n * .22)); for (int i = 0; i < 2; i++) { float f = fract(uT * .055 + float(i) * .5); float l = mix(5.6, .5, f); li += smoothstep(.13, .03, abs(ds - l + n * .8)) * sin(f * 3.14159) * .62 * smoothstep(-.35, .25, n + .3 * sin(p.x * .9 + p.y * 1.1)); }
    li = min(li, 1.) * step(.02, d + .05); vec3 esp = (uAmb * 1.15 + uQuente * .10) * .92; k = mix(k, esp, li * .62); alfa = mix(alfa, 1., li * .62); brilho += li * uNoite * .16; }
  // ardentia: onde a água é mexida, algas acendem em azul
  vec2 pb = p - uBarco.xy; float rb = length(pb); brilho += exp(-rb * rb * .10) * uBarco.z * (.10 + .75 * max(0., a * 6.)); vec2 g2 = texture(uOnda, vec3(p * .61, uT * .19)).xy * uOE.x + uOE.y; float gr = min(1., dot(g2, g2)); k += vec3(.05, .62, .95) * brilho * (.25 + 1.5 * uNoite) * (.45 + 1.4 * gr);
  k += vec3(1., .58, .26) * .055 / (1. + rb * rb * .22);                                    // lanterna do barco
  vec2 df = p - uFarol.xz; float af = abs(dot(normalize(df), uFeixe.xy)); k += uFeixe.w * vec3(1., .86, .62) * .030 * smoothstep(.990, 1., af) * exp(-length(df) * .008) * (.25 + 6. * max(0., a));
  vec3 hz = ceu(normalize(vec3(-V.x, .012, -V.z))); float nev = 1. - exp(-max(0., dist - 40.) * .00125); k = mix(k, hz * .82, nev * .55 * alfa);
  c = vec4(k, alfa);
}` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 10; cena.add(o); let ig = 0;
  // câmera espelhada
  const vc = new T.PerspectiveCamera(), dir = new T.Vector3(), alvo = new T.Vector3(), bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  return {
    malha: o, u,
    gota(x, z, f = 1) { u.uGotas.value[ig].set(x, z, cu.uT.value, f); ig = (ig + 1) % 8 },
    espelho(cam) {
      vc.position.set(cam.position.x, -cam.position.y, cam.position.z); cam.getWorldDirection(dir); alvo.copy(cam.position).add(dir); alvo.y *= -1; vc.up.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.y *= -1; vc.lookAt(alvo); vc.near = cam.near; vc.far = cam.far; vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.updateMatrixWorld(true);
      u.uEspM.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); u.uFov.value = cam.fov * Math.PI / 180; return vc;
    },
    passo(cam) { o.position.set(cam.position.x, 0, cam.position.z); u.uCam.value.copy(cam.position) }
  };
}
