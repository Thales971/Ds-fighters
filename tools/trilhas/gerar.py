#!/usr/bin/env python3
"""Gera as trilhas originais do DS Fighters e monta a playlist.

Tudo e sintese (osciladores, cordas Karplus-Strong, bateria sintetizada,
reverb/compressor/limitador proprios): nenhum sample, nenhuma musica de terceiros.
As fichas (andamento, tom, secoes, riffs, melodias) estao em fichas.py.

Uso:
  python3 tools/trilhas/gerar.py              # gera tudo (wav -> mp3) e refaz a playlist
  python3 tools/trilhas/gerar.py ferro-quente # so uma faixa
  python3 tools/trilhas/gerar.py --wav PASTA  # usa wavs ja renderizados
Precisa de numpy, scipy, soundfile e ffmpeg.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ROOT = AQUI.parents[1]
sys.path.insert(0, str(AQUI))
from fichas import FICHAS, render  # noqa: E402
from sintese import SR  # noqa: E402

DEST = ROOT / 'assets/music/trilhas'
PL = ROOT / 'assets/music/playlist.json'
ORIGINAIS = [  # as duas faixas que o jogo ja tinha
    {'title': 'DS Fighters — Overclock Riff (original)', 'file': 'assets/music/battle_rock_1.mp3'},
    {'title': 'DS Fighters — Kernel Panic Rock (original)', 'file': 'assets/music/battle_rock_2.mp3'},
]


def mp3(wav, fi):
    out = DEST / f"{fi['id']}.mp3"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '2',
                    '-metadata', f"title={fi['titulo']}", '-metadata', 'artist=DS Fighters', '-metadata', f"genre={fi['estilo']}",
                    '-metadata', 'album=DS Fighters — Trilha Original', str(out)], check=True)
    return out


def playlist():
    pl = json.loads(PL.read_text(encoding='utf-8'))
    lists = {'tracks': [], 'boss': [], 'shadow': [], 'menuTracks': []}
    for fi in FICHAS:
        e = {'title': f"DS Fighters — {fi['titulo']} ({fi['estilo']})", 'file': f"assets/music/trilhas/{fi['id']}.mp3"}
        for k in fi['lista']:
            lists[k].append(dict(e))
    lists['tracks'] += [dict(t) for t in ORIGINAIS]
    lists['menuTracks'].append({'title': pl['menu']['title'], 'file': pl['menu']['file']})
    pl.update(lists)
    pl['_como_usar'] = ('Trilha 100% original (tools/trilhas/, sintese sem samples). Sorteio por luta, sem repeticao consecutiva; '
                        'ducking durante o narrador. "boss" toca na luta final contra o chefe no torneio. '
                        '"shadow" toca SO na luta contra si mesmo (fora do sorteio normal). '
                        '"menuTracks" alterna no menu e na tela de START junto com o tema. '
                        'Cada faixa tem "gain" (volume medido em LUFS, alvo -12): python3 tools/trilhas/gerar.py refaz tudo.')
    PL.write_text(json.dumps(pl, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    subprocess.run([sys.executable, str(ROOT / 'tools/music_playlist.py')], check=True)


def main():
    args = sys.argv[1:]
    wavdir = None
    if '--wav' in args:
        i = args.index('--wav')
        wavdir = Path(args[i + 1])
        del args[i:i + 2]
    DEST.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for fi in FICHAS:
            if args and fi['id'] not in args:
                continue
            wav = wavdir / f"{fi['id']}.wav" if wavdir else None
            if not wav or not wav.exists():
                import soundfile as sf
                mix, song = render(fi)
                wav = Path(tmp) / f"{fi['id']}.wav"
                sf.write(wav, mix.T, SR, subtype='PCM_16')
            print(fi['id'], '->', mp3(wav, fi).relative_to(ROOT), flush=True)
    playlist()


if __name__ == '__main__':
    main()
