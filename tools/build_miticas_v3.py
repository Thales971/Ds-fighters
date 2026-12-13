#!/usr/bin/env python3
"""Miticas v3: refaz as pecas que ficaram feias no jogo.

- Dragao: chifres curvos assentados na cabeca, asas de morcego com ossos e
  membrana recortada, cauda afinando ate a ponta de lanca.
- Lobisomem: orelhas cinzentas mais curtas, com tufo.
- Espectro: capuz de verdade, aberto na frente, com nevoa caindo atras.
- Sereia: cauda que desce do quadril ate o chao, com barbatana aberta.
Substitui essas pecas de tools/build_acessorios_v2.py (rode depois dele).

Uso: python3 tools/build_miticas_v3.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_acessorios_v2 import Peca, rgb, shade  # noqa: E402

COBRE = rgb('b8482a')
COURO = rgb('7a1e2a')
OSSO = rgb('e8b060')


def chifres_dragao():
    p = Peca(34, 14)
    escuro = shade(COBRE, 0.75)
    # dois chifres saindo da testa e varrendo pra tras (o jogo espelha)
    for bx in (8, 26):
        p.poly([(bx, 13), (bx + 5, 13), (bx + 2, 8), (bx - 2, 4), (bx - 6, 1), (bx - 3, 6)], COBRE)
        p.line([(bx + 1, 12), (bx - 1, 7), (bx - 4, 3)], escuro)
        p.px(bx - 6, 1, OSSO)
        p.px(bx - 5, 2, OSSO)
    p.finish('chifres-dragao')


def asas_dragao():
    W, H = 70, 38
    p = Peca(W, H)
    cx = W // 2
    for lado in (-1, 1):
        def X(x):
            return cx + lado * x
        ombro = (X(4), 24)
        cotovelo = (X(14), 8)
        pulso = (X(24), 2)
        dedos = [(X(33), 4), (X(34), 16), (X(28), 28), (X(18), 32)]
        # membrana: do ombro, pelos dedos, com recorte entre eles
        pts = [ombro, cotovelo, pulso, dedos[0]]
        for a, b in zip(dedos, dedos[1:]):
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            pts += [(round(mx - lado * 3), round(my)), b]
        pts += [(X(8), 30)]
        p.poly(pts, COURO)
        p.poly([ombro, cotovelo, pulso, dedos[1], (X(12), 26)], shade(COURO, 1.18))
        # ossos
        p.line([ombro, cotovelo, pulso], COBRE, 2)
        for d in dedos:
            p.line([pulso, d], shade(COBRE, 0.85))
        p.px(pulso[0] + lado, pulso[1] - 1, OSSO)
        p.px(pulso[0] + 2 * lado, pulso[1] - 2, OSSO)
    p.finish('asas-dragao')


def cauda_dragao():
    W, H = 56, 24
    p = Peca(W, H)
    # sai do quadril (direita) e desce curvando ate o chao (esquerda)
    pts = [(55, 2), (55, 9), (44, 12), (32, 16), (20, 19), (9, 20), (8, 17), (19, 15), (31, 11), (43, 6)]
    p.poly(pts, COBRE)
    p.line([(54, 8), (44, 11), (32, 15), (20, 18), (10, 19)], shade(COBRE, 0.7))  # barriga
    # espinhos nas costas da cauda
    for x, y in ((48, 4), (40, 7), (32, 10), (24, 13), (16, 15)):
        p.poly([(x - 2, y + 1), (x, y - 4), (x + 2, y + 1)], OSSO)
    # ponta de lanca
    p.poly([(9, 17), (0, 14), (3, 19), (0, 23), (9, 20)], COURO)
    p.finish('cauda-dragao')


def orelhas_lobo():
    p = Peca(34, 14)
    pelo, claro, dentro = rgb('6e6a72'), rgb('a8a2ac'), rgb('d89a9a')
    for bx in (3, 21):
        p.poly([(bx, 13), (bx + 2, 3), (bx + 5, 0), (bx + 10, 13)], pelo)
        p.poly([(bx + 3, 12), (bx + 4, 5), (bx + 7, 12)], dentro)
        p.line([(bx + 1, 10), (bx + 3, 4)], claro)
        p.px(bx + 5, 0, claro)
    p.finish('orelhas-lobo')


def capuz_nevoa():
    p = Peca(36, 40)
    tecido, sombra, borda = rgb('5a4284', 235), rgb('2e2048', 235), rgb('c8b4f0', 235)
    # capuz: copa redonda, abertura do rosto na frente (direita)
    p.ell(2, 0, 32, 28, tecido)
    p.poly([(2, 14), (0, 30), (6, 38), (12, 26)], tecido)        # cai atras
    p.ell(14, 7, 34, 27, (0, 0, 0, 0))                           # rosto livre
    p.d.arc([13, 6, 33, 28], 110, 290, fill=borda, width=2)      # bainha clara
    p.line([(6, 4), (16, 1)], rgb('8a72b8', 235))
    # nevoa escorrendo das costas
    for i, (x, y) in enumerate(((3, 32), (8, 35), (1, 37), (10, 39))):
        p.ell(x - 2, y - 2, x + 2, y + 1, rgb('b8a8e0', 150 - i * 25))
    p.finish('capuz-nevoa', light=False)


def cauda_sereia():
    p = Peca(34, 50)
    esc, cor, brilho = rgb('0a5a3e'), rgb('14b47a'), rgb('bff8dc')
    p.flat.add(brilho[:3])
    # desce do quadril (topo, direita) e curva pra tras ate o chao
    p.poly([(30, 0), (33, 6), (30, 20), (24, 32), (16, 40), (12, 38), (18, 30), (22, 18), (22, 4)], cor)
    p.line([(31, 4), (28, 18), (22, 30), (15, 38)], esc)
    for y in range(4, 34, 5):                                       # escamas
        p.px(26 - y // 6, y, brilho)
    # barbatana aberta no chao
    p.poly([(15, 38), (0, 34), (5, 42), (2, 49), (16, 43)], rgb('ff7ac8'))
    p.line([(3, 37), (13, 40)], brilho)
    p.line([(4, 46), (13, 42)], brilho)
    p.finish('cauda-sereia')


if __name__ == '__main__':
    orelhas_lobo()
    capuz_nevoa()
    cauda_sereia()
    chifres_dragao()
    asas_dragao()
    cauda_dragao()
