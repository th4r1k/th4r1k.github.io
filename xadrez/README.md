# Xadrez

App de xadrez em português: partidas contra adversários de vários níveis, problemas de tática, finais, aberturas, partidas clássicas, treino de visão, análise com Stockfish e um guia. No ar em https://th4r1k.github.io/xadrez/

Funciona inteiro no aparelho e abre sem internet. O progresso fica no aparelho de quem usa (localStorage, com uma segunda cópia no IndexedDB) e não passa por este repositório. Em Ajustes dá para guardar uma cópia em arquivo ou levar o progresso para outro aparelho com um código.

## Montar

O `index.html` e o `sw.js` são gerados. As mudanças entram em `fonte/src/`, e depois:

```
cd xadrez/fonte
python3 tools/monta.py       # junta src/ e letras/ em out/ (a versão que vai para o artefato do Claude)
python3 tools/monta_pwa.py   # gera ../index.html, ../manifest.webmanifest e ../sw.js
```

A versão do `sw.js` é calculada pelo conteúdo dos arquivos. A versão em inglês, em `/en/xadrez/`, sai do `index.html` pronto: na raiz do repositório, `python3 idiomas/apps.py xadrez`, com as traduções de `idiomas/en/xadrez.json`.

Depois do push, quem já tem o app instalado vê "Chegou uma versão nova" e escolhe a hora de atualizar.

## O que é cada coisa

| Onde | O quê |
| --- | --- |
| `fonte/src/js/regras.js`, `busca.js`, `bots.js`, `operario.js` | regras, motor próprio e adversários |
| `fonte/src/js/base.js` | estado, gravação no aparelho e na conta, código e arquivo de cópia |
| `fonte/src/js/pwa.js` | só na versão instalada: uso sem internet, aviso de versão nova, convite para instalar e o barco que volta para a ilha na página principal (com `src/css/pwa.css`) |
| `fonte/src/js/d_*.js` | conteúdo: aberturas, finais, partidas clássicas, guia, desenhos das peças |
| `fonte/letras/` | fontes que vão dentro da página, com as licenças |
| `fonte/tools/gera_capa.py` | a imagem de quando se compartilha o link |
| `icone-*.png`, `abertura/` | ícones e telas de abertura do iPhone, desenhados em [`inicio/fonte/arte/icones/`](../inicio/fonte/arte/icones/) |
| `dados/` | problemas de tática e nomes das aberturas |
| `motor/` | Stockfish 10 e a licença dele |

## Conferir

```
python3 tools/prova_pwa.py   # sem internet, cópia de segurança, código, versão nova, celular deitado
python3 tools/fluxo.py       # problema do dia, tática, partida, final, abertura, clássica, visão, análise
python3 tools/fluxo2.py      # erros, corrida, sobrevivência, montar posição, relógio, dois jogadores
python3 tools/v_guia.py      # todos os diagramas, mates e links do guia
node tools/t_regras.js       # contagem de lances contra os números conhecidos
```

Os que terminam em `.py` usam Playwright com o Chrome em `/usr/bin/google-chrome`; o do guia usa também o pacote `chess`.

## De terceiros

- Stockfish 10 em WebAssembly, de https://github.com/niklasf/stockfish.js (v10.0.2), a partir de https://github.com/ddugovic/Stockfish: GPL versão 3, texto em `motor/Copying.txt`. O binário não foi alterado, só embutido no arquivo por `fonte/tools/gera_motor.py`.
- Problemas: banco do Lichess, https://database.lichess.org/#puzzles, CC0.
- Nomes de aberturas: https://github.com/lichess-org/chess-openings, CC0, traduzidos.
- Peças clássicas: Colin M.L. Burnett, licença BSD.
- Peças impressas e figurinhas: Noto Sans Symbols 2, OFL. Letras: Jost e Figtree, OFL, textos em `fonte/letras/`.
