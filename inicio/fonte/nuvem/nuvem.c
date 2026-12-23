// Nuvens: marcha de raios num campo de densidade, com luz rasante do poente. Saída: RGB cru (sol, ambiente, opacidade), 8 bits
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
#define N 96
static float per[N][N][N], wor[N][N][N]; static unsigned S = 7; static float rnd(void){ S = S * 1664525u + 1013904223u; return (S >> 8) / 16777216.f; }
static float g3[N][N][N][3]; 
static inline int md(int a, int n){ a %= n; return a < 0 ? a + n : a; }
static float perlin(float x, float y, float z, int f){ // f células por lado, repetível
  int xi = floorf(x), yi = floorf(y), zi = floorf(z); float a = x - xi, b = y - yi, c = z - zi, u = a*a*a*(a*(a*6-15)+10), v = b*b*b*(b*(b*6-15)+10), w = c*c*c*(c*(c*6-15)+10); float r[8];
  for (int k = 0; k < 8; k++) { int i = k & 1, j = k >> 1 & 1, l = k >> 2 & 1; float *g = g3[md(zi + l, f)][md(yi + j, f)][md(xi + i, f)]; r[k] = g[0] * (a - i) + g[1] * (b - j) + g[2] * (c - l); }
  float p = r[0] + u * (r[1] - r[0]), q = r[2] + u * (r[3] - r[2]), s = r[4] + u * (r[5] - r[4]), t = r[6] + u * (r[7] - r[6]); p += v * (q - p); s += v * (t - s); return p + w * (s - p); }
