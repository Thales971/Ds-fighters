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
    let dh = h2 - h1;
    if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
    const cache = new Map();
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 8) continue;
      const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
      let out = cache.get(key);
      if (out === undefined) {
        const [, s, l] = Skins._hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
        if (l > 0.93 || l < 0.04) out = -1; /* nucleo branco e contorno ficam */
        else {
          /* duas cores: as partes escuras na 1a cor, as claras na 2a */
          const t = two ? Math.max(0, Math.min(1, (l - 0.3) / 0.45)) : 0;
          const nh = (((h1 + dh * t) % 360) + 360) % 360;
          const ns = Math.max(spec.tier >= 3 ? 0.75 : 0.62, s);
          const [r, g, b] = Skins._rgb(nh, ns, l);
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
    return 'estrelas';
  },
  /* Desenho tematico EM CIMA do golpe (nao um anel em volta do lutador).
     age congela num print; na luta acompanha o projetil. */
  drawTema(ctx, x, y, vx, age, sp, estilo) {
    if (!ctx || !sp) return;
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
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = false;
    const dir = vx < 0 ? -1 : 1;
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#9ad8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x - dir * 10, y + 6, 22, 8, 0, 0, Math.PI, true);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = k % 2 ? sp.c2 : '#dff4ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x - dir * (8 + k * 10), y - 6 - k * 5, 3 + (k % 2), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#e2c48a';
    for (let k = 0; k < 3; k++) ctx.fillRect(x - dir * (6 + k * 9), y + 8 + (k % 2) * 4, 2, 2);
    ctx.fillStyle = sp.c1;
    for (let k = 0; k < 3; k++) ctx.fillRect(x + dir * 6, y - 10 - k * 4, 2, 3);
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
      if (sp.tier >= 2 && this.type === 'proj' && game && !game.reduced && ctx.createRadialGradient) {
        const r = 34 * (this.scale || 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, r);
        g.addColorStop(0, SkinFx.rgba(sp.c1, 0.55));
        g.addColorStop(1, SkinFx.rgba(sp.c1, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        /* ultra+: rastro de particulas nas duas cores */
        if (sp.tier >= 3 && ((this.age | 0) % 2 === 0)) {
          SkinFx.part(game, this.x - (this.vx || 0) * 1.5, this.y + (Math.random() - 0.5) * 14, -(this.vx || 0) * 0.08, (Math.random() - 0.5) * 0.8, (this.age | 0) % 4 ? sp.c1 : sp.c2, 18, sp.tier >= 4 ? 4 : 3);
        }
        /* rastro desenhado no proprio golpe, para a rara nao ser so um halo */
        if (sp.tier >= 2 && sp.tier < 4) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const n = sp.tier >= 3 ? 6 : 3;
          for (let k = 1; k <= n; k++) {
            ctx.globalAlpha = 0.75 - k * 0.08;
            ctx.fillStyle = sp.tier >= 3 && k % 2 ? sp.c2 : sp.c1;
            const s = sp.tier >= 3 ? 5 : 3;
            ctx.fillRect(this.x - (this.vx || 4) * 0.7 * k - s / 2, this.y - s / 2 + (k % 2 ? 4 : -4), s, s);
          }
          ctx.restore();
        }
      }
      if (sp.tier >= 4 && this.type === 'proj') {
        SkinFx.drawTema(ctx, this.x, this.y, this.vx || 4, this.age || 0, sp, SkinFx.estilo(this.owner && this.owner.skin));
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
      if (!this.reduced) SkinFx.drawLayer(ctx, this);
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
      if (sp.tier >= 3) {
        SkinFx.ring(this, x, y, sp.c2, 90, 20, 4);
        /* ultra: faiscas nas duas cores, acima do anel único da rara */
        if (!this.reduced) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; SkinFx.part(this, x, y, Math.cos(a) * 2.4, Math.sin(a) * 2.4 - 0.5, k % 2 ? sp.c1 : sp.c2, 20, 3); }
      }
      if (sp.tier >= 4) {
        SkinFx.ring(this, x, y, '#ffffff', 120, 24, 8);
        SkinFx.ring(this, x, y, sp.c1, 150, 30, 12);
        if (!this.reduced) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; SkinFx.part(this, x, y, Math.cos(a) * 3.6, Math.sin(a) * 3.6 - 1.2, k % 2 ? sp.c1 : sp.c2, 30, 4); }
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
        if (sp && sp.tier >= 3 && this.alive !== false && ctx.createRadialGradient) {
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
      const r = SkinFx.with(sp, () => oDraw.apply(this, arguments));
      const game = this.game;
      if (sp.tier >= 4 && this.alive !== false && !(game && game.reduced)) {
        const t = (game && game.time) || 0;
        const estilo = SkinFx.estilo(this.skin);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (estilo === 'glitch') {
          const j = (t % 10) < 5 ? 8 : -6;
          ctx.globalAlpha = 0.7;
          ctx.fillStyle = sp.c1;
          ctx.fillRect(this.x - 36, this.y - 130 + ((t * 4) % 50), 72, 3);
          ctx.fillStyle = sp.c2;
          ctx.fillRect(this.x - 30 + j, this.y - 86, 60, 2);
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 0.45;
          ctx.fillRect(this.x - 22 - j, this.y - 60, 18, 2);
        } else if (estilo === 'chamas') {
          for (let k = 0; k < 6; k++) {
            const y = this.y - 16 - ((t * 1.6 + k * 22) % 120);
            const x = this.x + Math.sin(t * 0.09 + k) * 26;
            ctx.globalAlpha = 0.8;
            ctx.fillStyle = k % 2 ? sp.c2 : sp.c1;
            ctx.fillRect(Math.round(x - 2), Math.round(y), 4, 6);
          }
        } else if (estilo === 'nevoa') {
          for (let k = 0; k < 5; k++) {
            const a = t * 0.02 + k;
            ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.05 + k);
            ctx.fillStyle = sp.c1;
            ctx.fillRect(Math.round(this.x + Math.cos(a) * 30 - 8), Math.round(this.y - 70 + Math.sin(a) * 24), 16, 10);
          }
        } else if (estilo === 'ondas') {
          for (let k = 0; k < 5; k++) {
            const y = this.y - 10 - ((t * 0.8 + k * 28) % 100);
            ctx.globalAlpha = 0.65;
            ctx.fillStyle = k % 2 ? sp.c2 : sp.c1;
            ctx.beginPath();
            ctx.arc(this.x + Math.sin(t * 0.05 + k) * 18, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          const raio = estilo === 'escamas' ? 34 : estilo === 'pelo' ? 28 : 46;
          const n = estilo === 'estrelas' ? 8 : 6;
          for (let k = 0; k < n; k++) {
            const a = t * (estilo === 'ouro' ? 0.03 : 0.05) + (k / n) * Math.PI * 2;
            const x = this.x + Math.cos(a) * raio;
            const y = this.y - (estilo === 'escamas' ? 40 : 90) + Math.sin(a) * (estilo === 'estrelas' ? 36 : 22);
            const c = k % 2 ? sp.c1 : sp.c2;
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = c;
            if (estilo === 'estrelas') {
              ctx.beginPath();
              ctx.moveTo(x, y - 5); ctx.lineTo(x + 2, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 2, y); ctx.fill();
            } else if (estilo === 'nevoa') {
              /* névoa: bolhas macias, nada de quadrado */
              ctx.globalAlpha = 0.32;
              ctx.beginPath();
              ctx.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 0.55;
              ctx.beginPath();
              ctx.arc(x, y, 2.5, 0, Math.PI * 2);
              ctx.fill();
            } else if (estilo === 'ouro') {
              /* brilho de areia dourada: cruzinha */
              ctx.fillRect(Math.round(x - 4), Math.round(y), 9, 1);
              ctx.fillRect(Math.round(x), Math.round(y - 4), 1, 9);
            } else if (estilo === 'pelo') {
              /* marcas de garra */
              ctx.globalAlpha = 0.75;
              for (let g = 0; g < 3; g++) ctx.fillRect(Math.round(x - 4 + g * 3), Math.round(y - 3 + g), 1, 6);
            } else if (estilo === 'glitch') {
              ctx.globalAlpha = 0.7;
              ctx.fillRect(Math.round(x - 6), Math.round(y), 12, 2);
            } else {
              /* escamas: brasa em losango */
              ctx.beginPath();
              ctx.moveTo(x, y - 3); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 3, y); ctx.fill();
            }
          }
        }
        ctx.restore();
        if (game && (t % 6) === 0) SkinFx.part(game, this.x + (Math.random() - 0.5) * 60, this.y - 10, 0, estilo === 'ondas' || estilo === 'chamas' ? -1.3 : -0.7, Math.random() < 0.5 ? sp.c1 : sp.c2, 40, 3);
      }
      if (sp && typeof Skins !== 'undefined' && Skins.get(this.skin).praia && this.alive !== false && !(game && game.reduced) && ctx.createRadialGradient) {
        const t = (game && game.time) || 0;
        const a = 0.1 + 0.04 * Math.sin(t * 0.05);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(this.x, this.y - 150, 2, this.x, this.y - 130, 64);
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
        const estilo = SkinFx.estilo(w.skin);
        const x = loser.x, y = loser.y - 80;
        if (estilo === 'chamas') {
          SkinFx.ring(this, x, y + 20, sp.c1, 150, 26);
          if (!this.reduced) for (let k = 0; k < 24; k++) SkinFx.part(this, x + (k - 12) * 6, y + 30, (k - 12) * 0.3, -2.2 - (k % 4) * 0.4, k % 2 ? sp.c2 : sp.c1, 40, 5);
        } else if (estilo === 'ondas') {
          SkinFx.ring(this, x, y + 40, sp.c1, 180, 30);
          SkinFx.ring(this, x, y + 40, sp.c2, 120, 22, 4);
          if (!this.reduced) for (let k = 0; k < 16; k++) SkinFx.part(this, x, y + 20, Math.cos(k) * 2, -1.2 - Math.random(), sp.c1, 36, 4);
        } else if (estilo === 'glitch') {
          if (!this.reduced) for (let k = 0; k < 8; k++) SkinFx.part(this, x - 40, y - 40 + k * 12, (k % 2 ? 6 : -6), 0, k % 2 ? sp.c1 : sp.c2, 18, 8);
        } else if (estilo === 'nevoa') {
          SkinFx.ring(this, x, y, sp.c1, 200, 40);
          if (!this.reduced) for (let k = 0; k < 18; k++) SkinFx.part(this, x, y, (Math.random() - 0.5) * 1.2, -0.4 - Math.random() * 0.4, sp.c2, 50, 6);
        } else if (estilo === 'pelo') {
          if (!this.reduced) for (let k = 0; k < 10; k++) SkinFx.part(this, x - 20, y, 4 + k * 0.2, (k - 5) * 0.8, sp.c1, 16, 3);
        } else if (estilo === 'ouro') {
          SkinFx.ring(this, x, y, sp.c1, 140, 28);
          SkinFx.ring(this, x, y, sp.c2, 200, 34, 6);
        } else if (estilo === 'escamas') {
          SkinFx.ring(this, x, loser.y - 20, sp.c1, 190, 24);
          if (!this.reduced) for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI; SkinFx.part(this, x, loser.y - 20, Math.cos(a) * 4, -Math.sin(a) * 2, k % 2 ? sp.c2 : sp.c1, 28, 4); }
        } else {
          SkinFx.ring(this, x, y, '#ffffff', 120, 22);
          SkinFx.ring(this, x, y, sp.c1, 180, 30, 4);
          if (!this.reduced) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; SkinFx.part(this, x, y, Math.cos(a) * 4.2, Math.sin(a) * 4.2, k % 2 ? sp.c2 : '#ffffff', 36, 3); }
        }
        const need = (this.cfg && this.cfg.roundsToWin) || 2;
        const txt = (this.teamWins && this.teamWins[wt] >= need) ? fala(w.skin, 'win', giro++) : null;
        if (txt && typeof this.depoisDaFala === 'function') this.depoisDaFala(w, { text: txt }, 420);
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
