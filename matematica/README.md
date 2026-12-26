# Compêndio de Matemática

Matemática em português, como app para o celular. No ar em https://th4r1k.github.io/matematica/

São 24 provas que se movem, 43 laboratórios, exercícios sem fim em 96 assuntos com resolução passo a passo, 98 problemas, 102 cartões, uma calculadora que mostra os passos e um livro de 42 capítulos com busca. O visual vem dos *Elementos* de Euclides coloridos por Oliver Byrne em 1847.

## Instalar

- **iPhone:** abra o endereço no Safari, toque em Compartilhar e em "Adicionar à Tela de Início". Abra pelo ícone uma vez com internet; depois ele funciona sem sinal.
- **Android:** abra no Chrome, no Edge ou no Samsung Internet e toque em "Instalar". No Firefox, use o menu, em "Instalar" ou "Adicionar à tela inicial".
- **Computador:** no Chrome e no Edge, toque em "Instalar"; no Safari do Mac, use Arquivo, Adicionar ao Dock.

## Onde ficam os dados

O progresso fica só no aparelho (localStorage, com uma segunda cópia no IndexedDB) e não passa por este repositório. Nos ajustes, "Guardar cópia" gera um arquivo e "Trazer cópia" junta esse arquivo ao que já existe; em cada item vale o registro mais recente. O progresso feito na versão que roda dentro do Claude vem por código: "Copiar código" lá, "Usar um código" aqui.

"Perguntar ao Claude" abre uma conversa nova no Claude com a pergunta pronta, e também a copia. Nada é enviado antes disso.

## Como mexer

Não há dependências nem etapa de compilação. Para testar, rode `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

| Pasta | O que tem |
| --- | --- |
| `index.html` | moldura do app e índice do livro |
| `js/base.js` | estado, rotas, texto com fórmulas |
| `js/algebra.js` | leitura e contas com expressões: derivada, integral, equações |
| `js/figura.js`, `js/provas.js`, `js/lab-*.js` | figuras, provas e laboratórios |
| `js/treinos*.js`, `js/problemas.js`, `js/praticar.js` | exercícios, problemas e as telas de prática |
| `js/calcular.js`, `js/livro.js`, `js/hoje.js` | calculadora, leitor com busca, início e ajustes |
| `js/aparelho.js`, `css/aparelho.css` | o que só existe na versão instalável |
| `livro/` | os 42 capítulos, um arquivo por capítulo |
| `dados/busca.json` | texto usado na busca |
| `katex/`, `fontes/` | fórmulas e letras, dentro do app |
| `icones/`, `abertura/` | ícones e telas de abertura do iPhone, desenhados em [`inicio/fonte/arte/icones/`](../inicio/fonte/arte/icones/) |

Depois de mudar qualquer arquivo, e antes do commit, rode:

```
python3 ferramentas/versao.py
```

Ele atualiza a lista do `sw.js`. Quem já instalou recebe um aviso de versão nova e baixa só o que mudou.

## Créditos e licenças

- Fórmulas: [KaTeX](https://katex.org) 0.16.22, licença MIT (`katex/LICENSE`).
- Letras: Libre Caslon Display e Source Serif 4, sob a SIL Open Font License 1.1 (`fontes/OFL.txt`).
- O texto e o código foram escritos com o Claude. As respostas dos exercícios foram conferidas por programa. Os resultados de 2026 citados no capítulo 42 trazem a data e as fontes.
