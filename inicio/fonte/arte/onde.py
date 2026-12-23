"""Pastas do projeto: CASA tem arte/, nuvem/ e web/; SITE é a raiz do repositório."""
import os
CASA = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
SITE = os.path.abspath(CASA + '../..') + '/'
for p in ('ref', 'saida', 'log', 'web/pub/ceu', 'web/pub/fontes', 'web/pub/raiz'): os.makedirs(CASA + p, exist_ok=True)
