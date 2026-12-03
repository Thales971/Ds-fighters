"""DS Fighters — sintetizador das trilhas originais (sem amostras de terceiros).

Tudo aqui e gerado por matematica: bateria (osciladores e ruido), baixo e
guitarras (corda Karplus-Strong + amplificador e caixa simulados), sintetizadores
(osciladores com PolyBLEP), coral (formantes) e efeitos (reverb, delay, chorus,
compressor e limitador). Nenhum som gravado de ninguem.
"""
import math
from functools import lru_cache

import numpy as np
import scipy.signal as ss
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d

SR = 44100


def mtof(m):
    return 440.0 * 2.0 ** ((np.asarray(m, dtype=np.float64) - 69.0) / 12.0)


# ------------------------------------------------------------------ filtros
@lru_cache(maxsize=512)
def _sos(kind, f1, f2, order):
    nyq = SR / 2
    if kind == 'bp':
        return ss.butter(order, [max(f1, 10) / nyq, min(f2, nyq * 0.95) / nyq], 'bandpass', output='sos')
    return ss.butter(order, min(max(f1, 10), nyq * 0.95) / nyq, kind, output='sos')


def lp(x, fc, order=2):
    return ss.sosfilt(_sos('low', float(round(fc, 1)), 0.0, order), x).astype(np.float32)


def hp(x, fc, order=2):
    return ss.sosfilt(_sos('high', float(round(fc, 1)), 0.0, order), x).astype(np.float32)


def bp(x, f1, f2, order=2):
    return ss.sosfilt(_sos('bp', float(round(f1, 1)), float(round(f2, 1)), order), x).astype(np.float32)


@lru_cache(maxsize=256)
def _peak(f0, gain_db, q):
    a = 10 ** (gain_db / 40)
    w = 2 * math.pi * f0 / SR
    al = math.sin(w) / (2 * q)
    b = [1 + al * a, -2 * math.cos(w), 1 - al * a]
    aa = [1 + al / a, -2 * math.cos(w), 1 - al / a]
    return np.array(b) / aa[0], np.array(aa) / aa[0]


def peak(x, f0, gain_db, q=1.0):
    b, a = _peak(float(f0), float(gain_db), float(q))
    return ss.lfilter(b, a, x).astype(np.float32)


@lru_cache(maxsize=64)
def _shelf(f0, gain_db, high):
    a = 10 ** (gain_db / 40)
    w = 2 * math.pi * f0 / SR
    cw, sw = math.cos(w), math.sin(w)
    al = sw / 2 * math.sqrt(2)
    s = 2 * math.sqrt(a) * al
    if high:
        b = [a * ((a + 1) + (a - 1) * cw + s), -2 * a * ((a - 1) + (a + 1) * cw), a * ((a + 1) + (a - 1) * cw - s)]
        aa = [(a + 1) - (a - 1) * cw + s, 2 * ((a - 1) - (a + 1) * cw), (a + 1) - (a - 1) * cw - s]
    else:
        b = [a * ((a + 1) - (a - 1) * cw + s), 2 * a * ((a - 1) - (a + 1) * cw), a * ((a + 1) - (a - 1) * cw - s)]
        aa = [(a + 1) + (a - 1) * cw + s, -2 * ((a - 1) + (a + 1) * cw), (a + 1) + (a - 1) * cw - s]
    return np.array(b) / aa[0], np.array(aa) / aa[0]


def shelf(x, f0, gain_db, high=True):
    b, a = _shelf(float(f0), float(gain_db), bool(high))
    return ss.lfilter(b, a, x).astype(np.float32)


# ------------------------------------------------------------------ osciladores
def _blep(t, dt):
    out = np.zeros_like(t)
    m = t < dt
    x = t[m] / dt[m]
    out[m] = x + x - x * x - 1.0
    m = t > 1.0 - dt
    x = (t[m] - 1.0) / dt[m]
    out[m] = x * x + x + x + 1.0
    return out


def phase(freq, ph0=0.0):
    dt = np.broadcast_to(np.asarray(freq, np.float64) / SR, np.shape(freq)).copy()
    ph = (np.cumsum(dt) + ph0) % 1.0
    return ph, dt


def saw(freq, ph0=0.0):
    ph, dt = phase(freq, ph0)
    return (2.0 * ph - 1.0 - _blep(ph, dt)).astype(np.float32)


def square(freq, pw=0.5, ph0=0.0):
    ph, dt = phase(freq, ph0)
    a = 2.0 * ph - 1.0 - _blep(ph, dt)
    ph2 = (ph + pw) % 1.0
    b = 2.0 * ph2 - 1.0 - _blep(ph2, dt)
    return (0.5 * (a - b)).astype(np.float32)


def sine(freq, ph0=0.0):
    ph, _ = phase(freq, ph0)
    return np.sin(2 * np.pi * ph).astype(np.float32)


def tri(freq):
    ph, _ = phase(freq)
    return (2 * np.abs(2 * ph - 1) - 1).astype(np.float32)


