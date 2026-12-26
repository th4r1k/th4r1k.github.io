# Guia Completo de Japonês

Japonês em português, do hiragana ao N1, como app para o celular. No ar em https://th4r1k.github.io/japones/

São 46 estações de conteúdo, revisão espaçada (FSRS), dez treinos, com escrita à mão conferida traço a traço, um professor que usa o Claude, textos com furigana e um dicionário com 2.136 kanji e 5.166 palavras.

## Instalar

- **iPhone:** abra o endereço no Safari, toque em Compartilhar e em "Adicionar à Tela de Início". Abra pelo ícone uma vez com internet; depois ele funciona sem sinal.
- **Android:** abra no Chrome, no Edge ou no Samsung Internet e toque em "Instalar". No Firefox, use o menu, em "Instalar" ou "Adicionar à tela inicial".
- **Computador:** no Chrome e no Edge, toque em "Instalar"; no Safari do Mac, use Arquivo, Adicionar ao Dock.

## Voz

O guia lê as palavras e as frases com uma voz própria, que roda no aparelho e funciona sem internet: `js/voz.js` transforma o texto em sons com a queda de tom de cada palavra, `voz/motor.js` gera o áudio e um `<audio>` toca. A voz do sistema fica de reserva, para navegadores sem WebAssembly SIMD (antes do iOS 16.4) ou para quem a escolher em Ajustes.

## Onde ficam os dados

O progresso fica só no aparelho (localStorage, com uma segunda cópia no IndexedDB) e não passa por este repositório. Em Ajustes, "Guardar cópia" gera um arquivo e "Trazer cópia" junta esse arquivo ao que já existe, ficando com o registro mais recente de cada cartão.

O professor abre o pedido pronto no app do Claude. Quem preferir a resposta dentro do guia pode guardar uma chave da API da Anthropic em Ajustes: ela fica no localStorage do aparelho, fora da cópia do progresso, e só é enviada a `api.anthropic.com`. Os apps publicados em `th4r1k.github.io` dividem o mesmo armazenamento, então não publique ali código de terceiros em que você não confie.

## Como mexer

Não há dependências nem etapa de compilação. Para testar, rode `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

| Pasta | O que tem |
| --- | --- |
| `index.html` | início, mapa da rede e moldura do app |
| `css/`, `js/` | aparência e código; `js/aparelho.js` reúne o que só existe na versão instalável |
| `conteudo/` | o texto das estações, um arquivo por linha |
| `data/` | palavras, kanji, textos, radicais e traços |
| `voz/` | a voz que lê as palavras e as frases: motor, rede e leituras com entonação |
| `fontes/` | fontes reduzidas aos caracteres usados |
| `icones/`, `abertura/` | ícones e telas de abertura do iPhone, desenhados em [`inicio/fonte/arte/icones/`](../inicio/fonte/arte/icones/) |

Depois de mudar qualquer arquivo, e antes do commit, rode:

```
python3 ferramentas/versao.py
```

Ele atualiza a lista do `sw.js`. Quem já instalou recebe um aviso de versão nova e baixa só o que mudou.

## Créditos e licenças

- Kanji e palavras: [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) e [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html), do Electronic Dictionary Research and Development Group, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). As traduções para o português foram feitas para este guia. `data/kanji.json`, `data/palavras.json` e `data/radicais.json` seguem a mesma licença.
- Traços: [KanjiVG](https://kanjivg.tagaini.net), de Ulrich Apel, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Os arquivos `data/tracos-*.json` seguem a mesma licença.
- Voz: [chibi-tts](https://github.com/simulacra-inc/chibi-tts) e [chibi-runtime](https://github.com/simulacra-inc/chibi-runtime), da Simulacra, Apache 2.0. A entonação foi calculada com o Open JTalk e os dicionários NAIST-jdic e UniDic, BSD. Textos das licenças em `voz/LICENCAS.txt`.
- Níveis do JLPT: listas não oficiais de Jonathan Waller, [tanos.co.uk](http://www.tanos.co.uk/jlpt/).
- Fontes: Hind, Zen Kaku Gothic New, Klee One e DotGothic16, sob a SIL Open Font License 1.1 (`fontes/OFL.txt`).
