/* Cenas do Capítulo 1: fundo do palco (já repintado por palcos.js), retrato,
   placa do nome e a fala, letra por letra. Também desenha as linhas especiais
   do roteiro: rubrica (TELA), cartão grande, tela do celular, lampejo de pó,
   a cena do pó, a escolha CONTAR / FICAR QUIETO e o LIGAR da fase 22.
   Avança com Enter, Espaço, clique, toque ou o botão A do controle. */
const HoraCena = {
  RETRATO: {
    T: 't', 'T jovem': 't', Jess: 'jess', Lzin: 'lzinn', 'Kauê': 'kaue', Dante: 'dante', Urbano: 'urbano', Lyra: 'lyra',
    'Dev Sênior': 'dev-senior', 'Dev Veterano': 'dev-veterano', Vigilante: 'thl', 'Hora Morta': 'hora-morta',
    'Captcha Guard': 'captcha-guard', Cracker: 'cracker', Larper: 'larper', Hacker: 'hacker', 'Cyber-Psicopata': 'cyber-psicopata',
    'A Ansiedade': 't', 'A Culpa': 't', 'A Fuga': 't', 'O Orgulho': 't', 'O Espelho': 't', Sombras: 't',
  },
  SOMBRA: { 'A Ansiedade': 1, 'A Culpa': 1, 'A Fuga': 1, 'O Orgulho': 1, 'O Espelho': 1, Sombras: 1 },
  imgs: {},

  R() { return typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO : null; },

  /* lado: 'antes' | 'depois' | 'entre' (com n = número da luta, 1..) | 'abertura' | 'ficar' | 'mascara' | 'pos' */
  linhas(id, lado, n) {
    const R = this.R();
    if (!R) return [];
    if (lado === 'abertura') return (R.abertura || []).slice();
    if (lado === 'ficar' || lado === 'mascara' || lado === 'pos') return (R[lado] || []).slice();
    const f = R.fases && R.fases[id];
    if (!f) return [];
    if (lado === 'entre') return ((f.entre || {})[n] || []).slice();
    return (f[lado] || []).slice();
  },

  img(src) {
    if (!src) return null;
    if (this.imgs[src]) return this.imgs[src];
    const im = new Image();
    im.src = (typeof assetUrl === 'function') ? assetUrl(src) : src;
    this.imgs[src] = im;
    return im;
  },

  suave() {
    return typeof Profile !== 'undefined' && (Profile.reducedMotion() || (Profile.data && Profile.data.settings && Profile.data.settings.shake === false));
  },

  /* opt: { mapa (chave do palco), preto, semPular, depois } */
  play(lista, opt) {
    const o = opt || {};
    const linhas = (lista || []).filter((l) => l && (l.fala || l.tipo));
    const depois = o.depois || function () {};
    if (!linhas.length) { depois(); return; }
    const old = document.getElementById('hora-cena');
    if (old) old.remove();
    const box = document.createElement('div');
    box.id = 'hora-cena';
    box.className = 'hora-cena';
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Cena da história');
    box.appendChild(cv);
    const viva = document.createElement('p');
    viva.className = 'hora-sr';
    viva.setAttribute('aria-live', 'polite');
    box.appendChild(viva);
    const pular = document.createElement('button');
    pular.type = 'button';
    pular.className = 'hora-pular';
    pular.textContent = 'PULAR ▸▸';
    if (o.semPular) pular.hidden = true;
    box.appendChild(pular);
    document.body.appendChild(box);
    const ctx = cv.getContext('2d');
    let i = 0;
    let vis = 0;
    let fechou = false;
    let pausa = false; /* escolha, ligar ou pó em cima */
    let lampejo = 0;
    const fundo = o.preto ? null : (typeof HoraPalcos !== 'undefined' && o.mapa ? HoraPalcos.fundo(o.mapa) : null);
    const linha = () => linhas[i] || null;
    const anunciar = () => {
      const ln = linha();
      if (!ln) return;
      if (ln.fala) viva.textContent = (ln.quem && ln.quem !== 'TELA' ? ln.quem + ': ' : '') + ln.fala;
      else if (ln.tipo === 'celular') viva.textContent = 'Celular: ' + ln.hora + ' ' + (ln.nome || '') + ' ' + (ln.rodape || '');
      if (ln.fala && ln.quem && typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(ln.quem);
      if (ln.tipo === 'celular' && typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('toque');
    };
    /* entra numa linha: as especiais rodam e voltam sozinhas */
    const entrar = () => {
      vis = 0;
      const ln = linha();
      if (!ln) { fechar(); return; }
      if (ln.tipo === 'po') { pausa = true; this.poeira(() => { pausa = false; i += 1; entrar(); }); return; }
      if (ln.tipo === 'lampejo') { lampejo = this.suave() ? 20 : 60; if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('po'); i += 1; entrar(); return; }
      if (ln.tipo === 'escolha') { pausa = true; this.escolha(box, ln, () => { pausa = false; i += 1; entrar(); }); return; }
      if (ln.tipo === 'ligar') { pausa = true; this.ligar(box, () => { pausa = false; i += 1; entrar(); }); return; }
      anunciar();
    };
    const passo = () => {
      if (fechou || pausa) return;
      const ln = linha();
      if (ln && ln.fala && vis < ln.fala.length) { vis = ln.fala.length; return; }
      i += 1;
      entrar();
    };
    const fechar = () => {
      if (fechou) return;
      fechou = true;
      window.removeEventListener('keydown', onKey, true);
      box.remove();
      depois();
    };
    const onKey = (e) => {
      if (pausa) return;
      e.stopPropagation();
      if (e.key === 'Escape' && !o.semPular) { e.preventDefault(); fechar(); return; }
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); passo(); }
    };
    window.addEventListener('keydown', onKey, true);
    cv.addEventListener('pointerup', (e) => { e.preventDefault(); passo(); });
    pular.addEventListener('click', (e) => { e.stopPropagation(); if (!pausa) fechar(); });
    let padA = true;
    const desenha = () => {
      if (fechou || !box.isConnected) return;
      const ln = linha();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#07060a';
      ctx.fillRect(0, 0, 960, 540);
      if (fundo && fundo.pronto) ctx.drawImage(fundo.cv, 0, 0, 960, 540);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, 0, 960, 540);
      if (ln && ln.tipo === 'celular') this.celular(ctx, ln);
      else if (ln && ln.grande) this.cartao(ctx, ln.fala, vis);
      else if (ln && ln.fala) this.caixaFala(ctx, ln, vis);
      if (lampejo > 0) {
        lampejo -= 1;
        ctx.fillStyle = 'rgba(244,240,230,' + Math.min(0.85, lampejo / 40).toFixed(3) + ')';
        ctx.fillRect(0, 0, 960, 540);
      }
      const fala = (ln && ln.fala) || '';
      if (!pausa) {
        if (!this.suave() && vis < fala.length) {
          vis += 1;
          if (vis % 3 === 0 && ln.quem && ln.quem !== 'TELA' && typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(ln.quem);
        } else vis = fala.length;
        const gp = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads()[0] : null;
        const a = !!(gp && gp.buttons[0] && gp.buttons[0].pressed);
        const b = !!(gp && gp.buttons[1] && gp.buttons[1].pressed);
        if (a && !padA) passo();
        if (b && !this._padB && !o.semPular) fechar();
        padA = a; this._padB = b;
      }
      requestAnimationFrame(desenha);
    };
    entrar();
    desenha();
  },

  caixaFala(ctx, ln, vis) {
    const tela = ln.quem === 'TELA';
    const narr = ln.quem === 'NARRADOR';
    if (!tela && !narr) {
      const id = this.RETRATO[ln.quem];
      const sp = id ? this.img('assets/sprites/' + id + '.png') : null;
      if (sp && sp.complete && sp.naturalWidth) {
        ctx.save();
        if (this.SOMBRA[ln.quem]) ctx.filter = 'grayscale(0.6) brightness(0.45) hue-rotate(225deg) saturate(2)';
        else if (ln.quem === 'Dev Sênior' && this._opacSenior != null) ctx.globalAlpha = this._opacSenior;
        ctx.drawImage(sp, 0, 0, 320, 260, 48, 70, 300, 244);
        ctx.restore();
      }
    }
    ctx.fillStyle = tela ? 'rgba(8,6,12,0.8)' : 'rgba(8,6,12,0.9)';
    ctx.fillRect(24, 360, 912, 156);
    ctx.strokeStyle = tela ? '#5a5466' : (narr ? '#d8d0c0' : '#6fe0ff');
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 360, 912, 156);
    if (!tela) {
      const nome = narr ? 'NARRADOR' : (ln.pensa ? ln.quem + ' (pensando)' : ln.quem);
      ctx.font = 'bold 20px sans-serif';
      const w = Math.min(360, ctx.measureText(nome).width + 28);
      ctx.fillStyle = narr ? '#d8d0c0' : '#6fe0ff';
      ctx.fillRect(24, 324, w, 36);
      ctx.fillStyle = '#121018';
      ctx.textAlign = 'left';
      ctx.fillText(nome, 38, 349);
    }
    ctx.fillStyle = tela ? '#cfc8da' : '#f4f0e6';
    ctx.font = (tela || ln.pensa ? 'italic ' : '') + '22px sans-serif';
    ctx.textAlign = 'left';
    const fala = ln.fala.slice(0, vis);
    quebra(ctx, fala, 860).forEach((t, k) => ctx.fillText(t, 40, 400 + k * 29));
    if (vis >= ln.fala.length) {
      ctx.fillStyle = '#8fdfff';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('▸ AVANÇAR', 920, 504);
    }
  },

  cartao(ctx, fala, vis) {
    ctx.fillStyle = 'rgba(4,3,6,0.9)';
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = '#f4f0e6';
    ctx.textAlign = 'center';
    const curto = fala.length <= 8;
    ctx.font = curto ? 'bold 96px monospace' : 'bold 34px sans-serif';
    quebra(ctx, fala.slice(0, Math.max(vis, curto ? fala.length : 0)), 820).forEach((t, k, arr) => ctx.fillText(t, 480, 280 - (arr.length - 1) * 22 + k * 44 + (curto ? 30 : 0)));
  },

  celular(ctx, ln) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, 960, 540);
    const t = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    const tremor = this.suave() ? 0 : Math.sin(t * 60) * 2;
    const x = 380 + tremor, y = 60;
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(x, y, 200, 400);
    ctx.fillStyle = '#1b2633';
    ctx.fillRect(x + 10, y + 20, 180, 360);
    ctx.fillStyle = '#e8f6ff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px monospace';
    ctx.fillText(ln.hora, x + 100, y + 110);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(ln.nome || '', x + 100, y + 170);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#9fb3c8';
    quebra(ctx, ln.rodape || '', 160).forEach((s, k) => ctx.fillText(s, x + 100, y + 210 + k * 18));
    ctx.fillStyle = '#3ddc84';
    ctx.beginPath(); ctx.arc(x + 60, y + 330, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5a5a';
    ctx.beginPath(); ctx.arc(x + 140, y + 330, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8f6ff';
    ctx.font = '11px sans-serif';
    ctx.fillText('ATENDER', x + 60, y + 368);
    ctx.fillText('RECUSAR', x + 140, y + 368);
  },

  /* CONTAR / FICAR QUIETO: ficar quieto não pune — os amigos esperam e a escolha volta */
  escolha(box, ln, depois) {
    const opcoes = ln.opcoes || ['CONTAR', 'FICAR QUIETO'];
    HoraUI.escolha({
      pai: box,
      texto: '',
      opcoes: opcoes.map((rot, k) => ({ rotulo: rot, fn: () => {
        if (k === 0) { depois(); return; }
        HoraUI.aviso({ pai: box, texto: '(' + (ln.espera || '...') + ')', botao: 'CONTINUAR', fn: () => this.escolha(box, ln, depois) });
      } })),
    });
  },

  /* LIGAR (fase 22): segurar 3 s em cada amigo; soltar não faz nada de ruim */
  ligar(box, depois) {
    const R = this.R() || {};
    const lista = (R.ligacoes || []).slice();
    const feitos = new Set();
    const wrap = document.createElement('div');
    wrap.className = 'hora-ligar';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Ligar para os amigos');
    const titulo = document.createElement('p');
    titulo.className = 'hora-ligar-t';
    titulo.textContent = 'Segure LIGAR 3 s em cada contato.';
    wrap.appendChild(titulo);
    const resp = document.createElement('p');
    resp.className = 'hora-ligar-r';
    resp.setAttribute('aria-live', 'polite');
    const grade = document.createElement('div');
    grade.className = 'hora-ligar-g';
    wrap.appendChild(grade);
    wrap.appendChild(resp);
    const seguir = document.createElement('button');
    seguir.type = 'button';
    seguir.className = 'hora-btn';
    seguir.textContent = 'CONTINUAR';
    seguir.hidden = true;
    wrap.appendChild(seguir);
    box.appendChild(wrap);
    let segurando = null;
    let t0 = 0;
    const cor = () => { box.style.filter = 'grayscale(' + (1 - feitos.size / Math.max(1, lista.length)).toFixed(2) + ')'; };
    cor();
    const botoes = lista.map((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hora-contato';
      b.innerHTML = '<i style="background-image:url(' + (typeof assetUrl === 'function' ? assetUrl('assets/sprites/' + c.id + '.png') : 'assets/sprites/' + c.id + '.png') + ')"></i><b>' + c.quem + '</b><span class="hora-barra"><span></span></span>';
      const ini = (e) => { if (e) e.preventDefault(); if (feitos.has(c.id)) return; segurando = { c, b }; t0 = performance.now(); };
      const fim = () => { if (segurando && segurando.b === b) { segurando = null; b.querySelector('.hora-barra span').style.width = '0%'; } };
      b.addEventListener('pointerdown', ini);
      b.addEventListener('pointerup', fim);
      b.addEventListener('pointerleave', fim);
      b.addEventListener('pointercancel', fim);
      b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); ini(); } });
      b.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') fim(); });
      grade.appendChild(b);
      return b;
    });
    let pad = false;
    let foco = 0;
    if (botoes[0]) botoes[0].focus();
    const loop = () => {
      if (!wrap.isConnected) return;
      const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
      if (gp) {
        const a = !!(gp.buttons[0] && gp.buttons[0].pressed);
        const dir = (gp.buttons[15] && gp.buttons[15].pressed) || (gp.axes[0] > 0.6) ? 1 : ((gp.buttons[14] && gp.buttons[14].pressed) || (gp.axes[0] < -0.6) ? -1 : 0);
        if (dir && !this._ldir) { foco = Math.max(0, Math.min(botoes.length - 1, foco + dir)); botoes[foco].focus(); }
        this._ldir = dir;
        if (a && !pad && !seguir.hidden && document.activeElement === seguir) seguir.click();
        else if (a && !pad && botoes[foco] && !feitos.has(lista[foco].id)) { segurando = { c: lista[foco], b: botoes[foco] }; t0 = performance.now(); }
        if (!a && pad && segurando) { segurando.b.querySelector('.hora-barra span').style.width = '0%'; segurando = null; }
        pad = a;
      }
      if (segurando) {
        const k = Math.min(1, (performance.now() - t0) / 3000);
        segurando.b.querySelector('.hora-barra span').style.width = Math.round(k * 100) + '%';
        box.style.setProperty('--pulso', (1 + k * 2).toFixed(2));
        if (typeof AudioSys !== 'undefined' && AudioSys.storyFx && Math.floor(k * 6) !== this._bat) { this._bat = Math.floor(k * 6); AudioSys.storyFx('tique'); }
        if (k >= 1) {
          const { c, b } = segurando;
          segurando = null;
          feitos.add(c.id);
          b.classList.add('ok');
          resp.textContent = c.quem + ': ' + c.fala;
          if (typeof AudioSys !== 'undefined' && AudioSys.storyVoz) AudioSys.storyVoz(c.quem);
          cor();
          if (feitos.size >= lista.length) { seguir.hidden = false; seguir.focus(); }
        }
      }
      requestAnimationFrame(loop);
    };
    seguir.addEventListener('click', () => { box.style.filter = ''; wrap.remove(); depois(); });
    loop();
  },

  poeira(depois) {
    const suave = this.suave();
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('po');
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.className = 'hora-poeira';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const fundo = typeof HoraPalcos !== 'undefined' ? HoraPalcos.fundo('oficina-passado') : null;
    const sp = this.img('assets/sprites/dev-senior.png');
    const graos = [];
    const pronto = () => sp.complete && sp.naturalWidth;
    const armar = () => {
      const tmp = document.createElement('canvas');
      tmp.width = 320; tmp.height = 260;
      const g = tmp.getContext('2d');
      g.drawImage(sp, 0, 0, 320, 260, 0, 0, 320, 260);
      let d;
      try { d = g.getImageData(0, 0, 320, 260).data; } catch (e) { return; }
      for (let y = 0; y < 260; y += 2) {
        for (let x = 0; x < 320; x += 2) {
          const k = (y * 320 + x) * 4;
          if (d[k + 3] < 40) continue;
          /* fica branco dos pés pra cima: quem está mais embaixo sai primeiro */
          graos.push({ x: 340 + x * (280 / 320), y: 200 + y * (228 / 260), vx: 0.3 + Math.random() * 0.7, vy: -0.15 - Math.random() * 0.5, r: d[k], g: d[k + 1], b: d[k + 2], a: 1, solta: (260 - y) * 0.55 + Math.random() * 12 });
        }
      }
    };
    let q = 0;
    let armou = false;
    const total = suave ? 110 : 220;
    const desenha = () => {
      q += 1;
      ctx.fillStyle = '#120c08';
      ctx.fillRect(0, 0, 960, 540);
      if (fundo && fundo.pronto) ctx.drawImage(fundo.cv, 0, 0, 960, 540);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, 0, 960, 540);
      if (!armou && pronto()) { armar(); armou = true; }
      if (suave) {
        ctx.globalAlpha = Math.max(0, 1 - q / 90);
        if (pronto()) ctx.drawImage(sp, 0, 0, 320, 260, 340, 200, 280, 228);
        ctx.globalAlpha = 1;
      } else {
        const t = q - 30;
        graos.forEach((p) => {
          if (t > p.solta) { p.x += p.vx; p.y += p.vy; p.a *= 0.99; }
          const branco = Math.min(1, Math.max(0, (t - p.solta + 40) / 40));
          const r = p.r + (240 - p.r) * branco, g = p.g + (236 - p.g) * branco, b = p.b + (226 - p.b) * branco;
          ctx.fillStyle = 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + p.a.toFixed(3) + ')';
          ctx.fillRect(p.x, p.y, 2, 2);
        });
      }
      if (q < total) requestAnimationFrame(desenha);
      else { cv.remove(); depois(); }
    };
    desenha();
  },

  /* ---------- galeria e revanchas: teclado, controle, clique e toque ---------- */
  galeria() {
    const R = this.R() || { coletaveis: [] };
    const p = typeof HoraModo !== 'undefined' ? HoraModo.ler() : { coletados: [] };
    const itens = R.coletaveis || [];
    const aberto = (c) => (p.coletados || []).indexOf(c.id) >= 0;
    const tela = this.painel('hora-galeria', 'COLECIONÁVEIS · ' + itens.filter(aberto).length + '/' + itens.length);
    let sel = 0;
    const fundo = typeof HoraPalcos !== 'undefined' ? HoraPalcos.fundo('oficina-4h') : null;
    const desenha = () => {
      const ctx = tela.ctx;
      ctx.fillStyle = '#100c14';
      ctx.fillRect(0, 0, 960, 540);
      if (fundo && fundo.pronto) ctx.drawImage(fundo.cv, 0, 0, 960, 540);
      ctx.fillStyle = 'rgba(8,6,12,0.55)';
      ctx.fillRect(0, 0, 960, 540);
      itens.forEach((c, k) => this.icone(ctx, c, 24 + (k % 8) * 116, 64 + Math.floor(k / 8) * 82, k === sel, aberto(c)));
      const c = itens[sel];
      ctx.fillStyle = 'rgba(8,6,12,0.9)';
      ctx.fillRect(24, 360, 912, 156);
      ctx.strokeStyle = '#6fe0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 360, 912, 156);
      ctx.fillStyle = '#f4f0e6';
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'left';
      const texto = c && aberto(c) ? (c.tipo + ' ' + c.id + ' — ' + c.texto) : 'Ainda não encontrado. Fase ' + (c ? c.fase : '') + ': cumpra um bônus ou ache a caça no mapa.';
      quebra(ctx, texto, 860).forEach((t, k) => ctx.fillText(t, 40, 400 + k * 29));
      tela.viva.textContent = texto;
    };
    tela.mover = (dx, dy) => { sel = Math.max(0, Math.min(itens.length - 1, sel + dx + dy * 8)); desenha(); };
    tela.clique = (x, y) => {
      const col = Math.floor((x - 24) / 116);
      const row = Math.floor((y - 64) / 82);
      const k = row * 8 + col;
      if (col >= 0 && col < 8 && row >= 0 && k < itens.length) { sel = k; desenha(); }
    };
    desenha();
    const fn = fundo && !fundo.pronto ? setInterval(() => { if (fundo.pronto) { clearInterval(fn); if (tela.vivo()) desenha(); } }, 120) : null;
  },

  revanchas() {
    const lista = typeof HORA_REVANCHE !== 'undefined' ? HORA_REVANCHE : [];
    const p = typeof HoraModo !== 'undefined' ? HoraModo.ler() : { coletados: [] };
    const tela = this.painel('hora-revancha-box', 'REVANCHAS · a mesma vida, a IA sobe um grau');
    let sel = 0;
    const livre = (r) => (p.feitos || []).indexOf(r.fase) >= 0;
    const desenha = () => {
      const ctx = tela.ctx;
      ctx.fillStyle = '#100c14';
      ctx.fillRect(0, 0, 960, 540);
      lista.forEach((r, k) => {
        const y = 70 + k * 52;
        ctx.fillStyle = k === sel ? '#6fe0ff' : 'rgba(28,24,36,0.9)';
        ctx.fillRect(36, y, 888, 44);
        ctx.fillStyle = k === sel ? '#121018' : (livre(r) ? '#f4f0e6' : '#6a6478');
        ctx.font = '19px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(((p.coletados || []).indexOf(r.id) >= 0 ? '★ ' : '') + r.nome + (livre(r) ? '' : '  🔒 termine a fase ' + r.fase), 52, y + 29);
      });
      const r = lista[sel];
      tela.viva.textContent = r ? r.nome : '';
    };
    const abrir = () => {
      const r = lista[sel];
      if (!r || !livre(r) || typeof HoraModo === 'undefined') return;
      tela.fechar();
      HoraModo.revancha(r);
    };
    tela.mover = (dx, dy) => { sel = Math.max(0, Math.min(lista.length - 1, sel + dy + dx)); desenha(); };
    tela.ok = abrir;
    tela.clique = (x, y) => {
      const k = Math.floor((y - 70) / 52);
      if (k >= 0 && k < lista.length) { if (k === sel) abrir(); else { sel = k; desenha(); } }
    };
    desenha();
  },

  /* painel em tela cheia com canvas, botão VOLTAR e as quatro formas de entrada */
  painel(id, titulo) {
    const velho = document.getElementById(id);
    if (velho) velho.remove();
    const box = document.createElement('div');
    box.id = id;
    box.className = 'hora-painel';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', titulo);
    const top = document.createElement('div');
    top.className = 'hora-painel-top';
    const h = document.createElement('h2');
    h.textContent = titulo;
    const voltar = document.createElement('button');
    voltar.type = 'button';
    voltar.className = 'hora-btn';
    voltar.textContent = '◂ VOLTAR';
    top.appendChild(voltar);
    top.appendChild(h);
    box.appendChild(top);
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    box.appendChild(cv);
    const viva = document.createElement('p');
    viva.className = 'hora-sr';
    viva.setAttribute('aria-live', 'polite');
    box.appendChild(viva);
    document.body.appendChild(box);
    const tela = { ctx: cv.getContext('2d'), viva, mover: () => {}, ok: () => {}, clique: () => {}, vivo: () => box.isConnected };
    const onKey = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); tela.fechar(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); tela.mover(1, 0); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); tela.mover(-1, 0); }
      if (e.key === 'ArrowDown') { e.preventDefault(); tela.mover(0, 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); tela.mover(0, -1); }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement !== voltar) { e.preventDefault(); tela.ok(); }
    };
    tela.fechar = () => { window.removeEventListener('keydown', onKey, true); box.remove(); };
    window.addEventListener('keydown', onKey, true);
    voltar.addEventListener('click', () => tela.fechar());
    cv.addEventListener('pointerup', (e) => {
      const r = cv.getBoundingClientRect();
      tela.clique((e.clientX - r.left) * (960 / r.width), (e.clientY - r.top) * (540 / r.height));
    });
    let prev = { a: true, b: true, d: 0 };
    const pad = () => {
      if (!box.isConnected) return;
      const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
      if (gp) {
        const a = !!(gp.buttons[0] && gp.buttons[0].pressed);
        const b = !!(gp.buttons[1] && gp.buttons[1].pressed);
        const dx = (gp.buttons[15] && gp.buttons[15].pressed) || gp.axes[0] > 0.6 ? 1 : ((gp.buttons[14] && gp.buttons[14].pressed) || gp.axes[0] < -0.6 ? -1 : 0);
        const dy = (gp.buttons[13] && gp.buttons[13].pressed) || gp.axes[1] > 0.6 ? 1 : ((gp.buttons[12] && gp.buttons[12].pressed) || gp.axes[1] < -0.6 ? -1 : 0);
        const d = dx * 10 + dy;
        if (d && d !== prev.d) tela.mover(dx, dy);
        if (a && !prev.a) tela.ok();
        if (b && !prev.b) { tela.fechar(); return; }
        prev = { a, b, d };
      }
      requestAnimationFrame(pad);
    };
    pad();
    voltar.focus();
    return tela;
  },

  icone(ctx, c, x, y, sel, aberto) {
    ctx.fillStyle = sel ? '#6fe0ff' : 'rgba(8,6,12,0.78)';
    ctx.fillRect(x, y, 104, 70);
    ctx.strokeStyle = sel ? '#f4f0e6' : '#3a3348';
    ctx.strokeRect(x, y, 104, 70);
    const ox = x + 30;
    const oy = y + 12;
    ctx.globalAlpha = aberto ? 1 : 0.35;
    if (c.tipo === 'Bilhete') {
      ctx.fillStyle = '#f2d56b'; ctx.fillRect(ox, oy, 40, 46);
      ctx.fillStyle = '#8a7040'; ctx.fillRect(ox + 6, oy + 10, 28, 2); ctx.fillRect(ox + 6, oy + 18, 22, 2); ctx.fillRect(ox + 6, oy + 26, 26, 2);
    } else if (c.tipo === 'Foto') {
      ctx.fillStyle = '#f4f0e6'; ctx.fillRect(ox, oy, 42, 48);
      ctx.fillStyle = '#3a6ea5'; ctx.fillRect(ox + 4, oy + 4, 34, 26);
      ctx.fillStyle = '#121018'; ctx.fillRect(ox + 14, oy + 34, 14, 8);
    } else if (c.tipo === 'Recado') {
      ctx.fillStyle = '#1a1c24'; ctx.fillRect(ox - 4, oy + 10, 50, 28);
      ctx.fillStyle = '#6fe0ff';
      for (let k = 0; k < 7; k++) ctx.fillRect(ox + k * 6, oy + 28 - (k % 3) * 6, 3, 8 + (k % 3) * 5);
    } else {
      ctx.fillStyle = '#8c3a3a'; ctx.fillRect(ox, oy, 42, 48);
      ctx.fillStyle = '#f4f0e6'; ctx.fillRect(ox + 8, oy + 4, 30, 40);
      ctx.fillStyle = '#8c3a3a'; ctx.fillRect(ox + 12, oy + 12, 20, 2); ctx.fillRect(ox + 12, oy + 20, 16, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = sel ? '#121018' : '#f4f0e6';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(aberto ? c.id : '?', x + 6, y + 64);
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
