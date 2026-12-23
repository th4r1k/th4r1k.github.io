"""motor/stockfish.js: Stockfish 10 (stockfish.js 10.0.2, GPLv3) com o binário WebAssembly embutido, para carregar num arquivo só.
Uso: npm pack stockfish.js@10.0.2, descompactar e rodar gera_motor.py <pasta package>."""
import base64, os, sys
A=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D=sys.argv[1]+'/'; j=open(D+'stockfish.wasm.js',encoding='utf-8').read(); w=base64.b64encode(open(D+'stockfish.wasm','rb').read()).decode()
a='{locateFile:function(e){return e},'; assert j.count(a)==1
j=j.replace(a,'{wasmBinary:self.SF_BIN,locateFile:function(e){return e},')
i=j.index('*/')+2
o=j[:i].replace(' */',' *\n * Modificado em 22/12/2026: o binário stockfish.wasm, sem alterações, vai embutido abaixo em base64.\n * Código-fonte: https://github.com/niklasf/stockfish.js (etiqueta v10.0.2) e https://github.com/ddugovic/Stockfish\n * Licença: https://www.gnu.org/licenses/gpl-3.0.html\n */')+'\nself.SF_BIN=(function(){var s=atob("'+w+'"),n=s.length,b=new Uint8Array(n);while(n--)b[n]=s.charCodeAt(n);return b})();\n'+j[i:].lstrip()
open(A+'/motor/stockfish.js','w',encoding='utf-8').write(o); print(len(o)//1024,'KB'); print(o[:900])
