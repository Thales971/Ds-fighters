/* ============================================================
   DS FIGHTERS — Áudio.
   - Efeitos (assets/audio/sfx/*.mp3) e narrador (assets/audio/voice/*.mp3)
     decodificados em WebAudio, com sintetizador de reserva.
   - Música: assets/music/playlist.json. A luta sorteia as duas trilhas
     próprias. O menu toca o tema. Música extra fica no aparelho, em Opções.
   - Nada toca antes do primeiro gesto do jogador (política dos navegadores).
   ============================================================ */
const SFX_FILES = ['axe', 'bees_loop', 'block', 'crowd', 'dash', 'dragon', 'explosion', 'fire', 'hazard', 'heavy', 'jump', 'kick', 'ko', 'magic', 'menu_back', 'menu_move', 'menu_ok', 'pickup', 'punch', 'rain_loop', 'shield', 'steal', 'thunder', 'thunder_cast', 'ultimate', 'unlock', 'water', 'whoosh', 'wind_loop', 'metal', 'neon', 'ice', 'poison', 'zap', 'amb_gym', 'amb_workshop', 'amb_metro', 'amb_rain', 'amb_park', 'amb_cafe', 'amb_server', 'amb_market', 'amb_night', 'amb_sesi', 'amb_estacao-valinhos', 'amb_feira-valinhos', 'amb_represa', 'amb_rua-centro-noite', 'amb_quadra-areia', 'amb_arquibancada', 'amb_oficina-senai', 'amb_terminal-onibus', 'amb_cafe-madrugada', 'amb_corredor-datacenter', 'amb_sala-deploy', 'amb_hackerspace', 'amb_telhado-escola', 'amb_ponte-rio', 'amb_parque-lago', 'amb_mercado-municipal', 'amb_estudio-pixel', 'amb_antena-morro', 'amb_biblioteca-noturna', 'amb_pista-skate', 'amb_torneio-praca', 'amb_torneio-floresta', 'amb_torneio-ponte', 'amb_torneio-fabrica', 'amb_torneio-git', 'amb_torneio-fortaleza',
  /* v2 (tools/build_sfx_v2.py, fontes CC0): golpes com variacao, assobio do golpe no ar, bichos, veneno, lava, sombra e gemidos */
  'punch_2', 'punch_3', 'kick_2', 'kick_3', 'heavy_2', 'swing', 'swing_2', 'swing_3', 'land', 'toxic', 'lava', 'amb_lava', 'dog_bark', 'dog_bark_2', 'cat_meow', 'cat_meow_2', 'bird_chirp', 'bird_chirp_2', 'bird_chirp_3', 'wings', 'amb_birds', 'evil_laugh', 'shadow_whisper', 'shadow_drone', 'hurt_m1', 'hurt_m2', 'hurt_m3', 'hurt_m4', 'hurt_f1', 'hurt_f2', 'hurt_f3', 'hurt_f4', 'ko_m', 'ko_f',
  /* trilha dinamica (js/engine/trilha.js) */
  'heartbeat', 'tension_loop'];
/* nome -> quantas versoes (punch, punch_2, punch_3): cada toque sorteia uma */
const SFX_VARIANTS = { punch: 3, kick: 3, heavy: 2, swing: 3, dog_bark: 2, cat_meow: 2, bird_chirp: 3 };
const VOICE_FILES = ['choose', 'combo', 'draw', 'fight', 'final', 'ko', 'perfect', 'powerup', 'round1', 'round2', 'round3', 'stolen', 'storm', 'timeup', 'title', 'ultimate', 'unlocked', 'youlose', 'youwin',
  /* narrador que reage (js/engine/narrador.js) */
  'primeiro_sangue', 'virada', 'por_um_fio', 'combo5', 'combo8', 'combo10', 'combo15', 'tonto'];

