"""O desenho da capa de cada livro, em um quadro de 100 por 100.
Classes: nada = cor da letra; b = cor da faixa; e = cor do fundo; c = traço na cor da letra; d = traço na cor da faixa."""
import math

R = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
C = lambda x, y, r, k='', o='': f'<circle{f' class="{k}"' if k else ""} cx="{R(x)}" cy="{R(y)}" r="{R(r)}"{o}/>'
P = lambda d, k='', o='': f'<path{f' class="{k}"' if k else ""} d="{d}"{o}/>'
Q = lambda x, y, w, h, k='', r=0, o='': f'<rect{f' class="{k}"' if k else ""} x="{R(x)}" y="{R(y)}" width="{R(w)}" height="{R(h)}"{f' rx="{R(r)}"' if r else ""}{o}/>'
op = lambda v: f' opacity=".{int(v * 100):02d}"'
esp = lambda v: f' stroke-width="{v}"'


def arco(x, y, r, a0, a1):
    p = lambda a: (x + r * math.sin(math.radians(a)), y - r * math.cos(math.radians(a))); (x0, y0), (x1, y1) = p(a0), p(a1); return f'M{R(x0)} {R(y0)}A{R(r)} {R(r)} 0 {int(a1 - a0 > 180)} 1 {R(x1)} {R(y1)}'


def estrela(x, y, r, k=''): q = r * .26; return P('M' + 'L'.join(f'{R(x + (r if i % 2 == 0 else q) * math.sin(math.pi * i / 4))} {R(y - (r if i % 2 == 0 else q) * math.cos(math.pi * i / 4))}' for i in range(8)) + 'z', k)
def espiral(): return 'M' + 'L'.join(f'{R(50 + (3 + 2.62 * t) * math.cos(t))} {R(50 + (3 + 2.62 * t) * math.sin(t))}' for t in [i * .28 for i in range(54)])


# rede: três camadas de nós
_n = [[(14, y) for y in (26, 50, 74)], [(50, y) for y in (14, 38, 62, 86)], [(86, y) for y in (36, 64)]]
_rede = P(''.join(f'M{a} {b}L{c} {d}' for i in (0, 1) for a, b in _n[i] for c, d in _n[i + 1]), 'c', esp(1.6) + op(.55)) + P('M14 50L50 38L86 64', 'd', esp(4)) + ''.join(C(x, y, 7, 'b' if (x, y) in ((14, 50), (50, 38), (86, 64)) else '') for q in _n for x, y in q)
_bits = [int(b) for b in '0100101101001110100111010']
_cel = [(27, 27), (52, 19), (76, 31), (20, 54), (77, 59), (33, 80), (59, 82)]

