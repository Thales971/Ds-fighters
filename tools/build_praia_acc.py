#!/usr/bin/env python3
"""Acessorios da skin Praia: chapeu de palha, bone virado e um item por lutador.

Uso: python3 tools/build_praia_acc.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/acc'
SCALE = 2
OUTLINE = (24, 14, 30, 255)

# id, peca. A cor muda por lutador para nenhuma peca repetir o tom.
LUTADORES = [
    ('du', 'coco'), ('iales', 'boia'), ('felipinho', 'prancha'), ('stack', 'balde'),
    ('gitmaster', 'toalha'), ('bughunter', 'sombrinha'), ('frontend', 'prancha'), ('backend', 'pato'),
    ('devops', 'balde'), ('qa', 'sombrinha'), ('scrum', 'boia'), ('fullstack', 'toalha'),
    ('kotlin', 'pato'), ('hacker', 'prancha'), ('java', 'coco'), ('merc', 'boia'),
    ('bhm', 'sombrinha'), ('gemini', 'boia'), ('meta', 'toalha'), ('mis', 'coco'),
    ('dev-senior', 'sombrinha'), ('dolynho', 'balde'), ('urbano', 'prancha'), ('xeon', 'boia'),
    ('qwen', 'sombrinha'), ('thl', 'pato'), ('lobao', 'coco'), ('winx-exe', 'boia'),
    ('dandara-query', 'toalha'), ('nina-vector', 'prancha'), ('hana', 'coco'), ('cyber-psicopata', 'pato'),
    ('grika', 'sombrinha'), ('guarda-digital', 'balde'), ('engenheira-prompt', 'toalha'), ('lia', 'prancha'),
    ('nexo', 'boia'), ('maximilian', 'sombrinha'), ('t', 'balde'), ('hora-morta', 'sombrinha'),
    ('jess', 'toalha'), ('dante', 'coco'), ('kaue', 'prancha'), ('lyra', 'toalha'),
    ('lzinn', 'boia'), ('cracker', 'pato'), ('captcha-guard', 'balde'), ('dev-veterano', 'sombrinha'),
    ('dev-virado', 'prancha'), ('domador', 'coco'), ('icaro', 'boia'), ('jester', 'balde'),
    ('john-vibe', 'prancha'), ('kernor', 'sombrinha'), ('kira', 'pato'), ('kuno', 'toalha'),
    ('larper', 'prancha'), ('miko', 'coco'), ('milena', 'boia'), ('nimbo', 'pato'),
    ('odette', 'prancha'), ('ponteiro', 'toalha'), ('rafael', 'balde'), ('stella', 'sombrinha'),
    ('boneco-treino', 'balde'),
]


def rgb(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def shade(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c[:3]) + (c[3],)


def hsl(h, s, l, a=255):
    h = (h % 360) / 360
    def f(n):
        k = (n + h * 12) % 12
        c = l - s * min(l, 1 - l)
        return c + (l - c) * max(-1, min(k - 3, 9 - k, 1))
    return tuple(max(0, min(255, int(round(f(n) * 255)))) for n in (0, 8, 4)) + (a,)


class Peca:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)

    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=c)

    def ell(self, x0, y0, x1, y1, c):
        self.d.ellipse([x0, y0, x1, y1], fill=c)

    def poly(self, pts, c):
        self.d.polygon(pts, fill=c)

    def line(self, pts, c, w=1):
        self.d.line(pts, fill=c, width=w)

    def finish(self, name):
        im = self.img
        W, H = self.w, self.h
        src = im.copy()

        def a(x, y):
            return 0 <= x < W and 0 <= y < H and src.getpixel((x, y))[3] > 0

        for y in range(H):
            for x in range(W):
                c = src.getpixel((x, y))
                if c[3] == 0:
                    continue
                if not a(x, y - 1):
                    im.putpixel((x, y), shade(c, 1.22))
                elif not a(x, y + 1):
                    im.putpixel((x, y), shade(c, 0.72))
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


def chapeu_palha():
    p = Peca(40, 16)
    palha, fita = rgb('e2b84a'), rgb('c44830')
    p.ell(8, 1, 32, 12, palha)
    p.rect(1, 9, 38, 13, palha)
    p.rect(10, 6, 30, 8, fita)
    p.finish('chapeu-palha')


def bone_virado():
    p = Peca(34, 16)
    cor, aba = rgb('2a6ad4'), rgb('163e86')
    p.ell(6, 1, 30, 14, cor)
    p.rect(6, 10, 30, 13, cor)
    p.poly([(4, 9), (0, 11), (2, 14), (8, 12)], aba)  # aba para tras
    p.rect(16, 2, 18, 4, rgb('f4f1ea'))
    p.finish('bone-virado')


def desenha(kind, cor, nome):
    p = Peca(28, 36)
    c = rgb(cor)
    esc = shade(c, 0.62)
    claro = shade(c, 1.25)
    if kind == 'prancha':
        p.poly([(8, 2), (18, 2), (20, 30), (6, 30)], c)
        p.poly([(8, 2), (13, 2), (12, 30), (6, 30)], claro)
        p.line([(10, 6), (16, 6)], rgb('ffffff'))
    elif kind == 'boia':
        p.ell(2, 8, 26, 32, c)
        p.ell(8, 14, 20, 26, (0, 0, 0, 0))
        p.rect(12, 8, 16, 32, claro)
    elif kind == 'balde':
        p.poly([(6, 10), (22, 10), (20, 30), (8, 30)], c)
        p.rect(5, 8, 23, 12, esc)
        p.line([(8, 6), (20, 2)], esc)
    elif kind == 'coco':
        p.ell(6, 12, 22, 30, rgb('6a3e18'))
        p.ell(12, 8, 18, 16, claro)
        p.line([(15, 8), (15, 2)], rgb('e8c48a'))
        p.px = None
        p.rect(14, 18, 15, 19, rgb('3a2414'))
        p.rect(18, 20, 19, 21, rgb('3a2414'))
    elif kind == 'toalha':
        p.rect(4, 8, 24, 30, c)
        for y in range(10, 30, 4):
            p.rect(4, y, 24, y + 1, claro)
        p.rect(4, 8, 24, 11, rgb('ffffff'))
    elif kind == 'sombrinha':
        p.poly([(2, 16), (14, 4), (26, 16)], c)
        p.poly([(6, 16), (14, 8), (22, 16)], claro)
        p.rect(13, 16, 15, 34, esc)
    elif kind == 'pato':
        p.poly([(2, 20), (12, 16), (14, 24), (2, 26)], c)
        p.poly([(14, 18), (26, 14), (26, 24), (14, 26)], esc)
    else:
        p.ell(6, 10, 22, 28, c)
    p.finish(nome)


def main():
    chapeu_palha()
    bone_virado()
    vistos = set()
    for i, (fid, kind) in enumerate(LUTADORES):
        cor = '#%02x%02x%02x' % hsl((i * 23 + 12) % 360, 0.62, 0.55)[:3]
        chave = (kind, cor)
        if chave in vistos:
            cor = '#%02x%02x%02x' % hsl((i * 23 + 40) % 360, 0.7, 0.48)[:3]
        vistos.add((kind, cor))
        desenha(kind, cor, 'praia-' + fid)
        print(fid, kind, cor)
    print(len(LUTADORES), 'itens')


if __name__ == '__main__':
    main()
