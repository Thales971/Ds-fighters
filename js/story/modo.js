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
    this.fase = f;
    this.lutaI = 0;
    const seguir = () => this.escolherDif(() => this.cena(f.antes, () => this.lutar()));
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

  caixa(texto, botao, depois) {
    let box = document.getElementById('hora-caixa');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hora-caixa';
      box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:40;display:flex;align-items:center;justify-content:center;';
      document.body.appendChild(box);
    }
    box.textContent = '';
    const card = document.createElement('div');
    card.style.cssText = 'max-width:520px;background:#16141c;color:#eeeae0;padding:22px;border:2px solid #6fe0ff;';
    const t = document.createElement('p');
    t.style.whiteSpace = 'pre-wrap';
    t.textContent = texto;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = botao;
    b.onclick = () => { box.remove(); depois(); };
    card.appendChild(t);
    card.appendChild(b);
    box.appendChild(card);
  },

  cena(linhas, depois) {
    const lista = linhas || [];
    let i = 0;
    const passo = () => {
      if (i >= lista.length) { depois(); return; }
      const ln = lista[i++];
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
    this.missaoAtual = missao;
    const cfg = {
      mode: 'hora',
      teams: [['t'], [L.contra]],
      stage: f.mapa,
      weather: 'clear',
      bossFight: !!L.chefe,
      cpu: [false, true],
      cpuDifficulty: dif.ai,
      difficulty: dif.ai,
      horaTaken: dif.taken,
      horaMissao: missao,
      pets: [(typeof PETS !== 'undefined' ? PETS[0] : null), (typeof PETS !== 'undefined' ? PETS[0] : null)],
      roundsToWin: L.chefe ? 2 : 1,
      timer: L.missao && L.missao.tipo === 'sobreviver' ? L.missao.n + 5 : (L.chefe ? 180 : 99),
      music: L.chefe ? 'boss' : 'battle',
      historia: 'hora-' + f.id,
      storyCue: L.chefe ? 'chefe' : (L.po ? 'poeira' : (f.id >= 30 ? 'final' : (f.id >= 25 ? 'ato4' : (f.id >= 16 ? 'ato3' : (f.id >= 7 ? 'ato2' : 'ato1'))))),
      horaPo: !!L.po,
      horaTick: (g) => this.tick(g, rel, L),
      _horaRel: rel,
    };
    UI.launch(cfg);
  },

  tick(g, rel, L) {
    const p = g.teams && g.teams[0] && g.teams[0].members[0];
    if (!p || !p.alive) return;
    const h = p.held || {};
    if (h.block || p.blocking) rel.defendeu = true;
    if (h.left) rel.recuo += 1;
    if (!h.left && !h.right && !h.up && Math.abs(p.vx || 0) < 0.4) rel.parado += 1;
    else rel.parado = 0;
    if (!p.onGround) rel.pulou = true;
    if (p.cast && p.cast.p && p.cast.p.id) rel.poderes.add(p.cast.p.id);
    if (h.block && p.onGround && Math.abs(p.vx || 0) < 0.3 && p.state === 'idle') rel.respiraHold += 1;
    else rel.respiraHold = 0;
    if (rel.respiraHold === 120) rel.respiros += 1;
    if (L.missao && L.missao.tipo === 'atender' && h.block) rel.atendeu += 1;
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
      this.caixa('A missão não fechou. Tentar de novo.', 'DE NOVO', () => this.lutar());
      return;
    }
    if (L.po) {
      this.caixa('O Dev Sênior vira pó, dos pés à cabeça. Sem sangue. Só ausência.', 'SEGUIR', () => this.depoisDaLuta());
      return;
    }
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
    this.cena(f.depois, () => {
      if (f.id === 29) this.finais();
      else if (f.id === 30) this.cartao();
      else if (typeof StoryMap !== 'undefined') StoryMap.open();
    });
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
          this.caixa('Mais um dia. A máscara racha. A fase 29 pode ser refeita.', 'VOLTAR', () => {
            if (typeof StoryMap !== 'undefined') StoryMap.open();
          });
        } else this.entrar(30);
      };
      box.appendChild(b);
    };
    mk('TIRAR A MÁSCARA', 'mascara');
    mk('FICAR', 'ficar');
  },

  cartao() {
    this.caixa(HORA_FIM + '\n\n' + HORA_CAP2, 'VOLTAR AO MAPA', () => {
      if (typeof StoryMap !== 'undefined') StoryMap.open();
    });
  },
};

if (typeof StoryMap !== 'undefined') {
  StoryMap.onEnter = (n) => HoraModo.entrar(n.id);
}
