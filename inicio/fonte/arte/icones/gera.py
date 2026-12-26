"""Desenha os ícones de todos os apps e guarda cada tamanho no lugar certo.

    python gera.py                    todos
    python gera.py quimica poker      só alguns
    python gera.py quimica rascunho   uma prova pequena em /tmp, sem mexer nos apps

Precisa do Blender como módulo do Python (pip install bpy) e de shapely, fonttools, brotli, mapbox_earcut, opencv-python-headless, pillow e imagequant.
Férias e Poker moram em outros repositórios: são procurados ao lado deste (../ferias e ../poker)."""
import sys, os
from desenhos import *
from PIL import Image, ImageDraw
import imagequant

RAIZ = SITE; FORA = os.path.dirname(SITE.rstrip('/')) + '/'
# app: (pasta, nome do ícone com máscara, quanto a câmera se afasta no ícone comum e no que o Android recorta)
APPS = dict(ferias=(FORA + 'ferias/', 'icone-mascara-512.png', 10.3, 12.8), calistenia=(RAIZ + 'calistenia/', 'icone-mascara.png', 10, 11.4), matematica=(RAIZ + 'matematica/icones/', 'icone-mascara-512.png', 10, 11.4), fisica=(RAIZ + 'fisica/icones/', 'icone-mascara-512.png', 10, 11),
            quimica=(RAIZ + 'quimica/icones/', 'icone-mascara-512.png', 10, 12), biologia=(RAIZ + 'biologia/icones/', 'icone-mascara-512.png', 10, 11.8), xadrez=(RAIZ + 'xadrez/', 'icone-mascara.png', 10, 11.6), japones=(RAIZ + 'japones/icones/', 'icone-mascara-512.png', 10, 11),
            poker=(FORA + 'poker/icones/', 'icone-mascara-512.png', 10, 12), inicio=(RAIZ + 'inicio/', None, 10, 0), biblioteca=(RAIZ + 'biblioteca/', None, 10.3, 0))

LARGA = dict(fisica=13.6)         # o disco inteiro, para a tela de abertura, onde não há moldura que o corte


def cantos(im):
    """canto contínuo, como o do iPhone, com o lado de fora transparente"""
    S = im.width; k = Image.new('L', (S * 4, S * 4), 0); f = lambda v: math.copysign(abs(v) ** .4, v)
    ImageDraw.Draw(k).polygon([(S * 2 * (1 + f(math.cos(math.tau * i / 1440))), S * 2 * (1 + f(math.sin(math.tau * i / 1440)))) for i in range(1440)], fill=255)
    im = im.convert('RGBA'); im.putalpha(k.resize((S, S), Image.LANCZOS)); return im


def grava(im, arq):
    """256 cores escolhidas para a imagem: um terço do peso, sem diferença visível"""
    imagequant.quantize_pil_image(im.convert('RGBA'), dithering_level=1.0, max_colors=256, min_quality=0, max_quality=100).save(arq, optimize=True); print(' ', os.path.relpath(arq, FORA), im.width, os.path.getsize(arq), flush=True)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a in APPS] or list(APPS); prova = 'rascunho' in sys.argv; so = [a for a in ('comum', 'mascara', 'larga') if a in sys.argv] or ['comum', 'mascara', 'larga']; CRU = os.environ.get('CRU', '/tmp/icones/'); os.makedirs(CRU, exist_ok=True)
    for nome in args:
        pasta, masc, ec, em = APPS[nome]; px, n = (512, 24) if prova else (1024, 48)
        for modo, esc_ in (('comum', ec), ('mascara', em), ('larga', LARGA.get(nome))):
            if modo not in so or not esc_: continue
            C = Cena(); globals()[nome](C); C.foto(f'{CRU}{nome}-{modo}.png', px, n, esc_, halo=HALO.get(nome, 1.))
        if prova or not os.path.isdir(pasta) or 'comum' not in so: continue
        im = Image.open(f'{CRU}{nome}-comum.png').convert('RGB'); m = lambda t: im.resize((t, t), Image.LANCZOS)
        grava(m(180), pasta + 'icone-180.png'); grava(cantos(m(192)), pasta + 'icone-192.png')
        if masc: grava(cantos(m(512)), pasta + 'icone-512.png'); grava(Image.open(f'{CRU}{nome}-mascara.png').convert('RGB').resize((512, 512), Image.LANCZOS), pasta + masc)
