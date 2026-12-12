"""DS Fighters — compositor das trilhas originais.

Cada faixa e uma "ficha" (andamento, tom, escala, secoes, estilo de bateria,
guitarra, baixo, melodia e sintetizadores). O compositor monta o arranjo, gera
riffs e melodias com motivos que se repetem (o refrao gruda), e o motor de
sintese (sintese.py) toca tudo e mixa.
"""
import math

import numpy as np

from sintese import (SR, mtof, lp, hp, bp, peak, shelf, saw, square, sine, tri, supersaw, noise, ks,
                     env_adsr, fade_edges, make_ir, reverb, delay, chorus, drive, amp_sim, compress,
                     limiter, set_rms, pan2, lufs, rms_db, rms_active)

SCALES = {
    'major': [0, 2, 4, 5, 7, 9, 11],
    'minor': [0, 2, 3, 5, 7, 8, 10],
    'harm': [0, 2, 3, 5, 7, 8, 11],
    'phryg': [0, 1, 3, 5, 7, 8, 10],
    'dorian': [0, 2, 3, 5, 7, 9, 10],
    'mixo': [0, 2, 4, 5, 7, 9, 10],
}

# ------------------------------------------------------------------ bateria
DRUMS = {
    # K bumbo, S caixa, H chimbal fechado, O aberto, R condução, C clap, T tons (fill)
    'rock':      {'K': 'x.......x.x.....', 'S': '....x.......x...', 'H': 'x.x.x.x.x.x.x.x.'},
    'rock2':     {'K': 'x.....x.x.x.....', 'S': '....x.......x...', 'O': 'x...x...x...x...', 'H': '..x...x...x...x.'},
    'punk':      {'K': 'x...x...x...x...', 'S': '..x...x...x...x.', 'H': 'x.x.x.x.x.x.x.x.'},
    'punk2':     {'K': 'x...x...x...x...', 'S': '....x.......x...', 'O': 'x.x.x.x.x.x.x.x.'},
    'metal':     {'K': 'xxxxxxxxxxxxxxxx', 'S': '....x.......x...', 'R': 'x...x...x...x...'},
    'thrash':    {'K': 'x.x.x.x.x.x.x.x.', 'S': '..x...x...x...x.', 'R': 'x.x.x.x.x.x.x.x.'},
    'gallop':    {'K': 'x.xxx.xxx.xxx.xx', 'S': '....x.......x...', 'H': 'x.x.x.x.x.x.x.x.'},
    'half':      {'K': 'x.....x...x.....', 'S': '........x.......', 'H': 'x.x.x.x.x.x.x.x.'},
    'halfheavy': {'K': 'x.x...x.xx......', 'S': '........x.......', 'R': 'x...x...x...x...'},
    'four':      {'K': 'x...x...x...x...', 'C': '....x.......x...', 'O': '..x...x...x...x.', 'H': 'xx.xxx.xxx.xxx.x'},
    'four2':     {'K': 'x...x...x...x...', 'C': '....x.......x...', 'O': '..x...x...x...x.', 'H': 'x.x.x.x.x.x.x.x.', 'S': '..............x.'},
    'break':     {'K': 'x.....x...x.....', 'S': '....x..x.x..x...', 'H': 'x.x.x.x.x.x.x.x.'},
    'doom':      {'K': 'x.......x.......', 'S': '........x.......', 'R': 'x...x...x...x...'},
    'doom2':     {'K': 'x.....x.x.......', 'S': '........x.......', 'R': 'x.x.x.x.x.x.x.x.'},
    'surf':      {'K': 'x.....x.x.......', 'S': '....x.......x...', 'R': 'x.x.x.x.x.x.x.x.'},
    'wave':      {'K': 'x.......x.x.....', 'S': '....x.......x...', 'H': 'xxxxxxxxxxxxxxxx'},
    'indus':     {'K': 'x...x...x...x...', 'S': '....x.......x...', 'R': '..x...x...x...x.', 'C': '....x.......x...'},
    'chip':      {'K': 'x.....x.x.......', 'S': '....x.......x...', 'H': 'x.x.x.x.x.x.x.x.'},
    'hats':      {'H': 'x.x.x.x.x.x.x.x.'},
    'ride':      {'R': 'x...x...x...x...'},
    'kickonly':  {'K': 'x...x...x...x...'},
    'tom':       {'T': 'x..x..x.x..x..x.', 'K': 'x.......x.......'},
    'none':      {},
    'blast':     {'K': 'x.x.x.x.x.x.x.x.', 'S': '.x.x.x.x.x.x.x.x', 'R': 'x.x.x.x.x.x.x.x.'},
    'dnb':       {'K': 'x.........x.....', 'S': '....x.......x..x', 'H': 'x.x.x.x.x.x.x.x.'},
    'motorik':   {'K': 'x...x...x...x.x.', 'S': '....x.......x...', 'H': 'x.x.x.x.x.x.x.x.'},
    'shuffle':   {'K': 'x.....x.x.....x.', 'S': '....x.......x...', 'H': 'x..xx..xx..xx..x'},
    'disco':     {'K': 'x...x...x...x...', 'S': '....x.......x...', 'O': '..x...x...x...x.', 'H': 'x.x.x.x.x.x.x.x.'},
    'twostep':   {'K': 'x.......x.......', 'S': '....x.......x...', 'H': '..x...x...x...x.'},
    'djent':     {'K': 'x..x..x...x..x..', 'S': '........x.......', 'R': 'x...x...x...x...'},
}