def supersaw(freq, voices=7, detune=0.18, rng=None):
    rng = rng or np.random.default_rng(1)
    n = len(freq) if np.ndim(freq) else 1
    out = np.zeros(n, np.float32)
    spread = np.linspace(-1, 1, voices)
    for s in spread:
        cents = s * detune * 100 * (0.6 + 0.4 * abs(s))
        out += saw(freq * 2 ** (cents / 1200), rng.random()) * (1.0 if s == 0 else 0.7)
    return out / (1 + 0.7 * (voices - 1)) * 1.6


def noise(n, rng):
    return rng.standard_normal(n).astype(np.float32)


def env_adsr(n, a, d, s, r, gate):
    """n amostras; gate = duracao (s) da nota antes do release"""
    t = np.arange(n, dtype=np.float32) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    if r > 0:
        rel = np.clip((t - gate) / r, 0, None)
        e = np.where(t > gate, e * np.exp(-rel * 5), e)
    return e.astype(np.float32)


def fade_edges(x, fi=0.002, fo=0.01):
    a, b = int(fi * SR), int(fo * SR)
    if len(x) > a + b:
        if a:
            x[:a] *= np.linspace(0, 1, a, dtype=np.float32)
        if b:
            x[-b:] *= np.linspace(1, 0, b, dtype=np.float32)
    return x


# ------------------------------------------------------------------ corda (Karplus-Strong)
def ks(freq, dur, rng, decay=2.5, bright=0.6, pick=0.18, damp_lp=1.0):
    """corda dedilhada; decay = tempo (s) ate -60 dB"""
    n = max(int(dur * SR), 64)
    p_true = SR / freq
    N = max(int(p_true), 4)
    exc = noise(N + 1, rng)
    # palheta mais escura/clara
    k = 1.0 - bright
    for _ in range(2):
        exc = exc * (1 - k) + np.concatenate([[0], exc[:-1]]) * k
    pp = max(1, int(N * pick))
    exc = exc - np.roll(exc, pp) * 0.7
    exc /= (np.max(np.abs(exc)) + 1e-6)
    total = int(n * N / p_true) + N + 2
    y = np.zeros(total, np.float32)
    y[:N + 1] = exc
    g = 0.001 ** (1.0 / (freq * decay))
    w = 0.5 * damp_lp
    b = N + 1
    while b < total:
        e = min(b + N, total)
        ln = e - b
        y[b:e] = g * ((1 - w) * y[b - N:b - N + ln] + w * y[b - N - 1:b - N - 1 + ln])
        b = e
    # corrige a afinacao (N inteiro) reamostrando
    ratio = N / p_true
    idx = np.arange(n) * ratio
    idx = idx[idx < total - 1]
    out = np.interp(idx, np.arange(total), y).astype(np.float32)
    if len(out) < n:
        out = np.pad(out, (0, n - len(out)))
    return out


# ------------------------------------------------------------------ efeitos
def make_ir(t60, rng, pre=0.01, bright=6000, dark=1800, er=0.35, size=1.0):
    n = int((t60 * 1.1 + pre) * SR)
    t = np.arange(n) / SR
    outs = []
    for ch in range(2):
        nz = noise(n, rng)
        a = lp(nz, bright, 1)
        b = lp(nz, dark, 1)
        mix = np.clip(t / max(t60, 0.1), 0, 1).astype(np.float32)
        tail = (a * (1 - mix) + b * mix) * np.exp(-6.9 * t / t60).astype(np.float32)
        # reflexoes iniciais
        early = np.zeros(n, np.float32)
        for _ in range(12):
            d = int((pre + rng.random() * 0.06 * size) * SR)
            if d < n:
                early[d] += (rng.random() * 2 - 1) * er
        p = int(pre * SR)
        tail[:p] = 0
        ir = tail * 0.25 + early
        outs.append(ir)
    ir = np.stack(outs)
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True)).mean()


def reverb(st, ir, wet):
    """st: (2,n) -> (2,n)"""
    out = np.zeros_like(st)
    for ch in range(2):
        out[ch] = ss.fftconvolve(st[ch], ir[ch])[:st.shape[1]]
    return st + out * wet


def delay(st, secs, fb=0.35, wet=0.3, lpf=3500, pingpong=True):
    d = int(secs * SR)
    n = st.shape[1]
    out = np.zeros_like(st)
    tap = st.copy()
    g = wet
    for k in range(1, 7):
        sh = d * k
        if sh >= n:
            break
        tap = np.stack([lp(tap[0], lpf, 1), lp(tap[1], lpf, 1)])
        src = tap[::-1] if (pingpong and k % 2) else tap
        out[:, sh:] += src[:, :n - sh] * g
        g *= fb
    return st + out


