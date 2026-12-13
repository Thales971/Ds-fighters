"""TOMBA O TREVOSO (dez/2026): monta as folhas do jogo a partir da arte do dono
em arte-fonte/tomba-trevoso/ (ver FICHA.md).

  assets/sprites/tomba.png          as 15 poses do motor
  assets/fx/tomba-esp.png           poses de especial (celula 320x320, pe em y=306):
                                    l0 corrente, l1 olhar, l2 teleporte, l3 bafo
  assets/sprites/tomba-caveira.png  forma caveira flamejante (15 poses), depois da ult
  assets/abilities/tomba.png        9 linhas de 128px: os 5 efeitos + os 4 do extra
  assets/fx/tomba-moto.png          moto (celula 400x400): l0 Rastro da Moto, l1 Noite do Trevoso
  assets/ui/face-tomba.png, portrait-tomba.png

A arte veio maior que o elenco (parado ~218px, andando encostando no topo da
celula): tudo sai na escala K, com o pe na linha do chao (y=246) e o pulo na
linha do ar (y=220). O agachado da folha e uma guarda de joelho dobrado quase
em pe: o agachado usa o soco agachado sem golpe (quadros 0 e 3), que e baixo.
"""
import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'arte-fonte/tomba-trevoso'
CW, CH, BASE, AIR = 320, 260, 246, 220
K = 0.87  # escala da arte do Tomba no jogo
POSES = ['idle', 'walk', 'jump', 'crouch', 'punch', 'kick', 'cpunch', 'ckick',
         'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win']
AIR_POSES = {'jump', 'jpunch', 'jkick'}
# pose -> lista de (linha da folha de origem, coluna) por quadro
SRC_FRAMES = {
    'crouch': [('cpunch', 0), ('cpunch', 3), ('cpunch', 0), ('cpunch', 3)],
    # KO: o quadro 0 e o do ar (motor: no ar = quadro 0, no chao = ultimo)
    'ko': [('ko', 2), ('ko', 0), ('ko', 1), ('ko', 3)],
}
ESPECIAIS = ['corrente', 'olhar', 'teleporte', 'bafo']  # linhas do tomba-esp.png


def figura(cell):
    a = np.array(cell)
    ys = np.where((a[..., 3] > 8).any(axis=1))[0]
    xs = np.where((a[..., 3] > 8).any(axis=0))[0]
    if not len(ys):
        return None, None
    fig = cell.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    # centro do pe/corpo na celula original (mantem o boneco no mesmo lugar)
    cx = (xs.min() + xs.max() + 1) / 2 - CW / 2
    return fig, cx


def pinta(sheet, cell, row, col, foot, k=K):
    fig, cx = figura(cell)
    if fig is None:
        return
    w, h = fig.size
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    fig = fig.resize((nw, nh), Image.LANCZOS)
    x0 = int(round(CW / 2 + cx * k - nw / 2))
    x0 = max(0, min(CW - nw, x0))
    y0 = foot - nh + 1
    out = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    out.alpha_composite(fig, (x0, max(0, y0)) if y0 >= 0 else (x0, 0))
    sheet.alpha_composite(out, (col * CW, row * CH))


def celula(img, row, col, cw=CW, ch=CH):
    return img.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))


def folha_poses(src_img):
    sheet = Image.new('RGBA', (CW * 4, CH * len(POSES)), (0, 0, 0, 0))
    for r, pose in enumerate(POSES):
        frames = SRC_FRAMES.get(pose, [(pose, c) for c in range(4)])
        for c, (sp, sc) in enumerate(frames):
            foot = AIR if pose in AIR_POSES else BASE
            pinta(sheet, celula(src_img, POSES.index(sp), sc), r, c, foot)
    return sheet


def especiais():
    """A folha do motor e sempre 15 linhas (o layout global se ajusta pela
    altura da folha), entao as poses de especial vao num atlas a parte, desenhado
    por cima no lugar do boneco (fighter.poseArt): celula quadrada 320x320, a
    pose de 320x260 encostada embaixo (pe em y=306)."""
    esp = Image.open(SRC / 'sprites/tomba-especiais.png').convert('RGBA')
    tmp = Image.new('RGBA', (CW * 4, CH * len(ESPECIAIS)), (0, 0, 0, 0))
    for r in range(len(ESPECIAIS)):
        for c in range(4):
            pinta(tmp, celula(esp, r, c), r, c, BASE)
    out = Image.new('RGBA', (CW * 4, CW * len(ESPECIAIS)), (0, 0, 0, 0))
    for r in range(len(ESPECIAIS)):
        out.alpha_composite(tmp.crop((0, r * CH, CW * 4, (r + 1) * CH)), (0, r * CW + (CW - CH)))
    dst = ROOT / 'assets/fx/tomba-esp.png'
    out.save(dst)
    if shutil.which('pngquant'):
        subprocess.run(['pngquant', '256', '--skip-if-larger', '--force', '--ext', '.png', '--speed', '1', str(dst)], check=False)