class Kit:
    """kit sintetizado; estilo muda o timbre (rock acustico, eletronico, 8-bit)"""

    def __init__(self, rng, style='rock'):
        self.rng = rng
        self.style = style
        r = rng
        self.s = {}
        n = lambda s: int(s * SR)
        t = lambda s: np.arange(n(s)) / SR
        elec = style in ('electro', 'wave', 'indus')
        chip = style == 'chip'
        # bumbo
        tt = t(0.5 if elec else 0.35)
        f0, f1 = (170, 44) if elec else (130, 52)
        f = f1 + (f0 - f1) * np.exp(-tt * (28 if elec else 40))
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (5.5 if elec else 9))
        click = hp(noise(len(tt), r), 2500) * np.exp(-tt * 400) * 0.6
        k = drive(body + click, 1.6, 0) if not chip else np.sign(body) * np.exp(-tt * 10)
        self.s['K'] = fade_edges(k.astype(np.float32), 0, 0.01)
        # caixa
        tt = t(0.4)
        tone = (np.sin(2 * np.pi * 185 * tt) + 0.6 * np.sin(2 * np.pi * 330 * tt)) * np.exp(-tt * 22)
        nz = bp(noise(len(tt), r), 1200, 9000) * np.exp(-tt * (14 if not elec else 18))
        sn = tone * 0.55 + nz * 1.1
        if chip:
            sn = np.sign(noise(len(tt), r)) * np.exp(-tt * 20) * 0.6
        self.s['S'] = fade_edges(drive(sn, 1.3, 0), 0, 0.02)
        # clap
        tt = t(0.35)
        cl = np.zeros(len(tt), np.float32)
        nz = bp(noise(len(tt), r), 900, 5000)
        for d in (0, 0.011, 0.022, 0.03):
            i = int(d * SR)
            cl[i:] += nz[:len(tt) - i] * np.exp(-tt[:len(tt) - i] * (90 if d < 0.03 else 14))
        self.s['C'] = fade_edges(cl * 0.9, 0, 0.02)
        # chimbal (metalico: quadradas inarmonicas + ruido)
        def metal(dur, dec):
            tt2 = t(dur)
            m = sum(square(np.full(len(tt2), fr)) for fr in (205.3, 304.4, 369.6, 522.7, 540.0, 800.0))
            m = hp(m * 0.25 + noise(len(tt2), r) * 0.5, 7000, 2)
            return (m * np.exp(-tt2 * dec)).astype(np.float32)
        self.s['H'] = fade_edges(metal(0.08, 70) * 0.8, 0, 0.01)
        self.s['O'] = fade_edges(metal(0.45, 7) * 0.7, 0, 0.05)
        # conducao e prato
        tt = t(1.2)
        ride = hp(sum(square(np.full(len(tt), fr)) for fr in (420.0, 610.0, 913.0, 1220.0)) * 0.2 + noise(len(tt), r) * 0.3, 3000)
        self.s['R'] = fade_edges((ride * (np.exp(-tt * 4) * 0.5 + np.exp(-tt * 40) * 0.5)).astype(np.float32), 0, 0.1)
        tt = t(2.5)
        cr = hp(noise(len(tt), r) + 0.3 * sum(square(np.full(len(tt), fr)) for fr in (300.0, 457.0, 690.0)), 4000)
        self.s['X'] = fade_edges((cr * np.exp(-tt * 1.8)).astype(np.float32) * 0.8, 0.001, 0.3)
        # tons
        for name, ft in (('T1', 200), ('T2', 150), ('T3', 105)):
            tt = t(0.45)
            f = ft * (1 + 0.5 * np.exp(-tt * 30))
            tm = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) + bp(noise(len(tt), r), 300, 3000) * np.exp(-tt * 40) * 0.3
            self.s[name] = fade_edges(drive(tm, 1.2, 0), 0, 0.02)
        # impacto (bumbo grave + ruido longo) pra comeco de refrao
        tt = t(1.6)
        f = 30 + 90 * np.exp(-tt * 12)
        imp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.5) + lp(noise(len(tt), r), 2000) * np.exp(-tt * 3) * 0.4
        self.s['I'] = fade_edges(imp.astype(np.float32), 0, 0.2)

    PAN = {'K': 0, 'S': 0.05, 'C': 0.0, 'H': 0.35, 'O': 0.35, 'R': -0.4, 'X': -0.3, 'T1': 0.3, 'T2': -0.05, 'T3': -0.35, 'I': 0}


