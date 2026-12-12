/* Mapa do capítulo 1: o T chibi anda nó a nó pelo caminho de pedras (setas,
   WASD ou controle), Enter/A/toque entra. Estados do roteiro: bloqueado
   (cinza, cadeado), disponível (pulsando), concluído (dourado + ★★★),
   colecionável faltando (post-it), lembrança (halo sépia). Toque num nó
   liberado faz o T andar até ele; toque de novo entra. */
const StoryMap = {
  nodes: [],
  cap2: null,
  worldW: 2000,
  worldH: 1280,
  at: 0,
  x: 0,
  y: 0,
  rota: [],
  dir: 'idle',
  tick: 0,
  entering: 0,
  raf: 0,
  img: null,
  chibi: null,
  festa: false,
  pulo: 0,
  save: null,

  open() {
    if (typeof UI !== 'undefined') UI.show('hora-mapa');
  },

  ocupado() {
    if (typeof HoraUI !== 'undefined' && HoraUI.aberta()) return true;
    return !!(typeof document !== 'undefined' && document.querySelector && document.querySelector('#hora-cena, .hora-painel, .hora-poeira, .hora-faixa'));
  },

  start() {
    const cv = document.getElementById('hora-mapa-cv');
    const liga = (id, fn) => {
      const el = document.getElementById(id);
      if (el && !el._hora) { el._hora = true; el.addEventListener('click', fn); }
    };
    liga('hora-colecao', () => { if (typeof HoraCena !== 'undefined') HoraCena.galeria(); });
    liga('hora-revancha', () => { if (typeof HoraCena !== 'undefined') HoraCena.revanchas(); });
    liga('hora-creditos', () => this.creditos());
    liga('hora-aviso', () => { if (typeof HoraUI !== 'undefined' && typeof HORA_AVISO !== 'undefined') HoraUI.aviso({ titulo: 'Sobre este capítulo', texto: HORA_AVISO, botao: 'FECHAR', fn: () => {} }); });
    if (!cv) return;
    this.cv = cv;
    this.ctx = cv.getContext('2d');
    this.stop();
    this.save = typeof HoraModo !== 'undefined' ? HoraModo.ler() : { feitos: [], coletados: [], estrelas: {} };
    const boot = () => {
      const alvo = Math.max(1, Math.min(this.nodes.length, (this.save && this.save.pos) || 1));
      this.at = alvo - 1;
      const n = this.nodes[this.at];
      if (n) { this.x = n.x; this.y = n.y; }
      this.rota = [];
      if (this.festa) { this.pulo = 40; this.festa = false; if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_ok'); }
      const cap = document.getElementById('hora-cap');
      if (cap) cap.textContent = this.resumo();
      this.musica();
      this.loop();
    };
    if (this.nodes.length) boot();
    else this.load(boot);
    cv.onpointerup = (e) => this.toque(e);
    this._onKey = (e) => this.onKey(e);
    window.addEventListener('keydown', this._onKey);
  },

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this._onKey) window.removeEventListener('keydown', this._onKey);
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

  resumo() {
    const p = this.save || { feitos: [], estrelas: {} };
    const est = this.nodes.reduce((s, n) => s + (typeof HoraModo !== 'undefined' ? HoraModo.estrelas(n.id, p) : 0), 0);
    return 'Capítulo 1 — A Hora Morta · ' + (p.feitos || []).length + '/30 fases · ' + est + '/90 ★';
  },

  liberado(i) {
    const n = this.nodes[i];
    if (!n) return false;
    return typeof HoraModo === 'undefined' ? true : HoraModo.liberada(n.id, this.save);
  },

  /* anda até o nó i passando por todos os do meio */
  irPara(i) {
    if (i < 0 || i >= this.nodes.length || !this.liberado(i)) return false;
    if (i === this.at && !this.rota.length) return false;
    const passo = i > this.at ? 1 : -1;
    this.rota = [];
    for (let k = this.at + passo; passo > 0 ? k <= i : k >= i; k += passo) this.rota.push(k);
    return true;
  },

  onKey(e) {
    if (typeof UI === 'undefined' || UI.screen !== 'hora-mapa' || this.ocupado()) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'd', 'D', 's', 'S'].indexOf(k) >= 0) { e.preventDefault(); this.andar(1); return; }
    if (['ArrowLeft', 'ArrowUp', 'a', 'A', 'w', 'W'].indexOf(k) >= 0) { e.preventDefault(); this.andar(-1); return; }
    /* Enter num botão (VOLTAR, COLECIONÁVEIS...) é do botão, não do mapa */
    const t = e.target;
    const botao = t && t.tagName && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
    if ((k === 'Enter' || k === ' ') && !botao) { e.preventDefault(); this.enterNode(); }
  },

  andar(d) {
    const alvo = (this.rota.length ? this.rota[this.rota.length - 1] : this.at) + d;
    if (!this.irPara(alvo) && typeof AudioSys !== 'undefined' && AudioSys.storyFx && alvo >= 0 && alvo < this.nodes.length) AudioSys.storyFx('tique');
  },

  toque(e) {
    if (this.ocupado() || !this.cv) return;
    const r = this.cv.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (this.cv.width / r.width);
    const sy = (e.clientY - r.top) * (this.cv.height / r.height);
    const { camX, camY } = this.cam();
    const wx = sx + camX, wy = sy + camY;
    if (this.cap2 && Math.hypot(this.cap2.x - wx, this.cap2.y - wy) < 80) { this.clickCap2(); return; }
    let best = -1, bd = 46 * 46;
    this.nodes.forEach((n, i) => { const d = (n.x - wx) ** 2 + (n.y - wy) ** 2; if (d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    if (best === this.at && !this.rota.length) { this.enterNode(); return; }
    if (!this.irPara(best) && typeof UI !== 'undefined' && UI.toast) {
      const n = this.nodes[best];
      UI.toast(n.id === 30 ? 'O epílogo abre quando o T tirar a máscara.' : 'Fase ' + n.id + ' trancada: termine a fase ' + (n.id - 1) + '.');
    }
  },

  step() {
    this.tick += 1;
    if (this.pulo > 0) this.pulo -= 1;
    if (this.entering > 0) { this.entering -= 1; this.dir = 'door'; if (this.entering === 0) this.abrir(); return; }
    const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
    if (gp && !this.ocupado()) {
      const d = (gp.axes[0] > 0.5 || gp.axes[1] > 0.5 || (gp.buttons[15] && gp.buttons[15].pressed) || (gp.buttons[13] && gp.buttons[13].pressed)) ? 1
        : ((gp.axes[0] < -0.5 || gp.axes[1] < -0.5 || (gp.buttons[14] && gp.buttons[14].pressed) || (gp.buttons[12] && gp.buttons[12].pressed)) ? -1 : 0);
      if (d && d !== this._padD) this.andar(d);
      this._padD = d;
      const ok = !!(gp.buttons[0] && gp.buttons[0].pressed);
      if (ok && !this._padOk) this.enterNode();
      this._padOk = ok;
      const b = !!(gp.buttons[1] && gp.buttons[1].pressed);
      if (b && !this._padB && typeof UI !== 'undefined' && UI.back) UI.back();
      this._padB = b;
    } else if (gp) { this._padOk = true; this._padB = true; }
    if (this.rota.length) {
      const alvo = this.nodes[this.rota[0]];
      const dx = alvo.x - this.x, dy = alvo.y - this.y;
      const dist = Math.hypot(dx, dy);
      const v = 5.5;
      if (dist <= v) {
        this.x = alvo.x; this.y = alvo.y;
        this.at = this.rota.shift();
        if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('menu_move');
        this.musica();
      } else {
        this.x += dx / dist * v;
        this.y += dy / dist * v;
        this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (this.tick % 14 === 0 && typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('tique');
      }
    } else this.dir = 'idle';
  },

  musica() {
    const n = this.nodes[this.at];
    const act = n ? n.act : 1;
    if (act && this._actMus !== act && typeof AudioSys !== 'undefined' && AudioSys.playStory) {
      this._actMus = act;
      AudioSys.playStory('ato' + act);
    }
  },

  enterNode() {
    if (this.rota.length || this.entering > 0 || this.ocupado()) return;
    const n = this.nodes[this.at];
    if (!n || !this.liberado(this.at)) return;
    this.entering = 24;
    this.dir = 'door';
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('toque');
  },

  abrir() {
    const n = this.nodes[this.at];
    if (n && typeof this.onEnter === 'function') this.onEnter(n);
  },

  clickCap2() {
    const fim = typeof HoraModo !== 'undefined' && HoraModo.completo(this.save || {});
    if (typeof UI !== 'undefined' && UI.toast) UI.toast(fim ? 'Você atendeu. Outra pessoa ainda não.' : 'Novos capítulos em breve.');
  },

  creditos() {
    const linhas = (typeof HORA_TRILHA !== 'undefined') ? Object.values(HORA_TRILHA) : [];
    const texto = linhas.map((t) => t.titulo + ' — ' + t.autor + ' (' + t.licenca + ')').join('\n');
    if (typeof HoraUI !== 'undefined') HoraUI.aviso({ titulo: 'Créditos da trilha', texto: texto || 'Trilha CC0.', botao: 'FECHAR', fn: () => {} });
  },

  rowOf() {
    if (this.dir === 'down') return 0;
    if (this.dir === 'up') return 1;
    if (this.dir === 'right') return 2;
    if (this.dir === 'left') return 3;
    return 4;
  },

  frameOf() {
    if (this.dir === 'door') return 2;
    if (this.pulo > 0) return 3;
    if (this.dir === 'idle') return (this.tick >> 4) % 2;
    return (this.tick >> 3) % 4;
  },

  cam() {
    const vw = this.cv ? this.cv.width : 960, vh = this.cv ? this.cv.height : 540;
    return {
      camX: Math.max(0, Math.min(this.worldW - vw, this.x - vw / 2)),
      camY: Math.max(0, Math.min(this.worldH - vh, this.y - vh / 2)),
    };
  },

  draw() {
    const ctx = this.ctx;
    const cv = this.cv;
    if (!ctx || !cv) return;
    const vw = cv.width, vh = cv.height;
    const { camX, camY } = this.cam();
    const p = this.save || { feitos: [], coletados: [], estrelas: {} };
    ctx.clearRect(0, 0, vw, vh);
    if (this.img && this.img.complete && this.img.naturalWidth) ctx.drawImage(this.img, camX, camY, vw, vh, 0, 0, vw, vh);
    const cur = this.nodes[this.at];
    const tint = p.final === 'mascara' ? 'rgba(255,200,140,0.08)' : ({ 1: 'rgba(120,140,160,0.1)', 2: 'rgba(180,80,20,0.12)', 3: 'rgba(0,0,20,0.28)', 4: 'rgba(120,10,30,0.22)' }[cur ? cur.act : 1]);
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, vw, vh); }
    /* caminho de pedras: cheio até onde está liberado, pontilhado depois */
    ctx.save();
    for (let i = 1; i < this.nodes.length; i++) {
      const a = this.nodes[i - 1], b = this.nodes[i];
      /* o epílogo volta pro terminal da fase 1: sem risco atravessando o mapa */
      if (b.id === 30 && a.id === 29) continue;
      const aberto = this.liberado(i);
      ctx.strokeStyle = aberto ? 'rgba(244,236,214,0.75)' : 'rgba(150,150,160,0.35)';
      ctx.lineWidth = aberto ? 4 : 3;
      ctx.setLineDash(aberto ? [] : [6, 8]);
      ctx.beginPath(); ctx.moveTo(a.x - camX, a.y - camY); ctx.lineTo(b.x - camX, b.y - camY); ctx.stroke();
    }
    ctx.restore();
    const lados = typeof HORA_LADOS !== 'undefined' ? HORA_LADOS : [];
    this.nodes.forEach((n, i) => {
      const sx = n.x - camX, sy = n.y - camY;
      if (sx < -40 || sy < -40 || sx > vw + 40 || sy > vh + 40) return;
      const feito = (p.feitos || []).indexOf(n.id) >= 0;
      const livre = this.liberado(i);
      if (n.memoria || n.id === 14 || n.id === 19 || n.id === 24) {
        ctx.fillStyle = 'rgba(226,190,120,0.35)';
        ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fill();
      }
      const pulso = livre && !feito ? 1 + Math.sin(this.tick * 0.12) * 0.18 : 1;
      ctx.beginPath();
      ctx.fillStyle = feito ? '#f2c94c' : (livre ? '#f4fbff' : '#5d5f68');
      ctx.arc(sx, sy, 10 * pulso, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = n.chefe ? '#b0142e' : '#1b1b22';
      ctx.stroke();
      if (!livre) {
        ctx.fillStyle = '#2a2a30';
        ctx.fillRect(sx - 4, sy - 2, 8, 6);
        ctx.strokeStyle = '#2a2a30';
        ctx.beginPath(); ctx.arc(sx, sy - 3, 3, Math.PI, 0); ctx.stroke();
      }
      if (feito) {
        const est = typeof HoraModo !== 'undefined' ? HoraModo.estrelas(n.id, p) : 1;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe58a';
        ctx.fillText('★'.repeat(est) + '☆'.repeat(3 - est), sx, sy + 27);
        const falta = lados.some((c) => c.fase === n.id && (p.coletados || []).indexOf(c.id) < 0);
        if (falta) {
          ctx.fillStyle = '#f2d56b';
          ctx.fillRect(sx - 7, sy - 30, 14, 12);
          ctx.fillStyle = '#8a7040';
          ctx.fillRect(sx - 4, sy - 26, 8, 2);
        }
      }
    });
    if (this.cap2) {
      const fim = typeof HoraModo !== 'undefined' && HoraModo.completo(p);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(this.cap2.x - camX - 80, this.cap2.y - camY - 22, 160, 40);
      ctx.fillStyle = '#eeeae0';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒 Capítulo 2' + (fim ? ' · 4:44' : ''), this.cap2.x - camX, this.cap2.y - camY + 4);
    }
    const salto = this.pulo > 0 ? Math.sin((40 - this.pulo) / 40 * Math.PI) * 18 : 0;
    this.blitChibi(ctx, this.x - camX, this.y - camY - 14 - salto);
    const n = this.nodes[this.at];
    if (n && this.entering <= 0) {
      const livre = this.liberado(this.at);
      const ato = ['', 'Ato I · A Rotina', 'Ato II · As Rachaduras', 'Ato III · O Buraco na Memória', 'Ato IV · 3:33'][n.act] || '';
      const texto = 'Fase ' + n.id + ' — ' + n.nome + (livre ? '' : ' · trancada');
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(texto).width + 24;
      const bx = Math.max(w / 2 + 6, Math.min(vw - w / 2 - 6, n.x - camX));
      const by = Math.max(30, n.y - camY - 92);
      ctx.fillStyle = 'rgba(8,6,12,0.82)';
      ctx.fillRect(bx - w / 2, by - 20, w, 28);
      ctx.fillStyle = livre ? '#f4f0e6' : '#9a96a6';
      ctx.fillText(texto, bx, by);
      const label = document.getElementById('hora-mapa-nome');
      if (label && label._t !== texto) { label._t = texto; label.textContent = ato + ' · ' + texto + (livre ? ' · Enter, A ou toque para entrar' : ''); }
    }
    if (this.entering > 0) {
      ctx.fillStyle = 'rgba(0,0,0,' + ((24 - this.entering) / 24 * 0.85).toFixed(3) + ')';
      ctx.fillRect(0, 0, vw, vh);
    }
  },

  blitChibi(ctx, x, y) {
    const img = this.chibi;
    if (!img || !img.complete || !img.naturalWidth) return;
    const fw = Math.floor(img.naturalWidth / 4);
    const fh = Math.floor(img.naturalHeight / 5);
    ctx.drawImage(img, this.frameOf() * fw, this.rowOf() * fh, fw, fh, x - 36, y - 72, 72, 72);
  },

  loop() {
    if (typeof UI !== 'undefined' && UI.screen !== 'hora-mapa') { this.stop(); return; }
    this.step();
    this.draw();
    this.raf = requestAnimationFrame(() => this.loop());
  },
};

if (typeof UI !== 'undefined') {
  /* UI.show chama this['enter_' + nome] com o nome da tela, que tem hífen */
  UI['enter_hora-mapa'] = function () { StoryMap.start(); };
  const prev = UI.back.bind(UI);
  UI.back = function () {
    if (this.screen === 'hora-mapa') {
      if (StoryMap.ocupado()) return undefined;
      StoryMap.stop();
    }
    return prev();
  };
}
