"""Recorta em papel as silhuetas das pranchas de cianotipia do Compêndio de Biologia, em dois tons. Lê biologia/img/pr e escreve pranchas.json, que a ilha usa."""
from onde import SITE
import cv2, json, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
# nome na ilha: (número da prancha, tolerância, menor pedaço, recorte x0 y0 x1 y1 em fração)
QUAIS = {'alga': (61, 2.2, 160), 'libelula': (39, 2.0, 140), 'aguaviva': (15, 2.0, 160), 'beijaflor': (10, 2.0, 140), 'amonite': (28, 2.4, 170), 'xaxim': (34, 2.6, 260), 'polvo': (38, 2.2, 160), 'cavalo': (53, 2.4, 420, .36, 0, 1, .80)}


def formas(im, lim, tol, amin):
    cs, h = cv2.findContours((im < lim).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); r = []
    for i, c in enumerate(cs):
        if h[0][i][3] != -1 or cv2.contourArea(c) < amin: continue
        aneis = [cv2.approxPolyDP(c, tol, True)[:, 0]]; k = h[0][i][2]
        while k != -1:
            if cv2.contourArea(cs[k]) >= amin * 1.3: aneis.append(cv2.approxPolyDP(cs[k], tol, True)[:, 0])
            k = h[0][k][0]
        r.append([a.tolist() for a in aneis if len(a) >= 3])
    return [a for a in r if a]


if __name__ == '__main__':
    sai = {}
    for nome, (n, tol, amin, *q) in QUAIS.items():
        im = cv2.imread(f'{SITE}biologia/img/pr/{n:02d}.webp', 0); H, L = im.shape; x0, y0, x1, y1 = q or (0, 0, 1, 1); im = im[int(y0 * H):int(y1 * H), int(x0 * L):int(x1 * L)]; im = cv2.copyMakeBorder(cv2.GaussianBlur(im, (0, 0), 2.2), 2, 2, 2, 2, cv2.BORDER_CONSTANT, value=255)
        sai[nome] = dict(w=im.shape[1], h=im.shape[0], claro=formas(im, 205, tol, amin), branco=formas(im, 120, tol, amin * .8)); print(nome, *(sum(len(a) for p in sai[nome][k] for a in p) for k in ('claro', 'branco')))
    json.dump(sai, open(AQUI + '/pranchas.json', 'w'), separators=(',', ':')); print(os.path.getsize(AQUI + '/pranchas.json') // 1024, 'KB')
