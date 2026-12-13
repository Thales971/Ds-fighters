#!/usr/bin/env python3
"""Integra lutadores novos a partir da arte enviada pelo dono
(arte-fonte/personagens/). Generico: cada lutador tem uma config com a folha
de poses, o grid (detectado por projecao de alpha — NUNCA assumido), o
mapeamento de poses e a fonte do atlas de habilidades.

Gera, por lutador:
  - assets/sprites/<id>.png     1280x3900 (4x15, celula 320x260, pe y246)
  - assets/abilities/<id>.png   512x640  (4x5 de 128)
  - assets/ui/face-<id>.png     168x168
  - assets/ui/portrait-<id>.png 320x360

Uso: python3 tools/integrate_fighter.py hana cyber-psicopata
"""
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'arte-fonte/personagens'
CW, CH, BASE, AIR = 320, 260, 246, 220
POSES_ORDER = ['idle', 'walk', 'jump', 'crouch', 'punch', 'kick', 'cpunch',
               'ckick', 'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win']


def bands(profile, thr):
    out, inb = [], False
    for i, v in enumerate(profile):
        if v > thr and not inb:
            inb, s = True, i
        elif v <= thr and inb:
            inb = False
            out.append((s, i))
    if inb:
        out.append((s, len(profile)))
    return out



def drop_edge_slivers(sub, min_sz):
    """Remove respingos da celula vizinha: componentes que tocam a borda
    ESQUERDA ou DIREITA da celula e sao bem menores que o maior componente
    (figura real pode tocar a borda; resto de figura alheia fica numa quina)."""
    lab, n = ndimage.label(sub)
    keep = np.zeros_like(sub)
    if not n:
        return keep
    sizes = [int(s2) for s2 in ndimage.sum(sub, lab, range(1, n + 1))]
    maxs = max(sizes)
    for i in range(n):
        if sizes[i] <= min_sz:
            continue
        comp = lab == i + 1
        touches_edge = comp[:, 0].any() or comp[:, -1].any()
        if touches_edge and sizes[i] < maxs * 0.25:
            continue
        keep |= comp
    return keep

