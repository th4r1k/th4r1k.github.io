# th4r1k.github.io

Site publicado pelo GitHub Pages.

- `calistenia/`: app de treino de calistenia, no ar em https://th4r1k.github.io/calistenia/
- `fisica/`: compêndio de física, com laboratório, exercícios, calculadora com unidades e livro, no ar em https://th4r1k.github.io/fisica/ (detalhes em [fisica/README.md](fisica/README.md))
- `japones/`: guia de japonês em português, no ar em https://th4r1k.github.io/japones/ (detalhes em [japones/README.md](japones/README.md))
- `matematica/`: compêndio de matemática, com provas que se movem, laboratórios, exercícios, calculadora e livro, no ar em https://th4r1k.github.io/matematica/ (detalhes em [matematica/README.md](matematica/README.md))
- `xadrez/`: app de xadrez, com jogo, treino, análise e guia, no ar em https://th4r1k.github.io/xadrez/ (detalhes em [xadrez/README.md](xadrez/README.md))

Os apps não têm dependências nem servidor. O que cada pessoa registra fica no navegador dela (localStorage e IndexedDB) e não passa por este repositório.

O `sw.js` de cada pasta guarda o app no aparelho para abrir sem internet. Para atualizar o de calistenia, basta subir o `index.html` novo: quem estiver conectado recebe na próxima vez que abrir. No de japonês, rode antes `python3 japones/ferramentas/versao.py`. No de matemática, rode antes `python3 matematica/ferramentas/versao.py`. No de física, `python3 fisica/ferramentas/versao.py`. O de xadrez é montado a partir de `xadrez/fonte/`.
