# Biblioteca

53 livros em oito estantes, com busca por assunto, no ar em https://th4r1k.github.io/biblioteca/. Cada livro é uma página inteira, que abre sozinha em `/biblioteca/<nome>/`.

As mesmas estantes aparecem em três lugares: na página da biblioteca, dentro da lista da página principal (`/#livros`) e na ilha (`/#biblioteca`), em que os livros da terceira prateleira são os de verdade.

## O que tem aqui

- `acervo.json`: o catálogo. Estante, nome, frase, cores, fonte e palavras de busca de cada livro.
- `<nome>/index.html`: os livros. Pode editar à mão: o que é da biblioteca fica entre marcas (`<!--topo-->`, `<!--fim-->`) e é refeito a cada montagem.
- `index.html`, `lista.html` (o trecho que entra na página principal), `estante.css`, `busca/`, `fontes/` e `LICENCAS.txt`: gerados. Não edite.
- `estante.js`: as abas e a busca.
- `leitor.js`: o índice preso no alto, avançar e voltar e o lugar onde a pessoa parou. Vale para todos; `"leitor": false` no `acervo.json` desliga. Se o livro tem barra ou índice próprio preso na tela, a tabela `LEITURA` em `monta.py` diz o que fazer com ele. Tudo fica no aparelho de quem lê (`localStorage`, chave `bib-leitura`).
- `ferramentas/pecas/<nome>.txt`: resumo, atalhos, perguntas e partes extras de cada livro, que `monta.py` põe na página com as cores dela. O formato está no começo de `ferramentas/pecas.py`. `pecas.js` e `pecas.css` fazem funcionar.
- `capas/`: a imagem que aparece ao compartilhar cada livro. `capa.jpg` e `ilha.webp` são fotos da ilha.
- `ferramentas/`: tudo que gera o resto.

## Pôr um livro novo

1. Copie a página para `biblioteca/nome-do-livro/index.html`. Precisa ser um arquivo só, com `<head>` e `<body>`.
2. Acrescente o livro em `acervo.json`, na estante certa.
3. Desenhe a capa em `ferramentas/desenhos.py`, num quadro de 100 por 100.
4. Monte:

```
cd biblioteca/ferramentas
npm install && pip install fonttools brotli beautifulsoup4 lxml      # só na primeira vez
python3 monta.py
cd ../../inicio/fonte/web && npm install && node monta.mjs           # a lista da página principal
```

5. Com `python3 -m http.server 8000` rodando na raiz do repositório, `python3 biblioteca/ferramentas/capas.py nome-do-livro` faz a imagem de compartilhar.

O número de livros também está escrito em `inicio/fonte/web/src/dados.js`; se não bater, `monta.mjs` avisa e para. A prateleira da ilha só muda se a ilha for assada de novo (`inicio/README.md`).

Se a página usar fontes do Google Fonts ou do Fontsource no jsDelivr, `monta.py` troca por cópias servidas aqui. Falta uma fonte? Ele diz qual pacote instalar.

## Como a busca funciona

Tudo acontece no aparelho de quem procura. `busca/indice.json` traz os capítulos de todos os livros, e há um arquivo por letra com as palavras do texto, baixado só quando alguém digita uma palavra com aquela letra. A busca ignora acentos, junta singular e plural e abre o livro no capítulo.

A regra que reduz as palavras está em dois lugares, `raiz()` em `estante.js` e em `ferramentas/texto.py`. Mudou uma, mude a outra.

## Outros idiomas

O português é a origem. O inglês fica em `/en/biblioteca/`, gerado por `monta.py` a partir da página em português: não edite nada lá à mão.

- `ferramentas/idiomas/en.json`: nome, frase e palavras de busca dos 53 livros, e as estantes.
- `ferramentas/idiomas/en/<livro>.json`: os trechos de um livro, português → inglês. Se o arquivo existe, o livro está em inglês; se não, a biblioteca em inglês abre o português e avisa.
- `ferramentas/idiomas/en/_pagina.json`: as frases da página da biblioteca. As dos scripts estão neles mesmos, em `t_('português', 'inglês')`.

Para traduzir um livro: `python3 idiomas.py en <livro> x` lista os trechos numerados; o mesmo comando, recebendo linhas `número<tab>tradução`, guarda. Depois, `python3 monta.py`. Quando o português muda, a montagem diz quais trechos ficaram sem tradução. O progresso de leitura é o mesmo nos dois idiomas.

A escolha do idioma fica em `localStorage.idioma`; com `en`, a página principal e a biblioteca abrem direto em inglês.
