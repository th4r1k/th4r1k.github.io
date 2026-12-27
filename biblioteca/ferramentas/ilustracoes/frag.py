# separa em pedaços os desenhos das aves (cada pedaço vira um relevo com textura própria)
import json,re
S=json.load(open('mapa/simbolos.json')); V=json.load(open('mapa/svgs.json')); D={}
P=lambda t:re.findall(r'<(?:path|ellipse|circle|rect)[^>]*/>',t)
def pega(t,*ini): 
    r=[x for x in P(t) if any(i in x for i in ini)]; assert len(r)>=len(ini),ini; return ''.join(r)
sy=lambda n,k,*i,ex='': D.__setitem__(n,(240,200,pega(S[k],*i)+ex))
sy('sabia_bico','sabia','M177.5 56'); sy('bemtevi_bico','bemtevi','M179 54.5'); sy('gralha_bico','gralha','M181 50'); sy('gralha_crista','gralha','M171 41')
cl=lambda k,i: re.search(r'<g clip-path="url\(#'+i+r'\)">.*?</g>',S[k],re.S)[0]
T=S['tucano']; up=re.search(r'd="(M128 42[^"]*)"',T)[1]; lo=re.search(r'd="(M132 64[^"]*)"',T)[1]
bic=lambda d,i,f,extra:f'<clipPath id="q{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{f}"/><g clip-path="url(#q{i})">{extra}</g>'
ex='<path d="M134 48 C160 44 196 52 222 68" stroke="#f9ab43" stroke-width="8" fill="none" opacity=".55"/><path d="M131 41 C160 35 204 44 230 68" stroke="#d8401f" stroke-width="5" fill="none" opacity=".8"/><ellipse cx="226" cy="73" rx="13" ry="9" transform="rotate(30 226 73)" fill="#111"/><path d="M129 38 L133 88" stroke="#111" stroke-width="6"/>'
D['tuc_cima']=(240,200,bic(up,1,'#f2861d',ex)); D['tuc_baixo']=(240,200,bic(lo,2,'#de6a12','<path d="M134 82 C160 84 200 84 226 80" stroke="#b8480c" stroke-width="5" fill="none" opacity=".7"/><ellipse cx="226" cy="75" rx="9" ry="8" fill="#111"/><path d="M130 60 L134 88" stroke="#111" stroke-width="6"/>'))
sy('tuc_olho','tucano','cx="114" cy="56"')
sy('ara_baixo','arara','M168 60 C178'); sy('ara_cima','arara','M166 38 C184'); sy('ara_pele','arara','M163.5 59')
sy('beijaflor','beijaflor','cx="128" cy="98"','M134 64 C144','cx="148" cy="70"')
sy('joao_bico','joaodebarro','M113 88')
c=S['coruja']; i=max(m.end() for m in re.finditer(r'<circle[^>]*fill="#f4ecdc"[^>]*/>',c)); h=c[i:]; j=h.index('<circle cx="94" cy="56" r="8.2"'); k=c.find('</g>',i); print('CORUJA',re.sub(r'\s+',' ',h[:900]))
D['coruja_cab']=(240,200,''.join(x for x in P(c) if re.search(r' r="(?:1\d|2\d|3\d)',x))+re.sub(r'</?g[^>]*>','',h[:j])); D['coruja_bico']=(240,200,pega(c,'M104 59'))
D['coruja_asa']=(240,200,pega(c,'M75 90','M133 90'))
# cabeças dos bicos
B={k:V[v][2] for k,v in dict(b1='Bico cônico',b2='Bico em gancho',b3='Bico longo e fino',b4='Bico grande e serrilhado',b5='Bico cinzel',b6='Bico com lamelas').items()}
f=lambda n,t:D.__setitem__(n,(160,120,t))
cg=lambda t,i: re.search(r'<clipPath id="'+i+r'">.*?</clipPath>',t,re.S)[0]+re.sub(r'<path[^>]*stroke="#fff"[^>]*/>','',re.search(r'<g clip-path="url\(#'+i+r'\)">.*?</g>',t,re.S)[0])
f('b1',pega(B['b1'],'M8 120','cx="64" cy="58" r="30" fill')+cg(B['b1'],'cl-bk1')); f('b1_c',pega(B['b1'],'M89 47')); f('b1_b',pega(B['b1'],'M91 62'))
f('b2',pega(B['b2'],'M6 120','cx="62" cy="56" r="30" fill')+cg(B['b2'],'cl-bk2')); f('b2_crista',pega(B['b2'],'M34 46')); f('b2_pele',pega(B['b2'],'M70 47','M91 45.6')); f('b2_c',pega(B['b2'],'M92 45')); f('b2_b',pega(B['b2'],'M94 63'))
f('b3',pega(B['b3'],'M18 120','cx="56" cy="66" r="22"','cx="62" cy="84"','cx="66" cy="81"'))
f('b4',pega(B['b4'],'M2 120','cx="34" cy="58" r="22"','M50 64')); f('b4_olho',pega(B['b4'],'cx="38" cy="54"'))
u4=re.search(r'd="(M48 40[^"]*)"',B['b4'])[1]; l4=re.search(r'd="(M52 60[^"]*)"',B['b4'])[1]
f('b4_c',bic(u4,3,'#f2861d','<path d="M54 47 C84 43 118 51 140 66" stroke="#f9ab43" stroke-width="7" fill="none" opacity=".6"/><path d="M50 39 C82 33 124 43 149 65" stroke="#d8401f" stroke-width="5" fill="none" opacity=".8"/><ellipse cx="146" cy="70" rx="11" ry="8" transform="rotate(30 146 70)" fill="#111"/><path d="M49 34 L53 84" stroke="#111" stroke-width="6"/>')); f('b4_b',bic(l4,4,'#de6a12','<ellipse cx="145" cy="72" rx="8" ry="8" fill="#111"/><path d="M50 50 L54 84" stroke="#111" stroke-width="6"/>'))
f('b5',pega(B['b5'],'M10 120','M44 76','cx="58" cy="58" r="24" fill')+cg(B['b5'],'cl-bk5')+pega(B['b5'],'M81 59','M79 66')); f('b5_crista',pega(B['b5'],'M42 42')); f('b5_bico',pega(B['b5'],'M79 49'))
f('b6',pega(B['b6'],'M10 120 C14','M10 120 C12','cx="54" cy="54" r="24" fill')+cg(B['b6'],'cl-bk6')); f('b6_b',pega(B['b6'],'M78 67')); f('b6_c',pega(B['b6'],'M76 47','cx="137" cy="63"'))
# outros
t=V['Ave em voo com as quatro forças: sustentação, peso, tração e arrasto'][2]
D['voa']=(400,256,'<ellipse cx="200" cy="150" rx="54" ry="16" fill="#7a5c3c"/><circle cx="257" cy="141" r="13" fill="#6a4c30"/><path d="M150 154 C180 158 240 162 262 152 L262 180 L140 180 Z" fill="#ecdcc0" clip-path="url(#v)"/><clipPath id="v"><ellipse cx="200" cy="150" rx="54" ry="16"/><circle cx="257" cy="141" r="13"/></clipPath>'); D['voa_bico']=(400,256,'<path d="M266 136 L294 143 L266 148 Z" fill="#3a3430"/>')
a=[x for x in P(V['Corte de uma asa com o fluxo de ar e a sustentação'][2]) if 'currentColor' in x or 'foil' in x or 'fill=' in x]; print('ASA',[x[:300] for x in a][:3])
q=V['Filhotes altriciais no ninho, sem penas e de bico aberto'][2]
for n,i in (('fi_corpo1','cx="62" cy="82"'),('fi_cab1','cx="58" cy="58"'),('fi_corpo2','cx="104" cy="84"'),('fi_cab2','cx="108" cy="66"'),('fi_b1','M66 54 L92'),('fi_b1b','M66 54 L96'),('fi_b1c','M68 55'),('fi_b2','M98 64 L82'),('fi_b2b','M98 64 L80')): D[n]=(160,130,pega(q,i))
q=V['Filhote precocial de pato, coberto de penugem e de pé'][2]; D['pat']=(160,130,pega(q,'cx="78" cy="80"','cx="74" cy="88"','cx="104" cy="52"')); D['pat_bico']=(160,130,pega(q,'M120 52'))
q=V['Osso de ave em corte, oco e com escoras internas'][2]; D['osso']=(360,140,re.search(r'<path d="M36 50[^>]*/>',q)[0].replace('stroke=','x=')); 
D['web']=(120,130,pega(V['Pé palmado'][2],'M60 52 L20')); D['coxa_a']=(120,130,pega(V['Pé zigodáctilo'][2],'M50 4')); D['coxa_r']=(120,130,pega(V['Pé de rapina'][2],'M48 0'))
D['forno']=(240,200,'<path d="M124 167 C120 128 142 96 176 94 C210 92 234 122 232 166 Z" fill="#a8703f"/>')
json.dump(D,open('mapa/frag.json','w')); print(len(D))
for k in V:
    if k.startswith('Silhueta'):
        s=open('/home/claude/th4r1k.github.io/biblioteca/aves/index.html').read(); z=s.index(k); print(k,re.sub(r'<[^>]+>',' ',s[s.index('</svg>',z):s.index('</svg>',z)+500])[:260])
