#!/usr/bin/env python3
"""Acessorios da skin Praia, no mesmo estilo de tools/build_acessorios_v2.py
(grade logica ampliada 2x, brilho em cima, sombra embaixo, contorno escuro).

- chapeu-palha: palha trancada com fita.
- bone-virado: o bone do v2 com a aba pra tras, em turquesa.
- viseira: viseira de sol, aba pra frente.
- colar-flores-1..6: colar havaiano no pescoco, seis combinacoes de flor.

Antes havia um item solto ao lado de cada lutador (prancha, balde...). Ele
flutuava no ar durante a luta, entao saiu: o colar ocupa esse lugar.

Uso: python3 tools/build_praia_acc.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_acessorios_v2 import Peca, rgb, shade  # noqa: E402


def chapeu_palha():
    p = Peca(42, 17)
    palha, escura, fita = rgb('e8c25a'), rgb('b88a2e'), rgb('d6453a')
    p.ell(10, 1, 32, 14, palha)          # copa
    p.ell(0, 10, 41, 16, palha)          # aba larga
    for x in range(2, 40, 3):            # trama da aba
        p.px(x, 13, escura)
        p.px(x + 1, 12, rgb('f6dc8a'))
    for y in range(3, 10, 3):            # trama da copa
        for x in range(13 + (y % 2), 30, 3):
            p.px(x, y, escura)
    p.rect(10, 8, 32, 10, fita)          # fita
    p.rect(30, 8, 33, 12, shade(fita, 0.8))  # laco caindo
    p.finish('chapeu-palha')


def bone_virado():
    p = Peca(33, 15)
    cor = rgb('1fb5a8')
    p.ell(9, 1, 31, 22, cor)
    p.rect(9, 11, 31, 13, cor)
    p.img.paste((0, 0, 0, 0), (0, 14, 33, 15))
    p.poly([(0, 11), (14, 10), (14, 13), (0, 13)], shade(cor, 0.72))  # aba pra tras
    p.rect(19, 0, 21, 1, rgb('f4f1ea'))
    p.line([(19, 2), (19, 11)], shade(cor, 0.8))
    p.line([(26, 4), (26, 11)], shade(cor, 0.8))
    p.rect(21, 6, 25, 9, rgb('f4f1ea'))  # sol no logo
    p.rect(22, 7, 24, 8, rgb('ffb020'))
    p.finish('bone-virado')


def viseira():
    p = Peca(34, 10)
    faixa, aba = rgb('ff6f91'), rgb('ffd24a')
    p.rect(2, 2, 24, 5, faixa)           # tira em volta da cabeca
    p.poly([(16, 4), (33, 5), (31, 8), (16, 7)], aba)  # aba pra frente
    p.line([(18, 5), (30, 6)], rgb('fff0a0'))
    p.finish('viseira')


FLORES = [
    ('ff4f7b', 'ffd84a'), ('ffb020', 'ff4f7b'), ('f4f1ea', 'ff8a3a'),
    ('b06bff', 'ffd84a'), ('4fd2ff', 'f4f1ea'), ('ff7a3a', '9cff6a'),
]


def colar(n, petala, miolo):
    p = Peca(30, 14)
    pe, mi, folha = rgb(petala), rgb(miolo), rgb('2f9e4a')
    p.flat.add(mi[:3])
    # o colar desce em "U" na frente do peito
    pts = [(1, 1), (4, 5), (8, 8), (12, 10), (16, 10), (20, 9), (24, 6), (28, 2)]
    for i, (x, y) in enumerate(pts):
        if i % 3 == 1:
            p.ell(x - 1, y - 1, x + 2, y + 1, folha)
        p.ell(x - 2, y - 2, x + 2, y + 2, pe if i % 2 == 0 else shade(pe, 0.86))
        p.px(x, y, mi)
    p.finish(f'colar-flores-{n}')


def coroa_hibisco():
    p = Peca(36, 14)
    folha, folha2 = rgb('2f9e4a'), rgb('5fd06a')
    p.ell(1, 6, 35, 12, folha)                 # aro de folhas
    for x in range(3, 34, 4):
        p.poly([(x, 8), (x + 3, 3), (x + 4, 8)], folha2)
    for cx, cor in ((7, 'ff4f7b'), (17, 'ffb020'), (27, 'ff4f7b')):
        c = rgb(cor)
        p.ell(cx - 4, 2, cx + 4, 10, c)
        p.ell(cx - 2, 4, cx + 2, 8, shade(c, 0.8))
        p.px(cx, 6, rgb('ffe680'))
        p.px(cx + 1, 5, rgb('ffe680'))
    p.finish('coroa-hibisco')


PRANCHAS = [('f4f1ea', 'ff4f7b', '1fb5a8'), ('ffd24a', '1f6fd0', 'f4f1ea'), ('1fb5a8', 'ffb020', 'ff4f7b')]


def prancha(n, base, faixa, ponta):
    p = Peca(16, 48)
    b, f, t = rgb(base), rgb(faixa), rgb(ponta)
    p.ell(2, 0, 13, 22, b)
    p.ell(2, 26, 13, 47, b)
    p.rect(2, 10, 13, 37, b)
    p.ell(4, 0, 11, 8, t)                      # bico colorido
    p.rect(7, 4, 8, 44, f)                     # longarina / faixa central
    p.rect(3, 20, 12, 22, f)
    p.rect(3, 25, 12, 26, f)
    p.poly([(6, 44), (9, 44), (8, 47)], shade(b, 0.6))  # quilha
    p.finish(f'prancha-surf-{n}')


if __name__ == '__main__':
    coroa_hibisco()
    for i, cores in enumerate(PRANCHAS, 1):
        prancha(i, *cores)
    chapeu_palha()
    bone_virado()
    viseira()
    for i, (a, b) in enumerate(FLORES, 1):
        colar(i, a, b)
