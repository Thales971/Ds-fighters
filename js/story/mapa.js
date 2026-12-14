/* Mapa do capítulo 1: uma tela por ato (abas ATO I..IV), cada uma com a sua arte.
   O T chibi anda fase a fase pelo caminho (setas, WASD, controle ou os botões ◀ ▶).
   Entrar: Enter/A, o botão grande ENTRAR, um toque no T ou na fase em que ele está.
   Um toque numa fase liberada de longe faz o T andar até ela e já abre a ficha.
   Estados: trancada (cinza, cadeado), disponível (pulsando), concluída (dourada + ★),
   colecionável faltando (post-it), lembrança (halo sépia), chefe (anel vermelho).
   O epílogo (fase 30) só aparece no mapa depois que abre. */
const StoryMap = {
  nodes: [],
  atos: [],
  imgs: {},
  cap2: null,
  W: 1280,
  H: 720,
  at: 0,
  x: 0,
  y: 0,
  rota: [],
  dir: 'idle',
  tick: 0,
  entering: 0,
  raf: 0,
  chibi: null,
  festa: false,
  pulo: 0,
  save: null,
  pag: 1,
  fade: 0,
  auto: false,
  xAct: 1,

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
    liga('hora-entrar', () => { if (!this.ocupado()) { this.pag = this.atoDoT(); this.enterNode(); } });
    liga('hora-ant', () => { if (!this.ocupado()) this.andar(-1); });
    liga('hora-prox', () => { if (!this.ocupado()) this.andar(1); });
    if (!cv) return;
    this.cv = cv;
    this.ctx = cv.getContext('2d');
    this.stop();
    this.save = typeof HoraModo !== 'undefined' ? HoraModo.ler() : { feitos: [], coletados: [], estrelas: {} };
    const boot = () => {
      const alvo = Math.max(1, Math.min(30, (this.save && this.save.pos) || 1));
      const i = this.nodes.findIndex((n) => n.id === alvo);
      this.at = i >= 0 ? i : 0;
      const n = this.nodes[this.at];
      if (n) { this.x = n.x; this.y = n.y; this.pag = n.act; this.xAct = n.act; }
      this.rota = [];
      this.auto = false;
      this.fade = 0;
      this.entering = 0;
      if (this.festa) { this.pulo = 40; this.festa = false; if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_ok'); }
      const cap = document.getElementById('hora-cap');
      if (cap) cap.textContent = this.resumo();
      this.abas();
      this.ajustar();
      this.musica();
      this.loop();
    };
    if (this.nodes.length) boot();
    else this.load(boot);
    cv.onpointerup = (e) => this.toque(e);
    this._onKey = (e) => this.onKey(e);
    window.addEventListener('keydown', this._onKey);
    this._onResize = () => this.ajustar();
    window.addEventListener('resize', this._onResize);
  },

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this._onKey) window.removeEventListener('keydown', this._onKey);
    if (this._onResize) window.removeEventListener('resize', this._onResize);
  },

  load(done) {
    const src = (p) => (typeof assetUrl === 'function' ? assetUrl(p) : p);
    const ch = new Image();
    this.chibi = ch;
    fetch(src('assets/story/mapa-nos.json')).then((r) => r.json()).then((j) => {
      this.nodes = j.nos || [];
      this.atos = j.atos || [];
      this.cap2 = j.cap2 || null;
      this.W = j.w || 1280;
      this.H = j.h || 720;
      let pend = 1 + this.atos.length;
      const fin = () => { if (--pend === 0 && done) done(); };
      ch.onload = fin; ch.onerror = fin;
      ch.src = src('assets/story/t-chibi.png');
      this.atos.forEach((a) => {
        const im = new Image();
        im.onload = fin; im.onerror = fin;
        im.src = src(a.img);
        this.imgs[a.id] = im;
      });
    }).catch(() => { if (done) done(); });
  },

  /* a tela cabe inteira: o quadro do mapa usa todo o espaço que sobra, sempre 16:9 */
  ajustar() {
    const area = document.getElementById('hora-mapa-area');
    const box = document.getElementById('hora-mapa-box');
    if (!area || !box) return;
    /* clientWidth: medida do layout, sem a escala que a tela do jogo aplica por cima */
    const aw = area.clientWidth, ah = area.clientHeight;
    if (!aw || !ah) return;
    const w = Math.floor(Math.min(aw, ah * 16 / 9));
    box.style.width = w + 'px';
    box.style.height = Math.floor(w * 9 / 16) + 'px';
  },

  /* abas dos atos: ver outro ato não move o T */
  abas() {
    const el = document.getElementById('hora-atos');
    if (!el) return;
    const p = this.save || { feitos: [] };
    el.innerHTML = '';
    this.atos.forEach((a) => {
      const dele = this.nodes.filter((n) => n.act === a.id && n.id !== 30);
      const aberto = dele.some((n) => this.liberado(this.nodes.indexOf(n)));
      const feitos = dele.filter((n) => (p.feitos || []).indexOf(n.id) >= 0).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hora-aba' + (a.id === this.pag ? ' on' : '') + (aberto ? '' : ' trancada');
      b.dataset.ato = a.id;
      b.innerHTML = '<b>ATO ' + ['', 'I', 'II', 'III', 'IV'][a.id] + '</b><small>' + (aberto ? feitos + '/' + dele.length : '🔒') + '</small>';
      b.setAttribute('aria-label', 'Ato ' + a.id + ' · ' + a.nome + (aberto ? ' · ' + feitos + ' de ' + dele.length + ' fases' : ' · trancado'));
      b.addEventListener('click', () => { this.pag = a.id; this.marcarAba(); if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('menu_move'); });
      el.appendChild(b);
    });
  },

  marcarAba() {
    const el = document.getElementById('hora-atos');
    if (!el) return;
    el.querySelectorAll('.hora-aba').forEach((b) => b.classList.toggle('on', Number(b.dataset.ato) === this.pag));
  },

  atoDoT() {
    const n = this.nodes[this.at];
    return n ? n.act : 1;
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

  /* o epílogo fica escondido até abrir */
  visivel(i) {
    const n = this.nodes[i];
    return !!n && (n.id !== 30 || this.liberado(i));
  },

  /* anda até o nó i passando por todos os do meio; o epílogo fica ao lado da fase 1 */
  irPara(i) {
    if (i < 0 || i >= this.nodes.length || !this.liberado(i)) return false;
    if (i === this.at && !this.rota.length) return false;
    const fila = this.nodes.map((n, k) => k).filter((k) => this.nodes[k].id !== 30);
    const epi = this.nodes.findIndex((n) => n.id === 30);
    const um = fila[0];
    this.rota = [];
    let de = this.at;
    if (de === epi) { this.rota.push(um); de = um; if (i === um) return true; }
    const alvo = i === epi ? um : i;
    const a = fila.indexOf(de), b = fila.indexOf(alvo);
    const passo = b > a ? 1 : -1;
    if (a !== b) for (let k = a + passo; passo > 0 ? k <= b : k >= b; k += passo) this.rota.push(fila[k]);
    if (i === epi) this.rota.push(epi);
    /* caminho longo: some num piscar e reaparece perto, andando só as últimas fases */
    this.saltar = false;
    if (this.rota.length > 4) { this.rota = this.rota.slice(-3); this.saltar = true; }
    return this.rota.length > 0;
  },

  onKey(e) {
    if (typeof UI === 'undefined' || UI.screen !== 'hora-mapa' || this.ocupado()) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'd', 'D', 's', 'S'].indexOf(k) >= 0) { e.preventDefault(); this.andar(1); return; }
    if (['ArrowLeft', 'ArrowUp', 'a', 'A', 'w', 'W'].indexOf(k) >= 0) { e.preventDefault(); this.andar(-1); return; }
    /* Enter num botão (VOLTAR, COLECIONÁVEIS...) é do botão, não do mapa */
    const t = e.target;
    const botao = t && t.tagName && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
    if ((k === 'Enter' || k === ' ') && !botao) { e.preventDefault(); this.pag = this.atoDoT(); this.enterNode(); }
  },

  /* próxima/anterior na ordem das fases (o epílogo fica fora dessa fila) */
  andar(d) {
    this.auto = false;
    const fila = this.nodes.map((n, i) => i).filter((i) => this.nodes[i].id !== 30);
    const ref = this.rota.length ? this.rota[this.rota.length - 1] : this.at;
    let pos = fila.indexOf(ref);
    if (pos < 0) pos = 0; /* no epílogo: anda a partir da fase 1 */
    const alvo = fila[pos + d];
    if (alvo == null || !this.irPara(alvo)) {
      if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('tique');
      if (alvo != null && typeof UI !== 'undefined' && UI.toast) UI.toast('Fase ' + this.nodes[alvo].id + ' trancada: termine a fase ' + (this.nodes[alvo].id - 1) + '.');
    }
  },

  /* posição do toque em coordenadas do mapa (1280x720) */
  ponto(e) {
    const r = this.cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (this.W / r.width), y: (e.clientY - r.top) * (this.H / r.height) };
  },

  toque(e) {
    if (this.ocupado() || !this.cv || this.fade > 0) return;
    const { x, y } = this.ponto(e);
    if (this.cap2 && this.cap2.act === this.pag && Math.hypot(this.cap2.x - x, this.cap2.y - y) < 90) { this.clickCap2(); return; }
    /* toque no T: entra na fase em que ele está */
    if (this.xAct === this.pag && !this.rota.length && x > this.x - 50 && x < this.x + 50 && y > this.y - 160 && y < this.y + 16) { this.enterNode(); return; }
    let best = -1, bd = 56 * 56;
    this.nodes.forEach((n, i) => {
      if (n.act !== this.pag || !this.visivel(i)) return;
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    if (best < 0) return;
    if (best === this.at && !this.rota.length) { this.enterNode(); return; }
    if (this.irPara(best)) { this.auto = true; return; }
    if (typeof UI !== 'undefined' && UI.toast) {
      const n = this.nodes[best];
      UI.toast(n.id === 30 ? 'O epílogo abre quando o T tirar a máscara.' : 'Fase ' + n.id + ' trancada: termine a fase ' + (n.id - 1) + '.');
    }
    if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('deny');
  },

  step() {
    this.tick += 1;
    if (this.pulo > 0) this.pulo -= 1;
    if (this.entering > 0) { this.entering -= 1; this.dir = 'door'; if (this.entering === 0) this.abrir(); return; }
    if (this.fade > 0) {
      this.fade -= 1;
      /* no meio do escurecer troca de ato: o T aparece na primeira fase do outro */
      if (this.fade === 12 && this.rota.length) {
        this.saltar = false;
        const alvo = this.nodes[this.rota[0]];
        this.x = alvo.x; this.y = alvo.y;
        this.xAct = alvo.act;
        this.pag = alvo.act;
        this.marcarAba();
      }
      return;
    }
    const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
    if (gp && !this.ocupado()) {
      const d = (gp.axes[0] > 0.5 || gp.axes[1] > 0.5 || (gp.buttons[15] && gp.buttons[15].pressed) || (gp.buttons[13] && gp.buttons[13].pressed)) ? 1
        : ((gp.axes[0] < -0.5 || gp.axes[1] < -0.5 || (gp.buttons[14] && gp.buttons[14].pressed) || (gp.buttons[12] && gp.buttons[12].pressed)) ? -1 : 0);
      if (d && d !== this._padD) this.andar(d);
      this._padD = d;
      const ok = !!(gp.buttons[0] && gp.buttons[0].pressed);
      if (ok && !this._padOk) { this.pag = this.atoDoT(); this.enterNode(); }
      this._padOk = ok;
      const b = !!(gp.buttons[1] && gp.buttons[1].pressed);
      if (b && !this._padB && typeof UI !== 'undefined' && UI.back) UI.back();
      this._padB = b;
    } else if (gp) { this._padOk = true; this._padB = true; }
    if (this.rota.length) {
      const alvo = this.nodes[this.rota[0]];
      if (alvo.act !== this.xAct || this.saltar) { this.fade = 24; return; }
      if (this.pag !== alvo.act) { this.pag = alvo.act; this.marcarAba(); }
      const dx = alvo.x - this.x, dy = alvo.y - this.y;
      const dist = Math.hypot(dx, dy);
      const v = 9;
      if (dist <= v) {
        this.x = alvo.x; this.y = alvo.y;
        this.at = this.rota.shift();
        if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('menu_move');
        this.musica();
        if (!this.rota.length && this.auto) { this.auto = false; this.enterNode(); }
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
    if (this.rota.length || this.entering > 0 || this.fade > 0 || this.ocupado()) return;
    const n = this.nodes[this.at];
    if (!n || !this.liberado(this.at)) return;
    this.entering = 20;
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

  /* texto que cabe na largura: corta com reticências */
  caber(ctx, t, w) {
    if (ctx.measureText(t).width <= w) return t;
    let s = t;
    while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1);
    return s + '…';
  },

  draw() {
    const ctx = this.ctx;
    const cv = this.cv;
    if (!ctx || !cv) return;
    const W = this.W, H = this.H;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    const p = this.save || { feitos: [], coletados: [], estrelas: {} };
    const t = this.tick;
    ctx.clearRect(0, 0, W, H);
    const img = this.imgs[this.pag];
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, W, H);
    else { ctx.fillStyle = '#1c2834'; ctx.fillRect(0, 0, W, H); }
    /* véu leve nas bordas para os marcadores lerem melhor */
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    if (p.final === 'mascara') { ctx.fillStyle = 'rgba(255,200,140,0.08)'; ctx.fillRect(0, 0, W, H); }

    /* trilha entre as fases do ato: cheia até onde abriu, pontilhada depois */
    const doAto = this.nodes.map((n, i) => i).filter((i) => this.nodes[i].act === this.pag && this.nodes[i].id !== 30);
    ctx.save();
    ctx.lineCap = 'round';
    for (let k = 1; k < doAto.length; k++) {
      const a = this.nodes[doAto[k - 1]], b = this.nodes[doAto[k]];
      const aberto = this.liberado(doAto[k]);
      ctx.setLineDash(aberto ? [] : [8, 10]);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = aberto ? 9 : 6;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = aberto ? 'rgba(255,236,190,0.9)' : 'rgba(200,205,220,0.55)';
      ctx.lineWidth = aberto ? 4 : 3;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();

    const lados = typeof HORA_LADOS !== 'undefined' ? HORA_LADOS : [];
    this.nodes.forEach((n, i) => {
      if (n.act !== this.pag || !this.visivel(i)) return;
      const feito = (p.feitos || []).indexOf(n.id) >= 0;
      const livre = this.liberado(i);
      const aqui = i === this.at && !this.rota.length;
      const sx = n.x, sy = n.y;
      /* sombra e disco */
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(sx, sy + 6, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
      if (n.memoria) {
        ctx.fillStyle = 'rgba(226,190,120,0.35)';
        ctx.beginPath(); ctx.ellipse(sx, sy, 40, 18, 0, 0, Math.PI * 2); ctx.fill();
      }
      const pulso = livre && !feito ? 1 + Math.sin(t * 0.1) * 0.12 : 1;
      const cor = feito ? '#f2c94c' : (livre ? '#9ff3ff' : '#6b6e78');
      if (livre) {
        ctx.save();
        ctx.shadowColor = feito ? 'rgba(242,201,76,0.9)' : 'rgba(120,230,255,0.9)';
        ctx.shadowBlur = 18 * pulso;
        ctx.fillStyle = cor;
        ctx.beginPath(); ctx.ellipse(sx, sy, 26 * pulso, 11 * pulso, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = livre ? '#14202c' : '#2a2c33';
      ctx.beginPath(); ctx.ellipse(sx, sy, 21, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = n.chefe ? 4 : 3;
      ctx.strokeStyle = n.chefe ? '#ff3b55' : cor;
      ctx.beginPath(); ctx.ellipse(sx, sy, 24, 10, 0, 0, Math.PI * 2); ctx.stroke();
      /* número da fase (ou cadeado) numa plaquinha acima do disco */
      if (!aqui) {
        const ty = sy - 24;
        ctx.fillStyle = livre ? 'rgba(10,14,22,0.88)' : 'rgba(30,30,36,0.85)';
        ctx.beginPath(); ctx.arc(sx, ty, 15, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = n.chefe ? '#ff3b55' : cor;
        ctx.stroke();
        if (livre) {
          ctx.fillStyle = feito ? '#ffe58a' : '#eafcff';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(n.id === 30 ? '☀' : String(n.id), sx, ty + 1);
        } else {
          ctx.fillStyle = '#b8bac4';
          ctx.fillRect(sx - 6, ty - 2, 12, 9);
          ctx.strokeStyle = '#b8bac4';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(sx, ty - 3, 4.5, Math.PI, 0); ctx.stroke();
        }
        ctx.textBaseline = 'alphabetic';
      }
      if (feito) {
        const est = typeof HoraModo !== 'undefined' ? HoraModo.estrelas(n.id, p) : 1;
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText('★'.repeat(est) + '☆'.repeat(3 - est), sx + 1, sy + 31);
        ctx.fillStyle = '#ffe58a';
        ctx.fillText('★'.repeat(est) + '☆'.repeat(3 - est), sx, sy + 30);
        const falta = lados.some((c) => c.fase === n.id && (p.coletados || []).indexOf(c.id) < 0);
        if (falta) {
          ctx.fillStyle = '#f2d56b';
          ctx.fillRect(sx + 16, sy - 44, 14, 12);
          ctx.fillStyle = '#8a7040';
          ctx.fillRect(sx + 19, sy - 40, 8, 2);
        }
      }
    });

    if (this.cap2 && this.cap2.act === this.pag) {
      const fim = typeof HoraModo !== 'undefined' && HoraModo.completo(p);
      const txt = '🔒 Capítulo 2' + (fim ? ' · 4:44' : ' · em breve');
      ctx.font = 'bold 16px sans-serif';
      const w = ctx.measureText(txt).width + 24;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(this.cap2.x - w / 2, this.cap2.y + 72, w, 28);
      ctx.fillStyle = '#eeeae0';
      ctx.textAlign = 'center';
      ctx.fillText(txt, this.cap2.x, this.cap2.y + 92);
    }

    /* o T: sombra, chibi grande e seta pulando quando está parado */
    if (this.xAct === this.pag) {
      const salto = this.pulo > 0 ? Math.sin((40 - this.pulo) / 40 * Math.PI) * 26 : 0;
      const bob = this.dir === 'idle' ? Math.sin(t * 0.08) * 2 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath(); ctx.ellipse(this.x, this.y + 2, 26 - salto * 0.3, 9, 0, 0, Math.PI * 2); ctx.fill();
      this.blitChibi(ctx, this.x, this.y + 4 - salto + bob);
      const n = this.nodes[this.at];
      if (!this.rota.length && this.entering <= 0 && n && this.liberado(this.at)) {
        const ay = this.y - 172 + Math.sin(t * 0.15) * 6;
        ctx.fillStyle = '#ffe58a';
        ctx.strokeStyle = '#1b1b22';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(this.x - 11, ay); ctx.lineTo(this.x + 11, ay); ctx.lineTo(this.x, ay + 14); ctx.closePath();
        ctx.stroke(); ctx.fill();
      }
    }

    /* faixa com o nome da fase atual */
    const n = this.nodes[this.at];
    if (n && this.entering <= 0) {
      const livre = this.liberado(this.at);
      const est = typeof HoraModo !== 'undefined' ? HoraModo.estrelas(n.id, p) : 0;
      const nomeAto = (this.atos.find((a) => a.id === n.act) || {}).nome || '';
      const ato = 'Ato ' + ['', 'I', 'II', 'III', 'IV'][n.act] + ' · ' + nomeAto;
      const texto = (n.id === 30 ? 'Epílogo' : 'Fase ' + n.id) + ' — ' + n.nome + (livre ? '' : ' · trancada');
      if (this.xAct === this.pag && !this.rota.length) {
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        const tx = this.caber(ctx, texto, W - 60);
        const w = ctx.measureText(tx).width + 34;
        const bx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, this.x));
        const by = Math.max(84, this.y - 200);
        ctx.fillStyle = 'rgba(8,6,12,0.86)';
        ctx.fillRect(bx - w / 2, by - 26, w, 38);
        ctx.fillStyle = n.chefe ? '#ff3b55' : (livre ? '#9ff3ff' : '#6b6e78');
        ctx.fillRect(bx - w / 2, by + 10, w, 3);
        ctx.fillStyle = livre ? '#f4f0e6' : '#9a96a6';
        ctx.fillText(tx, bx, by);
      }
      const entrar = document.getElementById('hora-entrar');
      if (entrar) {
        const rot = this.rota.length ? 'ANDANDO…' : (livre ? '▶ ' + ((p.feitos || []).indexOf(n.id) >= 0 ? 'JOGAR DE NOVO' : 'ENTRAR') + (n.id === 30 ? ' · EPÍLOGO' : ' · FASE ' + n.id) : 'TRANCADA');
        if (entrar._t !== rot) { entrar._t = rot; entrar.textContent = rot; }
        entrar.disabled = !livre || !!this.rota.length;
      }
      const label = document.getElementById('hora-mapa-nome');
      const lt = ato + ' · ' + texto + (est ? ' · ' + '★'.repeat(est) : '');
      if (label && label._t !== lt) { label._t = lt; label.textContent = lt; }
    }

    if (this.fade > 0) {
      const a = this.fade > 12 ? (24 - this.fade) / 12 : this.fade / 12;
      ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (this.entering > 0) {
      ctx.fillStyle = 'rgba(0,0,0,' + ((20 - this.entering) / 20 * 0.85).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  },

  blitChibi(ctx, x, y) {
    const img = this.chibi;
    if (!img || !img.complete || !img.naturalWidth) return;
    const fw = Math.floor(img.naturalWidth / 4);
    const fh = Math.floor(img.naturalHeight / 5);
    const s = 168;
    ctx.drawImage(img, this.frameOf() * fw, this.rowOf() * fh, fw, fh, x - s / 2, y - s + 6, s, s);
  },

  loop() {
    if (typeof UI !== 'undefined' && UI.screen !== 'hora-mapa') { this.stop(); return; }
    if (this.tick % 20 === 0) this.ajustar();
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
      /* o mapa abre sem pilha (menu, fim de luta): VOLTAR leva ao menu */
      if (!(this.stack && this.stack.length)) { if (typeof AudioSys !== 'undefined' && AudioSys.back) AudioSys.back(); return this.toMenu(); }
    }
    return prev();
  };
}
