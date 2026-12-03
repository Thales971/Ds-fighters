/* DS Fighters — DOMINIO POR PERSONAGEM + CARD DE VITORIA.
   DOMINIO: cada lutador tem XP propria (Profile.setting('dominio') = {id: xp}).
     Toda luta conta (versus, torneio, sobrevivencia, online), menos treino, demo e sombra.
     XP = 60 por jogar + 60 por vencer + combo (2 por golpe acima de 3, ate 20) + 10 por
     ultimate (ate 30). 10 niveis, de Novato a Lenda. Nivel 5 = moldura prata no card
     de selecao; nivel 10 = moldura dourada e o card de vitoria dourado.
   CARD DE VITORIA: depois de vencer, o botao CARD DE VITORIA desenha uma imagem
     (1200x675) com a pose de vitoria, nivel de dominio, numeros da luta, mapa e data,
     pra compartilhar (navigator.share com arquivo) ou baixar o PNG. */
(() => {
  const NIVEIS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
  const TITULOS = ['Novato', 'Aprendiz', 'Lutador', 'Competente', 'Veterano', 'Especialista', 'Elite', 'Mestre', 'Grão-Mestre', 'Lenda'];

  const tabela = () => { const t = typeof Profile !== 'undefined' && Profile.setting('dominio'); return t && typeof t === 'object' ? t : {}; };
  const info = (xp) => {
    xp = Math.max(0, Number(xp) || 0);
    let n = 1;
    while (n < NIVEIS.length && xp >= NIVEIS[n]) n++;
    const base = NIVEIS[n - 1], prox = NIVEIS[n];
    return { xp, nivel: n, titulo: TITULOS[n - 1], max: n >= NIVEIS.length, falta: prox == null ? 0 : prox - xp, pct: prox == null ? 1 : (xp - base) / (prox - base) };
  };
  const ganho = (m, venceu) => 60 + (venceu ? 60 : 0) + Math.min(20, Math.max(0, ((m && m.combo) || 0) - 3) * 2) + Math.min(30, ((m && m.ults) || 0) * 10);
  const CONTA = (g) => g && !['training', 'demo', 'shadow'].includes(g.mode) && !g.shadow && !(g.cfg && g.cfg.shadowFight);

  const Dominio = {
    NIVEIS, TITULOS, info, ganho,
    de(id) { return info(tabela()[id] || 0); },
    /* soma XP e devolve o antes/depois (pra tela de resultado) */
    soma(id, pts) {
      const t = tabela();
      const antes = info(t[id] || 0);
      t[id] = antes.xp + Math.max(0, Math.round(pts) || 0);
      Profile.setting('dominio', t);
      return { id, pts, antes, depois: info(t[id]) };
    },
    /* quem ganha XP nesta luta: os times controlados por gente neste aparelho */
    timesHumanos(g) {
      if (!g || !g.cfg) return [];
      if (g.mode === 'online') return [g.cfg.localTeam || 0];
      const cpu = g.cfg.cpu || [];
      return [0, 1].filter((t) => !cpu[t]);
    },
  };
  if (typeof window !== 'undefined') window.Dominio = Dominio;

  if (typeof UI === 'undefined') return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const barra = (r) => `<div class="dom-barra"><i style="--v:${r.depois.pct.toFixed(3)}"></i></div>`;

  /* ---------- fim da luta: XP + botao do card ---------- */
  const oEnd = UI.onMatchEnd;
  UI.onMatchEnd = function (res, game) {
    const out = oEnd.apply(this, arguments);
    try {
      const box = document.getElementById('card-vitoria'); if (box) box.hidden = true;
      const ganhos = [];
      if (CONTA(game) && res && res.teams && typeof Profile !== 'undefined') {
        for (const ti of Dominio.timesHumanos(game)) {
          for (const m of res.teams[ti] || []) ganhos.push(Dominio.soma(m.id, ganho(m, res.winner === ti)));
        }
      }
      this._ultimoDominio = ganhos;
      const body = document.getElementById('res-body');
      if (body && ganhos.length) {
        body.insertAdjacentHTML('beforeend', `<div class="dom-res">${ganhos.map((r) => {
          const d = FIGHTERS.find((x) => x.id === r.id);
          const subiu = r.depois.nivel > r.antes.nivel;
          return `<div class="dom-linha${subiu ? ' subiu' : ''}"><span class="dom-nome">DOMÍNIO ${esc(d ? d.name : r.id)}</span><span class="dom-nv">NÍVEL ${r.depois.nivel} · ${r.depois.titulo}</span><b>+${r.pts} XP</b>${barra(r)}<small>${r.depois.max ? 'Domínio máximo!' : 'faltam ' + r.depois.falta + ' XP pro nível ' + (r.depois.nivel + 1)}${subiu ? ' · <em>SUBIU DE NÍVEL!</em>' : ''}</small></div>`;
        }).join('')}</div>`);
        const subiu = ganhos.find((r) => r.depois.nivel > r.antes.nivel);
        if (subiu) {
          const d = FIGHTERS.find((x) => x.id === subiu.id);
          setTimeout(() => { UI.toast('DOMÍNIO: ' + (d ? d.name : subiu.id) + ' chegou ao nível ' + subiu.depois.nivel + ' (' + subiu.depois.titulo + ')!', 3200); if (typeof AudioSys !== 'undefined') AudioSys.play('unlock'); }, 1200);
        }
      }
      /* card de vitoria: so quando alguem deste aparelho venceu */
      const btn = document.getElementById('btn-card');
      const humanos = Dominio.timesHumanos(game);
      const venceu = res && res.winner >= 0 && humanos.includes(res.winner) && game.mode !== 'demo' && game.mode !== 'training';
      if (btn) {
        btn.hidden = !venceu;
        this._cardDados = venceu ? UI.dadosDoCard(res, game) : null;
      }
    } catch (e) { console.error('[dominio]', e); }
    return out;
  };

  UI.dadosDoCard = function (res, game) {
    const ti = res.winner;
    const m = (res.teams[ti] || [])[0] || {};
    const foe = (res.teams[1 - ti] || [])[0] || {};
    const d = FIGHTERS.find((x) => x.id === m.id) || {};
    const st = typeof STAGES !== 'undefined' && game.cfg ? STAGES.find((s) => s.id === game.cfg.stage) : null;
    const frase = d.quotes && d.quotes.win && d.quotes.win.length ? d.quotes.win[0] : '';
    const quote = document.querySelector('#res-body .res-quote blockquote');
    return {
      id: m.id, nome: d.name || m.name || m.id, titulo: d.title || '', cor: (d.colors && d.colors.accent) || '#ffd27d',
      rival: foe.name || '', dano: m.dmg || 0, combo: m.combo || 0, acertos: m.hits || 0, ults: m.ults || 0,
      placar: (res.wins || [0, 0])[ti] + ' × ' + (res.wins || [0, 0])[1 - ti], segundos: res.seconds, mapa: st ? st.name : '',
      frase: quote ? quote.textContent.replace(/^[“"]|[”"]$/g, '') : frase, dominio: Dominio.de(m.id), data: new Date().toLocaleDateString('pt-BR'),
      modo: { arcade: 'TORNEIO', versus: 'VERSUS', survival: 'SOBREVIVÊNCIA', online: 'ONLINE', tag: 'DUPLAS' }[game.mode] || String(game.mode || '').toUpperCase(),
    };
  };

  /* ---------- o desenho do card ---------- */
  UI.desenhaCard = function (dados) {
    const W = 1200, H = 675;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const dourado = dados.dominio && dados.dominio.nivel >= 10;
    const cor = dados.cor || '#ffd27d';
    /* fundo */
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0b0820'); g.addColorStop(0.55, '#171034'); g.addColorStop(1, '#05030f');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rg = c.createRadialGradient(330, 380, 20, 330, 380, 420);
    rg.addColorStop(0, cor + 'aa'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 1;
    for (let x = -H; x < W; x += 28) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + H, H); c.stroke(); }
    /* moldura */
    c.lineWidth = 10; c.strokeStyle = dourado ? '#ffcf3a' : cor; c.strokeRect(5, 5, W - 10, H - 10);
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.strokeRect(18, 18, W - 36, H - 36);
    /* pose de vitoria (ultima linha da folha) */
    const img = typeof SpriteGen !== 'undefined' && SpriteGen.images ? SpriteGen.images[dados.id] : null;
    if (img && img.width) {
      const cw = img.width / 4, ch = img.height / 15;
      c.imageSmoothingEnabled = false;
      c.drawImage(img, 0, ch * 14, cw, ch, 330 - cw * 1.1, 640 - ch * 2.2, cw * 2.2, ch * 2.2);
    }
    /* texto */
    c.textBaseline = 'alphabetic';
    const fonte = (px, peso) => (peso || 800) + ' ' + px + 'px system-ui, "Segoe UI", sans-serif';
    c.fillStyle = '#ffd27d'; c.font = fonte(26); c.fillText('VITÓRIA · ' + dados.modo, 620, 92);
    c.fillStyle = '#fff'; c.font = fonte(64);
    let nome = dados.nome; while (c.measureText(nome).width > 540 && nome.length > 4) nome = nome.slice(0, -1);
    c.fillText(nome, 620, 160);
    c.fillStyle = '#b9b3d8'; c.font = fonte(22, 600); c.fillText(dados.titulo || '', 620, 194);
    if (dados.rival) { c.fillStyle = '#8a93a8'; c.font = fonte(22, 600); c.fillText('venceu ' + dados.rival + ' · placar ' + dados.placar, 620, 228); }
    /* numeros */
    const caixa = (x, y, rot, val) => {
      c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(x, y, 128, 84);
      c.fillStyle = cor; c.fillRect(x, y, 4, 84);
      c.fillStyle = '#fff'; c.font = fonte(34); c.fillText(String(val), x + 16, y + 44);
      c.fillStyle = '#8a93a8'; c.font = fonte(15, 700); c.fillText(rot, x + 16, y + 70);
    };
    caixa(620, 260, 'DANO', dados.dano);
    caixa(760, 260, 'COMBO MÁX', dados.combo);
    caixa(900, 260, 'ACERTOS', dados.acertos);
    caixa(1040, 260, 'TEMPO', dados.segundos != null ? dados.segundos + 's' : '—');
    /* dominio */
    const dm = dados.dominio || info(0);
    c.fillStyle = dourado ? '#ffcf3a' : '#7dff9a'; c.font = fonte(22);
    c.fillText('DOMÍNIO NÍVEL ' + dm.nivel + ' · ' + dm.titulo.toUpperCase(), 620, 398);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(620, 412, 548, 14);
    c.fillStyle = dourado ? '#ffcf3a' : '#7dff9a'; c.fillRect(620, 412, 548 * Math.max(0.02, Math.min(1, dm.pct)), 14);
    /* frase */
    if (dados.frase) {
      c.fillStyle = '#e8e8f0'; c.font = 'italic ' + fonte(24, 600);
      const palavras = ('“' + dados.frase + '”').split(' ');
      let linha = '', y = 482;
      for (const p of palavras) {
        const t = linha ? linha + ' ' + p : p;
        if (c.measureText(t).width > 548 && linha) { c.fillText(linha, 620, y); y += 32; linha = p; if (y > 546) break; } else linha = t;
      }
      if (y <= 546) c.fillText(linha, 620, y);
    }
    /* rodape */
    c.fillStyle = '#8a93a8'; c.font = fonte(18, 600);
    c.fillText([dados.mapa, dados.data].filter(Boolean).join(' · '), 620, 612);
    c.fillStyle = '#fff'; c.font = fonte(26);
    c.textAlign = 'right'; c.fillText('DS FIGHTERS', 1168, 612); c.textAlign = 'left';
    return cv;
  };

  UI.abreCard = function () {
    const dados = this._cardDados;
    if (!dados) return;
    const cv = this.desenhaCard(dados);
    const box = document.getElementById('card-vitoria');
    const prev = document.getElementById('card-prev');
    if (prev) { prev.innerHTML = ''; cv.className = 'card-img'; prev.appendChild(cv); }
    if (box) box.hidden = false;
    this._cardCanvas = cv;
  };
  /* botoes do resultado e do painel do card (uma vez) */
  const liga = () => {
    const b = document.getElementById('btn-card');
    if (b && !b._dom) { b._dom = 1; b.addEventListener('click', () => UI.abreCard()); }
    const s = document.getElementById('card-salvar');
    if (s && !s._dom) { s._dom = 1; s.addEventListener('click', () => { UI.salvaCard().then((r) => { if (r === 'download') UI.toast('Card salvo nas suas imagens/downloads.', 2400); }); }); }
    const f = document.getElementById('card-fechar');
    if (f && !f._dom) { f._dom = 1; f.addEventListener('click', () => { const box = document.getElementById('card-vitoria'); if (box) box.hidden = true; }); }
  };
  if (typeof document !== 'undefined' && document.readyState !== 'loading') liga(); else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', liga);

  UI.salvaCard = function () {
    const cv = this._cardCanvas;
    if (!cv) return Promise.resolve(false);
    const nome = 'ds-fighters-vitoria-' + (this._cardDados ? this._cardDados.id : 'card') + '.png';
    return new Promise((ok) => cv.toBlob((blob) => {
      if (!blob) return ok(false);
      const arquivo = typeof File !== 'undefined' ? new File([blob], nome, { type: 'image/png' }) : null;
      if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
        navigator.share({ files: [arquivo], title: 'DS Fighters', text: 'Vitória no DS Fighters!' }).then(() => ok('share'), () => ok('cancel'));
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      ok('download');
    }, 'image/png'));
  };

  /* ---------- selecao: nivel no card e moldura ---------- */
  const oCard = UI.renderCard;
  if (oCard) UI.renderCard = function (ti) {
    const r = oCard.apply(this, arguments);
    try {
      const el = document.getElementById('card-' + ti);
      const f = this.flow || {};
      const idx = f.cursor ? f.cursor[ti] : null;
      const d = idx != null && idx >= 0 && idx < FIGHTERS.length ? FIGHTERS[idx] : null;
      const h3 = el && el.querySelector('h3');
      if (d && h3 && !el.querySelector('.big-sprite.locked') && !el.querySelector('.dom-tag')) {
        const dm = Dominio.de(d.id);
        h3.insertAdjacentHTML('afterend', `<div class="dom-tag nv${dm.nivel >= 10 ? 10 : dm.nivel >= 5 ? 5 : 1}">DOMÍNIO ${dm.nivel} · ${dm.titulo}<i style="--v:${dm.pct.toFixed(3)}"></i></div>`);
      }
    } catch (e) { /* o card ja saiu, so o selo do dominio falhou */ }
    return r;
  };

  /* ---------- conquistas: lista de dominio ---------- */
  const oConq = UI.renderConquistas;
  if (oConq) UI.renderConquistas = function () {
    const r = oConq.apply(this, arguments);
    const el = document.getElementById('conquistas-list');
    if (el) {
      const t = tabela();
      const ids = Object.keys(t).filter((id) => t[id] > 0 && FIGHTERS.some((f) => f.id === id)).sort((a, b) => t[b] - t[a]);
      el.insertAdjacentHTML('beforeend', `<h3 class="dom-cab">DOMÍNIO POR LUTADOR</h3><div class="dom-lista">${ids.length ? ids.map((id) => {
        const dm = info(t[id]); const d = FIGHTERS.find((f) => f.id === id);
        return `<div class="dom-item nv${dm.nivel >= 10 ? 10 : dm.nivel >= 5 ? 5 : 1}"><b>${esc(d.name)}</b><span>Nível ${dm.nivel} · ${dm.titulo}</span><i style="--v:${dm.pct.toFixed(3)}"></i><small>${dm.xp} XP</small></div>`;
      }).join('') : '<p class="sub small">Lute com qualquer lutador pra começar a ganhar domínio.</p>'}</div>`);
    }
    return r;
  };
})();
