/* DS Fighters — MODO HISTORIA (dados em js/data/historia.js).
   Tela HISTORIA: lista de capitulos (o proximo libera quando voce vence o anterior).
   Capitulo: cena (falas com retrato, AVANCAR / PULAR) -> luta -> cena depois -> proximo.
   Perdeu: TENTAR DE NOVO repete a luta. Progresso em Profile.setting('historia').
   Terminar o ultimo capitulo da a conquista "Ultimo Deploy". */
(() => {
  if (typeof UI === 'undefined' || typeof HISTORIA === 'undefined') return;
  const CAPS = HISTORIA.capitulos;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lutador = (id) => (typeof FIGHTERS !== 'undefined' && FIGHTERS.find((f) => f.id === id)) || null;
  const progresso = () => { const p = typeof Profile !== 'undefined' && Profile.setting('historia'); return p && Array.isArray(p.feitos) ? p : { feitos: [] }; };
  const liberado = (i) => i === 0 || progresso().feitos.includes(CAPS[i - 1].id);

  const Historia = {
    CAPS, progresso, liberado,
    feito(i) { return progresso().feitos.includes(CAPS[i].id); },
    marca(i) {
      const p = progresso();
      if (!p.feitos.includes(CAPS[i].id)) { p.feitos.push(CAPS[i].id); Profile.setting('historia', p); }
      if (CAPS.every((c) => p.feitos.includes(c.id)) && Profile.grantAchievement) Profile.grantAchievement('historia-fim');
    },
    /* config da luta do capitulo (mesmo formato do torneio) */
    config(i) {
      const c = CAPS[i];
      const pet = typeof Profile !== 'undefined' && Profile.petFor ? Profile.petFor(0) : null;
      return {
        mode: 'historia', teams: [[c.eu], [c.contra]], stage: c.mapa, weather: 'random',
        bossFight: !!c.chefe, rivalLine: c.linha || '',
        cpuDifficulty: c.dif, difficulty: c.dif,
        cpu: [false, true], pets: [pet && pet.id === 'pitoco' ? PETS[0] : pet, PETS[0]],
        roundsToWin: c.chefe ? 2 : 1, timer: c.chefe ? 180 : 99,
        music: c.chefe ? 'boss' : 'battle', historia: c.id,
      };
    },
  };
  if (typeof window !== 'undefined') window.Historia = Historia;

  /* ---------- tela HISTORIA: os capitulos ---------- */
  UI.enter_historia = function () {
    const el = document.getElementById('hist-lista');
    if (!el) return;
    const p = progresso();
    el.innerHTML = CAPS.map((c, i) => {
      const ok = liberado(i), feito = p.feitos.includes(c.id);
      const eu = lutador(c.eu), ele = lutador(c.contra);
      const rosto = (id) => (typeof SpriteGen !== 'undefined' ? `<span class="hist-rosto" style="background-image:url(${SpriteGen.faceUrl(id)})"></span>` : '');
      return `<button class="nav hist-cap${ok ? '' : ' trancado'}${feito ? ' feito' : ''}" data-cap="${i}" ${ok ? '' : 'aria-disabled="true"'}>
        <span class="hist-n">CAPÍTULO ${i + 1}</span>
        <b>${ok ? esc(c.titulo) : '???'}</b>
        <span class="hist-vs">${ok ? rosto(c.eu) + '<em>VS</em>' + (feito || i < CAPS.length - 1 ? rosto(c.contra) : '<span class="hist-rosto q">?</span>') : '🔒'}</span>
        <small>${ok ? esc(eu ? eu.name : c.eu) + ' contra ' + (feito || i < CAPS.length - 1 ? esc(ele ? ele.name : c.contra) : '???') : 'Vença o capítulo anterior'}</small>
        ${feito ? '<span class="hist-ok">✓</span>' : ''}
      </button>`;
    }).join('');
    const tot = document.getElementById('hist-total');
    if (tot) tot.textContent = p.feitos.length + ' de ' + CAPS.length + ' capítulos';
    el.querySelectorAll('.hist-cap').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.cap;
      if (!liberado(i)) { if (typeof AudioSys !== 'undefined') AudioSys.play('deny'); UI.toast('Vença o capítulo anterior para liberar.', 2200); return; }
      UI.historiaComeca(i);
    }));
  };

  /* ---------- cenas ---------- */
  UI.historiaComeca = function (i) {
    if (this.game && this.game.running) this.game.stop();
    this.flow = { mode: 'historia', cap: i, picks: [[], []], done: [false, false], cursor: [0, 0] };
    this.historiaCena(CAPS[i].antes, () => this.launch(Historia.config(i)), 'CAPÍTULO ' + (i + 1) + ' · ' + CAPS[i].titulo);
  };
  UI.historiaCena = function (falas, depois, titulo) {
    this._cena = { falas: falas || [], k: 0, depois, titulo: titulo || HISTORIA.titulo };
    this.show('cena', false);
  };
  UI.enter_cena = function () { this.historiaDesenha(); };
  UI.historiaDesenha = function () {
    const c = this._cena;
    if (!c) return;
    const f = c.falas[c.k];
    if (!f) return this.historiaFim();
    const d = f.quem === 'narrador' ? null : lutador(f.quem);
    const box = document.getElementById('cena-box');
    if (!box) return;
    box.className = 'cena-box' + (d ? '' : ' narrador');
    box.style.setProperty('--c', (d && d.colors && d.colors.accent) || '#ffd27d');
    document.getElementById('cena-titulo').textContent = c.titulo;
    document.getElementById('cena-rosto').style.backgroundImage = d && typeof SpriteGen !== 'undefined' ? `url(${SpriteGen.faceUrl(d.id)})` : 'none';
    document.getElementById('cena-quem').textContent = d ? d.name : '';
    document.getElementById('cena-txt').textContent = f.txt;
    document.getElementById('cena-pos').textContent = (c.k + 1) + '/' + c.falas.length;
  };
  UI.historiaAvanca = function () {
    const c = this._cena;
    if (!c) return;
    c.k++;
    if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('menu_move');
    if (c.k >= c.falas.length) return this.historiaFim();
    this.historiaDesenha();
  };
  UI.historiaFim = function () {
    const c = this._cena;
    this._cena = null;
    if (c && c.depois) c.depois();
  };

  /* fim da luta da historia: venceu -> salva e oferece CONTINUAR; perdeu -> TENTAR DE NOVO */
  const oEnd = UI.onMatchEnd;
  UI.onMatchEnd = function (res, game) {
    const r = oEnd.apply(this, arguments);
    const historia = game && game.mode === 'historia' && this.flow && this.flow.mode === 'historia';
    const sel = document.getElementById('btn-res-select');
    if (sel) sel.hidden = !!historia;
    if (!historia) return r;
    const i = this.flow.cap;
    const next = document.getElementById('btn-next');
    const again = document.getElementById('btn-again');
    if (res.winner === 0) {
      Historia.marca(i);
      document.getElementById('res-title').textContent = 'CAPÍTULO ' + (i + 1) + ' CONCLUÍDO!';
      next.hidden = false;
      next.textContent = i + 1 < CAPS.length ? 'CONTINUAR HISTÓRIA' : 'EPÍLOGO';
      again.textContent = 'LUTAR DE NOVO';
    } else {
      document.getElementById('res-title').textContent = res.winner < 0 ? 'EMPATE — TENTE DE NOVO' : 'DERROTA — TENTE DE NOVO';
      next.hidden = true;
      again.textContent = 'TENTAR DE NOVO';
    }
    return r;
  };
  UI.historiaSegue = function () {
    const i = this.flow.cap;
    this.historiaCena(CAPS[i].depois, () => {
      if (i + 1 < CAPS.length) return this.historiaComeca(i + 1);
      this.show('historia', false);
      this.toast('O Último Deploy concluído! Conquista liberada.', 3600);
    }, i + 1 < CAPS.length ? 'CAPÍTULO ' + (i + 1) + ' · ' + CAPS[i].titulo : 'EPÍLOGO');
  };

  /* VOLTAR/Esc: cena -> lista; lista -> menu */
  const oBack = UI.back;
  UI.back = function () {
    if (this.screen === 'historia' && !(this.stack && this.stack.length)) { if (typeof AudioSys !== 'undefined' && AudioSys.back) AudioSys.back(); return this.toMenu(); }
    if (this.screen === 'cena') { if (typeof AudioSys !== 'undefined' && AudioSys.back) AudioSys.back(); this._cena = null; return this.show('historia', false); }
    return oBack.apply(this, arguments);
  };

  const liga = () => {
    const next = document.getElementById('btn-next');
    /* captura: na historia o PROXIMO nao vai pra chave do torneio */
    if (next && !next._hist) { next._hist = 1; next.addEventListener('click', (e) => { if (UI.flow && UI.flow.mode === 'historia') { e.stopImmediatePropagation(); UI.historiaSegue(); } }, true); }
    const av = document.getElementById('cena-avanca');
    if (av && !av._hist) { av._hist = 1; av.addEventListener('click', () => UI.historiaAvanca()); }
    const pula = document.getElementById('cena-pula');
    if (pula && !pula._hist) { pula._hist = 1; pula.addEventListener('click', () => UI.historiaFim()); }
    const box = document.getElementById('cena-box');
    if (box && !box._hist) { box._hist = 1; box.addEventListener('click', () => UI.historiaAvanca()); }
    if (!document._histKey) {
      document._histKey = 1;
      document.addEventListener('keydown', (e) => {
        if (UI.screen !== 'cena' || e.repeat) return;
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') { e.preventDefault(); UI.historiaAvanca(); }
      });
    }
  };
  if (typeof document !== 'undefined') { if (document.readyState !== 'loading') liga(); else document.addEventListener('DOMContentLoaded', liga); }
})();
