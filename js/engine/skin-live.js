/* ============================================================
   DS FIGHTERS — TEXTURA VIVA DAS MITICAS.
   A roupa da mitica ja vem pintada na folha (Skins._tex, js/data/skins.js).
   Aqui ela se mexe na luta, sem nada colado fora do corpo:
     - camada animada SO nos pixels de roupa da mascara do lutador (fogo
       subindo, estrelas piscando, luz da agua, brilho do ouro...). No
       holograma e no espectro a camada fica na roupa, e o rosto continua limpo;
     - brilho que segue o contorno do corpo, atras do sprite (pulsa, e
       acende mais quando o lutador solta um poder);
     - extras por tema: separacao RGB e falha de imagem no holograma,
       rastro de vultos no espectro quando ele se mexe.
   SpriteGen.blit chama antes() e depois() ja com a transformacao do quadro
   (posicao, escala e espelho), entao tudo cai em cima do desenho certo.
   Desligado na qualidade baixa, no modo performance e com movimento reduzido.
   ============================================================ */
const SkinLive = {
  MAX_CELLS: 48,
  _cells: new Map(),
  _tiles: {},
  cur: null,
  /* tema animado de cada textura de mitica */
  TEMA: {
    galaxia: 'estrelas', chamas: 'fogo', espectro: 'nevoa', holo: 'holo', farao: 'ouro',
    escamas: 'brasa', mares: 'agua', pelagem: 'lua', verao: 'sol', magma: 'magma', pesadelo: 'sombra',
  },
  CORPO: {},

  _game() { return typeof DSGame !== 'undefined' ? DSGame : null; },
  /* skin -> { tema, c1, c2, corpo } ou null */
  of(skinId) {
    if (typeof Skins === 'undefined' || typeof document === 'undefined') return null;
    const g = this._game();
    if (g && (g.reduced || g.qFxOn === false || g._reflecting)) return null;
    const sk = Skins.get(skinId);
    /* folha real de praia ja vem desenhada: a mascara do sprite original nao serve */
    if (sk && sk.folha) return null;
    /* ultra rara (menos a praia): so o contorno aceso quando solta poder */
    if (sk && sk.rar === 'ultra-rara' && !sk.praia && sk.fx && sk.fx.length) {
      if (!sk._viva) sk._viva = { tema: null, soPoder: true, c1: sk.fx[0], c2: sk.fx[1] || sk.fx[0] };
      return sk._viva;
    }
    if (!sk || sk.rar !== 'mitica' || !this.TEMA[sk.tex]) return null;
    if (!sk._viva) {
      const fx = sk.fx || ['#ffffff'];
      sk._viva = { tema: this.TEMA[sk.tex], c1: fx[0], c2: fx[1] || fx[0], corpo: !!this.CORPO[sk.tex], cab: !!(Skins.MITICA_EXTRA && Skins.MITICA_EXTRA[sk.tex] && Skins.MITICA_EXTRA[sk.tex].cab) };
    }
    return sk._viva;
  },
  _t() {
    const g = this._game();
    return g && typeof g.time === 'number' ? g.time : (typeof performance !== 'undefined' ? performance.now() / 16.67 : 0);
  },
  _canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  },
  _rgb(hex) { const v = parseInt(String(hex).replace('#', ''), 16) || 0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; },

  /* mascara do quadro: roupa (pecas, sem as linhas escuras) e cabelo */
  cell(id, row, col, fw, fh) {
    const key = id + '|' + row + '|' + col;
    const got = this._cells.get(key);
    if (got !== undefined) { this._cells.delete(key); this._cells.set(key, got); return got; }
    const M = typeof SpriteGen !== 'undefined' && SpriteGen._mascaras ? SpriteGen._mascaras[id] : null;
    let out = null;
    if (M && M.m && M.w >= (col + 1) * fw && M.h >= (row + 1) * fh) {
      const roupa = this._canvas(fw, fh), cab = this._canvas(fw, fh), linha = this._canvas(fw, fh);
      const r = roupa.getContext('2d'), c = cab.getContext('2d'), li = linha.getContext('2d');
      const dr = r.createImageData(fw, fh), dc = c.createImageData(fw, fh), dl = li.createImageData(fw, fh);
      let nr = 0, nc = 0, nl = 0;
      for (let y = 0; y < fh; y++) {
        const base = (row * fh + y) * M.w + col * fw;
        for (let x = 0; x < fw; x++) {
          const v = M.m[base + x], j = (y * fw + x) * 4;
          if (v >= 16 && !(v & 8)) { dr.data[j] = dr.data[j + 1] = dr.data[j + 2] = dr.data[j + 3] = 255; nr++; }
          else if (v >= 16) { dl.data[j] = dl.data[j + 1] = dl.data[j + 2] = dl.data[j + 3] = 255; nl++; }
          else if (v === 1) { dc.data[j] = dc.data[j + 1] = dc.data[j + 2] = dc.data[j + 3] = 255; nc++; }
        }
      }
      r.putImageData(dr, 0, 0);
      c.putImageData(dc, 0, 0);
      li.putImageData(dl, 0, 0);
      out = { roupa: nr ? roupa : null, cab: nc ? cab : null, linha: nl ? linha : null };
    } else if (M === undefined) return null; /* mascara chegando: tenta no proximo quadro */
    this._cells.set(key, out);
    while (this._cells.size > this.MAX_CELLS) this._cells.delete(this._cells.keys().next().value);
    return out;
  },

  /* ---------- ladrilhos procedurais (sem PNG) ---------- */
  _seamless(W, H, fn) {
    /* ruido que emenda nas bordas: mistura das 4 copias deslocadas */
    return (x, y) => (fn(x, y) * (W - x) * (H - y) + fn(x - W, y) * x * (H - y) + fn(x, y - H) * (W - x) * y + fn(x - W, y - H) * x * y) / (W * H);
  },
  tile(nome) {
    if (this._tiles[nome]) return this._tiles[nome];
    const S = typeof Skins !== 'undefined' ? Skins : null;
    const fbm = S ? (x, y) => S._fbm(x, y) : () => 0.5;
    let W = 96, H = 96;
    if (nome === 'fogo') { W = 64; H = 128; }
    if (nome === 'estrelasA' || nome === 'estrelasB') { W = 128; H = 128; }
    if (nome === 'nevoa') { W = 96; H = 160; }
    const cv = this._canvas(W, H), cx = cv.getContext('2d'), d = cx.createImageData(W, H), px = d.data;
    const put = (x, y, r, g, b, a) => { const j = (y * W + x) * 4; px[j] = r; px[j + 1] = g; px[j + 2] = b; px[j + 3] = a; };
    if (nome === 'fogo') {
      /* linguas de fogo esticadas na vertical: nucleo amarelo-branco, borda laranja */
      const n = this._seamless(W, H, (x, y) => fbm(x * 0.11 + 3, y * 0.032 + 9));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const v = n(x, y), a = Math.max(0, Math.min(1, (v - 0.47) / 0.14));
        if (a <= 0) continue;
        const k = Math.max(0, Math.min(1, (v - 0.52) / 0.12));
        put(x, y, 255, Math.round(120 + 125 * k), Math.round(30 + 170 * k * k), Math.round(255 * a));
      }
    } else if (nome === 'estrelasA' || nome === 'estrelasB') {
      /* campo de estrelas: pontos, alguns em cruz, brancos/lilas/rosa */
      let s = nome === 'estrelasA' ? 7 : 91;
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      for (let k = 0; k < 46; k++) {
        const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H), big = rnd() < 0.22;
        const cor = rnd() < 0.6 ? [255, 255, 255] : rnd() < 0.5 ? [214, 196, 255] : [255, 180, 236];
        put(x, y, cor[0], cor[1], cor[2], 255);
        if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put((x + dx + W) % W, (y + dy + H) % H, cor[0], cor[1], cor[2], 150);
      }
    } else if (nome === 'nevoa') {
      /* fios de nevoa subindo */
      const n = this._seamless(W, H, (x, y) => fbm(x * 0.06 + 11, y * 0.018 + 2));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const v = n(x, y), a = Math.max(0, Math.min(1, (v - 0.5) / 0.16));
        if (a > 0) put(x, y, 236, 228, 255, Math.round(200 * a));
      }
    } else if (nome === 'agua') {
      /* rede de luz da caustica */
      const n = this._seamless(W, H, (x, y) => fbm(x * 0.07 + 5, y * 0.07 + 13));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = 1 - Math.abs(n(x, y) * 2 - 1), a = Math.max(0, Math.min(1, (c - 0.84) / 0.13));
        if (a > 0) put(x, y, 206, 255, 246, Math.round(255 * a));
      }
    } else if (nome === 'faisca') {
      /* pontinhos de brilho esparsos (brasa, sol, lua) */
      let s = 41;
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      for (let k = 0; k < 22; k++) {
        const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H);
        put(x, y, 255, 255, 255, 255);
        if (rnd() < 0.35) { put((x + 1) % W, y, 255, 255, 255, 120); put(x, (y + 1) % H, 255, 255, 255, 120); }
      }
    }
    cx.putImageData(d, 0, 0);
    this._tiles[nome] = cv;
    return cv;
  },
  _pat(ctx, nome) {
    const t = this.tile(nome);
    if (!t._pat || t._patCtx !== ctx) { t._pat = ctx.createPattern(t, 'repeat'); t._patCtx = ctx; }
    return t._pat;
  },
  /* preenche o canvas de trabalho com um ladrilho deslocado (ox, oy) */
  _fill(o, nome, ox, oy, alpha, tint) {
    const pat = this._pat(o, nome);
    o.save();
    o.globalAlpha = alpha;
    o.translate(ox, oy);
    o.fillStyle = pat;
    o.fillRect(-ox, -oy, o.canvas.width, o.canvas.height);
    o.restore();
    if (tint) {
      o.save();
      o.globalCompositeOperation = 'source-atop';
      o.globalAlpha = tint[1];
      o.fillStyle = tint[0];
      o.fillRect(0, 0, o.canvas.width, o.canvas.height);
      o.restore();
    }
  },
  _work(fw, fh, n) {
    const k = '_w' + n;
    if (!this[k] || this[k].width !== fw || this[k].height !== fh) this[k] = this._canvas(fw, fh);
    const c = this[k], x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.clearRect(0, 0, fw, fh);
    return x;
  },
  /* silhueta do quadro numa cor so */
  _silhueta(img, row, col, fw, fh, cor, n) {
    const o = this._work(fw, fh, n || 's');
    o.drawImage(img, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
    o.globalCompositeOperation = 'source-in';
    o.fillStyle = cor;
    o.fillRect(0, 0, fw, fh);
    o.globalCompositeOperation = 'source-over';
    return o.canvas;
  },
  _forca() {
    const f = this.cur;
    if (!f) return 1;
    if (f.state === 'cast' || f.state === 'rush' || (f.cast && !f.cast.fired)) return 1.8;
    if (f.state === 'attack') return 1.3;
    return 1;
  },

  /* ---------- atras do sprite: brilho do contorno e extras ---------- */
  antes(ctx, id, v, row, col, fw, fh, dw, dh, img, cxW, dir) {
    if (!ctx || ctx.globalAlpha < 0.6) return;
    const t = this._t();
    const k = this._forca();
    if (v.soPoder && k <= 1) return;
    const x0 = Math.round(-dw / 2);
    /* rastro do espectro: vultos dos ultimos quadros quando ele se mexe */
    const f = this.cur;
    if (f && (v.tema === 'nevoa' || v.tema === 'sombra')) {
      const escuro = v.tema === 'sombra';
      const h = f._vivaHist || (f._vivaHist = []);
      if (!h.length || h[h.length - 1].t !== t) h.push({ t, x: cxW, row, col, dir });
      if (h.length > 9) h.shift();
      for (let n = h.length - 3; n >= 0; n -= 3) {
        const p = h[n];
        const dx = (p.x - cxW) * dir;
        if (Math.abs(dx) < 6) continue;
        const sil = this._silhueta(img, p.row, p.col, fw, fh, escuro ? '#14081c' : v.c1, 'r');
        ctx.save();
        ctx.globalCompositeOperation = escuro ? 'source-over' : 'lighter';
        ctx.globalAlpha = (escuro ? 0.2 : 0.12) + 0.05 * (n / h.length);
        if (p.dir !== dir) { ctx.translate(dx, 0); ctx.scale(-1, 1); ctx.drawImage(sil, x0, 0, dw, dh); }
        else ctx.drawImage(sil, x0 + dx, 0, dw, dh);
        ctx.restore();
      }
    }
    /* brilho no contorno: anel de dentro somado (lighter), anel de fora por cima */
    const pulso = 0.78 + 0.22 * Math.sin(t * 0.09);
    const sil = this._silhueta(img, row, col, fw, fh, v.c1, 's');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.5, 0.2 * pulso * k);
    for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [2, -2], [-2, -2]]) ctx.drawImage(sil, x0 + ox, oy, dw, dh);
    const sil2 = this._silhueta(img, row, col, fw, fh, v.c2, 'r');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(0.3, 0.085 * pulso * k);
    for (const [ox, oy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) ctx.drawImage(sil2, x0 + ox, oy, dw, dh);
    /* holograma: copias magenta e ciano deslocadas (separacao RGB) */
    if (v.tema === 'holo') {
      const jit = (t % 47) < 3 ? 4 : 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34;
      ctx.drawImage(this._silhueta(img, row, col, fw, fh, '#ff2ad0', 'r'), x0 - jit, 0, dw, dh);
      ctx.drawImage(this._silhueta(img, row, col, fw, fh, '#2af0ff', 's'), x0 + jit, 0, dw, dh);
    }
    ctx.restore();
  },

  /* ---------- por cima do sprite: a roupa viva ---------- */
  depois(ctx, id, v, row, col, fw, fh, dw, dh, img, cxW, dir) {
    if (!ctx || ctx.globalAlpha < 0.6 || v.soPoder) return;
    const t = this._t();
    const x0 = Math.round(-dw / 2);
    const cel = v.corpo ? null : this.cell(id, row, col, fw, fh);
    if (!v.corpo && !cel) return;
    const desenha = (masc, camada, modo, alpha) => {
      if (!masc) return;
      const o = this._work(fw, fh, 'o');
      o.drawImage(masc, 0, 0);
      o.globalCompositeOperation = 'source-in';
      camada(o);
      o.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.globalCompositeOperation = modo;
      ctx.globalAlpha = alpha;
      ctx.drawImage(o.canvas, x0, 0, dw, dh);
      ctx.restore();
    };
    /* no corpo todo (holo/espectro) a mascara e a propria silhueta */
    const roupa = v.corpo ? this._silhueta(img, row, col, fw, fh, '#ffffff', 'm') : cel.roupa;
    const cab = cel && cel.cab;
    const mundo = Math.round(cxW * dir); /* deslocamento preso ao mundo (janela) */
    const T = v.tema;
    if (T === 'estrelas') {
      /* ceu que fica parado no mundo enquanto o corpo passa; estrelas piscam */
      const a = 0.5 + 0.5 * Math.sin(t * 0.07);
      desenha(roupa, (o) => {
        this._fill(o, 'estrelasA', -mundo * 0.6 + t * 0.15, t * 0.05, 0.35 + 0.65 * a);
        this._fill(o, 'estrelasB', -mundo * 0.4 - t * 0.1, -t * 0.04, 1 - 0.65 * a);
      }, 'lighter', 0.95);
      /* nuvem de nebulosa passando */
      desenha(roupa, (o) => {
        const gx = ((t * 0.6) % (fw + 160)) - 80;
        const g = o.createRadialGradient(gx, fh * 0.45, 4, gx, fh * 0.45, 90);
        g.addColorStop(0, this._rgba(v.c2, 0.55)); g.addColorStop(1, this._rgba(v.c2, 0));
        o.fillStyle = g; o.fillRect(0, 0, fw, fh);
      }, 'lighter', 0.6);
    } else if (T === 'fogo') {
      /* fogo subindo pela roupa em duas camadas e tremendo no cabelo */
      const camada = (o) => {
        this._fill(o, 'fogo', Math.sin(t * 0.05) * 3, -t * 1.9, 1);
        this._fill(o, 'fogo', 17 + Math.sin(t * 0.08) * 2, -t * 1.25 + 40, 0.55);
      };
      desenha(roupa, camada, 'lighter', 0.62 + 0.1 * Math.sin(t * 0.3));
      desenha(cab, camada, 'lighter', 0.8);
    } else if (T === 'nevoa') {
      desenha(roupa, (o) => {
        this._fill(o, 'nevoa', Math.sin(t * 0.03) * 8, -t * 0.55, 1);
        this._fill(o, 'nevoa', 40 + Math.sin(t * 0.02 + 1) * 6, -t * 0.32 + 70, 0.6);
      }, 'lighter', 0.42);
    } else if (T === 'holo') {
      /* faixa de varredura descendo + linhas que correm */
      desenha(roupa, (o) => {
        const per = 110, y = ((t % per) / per) * (fh + 60) - 30;
        const g = o.createLinearGradient(0, y - 16, 0, y + 16);
        g.addColorStop(0, 'rgba(160,255,255,0)'); g.addColorStop(0.5, 'rgba(220,255,255,0.95)'); g.addColorStop(1, 'rgba(160,255,255,0)');
        o.fillStyle = g; o.fillRect(0, y - 16, fw, 32);
        o.fillStyle = 'rgba(140,240,255,0.35)';
        for (let yy = (Math.floor(t * 0.7) % 6); yy < fh; yy += 6) o.fillRect(0, yy, fw, 1);
      }, 'lighter', (t % 97) < 4 ? 0.25 : 0.7);
      /* falha de imagem: de vez em quando, fatias do corpo pulam de lado */
      const ciclo = t % 150;
      if (ciclo < 7) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        for (let k = 0; k < 3; k++) {
          const ys = Math.floor(((k * 67 + Math.floor(t / 2) * 29) % 200) + 30), hs = 5 + ((k * 13 + t) % 9);
          const off = ((k + Math.floor(t)) % 2 ? 1 : -1) * (5 + k * 2);
          ctx.drawImage(img, col * fw, row * fh + ys, fw, hs, x0 + off, ys * (dh / fh), dw, hs * (dh / fh));
        }
        ctx.restore();
      }
    } else if (T === 'ouro') {
      /* brilho de ouro varrendo a roupa e o cabelo (nemes) na diagonal */
      const camada = (o) => {
        const per = 140, p = ((t % per) / per) * (fw + 200) - 100;
        const g = o.createLinearGradient(p - 26, 0, p + 26, 40);
        g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(0.5, 'rgba(255,250,215,1)'); g.addColorStop(1, 'rgba(255,240,170,0)');
        o.fillStyle = g; o.fillRect(0, 0, fw, fh);
        this._fill(o, 'faisca', 0, 0, 0.5 + 0.5 * Math.sin(t * 0.2));
      };
      desenha(roupa, camada, 'lighter', 0.5);
      desenha(cab, camada, 'lighter', 0.5);
    } else if (T === 'brasa') {
      /* calor subindo e brasas acendendo entre as escamas */
      desenha(roupa, (o) => {
        const y = fh - ((t * 1.2) % (fh + 80));
        const g = o.createLinearGradient(0, y - 40, 0, y + 40);
        g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(0.5, 'rgba(255,150,50,0.75)'); g.addColorStop(1, 'rgba(255,120,30,0)');
        o.fillStyle = g; o.fillRect(0, 0, fw, fh);
        this._fill(o, 'faisca', Math.floor(t / 9) * 23, Math.floor(t / 9) * 37, 0.9, ['#ffb040', 0.6]);
      }, 'lighter', 0.45);
    } else if (T === 'agua') {
      /* luz da agua correndo em duas direcoes */
      desenha(roupa, (o) => {
        this._fill(o, 'agua', -mundo * 0.3 + t * 0.35, t * 0.22, 1);
        this._fill(o, 'agua', -mundo * 0.3 - t * 0.27 + 31, -t * 0.18 + 17, 0.7);
      }, 'lighter', 0.42);
    } else if (T === 'lua') {
      /* luar passando pelo pelo e fios prateados brilhando */
      desenha(roupa, (o) => {
        const per = 220, p = ((t % per) / per) * (fw + 160) - 80;
        const g = o.createLinearGradient(p - 40, 0, p + 40, 0);
        g.addColorStop(0, 'rgba(200,215,255,0)'); g.addColorStop(0.5, 'rgba(215,228,255,0.7)'); g.addColorStop(1, 'rgba(200,215,255,0)');
        o.fillStyle = g; o.fillRect(0, 0, fw, fh);
      }, 'lighter', 0.32);
      desenha(cab, (o) => { o.fillStyle = 'rgba(220,232,255,0.5)'; o.fillRect(0, 0, fw, fh); }, 'lighter', 0.18 + 0.1 * Math.sin(t * 0.05));
    } else if (T === 'magma') {
      /* veios de magma pulsando (as costuras e dobras) e calor subindo pela roupa */
      const pul = 0.5 + 0.5 * Math.sin(t * 0.06) * Math.sin(t * 0.021 + 1.3);
      const forte = this._forca();
      desenha(cel.linha, (o) => { o.fillStyle = this._rgba(v.c2, 1); o.fillRect(0, 0, fw, fh); }, 'lighter', Math.min(0.9, (0.18 + 0.32 * pul) * forte));
      desenha(roupa, (o) => {
        const y = fh - ((t * 0.9) % (fh + 80));
        const g = o.createLinearGradient(0, y - 36, 0, y + 36);
        g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(0.5, this._rgba(v.c1, 0.55)); g.addColorStop(1, 'rgba(255,90,20,0)');
        o.fillStyle = g; o.fillRect(0, 0, fw, fh);
      }, 'lighter', 0.35);
    } else if (T === 'sombra') {
      /* pesadelo: a escuridao da roupa se mexe (fumaca escura correndo por dentro) */
      desenha(roupa, (o) => {
        this._fill(o, 'nevoa', Math.sin(t * 0.025) * 6, -t * 0.4, 1, ['#0c0412', 0.92]);
      }, 'source-over', 0.38);
      desenha(cab, (o) => { o.fillStyle = this._rgba(v.c1, 1); o.fillRect(0, 0, fw, fh); }, 'lighter', 0.08 + 0.06 * Math.sin(t * 0.05));
    } else if (T === 'sol') {
      /* verao: reflexo de sol piscando na estampa */
      desenha(roupa, (o) => this._fill(o, 'faisca', Math.floor(t / 12) * 19, Math.floor(t / 12) * 31, 1, ['#fff2b0', 0.5]), 'lighter', 0.55);
    }
  },
  _rgba(hex, a) { const [r, g, b] = this._rgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; },
};

if (typeof module !== 'undefined' && module.exports) module.exports = { SkinLive };
