/* Mapa do capítulo 1: o T chibi anda entre 30 nós. A ilha do capítulo 2 fica trancada.
   O clima muda com o ato (manhã, tarde rachada, noite vazia, vazio carmesim). */
const StoryMap = {
  nodes: [],
  cap2: null,
  worldW: 2000,
  worldH: 1280,
  at: 0,
  x: 0,
  y: 0,
  tx: 0,
  ty: 0,
  dir: 'down',
  frame: 0,
  tick: 0,
  entering: 0,
  raf: 0,
  img: null,
  chibi: null,
  keys: {},

  actOf(i) {
    const n = this.nodes[i];
    return n ? n.act : 1;
  },

  open() {
    if (typeof UI !== 'undefined') UI.show('hora-mapa');
  },

  start() {
    const cv = document.getElementById('hora-mapa-cv');
    const col = document.getElementById('hora-colecao');
    if (col && !col._hora) {
      col._hora = true;
      col.addEventListener('click', () => { if (typeof HoraCena !== 'undefined') HoraCena.galeria(); });
    }
    const rev = document.getElementById('hora-revancha');
    if (rev && !rev._hora) {
      rev._hora = true;
      rev.addEventListener('click', () => {
        const p = (typeof HoraModo !== 'undefined') ? HoraModo.ler() : { feitos: [] };
        if (!p.feitos || p.feitos.indexOf(30) < 0) {
          if (typeof UI !== 'undefined' && UI.toast) UI.toast('As revanchas abrem depois do capítulo.');
          return;
        }
        if (typeof HoraCena !== 'undefined') HoraCena.revanchas();
      });
    }
    if (!cv) return;
    this.cv = cv;
    this.ctx = cv.getContext('2d');
    this.stop();
    const boot = () => {
      const n0 = this.nodes[0];
      if (n0) { this.x = this.tx = n0.x; this.y = this.ty = n0.y; }
      this.loop();
    };
    if (this.nodes.length) boot();
    else this.load(boot);
    cv.onclick = (e) => {
      const r = cv.getBoundingClientRect();
      const sx = (e.clientX - r.left) * (cv.width / r.width);
      const sy = (e.clientY - r.top) * (cv.height / r.height);
      const camX = Math.max(0, Math.min(this.worldW - cv.width, this.x - cv.width / 2));
      const camY = Math.max(0, Math.min(this.worldH - cv.height, this.y - cv.height / 2));
      if (this.cap2 && Math.hypot(this.cap2.x - (sx + camX), this.cap2.y - (sy + camY)) < 80) this.clickCap2();
    };
    const cred = document.getElementById('hora-creditos');
    if (cred) cred.onclick = () => this.creditos();
    this._onKey = (e) => this.onKey(e, true);
    this._offKey = (e) => this.onKey(e, false);
    window.addEventListener('keydown', this._onKey);
    window.addEventListener('keyup', this._offKey);
  },

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this._onKey) window.removeEventListener('keydown', this._onKey);
    if (this._offKey) window.removeEventListener('keyup', this._offKey);
  },

  load(done) {
    const src = (p) => (typeof assetUrl === 'function' ? assetUrl(p) : p);
    let pend = 3;
    const fin = () => { if (--pend === 0 && done) done(); };
    const img = new Image();
    const ch = new Image();
    img.onload = fin; ch.onload = fin;
    img.onerror = fin; ch.onerror = fin;
    img.src = src('assets/story/mapa.png');
    ch.src = src('assets/story/t-chibi.png');
    this.img = img; this.chibi = ch;
    fetch(src('assets/story/mapa-nos.json')).then((r) => r.json()).then((j) => {
      this.nodes = j.nos || [];
      this.cap2 = j.cap2 || null;
      this.worldW = j.w || 2000;
      this.worldH = j.h || 1280;
      fin();
    }).catch(() => fin());
  },

  onKey(e, down) {
    if (typeof UI === 'undefined' || UI.screen !== 'hora-mapa') return;
    const k = e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D', 'Enter', ' '].includes(k)) e.preventDefault();
    this.keys[k] = down;
    if (down && (k === 'Enter' || k === ' ')) this.enterNode();
  },

  nearest() {
    let best = 0, bd = 1e9;
    this.nodes.forEach((n, i) => {
      const d = (n.x - this.x) ** 2 + (n.y - this.y) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  },

  step() {
    if (this.entering > 0) { this.entering--; this.dir = 'door'; return; }
    let dx = 0, dy = 0;
    if (this.keys.ArrowLeft || this.keys.a || this.keys.A) dx -= 1;
    if (this.keys.ArrowRight || this.keys.d || this.keys.D) dx += 1;
    if (this.keys.ArrowUp || this.keys.w || this.keys.W) dy -= 1;
    if (this.keys.ArrowDown || this.keys.s || this.keys.S) dy += 1;
    const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
    if (gp) {
      if (gp.axes[0] < -0.45 || (gp.buttons[14] && gp.buttons[14].pressed)) dx -= 1;
      if (gp.axes[0] > 0.45 || (gp.buttons[15] && gp.buttons[15].pressed)) dx += 1;
      if (gp.axes[1] < -0.45 || (gp.buttons[12] && gp.buttons[12].pressed)) dy -= 1;
      if (gp.axes[1] > 0.45 || (gp.buttons[13] && gp.buttons[13].pressed)) dy += 1;
      const ok = gp.buttons[0] && gp.buttons[0].pressed;
      if (ok && !this._padOk) this.enterNode();
      this._padOk = ok;
    }
    if (dx || dy) {
      const len = Math.hypot(dx, dy) || 1;
      this.x += (dx / len) * 3.2;
      this.y += (dy / len) * 3.2;
      this.x = Math.max(40, Math.min(this.worldW - 40, this.x));
      this.y = Math.max(40, Math.min(this.worldH - 40, this.y));
      if (Math.abs(dx) > Math.abs(dy)) this.dir = dx > 0 ? 'right' : 'left';
      else this.dir = dy > 0 ? 'down' : 'up';
      this.tick++;
    } else this.dir = 'idle';
    const i = this.nearest();
    if (this._near !== i && typeof AudioSys !== 'undefined' && AudioSys.play) {
      this._near = i;
      AudioSys.play('menu_move');
    }
    const act = this.actOf(i);
    if (act && this._actMus !== act && typeof AudioSys !== 'undefined' && AudioSys.playStory) {
      this._actMus = act;
      AudioSys.playStory('ato' + act);
    }
  },

  enterNode() {
    const i = this.nearest();
    const n = this.nodes[i];
    if (!n) return;
    if ((n.x - this.x) ** 2 + (n.y - this.y) ** 2 > 70 * 70) return;
    this.entering = 36;
    this.dir = 'door';
    const nome = document.getElementById('hora-mapa-nome');
    if (nome) nome.textContent = 'Fase ' + n.id + ' — ' + n.nome;
    if (typeof this.onEnter === 'function') this.onEnter(n);
    else if (typeof UI !== 'undefined' && UI.toast) UI.toast('Fase ' + n.id + ': ' + n.nome);
  },

  clickCap2() {
    if (typeof UI !== 'undefined' && UI.toast) UI.toast('Novos capítulos em breve.');
  },

  creditos() {
    const linhas = (typeof HORA_TRILHA !== 'undefined') ? Object.values(HORA_TRILHA) : [];
    const texto = linhas.map((t) => t.titulo + ' — ' + t.autor + ' (' + t.licenca + ')').join('\n');
    if (typeof HoraModo !== 'undefined' && HoraModo.caixa) {
      HoraModo.caixa(texto || 'Créditos da trilha', 'FECHAR', () => {});
      return;
    }
    if (typeof UI !== 'undefined' && UI.toast) UI.toast('Trilha CC0. Veja assets/story/music/CREDITOS.md');
  },

  rowOf() {
    if (this.dir === 'down') return 0;
    if (this.dir === 'up') return 1;
    if (this.dir === 'right') return 2;
    if (this.dir === 'left') return 3;
    if (this.dir === 'door') return 4;
    return 4;
  },

  frameOf() {
    if (this.dir === 'door') return 2;
    if (this.dir === 'idle') return (this.tick >> 4) % 2;
    return (this.tick >> 3) % 4;
  },

  draw() {
    const ctx = this.ctx;
    const cv = this.cv;
    if (!ctx || !cv) return;
    const vw = cv.width, vh = cv.height;
    const camX = Math.max(0, Math.min(this.worldW - vw, this.x - vw / 2));
    const camY = Math.max(0, Math.min(this.worldH - vh, this.y - vh / 2));
    ctx.clearRect(0, 0, vw, vh);
    if (this.img && this.img.complete) ctx.drawImage(this.img, camX, camY, vw, vh, 0, 0, vw, vh);
    const act = this.actOf(this.nearest());
    const tint = { 1: 'rgba(120,140,160,0.08)', 2: 'rgba(180,80,20,0.12)', 3: 'rgba(0,0,20,0.28)', 4: 'rgba(120,10,30,0.22)' }[act];
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, vw, vh); }
    this.nodes.forEach((n) => {
      const sx = n.x - camX, sy = n.y - camY;
      if (sx < -20 || sy < -20 || sx > vw + 20 || sy > vh + 20) return;
      ctx.beginPath();
      ctx.fillStyle = n.chefe ? '#b0142e' : (n.memoria ? '#e6c27a' : '#e8fff8');
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.fill();
      const save = (typeof HoraModo !== 'undefined') ? HoraModo.ler() : { feitos: [], coletados: [] };
      const lados = typeof HORA_LADOS !== 'undefined' ? HORA_LADOS : [];
      const falta = (save.feitos || []).indexOf(n.id) >= 0 && lados.some((c) => c.fase === n.id && (save.coletados || []).indexOf(c.id) < 0);
      if (falta) {
        ctx.fillStyle = '#f2d56b';
        ctx.fillRect(sx - 7, sy - 24, 14, 12);
        ctx.fillStyle = '#8a7040';
        ctx.fillRect(sx - 4, sy - 20, 8, 2);
      }
    });
    if (this.cap2) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(this.cap2.x - camX - 70, this.cap2.y - camY - 20, 160, 36);
      ctx.fillStyle = '#eeeae0';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Capítulo 2', this.cap2.x - camX, this.cap2.y - camY);
    }
    this.blitChibi(ctx, this.x - camX, this.y - camY - 28);
    const n = this.nodes[this.nearest()];
    const label = document.getElementById('hora-mapa-nome');
    if (label && n && this.entering <= 0) {
      const clima = ['', 'Manhã cinza', 'Fim de tarde', 'Noite vazia', 'Vazio carmesim'][n.act] || '';
      label.textContent = 'Fase ' + n.id + ' — ' + n.nome + ' · ' + clima;
    }
  },

  blitChibi(ctx, x, y) {
    const img = this.chibi;
    if (!img || !img.complete || !img.naturalWidth) return;
    const cols = 4, rows = 5;
    const fw = Math.floor(img.naturalWidth / cols);
    const fh = Math.floor(img.naturalHeight / rows);
    const row = this.rowOf();
    const col = this.frameOf();
    const dw = 72, dh = 72;
    ctx.drawImage(img, col * fw, row * fh, fw, fh, x - dw / 2, y - dh, dw, dh);
  },

  loop() {
    if (typeof UI !== 'undefined' && UI.screen !== 'hora-mapa') { this.raf = 0; return; }
    this.step();
    this.draw();
    this.raf = requestAnimationFrame(() => this.loop());
  },
};

if (typeof UI !== 'undefined') {
  UI.enter_hora_mapa = function () { StoryMap.start(); };
  const prev = UI.back.bind(UI);
  UI.back = function () {
    if (this.screen === 'hora-mapa') StoryMap.stop();
    return prev();
  };
}
