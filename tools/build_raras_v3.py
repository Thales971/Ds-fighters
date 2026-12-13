#!/usr/bin/env python3
"""Raras e ultras v3: pecas refeitas depois do teste de todas as skins no jogo.

- elmo-gladiador: elmo aberto (rosto livre), crista vermelha e protecao da nuca.
- gola-vampiro: gola alta de capa, preta por fora e vermelha por dentro.
- presas: so duas presas, sem contorno (antes pareciam uma grade de dentes).
- oculos-protecao: oculos de laboratorio na testa, para o Cientista Maluco.

Uso: python3 tools/build_raras_v3.py (depois de build_acessorios_v2.py)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_acessorios_v2 import Peca, rgb, shade  # noqa: E402


def elmo_gladiador():
    p = Peca(34, 26)
    bronze, crista, escuro = rgb('c8904c'), rgb('d42a2a'), rgb('7a4a20')
    p.ell(2, 5, 30, 33, shade(bronze, 0.78))               # casco redondo
    p.ell(4, 6, 26, 26, bronze)                            # volume
    p.ell(7, 8, 16, 16, shade(bronze, 1.22))               # brilho
    p.rect(2, 19, 10, 25, shade(bronze, 0.78))                          # protecao da nuca
    p.ell(17, 12, 40, 36, (0, 0, 0, 0))                    # rosto livre na frente
    p.img.paste((0, 0, 0, 0), (0, 26, 34, 26))
    p.d.arc([2, 5, 30, 33], 200, 330, fill=shade(bronze, 1.25), width=1)
    p.line([(3, 17), (18, 15)], escuro)                    # aro
    for x in (6, 11, 16):
        p.px(x, 16, rgb('f0d090'))                         # rebites
    # crista de crina, de tras pra frente
    p.poly([(4, 8), (8, 2), (16, 0), (24, 2), (27, 7), (21, 6), (15, 4), (8, 6)], crista)
    for x in range(7, 25, 3):
        p.px(x, 2, shade(crista, 1.3))
    p.finish('elmo-gladiador')


def presas():
    p = Peca(10, 5)
    w = rgb('f6f4ee')
    p.poly([(1, 0), (3, 0), (2, 4)], w)
    p.poly([(6, 0), (8, 0), (7, 4)], w)
    p.finish('presas', outline=False, light=False)


def gola_vampiro():
    p = Peca(36, 22)
    preto, vermelho = rgb('1a0a14'), rgb('a01830')
    p.poly([(0, 2), (8, 20), (28, 20), (36, 2), (26, 12), (10, 12)], preto)
    p.poly([(4, 5), (10, 17), (26, 17), (32, 5), (25, 13), (11, 13)], vermelho)
    p.finish('gola-vampiro')


def oculos_protecao():
    p = Peca(30, 12)
    alca, aro, lente = rgb('3a3a40'), rgb('8a9098'), rgb('b6ff4a')
    p.flat.add(lente[:3])
    p.rect(0, 4, 29, 6, alca)
    for cx in (9, 21):
        p.ell(cx - 6, 0, cx + 5, 11, aro)
        p.ell(cx - 4, 2, cx + 3, 9, lente)
        p.px(cx - 2, 3, rgb('f4fff0'))
    p.finish('oculos-protecao')


if __name__ == '__main__':
    elmo_gladiador()
    gola_vampiro()
    presas()
    oculos_protecao()
