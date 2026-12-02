/* DS Fighters — TRILHA DINAMICA: camadas por cima da musica da luta.
   - ULTIMO ROUND (os dois a um round da vitoria, ou luta de 1 round nos ultimos
     30 s): entra uma cama de tensao (pulso grave, tique de relogio, ruido que sobe)
   - VIDA BAIXA (o seu lutador abaixo de 25%; CPU x CPU ou 2 humanos: o mais baixo):
     batimento cardiaco que acelera conforme a vida cai, e a musica abaixa um pouco
   As camadas nao tem nota musical nem tempo fixo: casam com qualquer musica.
   Entram e saem em rampa (nada de corte seco) e seguem o volume da MUSICA. */
(() => {
  if (typeof AudioSys === 'undefined' || typeof Game === 'undefined') return;
  const A = AudioSys;
  const CAMADAS = {
    tensao: { som: 'tension_loop', vol: 0.5 },
    coracao: { som: 'heartbeat', vol: 0.7 },
  };
  const VIDA_BAIXA = 0.25;
  A.camadas = {};
  A.layerDuck = 1;

  /* liga/ajusta/desliga uma camada (alvo 0..1, rate = velocidade do loop) */
  A.camada = function (nome, alvo, rate) {
    const def = CAMADAS[nome];
    if (!def || !this.ctx) return;
    let c = this.camadas[nome];
    const agora = this.ctx.currentTime;
    if (alvo > 0 && !c) {
      const buf = this.buffers[def.som];
      if (!buf || !this.unlocked) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.value = 0;
      src.connect(g).connect(this.ctx.destination);
      try { src.start(); } catch (e) { return; }
      c = this.camadas[nome] = { src, g, alvo: 0 };
    }
    if (!c) return;
    c.alvo = alvo;
    const vol = this.safeVol(alvo * def.vol * this.safeVol(this.vol('music'), 0), 0);
    try { c.g.gain.setTargetAtTime(vol, agora, alvo > 0 ? 0.5 : 0.35); } catch (e) { c.g.gain.value = vol; }
    if (rate) { try { c.src.playbackRate.setTargetAtTime(rate, agora, 0.4); } catch (e) { c.src.playbackRate.value = rate; } }
    if (alvo <= 0) {
      clearTimeout(c.fim);
      c.fim = setTimeout(() => { if (this.camadas[nome] === c && c.alvo <= 0) { try { c.src.stop(); } catch (e) { /* ja parou */ } delete this.camadas[nome]; } }, 1800);
    } else clearTimeout(c.fim);
  };
  A.pararCamadas = function () {
    Object.keys(this.camadas).forEach((k) => this.camada(k, 0));
    this.layerDuck = 1;
  };
  /* mudou o volume nas opcoes: as camadas acompanham na hora */
  const oApply = A.applyVolumes;
  A.applyVolumes = function () {
    const r = oApply.apply(this, arguments);
    if (this.camadas && !this._camadasAplicando) {
      this._camadasAplicando = true;
      try { Object.keys(this.camadas).forEach((k) => { const c = this.camadas[k]; if (c.alvo > 0) this.camada(k, c.alvo); }); } finally { this._camadasAplicando = false; }
    }
    return r;
  };
  const oStopMusic = A.stopMusic;
  if (oStopMusic) A.stopMusic = function () { this.pararCamadas(); return oStopMusic.apply(this, arguments); };
  /* a musica abaixa um pouco enquanto o coracao bate (musicVolume multiplica layerDuck) */
  const oMusicVolume = A.musicVolume;
  A.musicVolume = function () { return this.safeVol(oMusicVolume.apply(this, arguments) * (this.layerDuck == null ? 1 : this.layerDuck)); };

  const G = Game.prototype;
  /* o que a trilha deve fazer agora (puro: testavel sem audio) */
  G.trilhaEstado = function () {
    if (!this.running || this.paused || this.mode === 'demo' || this.roundState !== 'fight') return { tensao: 0, coracao: 0, rate: 1 }; /* pausa: as camadas saem e voltam no resume */
    const need = (this.cfg && this.cfg.roundsToWin) || 2;
    const w = this.teamWins || [0, 0];
    const ultimo = !this.shadow && (need > 1 ? (w[0] === need - 1 && w[1] === need - 1) : (this.roundTimer > 0 && this.roundTimer < 30 * 60));
    const cpu = (this.cfg && this.cfg.cpu) || [];
    const humanos = [0, 1].filter((t) => !cpu[t]);
    const olhar = humanos.length === 1 ? humanos : [0, 1];
    let p = 1;
    for (const t of olhar) { const f = this.activeOf(t); if (f && f.maxHp > 0 && f.alive !== false) p = Math.min(p, Math.max(0, f.hp) / f.maxHp); }
    const baixa = p > 0 && p < VIDA_BAIXA;
    return {
      tensao: ultimo ? 1 : 0,
      coracao: baixa ? 0.55 + (VIDA_BAIXA - p) / VIDA_BAIXA * 0.45 : 0,
      rate: baixa ? 1 + (VIDA_BAIXA - p) / VIDA_BAIXA * 0.6 : 1,
    };
  };
  const oTick = G.tick;
  G.tick = function () {
    const r = oTick.apply(this, arguments);
    if (this.mode === 'demo' || !A.ctx) return r;
    const e = this.trilhaEstado();
    const ult = this._trilha || {};
    if (e.tensao !== ult.tensao) A.camada('tensao', e.tensao);
    if (e.coracao !== ult.coracao || Math.abs((e.rate || 1) - (ult.rate || 1)) > 0.02) A.camada('coracao', e.coracao, e.rate);
    const duck = e.coracao > 0 ? 0.75 : 1;
    if (A.layerDuck !== duck) { A.layerDuck = duck; A.applyVolumes(); }
    this._trilha = e;
    return r;
  };
  const oStop = G.stop;
  G.stop = function () { A.pararCamadas(); this._trilha = null; return oStop.apply(this, arguments); };
})();
