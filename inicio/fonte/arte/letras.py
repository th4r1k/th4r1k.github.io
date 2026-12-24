"""Recorta as fontes só com as letras usadas."""
from onde import CASA, SITE
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
import os,glob
W=CASA + 'web/node_modules/'; O=CASA + 'web/pub/fontes/'; R=SITE + ''
LAT=''.join(chr(i) for i in range(32,127))+'ÁÀÂÃÄÇÉÊÍÓÔÕÖÚÜáàâãäçéêíóôõöúüñÑºª–—‘’“”…·×°²³©'
def faz(src,dst,txt,**ax):
    f=TTFont(src)
    if 'fvar' in f:
        eixos={a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes}; lim={}
        for k,(a,d,b) in eixos.items():
            if k in ax: lim[k]=ax[k]
            else: lim[k]=d
        lim={k:v for k,v in lim.items() if v!='tudo'}
        if lim: f=instancer.instantiateVariableFont(f,lim)
    o=subset.Options(); o.layout_features=['kern','liga','mark','mkmk','ccmp','locl']; o.hinting=False; o.name_IDs=[0,1,2,13,14]; o.notdef_outline=True
    s=subset.Subsetter(o); s.populate(text=txt); s.subset(f); f.flavor='woff2'; f.save(O+dst); print(dst,os.path.getsize(O+dst)//1024,'KB')
g=lambda p:sorted(glob.glob(W+p))[0]
faz(W+'@fontsource-variable/piazzolla/files/piazzolla-latin-opsz-normal.woff2' ,'piazzolla.woff2',LAT,wght=900,opsz=30)
faz(W+'@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2','atkinson.woff2',LAT,wght='tudo')
faz(g('@fontsource-variable/gabarito/files/*latin-wght-normal.woff2'),'t-fe.woff2','Férias aos 2 anos e meioHolidays at two and a half',wght=800)
faz(W+'@fontsource/special-gothic-expanded-one/files/special-gothic-expanded-one-latin-400-normal.woff2','t-ca.woff2','Calistenia do zeroCalisthenics from zero')
faz(W+'@fontsource/libre-caslon-display/files/libre-caslon-display-latin-400-normal.woff2','t-ma.woff2','Compêndio de MatemáticaMathematics Compendium')
faz(R+'fisica/fontes/np.woff2','t-fi.woff2','Compêndio de FísicaPhysics Compendium',wght=800)
faz(R+'quimica/fontes/tex.woff2','t-qu.woff2','Compêndio de QuímicaChemistry Compendium',wght=640)
faz(W+'@fontsource-variable/jost/files/jost-latin-wght-normal.woff2','t-xa.woff2','XadrezChess',wght=700)
faz(W+'@fontsource/hind/files/hind-latin-700-normal.woff2','t-ja.woff2','Guia Completo de JaponêsComplete Guide to Japanese')
faz(R+'biologia/fontes/avs.woff2','t-bo.woff2','Compêndio de BiologiaBiology Compendium')
faz([x for x in glob.glob(W+'@fontsource-variable/archivo/files/*latin-*normal.woff2') if 'ext' not in x and ('wdth' in x or 'standard' in x or 'full' in x)][0],'t-po.woff2','Poker para campeõesPoker for champions',wght=800,wdth=112)
