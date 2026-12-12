/* Capítulo 1 jogável: aviso do CVV, cenas, lutas, missões, pó, finais e save local.
   O modo antigo (historia.js) não é chamado daqui. */
const HoraModo = {
  KEY: 'dsfighters.hora.cap1',
  lutaI: 0,
  fase: null,

  conta() {
    return (typeof Profile !== 'undefined' && Profile.accountUid) ? String(Profile.accountUid) : '';
  },
  completo(p) {
    return !!(p && (p.final || (p.feitos || []).includes(30)));
  },
  ler() {
    const vazio = { feitos: [], aviso: false, final: null, uid: this.conta() };
    try {
      const j = JSON.parse(localStorage.getItem(this.KEY) || '');
      if (!j || !Array.isArray(j.feitos)) return vazio;
      const uid = this.conta();
      if (j.uid && uid && j.uid !== uid) return vazio;
      if (this.completo(j)) this.liberarT();
      return j;
    } catch (e) { /* save vazio */ }
    return vazio;
  },
  gravar(p) {
    if (!p) return;
    const uid = this.conta();
    if (p.uid && uid && p.uid !== uid) return;
    if (uid) p.uid = uid;
    try { localStorage.setItem(this.KEY, JSON.stringify(p)); } catch (e) { /* modo privado */ }
    if (this.completo(p)) this.liberarT();
  },

  liberarT() {
    if (typeof Profile === 'undefined' || !Profile.redeem) return;
    const r = Profile.redeem('t');
    if (r && r.ok && typeof UI !== 'undefined' && UI.toast && !r.already) UI.toast('T entrou no versus.');
  },

  entrar(id) {
    const f = (typeof HORA_FASES !== 'undefined' ? HORA_FASES : []).find((x) => x.id === id);
    if (!f) return;
    const p = this.ler();
    const prox = (p.feitos[p.feitos.length - 1] || 0) + 1;
    if (id > prox && typeof UI !== 'undefined') {
      UI.toast('Termine a fase anterior.');
      return;
    }
    if (p.feitos.indexOf(id) >= 0 && this.missoesDaFase(id).length) {
      this.fase = f;
      this.oferecerLado(id, () => { if (typeof StoryMap !== 'undefined') StoryMap.open(); });
      return;
    }
    this.fase = f;
    this.lutaI = 0;
    const antes = (typeof HoraCena !== 'undefined' && HoraCena.linhas(f.id, 'antes').length) ? HoraCena.linhas(f.id, 'antes') : f.antes;
    const seguir = () => this.escolherDif(() => this.cena(antes, () => this.lutar()));
    if (!p.aviso) this.aviso(seguir);
    else seguir();
  },

  difSalva() {
    const n = Number(localStorage.getItem('dsfighters.hora.dif'));
    return n === 0 || n === 1 || n === 2 || n === 3 ? n : 1;
  },

  escolherDif(depois) {
    const box = document.createElement('div');
    box.id = 'hora-dif';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:40;display:flex;align-items:center;justify-content:center;';
    const card = document.createElement('div');
    card.style.cssText = 'max-width:560px;background:#12141c;color:#eeeae0;padding:22px;border:2px solid #6fe0ff;';
    const h = document.createElement('h2');
    h.textContent = 'Dificuldade — ' + this.fase.nome;
    h.style.margin = '0 0 8px';
    const sub = document.createElement('p');
    sub.textContent = 'Vale só nesta fase. A última escolha fica neste aparelho. Fácil alivia o dano e a missão. Pesadelo aperta os dois.';
    card.appendChild(h);
    card.appendChild(sub);
    const atual = this.difSalva();
    HORA_DIFS.forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = d.nome + (d.id === atual ? ' (última)' : '');
      b.style.cssText = 'display:block;width:100%;margin:6px 0;padding:10px;background:#1c2433;color:#eeeae0;border:1px solid #6fe0ff;font-size:16px;';
      b.onclick = () => {
        this.dif = d.id;
        try { localStorage.setItem('dsfighters.hora.dif', String(d.id)); } catch (e) { /* privado */ }
        box.remove();
        depois();
      };
      card.appendChild(b);
    });
    box.appendChild(card);
    document.body.appendChild(box);
    const primeiro = card.querySelector('button');
    if (primeiro) primeiro.focus();
    this._difPad(box, card);
  },

  _difPad(box, card) {
    const ler = () => {
      if (!box.isConnected) return;
      const gp = navigator.getGamepads && navigator.getGamepads()[0];
      if (gp) {
        const up = gp.buttons[12] && gp.buttons[12].pressed || gp.axes[1] < -0.6;
        const down = gp.buttons[13] && gp.buttons[13].pressed || gp.axes[1] > 0.6;
        const ok = gp.buttons[0] && gp.buttons[0].pressed;
        const btns = card.querySelectorAll('button');
        const i = [...btns].indexOf(document.activeElement);
        if (down && !this._padDown) { const n = btns[Math.min(btns.length - 1, (i < 0 ? 0 : i + 1))]; if (n) n.focus(); }
        if (up && !this._padUp) { const n = btns[Math.max(0, (i < 0 ? 0 : i - 1))]; if (n) n.focus(); }
        if (ok && !this._padOk && document.activeElement && card.contains(document.activeElement)) document.activeElement.click();
        this._padDown = down; this._padUp = up; this._padOk = ok;
      }
      requestAnimationFrame(ler);
    };
    ler();
  },

  aviso(depois) {
    const p = this.ler();
    p.aviso = true;
    this.gravar(p);
    this.caixa(HORA_AVISO, 'CONTINUAR', depois);
  },

  caixa(texto, botao, depois, extra) {
    let box = document.getElementById('hora-caixa');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hora-caixa';
      box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:40;display:flex;align-items:center;justify-content:center;';
      document.body.appendChild(box);
    }
    box.textContent = '';
    const card = document.createElement('div');
    card.setAttribute('role', 'dialog');
    card.style.cssText = 'max-width:560px;background:#121018;color:#f4f0e6;padding:22px;border:2px solid #6fe0ff;';
    const t = document.createElement('p');
    t.style.cssText = 'white-space:pre-wrap;font-size:18px;line-height:1.45;margin:0 0 16px;';
    t.textContent = texto;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = botao;
    b.style.cssText = 'background:#6fe0ff;color:#121018;font-weight:700;min-height:44px;padding:8px 18px;border:0;';
    let fechou = false;
    const fechar = () => {
      if (fechou) return;
      fechou = true;
      window.removeEventListener('keydown', onKey);
      box.remove();
      depois();
    };
    const botoes = () => [...card.querySelectorAll('button')];
    const onKey = (e) => {
      const lista = botoes();
      const i = lista.indexOf(document.activeElement);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); const n = lista[Math.min(lista.length - 1, (i < 0 ? 0 : i) + 1)]; if (n) n.focus(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); const n = lista[Math.max(0, (i < 0 ? 0 : i) - 1)]; if (n) n.focus(); return; }
      if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (document.activeElement && card.contains(document.activeElement) ? document.activeElement : b).click(); }
    };
    b.onclick = fechar;
    window.addEventListener('keydown', onKey);
    card.appendChild(t);
    card.appendChild(b);
    if (extra) {
      const b2 = document.createElement('button');
      b2.type = 'button';
      b2.textContent = extra.rotulo;
      b2.style.cssText = 'background:#2a2430;color:#f4f0e6;font-weight:700;min-height:44px;padding:8px 18px;border:0;margin-left:8px;';
      b2.onclick = () => { if (fechou) return; fechou = true; window.removeEventListener('keydown', onKey); box.remove(); extra.fn(); };
      card.appendChild(b2);
    }
    box.appendChild(card);
    b.focus();
    const ler = () => {
      if (fechou || !box.isConnected) return;
      const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
      const ok = !!(gp && gp.buttons[0] && gp.buttons[0].pressed);
      const dir = gp && ((gp.buttons[15] && gp.buttons[15].pressed) || gp.axes[0] > 0.6 ? 1 : ((gp.buttons[14] && gp.buttons[14].pressed) || gp.axes[0] < -0.6 ? -1 : 0));
      if (dir && !this._finDir) {
        const lista = botoes();
        const i = Math.max(0, lista.indexOf(document.activeElement));
        const n = lista[Math.max(0, Math.min(lista.length - 1, i + dir))];
        if (n) n.focus();
      }
      this._finDir = dir || 0;
      if (ok && !this._caixaPad) {
        this._caixaPad = true;
        const alvo = document.activeElement && card.contains(document.activeElement) ? document.activeElement : b;
        alvo.click();
        return;
      }
      this._caixaPad = ok;
      if (!fechou) requestAnimationFrame(ler);
    };
    ler();
  },

  cena(linhas, depois) {
    if (typeof HoraCena !== 'undefined' && linhas && linhas.length && linhas[0] && linhas[0].fala) {
      HoraCena.play(linhas, { mapa: this.fase && this.fase.mapa, faseId: this.fase && this.fase.id, depois });
      return;
    }
    const lista = linhas || [];
    let i = 0;
    const passo = () => {
      if (i >= lista.length) { depois(); return; }
      const ln = lista[i++];
      if (typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(ln.quem);
      this.caixa(ln.quem + ': ' + ln.fala, 'AVANÇAR', passo);
    };
    passo();
  },

  lutar() {
    const f = this.fase;
    const L = f.lutas[this.lutaI];
    if (!L || typeof UI === 'undefined') return;
    const rel = { defendeu: false, recuo: 0, parado: 0, pulou: false, poderes: new Set(), respiros: 0, atendeu: 0, respiraHold: 0 };
    const dif = HORA_DIFS[this.dif == null ? this.difSalva() : this.dif] || HORA_DIFS[1];
    const missao = horaMissaoNoDif(L.missao, dif.id);
    const ritmo = (typeof horaRitmo === 'function') ? horaRitmo(f.id, dif.id) : { taken: dif.taken, dmg: 1 };
    if (missao && (missao.tipo === 'semDefender' || missao.tipo === 'semRecuar')) ritmo.taken = Math.round(ritmo.taken * 0.78 * 100) / 100;
    this.missaoAtual = missao;
    const curta = missao && (missao.tipo === 'tempoMax' || missao.tipo === 'sobreviver');
    const cfg = {
      mode: 'hora',
      teams: [['t'], [L.contra]],
      stage: f.mapa,
      weather: 'clear',
      bossFight: !!L.chefe,
      cpu: [false, true],
      cpuDifficulty: dif.ai,
      difficulty: dif.ai,
      horaTaken: ritmo.taken,
      horaDmg: ritmo.dmg,
      horaFase: f.id,
      horaMissao: missao,
      pets: [(typeof PETS !== 'undefined' ? PETS[0] : null), (typeof PETS !== 'undefined' ? PETS[0] : null)],
      roundsToWin: L.chefe ? 2 : (curta ? 1 : 2),
      timer: missao && missao.tipo === 'sobreviver' ? missao.n + 12 : (L.chefe ? 180 : (curta ? 99 : 150)),
      music: L.chefe ? 'boss' : 'battle',
      historia: 'hora-' + f.id,
      storyCue: L.chefe ? 'chefe' : (L.po ? 'poeira' : (f.id >= 30 ? 'final' : (f.id >= 25 ? 'ato4' : (f.id >= 16 ? 'ato3' : (f.id >= 7 ? 'ato2' : 'ato1'))))),
      horaPo: !!L.po,
      horaTick: (g) => this.tick(g, rel, L),
      _horaRel: rel,
    };
    if (L.contra === 'hora-morta' && typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('sino');
    UI.launch(cfg);
  },

  tick(g, rel, L) {
    const p = g.teams && g.teams[0] && g.teams[0].members[0];
    if (!p || !p.alive) return;
    const h = p.held || {};
    const guardando = !!(p.blocking || h.block);
    if (guardando) rel.defendeu = true;
    const costas = (p.dir === 1 && h.left) || (p.dir === -1 && h.right);
    if (costas) rel.recuo += 1;
    if (!h.left && !h.right && !h.up && Math.abs(p.vx || 0) < 0.4) rel.parado += 1;
    else rel.parado = 0;
    if (!p.onGround) rel.pulou = true;
    if (p.cast && p.cast.p && p.cast.p.id) rel.poderes.add(p.cast.p.id);
    if ((p.chain || 0) > (rel.combo || 0)) rel.combo = p.chain;
    const quieto = guardando && p.onGround && (p.state === 'idle' || p.state === 'block' || p.state === 'crouchblock');
    if (quieto) rel.respiraHold += 1;
    else if (rel.respiraHold > 0) rel.respiraHold -= 1;
    if (rel.respiraHold >= 90 && !rel._respiraCheia) { rel.respiros += 1; rel._respiraCheia = true; }
    if (rel.respiraHold < 30) rel._respiraCheia = false;
    if (L.missao && L.missao.tipo === 'atender' && guardando) rel.atendeu += 1;
    if (L.missao && L.missao.tipo === 'respirar' && rel.respiros >= (L.missao.n || 1)) p._horaRespirou = true;
    if (L.missao && L.missao.tipo === 'atender' && Math.floor((rel.atendeu || 0) / 60) >= (L.missao.n || 1)) p._horaAtendeu = true;
    g._horaRel = rel;
  },

  relatorio(res, game) {
    const p = game.teams[0].members[0];
    const r = game._horaRel || {};
    return {
      venceu: res.winner === 0,
      vida: p && p.maxHp ? Math.round(p.hp / p.maxHp * 100) : 0,
      segundos: res.seconds || 0,
      combo: (res.teams && res.teams[0] && res.teams[0][0] && res.teams[0][0].combo) || 0,
      defendeu: !!r.defendeu,
      recuo: r.recuo || 0,
      parado: r.parado || 0,
      pulou: !!r.pulou,
      usouUlt: !!(p && p._ultsMatch),
      poderes: r.poderes ? r.poderes.size : 0,
      respiros: r.respiros || 0,
      atendeu: Math.floor((r.atendeu || 0) / 60),
    };
  },

  onMatchEnd(res, game) {
    const f = this.fase;
    const L = f && f.lutas[this.lutaI];
    if (!f || !L) return;
    const rel = this.relatorio(res, game);
    const ok = horaMissaoOk(this.missaoAtual || L.missao, rel);
    if (!ok) {
      if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_falha');
      this.caixa('A missão não fechou. Tentar de novo.', 'DE NOVO', () => this.lutar());
      return;
    }
    if (this._ladoDepois) {
      const lado = this._lado;
      const salvo = this.ler();
      salvo.coletados = salvo.coletados || [];
      if (lado && !salvo.coletados.includes(lado.id)) salvo.coletados.push(lado.id);
      this.gravar(salvo);
      const fim = this._ladoDepois;
      this._lado = null;
      this._ladoDepois = null;
      if (lado && lado.tipo === 'caca' && typeof HoraCena !== 'undefined' && typeof HORA_ROTEIRO !== 'undefined') {
        const item = (HORA_ROTEIRO.coletaveis || []).find((c) => c.id === lado.id);
        if (item) {
          HoraCena.play([{ quem: 'TELA', fala: item.texto }], { faseId: lado.fase, depois: fim });
          return;
        }
      }
      fim();
      return;
    }
    if (L.po) {
      this.depoisDaLuta();
      return;
    }
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_ok');
    this.depoisDaLuta();
  },

  depoisDaLuta() {
    const f = this.fase;
    this.lutaI += 1;
    if (this.lutaI < f.lutas.length) {
      this.lutar();
      return;
    }
    const p = this.ler();
    if (!p.feitos.includes(f.id)) p.feitos.push(f.id);
    this.gravar(p);
    const falas = (typeof HoraCena !== 'undefined' && HoraCena.linhas(f.id, 'depois').length) ? HoraCena.linhas(f.id, 'depois') : f.depois;
    this.cena(falas, () => {
      const seguir = () => {
        if (f.id === 29) this.finais();
        else if (f.id === 30) this.cartao();
        else if (typeof StoryMap !== 'undefined') StoryMap.open();
      };
      this.oferecerLado(f.id, seguir);
    });
  },

  missoesDaFase(faseId) {
    const p = this.ler();
    const tem = p.coletados || [];
    const pulou = this._pulados || {};
    const todas = [];
    if (typeof HORA_LADOS !== 'undefined') HORA_LADOS.forEach((x) => todas.push(x));
    if (typeof HORA_AMIGOS !== 'undefined') HORA_AMIGOS.forEach((x) => todas.push(x));
    if (typeof horaEstrela === 'function') {
      const estrela = horaEstrela(faseId);
      if (estrela) todas.push(estrela);
    }
    return todas.filter((x) => x.fase === faseId && tem.indexOf(x.id) < 0 && !pulou[x.id]);
  },

  oferecerLado(faseId, depois) {
    const lado = this.missoesDaFase(faseId)[0];
    if (!lado) { this._pulados = {}; depois(); return; }
    const tipo = lado.tipo === 'amigo' ? 'Missão do amigo. ' : (lado.tipo === 'estrela' ? 'Estrela bônus. ' : 'Caça do item. ');
    this.caixa(tipo + lado.nome + '. Luta com a vida normal.', 'SEGUIR', () => {
      this._pulados = this._pulados || {};
      this._pulados[lado.id] = true;
      this.oferecerLado(faseId, depois);
    }, {
      rotulo: 'PEGAR',
      fn: () => this.pegarLado(lado, () => this.oferecerLado(faseId, depois)),
    });
  },

  pegarLado(lado, depois) {
    const real = this.fase;
    const difAntes = this.dif;
    this._lado = lado;
    this._ladoDepois = () => { this.fase = real; this.dif = difAntes; depois(); };
    if (lado.dif != null) this.dif = lado.dif;
    this.fase = { id: real.id, nome: lado.nome, mapa: real.mapa, lutas: [{ contra: lado.contra, missao: lado.missao }], antes: [], depois: [] };
    this.lutaI = 0;
    this.lutar();
  },

  revancha(item) {
    const f = (typeof HORA_FASES !== 'undefined' ? HORA_FASES : []).find((x) => x.id === item.fase);
    if (!f) return;
    this.fase = f;
    this.pegarLado(item, () => {
      if (typeof StoryMap !== 'undefined') StoryMap.open();
    });
  },

  poeira(depois) {
    const suave = typeof Profile !== 'undefined' && (Profile.reducedMotion() || (Profile.data && Profile.data.settings && Profile.data.settings.shake === false));
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('po');
    if (suave) {
      this.caixa('O Dev Sênior vira pó, dos pés à cabeça. Sem sangue. Só ausência.', 'SEGUIR', depois);
      return;
    }
    const c = document.createElement('canvas');
    c.width = 960; c.height = 540;
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:45;background:#0a0a0c;';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    const graos = Array.from({ length: 80 }, () => ({ x: 480 + (Math.random() - 0.5) * 80, y: 360, vy: -0.4 - Math.random() * 1.2, a: 1 }));
    let quadro = 0;
    const desenha = () => {
      quadro++;
      g.fillStyle = '#0a0a0c';
      g.fillRect(0, 0, 960, 540);
      graos.forEach((p) => {
        p.y += p.vy; p.a *= 0.985;
        g.fillStyle = 'rgba(230,224,214,' + p.a + ')';
        g.fillRect(p.x, p.y, 3, 3);
      });
      g.fillStyle = '#f4f0e6';
      g.font = '20px sans-serif';
      g.textAlign = 'center';
      g.fillText('O Dev Sênior vira pó. Sem sangue. Só ausência.', 480, 480);
      if (quadro < 150) requestAnimationFrame(desenha);
      else { c.remove(); this.caixa('Sem sangue. Só ausência.', 'SEGUIR', depois); }
    };
    desenha();
  },

  finais() {
    let box = document.getElementById('hora-caixa');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hora-caixa';
      box.style.cssText = 'position:fixed;inset:0;background:#000;z-index:40;display:flex;align-items:center;justify-content:center;gap:12px;';
      document.body.appendChild(box);
    }
    box.textContent = '';
    const mk = (rotulo, final) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo;
      b.onclick = () => {
        const p = this.ler();
        p.final = final;
        this.gravar(p);
        box.remove();
        if (final === 'ficar') {
          const seq = (typeof HoraCena !== 'undefined') ? HoraCena.linhas(0, 'ficar') : [];
          this.cena(seq.length ? seq : [{ quem: 'T', fala: 'Mesmo ônibus. Mesma poça.' }], () => {
            if (typeof StoryMap !== 'undefined') StoryMap.open();
          });
        } else {
          const seq = (typeof HoraCena !== 'undefined') ? HoraCena.linhas(0, 'mascara') : [];
          this.cena(seq.length ? seq : [{ quem: 'T', fala: 'Vai. É assim que eu sei que é real.' }], () => this.entrar(30));
        }
      };
      box.appendChild(b);
    };
    mk('TIRAR A MÁSCARA', 'mascara');
    mk('FICAR', 'ficar');
    const btns = [...box.querySelectorAll('button')];
    btns.forEach((b) => { b.style.cssText = 'background:#6fe0ff;color:#121018;font-weight:700;min-height:48px;margin:8px;padding:10px 16px;border:0;'; });
    if (btns[0]) btns[0].focus();
    const onKey = (e) => {
      const i = btns.indexOf(document.activeElement);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); btns[Math.min(btns.length - 1, i + 1)].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); btns[Math.max(0, (i < 0 ? 0 : i - 1))].focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (document.activeElement || btns[0]).click(); }
    };
    window.addEventListener('keydown', onKey);
    let iPad = 0;
    const ler = () => {
      if (!box.isConnected) return;
      const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
      if (gp) {
        const dir = (gp.buttons[15] && gp.buttons[15].pressed) || (gp.axes[0] > 0.6) ? 1 : ((gp.buttons[14] && gp.buttons[14].pressed) || (gp.axes[0] < -0.6) ? -1 : 0);
        const ok = gp.buttons[0] && gp.buttons[0].pressed;
        if (dir && !this._finDir) { iPad = Math.max(0, Math.min(btns.length - 1, iPad + dir)); if (btns[iPad]) btns[iPad].focus(); }
        if (ok && !this._caixaPad && btns[iPad]) btns[iPad].click();
        this._finDir = dir;
        this._caixaPad = !!ok;
      }
      if (box.isConnected) requestAnimationFrame(ler);
    };
    this._caixaPad = true;
    ler();
    const velho = box.remove.bind(box);
    box.remove = () => { window.removeEventListener('keydown', onKey); velho(); };
  },

  cartao() {
    this.caixa(HORA_FIM + '\n\n' + HORA_CAP2 + '\n\nVocê atendeu. Outra pessoa ainda não.', 'VOLTAR AO MAPA', () => {
      if (typeof StoryMap !== 'undefined') StoryMap.open();
    });
  },
};

if (typeof StoryMap !== 'undefined') {
  StoryMap.onEnter = (n) => HoraModo.entrar(n.id);
}
