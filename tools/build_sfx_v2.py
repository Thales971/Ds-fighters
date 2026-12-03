#!/usr/bin/env python3
"""Efeitos sonoros v2 (golpes, bichos, veneno, lava, sombra, gemidos).

Fontes CC0 (dominio publico, sem credito obrigatorio):
  - Oculus Audio Pack (Meta-open-sound): https://github.com/facebookincubator/Meta-open-sound
  - SFX Kit (wyzowl): https://github.com/wyzowl/sfx-kit
  + miado sintetizado aqui mesmo (nao achamos um miado CC0).

  git clone --depth 1 https://github.com/facebookincubator/Meta-open-sound
  git clone --depth 1 https://github.com/wyzowl/sfx-kit
  DSF_SFX_FONTES=<pasta com os dois> python3 tools/build_sfx_v2.py

Saida: assets/audio/sfx/<nome>.mp3 (mono). Cada grupo tem um volume-alvo
proprio para tudo soar junto com a musica e o narrador sem brigar.
"""
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
FONTES = Path(os.environ.get('DSF_SFX_FONTES', Path.home() / '.cache/dsf-sfx'))
OCU = FONTES / 'Meta-open-sound/corpora/oculus-audio-pack/ogg'
KIT = FONTES / 'sfx-kit/sounds'
OUT = ROOT / 'assets/audio/sfx'
SR = 44100


def ler(caminho, ini=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ini), '-i', str(caminho)]
    if dur:
        cmd += ['-t', str(dur)]
    raw = subprocess.run(cmd + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def kit(nome):
    achados = list(KIT.rglob(nome + '.wav'))
    if not achados:
        raise FileNotFoundError(nome)
    return achados[0]


def ff(y, filtro):
    with tempfile.TemporaryDirectory() as t:
        a, b = Path(t) / 'a.wav', Path(t) / 'b.wav'
        sf.write(a, y, SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(a), '-af', filtro, '-ar', str(SR), '-ac', '1', str(b)], check=True)
        z, _ = sf.read(b, dtype='float32')
    return z


def tom(y, semitons):
    return ff(y, f'rubberband=pitch={2 ** (semitons / 12):.5f}')


def mix(*camadas):
    n = max(len(c) for c, _ in camadas)
    out = np.zeros(n, np.float32)
    for c, g in camadas:
        out[:len(c)] += c * g
    return out


def apara(y, lim_db=-48):
    """corta silencio do comeco e do fim"""
    lim = 10 ** (lim_db / 20)
    idx = np.where(np.abs(y) > lim)[0]
    return y[idx[0]:idx[-1] + 1] if len(idx) else y


def fades(y, ent=0.003, sai=0.04):
    a, b = int(SR * ent), int(SR * sai)
    y = y.copy()
    if a and len(y) > a:
        y[:a] *= np.linspace(0, 1, a)
    if b and len(y) > b:
        y[-b:] *= np.linspace(1, 0, b)
    return y


def nivel(y, alvo_db):
    """normaliza pela energia (RMS dos trechos audiveis) e segura o pico"""
    viva = y[np.abs(y) > 0.01]
    rms = float(np.sqrt(np.mean(viva ** 2))) if len(viva) else 0.05
    y = y * (10 ** (alvo_db / 20) / max(rms, 1e-5))
    pico = float(np.max(np.abs(y))) or 1
    return y * (0.95 / pico) if pico > 0.95 else y


def laco(y, cruz=1.5):
    """loop sem emenda: o fim entra no comeco com crossfade"""
    n = int(SR * cruz)
    corpo, rabo = y[:-n].copy(), y[-n:]
    corpo[:n] = corpo[:n] * np.linspace(0, 1, n) + rabo * np.linspace(1, 0, n)
    return corpo


def grava(nome, y, kbps=96):
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        w = Path(t) / 'x.wav'
        sf.write(w, y.astype(np.float32), SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', str(OUT / f'{nome}.mp3')], check=True)
    print('ok', nome, f'{len(y) / SR:.2f}s', flush=True)


def miado(f0s, dur, seed):
    """miau por sintese de formantes: tom sobe e desce, vogal i -> a -> u"""
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    f0 = np.interp(t, [0, 0.25, 0.55, 1], f0s)
    f0 *= 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t * dur)
    fase = np.cumsum(2 * np.pi * f0 / SR)
    fonte = sum(np.sin(k * fase) / k ** 1.1 for k in range(1, 24))
    fonte += rng.normal(0, 0.06, n)
    env = np.interp(t, [0, 0.08, 0.7, 1], [0, 1, 0.8, 0])
    out = np.zeros(n)
    bloco = 512
    vog = {'i': (380, 2600, 3300), 'a': (950, 1650, 2900), 'u': (450, 1000, 2600)}
    for s in range(0, n, bloco):
        p = s / n
        if p < 0.3:
            a, b, m = vog['i'], vog['a'], p / 0.3
        else:
            a, b, m = vog['a'], vog['u'], (p - 0.3) / 0.7
        fs = [a[i] * (1 - m) + b[i] * m for i in range(3)]
        seg = fonte[s:s + bloco]
        acc = np.zeros_like(seg)
        for f, bw, g in zip(fs, (90, 120, 180), (1.0, 0.7, 0.35)):
            r = np.exp(-np.pi * bw / SR)
            c1, c2 = 2 * r * np.cos(2 * np.pi * f / SR), -r * r
            y1 = y2 = 0.0
            o = np.empty_like(seg)
            for i, x in enumerate(seg):
                y0 = x + c1 * y1 + c2 * y2
                o[i] = y0
                y2, y1 = y1, y0
            acc += o * g * (1 - r)
        out[s:s + bloco] = acc
    out *= env
    return ff(out.astype(np.float32), 'highpass=f=250,aecho=0.8:0.25:30:0.1')


