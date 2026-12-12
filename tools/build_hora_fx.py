#!/usr/bin/env python3
"""Atlas de habilidades do T e da Hora Morta (4 quadros x 5 poderes, 128 px),
no formato dos outros lutadores (abil:<id> em js/engine/fx.js).

  T: arte-fonte/historia/img/t_habilidades.jpg (grade 4x5, fundo preto).
  Hora Morta: sinos, lâmina e relógio recortados de vilao_hora_morta.jpg,
              o anel da Caixa Postal vem da folha do T (recolorido) e o
              ponteiro de luz da ultimate é desenhado aqui.
A coluna 1 de cada linha vira o ícone do HUD (Art.css(..., row, 1)).

Uso: python3 tools/build_hora_fx.py [--preview arq.png]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / 'arte-fonte/historia/img'
S = 128


def glow_key(cell, lo=16, hi=110):
    """fundo preto -> transparente; brilho vira alfa (sem halo preto)."""
    a = np.asarray(cell.convert('RGB')).astype(float)
    m = a.max(axis=2)
    alpha = np.clip((m - lo) / (hi - lo), 0, 1)
    rgb = np.where(alpha[..., None] > 0.02, a / np.maximum(alpha[..., None], 0.02), 0)
    rgb = np.clip(rgb, 0, 255)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def fundo_escuro_key(cell, limiar=38):
    """tira o fundo escuro ligado à borda (flood fill), mantém o objeto inteiro."""
    a = np.asarray(cell.convert('RGB')).astype(float)
    escuro = a.max(axis=2) < limiar
    rot, n = ndimage.label(escuro)
    borda = set(np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))) - {0}
    fora = np.isin(rot, list(borda))
    fora = ndimage.binary_dilation(fora, iterations=1) & (a.max(axis=2) < limiar + 22)
    alpha = np.where(fora, 0, 255).astype(np.uint8)
    out = np.dstack([a.astype(np.uint8), alpha])
    return Image.fromarray(out, 'RGBA')


def maior_peca(img, minimo=0.08):
    """só o objeto principal: tira faíscas soltas da aura em volta."""
    a = np.asarray(img).copy()
    rot, n = ndimage.label(a[..., 3] > 20)
    if n > 1:
        tam = ndimage.sum(np.ones_like(rot), rot, range(1, n + 1))
        fica = [k + 1 for k, t in enumerate(tam) if t >= minimo * tam.max()]
        a[..., 3] = np.where(np.isin(rot, fica), a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


def caber(img, lado=S, margem=6):
    """centraliza no quadro 128x128 mantendo a proporção."""
    bb = img.getbbox()
    if bb:
        img = img.crop(bb)
    k = min((lado - 2 * margem) / img.width, (lado - 2 * margem) / img.height)
    img = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
    q = Image.new('RGBA', (lado, lado))
    q.alpha_composite(img, ((lado - img.width) // 2, (lado - img.height) // 2))
    return q


def tingir(img, cor, forca=0.75):
    a = np.asarray(img).astype(float)
    lum = a[..., :3].mean(axis=2, keepdims=True) / 255
    alvo = np.array(cor, dtype=float)[None, None, :] * np.clip(lum * 1.35, 0, 1.2)
    a[..., :3] = np.clip(a[..., :3] * (1 - forca) + alvo * forca, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def brilho(img, cor, raio=5, forca=0.9):
    """halo colorido atrás do objeto."""
    al = img.split()[3].filter(ImageFilter.GaussianBlur(raio))
    al = al.point(lambda v: int(min(255, v * forca)))
    halo = Image.new('RGBA', img.size, cor + (0,))
    halo.putalpha(al)
    out = Image.new('RGBA', img.size)
    out.alpha_composite(halo)
    out.alpha_composite(img)
    return out


def girar(img, ang):
    return img.rotate(ang, resample=Image.BICUBIC, expand=False)


# ---------- T ----------
def celulas_t():
    folha = Image.open(IMG / 't_habilidades.jpg').convert('RGB')
    cw, ch = folha.width / 4, folha.height / 5
    cel = {}
    for r in range(5):
        for c in range(4):
            box = (round(c * cw) + 6, round(r * ch) + 16, round((c + 1) * cw) - 6, round((r + 1) * ch) - 8)
            cel[(r, c)] = caber(maior_peca(glow_key(folha.crop(box)), 0.02))
    return cel


def atlas_t(cel):
    linhas = [
        [cel[0, 0], cel[0, 1], cel[0, 0], cel[0, 1]],   # 0 Máscara de Papel (tiro)
        [cel[1, 3], cel[1, 0], cel[1, 2], cel[1, 3]],   # 1 Rastro de Ontem (eco roxo)
        [cel[2, 1], cel[2, 0], cel[2, 2], cel[2, 3]],   # 2 Um Segundo à Frente (o fantasma)
        [cel[3, 1], cel[3, 0], cel[3, 2], cel[3, 3]],   # 3 Hora Repetida (espiral)
        [cel[4, 2], cel[4, 0], cel[4, 3], cel[4, 1]],   # 4 Dez Segundos Roubados (vazio)
    ]
    return linhas


# ---------- Hora Morta ----------
TEAL = (111, 224, 255)
VERDE = (158, 255, 196)
VIOLETA = (150, 90, 255)


def ponteiro(comp=104, larg=14, cor=(214, 250, 255)):
    """ponteiro de relógio feito de luz, apontando para a direita."""
    q = Image.new('RGBA', (S, S))
    d = ImageDraw.Draw(q)
    cy = S // 2
    x0 = (S - comp) // 2
    d.polygon([(x0, cy - 3), (x0 + comp - 22, cy - larg // 2), (x0 + comp, cy), (x0 + comp - 22, cy + larg // 2), (x0, cy + 3)], fill=cor + (255,))
    d.ellipse((x0 - 6, cy - 6, x0 + 6, cy + 6), fill=cor + (255,))
    return brilho(q, TEAL, raio=6, forca=1.4)


def atlas_hm(cel_t):
    arte = Image.open(IMG / 'vilao_hora_morta.jpg').convert('RGB')
    sino = fundo_escuro_key(arte.crop((200, 166, 263, 246)))
    sa = np.asarray(sino).copy()
    roxo = sa[..., 2].astype(int) > sa[..., 0].astype(int) + 10  # aura roxa do casaco, não o bronze
    sa[..., 3] = np.where(roxo, 0, sa[..., 3])
    sino = caber(maior_peca(Image.fromarray(sa, 'RGBA'), 0.012), margem=22)
    sino = brilho(sino, TEAL, raio=5, forca=0.9)
    lam = arte.crop((728, 772, 808, 1004))
    lam_a = np.asarray(lam).astype(float)
    m = lam_a.max(axis=2)
    alpha = ndimage.binary_dilation(m > 120, iterations=2) & (m > 45)
    lam = Image.fromarray(np.dstack([lam_a.astype(np.uint8), (alpha * 255).astype(np.uint8)]), 'RGBA')
    lam = brilho(caber(maior_peca(lam), margem=10), VIOLETA, raio=4, forca=0.8)
    lam = girar(lam, -40)
    rel = arte.crop((318, 30, 508, 214)).convert('RGBA')
    msk = Image.new('L', rel.size, 0)
    ImageDraw.Draw(msk).ellipse((4, 4, rel.width - 4, rel.height - 4), fill=255)
    rel.putalpha(msk)
    rel = caber(rel, margem=10)
    rel_frio = brilho(tingir(rel, (170, 210, 255), 0.35), TEAL, raio=6, forca=1)
    anel = [tingir(cel_t[k], VERDE, 0.85) for k in ((3, 2), (2, 1), (3, 1), (2, 1))]
    pt = ponteiro()
    pt2 = ponteiro(comp=96, cor=(240, 255, 255))
    linhas = [
        [girar(sino, 16), sino, girar(sino, -16), sino],                   # 0 Badalada (sinos)
        [lam, brilho(lam, TEAL, 3, 0.5), lam, brilho(lam, TEAL, 3, 0.5)],  # 1 Pêndulo (gira no motor)
        [rel_frio, girar(rel_frio, -4), rel_frio, girar(rel_frio, 4)],     # 2 Soneca (relógio frio)
        anel,                                                              # 3 Caixa Postal (anel verde)
        [pt, pt2, pt, pt2],                                                # 4 Hora Morta (ponteiros de luz)
    ]
    return linhas


def montar(linhas):
    atlas = Image.new('RGBA', (4 * S, len(linhas) * S))
    for r, fila in enumerate(linhas):
        for c, q in enumerate(fila):
            atlas.alpha_composite(q.convert('RGBA'), (c * S, r * S))
    return atlas


def main():
    cel = celulas_t()
    at = montar(atlas_t(cel))
    ah = montar(atlas_hm(cel))
    at.save(ROOT / 'assets/abilities/t.png', optimize=True)
    ah.save(ROOT / 'assets/abilities/hora-morta.png', optimize=True)
    print('t', at.size, 'hora-morta', ah.size)
    if '--preview' in sys.argv:
        dst = sys.argv[sys.argv.index('--preview') + 1]
        pv = Image.new('RGBA', (at.width * 2 + 24, at.height), (28, 24, 40, 255))
        pv.alpha_composite(at, (0, 0))
        pv.alpha_composite(ah, (at.width + 24, 0))
        pv.save(dst)


if __name__ == '__main__':
    main()
