#!/usr/bin/env python3
"""Retrato do HUD (assets/ui/face-<id>.png, 168x168) do T e da Hora Morta,
recortado do idle da própria folha 4x15 (células 320x260), como os outros.
Uso: python3 tools/build_hora_faces.py"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CW, CH = 320, 260
SIDE = 104  # busto: cabeça + ombros, na mesma escala dos outros retratos


def busto(fid):
    cel = Image.open(ROOT / f'assets/sprites/{fid}.png').convert('RGBA').crop((0, 0, CW, CH))
    a = np.array(cel)[:, :, 3] > 40
    ys = np.where(a.any(axis=1))[0]
    y0 = int(ys[0])
    topo = a[y0:y0 + 40]
    xs = np.where(topo.any(axis=0))[0]
    cx = int((xs[0] + xs[-1]) / 2)
    x0 = max(0, min(CW - SIDE, cx - SIDE // 2))
    y0 = max(0, y0 - 6)
    face = cel.crop((x0, y0, x0 + SIDE, y0 + SIDE)).resize((168, 168), Image.NEAREST)
    face.save(ROOT / f'assets/ui/face-{fid}.png', optimize=True)
    print(fid, 'cabeça em', cx, y0)


for fid in ('t', 'hora-morta'):
    busto(fid)
