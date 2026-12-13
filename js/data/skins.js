/* ============================================================
   DS FIGHTERS — Skins (cores alternativas) de TODOS os lutadores.

   Cada skin é uma troca de paleta feita na hora, sobre a própria folha
   de sprites do lutador (sem PNG novo): as roupas, cabelos coloridos e
   efeitos mudam de cor, e os tons de PELE ficam como estão. A folha
   recolorida é gerada uma vez por lutador+skin e guardada em cache
   (SpriteGen.skinSheet), então a luta não paga o custo a cada quadro e
   funciona também onde ctx.filter não existe (Safari/iPhone).

   A skin vale para os modos de luta escolhidos na seleção (Versus,
   Torneio, Survival, Treino...). O modo história e o online usam sempre
   o visual original, para as cenas continuarem iguais.
   ============================================================ */

const SKINS = [
  { id: 'original', name: 'Original' },
  /* cor oposta da roupa; roupa cinza/preta/branca ganha um tom da cor oposta */
  { id: 'rival', name: 'Rival', hue: 180, sat: 1.05, light: 1, tint: { dh: 180, s: 0.38 } },
  /* um quarto de volta, mais saturada e um pouco mais clara */
  { id: 'neon', name: 'Neon', hue: 95, sat: 1.35, light: 1.06, tint: { dh: 95, s: 0.5 } },
  /* noite: roupa escura e fria, pouco saturada */
  { id: 'sombria', name: 'Sombria', hue: 0, sat: 0.35, light: 0.62, tint: { h: 235, s: 0.22 } },
  /* ouro: tudo que não é pele puxa para o dourado */
  { id: 'dourada', name: 'Dourada', gold: true },
];

