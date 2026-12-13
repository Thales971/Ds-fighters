/* DS Fighters — faixas procedurais.
   Nada de mp3: cada música é um punhado de números (tom, modo, BPM, ritmo).
   O WebAudio monta a faixa na hora. O mesmo compositor enche um buffer
   offline para as amostras. Sem arquivo de áudio, sem pulo de volume. */
(function (root) {
  const STYLES = [
    ['metal', 20], ['rock', 16], ['chip', 15], ['synth', 15], ['sombrio', 14],
    ['menu', 6], ['vitoria', 4], ['derrota', 4], ['chefe-kernor', 3], ['chefe-nucleo', 3],
  ];
  const MODES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
  };
  const KEYS = ['C', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const KEY_SEMI = { C: 0, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const NOUNS = {
    metal: ['Serra Quente', 'Fornalha', 'Martelo Surdo', 'Eixo Partido', 'Corrente Viva', 'Bigorna', 'Dente de Aço', 'Caldeira', 'Parafuso Solto', 'Lingote', 'Válvula', 'Engrenagem Torta', 'Faísca Grossa', 'Prensa', 'Rebite', 'Forja Aberta', 'Limalha', 'Pistão', 'Tenaz', 'Alto-forno'],
    rock: ['Ringue Aberto', 'Microfone Caído', 'Solo de Garagem', 'Bateria Suada', 'Refrão Sem Freio', 'Palco Pequeno', 'Cabo Emendado', 'Amplificador', 'Grito no Coro', 'Pé na Caixa', 'Corda Solta', 'Retorno', 'Bis', 'Platéia de Pé', 'Riff Teimoso', 'Encore'],
    chip: ['Moeda no Ar', 'Fase Secreta', 'Vida Extra', 'Pixel Correndo', 'Chefe de Fase', 'Continua?', 'Placar Alto', 'Túnel Bônus', 'Nave Torta', 'Bloco Quebrado', '1UP', 'Labirinto', 'Canhão', 'Estrela Curta', 'Arcade da Esquina'],
    synth: ['Avenida Violeta', 'Neon Molhado', 'Retrovisor', 'Madrugada Rosa', 'Grade de Luz', 'Teto do Carro', 'Horizonte', 'Letreiro', 'Vidro Fumê', 'Pista Vazia', 'Rádio Pirata', 'Posto 24h', 'Viaduto', 'Farol Alto', 'Cidade Baixa'],
    sombrio: ['Corredor Apagado', 'Última Luz', 'Chave na Mesa', 'Janela Suja', 'Passo no Mármore', 'Carta sem Remetente', 'Relógio Parado', 'Cadeira Vazia', 'Chuva no Beiral', 'Arquivo Morto', 'Vela Curta', 'Porta Entreaberta', 'Eco no Poço', 'Página Dobrada'],
    menu: ['Antes do Round', 'Tela de Título', 'Espera no Vestiário', 'Moeda na Ficha', 'Luz da Cabine', 'Nome na Fita'],
    vitoria: ['Braço Erguido', 'Cinto Novo', 'Grito Curto', 'Foto do Pódio'],
    derrota: ['Volta pro Vestiário', 'Lona', 'Contagem Encerrada', 'Toalha no Ombro'],
    'chefe-kernor': ['Olho do Núcleo', 'Muralha de Servidores', 'Pânico do Núcleo'],
    'chefe-nucleo': ['O Último Deploy', 'Quem Bebe a Cidade', 'Ninguém Voltou'],
  };
  const TAILS = ['no escuro', 'sem pedido', 'até o fim', 'em looping', 'de madrugada', 'no último round', 'com a cidade acesa', 'baixo da chuva', 'na corda bamba', 'sem plateia'];
  const PROGRESS = {
    metal: [[0, 6, 5, 4], [0, 3, 5, 6], [0, 7, 3, 4]],
    rock: [[0, 5, 3, 4], [0, 4, 5, 3], [0, 6, 4, 5]],
    chip: [[0, 3, 4, 5], [0, 4, 0, 5], [0, 5, 3, 4]],
    synth: [[0, 5, 3, 4], [0, 3, 4, 4], [0, 6, 5, 3]],
    sombrio: [[0, 5, 3, 4], [0, 6, 5, 3], [0, 3, 4, 6]],
    menu: [[0, 4, 5, 3], [0, 5, 4, 0]],
    vitoria: [[0, 3, 4, 0], [0, 4, 5, 0]],
    derrota: [[0, 6, 5, 3], [0, 5, 6, 0]],
    'chefe-kernor': [[0, 1, 6, 5], [0, 6, 1, 4]],
    'chefe-nucleo': [[0, 5, 6, 3], [0, 1, 5, 6]],
  };
  const DRUMS = {
    metal: ['k.k.s.k.k.k.s.kk', 'k.k.s..hk.k.s.k.', 'kk.kk.s.k.k.s..h'],
    rock: ['k.s.k.s.k.s.k.s.', 'k...s.k.k...s...', 'k.k.s..hk...s.h.'],
    chip: ['k.s.k.s.k.s.k.s.', 'k...s...k...s...', 'k.k.s.k.k.k.s.k.'],
    synth: ['k...s...k...s...', 'k..hs..hk..hs..h', 'k...s.k.k...s...'],
    sombrio: ['k.......s.......', 'k...s.......s...', 'k..........s....'],
    menu: ['k...s...k...s...', 'k.......s.......'],
    vitoria: ['k.s.k.s.k.k.s...', 'k.k.s.k.k.s.k.s.'],
    derrota: ['k.......s.......', 'k...s.......s...'],
    'chefe-kernor': ['kk.kk.s.kk.ks.k.', 'k.kk.s.kk.kk.s.k'],
    'chefe-nucleo': ['k...s..hk...s...', 'k.k.s...k...s..h'],
  };
  const MODE_FOR = {
    metal: ['minor', 'phrygian', 'dorian'],
    rock: ['mixolydian', 'major', 'dorian'],
    chip: ['major', 'mixolydian', 'minor'],
    synth: ['minor', 'dorian', 'mixolydian'],
    sombrio: ['minor', 'dorian', 'phrygian'],
    menu: ['major', 'mixolydian', 'dorian'],
    vitoria: ['major', 'mixolydian'],
    derrota: ['minor', 'phrygian'],
    'chefe-kernor': ['phrygian', 'minor'],
    'chefe-nucleo': ['phrygian', 'dorian'],
  };
  const BPM = {
    metal: [150, 8], rock: [112, 4], chip: [132, 6], synth: [96, 3], sombrio: [66, 2],
    menu: [100, 4], vitoria: [128, 4], derrota: [72, 2], 'chefe-kernor': [168, 6], 'chefe-nucleo': [84, 2],
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const tracks = [];
  STYLES.forEach(([style, count]) => {
    for (let i = 0; i < count; i++) {
      const modes = MODE_FOR[style];
      const bpm0 = BPM[style];
      const noun = NOUNS[style][i];
      tracks.push({
        id: style + '-' + (i + 1),
        name: noun + ' ' + TAILS[(i * 5 + style.length) % TAILS.length],
        style,
        bpm: bpm0[0] + (i % 7) * bpm0[1],
        key: KEYS[(i * 3 + style.length) % KEYS.length],
        mode: modes[i % modes.length],
        prog: i % PROGRESS[style].length,
        drum: i % DRUMS[style].length,
        swing: style === 'synth' || style === 'sombrio' ? 0.14 : 0,
        seed: (i + 1) * 1009 + hash(style),
      });
    }
  });

  function midi(track, degree, oct) {
    const scale = MODES[track.mode] || MODES.minor;
    const semi = (KEY_SEMI[track.key] || 0) + scale[((degree % 7) + 7) % 7] + 12 * (oct + Math.floor(degree / 7));
    return 440 * Math.pow(2, (semi - 69) / 12);
  }
  function push(events, t, dur, freq, wave, gain, kind) {
    if (dur <= 0.02 || gain <= 0) return;
    events.push({ t, dur, freq, wave, gain, kind });
  }
  function sectionOf(bar) {
    if (bar < 4) return 'intro';
    const loop = (bar - 4) % 24;
    if (loop < 8) return 'a';
    if (loop < 16) return 'b';
    return 'refrao';
  }

  function compose(track, seconds, lite) {
    const events = [];
    const step = 60 / track.bpm / 4;
    const total = Math.max(1, Math.ceil(seconds / step));
    const prog = PROGRESS[track.style][track.prog];
    const drum = DRUMS[track.style][track.drum];
    const rng = mulberry32(track.seed);
    const melody = [];
    for (let i = 0; i < 16; i++) melody.push(Math.floor(rng() * 7));
    for (let s = 0; s < total; s++) {
      const t = s * step + ((s % 2) ? track.swing * step : 0);
      if (t >= seconds) break;
      const bar = Math.floor(s / 16);
      const sec = sectionOf(bar);
      const slot = s % 16;
      const chord = prog[bar % prog.length];
      const hot = sec === 'refrao' || sec === 'b';
      const mark = drum[slot] || '.';
      if (mark.indexOf('k') >= 0 && sec !== 'intro' || (mark.indexOf('k') >= 0 && slot % 8 === 0)) {
        push(events, t, 0.18, 70 + (hot ? 20 : 0), 'sine', sec === 'intro' ? 0.35 : 0.7, 'kick');
      }
      if (mark.indexOf('s') >= 0 && sec !== 'intro') push(events, t, 0.16, 180, 'noise', 0.35, 'snare');
      if (!lite && mark.indexOf('h') >= 0 && sec !== 'intro') push(events, t, 0.05, 6000, 'noise', 0.12, 'hat');
      if (!lite && hot && slot % 2 === 0 && track.style !== 'sombrio' && track.style !== 'derrota') {
        push(events, t, 0.04, 7000, 'noise', 0.06, 'hat');
      }
      if (slot % 4 === 0) {
        const bassDur = step * (sec === 'refrao' ? 2 : 3.5);
        push(events, t, bassDur, midi(track, chord, 2), track.style === 'chip' ? 'square' : 'sawtooth', sec === 'intro' ? 0.12 : 0.28, 'bass');
      }
      if (!lite && (sec === 'intro' || sec === 'b' || track.style === 'sombrio' || track.style === 'menu' || track.style === 'synth')) {
        if (slot === 0) push(events, t, step * 15, midi(track, chord, 4), 'triangle', track.style === 'sombrio' ? 0.16 : 0.1, 'pad');
      }
      const leadOn = sec === 'b' || sec === 'refrao' || (sec === 'a' && track.style === 'chip');
      if (leadOn && slot % 2 === 0) {
        const deg = chord + melody[slot];
        const wave = track.style === 'chip' || track.style === 'menu' ? 'square' : (track.style === 'sombrio' || track.style === 'derrota' ? 'triangle' : 'sawtooth');
        push(events, t, step * (sec === 'refrao' ? 1.4 : 1.1), midi(track, deg, track.style === 'sombrio' ? 4 : 5), wave, sec === 'refrao' ? 0.2 : 0.14, track.style === 'metal' || track.style === 'rock' || track.style === 'chefe-kernor' ? 'guitar' : 'lead');
      }
    }
    return events;
  }

  function envAt(kind, p) {
    const a = kind === 'hat' ? 0.02 : kind === 'kick' || kind === 'snare' ? 0.04 : 0.08;
    const r = kind === 'pad' ? 0.2 : 0.12;
    if (p < a) return p / a;
    if (p > 1 - r) return Math.max(0, (1 - p) / r);
    const mid = (p - a) / Math.max(0.0001, 1 - a - r);
    if (kind === 'kick' || kind === 'snare' || kind === 'hat') return Math.pow(1 - mid, 2);
    return 0.85;
  }
  function waveAt(wave, freq, time, n) {
    const ph = (time * freq) % 1;
    if (wave === 'noise') {
      const x = Math.sin((n * 12.9898 + freq) * 78.233) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1;
    }
    if (wave === 'square') return ph < 0.5 ? 0.6 : -0.6;
    if (wave === 'sawtooth') return (ph * 2 - 1) * 0.55;
    if (wave === 'triangle') return (ph < 0.5 ? ph : 1 - ph) * 4 - 1;
    return Math.sin(ph * Math.PI * 2);
  }
  function shape(kind, x) {
    if (kind === 'guitar') return Math.tanh(x * 3.2) * 0.55;
    if (kind === 'bass') return Math.tanh(x * 1.6) * 0.7;
    return x;
  }

  function renderPcm(track, seconds, rate, lite) {
    const sr = rate || 44100;
    const dur = Math.max(0.5, seconds || 1);
    const events = compose(track, dur, !!lite);
    const n = Math.floor(dur * sr);
    const out = new Float32Array(n);
    events.forEach((ev) => {
      const i0 = Math.floor(ev.t * sr);
      const len = Math.max(1, Math.floor(ev.dur * sr));
      for (let i = 0; i < len; i++) {
        const at = i0 + i;
        if (at < 0 || at >= n) continue;
        const p = i / len;
        const sample = shape(ev.kind, waveAt(ev.wave, ev.freq, at / sr, at) * envAt(ev.kind, p) * ev.gain);
        out[at] += sample;
      }
    });
    const fade = Math.floor(0.03 * sr);
    let peak = 0;
    for (let i = 0; i < n; i++) {
      let e = 1;
      if (i < fade) e = i / fade;
      else if (i > n - fade) e = (n - i) / fade;
      out[i] = Math.tanh(out[i] * e * 1.3) * 0.9;
      const a = Math.abs(out[i]);
      if (a > peak) peak = a;
    }
    return { pcm: out, events, peak, rate: sr };
  }

  const MAX_VOICES = 12;
  const MAX_VOICES_LITE = 6;
  function admitVoice(live, cap) {
    return live < cap;
  }

  /* Volume por estilo (tools/score_loudness.cjs mede no Chromium): sem isto as
     faixas geradas saíam 11 a 18 dB abaixo dos mp3 de luta (-12 LUFS) e o som
     pulava quando a luta sorteava um rock. Alvo: -14 LUFS (2 dB abaixo do rock,
     diferença que não se nota na troca). O compressor e o limitador seguram os
     picos depois do ganho, então o volume sobe sem estourar. */
  const STYLE_GAIN = {
    metal: 3.34, rock: 4.32, chip: 3.32, synth: 3.9, sombrio: 2.8,
    menu: 3.74, vitoria: 4.09, derrota: 4.08, 'chefe-kernor': 2.57, 'chefe-nucleo': 4.26,
  };
  function styleGain(track) {
    const g = track && STYLE_GAIN[track.style];
    return Number.isFinite(g) && g > 0 ? g : 1;
  }
  /* master -> filtro -> compressor -> ganho do estilo -> limitador -> out (volume do jogador) */
  function chain(ctx, track, lite) {
    const master = ctx.createGain();
    master.gain.value = 1;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lite ? 2200 : 3200;
    filter.Q.value = 0.7;
    master.connect(filter);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -26;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 0.004;
    comp.release.value = 0.15;
    filter.connect(comp);
    const makeup = ctx.createGain();
    makeup.gain.value = styleGain(track);
    comp.connect(makeup);
    /* limitador: com o volume no maximo o pico fica abaixo de 0 dBFS, como nos mp3 */
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -3;
    limit.knee.value = 0;
    limit.ratio.value = 20;
    limit.attack.value = 0.001;
    limit.release.value = 0.08;
    makeup.connect(limit);
    const out = ctx.createGain();
    out.gain.value = 0;
    limit.connect(out);
    return { master, filter, comp, makeup, limit, out };
  }
  function noiseBuffer(ctx) {
    if (!ctx._scoreNoise) {
      const frames = Math.max(1, ctx.sampleRate);
      const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < frames; i++) data[i] = waveAt('noise', 900, i / ctx.sampleRate, i);
      ctx._scoreNoise = buf;
    }
    return ctx._scoreNoise;
  }
  /* uma nota: devolve true se tocou (onEnd avisa quando a voz libera) */
  function voice(audio, dest, ev, origin, onEnd) {
    const when = origin + ev.t;
    if (when < audio.currentTime - 0.02) return false;
    const osc = ev.wave === 'noise' ? null : audio.createOscillator();
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    const peak = Math.max(0.0001, ev.gain * (ev.kind === 'guitar' ? 0.45 : 0.7));
    gain.gain.exponentialRampToValueAtTime(peak, when + Math.min(0.03, ev.dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, when + ev.dur);
    if (osc) {
      osc.type = ev.wave === 'sawtooth' || ev.wave === 'square' || ev.wave === 'triangle' ? ev.wave : 'sine';
      osc.frequency.setValueAtTime(ev.kind === 'kick' ? 140 : ev.freq, when);
      if (ev.kind === 'kick') osc.frequency.exponentialRampToValueAtTime(48, when + Math.max(0.05, ev.dur));
      osc.connect(gain);
      osc.start(when);
      osc.stop(when + ev.dur + 0.02);
      if (onEnd) osc.onended = onEnd;
    } else {
      const src = audio.createBufferSource();
      src.buffer = noiseBuffer(audio);
      src.connect(gain);
      src.start(when);
      src.stop(when + ev.dur);
      if (onEnd) src.onended = onEnd;
    }
    gain.connect(dest);
    return true;
  }

  function start(ctx, track, opt) {
    const options = opt || {};
    const lite = !!options.lite;
    const cap = lite ? MAX_VOICES_LITE : MAX_VOICES;
    const { master, filter, comp, makeup, limit, out } = chain(ctx, track, lite);
    noiseBuffer(ctx);
    const events = compose(track, 240, lite);
    const span = events.length ? events[events.length - 1].t + events[events.length - 1].dur : 240;
    let origin = ctx.currentTime + 0.05;
    let cursor = 0;
    let level = 0.8;
    let alive = true;
    let live = 0;
    const timer = setInterval(() => {
      if (!alive) return;
      const now = ctx.currentTime;
      const horizon = now + 0.12;
      while (cursor < events.length && origin + events[cursor].t < horizon) {
        const ev = events[cursor++];
        if (!admitVoice(live, cap)) continue;
        schedule(ctx, master, ev, origin);
      }
      if (cursor >= events.length) {
        origin += span;
        cursor = 0;
      }
      const cur = out.gain.value;
      out.gain.value = cur + (level - cur) * 0.18;
    }, 40);
    function schedule(audio, dest, ev, origin) {
      if (voice(audio, dest, ev, origin, () => { live = Math.max(0, live - 1); })) live++;
    }
    return {
      id: track.id,
      name: track.name,
      style: track.style,
      gain: out,
      setLevel(v) { level = Math.max(0, Math.min(1, Number(v) || 0)); },
      setHeat(v) {
        const heat = Math.max(0, Math.min(1, Number(v) || 0));
        const base = lite ? 1800 : 2400;
        filter.frequency.value = base + heat * (lite ? 2200 : 5200);
      },
      stop(seconds) {
        if (!alive) return;
        alive = false;
        clearInterval(timer);
        const fade = Math.max(0.04, Number(seconds) || 0.08);
        const now = ctx.currentTime;
        try {
          out.gain.cancelScheduledValues(now);
          out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), now);
          out.gain.linearRampToValueAtTime(0.0001, now + fade);
        } catch (e) { /* contexto já fechado */ }
        setTimeout(() => { try { out.disconnect(); limit.disconnect(); makeup.disconnect(); comp.disconnect(); filter.disconnect(); master.disconnect(); } catch (err) {} }, Math.ceil(fade * 1000) + 40);
      },
    };
  }

  function byStyle(style) { return tracks.filter((t) => t.style === style); }
  function pick(list, avoidId) {
    const pool = avoidId ? list.filter((t) => t.id !== avoidId) : list;
    const src = pool.length ? pool : list;
    return src[Math.floor(Math.random() * src.length)] || null;
  }
  function styleForStage(stage, mode) {
    if (mode === 'historia') return 'sombrio';
    if (mode === 'training') return 'menu';
    const id = String((stage && stage.id) || '');
    const weather = ((stage && stage.weather) || []).join(' ');
    if (/kali|eclipse|abandon|noite|biblioteca|arquivo/.test(id) || /darkfog|eclipse/.test(weather)) return 'sombrio';
    if (/neon|cyber|chrome|orbital|codigo|hive|metropole/.test(id)) return 'synth';
    if (/dojo|sakura|japan|treino|pixel|arcade/.test(id)) return 'chip';
    if (/lava|rust|forja|vulcan|kernel|fabrica|forge|molten/.test(id) || (stage && stage.embers)) return 'metal';
    if (/floresta|spring|pantano|ceu|parque|lago/.test(id)) return 'chip';
    return hash(id) % 2 === 0 ? 'rock' : 'metal';
  }

  const Score = {
    tracks,
    MAX_VOICES,
    MAX_VOICES_LITE,
    admitVoice,
    compose,
    renderPcm,
    start,
    chain,
    voice,
    STYLE_GAIN,
    styleGain,
    byStyle,
    get(id) { return tracks.find((t) => t.id === id) || null; },
    styleForStage,
    forFight(stage, mode, avoidId) {
      return pick(byStyle(styleForStage(stage, mode)), avoidId);
    },
    forBoss(which, avoidId) {
      return pick(byStyle(which === 'nucleo' ? 'chefe-nucleo' : 'chefe-kernor'), avoidId);
    },
    forSting(kind) {
      return pick(byStyle(kind === 'derrota' ? 'derrota' : 'vitoria'));
    },
  };

  root.Score = Score;
  if (typeof module !== 'undefined' && module.exports) module.exports = Score;
})(typeof globalThis !== 'undefined' ? globalThis : this);