const AudioSys = {
  ctx: null,
  enabled: true,
  unlocked: false,
  buffers: {},
  buses: {},
  loops: {},
  music: null,
  musicKind: null,
  playlist: { tracks: [], fallback: [], menu: null },
  lastTrack: null,
  nowPlaying: '',
  pending: null,
  _lastPlay: {},
  voiceActive: 0,
  _voicePlaying: Object.create(null),
  _speechSequence: 0,
  musicMixFactor: 0.7,
  musicDuckFactor: 0.55, /* narrador fala quase sempre (combo, luta, final): 0.25 deixava a musica muda */
  /* 0 = rock no fundo, ambiente inteiro. 1 = rock no teto do volume do jogador e ambiente abafado. */
  intensity: 0,
  intensityTarget: 0,
  musicHot: null,
  musicCross: 0,
  hotWanted: false,
  _hitMarks: [],
  _mixFrame: 0,
  _ultUntil: 0,
  init() {
    this._ready = fetch('assets/music/playlist.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j) this.playlist = Object.assign(this.playlist, j); })
      .catch(() => {});
    return this._ready;
  },
  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        ['sfx', 'voice'].forEach((k) => {
          const g = this.ctx.createGain();
          g.connect(this.ctx.destination);
          this.buses[k] = g;
        });
        this.applyVolumes();
        this.loadAll();
      } catch (e) { this.enabled = false; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.unlocked) {
      this.unlocked = true;
      this.flushPending();
    }
    return this.ctx;
  },
  loadAll() {
    const load = (name, url) => fetch(url).then((r) => r.arrayBuffer())
      .then((b) => new Promise((res, rej) => this.ctx.decodeAudioData(b, res, rej)))
      .then((buf) => { this.buffers[name] = buf; })
      .catch(() => {});
    SFX_FILES.forEach((n) => load(n, 'assets/audio/sfx/' + n + '.mp3'));
    VOICE_FILES.forEach((n) => load('v_' + n, 'assets/audio/voice/' + n + '.mp3'));
  },
  safeVol(value, fallback = 0) {
    const n = Number(value);
    if (!Number.isFinite(n)) {
      const f = Number(fallback);
      return Number.isFinite(f) ? Math.max(0, Math.min(1, f)) : 0;
    }
    return Math.max(0, Math.min(1, n));
  },
  vol(kind) {
    const s = (typeof Profile !== 'undefined' && Profile.data) ? Profile.data.settings : { music: 0.35, sfx: 0.8, voice: 0.9, mute: false };
    if (s.mute) return 0;
    const defaults = { music: 0.35, sfx: 0.8, voice: 0.9 };
    return this.safeVol(s[kind], defaults[kind] == null ? 0.8 : defaults[kind]);
  },
  musicMixAt(intensity) {
    const calm = this.safeVol(this.musicMixFactor, 0.7);
    const hot = 1;
    const t = this.safeVol(intensity, 0);
    return calm + (hot - calm) * t;
  },
  /* ganho da faixa: a playlist só abaixa (ate 1); a trilha da historia
     (js/story/trilha.js) sobe faixa baixa ate 2.5x. O volume final continua
     preso em 0..1 por safeVol. */
  trackGain(g) {
    const n = Number(g);
    return Number.isFinite(n) && n > 0 ? Math.min(2.5, n) : 1;
  },
  musicVolume() {
    const mix = this.musicMixAt(this.intensity || 0);
    const duck = this.voiceActive > 0 ? this.safeVol(this.musicDuckFactor, 0.55) : 1;
    return this.safeVol(this.vol('music') * mix * duck);
  },
  /* Ambiente (chuva, vento, público do palco) cede espaço ao rock. Não passa de 28% no auge. */
  ambientGain(base) {
    const duck = 1 - 0.72 * this.safeVol(this.intensity, 0);
    return this.safeVol((base || 0) * duck);
  },
  _beginVoice(key) {
    this.voiceActive += 1;
    if (key) this._voicePlaying[key] = (this._voicePlaying[key] || 0) + 1;
    this.applyVolumes();
  },
  _endVoice(key) {
    this.voiceActive = Math.max(0, this.voiceActive - 1);
    if (key) {
      const count = (this._voicePlaying[key] || 0) - 1;
      if (count > 0) this._voicePlaying[key] = count;
      else delete this._voicePlaying[key];
    }
    this.applyVolumes();
  },
  applyVolumes() {
    const duck = this._storyMute ? 0.06 : 1; /* O Silêncio (modo história): o som some, só fica o zumbido */
    if (this.buses.sfx) this.buses.sfx.gain.value = this.safeVol(this.vol('sfx') * duck);
    if (this.buses.voice) this.buses.voice.gain.value = this.safeVol(this.vol('voice') * duck);
    if (this._line) this._line.volume = this.safeVol(this.vol('voice'));
    this.applyMusicVolumes();
    Object.values(this.loops).forEach((l) => { if (l.g) l.g.gain.value = this.ambientGain(l.base); });
  },
  applyMusicVolumes() {
    const raw = this.musicVolume() * (this._storyMute ? 0.05 : 1);
    /* tema de vitoria/derrota tocando: a musica da luta abaixa para nao brigar
       de tom com ele (o tema em si usa raw, sem esse abaixamento) */
    const level = raw * this.safeVol(this._stingDuck == null ? 1 : this._stingDuck, 1);
    const cross = this.safeVol(this.musicCross, 0);
    const rate = 1 + 0.08 * this.safeVol(this.intensity, 0);
    const setRate = (el) => {
      if (!el) return;
      try { el.playbackRate = rate; } catch (e) { /* o elemento recusou a taxa */ }
    };
    /* gain da faixa (playlist.json, medido em LUFS por tools/music_playlist.py):
       musica masterizada muito alta nao estoura perto das antigas */
    const fadeIn = this.music && Number.isFinite(this.music._fadeK) ? this.safeVol(this.music._fadeK, 1) : 1;
    if (this.music) this.music.volume = this.safeVol(level * (1 - cross) * this.trackGain(this.musicGain) * fadeIn);
    if (this.musicHot) this.musicHot.volume = this.safeVol(level * cross * this.trackGain(this.musicHotGain));
    if (this._proc && this._proc.setLevel) this._proc.setLevel(this.safeVol(level * (1 - cross)));
    if (this._proc && this._proc.setHeat) this._proc.setHeat(this.intensity || 0);
    if (this._sting && this._sting.setLevel) this._sting.setLevel(raw);
    setRate(this.music);
    setRate(this.musicHot);
  },
  /* sorteia uma das versoes do som (sem repetir a ultima) */
  variant(name) {
    const n = SFX_VARIANTS[name];
    if (!n) return name;
    const ok = [name];
    for (let i = 2; i <= n; i++) if (this.buffers[name + '_' + i]) ok.push(name + '_' + i);
    if (ok.length < 2) return name;
    const last = this._lastVar && this._lastVar[name];
    const pool = ok.filter((k) => k !== last);
    const pick = pool[(Math.random() * pool.length) | 0];
    (this._lastVar = this._lastVar || {})[name] = pick;
    return pick;
  },
  play(name, opts = {}) {
    if (!this.enabled || !this.ctx || !this.unlocked) return false;
    if (!opts.exact && SFX_VARIANTS[name]) name = this.variant(name);
    const buf = this.buffers[name];
    if (!buf) return false;
    const isVoice = opts.bus === 'voice';
    const voiceKey = isVoice && opts.voiceKey ? String(opts.voiceKey) : null;
    if (voiceKey && this._voicePlaying[voiceKey]) return true;
    const t = performance.now();
    if (!opts.force && this._lastPlay[name] && t - this._lastPlay[name] < (opts.gap || 35)) return true;
    this._lastPlay[name] = t;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    if (opts.rate) src.playbackRate.value = opts.rate;
    else if (!opts.exact) src.playbackRate.value = 0.94 + Math.random() * 0.12;
    const g = this.ctx.createGain();
    g.gain.value = this.safeVol(opts.vol == null ? 1 : opts.vol, 1);
    const bus = this.buses[opts.bus || 'sfx'];
    if (!bus) return false;
    let ended = false;
    const finishVoice = () => {
      if (ended) return;
      ended = true;
      if (isVoice) this._endVoice(voiceKey);
    };
    if (isVoice) {
      src.onended = finishVoice;
      this._beginVoice(voiceKey);
    }
    src.connect(g).connect(bus);
    try {
      src.start();
    } catch (e) {
      finishVoice();
      return false;
    }
    return true;
  },
  /* Nome do lutador na selecao: gravado pelo narrador (assets/audio/voice/names).
     Sem o arquivo, cai na voz do navegador. */
  sayCharacter(name, id) {
    const book = typeof VOICE_BOOK !== 'undefined' ? VOICE_BOOK : null;
    const row = id && book && book.names && book.names[id];
    if (row && row.file && this.ctx) return this.playVoiceFile(row.file);
    const phrase = String(name || '').trim();
    const synth = window.speechSynthesis;
    const Utterance = window.SpeechSynthesisUtterance;
    const volume = this.vol('voice');
    if (!phrase || !synth || !Utterance || typeof synth.speak !== 'function' || volume <= 0) return false;
    const utterance = new Utterance(phrase);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = volume;
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const voice = voices.find((item) => /^pt-BR$/i.test(item.lang)) || voices.find((item) => /^pt-/i.test(item.lang));
    if (voice) utterance.voice = voice;
    const key = 'fighter-name-' + (++this._speechSequence);
    let started = false;
    let ended = false;
    utterance.onstart = () => { if (!ended) { started = true; this._beginVoice(key); } };
    const finish = () => { if (ended) return; ended = true; if (started) this._endVoice(key); };
    utterance.onend = finish;
    utterance.onerror = finish;
    try { synth.speak(utterance); return true; } catch (e) { finish(); return false; }
  },
  voice(name) {
    const key = 'v_' + name;
    /* luta sombria: o narrador fica mais grave e lento */
    return this.play(key, { bus: 'voice', exact: true, force: true, voiceKey: key, rate: this.voiceDark ? 0.86 : undefined });
  },
  voiceDark: false,
  _voiceBufs: null,
  _lineTok: 0,
  _lineSrc: null,
  /* baixa e decodifica uma fala uma vez so (cache por url) */
  loadVoice(url) {
    if (!this.ctx || typeof fetch !== 'function') return Promise.resolve(null);
    if (!this._voiceBufs) this._voiceBufs = Object.create(null);
    if (!this._voiceBufs[url]) {
      this._voiceBufs[url] = fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('http ' + r.status))))
        .then((b) => new Promise((res, rej) => this.ctx.decodeAudioData(b, res, rej)))
        .catch(() => { delete this._voiceBufs[url]; return null; });
    }
    return this._voiceBufs[url];
  },
  /* adianta o download das falas da luta (intro, especial, ultimate, vitoria) */
  preloadVoices(urls) {
    if (!this.ctx || !urls) return;
    urls.filter(Boolean).slice(0, 40).forEach((u) => this.loadVoice(u));
  },
  /* corta a fala que estiver tocando (uma fala por vez) */
  _lineWait: false,
  stopLine() {
    this._lineTok += 1;
    this._lineWait = false;
    const l = this._lineSrc;
    if (l) {
      this._lineSrc = null;
      try { l.src.onended = null; l.src.stop(); } catch (e) { /* ja parou */ }
      if (!l.done) { l.done = true; this._endVoice('line'); }
    }
    if (this._line) {
      try { this._line.pause(); } catch (e) { /* já parou */ }
      this._line = null;
      this._endVoice('line');
    }
  },
  /* Fala solta (lutador, rivalidade, nome). Toca pelo WebAudio (mesmo volume
     e mixagem do narrador); sem WebAudio, usa um <audio>. */
  playVoiceFile(url) {
    if (!url || this.vol('voice') <= 0) return false;
    this.ensure();
    this.stopLine();
    if (!this.ctx || !this.buses.voice || typeof fetch !== 'function') return this._playVoiceElement(url);
    const tok = this._lineTok;
    this._lineWait = true; /* baixando: quem espera a vez (falas.js) ja considera ocupado */
    this.loadVoice(url).then((buf) => {
      if (tok !== this._lineTok) return; /* outra fala entrou antes de baixar */
      this._lineWait = false;
      if (!buf) { this._playVoiceElement(url); return; }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.buses.voice);
      const line = { src, done: false };
      src.onended = () => {
        if (line.done) return;
        line.done = true;
        if (this._lineSrc === line) this._lineSrc = null;
        this._endVoice('line');
      };
      this._lineSrc = line;
      this._beginVoice('line');
      try { src.start(); } catch (e) { src.onended(); }
    });
    return true;
  },
  _playVoiceElement(url) {
    const a = new Audio(url);
    a.volume = this.safeVol(this.vol('voice'));
    this._line = a;
    this._beginVoice('line');
    const finish = () => {
      if (this._line !== a) return;
      this._line = null;
      this._endVoice('line');
    };
    a.onended = finish;
    a.onerror = finish;
    try {
      const playback = a.play();
      if (playback && typeof playback.catch === 'function') playback.catch(finish);
    } catch (e) { finish(); return false; }
    return true;
  },
  loop(name, on, vol = 0.5) {
    if (!this.ctx) return;
    if (on && !this.loops[name] && this.buffers[name]) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers[name];
      src.loop = true;
      const g = this.ctx.createGain();
      const base = this.safeVol(vol, 0.5);
      g.gain.value = this.ambientGain(base);
      src.connect(g).connect(this.buses.sfx);
      src.start();
      this.loops[name] = { src, g, base };
    } else if (on && this.loops[name]) {
      const base = this.safeVol(vol, 0.5);
      if (this.loops[name].base !== base) {
        this.loops[name].base = base;
        this.loops[name].g.gain.value = this.ambientGain(base);
      }
    } else if (!on && this.loops[name]) {
      try { this.loops[name].src.stop(); } catch (e) { /* já parado */ }
      delete this.loops[name];
    }
  },
  stopLoops() { Object.keys(this.loops).forEach((k) => this.loop(k, false)); },

  /* ---------- sintetizador de reserva ---------- */
  tone(freq, dur, type = 'square', vol = 0.15, slideTo = null, delay = 0) {
    if (!this.enabled || !this.ctx || !this.unlocked) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.buses.sfx);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },
  noise(dur, vol = 0.2, delay = 0, freq = 1000) {
    if (!this.enabled || !this.ctx || !this.unlocked) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f).connect(g).connect(this.buses.sfx);
    src.start(t0);
  },
  punch(vol = 0.85) { this.play('punch', { vol: vol }) || (this.noise(0.08, 0.25 * vol, 0, 800), this.tone(180, 0.08, 'square', 0.12 * vol, 60)); },
  kick(vol = 0.9) { this.play('kick', { vol: vol }) || (this.noise(0.12, 0.3 * vol, 0, 400), this.tone(120, 0.12, 'sawtooth', 0.15 * vol, 40)); },
  /* Assobio do golpe no ar. O impacto de verdade usa impact(). */
  whiff(kind) { this.play('swing', { vol: kind === 'kick' ? 0.5 : 0.42, rate: kind === 'kick' ? 0.85 + Math.random() * 0.1 : undefined }) || (kind === 'kick' ? this.kick(0.34) : this.punch(0.3)); },
  impact(kind, heavy, ult) {
    if (ult) { this.super_(); this.tone(140, 0.18, 'square', 0.08, 40); return; }
    if (heavy) {
      this.play('heavy', { vol: 0.95, rate: 0.92 + Math.random() * 0.16 }) || this.hit(true);
      this.tone(70 + Math.random() * 40, 0.08, 'sine', 0.06);
      return;
    }
    const rate = 0.86 + Math.random() * 0.28;
    if (kind === 'kick') this.play('kick', { vol: 1, rate: rate }) || this.kick(1);
    else this.play('punch', { vol: 1, rate: rate }) || this.punch(1);
    if (Math.random() < 0.35) this.noise(0.04, 0.08, 0, 1400);
  },
  /* Sons do capítulo: tudo procedural, no barramento de efeito ou de voz. */
  storyFx(nome) {
    if (!this.ctx || !this.unlocked || this.vol('sfx') <= 0) return;
    if (nome === 'po') {
      this.noise(0.35, 0.12, 300, 1800);
      this.tone(4000, 0.4, 'sine', 0.03, 800);
      return;
    }
    if (nome === 'missao_ok') { this.tone(523, 0.1, 'sine', 0.1); this.tone(659, 0.14, 'sine', 0.08, null, 0.08); return; }
    if (nome === 'missao_falha') { this.tone(392, 0.12, 'sine', 0.08); this.tone(262, 0.16, 'sine', 0.07, null, 0.1); return; }
    if (nome === 'tique') { this.tone(1800, 0.03, 'square', 0.05); return; }
    if (nome === 'sino') { this.tone(520, 0.4, 'sine', 0.08, 180); return; }
    if (nome === 'toque') { this.tone(880, 0.12, 'sine', 0.06); this.tone(660, 0.12, 'sine', 0.05, null, 0.14); return; }
    this.tone(440, 0.06, 'square', 0.05);
  },
  storyMute(on) {
    this._storyMute = !!on;
    this.applyVolumes();
    try {
      if (on && this.ctx && !this._hum) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 58;
        g.gain.value = 0.035 * this.safeVol(this.vol('sfx'));
        o.connect(g).connect(this.ctx.destination);
        o.start();
        this._hum = { o, g };
      } else if (!on && this._hum) {
        this._hum.o.stop();
        this._hum = null;
      }
    } catch (e) { /* sem áudio */ }
  },
  storyVoz(quem) {
    const ctx = this.ctx;
    if (!ctx || !this.unlocked || this.vol('voice') <= 0) return;
    const tons = { T: 180, Jess: 520, Lzin: 440, 'Kauê': 220, Kauê: 220, Dante: 200, Urbano: 140, Lyra: 600, 'Dev Veterano': 190, 'Dev Sênior': 160, Vigilante: 170, 'Hora Morta': 90, NARRADOR: 240 };
    const f0 = tons[quem] || 200;
    const bus = this.buses && this.buses.voice;
    if (!bus) { this.tone(f0, 0.06, 'square', 0.04); return; }
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = f0;
    const t0 = ctx.currentTime;
    g.gain.setValueAtTime(0.05 * this.vol('voice'), t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
    o.connect(g).connect(bus);
    o.start(t0);
    o.stop(t0 + 0.08);
  },
  hit(heavy) { this.play(heavy ? 'heavy' : 'punch', { vol: heavy ? 0.95 : 1 }) || (this.noise(0.15, 0.28, 0, 600), this.tone(90, 0.15, 'square', 0.2, 40)); },
  block() { this.play('block') || this.tone(300, 0.06, 'square', 0.1, 200); },
  special() { this.play('magic') || this.tone(500, 0.25, 'sawtooth', 0.15, 1400); },
  super_() { this.play('ultimate') || this.tone(200, 0.5, 'sawtooth', 0.18, 1600); },
  ko() { this.play('ko', { exact: true }) || this.tone(400, 0.6, 'sawtooth', 0.2, 40); },
  jump() { this.play('jump', { vol: 0.5 }) || this.tone(300, 0.12, 'sine', 0.08, 600); },
  land() { this.play('land', { vol: 0.5 }) || this.noise(0.05, 0.06, 0, 280); },
  dash() { this.play('dash') || this.noise(0.06, 0.07, 0, 1400); },
  select() { this.play('menu_ok', { exact: true }) || (this.tone(660, 0.08, 'square', 0.12), this.tone(880, 0.1, 'square', 0.12, null, 0.07)); },
  back() { this.play('menu_back', { exact: true }) || this.tone(330, 0.08, 'square', 0.1); },
  cursor() { this.play('menu_move', { exact: true, gap: 20 }) || this.tone(440, 0.05, 'square', 0.08); },
  round() { this.tone(523, 0.15, 'square', 0.12); },
  sfx(name) { if (name && !this.play(name)) this.special(); },

  /* ---------- música ---------- */
  /* MENU: o tema proprio em loop. Se o jogador escolheu arquivos locais, usa esses. */
  usingOwn() {
    return !!(this.ownList && this.ownList.length && typeof Profile !== 'undefined' && Profile.setting && Profile.setting('ownMusic'));
  },
  /* Arquivos do aparelho. Ficam so nesta visita: o navegador nao envia nada. */
  setOwnFiles(list) {
    (this.ownList || []).forEach((t) => { try { if (t.own && typeof URL !== 'undefined') URL.revokeObjectURL(t.file); } catch (e) {} });
    const out = [];
    [...(list || [])].forEach((f) => {
      if (!f) return;
      const nome = String(f.name || 'faixa');
      if (f.type && f.type.indexOf('audio') !== 0 && !/\.(mp3|ogg|wav|m4a|flac)$/i.test(nome)) return;
      out.push({ title: nome.replace(/\.[^.]+$/, ''), file: URL.createObjectURL(f), gain: 1, own: true });
    });
    this.ownList = out;
    if (typeof Profile !== 'undefined' && Profile.setting) Profile.setting('ownMusic', out.length > 0);
    return out.length;
  },
  menuList() {
    if (this.usingOwn()) return this.ownList.slice();
    const l = (this.playlist.menuTracks || []).filter((t) => t && t.file);
    return l.length ? l : (this.playlist.menu ? [this.playlist.menu] : []);
  },
  nextMenuTrack() {
    const l = this.menuList();
    if (!l.length) return null;
    const i = (this._menuIdx || 0) % l.length;
    this._menuIdx = i + 1;
    return l[i];
  },
  /* TELA DE START: depois que os assets carregam, tenta tocar a musica do
     menu ja ali. Navegador que bloqueia autoplay: fica pendente e comeca no
     1o toque/tecla (ou no START, que continua a mesma faixa no menu). */
  titleMusic() {
    const go = () => {
      if (this.music && this.musicKind === 'menu' && !this.music.paused) return;
      if (this.unlocked) return this.playMusic('menu');
      this.pending = 'menu';
      const a = this.playMusic('menu', true);
      const p = this._lastPlayback;
      /* main.js ja chama ensure() no 1o toque/tecla, que toca o pendente */
      if (a && p && typeof p.then === 'function') {
        p.then(() => { if (this.music === a) this.pending = null; })
          .catch(() => { if (this.music === a && !this.unlocked) { this.stopMusic(); this._menuIdx = 0; this.pending = 'menu'; } });
      }
    };
    if (this._ready && typeof this._ready.then === 'function') this._ready.then(go, go); else go();
  },
  pickBattleTrack(kind) {
    if (this.usingOwn()) {
      const i = (this._ownIdx || 0) % this.ownList.length;
      this._ownIdx = i + 1;
      return this.ownList[i];
    }
    const uniqueByFile = (list) => {
      const seen = new Set();
      return (Array.isArray(list) ? list : []).filter((t) => {
        if (!t || !t.file || seen.has(t.file)) return false;
        seen.add(t.file);
        return true;
      });
    };
    /* chefe: as mesmas trilhas proprias, na lista "boss" */
    if (kind === 'boss' && this.playlist.boss && this.playlist.boss.length) {
      const boss = uniqueByFile(this.playlist.boss);
      const ch = boss.length > 1 && this.lastTrack ? boss.filter((t) => t.file !== this.lastTrack) : boss;
      const src = ch.length ? ch : boss;
      const c = src[Math.floor(Math.random() * src.length)] || src[0];
      this.lastTrack = c.file;
      return c;
    }
    /* luta contra si mesmo: lista "shadow", tambem so trilhas proprias */
    if (kind === 'shadow' && this.playlist.shadow && this.playlist.shadow.length) {
      const sh = uniqueByFile(this.playlist.shadow);
      const ch = sh.length > 1 && this.lastTrack ? sh.filter((t) => t.file !== this.lastTrack) : sh;
      const src = ch.length ? ch : sh;
      const c = src[Math.floor(Math.random() * src.length)] || src[0];
      this.lastTrack = c.file;
      return c;
    }
    const own = uniqueByFile(this.playlist.tracks);
    const pool = own.length ? own : uniqueByFile(this.playlist.fallback);
    if (!pool.length) return null;
    const choices = pool.length > 1 && this.lastTrack ? pool.filter((t) => t.file !== this.lastTrack) : pool;
    const source = choices.length ? choices : pool;
    const index = Math.floor(Math.random() * source.length);
    const choice = source[index] || source[0];
    this.lastTrack = choice.file;
    return choice;
  },
  /* Faixa procedural só entra com o áudio já liberado por um gesto e com o
     motor carregado. O menu segue no mp3 próprio. Sem o motor, fica o caminho antigo. */
  _useScore(kind) {
    if (kind === 'menu' || this.usingOwn()) return false;
    if (typeof Score === 'undefined' || !Score.forFight || !this.ctx) return false;
    if (kind === 'boss' || kind === 'shadow') return true;
    if (kind !== 'battle') return false;
    this._scoreRoll = (this._scoreRoll || 0) + 1;
    return this._scoreRoll % 5 !== 0;
  },
  _chooseScore(kind) {
    const avoid = this._scoreId;
    if (kind === 'boss') return Score.forBoss(this.historiaId === 'nucleo' ? 'nucleo' : 'kernor', avoid);
    if (kind === 'shadow') {
      const list = Score.byStyle('sombrio');
      const pool = avoid ? list.filter((t) => t.id !== avoid) : list;
      const src = pool.length ? pool : list;
      return src[Math.floor(Math.random() * src.length)] || null;
    }
    const fav = (typeof Profile !== 'undefined' && Profile.setting) ? Profile.setting('musicFav') : null;
    if (Array.isArray(fav) && fav.length && Math.random() < 0.5) {
      const id = fav[Math.floor(Math.random() * fav.length)];
      const liked = Score.get(id);
      if (liked && liked.style !== 'vitoria' && liked.style !== 'derrota') return liked;
    }
    return Score.forFight(this.stageHint, this.modeHint, avoid);
  },
  _scoreEl(track) {
    return {
      paused: false, ended: false, currentTime: 1, loop: true, volume: 1, playbackRate: 1,
      src: 'score:' + track.id,
      pause() { this.paused = true; },
      play() { this.paused = false; return { catch() {} }; },
      addEventListener() {},
      removeAttribute() {},
      load() {},
    };
  },
  _releaseProc(seconds) {
    const old = this._proc;
    if (!old) return;
    this._proc = null;
    if (seconds && old.setLevel) old.setLevel(0);
    try { old.stop(seconds || 0.08); } catch (e) { /* já parou */ }
  },
  _stopSting() {
    this._duckForSting(1, 0);
    if (!this._sting) return;
    try { this._sting.stop(0.12); } catch (e) { /* já parou */ }
    this._sting = null;
  },
  /* STING_DUCK: quanto a musica fica enquanto o tema curto toca. Rampa curta
     para a faixa (mp3, ogg da historia ou gerada) descer e voltar sem degrau. */
  STING_DUCK: 0.25,
  _duckForSting(target, seconds) {
    if (this._stingDuckTimer && typeof clearInterval === 'function') clearInterval(this._stingDuckTimer);
    this._stingDuckTimer = null;
    const from = this._stingDuck == null ? 1 : this._stingDuck;
    if (!seconds || typeof setInterval !== 'function') {
      this._stingDuck = target;
      if (from !== target) this.applyMusicVolumes();
      return;
    }
    const t0 = Date.now();
    const ms = seconds * 1000;
    this._stingDuckTimer = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / ms);
      this._stingDuck = from + (target - from) * k;
      this.applyMusicVolumes();
      if (k >= 1) clearInterval(this._stingDuckTimer);
    }, 40);
  },
  _startScore(track, kind) {
    if (!this.ctx || !track) return false;
    const lite = typeof document !== 'undefined' && document.body && document.body.classList.contains('mobile');
    const handle = Score.start(this.ctx, track, { lite });
    handle.gain.connect(this.ctx.destination);
    this._proc = handle;
    this._scoreId = track.id;
    this.musicKind = kind;
    this.musicGain = 1;
    this.music = this._scoreEl(track);
    this.nowPlaying = track.name;
    this.applyMusicVolumes();
    if (typeof UI !== 'undefined' && UI.toast && kind !== 'menu') UI.toast('♪ ' + track.name, 2600);
    return true;
  },
  /* Vitória e derrota: um tema curto por cima, sem cortar no seco. */
  sting(kind) {
    if (!this.unlocked || !this.ctx || typeof Score === 'undefined' || !Score.forSting) return;
    const track = Score.forSting(kind);
    if (!track) return;
    if (this._sting) { try { this._sting.stop(0.2); } catch (e) {} }
    this._sting = Score.start(this.ctx, track, { lite: true });
    this._sting.gain.connect(this.ctx.destination);
    this._sting.setLevel(this.musicVolume() * (this._storyMute ? 0.05 : 1));
    this._duckForSting(this.STING_DUCK, 0.35);
    const done = this._sting;
    setTimeout(() => {
      if (this._sting !== done) return;
      try { done.stop(0.4); } catch (e) {}
      this._sting = null;
      this._duckForSting(1, 1.5);
    }, 6500);
  },
  previewScore(id) {
    this.ensure();
    if (!this.ctx || typeof Score === 'undefined') return null;
    const track = Score.get(id);
    if (!track) return null;
    if (this.musicKind !== 'preview') this._previewRestore = { kind: this.musicKind, scoreId: this._scoreId };
    this._releaseProc(0.3);
    if (this.music && this.music.pause) { try { this.music.pause(); } catch (e) {} }
    return this._startScore(track, 'preview');
  },
  stopPreview() {
    if (this.musicKind !== 'preview') return;
    const restore = this._previewRestore;
    this._previewRestore = null;
    this._releaseProc(0.25);
    this.stopMusic();
    if (!restore || !restore.kind || restore.kind === 'preview') return;
    if (restore.scoreId && typeof Score !== 'undefined' && this.ctx) {
      const back = Score.get(restore.scoreId);
      if (back && this._startScore(back, restore.kind)) return;
    }
    this.playMusic(restore.kind, true);
  },
  playMusic(kind, force) {
    if (!this.unlocked && !force) { this.pending = kind; return; }
    if ((kind === 'menu' || kind === 'boss' || kind === 'shadow') && this.musicKind === kind && this.music && !this.music.paused) return this.music;
    /* faixa do menu que o navegador ainda nao deixou comecar (autoplay barrado,
       pedido pendente): retoma a MESMA faixa em vez de pular pra
       proxima e criar uma segunda musica por cima */
    if (kind === 'menu' && this.musicKind === 'menu' && this.music && this.music.paused && !this.music.ended && !(this.music.currentTime > 0)) {
      const m = this.music;
      this._lastPlayback = null;
      try { const pb = m.play(); this._lastPlayback = pb; if (pb && pb.catch) pb.catch(() => {}); } catch (e) { /* autoplay */ }
      return m;
    }
    if (kind === 'menu') {
      this.intensity = 0;
      this.intensityTarget = 0;
      this._hitMarks = [];
      this._ultUntil = 0;
    }
    const swap = !!this._proc || !!(this.music && !this.music.paused);
    this._stopSting();
    this._releaseProc(1.1);
    this._fadeAway(this.FADE_OUT);
    this._stopMusicKeepFades();
    if (this._useScore(kind)) {
      const chosen = this._chooseScore(kind);
      if (chosen && this._startScore(chosen, kind)) return this.music;
    }
    const track = kind === 'menu' ? this.nextMenuTrack() : this.pickBattleTrack(kind);
    this.musicKind = kind;
    if (!track || !track.file) return;
    const a = new Audio();
    a.preload = 'none';
    a.src = track.file;
    this._guardMusic(a);
    a.loop = kind === 'menu' && this.menuList().length <= 1;
    a.volume = 0;
    a.onended = () => {
      /* menu: com uma faixa so, o loop do elemento ja segura; se houver lista, entra a proxima */
      if (this.music === a && this.musicKind === kind) { this.stopMusic(); this.playMusic(kind, true); } /* stop antes: nunca "retoma" a faixa que acabou */
    };
    a.onerror = () => {
      // faixa listada mas ainda não enviada: cai para a trilha original
      if (this.music !== a) return;
      if (kind === 'menu' && Array.isArray(this.playlist.menuTracks) && this.playlist.menuTracks.length > 1) {
        this.playlist.menuTracks = this.playlist.menuTracks.filter((t) => t.file !== track.file);
        this.playMusic('menu', true);
        return;
      }
      if (kind === 'shadow' && Array.isArray(this.playlist.shadow) && this.playlist.shadow.length > 1) {
        this.playlist.shadow = this.playlist.shadow.filter((t) => t.file !== track.file);
        this.playMusic('shadow', true);
        return;
      }
      if (kind !== 'menu' && Array.isArray(this.playlist.tracks) && this.playlist.tracks.length) {
        this.playlist.tracks = this.playlist.tracks.filter((t) => t.file !== track.file);
        this.playMusic(kind);
      }
    };
    this.music = a;
    this.musicGain = track.gain;
    this.musicCross = 0;
    if (swap) this._fadeInMusic(a, this.FADE_IN);
    this._hotDone = false; /* nova faixa principal: libera UMA hot */
    this.hotWanted = false;
    this._hotMiss = false;
    this.applyMusicVolumes();
    this.nowPlaying = track.title || track.file.split('/').pop();
    this._lastPlayback = null;
    try {
      const playback = a.play();
      this._lastPlayback = playback;
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    } catch (e) { /* política de autoplay ou falha do elemento */ }
    if (typeof UI !== 'undefined' && UI.toast && kind !== 'menu') UI.toast('♪ ' + this.nowPlaying, 2600);
    return a;
  },
  /* TROCA SEM CORTE SECO: a faixa que estava tocando some em FADE_OUT s
     enquanto a nova sobe em FADE_IN s. Musica gerada (score.js) ja tem o
     proprio fade em _releaseProc. stopMusic() direto continua cortando na hora. */
  FADE_OUT: 1.2,
  FADE_IN: 1.0,
  _fading: [],
  _fadeAway(seconds) {
    const a = this.music;
    if (!a || typeof setInterval !== 'function' || typeof Audio === 'undefined' || !(a instanceof Audio) || a.paused || a.ended) return;
    this.music = null;
    const from = this.safeVol(a.volume, 0);
    const ms = Math.max(50, (seconds || this.FADE_OUT) * 1000);
    const t0 = Date.now();
    const f = { a, timer: null };
    const done = () => { clearInterval(f.timer); this._kill(a); this._fading = this._fading.filter((x) => x !== f); };
    f.timer = setInterval(() => {
      const k = 1 - (Date.now() - t0) / ms;
      if (k <= 0) return done();
      try { a.volume = this.safeVol(from * k * k); } catch (e) { done(); }
    }, 50);
    this._fading.push(f);
  },
  _stopMusicKeepFades() {
    const keep = this._fading;
    this._fading = [];
    this.stopMusic();
    this._fading = keep.concat(this._fading);
  },
  _killFading() {
    (this._fading || []).forEach((f) => { clearInterval(f.timer); this._kill(f.a); });
    this._fading = [];
  },
  _fadeInMusic(a, seconds) {
    if (!a || typeof setInterval !== 'function') return;
    const ms = Math.max(50, (seconds || this.FADE_IN) * 1000);
    const t0 = Date.now();
    a._fadeK = 0;
    clearInterval(a._fadeTimer);
    a._fadeTimer = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / ms);
      a._fadeK = k;
      if (this.music === a) this.applyMusicVolumes();
      if (k >= 1 || this.music !== a) clearInterval(a._fadeTimer);
    }, 50);
  },
  stopMusic() {
    this._killFading();
    this._stopHot();
    this._stopSting();
    this._releaseProc(0.08);
    this.musicCross = 0;
    this.hotWanted = false;
    if (this.music) { this._kill(this.music); this.music = null; }
    this.musicKind = null;
  },
  _stopHot() {
    if (!this.musicHot) return;
    this._kill(this.musicHot);
    this.musicHot = null;
  },
  /* para E descarrega: so tirar o src deixava o navegador (Firefox no celular)
     tocar o que ja tinha baixado — duas musicas ao mesmo tempo */
  _kill(a) {
    try { a.pause(); a.removeAttribute('src'); if (a.load) a.load(); } catch (e) { /* ja parado */ }
  },
  /* trava contra musica fantasma: um pedido de tocar antigo que o navegador
     solta depois (autoplay liberado no 1o toque) e calado na hora */
  _guardMusic(a) {
    if (!a || !a.addEventListener) return;
    const hush = () => { if (a !== this.music && a !== this.musicHot) { try { a.pause(); } catch (e) { /* ok */ } } };
    a.addEventListener('play', hush);
    a.addEventListener('playing', hush);
  },
  flushPending() { if (this.pending) { const k = this.pending; this.pending = null; this.playMusic(k); } },
  /* O drama visual ainda avisa o palco. O volume do rock sobe pelo intensity, sem salto de taxa. */
  setTension(on) { this._tension = !!on; },
  fightIntensityTarget(sig) {
    const s = sig || {};
    const parts = [];
    if (s.finalRound) parts.push(0.58);
    const low = this.safeVol(s.low, 0);
    if (low > 0) parts.push(0.42 + low * 0.58);
    const combo = Math.max(0, Number(s.combo) || 0);
    if (combo >= 3) parts.push(Math.min(1, (combo - 2) / 7));
    if (s.ultHold) parts.push(0.92);
    const hits = Math.max(0, Number(s.hitRate) || 0);
    if (hits >= 4) parts.push(Math.min(1, (hits - 3) / 5));
    if (!parts.length) return 0;
    const peak = Math.max.apply(null, parts);
    const stack = parts.reduce((sum, v) => sum + v, 0) - peak;
    return Math.min(1, peak + Math.min(0.22, stack * 0.18));
  },
  /* Um passo por quadro de luta. Sobe mais rápido do que desce, sempre aos poucos. */
  driveIntensity(sig) {
    this._mixFrame += 1;
    if (sig && sig.hit) this._hitMarks.push(this._mixFrame);
    const horizon = this._mixFrame - 180;
    if (this._hitMarks.length) this._hitMarks = this._hitMarks.filter((frame) => frame >= horizon);
    if (sig && sig.ult) this._ultUntil = this._mixFrame + 150;
    const target = this.fightIntensityTarget({
      finalRound: !!(sig && sig.finalRound),
      low: sig && sig.low,
      combo: sig && sig.combo,
      ultHold: this._mixFrame < (this._ultUntil || 0),
      hitRate: this._hitMarks.length,
    });
    this.intensityTarget = target;
    const follow = target > this.intensity ? 0.035 : 0.018;
    this.intensity += (target - this.intensity) * follow;
    if (Math.abs(this.intensity - target) < 0.001) this.intensity = target;
    this._advanceCrossfade();
    this.applyVolumes();
  },
  _advanceCrossfade() {
    if (this._proc) return;
    if (this.musicKind !== 'battle') return;
    if (this.intensity <= 0.32) this._hotMiss = false;
    /* FIX: UMA hot track por faixa principal — antes, com a luta quente,
       cada hot que acabava ja promovia outra: trocava de musica sem parar
       e nenhuma tocava ate o fim. Agora a faixa toca inteira. */
    if (this.intensity >= 0.75 && !this.musicHot && !this._hotMiss && !this._hotDone) this._promoteHotTrack();
    if (this.intensity <= 0.32) this.hotWanted = false;
    else if (this.intensity >= 0.75 && this.musicHot) this.hotWanted = true;
    const goal = this.hotWanted && this.musicHot ? 1 : 0;
    const prev = this.musicCross || 0;
    const step = 0.028;
    const delta = Math.max(-step, Math.min(step, goal - prev));
    this.musicCross = prev + delta;
    if (!this.hotWanted && this.musicCross <= 0.001) {
      this._stopHot();
      this.musicCross = 0;
    }
  },
  _promoteHotTrack() {
    if (!this.music || this.musicKind !== 'battle') return;
    this._hotDone = true; /* uma hot track por faixa — nao fica trocando */
    const next = this.pickBattleTrack();
    if (!next || !next.file || next.file === this.music.src) { this._hotMiss = true; return; }
    const a = new Audio();
    a.preload = 'none';
    a.src = next.file;
    this._guardMusic(a);
    a.loop = false;
    a.volume = 0;
    a.onended = () => { if (this.musicHot === a) this._stopHot(); };
    a.onerror = () => { if (this.musicHot === a) this._stopHot(); };
    this.musicHot = a;
    this.musicHotGain = next.gain;
    this.hotWanted = true;
    this.nowPlaying = next.title || next.file.split('/').pop();
    try {
      const playback = a.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    } catch (e) { /* autoplay */ }
  },
};
AudioSys.init();
