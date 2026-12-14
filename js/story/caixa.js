/* Caixas do Capítulo 1 (aviso, dificuldade, objetivo, resultado, escolhas).
   Uma só peça para todas: setas/Tab movem, Enter/Espaço/A escolhem,
   Esc/B voltam, clique e toque funcionam. A tecla não vaza para o mapa. */
const HoraUI = {
  pilha: [],

  aberta() { return this.pilha.length > 0; },

  /* o: { titulo, texto, html, opcoes: [{ rotulo, fn, desc, foco }], voltar, pai, classe } */
  escolha(o) {
    const box = document.createElement('div');
    box.className = 'hora-modal' + (o.classe ? ' ' + o.classe : '');
    const card = document.createElement('div');
    card.className = 'hora-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    if (o.titulo) {
      const h = document.createElement('h2');
      h.textContent = o.titulo;
      card.appendChild(h);
      card.setAttribute('aria-label', o.titulo);
    }
    if (o.texto) {
      const p = document.createElement('p');
      p.className = 'hora-texto';
      p.textContent = o.texto;
      card.appendChild(p);
    }
    if (o.html) {
      const d = document.createElement('div');
      d.className = 'hora-html';
      d.innerHTML = o.html;
      card.appendChild(d);
    }
    const lista = document.createElement('div');
    lista.className = 'hora-opcoes';
    card.appendChild(lista);
    box.appendChild(card);
    let fechou = false;
    const fechar = () => {
      if (fechou) return;
      fechou = true;
      window.removeEventListener('keydown', onKey, true);
      box.remove();
      this.pilha = this.pilha.filter((x) => x !== fechar);
    };
    const botoes = (o.opcoes || []).map((op) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hora-btn' + (op.fraco ? ' fraco' : '') + (op.classe ? ' ' + op.classe : '');
      b.textContent = op.rotulo;
      if (op.desc) {
        const s = document.createElement('small');
        s.textContent = op.desc;
        b.appendChild(s);
      }
      if (op.desabilitado) b.disabled = true;
      b.addEventListener('click', () => {
        if (fechou || b.disabled) return;
        if (typeof AudioSys !== 'undefined' && AudioSys.select) AudioSys.select();
        if (!op.fica) fechar();
        if (op.fn) op.fn(b);
      });
      lista.appendChild(b);
      return b;
    });
    const mover = (d) => {
      const ativos = botoes.filter((b) => !b.disabled);
      if (!ativos.length) return;
      const i = ativos.indexOf(document.activeElement);
      const n = ativos[(i < 0 ? 0 : i + d + ativos.length) % ativos.length];
      n.focus();
      if (typeof AudioSys !== 'undefined' && AudioSys.play) AudioSys.play('menu_move');
    };
    const voltar = () => { if (!o.voltar) return; fechar(); o.voltar(); };
    const onKey = (e) => {
      if (this.pilha[this.pilha.length - 1] !== fechar) return;
      e.stopPropagation();
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); mover(1); return; }
      if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); mover(-1); return; }
      if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); voltar(); return; }
      if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        const alvo = botoes.indexOf(document.activeElement) >= 0 ? document.activeElement : botoes.find((b) => !b.disabled);
        if (alvo) alvo.click();
      }
    };
    window.addEventListener('keydown', onKey, true);
    (o.pai || document.body).appendChild(box);
    this.pilha.push(fechar);
    const primeiro = botoes.find((b, i) => !b.disabled && (o.opcoes[i].foco)) || botoes.find((b) => !b.disabled);
    if (primeiro) primeiro.focus();
    /* controle: direcional move, A escolhe, B volta. Começa "apertado" para
       o A que abriu a caixa não escolher a primeira opção sozinho. */
    let prev = { a: true, b: true, d: 0 };
    const pad = () => {
      if (fechou) return;
      const gp = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads()[0] : null;
      if (gp && this.pilha[this.pilha.length - 1] === fechar) {
        const a = !!(gp.buttons[0] && gp.buttons[0].pressed);
        const b = !!(gp.buttons[1] && gp.buttons[1].pressed);
        const d = (gp.buttons[13] && gp.buttons[13].pressed) || (gp.buttons[15] && gp.buttons[15].pressed) || gp.axes[1] > 0.6 || gp.axes[0] > 0.6 ? 1
          : ((gp.buttons[12] && gp.buttons[12].pressed) || (gp.buttons[14] && gp.buttons[14].pressed) || gp.axes[1] < -0.6 || gp.axes[0] < -0.6 ? -1 : 0);
        if (d && d !== prev.d) mover(d);
        if (a && !prev.a) { const alvo = botoes.indexOf(document.activeElement) >= 0 ? document.activeElement : botoes[0]; if (alvo) alvo.click(); }
        if (b && !prev.b) voltar();
        prev = { a, b, d };
      }
      requestAnimationFrame(pad);
    };
    pad();
    return fechar;
  },

  aviso(o) {
    return this.escolha({ titulo: o.titulo, texto: o.texto, html: o.html, pai: o.pai, classe: o.classe, voltar: o.voltar || o.fn, opcoes: [{ rotulo: o.botao || 'CONTINUAR', fn: o.fn }] });
  },

  /* faixa curta (objetivo, presente, missão cumprida) que some sozinha */
  faixa(texto, ms, depois) {
    const d = document.createElement('div');
    d.className = 'hora-faixa';
    d.setAttribute('role', 'status');
    d.textContent = texto;
    document.body.appendChild(d);
    let foi = false;
    const fim = () => {
      if (foi) return;
      foi = true;
      window.removeEventListener('keydown', pula, true);
      d.remove();
      if (depois) depois();
    };
    const pula = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fim(); } };
    window.addEventListener('keydown', pula, true);
    d.addEventListener('pointerup', fim);
    setTimeout(fim, ms || 1800);
  },
};
