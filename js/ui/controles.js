/* DS Fighters — CONTROLES E ACESSIBILIDADE.
   1) REMAPEAR TECLAS (Opcoes > Controles): cada acao do Jogador 1 e do Jogador 2
      ganha a tecla (ou botao do mouse) que voce apertar. Uma tecla so faz uma
      coisa: se ja estava em outra acao, sai de la. Fica salvo no perfil.
   2) MOSTRAR COMANDOS: historico do que o Jogador 1 apertou (direcoes, soco,
      chute, poderes e por quantos quadros), estilo jogo de luta. No treino por
      padrao; da pra ligar em toda luta local ou desligar.
   3) DADOS DO GOLPE (treino): dano, inicio, ativo, recuperacao e vantagem no
      acerto/defesa do ultimo golpe do Jogador 1; poderes mostram dano e recarga. */
(() => {
  if (typeof Input === 'undefined') return;
  const ACOES = [['up', 'Cima'], ['down', 'Baixo'], ['left', 'Esquerda'], ['right', 'Direita'], ['punch', 'Soco'], ['kick', 'Chute'], ['tag', 'Troca (tag)'],
    ['a0', 'Poder 1'], ['a1', 'Poder 2'], ['a2', 'Poder 3'], ['a3', 'Poder 4'], ['a4', 'Poder 5'],
    ['a5', 'Poder 6'], ['a6', 'Poder 7'], ['a7', 'Poder 8'], ['a8', 'Poder 9'], ['a9', 'Poder 10']];
  const copia = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.slice()]));
  const PADRAO = { p1: copia(Input.p1), p2: copia(Input.p2) };

  const nomeTecla = (code) => {
    if (!code) return '—';
    const fixos = { MouseLeft: 'Mouse esq.', MouseRight: 'Mouse dir.', Space: 'Espaço', Enter: 'Enter', Tab: 'Tab', Backspace: 'Apagar', ShiftLeft: 'Shift esq.', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl esq.', ControlRight: 'Ctrl dir.', AltLeft: 'Alt esq.', AltRight: 'Alt dir.', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', Slash: '/', Semicolon: 'Ç', Quote: '~', BracketLeft: '´', BracketRight: '[', Backslash: ']', Minus: '-', Equal: '=' };
    if (fixos[code]) return fixos[code];
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    if (/^Numpad/.test(code)) return 'Num ' + code.slice(6);
    return code;
  };
  Input.nomeTecla = nomeTecla;
  Input.acoesRemapeaveis = ACOES;
  Input.tecladoPadrao = () => ({ p1: copia(PADRAO.p1), p2: copia(PADRAO.p2) });

  /* aplica o que esta salvo (so acoes conhecidas, so codigos de texto) */
  Input.aplicaTeclas = function (salvo) {
    this.p1 = copia(PADRAO.p1);
    this.p2 = copia(PADRAO.p2);
    if (!salvo || typeof salvo !== 'object') return;
    for (const p of ['p1', 'p2']) {
      const m = salvo[p];
      if (!m || typeof m !== 'object') continue;
      for (const [a] of ACOES) if (Array.isArray(m[a]) && m[a].length && m[a].every((c) => typeof c === 'string' && c.length < 32)) this[p][a] = m[a].slice(0, 2);
    }
  };
  const salva = () => {
    if (typeof Profile === 'undefined' || !Profile.setting) return;
    const dif = {};
    for (const p of ['p1', 'p2']) for (const [a] of ACOES) if (JSON.stringify(Input[p][a]) !== JSON.stringify(PADRAO[p][a])) (dif[p] = dif[p] || {})[a] = Input[p][a].slice();
    Profile.setting('teclas', Object.keys(dif).length ? dif : null);
  };
  /* troca a tecla de uma acao; devolve a acao que perdeu a tecla (pra avisar) */
  Input.trocaTecla = function (p, acao, code) {
    let tirou = null;
    for (const q of ['p1', 'p2']) for (const [a] of ACOES) {
      if (q === p && a === acao) continue;
      const lista = this[q][a];
      if (lista && lista.includes(code)) { this[q][a] = lista.filter((c) => c !== code); tirou = { p: q, acao: a }; }
    }
    this[p][acao] = [code];
    salva();
    return tirou;
  };
  Input.restauraTeclas = function () { this.aplicaTeclas(null); salva(); };
  /* J soco, K chute, U I O P os quatro primeiros poderes. O jogador 2 sai do J/K pra nao brigar. */
  Input.presetArcade = function () {
    this.p1.punch = ['KeyJ', 'MouseLeft'];
    this.p1.kick = ['KeyK', 'MouseRight'];
    this.p1.a0 = ['KeyU'];
    this.p1.a1 = ['KeyI'];
    this.p1.a2 = ['KeyO'];
    this.p1.a3 = ['KeyP'];
    this.p1.tag = ['KeyL'];
    if ((this.p2.punch || []).indexOf('KeyJ') >= 0) this.p2.punch = ['KeyN'];
    if ((this.p2.kick || []).indexOf('KeyK') >= 0) this.p2.kick = ['KeyM'];
    salva();
  };
  try { if (typeof Profile !== 'undefined' && Profile.setting) Input.aplicaTeclas(Profile.setting('teclas')); } catch (e) { /* perfil ainda nao carregou */ }

  /* ---------- tela de remapeamento ---------- */
  if (typeof UI !== 'undefined') {
    let ouvindo = null; /* { p, acao, el } */
    const rotuloAcao = (a) => (ACOES.find((x) => x[0] === a) || [a, a])[1];
    UI.enter_controles = function () {
      const box = document.getElementById('ctrl-lista');
      if (!box) return;
      const linha = ([a, nome]) => '<div class="ctrl-row"><span class="ctrl-acao">' + nome + '</span>'
        + ['p1', 'p2'].map((p) => '<button class="btn ctrl-tecla" data-p="' + p + '" data-acao="' + a + '">' + (Input[p][a] || []).map(nomeTecla).join(' / ') + '</button>').join('') + '</div>';
      box.innerHTML = '<div class="ctrl-row ctrl-cab"><span></span><span>JOGADOR 1</span><span>JOGADOR 2</span></div>' + ACOES.map(linha).join('');
      const aviso = document.getElementById('ctrl-aviso');
      if (aviso) aviso.textContent = 'Clique numa tecla e aperte a nova (vale botão do mouse). Esc cancela.';
      ['inputDisplay', 'frameData'].forEach((k) => {
        const el = document.querySelector('#scr-controles [data-ctl="' + k + '"]');
        if (!el) return;
        const v = Profile.setting(k);
        if (el.type === 'checkbox') el.checked = v !== false; else el.value = v || 'treino';
      });
    };
    const termina = (code) => {
      const o = ouvindo;
      ouvindo = null;
      document.querySelectorAll('.ctrl-tecla.ouvindo').forEach((b) => b.classList.remove('ouvindo'));
      if (!o || !code) { UI.enter_controles(); return; }
      const tirou = Input.trocaTecla(o.p, o.acao, code);
      UI.enter_controles();
      const aviso = document.getElementById('ctrl-aviso');
      if (aviso) aviso.textContent = rotuloAcao(o.acao) + ' (' + (o.p === 'p1' ? 'J1' : 'J2') + ') = ' + nomeTecla(code)
        + (tirou ? '. Saiu de ' + rotuloAcao(tirou.acao) + ' (' + (tirou.p === 'p1' ? 'J1' : 'J2') + '): escolha outra pra ela.' : '.');
    };
    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest && e.target.closest('.ctrl-tecla');
      if (b && UI.screen === 'controles') {
        ouvindo = { p: b.dataset.p, acao: b.dataset.acao };
        b.classList.add('ouvindo');
        b.textContent = 'aperte...';
        e.stopPropagation();
        return;
      }
      if (e.target && e.target.id === 'ctrl-padrao') { Input.restauraTeclas(); UI.enter_controles(); const av = document.getElementById('ctrl-aviso'); if (av) av.textContent = 'Teclas padrão restauradas.'; }
      if (e.target && e.target.id === 'ctrl-arcade') { Input.presetArcade(); UI.enter_controles(); const av = document.getElementById('ctrl-aviso'); if (av) av.textContent = 'Arcade: J soco, K chute, U I O P poderes. O jogador 2 usa N e M.'; }
    });
    window.addEventListener('keydown', (e) => {
      if (!ouvindo || UI.screen !== 'controles') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      termina(e.code === 'Escape' ? null : e.code);
    }, true);
    window.addEventListener('mousedown', (e) => {
      if (!ouvindo || UI.screen !== 'controles' || (e.button !== 0 && e.button !== 2)) return;
      if (e.target && e.target.closest && e.target.closest('.ctrl-tecla')) return; /* o clique que comecou a escuta */
      e.preventDefault();
      termina(e.button === 0 ? 'MouseLeft' : 'MouseRight');
    }, true);
    const bt = document.getElementById && document.getElementById('btn-controles');
    if (bt) bt.addEventListener('click', () => { if (AudioSys && AudioSys.select) AudioSys.select(); UI.show('controles', true); });
    document.addEventListener('change', (e) => {
      const k = e.target && e.target.dataset && e.target.dataset.ctl;
      if (!k) return;
      Profile.setting(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
    });
  }

  /* ---------- historico de comandos + dados do golpe (na luta) ---------- */
  if (typeof Game === 'undefined') return;
  const G = Game.prototype;
  const SETAS = { '': '·', u: '↑', d: '↓', l: '←', r: '→', ul: '↖', ur: '↗', dl: '↙', dr: '↘' };
  const BOTOES = [['punch', 'S'], ['kick', 'C'], ['tag', 'T'], ['a0', '1'], ['a1', '2'], ['a2', '3'], ['a3', '4'], ['a4', '5']];
  G.mostraComandos = function () {
    if (this.mode === 'demo' || this.mode === 'online' || !this.cfg || (this.cfg.cpu && this.cfg.cpu[0])) return false;
    const v = typeof Profile !== 'undefined' ? Profile.setting('inputDisplay') : null;
    if (v === 'nunca') return false;
    if (v === 'sempre') return true;
    return this.mode === 'training';
  };
  G.mostraDados = function () {
    return this.mode === 'training' && !(this.cfg && this.cfg.cpu && this.cfg.cpu[0]) && !(typeof Profile !== 'undefined' && Profile.setting('frameData') === false);
  };
  const painel = (id) => {
    let el = document.getElementById(id);
    if (!el) { const hud = document.getElementById('hud'); if (!hud) return null; el = document.createElement('div'); el.id = id; hud.appendChild(el); }
    return el;
  };
  G.registraComando = function (inp) {
    const h = this._cmds || (this._cmds = []);
    const dir = (inp.up ? 'u' : inp.down ? 'd' : '') + (inp.left ? 'l' : inp.right ? 'r' : '');
    const bt = BOTOES.filter(([k]) => inp[k]).map(([, s]) => s).join('');
    const ult = h[0];
    if (ult && ult.dir === dir && !bt && !ult.bt) { ult.f = Math.min(99, ult.f + 1); }
    else { h.unshift({ dir, bt, f: 1 }); if (h.length > 14) h.pop(); }
    this._cmdsSujo = true;
  };
  G.desenhaComandos = function () {
    const el = painel('cmd-hist');
    if (!el) return;
    const on = this.mostraComandos();
    el.hidden = !on;
    if (!on || !this._cmdsSujo) return;
    this._cmdsSujo = false;
    el.innerHTML = (this._cmds || []).map((c) => '<div class="cmd"><span class="cmd-f">' + c.f + '</span><span class="cmd-d">' + SETAS[c.dir] + '</span>' + c.bt.split('').map((b) => '<b class="cmd-b cmd-' + b + '">' + b + '</b>').join('') + '</div>').join('');
  };
  const oInput = G.inputFor;
  G.inputFor = function (ti) {
    const inp = oInput.apply(this, arguments);
    if (ti === 0 && this.roundState === 'fight' && !this.paused && this.mostraComandos()) this.registraComando(inp || {});
    return inp;
  };

  const NOMES = { punch: 'Soco', kick: 'Chute', cpunch: 'Soco agachado', ckick: 'Rasteira', jpunch: 'Soco no ar', jkick: 'Chute no ar' };
  const oHit = G.registerHit;
  G.registerHit = function (atk, victim, d, blocked) {
    const restante = atk && atk.attack && atk.state === 'attack' ? (atk.attack.startup + atk.attack.active + atk.attack.recovery) - atk.stateTime : null;
    const r = oHit.apply(this, arguments);
    if (atk && atk === this.activeOf(0) && this.mostraDados()) {
      const a = atk.attack, p = atk.cast && atk.cast.p;
      if (a && restante != null) {
        /* o atordoamento da vitima so e aplicado DEPOIS do registerHit (fighter.takeHit):
           a vantagem e fechada no fim deste quadro, no tick */
        this._golpe = { nome: NOMES[a.kind] || a.kind, dano: Math.round(d), ini: a.startup, ativo: a.active, rec: a.recovery, vant: null, def: !!blocked };
        this._golpePend = { vitima: victim, restante, def: !!blocked, golpe: this._golpe };
      } else if (p) {
        this._golpe = { nome: p.name || 'Poder', dano: Math.round(d), recarga: p.cd ? (p.cd / 60 * (typeof ABILITY_CD_MULT !== 'undefined' ? ABILITY_CD_MULT : 1)).toFixed(1) : null, def: !!blocked };
      }
      this._golpeSujo = true;
    }
    return r;
  };
  G.desenhaDados = function () {
    const el = painel('frame-data');
    if (!el) return;
    const on = this.mostraDados() && this._golpe;
    el.hidden = !on;
    if (!on || !this._golpeSujo) return;
    this._golpeSujo = false;
    const g = this._golpe;
    const sinal = (v) => (v > 0 ? '+' : '') + v;
    el.innerHTML = '<div class="fd-nome">' + g.nome + (g.def ? ' <i>(defendido)</i>' : '') + '</div>'
      + '<div class="fd-linha"><span>Dano</span><b>' + g.dano + '</b></div>'
      + (g.ini != null && g.vant != null ? '<div class="fd-linha"><span>Início</span><b>' + g.ini + 'f</b></div><div class="fd-linha"><span>Ativo</span><b>' + g.ativo + 'f</b></div><div class="fd-linha"><span>Recuperação</span><b>' + g.rec + 'f</b></div>'
        + '<div class="fd-linha"><span>Vantagem ' + (g.def ? 'na defesa' : 'no acerto') + '</span><b class="' + (g.vant >= 0 ? 'fd-bom' : 'fd-ruim') + '">' + sinal(g.vant) + 'f</b></div>' : '')
      + (g.recarga ? '<div class="fd-linha"><span>Recarga</span><b>' + g.recarga.replace('.', ',') + ' s</b></div>' : '');
  };
  const oTick = G.tick;
  G.tick = function () {
    const r = oTick.apply(this, arguments);
    const pend = this._golpePend;
    if (pend) {
      this._golpePend = null;
      const stun = pend.def ? pend.vitima.blockstun : pend.vitima.hitstun;
      pend.golpe.vant = Math.round((stun || 0) - pend.restante);
      this._golpeSujo = true;
    }
    if (typeof document !== 'undefined' && document.getElementById && this.running) { this.desenhaComandos(); this.desenhaDados(); }
    return r;
  };
  const oStart = G.start;
  G.start = function () { this._cmds = []; this._golpe = null; this._cmdsSujo = true; this._golpeSujo = true; return oStart.apply(this, arguments); };
  const oStop = G.stop;
  G.stop = function () { ['cmd-hist', 'frame-data'].forEach((id) => { const el = document.getElementById && document.getElementById(id); if (el) el.hidden = true; }); return oStop.apply(this, arguments); };
})();
