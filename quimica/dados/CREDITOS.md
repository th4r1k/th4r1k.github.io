# De onde vêm os dados

| Arquivo | Origem | O que foi feito |
| --- | --- | --- |
| `elementos.json` | biblioteca [mendeleev](https://github.com/lmmentel/mendeleev) 1.4, que reúne o CRC Handbook e tabelas de raios, eletronegatividades e abundâncias; massas atômicas da [CIAAW](https://www.ciaaw.org), com a revisão de 2024; linhas espectrais de R. Kurucz e do [NIST](https://www.nist.gov/pml/atomic-spectra-database) | textos escritos para o app; intensidades das linhas calculadas para uma chama ou um arco quente, exceto nos gases nobres, mercúrio, cádmio e zinco, que são as observadas |
| `moleculas.json` | desenho feito com o [RDKit](https://www.rdkit.org); forma, cargas e dipolo calculados com o método GFN2-xTB ([tblite](https://github.com/tblite/tblite)); pontos de fusão e ebulição da biblioteca [chemicals](https://github.com/CalebBell/chemicals) | lista e textos escritos para o app |
| `vibracoes.json` | calculado para o app com o [PySCF](https://pyscf.org), em B3LYP/6-31G* | modos de vibração e intensidade no infravermelho |
| `orbitais.json` | calculado para o app com o PySCF, em HF/6-31G sobre geometrias B3LYP/6-31G* | coeficientes para o aparelho desenhar |
| `filmes.json` | calculado para o app: caminhos de reação com GFN2-xTB e energias com o PySCF, em M06-2X/def2-SVPD | formas e energia ao longo do caminho |
| `desafios.json` | escrito para o app, com os desenhos conferidos pelo RDKit | |
| `busca.json` | texto dos capítulos em `livro/` | |

As constantes seguem o CODATA 2022. Calores de formação e entropias seguem o CRC Handbook e as tabelas ATcT.

## Licença da mendeleev e da chemicals (MIT)

```
Copyright (c) 2015 Lukasz Mentel
Copyright (C) 2016, 2017, 2018, 2019, 2020, 2021 Caleb Bell <Caleb.Andrew.Bell@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
