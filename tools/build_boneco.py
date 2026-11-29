#!/usr/bin/env python3
"""Folha do BONECO DE TREINO a partir da arte original (fundo ja transparente).

Fonte: arte-fonte/personagens/treinamento/training-dummy-spritesheet.png
  grade 4x4 de 480 px: linha 0 parado | 1 apanhando (faisca) | 2 balancando | 3 parado (variacao)
Saida: assets/sprites/boneco-treino.png — 4 colunas x 15 poses de 320x260,
mesma escala em todos os quadros, base no chao (y=247) e centrada na celula.

A integracao antiga cortava numa grade 3x3 que nao existe: sobrava um borrao
marrom atras do boneco e pedacos de outras celulas. Uso: python3 tools/build_boneco.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'arte-fonte/personagens/treinamento/training-dummy-spritesheet.png'
OUT = ROOT / 'assets/sprites/boneco-treino.png'
CW, CH, FOOT, HEIGHT = 320, 260, 247, 195  # altura do boneco parado no jogo (igual a antes)
POSES = ['idle', 'walk', 'jump', 'crouch', 'punch', 'kick', 'cpunch', 'ckick', 'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win']
# pose do jogo -> linha da arte (o boneco nao anda nem ataca: "golpes" sao o balanco)
ROW = {'idle': 0, 'walk': 3, 'jump': 0, 'crouch': 0, 'punch': 2, 'kick': 2, 'cpunch': 2, 'ckick': 2,
       'jpunch': 2, 'jkick': 2, 'special': 2, 'hit': 1, 'block': 3, 'ko': 1, 'win': 0}


def cell(src, c, r):
    s = src.width // 4
    im = src.crop((c * s, r * s, (c + 1) * s, (r + 1) * s))
    # limpa poeira quase invisivel na borda (alfa baixo) pra bbox ficar justa
    a = im.getchannel('A').point(lambda v: 0 if v < 12 else v)
    im.putalpha(a)
    return im


def base_center(im):
    """centro horizontal da base de madeira (faixa de baixo do desenho): o pivo do boneco."""
    a = im.getchannel('A')
    x0, y0, x1, y1 = a.point(lambda v: 255 if v > 40 else 0).getbbox()
    band = a.crop((0, y1 - 40, im.width, y1)).point(lambda v: 255 if v > 40 else 0).getbbox()
    return (band[0] + band[2]) / 2, y1


def main():
    src = Image.open(SRC).convert('RGBA')
    ref = cell(src, 0, 0)
    bb = ref.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    sc = HEIGHT / (bb[3] - bb[1])
    sheet = Image.new('RGBA', (CW * 4, CH * len(POSES)), (0, 0, 0, 0))
    for pi, pose in enumerate(POSES):
        for c in range(4):
            im = cell(src, c, ROW[pose])
            cx, bottom = base_center(im)
            im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
            x = round(CW / 2 - cx * sc)
            y = round(FOOT - bottom * sc)
            frame = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
            frame.alpha_composite(im, (x, y)) if x >= 0 and y >= 0 else frame.paste(im, (x, y), im)
            sheet.alpha_composite(frame, (c * CW, pi * CH))
    sheet.save(OUT, optimize=True)
    print('ok', OUT, sheet.size, 'escala', round(sc, 3))


if __name__ == '__main__':
    main()
