#!/usr/bin/env python3
"""Acessorios v2 (assets/acc/*.png): arte refeita com mais detalhe.

Cada peca e desenhada com formas numa grade logica e ampliada 2x sem
suavizar (antes era 3x com menos pixels, o que deixava tudo "quadradao"
perto dos sprites). Depois do desenho, um passo automatico poe brilho na
borda de cima, sombra na de baixo e contorno escuro em volta, como nos
sprites. Tudo olhando pra DIREITA (o jogo espelha).

Os premios dos desafios (bone-dourado, coroa-cristal...) sao recolors
destes: rode tools/build_acessorios_desafio.py depois deste.

Uso: python3 tools/build_acessorios_v2.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/acc'
SCALE = 2
OUTLINE = (24, 14, 30, 255)


def rgb(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def shade(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c[:3]) + (c[3],)


class Peca:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)
        self.flat = set()  # cores que nao recebem brilho/sombra (lente, LED)

    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=c)

    def ell(self, x0, y0, x1, y1, c):
        self.d.ellipse([x0, y0, x1, y1], fill=c)

    def poly(self, pts, c):
        self.d.polygon(pts, fill=c)

    def line(self, pts, c, w=1):
        self.d.line(pts, fill=c, width=w)

    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.img.putpixel((x, y), c)

    def finish(self, name, outline=True, light=True):
        im = self.img
        W, H = self.w, self.h
        src = im.copy()
        a = lambda x, y: 0 <= x < W and 0 <= y < H and src.getpixel((x, y))[3] > 0
        if light:
            for y in range(H):
                for x in range(W):
                    c = src.getpixel((x, y))
                    if c[3] == 0 or c[:3] in self.flat:
                        continue
                    if not a(x, y - 1):
                        im.putpixel((x, y), shade(c, 1.28))
                    elif not a(x, y + 1) or not a(x + 1, y + 1):
                        im.putpixel((x, y), shade(c, 0.68))
        if outline:
            base = im.copy()
            for y in range(H):
                for x in range(W):
                    if base.getpixel((x, y))[3] > 0:
                        continue
                    if any(0 <= x + dx < W and 0 <= y + dy < H and base.getpixel((x + dx, y + dy))[3] > 0
                           for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        im.putpixel((x, y), OUTLINE)
        out = im.resize((W * SCALE, H * SCALE), Image.NEAREST)
        OUT.mkdir(parents=True, exist_ok=True)
        out.save(OUT / f'{name}.png', optimize=True)
        print(name, out.size)


def gorro():
    p = Peca(36, 32)
    red, white = rgb('d62a36'), rgb('f4f1ea')
    p.poly([(3, 22), (11, 9), (20, 3), (28, 5), (32, 11), (28, 12), (31, 22)], red)
    p.line([(13, 9), (20, 5)], shade(red, 1.25))
    p.ell(26, 7, 35, 16, white)           # pompom
    p.px(29, 9, rgb('ffffff'))
    p.rect(1, 21, 34, 28, white)          # barra de pelucia
    for x in range(2, 34, 3):
        p.px(x, 27, rgb('d8d4cc'))
        p.px(x + 1, 22, rgb('ffffff'))
    p.finish('gorro-natal')


def bone():
    p = Peca(33, 15)
    red = rgb('d62a36')
    p.ell(2, 1, 24, 22, red)
    p.rect(2, 11, 24, 13, red)
    p.img.paste((0, 0, 0, 0), (0, 14, 33, 15))
    p.poly([(18, 10), (32, 11), (32, 13), (18, 13)], shade(red, 0.75))  # aba pra frente
    p.rect(11, 0, 13, 1, rgb('f4f1ea'))   # botao
    p.line([(13, 2), (13, 11)], shade(red, 0.8))
    p.line([(6, 4), (6, 11)], shade(red, 0.8))
    p.rect(7, 6, 11, 9, rgb('f4f1ea'))    # logo
    p.rect(8, 7, 10, 8, rgb('3a7bff'))
    p.finish('bone')


def coroa():
    p = Peca(32, 17)
    y, Y = rgb('ffce40'), rgb('c4841a')
    p.poly([(1, 16), (1, 5), (7, 10), (11, 2), (16, 9), (21, 2), (25, 10), (31, 5), (31, 16)], y)
    p.rect(1, 12, 31, 16, Y)
    for x in range(3, 30, 4):
        p.px(x, 14, rgb('fff4aa'))
    for cx, cor in ((6, 'e0283c'), (16, '3478ff'), (26, '28c878')):
        p.ell(cx - 2, 12, cx + 1, 15, rgb(cor))
        p.px(cx - 1, 13, rgb('ffffff'))
    for cx in (1, 11, 21, 31):
        p.ell(cx - 1, 0, cx + 1, 2, rgb('fff4aa'))
    p.finish('coroa')


def oculos():
    p = Peca(35, 11)
    lens, frame = rgb('16161e'), rgb('2a2a38')
    p.flat.add(lens[:3])
    p.rect(0, 1, 34, 2, frame)
    for x0 in (2, 19):
        p.poly([(x0, 2), (x0 + 13, 2), (x0 + 12, 8), (x0 + 9, 10), (x0 + 3, 10), (x0, 7)], lens)
        p.line([(x0 + 2, 4), (x0 + 5, 3)], rgb('78e6ff'))
        p.px(x0 + 3, 5, rgb('78e6ff'))
    p.finish('oculos')


def faixa():
    p = Peca(45, 14)
    r = rgb('d62a36')
    p.rect(12, 4, 44, 9, r)
    p.line([(12, 5), (44, 5)], rgb('ff6e6e'))
    p.poly([(13, 5), (2, 0), (0, 3), (10, 7)], shade(r, 0.85))   # pontas voando
    p.poly([(13, 7), (1, 9), (2, 13), (12, 9)], shade(r, 0.75))
    p.rect(11, 4, 14, 9, shade(r, 0.7))   # no
    p.rect(30, 5, 35, 8, rgb('e6e6ee'))   # placa
    p.line([(31, 6), (34, 6)], rgb('8a8ea0'))
    p.finish('faixa')


def fone():
    p = Peca(38, 21)
    s, S, led = rgb('3a3f50'), rgb('7a8296'), rgb('ff4fd8')
    p.flat.add(led[:3])
    p.d.arc([4, 0, 33, 30], 180, 360, fill=S, width=3)
    p.rect(0, 10, 7, 20, s)
    p.rect(30, 10, 37, 20, s)
    p.rect(1, 12, 6, 18, rgb('2a2d3a'))
    p.rect(31, 12, 36, 18, rgb('2a2d3a'))
    p.rect(2, 13, 4, 17, led)
    p.rect(33, 13, 35, 17, led)
    p.line([(36, 17), (37, 21)], s)       # microfone
    p.finish('fone')


def elmo():
    p = Peca(26, 26)
    st = rgb('9aa6b8')
    p.ell(1, 0, 25, 24, st)
    p.rect(1, 12, 25, 25, st)
    p.rect(13, 9, 25, 11, rgb('1a1e28'))  # fenda do visor
    p.rect(16, 13, 25, 14, rgb('1a1e28'))
    p.line([(12, 1), (12, 25)], shade(st, 0.78))  # crista central
    p.rect(10, 0, 14, 1, rgb('c8323c'))  # pluma curta
    for y in range(16, 25, 3):
        p.px(20, y, rgb('5a6478'))
        p.px(22, y + 1, rgb('5a6478'))
    p.rect(1, 22, 25, 25, shade(st, 0.8))
    p.finish('elmo')


def chapeu_pirata():
    p = Peca(32, 15)
    b, gold = rgb('1e1a22'), rgb('e8b84a')
    p.poly([(0, 11), (6, 3), (12, 6), (16, 0), (20, 6), (26, 3), (31, 11), (16, 14)], b)
    p.line([(1, 11), (16, 13), (30, 11)], gold)
    p.line([(6, 4), (12, 7)], gold)
    p.line([(20, 7), (25, 4)], gold)
    p.ell(13, 5, 19, 10, rgb('f2efe6'))   # caveira generica
    p.px(15, 7, b)
    p.px(17, 7, b)
    p.line([(14, 11), (18, 11)], rgb('f2efe6'))
    p.finish('chapeu-pirata')


def tapa_olho():
    p = Peca(30, 9)
    b = rgb('16141a')
    p.line([(0, 1), (29, 3)], b)
    p.ell(16, 1, 24, 8, b)
    p.px(18, 3, rgb('3c3846'))
    p.finish('tapa-olho', light=False)


def chapeu_mago():
    p = Peca(28, 32)
    c, star = rgb('3a2a9a'), rgb('ffe066')
    p.flat.add(star[:3])
    p.poly([(5, 25), (11, 9), (14, 2), (19, 0), (17, 5), (21, 25)], c)
    p.ell(0, 22, 27, 31, shade(c, 0.85))  # aba
    p.rect(5, 22, 21, 25, rgb('c99a2e'))  # fita
    for (x, y) in ((11, 13), (16, 8), (14, 19)):
        p.px(x, y, star); p.px(x - 1, y, star); p.px(x + 1, y, star); p.px(x, y - 1, star); p.px(x, y + 1, star)
    p.finish('chapeu-mago')


def mascara_ninja():
    p = Peca(22, 10)
    c = rgb('1c1e2a')
    p.poly([(0, 0), (21, 0), (20, 6), (14, 9), (6, 9), (1, 6)], c)
    p.line([(2, 3), (20, 3)], shade(c, 1.4))
    p.finish('mascara-ninja')


def chapeu_cauboi():
    p = Peca(34, 15)
    c = rgb('9a6a34')
    p.ell(0, 8, 33, 14, shade(c, 0.85))   # aba larga
    p.poly([(8, 10), (9, 2), (13, 0), (17, 2), (21, 0), (25, 2), (26, 10)], c)
    p.rect(8, 7, 26, 9, rgb('3a2414'))    # fita
    p.px(24, 8, rgb('e8c870'))
    p.finish('chapeu-cauboi')


def visor():
    p = Peca(26, 8)
    f, g = rgb('2a3440'), rgb('46e6ff')
    p.flat.add(g[:3])
    p.rect(0, 1, 25, 6, f)
    p.rect(3, 2, 25, 5, g)
    p.line([(5, 3), (14, 3)], rgb('d8fbff'))
    p.flat.add((216, 251, 255))
    p.finish('visor')


def aureola():
    p = Peca(24, 7)
    g = rgb('ffe680')
    p.ell(0, 0, 23, 6, g)
    p.ell(4, 2, 19, 4, (0, 0, 0, 0))
    p.line([(4, 1), (12, 0)], rgb('fffbe0'))
    p.flat.add(g[:3])
    p.finish('aureola', outline=False, light=False)


def chifres():
    p = Peca(28, 12)
    r = rgb('b01e26')
    p.poly([(3, 11), (0, 4), (1, 0), (4, 5), (8, 11)], r)
    p.poly([(20, 11), (24, 5), (27, 0), (28, 4), (25, 11)], r)
    p.line([(1, 1), (2, 5)], rgb('ff6a5a'))
    p.line([(26, 1), (25, 5)], rgb('ff6a5a'))
    p.finish('chifres')


def cartola():
    p = Peca(22, 22)
    b = rgb('1a1a22')
    p.rect(4, 0, 17, 17, b)
    p.rect(4, 12, 17, 15, rgb('7a1630'))  # fita
    p.ell(0, 16, 21, 21, shade(b, 1.1))   # aba
    p.line([(6, 1), (6, 11)], rgb('3a3a48'))
    p.finish('cartola')


def monoculo():
    p = Peca(9, 14)
    g = rgb('e8c35a')
    p.ell(0, 0, 8, 8, g)
    p.ell(2, 2, 6, 6, rgb('bfe8ff'))
    p.px(3, 3, rgb('ffffff'))
    p.line([(4, 9), (3, 13)], g)
    p.flat.add((191, 232, 255))
    p.finish('monoculo', light=False)


def bigode():
    p = Peca(16, 6)
    c = rgb('2a1a12')
    p.poly([(8, 0), (15, 2), (14, 5), (9, 3), (7, 3), (2, 5), (0, 2)], c)
    p.finish('bigode')


# ---------- skins por raridade (dez/2026) ----------
def kabuto():
    p = Peca(30, 22)
    lac, gold = rgb('7a1216'), rgb('e8b84a')
    p.ell(3, 4, 27, 26, lac)                       # cupula
    p.rect(0, 14, 29, 21, shade(lac, 0.8))         # abas laterais (shikoro)
    for y in (16, 19):
        p.line([(0, y), (29, y)], shade(lac, 0.6))
    p.poly([(15, 8), (8, 0), (11, 0), (15, 5), (19, 0), (22, 0)], gold)  # crista em V
    p.ell(13, 7, 17, 11, gold)
    p.rect(20, 12, 29, 14, rgb('1a1014'))          # pala
    p.finish('kabuto')


def elmo_viking():
    p = Peca(36, 22)
    st, horn = rgb('8a94a4'), rgb('efe4c8')
    p.ell(8, 4, 28, 26, st)
    p.rect(8, 15, 28, 21, st)
    p.rect(8, 14, 28, 16, rgb('8a5a2a'))           # aro de couro
    p.line([(18, 4), (18, 21)], shade(st, 0.75))
    p.rect(17, 16, 19, 21, shade(st, 0.7))         # protetor de nariz
    p.poly([(9, 12), (3, 8), (0, 1), (2, 0), (5, 5), (11, 9)], horn)    # chifre de tras
    p.poly([(27, 12), (33, 8), (35, 1), (34, 0), (31, 5), (25, 9)], horn)  # chifre da frente
    p.finish('elmo-viking')


def chapeu_detetive():
    p = Peca(34, 14)
    c = rgb('6a5a46')
    p.ell(0, 8, 33, 13, shade(c, 0.85))            # aba
    p.poly([(7, 10), (8, 3), (13, 1), (17, 3), (21, 1), (26, 3), (27, 10)], c)
    p.line([(17, 2), (17, 6)], shade(c, 0.7))      # vinco
    p.rect(7, 7, 27, 9, rgb('241a12'))             # fita
    p.finish('chapeu-detetive')


def capacete_astronauta():
    p = Peca(32, 32)
    white, glass = rgb('eef1f6'), rgb('9ad4ff', 64)
    p.ell(0, 0, 31, 31, white)
    p.ell(3, 3, 28, 26, glass)
    p.flat.add(glass[:3])
    p.line([(8, 7), (13, 5)], rgb('ffffff', 220))   # reflexo
    p.line([(7, 9), (8, 8)], rgb('ffffff', 220))
    p.flat.add((255, 255, 255))
    p.rect(9, 27, 22, 31, rgb('c8ced8'))           # gola
    p.rect(26, 12, 29, 15, rgb('ff8a1a'))          # luz
    p.flat.add((255, 138, 26))
    p.finish('capacete-astronauta', light=False)


def mascara_heroi():
    p = Peca(26, 8)
    c = rgb('1a1e40')
    p.poly([(0, 2), (4, 0), (12, 1), (14, 3), (16, 1), (24, 0), (25, 3), (22, 7), (15, 6), (13, 4), (11, 6), (3, 7)], c)
    p.ell(4, 2, 9, 5, rgb('ffffff'))
    p.ell(17, 2, 22, 5, rgb('ffffff'))
    p.flat.add((255, 255, 255))
    p.finish('mascara-heroi')


def presas():
    p = Peca(12, 6)
    w = rgb('f6f4ee')
    p.poly([(1, 0), (4, 0), (3, 5)], w)
    p.poly([(7, 0), (10, 0), (8, 5)], w)
    p.finish('presas', light=False)


def coroa_estelar():
    p = Peca(32, 18)
    band, star = rgb('3a1a8a'), rgb('ffe680')
    p.flat.add(star[:3])
    p.rect(2, 11, 29, 17, band)
    for x in range(4, 29, 4):
        p.px(x, 14, rgb('ff9af0'))
    for cx, cy, r in ((6, 6, 3), (16, 3, 4), (26, 6, 3)):
        p.poly([(cx, cy - r - 1), (cx + 1, cy - 1), (cx + r + 1, cy), (cx + 1, cy + 1), (cx, cy + r + 1), (cx - 1, cy + 1), (cx - r - 1, cy), (cx - 1, cy - 1)], star)
        p.line([(cx, cy + r + 1), (cx, 11)], rgb('c6a8ff'))
    p.finish('coroa-estelar')


def coroa_chamas():
    p = Peca(30, 20)
    o, y, r = rgb('ff7a00'), rgb('ffe14a'), rgb('d42a00')
    p.flat.update({o[:3], y[:3]})
    p.poly([(0, 19), (2, 8), (6, 13), (8, 2), (12, 11), (15, 0), (18, 11), (22, 3), (24, 13), (28, 7), (29, 19)], r)
    p.poly([(4, 19), (6, 12), (9, 15), (12, 6), (15, 13), (18, 6), (21, 15), (24, 11), (26, 19)], o)
    p.poly([(9, 19), (12, 12), (15, 16), (18, 12), (21, 19)], y)
    p.finish('coroa-chamas', light=False)


def capuz_espectral():
    p = Peca(34, 32)
    c = rgb('8ae8e0', 205)
    p.ell(2, 0, 31, 28, c)
    p.poly([(2, 14), (0, 31), (12, 31), (10, 16)], c)       # caimento atras
    p.ell(14, 8, 31, 30, (0, 0, 0, 0))                     # abertura do rosto
    p.line([(6, 3), (14, 1)], rgb('f0fffc', 220))
    p.finish('capuz-espectral', light=False)


def antena_holo():
    p = Peca(30, 18)
    ring, tip = rgb('2af0ff', 200), rgb('ff2ad8')
    p.flat.update({ring[:3], tip[:3]})
    p.ell(0, 11, 29, 17, ring)
    p.ell(3, 13, 26, 15, (0, 0, 0, 0))
    p.line([(8, 13), (5, 3)], rgb('9ab0c0'))
    p.line([(22, 13), (25, 3)], rgb('9ab0c0'))
    p.ell(3, 0, 7, 4, tip)
    p.ell(23, 0, 27, 4, tip)
    p.finish('antena-holo', outline=False, light=False)


def nemes():
    p = Peca(36, 32)
    gold, blue = rgb('e0a81a'), rgb('1a3aa8')
    p.ell(5, 0, 30, 20, gold)
    p.poly([(5, 10), (1, 31), (11, 31), (12, 14)], gold)   # aba de tras ate o ombro
    p.poly([(30, 10), (34, 28), (28, 28), (27, 14)], gold) # aba da frente
    p.ell(10, 9, 28, 24, (0, 0, 0, 0))                     # rosto
    for y in range(3, 31, 4):                              # listras so no pano
        for x in range(36):
            if p.img.getpixel((x, y))[3] > 0:
                p.px(x, y, blue)
    p.rect(16, 0, 19, 3, rgb('2a5cff'))                    # joia
    p.finish('nemes')


def asas_fenix():
    """Par de asas de fogo. O vão no meio deixa o corpo aparecer na frente."""
    p = Peca(72, 36)
    o, y, r = rgb('ff7a00'), rgb('ffe14a'), rgb('c41800')
    p.flat.update({o[:3], y[:3]})
    p.poly([(34, 16), (10, 4), (0, 12), (8, 16), (2, 26), (14, 20), (18, 32), (30, 18)], r)
    p.poly([(32, 16), (14, 8), (8, 16), (16, 18), (12, 24), (22, 20)], o)
    p.poly([(30, 16), (18, 12), (20, 18), (26, 16)], y)
    p.poly([(38, 14), (58, 2), (71, 8), (60, 16), (70, 24), (52, 18), (46, 30), (40, 16)], r)
    p.poly([(40, 14), (56, 6), (58, 14), (50, 16), (56, 22), (44, 16)], o)
    p.poly([(42, 14), (52, 8), (50, 15), (44, 14)], y)
    p.finish('asas-fenix', light=False)


def cauda_dragao():
    """Cauda de cobre com espinhos. Não é a barbatana da sereia."""
    p = Peca(56, 28)
    dark, mid, spike = rgb('4a1420'), rgb('c44830'), rgb('e8b060')
    p.poly([(54, 8), (36, 6), (18, 10), (8, 16), (20, 18), (40, 16), (54, 14)], dark)
    p.poly([(50, 10), (32, 9), (16, 14), (28, 15), (48, 13)], mid)
    for x, y in ((14, 10), (24, 6), (34, 5), (44, 7)):
        p.poly([(x, y + 8), (x + 3, y), (x + 6, y + 8)], spike)
    p.poly([(10, 14), (0, 8), (2, 18), (0, 26), (12, 18)], spike)
    p.finish('cauda-dragao')


def cauda_sereia():
    p = Peca(44, 26)
    a, b, c = rgb('0e6a48'), rgb('14c888'), rgb('d8ffe8')
    p.flat.add(c[:3])
    p.poly([(42, 8), (22, 6), (12, 12), (18, 18), (30, 15), (42, 13)], a)
    p.poly([(16, 12), (0, 2), (6, 13), (0, 24), (18, 16)], b)
    p.line([(4, 6), (12, 12)], c)
    p.line([(4, 20), (12, 16)], c)
    p.finish('cauda-sereia', light=False)


def orelhas_lobo():
    p = Peca(36, 18)
    fur, inn = rgb('6a4a32'), rgb('e8b0a0')
    p.poly([(4, 17), (2, 5), (10, 0), (16, 17)], fur)
    p.poly([(20, 17), (26, 0), (34, 5), (32, 17)], fur)
    p.poly([(6, 15), (8, 6), (12, 14)], inn)
    p.poly([(24, 15), (28, 6), (30, 14)], inn)
    p.finish('orelhas-lobo')


def mascara_farao():
    p = Peca(28, 16)
    gold, blue = rgb('e0a81a'), rgb('1a3aa8')
    p.flat.add(blue[:3])
    p.poly([(2, 4), (8, 0), (20, 0), (26, 4), (24, 14), (14, 15), (4, 14)], gold)
    p.ell(5, 5, 11, 10, blue)
    p.ell(17, 5, 23, 10, blue)
    p.rect(13, 1, 15, 4, rgb('2a5cff'))
    p.finish('mascara-farao')


def capuz_nevoa():
    p = Peca(40, 36)
    c = rgb('6a5090', 220)
    p.ell(4, 0, 36, 26, c)
    p.poly([(4, 14), (0, 34), (14, 34), (12, 18)], rgb('4a3870', 170))
    p.poly([(36, 14), (39, 32), (28, 34), (30, 16)], rgb('b0a0d0', 150))
    p.ell(14, 8, 34, 28, (0, 0, 0, 0))
    p.line([(8, 4), (18, 2)], rgb('e8d8ff', 220))
    p.finish('capuz-nevoa', light=False)


def barras_holo():
    """Faixas finas e claras: o corpo continua visível por baixo."""
    p = Peca(40, 48)
    c1, c2 = rgb('88a0ff', 90), rgb('ff3ea8', 70)
    p.flat.update({c1[:3], c2[:3]})
    for i, y in enumerate((8, 20, 32)):
        p.rect(4, y, 34, y, c1 if i % 2 == 0 else c2)
    p.finish('barras-holo', outline=False, light=False)


def capuz_ninja():
    p = Peca(34, 30)
    p.ell(4, 0, 30, 22, rgb('12101c'))
    p.poly([(4, 12), (1, 29), (12, 29), (10, 14)], rgb('0a0812'))
    p.poly([(28, 12), (32, 28), (22, 28), (24, 14)], rgb('2a2458'))
    p.ell(12, 8, 28, 22, (0, 0, 0, 0))
    p.rect(14, 11, 26, 14, rgb('5c4dff'))
    p.finish('capuz-ninja')


def elmo_gladiador():
    p = Peca(28, 36)
    bronze, crest, dark = rgb('c48848'), rgb('e02020'), rgb('6a4420')
    p.ell(4, 14, 24, 34, bronze)
    p.rect(7, 20, 21, 24, dark)
    p.poly([(9, 16), (12, 1), (16, 1), (19, 16)], crest)
    p.rect(13, 0, 15, 8, rgb('ffd0a0'))
    p.rect(8, 26, 20, 28, rgb('e8c48a'))
    p.finish('elmo-gladiador')


def coroa_folhas():
    p = Peca(34, 16)
    leaf, dark, berry = rgb('2e8a48'), rgb('143828'), rgb('c44830')
    p.flat.add(berry[:3])
    p.ell(2, 8, 32, 16, dark)
    for x in (4, 12, 20, 28):
        p.poly([(x, 12), (x + 4, 2), (x + 8, 12)], leaf)
        p.line([(x + 4, 4), (x + 4, 12)], dark)
    p.ell(14, 4, 18, 8, berry)
    p.finish('coroa-folhas')


def chapeu_pirata_fantasma():
    p = Peca(36, 16)
    felt, edge, skull = rgb('9af6ff', 150), rgb('e8fffc', 240), rgb('ffffff', 200)
    p.flat.update({edge[:3], skull[:3]})
    p.poly([(1, 12), (7, 3), (18, 0), (29, 3), (35, 12)], felt)
    p.poly([(0, 10), (18, 7), (35, 10), (33, 14), (3, 14)], felt)
    p.line([(1, 11), (35, 11)], edge)
    p.ell(15, 3, 21, 8, skull)
    p.px(16, 5, rgb('041820', 180))
    p.px(19, 5, rgb('041820', 180))
    p.finish('chapeu-pirata-fantasma', outline=False, light=False)


def asas_dragao():
    """Asas de couro, maiores que as de fogo da fênix."""
    p = Peca(84, 42)
    membrane, bone, edge = rgb('6a1828'), rgb('2a0c10'), rgb('e8b060')
    p.poly([(40, 20), (8, 6), (0, 16), (10, 22), (4, 34), (22, 28), (30, 40), (40, 24)], membrane)
    p.line([(40, 20), (8, 8)], bone, 2)
    p.line([(40, 20), (6, 30)], bone, 2)
    p.line([(12, 10), (28, 18)], edge)
    p.poly([(44, 18), (76, 2), (83, 12), (70, 20), (80, 32), (58, 26), (50, 40), (44, 22)], membrane)
    p.line([(44, 18), (78, 6)], bone, 2)
    p.line([(44, 18), (76, 28)], bone, 2)
    p.line([(56, 8), (70, 16)], edge)
    p.finish('asas-dragao')


def chifres_dragao():
    p = Peca(40, 22)
    horn, tip = rgb('c44830'), rgb('e8b060')
    p.poly([(8, 21), (4, 10), (10, 2), (16, 21)], horn)
    p.poly([(24, 21), (30, 2), (36, 10), (32, 21)], horn)
    p.px(10, 3, tip)
    p.px(30, 3, tip)
    p.finish('chifres-dragao')


def chapeu_canga():
    """Chapéu de couro do cangaço: copa redonda, aba curta e estrela."""
    p = Peca(40, 16)
    leather, dark, star = rgb('c4924a'), rgb('6a3e18'), rgb('f0d090')
    p.flat.add(star[:3])
    p.ell(10, 1, 30, 13, leather)
    p.rect(1, 10, 38, 14, dark)
    p.line([(8, 11), (32, 11)], rgb('e8c48a'))
    p.rect(19, 4, 21, 9, star)
    p.rect(16, 6, 24, 8, star)
    p.finish('chapeu-canga')


if __name__ == '__main__':
    for f in (gorro, bone, coroa, oculos, faixa, fone, elmo, chapeu_pirata, tapa_olho, chapeu_mago,
              mascara_ninja, chapeu_cauboi, visor, aureola, chifres, cartola, monoculo, bigode,
              kabuto, elmo_viking, chapeu_detetive, capacete_astronauta, mascara_heroi, presas,
              coroa_estelar, coroa_chamas, capuz_espectral, antena_holo, nemes,
              asas_fenix, cauda_dragao, cauda_sereia, orelhas_lobo, mascara_farao,
              capuz_nevoa, barras_holo, capuz_ninja, chapeu_canga,
              elmo_gladiador, coroa_folhas, chapeu_pirata_fantasma, asas_dragao, chifres_dragao):
        f()
