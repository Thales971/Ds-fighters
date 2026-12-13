/* Trilha do capítulo 1: faixas CC0, fora da pasta assets/music
   (lá continuam só os três mp3 originais).
   lufs = volume medido (ffmpeg ebur128). gain leva todas a -14 LUFS: sem ele
   o som pulava 7 dB entre o mapa do ato III e a luta do chefe. Ganho acima
   de 1 só quer dizer "abaixar menos": o volume final nunca passa de 1. */
const HORA_TRILHA = {
  ato1: { file: 'assets/story/music/ato1.ogg', lufs: -15.1, gain: 1.13, titulo: 'Piano do vampiro', autor: 'TAD', licenca: 'CC0', pagina: 'https://opengameart.org/content/vampires-piano' },
  ato2: { file: 'assets/story/music/ato2.ogg', lufs: -15.2, gain: 1.14, titulo: 'Catedral na floresta', autor: 'congusbongus', licenca: 'CC0', pagina: 'https://opengameart.org/content/cathedral-in-the-forest-ambient-loop' },
  ato3: { file: 'assets/story/music/ato3.ogg', lufs: -20.4, gain: 2.09, titulo: 'Lugar escuro', autor: 'SkyleTheFrench', licenca: 'CC0', pagina: 'https://opengameart.org/content/dark-place-loop' },
  ato4: { file: 'assets/story/music/ato4.ogg', lufs: -21.1, gain: 2.27, titulo: 'Loop ambiente', autor: 'epb9000', licenca: 'CC0', pagina: 'https://opengameart.org/content/creepy-ambient-loop' },
  chefe: { file: 'assets/story/music/chefe.ogg', lufs: -13.4, gain: 0.93, titulo: 'Basilisco', autor: 'beardalaxy', licenca: 'CC0', pagina: 'https://opengameart.org/content/basilisk-boss-battle-loop' },
  poeira: { file: 'assets/story/music/poeira.ogg', lufs: -21.0, gain: 2.24, titulo: 'Nostalgia', autor: 'Wolfgang_', licenca: 'CC0', pagina: 'https://opengameart.org/content/regret-short-emotional-piano' },
  final: { file: 'assets/story/music/final.ogg', lufs: -20.2, gain: 2.04, titulo: 'Final feliz', autor: 'Igor Gundarev', licenca: 'CC0', pagina: 'https://opengameart.org/content/happy-end-music' },
};

(function storyScore() {
  if (typeof AudioSys === 'undefined' || !AudioSys.playMusic) return;
  const orig = AudioSys.playMusic.bind(AudioSys);
  AudioSys.playMusic = function (kind, force) {
    const hora = this.modeHint === 'hora' || (this.historiaId && String(this.historiaId).indexOf('hora-') === 0);
    const cue = this.storyCue;
    if ((kind === 'story' || (hora && kind !== 'menu')) && cue && HORA_TRILHA[cue]) {
      return this._playStoryFile(cue, force);
    }
    return orig(kind, force);
  };
  AudioSys.playStory = function (cue) {
    if (!HORA_TRILHA[cue]) return;
    this.storyCue = cue;
    this.modeHint = 'hora';
    this.playMusic('story', true);
  };
  AudioSys._playStoryFile = function (cue, force) {
    const info = HORA_TRILHA[cue];
    if (!this.unlocked && !force) { this.pending = 'story'; this.storyCue = cue; return; }
    if (this.musicKind === 'story' && this._storyCueOn === cue && this.music && !this.music.paused) return this.music;
    const swap = !!this._proc || !!(this.music && !this.music.paused);
    this._stopSting && this._stopSting();
    this._releaseProc && this._releaseProc(1.1);
    /* troca de cena (mapa, luta, chefe, cena do pó): fade em vez de corte seco */
    if (this._fadeAway) this._fadeAway(this.FADE_OUT);
    if (this._stopMusicKeepFades) this._stopMusicKeepFades(); else this.stopMusic();
    const a = new Audio();
    a.preload = 'none';
    a.loop = true;
    const src = info.file;
    a.src = (typeof assetUrl === 'function') ? assetUrl(src) : src;
    if (this._guardMusic) this._guardMusic(a);
    this.music = a;
    this.musicKind = 'story';
    this.musicGain = info.gain || 1;
    this._storyCueOn = cue;
    this.storyCue = cue;
    this.nowPlaying = info.titulo + ' — ' + info.autor;
    if (swap && this._fadeInMusic) this._fadeInMusic(a, this.FADE_IN);
    if (this.applyMusicVolumes) this.applyMusicVolumes();
    try {
      const pb = a.play();
      if (pb && pb.catch) pb.catch(() => {});
    } catch (e) { /* autoplay */ }
    return a;
  };
})();