def load_sheet(path, min_sz=350, row_bands=None, col_bands=None, flood=True, denoise=False):
    """Detecta bg pelas bordas e o grid por projecao; extrai figuras."""
    im = Image.open(path).convert('RGB')
    if denoise:  # folha JPEG pequena: tira os blocos de compressao antes de ampliar
        im = im.filter(ImageFilter.MedianFilter(3))
    a = np.array(im).astype(int)
    bg = np.median(np.concatenate([
        a[0:8, :].reshape(-1, 3), a[-8:, :].reshape(-1, 3),
        a[:, 0:8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    d = np.abs(a - bg).sum(axis=2)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    magenta_like = (R > G + 40) & (B > G + 25)
    if getattr(load_sheet, '_dark_bg', False):
        # fundo escuro (boneco): luminancia baixa = fundo
        lum = 0.299 * R + 0.587 * G + 0.114 * B
        fg = ndimage.binary_closing(lum > 45, structure=np.ones((3, 3)))
        rb = row_bands or [b for b in bands(fg.sum(axis=1), 30) if b[1] - b[0] > 40]
        cb = col_bands or [b for b in bands(fg.sum(axis=0), 20) if b[1] - b[0] > 40]
        cells = {}
        for ri, (y0, y1) in enumerate(rb):
            for ci, (x0, x1) in enumerate(cb):
                sub = fg[y0:y1, x0:x1]
                keep = drop_edge_slivers(sub, min_sz)
                if not keep.any():
                    continue
                yy, xx = np.where(keep)
                bx0, by0 = x0 + int(xx.min()), y0 + int(yy.min())
                bx1, by1 = x0 + int(xx.max()) + 1, y0 + int(yy.max()) + 1
                cells[(ci, ri)] = (im.crop((bx0, by0, bx1, by1)),
                                   keep[(by0 - y0):(by1 - y0), (bx0 - x0):(bx1 - x0)],
                                   np.array([25, 15, 4]))
        return cells
    # FLOOD FILL: o fundo e conectado as bordas da imagem. Candidato a fundo
    # = magenta OU parecido com o bg; a partir das bordas, so o que e alcancavel
    # e fundo. O interior da figura (QUALQUER cor) nunca e comido.
    # so e inundavel o que e MAGENTA-LIKE (azul alto) ou muito proximo do bg.
    # Cabelo vermelho da Hana (d~100 do fundo, sem azul) NUNCA e inundavel,
    # mesmo pelos vaos entre os fios.
    if flood:
        bg_like = magenta_like | (d <= 60)
        if getattr(load_sheet, '_hotpink', False):
            # fundo ROSA-CHOQUE (~250,0,130), folhas de dez/2026: so ele e o que
            # e quase igual ao fundo inundam. Cabelo rosa (G alto) e moletom roxo
            # (R baixo) nunca viram fundo.
            bg_like = ((G < 55) & (R > 195) & (B > 85) & (B < 200)) | (d <= 80)
        if getattr(load_sheet, '_strict_mag', False):
            # fundo magenta PURO (G ~ 0, R ~ B): punho rosa/vermelho brilhando
            # (Ciber v2) tem G alto ou B baixo e nunca vira fundo
            bg_like = ((G < 60) & (R > 110) & (B > 110) & (np.abs(R - B) < 55)) | (d <= 40)
        seed = np.zeros_like(bg_like)
        seed[0, :] = bg_like[0, :]
        seed[-1, :] = bg_like[-1, :]
        seed[:, 0] = bg_like[:, 0]
        seed[:, -1] = bg_like[:, -1]
        flooded = ndimage.binary_propagation(seed, mask=bg_like, structure=np.ones((3, 3)))
        if getattr(load_sheet, '_holes', False):
            # BURACOS: fundo magenta puro cercado pela figura (dentro do arco
            # do cajado, entre braco e corpo) nao e alcancado pelo flood das
            # bordas; bolsoes grandes de magenta puro tambem viram fundo
            pure = (G < 60) & (R > 110) & (B > 110) & (np.abs(R - B) < 60)
            lab, n = ndimage.label(pure & ~flooded)
            if n:
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
                big = np.zeros(n + 1, bool)
                big[1:] = sizes > 300
                flooded = flooded | big[lab]
        if getattr(load_sheet, '_hotpink', False):
            # buracos de rosa-choque cercados pela figura (entre as pernas)
            lab, n = ndimage.label(bg_like & ~flooded)
            if n:
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
                big = np.zeros(n + 1, bool)
                big[1:] = sizes > 30
                flooded = flooded | big[lab]
        fg = ndimage.binary_closing(~flooded, structure=np.ones((3, 3)))
    else:
        # folhas de habilidade: FX rosa/petala sao magenta-like e seriam
        # inundados pelo flood — nelas a distancia de cor basta.
        fg = ndimage.binary_closing(d > 120, structure=np.ones((3, 3)))
    grid = getattr(load_sheet, '_grid_cc', None)
    if grid:
        # GRADE POR COMPONENTE: cada pedaco da figura vai para a celula do seu
        # centro (chute que invade a celula vizinha continua inteiro; efeito
        # solto, como o X da Ada, fica com o boneco da propria celula)
        gc, gr = grid
        H, W = fg.shape
        lab, n = ndimage.label(fg)
        cells = {}
        if n:
            sizes = ndimage.sum(fg, lab, range(1, n + 1))
            cents = ndimage.center_of_mass(fg, lab, range(1, n + 1))
            owner = {}
            for i in range(n):
                if sizes[i] < max(60, min_sz // 6):
                    continue
                cy, cx = cents[i]
                key = (min(gc - 1, int(cx * gc / W)), min(gr - 1, int(cy * gr / H)))
                owner.setdefault(key, []).append(i + 1)
            for key, comps in owner.items():
                m = np.isin(lab, comps)
                if m.sum() < min_sz:
                    continue
                yy, xx = np.where(m)
                bx0, by0, bx1, by1 = int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1
                cells[key] = (im.crop((bx0, by0, bx1, by1)), m[by0:by1, bx0:bx1], bg)
        return cells
    rb = row_bands or [b for b in bands(fg.sum(axis=1), 30) if b[1] - b[0] > 40]
    cb = col_bands or [b for b in bands(fg.sum(axis=0), 20) if b[1] - b[0] > 40]
    cells = {}
    for ri, (y0, y1) in enumerate(rb):
        for ci, (x0, x1) in enumerate(cb):
            sub = fg[y0:y1, x0:x1]
            keep = drop_edge_slivers(sub, min_sz)
            if not keep.any():
                continue
            yy, xx = np.where(keep)
            bx0, by0 = x0 + int(xx.min()), y0 + int(yy.min())
            bx1, by1 = x0 + int(xx.max()) + 1, y0 + int(yy.max()) + 1
            cells[(ci, ri)] = (im.crop((bx0, by0, bx1, by1)),
                               keep[(by0 - y0):(by1 - y0), (bx0 - x0):(bx1 - x0)],
                               bg)
    return cells


def figure_rgba(crop, mask, bg):
    """Croma-key por regra de cor + unmixing + denoise (sem fringe do JPEG).
    Fundo magenta = azul alto (B>G+25); vermelho sem azul (cabelo da Hana)
    e figura solida, mesmo perto do fundo em distancia RGB."""
    a = np.array(crop).astype(float)
    d = np.abs(a - bg).sum(axis=2)
    # interior da figura (mask do flood fill) = 100% solido;
    # a casca de 1px na borda recebe rampa suave (anti-aliasing).
    solid = ndimage.binary_erosion(mask, structure=np.ones((3, 3)))
    alpha = np.zeros(mask.shape, dtype=float)
    alpha[solid] = 1.0
    ring = mask & ~solid
    alpha[ring] = np.clip((d[ring] - 60.0) / 80.0, 0.15, 1.0)
    alpha[~mask] = 0.0
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    mag = (R > G + 40) & (B > G + 25) & (alpha > 0.99) & (d < 260)
    if getattr(load_sheet, '_strict_mag', False):
        mag &= G < 60  # so respingo de magenta puro; punho rosa brilhando fica
    if getattr(load_sheet, '_hotpink', False):
        mag &= d < 110  # so respingo do fundo; roupa roxa/cabelo rosa ficam
    if getattr(load_sheet, '_no_magfix', False):
        mag &= False  # figurino vinho/arroxeado (Jester) virava mancha preta
    if getattr(load_sheet, '_magfix_red', False) and mag.any():
        # respingo de magenta num objeto VERMELHO (chicote do Domador): tira so
        # o azul (vira vermelho escuro) em vez de cinza
        a2 = a.copy()
        a2[mag, 2] = a[mag, 1]
        a2[mag, 0] = a[mag, 0] * 0.8
        a = a2
        mag &= False
    if mag.any():
        g = a[..., 1]
        a2 = a.copy()
        a2[mag, 0] = g[mag]
        a2[mag, 2] = g[mag]
        a = a2
    a3 = np.maximum(alpha[..., None], 1e-3)
    fg = (a - bg[None, None, :] * (1.0 - a3)) / a3
    fg = np.clip(fg, 0, 255)
    al = ndimage.binary_opening(alpha > 0.55, structure=np.ones((2, 2)))
    lab, n = ndimage.label(alpha > 0.55)
    if n:
        sizes = np.array(ndimage.sum(alpha > 0.55, lab, range(1, n + 1)))
        for i in range(n):
            if sizes[i] < 40:
                al &= ~(lab == i + 1)
    alpha = np.where(al, alpha, 0.0)
    out = np.dstack([fg.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    return Image.fromarray(out, 'RGBA')


def place(sheet, fig, target_h, foot_y, col, pose_i, dx=0, flip=False):
    w, h = fig.size
    if h <= 0:
        return
    s = target_h / h
    nw, nh = max(1, int(round(w * s))), max(1, int(round(h * s)))
    if nw > CW - 24:
        s = (CW - 24) / w
        nw, nh = max(1, int(round(w * s))), max(1, int(round(h * s)))
    fig2 = fig.resize((nw, nh), Image.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    if flip:
        fig2 = fig2.transpose(Image.FLIP_LEFT_RIGHT)
    arr = np.array(fig2)
    ys = np.where((arr[..., 3] > 8).any(axis=1))[0]
    if not len(ys):
        return
    bottom = int(ys.max())
    cell = np.zeros((CH, CW, 4), dtype=np.uint8)
    x0 = (CW - nw) // 2 + dx
    y0 = foot_y - bottom
    y0c = max(0, y0)
    src_y = y0c - y0
    h2 = min(nh - src_y, CH - y0c)
    if h2 > 0:
        cell[y0c:y0c + h2, max(0, x0):max(0, x0) + nw] = arr[src_y:src_y + h2]
    sheet.paste(Image.fromarray(cell, 'RGBA'), (col * CW, pose_i * CH))


# (ci, ri, flip) por frame — None repete o anterior
# Hana REFORMULADA (visual novo): folha1 (si=0: idle/andar/pulo/soco |
# agachar/chute/tiro/block) folha2 (si=1: andar/idle/pulo-ar/vitoria |
# garra/agachar/KO-deitado/block). Toda virada pra direita, sem flips.
HANA_POSES = {
    # Revisao dez/2026: escala automatica (cada folha pela sua pose em pe), sem
    # buraco preto dentro do giro de fogo e do cipo (cfg 'holes'), rasteira agachada
    # (antes era a pose ajoelhada com petalas, igual ao dano) e pulo no ar.
    'idle':    ([(0, 1, 1, False)] * 4, None, BASE),
    'walk':    ([(0, 1, 0, False), (0, 2, 0, False)] * 2, None, BASE),
    'jump':    ([(0, 0, 0, False), (0, 3, 0, False)] * 2, None, AIR),
    'crouch':  ([(0, 0, 1, False)] * 4, None, BASE),
    'punch':   ([(0, 1, 1, False), (0, 2, 1, False), (0, 2, 1, False), (0, 1, 1, False)], None, BASE),
    'kick':    ([(1, 0, 1, False)] * 4, None, BASE),
    'cpunch':  ([(0, 0, 1, False)] * 4, None, BASE),
    'ckick':   ([(0, 0, 1, False)] * 4, None, BASE),
    'jpunch':  ([(0, 3, 0, False)] * 4, None, AIR),
    'jkick':   ([(0, 3, 1, False)] * 4, None, AIR),
    'special': ([(1, 0, 0, False), (1, 2, 0, False)] * 2, None, BASE),
    'hit':     ([(1, 1, 1, False)] * 4, None, BASE),
    'block':   ([(0, 1, 1, False)] * 4, None, BASE),
    'ko':      ([(1, 2, 1, False)] * 4, None, BASE),
    'win':     ([(1, 3, 1, False)] * 4, None, BASE),
}

# Ciber com mais sprites da folha: idle/walk alternam 2 quadros, punch/kick
# usam as poses de acao (r1) e special usa foguetes/buff das linhas 2 e 4.
# Facing pelo olho optico: so r2c2, r2c3 e r3c2 olham pra esquerda (flip).
CIBER_POSES = {
    'idle':    ([(0, 0, False), (0, 3, False), (0, 0, False), (0, 3, False)], 195, BASE),
    'walk':    ([(1, 0, False), (1, 4, False), (1, 0, False), (1, 4, False)], 190, BASE),
    'jump':    ([(2, 0, False)] * 4, 165, AIR),
    'crouch':  ([(3, 0, False)] * 4, 125, BASE),
    'punch':   ([(2, 1, False), (0, 1, False), (2, 1, False), (0, 1, False)], 175, BASE),
    'kick':    ([(1, 1, False), (3, 1, False), (1, 1, False), (3, 1, False)], 165, BASE),
    'cpunch':  ([(3, 0, False)] * 4, 130, BASE),
    'ckick':   ([(3, 0, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 1, False)] * 4, 170, AIR),
    'jkick':   ([(1, 1, False)] * 4, 160, AIR),
    'special': ([(2, 1, False), (2, 4, False), (2, 2, True), (3, 2, True)], 195, BASE),
    'hit':     ([(0, 2, False)] * 4, 185, BASE),
    'block':   ([(1, 2, False)] * 4, 190, BASE),
    'ko':      ([(1, 3, False)] * 4, 76, BASE),
    'win':     ([(3, 3, False)] * 4, 195, BASE),
}

SHAKE_DEFAULT = [0, 3, 0, -3]
SPRITE_POSES_ALL = ['idle', 'walk', 'jump', 'crouch', 'punch', 'kick', 'cpunch', 'ckick', 'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win']
DEFRINGE = []  # cfg 'defringe': faixa (px) do halo rosado tirado por defringe()
SOMBRA = []  # cfg 'sem_sombra': tira a sombra pintada no chao (sem_sombra())
WHITE_SHEETS = set()  # folhas de fundo branco (cfg 'white_bg'): passam por unwhite()

# Winx reformulada: 4x5 (r0 idle/andar/pulo/soco | r1 agachar/andar/soco/block
# r2 chute/tiro/tiro-ar/tiro | r3 tiro/tiro/pulo/hit | r4 KO/vitoria/andar/idle)
WINX_POSES = {
    # Revisao dez/2026 (grade 4x5 por componente, sombra pintada tirada):
    # l0 guarda/passo/corrida/pulo com orbe | l1 agachada/guarda alta/soco/soco longo
    # l2 chute alto/orbe/rajada/orbe ajoelhada | l3 orbe pra cima/2 orbes/investida/dano
    # l4 KO/ajoelhada/vitoria com orbe/provocacao. Antes: o parado trocava de pose,
    # o andar tinha a vitoria no meio, defesa era um soco, pulo-soco/pulo-chute em pe
    # e a vitoria era ela ajoelhada.
    'idle':    ([(0, 0, 0, False)] * 4, None, BASE),
    'walk':    ([(0, 1, 0, False), (0, 2, 0, False), (0, 1, 0, False), (0, 2, 0, False)], None, BASE),
    'jump':    ([(0, 3, 0, False)] * 4, None, AIR),
    'crouch':  ([(0, 0, 1, False)] * 4, None, BASE),
    'punch':   ([(0, 2, 1, False), (0, 3, 1, False), (0, 3, 1, False), (0, 2, 1, False)], None, BASE),
    'kick':    ([(0, 0, 2, False)] * 4, None, BASE),
    'cpunch':  ([(0, 3, 2, False)] * 4, None, BASE),
    'ckick':   ([(0, 1, 4, False)] * 4, None, BASE),
    'jpunch':  ([(0, 2, 3, False)] * 4, None, AIR),
    'jkick':   ([(0, 0, 2, False)] * 4, None, AIR),
    'special': ([(0, 1, 2, False), (0, 2, 2, False)] * 2, None, BASE),
    'hit':     ([(0, 3, 3, False)] * 4, None, BASE),
    'block':   ([(0, 1, 1, False)] * 4, None, BASE),
    'ko':      ([(0, 0, 4, False)] * 4, None, BASE),
    'win':     ([(0, 2, 4, False), (0, 3, 4, False)] * 2, None, BASE),
}

# DEV VETERANO reformulado (folha 4x5 do dono, fundo magenta). (col, linha, flip):
# l0 idle/andar/correr/pulo | l1 agachado/guarda/soco/soco | l2 chute/saca/mira/tiro
# l3 giro/hit/KO/ajoelhado | l4 vitoria/idle2/tiro forte/idle3
DEVVET_POSES = {
    # dev-veterano v2 (nov/2026, arte-fonte/personagens/dev-veterano-v2): 3 folhas 4x5,
    # 4 quadros por pose, tudo olhando pra DIREITA. 4-tuplas (folha, coluna, linha, flip).
    # folha0: parado | andando | pulo | agachado | vitoria
    # folha1: soco | chute | soco agachado | chute agachado | especial
    # folha2: soco no ar | chute no ar | dano (2 recuos + ajoelhado + em pe) | bloqueio | KO deitado
    'idle':    ([(0, c, 0, False) for c in range(4)], 196, BASE),
    'walk':    ([(0, c, 1, False) for c in range(4)], 194, BASE),
    'jump':    ([(0, c, 2, False) for c in range(4)], 168, AIR),
    'crouch':  ([(0, c, 3, False) for c in range(4)], 142, BASE),
    'punch':   ([(1, c, 0, False) for c in range(4)], 192, BASE),
    'kick':    ([(1, c, 1, False) for c in range(4)], 190, BASE),
    'cpunch':  ([(1, c, 2, False) for c in range(4)], 150, BASE),
    'ckick':   ([(1, c, 3, False) for c in range(4)], 150, BASE),
    'jpunch':  ([(2, c, 0, False) for c in range(4)], 172, AIR),
    'jkick':   ([(2, c, 1, False) for c in range(4)], 172, AIR),
    'special': ([(1, c, 4, False) for c in range(4)], 196, BASE),
    'hit':     ([(2, c, 2, False) for c in range(4)], 188, BASE),  # recuo -> curvado -> ajoelha -> levanta
    'block':   ([(2, c, 3, False) for c in range(4)], 190, BASE),
    'ko':      ([(2, c, 4, False) for c in range(4)], 44, BASE),  # deitado ~205px (altura de um boneco em pe)
    'win':     ([(0, c, 4, False) for c in range(4)], 200, BASE),
}

def tres_folhas_poses():
    """Folhas de dez/2026 dos personagens antigos (3 folhas 4x2 por lutador,
    mesmos prompts para todos, ver arte-fonte/personagens/redesenho/PROMPTS.md):
    si0: parado | andando | pulo | agachado  /  soco | chute alto | dano | nocaute
    si1: soco agachado | rasteira | soco no ar | voadora  /  guarda | especial | vitoria | passo
    si2: parado respirando | preparo do soco | preparo do chute | caindo  /
         dano curvado | especial 2 | vitoria 2 | guarda agachada
    Altura None = tamanho da propria arte (auto_scale)."""
    f = lambda si, c, r: (si, c, r, False)
    return {
        'idle':    ([f(0, 0, 0), f(0, 0, 0), f(2, 0, 0), f(2, 0, 0)], None, BASE),
        'walk':    ([f(0, 1, 0), f(1, 3, 1), f(0, 1, 0), f(1, 3, 1)], None, BASE),
        'jump':    ([f(0, 2, 0)] * 4, None, AIR),
        'crouch':  ([f(0, 3, 0)] * 4, None, BASE),
        'punch':   ([f(2, 1, 0), f(0, 0, 1), f(0, 0, 1), f(2, 1, 0)], None, BASE),
        'kick':    ([f(2, 2, 0), f(0, 1, 1), f(0, 1, 1), f(2, 2, 0)], None, BASE),
        'cpunch':  ([f(1, 0, 0)] * 4, None, BASE),
        'ckick':   ([f(1, 1, 0)] * 4, None, BASE),
        'jpunch':  ([f(1, 2, 0)] * 4, None, AIR),
        'jkick':   ([f(1, 3, 0)] * 4, None, AIR),
        'special': ([f(1, 1, 1), f(1, 1, 1), f(2, 1, 1), f(2, 1, 1)], None, BASE),
        'hit':     ([f(0, 2, 1), f(2, 0, 1), f(0, 2, 1), f(2, 0, 1)], None, BASE),
        'block':   ([f(1, 0, 1)] * 4, None, BASE),
        'ko':      ([f(0, 3, 1)] * 4, None, BASE),  # deitado (o jogo segura o ultimo quadro)
        'win':     ([f(1, 2, 1), f(1, 2, 1), f(2, 2, 1), f(2, 2, 1)], None, BASE),
    }


def revisao_cfg(grade, refs, idle_h=200):
    """Revisao dez/2026 das folhas reformuladas (Guarda Digital, Winx, Hana): grade
    por componente, escala automatica, sem halo, buracos do fundo abertos, paletizada."""
    return {
        'holes': True,
        'kill_magenta': True,
        'grid_cc': grade,
        'defringe': 4,
        'sem_sombra': True,
        'paletiza': True,
        'auto_scale': {'idle_h': idle_h, 'refs': refs},
        'no_shake': tuple(SPRITE_POSES_ALL),
    }


def tres_folhas_cfg(fid, nome, idle_h=200):
    return {
        'src_dir': 'arte-fonte/folhas-novas',
        'sheets': [f'{nome} folha {k}.jpg' for k in (1, 2, 3)],
        'abilities_keep': True,  # habilidades antigas continuam
        'hotpink': True,
        'denoise': True,  # JPEG 1152x864
        'grid_cc': (4, 2),
        'defringe': 5,
        'paletiza': True,
        'auto_scale': {'idle_h': idle_h, 'refs': {0: (0, 0), 1: (3, 1), 2: (0, 0)}},
        'no_shake': tuple(SPRITE_POSES_ALL),
        'poses': tres_folhas_poses(),
        'ui_cell': (0, 0, 0, False),  # guarda em 3/4: rosto de frente
    }


TITAN2_POSES = {
    # TITAN 500 redesenhado (dez/2026, arte-fonte/personagens/redesenho): folhas 4x2
    # geradas no Canva, olhando pra DIREITA. Mesma escala nas duas (parado ~601px -> 200).
    # si0 = titan-1.png (magenta): parado | andando | pulo encolhido | agachado na guarda
    #                              soco reto | chute alto | dano | nocaute deitado
    # si1 = titan-2.png (branco):  soco agachado | rasteira | soco no ar | voadora
    #                              guarda | uppercut vermelho | vitoria | passo na guarda
    'idle':    ([(0, 0, 0, False)] * 4, 200, BASE),
    'walk':    ([(0, 1, 0, False), (1, 3, 1, False), (0, 1, 0, False), (1, 3, 1, False)], 203, BASE),
    'jump':    ([(0, 2, 0, False)] * 4, 165, AIR),
    'crouch':  ([(0, 3, 0, False)] * 4, 145, BASE),
    'punch':   ([(0, 0, 0, False), (0, 0, 1, False), (0, 0, 1, False), (0, 0, 1, False)], 198, BASE),
    'kick':    ([(0, 1, 1, False)] * 4, 205, BASE),
    'cpunch':  ([(1, 0, 0, False)] * 4, 126, BASE),
    'ckick':   ([(1, 1, 0, False)] * 4, 120, BASE),
    'jpunch':  ([(1, 2, 0, False)] * 4, 182, AIR),
    'jkick':   ([(1, 3, 0, False)] * 4, 144, AIR),
    'special': ([(1, 1, 1, False)] * 4, 262, BASE),  # brilho do punho passa do topo
    'hit':     ([(0, 2, 1, False)] * 4, 205, BASE),
    'block':   ([(1, 0, 1, False)] * 4, 206, BASE),
    'ko':      ([(0, 3, 1, False)] * 4, 78, BASE),
    'win':     ([(1, 2, 1, False)] * 4, 246, BASE),
}


LZINN_POSES = {
    # LZINN (dez/2026, arte-fonte/personagens/lzinn): 4 folhas 1184x896, olhando pra DIREITA.
    # si0/si1 = "lzinn 1.jpg" (linha de cima: 6 bonecos | de baixo: vitoria de punho erguido)
    # si2 = "lzin 2.jpg": soco | chute | soco baixo | chute baixo | especial (maos de energia)
    # si3 = "lzin 3.jpg": parado/andando | pulo encolhido + agachado | agachado | vitoria bracos pra cima
    # si4 = "lzin 4.jpg": correndo | caido/ajoelhado | deitado | bracos abertos | dano + deitado
    # Bloqueio, soco agachado e chute no ar vem da folha extra (si5, dez/2026);
    # soco no ar = pulo de punho a frente.
    # As folhas 2 e 4 tem cabeca/tronco maiores: alturas menores pra casar com o parado.
    'idle':    ([(3, 0, 0, False), (3, 3, 0, False), (3, 0, 0, False), (3, 3, 0, False)], 196, BASE),
    'walk':    ([(3, 1, 0, False), (3, 0, 0, False), (3, 2, 0, False), (3, 3, 0, False)], 194, BASE),
    'jump':    ([(3, 0, 1, False), (3, 1, 1, False), (3, 2, 1, False), (3, 1, 1, False)], 160, AIR),
    'crouch':  ([(3, c, 2, False) for c in range(4)], 150, BASE),
    'punch':   ([(2, c, 0, False) for c in range(4)], 172, BASE),
    'kick':    ([(2, c, 1, False) for c in range(4)], 172, BASE),
    'cpunch':  ([(5, c, 1, False) for c in range(4)], 150, BASE),  # folha extra: agachado de verdade
    'ckick':   ([(2, c, 3, False) for c in range(4)], 160, BASE),
    'jpunch':  ([(3, 0, 1, False), (3, 1, 1, False), (3, 2, 1, False), (3, 1, 1, False)], 160, AIR),  # pulo de punho a frente
    'jkick':   ([(5, c, 2, False) for c in range(4)], 176, AIR),  # folha extra: chute de perna esticada
    'special': ([(2, c, 4, False) for c in range(4)], 176, BASE),
    'hit':     ([(4, 0, 4, False), (4, 1, 4, False), (4, 2, 4, False), (4, 1, 4, False)], 158, BASE),
    'block':   ([(5, c, 0, False) for c in range(4)], 184, BASE),  # folha extra: guarda com as maos no rosto
    'ko':      ([(4, 3, 4, False) for _ in range(4)], 44, BASE),  # deitado no chao
    'win':     ([(3, c, 3, False) for c in range(4)], 200, BASE),
}

# Grika reformulada: folha1 (si=0: idle/andar/pulo/agachar | garra-L/chute-L/tiro-L/hit-L)
# folha2 (si=1: chute/idle/tiro/garra | agachar/KO/pulo-ar/vitoria). 4-tuplas (si,ci,ri,flip).
GRIKA_POSES = {
    'idle':    ([(0, 0, 0, False), (1, 1, 0, False), (0, 0, 0, False), (1, 1, 0, False)], 195, BASE),
    'walk':    ([(0, 1, 0, False)] * 4, 190, BASE),
    'jump':    ([(0, 2, 0, False), (1, 2, 1, False), (0, 2, 0, False), (1, 2, 1, False)], 165, AIR),
    'crouch':  ([(0, 3, 0, False), (1, 0, 1, False), (0, 3, 0, False), (1, 0, 1, False)], 125, BASE),
    'punch':   ([(0, 0, 1, True), (1, 3, 0, False), (0, 0, 1, True), (1, 3, 0, False)], 175, BASE),
    'kick':    ([(0, 1, 1, True), (1, 0, 0, False), (0, 1, 1, True), (1, 0, 0, False)], 165, BASE),
    'cpunch':  ([(1, 0, 1, False)] * 4, 130, BASE),
    'ckick':   ([(1, 0, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(1, 3, 0, False)] * 4, 170, AIR),
    'jkick':   ([(1, 0, 0, False)] * 4, 160, AIR),
    'special': ([(0, 2, 1, True), (1, 2, 0, False), (0, 2, 1, True), (1, 2, 0, False)], 195, BASE),
    'hit':     ([(0, 3, 1, True)] * 4, 185, BASE),
    'block':   ([(1, 0, 1, False)] * 4, 190, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 76, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 195, BASE),
}

# Guarda Digital: folha1 (si=0: idle-L/andar-L/pulo/pulo-L | agachar-L/tiro-L/tiro/tiro-L)
# folha2 (si=1, 3x2: chute/rajada/corrida | agachar-energia-L/KO/parado). 4-tuplas.
GUARDA_POSES = {
    # Revisao dez/2026 (grade 4x2 por componente nas duas folhas, mesma escala):
    # folha 1 (si=0): guarda com cassetete | passo | corrida | pulo com cassetete erguido
    #                 joelhada no ar | guarda com as 2 maos | soco armado | soco esticado
    # folha 2 (si=1): chute alto | golpe de cassetete | bracos abertos | investida
    #                 dano ajoelhada | NOCAUTE deitada | ajoelhada | vitoria
    # Antes a vitoria fazia de parado, dano e KO (KO com giro), o soco tinha 2
    # bonecos por celula e pulo-soco/pulo-chute eram poses no chao.
    'idle':    ([(0, 0, 0, False)] * 4, None, BASE),
    'walk':    ([(0, 1, 0, False), (0, 0, 0, False)] * 2, None, BASE),
    'jump':    ([(0, 3, 0, False), (0, 0, 1, False)] * 2, None, AIR),
    'crouch':  ([(1, 2, 1, False)] * 4, None, BASE),
    'punch':   ([(0, 2, 1, False), (0, 3, 1, False), (0, 3, 1, False), (0, 2, 1, False)], None, BASE),
    'kick':    ([(1, 0, 0, False)] * 4, None, BASE),
    'cpunch':  ([(1, 2, 1, False)] * 4, None, BASE),
    'ckick':   ([(0, 0, 1, False)] * 4, 165, BASE),
    'jpunch':  ([(0, 3, 0, False)] * 4, None, AIR),
    'jkick':   ([(1, 3, 0, False)] * 4, None, AIR),
    'special': ([(0, 1, 1, False), (1, 1, 0, False)] * 2, None, BASE),
    'hit':     ([(1, 0, 1, False)] * 4, None, BASE),
    'block':   ([(0, 1, 1, False)] * 4, None, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, None, BASE),
    'win':     ([(1, 3, 1, False)] * 4, None, BASE),
}

# Engenheira de Prompt: folha1 (si=0: idle/andar/soco/pulo | agachar/tiro/chute/vitoria)
# folha2 (si=1: idle/tiro/chute/pulo | hit/KO/agachar/vitoria). 4-tuplas (si,ci,ri,flip).
ENGENHEIRA_POSES = {
    'idle':    ([(0, 0, 0, False), (1, 0, 0, False), (0, 0, 0, False), (1, 0, 0, False)], 195, BASE),
    'walk':    ([(0, 1, 0, False)] * 4, 190, BASE),
    'jump':    ([(0, 3, 0, False), (1, 3, 0, False), (0, 3, 0, False), (1, 3, 0, False)], 165, AIR),
    'crouch':  ([(0, 0, 1, False), (1, 2, 1, False), (0, 0, 1, False), (1, 2, 1, False)], 125, BASE),
    'punch':   ([(0, 2, 0, False)] * 4, 175, BASE),
    'kick':    ([(0, 2, 1, False), (1, 2, 0, False), (0, 2, 1, False), (1, 2, 0, False)], 165, BASE),
    'cpunch':  ([(0, 0, 1, False)] * 4, 130, BASE),
    'ckick':   ([(1, 2, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 2, 0, False)] * 4, 170, AIR),
    'jkick':   ([(0, 2, 1, False)] * 4, 160, AIR),
    'special': ([(0, 1, 1, False), (1, 1, 0, False), (0, 1, 1, False), (1, 1, 0, False)], 195, BASE),
    'hit':     ([(1, 0, 1, False)] * 4, 185, BASE),
    'block':   ([(0, 0, 1, False)] * 4, 190, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 76, BASE),
    'win':     ([(0, 3, 1, False), (1, 3, 1, False), (0, 3, 1, False), (1, 3, 1, False)], 195, BASE),
}

# Boneco de treino: PARADO — todas as poses sao o boneco em pe (linha r0);
# so a linha de hit (r1, com faisca) e o KO (r2, cambaleando) mexem.
BONECO_POSES = {
    'idle':    ([(0, 0, False)] * 4, 195, BASE),
    'walk':    ([(0, 0, False)] * 4, 195, BASE),
    'jump':    ([(0, 0, False)] * 4, 195, BASE),
    'crouch':  ([(0, 0, False)] * 4, 195, BASE),
    'punch':   ([(0, 0, False)] * 4, 195, BASE),
    'kick':    ([(0, 0, False)] * 4, 195, BASE),
    'cpunch':  ([(0, 0, False)] * 4, 195, BASE),
    'ckick':   ([(0, 0, False)] * 4, 195, BASE),
    'jpunch':  ([(0, 0, False)] * 4, 195, BASE),
    'jkick':   ([(0, 0, False)] * 4, 195, BASE),
    'special': ([(0, 0, False)] * 4, 195, BASE),
    'hit':     ([(0, 1, False)] * 4, 195, BASE),
    'block':   ([(0, 0, False)] * 4, 195, BASE),
    'ko':      ([(0, 2, False)] * 4, 130, BASE),
    'win':     ([(0, 0, False)] * 4, 195, BASE),
}

# Odette: folha1 (si=0: idle/andar/pulo/soco | agachar/chute/tiro/vitoria)
# folha2 (si=1: idle/tiro/chute/pulo-ar | andar/KO/agachar/vitoria). Sem flips.
ODETTE_POSES = {
    'idle':    ([(0, 0, 0, False), (1, 0, 0, False), (0, 0, 0, False), (1, 0, 0, False)], 195, BASE),
    'walk':    ([(0, 1, 0, False), (1, 0, 1, False), (0, 1, 0, False), (1, 0, 1, False)], 190, BASE),
    'jump':    ([(0, 2, 0, False), (1, 3, 0, False), (0, 2, 0, False), (1, 3, 0, False)], 165, AIR),
    'crouch':  ([(0, 0, 1, False), (1, 2, 1, False), (0, 0, 1, False), (1, 2, 1, False)], 125, BASE),
    'punch':   ([(0, 3, 0, False)] * 4, 175, BASE),
    'kick':    ([(0, 1, 1, False), (1, 2, 0, False), (0, 1, 1, False), (1, 2, 0, False)], 165, BASE),
    'cpunch':  ([(0, 0, 1, False)] * 4, 130, BASE),
    'ckick':   ([(1, 2, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 3, 0, False)] * 4, 170, AIR),
    'jkick':   ([(0, 1, 1, False)] * 4, 160, AIR),
    'special': ([(0, 2, 1, False), (1, 1, 0, False), (0, 2, 1, False), (1, 1, 0, False)], 195, BASE),
    'hit':     ([(1, 2, 1, False)] * 4, 185, BASE),
    'block':   ([(0, 0, 1, False)] * 4, 190, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 76, BASE),
    'win':     ([(0, 3, 1, False), (1, 3, 1, False), (0, 3, 1, False), (1, 3, 1, False)], 195, BASE),
}

# John the Vibe Coder: folha1 (si=0: soco/soco/pulo/chute | soco-L/soco-L/pulo-L/chute-L)
# folha2 (si=1: soco/pulo-ar/tiro/chute | hit/KO/agachar/vitoria). 4-tuplas (si,ci,ri,flip).
JOHN_POSES = {
    'idle':    ([(0, 0, 0, False), (0, 1, 0, False), (0, 0, 0, False), (0, 1, 0, False)], 195, BASE),
    'walk':    ([(0, 0, 0, False)] * 4, 190, BASE),
    'jump':    ([(0, 2, 0, False), (1, 1, 0, False), (0, 2, 0, False), (1, 1, 0, False)], 165, AIR),
    'crouch':  ([(1, 2, 1, False)] * 4, 125, BASE),
    'punch':   ([(0, 0, 0, False), (1, 0, 0, False), (0, 0, 0, False), (1, 0, 0, False)], 175, BASE),
    'kick':    ([(0, 3, 0, False), (1, 3, 0, False), (0, 3, 0, False), (1, 3, 0, False)], 165, BASE),
    'cpunch':  ([(1, 2, 1, False)] * 4, 130, BASE),
    'ckick':   ([(1, 2, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 0, 0, False)] * 4, 170, AIR),
    'jkick':   ([(0, 3, 0, False)] * 4, 160, AIR),
    'special': ([(1, 2, 0, False)] * 4, 195, BASE),
    'hit':     ([(1, 0, 1, False)] * 4, 185, BASE),
    'block':   ([(0, 0, 1, True), (0, 1, 1, True), (0, 0, 1, True), (0, 1, 1, True)], 190, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 76, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 195, BASE),
}

# Nimbo: folha1 (si=0: idle/andar/pulo/agachar | soco/chute/tiro/hit — TODOS virados
# pra DIREITA nativamente, SEM flip) folha2 (si=1: pulo-ar x4 | andar/agachar/KO/vitoria).
# BUG CORRIGIDO: a analise anterior dizia que r1 da folha 1 olhava pra esquerda —
# era ERRADO (confirmação por inspeção: olham pra DIREITA). O flip=True virava
# o personagem pra tras ao castar habilidades.
NIMBO_POSES = {
    'idle':    ([(0, 0, 0, False)] * 4, 195, BASE),
    'walk':    ([(0, 1, 0, False)] * 4, 190, BASE),
    'jump':    ([(0, 2, 0, False), (1, 0, 0, False), (1, 1, 0, False), (1, 2, 0, False)], 165, AIR),
    'crouch':  ([(0, 3, 0, False), (1, 1, 1, False), (0, 3, 0, False), (1, 1, 1, False)], 125, BASE),
    'punch':   ([(0, 0, 1, False)] * 4, 175, BASE),
    'kick':    ([(0, 1, 1, False)] * 4, 165, BASE),
    'cpunch':  ([(1, 1, 1, False)] * 4, 130, BASE),
    'ckick':   ([(1, 1, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 0, 1, False)] * 4, 170, AIR),
    'jkick':   ([(0, 1, 1, False)] * 4, 160, AIR),
    'special': ([(0, 2, 1, False)] * 4, 195, BASE),
    'hit':     ([(0, 3, 1, False)] * 4, 185, BASE),
    'block':   ([(1, 1, 1, False)] * 4, 190, BASE),
    'ko':      ([(1, 2, 1, False)] * 4, 76, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 195, BASE),
}

# Ícaro (forma normal): folha1 (si=0: soco x4 | andar x4 | agachar/agachar-soco/
# agachar-chute/pulo/soco-ar | chute/chute-ar/cast/hit/block) folha2 (si=1: idle/
# agachar/pulo/casts | hit/KO/vitoria) folha3 (si=2: idle). TODOS virados pra
# DIREITA nativamente, sem flip.
ICARO_POSES = {
    'idle':    ([(0, 0, 0, False), (2, 0, 2, False), (0, 0, 0, False), (2, 1, 2, False)], 195, BASE),
    'walk':    ([(0, 1, 0, False), (0, 0, 1, False), (2, 0, 0, False), (2, 3, 0, False)], 190, BASE),
    'jump':    ([(0, 2, 0, False), (3, 1, 1, False), (0, 2, 0, False), (3, 1, 1, False)], 165, AIR),
    'crouch':  ([(0, 0, 2, False), (1, 1, 0, False), (0, 0, 2, False), (1, 1, 0, False)], 125, BASE),
    'punch':   ([(0, 3, 0, False), (0, 2, 1, False), (3, 0, 0, False), (3, 2, 1, False)], 175, BASE),
    'kick':    ([(0, 3, 1, False), (0, 2, 4, False), (2, 0, 3, False), (2, 1, 3, False)], 165, BASE),
    'cpunch':  ([(0, 1, 2, False)] * 4, 130, BASE),
    'ckick':   ([(0, 2, 2, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 0, 3, False)] * 4, 170, AIR),
    'jkick':   ([(0, 1, 3, False)] * 4, 160, AIR),
    'special': ([(0, 2, 3, False), (3, 1, 0, False), (0, 2, 3, False), (3, 2, 0, False)], 195, BASE),
    'hit':     ([(0, 3, 3, False)] * 4, 185, BASE),
    'block':   ([(0, 3, 2, False)] * 4, 190, BASE),
    'ko':      ([(0, 0, 4, True)] * 4, 76, BASE),
    'win':     ([(0, 1, 4, False), (1, 0, 4, False), (0, 1, 4, False), (1, 1, 4, False)], 195, BASE),
}

# Ícaro TRANSFORMADO (raposa verde/azul): folha unica com as 15 poses na ordem
# exata do contrato (idle/andar/pulo/soco/chute/agachar/agachar-soco/agachar-chute/
# soco-ar/chute-ar/cast/hit/block/KO/vitoria). Virado pra DIREITA, sem flip.
ICARO_TRANS_POSES = {
    'idle':    ([(0, 0, False), (0, 4, False), (0, 0, False), (0, 4, False)], 195, BASE),
    'walk':    ([(1, 0, False)] * 4, 190, BASE),
    'jump':    ([(2, 0, False)] * 4, 165, AIR),
    'crouch':  ([(1, 1, False)] * 4, 125, BASE),
    'punch':   ([(3, 0, False), (1, 4, False), (3, 0, False), (1, 4, False)], 175, BASE),
    'kick':    ([(0, 1, False)] * 4, 165, BASE),
    'cpunch':  ([(2, 1, False)] * 4, 130, BASE),
    'ckick':   ([(3, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 2, False)] * 4, 170, AIR),
    'jkick':   ([(1, 2, False)] * 4, 160, AIR),
    'special': ([(2, 2, False), (2, 4, False), (3, 3, False), (2, 2, False)], 195, BASE),
    'hit':     ([(3, 2, False)] * 4, 185, BASE),
    'block':   ([(0, 3, False)] * 4, 190, BASE),
    'ko':      ([(1, 3, False)] * 4, 76, BASE),
    'win':     ([(2, 3, False), (3, 4, False), (2, 3, False), (3, 4, False)], 195, BASE),
}

# DANTE, a Fenix de Nexo City (4 folhas, todas viradas pra DIREITA):
# folha1 (si=0: idle/soco/cast/block | andar/soco/soco/chute | agachar/agachar-soco/
# soco-ar/chute-ar | hit/KO/vitoria/taunt | pulo)
# folha2 (si=1: socos/casts/idles variados | hit/KO/agachar/vitoria | idle/hit/agachar/taunt)
# folha3 (si=2: socos | socos/idle | casts | hit/KO | agachar/agachar-soco)
# folha4 (si=3: idle/soco/andar/cast | agachar/agachar-soco/soco/soco-ar | chute/
# agachar-chute/andar/KO | pulo/hit/agachar/vitoria | block/taunt)
DANTE_POSES = {
    'idle':    ([(0, 0, 0, False), (1, 3, 0, False), (0, 0, 0, False), (1, 3, 0, False)], 195, BASE),
    'walk':    ([(3, 2, 0, False), (0, 0, 0, False), (3, 2, 0, False), (1, 3, 0, False)], 190, BASE),
    'jump':    ([(0, 0, 2, False)] * 4, 165, AIR),
    'crouch':  ([(0, 0, 1, False), (3, 0, 1, False), (0, 0, 1, False), (3, 0, 1, False)], 125, BASE),
    'punch':   ([(0, 1, 0, False), (1, 0, 0, False), (1, 1, 0, False), (2, 1, 0, False)], 175, BASE),
    'kick':    ([(0, 2, 0, False), (1, 1, 1, False), (0, 2, 0, False), (1, 1, 1, False)], 165, BASE),
    'cpunch':  ([(0, 1, 1, False), (3, 0, 2, False), (0, 1, 1, False), (3, 0, 2, False)], 130, BASE),
    'ckick':   ([(0, 2, 1, False), (3, 1, 2, False), (0, 2, 1, False), (3, 1, 2, False)], 150, BASE),
    'jpunch':  ([(0, 1, 2, True), (3, 3, 1, True), (0, 1, 2, True), (3, 3, 1, True)], 170, AIR),
    'jkick':   ([(0, 2, 2, False)] * 4, 160, AIR),
    'special': ([(0, 3, 0, False), (1, 2, 0, False), (1, 0, 1, False), (2, 2, 1, False)], 195, BASE),
    'hit':     ([(0, 3, 2, False), (3, 2, 2, False), (0, 3, 2, False), (1, 1, 2, False)], 185, BASE),
    'block':   ([(0, 3, 1, False), (3, 1, 1, False), (0, 3, 1, False), (3, 1, 1, False)], 190, BASE),
    'ko':      ([(3, 1, 2, False)] * 4, 76, BASE),
    'win':     ([(3, 3, 2, False), (3, 0, 0, False), (3, 3, 2, False), (3, 0, 0, False)], 195, BASE),
}

# PONTEIRO, o Relojoeiro Quebrado (2 folhas 4x5, virado pra DIREITA):
# folha1 (si=0: idle/andar x3 | andar x2/pulo/soco-ar | agachar/agachar-soco/
# cast x2 | hit/agachar-chute/chute-ar/KO | vitoria/taunt)
# folha2 (si=1: casts | idle/cast/andar/cast | agachar x2/block/cast |
# idle/agachar/soco/cast)
PONTEIRO_POSES = {
    'idle':    ([(0, 0, 0, False), (1, 0, 2, False), (0, 0, 0, False), (1, 0, 4, False)], 200, BASE),
    'walk':    ([(0, 1, 0, False), (0, 2, 0, False), (0, 3, 0, False), (0, 0, 1, False)], 195, BASE),
    'jump':    ([(0, 2, 1, False)] * 4, 170, AIR),
    'crouch':  ([(0, 0, 2, False), (1, 0, 3, False), (0, 0, 2, False), (1, 1, 3, False)], 130, BASE),
    'punch':   ([(1, 2, 4, False)] * 4, 180, BASE),
    'kick':    ([(0, 1, 3, False)] * 4, 170, BASE),
    'cpunch':  ([(0, 1, 2, False)] * 4, 135, BASE),
    'ckick':   ([(0, 1, 3, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 3, 1, False)] * 4, 175, AIR),
    'jkick':   ([(0, 3, 1, False)] * 4, 165, AIR),
    'special': ([(0, 2, 2, False), (1, 0, 0, False), (0, 3, 2, False), (1, 1, 1, False)], 200, BASE),
    'hit':     ([(0, 0, 3, False)] * 4, 190, BASE),
    'block':   ([(1, 2, 3, False)] * 4, 195, BASE),
    'ko':      ([(0, 3, 3, False)] * 4, 76, BASE),
    'win':     ([(0, 0, 4, False), (0, 1, 4, False), (0, 0, 4, False), (0, 1, 4, False)], 200, BASE),
}

# KAUÊ, o Campeao da Quadra — 7 folhas: 5 de sprite + 2 de habilidades
# usadas como POSES (o dono mandou: habilidades so da folha 3, as folhas
# 1 e 2 de habilidades entram nas poses). A vitoria da folha 1 (3,4) tem
# confete de fundo que o recorte engole — evitar.
# folhas: 0=sprite1 1=sprite2 2=sprite3 3=sprite5 4=sprite6(4x4!) 5=hab1 6=hab2
KAUE_POSES = {
    # nov/2026: grade explicita (row_bands_per/col_bands_per) nas folhas 2 e 3 — a
    # deteccao automatica fundia figuras vizinhas (boneco duplicado/minusculo,
    # parado gigante, KO em pe de 80px). Tudo de shorts preto (a folha de
    # habilidades 2 tem shorts branco e nao entra mais nas poses).
    # folha2 (kaue-sprite-3, 4x5): r0 drible / drible / corrida c/ bola / arremesso
    #   r1 base / bracos cruzados / corrida / apontando | r2 soco / soco / punho / chute alto
    #   r3 rasteira / flexao / KO deitado / dor | r4 flexao / biceps / paz / punho
    # folha3 (kaue-sprite-5, 4x5): r0 segura bola / gira bola / drible baixo / drible
    #   r1 bola no alto / bola explodindo / arremesso / arrancada c/ poeira
    #   r2 apontando / ajoelhado c/ bola / bracos abertos / anel de fogo
    #   r3 caindo c/ estrelas / deitado tonto / sentado / cabeca baixa
    #   r4 gira bola c/ brilho / paz / biceps / anel de fogo encolhido
    'idle':    ([(3, 3, 0, False), (3, 2, 0, False)] * 2, 198, BASE),
    'walk':    ([(2, 0, 0, False), (2, 2, 0, False), (2, 1, 0, False), (2, 2, 1, False)], 196, BASE),
    'jump':    ([(2, 3, 0, False)] * 4, 180, AIR),
    'crouch':  ([(3, 1, 2, False)] * 4, 140, BASE),
    'punch':   ([(2, 0, 2, False), (2, 1, 2, False), (2, 1, 2, False), (2, 0, 2, False)], 195, BASE),
    'kick':    ([(2, 3, 2, False)] * 4, 190, BASE),
    'cpunch':  ([(3, 1, 2, False), (3, 3, 1, False), (3, 3, 1, False), (3, 1, 2, False)], 150, BASE),
    'ckick':   ([(2, 0, 3, False)] * 4, 140, BASE),
    'jpunch':  ([(3, 0, 1, False)] * 4, 180, AIR),
    'jkick':   ([(2, 3, 2, False)] * 4, 175, AIR),
    'special': ([(3, 1, 1, False), (3, 3, 2, False), (3, 3, 2, False), (3, 2, 1, False)], 195, BASE),
    'hit':     ([(2, 3, 3, False)] * 4, 185, BASE),
    'block':   ([(2, 1, 1, False)] * 4, 190, BASE),
    'ko':      ([(3, 1, 3, False)] * 4, 95, BASE),
    'win':     ([(3, 1, 4, False), (3, 2, 4, False), (3, 0, 4, False), (3, 2, 4, False)], 195, BASE),
}

# DEV VIRADO — "O Que Virou a Noite" (3 folhas de poses 4x2 + 1 atlas de
# habilidades 4x2, TODAS as células olhando pra ESQUERDA -> flip=True em tudo).
# folha0 "Dev virado sprite 1": r0 = soco x3 + chute | r1 = hit / KO / vitória / especial
# folha1 "Dev virado sprite 2": r0 = parado / parado-energia / agachado / combate-papel
#                               r1 = correndo / energia-ar / chute / vitória-copo
# folha2 "Sprite dev virado 3" (estados): r0 = canetada / socos / esquiva-guarda / hit
#                                         r1 = agarrão (célula 5) / afterimage-esquiva (célula 6) /
#                                              rasteira (célula 7) / vitória-copo
DEV_VIRADO_POSES = {
    'idle':    ([(1, 0, 0, True), (1, 1, 0, True), (1, 0, 0, True), (1, 1, 0, True)], 195, BASE),
    'walk':    ([(1, 0, 1, True), (1, 3, 0, True), (1, 0, 1, True), (1, 3, 0, True)], 190, BASE),
    'jump':    ([(1, 1, 1, True)] * 4, 165, AIR),
    'crouch':  ([(1, 2, 0, True)] * 4, 125, BASE),
    'punch':   ([(2, 0, 0, True), (2, 1, 0, True), (2, 0, 0, True), (2, 1, 0, True)], 175, BASE),
    'kick':    ([(0, 3, 0, True), (1, 2, 1, True), (0, 3, 0, True), (1, 2, 1, True)], 165, BASE),
    'cpunch':  ([(1, 2, 0, True)] * 4, 130, BASE),
    'ckick':   ([(2, 2, 1, True)] * 4, 150, BASE),
    'jpunch':  ([(2, 1, 1, True)] * 4, 170, AIR),
    'jkick':   ([(1, 2, 1, True)] * 4, 160, AIR),
    'special': ([(2, 0, 1, True)] * 4, 195, BASE),
    'hit':     ([(0, 1, 0, True), (2, 3, 0, True), (0, 1, 0, True), (2, 3, 0, True)], 185, BASE),
    'block':   ([(2, 2, 0, True)] * 4, 190, BASE),
    'ko':      ([(0, 1, 1, True)] * 4, 76, BASE),
    'win':     ([(0, 2, 1, True), (2, 3, 1, True), (0, 2, 1, True), (2, 3, 1, True)], 195, BASE),
}

# MILENA — cabelo roxo, jaqueta branca/preta, bastão verde; tema de janelas de
# erro/alerta. 2 folhas 4x2 (maioria olhando pra DIREITA = sem flip; s0_r1c1 hit e
# s1_r1c1 pulo olham pra ESQUERDA = flip=True nessas).
# folha0: r0 = parado / parado / soco / chute | r1 = pulo / hit(L) / especial / agachado
# folha1: r0 = parado / andando / parado / especial | r1 = parado / pulo(L) / hit / vitória
MILENA_POSES = {
    'idle':    ([(0, 0, 0, False), (0, 1, 0, False), (0, 0, 0, False), (0, 1, 0, False)], 195, BASE),
    'walk':    ([(1, 1, 0, False)] * 4, 190, BASE),
    'jump':    ([(0, 0, 1, False), (1, 1, 1, True), (0, 0, 1, False), (1, 1, 1, True)], 165, AIR),
    'crouch':  ([(0, 3, 1, False)] * 4, 125, BASE),
    'punch':   ([(0, 2, 0, False)] * 4, 175, BASE),
    'kick':    ([(0, 3, 0, False)] * 4, 165, BASE),
    'cpunch':  ([(0, 3, 1, False)] * 4, 130, BASE),
    'ckick':   ([(0, 3, 1, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 0, 1, False)] * 4, 170, AIR),
    'jkick':   ([(0, 3, 0, False)] * 4, 160, AIR),
    'special': ([(0, 2, 1, False), (1, 3, 0, False), (0, 2, 1, False), (1, 3, 0, False)], 195, BASE),
    'hit':     ([(0, 1, 1, True), (1, 2, 1, False), (0, 1, 1, True), (1, 2, 1, False)], 185, BASE),
    'block':   ([(1, 0, 1, False)] * 4, 190, BASE),
    'ko':      ([(0, 1, 1, True)] * 4, 76, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 195, BASE),
}

# KIRA — cabelo azul longo, casaco preto, martelo azul com simbolo de seta.
# 2 folhas de poses 4x2, TODAS olhando pra DIREITA (sem flip).
# folha0 (batalha): r0 = guarda / andando c/ martelo / estocada baixa / martelo na horizontal
#                   r1 = pulo c/ martelo / dano no ar / joelhada no ar / power-up
# folha1 (estados): r0 = martelo no ombro / martelo erguido / marretada c/ impacto / chute
#                   r1 = caindo (dano) / KO deitada / martelo no ombro / giro do martelo
# marretada e chute olham pra ESQUERDA na folha (flip=True).
# (nov/2026: o mapa antigo punha a KO deitada no ckick, a KO era a pose de queda
#  minuscula e o agachado/cpunch eram a pose em pe encolhida)
KIRA_POSES = {
    'idle':    ([(0, 0, 0, False), (0, 3, 0, False), (0, 0, 0, False), (0, 3, 0, False)], 195, BASE),
    'walk':    ([(0, 1, 0, False), (0, 2, 0, False), (0, 1, 0, False), (0, 2, 0, False)], 190, BASE),
    'jump':    ([(0, 0, 1, False)] * 4, 170, AIR),
    'crouch':  ([(0, 2, 0, False)] * 4, 140, BASE),
    'punch':   ([(1, 1, 0, True), (1, 2, 0, True), (1, 2, 0, True), (1, 1, 0, True)], 190, BASE),
    'kick':    ([(1, 3, 0, True)] * 4, 180, BASE),
    'cpunch':  ([(0, 2, 0, False)] * 4, 145, BASE),
    'ckick':   ([(0, 2, 0, False)] * 4, 132, BASE),
    'jpunch':  ([(0, 0, 1, False)] * 4, 175, AIR),
    'jkick':   ([(0, 2, 1, False)] * 4, 170, AIR),
    'special': ([(1, 3, 1, False), (1, 3, 1, False), (1, 2, 0, True), (1, 2, 0, True)], 195, BASE),
    'hit':     ([(0, 1, 1, False)] * 4, 175, BASE),
    'block':   ([(0, 3, 0, False)] * 4, 190, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 95, BASE),
    'win':     ([(0, 3, 1, False)] * 4, 195, BASE),
}

# CRACKER — cabelo verde, oculos, roupa preta com detalhes verdes e um laptop
# de tela verde na mao (tema hacker). 3 folhas de poses 4x2.
# sheet0 (sprite 1): r0 = idle/crouch/jump/ataque | r1 = ataque/hit/KO(caido)/idle — tudo pra DIREITA,
#   exceto r1c2 (KO) e r1c3 que olham pra ESQUERDA (flip=True neles).
# sheet1 (sprite 2): r1 olha pra ESQUERDA (flip=True), r0 pra direita.
# sheet2 (sprite 3): tudo pra DIREITA.
CRACKER_POSES = {
    'idle':    ([(0, 0, 0, False), (0, 3, 1, True)] * 2, 195, BASE),
    'walk':    ([(2, 0, 0, False), (2, 1, 0, False)] * 2, 190, BASE),
    'jump':    ([(0, 2, 0, False)] * 4, 165, AIR),
    'crouch':  ([(0, 1, 0, False), (2, 3, 0, False)] * 2, 125, BASE),
    'punch':   ([(0, 3, 0, False), (1, 2, 0, False)] * 2, 175, BASE),
    'kick':    ([(0, 0, 1, False), (2, 2, 0, False)] * 2, 165, BASE),
    'cpunch':  ([(1, 3, 0, False)] * 4, 130, BASE),
    'ckick':   ([(1, 1, 1, True)] * 4, 150, BASE),
    'jpunch':  ([(2, 1, 1, False)] * 4, 170, AIR),
    'jkick':   ([(2, 3, 1, False)] * 4, 160, AIR),
    'special': ([(1, 3, 1, True)] * 4, 195, BASE),
    'hit':     ([(0, 1, 1, False), (2, 2, 1, False)] * 2, 185, BASE),
    'block':   ([(1, 2, 1, True)] * 4, 190, BASE),
    'ko':      ([(0, 2, 1, True)] * 4, 76, BASE),
    'win':     ([(1, 1, 0, True)] * 4, 195, BASE),
}

# RAFAEL — cabelo loiro curto, outfit verde-escuro sem manga com armadura preta
# e uma arma preta pesada (espadona/machado) segurada com as duas maos.
# 3 folhas de poses 4x2: TODAS as celulas olham pra DIREITA (verificado por
# correlacao espelhada entre poses iguais + leitura de nariz em zoom alto),
# entao flip=False em tudo. Celulas vazias na folha de habilidades sao
# descartadas pelo load_sheet, shifting os indices — ab_map usa os indices
# reais da lista concatenada (31 itens).
RAFAEL_POSES = {
    # celula = (folha, coluna, linha). Folha 1 (si=0): guarda | bracos cruzados | soco com faisca | giro verde
    #                                              upper verde | passo baixo vermelho | levando golpe | flexao
    # folha 2 (si=1): parado | passada | passo/salto | agachado na guarda
    #                 pulo encolhido | soco no chao com faisca | NOCAUTE deitado | flexao
    # folha 3 (si=2): corrida x3 | investida verde / investida vermelha | carrinho | voadora | base verde
    # (antes o PULO usava o nocaute deitado e o KO usava um passo encolhido a 76px)
    'idle':    ([(0, 0, 0, False)] * 4, 195, BASE),
    'walk':    ([(1, 1, 0, False), (1, 2, 0, False)] * 2, 192, BASE),
    'jump':    ([(1, 0, 1, False)] * 4, 175, AIR),
    'crouch':  ([(1, 3, 0, False)] * 4, 150, BASE),
    'punch':   ([(0, 0, 0, False), (0, 2, 0, False), (0, 2, 0, False), (0, 0, 0, False)], 190, BASE),
    'kick':    ([(2, 3, 0, False)] * 4, 180, BASE),
    'cpunch':  ([(0, 1, 1, False)] * 4, 160, BASE),
    'ckick':   ([(1, 1, 1, False)] * 4, 160, BASE),
    'jpunch':  ([(2, 2, 1, False)] * 4, 170, AIR),
    'jkick':   ([(1, 0, 1, False), (2, 2, 1, False), (2, 2, 1, False), (1, 0, 1, False)], 175, AIR),
    'special': ([(0, 3, 0, False), (0, 0, 1, False)] * 2, 195, BASE),
    'hit':     ([(0, 2, 1, False)] * 4, 185, BASE),
    'block':   ([(0, 1, 0, False)] * 4, 190, BASE),
    'ko':      ([(1, 2, 1, False)] * 4, 100, BASE),
    'win':     ([(0, 3, 1, False)] * 4, 195, BASE),
}

# CIBER v2 — folha1 (si=0): idle-frente | soco-gigante-L | soco-baixo-L | soco-D
#                          bracos-pra-cima | canhao-D | joelhada-L | flexao
# folha2 (si=1): idle | bloqueio | agachado | apanhando-L
#                cambaleando-L | KO deitado | guarda baixa | glitch
# -L = olhando pra esquerda (flip). Os ataques ficam todos na folha 1 e os
# estados na folha 2, pra cor nao piscar dentro da mesma pose.
CIBER_V2_POSES = {
    'idle':    ([(1, 0, 0, False), (1, 0, 0, False), (1, 0, 0, False), (1, 3, 1, False)], 200, BASE),
    'walk':    ([(1, 0, 0, False), (1, 2, 1, False), (1, 0, 0, False), (1, 2, 1, False)], 196, BASE),
    'jump':    ([(0, 2, 1, True)] * 4, 175, AIR),
    'crouch':  ([(1, 2, 0, False)] * 4, 128, BASE),
    'punch':   ([(0, 3, 0, False)] * 4, 196, BASE),
    'kick':    ([(0, 1, 0, True)] * 4, 196, BASE),
    'cpunch':  ([(0, 2, 0, True)] * 4, 150, BASE),
    'ckick':   ([(0, 2, 0, True)] * 4, 150, BASE),
    'jpunch':  ([(0, 3, 0, False)] * 4, 180, AIR),
    'jkick':   ([(0, 2, 1, True)] * 4, 175, AIR),
    'special': ([(0, 1, 1, False)] * 4, 200, BASE),
    'hit':     ([(1, 3, 0, True), (1, 0, 1, True), (1, 3, 0, True), (1, 0, 1, True)], 196, BASE),
    'block':   ([(1, 1, 0, False)] * 4, 196, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 84, BASE),
    'win':     ([(0, 3, 1, False), (0, 0, 1, False), (0, 3, 1, False), (0, 0, 1, False)], 204, BASE),
}

# LYRA, a Maga do JavaScript — folha1 (si=0): idle | andar | investida baixa |
# cajado-tiro / mao-magia | giro do cajado (arco) | ataque no ar | ritual (ult)
# folha2 (si=1): parada sem cajado | cajado erguido | agachada | apanhando /
# cambaleando | KO | ajoelhada | tonta. Todas olham pra DIREITA (sem flip).
LYRA_POSES = {
    'idle':    ([(0, 0, 0, False)] * 4, 196, BASE),
    'walk':    ([(0, 1, 0, False), (0, 0, 0, False), (0, 1, 0, False), (0, 0, 0, False)], 192, BASE),
    'jump':    ([(0, 2, 1, False)] * 4, 170, AIR),
    'crouch':  ([(1, 2, 0, False)] * 4, 136, BASE),
    'punch':   ([(0, 3, 0, False)] * 4, 186, BASE),
    'kick':    ([(0, 1, 1, False)] * 4, 196, BASE),
    'cpunch':  ([(1, 2, 0, False)] * 4, 136, BASE),
    'ckick':   ([(0, 2, 0, False)] * 4, 140, BASE),
    'jpunch':  ([(0, 2, 1, False)] * 4, 170, AIR),
    'jkick':   ([(0, 2, 1, False)] * 4, 170, AIR),
    'special': ([(0, 0, 1, False), (1, 1, 0, False), (0, 0, 1, False), (1, 1, 0, False)], 198, BASE),
    'hit':     ([(1, 3, 0, False), (1, 0, 1, False), (1, 3, 0, False), (1, 0, 1, False)], 192, BASE),
    'block':   ([(1, 2, 0, False)] * 4, 136, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 76, BASE),
    'win':     ([(0, 3, 1, False), (1, 1, 0, False), (0, 3, 1, False), (1, 1, 0, False)], 210, BASE),
}

# LARPER (veneno) — 3 folhas. Quase tudo olha pra ESQUERDA (flip); so o
# spray de gas da folha 2 (1,2,1) ja aponta pra direita.
# f1 (si=0, 1 linha): soco | nuvem de gas | corrida | encolhida
# f2 (si=1): guarda | soco | rasteira de gas | joelhada / soco de gas | chute
#            de gas | spray de gas (D) | puff de gas
# f3 (si=2): soco | nuvem | salto | ajoelhada / guarda | nuvem | arremessada | KO
LARPER_POSES = {
    'idle':    ([(1, 0, 0, True)] * 4, 198, BASE),
    'walk':    ([(1, 0, 0, True), (1, 3, 1, True), (1, 0, 0, True), (1, 3, 1, True)], 196, BASE),
    'jump':    ([(2, 2, 0, True)] * 4, 176, AIR),
    'crouch':  ([(2, 3, 0, True)] * 4, 128, BASE),
    'punch':   ([(1, 1, 0, True)] * 4, 196, BASE),
    'kick':    ([(1, 1, 1, True)] * 4, 196, BASE),
    'cpunch':  ([(2, 3, 0, True)] * 4, 128, BASE),
    'ckick':   ([(1, 2, 0, True)] * 4, 150, BASE),
    'jpunch':  ([(2, 2, 0, True)] * 4, 176, AIR),
    'jkick':   ([(1, 3, 0, True)] * 4, 186, AIR),
    'special': ([(1, 2, 1, False)] * 4, 196, BASE),
    'hit':     ([(2, 2, 1, True)] * 4, 180, BASE),
    'block':   ([(2, 0, 1, True)] * 4, 196, BASE),
    'ko':      ([(2, 3, 1, True)] * 4, 84, BASE),
    'win':     ([(0, 1, 0, True), (1, 0, 1, True), (0, 1, 0, True), (1, 0, 1, True)], 198, BASE),
}

# JESTER — f1 (si=0, ar maldoso): bola ✓ | empurrao-L | torta | marreta /
#   corrida-chute | estrela (parada de mao) | giro com ✗ | apanhando-L
# f2 (si=1, ar bobo): malabares | agachado c/ marreta | passinho | bola ✓ grande /
#   panico com ✗ | malabares assustado | caindo | tonto
# -L = olha pra esquerda (flip). Cada pose usa uma folha so (as caras mudam).
JESTER_POSES = {
    'idle':    ([(1, 0, 0, False), (1, 0, 0, False), (1, 1, 1, False), (1, 1, 1, False)], 200, BASE),
    'walk':    ([(1, 2, 0, False), (1, 0, 0, False), (1, 2, 0, False), (1, 0, 0, False)], 196, BASE),
    'jump':    ([(0, 1, 1, False)] * 4, 180, AIR),
    'crouch':  ([(1, 1, 0, False)] * 4, 150, BASE),
    'punch':   ([(0, 1, 0, True)] * 4, 196, BASE),
    'kick':    ([(0, 0, 1, False)] * 4, 196, BASE),
    'cpunch':  ([(1, 1, 0, False)] * 4, 150, BASE),
    'ckick':   ([(1, 1, 0, False)] * 4, 150, BASE),
    'jpunch':  ([(0, 1, 1, False)] * 4, 180, AIR),
    'jkick':   ([(0, 1, 1, False)] * 4, 180, AIR),
    'special': ([(0, 2, 0, False)] * 4, 200, BASE),
    'hit':     ([(0, 3, 1, True)] * 4, 196, BASE),
    'block':   ([(0, 2, 1, True)] * 4, 196, BASE),
    'ko':      ([(1, 2, 1, False)] * 4, 130, BASE),
    'win':     ([(1, 3, 0, False), (1, 0, 0, False), (1, 3, 0, False), (1, 0, 0, False)], 204, BASE),
}

# DOMADOR DE PGADMIN — elefante azul do PostgreSQL flutuando no ombro.
# f1 (si=0, casaca azul): parado | agachado | salto c/ chicote | bracos cruzados
#   c/ aneis / chicote no ar | tonto | arremessado | tirando a cartola
# f2 (si=1, colete dourado): chicote+anel | soco | chicotada | avanco baixo /
#   chute | giro do anel | invocando o elefante | recuo
# Todas olham pra ESQUERDA (flip).
DOMADOR_POSES = {
    'idle':    ([(1, 0, 0, True)] * 4, 200, BASE),
    'walk':    ([(1, 0, 0, True), (1, 3, 1, True), (1, 0, 0, True), (1, 3, 1, True)], 198, BASE),
    'jump':    ([(0, 2, 0, True)] * 4, 176, AIR),
    'crouch':  ([(0, 1, 0, True)] * 4, 140, BASE),
    'punch':   ([(1, 1, 0, True)] * 4, 198, BASE),
    'kick':    ([(1, 0, 1, True)] * 4, 196, BASE),
    'cpunch':  ([(0, 1, 0, True)] * 4, 140, BASE),
    'ckick':   ([(1, 3, 0, True)] * 4, 160, BASE),
    'jpunch':  ([(0, 2, 0, True)] * 4, 176, AIR),
    'jkick':   ([(1, 0, 1, True)] * 4, 186, AIR),
    'special': ([(1, 2, 0, True), (1, 1, 1, True), (1, 2, 0, True), (1, 1, 1, True)], 200, BASE),
    'hit':     ([(0, 0, 1, True)] * 4, 196, BASE),
    'block':   ([(0, 3, 0, True)] * 4, 198, BASE),
    'ko':      ([(0, 2, 1, True)] * 4, 120, BASE),
    'win':     ([(1, 2, 1, True), (0, 3, 1, True), (1, 2, 1, True), (0, 3, 1, True)], 206, BASE),
}

# MIKO (sacerdotisa) — f1 (si=0): gohei+ofuda | palma | salto | voadora /
#   arco | arremesso de ofuda | ritual ajoelhada | apanhando
# f2 (si=1): ajoelhada com ofuda (8 copias iguais). Todas olham pra DIREITA.
MIKO_POSES = {
    'idle':    ([(0, 0, 0, False)] * 4, 200, BASE),
    'walk':    ([(0, 0, 0, False), (0, 1, 1, False), (0, 0, 0, False), (0, 1, 1, False)], 198, BASE),
    'jump':    ([(0, 2, 0, False)] * 4, 180, AIR),
    'crouch':  ([(1, 0, 0, False)] * 4, 140, BASE),
    'punch':   ([(0, 1, 0, False)] * 4, 198, BASE),
    'kick':    ([(0, 3, 0, False)] * 4, 176, BASE),
    'cpunch':  ([(1, 0, 0, False)] * 4, 140, BASE),
    'ckick':   ([(0, 2, 1, False)] * 4, 140, BASE),
    'jpunch':  ([(0, 2, 0, False)] * 4, 180, AIR),
    'jkick':   ([(0, 3, 0, False)] * 4, 176, AIR),
    'special': ([(0, 0, 1, False), (0, 1, 1, False), (0, 0, 1, False), (0, 1, 1, False)], 200, BASE),
    'hit':     ([(0, 3, 1, False)] * 4, 196, BASE),
    'block':   ([(0, 1, 0, False)] * 4, 198, BASE),
    'ko':      ([(0, 2, 1, False)] * 4, 110, BASE),
    'win':     ([(1, 0, 0, False)] * 4, 150, BASE),
}

# KUNO (kunoichi) — f1 (si=0, mascara preta): kunai | corte | investida baixa |
#   bomba de fumaca / palma roxa | chute alto | giro de lamina | apanhando
# f2 (si=1, mascara prata): parada | agachada | avanco | guarda /
#   atordoada | tonta | salto baixo | vitoria. Todas olham pra DIREITA.
KUNO_POSES = {
    'idle':    ([(1, 0, 0, False)] * 4, 200, BASE),
    'walk':    ([(1, 0, 0, False), (1, 3, 0, False), (1, 0, 0, False), (1, 3, 0, False)], 198, BASE),
    'jump':    ([(1, 2, 1, False)] * 4, 160, AIR),
    'crouch':  ([(1, 1, 0, False)] * 4, 140, BASE),
    'punch':   ([(0, 1, 0, False)] * 4, 198, BASE),
    'kick':    ([(0, 1, 1, False)] * 4, 200, BASE),
    'cpunch':  ([(0, 2, 0, False)] * 4, 140, BASE),
    'ckick':   ([(0, 3, 0, False)] * 4, 150, BASE),
    'jpunch':  ([(1, 2, 0, False)] * 4, 170, AIR),
    'jkick':   ([(0, 1, 1, False)] * 4, 190, AIR),
    'special': ([(0, 0, 1, False), (0, 2, 1, False), (0, 0, 1, False), (0, 2, 1, False)], 200, BASE),
    'hit':     ([(0, 3, 1, False), (1, 0, 1, False), (0, 3, 1, False), (1, 0, 1, False)], 196, BASE),
    'block':   ([(1, 3, 0, False)] * 4, 198, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 110, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 202, BASE),
}

# STELLA, a Maga do Front-end — f1 (si=0): varinha baixa | tiro da varinha |
#   varinha no alto | giro / circulo magico | carrinho | salto c/ varinha | bracos pra cima
# f2 (si=1): parada | avanco | salto | escudo / atingida | tonta | agachada | vitoria
# Todas olham pra DIREITA.
STELLA_POSES = {
    'idle':    ([(1, 0, 0, False), (0, 0, 0, False), (1, 0, 0, False), (0, 0, 0, False)], 200, BASE),
    'walk':    ([(1, 0, 0, False), (0, 0, 0, False), (1, 0, 0, False), (0, 0, 0, False)], 198, BASE),
    'jump':    ([(1, 2, 0, False)] * 4, 176, AIR),
    'crouch':  ([(1, 2, 1, False)] * 4, 150, BASE),
    'punch':   ([(0, 1, 0, False)] * 4, 196, BASE),
    'kick':    ([(0, 3, 0, False)] * 4, 200, BASE),
    'cpunch':  ([(1, 2, 1, False)] * 4, 150, BASE),
    'ckick':   ([(0, 1, 1, False)] * 4, 140, BASE),
    'jpunch':  ([(1, 1, 0, False)] * 4, 170, AIR),
    'jkick':   ([(0, 2, 1, False)] * 4, 186, AIR),
    'special': ([(0, 2, 0, False), (0, 0, 1, False), (0, 2, 0, False), (0, 0, 1, False)], 200, BASE),
    'hit':     ([(1, 0, 1, False), (0, 3, 1, False), (1, 0, 1, False), (0, 3, 1, False)], 196, BASE),
    'block':   ([(1, 3, 0, False)] * 4, 198, BASE),
    'ko':      ([(1, 1, 1, False)] * 4, 120, BASE),
    'win':     ([(1, 3, 1, False)] * 4, 206, BASE),
}

# KERNOR, chefe final do torneio (arte-fonte/kernor-chefe-torneio/). f1 (si=0): parado |
#   passo | bracos pra cima | soco laser / investida-L | investida c/ poeira-L |
#   pisao | soco. f2 (si=1): 4 parados / arranque-L | salto | bola | pouso.
# f3 (si=2): bracos cruzados x2 | apanhando | tonto / brilho | ajoelhado |
#   caido | rugido (vitoria). -L = olha pra esquerda.
KERNOR_POSES = {
    'idle':    ([(1, 0, 0, False), (1, 1, 0, False), (1, 0, 0, False), (1, 1, 0, False)], 214, BASE),
    'walk':    ([(1, 2, 0, False), (1, 3, 0, False), (1, 2, 0, False), (1, 3, 0, False)], 212, BASE),
    'jump':    ([(1, 1, 1, False)] * 4, 190, AIR),
    'crouch':  ([(1, 3, 1, False)] * 4, 160, BASE),
    'punch':   ([(0, 3, 1, False)] * 4, 214, BASE),
    'kick':    ([(1, 0, 1, True)] * 4, 196, BASE),
    'cpunch':  ([(1, 3, 1, False)] * 4, 160, BASE),
    'ckick':   ([(0, 0, 1, True)] * 4, 170, BASE),
    'jpunch':  ([(1, 1, 1, False)] * 4, 190, AIR),
    'jkick':   ([(1, 2, 1, False)] * 4, 170, AIR),
    'special': ([(0, 3, 0, False), (0, 2, 0, False), (0, 3, 0, False), (0, 2, 0, False)], 214, BASE),
    'hit':     ([(2, 2, 0, False), (2, 0, 1, False), (2, 2, 0, False), (2, 0, 1, False)], 210, BASE),
    'block':   ([(2, 0, 0, False)] * 4, 212, BASE),
    'ko':      ([(2, 2, 1, False)] * 4, 130, BASE),
    'win':     ([(2, 3, 1, False), (2, 1, 0, False), (2, 3, 1, False), (2, 1, 0, False)], 220, BASE),
}

# CAPTCHA GUARD (so com login). Folhas (si): 0=4aa3b504 (idle/andar/corrida | poder/pulo/aterrissa/agacha),
# 1=15329d07 (guarda/bloqueio/soco/chute | voadora/gancho/tiro/provoca), 2=896141b5 (pistola),
# 3=f9b64307 (carga/feixe), 4=f0fdff9e (dano/KO/vitoria).
CAPTCHA_POSES = {
    'idle':    ([(1, 0, 0, False)] * 4, 200, BASE),
    'walk':    ([(0, 1, 0, False), (0, 2, 0, False), (0, 1, 0, False), (0, 2, 0, False)], 198, BASE),
    'jump':    ([(0, 1, 1, False)] * 4, 185, AIR),
    'crouch':  ([(0, 2, 1, False)] * 4, 140, BASE),
    'punch':   ([(1, 0, 0, False), (1, 2, 0, False), (1, 2, 0, False), (1, 0, 0, False)], 200, BASE),
    'kick':    ([(1, 0, 0, False), (1, 3, 0, False), (1, 3, 0, False), (1, 0, 0, False)], 200, BASE),
    'cpunch':  ([(4, 2, 1, False)] * 4, 150, BASE),
    'ckick':   ([(0, 3, 1, False)] * 4, 135, BASE),
    'jpunch':  ([(1, 1, 1, False)] * 4, 185, AIR),
    'jkick':   ([(1, 0, 1, False)] * 4, 175, AIR),
    'special': ([(2, 0, 0, False), (2, 1, 1, False), (2, 0, 1, False), (2, 0, 1, False)], 200, BASE),
    'hit':     ([(4, 0, 0, False), (4, 1, 0, False), (4, 0, 0, False), (4, 1, 0, False)], 196, BASE),
    'block':   ([(1, 1, 0, False)] * 4, 198, BASE),
    'ko':      ([(4, 3, 0, False)] * 4, 85, BASE),
    'win':     ([(4, 3, 1, False), (2, 3, 1, False), (4, 3, 1, False), (2, 3, 1, False)], 205, BASE),
}

FIGHTERS = {
    'captcha-guard': {
        'src_dir': 'arte-fonte/pitoco-pet/Rafael-personagem/Captcha-guard-personagem',
        'sheets': ['4aa3b504-fc16-4e1c-9663-1643c47d11e1.jpg', '15329d07-6b0b-43bd-b00a-894d5c777f1f.jpg',
                   '896141b5-5a76-4c0f-93a1-df2e77e30e56.jpg', 'f9b64307-3581-4d97-b861-0501393135e9.jpg',
                   'f0fdff9e-cd2b-4b3f-a6e8-b41276bb45d9.jpg'],
        'poses': CAPTCHA_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'col_bands_per': {4: [(0, 296), (296, 580), (580, 842), (842, 1184)]},
        'strict_magenta': True,
        'holes': True,
        'no_idle_shake': True,
        'abilities_keep': True,  # atlas animado: tools/build_captcha_fx.py
    },
    'kernor': {
        'src_dir': 'arte-fonte/kernor-chefe-torneio',
        'sheets': ['kernelor sprite 1.jpg', 'Kernelor sprite 2.jpg', 'Kernelor sprite 3.jpg'],
        'poses': KERNOR_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'abilities_keep': True,  # atlas animado (10 linhas): tools/build_kernor_fx.py
    },
    'stella': {
        'sheets': ['Maga Front sprites 1.jpg', 'Maga Front sprites 2.jpg'],
        'poses': STELLA_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'magfix_red': True,
        'abilities_keep': True,  # atlas animado: tools/build_stella_fx.py
    },
    'kuno': {
        'sheets': ['Kuno sprites 1.jpg', 'Kuno sprites 2.jpg'],
        'poses': KUNO_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'no_magfix': True,
        'abilities_keep': True,  # atlas animado: tools/build_kuno_fx.py
    },
    'miko': {
        'sheets': ['Miko sprites 1.jpg', 'Miko sprites 2.jpg'],
        'poses': MIKO_POSES,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'magfix_red': True,
        'abilities_keep': True,  # atlas animado: tools/build_miko_fx.py
    },
    'domador': {
        'sheets': ['Domador sprites 1.jpg', 'Domador sprites 2.jpg'],
        'poses': DOMADOR_POSES,
        'ui_cell': (1, 0, 0, True),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'magfix_red': True,
        'abilities_keep': True,  # atlas animado: tools/build_domador_fx.py
    },
    'jester': {
        'sheets': ['Jester sprites 1.jpg', 'Jester sprites 2.jpg'],
        'poses': JESTER_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'holes': True,
        'no_magfix': True,
        'abilities_keep': True,  # atlas animado: tools/build_jester_fx.py
    },
    'larper': {
        'sheets': ['Larper sprites 1.jpg', 'Larper sprites 2.jpg', 'Larper sprites 3.jpg'],
        'poses': LARPER_POSES,
        'ui_cell': (1, 0, 0, True),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'holes': True,
        'abilities_keep': True,  # atlas animado: tools/build_larper_fx.py
    },
    'lyra': {
        'sheets': ['Maga JS sprites 1.jpg', 'Maga JS sprites 2.jpg'],
        'poses': LYRA_POSES,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'holes': True,
        'abilities_keep': True,  # atlas animado: tools/build_lyra_fx.py
    },
    'rafael': {
        'sheets': ['Rafael sprites 1.jpg', 'Rafael sprites 2.jpg', 'Rafael sprites 3.jpg'],
        # 5 folhas de habilidades (31 icones uteis apos descartar celulas vazias)
        'abilities': ['Rafael habilidades 1.jpg', 'Rafael habilidades 2.jpg', 'Rafael habilidades 4.jpg', 'Rafel habilidades 3.jpg', 'habilidades rafael 5.jpg'],
        'poses': RAFAEL_POSES,
        # atlas de habilidades desenhado por codigo (tools/build_rafael_fx.py): nao regerar daqui
        'abilities_keep': True,
        'ui_cell': (0, 3, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'ab_rows': [(0, 448), (448, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # idx na lista concatenada: 27=corte vermelho(a4), 3=explosao(a0), 29=onda azul dash(a4), 10=explosao amarela(a1), 28=impacto no chao rachado ult(a4)
        # row0=chicote vermelho(27), row1=explosao amarela(3), row2=onda azul dash(29), row3=explosao(10), row4 ult=explosao vermelha grande(2) — todas celulas de SOLO EFEITO
        'ab_map': {0: 27, 1: 3, 2: 29, 3: 10, 4: 2},
    },
    'cracker': {
        'sheets': ['Cracker sprite 1.jpg', 'Cracker sprite 2.jpg', 'Cracker sprite 3.jpg'],
        'abilities': 'Cracker habilidades.jpg',
        'poses': CRACKER_POSES,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'ab_rows': [(0, 448), (448, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # so existem 2 celulas de efeito puro na folha (#3 fluxo de dados, #7 cubo de dados);
        # as outras bring o personagem inteiro -> row0 usa ab_fx pra extrair o burst verde do soco,
        # e as demais reaproveitam as celulas puras com tint (terminal hacker: verde/ciano/dourado/magenta)
        'ab_map': {0: 0, 1: 3, 2: 7, 3: 3, 4: 7},
        'ab_tint': {1: 60, 2: 130, 4: 180},
        'ab_fx': {'hue': [80, 180], 'sat': 0.25, 'val': 0.50, 'min_comp': 200, 'min_total': 1500},
    },
    'kira': {
        'sheets': ['kira_poses_batalha.png', 'kira_poses_estados.png'],
        # 3 folhas de habilidades (24 icones, ordem: habilidades.png, habilidades 2, habilidades 3)
        'abilities': ['kira_habilidades.png', 'kira habilidades 2.jpg', 'Kira habilidades 3.jpg'],
        'poses': KIRA_POSES,
        # atlas de habilidades animado por tools/animate_static_abilities.py (o icone
        # unico repetido 4x ficava parado): nao regerar daqui
        'abilities_keep': True,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'ab_rows': [(0, 448), (448, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # ab_map sobre os 24 icones concatenados usando SOMENTE celulas de efeito puro (#8..#23),
        # senao o atlas fica com o personagem inteiro dentro do icone (sprite gigante/duplicado em luta):
        # marretada=explosao azul(12), muralha=anel roxo(10), avanco dash=circulo azul-roxo(14), erupcao=explosao laranja(11), ult=burst roxo(23)
        'ab_map': {0: 12, 1: 10, 2: 14, 3: 11, 4: 23},
    },
    'milena': {
        'sheets': ['Milena sprites 1.jpg', 'Milena sprites 2.jpg'],
        'abilities': 'HabilidadesMilena.png',
        'poses': MILENA_POSES,
        # atlas de habilidades animado por tools/animate_static_abilities.py (o icone
        # unico repetido 4x ficava parado): nao regerar daqui
        'abilities_keep': True,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'ab_rows': [(0, 448), (448, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # atlas de habilidades (icones de erro/alerta): 5 poderes, 1 por linha
        'ab_map': {0: 0, 1: 4, 2: 5, 3: 6, 4: 7},
    },
    'dev-virado': {
        'sheets': ['Dev virado sprite 1.jpg', 'Dev virado sprite 2.jpg', 'Sprite dev virado 3.jpg'],
        'abilities': 'Dev virado habilidades.jpg',
        'poses': DEV_VIRADO_POSES,
        # atlas de habilidades animado por tools/animate_static_abilities.py (o icone
        # unico repetido 4x ficava parado): nao regerar daqui
        'abilities_keep': True,
        'ui_cell': (1, 0, 0, True),
        # folhas 1184x896 = grade exata 4x2 de 296x448 (projecao erra em celula vazia)
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'ab_rows': [(0, 448), (448, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # atlas de habilidades: 5 poderes, 1 por linha do atlas 4x5 (ícone na
        # coluna 1 = o que a UI lê; cópias nas colunas 0/2/3 viram frames de anim)
        'ab_map': {0: 0, 1: 6, 2: 5, 3: 4, 4: 7},
    },
    'kaue': {
        'sheets': ['kaue-sprite-1.jpg', 'kaue-sprite-2.jpg', 'kaue-sprite-3.jpg', 'kaue-sprite-5.jpg', 'kaue-sprite-6.jpg', 'kaue-abilities-1.jpg', 'kaue-abilities-2.jpg'],
        'abilities': 'kaue-abilities-3.jpg',
        'poses': KAUE_POSES,
        'ui_cell': (4, 1, 0, False),
        'row_bands_per': {2: [(i * 179, (i + 1) * 179) for i in range(5)], 3: [(0, 185), (185, 390), (390, 570), (570, 712), (712, 896)]},
        'col_bands_per': {2: [(i * 296, (i + 1) * 296) for i in range(4)], 3: [(i * 296, (i + 1) * 296) for i in range(4)]},
    },

    'kaue': {
        'sheets': ['kaue-sprite-1.jpg', 'kaue-sprite-2.jpg', 'kaue-sprite-3.jpg', 'kaue-sprite-5.jpg', 'kaue-sprite-6.jpg', 'kaue-abilities-1.jpg', 'kaue-abilities-2.jpg'],
        'abilities': 'kaue-abilities-3.jpg',
        'poses': KAUE_POSES,
        'ui_cell': (4, 1, 0, False),
        'row_bands_per': {2: [(i * 179, (i + 1) * 179) for i in range(5)], 3: [(0, 185), (185, 390), (390, 570), (570, 712), (712, 896)]},
        'col_bands_per': {2: [(i * 296, (i + 1) * 296) for i in range(4)], 3: [(i * 296, (i + 1) * 296) for i in range(4)]},
    },


    'ponteiro': {
        'sheets': ['ponteiro-sprite-1.jpg', 'ponteiro-sprite-2.jpg'],
        'abilities': 'ponteiro-abilities-2.jpg',
        'poses': PONTEIRO_POSES,
        'ui_cell': (0, 0, 0, False),
    },

    'dante': {
        'sheets': ['dante-sprite-1.jpg', 'dante-sprite-2.jpg', 'dante-sprite-3.jpg', 'dante-sprite-4.jpg'],
        'abilities': 'dante-abilities-1.jpg',
        'poses': DANTE_POSES,
        'ui_cell': (0, 0, 0, False),
        'row_bands': [(0, 299), (299, 597), (597, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        # a folha de HABILIDADES do Dante e 4x6 (24 celulas): linha 3 = dash,
        # linha 4 = fenix - o atlas pega as 5 primeiras linhas (H1-H5)
        'ab_rows': [(0, 150), (150, 299), (299, 448), (448, 597), (597, 746), (746, 896)],
        'ab_cols': [(0, 296), (296, 592), (592, 888), (888, 1184)],
    },
    'icaro': {
        'sheets': ['icaro-sprite-1.jpg', 'icaro-sprite-2.jpg', 'icaro-sprite-3.jpg', 'icaro-sprite-4.jpg'],
        'abilities': 'icaro-abilities.jpg',
        'poses': ICARO_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'icaro-trans': {
        'sheets': ['icaro-trans-1.jpg'],
        'abilities': 'icaro-abilities-trans.jpg',
        'poses': ICARO_TRANS_POSES,
        'ui_cell': (0, 0, False),
    },
    'nimbo': {
        'sheets': ['Nimbo sprite 1.jpg', 'Nimbo sprite 2.jpg'],
        'abilities': 'Nimbo habilidades.jpg',
        'poses': NIMBO_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'john-vibe': {
        'sheets': ['John The Vibe coder.jpg', 'Jonh the vibe coder 2.jpg'],
        'abilities': 'jonh the vibe coder habilidades.jpg',
        'poses': JOHN_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'odette': {
        'sheets': ['Odete sprite 1.jpg', 'Odete sprite 2.jpg'],
        'abilities': 'Habilidades odete.jpg',
        'poses': ODETTE_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'engenheira-prompt': {
        'sheets': ['engenheira de promt 1.jpg', 'prompt-engineer-sheet-b.png'],
        'abilities': 'prompt-engineer-ability-atlas.png',
        'poses': ENGENHEIRA_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'boneco-treino': {
        'sheet': 'training-dummy-spritesheet.png',
        'abilities': 'prompt-engineer-ability-atlas.png',
        'abilities_keep': True,
        'poses': BONECO_POSES,
        'ui_cell': (0, 0, False),
        'row_bands': [(19, 461), (470, 960), (960, 1440)],
        'col_bands': [(0, 640), (640, 1280), (1280, 1920)],
        'dark_bg': True,
    },
    'dev-veterano': {
        # v2 (nov/2026): arte nova do dono, 3 folhas com as 15 poses x 4 quadros
        'src_dir': 'arte-fonte/personagens/dev-veterano-v2',
        'sheets': ['poses-1-parado-andar-pulo-agachar-vitoria.jpg', 'poses-2-soco-chute-agachados-especial.jpg', 'poses-3-ar-dano-bloqueio-ko.jpg'],
        'col_bands': [(i * 296, (i + 1) * 296) for i in range(4)],
        # folha0 tem linhas pretas entre as fileiras (y 183/351/536/678/868): corta entre elas
        # faixas medidas no espaco vazio entre as fileiras de cada folha
        'row_bands_per': {0: [(0, 180), (187, 348), (355, 533), (540, 675), (682, 865)],
                          1: [(10, 184), (184, 381), (381, 538), (538, 700), (700, 880)],
                          2: [(14, 189), (189, 377), (377, 560), (560, 765), (765, 880)]},
        'abilities': 'habilidades-dev-veterano.png',
        'abilities_keep': True,  # atlas: tools/build_devvet_fx.py
        'holes': True,
        'strict_magenta': True,
        'denoise': True,  # JPEG pequeno (1184x896): sem isso fica pixelado ao ampliar
        'poses': DEVVET_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    # personagens antigos redesenhados (dez/2026, PR 187): 3 folhas JPEG 1152x864
    # cada em arte-fonte/folhas-novas, fundo rosa-choque. Cromo VX ficou de fora
    # a pedido do Thales; o Titan usa as folhas de arte-fonte/personagens/redesenho.
    'qa': tres_folhas_cfg('qa', 'Ada Assert'),
    'devops': tres_folhas_cfg('devops', 'Cid Pipe'),
    'java': tres_folhas_cfg('java', 'Kael JVM', 207),
    'gitmaster': tres_folhas_cfg('gitmaster', 'Kage Commit'),
    'scrum': tres_folhas_cfg('scrum', 'Kairo Sprint'),
    'meta': tres_folhas_cfg('meta', 'Meta'),
    'frontend': tres_folhas_cfg('frontend', 'Mira Pixel'),
    'fullstack': tres_folhas_cfg('fullstack', 'Omni Stack'),
    'hacker': tres_folhas_cfg('hacker', 'Root Phantom'),
    'bughunter': tres_folhas_cfg('bughunter', 'Tracy'),
    'xeon': tres_folhas_cfg('xeon', 'Xeon'),
    'kotlin': tres_folhas_cfg('kotlin', 'Yumi Lambda', 195),
    'backend': {
        'src_dir': 'arte-fonte/personagens/redesenho',
        'sheets': ['titan-1.png', 'titan-2.png'],
        'abilities_keep': True,  # habilidades antigas continuam
        'holes': True,
        'white_bg': (1,),  # titan-2 veio com fundo branco
        'paletiza': True,
        'no_shake': ('punch', 'kick', 'cpunch', 'ckick', 'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win', 'jump', 'crouch'),
        'poses': TITAN2_POSES,
        'ui_cell': (0, 1, 0, False),  # andando: rosto livre das luvas
    },
    'lzinn': {
        'src_dir': 'arte-fonte/personagens/lzinn',
        # a 1a folha entra duas vezes (si0 = linha de cima com 6 bonecos, si1 = de baixo com 4)
        # si5 = folha extra (bloqueio | soco agachado | chute) com a cabeca original
        # colada por tools/lzinn_headswap.py (a gerada veio com barba)
        'sheets': ['lzinn 1.jpg', 'lzinn 1.jpg', 'lzin 2.jpg', 'lzin 3.jpg', 'lzin 4.jpg', 'lzin 5 rosto-original.png'],
        'row_bands_per': {0: [(0, 417)], 1: [(417, 896)],
                          2: [(0, 186), (186, 370), (370, 533), (533, 701), (701, 896)],
                          3: [(0, 240), (240, 464), (464, 647), (647, 896)],
                          4: [(0, 179), (179, 352), (352, 497), (497, 696), (696, 896)],
                          5: [(0, 325), (325, 575), (575, 896)]},
        'col_bands_per': {0: [(0, 196), (196, 390), (390, 595), (595, 788), (788, 990), (990, 1184)],
                          1: [(0, 277), (277, 587), (587, 898), (898, 1184)]},
        'col_bands': [(i * 296, (i + 1) * 296) for i in range(4)],
        'abilities': 'lzin habilidade 1.jpg',
        'abilities_keep': True,  # atlas: tools/build_lzinn_fx.py
        'holes': True,
        'strict_magenta': True,
        'denoise': True,  # JPEG 1184x896
        'poses': LZINN_POSES,
        'ui_cell': (3, 0, 0, False),
    },
    'winx-exe': {
        'holes': True,  # o fundo entre as pernas ficava preso (triangulo escuro)
        'sheet': 'winx.exe reformulada.jpg',
        'abilities': 'habilidades-dev-veterano.png',
        'abilities_keep': True,
        'poses': WINX_POSES,
        'ui_cell': (0, 0, False),
        **revisao_cfg((4, 5), {0: (0, 0)}),
    },
    'grika': {
        'sheets': ['Grika sprite.jpg', 'grika sprite 2.jpg'],
        'abilities': 'grika-habilidades.jpg',
        'poses': GRIKA_POSES,
        'ui_cell': (0, 0, 0, False),
    },
    'guarda-digital': {
        'sheets': ['Guarda digital.jpg', 'guarda digital 2.jpg'],
        'abilities': 'habilidades da guarda digital.jpg',
        'abilities_keep': True,
        'poses': GUARDA_POSES,
        'ui_cell': (0, 0, 0, False),
        **revisao_cfg((4, 2), {0: (0, 0), 1: 0}),
    },
    'hana': {
        'sheets': ['Hana reformulada.jpg', 'hana rrefortmulada 2.jpg'],
        'abilities': 'hana abilidades.jpg',
        'abilities_keep': True,
        'poses': HANA_POSES,
        'ui_cell': (0, 0, 0, False),
        **revisao_cfg((4, 2), {0: (1, 1), 1: (3, 1)}),
    },
    # CIBER v2 (nov/2026): arte nova do dono. Folha 1 = ataques (chrome lilas,
    # olhos vermelhos), folha 2 = estados (chrome cinza, visor vermelho).
    # O atlas de habilidades e feito por tools/build_ciber_fx.py (animado).
    'cyber-psicopata': {
        'sheets': ['Ciber v2 sprites 1.jpg', 'Ciber v2 sprites 2.jpg'],
        'poses': CIBER_V2_POSES,
        'ui_cell': (1, 0, 0, False),
        'row_bands': [(0, 448), (448, 896)],
        'col_bands': [(0, 296), (296, 592), (592, 888), (888, 1184)],
        'strict_magenta': True,
        'desat': {0: 0.55},
        'abilities_keep': True,
    },
}


def desat_metal(fig, k):
    """Tira k (0..1) da saturacao de tudo que NAO e vermelho/laranja vivo:
    o chrome lilas vira cinza, o olho/punho/clarão vermelho ficam."""
    arr = np.array(fig).astype(float)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)
    red = (r > g + 50) & (r > b + 20) & (sat > 0.28)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    for c in range(3):
        arr[..., c] = np.where(red, arr[..., c], arr[..., c] * (1 - k) + lum * k)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')


SHEET_POST = {}


def sem_sombra(fig):
    """Folha com SOMBRA pintada no chao (elipse grena embaixo do pe, Winx): o jogo
    ja desenha a sombra dele. Tira o grena escuro do terco de baixo, as sobras
    soltas, e recorta a figura (o pe volta a ser o pe, nao a sombra)."""
    a = np.array(fig)
    R, G, B = (a[..., i].astype(int) for i in range(3))
    H = a.shape[0]
    low = np.zeros(R.shape, bool)
    low[int(H * 0.7):] = True
    grena = low & (R > G + 35) & (R > B + 20) & (R < 175) & (G < 85)
    a[..., 3] = np.where(grena, 0, a[..., 3])
    al = a[..., 3] > 8
    lab, n = ndimage.label(al)
    if n > 1:
        sizes = ndimage.sum(al, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= max(40, sizes.max() * 0.02)
        a[..., 3] = np.where(keep[lab], a[..., 3], 0)
    out = Image.fromarray(a, 'RGBA')
    bb = out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return out.crop(bb) if bb else out


def defringe(fig, band=5):
    """Folha pequena ampliada (dez/2026): a borda da figura fica com um halo
    rosado (mistura do contorno escuro com o fundo rosa-choque). Na faixa
    externa, pixel rosado escuro vira contorno escuro; a casca de 1px sai."""
    a = np.array(fig).astype('float32')
    al = a[..., 3] > 8
    inner = ndimage.binary_erosion(al, structure=np.ones((3, 3)), iterations=band)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    pinkish = (G < 95) & (R > G + 40) & (B > G + 15)
    sel = al & ~inner & pinkish
    dark = np.minimum(np.minimum(R, G), B) * 0.6 + 12
    for ch in range(3):
        a[..., ch] = np.where(sel, dark, a[..., ch])
    shell = al & ~ndimage.binary_erosion(al, structure=np.ones((3, 3)), iterations=1)
    a[..., 3] = np.where(shell, a[..., 3] * 0.35, a[..., 3])
    return Image.fromarray(a.astype('uint8'), 'RGBA')


def unwhite(fig, band=3):
    """Folha de fundo BRANCO: tira o halo claro da borda e deixa o brilho
    (rosado/branco, G ~ B) translucido, com 'color to alpha' contra o branco."""
    a = np.array(fig).astype('float32')
    al = a[..., 3] > 8
    inner = ndimage.binary_erosion(al, structure=np.ones((3, 3)), iterations=band)
    rgb = a[..., :3]
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    glow = al & (np.abs(G - B) < 28) & (G > 110) & (R > G + 20)
    halo = al & ~inner & (np.minimum(np.minimum(R, G), B) > 150)
    # buracos de fundo branco presos entre as pernas/bracos
    wh = al & (np.minimum(np.minimum(R, G), B) > 232)
    lab, n = ndimage.label(wh)
    if n:
        sizes = ndimage.sum(wh, lab, range(1, n + 1))
        big = np.zeros(n + 1, bool)
        big[1:] = sizes > 40
        a[..., 3] = np.where(big[lab], 0, a[..., 3])
    sel = glow | halo
    k = np.max((255 - rgb) / 255.0, axis=2)
    k = np.clip(k, 0.0, 1.0)
    safe = np.maximum(k, 1e-3)[..., None]
    col = (rgb - 255 * (1 - safe)) / safe
    a[..., :3] = np.where(sel[..., None], np.clip(col, 0, 255), rgb)
    a[..., 3] = np.where(sel, a[..., 3] * k, a[..., 3])
    return Image.fromarray(a.astype('uint8'), 'RGBA')


def build_sheet(cells, pose_map, no_idle_shake=False, no_shake=(), auto=None):
    sheet = Image.new('RGBA', (1280, 3900), (0, 0, 0, 0))
    # auto: cada folha tem uma pose de referencia em pe; a escala da folha e
    # idle_h / altura dela, e toda figura sai do tamanho que tem na arte
    def proc(si, ci, ri):
        crop, mask, bg = cells[(si, ci, ri)]
        fig = figure_rgba(crop, mask, bg)
        if SHEET_POST.get(si):
            fig = desat_metal(fig, SHEET_POST[si])
        if si in WHITE_SHEETS:
            fig = unwhite(fig)
        if SOMBRA:
            fig = sem_sombra(fig)
        if DEFRINGE:
            fig = defringe(fig, DEFRINGE[0])
        return fig
    ks = {}
    if auto:
        # ref (col, linha) = pose em pe da folha; ref inteiro = mesma escala da folha N
        for si, ref in sorted(auto['refs'].items(), key=lambda kv: isinstance(kv[1], int)):
            ks[si] = ks[ref] if isinstance(ref, int) else auto['idle_h'] / proc(si, *ref).size[1]
    for pose_i, pose in enumerate(POSES_ORDER):
        keys, target_h, foot_y = pose_map[pose]
        for frame in range(4):
            key = keys[frame]
            if len(key) == 3:
                si, ci, ri, flip = 0, key[0], key[1], key[2]
            else:
                si, ci, ri, flip = key
            fig = proc(si, ci, ri)
            th = target_h if target_h else min(fig.size[1] * ks[si], foot_y - 2)
            shake = SHAKE_DEFAULT if len(set(map(tuple, keys))) == 1 and not (no_idle_shake and pose == 'idle') and pose not in no_shake else 0
            place(sheet, fig, th, foot_y, frame, pose_i,
                  dx=shake[frame] if shake else 0, flip=flip)
    return sheet


def fx_only(fig, ab_fx):
    """Remove o personagem da celula e mantem so o EFEITO (pixel vivo na faixa de
    matiz do ab_fx). Se a extracao ficar pequena demais, devolve a figura original
    (celula ja era so efeito)."""
    h0, h1 = ab_fx.get('hue', [100, 170])
    sat = ab_fx.get('sat', 0.55)
    val = ab_fx.get('val', 0.75)
    min_comp = ab_fx.get('min_comp', 150)
    min_total = ab_fx.get('min_total', 400)
    arr = np.array(fig).astype('float32')
    a = arr[:, :, 3] > 8
    r, g, b = arr[:, :, 0] / 255, arr[:, :, 1] / 255, arr[:, :, 2] / 255
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    denom = np.maximum(mx - mn, 1e-6)
    hr = np.where(mx == r, ((g - b) / denom) % 6, np.where(mx == g, (b - r) / denom + 2, (r - g) / denom + 4))
    hdeg = hr * 60
    keep = a & (hdeg >= h0) & (hdeg <= h1) & (s > sat) & (mx > val)
    lab, n = ndimage.label(keep)
    if n:
        sizes = ndimage.sum(keep, lab, range(1, n + 1))
        k = np.zeros(n + 1, bool); k[1:] = sizes >= min_comp
        keep = k[lab]
    if keep.sum() < min_total:
        return fig
    out = np.zeros_like(arr)
    out[:, :, :3] = arr[:, :, :3]
    out[:, :, 3] = np.where(keep, arr[:, :, 3], 0)
    return Image.fromarray(out.astype('uint8'), 'RGBA')


def tint(fig, shift):
    """Desloca o matiz em `shift` graus preservando alpha (icones temáticos)."""
    if not shift:
        return fig
    hsv = fig.convert('HSV')
    h, sv, v = hsv.split()
    h = h.point(lambda x: (x + int(round(shift / 360 * 255))) % 255)
    out = Image.merge('HSV', (h, sv, v)).convert('RGB')
    out.putalpha(fig.split()[3])
    return out


def build_abilities(paths, row_bands=None, col_bands=None, ab_map=None, ab_fx=None, ab_tint=None):
    # aceita 1 caminho ou uma lista de folhas de habilidades (icones concatenados)
    if isinstance(paths, (str,)) or hasattr(paths, 'read_text'):
        paths = [paths]
    items = []
    for p in paths:
        cells = load_sheet(p, min_sz=80, row_bands=row_bands, col_bands=col_bands, flood=False)
        items.extend(sorted(cells.items(), key=lambda kv: (kv[0][1], kv[0][0])))
    atlas = Image.new('RGBA', (512, 640), (0, 0, 0, 0))
    if ab_map:
        # mapeamento custom: {linha do atlas: indice do item fonte} — o ícone
        # vai na coluna 1 (a que a UI lê) e é duplicado nas colunas 0/2/3
        # para virar frames de animação no combate.
        for row, idx in ab_map.items():
            if idx >= len(items):
                continue
            _, (crop, mask, bg) = items[idx]
            fig = figure_rgba(crop, mask, bg)
            if ab_fx:
                fig = fx_only(fig, ab_fx)  # tira o personagem: so o efeito vira icone
            if ab_tint and ab_tint.get(row):
                fig = tint(fig, ab_tint[row])
            bbox = fig.split()[3].getbbox()
            if bbox:
                bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
                if bh > 0 and bh / max(bw, 1) > 1.8:
                    print(f'  AVISO: celula ab row{row} idx{idx} parece PERSONAGEM inteiro (aspect {bh/max(bw,1):.2f})')
                fig = fig.crop(bbox)
            fig = fig.resize((128, 128), Image.LANCZOS)
            for c in range(4):
                atlas.paste(fig, (c * 128, row * 128))
        return atlas
    for k, (_, (crop, mask, bg)) in enumerate(items[:20]):
        fig = figure_rgba(crop, mask, bg)
        bbox = fig.split()[3].getbbox()
        if bbox:
            fig = fig.crop(bbox)
        fig = fig.resize((128, 128), Image.LANCZOS)
        atlas.paste(fig, ((k % 4) * 128, (k // 4) * 128))
    return atlas


def fit_box(img, bw, bh):
    """Cabe na caixa; figura pequena (folha 4x5 da Winx) tambem AMPLIA, ate 2x,
    pra o retrato do especial e o rosto do HUD nao sairem miudos."""
    w, h = img.size
    k = min(bw / w, bh / h, 2.0)
    return img.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)


def build_ui(cells, ui_cell):
    key = tuple(ui_cell[:3]) if len(ui_cell) >= 3 else (0, ui_cell[0], ui_cell[1])
    crop, mask, bg = cells[key]
    fig = figure_rgba(crop, mask, bg)
    if SHEET_POST.get(key[0]):
        fig = desat_metal(fig, SHEET_POST[key[0]])
    if SOMBRA:
        fig = sem_sombra(fig)
    if DEFRINGE:
        fig = defringe(fig, DEFRINGE[0])
    if len(ui_cell) >= 4 and ui_cell[3]:
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
    port = Image.new('RGBA', (320, 360), (0, 0, 0, 0))
    f = fit_box(fig, 300, 340)
    port.paste(f, ((320 - f.size[0]) // 2, 360 - f.size[1]))
    w, h = fig.size
    head = fig.crop((0, 0, w, int(h * 0.42)))
    bbox = head.split()[3].getbbox()
    if bbox:
        head = head.crop(bbox)
    face = Image.new('RGBA', (168, 168), (0, 0, 0, 0))
    head = fit_box(head, 160, 160)
    face.paste(head, ((168 - head.size[0]) // 2, (168 - head.size[1]) // 2))
    return face, port


def kill_magenta(path):
    im = Image.open(path).convert('RGBA'); a = np.array(im)
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (r > 140) & (b > 140) & (g < 90) & (abs(r - b) < 70)
    a[m, 3] = 0
    Image.fromarray(a).save(path)


def paletiza(path):
    """Por ultimo (depois do kill_magenta, que regrava em RGBA): nada abaixo da linha do chao
    (resto de alfa do unsharp afundava o pe) e 256 cores como o resto do elenco (folha ~3x
    menor; o recolor das skins conta com folha indexada)."""
    arr = np.array(Image.open(path).convert('RGBA'))
    for r in range(arr.shape[0] // CH):
        arr[r * CH + BASE + 1:(r + 1) * CH, :, 3] = 0
    Image.fromarray(arr, 'RGBA').save(path)
    if shutil.which('pngquant'):
        subprocess.run(['pngquant', '256', '--skip-if-larger', '--force', '--ext', '.png', '--speed', '1',
                        str(path)], check=False)
    im = Image.open(path)
    if im.mode == 'P' and isinstance(im.info.get('transparency'), bytes):
        # o pontilhado do pngquant deixa alfa 1-3 no que era transparente (e abaixo do chao)
        trns = bytearray(im.info['transparency'])
        trns = bytearray(0 if t <= 3 else t for t in trns)
        idx = np.array(im)
        zero = trns.index(0) if 0 in trns else None
        if zero is not None:
            for r in range(idx.shape[0] // CH):
                idx[r * CH + BASE + 1:(r + 1) * CH, :] = zero
            out = Image.fromarray(idx, 'P')
            out.putpalette(im.getpalette())
            out.save(path, transparency=bytes(trns), optimize=True)


def main():
    ids = sys.argv[1:] or list(FIGHTERS)
    for fid in ids:
        cfg = FIGHTERS[fid]
        sheets = cfg.get('sheets') or [cfg['sheet']]
        cells = {}
        load_sheet._dark_bg = cfg.get('dark_bg', False)
        load_sheet._strict_mag = cfg.get('strict_magenta', False)
        load_sheet._holes = cfg.get('holes', False)
        load_sheet._hotpink = cfg.get('hotpink', False)
        load_sheet._grid_cc = cfg.get('grid_cc')
        load_sheet._no_magfix = cfg.get('no_magfix', False)
        load_sheet._magfix_red = cfg.get('magfix_red', False)
        SHEET_POST.clear()
        SHEET_POST.update(cfg.get('desat', {}))
        DEFRINGE.clear()
        if cfg.get('defringe'):
            DEFRINGE.append(cfg['defringe'])
        SOMBRA.clear()
        if cfg.get('sem_sombra'):
            SOMBRA.append(True)
        WHITE_SHEETS.clear()
        WHITE_SHEETS.update(cfg.get('white_bg', ()))
        for si, sh in enumerate(sheets):
            cb = (cfg.get('col_bands_per') or {}).get(si, cfg.get('col_bands'))
            rb = (cfg.get('row_bands_per') or {}).get(si, cfg.get('row_bands'))
            sc = load_sheet((ROOT / cfg['src_dir'] if cfg.get('src_dir') else SRC) / sh, row_bands=rb, col_bands=cb, denoise=cfg.get('denoise', False))
            for k, v in sc.items():
                cells[(si, k[0], k[1])] = v
        print(fid, '->', len(cells), 'figuras')
        sheet = build_sheet(cells, cfg['poses'], cfg.get('no_idle_shake', False), cfg.get('no_shake', ()), cfg.get('auto_scale'))
        sheet.save(ROOT / f'assets/sprites/{fid}.png')
        if not cfg.get('abilities_keep'):
            ab = cfg['abilities']
            ab_paths = [SRC / p for p in ab] if isinstance(ab, list) else [SRC / ab]
            atlas = build_abilities(ab_paths, row_bands=cfg.get('ab_rows'), col_bands=cfg.get('ab_cols'), ab_map=cfg.get('ab_map'), ab_fx=cfg.get('ab_fx'), ab_tint=cfg.get('ab_tint'))
            atlas.save(ROOT / f'assets/abilities/{fid}.png')
        face, port = build_ui(cells, cfg['ui_cell'])
        face.save(ROOT / f'assets/ui/face-{fid}.png')
        port.save(ROOT / f'assets/ui/portrait-{fid}.png')
        if cfg.get('denoise') or cfg.get('kill_magenta'):  # folha JPEG: borda magenta que sobrou depois do filtro
            for pth in (ROOT / f'assets/sprites/{fid}.png', ROOT / f'assets/ui/face-{fid}.png', ROOT / f'assets/ui/portrait-{fid}.png'):
                kill_magenta(pth)
        if cfg.get('paletiza'):
            paletiza(ROOT / f'assets/sprites/{fid}.png')
        print('ok', fid)


if __name__ == '__main__':
    main()
