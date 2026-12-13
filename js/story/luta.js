/* Dentro da luta do Capítulo 1: monta o cfg de cada uma das 61 lutas e cuida
   do que o roteiro pede durante ela — RESPIRAR (2 s de defesa parada), vinheta
   do coração, amigo para proteger, luz só em volta do T, poder esquecido, HUD
   escondido, ponte que rebobina, as três fases da Hora Morta e o ATENDER.
   O relatório no fim alimenta horaMissaoOk (fases.js). */
const HoraLuta = {
  s: null,
  toque: false,

  /* Ritmo calibrado no tools/hora_qa_sim.cjs (CPU nível 2 no lugar do jogador):
     luta comum ~2 min, sombra ~2,5–3 min, chefe ~5 min nos 2 rounds no Normal —
     um jogador de verdade leva um pouco mais (roteiro, seção 10). */
  RITMO: {
    eu: 0.31, euRapido: 0.5, eles: 0.215, elesSobrev: 0.18,
    podePerderEu: 0.8, podePerderEles: 1.8,
    chefeEu: 1,
    /* chefe (2 rounds de 180 s): bot vence ~98% / 65% / 20% / 0% e leva ~5 min */
    chefeDano: [0.18, 0.185, 0.19, 0.21], chefeToma: [2.1, 1.85, 2.05, 1.75],
    chefeResiste: 0.5, chefeRecarga: 3, chefeVeloz: 1.08,
    semGuarda: 0.8, aiAcima: 0.75,
  },

  lista(m) { return !m ? [] : (Array.isArray(m) ? m : [m]); },
  tem(L, ef) { return (L.efeitos || []).indexOf(ef) >= 0; },

  /* o: { fase, L, sub, dif, carry, presentes, depois } */
  cfg(o) {
    const f = o.fase;
    const L = o.L;
    const d = HORA_DIFS[o.dif] || HORA_DIFS[1];
    const missao = horaMissaoNoDif(L.missao, d.id);
    const bonus = horaMissaoNoDif(L.bonus, d.id);
    const ms = this.lista(missao);
    const r = horaRitmo(f.id, d.id);
    const S = L.sombra ? HORA_SOMBRAS[L.sombra] : null;
    const eu = L.eu === 'dev-senior' ? 'dev-senior' : 't';
    const contra = S ? eu : (Array.isArray(L.contra) ? L.contra[o.sub || 0] : L.contra);
    const sobrev = ms.find((m) => m.tipo === 'sobreviver');
    const curta = ms.some((m) => m.tipo === 'tempoMax' || m.tipo === 'sobreviver') || this.tem(L, 'soDefende');
    const carry = o.carry || null;
    const umRound = curta || !!S || !!L.npc || !!L.seq || Array.isArray(L.contra) || f.id === 30 || this.tem(L, 'podePerder');
    const timer = L.tempo || (sobrev ? sobrev.n : (L.chefe ? 180 : (S ? 180 : (this.tem(L, 'soDefende') ? 60 : 99))));
    /* ritmo: ~2,5 min por luta comum (roteiro, seção 10) */
    const rapido = ms.some((m) => m.tipo === 'tempoMax');
    const P = this.RITMO;
    let euDano = (rapido ? P.euRapido : P.eu) * (1.22 - (f.id - 1) * 0.008) * (r.dmg / 0.86);
    let elesDano = (sobrev ? P.elesSobrev : P.eles) * r.taken;
    /* 1ª aparição da Hora Morta (fase 21): ela pode ganhar; vencer é o bônus secreto */
    if (this.tem(L, 'podePerder')) { euDano *= P.podePerderEu; elesDano *= P.podePerderEles; }
    if (L.chefe) euDano *= P.chefeEu;
    /* rival com IA acima da dificuldade (ex.: o Vigilante "dif 3" da fase 20):
       a leitura dele continua afiada, mas cada nível a mais bate um pouco menos */
    const aiEf = L.ai != null ? Math.max(0, Math.min(3, L.ai + (d.ai - 1))) : d.ai;
    elesDano *= Math.pow(P.aiAcima, Math.max(0, aiEf - d.ai));
    /* sem defender / sem recuar: o rival bate um pouco menos, senão a missão vira sorte */
    if (ms.some((m) => m.tipo === 'semDefender' || m.tipo === 'semRecuar')) elesDano *= P.semGuarda;
    if ((o.presentes || []).indexOf('luvas') >= 0 && L.chefe) euDano *= 1.05;
    const pal = typeof HoraPalcos !== 'undefined' ? HoraPalcos.def(L.mapa || f.mapa, f) : null;
    const cfg = {
      mode: 'hora',
      teams: [[eu], [contra]],
      stage: pal ? pal.id : 'terminal-onibus',
      stageDef: pal || undefined,
      stageName: pal ? pal.name : '',
      weather: pal && pal.clima ? pal.clima : 'clear',
      bossFight: !!L.chefe,
      horaBoss: L.chefe ? { dano: this.RITMO.chefeDano[d.id], toma: this.RITMO.chefeToma[d.id] } : null,
      cpu: [false, true],
      cpuDifficulty: aiEf,
      difficulty: d.ai,
      horaPace: { eu: Math.round(euDano * 100) / 100, eles: Math.round(elesDano * 100) / 100 },
      horaTaken: r.taken,
      horaFase: f.id,
      horaMissao: missao,
      horaBonus: bonus,
      pets: [(typeof PETS !== 'undefined' ? PETS[0] : null), (typeof PETS !== 'undefined' ? PETS[0] : null)],
      roundsToWin: L.chefe ? 2 : (umRound ? 1 : 2),
      timer,
      music: L.chefe ? 'boss' : (S ? 'shadow' : 'battle'),
      historia: 'hora-' + f.id,
      storyCue: L.chefe ? 'chefe' : (this.tem(L, 'tarjas') ? 'poeira' : null) || (f.id >= 30 ? 'final' : (f.id >= 25 ? 'ato4' : (f.id >= 16 ? 'ato3' : (f.id >= 7 ? 'ato2' : 'ato1')))),
      rivalLine: S ? (S.fala || '') : '',
      onStage: (g) => { if (typeof HoraPalcos !== 'undefined') HoraPalcos.aplicar(g, L.mapa || f.mapa, f); },
      onReady: (g) => this.inicio(g, o, cfg),
      horaTick: (g) => this.tick(g),
      horaDrawWorld: (ctx, g) => this.desenhaMundo(ctx, g),
      horaDrawScreen: (ctx, g) => this.desenhaTela(ctx, g),
    };
    if (S) {
      const mem = Math.round((L.mem || S.mem) * [0.78, 1, 1.12, 1.25][d.id]);
      const frases = typeof HORA_ROTEIRO !== 'undefined' && HORA_ROTEIRO.sussurros ? HORA_ROTEIRO.sussurros : null;
      cfg.shadowFight = true;
      cfg.weather = this.tem(L, 'escuro') ? 'clear' : 'darkfog';
      cfg.shadowStory = {
        nome: S.nome + (L.versao === 2 ? ' 2' : ''),
        titulo: 'Sombra do T',
        fala: L.sombra === 'silencio' ? '...' : (S.fala || ''),
        jeito: S.jeito || null,
        mem,
        memAtual: null,
        rapida: (S.rapida || 1) * (L.versao === 'pequena' ? 0.85 : 1),
        vidas: 3,
        vidaJogador: 400,
        vidaAtual: carry && carry.hp ? carry.hp : null,
        vidasAtuais: carry && carry.vidas ? carry.vidas : null,
        frases,
        fragEvery: L.maratona ? 420 : 600,
        ai: [1, 2, 3, 3][d.id],
        dano: [0.42, 0.56, 0.7, 0.86][d.id] * (L.versao === 'pequena' ? 0.7 : 1),
      };
      cfg.onShadowFrag = (g) => { if (this.s) { this.s.frags += 1; if (this.tem(L, 'escuro')) this.s.luzExtra = 600; } };
      cfg.onShadowLife = (g) => this.vidaPerdida(g);
    }
    return cfg;
  },

  /* chamado no fim do Game.start: lutadores criados, round 1 montado */
  inicio(g, o, cfg) {
    const L = o.L;
    const eu = g.teams[0].members[0];
    const ele = g.teams[1].members[0];
    const carry = o.carry || null;
    this.s = {
      o, L, g, cfg,
      t: 0, round: 1, wins0: 0,
      defendeu: false, recuoSeg: 0, recuou: false, parado: 0, paradoMax: 0, pulou: false,
      danoBasico: 0, danoPoder: 0, combo: 0, poderes: new Set(), ultimo: -1, repetiu: false,
      respHold: 0, respHoldDano: false, respiros: 0, respirosLimpos: 0, resp: 0,
      frags: 0, perdeuVida: false, acertos: 0, contras: 0, ultsAcertadas: 0, fimComUlt: false,
      atender: 0, caixaPostal: 0, danoTomadoRound: 0, roundsPerfeitos: [], danoNele: 0,
      vinheta: 0, batida: 0, luzExtra: 0, esquecido: -1, esqueceAte: 0, rebob: [], rebobFx: 0,
      falas: [], fase: 'A', amigoI: 0, amigoT: 0, revive: (o.presentes || []).indexOf('brasa') >= 0 && L.chefe,
      chao: (o.presentes || []).indexOf('chao') >= 0 && L.chefe, chaoUsado: {},
      npc: null, ataqueNpc: null, alvoNpc: 0, graos: [], hpIni0: eu ? eu.maxHp : 0,
    };
    const s = this.s;
    if (L.eu === 't-jovem' && eu) eu.def = Object.assign({}, eu.def, { name: 'T JOVEM', title: 'Antes do loop' });
    if (L.eu === 't-sem-mascara' && eu) eu.def = Object.assign({}, eu.def, { name: 'T', title: 'Sem máscara' });
    /* sequência: a vida vem da luta anterior */
    if (carry && carry.hp && eu && !g.cfg.shadowFight) { eu.hp = Math.max(1, Math.min(eu.maxHp, carry.hp)); eu.redHp = eu.hp; }
    if (L.npc) {
      const n = L.npc;
      const max = n.vida <= 1 ? 1 : Math.round(n.vida * [1.25, 1, 0.9, 0.8][o.dif != null ? o.dif : 1]);
      s.npc = { id: n.id, nome: n.nome, x: n.canto ? 64 : 480, hp: max, max, aliada: !!n.aliada, acalma: n.acalma || 0, cd: 0, flash: 0, sprite: n.id === 't-jovem' ? 't' : n.id };
      if (eu) eu.x = s.npc.x + 120;
      if (ele) ele.x = n.canto ? 820 : 760;
    }
    /* chefe: "efeitos duram 50% menos" (texto da Hora Morta) vale de verdade na luta final */
    if (L.chefe && ele) ele.statusResist = this.RITMO.chefeResiste;
    this.vigiar(g, eu, ele);
    this.botaoAtender(false);
    if (this.tem(L, 'hudOculto') && typeof document !== 'undefined' && document.body) document.body.classList.add('hora-hud-oculto');
    if (this.tem(L, 'silencio') && typeof AudioSys !== 'undefined' && AudioSys.storyMute) AudioSys.storyMute(true);
  },

  /* embrulha takeHit/defeat dos dois lados desta luta */
  vigiar(g, eu, ele) {
    const self = this;
    const s = this.s;
    g.teams[1].members.forEach((f) => {
      const oTake = f.takeHit;
      f.takeHit = function (d, o) {
        const op = o || {};
        const p = op.power || (op.attacker && op.attacker.cast && op.attacker.cast.p) || null;
        const ult = !!(p && p.slot === 'ultimate');
        if (s.L.chefe && s.fase === 'C' && ult && op.attacker && op.attacker.team === 0) {
          if (g.floatText) g.floatText(this.x, this.y - 220, 'O TEMPO JÁ É MEU', '#d8b0ff');
          return false;
        }
        if (self.tem(s.L, 'soDefende') && !this._horaRiso) {
          if (g.floatText && (!this._lastNull || g.time - this._lastNull > 12)) g.floatText(this.x, this.y - 210, 'DEFENDEU', '#ffe9a8');
          this._lastNull = g.time;
          this.state = 'block'; this.stateTime = 0;
          return false;
        }
        const hp0 = this.hp;
        const res = oTake.call(this, d, o);
        const dano = Math.max(0, hp0 - this.hp);
        if (dano > 0 && op.attacker && op.attacker.team === 0) {
          s.acertos += 1;
          s.danoNele += dano;
          if (op.ability || op.power || p) s.danoPoder += dano; else s.danoBasico += dano;
          if (op._fsCounter) s.contras += 1;
          if (ult) s.ultsAcertadas += 1;
          if (this.hp <= 0) s.fimComUlt = ult;
          if (self.tem(s.L, 'soDefende') && s.acertos >= 3) self.encerrar(g, this);
        }
        return res;
      };
      const oDef = f.defeat;
      f.defeat = function (sign) {
        if (s.L.chefe && s.atender < 300 && !s._forcar) { this.hp = 1; this.redHp = Math.max(this.redHp || 1, 1); if (g.floatText && g.time % 30 === 0) g.floatText(this.x, this.y - 240, 'ATENDE', '#9effc4'); return; }
        if ((self.tem(s.L, 'semNocaute') || self.tem(s.L, 'soDefende')) && !s._forcar) { this.hp = 1; return; }
        return oDef.call(this, sign);
      };
    });
    if (!eu) return;
    const oTakeEu = eu.takeHit;
    eu.takeHit = function (d, o) {
      const hp0 = this.hp;
      /* presente Chão Firme: o 1º golpe de cada fase do chefe não empurra */
      if (s.chao && !s.chaoUsado[s.fase] && o && o.attacker) {
        s.chaoUsado[s.fase] = true;
        o = Object.assign({}, o, { kx: 0.01, launch: 0, sweep: false });
        if (g.floatText) g.floatText(this.x, this.y - 230, 'CHÃO FIRME', '#c9b48a');
      }
      const res = oTakeEu.call(this, d, o);
      const dano = Math.max(0, hp0 - this.hp);
      if (dano > 0) {
        s.danoTomadoRound += dano;
        if (s.respHold > 0) s.respHoldDano = true;
        s.vinheta = Math.min(1, s.vinheta + 0.22);
        s.batida = 18;
      }
      return res;
    };
    const oDefEu = eu.defeat;
    eu.defeat = function (sign) {
      if (self.tem(s.L, 'naoPerde')) { this.hp = 1; return; }
      if (s.revive && !g.cfg.shadowFight) {
        s.revive = false;
        this.hp = Math.round(this.maxHp * 0.25); this.redHp = this.hp;
        this.addStatus && this.addStatus('invuln', 120);
        if (g.announce) g.announce('BRASA', '#ffb35a', 'O Dante acendeu de novo');
        return;
      }
      return oDefEu.call(this, sign);
    };
    if (this.tem(s.L, 'esquece')) {
      const oCast = eu.startCast;
      eu.startCast = function (i, p) {
        if (i === s.esquecido && g.time < s.esqueceAte) {
          if (g.floatText) g.floatText(this.x, this.y - 210, 'ESQUECIDO', '#9a9aa8');
          return;
        }
        s.esquecido = i;
        s.esqueceAte = g.time + 600;
        return oCast.call(this, i, p);
      };
    }
    /* amigo parado: o rival às vezes vai atrás dele */
    if (s.npc && !s.npc.aliada) {
      const oInput = g.inputFor;
      g.inputFor = function (ti) {
        if (ti === 1 && s.npc && s.npc.hp > 0 && s.alvoNpc > 0 && typeof AI !== 'undefined') {
          const f = this.activeOf(1);
          const alvo = Object.create(this.activeOf(0));
          alvo.x = s.npc.x; alvo.y = 0; alvo.vx = 0; alvo.vy = 0; alvo.state = 'idle'; alvo.onGround = true;
          return AI.think(f, alvo, this.cfg.cpuDifficulty);
        }
        if (ti === 1 && self.tem(s.L, 'soDefende')) {
          const f = this.activeOf(1);
          const opp = this.activeOf(0);
          const inp = Object.assign({}, typeof EMPTY_INPUT !== 'undefined' ? EMPTY_INPUT : {});
          if (!f._horaRiso) { if (opp.x > f.x) inp.left = true; else inp.right = true; }
          return inp;
        }
        return oInput.call(this, ti);
      };
    } else if (this.tem(s.L, 'soDefende')) {
      const oInput = g.inputFor;
      g.inputFor = function (ti) {
        if (ti !== 1) return oInput.call(this, ti);
        const f = this.activeOf(1);
        const opp = this.activeOf(0);
        const inp = Object.assign({}, typeof EMPTY_INPUT !== 'undefined' ? EMPTY_INPUT : {});
        if (!f._horaRiso) { if (opp.x > f.x) inp.left = true; else inp.right = true; }
        return inp;
      };
    }
  },

  encerrar(g, alvo) {
    const s = this.s;
    if (!s || !alvo || alvo.hp <= 0) return;
    s._forcar = true;
    alvo.hp = 0;
    alvo.defeat(alvo.x > g.teams[0].members[0].x ? 1 : -1);
  },

  vidaPerdida(g) {
    const s = this.s;
    if (!s) return;
    s.perdeuVida = true;
    if (this.tem(s.L, 'assist')) {
      const quem = ['Jess', 'Kauê', 'Dev Veterano'][s.amigoI % 3];
      s.amigoI += 1;
      const sh = g.teams[1].members[0];
      if (sh) sh._shadowStun = Math.max(sh._shadowStun || 0, 180);
      this.fala(quem, quem === 'Jess' ? 'Tô aqui!' : (quem === 'Kauê' ? 'Segura, campeão!' : 'As pistolas tão carregadas.'), 180);
    }
  },

  fala(quem, texto, dur) {
    if (!this.s) return;
    this.s.falas.push({ quem, texto, t: dur || 180 });
    if (typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(quem);
  },

  segurandoAtender() {
    if (this.toque) return true;
    if (typeof Input === 'undefined') return false;
    try {
      const key = Input.p1 && Input.p1.tag ? Input.down(Input.p1.tag) : false;
      const pad = Input.pad ? Input.pad(0) : null;
      return !!(key || (pad && pad.tag));
    } catch (e) { return false; }
  },

  botaoAtender(on) {
    if (typeof document === 'undefined' || !document.getElementById) return;
    let b = document.getElementById('hora-atender');
    if (!on) { if (b) b.hidden = true; this.toque = false; return; }
    if (!b) {
      const wrap = document.getElementById('stage-wrap') || document.body;
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'hora-atender';
      b.className = 'hora-atender';
      b.innerHTML = '<span>ATENDER</span><small>segure (troca: R / L2)</small>';
      const on1 = (e) => { e.preventDefault(); this.toque = true; };
      const off = () => { this.toque = false; };
      b.addEventListener('pointerdown', on1);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('pointerleave', off);
      wrap.appendChild(b);
    }
    b.hidden = false;
  },

  tick(g) {
    const s = this.s;
    if (!s || s.g !== g) return;
    const L = s.L;
    const p = g.teams[0].members[0];
    const e = g.activeOf ? g.activeOf(1) : g.teams[1].members[0];
    if (!p) return;
    s.t += 1;
    /* rounds: perfeito = round ganho sem tomar dano */
    if (g.round !== s.round) {
      const ganhou = (g.teamWins[0] || 0) > s.wins0;
      if (ganhou && s.danoTomadoRound <= 0) s.roundsPerfeitos.push(s.round);
      s.wins0 = g.teamWins[0] || 0;
      s.round = g.round;
      s.danoTomadoRound = 0;
    }
    const h = p.held || {};
    const back = (p.dir === 1 && h.left) || (p.dir === -1 && h.right);
    const guarda = !!(p.blocking || p.state === 'block' || p.state === 'crouchblock');
    if (guarda || back) s.defendeu = s.defendeu || guarda;
    if (back && p.onGround && Math.abs(p.vx || 0) > 0.2) { s.recuoSeg += 1; if (s.recuoSeg > 60) s.recuou = true; } else s.recuoSeg = 0;
    const mexe = h.left || h.right || h.up || h.down || h.punch || h.kick || p.state === 'attack' || p.state === 'cast' || Math.abs(p.vx || 0) > 0.4 || !p.onGround;
    if (!mexe) { s.parado += 1; if (s.parado > s.paradoMax) s.paradoMax = s.parado; } else s.parado = 0;
    if (!p.onGround && (p.vy || 0) < -1) s.pulou = true;
    if (p.cast && p.cast.t === 1 && p.cast.p) {
      const id = p.cast.p.id || String(p.cast.i);
      if (s.ultimo === id) s.repetiu = true;
      s.ultimo = id;
      s.poderes.add(id);
    }
    if (g.combo && g.combo.owner === p && g.combo.count > s.combo) s.combo = g.combo.count;
    /* RESPIRAR: defesa segurada, parado no chão, 2 s */
    const quieto = guarda && p.onGround && Math.abs(p.vx || 0) < 0.6 && (p.state === 'block' || p.state === 'crouchblock' || p.state === 'idle');
    if (quieto) s.respHold += 1;
    else { s.respHold = 0; s.respHoldDano = false; }
    if (s.respHold === 120) {
      s.respiros += 1;
      if (!s.respHoldDano) s.respirosLimpos += 1;
      s.resp = 50;
      s.vinheta = Math.max(0, s.vinheta - 0.5);
      p.ultimate = Math.min(100, (p.ultimate || 0) + 8);
      if (g.floatText) g.floatText(p.x, p.y - 220, 'RESPIROU', '#bfe8ff');
      if (s.npc && s.npc.acalma) { s.npc.hp = Math.min(s.npc.max, s.npc.hp + s.npc.max * s.npc.acalma); s.npc.flash = 20; }
      if (this.tem(L, 'conta')) this.fala('Dev Sênior', ['um...', 'dois...', 'três...'][Math.min(2, s.respiros - 1)], 90);
    }
    if (s.respHold > 0 && s.respHold < 120 && this.tem(L, 'conta') && s.respHold % 40 === 0 && s.respiros < 3) this.fala('Dev Sênior', ['um...', 'dois...', 'três...'][(s.respHold / 40) - 1] || '', 40);
    if (s.respHold === 0) s.respHoldDano = false;
    if (s.resp > 0) s.resp -= 1;
    /* bot de teste: missão cumprida, ele para de forçar respirar/atender */
    if (s.respiros >= 3) p._horaRespirou = true;
    if (s.atender >= 300) p._horaAtendeu = true;
    /* vinheta do coração: sobe com vida baixa, desce sozinha devagar */
    if (this.tem(L, 'vinheta') || L.chefe || (g.cfg.shadowFight && L.sombra === 'ansiedade')) {
      const baixa = p.maxHp ? 1 - p.hp / p.maxHp : 0;
      s.vinheta = Math.max(baixa * 0.6, s.vinheta - 0.0025);
    } else s.vinheta = Math.max(0, s.vinheta - 0.01);
    if (s.batida > 0) s.batida -= 1;
    if (s.luzExtra > 0) s.luzExtra -= 1;
    /* rebobina a cada 30 s: todo mundo volta 2 s no lugar */
    if (this.tem(L, 'rebobina')) {
      s.rebob.push(g.allFighters().map((f) => ({ f, x: f.x, y: f.y })));
      if (s.rebob.length > 121) s.rebob.shift();
      if (s.t % 1800 === 0 && s.rebob.length > 100) {
        s.rebob[0].forEach((q) => { q.f.x = q.x; q.f.y = q.y; q.f.vx = 0; q.f.vy = 0; });
        s.rebobFx = 30;
        if (g.announce) g.announce('REBOBINOU', '#bfe8ff', 'A ponte voltou dois segundos');
      }
      if (s.rebobFx > 0) s.rebobFx -= 1;
    }
    /* soDefende: o Dev Sênior abaixa a guarda pra rir de vez em quando */
    if (this.tem(L, 'soDefende') && e) {
      const c = s.t % 300;
      e._horaRiso = c > 240;
      if (c === 241 && g.floatText) g.floatText(e.x, e.y - 220, 'HA HA', '#ffe9a8');
    }
    if (this.tem(L, 'semNocaute') && e && e.maxHp) s.danoNeleMax = Math.max(s.danoNeleMax || 0, Math.round((1 - e.hp / e.maxHp) * 100));
    this.tickNpc(g, p, e);
    if (L.chefe && e) this.tickChefe(g, p, e);
    s.falas.forEach((f) => { f.t -= 1; });
    s.falas = s.falas.filter((f) => f.t > 0).slice(-3);
  },

  tickNpc(g, p, e) {
    const s = this.s;
    const n = s.npc;
    if (!n || !e) return;
    if (n.flash > 0) n.flash -= 1;
    if (n.aliada) {
      n.cd -= 1;
      if (n.cd <= 0 && Math.abs(e.x - n.x) < 260 && e.alive) {
        n.cd = 240;
        if (e.takeHit) e.takeHit(18, { attacker: p, dirSign: e.x > n.x ? 1 : -1, kx: 4, stun: 12 });
        if (g.floatText) g.floatText(n.x, -200, n.nome + '!', '#ffd36b');
      }
    }
    if (n.hp <= 0) return;
    /* a cada ~8 s o rival vai atrás do amigo por 3 s */
    if (!n.aliada) {
      if (s.alvoNpc > 0) s.alvoNpc -= 1;
      else if (s.t % 480 === 240) s.alvoNpc = 180;
    }
    const dano = (q) => {
      const corpo = !!(p && Math.abs(p.x - n.x) < 46 && p.onGround);
      if (corpo && !n.aliada) return; /* o T na frente segura o golpe */
      n.hp = Math.max(0, n.hp - q);
      n.flash = 14;
      if (g.floatText) g.floatText(n.x, -180, '-' + Math.round(q), '#ff8a8a');
      if (n.hp <= 0) {
        s.npcCaiu = true;
        if (g.announce) g.announce(n.nome + ' CAIU', '#ff8a8a', 'A missão era proteger');
      }
    };
    /* golpe do rival que alcança o amigo */
    if (e.state === 'attack' && e.attack && s.ataqueNpc !== e.attack) {
      const alcance = e.x + (e.dir || 1) * 70;
      if (Math.abs(alcance - n.x) < 60 && Math.abs(e.x - n.x) < 130) {
        s.ataqueNpc = e.attack;
        dano(n.max <= 1 ? 1 : 16);
      }
    }
    (g.projectiles || []).forEach((pr) => {
      if (!pr || pr.dead || !pr.owner || pr.owner.team !== 1 || pr._horaNpc) return;
      if (Math.abs(pr.x - n.x) < (pr.r || 20) + 26 && (pr.y || 0) > -170) {
        pr._horaNpc = true;
        dano(n.max <= 1 ? 1 : 14);
      }
    });
  },

  tickChefe(g, p, e) {
    const s = this.s;
    const R = typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO.chefe || {} : {};
    const pct = e.maxHp ? e.hp / e.maxHp : 1;
    const antes = s.fase;
    s.fase = pct > 0.6 ? 'A' : (pct > 0.25 ? 'B' : 'C');
    if (s.fase !== antes) {
      if (g.announce) g.announce(s.fase === 'B' ? 'O PÓ' : 'A LIGAÇÃO', s.fase === 'B' ? '#f4efe6' : '#9effc4', s.fase === 'B' ? 'Pegue os grãos que brilham' : 'Segure ATENDER enquanto desvia');
      if (s.fase === 'C') {
        this.botaoAtender(true);
        if (R.ligacao) this.fala(R.ligacao.quem || 'Hora Morta', R.ligacao.fala || R.ligacao, 200);
        if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('sino');
      }
    }
    if (s.fase !== 'C') this.botaoAtender(false);
    /* FASE 2 (abaixo da metade): "o relógio acelera" — poderes recarregam mais rápido e ela anda mais */
    if (e.enrage) {
      if (s.t % this.RITMO.chefeRecarga === 0 && e.cd) for (let i = 0; i < e.cd.length; i++) if (e.cd[i] > 0) e.cd[i] -= 1;
      if (s.fase !== 'C') e.tourneySpd = this.RITMO.chefeVeloz;
    }
    /* fase B: o pó vira fragmento; pegar = 55 de dano direto */
    if (s.fase === 'B') {
      if (s.t % 150 === 0 && s.graos.length < 5) s.graos.push({ x: 120 + Math.random() * 720, y: -330, vy: 0.6 + Math.random() * 0.4, t: 0 });
      s.graos.forEach((q) => {
        q.t += 1;
        q.y = Math.min(-20, q.y + q.vy);
        q.x += Math.sin(q.t * 0.05) * 0.6;
        if (Math.abs(q.x - p.x) < 44 && Math.abs(q.y - (p.y - 80)) < 90) {
          q.pego = true;
          e.hp = Math.max(1, e.hp - 55); e.redHp = Math.max(e.hp, (e.redHp || 0) - 55);
          s.frags += 1;
          if (g.floatText) g.floatText(e.x, e.y - 220, '-55', '#f4efe6');
        }
      });
      s.graos = s.graos.filter((q) => !q.pego && q.t < 900);
    } else s.graos = [];
    /* fase C: ATENDER segurado, a Hora Morta corre mais */
    if (s.fase === 'C') {
      const seg = this.segurandoAtender();
      if (seg && p.alive) s.atender += 1;
      e.tourneySpd = seg ? 1.22 : (e.enrage ? this.RITMO.chefeVeloz : 1);
      if (e.cast && e.cast.p && e.cast.p.id === 'caixa-postal' && e.cast.t === 1 && Math.abs(e.x - p.x) < 220 && s.atender > 0) {
        s.atender = 0;
        s.caixaPostal += 1;
        if (g.announce) g.announce('CAIXA POSTAL', '#d8b0ff', 'Deixe seu recado... (o ATENDER voltou pro zero)');
      }
      /* os amigos entram um por um na borda da tela */
      s.amigoT += 1;
      const amigos = R.amigos || [];
      if (s.amigoT % 360 === 120 && s.amigoI < amigos.length) {
        const a = amigos[s.amigoI++];
        this.fala(a.quem || a.id, a.fala, 200);
        if (e.takeHit) e.takeHit(22, { attacker: p, dirSign: e.x > p.x ? 1 : -1, kx: 3, stun: 18 });
      } else if (s.amigoI >= amigos.length && amigos.length && !s.vigilante && s.atender >= 300) {
        s.vigilante = true;
        if (R.vigilante) this.fala(R.vigilante.quem || 'Vigilante', R.vigilante.fala || R.vigilante, 220);
      }
    }
    if (p.maxHp && p.hp / p.maxHp < 0.3 && !s.respiraDito && R.respira) { s.respiraDito = true; this.fala(R.respira.quem || 'T', R.respira.fala || R.respira, 160); }
  },

  /* ---------- desenho ---------- */
  img(src) {
    this._imgs = this._imgs || {};
    if (!this._imgs[src]) { const im = new Image(); im.src = typeof assetUrl === 'function' ? assetUrl(src) : src; this._imgs[src] = im; }
    return this._imgs[src];
  },

  desenhaMundo(ctx, g) {
    const s = this.s;
    if (!s) return;
    const gy = 0; /* aqui o contexto já está transladado: o chão é y = 0 (game.js) */
    const n = s.npc;
    if (n) {
      ctx.save();
      const x = n.x;
      if (n.id === 'servidor') {
        ctx.fillStyle = n.flash ? '#ff7a7a' : '#1b2633';
        ctx.fillRect(x - 34, gy - 150, 68, 150);
        for (let k = 0; k < 9; k++) {
          ctx.fillStyle = (k + (g.time >> 3)) % 3 ? '#39ffb0' : '#ffcf5a';
          ctx.fillRect(x - 24, gy - 140 + k * 15, 6, 4);
          ctx.fillStyle = '#2f4256';
          ctx.fillRect(x - 12, gy - 141 + k * 15, 36, 6);
        }
      } else {
        const sp = this.img('assets/sprites/' + n.sprite + '.png');
        const esc = n.id === 't-jovem' ? 0.62 : 0.78;
        if (sp.complete && sp.naturalWidth) {
          ctx.globalAlpha = n.hp <= 0 ? 0.35 : 1;
          if (n.flash) ctx.filter = 'brightness(1.8)';
          const w = 320 * esc, hh = 260 * esc;
          ctx.drawImage(sp, 0, 0, 320, 260, x - w / 2, gy - hh + 8, w, hh);
          ctx.filter = 'none';
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = '#d8d0c0';
          ctx.fillRect(x - 16, gy - 110, 32, 110);
        }
      }
      if (n.max > 1) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x - 50, gy - 190, 100, 10);
        ctx.fillStyle = n.hp / n.max > 0.35 ? '#7dff9a' : '#ff6a5a';
        ctx.fillRect(x - 49, gy - 189, 98 * (n.hp / n.max), 8);
      }
      ctx.fillStyle = '#f4f0e6';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.nome + (n.aliada ? '' : ' · PROTEJA'), x, gy - 196);
      ctx.restore();
    }
    if (s.graos.length) {
      ctx.save();
      s.graos.forEach((q) => {
        const a = 0.6 + Math.sin(q.t * 0.15) * 0.3;
        ctx.fillStyle = 'rgba(255,250,236,' + a.toFixed(2) + ')';
        ctx.shadowColor = '#fffbe8';
        ctx.shadowBlur = 14;
        ctx.fillRect(q.x - 4, gy + q.y - 4, 8, 8);
      });
      ctx.restore();
    }
    /* RESPIRAR: anel enchendo em volta do T */
    const p = g.teams[0].members[0];
    if (p && (s.respHold > 10 || s.resp > 0)) {
      const k = s.resp > 0 ? 1 : Math.min(1, s.respHold / 120);
      ctx.save();
      ctx.strokeStyle = s.resp > 0 ? 'rgba(191,232,255,' + (s.resp / 50).toFixed(2) + ')' : 'rgba(191,232,255,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, gy + p.y - 120, 46 + (s.resp > 0 ? (50 - s.resp) * 0.6 : 0), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
      ctx.stroke();
      ctx.restore();
    }
  },

  desenhaTela(ctx, g) {
    const s = this.s;
    if (!s) return;
    const W = 960, H = 540;
    const L = s.L;
    const p = g.teams[0].members[0];
    const gy = typeof GROUND_Y !== 'undefined' ? GROUND_Y : 458;
    if (typeof HoraPalcos !== 'undefined') HoraPalcos.desenha(ctx, g, L.mapa || s.o.fase.mapa);
    if (this.tem(L, 'escuro') && p) {
      const r = s.luzExtra > 0 ? 300 : 170;
      const grd = ctx.createRadialGradient(p.x, gy + p.y - 100, r * 0.35, p.x, gy + p.y - 100, r);
      grd.addColorStop(0, 'rgba(0,0,0,0)');
      grd.addColorStop(1, 'rgba(2,2,6,0.94)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      /* no breu, só os olhos de quem caça aparecem: dá pra fugir sem ver o corpo */
      const t2 = g.teams[1];
      const e = t2 && t2.members[t2.active || 0];
      if (e && e.alive !== false && Math.abs(e.x - p.x) > r * 0.55) {
        const lado = e.facing || (e.x > p.x ? -1 : 1);
        const ey = gy + e.y - 176, ex = e.x + lado * 6;
        const a = 0.82 + Math.sin(g.time * 0.08) * 0.18;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = '#ff2034'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(255,60,72,' + a.toFixed(3) + ')';
        for (let k = 0; k < 2; k++) { ctx.fillRect(ex - 11, ey, 8, 4); ctx.fillRect(ex + 3, ey, 8, 4); }
        ctx.restore();
      }
    }
    if (this.tem(L, 'neblina')) {
      ctx.fillStyle = 'rgba(120,180,110,0.14)';
      ctx.fillRect(0, 0, W, H);
    }
    if (s.vinheta > 0.02) {
      const pulso = s.batida > 0 ? 0.25 : Math.max(0, Math.sin(g.time * 0.14)) * 0.08;
      const a = Math.min(0.85, s.vinheta * 0.7 + pulso * s.vinheta);
      const grd = ctx.createRadialGradient(W / 2, H / 2, H * (0.62 - s.vinheta * 0.25), W / 2, H / 2, H * 0.95);
      grd.addColorStop(0, 'rgba(60,0,10,0)');
      grd.addColorStop(1, 'rgba(40,0,8,' + a.toFixed(3) + ')');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    }
    if (s.rebobFx > 0) {
      ctx.fillStyle = 'rgba(190,230,255,' + (s.rebobFx / 90).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    /* objetivo da luta, sempre visível no topo */
    const ms = this.lista(g.cfg.horaMissao);
    const txt = ms.map((m) => horaMissaoTexto(m, L)).join(' + ');
    ctx.save();
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    let linha = 'MISSÃO: ' + txt;
    if (ms.some((m) => m.tipo === 'respirar')) linha += '  (' + s.respiros + '/' + Math.max(...ms.filter((m) => m.tipo === 'respirar').map((m) => m.n)) + ')';
    if (ms.some((m) => m.tipo === 'fragmentos')) linha += '  (' + this.fragmentos(g) + ')';
    if (ms.some((m) => m.tipo === 'acertar')) linha += '  (' + s.acertos + ')';
    if (ms.some((m) => m.tipo === 'contra')) linha += '  (' + s.contras + ')';
    if (L.chefe) linha = 'MISSÃO: zerar a vida + ATENDER ' + Math.min(5, Math.floor(s.atender / 60)) + '/5 s';
    const w = Math.min(900, ctx.measureText(linha).width + 28);
    ctx.fillStyle = 'rgba(8,6,12,0.72)';
    /* luta de sombra: o painel de vidas/memória ocupa essa faixa, a missão desce */
    const yM = g.shadow ? 162 : 126;
    ctx.fillRect(W / 2 - w / 2, yM, w, 24);
    ctx.fillStyle = '#e8f6ff';
    ctx.fillText(linha, W / 2, yM + 17);
    if (L.chefe && s.fase === 'C') {
      const k = Math.min(1, s.atender / 300);
      ctx.fillStyle = 'rgba(8,6,12,0.8)';
      ctx.fillRect(W / 2 - 120, yM + 28, 240, 14);
      ctx.fillStyle = k >= 1 ? '#9effc4' : '#5fd0ff';
      ctx.fillRect(W / 2 - 118, yM + 30, 236 * k, 10);
    }
    s.falas.forEach((f, k) => {
      const y = yM + 50 + k * 34;
      const t = f.quem + ': ' + f.texto;
      ctx.font = 'bold 16px sans-serif';
      const ww = ctx.measureText(t).width + 24;
      const esq = k % 2 === 0;
      const x = esq ? 16 : W - 16 - ww;
      ctx.globalAlpha = Math.min(1, f.t / 20);
      ctx.fillStyle = 'rgba(8,6,12,0.82)';
      ctx.fillRect(x, y, ww, 26);
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(t, x + 12, y + 18);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  },

  fragmentos(g) {
    const s = this.s;
    if (!s) return 0;
    return Math.max(s.frags, (g && g.shadow && g.shadow.collected) || 0);
  },

  relatorio(res, g) {
    const s = this.s || {};
    const p = g.teams[0].members[0];
    /* na luta que se pode perder, "vencer" é nocaute de verdade, não fim do tempo */
    const ele = g.teams[1] && g.teams[1].members[0];
    const venceu = res.winner === 0 && (!this.tem(s.L || {}, 'podePerder') || !!(ele && ele.hp <= 0));
    const segundos = Math.round(res.seconds != null ? res.seconds : (s.t || 0) / 60);
    const caiu = !!(p && p.hp <= 0) && !venceu;
    const rel = {
      venceu,
      vida: p && p.maxHp ? Math.round(p.hp / p.maxHp * 100) : 0,
      hp: p ? p.hp : 0,
      vidas: p ? p.shadowLives || 0 : 0,
      segundos,
      caiu,
      sobreviveu: !caiu,
      defendeu: !!s.defendeu,
      recuou: !!s.recuou,
      paradoMax: s.paradoMax || 0,
      pulou: !!s.pulou,
      danoBasico: s.danoBasico || 0,
      danoPoder: s.danoPoder || 0,
      usouUlt: !!(p && p._ultsMatch),
      fimComUlt: !!s.fimComUlt,
      combo: s.combo || 0,
      poderes: s.poderes ? s.poderes.size : 0,
      repetiu: !!s.repetiu,
      respiros: s.respiros || 0,
      respirosLimpos: s.respirosLimpos || 0,
      fragmentos: this.fragmentos(g),
      npcCaiu: !!s.npcCaiu,
      roundsPerfeitos: (s.roundsPerfeitos || []).slice(),
      perdeuVida: !!s.perdeuVida,
      acertos: s.acertos || 0,
      contras: s.contras || 0,
      ultsAcertadas: s.ultsAcertadas || 0,
      atendeu: Math.floor((s.atender || 0) / 60),
      danoNele: s.danoNeleMax || 0,
    };
    /* o último round (o que fechou a luta) também conta para perfeito */
    if (venceu && (s.danoTomadoRound || 0) <= 0 && rel.roundsPerfeitos.indexOf(s.round) < 0) rel.roundsPerfeitos.push(s.round);
    rel.perfeito = rel.roundsPerfeitos.length > 0;
    return rel;
  },

  limpar() {
    this.botaoAtender(false);
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('hora-hud-oculto');
    if (typeof AudioSys !== 'undefined' && AudioSys.storyMute) AudioSys.storyMute(false);
    this.s = null;
  },
};
