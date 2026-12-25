'use strict';
/* formulas.js — as fórmulas do compêndio, num formato que o resolvedor entende.
   id | nome | capítulo | igualdade | variáveis (símbolo:nome:unidade:valor;…) | quando vale
   A primeira variável é a que começa como incógnita. */
{
  const F = String.raw`
velocidade-mruv|Velocity with constant acceleration|5|v = v0 + a t|v:final velocity:m/s;v0:initial velocity:m/s:5;a:acceleration:m/s²:2;t:time:s:6|
deslocamento-mruv|Displacement with constant acceleration|5|Ds = v0 t + 1/2 a t^2|Ds:displacement:m;v0:initial velocity:m/s:5;a:acceleration:m/s²:2;t:time:s:6|
torricelli|Torricelli’s equation (no time)|5|v^2 = v0^2 + 2 a Ds|v:final velocity:m/s;v0:initial velocity:m/s:0;a:acceleration:m/s²:9.8;Ds:displacement:m:20|Doesn’t need the time.
alcance|Range of a projectile|5|A = v0^2 sen(2 teta)/g|A:range:m;v0:initial velocity:m/s:25;teta:angle:°:45;g:gravity:m/s²:9.8|No air, with launch and landing at the same height.
altura-maxima|Maximum height of a projectile|5|H = v0^2 sen(teta)^2/(2 g)|H:maximum height:m;v0:initial velocity:m/s:25;teta:angle:°:45;g:gravity:m/s²:9.8|
circular|Circular motion: speed|5|v = om r|v:velocity:m/s;om:angular velocity:rad/s:10;r:radius:m:0.3|
periodo|Period and angular velocity|5|T = 2 pi/om|T:period:s;om:angular velocity:rad/s:7.292e-5|
centripeta|Centripetal acceleration|5|a_c = v^2/r|a_c:centripetal acceleration:m/s²;v:velocity:m/s:20;r:radius of the curve:m:50|
segunda-lei|Newton’s second law|6|F = m a|F:net force:N;m:mass:kg:1200;a:acceleration:m/s²:3|Constant mass.
peso|Weight|6|P = m g|P:weight:N;m:mass:kg:70;g:gravity:m/s²:9.8|
atrito|Friction force|6|f = mi N|f:friction:N;mi:coefficient of friction::0.4;N:normal force:N:700|For static friction, this is the maximum value.
plano-inclinado|Block sliding down an incline with friction|6|a = g (sen(teta) - mi cos(teta))|a:acceleration:m/s²;g:gravity:m/s²:9.8;teta:incline angle:°:30;mi:coefficient of friction::0.2|
atwood|Atwood machine|6|a = g (m1 - m2)/(m1 + m2)|a:acceleration:m/s²;g:gravity:m/s²:9.8;m1:larger mass:kg:3;m2:smaller mass:kg:2|String and pulley with no mass or friction.
arrasto|Air drag|6|F = 1/2 ro C A v^2|F:drag:N;ro:density of the air:kg/m³:1.2;C:drag coefficient::0.3;A:frontal area:m²:2.2;v:velocity:km/h:100|Fast flow, with turbulence behind the body.
terminal|Terminal velocity|6|v = raiz(2 m g/(ro C A))|v:terminal velocity:m/s;m:mass:kg:80;g:gravity:m/s²:9.8;ro:density of the air:kg/m³:1.2;C:drag coefficient::1;A:frontal area:m²:0.7|
curva-inclinada|Banked curve without friction|6|tg(teta) = v^2/(r g)|teta:incline angle:°;v:velocity:km/h:80;r:radius of the curve:m:200;g:gravity:m/s²:9.8|
mola|Hooke’s law|6|F = k x|F:spring force:N;k:spring constant:N/m:200;x:deformation:cm:5|Up to the elastic limit.
trabalho|Work done by a constant force|7|W = F d cos(teta)|W:work:J;F:force:N:50;d:displacement:m:10;teta:angle between the two:°:30|
cinetica|Kinetic energy|7|K = 1/2 m v^2|K:kinetic energy:J;m:mass:kg:1200;v:velocity:km/h:72|Speeds much smaller than that of light.
potencial|Gravitational potential energy|7|U = m g h|U:potential energy:J;m:mass:kg:60;g:gravity:m/s²:9.8;h:height:m:10|Near the surface.
elastica|Energy of a spring|7|U = 1/2 k x^2|U:energy:J;k:spring constant:N/m:200;x:deformation:cm:10|
potencia|Average power|7|P = W/Dt|P:power:W;W:energy or work:kJ:500;Dt:time interval:min:2|
potencia-forca|Power of a force|7|P = F v|P:power:kW;F:force:N:600;v:velocity:km/h:90|
queda|Speed after a fall|7|v = raiz(2 g h)|v:velocity:m/s;g:gravity:m/s²:9.8;h:height:m:20|No air resistance. It also holds for water coming out of a hole.
momento|Linear momentum|8|p = m v|p:momentum:kg m/s;m:mass:kg:0.45;v:velocity:m/s:30|
impulso|Impulse|8|F Dt = m Dv|F:average force:N;Dt:duration:ms:10;m:mass:g:450;Dv:change in velocity:m/s:30|
inelastica|Collision in which the bodies stick together|8|v = (m1 v1 + m2 v2)/(m1 + m2)|v:final velocity:m/s;m1:mass 1:kg:1000;v1:velocity 1:m/s:20;m2:mass 2:kg:1500;v2:velocity 2:m/s:0|
foguete|Rocket equation|8|Dv = u ln(m0/m1)|Dv:gain in velocity:km/s;u:speed of the gases:km/s:4.4;m0:initial mass:t:500;m1:final mass:t:120|No gravity or air. This is the Tsiolkovsky equation.
torque|Torque|9|tau = F d sen(teta)|tau:torque:N m;F:force:N:80;d:distance to the axis:cm:25;teta:angle:°:90|
rotacao|Second law for rotations|9|tau = I alfa|tau:torque:N m;I:moment of inertia:kg m²:0.5;alfa:angular acceleration:rad/s²:4|
cinetica-rotacao|Rotational energy|9|K = 1/2 I om^2|K:energy:J;I:moment of inertia:kg m²:0.5;om:angular velocity:rpm:300|
momento-angular|Angular momentum|9|L = I om|L:angular momentum:J s;I:moment of inertia:kg m²:3;om:angular velocity:rad/s:6|
rolamento|Rolling down a ramp|9|v = raiz(2 g h/(1 + b))|v:speed at the end:m/s;g:gravity:m/s²:9.8;h:height:m:1;b:fraction I/(m r²)::0.4|b is 2/5 for the sphere, 1/2 for the cylinder and 1 for the ring.
steiner|Parallel-axis theorem|9|I = I_cm + M d^2|I:moment of inertia about the new axis:kg m²;I_cm:through the center of mass:kg m²:0.2;M:mass:kg:2;d:distance between the axes:m:0.5|
precessao|Gyroscope precession|9|om_p = m g d/(I om)|om_p:precession rate:rad/s;m:mass:kg:0.5;g:gravity:m/s²:9.8;d:distance to the support:cm:5;I:moment of inertia:kg m²:5e-4;om:spin rate:rad/s:200|
alavanca|Lever|10|F1 d1 = F2 d2|F1:applied force:N;d1:effort arm:cm:150;F2:load:N:900;d2:load arm:cm:20|
gravitacao|Law of universal gravitation|11|F = G m1 m2/r^2|F:force:N;m1:mass 1:kg:5.972e24;m2:mass 2:kg:7.346e22;r:distance between the centers:km:384400|
campo-g|Surface gravity|11|g = G M/r^2|g:gravity:m/s²;M:mass of the body:kg:5.972e24;r:radius:km:6371|
orbital|Orbital speed|11|v = raiz(G M/r)|v:velocity:km/s;M:central mass:kg:5.972e24;r:radius of the orbit:km:6780|Circular orbit.
escape|Escape velocity|11|v = raiz(2 G M/r)|v:escape velocity:km/s;M:mass of the body:kg:5.972e24;r:distance to the center:km:6371|
kepler|Kepler’s third law|11|T^2 = 4 pi^2 a^3/(G M)|T:period:days;a:semi-major axis:AU:1;M:central mass:kg:1.98841e30|
vis-viva|Speed at any point of the orbit|11|v^2 = G M (2/r - 1/a)|v:velocity:km/s;M:central mass:kg:1.98841e30;r:current distance:AU:0.983;a:semi-major axis:AU:1|
massa-mola|Period of a mass on a spring|12|T = 2 pi raiz(m/k)|T:period:s;m:mass:kg:0.5;k:spring constant:N/m:200|
pendulo|Period of a simple pendulum|12|T = 2 pi raiz(L/g)|T:period:s;L:length:m:1;g:gravity:m/s²:9.8|Small amplitudes, up to about 15°.
mhs|Position in harmonic motion|12|x = A cos(om t + fi)|x:position:cm;A:amplitude:cm:10;om:angular velocity:rad/s:4;t:time:s:2;fi:initial phase:rad:0|
velocidade-mhs|Maximum speed in SHM|12|v = A om|v:maximum speed:m/s;A:amplitude:cm:10;om:angular velocity:rad/s:4|
amortecido|Damped amplitude|12|A = A0 exp(-b t/(2 m))|A:amplitude:cm;A0:initial amplitude:cm:10;b:damping coefficient:kg/s:0.1;t:time:s:10;m:mass:kg:0.5|
young|Young’s modulus|15|F/A = E DL/L0|F:force:N;A:cross-sectional area:mm²:2;E:Young’s modulus:GPa:200;DL:elongation:mm:1;L0:length:m:2|
flambagem|Euler’s buckling load|15|P = pi^2 E I/(K L)^2|P:critical load:kN;E:Young’s modulus:GPa:200;I:second moment of area:cm⁴:50;K:end-condition factor::1;L:length:m:3|K is 1 with pinned ends and 0.5 with fixed ends.
pressao-fundo|Pressure in a liquid|16|p = p0 + ro g h|p:pressure:kPa;p0:pressure at the surface:kPa:101.325;ro:density of the liquid:kg/m³:1000;g:gravity:m/s²:9.8;h:depth:m:10|
empuxo|Archimedes’ buoyancy|16|E = ro V g|E:buoyant force:N;ro:density of the fluid:kg/m³:1000;V:submerged volume:L:5;g:gravity:m/s²:9.8|
prensa|Hydraulic press|16|F1/A1 = F2/A2|F1:force on the smaller piston:N;A1:smaller area:cm²:5;F2:force on the larger piston:N:10000;A2:larger area:cm²:200|
continuidade|Continuity equation|16|A1 v1 = A2 v2|v2:speed at the outlet:m/s;A1:inlet area:cm²:10;v1:speed at the inlet:m/s:1;A2:outlet area:cm²:2|Fluid that doesn’t compress.
bernoulli|Horizontal Bernoulli|16|p1 - p2 = 1/2 ro (v2^2 - v1^2)|p1:pressure 1:kPa;p2:pressure 2:kPa:100;ro:density:kg/m³:1000;v1:velocity 1:m/s:2;v2:velocity 2:m/s:6|No viscosity, at the same height.
reynolds|Reynolds number|16|Re = ro v L/eta|Re:Reynolds number:;ro:density:kg/m³:1000;v:velocity:m/s:1;L:typical size:cm:2;eta:viscosity:mPa s:1|In a pipe, turbulence begins around 2,300.
stokes|Stokes drag|16|F = 6 pi eta r v|F:drag:N;eta:viscosity:Pa s:1.5;r:radius of the sphere:mm:2;v:velocity:mm/s:5|Only with a Reynolds number well below 1.
poiseuille|Flow in a thin tube|16|Q = pi r^4 Dp/(8 eta L)|Q:flow rate:mL/s;r:radius of the tube:mm:1;Dp:pressure difference:kPa:10;eta:viscosity:mPa s:3.5;L:length:cm:10|Laminar flow.
laplace|Pressure inside a drop|16|Dp = 2 gama/R|Dp:pressure difference:Pa;gama:surface tension:N/m:0.0728;R:radius:mm:1|For a soap bubble, with two surfaces, the value doubles.
jurin|Rise in a capillary|16|h = 2 gama cos(teta)/(ro g r)|h:height:cm;gama:surface tension:N/m:0.0728;teta:contact angle:°:0;ro:density:kg/m³:1000;g:gravity:m/s²:9.8;r:radius of the tube:mm:0.5|
onda|The basic wave equation|17|v = lam f|v:velocity:m/s;lam:wavelength:m:0.78;f:frequency:Hz:440|
corda|Wave on a string|17|v = raiz(T/mi)|v:velocity:m/s;T:tension in the string:N:70;mi:mass per length:g/m:0.4|
harmonicos|Harmonics of a string|17|f = n v/(2 L)|f:frequency:Hz;n:harmonic number::1;v:speed of the wave:m/s:420;L:length:cm:65|It also holds for a pipe open at both ends.
doppler|Doppler effect for sound|17|f = f0 (v + v_o)/(v - v_s)|f:heard frequency:Hz;f0:emitted frequency:Hz:440;v:speed of sound:m/s:343;v_o:observer approaching:m/s:0;v_s:source approaching:m/s:30|Moving away takes a negative sign.
mach|Mach cone|17|sen(teta) = v_s/v|teta:half-angle of the cone:°;v_s:speed of sound:m/s:343;v:speed of the object:m/s:686|
nivel-sonoro|Sound level|18|b = 10 log(I/I0)|b:sound level:dB;I:intensity:W/m²:1e-5;I0:threshold of hearing:W/m²:1e-12|
som-gas|Speed of sound in a gas|18|v = raiz(gama R T/M)|v:velocity:m/s;gama:Cp/Cv ratio::1.4;T:temperature:°C:20;M:molar mass:g/mol:28.97|
dilatacao|Linear expansion|19|DL = alfa L0 DT|DL:increase in length:mm;alfa:expansion coefficient:1/K:1.2e-5;L0:initial length:m:30;DT:temperature change:K:25|
calor-sensivel|Sensible heat|19|Q = m c DT|Q:heat:kJ;m:mass:kg:1;c:specific heat:J/(kg K):4186;DT:temperature change:K:80|No phase change.
calor-latente|Latent heat|19|Q = m L|Q:heat:kJ;m:mass:g:200;L:latent heat:kJ/kg:334|During the phase change the temperature doesn’t change.
conducao|Heat conduction|19|P = k A DT/L|P:heat flow:W;k:thermal conductivity:W/(m K):0.8;A:area:m²:2;DT:temperature difference:K:15;L:thickness:mm:4|
stefan|Stefan–Boltzmann law|19|P = eps sigma A T^4|P:radiated power:W;eps:emissivity::1;A:area:m²:1.7;T:temperature:°C:33|
resfriamento|Newton’s law of cooling|19|T = T_a + (T0 - T_a) exp(-k t)|T:temperature:°C;T_a:ambient temperature:°C:25;T0:initial temperature:°C:90;k:cooling constant:1/min:0.04;t:time:min:20|
gas-ideal|Ideal gas|20|P V = n R T|P:pressure:atm;V:volume:L:22.4;n:amount of substance:mol:1;T:temperature:K:273.15|
primeira-lei|First law of thermodynamics|20|DU = Q - W|DU:change in internal energy:J;Q:heat received:J:500;W:work done by the gas:J:200|
carnot|Carnot efficiency|20|eta = 1 - T_c/T_h|eta:maximum efficiency:%;T_c:cold temperature:K:300;T_h:hot temperature:K:800|Temperatures always in kelvins.
otto|Otto cycle efficiency|20|eta = 1 - r^(1 - gama)|eta:efficiency:%;r:compression ratio::10;gama:Cp/Cv ratio::1.4|
entropia|Entropy at constant temperature|20|DS = Q/T|DS:entropy change:J/K;Q:heat received:kJ:334;T:temperature:K:273.15|Reversible process.
isotermica|Isothermal work|20|W = n R T ln(V2/V1)|W:work of the gas:kJ;n:amount of substance:mol:1;T:temperature:K:300;V1:initial volume:L:10;V2:final volume:L:20|
adiabatica|Adiabatic process|20|P1 V1^gama = P2 V2^gama|P2:final pressure:atm;P1:initial pressure:atm:1;V1:initial volume:L:10;V2:final volume:L:1;gama:Cp/Cv ratio::1.4|
vrms|Speed of molecules|20|v = raiz(3 R T/M)|v:root-mean-square speed:m/s;T:temperature:K:300;M:molar mass:g/mol:28|
energia-interna|Internal energy of a gas|20|U = f/2 n R T|U:internal energy:kJ;f:degrees of freedom::3;n:amount of substance:mol:1;T:temperature:K:300|f is 3 for a monatomic gas and 5 for a diatomic one.
boltzmann|Boltzmann entropy|21|S = kB ln(W)|S:entropy:J/K;W:number of microstates::1e23|
fator-boltzmann|Boltzmann factor|21|r = exp(-E/(kB T))|r:ratio of the populations:;E:energy difference:eV:0.1;T:temperature:K:300|
difusao|Diffusion and Brownian motion|21|x = raiz(2 D t)|x:typical displacement:μm;D:diffusion coefficient:m²/s:4e-13;t:time:s:60|In one direction.
stokes-einstein|Stokes–Einstein relation|21|D = kB T/(6 pi eta r)|D:diffusion coefficient:m²/s;T:temperature:K:293;eta:viscosity:mPa s:1;r:radius of the particle:nm:500|
landauer|Landauer limit|21|E = kB T ln(2)|E:minimum energy per erased bit:eV;T:temperature:K:300|
coulomb|Coulomb’s law|22|F = q1 q2/(4 pi eps0 r^2)|F:force:N;q1:charge 1:μC:1;q2:charge 2:μC:1;r:distance:cm:10|Positive when the charges repel.
campo-e|Field of a charge|22|E = Q/(4 pi eps0 r^2)|E:electric field:N/C;Q:load:nC:10;r:distance:cm:20|
potencial-e|Potential of a charge|22|V = Q/(4 pi eps0 r)|V:potential:V;Q:load:nC:10;r:distance:cm:20|
campo-uniforme|Voltage in a uniform field|22|V = E d|V:voltage:V;E:electric field:V/m:3e6;d:distance:mm:1|Air breaks down at around 3 million V/m.
capacitor-placas|Parallel-plate capacitor|22|C = capa eps0 A/d|C:capacitance:nF;capa:dielectric constant::3.5;A:plate area:cm²:100;d:separation:mm:0.1|
capacitancia|Charge on a capacitor|22|Q = C V|Q:load:μC;C:capacitance:μF:100;V:voltage:V:12|
energia-capacitor|Energy in a capacitor|22|U = 1/2 C V^2|U:energy:J;C:capacitance:μF:32;V:voltage:V:3300|
ohm|Ohm’s law|23|V = R i|V:voltage:V;R:resistance:Ω:220;i:current:mA:20|
potencia-eletrica|Electric power|23|P = V i|P:power:W;V:voltage:V:127;i:current:A:10|
resistividade|Resistance of a wire|23|R = ro L/A|R:resistance:Ω;ro:resistivity:Ω m:1.68e-8;L:length:m:50;A:cross-sectional area:mm²:2.5|
paralelo|Resistors in parallel|23|1/R = 1/R1 + 1/R2|R:equivalent resistance:Ω;R1:resistor 1:Ω:100;R2:resistor 2:Ω:220|
gerador|Real source|23|V = E - r i|V:terminal voltage:V;E:electromotive force:V:12.6;r:internal resistance:Ω:0.02;i:current:A:150|
rc|Discharge of a capacitor|23|V = V0 exp(-t/(R C))|V:voltage:V;V0:initial voltage:V:9;t:time:s:2;R:resistance:kΩ:10;C:capacitance:μF:100|
deriva|Current and drift velocity|23|i = n e A v|v:drift velocity:mm/s;i:current:A:10;n:free electrons per volume:1/m³:8.5e28;A:cross-sectional area:mm²:2.5|
lorentz|Magnetic force on a charge|24|F = q v B sen(teta)|F:force:N;q:load:C:1.602e-19;v:velocity:m/s:1e6;B:magnetic field:T:0.5;teta:angle:°:90|
raio-ciclotron|Radius of the orbit in a magnetic field|24|r = m v/(q B)|r:radius:mm;m:mass:kg:9.109e-31;v:velocity:m/s:1e7;q:load:C:1.602e-19;B:magnetic field:mT:10|Velocity perpendicular to the field and much smaller than c.
forca-fio|Force on a current-carrying wire|24|F = B i L sen(teta)|F:force:N;B:magnetic field:T:0.1;i:current:A:5;L:length:cm:20;teta:angle:°:90|
campo-fio|Field of a straight wire|24|B = mu0 i/(2 pi r)|B:magnetic field:μT;i:current:A:10;r:distance:cm:5|
solenoide|Field in a solenoid|24|B = mu0 n i|B:magnetic field:mT;n:turns per meter:1/m:1000;i:current:A:2|
hall|Hall voltage|24|V = i B/(n e d)|V:Hall voltage:μV;i:current:A:1;B:magnetic field:T:1;n:carriers per volume:1/m³:8.5e28;d:thickness:μm:10|
faraday|Faraday’s law|25|E = N DFi/Dt|E:average induced voltage:V;N:number of turns::200;DFi:change in flux:mWb:2;Dt:time interval:ms:50|The sign comes from Lenz’s law: the current opposes the change.
barra|Rod moving in a field|25|E = B L v|E:induced voltage:V;B:magnetic field:T:0.5;L:length:cm:30;v:velocity:m/s:4|
transformador|Ideal transformer|25|V1/V2 = N1/N2|V2:voltage in the secondary:V;V1:voltage in the primary:V:127;N1:turns in the primary::1000;N2:turns in the secondary::94|
ressonancia-lc|LC resonance|25|f = 1/(2 pi raiz(L C))|f:frequency:kHz;L:inductance:μH:250;C:capacitance:pF:100|
reatancia-l|Inductive reactance|25|X_L = 2 pi f L|X_L:reactance:Ω;f:frequency:Hz:60;L:inductance:mH:100|
reatancia-c|Capacitive reactance|25|X_C = 1/(2 pi f C)|X_C:reactance:Ω;f:frequency:Hz:60;C:capacitance:μF:10|
impedancia|Impedance of a series RLC circuit|25|Z = raiz(R^2 + (X_L - X_C)^2)|Z:impedance:Ω;R:resistance:Ω:100;X_L:inductive reactance:Ω:200;X_C:capacitive reactance:Ω:80|
energia-indutor|Energy in an inductor|25|U = 1/2 L i^2|U:energy:J;L:inductance:mH:10;i:current:A:5|
intensidade-em|Intensity of an electromagnetic wave|26|I = 1/2 eps0 c E0^2|I:average intensity:W/m²;E0:amplitude of the electric field:V/m:1000|
pressao-radiacao|Light pressure|26|P = I/c|P:pressure:μPa;I:intensity:W/m²:1361|Absorbed light. On a mirror, it doubles.
larmor|Larmor formula|26|P = q^2 a^2/(6 pi eps0 c^3)|P:radiated power:W;q:load:C:1.602e-19;a:acceleration:m/s²:1e20|Charges much slower than light.
snell|Snell’s law|27|n1 sen(teta1) = n2 sen(teta2)|teta2:angle of refraction:°;n1:index of the first medium::1;teta1:angle of incidence:°:45;n2:index of the second medium::1.333|Angles measured from the normal.
angulo-critico|Critical angle|27|sen(teta_c) = n2/n1|teta_c:critical angle:°;n1:index of the medium the light leaves::1.5;n2:index of the outer medium::1|
gauss-lentes|Gauss’s equation for lenses and mirrors|27|1/f = 1/p + 1/pl|pl:image distance:cm;f:focal length:cm:10;p:object distance:cm:15|A virtual image has a negative distance.
aumento|Linear magnification|27|A = -pl/p|A:magnification:;pl:image distance:cm:30;p:object distance:cm:15|Negative means an upside-down image.
fabricante|Lensmaker’s equation|27|1/f = (n - 1) (1/R1 - 1/R2)|f:focal length:cm;n:index of the lens::1.5;R1:radius of the first surface:cm:20;R2:radius of the second surface:cm:-20|Thin lens in air.
vergencia|Power in diopters|27|V = 1/f|V:power of the lens:di;f:focal length:cm:25|
young-fendas|Double-slit fringes|28|y = m lam L/d|y:distance to the center:mm;m:fringe order::1;lam:wavelength:nm:633;L:distance to the screen:m:2;d:separation of the slits:mm:0.25|
rede|Diffraction grating|28|d sen(teta) = m lam|teta:angle:°;d:distance between the slits:μm:1.667;m:order::1;lam:wavelength:nm:589|
rayleigh|Rayleigh criterion|28|teta = 1.22 lam/D|teta:smallest separable angle:arcsec;lam:wavelength:nm:550;D:aperture diameter:m:2.4|
malus|Malus’s law|28|I = I0 cos(teta)^2|I:transmitted intensity:W/m²;I0:polarized intensity:W/m²:100;teta:angle between the axes:°:30|
brewster|Brewster’s angle|28|tg(teta_B) = n2/n1|teta_B:Brewster’s angle:°;n1:index of the first medium::1;n2:index of the second medium::1.5|The reflected light comes out fully polarized.
frequencia-plasma|Plasma frequency|29|f = raiz(n e^2/(eps0 me))/(2 pi)|f:frequency:MHz;n:electrons per volume:1/m³:1e12|Waves below it are reflected.
debye|Debye length|29|lam = raiz(eps0 kB T/(n e^2))|lam:Debye length:mm;T:electron temperature:K:1000;n:electrons per volume:1/m³:1e12|
lorentz-fator|Lorentz factor|30|gama = 1/raiz(1 - v^2/c^2)|gama:Lorentz factor:;v:velocity:km/s:240000|
dilatacao-tempo|Time dilation|30|Dt = Dt0/raiz(1 - v^2/c^2)|Dt:time seen from outside:μs;Dt0:proper time:μs:2.2;v:velocity:km/s:298000|
contracao|Length contraction|30|L = L0 raiz(1 - v^2/c^2)|L:length seen from outside:m;L0:proper length:m:100;v:velocity:km/s:240000|Only along the direction of motion.
soma-velocidades|Velocity addition|30|u = (v + w)/(1 + v w/c^2)|u:resulting velocity:km/s;v:velocity 1:km/s:200000;w:velocity 2:km/s:200000|
energia-total|Total relativistic energy|30|E = m c^2/raiz(1 - v^2/c^2)|E:energy:MeV;m:mass:kg:9.109e-31;v:velocity:km/s:290000|
energia-momento|Energy, momentum and mass|30|E^2 = (p c)^2 + (m c^2)^2|E:energy:MeV;p:momentum:kg m/s:5e-22;m:mass:kg:9.109e-31|
schwarzschild|Schwarzschild radius|31|R_s = 2 G M/c^2|R_s:Schwarzschild radius:km;M:mass:kg:1.98841e30|
relogio-gravidade|Delay of a clock near a mass|31|Dt = t G M/(r c^2)|Dt:accumulated delay:μs;t:time elapsed far away:days:1;M:mass:kg:5.972e24;r:distance to the center:km:6371|Clock at rest, far from the Schwarzschild radius.
deflexao|Deflection of light by a mass|31|alfa = 4 G M/(c^2 b)|alfa:deflection:arcsec;M:mass:kg:1.98841e30;b:distance of closest approach:km:695700|Only for small deflections.
hawking|Hawking temperature|31|T = hbar c^3/(8 pi G M kB)|T:temperature:K;M:mass of the black hole:kg:1.98841e30|
foton|Photon energy|32|E = h f|E:energy:eV;f:frequency:THz:545|
foton-onda|Photon and wavelength|32|E = h c/lam|E:energy:eV;lam:wavelength:nm:550|
fotoeletrico|Photoelectric effect|32|K = h f - Fi|K:maximum energy of the electron:eV;f:frequency of the light:THz:750;Fi:work function:eV:2.28|
compton|Compton effect|32|Dlam = h/(me c) (1 - cos(teta))|Dlam:increase in wavelength:pm;teta:scattering angle:°:90|
broglie|De Broglie wave|32|lam = h/(m v)|lam:wavelength:nm;m:mass:kg:9.109e-31;v:velocity:m/s:1e6|Speeds much smaller than that of light.
wien|Wien’s law|32|lam = bW/T|lam:emission peak:nm;T:temperature:K:5772|
incerteza|Uncertainty principle|32|Dp = hbar/(2 Dx)|Dp:smallest uncertainty in momentum:kg m/s;Dx:uncertainty in position:nm:0.1|
bohr|Hydrogen levels|32|E = -Ry Z^2/n^2|E:energy of the level:eV;Z:atomic number::1;n:quantum number::2|A single electron.
rydberg|Rydberg formula|32|1/lam = Rinf Z^2 (1/n1^2 - 1/n2^2)|lam:wavelength:nm;Z:atomic number::1;n1:lower level::2;n2:upper level::3|
poco|Particle in a box|33|E = n^2 h^2/(8 m L^2)|E:energy of the level:eV;n:quantum number::1;m:mass:kg:9.109e-31;L:width:nm:1|Impenetrable walls.
oscilador-q|Quantum harmonic oscillator|33|E = hbar om (n + 1/2)|E:energy of the level:eV;om:angular frequency:rad/s:5.6e14;n:quantum number::0|
tunel|Tunneling through a barrier|33|T = exp(-2 d raiz(2 m (U - E))/hbar)|T:chance of getting through:;d:width of the barrier:nm:0.5;m:mass:kg:9.109e-31;U:height of the barrier:eV:5;E:energy of the particle:eV:4|Approximation for wide or high barriers.
bragg|Bragg’s law|36|2 d sen(teta) = m lam|teta:Bragg angle:°;d:distance between planes:nm:0.282;m:order::1;lam:wavelength:nm:0.154|
diodo|Diode equation|36|I = I0 (exp(e V/(kB T)) - 1)|I:current:mA;I0:saturation current:A:1e-12;V:voltage:V:0.6;T:temperature:K:300|
decaimento|Radioactive decay|37|N = N0 2^(-t/T)|N:amount remaining:;N0:initial amount::1000;t:time:years:10000;T:half-life:years:5730|
atividade|Activity of a sample|37|A = N ln(2)/T|A:activity:Bq;N:number of nuclei::1e15;T:half-life:days:8.02|
massa-energia|Mass and energy|37|E = Dm c^2|E:energy:MeV;Dm:mass that disappeared:u:0.1|
raio-nuclear|Radius of the nucleus|37|R = r0 A^(1/3)|R:radius:fm;r0:constant:fm:1.2;A:mass number::197|
luminosidade|Luminosity of a star|40|L = 4 pi R^2 sigma T^4|L:luminosity:W;R:radius:km:695700;T:surface temperature:K:5772|
fluxo|Brightness and distance|40|F = L/(4 pi d^2)|F:flux:W/m²;L:luminosity:W:3.828e26;d:distance:AU:1|
modulo-distancia|Distance modulus|40|m - M = 5 log(d/d0)|d:distance:pc;m:apparent magnitude::4.5;M:absolute magnitude::-1.2;d0:ten parsecs:pc:10|
paralaxe|Parallax|40|tg(p) = a/d|d:distance:pc;p:parallax:arcsec:0.768;a:radius of the Earth’s orbit:AU:1|
transito|Depth of a transit|40|q = (R_p/R_s)^2|q:dip in brightness:%;R_p:radius of the planet:km:71492;R_s:radius of the star:km:695700|
hubble|Hubble–Lemaître law|41|v = H d|v:recession velocity:km/s;H:Hubble constant:km/s/Mpc:70;d:distance:Mpc:100|Galaxies that are nearby on the cosmic scale.
redshift|Redshift|41|1 + z = lam/lam0|z:redshift:;lam:measured wavelength:nm:700;lam0:wavelength at the source:nm:121.6|
densidade-critica|Critical density of the Universe|41|ro = 3 H^2/(8 pi G)|ro:critical density:kg/m³;H:Hubble constant:km/s/Mpc:70|
eolica|Wind power|43|P = 1/2 C_p ro A v^3|P:power:kW;ro:density of the air:kg/m³:1.2;A:swept area:m²:5000;v:wind speed:m/s:10;C_p:power coefficient::0.45|The Betz limit for this coefficient is 0.593.`;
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
  txt = String(txt).trim(); if (!txt) throw new ErroU(`Missing ${v.n}.`); const temU = !/^[\d\s.,eE+\-−×x*^·⁻⁰¹²³⁴⁵⁶⁷⁸⁹±%]+$/.test(txt) || /%/.test(txt); const t = temU || !v.u ? txt : `${txt} ${v.u}`;
  const q = U.calcula(t, {}).q; const d = v.u ? U.conta(U.analisa('1 ' + v.u.replace('°C', 'K')).a, {}).d : U.dm(''); if (!U.ig(q.d, d)) throw new ErroU(`${v.n[0].toUpperCase() + v.n.slice(1)} has to be ${U.nomeD(d)}, and you gave ${U.nomeD(q.d)}.`); return q;
}
/* resolve a fórmula para a variável alvo; vals = {símbolo: Q} */
function resolveF(f, alvo, vals) {
  arv(f); const iso = U.isola(f.a, f.b, alvo), v = f.v.find(x => x.s === alvo), d = v.u ? U.conta(U.analisa('1 ' + v.u.replace('°C', 'K')).a, {}).d : U.dm('');
  if (iso) { let q = U.conta(iso, vals, Object.values(vals).some(x => x.e)); if (/^(°|rad)$/.test(v.u) && Math.abs(q.v) > Math.PI) q = new U.Q(q.v - TAU * Math.round(q.v / TAU), q.d, q.e); if (!isFinite(q.v)) throw new ErroU('With these values there is no real answer.'); if (!U.ig(q.d, d)) throw new ErroU('The units don’t match.'); return {q, iso, todas: [q.v]}; }
  const s = U.procura(e => { const a = U.conta(f.a, e), b = U.conta(f.b, e); return new U.Q(a.v - b.v, a.d); }, alvo, vals, d).filter(x => v.u !== '°' || Math.abs(x) <= Math.PI / 2 + 1e-9); if (!s.length) throw new ErroU('With these values there is no real answer.'); return {q: new U.Q(s[0], d), iso: null, todas: s};
}
/* um valor na unidade da variável */
function naUnidade(q, u) { if (!u) return {v: q.v, s: q.s, u: ''}; if (u === '°C') return {v: q.v - 273.15, s: q.s, u}; const k = U.conta(U.analisa('1 ' + u).a, {}).v; return {v: q.v / k, s: q.s / k, u}; }
