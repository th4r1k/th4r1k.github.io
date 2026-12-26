# Compêndio de Química

Química em português, como app para o celular. No ar em https://th4r1k.github.io/quimica/

São 43 experimentos simulados, com 129 missões, a tabela dos 118 elementos, 172 moléculas em 3D, uma prancheta que dá nome ao que se desenha, 50 treinos com resolução passo a passo, 52 problemas, 119 perguntas conceituais, 267 cartões, 18 calculadoras e um livro de 53 capítulos com busca. O visual vem das figuras que Friedlieb Runge fez em 1855 pingando tinta em papel de filtro: cada capítulo tem a mancha de uma substância, e ela é simulada, não desenhada.

## Instalar

- **iPhone:** abra o endereço no Safari, toque em Compartilhar e em "Adicionar à Tela de Início". Abra pelo ícone uma vez com internet; depois ele funciona sem sinal.
- **Android:** abra no Chrome, no Edge ou no Samsung Internet e toque em "Instalar". No Firefox, use o menu, em "Instalar" ou "Adicionar à tela inicial".
- **Computador:** no Chrome e no Edge, toque em "Instalar"; no Safari do Mac, use Arquivo, Adicionar ao Dock.

Precisa do iOS 17.5 ou mais novo, ou de um Chrome de 2024 em diante.

## Onde ficam os dados

O progresso fica só no aparelho (localStorage, com uma segunda cópia no IndexedDB) e não passa por este repositório. Nos ajustes, "Guardar cópia" gera um arquivo e "Trazer cópia" junta esse arquivo ao que já existe; em cada item vale o registro mais recente. O progresso feito na versão que roda dentro do Claude vem por código: "Copiar meu progresso" lá, "Usar um código" aqui.

"Perguntar no Claude" abre uma conversa nova no Claude com a pergunta pronta, e também a copia. Nada é enviado antes disso.

## Como mexer

Não há dependências nem etapa de compilação. Para testar, rode `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

| Pasta | O que tem |
| --- | --- |
| `index.html` | moldura do app e índice do livro |
| `js/base.js` | progresso, rotas, números e texto com fórmulas |
| `js/papel.js`, `js/pigmentos.js`, `js/manchas.js` | as manchas: o papel, a coluna de cromatografia e a tinta de cada capítulo |
| `js/cena.js`, `js/vidraria.js`, `js/modelo3d.js`, `js/lab-*.js` | cenas, vidros, moléculas em 3D e experimentos |
| `js/bancada.js` | telas da bancada |
| `js/elementos.js`, `js/materia.js`, `js/nomeia.js`, `js/prancheta.js` | tabela, elementos, moléculas, nomes e a prancheta |
| `js/treinos.js`, `js/treinos2.js`, `js/problemas.js`, `js/perguntas.js`, `js/cartoes.js`, `js/praticar.js` | exercícios e as telas de prática |
| `js/quimica.js`, `js/unidades.js`, `js/calcular.js` | contas de química, unidades e calculadoras |
| `js/livro.js`, `js/aberturas.js` | leitor com busca |
| `js/hoje.js`, `js/professor.js` | início, professor e ajustes |
| `js/antes.js`, `js/aparelho.js`, `css/aparelho.css` | o que só existe na versão instalável |
| `livro/` | os 53 capítulos, um arquivo por capítulo |
| `dados/` | elementos, moléculas, vibrações, orbitais, filmes de reações, desafios e o texto da busca |
| `img/` | fotos dos experimentos, tiradas do próprio app |
| `katex/`, `fontes/` | fórmulas e letras, dentro do app |
| `icones/`, `abertura/` | ícones e telas de abertura do iPhone, desenhados em [`inicio/fonte/arte/icones/`](../inicio/fonte/arte/icones/) |

Depois de mudar qualquer arquivo, e antes do commit, rode:

```
python3 ferramentas/versao.py
```

Ele atualiza a lista do `sw.js`. Quem já instalou recebe um aviso de versão nova e baixa só o que mudou.

## Créditos e licenças

- Fórmulas: [KaTeX](https://katex.org) 0.16.22, licença MIT (`katex/LICENSE`).
- Letras: Texturina, Ysabeau Office e Literata, sob a SIL Open Font License 1.1 (`fontes/OFL.txt`).
- Dados: a origem e a licença de cada arquivo estão em [`dados/CREDITOS.md`](dados/CREDITOS.md).
- O texto e o código foram escritos com o Claude. As contas dos exercícios foram conferidas por programa. Os fatos recentes do livro foram conferidos em dezembro de 2026.
