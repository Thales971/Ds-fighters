#!/usr/bin/env python3
"""Mede o volume real (EBU R128, LUFS integrado) de cada faixa de
assets/music/playlist.json e grava "gain" (0..1): faixa acima do alvo (-12 LUFS)
e abaixada; abaixo dele fica em 1.0. Nao reescreve nenhum arquivo de audio.

As trilhas de luta sao originais, geradas por tools/trilhas/ (sintese pura,
sem samples): python3 tools/trilhas/gerar.py

Uso: python3 tools/music_playlist.py
Precisa de ffmpeg no PATH.
"""
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PL = ROOT / 'assets/music/playlist.json'
TARGET = -12.0
LISTS = ('tracks', 'fallback', 'boss', 'shadow', 'menuTracks')


def lufs(path):
    try:
        out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(ROOT / path), '-af', 'ebur128', '-f', 'null', '-'],
                             capture_output=True, text=True, timeout=300).stderr
        m = re.findall(r'I:\s+(-?[\d.]+) LUFS', out)
        return float(m[-1]) if m else None
    except Exception:
        return None


def mede(t, res):
    v = res.get(t['file'])
    if v is not None:
        t['lufs'] = round(v, 1)
        t['gain'] = round(min(1.0, 10 ** ((TARGET - v) / 20)), 3)


def main():
    pl = json.loads(PL.read_text(encoding='utf-8'))
    todo = sorted({t['file'] for k in LISTS for t in pl.get(k, [])} | {pl['menu']['file']})
    with ThreadPoolExecutor(max_workers=8) as ex:
        res = dict(zip(todo, ex.map(lufs, todo)))
    for k in LISTS:
        for t in pl.get(k, []):
            mede(t, res)
    mede(pl['menu'], res)
    PL.write_text(json.dumps(pl, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('faixas:', len(pl['tracks']), 'chefe:', len(pl['boss']), 'sombra:', len(pl['shadow']))


if __name__ == '__main__':
    main()
