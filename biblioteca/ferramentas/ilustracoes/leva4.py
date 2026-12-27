# vivo.js: desenhos planos -> imagens de g7.py, com os mesmos controles e textos
import re,hashlib
B='/home/claude/th4r1k.github.io/biblioteca/plantas/'; s=open(B+'vivo.js').read()
def corta(a,b,novo,ate=False):
    """troca do começo de a até b (inclui b se ate)"""
    global s; i=s.index(a); assert s.count(a)==1,a; j=s.index(b,i+len(a))+(len(b) if ate else 0); s=s[:i]+novo+s[j:]
def t(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
t("const P = {};","""// imagens em 3D (feitas em ferramentas/ilustracoes): uma peça parada, ou uma fila de quadros que se fundem
const Q = new URL('fig/', import.meta.url).href, foto = (n, w, h, x = 0, y = 0, c = '') => `<image${c ? ` class="${c}"` : ''} href="${Q}w-${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const filme = (g, nomes, w, h, x = 0, y = 0) => { let v = 0; const pinta = () => { const n = nomes.length, i = Math.min(n - 2, Math.floor(v)), f = v - i;[...g.children].forEach((e, j) => { const o = j === i ? Math.min(1, 2 - 2 * f) : j === i + 1 ? Math.min(1, 2 * f) : 0; e.setAttribute('opacity', o.toFixed(2)); e.setAttribute('visibility', o ? 'visible' : 'hidden') }) };
  const vi = new IntersectionObserver(e => { if (!e.some(q => q.isIntersecting)) return; vi.disconnect(); g.innerHTML = nomes.map(n => foto(n, w, h, x, y)).join(''); pinta() }, { rootMargin: '900px 0px' }); vi.observe(g.closest('svg')); return k => { v = k; if (g.firstChild) pinta() } };
const P = {};""")
# estômato
corta('<rect width="400" height="270" rx="10" fill="#dff0cf"/>','<g class="cg">','${foto(\'v-epid\', 400, 270)}')
t("pts = [...Array(26)]","abre = filme(G, [0, 1, 2, 3, 4, 5, 6].map(i => 'v-est' + i), 400, 270), pts = [...Array(26)]")
corta("const o = 44 + w * .95, m = 92","    let s = ''; const q = w / 26;","const cy = 135; abre(w / 26 * 6);\n")
# laboratório
corta("  const folhas = (x0, h, s) =>","  r.innerHTML","")
corta('<path d="M60 290V120"','<g transform="rotate(18 100 96)">','<path d="M208 96H408V272Q408 286 394 286H222Q208 286 208 272Z" fill="#9fd3ea" opacity=".62"/>'+"${foto('v-lab', 520, 330)}")
corta('<path d="M78 72H104L132 58','<ellipse class="lamp"','')
t('class="lamp" cx="132" cy="96" rx="9" ry="37" stroke="${T}" stroke-width="1.6"','class="lamp" cx="133" cy="96" rx="7" ry="37.5" stroke="#7d1240" stroke-width="2"')
corta('<path d="M206 96H410V272','<g class="bo"','')
corta('<path d="M206 60V272','\n  <g transform="translate(456 86)">','')
# muda e luz
t('''<path d="M156 214H244L234 270H166Z" fill="#c9774a" stroke="${T}" stroke-width="1.8" stroke-linejoin="round"/><path d="M150 204H250V220H150Z" fill="#d98a5c" stroke="${T}" stroke-width="1.8" stroke-linejoin="round"/>''',"${foto('v-vaso', 400, 300)}")
t('fill="#8cc466" stroke="${T}" stroke-width="1.8" stroke-linejoin="round"/>`; for','fill="#6fae49" stroke="#4c8a35" stroke-width="1" stroke-linejoin="round"/><path d="M${p.map(([x, y, a]) => n1(x - 1.6) + \' \' + n1(y - 1)).join(\'L\')}" fill="none" stroke="#b4de8c" stroke-width="4" stroke-linecap="round" opacity=".75"/>`; for')
corta('<path d="M0 2C-18 -20 -46 -18','${cob ?',"${foto('v-muda', 140, 80, -70, -56)}")
# noite
corta("  const vaso = x =>","  r.innerHTML","")
t("${vaso(140)}${vaso(380)}","")
t("const h = $('#no-h'); let fl","const h = $('#no-h'), cz = filme($('.cr'), ['v-criz0', 'v-criz1'], 200, 200, 40, 76), tg = filme($('.tr'), ['v-trigo0', 'v-trigo1'], 200, 200, 280, 76); let fl")
i=s.index("const c = ['#5f9d42'"); j=s.index("$('.tr').innerHTML = q };",i)+len("$('.tr').innerHTML = q };"); s=s[:i]+"cz(suave(a)); tg(suave(b)) };"+s[j:]
# fruto
t("let k = 1, ult = -1;","let k = 1, ult = -1; const qd = filme($('.fq'), [...Array(17)].map((_, i) => 'f-' + String(i).padStart(2, '0')), 520, 380);")
t('<g class="ft"></g>','<g class="fq"></g><g class="ft"></g>')
i=s.index("    const ab = suave(k), mur"); j=s.index("    // legendas",i); s=s[:i]+"""    qd(k * 4); const ab = suave(k), R = k < 1.4 ? L(17, 20, ab) : L(20, 122, suave((k - 1.4) / 1.9)), cx = 260, cy = L(150, 212, suave((k - 1.3) / 1.6)), topo = cy - R * .86, z = L(1.5, 1, suave((k - 1.3) / 1.3)); let q = '';
"""+s[j:]
# diagnóstico
i=s.index("    const sec = s[2] ? seca : 0, cai"); j=s.index("$('.pd').innerHTML = o };",i); s=s[:i]+"    $('.pd').innerHTML = foto('d-' + i + (s[2] && seca ? 's' : ''), 400, 330) };"+s[j+len("$('.pd').innerHTML = o };"):]
# mesa e fundo com luz
for w,h,cor in ((520,330,'#e9f0e2'),(400,300,'#e4eef3'),(400,330,'#eee9f3')): pass
open(B+'vivo.js','w').write(s); v=hashlib.md5(s.encode()).hexdigest()[:8]; x=open(B+'index.html').read(); x,k=re.subn(r'vivo\.js\?v=\w+',f'vivo.js?v={v}',x); assert k; open(B+'index.html','w').write(x); print(len(s),v)
