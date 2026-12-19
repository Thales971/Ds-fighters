/* ============================================================
   DS FIGHTERS — Sprites em pixel art (sheets geradas + fallback).
   O layout vem de assets/sprites/layout.js.

   IMPORTANTE (bug dos "gigantes"): layout.js já mudou de geometria
   (96x128 com drawScale 2, depois 320x260 com drawScale 1) e o
   navegador de quem joga pode ficar com uma cópia velha em cache.
   Como as folhas agora são sempre 4 colunas x N poses, a geometria
   real é derivada da IMAGEM carregada — se o layout discordar, ele
   é corrigido na hora. Assim layout velho não deixa mais o boneco
   gigante, com o pé dentro do chão ou fatiado ao meio.
   ============================================================ */

const SpriteGen = {
  _preloaded: {},
  /* PRELOAD: aquece os sprites de todo o elenco (chamado no menu) —
     mata o hitch da primeira vez que cada lutador aparece na selecao. */
  preloadAll() {
    for (const [id, src] of Object.entries((typeof SPRITE_LAYOUT !== 'undefined' && SPRITE_LAYOUT.files) || {})) {
      if (this._preloaded[id]) continue;
      try {
        const img = new Image();
        img.onload = () => { this.images[id] = img; this._preloaded[id] = true; };
        img.src = src;
        this._preloaded[id] = img;
      } catch (e) { /* sem DOM */ }
    }
  },
  images: {},
  failed: {},
  _flash: null,
  // Poses canônicas do motor — a ordem é a linha na folha (4x15).
  POSES: ['idle', 'walk', 'jump', 'crouch', 'punch', 'kick', 'cpunch', 'ckick',
    'jpunch', 'jkick', 'special', 'hit', 'block', 'ko', 'win'],
  COLS: 4,
  CELL_W: 320,
  CELL_H: 260,
  FEET_MARGIN: 14,   // na célula 320x260 o pé fica em y=246 (246 = 260 - 14)
  fixes: [],         // o que foi corrigido (diagnóstico na tela)

  url(id) {
    const src = (SPRITE_LAYOUT.files || {})[id] || 'assets/sprites/' + id + '.png';
    /* versao = hash do conteudo (js/asset-hashes.js, gerado por tools/stamp.cjs):
       PNG novo muda a URL sozinho, sem ?v= escrito a mao */
    if (typeof assetUrl === 'function' && typeof ASSET_HASH !== 'undefined' && ASSET_HASH[src]) return assetUrl(src);
    return src + '?v=' + ((SPRITE_LAYOUT.ver || {})[id] || 'v47-maresprites');
  },
  faceUrl(id) {
    const p = `assets/ui/face-${id}.png`;
    if (typeof assetUrl === 'function' && typeof ASSET_HASH !== 'undefined' && ASSET_HASH[p]) return assetUrl(p);
    return p + '?v=' + ((SPRITE_LAYOUT.ver || {})[id] || 'spritefix-4x15d');
  },
  /* So as folhas pedidas. Sem lista, nao baixa o elenco inteiro. */
  load(ids) {
    if (!ids || !ids.length) return;
    ids.forEach((id) => {
      if (!id || this.images[id] || (this._asked && this._asked[id])) return;
      (this._asked = this._asked || {})[id] = true;
      const img = new Image();
      img.onload = () => { delete this.failed[id]; this.images[id] = img; this.reconcile(img, id); };
      img.onerror = () => { this.failed[id] = true; this.images[id] = null; };
      img.src = SpriteGen.url(id);
    });
  },

  /* Geometria canônica esperada pra uma imagem (w x h).
     Folha = COLS colunas x poses.length linhas. */
  geometryFor(w, h, poseCount) {
    const poses = poseCount || this.POSES.length;
    const cols = this.COLS;
    let rows = poses;
    if (h % rows !== 0) {
      // folha legada (ex.: 4x8 = 2080px): escolhe o número de linhas que
      // produz uma célula de altura plausível
      const cand = [poses, 8, 5, 4].filter((n) => n > 0 && h % n === 0 && (h / n) >= 150 && (h / n) <= 420);
      rows = cand[0] || rows;
    }
    const cellW = Math.round(w / cols);
    const cellH = Math.round(h / rows);
    return {
      cols, rows, poses: poses,
      frameW: cellW, frameH: cellH,
      baseline: Math.max(1, cellH - this.FEET_MARGIN),
      drawScale: 1,
    };
  },

  /* Compara a imagem real com o layout em cache e conserta o layout.
     Retorna true se precisou corrigir. */
  reconcile(img, id) {
    const L = SPRITE_LAYOUT;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return false;
    const posesCount = (L.poses && L.poses.length) || this.POSES.length;
    const want = this.geometryFor(w, h, posesCount);
    const ok = L.frameW === want.frameW && L.frameH === want.frameH
      && L.baseline === want.baseline && (L.drawScale || 1) === 1
      && (L.cols || this.COLS) === want.cols
      && (L.poses ? L.poses.length === want.rows : true);
    if (ok) return false;
    const before = `${L.frameW}x${L.frameH}@${L.drawScale || 1} base ${L.baseline}`;
    L.cols = want.cols;
    L.frameW = want.frameW;
    L.frameH = want.frameH;
    L.baseline = want.baseline;
    L.drawScale = 1;
    if (!L.poses || L.poses.length !== want.rows) L.poses = this.POSES.slice(0, want.rows);
    const msg = `layout.js desatualizado (${before} -> ${want.frameW}x${want.frameH}@1 base ${want.baseline})`;
    if (!this.fixes.includes(msg)) this.fixes.push(msg);
    return true;
  },

  /* ---------- SKINS (js/data/skins.js) ----------
     Folha recolorida por lutador+skin, gerada uma vez e guardada.
     Devolve null enquanto a folha original nao carregou (ou sem canvas):
     quem desenha usa a original nesse meio-tempo. */
  _skinSheets: {},
  _skinUse: {},
  /* cada folha recolorida inteira ocupa ~20 MB: guarda so as mais usadas */
  SKIN_SHEET_MAX: 8,
  _recolorDef(id) {
    return (typeof FIGHTERS !== 'undefined' && (FIGHTERS.find((f) => f.id === id) || FIGHTERS.find((f) => id.indexOf(f.id + '-') === 0))) || null;
  },
  /* MASCARA DA SKIN (assets/skins/mascaras/<id>.png, tools/build_skin_mascaras.cjs):
     por pixel, qual peca de roupa ele e (ou cabelo/efeito). Devolve
     {m, pecas} pronta, null = sem mascara (a skin usa o jeito antigo) ou
     undefined = ainda baixando (quem pinta espera, como faz com a folha). */
  _mascaras: {},
  MASCARA_MAX: 6,
  mascara(id) {
    if (typeof SKIN_MASCARAS === 'undefined' || typeof document === 'undefined') return null;
    const info = SKIN_MASCARAS[id];
    if (!info) return null;
    const folha = (SPRITE_LAYOUT.files || {})[id] || 'assets/sprites/' + id + '.png';
    /* folha redesenhada depois da mascara: a mascara nao serve mais */
    if (typeof ASSET_HASH !== 'undefined' && ASSET_HASH[folha] && info.folha && ASSET_HASH[folha] !== info.folha) return null;
    const have = this._mascaras[id];
    if (have) { have.uso = ++this._skinTick || (this._skinTick = 1); return have; }
    if (have === null) return null;
    if (this._mascaraPedida && this._mascaraPedida[id]) return undefined;
    (this._mascaraPedida = this._mascaraPedida || {})[id] = true;
    const src = 'assets/skins/mascaras/' + id + '.png';
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, w, h).data;
        const m = new Uint8Array(w * h);
        for (let p = 0, i = 0; p < m.length; p++, i += 4) m[p] = d[i];
        this._mascaras[id] = { m, w, h, pecas: info.pecas || [], uso: ++this._skinTick || (this._skinTick = 1) };
        const ks = Object.keys(this._mascaras).filter((k) => this._mascaras[k]);
        if (ks.length > this.MASCARA_MAX) {
          ks.sort((a, b) => this._mascaras[a].uso - this._mascaras[b].uso);
          ks.slice(0, ks.length - this.MASCARA_MAX).forEach((k) => { if (k !== id) { delete this._mascaras[k]; delete this._mascaraPedida[k]; } });
        }
      } catch (e) { this._mascaras[id] = null; }
    };
    img.onerror = () => { this._mascaras[id] = null; };
    img.src = typeof assetUrl === 'function' && typeof ASSET_HASH !== 'undefined' && ASSET_HASH[src] ? assetUrl(src) : src;
    return undefined;
  },
  /* pedaco da mascara (linhas da folha) para a tira da previa */
  _mascaraLinhas(M, linhas, fh) {
    if (!M) return null;
    const w = M.w, m = new Uint8Array(w * fh * linhas.length);
    linhas.forEach((r, k) => m.set(M.m.subarray(r * fh * w, (r + 1) * fh * w), k * fh * w));
    return { m, w, h: fh * linhas.length, pecas: M.pecas };
  },
  /* folha real de skin (praia): mesmo layout 320x260 / 15 poses, sem recolor */
  _folhas: {},
  folhaSheet(src) {
    if (!src || typeof document === 'undefined') return null;
    const have = this._folhas[src];
    if (have && have !== 'wait') return have === 'fail' ? null : have;
    if (have === 'wait') return null;
    this._folhas[src] = 'wait';
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      this._folhas[src] = (w === 1280 && h >= 3900) ? img : 'fail';
    };
    img.onerror = () => { this._folhas[src] = 'fail'; };
    img.src = typeof assetUrl === 'function' && typeof ASSET_HASH !== 'undefined' && ASSET_HASH[src] ? assetUrl(src) : src;
    return null;
  },
  skinSheet(id, skinId) {
    if (!skinId || skinId === 'original' || typeof Skins === 'undefined' || !Skins.valid(skinId, id)) return null;
    const folha = typeof Skins.folhaDe === 'function' ? Skins.folhaDe(skinId, id) : null;
    if (folha) return this.folhaSheet(folha);
    if (Skins.get(skinId).folha) return null; /* praia sem folha real: nao recolore */
    const key = id + '|' + skinId;
    const have = this._skinSheets[key];
    if (have !== undefined) { this._skinUse[key] = ++this._skinTick || (this._skinTick = 1); return have; }
    const img = this.images[id];
    if (!img || !(img.naturalWidth || img.width) || typeof document === 'undefined') {
      if (!img) this.load([id]);
      return null;
    }
    const M = this.mascara(id);
    if (M === undefined) return null; /* mascara chegando: desenha a original por enquanto */
    let out = null;
    try {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h);
      Skins.recolor(d.data, skinId, this._recolorDef(id), w, M && M.w === w && M.h === h ? M : null);
      x.putImageData(d, 0, 0);
      out = c;
    } catch (e) { out = null; /* canvas "sujo" (file://) ou sem memoria: fica a original */ }
    this._skinSheets[key] = out;
    this._skinUse[key] = ++this._skinTick || (this._skinTick = 1);
    const keys = Object.keys(this._skinSheets).filter((k) => this._skinSheets[k]);
    if (keys.length > this.SKIN_SHEET_MAX) {
      keys.sort((p, q) => (this._skinUse[p] || 0) - (this._skinUse[q] || 0));
      keys.slice(0, keys.length - this.SKIN_SHEET_MAX).forEach((k) => { if (k !== key) { delete this._skinSheets[k]; delete this._skinUse[k]; } });
    }
    return out;
  },
  /* RETRATO DA SKIN no corte da ult: o PNG de retrato (assets/ui/portrait-*)
     e da roupa original. Com skin, o corte mostra o proprio lutador
     recolorido na pose de vitoria (ou parado), recortado no corpo.
     Devolve dataURL, ou null enquanto a folha nao esta pronta. */
  _retratos: {},
  skinPortrait(f) {
    if (!f || !f.skin || f.skin === 'original' || f.shadowSelf || typeof document === 'undefined') return null;
    const id = f.spriteKey ? f.spriteKey() : f.def && f.def.id;
    if (!id) return null;
    const key = id + '|' + f.skin;
    if (this._retratos[key]) return this._retratos[key];
    const sheet = this.skinSheet(id, f.skin);
    if (!sheet) return null;
    const L = SPRITE_LAYOUT, fw = L.frameW, fh = L.frameH;
    try {
      for (const pose of ['win', 'idle']) {
        const row = this.rowOf(pose, id);
        if (row < 0) continue;
        const fm = this.frameMapOf(pose, id);
        const col = fm ? fm[0] : 0;
        const c = document.createElement('canvas');
        c.width = fw; c.height = fh;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(sheet, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
        const d = x.getImageData(0, 0, fw, fh).data;
        let x0 = fw, y0 = fh, x1 = -1, y1 = -1;
        for (let y = 0; y < fh; y++) for (let k = 0; k < fw; k++) {
          if (d[(y * fw + k) * 4 + 3] > 40) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 - x0 < 20 || y1 - y0 < 60) continue; /* quadro vazio ou quebrado: tenta a proxima pose */
        const w = x1 - x0 + 5, h = y1 - y0 + 5;
        const o = document.createElement('canvas');
        o.width = w; o.height = h;
        o.getContext('2d').drawImage(c, x0 - 2, y0 - 2, w, h, 0, 0, w, h);
        return (this._retratos[key] = o.toDataURL());
      }
    } catch (e) { /* canvas sujo (file://): fica o retrato original */ }
    return null;
  },
  /* ATLAS DE POSE fora da folha (TOMBA: moto e especiais, celula quadrada)
     recolorido pela skin. Skin de traje recorta por celula 320x260 e nao
     serve pra esse atlas: devolve null e quem desenha usa a folha normal. */
  _skinAtlas: {},
  skinAtlas(key, img, skinId, id) {
    if (!img || !(img.naturalWidth || img.width) || !skinId || skinId === 'original' || typeof Skins === 'undefined' || !Skins.valid(skinId) || typeof document === 'undefined') return null;
    const sk = Skins.get(skinId);
    if (!sk || sk.traje) return null;
    const k = key + '|' + skinId;
    if (this._skinAtlas[k] !== undefined) return this._skinAtlas[k];
    let out = null;
    try {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h);
      Skins.recolor(d.data, skinId, this._recolorDef(id), 0);
      x.putImageData(d, 0, 0);
      out = c;
    } catch (e) { out = null; }
    const keys = Object.keys(this._skinAtlas);
    if (keys.length >= 6) delete this._skinAtlas[keys[0]];
    this._skinAtlas[k] = out;
    return out;
  },
  /* Gera de antemao as folhas recoloridas de quem vai lutar (inclusive as
     formas transformadas), para nao travar um quadro no meio da luta. */
  SKIN_FORMS: { qwen: ['qwen-astra'], 'dev-senior': ['dev-senior-nano'], icaro: ['icaro-trans'], tomba: ['tomba-caveira'] },
  warmSkins(list) {
    const want = [];
    (list || []).forEach(([id, skin]) => {
      if (!skin || skin === 'original') return;
      [id].concat(this.SKIN_FORMS[id] || []).forEach((k) => want.push([k, skin]));
      const src = typeof Skins !== 'undefined' && Skins.folhaDe ? Skins.folhaDe(skin, id) : null;
      if (src) this.folhaSheet(src);
    });
    if (!want.length) return;
    this.load(want.map((w) => w[0]));
    let tries = 0;
    const step = () => {
      let pending = 0;
      for (const [k, skin] of want) {
        const src = typeof Skins !== 'undefined' && Skins.folhaDe ? Skins.folhaDe(skin, k) : null;
        if (src) {
          const st = this._folhas[src];
          if (!st || st === 'wait') { this.folhaSheet(src); pending++; }
          continue;
        }
        if (this._skinSheets[k + '|' + skin] !== undefined || this.failed[k]) continue;
        /* uma folha por vez: espalha o custo entre quadros */
        if (this.skinSheet(k, skin) === null && this._skinSheets[k + '|' + skin] === undefined) pending++;
        else return setTimeout(step, 30);
      }
      if (pending && tries++ < 100) setTimeout(step, 80);
    };
    setTimeout(step, 0);
  },
  /* PREVIA da skin para a selecao/VS: uma tira pequena so com as linhas
     idle e win (1280x520 em vez da folha inteira), recolorida e ja com os
     acessorios do traje desenhados por cima. Classe CSS .skin-strip.
     cb(url) quando ficar pronta; devolve a URL se ja estiver em cache. */
  _skinUrls: {},
  SKIN_URL_MAX: 30,
  skinUrl(id, skinId, cb) {
    if (!skinId || skinId === 'original') return this.url(id);
    const key = id + '|' + skinId;
    const u = this._skinUrls[key];
    if (typeof u === 'string') return u;
    if (u) { if (cb) u.push(cb); return null; }
    const wait = this._skinUrls[key] = cb ? [cb] : [];
    const finish = (url, keep) => {
      if (keep) this._skinUrls[key] = url; else delete this._skinUrls[key]; /* falha: tenta de novo na proxima */
      wait.forEach((f) => { try { f(url); } catch (e) {} });
      if (keep) this._trimSkinUrls(key);
    };
    const run = (tries) => {
      const srcFolha = typeof Skins.folhaDe === 'function' ? Skins.folhaDe(skinId, id) : null;
      if (srcFolha) {
        const folha = this.folhaSheet(srcFolha);
        if (!folha) {
          if (this._folhas[srcFolha] !== 'fail' && tries <= 150) return setTimeout(() => run(tries + 1), 60);
          return finish(this.url(id), false);
        }
        let c;
        try { c = this._folhaStrip(id, folha); } catch (e) { c = null; }
        if (!c) return finish(this.url(id), false);
        try { c.toBlob((b) => (b ? finish(URL.createObjectURL(b), true) : finish(this.url(id), false)), 'image/png'); }
        catch (e) { finish(this.url(id), false); }
        return;
      }
      if (Skins.get(skinId).folha) return finish(this.url(id), false);
      const img = this.images[id];
      if (!img || !(img.naturalWidth || img.width)) {
        if (!img) this.load([id]);
        if (this.failed[id] || tries > 150) return finish(this.url(id), false);
        return setTimeout(() => run(tries + 1), 60);
      }
      const M = this.mascara(id);
      if (M === undefined && tries <= 150) return setTimeout(() => run(tries + 1), 60);
      let c;
      try { c = this._skinStrip(id, skinId, img, M || null); } catch (e) { c = null; }
      if (!c) return finish(this.url(id), false);
      try {
        c.toBlob((b) => (b ? finish(URL.createObjectURL(b), true) : finish(this.url(id), false)), 'image/png');
      } catch (e) { finish(this.url(id), false); }
    };
    setTimeout(() => run(0), 0);
    return null;
  },
  _trimSkinUrls(keep) {
    const keys = Object.keys(this._skinUrls).filter((k) => typeof this._skinUrls[k] === 'string' && this._skinUrls[k].indexOf('blob:') === 0);
    if (keys.length <= this.SKIN_URL_MAX) return;
    keys.filter((k) => k !== keep).slice(0, keys.length - this.SKIN_URL_MAX).forEach((k) => {
      try { URL.revokeObjectURL(this._skinUrls[k]); } catch (e) {}
      delete this._skinUrls[k];
    });
  },
  /* tira idle+win da folha real, sem recolorir */
  _folhaStrip(id, img) {
    const L = SPRITE_LAYOUT, fh = L.frameH;
    const w = img.naturalWidth || img.width;
    const rows = [this.rowOf('idle', id), this.rowOf('win', id)];
    const c = document.createElement('canvas');
    c.width = w; c.height = fh * 2;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    rows.forEach((r, k) => x.drawImage(img, 0, r * fh, w, fh, 0, k * fh, w, fh));
    return c;
  },
  /* linhas idle (0) e win da folha, recoloridas + acessorios do traje */
  _skinStrip(id, skinId, img, M) {
    const L = SPRITE_LAYOUT, fw = L.frameW, fh = L.frameH;
    const w = img.naturalWidth || img.width;
    const rows = [this.rowOf('idle', id), this.rowOf('win', id)];
    const c = document.createElement('canvas');
    c.width = w; c.height = fh * 2;
    const x = c.getContext('2d', { willReadFrequently: true });
    rows.forEach((r, k) => x.drawImage(img, 0, r * fh, w, fh, 0, k * fh, w, fh));
    const d = x.getImageData(0, 0, w, fh * 2);
    const Ms = M && M.w === w ? this._mascaraLinhas(M, rows, fh) : null;
    Skins.recolor(d.data, skinId, this._recolorDef(id), w, Ms);
    x.putImageData(d, 0, 0);
    const accs = (Skins.accFor(skinId, id) || []).map((a) => typeof ACC_LIST !== 'undefined' && ACC_LIST.find((q) => q.id === a)).filter(Boolean);
    if (accs.length && typeof ACC_IMAGES !== 'undefined' && typeof accPlacement === 'function') {
      const order = (typeof ACC_DRAW_ORDER !== 'undefined') ? ACC_DRAW_ORDER : ['top'];
      accs.sort((p, q) => order.indexOf(p.fit) - order.indexOf(q.fit));
      const backs = accs.filter((a) => a.fit === 'back');
      const fronts = accs.filter((a) => a.fit !== 'back');
      const out = document.createElement('canvas');
      out.width = w; out.height = fh * 2;
      const g = out.getContext('2d');
      g.imageSmoothingEnabled = false;
      const paint = (lista) => {
        ['idle', 'win'].forEach((pose, k) => {
          for (let col = 0; col < Math.round(w / fw); col++) {
            const box = this.headBox(id, pose, col);
            for (const acc of lista) {
              const im = ACC_IMAGES[acc.id];
              if (!im || !(im.complete && (im.naturalWidth || im.width))) continue;
              const pl = accPlacement(acc, box, 1, im.naturalWidth || im.width, im.naturalHeight || im.height);
              g.drawImage(im, Math.round(col * fw + pl.x), Math.round(k * fh + pl.y), Math.round(pl.w), Math.round(pl.h));
            }
          }
        });
      };
      paint(backs);
      g.drawImage(c, 0, 0);
      paint(fronts);
      return out;
    }
    return c;
  },

  /* Altura esperada da folha com a geometria atual. */
  expectedHeight() {
    return ((SPRITE_LAYOUT.poses && SPRITE_LAYOUT.poses.length) || this.POSES.length) * SPRITE_LAYOUT.frameH;
  },

  /* own.frameMap[pose] = [colunas]: quais quadros da linha a pose usa e em que
     ordem (pula quadro quebrado no meio da linha, ex.: [1, 3]) */
  frameMapOf(pose, id) {
    const own = SPRITE_LAYOUT.perFighter && SPRITE_LAYOUT.perFighter[id];
    const m = own && own.frameMap && own.frameMap[pose];
    return Array.isArray(m) && m.length ? m : null;
  },
  count(pose, id) {
    const fm = this.frameMapOf(pose, id);
    if (fm) return fm.length;
    const own = SPRITE_LAYOUT.perFighter && SPRITE_LAYOUT.perFighter[id];
    const n = (own && own.frames && own.frames[pose])
      || SPRITE_LAYOUT.frames[pose] || SPRITE_LAYOUT.frames.idle || 1;
    // nunca pedir mais frames do que colunas na folha (layout velho podia dizer 8)
    return Math.max(1, Math.min(n, SPRITE_LAYOUT.cols || this.COLS));
  },

  rowOf(pose, id) {
    const own = SPRITE_LAYOUT.perFighter && SPRITE_LAYOUT.perFighter[id];
    if (own && own.rows && Number.isInteger(own.rows[pose])) return own.rows[pose];
    const poses = SPRITE_LAYOUT.poses || this.POSES;
    const i = poses.indexOf(pose);
    return i < 0 ? Math.max(0, this.POSES.indexOf(pose)) : i;
  },

  /* Âncora da CABEÇA na célula da pose: primeira linha com pixel opaco,
     centro horizontal dela. Cacheada por lutador+pose (frame 0 basta).
     Fallback = centro-topo da célula. Usada pra pendurar acessórios
     universais (gorro de natal...) em qualquer lutador sem ajuste manual. */
  headAnchor(id, pose) {
    const key = id + '|' + pose;
    if (this._headCache && this._headCache[key]) return this._headCache[key];
    const L = SPRITE_LAYOUT;
    let a = { x: L.frameW / 2, y: 34 };
    const img = this.images[id];
    if (img && img.naturalWidth && typeof document !== 'undefined') {
      try {
        const row = Math.min(Math.max(0, this.rowOf(pose, id)), (L.poses ? L.poses.length : this.POSES.length) - 1);
        const c = document.createElement('canvas');
        c.width = L.frameW; c.height = L.frameH;
        const x = c.getContext('2d');
        if (x && x.getImageData) {
          x.drawImage(img, 0 * L.frameW, row * L.frameH, L.frameW, L.frameH, 0, 0, L.frameW, L.frameH);
          const d = x.getImageData(0, 0, L.frameW, L.frameH).data;
          scan:
          for (let yy = 0; yy < L.frameH; yy++) {
            let mn = -1, mx = -1;
            for (let xx = 0; xx < L.frameW; xx++) {
              if (d[(yy * L.frameW + xx) * 4 + 3] > 12) { if (mn < 0) mn = xx; mx = xx; }
            }
            if (mn >= 0) { a = { x: (mn + mx) / 2, y: yy }; break scan; }
          }
        }
      } catch (e) { /* sem canvas/readback: usa o fallback */ }
    }
    (this._headCache = this._headCache || {})[key] = a;
    return a;
  },

  /* CAIXA DA CABEÇA na célula da pose (frame 0): topo = 1ª linha com >= 4 px
     opacos (ignora pixel solto); largura = quartil inferior das larguras das
     linhas logo abaixo do topo (rabo de cavalo/mecha alargam só algumas linhas);
     centro = mediana dos centros dessas linhas estreitas. Usada pra encaixar os
     acessórios (gorro, boné, óculos...) do tamanho da cabeça de cada lutador. */
  headBox(id, pose, frame) {
    /* frame (opcional): mede o QUADRO que esta na tela, nao so o 1o da pose
       (pulo, chute e soco mexem a cabeca entre os quadros; o chapeu seguia o
       quadro 0 e ficava flutuando) */
    let col = 0;
    if (frame != null && frame !== 0) {
      const n = this.count(pose, id);
      const fm = this.frameMapOf(pose, id);
      col = fm ? fm[((frame % n) + n) % n] : ((frame % n) + n) % n;
    }
    const key = id + '|' + pose + (col ? '|' + col : '');
    if (this._headBoxCache && this._headBoxCache[key]) return this._headBoxCache[key];
    const L = SPRITE_LAYOUT;
    let box = { x: L.frameW / 2, y: 34, w: 46, h: 53 };
    const img = this.images[id];
    if (img && img.naturalWidth !== 0 && (img.naturalWidth || img.width) && typeof document !== 'undefined') {
      try {
        const row = Math.min(Math.max(0, this.rowOf(pose, id)), (L.poses ? L.poses.length : this.POSES.length) - 1);
        const c = document.createElement('canvas');
        c.width = L.frameW; c.height = L.frameH;
        const x = c.getContext('2d');
        if (x && x.getImageData) {
          x.drawImage(img, col * L.frameW, row * L.frameH, L.frameW, L.frameH, 0, 0, L.frameW, L.frameH);
          const d = x.getImageData(0, 0, L.frameW, L.frameH).data;
          const pf = (L.perFighter && L.perFighter[id]) || {};
          if (pf.headScan) {
            const hopt = Object.assign({ id }, typeof pf.headScan === 'object' ? pf.headScan : {});
            if (pose !== 'idle' && !(this._idleW && this._idleW[id])) this.headBox(id, 'idle');
            const nb = this._headScanBody(d, L.frameW, L.frameH, hopt);
            if (nb && pose === 'idle' && !col) (this._idleW = this._idleW || {})[id] = nb.w;
            if (nb) { (this._headBoxCache = this._headBoxCache || {})[key] = nb; return nb; }
          }
          const rows = [];
          let top = -1;
          for (let yy = 0; yy < L.frameH; yy++) {
            let mn = -1, mx = -1, cnt = 0;
            for (let xx = 0; xx < L.frameW; xx++) {
              if (d[(yy * L.frameW + xx) * 4 + 3] > 40) { if (mn < 0) mn = xx; mx = xx; cnt++; }
            }
            if (top < 0 && cnt >= 4) top = yy;
            if (top >= 0) rows.push(cnt ? { w: mx - mn + 1, c: (mn + mx) / 2 } : null);
            if (top >= 0 && yy > top + 30) break;
          }
          const band = rows.slice(6, 26).filter(Boolean);
          if (top >= 0 && band.length >= 4) {
            const ws = band.map((r) => r.w).sort((a, b) => a - b);
            const w = Math.max(18, Math.min(90, ws[Math.floor(ws.length * 0.25)]));
            const narrow = band.filter((r) => r.w <= w * 1.25).map((r) => r.c).sort((a, b) => a - b);
            const cx = narrow.length ? narrow[Math.floor(narrow.length / 2)] : L.frameW / 2;
            box = { x: cx, y: top, w, h: w * 1.15 };
          }
        }
      } catch (e) { /* sem canvas/readback: usa o fallback */ }
    }
    (this._headBoxCache = this._headBoxCache || {})[key] = box;
    return box;
  },

  /* CABECA PELO CORPO (lutadores com coisa em volta da cabeca: orbe do
     cajado da Lyra, elefante do Domador, bolinhas do Jester, ombros largos do
     Ciber): acha o centro do TRONCO e, de cima pra baixo, so considera o
     trecho contiguo de pixels que passa perto dessa coluna. opt = { w, dy }
     ajusta largura/altura medidas (multiplicador / deslocamento). */
  _headScanBody(d, W, H, opt) {
    const o = typeof opt === 'object' ? opt : {};
    const op = (xx, yy) => d[(yy * W + xx) * 4 + 3] > 40;
    let top = -1, bottom = -1;
    for (let yy = 0; yy < H; yy++) { let c = 0; for (let xx = 0; xx < W; xx++) if (op(xx, yy)) c++; if (c >= 4) { if (top < 0) top = yy; bottom = yy; } }
    if (top < 0 || bottom - top < 40) return null;
    const hgt = bottom - top;
    const xs = [];
    for (let yy = Math.round(top + hgt * 0.5); yy < top + hgt * 0.8; yy++) for (let xx = 0; xx < W; xx++) if (op(xx, yy)) xs.push(xx);
    if (!xs.length) return null;
    xs.sort((a, b) => a - b);
    const cx0 = xs[Math.floor(xs.length / 2)];
    /* trecho (run) de cada linha que passa a ate 14px do centro do tronco */
    const runAt = (yy, cx) => {
      let best = null;
      let xx = 0;
      while (xx < W) {
        if (!op(xx, yy)) { xx++; continue; }
        const a = xx;
        while (xx < W && op(xx, yy)) xx++;
        const b = xx - 1;
        const dist = cx < a ? a - cx : cx > b ? cx - b : 0;
        if (dist <= 14 && (!best || dist < best.dist)) best = { a, b, dist };
      }
      return best;
    };
    let htop = -1;
    let cx = cx0;
    const runs = [];
    const idleW = this._idleW && this._idleW[o.id];
    const minRaised = o.skipRaised && idleW ? idleW * 0.72 : 0;
    for (let yy = top; yy < top + hgt * 0.5; yy++) {
      const r = runAt(yy, cx);
      if (!r || r.b - r.a + 1 < 4) { if (htop >= 0 && runs.length > 30) break; continue; }
      /* membro erguido no eixo do tronco (chute no ar): fino demais pra ser a cabeça do idle */
      if (minRaised && htop < 0 && (r.b - r.a + 1) < minRaised) continue;
      if (htop < 0) htop = yy;
      runs.push({ w: r.b - r.a + 1, c: (r.a + r.b) / 2 });
      if (runs.length < 10) cx = Math.round((cx + (r.a + r.b) / 2) / 2); /* segue a cabeca se ela for de lado */
      if (runs.length > 34) break;
    }
    if (htop < 0 || runs.length < 8) return null;
    const band = runs.slice(5, 24);
    const ws = band.map((r) => r.w).sort((a, b) => a - b);
    let w = ws[Math.floor(ws.length * 0.5)] * (o.w || 1);
    w = Math.max(22, Math.min(70, w));
    /* pose de lado/deitada (apanhando) mede o corpo inteiro: trava a
       largura perto da medida do idle */
    if (opt && this._idleW && this._idleW[o.id]) {
      const iw = this._idleW[o.id];
      w = Math.max(iw * 0.85, Math.min(iw * 1.15, w));
    }
    const cs = band.map((r) => r.c).sort((a, b) => a - b);
    return { x: cs[Math.floor(cs.length / 2)], y: htop + (o.dy || 0), w, h: w * 1.15 };
  },

  blit(ctx, id, pose, frame, dir, centerX, feetY, white = false, scale = null, xf = null, skinHue = 0) {
    const L = SPRITE_LAYOUT;
    // poseScale por lutador (ex.: hit compacto da Mis/Kimi, pivô no pé).
    const own = L.perFighter && L.perFighter[id];
    const poseScale = own && own.poseScale && own.poseScale[pose];
    /* own.scale: lutador desenhado maior/menor por inteiro (pivo no pe), ex.: Kotlin */
    const sc = scale || poseScale || (own && own.scale) || L.drawScale;
    const fw = L.frameW;
    const fh = L.frameH;
    const n = this.count(pose, id);
    const fm = this.frameMapOf(pose, id);
    const col = fm ? fm[((frame % n) + n) % n] : ((frame % n) + n) % n;
    const rows = L.poses ? L.poses.length : this.POSES.length;
    const row = Math.min(Math.max(0, this.rowOf(pose, id)), Math.max(0, rows - 1));
    const dw = fw * sc;
    const dh = fh * sc;
    const top = Math.round(feetY - L.baseline * sc);

    ctx.save();
    /* 'skin:<id>' = folha recolorida (js/data/skins.js); senao, filtro antigo */
    const skinSrc = typeof skinHue === 'string' && skinHue.indexOf('skin:') === 0 ? this.skinSheet(id, skinHue.slice(5)) : null;
    if (typeof skinHue === 'string' && skinHue.indexOf('skin:') === 0) { /* sem filtro */ }
    else if (skinHue === -1) { try { ctx.filter = 'grayscale(1)'; } catch (e) {} }
    else if (typeof skinHue === 'string') { try { ctx.filter = skinHue; } catch (e) {} } /* filtro pronto (sombra) */
    else if (skinHue) { try { ctx.filter = `hue-rotate(${skinHue}deg)`; } catch (e) {} }
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(centerX + (xf ? xf.dx * dir : 0)), top + (xf ? xf.dy : 0));
    if (xf && (xf.sx !== 1 || xf.sy !== 1 || xf.rot)) {
      // pivô no pé: o boneco estica/achata/inclina sem sair do chão
      const py = L.baseline * sc;
      ctx.translate(0, py);
      if (xf.rot && ctx.rotate) ctx.rotate(xf.rot * dir);
      ctx.scale(xf.sx, xf.sy);
      ctx.translate(0, -py);
    }
    if (dir < 0) ctx.scale(-1, 1);

    const img = skinSrc || this.images[id];
    /* Folha ainda baixando: nao desenha bonequinho no lugar da arte. */
    if (!img && this._asked && this._asked[id] && !(this.failed && this.failed[id])) {
      ctx.restore();
      return;
    }
    if (img) {
      if (white) {
        const c = this._flash || (this._flash = document.createElement('canvas'));
        if (c.width !== fw) { c.width = fw; c.height = fh; }
        const fx = c.getContext('2d');
        fx.clearRect(0, 0, fw, fh);
        fx.drawImage(img, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
        fx.globalCompositeOperation = 'source-in';
        fx.fillStyle = '#ffffff';
        fx.fillRect(0, 0, fw, fh);
        fx.globalCompositeOperation = 'source-over';
        ctx.drawImage(c, Math.round(-dw / 2), 0, dw, dh);
      } else {
        /* mitica: brilho no contorno atras e roupa viva por cima (js/engine/skin-live.js) */
        const viva = skinSrc && typeof SkinLive !== 'undefined' ? SkinLive.of(skinHue.slice(5)) : null;
        if (viva) { try { SkinLive.antes(ctx, id, viva, row, col, fw, fh, dw, dh, img, centerX, dir); } catch (e) { /* efeito nunca quebra o quadro */ } }
        ctx.drawImage(img, col * fw, row * fh, fw, fh, Math.round(-dw / 2), 0, dw, dh);
        if (viva) { try { SkinLive.depois(ctx, id, viva, row, col, fw, fh, dw, dh, img, centerX, dir); } catch (e) { /* idem */ } }
      }
    } else {
      this.drawFallback(ctx, id, pose, frame, dw, dh);
    }
    ctx.restore();
  },

  drawFallback(ctx, id, pose, frame, dw, dh) {
    const def = (typeof FIGHTERS !== 'undefined' && FIGHTERS.find((f) => f.id === id)) || null;
    const C = (def && def.colors) || {};
    const bob = (pose === 'idle' || pose === 'walk') ? Math.sin(frame) * 2 : 0;
    const kick = pose === 'kick' || pose === 'jkick' || pose === 'ckick';
    const punch = pose === 'punch' || pose === 'jpunch' || pose === 'cpunch' || pose === 'special';
    ctx.save();
    ctx.translate(0, bob);
    const s = dw / 96;
    const skin = C.skin || '#e0a56e';
    const shirt = C.shirt || '#335';
    const pants = C.pants || '#333';
    const shoe = C.shoes || '#111';
    const hair = C.hair || '#222';
    ctx.fillStyle = pants;
    ctx.fillRect(-8 * s, dh - 58 * s, 7 * s, 28 * s);
    ctx.fillRect(2 * s, dh - 58 * s, 7 * s, 28 * s);
    if (kick) ctx.fillRect(8 * s, dh - 70 * s, 26 * s, 6 * s);
    ctx.fillStyle = shoe;
    ctx.fillRect(-9 * s, dh - 32 * s, 8 * s, 6 * s);
    ctx.fillRect(2 * s, dh - 32 * s, 8 * s, 6 * s);
    ctx.fillStyle = shirt;
    ctx.fillRect(-12 * s, dh - 92 * s, 24 * s, 36 * s);
    ctx.fillStyle = skin;
    ctx.fillRect(-10 * s, dh - 118 * s, 20 * s, 22 * s);
    ctx.fillStyle = hair;
    ctx.fillRect(-10 * s, dh - 122 * s, 20 * s, 6 * s);
    ctx.fillStyle = skin;
    if (punch) ctx.fillRect(10 * s, dh - 84 * s, 22 * s, 6 * s);
    else ctx.fillRect(-20 * s, dh - 80 * s, 8 * s, 18 * s);
    ctx.fillRect(12 * s, dh - 80 * s, 8 * s, 18 * s);
    ctx.restore();
  },
};
