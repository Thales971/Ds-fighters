#!/usr/bin/env python3
"""Vozes v2: uma voz propria por lutador (gratis, roda offline).

Motores (open source, sem conta e sem custo por fala):
  - Kokoro 82M (Apache-2.0): vozes pt-BR (pf_dora, pm_alex, pm_santa) e
    MISTURAS delas com outros timbres -> cada personagem ganha um timbre novo
    sem perder a pronuncia em portugues (fonemas pt-br).
  - Piper (MIT): vozes pt_BR faber, cadu e jeff.
  + efeitos por personagem (robo, radio, mascara de gas, gigante, eco...)
    feitos com ffmpeg/numpy; o modo sombrio aplica o efeito maligno em tempo
    real no navegador (js/engine/audio.js).

Modelos (baixar uma vez, ~500 MB) numa pasta e apontar DSF_VOZ_MODELOS:
  kokoro-v1.0.onnx e voices-v1.0.bin:
    https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  vits-piper-pt_BR-{faber,cadu,jeff}-medium (tar.bz2):
    https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
  pip install kokoro-onnx piper-tts soundfile numpy

Uso:
  python3 tools/build_voices_v2.py                # gera tudo
  python3 tools/build_voices_v2.py emilio du      # so esses lutadores
  python3 tools/build_voices_v2.py --so-narrador

Textos: tools/voice_lines.json ("text" = legenda, "fala" = como pronunciar).
Saida: assets/audio/voice/** (mp3 mono), manifest.json e js/data/voice-book.js.
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
MODELOS = Path(os.environ.get('DSF_VOZ_MODELOS', Path.home() / '.cache/dsf-vozes'))
VOICE_DIR = ROOT / 'assets/audio/voice'
SR = 24000

# ------------------------------------------------------------------ elenco
# voz: 'k:base+outra@peso' (Kokoro, mistura) | 'k:base' | 'p:faber' (Piper)
# vel: velocidade | tom: semitons (formante preservado) | fx: efeitos em cadeia
NARRADOR = {'voz': 'k:pm_alex+am_onyx@0.7', 'vel': 0.92, 'tom': -1.5, 'fx': ['locutor']}
CAST = {
    'du':                {'voz': 'k:pm_alex+im_nicola@0.7', 'vel': 0.9, 'tom': -1, 'fx': ['rouco', 'calor']},
    'iales':             {'voz': 'k:pm_alex+hm_omega@0.6', 'vel': 0.92, 'tom': -2, 'fx': ['enxame']},
    'felipinho':         {'voz': 'k:pm_alex+zm_yunxi@0.5', 'vel': 1.1, 'tom': 1, 'fx': ['agua']},
    'stack':             {'voz': 'p:cadu', 'vel': 1.0, 'tom': 0, 'fx': ['lata']},
    'gitmaster':         {'voz': 'k:pm_alex+bm_lewis@0.5', 'vel': 0.95, 'tom': -1, 'fx': ['sussurro']},
    'bughunter':         {'voz': 'k:pf_dora+hf_beta@0.6', 'vel': 1.02, 'tom': 0, 'fx': []},
    'frontend':          {'voz': 'k:pf_dora+af_bella@0.7', 'vel': 1.08, 'tom': 1, 'fx': ['brilho']},
    'backend':           {'voz': 'k:pm_alex+am_onyx@0.7', 'vel': 0.88, 'tom': -3, 'fx': ['gigante']},
    'devops':            {'voz': 'k:pm_santa', 'vel': 1.05, 'tom': 0, 'fx': []},
    'qa':                {'voz': 'k:pf_dora', 'vel': 1.0, 'tom': 0, 'fx': []},
    'scrum':             {'voz': 'k:pm_alex+am_liam@0.5', 'vel': 1.1, 'tom': 0.5, 'fx': []},
    'fullstack':         {'voz': 'k:pm_alex+am_eric@0.6', 'vel': 1.0, 'tom': 0, 'fx': []},
    'kotlin':            {'voz': 'k:pf_dora+jf_alpha@0.6', 'vel': 1.14, 'tom': 1, 'fx': []},
    'hacker':            {'voz': 'k:pm_alex+bm_daniel@0.6', 'vel': 0.95, 'tom': -1, 'fx': ['fantasma']},
    'java':              {'voz': 'k:pm_santa+bm_george@0.5', 'vel': 0.95, 'tom': -0.5, 'fx': ['rouco']},
    'merc':              {'voz': 'k:pm_alex+am_fenrir@0.6', 'vel': 1.0, 'tom': -1, 'fx': ['implante']},
    'bhm':               {'voz': 'k:pm_alex+em_alex@0.7', 'vel': 1.0, 'tom': -0.5, 'fx': ['eletrico']},
    'gemini':            {'voz': 'k:pf_dora+af_nicole@0.4', 'vel': 0.98, 'tom': -2, 'fx': ['gemeo']},
    'meta':              {'voz': 'k:pf_dora+af_heart@0.6', 'vel': 1.06, 'tom': 1.5, 'fx': ['brilho']},
    'mis':               {'voz': 'k:pf_dora+bf_isabella@0.6', 'vel': 1.02, 'tom': 0.5, 'fx': ['calor']},
    'dev-senior':        {'voz': 'k:pm_santa+am_michael@0.5', 'vel': 0.9, 'tom': -1.5, 'fx': []},
    'dolynho':           {'voz': 'k:pm_santa+am_puck@0.5', 'vel': 1.08, 'tom': 4, 'fx': ['desenho']},
    'urbano':            {'voz': 'p:faber', 'vel': 1.0, 'tom': -1, 'fx': ['tremor']},
    'xeon':              {'voz': 'k:pf_dora+zf_xiaoxiao@0.5', 'vel': 0.98, 'tom': 0, 'fx': ['realeza']},
    'qwen':              {'voz': 'k:pf_dora+zf_xiaoyi@0.5', 'vel': 1.0, 'tom': 0.5, 'fx': ['holograma']},
    'thl':               {'voz': 'k:pm_alex+am_onyx@0.5', 'vel': 0.95, 'tom': -1, 'fx': ['radio_tatico']},
    'lobao':             {'voz': 'k:pm_alex+am_fenrir@0.7', 'vel': 1.05, 'tom': -1.5, 'fx': ['rouco', 'arena']},
    'winx-exe':          {'voz': 'k:pf_dora+af_nicole@0.5', 'vel': 1.0, 'tom': 0.5, 'fx': ['digital']},
    'dandara-query':     {'voz': 'k:pf_dora+if_sara@0.5', 'vel': 0.98, 'tom': -0.5, 'fx': []},
    'nina-vector':       {'voz': 'k:pf_dora+af_sky@0.5', 'vel': 1.02, 'tom': 0, 'fx': ['cockpit']},
    'dev-veterano':      {'voz': 'k:pm_santa+am_fenrir@0.6', 'vel': 0.9, 'tom': -1.5, 'fx': ['rouco']},
    'hana':              {'voz': 'k:pf_dora+af_aoede@0.6', 'vel': 1.0, 'tom': 0, 'fx': []},
    'cyber-psicopata':   {'voz': 'k:pm_alex+am_onyx@0.7', 'vel': 0.88, 'tom': -3, 'fx': ['robo_pesado']},
    'grika':             {'voz': 'k:pf_dora+af_nicole@0.6', 'vel': 0.92, 'tom': -0.5, 'fx': ['pesadelo']},
    'guarda-digital':    {'voz': 'k:pf_dora+hf_alpha@0.5', 'vel': 1.0, 'tom': -0.5, 'fx': ['radio_tatico']},
    'engenheira-prompt': {'voz': 'k:pf_dora+af_nova@0.6', 'vel': 1.02, 'tom': 0, 'fx': ['digital_leve']},
    'odette':            {'voz': 'k:pf_dora+bf_emma@0.7', 'vel': 0.94, 'tom': -0.5, 'fx': ['salao']},
    'john-vibe':         {'voz': 'k:pm_alex+am_adam@0.5', 'vel': 1.04, 'tom': 0, 'fx': []},
    'nimbo':             {'voz': 'k:pm_alex+bm_fable@0.6', 'vel': 0.95, 'tom': -0.5, 'fx': ['rachado']},
    'emilio':            {'voz': 'k:pm_alex+am_echo@0.6', 'vel': 1.05, 'tom': 2, 'fx': []},
    'nunes':             {'voz': 'k:pm_santa+am_onyx@0.5', 'vel': 0.92, 'tom': -1, 'fx': ['rouco', 'calor']},
    'ponteiro':          {'voz': 'k:pm_santa+bm_george@0.7', 'vel': 0.92, 'tom': -0.5, 'fx': ['relogio']},
    'lia':               {'voz': 'k:pf_dora+af_jessica@0.6', 'vel': 1.12, 'tom': 1, 'fx': []},
    'nexo':              {'voz': 'k:pm_alex+am_adam@0.7', 'vel': 1.0, 'tom': -0.5, 'fx': ['radio']},
    'maximilian':        {'voz': 'k:pm_santa+bm_lewis@0.6', 'vel': 0.92, 'tom': -1, 'fx': ['relogio']},
    'henrico':           {'voz': 'k:pm_alex+am_michael@0.7', 'vel': 1.0, 'tom': -0.5, 'fx': ['ginasio']},
    'jess':              {'voz': 'k:pf_dora+af_alloy@0.6', 'vel': 1.06, 'tom': 1, 'fx': []},
    'dev-virado':        {'voz': 'p:jeff', 'vel': 1.15, 'tom': 1, 'fx': ['tremido']},
    'milena':            {'voz': 'k:pf_dora+bf_lily@0.6', 'vel': 1.02, 'tom': 0.5, 'fx': ['glitch']},
    'kira':              {'voz': 'k:pf_dora+af_kore@0.7', 'vel': 0.95, 'tom': -1.5, 'fx': ['arena']},
    'cracker':           {'voz': 'k:pm_alex+am_eric@0.4', 'vel': 1.1, 'tom': 0.5, 'fx': ['digital_leve']},
    'rafael':            {'voz': 'k:pm_alex+bm_george@0.5', 'vel': 0.95, 'tom': -1.5, 'fx': ['implante']},
    'lyra':              {'voz': 'k:pf_dora+ff_siwis@0.6', 'vel': 1.0, 'tom': 1, 'fx': ['magia']},
    'larper':            {'voz': 'k:pf_dora+af_river@0.6', 'vel': 0.95, 'tom': -0.5, 'fx': ['mascara']},
    'jester':            {'voz': 'k:pm_alex+am_puck@0.7', 'vel': 1.12, 'tom': 3, 'fx': ['bobo']},
    'domador':           {'voz': 'k:pm_santa+am_santa@0.5', 'vel': 0.95, 'tom': -0.5, 'fx': ['picadeiro']},
    'miko':              {'voz': 'k:pf_dora+jf_gongitsune@0.6', 'vel': 0.98, 'tom': 0.5, 'fx': ['santuario']},
    'kuno':              {'voz': 'k:pf_dora+jf_tebukuro@0.5', 'vel': 1.0, 'tom': 0, 'fx': ['sussurro']},
    'stella':            {'voz': 'k:pf_dora+bf_alice@0.6', 'vel': 1.06, 'tom': 1, 'fx': ['brilho']},
    'kernor':            {'voz': 'k:pm_alex+am_onyx@0.7', 'vel': 0.88, 'tom': -2, 'fx': ['colosso']},
    'captcha-guard':     {'voz': 'k:pm_alex+jm_kumo@0.5', 'vel': 0.95, 'tom': -1, 'fx': ['robo']},
    'lzinn':             {'voz': 'k:pm_alex+am_liam@0.7', 'vel': 1.12, 'tom': 1, 'fx': ['live']},
}

# ------------------------------------------------------------------ motores
_kokoro = None
_piper = {}


def kokoro():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(str(MODELOS / 'kokoro-v1.0.onnx'), str(MODELOS / 'voices-v1.0.bin'))
    return _kokoro


def estilo(spec):
    k = kokoro()
    if '+' not in spec:
        return k.get_voice_style(spec)
    base, resto = spec.split('+')
    outra, peso = resto.split('@')
    w = float(peso)
    return k.get_voice_style(base) * (1 - w) + k.get_voice_style(outra) * w


def sintetiza(voz, texto, vel):
    """-> (amostras float32 mono, taxa)"""
    if voz.startswith('k:'):
        y, sr = kokoro().create(texto, voice=estilo(voz[2:]), speed=vel, lang='pt-br')
        return y.astype(np.float32), sr
    nome = voz[2:]
    pasta = MODELOS / f'vits-piper-pt_BR-{nome}-medium'
    from piper import PiperVoice, SynthesisConfig
    if nome not in _piper:
        _piper[nome] = PiperVoice.load(str(pasta / f'pt_BR-{nome}-medium.onnx'))
    v = _piper[nome]
    partes = [c.audio_float_array for c in v.synthesize(texto, syn_config=SynthesisConfig(length_scale=1.0 / vel))]
    return np.concatenate(partes).astype(np.float32), v.config.sample_rate


# ------------------------------------------------------------------ efeitos
def ff(y, sr, filtro, sr_out=None):
    """passa o audio por uma cadeia de filtros do ffmpeg"""
    with tempfile.TemporaryDirectory() as t:
        a, b = Path(t) / 'a.wav', Path(t) / 'b.wav'
        sf.write(a, y, sr)
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(a), '-af', filtro]
        if sr_out:
            cmd += ['-ar', str(sr_out)]
        subprocess.run(cmd + [str(b)], check=True)
        z, sr2 = sf.read(b, dtype='float32')
    return (z if z.ndim == 1 else z.mean(axis=1)), sr2


def tom(y, sr, semitons, formante='preserved'):
    if not semitons:
        return y
    r = 2 ** (semitons / 12)
    return ff(y, sr, f'rubberband=pitch={r:.5f}:formant={formante}:transients=smooth')[0]


def mistura(*camadas):
    n = max(len(c) for c, _ in camadas)
    out = np.zeros(n, dtype=np.float32)
    for c, g in camadas:
        out[:len(c)] += c * g
    return out


def anel(y, sr, hz, mix):
    t = np.arange(len(y)) / sr
    return y * (1 - mix) + y * np.sin(2 * np.pi * hz * t) * mix


def cauda(y, sr, seg=0.6):
    return np.concatenate([y, np.zeros(int(sr * seg), dtype=np.float32)])


FX = {
    # narrador de arena: graves, presenca, saturacao leve e eco de estadio
    'locutor': lambda y, sr: ff(cauda(y, sr, 0.9), sr, 'bass=g=5:f=110,equalizer=f=2800:t=q:w=1.2:g=4,asoftclip=type=tanh,aecho=0.85:0.55:70|140|260:0.28|0.18|0.1')[0],
    'rouco': lambda y, sr: ff(y, sr, 'equalizer=f=180:t=q:w=1:g=2,asoftclip=type=atan:param=1.15,equalizer=f=3200:t=q:w=1.5:g=2')[0],
    'calor': lambda y, sr: ff(y, sr, 'equalizer=f=900:t=q:w=1:g=1.5,aexciter=amount=1:drive=4')[0],
    'enxame': lambda y, sr: mistura((y, 0.8), (tom(y, sr, -12, 'shifted'), 0.35), (ff(y, sr, 'chorus=0.6:0.9:45|60|75:0.4|0.35|0.3:0.3|0.4|0.5:2|2.5|3.2')[0], 0.4)),
    'agua': lambda y, sr: ff(y, sr, 'aphaser=type=s:speed=0.6:decay=0.4,aecho=0.8:0.4:35:0.15')[0],
    'lata': lambda y, sr: ff(y, sr, 'highpass=f=180,equalizer=f=1800:t=q:w=2:g=5,aecho=0.8:0.6:9:0.25')[0],
    'sussurro': lambda y, sr: ff(cauda(y, sr, 0.4), sr, 'highpass=f=160,treble=g=3,aecho=0.8:0.5:110|220:0.22|0.11')[0],
    'brilho': lambda y, sr: ff(y, sr, 'treble=g=3:f=5000,aecho=0.8:0.35:45:0.12')[0],
    'gigante': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'bass=g=7:f=100,asoftclip=type=tanh,aecho=0.85:0.5:55|120:0.25|0.12')[0],
    'fantasma': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'highpass=f=220,lowpass=f=5000,acrusher=bits=10:mix=0.12:mode=log,aecho=0.8:0.5:150|300:0.16|0.08')[0],
    'implante': lambda y, sr: ff(y, sr, 'flanger=delay=2:depth=1.5:regen=20:width=40:speed=0.4,equalizer=f=3000:t=q:w=1:g=2')[0],
    'eletrico': lambda y, sr: ff(y, sr, 'acrusher=bits=11:mix=0.18,aecho=0.8:0.5:28:0.18,treble=g=2')[0],
    # duas frequencias: a mesma fala em dois tons (quinta acima) ao mesmo tempo
    'gemeo': lambda y, sr: mistura((y, 0.75), (tom(y, sr, 7), 0.55)),
    'desenho': lambda y, sr: ff(y, sr, 'treble=g=2,aecho=0.8:0.3:30:0.1')[0],
    'tremor': lambda y, sr: ff(y, sr, 'bass=g=4:f=90,vibrato=f=9:d=0.025')[0],
    'realeza': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'chorus=0.7:0.9:40:0.3:0.25:2,aecho=0.8:0.45:80|160:0.2|0.1')[0],
    'holograma': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'chorus=0.6:0.9:30|45:0.35|0.3:0.3|0.4:3|4,aecho=0.8:0.5:60|120:0.25|0.15,treble=g=2')[0],
    'radio_tatico': lambda y, sr: ff(y, sr, 'highpass=f=300,lowpass=f=4000,asoftclip=type=tanh,equalizer=f=1500:t=q:w=1:g=3')[0],
    'radio': lambda y, sr: ff(y, sr, 'highpass=f=380,lowpass=f=3200,acrusher=bits=10:mix=0.3,asoftclip=type=atan:param=2')[0],
    'arena': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'aecho=0.85:0.45:60|130:0.14|0.07')[0],
    'digital': lambda y, sr: ff(anel(y, sr, 45, 0.25), sr, 'acrusher=bits=10:mix=0.2,aecho=0.8:0.4:14:0.2')[0],
    'digital_leve': lambda y, sr: ff(y, sr, 'acrusher=bits=12:mix=0.15,aecho=0.8:0.3:18:0.12')[0],
    'cockpit': lambda y, sr: ff(y, sr, 'highpass=f=220,lowpass=f=5200,equalizer=f=2200:t=q:w=1:g=3')[0],
    'robo': lambda y, sr: ff(anel(y, sr, 55, 0.55), sr, 'acrusher=bits=8:mix=0.3,aecho=0.8:0.7:7:0.45,flanger=delay=1:depth=1:speed=0.2')[0],
    'robo_pesado': lambda y, sr: mistura((ff(anel(y, sr, 38, 0.5), sr, 'acrusher=bits=8:mix=0.35,aecho=0.8:0.7:6:0.4,bass=g=6')[0], 1.0), (tom(y, sr, -12, 'shifted'), 0.3)),
    'pesadelo': lambda y, sr: mistura((ff(cauda(y, sr, 0.8), sr, 'aecho=0.8:0.6:260|520:0.2|0.1,lowpass=f=7500')[0], 1.0), (cauda(tom(y, sr, -12, 'shifted'), sr, 0.8), 0.12)),
    'salao': lambda y, sr: ff(cauda(y, sr, 0.6), sr, 'aecho=0.85:0.4:90|180:0.12|0.05,treble=g=1')[0],
    'rachado': lambda y, sr: ff(y, sr, 'tremolo=f=8:d=0.3,flanger=delay=3:depth=2:speed=0.3,acrusher=bits=11:mix=0.12')[0],
    'relogio': lambda y, sr: ff(cauda(y, sr, 0.5), sr, 'vibrato=f=4:d=0.015,aecho=0.8:0.4:120:0.1')[0],
    'ginasio': lambda y, sr: ff(cauda(y, sr, 0.6), sr, 'aecho=0.85:0.5:75|150|240:0.14|0.08|0.04')[0],
    'tremido': lambda y, sr: ff(y, sr, 'vibrato=f=7:d=0.03')[0],
    'glitch': lambda y, sr: ff(anel(y, sr, 70, 0.15), sr, 'acrusher=bits=10:mix=0.25,aecho=0.8:0.5:22:0.2')[0],
    'magia': lambda y, sr: ff(cauda(y, sr, 0.6), sr, 'chorus=0.6:0.9:35:0.3:0.35:3,aecho=0.85:0.5:70|150:0.25|0.13,treble=g=2')[0],
    'mascara': lambda y, sr: ff(y, sr, 'highpass=f=260,lowpass=f=2400,equalizer=f=1100:t=q:w=1.2:g=7,aecho=0.8:0.8:5:0.5')[0],
    'bobo': lambda y, sr: ff(y, sr, 'vibrato=f=6:d=0.05,aecho=0.8:0.3:40:0.08')[0],
    'picadeiro': lambda y, sr: ff(cauda(y, sr, 0.8), sr, 'highpass=f=200,equalizer=f=1800:t=q:w=1:g=4,asoftclip=type=tanh,aecho=0.85:0.6:90|200|330:0.2|0.12|0.06')[0],
    'santuario': lambda y, sr: ff(cauda(y, sr, 0.9), sr, 'aecho=0.85:0.55:120|260|420:0.16|0.09|0.04')[0],
    # colosso: voz + uma oitava abaixo + robo + salao enorme
    'colosso': lambda y, sr: ff(cauda(mistura((y, 1.0), (tom(y, sr, -12, 'shifted'), 0.35), (anel(y, sr, 30, 1.0), 0.1)), sr, 1.0), sr, 'bass=g=5:f=80,asoftclip=type=tanh,aecho=0.85:0.5:130|300:0.2|0.1')[0],
    'live': lambda y, sr: ff(y, sr, 'highpass=f=140,equalizer=f=3500:t=q:w=1.4:g=4,acompressor=threshold=0.1:ratio=4:attack=3:release=80')[0],
}


def sombrio(y, sr):
    """luta contra a sombra: a mesma voz, so que maligna -- tom abaixo + oitava
    demoniaca, sussurro reverso que chega ANTES da fala, saturacao e eco escuro"""
    grave = tom(y, sr, -12, 'shifted')
    meio = tom(y, sr, -4)
    base = mistura((meio, 0.8), (grave, 0.45), (y, 0.2))
    pad = np.concatenate([np.zeros(int(0.5 * sr), np.float32), base, np.zeros(int(1.0 * sr), np.float32)])
    wet = ff(pad[::-1].copy(), sr, 'aecho=0.8:1.0:90|190|330|500:0.45|0.32|0.22|0.14')[0][::-1]
    n = min(len(pad), len(wet))
    out = pad[:n] + wet[:n] * 0.3
    return ff(out, sr, 'asoftclip=type=atan:param=1.4,lowpass=f=5500,bass=g=4:f=90,aecho=0.85:0.6:160|340:0.3|0.18')[0]


FX['sombrio'] = sombrio


def acabamento(y, sr, alvo_db):
    """corta silencio, normaliza (RMS da fala) e limita picos"""
    y = ff(y, sr, 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse')[0]
    voz = y[np.abs(y) > 0.02]
    rms = float(np.sqrt(np.mean(voz ** 2))) if len(voz) else 0.1
    y = y * (10 ** (alvo_db / 20) / max(rms, 1e-4))
    y = ff(y, sr, 'alimiter=limit=0.89:attack=2:release=40:level=disabled')[0]
    fade = int(sr * 0.012)
    if len(y) > 2 * fade:
        y[-fade:] *= np.linspace(1, 0, fade)
    return y


def gera(perfil, texto, destino, alvo_db=-17.0):
    y, sr = sintetiza(perfil['voz'], texto, perfil.get('vel', 1.0))
    if sr != SR:
        y, sr = ff(y, sr, 'anull', SR)
    y = tom(y, sr, perfil.get('tom', 0))
    for nome in perfil.get('fx', []):
        y = FX[nome](y, sr)
    y = acabamento(y, sr, alvo_db)
    destino.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        w = Path(t) / 'x.wav'
        sf.write(w, y, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '56k', str(destino)], check=True)


def fala(row):
    t = row.get('fala') or row['text']
    letras = [c for c in t if c.isalpha()]
    if letras and all(c.isupper() for c in letras):
        t = t.lower()
    return t.replace('!!', '!')


def rel(p):
    return str(p.relative_to(ROOT)).replace(os.sep, '/')


def main(args):
    linhas = json.loads((ROOT / 'tools/voice_lines.json').read_text(encoding='utf-8'))
    so = [a for a in args if not a.startswith('--')]
    so_narrador = '--so-narrador' in args
    so_sombra = '--so-sombra' in args
    so_manifesto = '--so-manifesto' in args
    so_tipos = next((a.split('=', 1)[1].split(',') for a in args if a.startswith('--tipos=')), None)
    so_anunc = next((a.split('=', 1)[1].split(',') for a in args if a.startswith('--anunc=')), None)
    if so_anunc:
        so_manifesto = True  # gera so essas chaves do narrador e regrava o manifesto
    if so_manifesto:
        so_narrador = False
    book = {'_como_trocar': 'Gerado por tools/build_voices_v2.py a partir de tools/voice_lines.json. Para trocar uma fala, edite o texto la e rode o script (ou substitua o mp3 pelo mesmo nome).',
            'announcer': {}, 'names': {}, 'fighters': {}, 'rivalries': []}
    todos = not so and not so_sombra and not so_manifesto and not so_tipos and '--rivais' not in args
    for k, row in linhas['announcer'].items():
        dest = VOICE_DIR / f'{k}.mp3'
        if todos or so_narrador or (so_anunc and k in so_anunc):
            gera(NARRADOR, fala(row), dest, -15.0)
        book['announcer'][k] = {'file': rel(dest), 'text': row['text']}
    for fid, row in linhas['names'].items():
        dest = VOICE_DIR / 'names' / f'{fid}.mp3'
        if todos or so_narrador:
            gera(NARRADOR, fala(row), dest, -15.0)
        book['names'][fid] = {'file': rel(dest), 'text': row['text']}
    for fid, kinds in linhas['fighters'].items():
        perfil = CAST.get(fid)
        if not perfil:
            continue
        book['fighters'][fid] = {}
        for kind, row in kinds.items():
            dest = VOICE_DIR / 'fighters' / f'{fid}-{kind}.mp3'
            if (so_tipos and kind in so_tipos and (not so or fid in so)) or (not so_tipos and ((todos and not so_narrador) or fid in so)):
                gera(perfil, fala(row), dest)
                print('ok', rel(dest), flush=True)
            book['fighters'][fid][kind] = {'file': rel(dest), 'text': row['text']}
    so_rivais = '--rivais' in args  # gera so os arquivos de rivalidade que ainda nao existem
    for r in linhas['rivalries']:
        dest = VOICE_DIR / 'rivalries' / f"{r['a']}__{r['b']}.mp3"
        if (todos and not so_narrador) or r['a'] in so or (so_rivais and not dest.exists()):
            gera(CAST[r['a']], fala(r), dest)
        item = {'a': r['a'], 'b': r['b'], 'file': rel(dest), 'text': r['text']}
        if r.get('resposta'):
            dr = VOICE_DIR / 'rivalries' / f"{r['a']}__{r['b']}__resposta.mp3"
            if (todos and not so_narrador) or r['b'] in so or (so_rivais and not dr.exists()):
                gera(CAST[r['b']], fala(r['resposta']), dr)
            item['resposta'] = {'file': rel(dr), 'text': r['resposta']['text']}
        book['rivalries'].append(item)
    # timbre de cada lutador pros gemidos de dor (sexo da voz + tom)
    book['voz'] = {fid: {'s': 'f' if p['voz'].startswith('k:pf_') else 'm', 't': p.get('tom', 0)} for fid, p in CAST.items()}
    # a sombra (luta contra si mesmo) fala com a voz do lutador, versao maligna
    book['shadow'] = {}
    textos = linhas.get('shadow', [])
    for fid, perfil in CAST.items():
        book['shadow'][fid] = []
        for n, row in enumerate(textos):
            dest = VOICE_DIR / 'shadow' / f'{fid}-{n}.mp3'
            if (todos and not so_narrador) or so_sombra or fid in so:
                gera(dict(perfil, fx=list(perfil.get('fx', [])) + ['sombrio']), fala(row), dest, -16.0)
            book['shadow'][fid].append(rel(dest))
        if (todos and not so_narrador) or so_sombra:
            print('sombra ok', fid, flush=True)
    (VOICE_DIR / 'manifest.json').write_text(json.dumps(book, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    js = '/* Gerado por tools/build_voices_v2.py. Trocar um mp3 nao exige novo build. */\nconst VOICE_BOOK = ' + json.dumps(book, ensure_ascii=False) + ';\n'
    (ROOT / 'js/data/voice-book.js').write_text(js, encoding='utf-8')


if __name__ == '__main__':
    main(sys.argv[1:])