def coracao():
    """batimento (60 bpm, 1 s exato = loop sem emenda): tum (forte) + tum (fraco)"""
    n = SR
    y = np.zeros(n, np.float32)
    rng = np.random.default_rng(7)
    def tum(ini, f0, amp, dur=0.16):
        k = int(SR * dur); t = np.arange(k) / SR
        f = f0 * (1 + 0.6 * np.exp(-t * 40))  # leve queda de tom, como pele de tambor
        corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
        ruido = rng.normal(0, 1, k) * np.exp(-t * 90) * 0.25
        a = int(SR * ini); y[a:a + k] += (corpo + ruido).astype(np.float32) * amp
    tum(0.02, 52, 1.0)
    tum(0.30, 62, 0.62)
    return ff(y, 'lowpass=f=420,bass=g=4:f=60')


def tensao():
    """cama de tensao, 8 s em loop sem emenda (tudo periodico em 8 s), sem nota musical:
       pulso grave a cada 1 s, tique de relogio a cada 0,5 s e ruido que sobe e desce"""
    n = SR * 8
    t = np.arange(n) / SR
    rng = np.random.default_rng(11)
    y = np.zeros(n, np.float32)
    k = int(SR * 0.22); tk = np.arange(k) / SR
    pulso = (np.sin(2 * np.pi * 42 * tk) * np.exp(-tk * 18)).astype(np.float32)
    for i in range(8):
        a = int(SR * i); y[a:a + k] += pulso * (1.0 if i % 2 == 0 else 0.7)
    kt = int(SR * 0.012); tique = rng.normal(0, 1, kt).astype(np.float32) * np.exp(-np.arange(kt) / SR * 600).astype(np.float32)
    for i in range(16):
        a = int(SR * (i * 0.5 + 0.25)); y[a:a + kt] += tique * 0.18
    ruido = rng.normal(0, 1, n).astype(np.float32)
    ruido = ff(ruido, 'bandpass=f=520:w=1.2:t=q')
    ruido = ruido[:n] if len(ruido) >= n else np.pad(ruido, (0, n - len(ruido)))
    envelope = (0.5 - 0.5 * np.cos(2 * np.pi * t / 8)).astype(np.float32)  # sobe e desce em 8 s
    y += ruido * envelope * 0.35
    return ff(y, 'highpass=f=30')