# ------------------------------------------------------------------ musica
class Song:
    def __init__(self, ficha):
        self.f = ficha
        self.rng = np.random.default_rng(ficha['seed'])
        self.bpm = ficha['bpm']
        self.beat = 60.0 / self.bpm
        self.step = self.beat / 4
        self.key = ficha['key']  # midi da tonica (oitava qualquer)
        self.scale = SCALES[ficha['scale']]
        self.pcs = [(self.key + s) % 12 for s in self.scale]
        self.sections = []
        bar = 0
        for sec in ficha['sections']:
            s = dict(sec)
            s['start'] = bar
            self.sections.append(s)
            bar += s['bars']
        self.bars = bar
        self.n = int((self.bars * 4 * self.beat + ficha.get('tail', 4.0)) * SR)
        self._chords = self._build_chords()
        self.kick_times = []
        self.human = ficha.get('human', 0.004)

    # ---------- harmonia
    def chord_tones(self, deg, kind=3):
        sc = self.scale
        out = []
        for k in range(kind):
            i = deg + 2 * k
            out.append((self.key + sc[i % 7] + 12 * (i // 7)) % 12)
        return out

    def _build_chords(self):
        per_beat = []
        for s in self.sections:
            prog = s.get('prog') or self.f['progs'][s.get('p', 'v')]
            total = s['bars'] * 4
            i = 0
            b = 0
            while b < total:
                deg, beats = prog[i % len(prog)]
                for _ in range(int(beats)):
                    if b < total:
                        per_beat.append(deg)
                    b += 1
                i += 1
        return per_beat

    def chord_at(self, beat):
        b = int(beat)
        b = min(max(b, 0), len(self._chords) - 1)
        deg = self._chords[b]
        return deg, self.chord_tones(deg, 4 if self.f.get('sevenths') else 3)

    def root_midi(self, deg, lo, hi=None):
        pc = (self.key + self.scale[deg % 7]) % 12
        m = lo + ((pc - lo) % 12)
        return m

    def t(self, beat):
        return beat * self.beat

    # ---------- bateria
    def render_drums(self):
        f = self.f
        kit = Kit(self.rng, f.get('kit', 'rock'))
        buses = {k: np.zeros(self.n, np.float32) for k in kit.s}
        rng = self.rng
        swing = f.get('swing', 0.0)
        for si, s in enumerate(self.sections):
            pat_name = s.get('drums', 'rock')
            pat = DRUMS[pat_name]
            nxt = self.sections[si + 1] if si + 1 < len(self.sections) else None
            for bi in range(s['bars']):
                bar = s['start'] + bi
                last = bi == s['bars'] - 1
                fill = last and nxt is not None and s.get('fill', True) and pat_name != 'none' and nxt.get('drums', 'rock') != 'none'
                fill_steps = 8 if (fill and s.get('energy', 2) >= 2) else (4 if fill else 0)
                for inst, line in pat.items():
                    for st, ch in enumerate(line):
                        if ch != 'x':
                            continue
                        if fill_steps and st >= 16 - fill_steps and inst in ('S', 'K', 'T', 'H', 'O', 'R', 'C'):
                            continue
                        vel = 1.0 if st % 4 == 0 else (0.82 if st % 2 == 0 else 0.66)
                        if inst in ('H', 'R'):
                            vel *= 0.8 + 0.2 * (st % 4 == 0)
                        name = inst
                        if inst == 'T':
                            name = ('T1', 'T2', 'T3')[st % 3]
                        self._hit(buses, kit, name, bar, st, vel * (0.92 + 0.08 * rng.random()), swing)
                if fill_steps:
                    start = 16 - fill_steps
                    style = f.get('fill', 'tom')
                    for k, st in enumerate(range(start, 16)):
                        cres = 0.6 + 0.4 * (k / max(fill_steps - 1, 1))
                        if style == 'snare' or f.get('kit') in ('electro', 'wave', 'chip'):
                            self._hit(buses, kit, 'S', bar, st, cres)
                        else:
                            name = ('T1', 'T1', 'T2', 'T2', 'T3', 'T3', 'S', 'S')[min(7, int(k * 8 / fill_steps))]
                            self._hit(buses, kit, name, bar, st, cres)
                        if st % 2 == 0:
                            self._hit(buses, kit, 'K', bar, st, 0.8)
                # prato no comeco da secao / a cada 8 compassos com energia
                if pat_name != 'none' and (bi == 0 and s.get('energy', 2) >= 2 or (s.get('energy', 2) >= 3 and bi % 4 == 0)):
                    self._hit(buses, kit, 'X', bar, 0, 0.9)
                    self._hit(buses, kit, 'K', bar, 0, 1.0)
                if bi == 0 and s.get('impact'):
                    self._hit(buses, kit, 'I', bar, 0, 1.0)
        # fim: prato longo no ultimo compasso + 1
        self._hit(buses, kit, 'X', self.bars, 0, 1.0)
        self._hit(buses, kit, 'K', self.bars, 0, 1.0)
        self.kick_times = sorted(set(self.kick_times))
        # mix da bateria
        st = np.zeros((2, self.n), np.float32)
        lv = {'K': 0, 'S': -1, 'C': -2, 'H': -12, 'O': -13, 'R': -13, 'X': -12, 'T1': -3, 'T2': -3, 'T3': -3, 'I': -4}
        lv.update(f.get('drum_lv', {}))
        for k, b in buses.items():
            if not np.any(b):
                continue
            st += pan2(b * 10 ** (lv.get(k, -6) / 20), Kit.PAN.get(k, 0))
        room = make_ir(f.get('drum_room', 0.7), self.rng, pre=0.004, bright=7000, dark=2500, er=0.5, size=0.5)
        # caixa com mais sala (gated nos synthwave)
        sn = pan2(buses['S'] * 10 ** (lv['S'] / 20) + buses['C'] * 10 ** (lv['C'] / 20), 0)
        big = make_ir(f.get('snare_verb', 1.2), self.rng, pre=0.008)
        st = reverb(st, room, 0.18) + (reverb(sn, big, 0.5) - sn) * f.get('snare_wet', 0.25)
        st = compress(st, -14, 3, 0.01)
        return st

    def _hit(self, buses, kit, name, bar, step, vel, swing=0.0):
        beat = bar * 4 + step / 4.0
        tm = self.t(beat)
        if swing and step % 2 == 1:
            tm += swing * self.step
        if self.human and name not in ('I',):
            tm += self.rng.normal(0, self.human)
        i = int(max(tm, 0) * SR)
        smp = kit.s[name]
        e = min(self.n, i + len(smp))
        if i >= self.n:
            return
        buses[name][i:e] += smp[:e - i] * vel
        if name == 'K':
            self.kick_times.append(tm)

    # ---------- eventos de guitarra/baixo/sintes
    def section_beats(self, s):
        return s['start'] * 4, (s['start'] + s['bars']) * 4

    def rhythm_events(self):
        """lista de (beat, dur, [midi], mute, vel) da guitarra base"""
        ev = []
        lo = self.f.get('gtr_lo', 40)
        for s in self.sections:
            style = s.get('gtr')
            if not style:
                continue
            b0, b1 = self.section_beats(s)
            riff = self.f.get('riffs', {}).get(style)
            if riff:
                ev += self._riff_events(riff, b0, b1, lo)
                continue
            for bar in range(s['bars']):
                for st in range(16):
                    beat = b0 + bar * 4 + st / 4
                    deg, tones = self.chord_at(beat)
                    r = self.root_midi(deg, lo)
                    pc = [r, r + 7, r + 12]
                    if style == 'eighths':          # palhetada 8as abertas
                        if st % 2 == 0:
                            ev.append((beat, 0.5, pc, False, 1.0 if st % 4 == 0 else 0.85))
                    elif style == 'mute8':          # 8as abafadas, acento no 1
                        if st % 2 == 0:
                            ev.append((beat, 0.45, [r] if st else pc, st != 0, 1.0 if st == 0 else 0.8))
                    elif style == 'mute16':
                        ev.append((beat, 0.22, [r], True, 0.9 if st % 4 == 0 else 0.7))
                    elif style == 'sustain':        # acordes longos (parede)
                        if st == 0:
                            ev.append((beat, 4.0, pc, False, 1.0))
                    elif style == 'half':
                        if st in (0, 8):
                            ev.append((beat, 2.0, pc, False, 1.0))
                    elif style == 'gallop':
                        if st % 4 == 0:
                            ev.append((beat, 0.45, pc if st % 8 == 0 else [r], st % 8 != 0, 1.0))
                        elif st % 4 in (2, 3):
                            ev.append((beat, 0.22, [r], True, 0.75))
                    elif style == 'punk':           # tudo em 8as, acorde aberto curto
                        if st % 2 == 0:
                            ev.append((beat, 0.48, pc, False, 1.0 if st % 4 == 0 else 0.9))
                    elif style == 'offbeat':        # contratempo (indie/ska)
                        if st % 4 == 2:
                            ev.append((beat, 0.35, pc, False, 0.9))
        return ev

    def _riff_events(self, riff, b0, b1, lo):
        """riff: lista de compassos; cada um 16 tokens:
        'C' acorde aberto, 'c' acorde curto, 'R' tonica abafada, 'nX' nota X semitons
        acima da tonica do acorde, '-' pausa, '.' segura o anterior"""
        ev = []
        bars = int((b1 - b0) / 4)
        for bar in range(bars):
            line = riff[bar % len(riff)]
            for st, tok in enumerate(line):
                if tok in ('.', '-'):
                    continue
                beat = b0 + bar * 4 + st / 4
                # duracao: ate o proximo token que nao seja '.'
                k = st + 1
                while k < 16 and line[k] == '.':
                    k += 1
                dur = (k - st) / 4
                deg, _ = self.chord_at(beat)
                r = self.root_midi(deg, lo) if not self.f.get('riff_fixed') else self.root_midi(0, lo)
                if tok == 'C':
                    ev.append((beat, dur, [r, r + 7, r + 12], False, 1.0))
                elif tok == 'c':
                    ev.append((beat, min(dur, 0.3), [r, r + 7, r + 12], False, 0.95))
                elif tok == 'R':
                    ev.append((beat, min(dur, 0.24), [r], True, 0.85))
                elif tok.startswith('n'):
                    ev.append((beat, dur, [r + int(tok[1:])], False, 0.95))
                elif tok.startswith('m'):
                    ev.append((beat, min(dur, 0.24), [r + int(tok[1:])], True, 0.85))
        return ev

    def bass_events(self, gtr_ev):
        ev = []
        lo = self.f.get('bass_lo', 28)
        for s in self.sections:
            style = s.get('bass')
            if not style:
                continue
            b0, b1 = self.section_beats(s)
            if style == 'gtr':  # dobra a guitarra uma oitava abaixo
                for (beat, dur, notes, mute, vel) in gtr_ev:
                    if b0 <= beat < b1:
                        m = min(notes) - 12
                        while m < lo:
                            m += 12
                        ev.append((beat, max(dur, 0.2) if not mute else 0.25, m, vel))
                continue
            for bar in range(s['bars']):
                for st in range(16):
                    beat = b0 + bar * 4 + st / 4
                    deg, tones = self.chord_at(beat)
                    r = self.root_midi(deg, lo)
                    if style == 'root8' and st % 2 == 0:
                        m = r + (12 if (st == 14 and bar % 2 == 1) else 0)
                        ev.append((beat, 0.48, m, 1.0 if st % 4 == 0 else 0.85))
                    elif style == 'root16':
                        ev.append((beat, 0.24, r, 0.9 if st % 4 == 0 else 0.75))
                    elif style == 'octave' and st % 2 == 0:
                        ev.append((beat, 0.45, r + (12 if st % 4 == 2 else 0), 0.95))
                    elif style == 'offbeat' and st % 4 == 2:
                        ev.append((beat, 0.45, r, 1.0))
                    elif style == 'rolling' and st % 4 != 0:  # 16as sem o tempo (bumbo)
                        ev.append((beat, 0.22, r, 0.95 if st % 4 == 2 else 0.75))
                    elif style == 'whole' and st == 0:
                        ev.append((beat, 4.0, r, 1.0))
                    elif style == 'half' and st in (0, 8):
                        ev.append((beat, 2.0, r, 1.0))
                    elif style == 'walk' and st % 4 == 0:
                        q = st // 4
                        third = self.root_midi(deg + 2, lo)
                        fifth = self.root_midi(deg + 4, lo)
                        nd, _ = self.chord_at(beat + 4 - st / 4)
                        nxt = self.root_midi(nd, lo)
                        m = [r, third if third > r else third + 12, fifth if fifth > r else fifth + 12, nxt - 1 if nxt > r else nxt + 1][q]
                        ev.append((beat, 0.95, m, 1.0 if q == 0 else 0.85))
        return ev

    # ---------- melodias
    RHY = [
        [(0, 4), (4, 2), (6, 2), (8, 6), (14, 2), (16, 4), (20, 4), (24, 8)],
        [(0, 2), (2, 2), (4, 4), (8, 2), (10, 2), (12, 4), (16, 6), (22, 2), (24, 8)],
        [(0, 3), (3, 3), (6, 2), (8, 4), (12, 4), (16, 3), (19, 3), (22, 2), (24, 8)],
        [(0, 8), (8, 4), (12, 4), (16, 12), (28, 4)],
        [(0, 2), (2, 2), (4, 2), (6, 2), (8, 4), (12, 4), (16, 2), (18, 2), (20, 2), (22, 2), (24, 8)],
        [(2, 2), (4, 4), (8, 2), (10, 6), (18, 2), (20, 4), (24, 6), (30, 2)],
        [(0, 6), (6, 2), (8, 2), (10, 2), (12, 4), (16, 6), (22, 2), (24, 4), (28, 4)],
        [(0, 2), (2, 1), (3, 1), (4, 2), (6, 2), (8, 2), (10, 2), (12, 4), (16, 2), (18, 1), (19, 1), (20, 2), (22, 2), (24, 8)],
    ]

    def _scale_notes(self, lo, hi):
        return [m for m in range(lo, hi + 1) if m % 12 in self.pcs]

    def _pick(self, rng, prev, beat, strong, lo, hi, target_dir):
        deg, tones = self.chord_at(beat)
        cands = [m for m in self._scale_notes(lo, hi) if (m % 12 in tones or not strong)]
        if not cands:
            cands = self._scale_notes(lo, hi)
        want = prev + target_dir * (2 if not strong else 3)
        sc = [abs(m - want) + (0 if m != prev else 1.5) + rng.random() * 1.2 for m in cands]
        return cands[int(np.argmin(sc))]

    def make_melody(self, seed, bars, lo, hi, rhythm=None, rhythm_b=None):
        """frase de `bars` compassos (multiplo de 8): A A' B A'' (motivos de 2 compassos)"""
        rng = np.random.default_rng(seed)
        ra = self.RHY[rhythm if rhythm is not None else rng.integers(len(self.RHY))]
        rb = self.RHY[rhythm_b if rhythm_b is not None else rng.integers(len(self.RHY))]
        return {'ra': ra, 'rb': rb, 'seed': seed, 'lo': lo, 'hi': hi, 'bars': bars}

    def melody_events(self, mel, b0, b1):
        rng = np.random.default_rng(mel['seed'])
        lo, hi = mel['lo'], mel['hi']
        ev = []
        prev = (lo + hi) // 2
        bars = int((b1 - b0) / 4)
        plan = ['A', 'A2', 'B', 'A3']
        motifA = None
        for blk in range(0, bars, 2):
            kind = plan[(blk // 2) % 4]
            base = b0 + blk * 4
            if kind in ('A', 'B') or motifA is None:
                rhythm = mel['ra'] if kind != 'B' else mel['rb']
                notes = []
                n = len(rhythm)
                for i, (st, du) in enumerate(rhythm):
                    beat = base + st / 4
                    strong = st % 4 == 0 or du >= 4
                    direction = 1 if i < n / 2 else -1
                    if kind == 'B':
                        direction = -direction
                    p = self._pick(rng, prev, beat, strong, lo, hi, direction)
                    notes.append((st, du, p))
                    prev = p
                if kind == 'A':
                    motifA = notes
            else:
                # A' / A'': mesmo ritmo e contorno, transposto pra harmonia nova
                sn = self._scale_notes(lo - 12, hi + 12)
                first = motifA[0][2]
                deg, tones = self.chord_at(base)
                cands = [m for m in sn if m % 12 in tones and lo <= m <= hi]
                start = min(cands, key=lambda m: abs(m - first)) if cands else first
                shift = sn.index(start) - sn.index(first) if first in sn and start in sn else 0
                notes = []
                for i, (st, du, p) in enumerate(motifA):
                    j = sn.index(p) + shift if p in sn else 0
                    m = sn[min(max(j, 0), len(sn) - 1)]
                    beat = base + st / 4
                    _, tones = self.chord_at(beat)
                    if (st % 4 == 0 or du >= 4) and m % 12 not in tones:
                        near = [x for x in sn if x % 12 in tones]
                        m = min(near, key=lambda x: abs(x - m))
                    while m > hi:
                        m -= 12
                    while m < lo:
                        m += 12
                    notes.append((st, du, m))
                if kind == 'A3':
                    # cadencia: ultima nota longa na tonica do acorde
                    st, du, m = notes[-1]
                    _, tones = self.chord_at(base + st / 4)
                    root = [x for x in sn if x % 12 == tones[0]]
                    notes[-1] = (st, du, min(root, key=lambda x: abs(x - m)))
                prev = notes[-1][2]
            for st, du, p in notes:
                beat = base + st / 4
                if beat < b1:
                    ev.append((beat, du / 4, p))
        return ev

    def solo_events(self, seed, b0, b1, lo, hi, scale='penta'):
        rng = np.random.default_rng(seed)
        if scale == 'penta':
            minor = self.f['scale'] in ('minor', 'harm', 'phryg', 'dorian')
            ints = [0, 3, 5, 7, 10] if minor else [0, 2, 4, 7, 9]
            pcs = [(self.key + i) % 12 for i in ints]
        else:
            pcs = self.pcs
        notes = [m for m in range(lo, hi + 1) if m % 12 in pcs]
        ev = []
        beat = b0
        i = len(notes) // 2
        while beat < b1 - 0.5:
            phrase_len = rng.choice([2, 4, 4, 6])
            step = rng.choice([0.25, 0.25, 0.5, 0.25]) if self.bpm < 150 else rng.choice([0.25, 0.5, 0.5])
            direction = rng.choice([-1, 1])
            pb = beat
            while pb < min(beat + phrase_len, b1 - 0.5):
                if rng.random() < 0.2:
                    direction = -direction
                i = int(np.clip(i + direction * rng.choice([1, 1, 2]), 0, len(notes) - 1))
                if i in (0, len(notes) - 1):
                    direction = -direction
                ev.append((pb, step, notes[i]))
                pb += step
            # fecha a frase com nota longa (bend)
            _, tones = self.chord_at(pb)
            ct = [m for m in notes if m % 12 in tones] or notes
            tgt = min(ct, key=lambda m: abs(m - notes[i]))
            ev.append((pb, 1.5, tgt, 'bend'))
            beat = pb + 2.0
            beat = math.ceil(beat * 2) / 2
        return ev

    def chord_voicings(self, b0, b1, lo=52, every=4, sevenths=False):
        """acordes em posicao fechada com conducao de vozes"""
        ev = []
        prev = None
        beat = b0
        while beat < b1:
            deg, tones = self.chord_at(beat)
            tones = self.chord_tones(deg, 4 if sevenths else 3)
            best = None
            for inv in range(len(tones)):
                v = []
                base = lo
                for k in range(len(tones)):
                    pc = tones[(inv + k) % len(tones)]
                    m = base + ((pc - base) % 12)
                    v.append(m)
                    base = m + 1
                cost = sum(abs(a - b) for a, b in zip(v, prev)) if prev else abs(v[0] - lo - 4)
                if best is None or cost < best[0]:
                    best = (cost, v)
            prev = best[1]
            ev.append((beat, every, prev))
            beat += every
        return ev


# ------------------------------------------------------------------ instrumentos
def render_rhythm_gtr(song, ev, kind='hi', gain=30, takes=2, width=0.85, bright=5200, clean=False):
    rng = song.rng
    out = np.zeros((2, song.n), np.float32)
    cache = {}
    for take in range(takes):
        di = np.zeros(song.n, np.float32)
        for (beat, dur, notes, mute, vel) in ev:
            t0 = song.t(beat) + rng.normal(0, song.human * 0.8) + take * 0.003
            for si, m in enumerate(sorted(notes)):
                key = (m, round(dur, 2), mute, int(rng.integers(3)), take)
                if key not in cache:
                    d = song.t(dur) + (0.02 if mute else 0.05)
                    s = ks(float(mtof(m)) * 2 ** (rng.normal(0, 3) / 1200), d, rng,
                           decay=0.18 if mute else (2.2 if not clean else 3.0), bright=0.45 if mute else 0.75,
                           pick=0.12 + 0.1 * rng.random(), damp_lp=0.8 if mute else 1.0)
                    cache[key] = fade_edges(s, 0.001, 0.012)
                s = cache[key]
                i = int(max(t0 + si * (0.006 if not mute else 0.002), 0) * SR)
                e = min(song.n, i + len(s))
                if i < song.n:
                    di[i:e] += s[:e - i] * vel * (0.7 if mute else 1.0)
        di /= (np.max(np.abs(di)) + 1e-6)
        if clean:
            wet = amp_sim(di, gain, 'crunch', bright) if kind == 'crunch' else hp(lp(di, 7000), 90)
        else:
            wet = amp_sim(di, gain, kind, bright)
        p = (-width if take % 2 == 0 else width) if takes > 1 else 0
        out += pan2(wet, p)
    return out


def render_bass(song, ev, kind='rock'):
    rng = song.rng
    b = np.zeros(song.n, np.float32)
    for (beat, dur, m, vel) in ev:
        t0 = song.t(beat) + rng.normal(0, song.human * 0.5)
        d = song.t(dur)
        f = float(mtof(m))
        n = int((d + 0.04) * SR)
        if kind == 'rock':
            s = ks(f, d + 0.04, rng, decay=1.4, bright=0.55, pick=0.2) * 1.0
            s += sine(np.full(n, f)) * 0.35 * env_adsr(n, 0.003, 0.4, 0.7, 0.03, d)
        elif kind in ('synth', 'reese', 'acid'):
            fr = np.full(n, f)
            o = saw(fr) * 0.6 + saw(fr * 1.006) * 0.4 if kind != 'acid' else square(fr, 0.5)
            ev_f = np.exp(-np.arange(n) / SR / (0.09 if kind != 'reese' else 0.4))
            o = lp(o, 4500) * ev_f + lp(o, 450) * (1 - ev_f)
            s = o * 0.8 + sine(fr * 0.5 if kind == 'reese' else fr) * 0.5
            s = s * env_adsr(n, 0.004, 0.25, 0.75, 0.03, d)
        elif kind == 'chip':
            fr = np.full(n, f)
            s = tri(fr) * env_adsr(n, 0.001, 0.2, 0.8, 0.02, d)
        else:  # sub
            s = sine(np.full(n, f)) * env_adsr(n, 0.005, 0.3, 0.8, 0.05, d)
        s = fade_edges(s[:n].astype(np.float32), 0.001, 0.015)
        i = int(max(t0, 0) * SR)
        e = min(song.n, i + len(s))
        if i < song.n:
            b[i:e] += s[:e - i] * vel
    b /= (np.max(np.abs(b)) + 1e-6)
    if kind == 'rock':
        b = drive(b, 2.2, 0.05)
        b = lp(b, 2800, 2)
        b = peak(b, 800, 3, 1)
    elif kind in ('synth', 'reese', 'acid'):
        b = drive(b, 2.8, 0.1)
        b = lp(b, 5000, 2)
    b = hp(b, 32, 2)
    st = pan2(b, 0)
    return compress(st, -16, 4, 0.01)


def osc_lead(freqs, kind, rng):
    if kind == 'gtr':
        return saw(freqs) * 0.6 + square(freqs, 0.5) * 0.4
    if kind == 'saw':
        return supersaw(freqs, 5, 0.12, rng)
    if kind == 'square':
        return square(freqs, 0.5)
    if kind == 'pulse':
        return square(freqs, 0.25)
    if kind == 'tri':
        return tri(freqs)
    return saw(freqs)


def render_lead(song, ev, kind='gtr', vib=0.25, glide=0.012, harm=None):
    """ev: (beat, dur, midi[, 'bend']); kind gtr/saw/square/pulse"""
    rng = song.rng
    buf = np.zeros(song.n, np.float32)
    prev_end, prev_f = -1, None
    for e in ev:
        beat, dur, m = e[0], e[1], e[2]
        bend = len(e) > 3 and e[3] == 'bend'
        t0 = song.t(beat)
        d = song.t(dur)
        n = int((d + 0.05) * SR)
        tt = np.arange(n) / SR
        f = float(mtof(m))
        semis = np.zeros(n)
        if prev_f is not None and abs(t0 - prev_end) < 0.03 and glide and abs(12 * math.log2(prev_f / f)) <= 3:
            semis += 12 * math.log2(prev_f / f) * np.exp(-tt / glide)
        if bend:
            semis += -2.0 * np.exp(-tt / 0.07)
        if d > 0.22:
            vv = np.clip((tt - 0.18) / 0.25, 0, 1) * vib
            semis += vv * np.sin(2 * np.pi * 5.6 * tt)
        fr = f * 2 ** (semis / 12)
        o = osc_lead(fr, kind, rng)
        env = env_adsr(n, 0.006 if kind != 'square' else 0.002, 0.3, 0.85, 0.06, d)
        s = fade_edges((o * env).astype(np.float32), 0.001, 0.02)
        i = int(max(t0, 0) * SR)
        e2 = min(song.n, i + len(s))
        if i < song.n:
            buf[i:e2] += s[:e2 - i]
        prev_end, prev_f = t0 + d, f
    buf /= (np.max(np.abs(buf)) + 1e-6)
    if kind == 'gtr':
        x = amp_sim(buf, 45, 'hi', 6200)
        x = peak(x, 1500, 2, 1)
    elif kind == 'saw':
        x = lp(buf, 6500)
    elif kind in ('square', 'pulse'):
        x = lp(buf, 9000)
    else:
        x = buf
    st = pan2(x, 0)
    st = delay(st, song.beat * 0.75, 0.3, 0.22)
    return st


def render_pluck(song, ev, bright=5000, dec=0.18, kind='saw', width=0.5):
    """ev: (beat, dur, midi)"""
    rng = song.rng
    L = np.zeros(song.n, np.float32)
    R = np.zeros(song.n, np.float32)
    for k, (beat, dur, m) in enumerate(ev):
        t0 = song.t(beat)
        d = song.t(dur)
        n = int((d + dec + 0.05) * SR)
        fr = np.full(n, float(mtof(m)))
        o = saw(fr) + saw(fr * 1.004) * 0.6 if kind == 'saw' else square(fr, 0.3)
        ef = np.exp(-np.arange(n) / SR / dec)
        o = lp(o, bright) * ef + lp(o, 600) * (1 - ef)
        o *= env_adsr(n, 0.002, dec * 1.5, 0.15, 0.05, d)
        s = fade_edges(o.astype(np.float32), 0.001, 0.02)
        i = int(t0 * SR)
        e = min(song.n, i + len(s))
        if i < song.n:
            g = 0.5 + width * 0.5 * (1 if k % 2 else -1)
            L[i:e] += s[:e - i] * (1 - g + 0.5)
            R[i:e] += s[:e - i] * (g + 0.5)
    st = np.stack([L, R])
    st = delay(st, song.beat * 0.75, 0.35, 0.3)
    return st


def render_pad(song, ev, kind='pad', cutoff=2600, attack=0.35):
    rng = song.rng
    mono = np.zeros(song.n, np.float32)
    for (beat, dur, notes) in ev:
        t0 = song.t(beat)
        d = song.t(dur)
        n = int((d + 0.9) * SR)
        acc = np.zeros(n, np.float32)
        for m in notes:
            fr = np.full(n, float(mtof(m)))
            if kind == 'choir':
                vib = 1 + 0.004 * np.sin(2 * np.pi * 5 * np.arange(n) / SR + rng.random() * 6)
                acc += supersaw(fr * vib, 5, 0.1, rng)
            elif kind == 'organ':
                acc += sine(fr) + 0.5 * sine(fr * 2) + 0.3 * sine(fr * 3) + 0.2 * sine(fr * 4)
            else:
                acc += supersaw(fr, 7, 0.2, rng)
        acc *= env_adsr(n, attack, 1.0, 0.85, 0.7, d)
        s = fade_edges(acc, 0.001, 0.05)
        i = int(t0 * SR)
        e = min(song.n, i + len(s))
        if i < song.n:
            mono[i:e] += s[:e - i]
    if kind == 'choir':
        # formantes de "aaah" e "ooo" misturados
        a = bp(mono, 650, 900, 2) * 1.0 + bp(mono, 1000, 1300, 2) * 0.7 + bp(mono, 2300, 2700, 2) * 0.35
        o = bp(mono, 450, 650, 2) * 1.0 + bp(mono, 750, 950, 2) * 0.6 + bp(mono, 2300, 2600, 2) * 0.2
        x = a * 0.6 + o * 0.4
    elif kind == 'organ':
        x = lp(mono, 5000)
    else:
        x = lp(mono, cutoff, 2)
    st = chorus(x, rng, 0.003, 0.5, 0.012, 0.5)
    return st


def render_riser(song, b0, b1, kind='up'):
    n = song.n
    out = np.zeros((2, n), np.float32)
    t0, t1 = int(song.t(b0) * SR), int(song.t(b1) * SR)
    m = t1 - t0
    if m <= 0:
        return out
    nz = noise(m, song.rng)
    ramp = np.linspace(0, 1, m).astype(np.float32)
    if kind == 'down':
        ramp = ramp[::-1]
    a = hp(nz, 6000, 2)
    b = lp(nz, 900, 2)
    x = (a * ramp + b * (1 - ramp)) * (ramp ** 2 if kind == 'up' else ramp)
    out[0, t0:t1] = x
    out[1, t0:t1] = np.roll(x, 300)
    return out


def sidechain(song, st, depth=0.6, rel=0.18):
    n = st.shape[1]
    g = np.ones(n, np.float32)
    L = int(rel * 2.5 * SR)
    shape = 1 - depth * np.exp(-np.arange(L) / SR / rel * 2.2)
    for tk in song.kick_times:
        i = int(tk * SR)
        if 0 <= i < n:
            e = min(n, i + L)
            g[i:e] = np.minimum(g[i:e], shape[:e - i])
    return st * g


def master(song, buses, levels, alvo=-11.5):
    mix = np.zeros((2, song.n), np.float32)
    for k, st in buses.items():
        if st is None or not np.any(st):
            continue
        lv = levels.get(k, -20)
        mix += st * 10 ** ((lv - rms_active(st)) / 20)
    mix = np.stack([hp(c, 28, 2) for c in mix])
    mix = compress(mix, rms_db(mix) + 4, 2.0, 0.03)
    # loudness alvo e limitador
    for _ in range(2):
        l = lufs(mix)
        mix = mix * 10 ** ((alvo - l) / 20)
        mix = limiter(mix, -1.0)
    # pico real (entre amostras, como o mp3 vai reconstruir): no maximo -1.2 dBTP
    import scipy.signal as _ss
    tp = max(np.max(np.abs(_ss.resample_poly(c, 4, 1))) for c in mix)
    lim = 10 ** (-1.2 / 20)
    if tp > lim:
        mix = mix * (lim / tp)
    # fim suave
    fo = int(2.5 * SR)
    mix[:, -fo:] *= np.linspace(1, 0, fo) ** 2
    return mix
