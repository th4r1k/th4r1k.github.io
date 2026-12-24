# th4r1k.github.io

Site publicado pelo GitHub Pages.

A página principal (`index.html` e `inicio/`) é um arquipélago de papel em 3D, em que cada ilha leva a um app. Ela também traz o contato e o Pix (detalhes em [inicio/README.md](inicio/README.md)).

- `biblioteca/`: 53 livros em oito estantes, com busca por assunto, no ar em https://th4r1k.github.io/biblioteca/ (detalhes em [biblioteca/README.md](biblioteca/README.md))
- `biologia/`: compêndio de biologia, com experimentos, árvore da vida, célula e corpo humano em 3D, exercícios, calculadora e livro, no ar em https://th4r1k.github.io/biologia/ (detalhes em [biologia/README.md](biologia/README.md))
- `calistenia/`: app de treino de calistenia, no ar em https://th4r1k.github.io/calistenia/
- `fisica/`: compêndio de física, com laboratório, exercícios, calculadora com unidades e livro, no ar em https://th4r1k.github.io/fisica/ (detalhes em [fisica/README.md](fisica/README.md))
- `japones/`: guia de japonês em português, no ar em https://th4r1k.github.io/japones/ (detalhes em [japones/README.md](japones/README.md))
- `matematica/`: compêndio de matemática, com provas que se movem, laboratórios, exercícios, calculadora e livro, no ar em https://th4r1k.github.io/matematica/ (detalhes em [matematica/README.md](matematica/README.md))
- `quimica/`: compêndio de química, com bancada de experimentos, tabela periódica, moléculas em 3D, exercícios, calculadora e livro, no ar em https://th4r1k.github.io/quimica/ (detalhes em [quimica/README.md](quimica/README.md))
- `xadrez/`: app de xadrez, com jogo, treino, análise e guia, no ar em https://th4r1k.github.io/xadrez/ (detalhes em [xadrez/README.md](xadrez/README.md))

Poker (https://th4r1k.github.io/poker/) e Férias (https://th4r1k.github.io/ferias/) ficam em repositórios próprios.

Os apps não têm dependências nem servidor. O que cada pessoa registra fica no navegador dela (localStorage e IndexedDB) e não passa por este repositório.

O `sw.js` de cada pasta guarda o app no aparelho para abrir sem internet (a biblioteca ainda não tem o dela). Para atualizar o de calistenia, basta subir o `index.html` novo: quem estiver conectado recebe na próxima vez que abrir. No de japonês, rode antes `python3 japones/ferramentas/versao.py`. No de matemática, rode antes `python3 matematica/ferramentas/versao.py`. No de física, `python3 fisica/ferramentas/versao.py`. No de química, `python3 quimica/ferramentas/versao.py`. No de biologia, `python3 biologia/ferramentas/versao.py`. O de xadrez é montado a partir de `xadrez/fonte/`.
