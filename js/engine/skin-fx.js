/* ============================================================
   DS FIGHTERS — EFEITOS DAS SKINS POR RARIDADE + MOEDAS POR LUTA.
   Guia: docs/SKINS.md. Dados: js/data/skins.js (RARIDADES, fx, falas).

   Niveis (Skins.fxOf(id).tier):
     1 super-comum  folhas de habilidade recoloridas na cor da skin
     2 rara         + brilho colorido nos projeteis e anel no acerto
     3 ultra-rara   + habilidades em DUAS cores, rastro nos projeteis,
                      segundo anel no acerto e aura no chao
     4 mitica       + aura com particulas em orbita, explosao no nocaute
                      e falas extras (so legenda) na entrada e na vitoria
   A recoloracao e feita uma vez por folha+skin num canvas guardado em
   cache (sem ctx.filter: funciona no Safari). Enquanto o canvas nao fica
   pronto, desenha a folha original. Online e modo historia nao usam skin,
   entao nada disso aparece la.
   ============================================================ */
const SkinFx = {
  MAX_SHEETS: 40,
  _sheets: new Map(),
  _queue: [],
  _busy: false,

  /* efeito do lutador (ou do dono do projetil): { tier, c1, c2, id } ou null */
  spec(f) {
    if (!f || f.shadowSelf || f.dark || !f.skin || f.skin === 'original' || typeof Skins === 'undefined') return null;
    if (f._skinFxId !== f.skin) { f._skinFxId = f.skin; f._skinFx = Skins.fxOf(f.skin); }
    return f._skinFx;
  },

  /* roda fn com as folhas de habilidade recoloridas pela skin do dono */
  with(spec, fn) {
    if (typeof Art === 'undefined') return fn();
    const prev = Art.fxSkin;
    Art.fxSkin = spec || null;
    try { return fn(); } finally { Art.fxSkin = prev; }
  },

  _rgb(hex) { const v = parseInt(String(hex).replace('#', ''), 16) || 0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; },
  _hue(hex) { const [r, g, b] = this._rgb(hex); return Skins._hsl(r / 255, g / 255, b / 255)[0]; },
  rgba(hex, a) { const [r, g, b] = this._rgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; },

  /* folha recolorida pronta (canvas) ou null (agenda a recoloracao) */
  tinted(img, key, spec) {
    if (!img || !spec || !(img.naturalWidth || img.width)) return null;
    const k = key + '|' + spec.id;
    const got = this._sheets.get(k);
    if (got) {
      /* 'wait' = ainda montando; 'fail' = falhou: usa a folha original */
      if (got === 'wait' || got === 'fail') return null;
      this._sheets.delete(k); this._sheets.set(k, got);
      return got;
    }
    this._sheets.set(k, 'wait');
    this._queue.push([k, img, spec]);
    this._pump();
    return null;
  },
  _pump() {
    if (this._busy || !this._queue.length) return;
    this._busy = true;
    const run = () => {
      const job = this._queue.shift();
      try { if (job) this._sheets.set(job[0], this._build(job[1], job[2]) || 'fail'); } catch (e) { if (job) this._sheets.set(job[0], 'fail'); }
      /* cache limitado: tira as folhas usadas ha mais tempo */
      while (this._sheets.size > this.MAX_SHEETS) this._sheets.delete(this._sheets.keys().next().value);
      if (this._queue.length) setTimeout(run, 0); else this._busy = false;
    };
    setTimeout(run, 0);
  },
  _build(img, spec) {
    if (typeof document === 'undefined') return null;
    const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, W, H);
    this.recolorPixels(data.data, spec);
    ctx.putImageData(data, 0, 0);
    return cv;
  },
  /* recolore pixels RGBA no lugar (exportado para os testes) */
  recolorPixels(px, spec) {
    const h1 = this._hue(spec.c1), h2 = this._hue(spec.c2 || spec.c1);
    const two = spec.tier >= 3 && spec.c2 && spec.c2 !== spec.c1;
    const cache = new Map();
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 8) continue;
      const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
      let out = cache.get(key);
      if (out === undefined) {
        const [, s, l] = Skins._hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
        if (l > 0.93 || l < 0.04) out = -1; /* nucleo branco e contorno ficam */
        else {
          /* duas cores: as partes escuras na 1a cor, as claras na 2a. A mistura
             e feita na cor pronta (RGB), nao girando o matiz: ouro com azul nao
             passa por rosa nem verde no meio do golpe */
          const ns = Math.max(spec.tier >= 3 ? 0.75 : 0.62, s);
          let [r, g, b] = Skins._rgb(h1, ns, l);
          if (two) {
            const u = Math.max(0, Math.min(1, (l - 0.3) / 0.45)), t = u * u * (3 - 2 * u);
            const [r2, g2, b2] = Skins._rgb(h2, ns, l);
            r += (r2 - r) * t; g += (g2 - g) * t; b += (b2 - b) * t;
          }
          out = (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
        }
        cache.set(key, out);
      }
      if (out < 0) continue;
      px[i] = (out >> 16) & 255; px[i + 1] = (out >> 8) & 255; px[i + 2] = out & 255;
    }
    return px;
  },

  /* ---------- particulas e aneis proprios (desenhados com os raios) ---------- */
  ring(game, x, y, color, r1, life, delay) {
    const L = game._skinRings || (game._skinRings = []);
    if (L.length > 40) L.shift();
    L.push({ x, y, c: color, r1: r1 || 70, life: life || 18, age: -(delay || 0) });
  },
  part(game, x, y, vx, vy, color, life, size) {
    const L = game._skinParts || (game._skinParts = []);
    if (L.length > 180) L.shift();
    L.push({ x, y, vx, vy, c: color, life: life || 24, max: life || 24, s: size || 3 });
  },
  drawLayer(ctx, game) {
    const rings = game._skinRings, parts = game._skinParts;
    if ((!rings || !rings.length) && (!parts || !parts.length)) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (rings) {
      for (const r of rings) {
        r.age++;
        if (r.age < 0) continue;
        const p = r.age / r.life;
        ctx.globalAlpha = Math.max(0, 0.8 * (1 - p));
        ctx.strokeStyle = r.c;
        ctx.lineWidth = Math.max(1, 6 * (1 - p));
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, 8 + r.r1 * p, (8 + r.r1 * p) * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      game._skinRings = rings.filter((r) => r.age < r.life);
    }
    if (parts) {
      for (const q of parts) {
        q.x += q.vx; q.y += q.vy; q.vy -= 0.04; q.life--;
        const a = Math.max(0, q.life / q.max);
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = q.c;
        ctx.fillRect(Math.round(q.x - q.s / 2), Math.round(q.y - q.s / 2), q.s, q.s);
        ctx.globalAlpha = a * 0.25;
        ctx.fillRect(Math.round(q.x - q.s * 1.5), Math.round(q.y - q.s * 1.5), q.s * 3, q.s * 3);
      }
      game._skinParts = parts.filter((q) => q.life > 0);
    }
    ctx.restore();
  },

  /* ---------- particulas tematicas das miticas ----------
     Cada mitica solta o proprio tipo: brasa (fogo/dragao), estrela (cosmico),
     nevoa (espectro, neblina do lobisomem), bit (holograma), areia (farao),
     bolha e gota (sereia/verao), fumaca, nuvem, raio (sol), garra e cometa.
     A luz macia vem de um disco pre-pintado por cor (sem gradiente novo por
     particula), para pesar pouco. */
  _softCache: new Map(),
  _soft(cor) {
    let c = this._softCache.get(cor);
    if (c) return c;
    if (typeof document === 'undefined') return null;
    c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    if (!x || !x.createRadialGradient) return null;
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, this.rgba(cor, 1)); g.addColorStop(0.35, this.rgba(cor, 0.5)); g.addColorStop(1, this.rgba(cor, 0));
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    if (this._softCache.size > 48) this._softCache.delete(this._softCache.keys().next().value);
    this._softCache.set(cor, c);
    return c;
  },
  mit(game, kind, x, y, vx, vy, c, life, s, extra) {
    if (!game || game.reduced) return null;
    const L = game._skinMit || (game._skinMit = []);
    if (L.length > 280) L.splice(0, L.length - 280);
    const q = { kind, x, y, vx: vx || 0, vy: vy || 0, c, life: life || 30, age: 0, s: s || 3, seed: (Math.random() * 100) | 0 };
    if (extra) Object.assign(q, extra);
    L.push(q);
    return q;
  },
  drawMit(ctx, game) {
    const L = game._skinMit;
    if (!L || !L.length) return;
    ctx.save();
    for (const q of L) {
      q.age++;
      const k = q.age / q.life;
      if (k >= 1) continue;
      const a = 1 - k;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      if (q.kind === 'brasa') {
        q.vx += Math.sin((q.age + q.seed) * 0.21) * 0.05; q.vy -= 0.012; q.x += q.vx; q.y += q.vy;
        const cor = k < 0.35 ? (q.c2 || '#fff1a8') : k < 0.72 ? q.c : '#b8260e';
        const soft = this._soft(cor), r = q.s * 3.4;
        if (soft) { ctx.globalAlpha = 0.5 * a; ctx.drawImage(soft, q.x - r, q.y - r, r * 2, r * 2); }
        ctx.globalAlpha = a; ctx.fillStyle = cor;
        ctx.fillRect(Math.round(q.x - q.s / 2), Math.round(q.y - q.s / 2), q.s, q.s);
      } else if (q.kind === 'estrela') {
        q.x += q.vx; q.y += q.vy; q.vx *= 0.96; q.vy *= 0.96;
        const r = Math.max(1, q.s * Math.sin(Math.PI * k));
        const soft = this._soft(q.c);
        if (soft) { ctx.globalAlpha = 0.55; ctx.drawImage(soft, q.x - r * 1.8, q.y - r * 1.8, r * 3.6, r * 3.6); }
        ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(q.x - r), Math.round(q.y), Math.round(r * 2) + 1, 1);
        ctx.fillRect(Math.round(q.x), Math.round(q.y - r), 1, Math.round(r * 2) + 1);
      } else if (q.kind === 'nevoa' || q.kind === 'fumaca' || q.kind === 'nuvem') {
        q.x += q.vx + (q.kind === 'nevoa' ? Math.sin((q.age + q.seed) * 0.05) * 0.2 : 0); q.y += q.vy;
        const r = q.s * (q.kind === 'nuvem' ? 0.6 + k * 0.8 : 1 + k * (q.kind === 'fumaca' ? 1.5 : 0.8));
        const soft = this._soft(q.c);
        if (q.kind === 'fumaca') ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = (q.alpha || (q.kind === 'fumaca' ? 0.28 : 0.4)) * (q.kind === 'nuvem' ? a : Math.sin(Math.PI * k));
        if (soft) ctx.drawImage(soft, q.x - r, q.y - r * 0.75, r * 2, r * 1.5);
      } else if (q.kind === 'bit') {
        q.x += q.vx; q.y += q.vy; q.vx *= 0.94; q.vy *= 0.94;
        ctx.globalAlpha = ((q.age + q.seed) % 4 < 2 ? 1 : 0.35) * a;
        ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s);
      } else if (q.kind === 'areia') {
        q.ang += q.w; q.cy += q.vy;
        const x = q.cx + Math.cos(q.ang) * q.R, y = q.cy + Math.sin(q.ang) * q.R * 0.28;
        ctx.globalAlpha = a * (Math.sin(q.ang) > 0 ? 1 : 0.35) * Math.min(1, q.age / 8);
        ctx.fillStyle = q.c; ctx.fillRect(Math.round(x), Math.round(y), q.s, q.s);
      } else if (q.kind === 'bolha') {
        q.x += q.vx + Math.sin((q.age + q.seed) * 0.12) * 0.35; q.y += q.vy;
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = q.c; ctx.lineWidth = 1;
        if (k > 0.9) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * 1.7, 0, Math.PI * 2); ctx.stroke(); }
        else {
          ctx.globalAlpha = 0.8 * Math.min(1, q.age / 6);
          ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(q.x - q.s * 0.5), Math.round(q.y - q.s * 0.55), 1, 1);
        }
      } else if (q.kind === 'gota') {
        q.vy += 0.2; q.x += q.vx; q.y += q.vy;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a; ctx.fillStyle = q.c;
        ctx.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s + 1);
      } else if (q.kind === 'raio') {
        const ang = q.ang + q.age * 0.012, r0 = 12 + k * 46, r1 = r0 + q.s * (0.4 + k);
        ctx.globalAlpha = 0.85 * a; ctx.strokeStyle = q.c; ctx.lineWidth = 4 * a + 1;
        ctx.beginPath(); ctx.moveTo(q.x + Math.cos(ang) * r0, q.y + Math.sin(ang) * r0); ctx.lineTo(q.x + Math.cos(ang) * r1, q.y + Math.sin(ang) * r1); ctx.stroke();
      } else if (q.kind === 'garra') {
        const rev = Math.min(1, k * 4), sc = q.s || 1;
        for (let n = 0; n < 3; n++) {
          const ox = (n - 1) * 16 * sc;
          const x0 = q.x + ox - 30 * sc * q.dir, y0 = q.y - 44 * sc, x1 = q.x + ox + 30 * sc * q.dir, y1 = q.y + 44 * sc;
          const xe = x0 + (x1 - x0) * rev, ye = y0 + (y1 - y0) * rev;
          ctx.globalAlpha = 0.9 * a;
          ctx.strokeStyle = q.c; ctx.lineWidth = (7 * a + 2) * sc;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, 2 * sc);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
        }
      } else if (q.kind === 'cometa') {
        q.x += q.vx; q.y += q.vy;
        ctx.globalAlpha = a; ctx.strokeStyle = q.c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 7, q.y - q.vy * 7); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(q.x - 1), Math.round(q.y - 1), 3, 3);
      } else if (q.kind === 'faisca') {
        /* faisca de metal: risco curto que cai com gravidade */
        q.vy += 0.16; q.vx *= 0.98; q.x += q.vx; q.y += q.vy;
        ctx.globalAlpha = a; ctx.strokeStyle = k < 0.3 ? '#ffffff' : q.c; ctx.lineWidth = q.s;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 2.2, q.y - q.vy * 2.2); ctx.stroke();
      } else if (q.kind === 'folha') {
        /* folha ou petala caindo e girando */
        q.x += q.vx + Math.sin((q.age + q.seed) * 0.08) * 0.6; q.y += q.vy;
        const giro = Math.abs(Math.cos((q.age + q.seed) * 0.12));
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, a * 1.4); ctx.fillStyle = q.c;
        const fw = Math.max(1, Math.round(q.s * 2 * giro)), fh = Math.max(1, Math.round(q.s));
        ctx.fillRect(Math.round(q.x - fw / 2), Math.round(q.y), fw, fh);
        if (fw > 2) { ctx.globalAlpha *= 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(q.x - fw / 2), Math.round(q.y), 1, 1); }
      } else if (q.kind === 'confete') {
        q.vy = Math.min(1.6, q.vy + 0.06); q.vx *= 0.98; q.x += q.vx + Math.sin((q.age + q.seed) * 0.2) * 0.3; q.y += q.vy;
        const cw = Math.max(1, Math.round(Math.abs(Math.cos((q.age + q.seed) * 0.3)) * q.s * 1.5));
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = q.c;
        ctx.fillRect(Math.round(q.x - cw / 2), Math.round(q.y), cw, q.s);
      } else if (q.kind === 'pena') {
        /* pena caindo devagar, balancando */
        const lado = Math.sin((q.age + q.seed) * 0.06);
        q.x += q.vx + lado * 0.7; q.y += q.vy;
        const soft = this._soft(q.c);
        if (soft) { ctx.globalAlpha = 0.35 * a; ctx.drawImage(soft, q.x - 8, q.y - 8, 16, 16); }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.fillStyle = '#ffffff';
        const inc = lado > 0 ? 1 : -1;
        for (let n = 0; n < 6; n++) ctx.fillRect(Math.round(q.x + n * inc), Math.round(q.y + n - 3), 2, 2);
      } else if (q.kind === 'vento') {
        /* risco de vento curvo passando rapido */
        q.x += q.vx; q.y += q.vy;
        ctx.globalAlpha = 0.75 * Math.sin(Math.PI * k); ctx.strokeStyle = q.c; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(q.x, q.y, q.s, q.ang || 0, (q.ang || 0) + 1.6); ctx.stroke();
      } else if (q.kind === 'olhos') {
        /* par de olhos: abre, pisca uma vez no meio e fecha */
        q.x += q.vx; q.y += q.vy;
        const ab = k < 0.12 ? k / 0.12 : k > 0.82 ? (1 - k) / 0.18 : (Math.abs(k - 0.5) < 0.035 ? 0.12 : 1);
        const sc = q.s || 1, sep = Math.round(4 * sc), w = Math.max(2, Math.round(3 * sc)), h = Math.max(1, Math.round(2 * sc * ab));
        const soft = this._soft(q.c);
        if (soft) { ctx.globalAlpha = 0.45 * ab; ctx.drawImage(soft, q.x - sep - 6 * sc, q.y - 6 * sc, 12 * sc, 12 * sc); ctx.drawImage(soft, q.x + sep - 6 * sc, q.y - 6 * sc, 12 * sc, 12 * sc); }
        ctx.globalAlpha = Math.min(1, ab * 1.2); ctx.fillStyle = q.c;
        ctx.fillRect(Math.round(q.x - sep - w / 2), Math.round(q.y - h / 2), w, h);
        ctx.fillRect(Math.round(q.x + sep - w / 2), Math.round(q.y - h / 2), w, h);
        if (h > 1) { ctx.fillStyle = '#fff4fb'; ctx.fillRect(Math.round(q.x - sep), Math.round(q.y), 1, 1); ctx.fillRect(Math.round(q.x + sep), Math.round(q.y), 1, 1); }
      } else if (q.kind === 'anel') {
        const r = q.s * (0.2 + k);
        ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = q.c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * (q.achata || 0.3), 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
    game._skinMit = L.filter((q) => q.age < q.life);
  },
  /* ---------- raras e ultra raras tambem tem tema ----------
     O tema vem do nome da skin (cavaleiro solta faisca de metal, druida solta
     folha, anjo solta pena...) ou, nas exclusivas, do material da roupa.
     Rara: rastro e estouro do tema, pequenos. Ultra rara: mais particulas,
     aura leve em volta do corpo, nocaute com tema e contorno aceso quando
     solta poder (js/engine/skin-live.js). A mitica continua com tudo isso
     mais forte, chao proprio e nocaute de cena. */
  ESTILO_ID: {
    cavaleiro: 'faisca', samurai: 'petala', viking: 'gelo', robo: 'faisca', astronauta: 'estrelas',
    'cavaleiro-sombrio': 'sombra', ninja: 'vento', 'ninja-gelo': 'gelo', saci: 'vento', mumia: 'areia',
    cauboi: 'poeira', gladiador: 'poeira', cangaceiro: 'poeira', detetive: 'fumaca',
    monge: 'ouro', realeza: 'ouro', anjo: 'pena', vampiro: 'sangue', druida: 'folha',
    zumbi: 'toxico', alienigena: 'toxico', cientista: 'toxico', mago: 'estrelas', heroi: 'estrelas',
    magico: 'confete', palhaco: 'confete', pirata: 'ondas', 'pirata-fantasma': 'nevoa',
    demonio: 'chamas', ciborgue: 'glitch', cyberpunk: 'glitch',
  },
  ESTILO_TEX: {
    metal: 'faisca', couro: 'poeira', listras: 'estrelas', bordado: 'ouro', faixas: 'vento', circuito: 'glitch',
    folhas: 'folha', manchas: 'toxico', brasas: 'chamas', gelo: 'gelo', estrelas: 'estrelas', emblema: 'estrelas',
  },
  estiloFx(id) {
    const sk = (typeof Skins !== 'undefined' && Skins.get) ? Skins.get(id) : null;
    if (!sk) return 'estrelas';
    if (sk.rar === 'mitica') return this.estilo(id);
    return this.ESTILO_ID[sk.id] || this.ESTILO_TEX[sk.tex] || 'estrelas';
  },
  /* uma particula do tema saindo de (x, y) com velocidade (vx, vy) */
  solta(game, estilo, sp, x, y, vx, vy) {
    const R = Math.random;
    switch (estilo) {
      case 'chamas': return this.mit(game, 'brasa', x, y, vx, vy - 0.4, sp.c1, 30 + R() * 16, 2 + (R() < 0.3 ? 1 : 0), { c2: sp.c2 });
      case 'glitch': return this.mit(game, 'bit', x, y, vx, vy, [sp.c1, sp.c2, '#ffffff'][(R() * 3) | 0], 12 + R() * 10, 2 + (R() < 0.3 ? 1 : 0));
      case 'faisca': return this.mit(game, 'faisca', x, y, vx * 1.6, vy * 1.6 - 1.2, R() < 0.5 ? '#ffe9a8' : sp.c1, 16 + R() * 10, 2);
      case 'gelo': return this.mit(game, 'estrela', x, y, vx * 0.5, vy * 0.5 + 0.25, R() < 0.5 ? '#d8f4ff' : sp.c1, 30 + R() * 16, 2 + R() * 2);
      case 'toxico': return this.mit(game, 'bolha', x, y, vx * 0.4, -0.5 - R() * 0.5, R() < 0.5 ? '#a8ff6a' : sp.c1, 34 + R() * 20, 1.5 + R() * 2);
      case 'folha': return this.mit(game, 'folha', x, y, vx * 0.5, 0.4 + R() * 0.4, R() < 0.5 ? sp.c1 : '#7ac84a', 60 + R() * 30, 3);
      case 'petala': return this.mit(game, 'folha', x, y, vx * 0.5, 0.35 + R() * 0.3, R() < 0.6 ? '#ffb8d8' : '#ffe0ee', 60 + R() * 30, 2.5);
      case 'confete': return this.mit(game, 'confete', x, y, vx * 1.2, vy * 1.2 - 1.2, [sp.c1, sp.c2, '#ffe066', '#ffffff', '#66e0ff'][(R() * 5) | 0], 50 + R() * 20, 3);
      case 'pena': return this.mit(game, 'pena', x, y, vx * 0.3, 0.3 + R() * 0.3, sp.c1, 70 + R() * 30, 1);
      case 'vento': return this.mit(game, 'vento', x, y, (vx < 0 ? -1 : 1) * (2 + R() * 2), -0.2, R() < 0.5 ? '#e8fff4' : sp.c1, 18 + R() * 10, 8 + R() * 8, { ang: R() * 6.28 });
      case 'nevoa': return this.mit(game, 'nevoa', x, y, vx * 0.3, -0.3, sp.c1, 46, 9 + R() * 5, { alpha: 0.32 });
      case 'sangue': return R() < 0.6 ? this.mit(game, 'nevoa', x, y, vx * 0.3, -0.25, '#a0102a', 40, 8 + R() * 4, { alpha: 0.3 }) : this.mit(game, 'gota', x, y, vx * 0.6, vy * 0.6 - 0.6, '#c8183a', 28, 2);
      case 'sombra': return this.mit(game, 'fumaca', x, y, vx * 0.3, -0.4, '#170a1e', 50, 9 + R() * 4, { alpha: 0.34 });
      case 'ouro': return this.mit(game, 'estrela', x, y, vx * 0.6, vy * 0.6 - 0.2, R() < 0.5 ? '#fff0b0' : sp.c1, 24 + R() * 12, 2 + R() * 2.5);
      case 'areia': return this.mit(game, 'gota', x, y, vx, vy - 0.5, R() < 0.5 ? '#e8d4a0' : '#c8a868', 26, 2);
      case 'poeira': return this.mit(game, 'fumaca', x, y, vx * 0.4, -0.2 - R() * 0.2, '#b8a07a', 36 + R() * 14, 7 + R() * 4, { alpha: 0.3 });
      case 'fumaca': return this.mit(game, 'fumaca', x, y, vx * 0.3, -0.35, '#7a7480', 50, 8 + R() * 4, { alpha: 0.28 });
      case 'ondas': return this.mit(game, R() < 0.5 ? 'bolha' : 'gota', x, y, vx * 0.5, vy * 0.5 - 0.4, '#c8f4ff', 30, 2 + R() * 1.5);
      default: return this.mit(game, 'estrela', x, y, vx, vy, R() < 0.5 ? sp.c2 : '#ffffff', 24 + R() * 10, 2.5 + R() * 3);
    }
  },
  /* aura leve da ultra rara: poucas particulas do tema (mais quando ataca) */
  auraFx(game, f, sp, estilo, t) {
    const R = Math.random;
    const forte = f.state === 'cast' || f.state === 'rush' || f.state === 'attack';
    if (t % (forte ? 6 : 18)) return;
    let x = f.x + (R() - 0.5) * 60, y = f.y - 20 - R() * 160;
    if (estilo === 'poeira' || estilo === 'sombra' || estilo === 'fumaca') y = f.y - R() * 30;
    else if (estilo === 'folha' || estilo === 'petala' || estilo === 'pena' || estilo === 'confete') { x = f.x + (R() - 0.5) * 120; y = f.y - 150 - R() * 70; }
    this.solta(game, estilo, sp, x, y, (R() - 0.5) * 0.6, -0.3 - R() * 0.4);
  },
  /* estouro do tema no acerto (rara: pequeno; ultra: maior) */
  estouro(game, estilo, sp, x, y, n) {
    const R = Math.random;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + R() * 0.5, v = 1.6 + R() * 2.2; this.solta(game, estilo, sp, x, y, Math.cos(a) * v, Math.sin(a) * v); }
  },
  /* aura da mitica parada: solta as particulas do tema (mais quando ela ataca) */
  aura(game, f, sp, estilo, t) {
    const R = Math.random, x = f.x, y = f.y;
    const forte = f.state === 'cast' || f.state === 'rush' || f.state === 'attack';
    const vez = (n) => t % (forte ? Math.max(1, n >> 1) : n) === 0;
    if (estilo === 'chamas' || estilo === 'escamas') {
      if (vez(estilo === 'chamas' ? 3 : 4)) this.mit(game, 'brasa', x + (R() - 0.5) * 52, y - 20 - R() * 150, (R() - 0.5) * 0.5, -0.8 - R() * 0.9, sp.c1, 40 + R() * 25, 2 + (R() < 0.3 ? 1 : 0), { c2: sp.c2 });
      if (estilo === 'escamas' && vez(36)) this.mit(game, 'fumaca', x + (R() - 0.5) * 30, y - 150 - R() * 30, (R() - 0.5) * 0.3, -0.5, '#3a3036', 70, 10);
    } else if (estilo === 'estrelas') {
      if (vez(6)) this.mit(game, 'estrela', x + (R() - 0.5) * 100, y - 10 - R() * 200, 0, -0.15, R() < 0.5 ? sp.c2 : sp.c1, 34 + R() * 22, 3 + R() * 4);
      if (t % 220 === 0) { const l = R() < 0.5 ? 1 : -1; this.mit(game, 'cometa', x - l * 140, y - 250, l * 4.2, 1.6, sp.c2, 44, 2); }
    } else if (estilo === 'nevoa') {
      if (vez(5)) this.mit(game, 'nevoa', x + (R() - 0.5) * 44, y - R() * 70, (R() - 0.5) * 0.3, -0.35 - R() * 0.3, sp.c1, 70, 10 + R() * 6, { alpha: 0.34 });
    } else if (estilo === 'glitch') {
      if (vez(3)) { const l = R() < 0.5 ? -1 : 1; this.mit(game, 'bit', x + l * (18 + R() * 26), y - 10 - R() * 180, l * 0.2, -0.3 - R() * 0.6, [sp.c1, sp.c2, '#ffffff'][(R() * 3) | 0], 12 + R() * 14, 2 + (R() < 0.3 ? 1 : 0)); }
    } else if (estilo === 'ouro') {
      if (vez(5)) this.mit(game, 'areia', 0, 0, 0, -0.25, R() < 0.6 ? sp.c1 : '#fff0b0', 90, 2, { cx: x, cy: y - 20 - R() * 150, R: 30 + R() * 18, ang: R() * 6.28, w: 0.07 * (R() < 0.5 ? 1 : -1) });
    } else if (estilo === 'ondas') {
      if (vez(8)) this.mit(game, 'bolha', x + (R() - 0.5) * 56, y - 10 - R() * 120, 0, -0.6 - R() * 0.5, '#c8f4ff', 60 + R() * 40, 2 + R() * 2.5);
    } else if (estilo === 'sombra') {
      /* pesadelo: fumaca escura subindo dos pes e olhos que abrem no escuro em volta */
      if (vez(5)) this.mit(game, 'fumaca', x + (R() - 0.5) * 46, y - R() * 40, (R() - 0.5) * 0.3, -0.45 - R() * 0.4, '#170a1e', 70, 12 + R() * 6, { alpha: 0.34 });
      if (vez(46)) this.mit(game, 'olhos', x + (R() < 0.5 ? -1 : 1) * (40 + R() * 50), y - 30 - R() * 170, 0, -0.05, sp.c1, 60 + R() * 30, 1 + (R() < 0.3 ? 0.5 : 0));
    } else if (estilo === 'pelo') {
      if (vez(7)) this.mit(game, 'nevoa', x + (R() - 0.5) * 100, y - R() * 12, (R() - 0.5) * 0.4, -0.04, '#8aa0d0', 90, 16 + R() * 10, { alpha: 0.24 });
      if (vez(24)) this.mit(game, 'estrela', x + (R() - 0.5) * 70, y - 40 - R() * 140, 0, -0.1, '#cfe0ff', 30, 2 + R() * 2);
    }
  },
  /* chao da mitica (atras do lutador): cada tema com o seu desenho */
  chao(ctx, f, sp, estilo, t) {
    const x = f.x, y = f.y - 2;
    const pulse = 0.75 + 0.25 * Math.sin(t * 0.08);
    const glow = (c1, c2, rx, a) => {
      ctx.save();
      ctx.translate(x, y); ctx.scale(1, 0.26);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
      g.addColorStop(0, this.rgba(c1, a)); g.addColorStop(0.6, this.rgba(c2, a * 0.45)); g.addColorStop(1, this.rgba(c2, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    const disco = (dx, dy, r, cor, a) => {
      const g = ctx.createRadialGradient(x + dx, dy, 2, x + dx, dy, r);
      g.addColorStop(0, this.rgba(cor, a)); g.addColorStop(0.5, this.rgba(cor, a * 0.45)); g.addColorStop(1, this.rgba(cor, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx, dy, r, 0, Math.PI * 2); ctx.fill();
    };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (estilo === 'estrelas') {
      glow(sp.c1, sp.c2, 76 * pulse, 0.42);
      ctx.strokeStyle = this.rgba(sp.c2, 0.5); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y, 58, 13, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, 44, 10, 0, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 12; k++) { const a = t * 0.02 + k * Math.PI / 6; ctx.fillStyle = k % 3 ? '#ffffff' : sp.c2; ctx.fillRect(Math.round(x + Math.cos(a) * 51 - 1), Math.round(y + Math.sin(a) * 11.5 - 1), 2, 2); }
    } else if (estilo === 'chamas') {
      glow(sp.c2, sp.c1, (70 + (t % 7)) * pulse, 0.6);
    } else if (estilo === 'escamas') {
      glow(sp.c1, sp.c2, 72 * pulse, 0.5);
      ctx.strokeStyle = this.rgba(sp.c2, 0.75 * pulse); ctx.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 2.5); ctx.lineTo(x + Math.cos(a + 0.2) * 34, y + Math.sin(a + 0.2) * 8); ctx.lineTo(x + Math.cos(a - 0.1) * 56, y + Math.sin(a - 0.1) * 13); ctx.stroke(); }
    } else if (estilo === 'glitch') {
      /* projetor de holograma: aneis na base e um cone de luz subindo */
      ctx.strokeStyle = this.rgba(sp.c1, 0.8); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y, 40, 9, 0, 0, Math.PI * 2); ctx.stroke();
      const p = (t % 30) / 30;
      ctx.strokeStyle = this.rgba(sp.c2, 0.6 * (1 - p)); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, 30 + p * 30, 7 + p * 7, 0, 0, Math.PI * 2); ctx.stroke();
      const g = ctx.createLinearGradient(0, y, 0, y - 230);
      g.addColorStop(0, this.rgba(sp.c1, 0.2)); g.addColorStop(1, this.rgba(sp.c1, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 36, y); ctx.lineTo(x + 36, y); ctx.lineTo(x + 72, y - 230); ctx.lineTo(x - 72, y - 230); ctx.closePath(); ctx.fill();
    } else if (estilo === 'nevoa') {
      ctx.globalCompositeOperation = 'source-over';
      glow(sp.c2, sp.c2, 84, 0.38);
    } else if (estilo === 'ouro') {
      glow(sp.c1, sp.c1, 72 * pulse, 0.45);
      ctx.strokeStyle = this.rgba(sp.c1, 0.7); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y, 56, 12.5, 0, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 16; k++) { const a = -t * 0.01 + k * Math.PI / 8; ctx.fillStyle = k % 2 ? sp.c2 : '#fff0b0'; ctx.fillRect(Math.round(x + Math.cos(a) * 56 - 2), Math.round(y + Math.sin(a) * 12.5 - 1), 4, 2); }
      disco(0, f.y - 168, 46, '#ffd860', 0.36 * pulse); /* disco do sol atras da cabeca */
    } else if (estilo === 'ondas') {
      glow(sp.c1, sp.c2, 66 * pulse, 0.38);
      for (let k = 0; k < 3; k++) { const p = (t * 0.012 + k / 3) % 1; ctx.strokeStyle = this.rgba(sp.c1, 0.6 * (1 - p)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 14 + p * 60, (14 + p * 60) * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); }
    } else if (estilo === 'sombra') {
      /* poca de escuridao no chao, com a borda acesa na cor do medo */
      ctx.globalCompositeOperation = 'source-over';
      glow('#0a0410', '#1a0a22', 86, 0.62);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = this.rgba(sp.c1, 0.32 * pulse); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y, 60, 13, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (estilo === 'pelo') {
      glow('#7a90c8', '#3a4a78', 82, 0.32);
      disco(-(f.dir || 1) * 8, f.y - 176, 42, '#e6eeff', 0.42); /* lua cheia atras da cabeca */
    } else glow(sp.c1, sp.c2, 78 * pulse, 0.5);
    ctx.restore();
  },
  /* acerto de habilidade da mitica: estouro pequeno no tema */
  impacto(game, estilo, sp, x, y) {
    const R = Math.random;
    if (estilo === 'chamas' || estilo === 'escamas') for (let k = 0; k < 12; k++) { const a = R() * Math.PI * 2, v = 1.5 + R() * 3; this.mit(game, 'brasa', x, y, Math.cos(a) * v, Math.sin(a) * v - 1, sp.c1, 30 + R() * 16, 2 + (R() < 0.4 ? 1 : 0), { c2: sp.c2 }); }
    else if (estilo === 'estrelas') for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, v = 2 + R() * 2.5; this.mit(game, 'estrela', x, y, Math.cos(a) * v, Math.sin(a) * v, k % 2 ? sp.c2 : '#ffffff', 28, 3 + R() * 4); }
    else if (estilo === 'nevoa') for (let k = 0; k < 6; k++) this.mit(game, 'nevoa', x + (R() - 0.5) * 30, y + (R() - 0.5) * 30, (R() - 0.5), -0.4, sp.c1, 40, 10, { alpha: 0.4 });
    else if (estilo === 'glitch') for (let k = 0; k < 16; k++) { const a = R() * Math.PI * 2, v = 1 + R() * 4; this.mit(game, 'bit', x, y, Math.cos(a) * v, Math.sin(a) * v, [sp.c1, sp.c2, '#ffffff'][k % 3], 16 + R() * 10, 2 + (k % 2)); }
    else if (estilo === 'ouro') { for (let k = 0; k < 8; k++) this.mit(game, 'raio', x, y, 0, 0, k % 2 ? '#fff0b0' : sp.c1, 24, 30, { ang: (k / 8) * Math.PI * 2 }); }
    else if (estilo === 'ondas') { for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.4, v = 2 + R() * 3; this.mit(game, 'gota', x, y, Math.cos(a) * v, Math.sin(a) * v, '#bff2ff', 30, 2); } }
    else if (estilo === 'pelo') this.mit(game, 'garra', x, y, 0, 0, '#a8c0ff', 22, 0.55, { dir: R() < 0.5 ? 1 : -1 });
    else if (estilo === 'sombra') {
      for (let k = 0; k < 6; k++) this.mit(game, 'fumaca', x + (R() - 0.5) * 24, y + (R() - 0.5) * 24, (R() - 0.5) * 1.6, -0.3 - R() * 0.6, '#140818', 40, 10, { alpha: 0.4 });
      for (let k = 0; k < 2; k++) this.mit(game, 'olhos', x + (R() - 0.5) * 70, y + (R() - 0.5) * 50, 0, 0, sp.c1, 34, 1);
    }
  },
  /* nocaute da mitica: a cena final do tema */
  nocaute(game, estilo, sp, x, y, loser) {
    const R = Math.random, red = game.reduced;
    if (estilo === 'chamas' || estilo === 'escamas') {
      this.ring(game, x, y + 20, sp.c1, 170, 28);
      this.ring(game, x, y + 20, sp.c2, 120, 22, 5);
      if (!red) {
        /* asas de fogo: dois leques subindo */
        for (let k = 0; k < 40; k++) { const l = k % 2 ? 1 : -1, a = -Math.PI / 2 + l * (0.3 + R() * 1.05), v = 3 + R() * 3.8; this.mit(game, 'brasa', x, y + 10, Math.cos(a) * v, Math.sin(a) * v, sp.c1, 42 + R() * 30, 3 + (R() < 0.4 ? 1 : 0), { c2: sp.c2 }); }
        this.mit(game, 'nuvem', x, y, 0, 0, sp.c1, 40, 90, { alpha: 0.6 });
        if (estilo === 'escamas') for (let k = 0; k < 5; k++) this.mit(game, 'fumaca', x + (R() - 0.5) * 60, y - R() * 30, (R() - 0.5), -0.6 - R() * 0.4, '#3a3036', 80, 14);
      }
    } else if (estilo === 'nevoa') {
      this.ring(game, x, y, sp.c1, 200, 40);
      this.ring(game, x, y, sp.c2, 140, 34, 8);
      if (!red) for (let k = 0; k < 22; k++) this.mit(game, 'nevoa', x + (R() - 0.5) * 50, y + (R() - 0.5) * 50, (R() - 0.5) * 1.2, -0.6 - R() * 0.8, sp.c1, 70 + R() * 30, 12 + R() * 8, { alpha: 0.42 });
    } else if (estilo === 'glitch') {
      this.ring(game, x, y, sp.c1, 160, 18);
      this.ring(game, x, y, sp.c2, 110, 14, 4);
      if (!red) for (let k = 0; k < 44; k++) { const a = R() * Math.PI * 2, v = 2 + R() * 6; this.mit(game, 'bit', x + (R() - 0.5) * 40, y + (R() - 0.5) * 80, Math.cos(a) * v, Math.sin(a) * v * 0.6, [sp.c1, sp.c2, '#ffffff'][k % 3], 20 + R() * 22, 3 + (k % 3)); }
    } else if (estilo === 'ouro') {
      this.ring(game, x, y, sp.c1, 150, 28);
      this.ring(game, x, y, sp.c2, 210, 34, 6);
      if (!red) {
        for (let k = 0; k < 16; k++) this.mit(game, 'raio', x, y, 0, 0, k % 2 ? '#fff0b0' : sp.c1, 48, 70 + R() * 40, { ang: (k / 16) * Math.PI * 2 });
        for (let k = 0; k < 22; k++) { const a = R() * Math.PI * 2, v = 1 + R() * 3; this.mit(game, 'brasa', x, y, Math.cos(a) * v, Math.sin(a) * v, sp.c1, 50, 2, { c2: '#fff0b0' }); }
      }
    } else if (estilo === 'ondas') {
      this.ring(game, x, y + 40, sp.c1, 180, 30);
      this.ring(game, x, y + 40, sp.c2, 120, 22, 4);
      if (!red) {
        for (let k = 0; k < 30; k++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.2, v = 3 + R() * 4; this.mit(game, 'gota', x, y + 20, Math.cos(a) * v, Math.sin(a) * v, k % 3 ? '#bff2ff' : sp.c1, 42, 2 + (R() < 0.3 ? 1 : 0)); }
        for (let k = 0; k < 10; k++) this.mit(game, 'bolha', x + (R() - 0.5) * 60, y + (R() - 0.5) * 60, 0, -0.8 - R(), '#c8f4ff', 50 + R() * 30, 2 + R() * 3);
        this.mit(game, 'anel', x, (loser && loser.y || 0) - 2, 0, 0, sp.c1, 40, 120, { achata: 0.22 });
      }
    } else if (estilo === 'sombra') {
      /* a escuridao engole o perdedor e dezenas de olhos abrem em volta */
      this.ring(game, x, y, sp.c1, 170, 30);
      this.ring(game, x, y, sp.c2, 120, 26, 6);
      if (!red) {
        for (let k = 0; k < 14; k++) this.mit(game, 'fumaca', x + (R() - 0.5) * 70, y + (R() - 0.5) * 70, (R() - 0.5) * 1.4, -0.4 - R() * 0.6, '#12061a', 80 + R() * 30, 16 + R() * 10, { alpha: 0.5 });
        for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; this.mit(game, 'olhos', x + Math.cos(a) * (60 + R() * 50), y + Math.sin(a) * (40 + R() * 40), 0, 0, k % 3 ? sp.c1 : '#ffe066', 70 + R() * 30, 1 + R() * 0.6); }
      }
    } else if (estilo === 'pelo') {
      this.ring(game, x, y, '#cfe0ff', 170, 26);
      if (!red) {
        this.mit(game, 'garra', x, y, 0, 0, '#a8c0ff', 34, 1, { dir: R() < 0.5 ? 1 : -1 });
        for (let k = 0; k < 10; k++) this.mit(game, 'nevoa', x + (R() - 0.5) * 80, y + 60, (R() - 0.5), -0.2, '#8aa0d0', 80, 18, { alpha: 0.3 });
      }
    } else {
      /* estrelas (cosmico) e o padrao: supernova */
      this.ring(game, x, y, '#ffffff', 150, 22);
      this.ring(game, x, y, sp.c1, 210, 32, 4);
      if (!red) {
        this.mit(game, 'nuvem', x, y, 0, 0, sp.c2, 70, 110, { alpha: 0.55 });
        this.mit(game, 'nuvem', x, y, 0, 0, sp.c1, 60, 70, { alpha: 0.5 });
        for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, v = 2 + R() * 4; this.mit(game, 'estrela', x, y, Math.cos(a) * v, Math.sin(a) * v, k % 2 ? sp.c2 : '#ffffff', 40 + R() * 20, 4 + R() * 5); }
      }
    }
  },

  /* ---------- moedas por luta ---------- */
  COINS: { win: 60, draw: 30, lose: 20, perfect: 30, combo10: 15, daily: 100, torneio: 400 },
  NO_COINS: ['demo', 'training', 'online'],
  /* segundos de luta: o fim manda seconds; o motor manda fightFrames a 60 fps */
  seconds(game) {
    if (!game) return 0;
    if (game.seconds != null) return Number(game.seconds) || 0;
    return Math.round((game.fightFrames || 0) / 60);
  },
  reward(game) {
    if (!game || this.NO_COINS.includes(game.mode) || game.netRole) return 0;
    const mine = (game.teams && game.teams[0] && game.teams[0].members) || [];
    const dealt = mine.reduce((s, m) => s + ((m.stats && m.stats.dmg) || 0), 0);
    /* desistiu antes de 20s, ou nao encostou no adversario: nao farmar moeda */
    if (game.forfeit && this.seconds(game) < 20) return 0;
    if (dealt <= 0) return 0;
    const t = game.teamWins || [0, 0];
    const winner = t[0] === t[1] ? -1 : t[0] > t[1] ? 0 : 1;
    const C = this.COINS;
    /* as moedas vao pro perfil do jogador 1 (time 0) */
    let n = winner < 0 ? C.draw : winner === 0 ? C.win : C.lose;
    if (winner === 0 && mine.length && mine.every((m) => m.tookDamage === 0 || (m.stats && m.stats.dmgTaken === 0))) n += C.perfect;
    if (mine.some((m) => m.stats && m.stats.maxCombo >= 10)) n += C.combo10;
    return n;
  },
  /* aura e nocaute da mitica, pela textura (cada uma se mexe de um jeito) */
  estilo(id) {
    const sk = (typeof Skins !== 'undefined' && Skins.get) ? Skins.get(id) : null;
    const tex = sk && sk.tex;
    if (tex === 'chamas') return 'chamas';
    if (tex === 'escamas') return 'escamas';
    if (tex === 'mares' || tex === 'verao') return 'ondas';
    if (tex === 'pelagem') return 'pelo';
    if (tex === 'espectro') return 'nevoa';
    if (tex === 'holo') return 'glitch';
    if (tex === 'farao') return 'ouro';
    if (tex === 'magma') return 'escamas';
    if (tex === 'pesadelo') return 'sombra';
    return 'estrelas';
  },
  /* Desenho tematico EM CIMA do golpe (nao um anel em volta do lutador).
     age congela num print; na luta acompanha o projetil. */
  drawTema(ctx, x, y, vx, age, sp, estilo, game) {
    if (!ctx || !sp) return;
    if (game) {
      const dir = vx < 0 ? -1 : 1;
      const soft = this._soft(sp.c1);
      if (soft) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        ctx.drawImage(soft, x - 34, y - 34, 68, 68);
        ctx.restore();
      }
      if (!game.reduced && (age | 0) % 2 === 0) {
        const R = Math.random;
        if (estilo === 'chamas' || estilo === 'escamas') this.mit(game, 'brasa', x - dir * 8, y + (R() - 0.5) * 12, -dir * (0.4 + R() * 0.6), -0.5 - R() * 0.6, sp.c1, 26, 2 + (R() < 0.4 ? 1 : 0), { c2: sp.c2 });
        else if (estilo === 'nevoa') this.mit(game, 'nevoa', x - dir * 10, y, -dir * 0.2, -0.2, sp.c1, 30, 9, { alpha: 0.38 });
        else if (estilo === 'glitch') this.mit(game, 'bit', x - dir * (6 + R() * 14), y + (R() - 0.5) * 18, 0, 0, [sp.c1, sp.c2, '#ffffff'][(R() * 3) | 0], 10, 2 + (R() < 0.3 ? 2 : 0));
        else if (estilo === 'ouro') this.mit(game, 'brasa', x - dir * 8, y + (R() - 0.5) * 10, -dir * 0.3, 0.2, sp.c1, 24, 2, { c2: '#fff0b0' });
        else if (estilo === 'ondas') this.mit(game, R() < 0.5 ? 'bolha' : 'gota', x - dir * 8, y + (R() - 0.5) * 12, -dir * 0.4, -0.4, '#c8f4ff', 26, 2 + R() * 1.5);
        else if (estilo === 'pelo') this.mit(game, 'nevoa', x - dir * 8, y, -dir * 0.2, -0.05, '#8aa0d0', 24, 8, { alpha: 0.3 });
        else if (estilo === 'sombra') this.mit(game, 'fumaca', x - dir * 10, y + (R() - 0.5) * 10, -dir * 0.3, -0.2, '#140818', 30, 9, { alpha: 0.42 });
        else this.mit(game, 'estrela', x - dir * 10, y + (R() - 0.5) * 16, -dir * 0.3, 0, R() < 0.5 ? sp.c2 : '#ffffff', 22, 3 + R() * 3);
      }
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = false;
    const dir = vx < 0 ? -1 : 1;
    const estrela = (px, py, r) => {
      ctx.beginPath();
      ctx.moveTo(px, py - r);
      ctx.lineTo(px + r * 0.35, py - r * 0.35);
      ctx.lineTo(px + r, py);
      ctx.lineTo(px + r * 0.35, py + r * 0.35);
      ctx.lineTo(px, py + r);
      ctx.lineTo(px - r * 0.35, py + r * 0.35);
      ctx.lineTo(px - r, py);
      ctx.lineTo(px - r * 0.35, py - r * 0.35);
      ctx.closePath();
      ctx.fill();
    };
    if (estilo === 'chamas') {
      for (let k = 0; k < 5; k++) {
        const px = x - dir * (16 + k * 13);
        const py = y - 6 - k * 9;
        ctx.fillStyle = k % 2 ? sp.c2 : sp.c1;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - dir * 12, py - 16);
        ctx.lineTo(px - dir * 3, py + 5);
        ctx.fill();
      }
    } else if (estilo === 'escamas') {
      for (let k = 0; k < 5; k++) {
        const px = x - dir * (10 + k * 15);
        const py = y + (k % 2 ? 10 : -10);
        ctx.fillStyle = k % 2 ? sp.c2 : sp.c1;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(px, py - 9); ctx.lineTo(px + 8, py); ctx.lineTo(px, py + 9); ctx.lineTo(px - 8, py);
        ctx.closePath(); ctx.fill();
      }
    } else if (estilo === 'ondas') {
      for (let k = 0; k < 6; k++) {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = k % 2 ? sp.c2 : sp.c1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x - dir * k * 11, y - 4 - k * 7, 4 + k * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (estilo === 'glitch') {
      for (let k = 0; k < 4; k++) {
        const j = ((age + k) % 2) ? 12 : -10;
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = k % 2 ? sp.c2 : sp.c1;
        ctx.fillRect(x - 22 + j, y - 14 + k * 7, 40, 2);
      }
    } else if (estilo === 'ouro') {
      for (let k = 0; k < 8; k++) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = k % 3 ? sp.c1 : '#e8d2a0';
        ctx.fillRect(x - dir * (6 + k * 7), y + 4 + (k * 7) % 20, 3, 3);
      }
    } else if (estilo === 'nevoa') {
      for (let k = 0; k < 4; k++) {
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = sp.c1;
        ctx.beginPath();
        ctx.ellipse(x - dir * k * 14, y - k * 5, 18, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (estilo === 'pelo') {
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = sp.c1;
      ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(x - 8 + k * 9, y - 16);
        ctx.lineTo(x + dir * 22 + k * 7, y + 18);
        ctx.stroke();
      }
    } else {
      for (let k = 0; k < 6; k++) {
        const a = age * 0.4 + (k / 6) * Math.PI * 2;
        ctx.fillStyle = k % 2 ? sp.c2 : '#ffffff';
        ctx.globalAlpha = 0.95;
        estrela(x + Math.cos(a) * (14 + k * 5), y + Math.sin(a) * 16, 6);
      }
    }
    ctx.restore();
  },
  /* Golpe de praia: respingo, onda, areia e bolhas. Poucas marcas, para nao pesar. */
  drawPraia(ctx, x, y, vx, age, sp) {
    if (!ctx || !sp) return;
    ctx.save();
    /* translucido, sem soma de luz: o golpe nao pode virar borrao branco */
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = false;
    const dir = vx < 0 ? -1 : 1;
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = '#7ec8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x - dir * 10, y + 6, 18, 6, 0, 0, Math.PI, true);
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = k % 2 ? sp.c2 : '#b9e4f4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x - dir * (8 + k * 9), y - 4 - k * 4, 2 + (k % 2), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#d7c49a';
    for (let k = 0; k < 2; k++) ctx.fillRect(x - dir * (6 + k * 8), y + 8 + (k % 2) * 3, 2, 2);
    ctx.restore();
  },
};

/* ---------- ganchos no motor ---------- */
(() => {
  if (typeof Game === 'undefined' || typeof Skins === 'undefined') return;
  const G = Game.prototype;
  const wrapDraw = (Cls) => {
    if (typeof Cls === 'undefined' || !Cls.prototype.draw) return;
    const o = Cls.prototype.draw;
    Cls.prototype.draw = function (ctx, game) {
      const sp = SkinFx.spec(this.owner);
      if (!sp) return o.apply(this, arguments);
      /* rara+: brilho na cor da skin em volta do projetil */
      const praiaProj = typeof Skins !== 'undefined' && this.owner && Skins.get(this.owner.skin).praia;
      if (sp.tier >= 2 && this.type === 'proj' && game && !game.reduced && ctx.createRadialGradient) {
        const r = (praiaProj ? 22 : (sp.tier >= 3 ? 42 : 40)) * (this.scale || 1);
        ctx.save();
        ctx.globalCompositeOperation = praiaProj ? 'source-over' : 'lighter';
        const g = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, r);
        g.addColorStop(0, SkinFx.rgba(sp.c1, praiaProj ? 0.22 : (sp.tier >= 3 ? 0.5 : 0.46)));
        g.addColorStop(1, SkinFx.rgba(sp.c1, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        /* rara e ultra: rastro com o tema da skin (faisca, folha, pena, bit...) */
        if (sp.tier < 4 && !(typeof Skins !== 'undefined' && Skins.get(this.owner.skin).praia) && ((this.age | 0) % (sp.tier >= 3 ? 1 : 2)) === 0) {
          const dir = (this.vx || 0) < 0 ? -1 : 1;
          SkinFx.solta(game, SkinFx.estiloFx(this.owner.skin), sp, this.x - dir * 10, this.y + (Math.random() - 0.5) * 14, -dir * 0.6, (Math.random() - 0.5) * 0.6);
          if (sp.tier >= 3) SkinFx.solta(game, SkinFx.estiloFx(this.owner.skin), sp, this.x - dir * 16, this.y + (Math.random() - 0.5) * 18, -dir * 0.4, (Math.random() - 0.5) * 0.8);
        }
      }
      if (sp.tier >= 4 && this.type === 'proj') {
        SkinFx.drawTema(ctx, this.x, this.y, this.vx || 4, this.age || 0, sp, SkinFx.estilo(this.owner && this.owner.skin), game);
      }
      if (this.type === 'proj' && this.owner && !(game && game.reduced) && typeof Skins !== 'undefined' && Skins.get(this.owner.skin).praia) {
        SkinFx.drawPraia(ctx, this.x, this.y, this.vx || 4, this.age || 0, sp);
      }
      return SkinFx.with(sp, () => o.apply(this, arguments));
    };
  };
  if (typeof Projectile !== 'undefined') wrapDraw(Projectile);
  if (typeof Strike !== 'undefined') wrapDraw(Strike);
  if (typeof Zone !== 'undefined') wrapDraw(Zone);

  /* raios: cada raio com a skin do dono; e a camada de aneis/particulas */
  const oBeams = G.drawBeams;
  if (oBeams) {
    G.drawBeams = function (ctx) {
      const all = this.beams || [];
      const plain = all.filter((b) => !SkinFx.spec(b.owner));
      if (plain.length === all.length) oBeams.call(this, ctx);
      else {
        this.beams = plain;
        try { oBeams.call(this, ctx); } finally { this.beams = all; }
        for (const b of all) {
          const sp = SkinFx.spec(b.owner);
          if (!sp) continue;
          this.beams = [b];
          try { SkinFx.with(sp, () => oBeams.call(this, ctx)); } finally { this.beams = all; }
        }
      }
      if (!this.reduced) { SkinFx.drawLayer(ctx, this); SkinFx.drawMit(ctx, this); }
    };
  }

  /* acerto de habilidade: explosoes recoloridas, faiscas na cor da skin e aneis */
  const oImpact = G.spawnAbilityImpact;
  if (oImpact) {
    G.spawnAbilityImpact = function (owner, p, x, y) {
      const sp = SkinFx.spec(owner);
      if (!sp) return oImpact.apply(this, arguments);
      const prevOwner = this._fxOwnerSpec;
      this._skinSpark = sp;
      this._fxOwnerSpec = sp;
      let r;
      try { r = oImpact.apply(this, arguments); } finally { this._skinSpark = null; this._fxOwnerSpec = prevOwner; }
      if (sp.tier >= 2) SkinFx.ring(this, x, y, sp.c1, 60, 16);
      if (sp.tier >= 3) SkinFx.ring(this, x, y, sp.c2, 90, 20, 4);
      /* rara e ultra: estouro com o tema da skin (a praia tem o dela) */
      const praiaSk = owner && typeof Skins !== 'undefined' && Skins.get(owner.skin).praia;
      if (sp.tier < 4 && !this.reduced && !praiaSk) SkinFx.estouro(this, SkinFx.estiloFx(owner && owner.skin), sp, x, y, sp.tier >= 3 ? 12 : 8);
      if (sp.tier >= 4) {
        SkinFx.ring(this, x, y, sp.c2 || sp.c1, 120, 24, 8);
        SkinFx.ring(this, x, y, sp.c1, 150, 30, 12);
        if (!this.reduced) SkinFx.impacto(this, SkinFx.estilo(owner && owner.skin), sp, x, y);
      }
      if (owner && typeof Skins !== 'undefined' && Skins.get(owner.skin).praia && !this.reduced) {
        for (let k = 0; k < 6; k++) {
          const a = -1.2 + k * 0.45;
          SkinFx.part(this, x, y, Math.cos(a) * 1.4, -2.1, k % 2 ? '#dff6ff' : sp.c1, 16, 3);
        }
      }
      return r;
    };
  }
  /* explosoes e flashes criados enquanto o lutador solta um poder (ou no
     acerto dele) ficam marcados com a skin (bu.sfx / fx.sfx) */
  for (const name of ['spawnBurst', 'spawnImgFx']) {
    const o = G[name];
    if (!o) continue;
    G[name] = function () {
      const r = o.apply(this, arguments);
      const sp = this._fxOwnerSpec;
      const L = name === 'spawnBurst' ? this.bursts : this.imgFx;
      if (sp && L && L.length) L[L.length - 1].sfx = sp;
      return r;
    };
  }
  if (typeof Fighter !== 'undefined' && Fighter.prototype.fire) {
    const oFire = Fighter.prototype.fire;
    Fighter.prototype.fire = function () {
      const sp = SkinFx.spec(this);
      const g = this.game;
      if (!sp || !g) return oFire.apply(this, arguments);
      const prev = g._fxOwnerSpec;
      g._fxOwnerSpec = sp;
      try { return oFire.apply(this, arguments); } finally { g._fxOwnerSpec = prev; }
    };
  }
  const oSpark = G.spark;
  if (oSpark) {
    G.spark = function (x, y, color, opts) {
      const sp = this._skinSpark;
      if (sp) { this._skinSparkN = (this._skinSparkN || 0) + 1; color = this._skinSparkN % 2 ? sp.c1 : sp.c2; }
      return oSpark.call(this, x, y, color, opts);
    };
  }

  /* lutador: aura do proprio poder recolorida; ultra+ aura no chao; mitica orbita */
  if (typeof Fighter !== 'undefined') {
    const FP = Fighter.prototype;
    const oBack = FP.drawBack;
    if (oBack) {
      FP.drawBack = function (ctx) {
        const sp = SkinFx.spec(this);
        if (sp && sp.tier >= 4 && this.alive !== false && ctx.createRadialGradient && !(this.game && this.game.reduced)) {
          /* mitica: chao com o desenho do tema (circulo de estrelas, projetor, lua...) */
          SkinFx.chao(ctx, this, sp, SkinFx.estilo(this.skin), (this.game && this.game.time) || 0);
        } else if (sp && sp.tier >= 3 && this.alive !== false && ctx.createRadialGradient) {
          const t = (this.game && this.game.time) || 0;
          const pulse = 0.75 + 0.25 * Math.sin(t * 0.08);
          const rx = (sp.tier >= 4 ? 78 : 62) * pulse;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(this.x, this.y - 2);
          ctx.scale(1, 0.28);
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
          g.addColorStop(0, SkinFx.rgba(sp.c1, 0.5));
          g.addColorStop(0.6, SkinFx.rgba(sp.c2, 0.22));
          g.addColorStop(1, SkinFx.rgba(sp.c2, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        return SkinFx.with(sp, () => oBack.apply(this, arguments));
      };
    }
    const oDraw = FP.draw;
    FP.draw = function (ctx) {
      const sp = SkinFx.spec(this);
      if (!sp) return oDraw.apply(this, arguments);
      /* a roupa viva da mitica (skin-live.js) sabe qual lutador esta desenhando */
      const live = typeof SkinLive !== 'undefined' ? SkinLive : null;
      const antes = live ? live.cur : null;
      if (live) live.cur = this;
      let r;
      try { r = SkinFx.with(sp, () => oDraw.apply(this, arguments)); } finally { if (live) live.cur = antes; }
      const game = this.game;
      if (sp.tier >= 4 && this.alive !== false && game && !game.reduced && !game._reflecting) {
        /* mitica: particulas do tema saindo do corpo (uma vez por quadro) */
        const t = game.time || 0;
        if (this._mitT !== t) { this._mitT = t; SkinFx.aura(game, this, sp, SkinFx.estilo(this.skin), t); }
      } else if (sp.tier === 3 && this.alive !== false && game && !game.reduced && !game._reflecting && !Skins.get(this.skin).praia) {
        /* ultra rara: aura leve com o tema da skin */
        const t = game.time || 0;
        if (this._mitT !== t) { this._mitT = t; SkinFx.auraFx(game, this, sp, SkinFx.estiloFx(this.skin), t); }
      }
      if (sp && typeof Skins !== 'undefined' && Skins.get(this.skin).praia && this.alive !== false && !(game && game.reduced) && ctx.createRadialGradient) {
        const t = (game && game.time) || 0;
        const a = 0.06 + 0.02 * Math.sin(t * 0.05);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createRadialGradient(this.x, this.y - 150, 2, this.x, this.y - 130, 48);
        g.addColorStop(0, 'rgba(255,214,110,' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,214,110,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(this.x, this.y - 136, 64, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return r;
    };
  }

  /* ---------- miticas: falas extras e explosao no nocaute ---------- */
  const fala = (sk, kind, i) => {
    const F = Skins.falas(sk);
    const L = F && F[kind];
    return L && L.length ? L[(i || 0) % L.length] : null;
  };
  let giro = 0;
  const oOpening = G.openingLines;
  if (oOpening) {
    G.openingLines = function () {
      const r = oOpening.apply(this, arguments);
      if (this.mode === 'demo' || typeof this.depoisDaFala !== 'function' || typeof this.fighters !== 'function') return r;
      for (const f of this.fighters() || []) {
        const txt = f && SkinFx.spec(f) && fala(f.skin, 'intro', giro++);
        if (txt) this.depoisDaFala(f, { text: txt }, 520);
      }
      return r;
    };
  }
  const oKO = G.onKO;
  if (oKO) {
    G.onKO = function (loser) {
      const antes = this.roundState;
      const r = oKO.apply(this, arguments);
      if (!loser || antes !== 'fight' || this.mode === 'demo') return r;
      const wt = 1 - loser.team;
      const w = typeof this.activeOf === 'function' ? this.activeOf(wt) : null;
      const sp = SkinFx.spec(w);
      if (sp && sp.tier >= 4) {
        SkinFx.nocaute(this, SkinFx.estilo(w.skin), sp, loser.x, loser.y - 80, loser);
        const need = (this.cfg && this.cfg.roundsToWin) || 2;
        const txt = (this.teamWins && this.teamWins[wt] >= need) ? fala(w.skin, 'win', giro++) : null;
        if (txt && typeof this.depoisDaFala === 'function') this.depoisDaFala(w, { text: txt }, 420);
      } else if (sp && sp.tier === 3 && !Skins.get(w.skin).praia) {
        SkinFx.ring(this, loser.x, loser.y - 80, sp.c1, 150, 24);
        SkinFx.ring(this, loser.x, loser.y - 80, sp.c2, 110, 20, 5);
        if (!this.reduced) SkinFx.estouro(this, SkinFx.estiloFx(w.skin), sp, loser.x, loser.y - 80, 22);
      } else if (w && SkinFx.spec(w) && Skins.get(w.skin).praia) {
        const need = (this.cfg && this.cfg.roundsToWin) || 2;
        const txt = (this.teamWins && this.teamWins[wt] >= need) ? fala(w.skin, 'win', giro++) : null;
        if (txt && typeof this.depoisDaFala === 'function') this.depoisDaFala(w, { text: txt }, 420);
      }
      return r;
    };
  }

  /* ---------- moedas ---------- */
  const oFinish = G.finishMatch;
  if (oFinish) {
    G.finishMatch = function () {
      const was = this.matchOver;
      const r = oFinish.apply(this, arguments);
      if (was || typeof Profile === 'undefined' || !Profile.addCoins) return r;
      let n = SkinFx.reward(this);
      const won = this.teamWins && this.teamWins[0] > this.teamWins[1];
      if (n > 0 && won && Profile.claimDailyWin) n += Profile.claimDailyWin();
      if (n > 0) {
        const total = Profile.addCoins(n);
        this.coinsEarned = n;
        if (typeof UI !== 'undefined' && UI.toast) UI.toast('🪙 +' + n + ' moedas · total ' + total, 3200);
      }
      return r;
    };
  }
  if (typeof Profile !== 'undefined' && Profile.grantTournamentClear) {
    const oClear = Profile.grantTournamentClear;
    Profile.grantTournamentClear = function () {
      const r = oClear.apply(this, arguments);
      /* uma vez por torneio (a luta extra contra a sombra passa aqui de novo) */
      const flow = typeof UI !== 'undefined' && UI.flow;
      if (flow && flow._coinsTorneio) return r;
      if (flow) flow._coinsTorneio = true;
      if (this.addCoins) {
        this.addCoins(SkinFx.COINS.torneio);
        if (typeof UI !== 'undefined' && UI.toast) setTimeout(() => UI.toast('🏆 Campeão do torneio: +' + SkinFx.COINS.torneio + ' moedas!', 3600), 900);
      }
      return r;
    };
  }
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { SkinFx };