DESENHOS = {
    'arte': C(50, 50, 38) + '<ellipse class="e" cx="35" cy="33" rx="7.5" ry="12" transform="rotate(38 35 33)"/>' + P('M20 62A33 33 0 0 0 81 58A46 46 0 0 1 20 62z', 'b', op(.75)),
    'acrilica-em-madeira': Q(6, 60, 88, 26, 'b', 2) + P('M10 68H58M66 68H90M10 77H30M38 77H88', 'e', ' style="fill:none;stroke:var(--c);stroke-width:2.4;opacity:.55"') + P('M20 42C32 12 48 60 80 24', 'c', esp(17)),
    'preparar-tela': Q(13, 13, 74, 74, 'c', 1, esp(6)) + P(''.join(f'M{x} 22V78M22 {x}H78' for x in (31, 40.5, 50, 59.5, 69)), 'd', esp(3)) + P('M13 13h15l-15 15zM87 13v15l-15-15zM87 87h-15l15-15zM13 87v-15l15 15z'),
    'teoria-da-cor': ''.join(C(x, y, 25, '', f' style="fill:{c};mix-blend-mode:multiply"') for x, y, c in ((50, 34, '#ffd21f'), (35, 61, '#e8443a'), (65, 61, '#3a8fe0'))),
    'teoria-musical': Q(6, 16, 88, 68, '', 6) + Q(27, 16, 2.4, 68, 'e') + Q(48.8, 16, 2.4, 68, 'e') + Q(70.6, 16, 2.4, 68, 'e') + Q(20.7, 16, 15, 42, 'e', 0) + Q(42.5, 16, 15, 42, 'b', 0) + Q(64.3, 16, 15, 42, 'e', 0),
    'filosofia': C(31, 46, 21, 'c', esp(6)) + C(69, 46, 21, 'c', esp(6)) + C(31, 46, 9, 'b') + C(69, 46, 9, 'b') + P('M50 56L43 68L50 82L57 68z', 'b') + P('M8 14C20 20 38 18 50 28C62 18 80 20 92 14', 'c', esp(6)),
    'tempo': P(arco(50, 50, 41, 0, 286), 'd', esp(6)) + P(arco(50, 50, 31, 0, 214), 'c', esp(6)) + P(arco(50, 50, 21, 0, 128), 'c', esp(6)) + C(50, 50, 41, 'c', esp(1) + op(.3)) + C(50, 50, 31, 'c', esp(1) + op(.3)) + C(50, 50, 21, 'c', esp(1) + op(.3)) + C(50, 50, 4),
    'decisao': P('M50 94V60L24 36V18', 'c', esp(8) + op(.45)) + P('M50 94V60L76 36V22', 'd', esp(8)) + P('M62 26L76 6L90 26z', 'b') + C(24, 16, 7, '', op(.6)),
    'plantas': P('M50 34V64', 'c', esp(5)) + P('M50 52C32 52 20 42 18 24C36 24 50 34 50 52z') + P('M50 40C50 22 62 10 82 10C82 28 70 42 50 40z') + Q(8, 64, 84, 5, 'b', 2.5) + P('M50 69V94M50 72C46 82 38 84 30 92M50 72C54 82 62 84 70 92', 'd', esp(3.4)),
    'aves': P('M10 84L36 60C30 40 42 24 58 24C64 14 80 16 84 28L95 34L84 39C84 62 68 76 48 75z') + P('M48 75C68 76 83 62 84 42C74 58 58 64 38 62L30 69z', 'b') + C(74, 29, 3.2, 'e'),
    'estrelas': P('M52 16L46 84M20 50L76 38', 'c', esp(1.4) + op(.5)) + estrela(52, 16, 13, 'b') + estrela(46, 84, 17) + estrela(20, 50, 14) + estrela(76, 38, 11) + estrela(62, 60, 6),
    'escalada': P('M4 90L38 18L54 42L66 28L96 90z') + P('M18 88L30 70L26 54L40 44L38 22', 'd', esp(4)) + ''.join(C(x, y, 5.5, 'b') for x, y in ((30, 70), (26, 54), (40, 44))) + C(38, 19, 7, 'b'),
    'soja': P('M26 68L74 34', 'c', esp(37)) + ''.join(C(x, y, 11.5, 'b') for x, y in ((25, 69), (50, 51), (75, 33))) + P('M84 20C88 14 90 10 90 4', 'c', esp(5)),
    'frangos-de-corte': P('M30 34A9 9 0 0 1 42 18A9 9 0 0 1 58 16A9 9 0 0 1 70 32L62 44H38z', 'b') + P('M50 26A22 22 0 0 0 28 48L18 94H82L72 48A22 22 0 0 0 50 26z') + P('M70 44L92 52L69 58z', 'b') + '<ellipse class="b" cx="68" cy="70" rx="6.5" ry="10"/>' + C(58, 45, 3.6, 'e'),
    'primeiros-socorros': P('M34 26V18A8 8 0 0 1 42 10H58A8 8 0 0 1 66 18V26', 'c', esp(7)) + Q(6, 26, 88, 62, '', 9) + P('M50 40V74M33 57H67', 'e', ' style="fill:none;stroke:#fff;stroke-width:13"'),
    'corpo-humano': C(50, 50, 44, 'c', esp(3)) + C(50, 20, 8.5) + P('M12 42L42 34H58L88 42M50 36V60M46 58L28 88M54 58L72 88', 'c', esp(8.5)) + Q(41, 32, 18, 30, '', 5) + P('M55 48C50 43 50 39 53 39C55 39 55 41 55 41C55 41 56 39 58 39C61 39 61 43 55 48z', 'b'),
    'alimentacao': C(50, 50, 43, 'c', esp(4)) + P('M47 18A32 32 0 0 0 47 82z', 'b') + P('M53 18A32 32 0 0 1 82 47H53z') + P('M53 53H82A32 32 0 0 1 53 82z', '', op(.6)),
    'plantas-comestiveis': P('M28 40H72C74 64 62 86 50 98C38 86 26 64 28 40z', 'b') + P('M33 56H47M54 68H65M41 80H51', 'c', ' style="stroke:var(--c);stroke-width:3.5"') + P('M50 42C34 34 30 16 36 2C50 10 56 26 50 42z') + P('M52 42C52 28 64 14 82 12C84 30 70 42 52 42z') + P('M48 42C36 44 20 36 14 20C30 18 44 28 48 42z'),
    'nuvens': C(70, 27, 15, 'b') + P('M16 66a15 15 0 0 1 3-29.7a22 22 0 0 1 41-7a18 18 0 0 1 27 14a11.5 11.5 0 0 1 1 22.7z') + P('M26 76L21 90M46 76L41 90M66 76L61 90M86 76L81 90', 'b', ' style="fill:none;stroke:var(--f);stroke-width:4.5;stroke-linecap:round"'),
    'plantas-toxicas': P('M50 4C78 14 84 40 50 62C16 40 22 14 50 4z') + P('M50 16V62', 'e', ' style="fill:none;stroke:var(--c);stroke-width:3"') + P('M22 68.7A15 12 0 1 0 22 91.3z', 'b') + P('M25 69.9A15 12 0 0 1 25 90.1z') + P('M55 68.7A15 12 0 1 0 55 91.3z', 'b') + P('M58 69.9A15 12 0 0 1 58 90.1z') + P('M88 68.7A15 12 0 1 0 88 91.3z', 'b') + P('M91 69.9A15 12 0 0 1 91 90.1z'),
    'plantas-medicinais': P('M50 4C88 24 90 66 50 96C10 66 12 24 50 4z') + P('M50 20V96', 'e', ' style="fill:none;stroke:var(--c);stroke-width:3"') + C(50, 52, 19, 'e') + P('M45 40h10v7h7v10h-7v7h-10v-7h-7v-10h7z', 'b'),
    'rinite': P('M6 38H56A13 13 0 1 0 43 25', 'c', esp(7)) + P('M6 56H76A14 14 0 1 1 62 70', 'c', esp(7)) + P('M6 74H38', 'c', esp(7)) + ''.join(C(x, y, r, 'b') for x, y, r in ((74, 14, 6), (88, 34, 4.5), (20, 20, 5), (42, 88, 6), (84, 90, 4), (18, 91, 3.5))),
    'hashimoto': P('M45 60C40 34 36 12 23 14C6 18 8 66 24 84C36 94 44 78 50 72C56 78 64 94 76 84C92 66 94 18 77 14C64 12 60 34 55 60z') + ''.join(C(x, y, r, 'b') for x, y, r in ((24, 36, 5), (28, 58, 6.5), (76, 44, 6.5), (72, 66, 4.5), (22, 72, 3.5), (80, 28, 3.5))),
    'cancer': ''.join(C(x, y, 12, 'c', esp(3.6)) + C(x, y, 4) for x, y in _cel) + P('M50 34C62 32 70 42 67 52C68 62 58 70 48 67C36 68 30 58 34 49C34 40 42 34 50 34z', 'b') + C(49, 51, 8, 'e'),
    'demencia': ''.join(C(50 + 23 * math.sin(math.tau * i / 5), 50 - 23 * math.cos(math.tau * i / 5), 18.5, 'b') for i in range(5)) + C(50, 50, 10) + C(50, 50, 4, 'e'),
    'alzheimer': ''.join(C(14 + 18 * i, 14 + 18 * j, 6.6 - .5 * max(0, i + j - 2), 'b' if (i, j) == (1, 1) else '', op(max(.06, 1 - .125 * (i + j)))) for i in range(5) for j in range(5)),
    'parar-de-fumar': C(50, 50, 42, 'c', esp(7)) + Q(22, 44, 38, 12) + Q(63, 44, 13, 12, 'b') + P('M20.5 79.5L79.5 20.5', 'c', esp(7)),
    'hipnoterapia': P(espiral(), 'c', esp(6)) + C(50, 50, 5, 'b'),
    'computacao': ''.join(Q(11 + 16.4 * (i % 5), 11 + 16.4 * (i // 5), 12.4, 12.4, 'b' if i // 5 == 2 and b else '', 1.5, '' if b else op(.16)) for i, b in enumerate(_bits)),
    'inteligencia-artificial': _rede,
    'ia-local': P('M8 50L50 12L92 50M20 42V90H80V42', 'c', esp(7)) + P('M38 48V44M50 48V44M62 48V44M38 84V80M50 84V80M62 84V80M32 56H28M32 64H28M32 72H28M72 56H68M72 64H68M72 72H68', 'd', esp(4)) + Q(32, 48, 36, 32, '', 3) + Q(42, 57, 16, 14, 'e', 1),
    'servidores-mcp': P('M50 50L18 20M50 50L82 20M50 50L18 80M50 50L82 80', 'c', esp(5)) + ''.join(C(x, y, 11) for x in (18, 82) for y in (20, 80)) + Q(33, 33, 34, 34, 'b', 7) + P('M43 44V50A7 7 0 0 0 57 50V44M50 57V62', 'e', ' style="fill:none;stroke:var(--c);stroke-width:4;stroke-linecap:round"'),
    'programar-com-ia': P('M32 12C16 12 26 46 10 50C26 54 16 88 32 88M68 12C84 12 74 46 90 50C74 54 84 88 68 88', 'c', esp(7)) + Q(34, 32, 24, 6, '', 3) + Q(34, 47, 14, 6, '', 3) + Q(34, 62, 30, 6, '', 3) + Q(52, 43, 7, 14, 'b', 1),
    'rsa': C(50, 50, 42) + P('M50 26A13 13 0 0 1 58 49L63 74H37L42 49A13 13 0 0 1 50 26z', 'e'),
    'pentest': P('M50 6L88 18V46C88 70 72 86 50 95C28 86 12 70 12 46V18z', 'c', esp(6)) + C(50, 48, 17, 'd', esp(5)) + P('M50 22V38M50 58V74M24 48H40M60 48H76', 'd', esp(5)) + C(50, 48, 4, 'b'),
    'foco': C(50, 50, 43, 'c', esp(5) + op(.35)) + C(50, 50, 29, 'c', esp(6) + op(.7)) + C(50, 50, 14, 'b'),
    'habitos': ''.join(C(13 + 14.8 * (i % 6), 17 + 16.5 * (i // 6), 5.6, 'b' if i == 20 else '', '' if i <= 20 else op(.25)) for i in range(30)),
    'memoria': P('M50 8L94 32H6z') + ''.join(Q(x, 38, 11, 38) for x in (14, 33.5, 55.5, 75)) + Q(6, 82, 88, 9) + C(50, 23.5, 4.5, 'e'),
    'habilidades': P('M8 90V72H28V55H48V38H68V21H92V90z') + P('M80 21V2L95 7.5L80 13', 'b') + P('M80 21V2', 'd', esp(3)),
    'ler-melhor': P('M12 40C16 20 34 20 38 38C42 20 62 20 66 38C69 24 84 24 88 38', 'd', esp(4.5)) + ''.join(C(x, 40, 5, 'b') for x in (12, 38, 66, 88)) + Q(8, 50, 84, 8, '', 4) + Q(8, 66, 84, 8, '', 4) + Q(8, 82, 50, 8, '', 4),
    'escrever-melhor': Q(8, 16, 84, 9, '', 4.5) + Q(8, 36, 84, 9, '', 4.5, op(.45)) + Q(8, 56, 66, 9, '', 4.5) + Q(8, 76, 40, 9, '', 4.5) + P('M4 48L96 33', 'd', esp(6)) + P('M54 92L62 78L70 92', 'd', esp(5)),
    'comunicacao': P('M10 14H66A6 6 0 0 1 72 20V48A6 6 0 0 1 66 54H34L18 68V54H10A6 6 0 0 1 4 48V20A6 6 0 0 1 10 14z') + P('M80 38H90A6 6 0 0 1 96 44V70A6 6 0 0 1 90 76H86V90L70 76H46A6 6 0 0 1 40 70V63', 'c', esp(6)) + ''.join(C(x, 34, 4, 'e') for x in (24, 38, 52)),
    'oratoria': Q(36, 4, 28, 48, '', 14) + P('M50 20H64M50 31H64', 'e', ' style="fill:none;stroke:var(--c);stroke-width:4.5;stroke-linecap:round"') + P('M24 40A26 26 0 0 0 76 40M50 66V88', 'c', esp(6)) + Q(28, 87, 44, 8, 'b', 4) + P('M14 14Q3 28 14 42M86 14Q97 28 86 42', 'c', esp(5)),
    'financas': ''.join(Q(x, 84 - 11 * k, 23, 8.4, 'b', 4.2) for x, n in ((9, 2), (38.5, 4), (68, 7)) for k in range(n)) + Q(4, 94, 92, 4, '', 2),
    'cerebro': P('M47 10C38 4 26 8 24 18C12 20 8 32 13 41C4 49 6 63 16 68C16 82 28 90 38 86C42 92 47 90 47 84z') + P('M53 10C62 4 74 8 76 18C88 20 92 32 87 41C96 49 94 63 84 68C84 82 72 90 62 86C58 92 53 90 53 84z') + P('M47 30C40 30 38 24 32 27M13 41C22 40 28 44 28 50M47 56C40 56 36 60 38 68M24 64C28 66 28 72 26 76M53 30C60 30 62 24 68 27M87 41C78 40 72 44 72 50M53 56C60 56 64 60 62 68M76 64C72 66 72 72 74 76', 'e', ' style="fill:none;stroke:var(--c);stroke-width:4;stroke-linecap:round"'),
    'ansiedade': P('M6 54C10 14 44 20 36 52C29 80 6 70 16 44C26 18 58 26 50 58C45 78 26 74 34 54C43 34 56 50 68 50H94', 'c', esp(5)) + C(94, 50, 5, 'b'),
    'depressao': P('M26 56A24 24 0 0 1 74 56z', 'b') + P('M50 22V8M26 32L16 22M74 32L84 22', 'd', esp(5)) + P('M4 60H96M16 75H84M32 90H68', 'c', esp(7)),
    'calma': C(70, 26, 14, 'b') + P('M4 56C14 44 24 44 34 56S54 68 64 56S84 44 96 56', 'c', esp(6)) + P('M4 74C14 66 24 66 34 74S54 82 64 74S84 66 96 74', 'c', esp(6) + op(.7)) + P('M4 90C14 86 24 86 34 90S54 94 64 90S84 86 96 90', 'c', esp(6) + op(.45)),
    'luto': P('M50 6C58 17 63 23 63 31a13 13 0 0 1-26 0C37 23 42 17 50 6z', 'b') + P('M38 50H62V82H38z') + P('M50 50V43', 'c', esp(3.5)) + P('M18 82H82C80 91 72 94 64 94H36C28 94 20 91 18 82z'),
    'sono': P('M58 8A43 43 0 1 0 93 64A34 34 0 0 1 58 8z', 'b') + estrela(76, 24, 11) + estrela(92, 42, 6) + estrela(63, 45, 6),
    'mente-em-forma': '<g transform="rotate(-24 50 50)"><ellipse class="c" cx="50" cy="50" rx="44" ry="19" stroke-width="4"/></g><g transform="rotate(50 50 50)"><ellipse class="c" cx="50" cy="50" rx="44" ry="19" stroke-width="4"/></g>' + C(50, 50, 11, 'b') + C(90, 33, 6) + C(22, 16, 6) + C(14, 70, 5, 'b'),
    'relacoes': C(35, 50, 25, 'c', esp(10)) + P(arco(65, 50, 25, -52, 226), 'd', esp(10)) + P(arco(65, 50, 25, 250, 296), 'd', esp(10)),
    'terapia-de-casal': P('M44 10A40 40 0 0 0 44 90z') + P('M56 10A40 40 0 0 1 56 90z', 'b') + P('M44 40H56M44 60H56', 'c', esp(5)),
    'desfralde': P('M66 40V20A9 9 0 0 1 84 20V40z', 'b') + Q(10, 38, 80, 11, '', 5.5) + P('M18 52H82C81 68 74 78 66 82V92H34V82C26 78 19 68 18 52z'),
    'tchau-chupeta': C(50, 77, 16, 'd', esp(7)) + P('M39 40V18A11 11 0 0 1 61 18V40z', 'b') + P('M14 38C26 34 38 40 50 40S74 34 86 38C94 42 94 56 86 60C74 64 62 60 50 60S26 64 14 60C6 56 6 42 14 38z'),
    'condicao-fisica': P('M31 46C20 8 80 8 69 46', 'c', esp(12)) + C(50, 63, 31) + P('M27 65H39L45 50L55 80L61 65H73', 'd', esp(5)),
    'programacao-competitiva': P('M29 56C30 72 46 78 50 96M58 47C58 66 52 78 50 96M76 70C72 82 56 84 50 96', 'c', esp(2.6)) + ''.join(f'<ellipse{k} cx="{x}" cy="{y}" rx="{r}" ry="{R(r * 1.22)}"/>' + P(f'M{x} {R(y + r * 1.16)}l-4.5 6.5h9z', '', k.replace(' class="b"', ' style="fill:var(--f)"')) for x, y, r, k in ((29, 33, 18, ' class="b"'), (58, 25, 17, ' style="fill:#2f6fd6"'), (76, 50, 15.5, ' style="fill:#e8a317"'))),
    'postgresql': Q(12, 7, 76, 86, 'c', 5, esp(6)) + Q(23, 18, 54, 8, '', 1.5) + ''.join(Q(23 + 11.6 * i, 32, 7.6, 7.6, 'b', 1.2) for i in range(4)) + Q(59, 47, 18, 9, '', 1.5, op(.45)) + Q(41, 60, 36, 9, '', 1.5, op(.7)) + Q(23, 73, 54, 9, '', 1.5),
    'lean': P('M15 14V86M15 50H42', 'c', esp(12)) + P('M56 57L69 72L94 34', 'd', esp(11)),
    'bitcoin': P('M25 36V46H37M58 63V73H64', 'c', esp(5)) + ''.join(Q(x, y, 38, 28, 'b', 4) + Q(x, y, 38, 28, 'c', 4, esp(5) + (' stroke-dasharray="7 7"' if i == 2 else '')) + Q(x + 8, y + 8, 22, 4, '', 2) + Q(x + 8, y + 16, 13, 4, '', 2, op(.5)) for i, (x, y) in enumerate(((5, 7), (31, 36), (57, 65)))),
}


def svg(i, classe='des'): return f'<svg class="{classe}" viewBox="0 0 100 100" aria-hidden="true">{DESENHOS[i]}</svg>'
