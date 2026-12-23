from onde import CASA, SITE
import sys, importlib, time
import luz
nome=sys.argv[1]; kw=dict(a.split('=') for a in sys.argv[2:])
t=time.time(); M=importlib.import_module(nome); il=M.faz(); luz.conta(il); print('modelo',round(time.time()-t,1),'s')
f=lambda k,d: type(d)(float(kw[k])) if k in kw else d
alvo=tuple(float(x) for x in kw['alvo'].split(',')) if 'alvo' in kw else (0,0,8)
res=tuple(int(x) for x in kw['res'].split('x')) if 'res' in kw else (540,960)
luz.previa(il,kw.get('arq',f'{CASA}ref/p_{nome}.png'),az=f('az',0.),el=f('el',11.),dist=f('dist',66.),alvo=alvo,fov=f('fov',42.),res=res,n=f('n',16),t=f('t',.35),ceuf=f('ceu',1.),lamp=f('lamp',1.),expo=f('expo',1.))
