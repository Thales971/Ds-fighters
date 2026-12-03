/* DS Fighters — NARRADOR QUE REAGE A LUTA.
   Alem de "Round 1 / Lutem / KO", o narrador comenta o que acontece:
   - PRIMEIRO SANGUE: o primeiro golpe da luta
   - contagem de combo falada: 5, 8, 10 e 15 golpes
   - ESTA POR UM FIO: alguem cai abaixo de 15% de vida (uma vez por lutador por round)
   - QUE VIRADA: quem chegou a ficar 35 pontos atras na vida passa o rival
   Pra nao virar ruido: no maximo uma reacao a cada 2,5 s, nunca por cima de outra
   voz (espera ate 1,5 s e desiste) e a mais importante ganha da menos importante.
   Falas geradas por tools/build_voices_v2.py (narrador, tools/voice_lines.json). */
(() => {
  if (typeof Game === 'undefined') return;
  const G = Game.prototype;
  const COMBO = { 5: 'combo5', 8: 'combo8', 10: 'combo10', 15: 'combo15' };
  const PAUSA = 150; /* frames entre duas reacoes */
  const ESPERA = 90; /* quanto uma reacao espera a vez antes de ser descartada */
  const POR_UM_FIO = 0.15;
  const VIRADA = 0.35;

  G.narrAtivo = function (soCombo) {
    if (this.mode === 'demo' || this.shadow) return false; /* sombra tem narracao propria */
    if (this.mode === 'training') return !!soCombo; /* no treino so conta combo */
    return true;
  };
  G._narr = null;
  G.narrEstado = function () {
    if (!this._narr) this._narr = { ultimo: -1e9, fila: null, porFio: {}, deficit: [0, 0], virou: false, ditos: [] };
    return this._narr;
  };
  /* pede pro narrador falar: prioridade maior substitui o que esta na fila */
  G.narrar = function (chave, texto, cor, prioridade, espera) {
    const n = this.narrEstado();
    const prio = prioridade || 1;
    if (n.fila && n.fila.prio > prio) return false;
    n.fila = { chave, texto, cor, prio, ate: this.time + (espera || ESPERA) };
    return true;
  };
  G.narrTick = function () {
    const n = this._narr;
    if (!n || !n.fila) return;
    if (this.time > n.fila.ate) { n.fila = null; return; }
    if (this.time - n.ultimo < PAUSA) return;
    if (typeof AudioSys !== 'undefined' && AudioSys.voiceActive > 0) return; /* alguem falando: espera */
    const f = n.fila;
    n.fila = null;
    n.ultimo = this.time;
    n.ditos.push(f.chave);
    if (this.audio && this.audio.voice) this.audio.voice(f.chave);
    if (f.texto && this.floatText) {
      const a = this.activeOf(0), b = this.activeOf(1);
      const x = a && b ? (a.x + b.x) / 2 : 480;
      this.floatText(x, -300, f.texto, f.cor || '#ffe14d');
    }
  };

  const oBegin = G.beginRound;
  G.beginRound = function () {
    const r = oBegin.apply(this, arguments);
    const n = this.narrEstado();
    n.porFio = {};
    n.deficit = [0, 0];
    n.virou = false;
    n.fila = null;
    return r;
  };

  const oHit = G.registerHit;
  G.registerHit = function (atk, victim, d, blocked) {
    const antes = !!this.firstHit;
    const r = oHit.apply(this, arguments);
    if (!blocked && atk && this.narrAtivo(true)) {
      if (!antes && this.firstHit && this.narrAtivo()) this.narrar('primeiro_sangue', null, null, 2, 240);
      /* o texto PRIMEIRO GOLPE! ja aparece (game.js). A fala acontece uma vez so e costuma cair enquanto o
         "LUTE!" ainda toca: espera mais, e a contagem do combo que vem logo atras nao toma o lugar dela
         (em aparelho lento o "5 golpes!" apagava o "Primeiro sangue!"; a contagem volta no proximo marco) */
      const c = this.combo && this.combo.owner === atk ? this.combo.count : 0;
      const n = this._narr;
      if (COMBO[c] && !(n && n.fila && n.fila.chave === 'primeiro_sangue')) this.narrar(COMBO[c], null, null, 3);
    }
    return r;
  };

  const oTick = G.tick;
  G.tick = function () {
    const r = oTick.apply(this, arguments);
    if (!this.running || !this._narrOk()) return r;
    if (this.roundState === 'fight' && this.narrAtivo()) {
      const n = this.narrEstado();
      const a = this.activeOf(0), b = this.activeOf(1);
      if (a && b && a.maxHp > 0 && b.maxHp > 0) {
        const pa = Math.max(0, a.hp) / a.maxHp, pb = Math.max(0, b.hp) / b.maxHp;
        [[a, pa, 0], [b, pb, 1]].forEach(([f, p, t]) => {
          if (p > 0 && p < POR_UM_FIO && !n.porFio[t]) { n.porFio[t] = true; this.narrar('por_um_fio', 'POR UM FIO!', '#ffe14d', 2); }
        });
        n.deficit[0] = Math.max(n.deficit[0], pb - pa);
        n.deficit[1] = Math.max(n.deficit[1], pa - pb);
        if (!n.virou) {
          if (n.deficit[0] >= VIRADA && pa - pb >= 0.03) { n.virou = true; this.narrar('virada', 'QUE VIRADA!', '#7dff5e', 4); }
          else if (n.deficit[1] >= VIRADA && pb - pa >= 0.03) { n.virou = true; this.narrar('virada', 'QUE VIRADA!', '#7dff5e', 4); }
        }
      }
    }
    this.narrTick();
    return r;
  };
  G._narrOk = function () { return typeof this.activeOf === 'function'; };
})();
