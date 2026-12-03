#!/usr/bin/env python3
"""Acessorios-premio dos DESAFIOS DIARIOS: versoes recoloridas das artes de
assets/acc/ (os originais nao sao alterados). Gera assets/acc/<id>.png.
   python3 tools/build_acessorios_desafio.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

ACC = Path(__file__).resolve().parents[1] / 'assets/acc'


def recolor(src, dst, tint, mix=0.85, brilho=1.0):
    im = Image.open(ACC / src).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3:]
    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2])[..., None]
    alvo = np.clip(lum * np.array(tint, np.float32) * 1.6 * brilho, 0, 1)
    # escuros continuam escuros (contorno preto da arte fica preto)
    peso = np.clip((lum - 0.12) / 0.25, 0, 1) * mix
    out = rgb * (1 - peso) + alvo * peso
    Image.fromarray((np.concatenate([out, al], -1) * 255).round().astype(np.uint8)).save(ACC / dst, optimize=True)
    print('ok', dst)


recolor('bone.png', 'bone-dourado.png', (1.0, 0.8, 0.25), brilho=1.4)
recolor('coroa.png', 'coroa-cristal.png', (0.45, 0.92, 1.0), brilho=1.1)
recolor('oculos.png', 'oculos-neon.png', (1.0, 0.3, 0.9), mix=1.0, brilho=1.9)
recolor('faixa.png', 'faixa-dourada.png', (1.0, 0.82, 0.28), brilho=1.4)
recolor('fone.png', 'fone-neon.png', (0.3, 1.0, 0.55))
recolor('gorro-natal.png', 'gorro-roxo.png', (0.62, 0.35, 1.0))
