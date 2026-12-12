/* Palcos do Capítulo 1. O roteiro pede seis mapas novos e várias variações
   ("oficina no passado", "telhado invertido", "terminal sem texto"...). Sem
   arte nova, cada um é um mapa pixel que já existe com as camadas repintadas
   na hora (cor, céu trocado, virado de cabeça pra baixo) e detalhes do roteiro
   desenhados por cima: celular, relógios parados, boné no banco, vulto de costas. */
const HoraPalcos = {
  /* tom: matriz de cor simples (sat = saturação, mul = canal, add = soma) */
  TONS: {
    madrugada: { sat: 0.72, mul: [0.78, 0.86, 1.02], add: [0, 4, 14] },
    noite: { sat: 0.7, mul: [0.5, 0.56, 0.84], add: [2, 2, 16] },
    tarde: { sat: 1.05, mul: [1.08, 0.94, 0.8], add: [8, 0, 0] },
    passado: { sat: 0.35, sepia: 1, mul: [1.12, 0.98, 0.74], add: [16, 6, 0] },
    violeta: { sat: 0.35, mul: [0.5, 0.36, 0.78], add: [6, 0, 18] },
    doentio: { sat: 0.3, mul: [0.52, 0.5, 0.72], add: [10, 22, 26] },
    brasa: { sat: 0.45, mul: [0.82, 0.44, 0.32], add: [10, 0, 0] },
    vazia: { sat: 0.12, mul: [0.6, 0.62, 0.7], add: [0, 0, 6] },
    chuva: { sat: 0.55, mul: [0.56, 0.64, 0.78], add: [0, 4, 10] },
    fria: { sat: 0.8, mul: [0.72, 0.82, 0.98], add: [0, 0, 8] },
    nascer: { sat: 1.12, mul: [1.14, 1.0, 0.86], add: [10, 4, 0] },
    dia: { sat: 0.85, mul: [1.08, 1.04, 0.96], add: [10, 10, 6] },
    cinza: { sat: 0.4, mul: [0.86, 0.86, 0.9], add: [0, 0, 0] },
  },
  /* chave do roteiro -> mapa base + tom + detalhes */
  MAPAS: {
    'terminal-559': { base: 'terminal-onibus', nome: 'Terminal 5:59', tom: 'madrugada', clima: 'fog', marcas: ['relogio559'] },
    'cafe-fila': { base: 'cafe-madrugada', nome: 'Café da Madrugada — a fila', tom: 'fria' },
    'oficina-7h': { base: 'oficina-senai', nome: 'Oficina SENAI, 7h', tom: 'tarde', marcas: ['cadeira'] },
    'datacenter-2h': { base: 'corredor-datacenter', nome: 'Plantão, 2h', tom: 'fria', marcas: ['colchonete'] },
    'telhado-noite': { base: 'telhado-escola', nome: 'Telhado da Escola', tom: 'noite', marcas: ['janela'] },
    'quarto-333': { base: 'estudio-pixel', nome: 'Quarto do T, 3:33', tom: 'violeta', novo: true, marcas: ['celular', 'postits', 'relogio333'] },
    'ginasio-2h': { base: 'arquibancada', nome: 'Ginásio da Quadra, 2:00', tom: 'noite', novo: true, semTorcida: true, marcas: ['espectador', 'lampada'] },
    'casa-queimada': { base: 'rua-centro-noite', nome: 'Rua da Casa Queimada', tom: 'brasa', novo: true, semTorcida: true, embers: true },
    'estudio-live': { base: 'estudio-pixel', nome: 'Estúdio — ao vivo', tom: null, marcas: ['live'] },
    'quadra-entardecer': { base: 'quadra-areia', nome: 'Quadra ao entardecer', tom: 'tarde' },
    'ponte-333': { base: 'ponte-rio', nome: 'Ponte, 3:33', tom: 'noite', marcas: ['rachadura'] },
    'antena-tempestade': { base: 'antena-morro', nome: 'Antena na Tempestade', tom: 'noite', clima: 'storm' },
    'biblioteca-paginas': { base: 'biblioteca-noturna', nome: 'Biblioteca de Ontem', tom: 'fria', marcas: ['paginas'] },
    'oficina-passado': { base: 'oficina-senai', nome: 'Oficina — lembrança', tom: 'passado', memoria: true, marcas: ['cadeira'] },
    'oficina-4h': { base: 'oficina-senai', nome: 'Oficina, 4h', tom: 'cinza', marcas: ['cadeiraVazia'], motes: true },
    'terminal-sem-texto': { base: 'terminal-onibus', nome: 'Terminal sem texto', tom: 'noite', borrar: true },
    'skate-3h': { base: 'pista-skate', nome: 'Pista de Skate, 3h', tom: 'noite', semTorcida: true, marcas: ['tripe'] },
    'ponto-333': { base: 'terminal-onibus', nome: 'Ponto de Ônibus, 3:33', tom: 'chuva', clima: 'rain', novo: true, semTorcida: true, marcas: ['bone', 'espectador'] },
    'ponto-chuva-passado': { base: 'terminal-onibus', nome: 'Ponto de Ônibus — lembrança', tom: 'chuva', clima: 'storm', memoria: true },
    'telhado-invertido': { base: 'telhado-escola', nome: 'Telhado invertido', tom: 'noite', virar: [0] },
    'cidade-vazia': { base: 'rua-centro-noite', nome: 'Cidade vazia', tom: 'vazia', semTorcida: true, semFauna: true },
    'quarto-dia': { base: 'estudio-pixel', nome: 'Quarto do T, de dia', tom: 'dia', motes: true, marcas: ['celular'] },
    'deploy-4h': { base: 'sala-deploy', nome: 'Sala de Deploy, 4h', tom: 'fria', marcas: ['postits'] },
    'sesi-manha': { base: 'sesi-patio', nome: 'Pátio SESI, manhã' },
    'biblioteca-ordem': { base: 'biblioteca-noturna', nome: 'Biblioteca — páginas em ordem', tom: null },
    'represa-relogios': { base: 'represa', nome: 'Represa antes do amanhecer', tom: 'madrugada', clima: 'fog', marcas: ['relogiosAgua'] },
    'fim-do-mundo': { base: 'telhado-escola', nome: 'Telhado no Fim do Mundo', tom: 'violeta', ceu: 'assets/story/vazio.jpg', novo: true, marcas: ['relogios'] },
    'quarto-infinito': { base: 'estudio-pixel', nome: 'Quarto 3:33 Infinito', tom: 'doentio', ceu: 'assets/story/vazio.jpg', novo: true, marcas: ['relogios', 'celular'] },
    'terminal-nascer': { base: 'terminal-onibus', nome: 'Terminal, 3:34', tom: 'nascer' },
  },

  info(chave) { return this.MAPAS[chave] || null; },

  baseDef(chave) {
    const m = this.info(chave);
    const id = m ? m.base : chave;
    return (typeof STAGE_LIST !== 'undefined' ? STAGE_LIST.find((s) => s.id === id) : null) || null;
  },

  /* def do palco para o Game (cfg.stageDef) */
  def(chave, fase) {
    const m = this.info(chave);
    const base = this.baseDef(chave);
    if (!base) return null;
    if (!m) return base;
    const d = Object.assign({}, base, {
      id: 'hora-' + chave,
      name: m.nome,
      group: 'Capítulo 1',
      clima: m.clima || null,
      weather: m.clima ? [m.clima] : ['clear'],
      horaChave: chave,
    });
    if (m.semTorcida) delete d.torcida;
    if (m.semFauna || m.semTorcida) d.fauna = [];
    /* id novo ('hora-quarto-333') não bate mais no teste de interior do palco: guarda o do mapa base */
    if (d.indoor == null) d.indoor = /estudio|oficina|datacenter|corredor|biblioteca|sala-deploy|arquibancada|cafe/.test(m.base);
    if (m.embers) d.embers = true;
    if (m.motes) d.motes = true;
    if (m.ceu) this.img(m.ceu); /* o céu novo começa a carregar antes da luta */
    return d;
  },

  /* repinta as camadas do StageRenderer já criado */
  aplicar(g, chave, fase) {
    const m = this.info(chave);
    if (!m || !g || !g.stage || !g.stage.layers) return;
    g.stage.layers.forEach((layer, li) => {
      const fazer = () => {
        const cv = this.pintar(layer.img, m, li);
        if (cv) { layer.img = cv; layer.ready = true; }
      };
      const ceu = li === 0 && m.ceu ? this.img(m.ceu) : null;
      if (ceu && !(ceu.complete && ceu.naturalWidth)) { layer.ready = false; ceu.addEventListener('load', fazer, { once: true }); ceu.addEventListener('error', () => { layer.ready = true; }, { once: true }); return; }
      if (layer.img && layer.img.complete && layer.img.naturalWidth) fazer();
      else if (layer.img) {
        layer.ready = false;
        layer.img.addEventListener('load', fazer, { once: true });
      }
    });
  },

  /* fundo das cenas de diálogo: as três camadas já repintadas, numa tela só */
  _fundos: {},
  fundo(chave) {
    if (this._fundos[chave]) return this._fundos[chave];
    const m = this.info(chave) || { base: chave };
    const base = this.baseDef(chave);
    if (typeof document === 'undefined' || !base) return null;
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    const out = { cv, pronto: false };
    this._fundos[chave] = out;
    const srcs = base.layers ? base.layers.map((l) => l.src) : [base.image];
    const imgs = srcs.map((s) => { const im = new Image(); im.src = typeof assetUrl === 'function' ? assetUrl(s) : s; return im; });
    let falta = imgs.length;
    const fim = () => {
      falta -= 1;
      if (falta > 0) return;
      const c = cv.getContext('2d');
      imgs.forEach((im, li) => {
        if (!im.naturalWidth) return;
        const p = m.tom || m.ceu || m.virar || m.marcas ? this.pintar(im, m, base.layers ? li : 1) : im;
        if (p) c.drawImage(p, 0, 0, 960, 540);
      });
      out.pronto = true;
    };
    imgs.forEach((im) => { if (im.complete && im.naturalWidth) fim(); else { im.onload = fim; im.onerror = fim; } });
    return out;
  },

  pintar(img, m, li) {
    if (typeof document === 'undefined' || !img) return null;
    const w = img.naturalWidth || img.width || 960;
    const h = img.naturalHeight || img.height || 540;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.imageSmoothingEnabled = false;
    if (li === 0 && m.ceu) {
      const ceu = this.img(m.ceu);
      if (ceu.complete && ceu.naturalWidth) c.drawImage(ceu, 0, 0, w, h);
      else c.drawImage(img, 0, 0);
    } else if (m.virar && m.virar.indexOf(li) >= 0) {
      c.save(); c.translate(0, h); c.scale(1, -1); c.drawImage(img, 0, 0); c.restore();
    } else c.drawImage(img, 0, 0);
    if (m.borrar && li < 2) {
      /* terminal sem texto: tudo que é letreiro vira borrão */
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(1, w >> 3); tmp.height = Math.max(1, h >> 3);
      const t = tmp.getContext('2d');
      t.drawImage(cv, 0, 0, tmp.width, tmp.height);
      c.save();
      c.beginPath(); c.rect(0, 0, w, h * 0.55); c.clip();
      c.imageSmoothingEnabled = true;
      c.drawImage(tmp, 0, 0, w, h);
      c.restore();
    }
    const tom = m.tom ? this.TONS[m.tom] : null;
    if (tom) {
      try {
        const id = c.getImageData(0, 0, w, h);
        this.tingir(id.data, tom);
        c.putImageData(id, 0, 0);
      } catch (e) { /* canvas sujo: fica sem tom */ }
    }
    this.marcas(c, m, li, w, h);
    return cv;
  },

  tingir(d, tom) {
    const sat = tom.sat == null ? 1 : tom.sat;
    const mul = tom.mul || [1, 1, 1];
    const add = tom.add || [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      let r = d[i], g = d[i + 1], b = d[i + 2];
      const l = r * 0.299 + g * 0.587 + b * 0.114;
      if (tom.sepia) { r = l * 1.07 + 20; g = l * 0.95 + 8; b = l * 0.74; }
      r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat;
      d[i] = Math.max(0, Math.min(255, r * mul[0] + add[0]));
      d[i + 1] = Math.max(0, Math.min(255, g * mul[1] + add[1]));
      d[i + 2] = Math.max(0, Math.min(255, b * mul[2] + add[2]));
    }
  },

  /* detalhes do roteiro, pintados uma vez na camada certa (0 fundo, 1 meio) */
  marcas(c, m, li, w, h) {
    const sx = w / 960, sy = h / 540;
    const M = m.marcas || [];
    c.save();
    c.scale(sx, sy);
    const relogio = (x, y, r, hh, mm, cor) => {
      c.fillStyle = cor || 'rgba(240,236,226,0.85)';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#2a2430'; c.lineWidth = Math.max(1, r / 8);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
      const a1 = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2;
      const a2 = mm / 60 * Math.PI * 2 - Math.PI / 2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a1) * r * 0.5, y + Math.sin(a1) * r * 0.5); c.stroke();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a2) * r * 0.8, y + Math.sin(a2) * r * 0.8); c.stroke();
    };
    if (li === 0) {
      if (M.indexOf('relogios') >= 0) {
        [[120, 90, 26, 3, 33], [300, 160, 18, 2, 17], [520, 70, 34, 3, 33], [700, 150, 22, 4, 44], [860, 80, 28, 1, 8], [420, 200, 14, 3, 33]].forEach((q) => relogio(q[0], q[1], q[2], q[3], q[4], 'rgba(230,226,240,0.55)'));
      }
      if (M.indexOf('relogiosAgua') >= 0) {
        c.globalAlpha = 0.35;
        [[200, 430, 20, 2, 17], [480, 460, 24, 4, 44], [760, 440, 18, 1, 8]].forEach((q) => relogio(q[0], q[1], q[2], q[3], q[4]));
        c.globalAlpha = 1;
      }
      if (M.indexOf('janela') >= 0) {
        c.fillStyle = 'rgba(255,214,120,0.95)';
        c.fillRect(640, 248, 7, 9);
      }
    }
    if (li === 1) {
      if (M.indexOf('celular') >= 0) {
        c.fillStyle = '#0d0d12'; c.fillRect(452, 300, 22, 36);
        c.fillStyle = '#7fe0ff'; c.fillRect(455, 304, 16, 26);
        c.fillStyle = '#0d0d12'; c.font = 'bold 7px sans-serif'; c.textAlign = 'center'; c.fillText('3:33', 463, 318);
      }
      if (M.indexOf('postits') >= 0) {
        const cores = ['#f2d56b', '#ff9ec7', '#9ef0c4', '#f2d56b'];
        for (let k = 0; k < 14; k++) { c.fillStyle = cores[k % 4]; c.fillRect(40 + (k * 61) % 880, 40 + ((k * 37) % 4) * 26, 18, 18); }
      }
      if (M.indexOf('relogio333') >= 0) relogio(800, 150, 22, 3, 33);
      if (M.indexOf('relogio559') >= 0) relogio(150, 110, 26, 5, 59);
      if (M.indexOf('cadeira') >= 0 || M.indexOf('cadeiraVazia') >= 0) {
        c.fillStyle = '#4a2c1c'; c.fillRect(600, 322, 46, 40); c.fillRect(604, 280, 38, 46);
        c.fillStyle = '#2b1a10'; c.fillRect(606, 362, 6, 26); c.fillRect(636, 362, 6, 26);
        if (M.indexOf('cadeiraVazia') >= 0) { c.fillStyle = 'rgba(240,236,226,0.5)'; c.fillRect(602, 318, 42, 6); c.fillRect(606, 278, 34, 4); }
      }
      if (M.indexOf('colchonete') >= 0) { c.fillStyle = '#3b5f8a'; c.fillRect(120, 392, 120, 14); c.fillStyle = '#6e6e78'; c.fillRect(250, 380, 12, 26); }
      if (M.indexOf('espectador') >= 0) {
        c.fillStyle = 'rgba(10,10,14,0.9)';
        c.beginPath(); c.arc(760, 246, 9, 0, Math.PI * 2); c.fill();
        c.fillRect(750, 254, 20, 30);
        c.fillStyle = '#6e6e72'; c.fillRect(749, 236, 22, 5);
      }
      if (M.indexOf('bone') >= 0) { c.fillStyle = '#7a7a80'; c.beginPath(); c.arc(330, 356, 10, Math.PI, 0); c.fill(); c.fillRect(330, 354, 16, 3); }
      if (M.indexOf('tripe') >= 0) { c.strokeStyle = '#1b1b20'; c.lineWidth = 2; c.beginPath(); c.moveTo(700, 400); c.lineTo(712, 340); c.lineTo(724, 400); c.stroke(); c.fillStyle = '#0d0d12'; c.fillRect(704, 326, 16, 22); c.fillStyle = '#ff4d4d'; c.fillRect(708, 330, 3, 3); }
      if (M.indexOf('live') >= 0) { c.fillStyle = 'rgba(8,6,12,0.75)'; c.fillRect(760, 40, 160, 120); c.fillStyle = '#ff4d6d'; c.font = 'bold 12px sans-serif'; c.textAlign = 'left'; c.fillText('● AO VIVO', 772, 60); c.fillStyle = '#ffd36b'; for (let k = 0; k < 6; k++) c.fillText('♥', 780 + (k % 3) * 40, 86 + (k >> 1) * 22); }
      if (M.indexOf('paginas') >= 0) { c.fillStyle = 'rgba(236,230,214,0.85)'; for (let k = 0; k < 40; k++) c.fillRect((k * 97) % 940, 400 + (k * 13) % 50, 14, 10); }
      if (M.indexOf('rachadura') >= 0) {
        c.strokeStyle = 'rgba(240,250,255,0.85)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(470, 0); c.lineTo(486, 120); c.lineTo(462, 210); c.lineTo(492, 330); c.lineTo(470, 460); c.stroke();
      }
    }
    c.restore();
  },

  img(src) {
    this._imgs = this._imgs || {};
    if (!this._imgs[src]) { const im = new Image(); im.src = typeof assetUrl === 'function' ? assetUrl(src) : src; this._imgs[src] = im; }
    return this._imgs[src];
  },

  /* a lâmpada que balança no ginásio (desenhada por cima, na tela) */
  desenha(ctx, g, chave) {
    const m = this.info(chave);
    if (!m || !m.marcas || m.marcas.indexOf('lampada') < 0) return;
    const a = Math.sin((g.time || 0) * 0.02) * 0.35;
    const x = 480 + Math.sin(a) * 160;
    const grd = ctx.createRadialGradient(x, 120, 10, x, 380, 320);
    grd.addColorStop(0, 'rgba(255,236,170,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = 'rgba(40,40,44,0.9)';
    ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(x, 110); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - 6, 108, 12, 8);
  },
};