def paletiza(path):
    arr = np.array(Image.open(path).convert('RGBA'))
    for r in range(arr.shape[0] // CH):
        arr[r * CH + BASE + 1:(r + 1) * CH, :, 3] = 0
    Image.fromarray(arr, 'RGBA').save(path)
    if shutil.which('pngquant'):
        subprocess.run(['pngquant', '256', '--skip-if-larger', '--force', '--ext', '.png', '--speed', '1', str(path)], check=False)
    im = Image.open(path)
    if im.mode == 'P' and isinstance(im.info.get('transparency'), bytes):
        trns = bytearray(0 if t <= 3 else t for t in im.info['transparency'])
        if 0 in trns:
            idx = np.array(im)
            z = trns.index(0)
            for r in range(idx.shape[0] // CH):
                idx[r * CH + BASE + 1:(r + 1) * CH, :] = z
            out = Image.fromarray(idx, 'P')
            out.putpalette(im.getpalette())
            out.save(path, transparency=bytes(trns), optimize=True)


def moto():
    """Celulas 400x260 da arte viram 400x400 (o motor so tem celula quadrada):
    o pe/roda fica embaixo, na mesma altura relativa (y=246 de 260)."""
    src = Image.open(SRC / 'sprites/tomba-moto.png').convert('RGBA')
    S = 400
    out = Image.new('RGBA', (S * 4, S * 2), (0, 0, 0, 0))
    for r in range(2):
        for c in range(4):
            cell = src.crop((c * 400, r * 260, (c + 1) * 400, (r + 1) * 260))
            out.alpha_composite(cell, (c * S, r * S + (S - 260)))
    dst = ROOT / 'assets/fx/tomba-moto.png'
    out.save(dst)
    if shutil.which('pngquant'):
        subprocess.run(['pngquant', '256', '--skip-if-larger', '--force', '--ext', '.png', '--speed', '1', str(dst)], check=False)


def efeitos():
    a = Image.open(SRC / 'efeitos-jogo/tomba.png').convert('RGBA')
    b = Image.open(SRC / 'efeitos-jogo/tomba-extra.png').convert('RGBA')
    out = Image.new('RGBA', (512, 128 * 9), (0, 0, 0, 0))
    out.alpha_composite(a, (0, 0))
    out.alpha_composite(b, (0, 640))
    out.save(ROOT / 'assets/abilities/tomba.png')


def fit_box(img, bw, bh):
    w, h = img.size
    k = min(bw / w, bh / h, 2.0)
    return img.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)


def ui(src_img):
    fig, _ = figura(celula(src_img, 0, 0))
    port = Image.new('RGBA', (320, 360), (0, 0, 0, 0))
    f = fit_box(fig, 300, 340)
    port.paste(f, ((320 - f.size[0]) // 2, 360 - f.size[1]), f)
    port.save(ROOT / 'assets/ui/portrait-tomba.png')
    w, h = fig.size
    head = fig.crop((0, 0, w, int(h * 0.42)))
    bb = head.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb:
        head = head.crop(bb)
    head = fit_box(head, 160, 160)
    face = Image.new('RGBA', (168, 168), (0, 0, 0, 0))
    face.paste(head, ((168 - head.size[0]) // 2, (168 - head.size[1]) // 2), head)
    face.save(ROOT / 'assets/ui/face-tomba.png')


def main():
    base = Image.open(SRC / 'sprites/tomba.png').convert('RGBA')
    cav = Image.open(SRC / 'sprites/tomba-caveira.png').convert('RGBA')
    sheet = folha_poses(base)
    sheet.save(ROOT / 'assets/sprites/tomba.png')
    paletiza(ROOT / 'assets/sprites/tomba.png')
    folha_poses(cav).save(ROOT / 'assets/sprites/tomba-caveira.png')
    paletiza(ROOT / 'assets/sprites/tomba-caveira.png')
    especiais()
    efeitos()
    moto()
    ui(base)
    print('ok tomba')


if __name__ == '__main__':
    main()
