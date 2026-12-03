/* DS Fighters — DESAFIOS.
   1) DESAFIO DE COMBO NO TREINO: um por lutador (js/data/desafios-combo.js, gerado e
      conferido no motor por tools/gera_desafios_combo.cjs). No treino aparece a
      sequencia (ex.: Soco > Soco > Chute > Flecha Solar) com as teclas; cada passo
      tem que acertar o boneco no MESMO combo. Ensina o kit de cada lutador.
   2) DESAFIOS DO DIA: 3 por dia, sorteados pela data (todo mundo tem os mesmos no
      mesmo dia). Completar os 3 libera o proximo acessorio-premio (Boné Dourado,
      Coroa de Cristal...). Contam lutas offline (nao online, nao treino, nao sombra). */
(() => {
  const hoje = (d) => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const semente = (txt) => { let h = 2166136261; for (const c of txt) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rng = (s) => () => { s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) >>> 0; return s / 4294967296; };
  const nomeDe = (id) => { const f = typeof FIGHTERS !== 'undefined' && FIGHTERS.find((x) => x.id === id); return f ? f.name : id; };

  const TIPOS = {
    'vencer-com': { txt: (d) => 'Vença uma luta com ' + nomeDe(d.lutador), ok: (m, d) => m.venceu && m.lutador === d.lutador },
    'so-poderes': { txt: () => 'Vença uma luta sem usar soco nem chute', ok: (m) => m.venceu && !m.usouBasico },
    'combo-8': { txt: () => 'Faça um combo de 8 golpes numa luta', ok: (m) => m.maxCombo >= 8 },
    'perfeito': { txt: () => 'Vença um round sem tomar dano', ok: (m) => m.roundPerfeito },
    'rapido': { txt: () => 'Vença uma luta em menos de 45 segundos', ok: (m) => m.venceu && m.segundos > 0 && m.segundos < 45 },
    'ultimates': { txt: () => 'Use a ultimate 3 vezes numa mesma luta', ok: (m) => m.ults >= 3 },
    'combo-treino': { txt: () => 'Complete um desafio de combo no treino', ok: (m) => !!m.comboTreino },
  };
  /* os 3 do dia: sempre os mesmos pra mesma data */
  const doDia = (data) => {
    const r = rng(semente('dsf-desafios-' + data));
    const ids = Object.keys(TIPOS);
    const escolha = [];
    while (escolha.length < 3) { const k = ids[Math.floor(r() * ids.length)]; if (!escolha.includes(k)) escolha.push(k); }
    /* so lutador que todo mundo tem: fora secretos, os de login e o boneco */
    const fora = typeof Profile !== 'undefined' ? [].concat(Profile.SECRET_IDS || [], Profile.LOGIN_IDS || []) : [];
    const normais = typeof FIGHTERS !== 'undefined' ? FIGHTERS.filter((f) => !f.secret && !fora.includes(f.id) && f.id !== 'boneco-treino' && !f.hidden && !/-nano$|-trans$/.test(f.id)).map((f) => f.id).sort() : [];
    const lutador = normais.length ? normais[Math.floor(r() * normais.length)] : 'emilio';
    return escolha.map((id) => ({ id, lutador }));
  };
  const estado = () => {
    const data = hoje();
    let s = (typeof Profile !== 'undefined' && Profile.setting('desafios')) || null;
    if (!s || typeof s !== 'object' || s.dia !== data) s = { dia: data, feitos: [], premiado: false };
    return s;
  };
  const salva = (s) => { if (typeof Profile !== 'undefined') Profile.setting('desafios', s); };
  const PREMIOS = () => (typeof ACC_LIST !== 'undefined' ? ACC_LIST.filter((a) => a.premio).map((a) => a.id) : []);
  const ganhos = () => { const g = typeof Profile !== 'undefined' && Profile.setting('accGanhos'); return Array.isArray(g) ? g : []; };

  const Desafios = {
    hoje, doDia, TIPOS,
    lista() { const s = estado(); return doDia(s.dia).map((d) => ({ id: d.id, texto: TIPOS[d.id].txt(d), feito: s.feitos.includes(d.id) })); },
    /* confere uma luta (ou o desafio de combo) contra os 3 do dia; devolve os que fecharam agora */
    confere(m) {
      const s = estado();
      const novos = [];
      for (const d of doDia(s.dia)) if (!s.feitos.includes(d.id) && TIPOS[d.id].ok(m, d)) { s.feitos.push(d.id); novos.push(TIPOS[d.id].txt(d)); }
      let premio = null;
      if (s.feitos.length >= 3 && !s.premiado) {
        s.premiado = true;
        const prox = PREMIOS().find((id) => !ganhos().includes(id));
        if (prox) { Profile.setting('accGanhos', ganhos().concat(prox)); premio = ACC_LIST.find((a) => a.id === prox); }
      }
      if (novos.length || premio) salva(s);
      if (typeof UI !== 'undefined' && UI.toast) {
        novos.forEach((t, k) => setTimeout(() => UI.toast('DESAFIO DO DIA ✓ ' + t, 2600), k * 2700));
        if (premio) setTimeout(() => UI.toast('Os 3 desafios do dia! Você ganhou: ' + premio.icon + ' ' + premio.name + ' (Acessórios)', 4200), novos.length * 2700);
      }
      return { novos, premio };
    },
    comboDe(id) { return (typeof DESAFIOS_COMBO !== 'undefined' && DESAFIOS_COMBO[id]) || null; },
    combosFeitos() { const c = typeof Profile !== 'undefined' && Profile.setting('combosFeitos'); return c && typeof c === 'object' ? c : {}; },
  };
  if (typeof window !== 'undefined') window.Desafios = Desafios;
  else if (typeof globalThis !== 'undefined') globalThis.Desafios = Desafios;

  /* ---------- tela DESAFIOS (menu) ---------- */
  if (typeof UI !== 'undefined') {
    UI.enter_desafios = function () {
      const box = document.getElementById('desafios-dia');
      if (box) box.innerHTML = Desafios.lista().map((d) => '<div class="des-row' + (d.feito ? ' ok' : '') + '"><span class="des-ck">' + (d.feito ? '✓' : '○') + '</span><span>' + d.texto + '</span></div>').join('');
      const pr = document.getElementById('desafios-premios');
      if (pr) {
        const g = ganhos();
        pr.innerHTML = '<div class="des-sub">Prêmios (3 desafios num dia = 1 acessório):</div>' + (typeof ACC_LIST !== 'undefined' ? ACC_LIST.filter((a) => a.premio).map((a) => '<span class="des-acc' + (g.includes(a.id) ? ' ok' : '') + '" title="' + a.name + '">' + (g.includes(a.id) ? a.icon + ' ' + a.name : '🔒 ' + a.name) + '</span>').join('') : '');
      }
      const cb = document.getElementById('desafios-combo');
      if (cb) {
        const feitos = Desafios.combosFeitos();
        const total = typeof DESAFIOS_COMBO !== 'undefined' ? Object.keys(DESAFIOS_COMBO).length : 0;
        cb.textContent = 'Desafios de combo no treino: ' + Object.keys(feitos).length + ' de ' + total + ' lutadores. Entre no TREINO com qualquer lutador pra ver o dele.';
      }
    };
    /* VOLTAR / Esc na tela DESAFIOS volta pro menu */
    const oBack = UI.back;
    UI.back = function () {
      if (this.screen === 'desafios' && !(this.stack && this.stack.length)) { if (typeof AudioSys !== 'undefined' && AudioSys.back) AudioSys.back(); return this.toMenu(); }
      return oBack.apply(this, arguments);
    };
    /* acessorios: premio ainda trancado aparece com cadeado */
    const oAcc = UI.enter_acc;
    if (oAcc) UI.enter_acc = function () {
      const r = oAcc.apply(this, arguments);
      const g = ganhos();
      document.querySelectorAll('#acc-list .acc-toggle').forEach((b) => {
        const a = typeof ACC_LIST !== 'undefined' && ACC_LIST.find((x) => x.id === b.dataset.acc);
        if (a && a.premio && !g.includes(a.id)) { b.disabled = true; b.textContent = '🔒 DESAFIOS DO DIA'; b.closest('.acc-row').classList.add('trancado'); }
      });
      return r;
    };
  }

  /* ---------- acompanhando as lutas ---------- */
  if (typeof Game === 'undefined') return;
  const G = Game.prototype;
  const VALE = (g) => !['online', 'demo', 'training'].includes(g.mode) && !g.shadow && !(g.cfg && g.cfg.shadowFight) && g.cfg && !g.cfg.cpu[0];
  const oStart = G.start;
  G.start = function () {
    const r = oStart.apply(this, arguments);
    this._dsf = { usouBasico: false, roundPerfeito: false };
    this._comboDes = null;
    return r;
  };
  const oInput = G.inputFor;
  G.inputFor = function (ti) {
    const inp = oInput.apply(this, arguments);
    if (ti === 0 && this._dsf && this.roundState === 'fight' && inp && (inp.punch || inp.kick)) this._dsf.usouBasico = true;
    return inp;
  };
  const oKO = G.onKO;
  G.onKO = function (loser) {
    const antes = this.roundState;
    const r = oKO.apply(this, arguments);
    if (antes === 'fight' && this._dsf && loser && loser.team === 1) { const w = this.activeOf(0); if (w && w.hp >= w.maxHp - 0.5) this._dsf.roundPerfeito = true; }
    return r;
  };
  const oFinish = G.finishMatch;
  G.finishMatch = function () {
    const ja = this.matchOver;
    const r = oFinish.apply(this, arguments);
    if (!ja && this._dsf && VALE(this) && typeof Profile !== 'undefined') {
      const me = this.teams[0] && this.teams[0].members[0];
      const st = (me && me.stats) || {};
      Desafios.confere({
        venceu: this.teamWins[0] > this.teamWins[1], lutador: me && me.def.id, usouBasico: this._dsf.usouBasico,
        maxCombo: st.maxCombo || 0, ults: st.ults || 0, roundPerfeito: this._dsf.roundPerfeito, segundos: Math.round((this.fightFrames || 0) / 60),
      });
    }
    return r;
  };

  /* desafio de combo no treino: painel com os passos; acertos do J1 no boneco no MESMO combo */
  const ROTULO = { punch: 'Soco', kick: 'Chute' };
  const tecla = (s) => (typeof Input === 'undefined' ? '' : Input.label(0, s.t === 'p' ? 'a' + s.i : s.t));
  G.comboDesafio = function () {
    if (this.mode !== 'training' || !this.cfg || this.cfg.cpu[0]) return null;
    const me = this.activeOf(0);
    if (!me) return null;
    if (!this._comboDes || this._comboDes.id !== me.def.id) {
      const seq = Desafios.comboDe(me.def.id);
      this._comboDes = seq ? { id: me.def.id, seq, passo: 0, feito: !!Desafios.combosFeitos()[me.def.id], sujo: true, flash: 0 } : null;
    }
    return this._comboDes;
  };
  G.comboPasso = function (o, atk) {
    const c = this.comboDesafio();
    if (!c || c.passo >= c.seq.length) return;
    const tipo = o && o.power ? 'p:' + o.power.id : (atk.attack ? atk.attack.kind : '?');
    const quer = (s) => (s.t === 'p' ? 'p:' + s.id : s.t);
    const noCombo = this.combo && this.combo.owner === atk ? this.combo.count : 1;
    if (c.passo > 0 && noCombo < c.passo + 1) c.passo = 0; /* o combo caiu: recomeca */
    if (tipo === quer(c.seq[c.passo])) c.passo++;
    else if (tipo === quer(c.seq[0])) c.passo = 1;
    else c.passo = 0;
    c.sujo = true;
    if (c.passo >= c.seq.length) {
      const fs = Desafios.combosFeitos();
      fs[c.id] = true;
      Profile.setting('combosFeitos', fs);
      c.feito = true;
      c.flash = 120;
      if (this.announce) this.announce('DESAFIO CONCLUÍDO!', '#7dff9a', 'Combo de ' + c.seq.length + ' passos');
      if (this.audio && this.audio.play) this.audio.play('unlock');
      Desafios.confere({ comboTreino: true });
      setTimeout(() => { if (this._comboDes === c) { c.passo = 0; c.sujo = true; } }, 2500);
    }
  };
  if (typeof Fighter !== 'undefined') {
    const oTake = Fighter.prototype.takeHit;
    Fighter.prototype.takeHit = function (d, o) {
      const r = oTake.apply(this, arguments);
      const g = this.game;
      if (r !== false && g && g.mode === 'training' && o && o.attacker && this.team === 1 && o.attacker === g.activeOf(0)) g.comboPasso(o, o.attacker);
      return r;
    };
  }
  const oTick = G.tick;
  G.tick = function () {
    const r = oTick.apply(this, arguments);
    if (typeof document === 'undefined' || !document.getElementById || !this.running) return r;
    let el = document.getElementById('desafio-combo');
    const c = this.comboDesafio();
    if (!c) { if (el) el.hidden = true; return r; }
    if (!el) { const hud = document.getElementById('hud'); if (!hud) return r; el = document.createElement('div'); el.id = 'desafio-combo'; hud.appendChild(el); }
    el.hidden = false;
    if (c.flash > 0) c.flash--;
    /* parado no treino, a carga volta (como a vida): da pra tentar o desafio de novo sem esperar */
    const me = this.activeOf(0);
    if (me && me.state === 'idle' && me.stateTime > 60 && Array.isArray(me.charge)) me.charge = me.charge.map(() => 100);
    if (!c.sujo) return r;
    c.sujo = false;
    el.innerHTML = '<div class="dc-tit">DESAFIO DE COMBO' + (c.feito ? ' <b>✓</b>' : '') + '</div><div class="dc-passos">'
      + c.seq.map((s, k) => '<span class="dc-p' + (k < c.passo ? ' ok' : k === c.passo ? ' agora' : '') + '">' + (s.t === 'p' ? s.nome : ROTULO[s.t] || s.t) + ' <i>' + tecla(s) + '</i></span>').join('<em>›</em>')
      + '</div><div class="dc-dica">Acerte o boneco com tudo no mesmo combo, sem pausa.</div>';
    return r;
  };
  const oStop = G.stop;
  G.stop = function () { const el = typeof document !== 'undefined' && document.getElementById && document.getElementById('desafio-combo'); if (el) el.hidden = true; return oStop.apply(this, arguments); };
})();
