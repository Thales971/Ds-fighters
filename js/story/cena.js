/* Cena do capítulo: fundo do mapa, retrato do lutador, placa do nome e texto.
   As falas vêm do roteiro, sem rubrica. */
const HoraCena = {
  RETRATO: {
    T: 't', Jess: 'jess', Lzin: 'lzinn', 'Kauê': 'kaue', Dante: 'dante', Urbano: 'urbano', Lyra: 'lyra',
    'Dev Sênior': 'dev-senior', 'Dev Veterano': 'dev-veterano', Vigilante: 'thl', 'Hora Morta': 'hora-morta',
    'Captcha Guard': 'captcha-guard', Cracker: 'cracker', Larper: 'larper', Hacker: 'hacker',
  },
  imgs: {},

  linhas(id, lado) {
    const R = typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO : null;
    if (!R) return [];
    if (lado === 'ficar') return R.ficar || [];
    if (lado === 'mascara') return (R.mascara || []).concat(R.epilogo || []);
    if (lado === 'pos') return (R.pos || []).concat([{ quem: 'TELA', fala: R.posCartao || '' }]);
    const f = (R.fases || []).find((x) => x.id === id);
    if (!f) return [];
    const base = f[lado] || [];
    if (id === 1 && lado === 'antes') return (R.abertura || []).concat(base);
    if (id === 30 && lado === 'depois') return base.concat(R.epilogo || [], R.pos || [], [{ quem: 'TELA', fala: R.posCartao || '' }]);
    return base;
  },

  img(src) {
    if (!src) return null;
    if (this.imgs[src]) return this.imgs[src];
    const im = new Image();
    im.src = (typeof assetUrl === 'function') ? assetUrl(src) : src;
    this.imgs[src] = im;
    return im;
  },

  fundo(mapa, faseId) {
    if (faseId === 24) return 'assets/story/cenas/cena_poeira.jpg';
    if (faseId === 30) return 'assets/story/cenas/cena_final.jpg';
    if (faseId === 1) return 'assets/story/cenas/cena_terminal.jpg';
    if (mapa && mapa !== 'quarto-t' && mapa !== 'sesi-patio') return 'assets/maps/v21/' + mapa + '-far.png';
    return 'assets/story/cenas/cena_terminal.jpg';
  },

  suave() {
    return typeof Profile !== 'undefined' && (Profile.reducedMotion() || (Profile.data && Profile.data.settings && Profile.data.settings.shake === false));
  },

  play(lista, opt) {
    const linhas = (lista || []).filter((l) => l && (l.fala || l.tipo));
    const depois = (opt && opt.depois) || function () {};
    if (!linhas.length) { depois(); return; }
    const faseId = opt && opt.faseId;
    const mapa = opt && opt.mapa;
    let box = document.getElementById('hora-cena');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hora-cena';
      box.style.cssText = 'position:fixed;inset:0;z-index:42;background:#07060a;';
      document.body.appendChild(box);
    }
    box.textContent = '';
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated;background:#07060a;';
    cv.setAttribute('role', 'dialog');
    box.appendChild(cv);
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    let i = 0;
    let vis = 0;
    let fechou = false;
    const linha = () => linhas[i] || null;
    const completa = () => { const ln = linha(); if (ln && ln.fala) vis = ln.fala.length; };
    const passo = () => {
      const ln = linha();
      if (ln && ln.tipo === 'po') { i += 1; this.poeira(() => passo()); return; }
      if (ln && ln.fala && vis < ln.fala.length) { completa(); return; }
      i += 1;
      vis = 0;
      if (!linha()) { fechar(); return; }
      if (linha().tipo === 'po') { passo(); return; }
      if (typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(linha().quem);
    };
    const fechar = () => {
      if (fechou) return;
      fechou = true;
      window.removeEventListener('keydown', onKey);
      box.remove();
      depois();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); passo(); }
    };
    window.addEventListener('keydown', onKey);
    cv.addEventListener('click', passo);
    const desenha = () => {
      if (fechou || !box.isConnected) return;
      const ln = linha();
      if (ln && ln.tipo === 'po') { passo(); return; }
      const srcFundo = this.fundo(mapa, faseId);
      const bg = this.img(srcFundo);
      const meio = srcFundo.indexOf('-far.png') > 0 ? this.img(srcFundo.replace('-far.png', '-mid.png')) : null;
      ctx.fillStyle = '#07060a';
      ctx.fillRect(0, 0, 960, 540);
      if (bg && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, 960, 540);
      if (meio && meio.complete && meio.naturalWidth) ctx.drawImage(meio, 0, 0, 960, 540);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, 0, 960, 540);
      if (ln && ln.quem && ln.quem !== 'TELA' && ln.quem !== 'NARRADOR') {
        const id = this.RETRATO[ln.quem];
        const sp = id ? this.img('assets/sprites/' + id + '.png') : null;
        if (sp && sp.complete && sp.naturalWidth) {
          ctx.drawImage(sp, 0, 0, 320, 220, 48, 88, 300, 206);
        }
      }
      ctx.fillStyle = 'rgba(8,6,12,0.88)';
      ctx.fillRect(24, 360, 912, 156);
      ctx.strokeStyle = '#6fe0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 360, 912, 156);
      if (ln && ln.quem) {
        ctx.fillStyle = '#6fe0ff';
        ctx.fillRect(24, 324, Math.min(280, 24 + ln.quem.length * 16), 36);
        ctx.fillStyle = '#121018';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(ln.quem, 36, 349);
      }
      const fala = (ln && ln.fala) || '';
      if (!this.suave() && vis < fala.length) {
        vis += 1;
        if (vis % 2 === 0 && typeof AudioSys !== 'undefined' && AudioSys.storyVoz && ln) AudioSys.storyVoz(ln.quem);
      } else vis = fala.length;
      ctx.fillStyle = '#f4f0e6';
      ctx.font = '22px sans-serif';
      const texto = fala.slice(0, vis);
      const linhasTxt = quebra(ctx, texto, 860);
      linhasTxt.forEach((t, k) => ctx.fillText(t, 40, 408 + k * 30));
      ctx.fillStyle = '#8fdfff';
      ctx.font = '14px sans-serif';
      ctx.fillText(vis < fala.length ? '' : 'AVANÇAR', 820, 496);
      const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
      const ok = !!(gp && gp.buttons[0] && gp.buttons[0].pressed);
      if (ok && !this._pad) passo();
      this._pad = ok;
      requestAnimationFrame(desenha);
    };
    const ln0 = linha();
    if (ln0 && ln0.tipo === 'po') this.poeira(() => { i = 1; desenha(); });
    else desenha();
  },

  poeira(depois) {
    const suave = this.suave();
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('po');
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:46;background:#1a120c;image-rendering:pixelated;';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const bg = this.img('assets/maps/v21/oficina-senai-far.png');
    const mid = this.img('assets/maps/v21/oficina-senai-mid.png');
    const sp = this.img('assets/sprites/dev-senior.png');
    const graos = [];
    const pronto = () => sp.complete && sp.naturalWidth;
    const armar = () => {
      const tmp = document.createElement('canvas');
      tmp.width = 320; tmp.height = 260;
      const g = tmp.getContext('2d');
      g.drawImage(sp, 0, 0, 320, 260, 0, 0, 320, 260);
      const d = g.getImageData(0, 0, 320, 260).data;
      for (let y = 0; y < 260; y += 2) {
        for (let x = 0; x < 320; x += 2) {
          const a = d[(y * 320 + x) * 4 + 3];
          if (a < 40) continue;
          const i = (y * 320 + x) * 4;
          graos.push({
            x: 340 + x * (280 / 320), y: 200 + y * (228 / 260),
            vx: 0.35 + Math.random() * 0.8, vy: -0.15 - Math.random() * 0.55,
            r: d[i], g: d[i + 1], b: d[i + 2], a: 1,
          });
        }
      }
    };
    let quadro = 0;
    let armou = false;
    const desenha = () => {
      quadro += 1;
      ctx.fillStyle = '#120c08';
      ctx.fillRect(0, 0, 960, 540);
      if (bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, 960, 540);
      if (mid.complete && mid.naturalWidth) ctx.drawImage(mid, 0, 0, 960, 540);
      if (!armou && pronto()) { armar(); armou = true; }
      if (suave) {
        ctx.globalAlpha = Math.max(0, 1 - quadro / 90);
        if (pronto()) ctx.drawImage(sp, 0, 0, 320, 260, 340, 200, 280, 228);
        ctx.globalAlpha = 1;
      } else       if (quadro < 28 && pronto()) {
        ctx.drawImage(sp, 0, 0, 320, 260, 340, 200, 280, 228);
      } else {
        graos.forEach((p) => {
          p.x += p.vx; p.y += p.vy; p.a *= 0.992;
          ctx.fillStyle = 'rgba(' + p.r + ',' + p.g + ',' + p.b + ',' + p.a + ')';
          ctx.fillRect(p.x, p.y, 2, 2);
        });
      }
      if (quadro < (suave ? 100 : 170)) requestAnimationFrame(desenha);
      else { cv.remove(); depois(); }
    };
    desenha();
  },

  galeria() {
    const R = typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO : { coletaveis: [] };
    const p = typeof HoraModo !== 'undefined' ? HoraModo.ler() : { feitos: [] };
    const feitos = p.feitos || [];
    let box = document.getElementById('hora-galeria');
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'hora-galeria';
    box.style.cssText = 'position:fixed;inset:0;z-index:44;background:#07060a;display:flex;';
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated;';
    box.appendChild(cv);
    document.body.appendChild(box);
    const ctx = cv.getContext('2d');
    let sel = 0;
    const itens = R.coletaveis || [];
    const aberto = (c) => feitos.indexOf(c.fase) >= 0 || ((p.coletados || []).indexOf(c.id) >= 0);
    const desenha = () => {
      ctx.fillStyle = '#100c14';
      ctx.fillRect(0, 0, 960, 540);
      ctx.fillStyle = '#f4f0e6';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('COLECIONÁVEIS', 24, 36);
      itens.forEach((c, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const x = 24 + col * 114;
        const y = 56 + row * 78;
        ctx.fillStyle = i === sel ? '#6fe0ff' : '#241c30';
        ctx.fillRect(x, y, 104, 68);
        ctx.fillStyle = aberto(c) ? '#121018' : '#6a6478';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(c.id, x + 10, y + 28);
        ctx.font = '12px sans-serif';
        ctx.fillText(aberto(c) ? c.tipo : '???', x + 10, y + 48);
      });
      const c = itens[sel];
      ctx.fillStyle = '#16121c';
      ctx.fillRect(24, 300, 912, 200);
      ctx.strokeStyle = '#6fe0ff';
      ctx.strokeRect(24, 300, 912, 200);
      ctx.fillStyle = '#f4f0e6';
      ctx.font = '18px sans-serif';
      const texto = c && aberto(c) ? (c.tipo + ' ' + c.id + ' — ' + c.texto) : 'Ainda não encontrado.';
      quebra(ctx, texto, 860).forEach((t, k) => ctx.fillText(t, 40, 340 + k * 26));
    };
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); window.removeEventListener('keydown', onKey); box.remove(); return; }
      if (e.key === 'ArrowRight') sel = Math.min(itens.length - 1, sel + 1);
      if (e.key === 'ArrowLeft') sel = Math.max(0, sel - 1);
      if (e.key === 'ArrowDown') sel = Math.min(itens.length - 1, sel + 8);
      if (e.key === 'ArrowUp') sel = Math.max(0, sel - 8);
      desenha();
    };
    window.addEventListener('keydown', onKey);
    desenha();
    const ler = () => {
      if (!box.isConnected) return;
      const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
      if (gp) {
        const dir = (gp.buttons[15] && gp.buttons[15].pressed) ? 1 : ((gp.buttons[14] && gp.buttons[14].pressed) ? -1 : 0);
        const sair = gp.buttons[1] && gp.buttons[1].pressed;
        if (dir && !this._gdir) { sel = Math.max(0, Math.min(itens.length - 1, sel + dir)); desenha(); }
        this._gdir = dir;
        if (sair && !this._gsair) { window.removeEventListener('keydown', onKey); box.remove(); return; }
        this._gsair = sair;
      }
      requestAnimationFrame(ler);
    };
    ler();
  },
};

function quebra(ctx, texto, largura) {
  const palavras = String(texto || '').split(' ');
  const linhas = [];
  let linha = '';
  palavras.forEach((w) => {
    const t = linha ? linha + ' ' + w : w;
    if (ctx.measureText(t).width > largura && linha) { linhas.push(linha); linha = w; }
    else linha = t;
  });
  if (linha) linhas.push(linha);
  return linhas.slice(0, 4);
}
