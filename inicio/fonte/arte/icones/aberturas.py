"""Telas que o iPhone mostra enquanto o app abre: a cor do app e o ícone no meio, sem texto, para servir em qualquer língua.
Rode depois do gera.py, que deixa os desenhos grandes em CRU (/tmp/icones, se não mudar).

    python aberturas.py               todos
    python aberturas.py quimica       só um

O fundo sai da tela que já existe em <app>/abertura/, uma por tamanho de aparelho (as que terminam em -escuro são do modo escuro)."""
import sys, glob
from gera import *
from PIL import ImageFilter

COM_FAIXA = {'xadrez'}          # telas com azulejos embaixo, que ficam


def some(im):
    """desenho sem moldura, que se perde aos poucos no fundo preto"""
    k = Image.new('L', (400, 400)); k.putdata([int(255 * max(0, min(1, (.49 - math.hypot(x / 399 - .5, y / 399 - .5)) / .07))) for y in range(400) for x in range(400)]); im = im.convert('RGBA'); im.putalpha(k.resize(im.size, Image.BICUBIC)); return im


if __name__ == '__main__':
    CRU = os.environ.get('CRU', '/tmp/icones/')
    for nome in [a for a in sys.argv[1:] if a in APPS] or list(APPS):
        pasta = APPS[nome][0].replace('icones/', '') + 'abertura/'; tam = 0
        if not os.path.isdir(pasta): continue
        larga = nome in LARGA; arte = Image.open(f"{CRU}{nome}-{'larga' if larga else 'comum'}.png").convert('RGB')
        for arq in sorted(glob.glob(pasta + '*.png')):
            velha = Image.open(arq).convert('RGB'); W, H = velha.size; cor = velha.getpixel((4, 4)); im = Image.new('RGB', (W, H), cor); y0 = H
            if nome in COM_FAIXA:
                y0 = next(y for y in range(H // 2, H) if len({velha.getpixel((x, y)) for x in range(4, W, W // 60)}) > 4 and y > H * .7); im.paste(velha.crop((0, y0, W, H)), (0, y0))
            L = round(W * (.80 if larga else .40)); ic = (some if larga else cantos)(arte.resize((L, L), Image.LANCZOS)); x, y = (W - L) // 2, round(min(H * .47, y0 * .5) - L / 2)
            if not larga:                            # sombra leve; no preto ela não aparece
                s = Image.new('L', (W, H), 0); s.paste(ic.getchannel('A').point(lambda v: v * 60 // 255), (x, y + round(L * .035))); im.paste((0, 0, 0), (0, 0), s.filter(ImageFilter.GaussianBlur(L * .04)))
            im.paste(ic, (x, y), ic); imagequant.quantize_pil_image(im.convert('RGBA'), dithering_level=1.0, max_colors=256, min_quality=0, max_quality=100).save(arq, optimize=True); tam += os.path.getsize(arq)
        print(nome, len(glob.glob(pasta + '*.png')), 'telas', tam // 1024, 'KB', flush=True)
