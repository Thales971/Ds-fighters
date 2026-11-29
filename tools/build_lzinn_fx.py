#!/usr/bin/env python3
"""Atlas de habilidades do LZINN (influenciador apostador, estilo Hakari) a partir
da arte do dono em arte-fonte/personagens/lzinn/ (7 folhas, grade 4 colunas).
  1 impactos (aneis, estrelas, explosoes)   2 caca-niquel 777 (girando -> jackpot)
  3 moedas, confete, arco-iris, brilho      4 portas do pachinko (raios, cupula)
  5 raios (crescendo, estouro)              6 trem do cassino
  7 fichas/cartas voando, explosao, estilhacos (6 linhas)
Saida: assets/abilities/lzinn.png (4 colunas x 17 linhas de 128 px), lista em ROWS.

Uso: python3 tools/build_lzinn_fx.py [--preview arq.png]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'arte-fonte/personagens/lzinn'
S = 128

SHEETS = {
    1: (SRC / 'lzin habilidade 1.jpg', 4, 5, 7),
    2: (SRC / 'lzin habilidade 2.jpg', 4, 5, 7),
    3: (SRC / 'Lzin habilidade 3.jpg', 4, 5, 7),
    4: (SRC / 'lzin habilidade 4.jpg', 4, 5, 13),  # grade com linhas escuras: corta mais
    5: (SRC / 'Lzin habilidade 5.jpg', 4, 5, 7),
    6: (SRC / 'lzin habilidade 6.jpg', 4, 5, 7),
    7: (SRC / 'lzin habilidade 7.jpg', 4, 6, 7),
}
L = lambda sid, r: [(sid, c, r) for c in range(4)]
# linha do atlas -> 4 quadros (folha, coluna, linha) — kit em js/data/kits-final.js
ROWS = [
    L(7, 0),   # 0 Ficha da Sorte: ficha girando (roxa -> dourada)
    L(3, 0),   # 1 Chuva de Moedas: moedas
    L(4, 2),   # 2 Portas do Pachinko: portas abrindo com raios dourados
    L(6, 1),   # 3 Trem do Cassino: trem em movimento
    L(2, 3),   # 4 JACKPOT (ult): 777 dourado brilhando
    L(1, 1),   # 5 impacto da ficha: estrela
    L(3, 1),   # 6 impacto das moedas: moedas + confete
    L(1, 2),   # 7 impacto do trem: explosao
    L(2, 1),   # 8 roleta girando (lancamento da ult)
    L(2, 4),   # 9 jackpot estourando
    L(5, 2),   # 10 raio do jackpot (cai no rival)
    L(3, 2),   # 11 arco-iris (aura do jackpot)
    L(3, 3),   # 12 brilho dourado (cura do jackpot)
    L(4, 0),   # 13 porta surgindo (lancamento das portas)
    L(7, 4),   # 14 estilhacos de ficha (2o acerto)
    L(5, 3),   # 15 estouro do raio
    L(1, 3),   # 16 clarao na mao (lancamento da ficha)
]

def key_out(cell):
    """fundo magenta -> transparente (alfa suave pela distancia da cor do fundo)."""
    a = np.asarray(cell.convert('RGB')).astype(float)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    alpha = np.clip((dist - 38) / 55, 0, 1)
    # descontamina a cor (tira o magenta das bordas semitransparentes)
    rgb = a.copy()
    al = alpha[..., None]
    rgb = np.where(al > 0.02, (a - bg * (1 - al)) / np.maximum(al, 0.02), a)
    rgb = np.clip(rgb, 0, 255)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    # magenta puro que sobra (rastro rosa da granada) vira transparente: o jogo
    # trata magenta como chroma-key e o teste visual barra
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mag = (G < 110) & (R > 150) & (B > 140) & (np.abs(R - B) < 80)
    out[..., 3] = np.where(mag, 0, out[..., 3])
    im = Image.fromarray(out, 'RGBA')
    # tira ruido isolado do JPEG
    m = im.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    im.putalpha(Image.fromarray(np.minimum(np.asarray(m), np.asarray(im.getchannel('A')))))
    return im


def cells(sheet_id):
    path, cols, rows, inset = SHEETS[sheet_id]
    im = Image.open(path).convert('RGB')
    cw, ch = im.width / cols, im.height / rows
    out = {}
    for r in range(rows):
        for c in range(cols):
            box = (int(c * cw) + inset, int(r * ch) + inset, int((c + 1) * cw) - inset, int((r + 1) * ch) - inset)
            out[(c, r)] = key_out(im.crop(box))
    return out


def fit(im):
    """centra e encaixa em 128x128 mantendo a proporcao (mesma escala nos 4 quadros da linha)."""
    return im


def main():
    cache = {k: cells(k) for k in SHEETS}
    atlas = Image.new('RGBA', (S * 4, S * len(ROWS)), (0, 0, 0, 0))
    for r, spec in enumerate(ROWS):
        frames = [cache[sid][(c, sr)] for sid, c, sr in spec]
        boxes = [f.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox() for f in frames]
        ok = [b for b in boxes if b]
        if not ok:
            continue
        bw = max((b[2] - b[0]) for b in ok)
        bh = max((b[3] - b[1]) for b in ok)
        sc = min(124 / bw, 124 / bh)
        for c, (f, b) in enumerate(zip(frames, boxes)):
            if not b:
                continue
            w, h = f.size
            cx, cy = w / 2, h / 2
            half_w, half_h = bw / 2 + 2, bh / 2 + 2
            ux0 = min(b[0], cx - half_w); ux1 = max(b[2], cx + half_w)
            uy0 = min(b[1], cy - half_h); uy1 = max(b[3], cy + half_h)
            crop = f.crop((int(ux0), int(uy0), int(ux1), int(uy1)))
            nw, nh = max(1, int(crop.width * sc)), max(1, int(crop.height * sc))
            crop = crop.resize((nw, nh), Image.LANCZOS)
            cell = Image.new('RGBA', (S, S), (0, 0, 0, 0))
            cell.alpha_composite(crop, ((S - nw) // 2, (S - nh) // 2))
            atlas.alpha_composite(cell, (c * S, r * S))
    out = ROOT / 'assets/abilities/lzinn.png'
    atlas.save(out, optimize=True)
    print('ok', out, atlas.size)
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', atlas.size, (36, 36, 48, 255))
        pv.alpha_composite(atlas)
        pv.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
