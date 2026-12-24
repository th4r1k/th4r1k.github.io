# De onde vêm os dados

| Arquivo | Origem | O que foi feito |
| --- | --- | --- |
| `corpo.json`, `corpo/*.txt` | [BodyParts3D](https://lifesciencedb.jp/bp3d/), do Database Center for Life Science (Japão), licença [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en) | malhas simplificadas e agrupadas em oito sistemas, posições em inteiros de 16 bits e o arquivo em base64; é o corpo de um homem adulto. A tireoide, a medula e os nervos foram acrescentados para o app, e os nervos dos membros são esquemáticos |
| `vida.json` | árvore de parentesco montada para o app a partir das relações aceitas na literatura; datas aproximadas, na ordem de grandeza do [TimeTree](https://timetree.org) | 208 espécies escolhidas e descritas para o app |
| `busca.json` | texto dos capítulos em `livro/` | |
| `img/pr/*.webp` | mapas de sombra desenhados por código para o app | cada prancha é revelada no aparelho pelo processo de Herschel (1842), o mesmo que Anna Atkins usou em 1843 |
| `img/lab-*.webp` | fotos tiradas do próprio app | |

Os números que aparecem no livro e nos laboratórios vêm das fontes citadas em cada capítulo. As simulações são simplificadas de propósito: servem para entender o comportamento, não para calcular dose, diagnóstico ou projeto.

A licença CC BY-SA 2.1 JP do BodyParts3D exige que trabalhos derivados sejam distribuídos sob a mesma licença: o modelo e os arquivos em `dados/corpo/` seguem essa licença.
