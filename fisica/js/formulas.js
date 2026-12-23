'use strict';
/* formulas.js — as fórmulas do compêndio, num formato que o resolvedor entende.
   id | nome | capítulo | igualdade | variáveis (símbolo:nome:unidade:valor;…) | quando vale
   A primeira variável é a que começa como incógnita. */
{
  const F = String.raw`
velocidade-mruv|Velocidade com aceleração constante|5|v = v0 + a t|v:velocidade final:m/s;v0:velocidade inicial:m/s:5;a:aceleração:m/s²:2;t:tempo:s:6|
deslocamento-mruv|Deslocamento com aceleração constante|5|Ds = v0 t + 1/2 a t^2|Ds:deslocamento:m;v0:velocidade inicial:m/s:5;a:aceleração:m/s²:2;t:tempo:s:6|
torricelli|Equação de Torricelli|5|v^2 = v0^2 + 2 a Ds|v:velocidade final:m/s;v0:velocidade inicial:m/s:0;a:aceleração:m/s²:9,8;Ds:deslocamento:m:20|Não precisa do tempo.
alcance|Alcance do lançamento oblíquo|5|A = v0^2 sen(2 teta)/g|A:alcance:m;v0:velocidade inicial:m/s:25;teta:ângulo:°:45;g:gravidade:m/s²:9,8|Sem ar, com saída e chegada na mesma altura.
altura-maxima|Altura máxima do lançamento|5|H = v0^2 sen(teta)^2/(2 g)|H:altura máxima:m;v0:velocidade inicial:m/s:25;teta:ângulo:°:45;g:gravidade:m/s²:9,8|
circular|Movimento circular: velocidade|5|v = om r|v:velocidade:m/s;om:velocidade angular:rad/s:10;r:raio:m:0,3|
periodo|Período e velocidade angular|5|T = 2 pi/om|T:período:s;om:velocidade angular:rad/s:7,292e-5|
centripeta|Aceleração centrípeta|5|a_c = v^2/r|a_c:aceleração centrípeta:m/s²;v:velocidade:m/s:20;r:raio da curva:m:50|
segunda-lei|Segunda lei de Newton|6|F = m a|F:força resultante:N;m:massa:kg:1200;a:aceleração:m/s²:3|Massa constante.
peso|Peso|6|P = m g|P:peso:N;m:massa:kg:70;g:gravidade:m/s²:9,8|
atrito|Força de atrito|6|f = mi N|f:atrito:N;mi:coeficiente de atrito::0,4;N:força normal:N:700|No atrito estático, este é o valor máximo.
plano-inclinado|Bloco descendo um plano com atrito|6|a = g (sen(teta) - mi cos(teta))|a:aceleração:m/s²;g:gravidade:m/s²:9,8;teta:inclinação:°:30;mi:coeficiente de atrito::0,2|
atwood|Máquina de Atwood|6|a = g (m1 - m2)/(m1 + m2)|a:aceleração:m/s²;g:gravidade:m/s²:9,8;m1:massa maior:kg:3;m2:massa menor:kg:2|Fio e polia sem massa nem atrito.
arrasto|Arrasto do ar|6|F = 1/2 ro C A v^2|F:arrasto:N;ro:densidade do ar:kg/m³:1,2;C:coeficiente de arrasto::0,3;A:área de frente:m²:2,2;v:velocidade:km/h:100|Escoamento rápido, com turbulência atrás do corpo.
terminal|Velocidade terminal|6|v = raiz(2 m g/(ro C A))|v:velocidade terminal:m/s;m:massa:kg:80;g:gravidade:m/s²:9,8;ro:densidade do ar:kg/m³:1,2;C:coeficiente de arrasto::1;A:área de frente:m²:0,7|
curva-inclinada|Curva inclinada sem atrito|6|tg(teta) = v^2/(r g)|teta:inclinação:°;v:velocidade:km/h:80;r:raio da curva:m:200;g:gravidade:m/s²:9,8|
mola|Lei de Hooke|6|F = k x|F:força da mola:N;k:constante da mola:N/m:200;x:deformação:cm:5|Até o limite elástico.
trabalho|Trabalho de uma força constante|7|W = F d cos(teta)|W:trabalho:J;F:força:N:50;d:deslocamento:m:10;teta:ângulo entre os dois:°:30|
cinetica|Energia cinética|7|K = 1/2 m v^2|K:energia cinética:J;m:massa:kg:1200;v:velocidade:km/h:72|Velocidades muito menores que a da luz.
potencial|Energia potencial gravitacional|7|U = m g h|U:energia potencial:J;m:massa:kg:60;g:gravidade:m/s²:9,8;h:altura:m:10|Perto da superfície.
elastica|Energia de uma mola|7|U = 1/2 k x^2|U:energia:J;k:constante da mola:N/m:200;x:deformação:cm:10|
potencia|Potência média|7|P = W/Dt|P:potência:W;W:energia ou trabalho:kJ:500;Dt:intervalo de tempo:min:2|
potencia-forca|Potência de uma força|7|P = F v|P:potência:kW;F:força:N:600;v:velocidade:km/h:90|
queda|Velocidade depois de uma queda|7|v = raiz(2 g h)|v:velocidade:m/s;g:gravidade:m/s²:9,8;h:altura:m:20|Sem resistência do ar. Vale também para a água que sai de um furo.
momento|Momento linear|8|p = m v|p:momento:kg m/s;m:massa:kg:0,45;v:velocidade:m/s:30|
impulso|Impulso|8|F Dt = m Dv|F:força média:N;Dt:duração:ms:10;m:massa:g:450;Dv:mudança de velocidade:m/s:30|
inelastica|Colisão em que os corpos grudam|8|v = (m1 v1 + m2 v2)/(m1 + m2)|v:velocidade final:m/s;m1:massa 1:kg:1000;v1:velocidade 1:m/s:20;m2:massa 2:kg:1500;v2:velocidade 2:m/s:0|
foguete|Equação do foguete|8|Dv = u ln(m0/m1)|Dv:ganho de velocidade:km/s;u:velocidade dos gases:km/s:4,4;m0:massa inicial:t:500;m1:massa final:t:120|Sem gravidade nem ar. É a equação de Tsiolkovsky.
torque|Torque|9|tau = F d sen(teta)|tau:torque:N m;F:força:N:80;d:distância ao eixo:cm:25;teta:ângulo:°:90|
rotacao|Segunda lei para rotações|9|tau = I alfa|tau:torque:N m;I:momento de inércia:kg m²:0,5;alfa:aceleração angular:rad/s²:4|
cinetica-rotacao|Energia de rotação|9|K = 1/2 I om^2|K:energia:J;I:momento de inércia:kg m²:0,5;om:velocidade angular:rpm:300|
momento-angular|Momento angular|9|L = I om|L:momento angular:J s;I:momento de inércia:kg m²:3;om:velocidade angular:rad/s:6|
rolamento|Rolar rampa abaixo|9|v = raiz(2 g h/(1 + b))|v:velocidade no fim:m/s;g:gravidade:m/s²:9,8;h:altura:m:1;b:fração I/(m r²)::0,4|b vale 2/5 na esfera, 1/2 no cilindro e 1 no anel.
steiner|Teorema dos eixos paralelos|9|I = I_cm + M d^2|I:momento de inércia no novo eixo:kg m²;I_cm:pelo centro de massa:kg m²:0,2;M:massa:kg:2;d:distância entre os eixos:m:0,5|
precessao|Precessão do giroscópio|9|om_p = m g d/(I om)|om_p:velocidade da precessão:rad/s;m:massa:kg:0,5;g:gravidade:m/s²:9,8;d:distância ao apoio:cm:5;I:momento de inércia:kg m²:5e-4;om:rotação própria:rad/s:200|
alavanca|Alavanca|10|F1 d1 = F2 d2|F1:força aplicada:N;d1:braço da força:cm:150;F2:carga:N:900;d2:braço da carga:cm:20|
gravitacao|Lei da gravitação universal|11|F = G m1 m2/r^2|F:força:N;m1:massa 1:kg:5,972e24;m2:massa 2:kg:7,346e22;r:distância entre os centros:km:384400|
campo-g|Gravidade na superfície|11|g = G M/r^2|g:gravidade:m/s²;M:massa do astro:kg:5,972e24;r:raio:km:6371|
orbital|Velocidade orbital|11|v = raiz(G M/r)|v:velocidade:km/s;M:massa central:kg:5,972e24;r:raio da órbita:km:6780|Órbita circular.
escape|Velocidade de escape|11|v = raiz(2 G M/r)|v:velocidade de escape:km/s;M:massa do astro:kg:5,972e24;r:distância ao centro:km:6371|
kepler|Terceira lei de Kepler|11|T^2 = 4 pi^2 a^3/(G M)|T:período:dias;a:semieixo maior:UA:1;M:massa central:kg:1,98841e30|
vis-viva|Velocidade em qualquer ponto da órbita|11|v^2 = G M (2/r - 1/a)|v:velocidade:km/s;M:massa central:kg:1,98841e30;r:distância agora:UA:0,983;a:semieixo maior:UA:1|
massa-mola|Período do sistema massa-mola|12|T = 2 pi raiz(m/k)|T:período:s;m:massa:kg:0,5;k:constante da mola:N/m:200|
pendulo|Período do pêndulo simples|12|T = 2 pi raiz(L/g)|T:período:s;L:comprimento:m:1;g:gravidade:m/s²:9,8|Amplitudes pequenas, até uns 15°.
mhs|Posição no movimento harmônico|12|x = A cos(om t + fi)|x:posição:cm;A:amplitude:cm:10;om:velocidade angular:rad/s:4;t:tempo:s:2;fi:fase inicial:rad:0|
velocidade-mhs|Velocidade máxima no MHS|12|v = A om|v:velocidade máxima:m/s;A:amplitude:cm:10;om:velocidade angular:rad/s:4|
amortecido|Amplitude amortecida|12|A = A0 exp(-b t/(2 m))|A:amplitude:cm;A0:amplitude inicial:cm:10;b:coeficiente de amortecimento:kg/s:0,1;t:tempo:s:10;m:massa:kg:0,5|
young|Módulo de Young|15|F/A = E DL/L0|F:força:N;A:área da seção:mm²:2;E:módulo de Young:GPa:200;DL:alongamento:mm:1;L0:comprimento:m:2|
flambagem|Carga de flambagem de Euler|15|P = pi^2 E I/(K L)^2|P:carga crítica:kN;E:módulo de Young:GPa:200;I:momento da seção:cm⁴:50;K:fator de apoio::1;L:comprimento:m:3|K vale 1 com pontas articuladas e 0,5 com pontas engastadas.
pressao-fundo|Pressão num líquido|16|p = p0 + ro g h|p:pressão:kPa;p0:pressão na superfície:kPa:101,325;ro:densidade do líquido:kg/m³:1000;g:gravidade:m/s²:9,8;h:profundidade:m:10|
empuxo|Empuxo de Arquimedes|16|E = ro V g|E:empuxo:N;ro:densidade do fluido:kg/m³:1000;V:volume submerso:L:5;g:gravidade:m/s²:9,8|
prensa|Prensa hidráulica|16|F1/A1 = F2/A2|F1:força no êmbolo menor:N;A1:área menor:cm²:5;F2:força no êmbolo maior:N:10000;A2:área maior:cm²:200|
continuidade|Equação da continuidade|16|A1 v1 = A2 v2|v2:velocidade na saída:m/s;A1:área na entrada:cm²:10;v1:velocidade na entrada:m/s:1;A2:área na saída:cm²:2|Fluido que não se comprime.
bernoulli|Bernoulli na horizontal|16|p1 - p2 = 1/2 ro (v2^2 - v1^2)|p1:pressão 1:kPa;p2:pressão 2:kPa:100;ro:densidade:kg/m³:1000;v1:velocidade 1:m/s:2;v2:velocidade 2:m/s:6|Sem viscosidade, na mesma altura.
reynolds|Número de Reynolds|16|Re = ro v L/eta|Re:número de Reynolds:;ro:densidade:kg/m³:1000;v:velocidade:m/s:1;L:tamanho típico:cm:2;eta:viscosidade:mPa s:1|Num cano, a turbulência começa por volta de 2 300.
stokes|Arrasto de Stokes|16|F = 6 pi eta r v|F:arrasto:N;eta:viscosidade:Pa s:1,5;r:raio da esfera:mm:2;v:velocidade:mm/s:5|Só com Reynolds bem menor que 1.
poiseuille|Vazão num tubo fino|16|Q = pi r^4 Dp/(8 eta L)|Q:vazão:mL/s;r:raio do tubo:mm:1;Dp:diferença de pressão:kPa:10;eta:viscosidade:mPa s:3,5;L:comprimento:cm:10|Escoamento laminar.
laplace|Pressão dentro de uma gota|16|Dp = 2 gama/R|Dp:diferença de pressão:Pa;gama:tensão superficial:N/m:0,0728;R:raio:mm:1|Numa bolha de sabão, com duas faces, o valor dobra.
jurin|Subida num capilar|16|h = 2 gama cos(teta)/(ro g r)|h:altura:cm;gama:tensão superficial:N/m:0,0728;teta:ângulo de contato:°:0;ro:densidade:kg/m³:1000;g:gravidade:m/s²:9,8;r:raio do tubo:mm:0,5|
onda|Equação fundamental das ondas|17|v = lam f|v:velocidade:m/s;lam:comprimento de onda:m:0,78;f:frequência:Hz:440|
corda|Onda numa corda|17|v = raiz(T/mi)|v:velocidade:m/s;T:tensão na corda:N:70;mi:massa por comprimento:g/m:0,4|
harmonicos|Harmônicos de uma corda|17|f = n v/(2 L)|f:frequência:Hz;n:número do harmônico::1;v:velocidade da onda:m/s:420;L:comprimento:cm:65|Vale também para tubo aberto nas duas pontas.
doppler|Efeito Doppler do som|17|f = f0 (v + v_o)/(v - v_f)|f:frequência ouvida:Hz;f0:frequência emitida:Hz:440;v:velocidade do som:m/s:343;v_o:observador se aproximando:m/s:0;v_f:fonte se aproximando:m/s:30|Afastamento entra com sinal negativo.
mach|Cone de Mach|17|sen(teta) = v_s/v|teta:meia abertura do cone:°;v_s:velocidade do som:m/s:343;v:velocidade do objeto:m/s:686|
nivel-sonoro|Nível sonoro|18|b = 10 log(I/I0)|b:nível sonoro:dB;I:intensidade:W/m²:1e-5;I0:limiar de audição:W/m²:1e-12|
som-gas|Velocidade do som num gás|18|v = raiz(gama R T/M)|v:velocidade:m/s;gama:razão Cp/Cv::1,4;T:temperatura:°C:20;M:massa molar:g/mol:28,97|
dilatacao|Dilatação linear|19|DL = alfa L0 DT|DL:aumento do comprimento:mm;alfa:coeficiente de dilatação:1/K:1,2e-5;L0:comprimento inicial:m:30;DT:variação de temperatura:K:25|
calor-sensivel|Calor sensível|19|Q = m c DT|Q:calor:kJ;m:massa:kg:1;c:calor específico:J/(kg K):4186;DT:variação de temperatura:K:80|Sem mudança de fase.
calor-latente|Calor latente|19|Q = m L|Q:calor:kJ;m:massa:g:200;L:calor latente:kJ/kg:334|Durante a mudança de fase a temperatura não muda.
conducao|Condução de calor|19|P = k A DT/L|P:fluxo de calor:W;k:condutividade térmica:W/(m K):0,8;A:área:m²:2;DT:diferença de temperatura:K:15;L:espessura:mm:4|
stefan|Lei de Stefan-Boltzmann|19|P = eps sigma A T^4|P:potência irradiada:W;eps:emissividade::1;A:área:m²:1,7;T:temperatura:°C:33|
resfriamento|Resfriamento de Newton|19|T = T_a + (T0 - T_a) exp(-k t)|T:temperatura:°C;T_a:temperatura do ambiente:°C:25;T0:temperatura inicial:°C:90;k:constante de resfriamento:1/min:0,04;t:tempo:min:20|
gas-ideal|Gás ideal|20|P V = n R T|P:pressão:atm;V:volume:L:22,4;n:quantidade de matéria:mol:1;T:temperatura:K:273,15|
primeira-lei|Primeira lei da termodinâmica|20|DU = Q - W|DU:variação da energia interna:J;Q:calor recebido:J:500;W:trabalho feito pelo gás:J:200|
carnot|Rendimento de Carnot|20|eta = 1 - T_f/T_q|eta:rendimento máximo:%;T_f:temperatura fria:K:300;T_q:temperatura quente:K:800|Temperaturas sempre em kelvin.
otto|Rendimento do ciclo Otto|20|eta = 1 - r^(1 - gama)|eta:rendimento:%;r:taxa de compressão::10;gama:razão Cp/Cv::1,4|
entropia|Entropia a temperatura constante|20|DS = Q/T|DS:variação de entropia:J/K;Q:calor recebido:kJ:334;T:temperatura:K:273,15|Processo reversível.
isotermica|Trabalho isotérmico|20|W = n R T ln(V2/V1)|W:trabalho do gás:kJ;n:quantidade de matéria:mol:1;T:temperatura:K:300;V1:volume inicial:L:10;V2:volume final:L:20|
adiabatica|Transformação adiabática|20|P1 V1^gama = P2 V2^gama|P2:pressão final:atm;P1:pressão inicial:atm:1;V1:volume inicial:L:10;V2:volume final:L:1;gama:razão Cp/Cv::1,4|
vrms|Velocidade das moléculas|20|v = raiz(3 R T/M)|v:velocidade média quadrática:m/s;T:temperatura:K:300;M:massa molar:g/mol:28|
energia-interna|Energia interna de um gás|20|U = f/2 n R T|U:energia interna:kJ;f:graus de liberdade::3;n:quantidade de matéria:mol:1;T:temperatura:K:300|f vale 3 num gás monoatômico e 5 num diatômico.
boltzmann|Entropia de Boltzmann|21|S = kB ln(W)|S:entropia:J/K;W:número de microestados::1e23|
fator-boltzmann|Fator de Boltzmann|21|r = exp(-E/(kB T))|r:razão entre as populações:;E:diferença de energia:eV:0,1;T:temperatura:K:300|
difusao|Difusão e movimento browniano|21|x = raiz(2 D t)|x:afastamento típico:μm;D:coeficiente de difusão:m²/s:4e-13;t:tempo:s:60|Em uma direção.
stokes-einstein|Relação de Stokes-Einstein|21|D = kB T/(6 pi eta r)|D:coeficiente de difusão:m²/s;T:temperatura:K:293;eta:viscosidade:mPa s:1;r:raio da partícula:nm:500|
landauer|Limite de Landauer|21|E = kB T ln(2)|E:energia mínima por bit apagado:eV;T:temperatura:K:300|
coulomb|Lei de Coulomb|22|F = q1 q2/(4 pi eps0 r^2)|F:força:N;q1:carga 1:μC:1;q2:carga 2:μC:1;r:distância:cm:10|Positiva quando as cargas se repelem.
campo-e|Campo de uma carga|22|E = Q/(4 pi eps0 r^2)|E:campo elétrico:N/C;Q:carga:nC:10;r:distância:cm:20|
potencial-e|Potencial de uma carga|22|V = Q/(4 pi eps0 r)|V:potencial:V;Q:carga:nC:10;r:distância:cm:20|
campo-uniforme|Tensão num campo uniforme|22|V = E d|V:tensão:V;E:campo elétrico:V/m:3e6;d:distância:mm:1|O ar rompe por volta de 3 milhões de V/m.
capacitor-placas|Capacitor de placas|22|C = capa eps0 A/d|C:capacitância:nF;capa:constante dielétrica::3,5;A:área das placas:cm²:100;d:separação:mm:0,1|
capacitancia|Carga num capacitor|22|Q = C V|Q:carga:μC;C:capacitância:μF:100;V:tensão:V:12|
energia-capacitor|Energia num capacitor|22|U = 1/2 C V^2|U:energia:J;C:capacitância:μF:32;V:tensão:V:3300|
ohm|Lei de Ohm|23|V = R i|V:tensão:V;R:resistência:Ω:220;i:corrente:mA:20|
potencia-eletrica|Potência elétrica|23|P = V i|P:potência:W;V:tensão:V:127;i:corrente:A:10|
resistividade|Resistência de um fio|23|R = ro L/A|R:resistência:Ω;ro:resistividade:Ω m:1,68e-8;L:comprimento:m:50;A:área da seção:mm²:2,5|
paralelo|Resistores em paralelo|23|1/R = 1/R1 + 1/R2|R:resistência equivalente:Ω;R1:resistor 1:Ω:100;R2:resistor 2:Ω:220|
gerador|Gerador real|23|V = E - r i|V:tensão nos terminais:V;E:força eletromotriz:V:12,6;r:resistência interna:Ω:0,02;i:corrente:A:150|
rc|Descarga de um capacitor|23|V = V0 exp(-t/(R C))|V:tensão:V;V0:tensão inicial:V:9;t:tempo:s:2;R:resistência:kΩ:10;C:capacitância:μF:100|
deriva|Corrente e velocidade de deriva|23|i = n e A v|v:velocidade de deriva:mm/s;i:corrente:A:10;n:elétrons livres por volume:1/m³:8,5e28;A:área da seção:mm²:2,5|
lorentz|Força magnética numa carga|24|F = q v B sen(teta)|F:força:N;q:carga:C:1,602e-19;v:velocidade:m/s:1e6;B:campo magnético:T:0,5;teta:ângulo:°:90|
raio-ciclotron|Raio da órbita num campo magnético|24|r = m v/(q B)|r:raio:mm;m:massa:kg:9,109e-31;v:velocidade:m/s:1e7;q:carga:C:1,602e-19;B:campo magnético:mT:10|Velocidade perpendicular ao campo e muito menor que c.
forca-fio|Força num fio com corrente|24|F = B i L sen(teta)|F:força:N;B:campo magnético:T:0,1;i:corrente:A:5;L:comprimento:cm:20;teta:ângulo:°:90|
campo-fio|Campo de um fio reto|24|B = mu0 i/(2 pi r)|B:campo magnético:μT;i:corrente:A:10;r:distância:cm:5|
solenoide|Campo num solenoide|24|B = mu0 n i|B:campo magnético:mT;n:voltas por metro:1/m:1000;i:corrente:A:2|
hall|Tensão Hall|24|V = i B/(n e d)|V:tensão Hall:μV;i:corrente:A:1;B:campo magnético:T:1;n:portadores por volume:1/m³:8,5e28;d:espessura:μm:10|
faraday|Lei de Faraday|25|E = N DFi/Dt|E:tensão induzida média:V;N:número de voltas::200;DFi:variação do fluxo:mWb:2;Dt:intervalo de tempo:ms:50|O sinal vem da lei de Lenz: a corrente se opõe à mudança.
barra|Barra andando num campo|25|E = B L v|E:tensão induzida:V;B:campo magnético:T:0,5;L:comprimento:cm:30;v:velocidade:m/s:4|
transformador|Transformador ideal|25|V1/V2 = N1/N2|V2:tensão no secundário:V;V1:tensão no primário:V:127;N1:voltas no primário::1000;N2:voltas no secundário::94|
ressonancia-lc|Ressonância LC|25|f = 1/(2 pi raiz(L C))|f:frequência:kHz;L:indutância:μH:250;C:capacitância:pF:100|
reatancia-l|Reatância indutiva|25|X_L = 2 pi f L|X_L:reatância:Ω;f:frequência:Hz:60;L:indutância:mH:100|
reatancia-c|Reatância capacitiva|25|X_C = 1/(2 pi f C)|X_C:reatância:Ω;f:frequência:Hz:60;C:capacitância:μF:10|
impedancia|Impedância de um RLC em série|25|Z = raiz(R^2 + (X_L - X_C)^2)|Z:impedância:Ω;R:resistência:Ω:100;X_L:reatância indutiva:Ω:200;X_C:reatância capacitiva:Ω:80|
energia-indutor|Energia num indutor|25|U = 1/2 L i^2|U:energia:J;L:indutância:mH:10;i:corrente:A:5|
intensidade-em|Intensidade de uma onda eletromagnética|26|I = 1/2 eps0 c E0^2|I:intensidade média:W/m²;E0:amplitude do campo elétrico:V/m:1000|
pressao-radiacao|Pressão da luz|26|P = I/c|P:pressão:μPa;I:intensidade:W/m²:1361|Luz absorvida. Num espelho, dobra.
larmor|Fórmula de Larmor|26|P = q^2 a^2/(6 pi eps0 c^3)|P:potência irradiada:W;q:carga:C:1,602e-19;a:aceleração:m/s²:1e20|Cargas bem mais lentas que a luz.
snell|Lei de Snell|27|n1 sen(teta1) = n2 sen(teta2)|teta2:ângulo de refração:°;n1:índice do primeiro meio::1;teta1:ângulo de incidência:°:45;n2:índice do segundo meio::1,333|Ângulos medidos a partir da normal.
angulo-critico|Ângulo crítico|27|sen(teta_c) = n2/n1|teta_c:ângulo crítico:°;n1:índice do meio de saída::1,5;n2:índice do meio de fora::1|
gauss-lentes|Equação de Gauss para lentes e espelhos|27|1/f = 1/p + 1/pl|pl:distância da imagem:cm;f:distância focal:cm:10;p:distância do objeto:cm:15|Imagem virtual tem distância negativa.
aumento|Aumento linear|27|A = -pl/p|A:aumento:;pl:distância da imagem:cm:30;p:distância do objeto:cm:15|Negativo quer dizer imagem de cabeça para baixo.
fabricante|Equação dos fabricantes de lentes|27|1/f = (n - 1) (1/R1 - 1/R2)|f:distância focal:cm;n:índice da lente::1,5;R1:raio da primeira face:cm:20;R2:raio da segunda face:cm:-20|Lente fina no ar.
vergencia|Vergência em dioptrias|27|V = 1/f|V:vergência:di;f:distância focal:cm:25|
young-fendas|Franjas da fenda dupla|28|y = m lam L/d|y:distância ao centro:mm;m:ordem da franja::1;lam:comprimento de onda:nm:633;L:distância à tela:m:2;d:separação das fendas:mm:0,25|
rede|Rede de difração|28|d sen(teta) = m lam|teta:ângulo:°;d:distância entre as fendas:μm:1,667;m:ordem::1;lam:comprimento de onda:nm:589|
rayleigh|Critério de Rayleigh|28|teta = 1,22 lam/D|teta:menor ângulo separável:arcsec;lam:comprimento de onda:nm:550;D:diâmetro da abertura:m:2,4|
malus|Lei de Malus|28|I = I0 cos(teta)^2|I:intensidade que passa:W/m²;I0:intensidade polarizada:W/m²:100;teta:ângulo entre os eixos:°:30|
brewster|Ângulo de Brewster|28|tg(teta_B) = n2/n1|teta_B:ângulo de Brewster:°;n1:índice do primeiro meio::1;n2:índice do segundo meio::1,5|A luz refletida sai toda polarizada.
frequencia-plasma|Frequência de plasma|29|f = raiz(n e^2/(eps0 me))/(2 pi)|f:frequência:MHz;n:elétrons por volume:1/m³:1e12|Ondas abaixo dela são refletidas.
debye|Comprimento de Debye|29|lam = raiz(eps0 kB T/(n e^2))|lam:comprimento de Debye:mm;T:temperatura dos elétrons:K:1000;n:elétrons por volume:1/m³:1e12|
lorentz-fator|Fator de Lorentz|30|gama = 1/raiz(1 - v^2/c^2)|gama:fator de Lorentz:;v:velocidade:km/s:240000|
dilatacao-tempo|Dilatação do tempo|30|Dt = Dt0/raiz(1 - v^2/c^2)|Dt:tempo visto de fora:μs;Dt0:tempo próprio:μs:2,2;v:velocidade:km/s:298000|
contracao|Contração do comprimento|30|L = L0 raiz(1 - v^2/c^2)|L:comprimento visto de fora:m;L0:comprimento próprio:m:100;v:velocidade:km/s:240000|Só na direção do movimento.
soma-velocidades|Composição de velocidades|30|u = (v + w)/(1 + v w/c^2)|u:velocidade resultante:km/s;v:velocidade 1:km/s:200000;w:velocidade 2:km/s:200000|
energia-total|Energia total relativística|30|E = m c^2/raiz(1 - v^2/c^2)|E:energia:MeV;m:massa:kg:9,109e-31;v:velocidade:km/s:290000|
energia-momento|Energia, momento e massa|30|E^2 = (p c)^2 + (m c^2)^2|E:energia:MeV;p:momento:kg m/s:5e-22;m:massa:kg:9,109e-31|
schwarzschild|Raio de Schwarzschild|31|R_s = 2 G M/c^2|R_s:raio de Schwarzschild:km;M:massa:kg:1,98841e30|
relogio-gravidade|Atraso de um relógio perto de uma massa|31|Dt = t G M/(r c^2)|Dt:atraso acumulado:μs;t:tempo que passou longe:dias:1;M:massa:kg:5,972e24;r:distância ao centro:km:6371|Relógio parado, longe do raio de Schwarzschild.
deflexao|Desvio da luz por uma massa|31|alfa = 4 G M/(c^2 b)|alfa:desvio:arcsec;M:massa:kg:1,98841e30;b:distância de passagem:km:695700|Só para desvios pequenos.
hawking|Temperatura de Hawking|31|T = hbar c^3/(8 pi G M kB)|T:temperatura:K;M:massa do buraco negro:kg:1,98841e30|
foton|Energia do fóton|32|E = h f|E:energia:eV;f:frequência:THz:545|
foton-onda|Fóton e comprimento de onda|32|E = h c/lam|E:energia:eV;lam:comprimento de onda:nm:550|
fotoeletrico|Efeito fotoelétrico|32|K = h f - Fi|K:energia máxima do elétron:eV;f:frequência da luz:THz:750;Fi:função trabalho:eV:2,28|
compton|Efeito Compton|32|Dlam = h/(me c) (1 - cos(teta))|Dlam:aumento do comprimento de onda:pm;teta:ângulo de espalhamento:°:90|
broglie|Onda de de Broglie|32|lam = h/(m v)|lam:comprimento de onda:nm;m:massa:kg:9,109e-31;v:velocidade:m/s:1e6|Velocidades bem menores que a da luz.
wien|Lei de Wien|32|lam = bW/T|lam:pico da emissão:nm;T:temperatura:K:5772|
incerteza|Princípio da incerteza|32|Dp = hbar/(2 Dx)|Dp:menor incerteza no momento:kg m/s;Dx:incerteza na posição:nm:0,1|
bohr|Níveis do hidrogênio|32|E = -Ry Z^2/n^2|E:energia do nível:eV;Z:número atômico::1;n:número quântico::2|Um elétron só.
rydberg|Fórmula de Rydberg|32|1/lam = Rinf Z^2 (1/n1^2 - 1/n2^2)|lam:comprimento de onda:nm;Z:número atômico::1;n1:nível de baixo::2;n2:nível de cima::3|
poco|Partícula numa caixa|33|E = n^2 h^2/(8 m L^2)|E:energia do nível:eV;n:número quântico::1;m:massa:kg:9,109e-31;L:largura:nm:1|Paredes intransponíveis.
oscilador-q|Oscilador harmônico quântico|33|E = hbar om (n + 1/2)|E:energia do nível:eV;om:frequência angular:rad/s:5,6e14;n:número quântico::0|
tunel|Tunelamento por uma barreira|33|T = exp(-2 d raiz(2 m (U - E))/hbar)|T:chance de atravessar:;d:largura da barreira:nm:0,5;m:massa:kg:9,109e-31;U:altura da barreira:eV:5;E:energia da partícula:eV:4|Aproximação para barreiras largas ou altas.
bragg|Lei de Bragg|36|2 d sen(teta) = m lam|teta:ângulo de Bragg:°;d:distância entre planos:nm:0,282;m:ordem::1;lam:comprimento de onda:nm:0,154|
diodo|Equação do diodo|36|I = I0 (exp(e V/(kB T)) - 1)|I:corrente:mA;I0:corrente de saturação:A:1e-12;V:tensão:V:0,6;T:temperatura:K:300|
decaimento|Decaimento radioativo|37|N = N0 2^(-t/T)|N:quantidade que resta:;N0:quantidade inicial::1000;t:tempo:anos:10000;T:meia-vida:anos:5730|
atividade|Atividade de uma amostra|37|A = N ln(2)/T|A:atividade:Bq;N:número de núcleos::1e15;T:meia-vida:dias:8,02|
massa-energia|Massa e energia|37|E = Dm c^2|E:energia:MeV;Dm:massa que sumiu:u:0,1|
raio-nuclear|Raio do núcleo|37|R = r0 A^(1/3)|R:raio:fm;r0:constante:fm:1,2;A:número de massa::197|
luminosidade|Luminosidade de uma estrela|40|L = 4 pi R^2 sigma T^4|L:luminosidade:W;R:raio:km:695700;T:temperatura da superfície:K:5772|
fluxo|Brilho e distância|40|F = L/(4 pi d^2)|F:fluxo:W/m²;L:luminosidade:W:3,828e26;d:distância:UA:1|
modulo-distancia|Módulo de distância|40|m - M = 5 log(d/d0)|d:distância:pc;m:magnitude aparente::4,5;M:magnitude absoluta::-1,2;d0:dez parsecs:pc:10|
paralaxe|Paralaxe|40|tg(p) = a/d|d:distância:pc;p:paralaxe:arcsec:0,768;a:raio da órbita da Terra:UA:1|
transito|Profundidade de um trânsito|40|q = (R_p/R_e)^2|q:queda do brilho:%;R_p:raio do planeta:km:71492;R_e:raio da estrela:km:695700|
hubble|Lei de Hubble-Lemaître|41|v = H d|v:velocidade de afastamento:km/s;H:constante de Hubble:km/s/Mpc:70;d:distância:Mpc:100|Galáxias próximas em escala cósmica.
redshift|Desvio para o vermelho|41|1 + z = lam/lam0|z:desvio para o vermelho:;lam:comprimento de onda medido:nm:700;lam0:comprimento de onda na fonte:nm:121,6|
densidade-critica|Densidade crítica do Universo|41|ro = 3 H^2/(8 pi G)|ro:densidade crítica:kg/m³;H:constante de Hubble:km/s/Mpc:70|
eolica|Potência do vento|43|P = 1/2 C_p ro A v^3|P:potência:kW;ro:densidade do ar:kg/m³:1,2;A:área varrida:m²:5000;v:velocidade do vento:m/s:10;C_p:coeficiente de potência::0,45|O limite de Betz para esse coeficiente é 0,593.`;
  for (const l of F.trim().split('\n')) {
    const [id, n, c, f, vs, o] = l.split('|'), v = vs.split(';').map(x => { const [s, nome, u, d] = x.split(':'); return {s, n: nome, u: u || '', d: d === undefined ? null : d}; });
    FORMULAS.push({id, n, c: +c, f, v, o: o || ''});
  }
}
/* cada fórmula vira árvore só quando é usada */
const arv = f => f.a || (() => { const env = Object.fromEntries(f.v.map(v => [v.s, 1])), p = U.analisa(f.f.replace('=', ' ≡ ').split(' ≡ ')[0], env, 'f'), d = U.analisa(f.f.split('=')[1], env, 'f'); f.a = p.a; f.b = d.a; f.tex = U.tex(f.a) + '=' + U.tex(f.b); return f.a; })();
const texF = f => (arv(f), f.tex);
/* valor de uma variável, digitado com ou sem unidade */
function valorVar(v, txt) {
  txt = String(txt).trim(); if (!txt) throw new ErroU(`Falta ${v.n}.`); const temU = !/^[\d\s.,eE+\-−×x*^·⁻⁰¹²³⁴⁵⁶⁷⁸⁹±%]+$/.test(txt) || /%/.test(txt); const t = temU || !v.u ? txt : `${txt} ${v.u}`;
  const q = U.calcula(t, {}).q; const d = v.u ? U.conta(U.analisa('1 ' + v.u.replace('°C', 'K')).a, {}).d : U.dm(''); if (!U.ig(q.d, d)) throw new ErroU(`${v.n[0].toUpperCase() + v.n.slice(1)} deve ser ${U.nomeD(d)}, e você deu ${U.nomeD(q.d)}.`); return q;
}
/* resolve a fórmula para a variável alvo; vals = {símbolo: Q} */
function resolveF(f, alvo, vals) {
  arv(f); const iso = U.isola(f.a, f.b, alvo), v = f.v.find(x => x.s === alvo), d = v.u ? U.conta(U.analisa('1 ' + v.u.replace('°C', 'K')).a, {}).d : U.dm('');
  if (iso) { let q = U.conta(iso, vals, Object.values(vals).some(x => x.e)); if (/^(°|rad)$/.test(v.u) && Math.abs(q.v) > Math.PI) q = new U.Q(q.v - TAU * Math.round(q.v / TAU), q.d, q.e); if (!isFinite(q.v)) throw new ErroU('Com esses valores não há resposta real.'); if (!U.ig(q.d, d)) throw new ErroU('As unidades não fecham.'); return {q, iso, todas: [q.v]}; }
  const s = U.procura(e => { const a = U.conta(f.a, e), b = U.conta(f.b, e); return new U.Q(a.v - b.v, a.d); }, alvo, vals, d).filter(x => v.u !== '°' || Math.abs(x) <= Math.PI / 2 + 1e-9); if (!s.length) throw new ErroU('Com esses valores não há resposta real.'); return {q: new U.Q(s[0], d), iso: null, todas: s};
}
/* um valor na unidade da variável */
function naUnidade(q, u) { if (!u) return {v: q.v, s: q.s, u: ''}; if (u === '°C') return {v: q.v - 273.15, s: q.s, u}; const k = U.conta(U.analisa('1 ' + u).a, {}).v; return {v: q.v / k, s: q.s / k, u}; }
