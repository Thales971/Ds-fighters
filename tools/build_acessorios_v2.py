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


if __name__ == '__main__':
    for f in (gorro, bone, coroa, oculos, faixa, fone, elmo, chapeu_pirata, tapa_olho, chapeu_mago,
              mascara_ninja, chapeu_cauboi, visor, aureola, chifres, cartola, monoculo, bigode):
        f()
