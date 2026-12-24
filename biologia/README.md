# Compêndio de Biologia

Biologia em português, como app para o celular. No ar em https://th4r1k.github.io/biologia/

São 55 experimentos simulados com 165 missões, a árvore da vida com 208 espécies, a célula e o corpo humano em três dimensões, 62 treinos com resolução passo a passo, 56 problemas, 172 perguntas conceituais, 698 cartões, 339 palavras, 35 calculadoras e um livro de 64 capítulos com busca — um para cada palavra do código genético. O visual vem das cianotipias que Anna Atkins publicou em 1843, no primeiro livro ilustrado com fotografias: cada capítulo tem a prancha de um ser vivo, revelada no aparelho pelo processo de Herschel, e não desenhada.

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
| `js/cianotipo.js`, `js/broto.js`, `js/cena.js`, `js/raio.js` | as pranchas, o broto do progresso, as cenas e o desenho em três dimensões |
| `js/lab-*.js`, `js/laboratorio.js` | os 55 experimentos |
| `js/vida.js`, `js/arvore.js`, `js/celula.js`, `js/seres.js` | árvore da vida, célula, corpo e os seres de cada capítulo |
| `js/treinos*.js`, `js/problemas.js`, `js/perguntas.js`, `js/cartoes.js`, `js/palavras.js`, `js/praticar.js` | exercícios e as telas de prática |
| `js/contas.js`, `js/calcular.js`, `js/unidades.js`, `js/cor.js` | as 35 calculadoras, a caixa universal e as unidades |
| `js/livro.js`, `js/aberturas.js`, `js/desenhos.js` | leitor com busca, enganos comuns e figuras dos exercícios |
| `js/hoje.js`, `js/professor.js`, `js/partida.js` | início, professor, ajustes e a partida do app |
| `js/antes.js`, `js/aparelho.js`, `css/aparelho.css` | o que só existe na versão instalável |
| `livro/` | os 64 capítulos, um arquivo por capítulo |
| `dados/` | árvore da vida, corpo em três dimensões e o texto da busca |
| `img/pr/` | os mapas de sombra das 64 pranchas |
| `img/` | fotos dos experimentos, tiradas do próprio app |
| `katex/`, `fontes/` | fórmulas e letras, dentro do app |

As origens dos dados e as licenças estão em [`dados/CREDITOS.md`](dados/CREDITOS.md).
