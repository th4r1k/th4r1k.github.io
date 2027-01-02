"""Prato e comidas do livro Alimentação, em 3D. Precisa do Blender como módulo (pip install bpy).

    python roda.py 1000 60 fim                 # tudo: lado em px, amostras, pasta de saída
    python roda.py 1000 60 fim pepino laranja  # só estes
    python milho.py 900 64 fim espiga lata salgadinho
    python corta.py fim                        # recorta, grava em ../../alimentacao/prato e mostra as posições

Cada comida sai numa camada própria, com a sombra, no mesmo quadro de 28 cm do prato."""
import os, sys, time
import base, comidas
from base import *

px, amostras, pasta = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; os.makedirs(pasta, exist_ok=True)
for nome in sys.argv[4:] or ['prato', *comidas.PRATO, *comidas.FRUTA]:
    t = time.time(); s = cena(px, amostras); base.semente(sum(map(ord, nome))); comidas.R = base.R; comidas.RN = base.RN
    louca = mat('cer', (.70, .69, .665), .16, .0, spec=.5, verniz=.4); z = 0
    if nome == 'prato': prato(louca); z = -.76
    elif nome in comidas.FRUTA: comidas.FRUTA[nome]()
    else:
        comidas.PRATO[nome](); base.amplia(*comidas.ZONA[nome]) if nome in comidas.ZONA else None; prato(louca, True)
    if nome == 'prato' or nome in comidas.FRUTA: bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, z)); bpy.context.object.is_shadow_catcher = True
    if nome != 'prato':     # só a região da comida: o resto do quadro fica transparente
        cx, cy = (0, 0) if nome in comidas.FRUTA else comidas.ZONA[nome][0]; q = base.QUADRO; b = s.render; b.use_border = True; b.use_crop_to_border = False
        b.border_min_x = max(0, (cx - 7.4) / q + .5); b.border_max_x = min(1, (cx + 9.4) / q + .5); b.border_min_y = max(0, (cy - 9.4) / q + .5); b.border_max_y = min(1, (cy + 7.4) / q + .5)
    grava(s, f'{pasta}/{nome}.png'); print(nome, f'{time.time() - t:.0f} s', flush=True)
