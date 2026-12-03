/* DS Fighters — MAIS FALAS POR LUTADOR (cada um com a propria voz).
   - entrada: sorteia entre 3 frases (intro, intro2, intro3), sem repetir a ultima
   - round ganho no meio da luta: o vencedor PROVOCA (taunt)
   - round que decide a luta: o vencedor diz a frase de VITORIA e, quando ela
     termina, o perdedor diz a de DERROTA (lose)
   - vida abaixo de 25%: frase de VIDA BAIXA (uma vez por lutador por round)
   - RIVAIS (70 pares): quem provoca fala e o outro responde, como um dialogo
   Sem arquivo de voz, cai nas falas escritas (def.quotes) so na legenda.
   Textos: tools/voice_lines.json; voz: tools/build_voices_v2.py. */
(() => {
  if (typeof Game === 'undefined') return;
  const G = Game.prototype;
  const VIDA_BAIXA = 0.25;
  const ESPERA_DERROTA = 150; /* frames que a derrota espera a vitoria terminar */
  const ultimaEntrada = {}; /* id -> ultima entrada usada (nesta sessao) */
  let giro = Math.floor(Date.now() / 1000); /* varia entre sessoes sem gastar Math.random do jogo */

  const QUOTE = { intro: 'intro', intro2: 'intro', intro3: 'intro', taunt: 'taunt', lowhp: 'lowhp', lose: 'lose', win: 'win', ultimate: 'super' };
  G.falaDoLutador = function (f, kind) {
    const row = this.voiceEntry(f.def.id, kind);
    if (row && row.text) return row;
    const q = f.def.quotes && f.def.quotes[QUOTE[kind] || kind];
    return q && q.length && q[0] !== '...' ? { text: q[0] } : null;
  };
  /* escolhe a entrada: entre as que existem, nunca a mesma da ultima vez */
  G.escolheEntrada = function (f) {
    const ops = ['intro', 'intro2', 'intro3'].filter((k) => this.voiceEntry(f.def.id, k));
    if (ops.length < 2) return 'intro';
    const livres = ops.filter((k) => k !== ultimaEntrada[f.def.id]);
    const k = livres[(giro++) % livres.length];
    ultimaEntrada[f.def.id] = k;
    return k;
  };
  const oVoiced = G.voicedLine;
  G.voicedLine = function (f, kind) {
    if (!f) return;
    if (kind === 'intro') kind = this.escolheEntrada(f);
    if (kind === 'intro' || kind === 'win' || kind === 'ultimate') {
      const row = this.voiceEntry(f.def.id, kind);
      if (row && row.text) { this.say(f, row.text, row.file); return; }
      return oVoiced.call(this, f, kind === 'intro' ? 'intro' : kind);
    }
    const row = this.falaDoLutador(f, kind);
    if (row) this.say(f, row.text, row.file || null);
  };
  /* entrada: o primeiro fala, o segundo RESPONDE quando o primeiro termina
     (antes o segundo so aparecia na legenda, sem voz) */
  const oOpening = G.openingLines;
  G.openingLines = function () {
    const [a, b] = this.fighters();
    if (!a || !b) return oOpening.apply(this, arguments);
    /* RIVALIDADE vira dialogo: quem provoca fala, o rival responde quando ele terminar */
    const rival = this.rivalry(a.def.id, b.def.id);
    if (rival) {
      const quem = a.def.id === rival.a ? a : b, outro = quem === a ? b : a;
      this.say(quem, rival.text, rival.file);
      if (rival.resposta && rival.resposta.text) this.depoisDaFala(outro, rival.resposta, 300);
      return;
    }
    this.voicedLine(a, 'intro');
    const row = this.falaDoLutador(b, this.escolheEntrada(b));
    if (row) this.depoisDaFala(b, row, 240);
  };
  /* fila: fala quando a fala atual terminar (ou desiste depois de 'espera' frames) */
  G.depoisDaFala = function (f, row, espera) {
    (this._fila || (this._fila = [])).push({ f, row, ate: this.time + espera });
  };
  /* falando = tocando OU ainda baixando a fala (playVoiceFile e assincrono) */
  const falando = () => typeof AudioSys !== 'undefined' && ((!!AudioSys._lineSrc && typeof AudioSys._lineSrc === 'object') || AudioSys._lineWait === true);
  /* grito do especial: se alguem ja esta falando, so a legenda (nao corta a fala dos outros) */
  const oSpecial = G.voicedSpecial;
  if (oSpecial) {
    G.voicedSpecial = function (f, text) {
      if (falando()) { if (text) this.say(f, text); return; }
      return oSpecial.apply(this, arguments);
    };
  }

  const oBegin = G.beginRound;
  G.beginRound = function () {
    const r = oBegin.apply(this, arguments);
    this._vidaBaixa = {};
    this._fila = []; /* fala pendente de outra luta (ex.: a demo do titulo) nao vaza pra esta */
    return r;
  };

  const oKO = G.onKO;
  G.onKO = function (loser) {
    const antes = this.roundState;
    const voiced = this.voicedLine;
    const wt = loser ? 1 - loser.team : 0;
    const need = (this.cfg && this.cfg.roundsToWin) || 2;
    const decide = loser && (this.teamWins[wt] + 1 >= need);
    /* round no meio da luta: troca a vitoria pela provocacao */
    if (!decide) this.voicedLine = function (f, kind) { return voiced.call(this, f, kind === 'win' ? 'taunt' : kind); };
    try { oKO.apply(this, arguments); } finally { this.voicedLine = voiced; }
    if (antes === 'fight' && this.roundState === 'ko' && decide && loser) {
      const row = this.falaDoLutador(loser, 'lose');
      if (row) this.depoisDaFala(loser, row, ESPERA_DERROTA);
    }
  };

  const oTick = G.tick;
  G.tick = function () {
    const r = oTick.apply(this, arguments);
    if (!this.running || this.mode === 'demo') return r;
    if (this.roundState === 'fight' && !this.shadow && typeof this.activeOf === 'function') {
      const vb = this._vidaBaixa || (this._vidaBaixa = {});
      for (const t of [0, 1]) {
        const f = this.activeOf(t);
        if (!f || !(f.maxHp > 0) || vb[t]) continue;
        const p = f.hp / f.maxHp;
        if (p > 0 && p < VIDA_BAIXA) {
          vb[t] = true;
          const row = this.falaDoLutador(f, 'lowhp');
          if (row) { if (falando()) this.depoisDaFala(f, row, 120); else this.say(f, row.text, row.file || null); }
        }
      }
    }
    const fila = this._fila;
    if (fila && fila.length) {
      while (fila.length && this.time > fila[0].ate) fila.shift();
      if (fila.length && !falando()) { const x = fila.shift(); this.say(x.f, x.row.text, x.row.file || null); }
    }
    return r;
  };
})();
