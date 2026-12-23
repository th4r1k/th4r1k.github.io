# De onde vêm os dados

| Arquivo | Origem | O que foi feito |
| --- | --- | --- |
| `sol.json` | Atlas do centro do disco solar, espectrômetro do telescópio McMath-Pierce, Kitt Peak, na versão distribuída com a biblioteca [ISPy](https://github.com/ISP-SST/ISPy) | recorte de 388 a 692 nm, em médias de 0,005 nm |
| `nuclideos.json` | Avaliação [NUBASE2020](https://www-nds.iaea.org/amdc/) | só estados fundamentais, com meia-vida, decaimento e energia de ligação |
| `supernovas.json` | [Pantheon+](https://github.com/PantheonPlusSH0ES/DataRelease) | médias por faixa de desvio para o vermelho |
| `estrelas.json` | Catálogo Hipparcos ampliado (XHIP, Anderson e Francis, 2012), distribuído com a biblioteca [d3-celestial](https://github.com/ofrohn/d3-celestial) | 3.232 estrelas visíveis a olho nu e as linhas de 14 constelações |
| `busca.json` | texto dos capítulos em `livro/` | |

As linhas de emissão dos gases seguem as tabelas do NIST, e as constantes, o CODATA 2022.

## Licença da d3-celestial (BSD de 3 cláusulas)

```
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## Licença da ISPy (MIT)

```
MIT License

Copyright (c) 2019 The ISPy developers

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
