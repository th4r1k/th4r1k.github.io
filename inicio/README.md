# Página principal

O arquipélago de papel que abre em https://th4r1k.github.io/. Cada ilha leva a um app do site. O farol, em cima dos dez livros, traz o contato e o Pix.

Quem não quer navegar abre a lista. Nela, a Biblioteca se abre ali mesmo, com busca, estantes e livros. Quem está num aparelho sem WebGL 2, ou com o JavaScript desligado, vê a lista direto. A página não usa cookies, não guarda nada no aparelho e não busca nada fora deste site.

Endereços que abrem num lugar certo: `/#fisica` (ou o nome de qualquer ilha), `/#farol`, `/#lista`, `/#livros` (a lista com a Biblioteca aberta), `/#contato`, `/#pix`.

Quem chega pelo endereço de uma ilha já vê o cartão dela enquanto o mar carrega. É assim que se volta de um app: cada um tem um barco na barra de cima, que leva à sua ilha, e no fim da tela inicial os botões “Voltar à ilha” e “Próxima ilha”. O barco some dentro de um capítulo ou exercício e no app instalado. Se a página das ilhas ficou aberta antes, o app volta para ela como estava, sem carregar de novo.

## O que tem aqui

- `../index.html`: a página com o texto, a lista, o contato e o QR code do Pix. É gerada; não edite à mão.
- `app.js`: o código montado, já com o three.js dentro.
- `mundo/`: as ilhas. Em `.bin`, a forma. Em `.webp`, a luz: `-l` das lâmpadas, `-s` do céu; `-lp` e `-sp` são as versões leves, usadas de longe.
- `ceu/`: estrelas de verdade (catálogo XHIP), Via Láctea e nuvens.
- `fontes/`, ícones, `capa.jpg` (imagem que aparece ao compartilhar o link) e `fundo.jpg` (fundo de quem não tem 3D). `capa-en.jpg` e `fundo-en.jpg` são as da página em inglês.
- `LICENCAS.txt`: o que é de outras pessoas e com qual licença.
- `fonte/`: tudo que gera o resto.

## Mudar um texto

- Nomes, frases e cores dos apps, e o e-mail: `fonte/web/src/dados.js`. O QR code do Pix sai desse mesmo e-mail.
- Abertura, contato e Pix da lista: `fonte/web/pagina.html`.
- Cartão do farol e avisos: `fonte/web/src/tela.js`.
- Inglês (`/en/`): `fonte/web/en.js` traduz a página; os títulos dos livros do farol estão em `EN`, em `fonte/arte/farol.py`, e `farol_en` é o farol com eles (assado e exportado como uma ilha); os apps têm nome e frase em `EN`, em `dados.js`; quando um app ganhar versão em inglês, entre em `TRADUZIDOS`.
- Livros e estantes da Biblioteca: `../biblioteca/acervo.json`. Rode antes `python3 biblioteca/ferramentas/monta.py`, que escreve o trecho da lista (detalhes em [../biblioteca/README.md](../biblioteca/README.md)).

Depois, monte de novo:

```
cd inicio/fonte/web
npm install
node monta.mjs
```

O comando escreve `index.html` e a pasta `inicio/`. A montagem confere o código do Pix com o exemplo do manual do Banco Central e para se não bater.

## Mudar ou criar uma ilha

As ilhas são desenhadas por código em `fonte/arte/` (um arquivo por ilha, com as peças comuns em `papel.py`) e iluminadas no Blender, sem abrir o programa. Precisa de Python 3.11:

```
cd inicio/fonte/arte
pip install bpy==5.0.1 "numpy<2" scipy opencv-python-headless pillow shapely contourpy fonttools brotli mapbox_earcut pyoidn
python ver.py xadrez dist=62 alvo=0,0,7 el=13      # prévia rápida, sai em ../ref/
python assa.py xadrez 2048 40 120                  # calcula a luz, uns 5 minutos
python exporta.py xadrez
cd ../web && node empacota.mjs xadrez && node monta.mjs
```

Para uma ilha nova, crie `fonte/arte/nome.py` com uma função `faz()` como as outras e acrescente o app em `dados.js`, em `APPS` e em `ILHAS`. No app novo, ponha o barco e os botões do fim como nos outros (procure por `barco`) e troque a “Próxima ilha” do vizinho: a ordem é a de `ILHAS`, sem o farol, e a última volta para Férias. O que se mexe na ilha fica em `fonte/web/src/vida.js`.

Cada app também é um livro na pilha do farol (`LIVROS`, em `fonte/arte/farol.py`). Livro novo pede luz nova para o farol, o de português (`farol`) e o de inglês (`farol_en`), e `python3 fonte/web/capa.py` refaz a imagem de compartilhar. A biblioteca lê os títulos e as cores da prateleira em `biblioteca/acervo.json`. A biologia usa `fonte/arte/pranchas.json`, que `fonte/arte/pranchas.py` recorta das pranchas do app (`biologia/img/pr/`).

`fonte/arte/estrelas.py` e `fonte/arte/letras.py` geram o céu e as fontes. `fonte/nuvem/nuvem.c` desenha as nuvens.

## Ícones dos apps

O desenho que fica na tela do celular depois de instalar também é papel recortado por código, em `fonte/arte/icones/`, e iluminado no Blender como as ilhas:

```
cd inicio/fonte/arte/icones
pip install imagequant               # além do que as ilhas pedem
python gera.py quimica rascunho      # prova pequena, sai em /tmp/icones
python gera.py quimica               # todos os tamanhos, direto na pasta do app, uns 4 minutos
python aberturas.py quimica          # telas que o iPhone mostra enquanto o app abre
```

- `desenhos.py` tem uma função por app; `base.py` cuida do papel, da luz e da câmera. O contorno do buraco negro da física é calculado por `buraco.py`, com a luz dobrada pela gravidade, e fica em `buraco.json`.
- `capas.py` faz as imagens de compartilhar de Férias e Poker. As versões em inglês das outras saem de `idiomas/capas.py`.
- `icone-180.png` é o do iPhone, que arredonda os cantos sozinho. `icone-192.png` e `icone-512.png` já vêm com os cantos. O `icone-mascara` é o que o Android recorta em círculo ou em outra forma, por isso tem mais folga em volta.
- Férias e Poker moram em outros repositórios. Deixe os dois ao lado deste (`../ferias` e `../poker`) e o `gera.py` guarda os ícones lá.
- O Android só troca o ícone de quem já instalou quando o endereço da imagem muda. A cada desenho novo, aumente o `?v=2` no `index.html` e no `manifest.webmanifest` do app; no xadrez, em `fonte/tools/monta_pwa.py`; na página inicial, em `fonte/web/pagina.html`; na biblioteca, em `ferramentas/pagina.html` e `ferramentas/monta.py`.
- No iPhone o ícone fica como estava no dia da instalação. Para ver o novo é preciso adicionar o app de novo.
