# Compêndio de Física

Física em português, como app para o celular. No ar em https://th4r1k.github.io/fisica/

São 40 experimentos para mexer com os dedos, com 121 missões, 30 treinos com resolução passo a passo, 32 problemas, 160 perguntas conceituais, 38 estimativas, 208 cartões, uma calculadora que entende unidades, 167 fórmulas que se resolvem para qualquer letra e um livro de 51 capítulos com busca. O visual vem das fotografias estroboscópicas em preto e prata, e cor só aparece quando é física: o livro é o espectro real do Sol cortado em 51 faixas.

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
| `js/cena.js`, `js/lab-*.js`, `js/escalas.js` | cenas e experimentos |
| `js/laboratorio.js` | telas do laboratório |
| `js/treinos.js`, `js/problemas.js`, `js/perguntas.js`, `js/estimativas.js`, `js/cartoes.js`, `js/praticar.js` | exercícios e as telas de prática |
| `js/unidades.js`, `js/formulas.js`, `js/calcular.js` | contas com unidades, fórmulas e calculadora |
| `js/livro.js`, `js/aberturas.js`, `js/sol.js` | leitor com busca e o espectro do Sol |
| `js/hoje.js`, `js/professor.js` | início, professor e ajustes |
| `js/antes.js`, `js/aparelho.js`, `css/aparelho.css` | o que só existe na versão instalável |
| `livro/` | os 51 capítulos, um arquivo por capítulo |
| `dados/` | espectro do Sol, núcleos, supernovas, estrelas e o texto da busca |
| `img/` | fotos dos experimentos, tiradas do próprio app |
| `katex/`, `fontes/` | fórmulas e letras, dentro do app |
| `icones/`, `abertura/` | ícones e telas de abertura do iPhone, desenhados em [`inicio/fonte/arte/icones/`](../inicio/fonte/arte/icones/) |

Depois de mudar qualquer arquivo, e antes do commit, rode:

```
python3 ferramentas/versao.py
```

Ele atualiza a lista do `sw.js`. Quem já instalou recebe um aviso de versão nova e baixa só o que mudou.

## Créditos e licenças

- Fórmulas: [KaTeX](https://katex.org) 0.19.1, licença MIT (`katex/LICENSE`).
- Letras: National Park e STIX Two Text, sob a SIL Open Font License 1.1 (`fontes/OFL.txt`).
- Dados: a origem e a licença de cada arquivo estão em [`dados/CREDITOS.md`](dados/CREDITOS.md).
- O texto e o código foram escritos com o Claude. As contas dos exercícios foram conferidas por programa. Os fatos recentes do livro foram conferidos em dezembro de 2026.