const Skins = {
  list: SKINS,
  ids() { return SKINS.map((s) => s.id); },
  get(id) { return SKINS.find((s) => s.id === id) || SKINS[0]; },
  valid(id) { return typeof id === 'string' && SKINS.some((s) => s.id === id); },
  /* skin seguinte/anterior na lista (setas da seleção) */
  step(id, dir) {
    const i = Math.max(0, SKINS.findIndex((s) => s.id === id));
    return SKINS[(i + (dir < 0 ? SKINS.length - 1 : 1)) % SKINS.length].id;
  },
  /* espelho (mesmo lutador dos dois lados): o lado 2 troca para outra skin */
  mirror(id) { return id === 'original' ? 'rival' : 'original'; },

  /* matiz (0..360) da cor de destaque do lutador: a referência do tint */
  accentHue(def) {
    const hex = def && def.colors && def.colors.accent;
    if (!hex || !/^#?[0-9a-f]{6}$/i.test(hex.replace('#', '').padEnd(6, '0'))) return 0;
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    return Skins._hsl(r, g, b)[0];
  },

  _hsl(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn;
    const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    let h;
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  },
  _rgb(h, s, l) {
    if (s <= 0) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      t = ((t % 1) + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const hh = h / 360;
    return [f(hh + 1 / 3), f(hh), f(hh - 1 / 3)];
  },
  /* tom de pele (claro a escuro, sombra rosada incluída): faixa clássica de
     pele em YCbCr, que pega pele clara e escura e deixa de fora roupa
     vermelha/laranja muito saturada */
  isSkinTone(r, g, b) {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    return y > 38 && cb >= 74 && cb <= 127 && cr >= 134 && cr <= 181 && r > b;
  },

  /* TOM DE PELE DO PROPRIO LUTADOR: a arte de alguns lutadores tem pele bem
     laranja/saturada, fora da faixa padrao. Mede a cabeca no 1o quadro (idle)
     e devolve o matiz dominante de pele (ou null). W = largura da folha. */
  faceHue(px, W) {
    const FW = 320, FH = 260;
    if (!W || px.length < FW * 4) return null;
    let top = -1;
    for (let y = 0; y < FH && top < 0; y++) {
      for (let x = 0; x < FW; x++) if (px[(y * W + x) * 4 + 3] > 40) { top = y; break; }
    }
    if (top < 0) return null;
    const bins = new Array(10).fill(0);
    let n = 0;
    for (let y = top + 6; y < Math.min(FH, top + 46); y++) {
      for (let x = 0; x < FW; x++) {
        const i = (y * W + x) * 4;
        if (px[i + 3] < 40) continue;
        const [h, s, l] = Skins._hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
        if (h >= 6 && h < 46 && s > 0.3 && l > 0.3 && l < 0.85) { bins[Math.floor((h - 6) / 4)]++; n++; }
      }
    }
    if (n < 40) return null;
    const k = bins.indexOf(Math.max.apply(null, bins));
    return 6 + k * 4 + 2;
  },

  /* Recolore os pixels RGBA (Uint8ClampedArray) no lugar. def = lutador,
     W = largura da folha (para medir o tom de pele no 1o quadro). */
  recolor(px, skinId, def, W) {
    const sk = Skins.get(skinId);
    if (!sk || sk.id === 'original') return px;
    const ah = Skins.accentHue(def);
    const fh = W ? Skins.faceHue(px, W) : null;
    const cache = new Map(); /* folha indexada: poucas cores, cache por cor */
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 8) continue;
      const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
      let out = cache.get(key);
      if (out === undefined) {
        out = Skins._mapColor(px[i], px[i + 1], px[i + 2], sk, ah, fh);
        cache.set(key, out);
      }
      if (out < 0) continue;
      px[i] = (out >> 16) & 255; px[i + 1] = (out >> 8) & 255; px[i + 2] = out & 255;
    }
    return px;
  },
  /* -1 = mantém a cor; senão 0xRRGGBB */
  _mapColor(r8, g8, b8, sk, ah, fh) {
    if (Skins.isSkinTone(r8, g8, b8)) return -1;
    const [h, s, l] = Skins._hsl(r8 / 255, g8 / 255, b8 / 255);
    /* perto do tom de pele medido no rosto do lutador */
    if (fh != null && Math.abs(h - fh) <= 7 && s > 0.2 && l > 0.18 && l < 0.88) return -1;
    /* sombra de pele (marrom/rosado escuro e pouco saturado) tambem fica */
    if ((h <= 50 || h >= 335) && s >= 0.06 && s <= 0.62 && l <= 0.62 && r8 > b8 + 6) return -1;
    if (h >= 5 && h <= 50 && l <= 0.3 && r8 > b8 + 6) return -1; /* contorno marrom escuro da pele */
    if (l < 0.07 || l > 0.95) return -1; /* contorno preto e brilho branco ficam */
    let nh = h, ns = s, nl = l;
    if (sk.gold) {
      /* dourado: matiz 42-50 com o brilho original, saturação alta */
      nh = 44 + (l - 0.5) * 12;
      ns = Math.min(0.95, 0.55 + s * 0.4);
      nl = Math.min(0.92, l * 1.04 + 0.02);
      /* o ouro cai na faixa de pele: tudo bem, a pele já foi separada antes */
    } else if (s < 0.14) {
      /* cinza/preto/branco: só ganha cor se a skin tiver tint */
      if (!sk.tint || l < 0.1 || l > 0.9) {
        if (sk.light && sk.light !== 1) nl = Math.max(0, Math.min(1, l * sk.light));
        else return -1;
      } else {
        nh = sk.tint.h != null ? sk.tint.h : (ah + (sk.tint.dh || 0)) % 360;
        ns = sk.tint.s * (1 - Math.abs(2 * l - 1) * 0.6);
        nl = Math.max(0, Math.min(1, l * (sk.light || 1)));
      }
    } else {
      nh = (h + (sk.hue || 0)) % 360;
      ns = Math.max(0, Math.min(1, s * (sk.sat || 1)));
      nl = Math.max(0, Math.min(1, l * (sk.light || 1)));
      if (sk.tint && sk.tint.h != null) nh = sk.tint.h + (h - 200) * 0.15; /* sombria: tudo puxa para o azul */
    }
    const [r, g, b] = Skins._rgb(((nh % 360) + 360) % 360, ns, nl);
    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  },
};

if (typeof module !== 'undefined' && module.exports) module.exports = { SKINS, Skins };