def chorus(x, rng, depth=0.004, rate=0.8, base=0.012, mix=0.5):
    """mono -> (2,n) com modulacao diferente em cada lado"""
    n = len(x)
    t = np.arange(n) / SR
    outs = []
    for ch in range(2):
        mod = base + depth * np.sin(2 * np.pi * rate * t + ch * np.pi / 2 + rng.random())
        idx = np.arange(n) - mod * SR
        wetv = np.interp(idx, np.arange(n), x, left=0).astype(np.float32)
        outs.append(x * (1 - mix) + wetv * mix)
    return np.stack(outs)


def drive(x, gain, asym=0.08):
    return (np.tanh(gain * x + asym) - math.tanh(asym)).astype(np.float32)


def amp_sim(x, gain=30.0, kind='hi', bright=5200):
    """amplificador valvulado + caixa 4x12 simulados"""
    x = hp(x, 110 if kind != 'fuzz' else 70, 2)
    if kind == 'hi':
        x = peak(x, 800, 6, 0.8)
        x = drive(x, gain)
        x = hp(x, 60, 1)
        x = drive(x * 1.8, 1.0, 0.0) * 0.8
    elif kind == 'crunch':
        x = peak(x, 1000, 4, 0.7)
        x = drive(x, gain * 0.25, 0.15)
    elif kind == 'fuzz':
        x = drive(x, gain * 1.5, 0.25)
        x = np.sign(x) * np.minimum(np.abs(x) * 1.4, 1.0)
        x = lp(x, 3500, 2)
    # caixa
    x = hp(x, 80, 2)
    x = lp(x, bright, 4)
    x = peak(x, 420, -3.5, 1.0)
    x = peak(x, 2400, 3.0, 1.2)
    x = peak(x, 120, 2.0, 0.9)
    return x.astype(np.float32)


def compress(st, thr_db=-18, ratio=3.0, win=0.02, makeup=0.0):
    mono = np.mean(st ** 2, axis=0)
    lvl = np.sqrt(np.maximum(uniform_filter1d(mono, max(3, int(win * SR))), 1e-12))
    ldb = 20 * np.log10(lvl + 1e-9)
    over = np.maximum(ldb - thr_db, 0)
    gdb = -over * (1 - 1 / ratio) + makeup
    g = 10 ** (gdb / 20)
    g = uniform_filter1d(g, max(3, int(0.01 * SR)))
    return (st * g).astype(np.float32)


def limiter(st, ceiling_db=-1.0, look=0.004):
    c = 10 ** (ceiling_db / 20)
    pk = np.max(np.abs(st), axis=0)
    w = max(3, int(look * SR)) | 1
    pk = maximum_filter1d(pk, w)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    g = minimum_filter1d(g, w)
    g = uniform_filter1d(g, w)
    # liberacao suave: segura o ganho ~40 ms antes de voltar (sem distorcer graves)
    r = int(0.04 * SR) | 1
    g = uniform_filter1d(minimum_filter1d(g, r), r)
    out = st * g
    return np.clip(out, -c, c).astype(np.float32)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(np.asarray(x, np.float64) ** 2)) + 1e-12)


def rms_active(x, win=0.2):
    """RMS so dos trechos em que o instrumento toca (ignora o silencio)"""
    x = np.asarray(x, np.float64)
    m = np.mean(x ** 2, axis=0) if x.ndim == 2 else x ** 2
    w = int(win * SR)
    k = len(m) // w
    if k == 0:
        return rms_db(x)
    fr = m[:k * w].reshape(k, w).mean(axis=1)
    top = np.max(fr)
    if top <= 0:
        return -120.0
    act = fr[fr > top * 10 ** (-40 / 10)]
    return float(10 * np.log10(np.mean(act) + 1e-12))


def set_rms(x, target_db):
    if not np.any(x):
        return x
    return (x * 10 ** ((target_db - rms_db(x)) / 20)).astype(np.float32)


def pan2(x, pan):
    a = (pan + 1) * math.pi / 4
    return np.stack([x * math.cos(a), x * math.sin(a)]).astype(np.float32)


# ------------------------------------------------------------------ medicao de loudness (BS.1770)
def lufs(st):
    """integrado, com gate (aproximacao fiel ao BS.1770-4)"""
    x = st.astype(np.float64)
    # filtro K: shelf alto +4 dB em 1681 Hz e passa-alta 38 Hz (RLB)
    y = np.stack([ss.lfilter(*_shelf(1681.97, 3.99984, True), c) for c in x])
    y = np.stack([hp(c, 38.0, 2) for c in y])
    blk = int(0.4 * SR)
    hop = int(0.1 * SR)
    ms = []
    for s in range(0, y.shape[1] - blk, hop):
        ms.append(np.sum(np.mean(y[:, s:s + blk] ** 2, axis=1)))
    ms = np.array(ms)
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    ms = ms[l > -70]
    rel = -0.691 + 10 * np.log10(np.mean(ms) + 1e-12) - 10
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    return float(-0.691 + 10 * np.log10(np.mean(ms[l > rel]) + 1e-12))
