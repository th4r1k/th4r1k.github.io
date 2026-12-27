# tira do livro das aves os mapas de forma e cor (um png por pedaço) que ave.py infla e cobre de penas
import re,json,subprocess,sys
from playwright.sync_api import sync_playwright
R='/home/claude/th4r1k.github.io'
s=subprocess.run(['git','show','ff-aves:biblioteca/aves/index.html'],capture_output=True,text=True,cwd=R).stdout
E={}
def limpa(t): return re.sub(r'<(?:path|ellipse|circle)[^>]*(?:fill="#000"|stroke="#fff")[^>]*/>','',t)
def corpo(t):
    m=re.search(r'(<clipPath id="[^"]*">)<path d="([^"]*)"/>.*?</clipPath>',t,re.S); p=re.search(r'<path d="'+re.escape(m[2])+r'"[^>]*fill="[^"]*"/>',t); g=re.search(r'<g clip-path.*?</g>',t,re.S)
    return m[0]+p[0]+limpa(g[0] if g else '')
for m in re.finditer(r'<symbol id="b-(\w+)" viewBox="0 0 (\d+) (\d+)">(.*?)</symbol>',s,re.S):
    if m[1]!='beijaflor': E[m[1]]=(240,200,corpo(m[4]))
SV={re.search(r'aria-label="([^"]*)"',m[0])[1]:(m[1],m[2],m[3]) for m in re.finditer(r'<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*aria-label[^>]*>(.*?)</svg>',s,re.S)}
json.dump({k:[int(a),int(b),c] for k,(a,b,c) in SV.items()},open('mapa/svgs.json','w'))
json.dump({m[1]:m[2] for m in re.finditer(r'<symbol id="b-(\w+)"[^>]*>(.*?)</symbol>',s,re.S)},open('mapa/simbolos.json','w'))
for a in sys.argv[1:]: E.update({k:tuple(v) for k,v in json.load(open(a)).items()})
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox']); g=b.new_page(device_scale_factor=1)
    for k,(w,h,t) in E.items(): g.set_viewport_size({'width':w*6,'height':h*6}); g.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*6}" height="{h*6}" style="display:block">{t}</svg>'); g.screenshot(path=f'mapa/{k}.png',omit_background=True)
print(len(E),list(E))
