# Página principal

O arquipélago de papel que abre em https://th4r1k.github.io/. Cada ilha leva a um app do site. O farol, em cima dos dez livros, traz o contato e o Pix.

Quem não quer navegar abre a lista. Nela, a Biblioteca se abre ali mesmo, com busca, estantes e livros. Quem está num aparelho sem WebGL 2, ou com o JavaScript desligado, vê a lista direto. A página não usa cookies, não guarda nada no aparelho e não busca nada fora deste site.

Endereços que abrem num lugar certo: `/#fisica` (ou o nome de qualquer ilha), `/#farol`, `/#lista`, `/#livros` (a lista com a Biblioteca aberta), `/#contato`, `/#pix`.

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

Para uma ilha nova, crie `fonte/arte/nome.py` com uma função `faz()` como as outras e acrescente o app em `dados.js`, em `APPS` e em `ILHAS`. O que se mexe na ilha fica em `fonte/web/src/vida.js`.

Cada app também é um livro na pilha do farol (`LIVROS`, em `fonte/arte/farol.py`). Livro novo pede luz nova para o farol, o de português (`farol`) e o de inglês (`farol_en`), e `python3 fonte/web/capa.py` refaz a imagem de compartilhar. A biblioteca lê os títulos e as cores da prateleira em `biblioteca/acervo.json`. A biologia usa `fonte/arte/pranchas.json`, que `fonte/arte/pranchas.py` recorta das pranchas do app (`biologia/img/pr/`).

`fonte/arte/estrelas.py` e `fonte/arte/letras.py` geram o céu e as fontes. `fonte/nuvem/nuvem.c` desenha as nuvens.
