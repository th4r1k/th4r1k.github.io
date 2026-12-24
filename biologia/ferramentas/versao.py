#!/usr/bin/env python3
"""Reescreve a lista de arquivos do sw.js com a impressão digital de cada um.

Rode depois de mudar qualquer arquivo do app e antes do commit:
    python3 ferramentas/versao.py
Sem isso, quem já instalou continua na versão antiga e quem instalar agora fica sem o uso offline.
"""
import hashlib, json, pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PASTAS = ['css', 'js', 'livro', 'dados', 'img', 'katex', 'fontes', 'icones']
TIPOS = {'.css', '.js', '.html', '.json', '.txt', '.woff2', '.png', '.webp'}

arquivos = [RAIZ / 'index.html', RAIZ / 'manifest.webmanifest']
arquivos += sorted(f for p in PASTAS for f in (RAIZ / p).rglob('*') if f.suffix in TIPOS)
lista = {f.relative_to(RAIZ).as_posix(): hashlib.sha256(f.read_bytes()).hexdigest()[:12] for f in arquivos}

sw = RAIZ / 'sw.js'
antes = sw.read_text(encoding='utf-8')
corpo = json.dumps(lista, indent=1, ensure_ascii=False)
depois, n = re.subn(r'const ARQUIVOS = \{.*?\};', lambda m: 'const ARQUIVOS = ' + corpo + ';', antes, count=1, flags=re.S)
assert n == 1, 'não achei a lista no sw.js'
sw.write_text(depois, encoding='utf-8')
total = sum(f.stat().st_size for f in arquivos)
print(f'{len(lista)} arquivos, {total / 1e6:.1f} MB.', 'Lista atualizada.' if depois != antes else 'Nada mudou.')