def main():
    o = lambda n: OCU / f'{n}.ogg'
    # ---- golpes: o impacto (acerto) e o assobio (golpe no ar) agora sao sons diferentes
    corpo = lambda: ler(kit('impact-light-firm'))[:int(SR * 0.25)]
    for i, src in enumerate(['FGHTImpt_PunchRegular_OS_02', 'FGHTImpt_PunchRegular_OS_03', 'FGHTImpt_PunchRegular_OS_05']):
        y = apara(ler(o(src)))[:int(SR * 0.42)]
        grava('punch' + ('' if i == 0 else f'_{i + 1}'), fades(nivel(mix((y, 1.0), (corpo(), 0.25)), -14)))
    for i, src in enumerate(['FGHTImpt_Kick_OS_01', 'FGHTImpt_Kick_OS_03', 'FGHTImpt_Kick_OS_05']):
        y = apara(ler(o(src)))[:int(SR * 0.5)]
        grava('kick' + ('' if i == 0 else f'_{i + 1}'), fades(nivel(y, -13)))
    y = apara(ler(o('FGHTImpt_PunchHardest_OS_01')))[:int(SR * 0.7)]
    grava('heavy', fades(nivel(mix((y, 1.0), (apara(ler(kit('cinematic-slam-big')))[:int(SR * 0.7)], 0.35)), -12), sai=0.12))
    y = apara(ler(o('FGHTImpt_PunchHarder_OS_01')))[:int(SR * 0.7)]
    grava('heavy_2', fades(nivel(mix((y, 1.0), (apara(ler(kit('impact-heavy-hard')))[:int(SR * 0.6)], 0.4)), -12), sai=0.12))
    for i, src in enumerate(['WHSH_WhooshSmall_OS_01', 'WHSH_WhooshSmall_OS_03', 'WHSH_WhooshMedium_OS_02']):
        grava('swing' + ('' if i == 0 else f'_{i + 1}'), fades(nivel(apara(ler(o(src))), -20), sai=0.03))
    grava('land', fades(nivel(apara(ler(o('FEETHmn_ShoeConcreteLand_OS_01'))), -20)))
    # ---- veneno e lava
    bolhas = ler(o('WATRBubl_WaterBubbles_LOOP_01'), 3.0, 8.0)
    grava('toxic', fades(nivel(mix((apara(ler(o('GORESqsh_BloodSquishSlimy_OS_01')))[:int(SR * 0.7)], 1.0), (tom(bolhas[:int(SR * 0.9)], 3), 0.6)), -18), sai=0.2))
    magma = tom(bolhas, -11)
    ronco = ler(kit('bass-rumble-short'))
    grava('lava', fades(nivel(mix((magma[:int(SR * 1.6)], 1.0), (ronco[:int(SR * 1.6)], 0.8)), -15), sai=0.4))
    lava_loop = ff(np.concatenate([magma, magma]), 'lowpass=f=1800,bass=g=4:f=80')
    grava('amb_lava', nivel(laco(lava_loop[:int(SR * 14)]), -24), kbps=64)
    # ---- bichos
    grava('dog_bark', fades(nivel(apara(ler(o('ANMLDog_DogBark_OS_01'))), -16)))
    grava('dog_bark_2', fades(nivel(apara(ler(o('ANMLDog_DogBark_OS_02'))), -16)))
    grava('cat_meow', fades(nivel(miado([520, 760, 700, 430], 0.62, 1), -19), sai=0.08))
    grava('cat_meow_2', fades(nivel(miado([600, 820, 640, 480], 0.48, 2), -19), sai=0.08))
    for i, (src, ini) in enumerate([('AMBForst_ForestBirds_OS_01', 0.2), ('AMBForst_ForestBirds_OS_02', 1.0), ('AMBForst_ForestBirds_OS_03', 0.0)]):
        y = ff(ler(o(src), ini, 2.6), 'highpass=f=1200')
        grava('bird_chirp' + ('' if i == 0 else f'_{i + 1}'), fades(nivel(apara(y, -42), -26), ent=0.05, sai=0.4))
    grava('wings', fades(nivel(ff(ler(o('CLOTHFlp_FlagFlapping_LOOP_01'), 2.0, 0.9), 'atempo=1.6,highpass=f=300'), -24), ent=0.02, sai=0.15))
    passaros = ff(ler(o('AMBForst_Forest_LOOP_01'), 5.0, 22.0), 'highpass=f=500')
    grava('amb_birds', nivel(laco(passaros), -30), kbps=64)
    # ---- luta contra a sombra
    grava('evil_laugh', fades(nivel(apara(ler(o('VOXLaff_EvilLaugh_OS_02'))), -18), sai=0.3))
    grava('shadow_whisper', nivel(laco(ler(o('VOXWhsp_WhispersCreepyReverb_OS_01'))), -30), kbps=64)
    grava('shadow_drone', nivel(laco(ler(o('DSGNDron_DroneCreepy_OS_02'), 4.0, 24.0)), -30), kbps=64)
    # ---- gemidos de dor (golpe forte / nocaute): 2 vozes masculinas e 2 femininas
    for sexo, fontes in (('m', ['VOXMale_Male01Hurt_OS_01', 'VOXMale_Male02Hurt_OS_02', 'VOXMale_Male01Hurt_OS_03', 'VOXMale_Male02Hurt_OS_03']),
                         ('f', ['VOXFem_Female01Hurt_OS_01', 'VOXFem_Female02Hurt_OS_01', 'VOXFem_Female01Hurt_OS_03', 'VOXFem_Female02Hurt_OS_02'])):
        for i, src in enumerate(fontes):
            grava(f'hurt_{sexo}{i + 1}', fades(nivel(apara(ler(o(src))), -19), sai=0.08))
    # ---- trilha dinamica (js/engine/trilha.js): camadas por cima da musica
    grava('heartbeat', nivel(coracao(), -16), kbps=64)
    grava('tension_loop', nivel(tensao(), -24), kbps=64)
    grava('ko_m', fades(nivel(apara(ler(o('VOXMale_Male01Death_OS_01'))), -18), sai=0.2))
    grava('ko_f', fades(nivel(apara(ler(o('VOXFem_Female01Death_OS_01'))), -18), sai=0.2))


if __name__ == '__main__':
    import sys
    if '--trilha' in sys.argv:
        grava('heartbeat', nivel(coracao(), -16), kbps=64)
        grava('tension_loop', nivel(tensao(), -24), kbps=64)
    else:
        main()