static float pts[32][32][32][3];
static float worley(float x, float y, float z, int f){ int xi = floorf(x), yi = floorf(y), zi = floorf(z); float m = 9; for (int l = -1; l < 2; l++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { float *p = pts[md(zi + l, f)][md(yi + j, f)][md(xi + i, f)]; float a = xi + i + p[0] - x, b = yi + j + p[1] - y, c = zi + l + p[2] - z, d = a*a + b*b + c*c; if (d < m) m = d; } return 1 - fminf(1, sqrtf(m)); }
static inline float amo(float t[N][N][N], float x, float y, float z){ x -= floorf(x); y -= floorf(y); z -= floorf(z); x *= N; y *= N; z *= N; int a = x, b = y, c = z; float u = x - a, v = y - b, w = z - c; a %= N; b %= N; c %= N; int a1 = (a + 1) % N, b1 = (b + 1) % N, c1 = (c + 1) % N;
  float p = t[c][b][a] * (1-u) + t[c][b][a1] * u, q = t[c][b1][a] * (1-u) + t[c][b1][a1] * u, r = t[c1][b][a] * (1-u) + t[c1][b][a1] * u, s = t[c1][b1][a] * (1-u) + t[c1][b1][a1] * u; p = p * (1-v) + q * v; r = r * (1-v) + s * v; return p * (1-w) + r * w; }
static inline float sat(float x){ return x < 0 ? 0 : x > 1 ? 1 : x; } static inline float ss(float a, float b, float x){ x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }
static float base_ = .95f, seedx = 0, seedz = 0, cob = 1;
static float dens(float x, float y, float z, int det){ // km
  float r = sqrtf(x*x + z*z), yy = y + 0; if (yy < base_ || yy > 7.2f) return 0; 
  float c1 = amo(per, x * .0115f + seedx, .31f, z * .0115f + seedz), c2 = amo(per, x * .031f + seedx * 2, .77f, z * .031f - seedz); float cv = (c1 * .62f + c2 * .38f); cv = ss(.50f, .72f, cv * cob) * ss(9, 21, r) * (1 - ss(70, 95, r)); if (cv < .02f) return 0;
  float top = base_ + .5f + 5.2f * cv * cv * (.55f + .75f * c2); float h = (yy - base_) / (top - base_); if (h > 1.12f) return 0;
  float p = amo(per, x * .105f, y * .105f, z * .105f), w = amo(wor, x * .16f, y * .16f, z * .16f), w2 = amo(wor, x * .43f + .3f, y * .43f, z * .43f); float f = p * .36f + w * .42f + w2 * .22f;
  float g = ss(0, .07f, h) * (1 - ss(.55f, 1.1f, h)); float d = f - (1 - cv * .92f) * .62f - (1 - g) * .42f; if (d <= -.06f) return 0;
  if (det) { float e = amo(wor, x * 1.25f, y * 1.25f + .2f, z * 1.25f) * .55f + amo(wor, x * 3.1f, y * 3.1f, z * 3.1f) * .30f + amo(wor, x * 7.3f, y * 7.3f, z * 7.3f) * .15f; d -= (1 - e) * .155f * (1.25f - .5f * h); } else d -= .06f;
  return sat(d * 5.5f); }
static float lx, ly, lz; static int W, H; static unsigned char *out; static int nt = 2;
static float cirro(float x, float z, float *sol){ // folha alta, em fiapos
  float a = .5f, ca = cosf(a), sa = sinf(a), u = x * ca + z * sa, v = -x * sa + z * ca; float q1 = amo(per, u * .010f, .5f, v * .010f), q2 = amo(per, u * .021f + .4f, .2f, v * .021f); float uu = u * .012f + (q1 - .5f) * .40f, vv = v * .052f + (q2 - .5f) * .75f;
  float f = amo(per, uu, .13f, vv) * .5f + amo(per, uu * 2.3f, .43f, vv * 2.2f) * .27f + amo(per, uu * 5.1f, .63f, vv * 4.6f) * .15f + amo(per, uu * 11.f, .83f, vv * 9.7f) * .08f; float m = ss(.44f, .62f, amo(per, x * .0052f + .2f + seedx, .9f, z * .0052f + seedz)); float d = ss(.47f, .72f, f) * m; *sol = .75f + .5f * f; return d; }
static void *fio(void *arg){ int id = (int)(long)arg; 
  for (int j = id; j < H; j += nt) for (int i = 0; i < W; i++) {
    float v = (j + .5f) / H, u = (i + .5f) / W, el = (1 - v) * (1 - v) * 1.0472f, az = (u - .5f) * 6.2831853f, ce = cosf(el), se = sinf(el), dx = sinf(az) * ce, dz = -cosf(az) * ce, dy = se; float R = 0, G = 0, T = 1;
    float c = dx * lx + dy * ly + dz * lz, hg = (1 - .42f) / powf(1.42f - 1.296f * c, 1.5f) * .42f, fase = .42f + .62f * fminf(hg, 2.6f);
    if (el < .62f) { float t = 9.f; float jit = fmodf(52.9829189f * fmodf(.06711056f * i + .00583715f * j, 1.f), 1.f); t += jit * .14f;
      while (t < 96 && T > .012f) { float x = dx * t, z = dz * t, y = dy * t + t * t * 7.85e-5f; if (y > 7.3f) break; if (y < base_) { t += fmaxf(.14f, (base_ - y) / fmaxf(dy + t * 1.57e-4f, .004f) * .5f); continue; }
        float passo = .10f + t * .0021f; float d = dens(x, y, z, 1); if (d > .003f) {
          float od = 0, q = .10f; for (int k = 0; k < 8; k++) { od += dens(x + lx * q, y + ly * q, z + lz * q, k < 3) * (.12f + .20f * k) * .75f; q += .12f + .20f * k; } 
          float ou = dens(x, y + .25f, z, 0) * .4f + dens(x, y + .8f, z, 0) * .7f + dens(x, y + 1.6f, z, 0) * .8f; float sb = d * 3.1f; float luz = (expf(-od * 2.6f) + .32f * expf(-od * .62f)) * fase * (.35f + .65f * (1 - expf(-sb * 1.6f))) * ss(.55f, 2.6f, y); float amb = .30f + .70f * expf(-ou * 1.25f); amb *= .78f + .30f * ss(1, 5, y);
          float a = 1 - expf(-sb * passo * 2.3f); R += T * a * luz; G += T * a * amb; T *= 1 - a; }
        t += d > .003f ? passo : passo * 1.7f; } }
    float am = 1 - T; if (am > 1e-4f) { R /= am; G /= am; }
    if (el > .03f) { float t = 8.2f / (dy + .02f), s; float d = cirro(dx * t, dz * t, &s) * ss(.035f, .15f, el); d *= .62f; float rs = s * (.40f + .55f * powf(sat(c * .5f + .5f), 3)); float a2 = d * (1 - am), a = am + a2; if (a > 1e-4f) { R = (R * am + rs * a2) / a; G = (G * am + .82f * a2) / a; am = a; } }
    unsigned char *o = out + 3 * (j * W + i); o[0] = 255 * sqrtf(sat(R / 1.35f)); o[1] = 255 * sat(G); o[2] = 255 * sat(am); }
  return 0; }
int main(int c, char **v){ W = atoi(v[1]); H = atoi(v[2]); seedx = atof(v[3]); seedz = atof(v[4]); if (c > 6) cob = atof(v[6]); S = 7;
  for (int k = 0; k < N; k++) for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { float a, b, d, q; do { a = rnd() * 2 - 1; b = rnd() * 2 - 1; d = rnd() * 2 - 1; q = a*a + b*b + d*d; } while (q > 1 || q < .01f); q = 1 / sqrtf(q); g3[k][j][i][0] = a * q; g3[k][j][i][1] = b * q; g3[k][j][i][2] = d * q; }
  for (int k = 0; k < 32; k++) for (int j = 0; j < 32; j++) for (int i = 0; i < 32; i++) for (int l = 0; l < 3; l++) pts[k][j][i][l] = rnd();
  for (int k = 0; k < N; k++) for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { float x = (float)i / N, y = (float)j / N, z = (float)k / N, p = 0, a = 1, t = 0; for (int f = 4; f <= 32; f *= 2) { p += a * perlin(x * f, y * f, z * f, f); t += a; a *= .5f; } per[k][j][i] = sat(p / t * .95f + .5f); wor[k][j][i] = worley(x * 4, y * 4, z * 4, 4) * .6f + worley(x * 8, y * 8, z * 8, 8) * .28f + worley(x * 16, y * 16, z * 16, 16) * .12f; }
  float e = .055f; lx = 0; ly = sinf(e); lz = -cosf(e); out = malloc(W * H * 3); pthread_t th[8]; for (long i = 0; i < nt; i++) pthread_create(th + i, 0, fio, (void *)i); for (int i = 0; i < nt; i++) pthread_join(th[i], 0);
  FILE *f = fopen(v[5], "wb"); fwrite(out, 1, W * H * 3, f); fclose(f); return 0; }
