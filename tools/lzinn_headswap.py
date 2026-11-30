#!/usr/bin/env python3
"""Troca a cabeca BARBADA da folha nova do Lzinn (bloqueio | soco agachado |
chute no ar) pela cabeca ORIGINAL (bigode, sem barba) da folha 3 (parado).

Fonte:  arte-fonte/personagens/lzinn/lzin 5 bloqueio-agachado-chute.jpg
Cabeca: arte-fonte/personagens/lzinn/lzin 3.jpg (1o quadro parado)
Saida:  arte-fonte/personagens/lzinn/lzin 5 rosto-original.png (fundo magenta)

Por boneco: acha o topo e o centro do cabelo, poe a cabeca original inteira
(cabelo, rosto, bigode, pescoco; escalada pela largura do cabelo e alinhada
pelo topo) POR CIMA, apaga o que sobrou da barba para fora dela e, no
bloqueio, devolve as maos (com contorno) na frente do rosto.
Uso: python3 tools/lzinn_headswap.py [--preview arq.png]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'arte-fonte/personagens/lzinn'
MAG = (255, 0, 255)


def rgba_keyed(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    bg = (R > G + 40) & (B > G + 25)
    bg = ndimage.binary_closing(bg, np.ones((3, 3)))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    return np.dstack([a.astype(np.uint8), alpha])


def classes(px):
    """mascaras: escuro (cabelo/barba), pele, cinza (capuz/colar)."""
    R, G, B = (px[..., i].astype(int) for i in range(3))
    mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B)
    sat = mx - mn
    lum = (R + G + B) / 3
    dark = lum < 72
    skin = (R > G + 12) & (G > B) & (lum >= 72) & (R > 120)
    grey = (sat < 28) & (lum >= 72)
    return dark, skin, grey


def hair_box(alpha, dark, y0, y1, x0, x1):
    sub = (alpha[y0:y1, x0:x1] > 0) & dark[y0:y1, x0:x1]
    rowsum = sub.sum(axis=1)
    top = y0 + int(np.argmax(rowsum >= 6))
    band = (dark[top:top + 16, x0:x1]) & (alpha[top:top + 16, x0:x1] > 0)
    cols = np.where(band.any(axis=0))[0]
    return top, x0 + cols.min(), x0 + cols.max()


def main():
    tgt = rgba_keyed(Image.open(SRC / 'lzin 5 bloqueio-agachado-chute.jpg'))
    ref = rgba_keyed(Image.open(SRC / 'lzin 3.jpg'))
    # cabeca de referencia: 1o quadro parado da folha 3 (x 40..200, y 0..240)
    rd, rs, rg = classes(ref)
    rtop, rhx0, rhx1 = hair_box(ref[..., 3], rd, 0, 240, 40, 200)
    rw = rhx1 - rhx0
    rcx = (rhx0 + rhx1) / 2
    RH = 80  # do topo do cabelo ate a gola (rosto + pescoco)
    X0, X1 = int(rhx0 - 20), int(rhx1 + 26)
    head = ref[rtop:rtop + RH, X0:X1].copy()
    hy, hx = np.mgrid[0:head.shape[0], 0:head.shape[1]]
    hcx = rcx - X0
    ell = ((hx - hcx) / (0.62 * rw + 8)) ** 2 + ((hy - 36) / 42) ** 2 <= 1
    neck = (hy >= 50) & (np.abs(hx - (hcx + 4)) <= 16)
    _, _, hgrey = classes(head)
    keep = (head[..., 3] > 0) & (ell | neck) & ~(neck & ~ell & hgrey)
    head[..., 3] = np.where(keep, 255, 0)
    out = tgt.copy()
    td, ts, tg = classes(tgt)
    rows = [(47, 294), (356, 553), (597, 852)]
    cols = [[(57, 229), (347, 519), (643, 814), (937, 1109)],
            [(43, 216), (326, 552), (627, 846), (920, 1143)],
            [(57, 254), (353, 575), (641, 862), (941, 1150)]]
    H, W = tgt.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    for ri, (y0, y1) in enumerate(rows):
        for (x0, x1) in cols[ri]:
            top, hx0, hx1 = hair_box(tgt[..., 3], td, y0, y1, x0, x1)
            cx = (hx0 + hx1) / 2
            sc = (hx1 - hx0) / rw
            hh = Image.fromarray(head, 'RGBA')
            nw, nh = max(1, round(hh.width * sc)), max(1, round(hh.height * sc))
            hh = hh.resize((nw, nh), Image.LANCZOS)
            px, py = round(cx - hcx * sc), round(top)
            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            layer.alpha_composite(hh, (px, py))
            la = np.asarray(layer)
            cover = la[..., 3] > 40
            # cabeca original POR CIMA
            comp = np.asarray(Image.alpha_composite(Image.fromarray(out, 'RGBA'), layer)).copy()
            # o que sobrou da cabeca barbada fora da cabeca nova some
            cyc = top + 36 * sc
            ellT = ((xx - cx) / (0.7 * (hx1 - hx0) + 10)) ** 2 + ((yy - cyc) / (48 * sc)) ** 2 <= 1
            # barba fica do lado do ROSTO (direita do centro); a listra preta do capuz fica atras
            faixa = (xx >= cx - 4) & (xx <= hx1 + 6) & (yy <= top + 70 * sc)
            left = ellT & faixa & ~cover & (td | ts) & ~tg
            comp[..., 3] = np.where(left, 0, comp[..., 3])
            if ri == 0:  # bloqueio: as maos (com contorno) voltam por cima do rosto
                skin = ts & (xx > cx + 12) & (yy > top + 22 * sc) & (yy < top + 90 * sc)
                skin = ndimage.binary_opening(skin, np.ones((3, 3)))
                hand = (skin | (ndimage.binary_dilation(skin, np.ones((3, 3))) & td)) & (tgt[..., 3] > 0)
                comp[hand] = tgt[hand]
            box = (slice(y0, y1), slice(x0, x1))
            out[box] = comp[box]
    res = Image.new('RGB', (W, H), MAG)
    res.paste(Image.fromarray(out, 'RGBA'), (0, 0), Image.fromarray(out, 'RGBA'))
    dst = SRC / 'lzin 5 rosto-original.png'
    res.save(dst)
    print('ok', dst)
    if '--preview' in sys.argv:
        res.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
