/* Capítulo 1 jogável: aviso do CVV, ficha da fase, cenas, as lutas na ordem do
   roteiro, estrelas (1ª = missão, 2ª e 3ª = bônus), colecionáveis, finais e
   save local. O modo antigo (historia.js) não é chamado daqui. */
const HoraModo = {
  KEY: 'dsfighters.hora.cap1',
  KEY_DIF: 'dsfighters.hora.dif',
  fase: null,
  lutaI: 0,
  sub: 0,
  carry: null,
  _cache: null,

  conta() {
    return (typeof Profile !== 'undefined' && Profile.accountUid) ? String(Profile.accountUid) : '';
  },
  completo(p) {
    return !!(p && (p.final || (p.feitos || []).includes(30)));
  },
  vazio() { return { feitos: [], aviso: false, final: null, estrelas: {}, coletados: [], presentes: [], pos: 1, uid: this.conta() }; },
  ler() {
    const uid = this.conta();
    if (this._cache && this._cache.uid === uid) return this._cache.p;
    let p = this.vazio();
    try {
      const j = JSON.parse(localStorage.getItem(this.KEY) || '');
      if (j && Array.isArray(j.feitos) && !(j.uid && uid && j.uid !== uid)) p = Object.assign(this.vazio(), j);
    } catch (e) { /* save vazio */ }
    if (this.completo(p)) this.liberarT();
    this._cache = { uid, p };
    return p;
  },
  gravar(p) {
    if (!p) return;
    const uid = this.conta();
    if (p.uid && uid && p.uid !== uid) return;
    if (uid) p.uid = uid;
    try { localStorage.setItem(this.KEY, JSON.stringify(p)); } catch (e) { /* modo privado */ }
    this._cache = { uid, p };
    if (this.completo(p)) this.liberarT();
  },
  liberarT() {
    if (typeof Profile === 'undefined' || !Profile.redeem) return;
    const r = Profile.redeem('t');
    if (r && r.ok && typeof UI !== 'undefined' && UI.toast && !r.already) UI.toast('T entrou no versus.');
  },

  faseDe(id) { return (typeof HORA_FASES !== 'undefined' ? HORA_FASES : []).find((x) => x.id === id) || null; },
  /* 1 sempre; as outras quando a anterior fecha; o epílogo só depois de tirar a máscara */
  liberada(id, p) {
    const s = p || this.ler();
    if (id === 1) return true;
    if (id === 30) return s.final === 'mascara' || s.feitos.indexOf(30) >= 0;
    return s.feitos.indexOf(id - 1) >= 0 || s.feitos.indexOf(id) >= 0;
  },
  estrelas(id, p) {
    const s = p || this.ler();
    const e = (s.estrelas || {})[id] || 0;
    return s.feitos.indexOf(id) >= 0 ? Math.max(1, e) : 0;
  },
  difSalva() {
    let n = 1;
    try { const v = localStorage.getItem(this.KEY_DIF); if (v != null && v !== '') n = Number(v); } catch (e) { /* privado */ }
    return n === 0 || n === 1 || n === 2 || n === 3 ? n : 1;
  },
  setDif(n) {
    this.dif = n;
    try { localStorage.setItem(this.KEY_DIF, String(n)); } catch (e) { /* privado */ }
  },

  /* ---------- entrada pelo mapa ---------- */
  entrar(id) {
    const f = this.faseDe(id);
    if (!f) return;
    const p = this.ler();
    if (!this.liberada(id, p)) {
      if (typeof UI !== 'undefined' && UI.toast) UI.toast(id === 30 ? 'O epílogo abre quando o T tirar a máscara.' : 'Termine a fase ' + (id - 1) + ' antes.');
      return;
    }
    p.pos = id;
    this.gravar(p);
    this.fase = f;
    if (!p.aviso) { this.aviso(() => this.ficha(f)); return; }
    this.ficha(f);
  },

  aviso(depois) {
    HoraUI.aviso({
      titulo: 'Antes de começar',
      texto: HORA_AVISO,
      botao: 'CONTINUAR',
      fn: () => { const p = this.ler(); p.aviso = true; this.gravar(p); depois(); },
    });
  },

  /* ficha da fase: lutas, missões, estrelas, dificuldade, extras */
  ficha(f) {
    const p = this.ler();
    const dif = this.dif == null ? this.difSalva() : this.dif;
    const est = this.estrelas(f.id, p);
    const url = (id) => (typeof assetUrl === 'function' ? assetUrl : (u) => u)('assets/ui/face-' + id + '.png');
    const linhas = f.lutas.map((L, k) => {
      const quem = L.sombra ? HORA_SOMBRAS[L.sombra].nome : (Array.isArray(L.contra) ? L.contra.map(this.nome).join(' → ') : this.nome(L.contra));
      /* rosto de quem o T enfrenta; a sombra é o próprio T no escuro */
      const rosto = L.sombra ? 't' : (Array.isArray(L.contra) ? L.contra[0] : L.contra);
      const eu = L.eu && L.eu !== 't' ? '<span class="eu">Você joga com: ' + this.nome(L.eu) + '</span>' : '';
      return '<li><i class="hora-rosto' + (L.sombra ? ' sombra' : '') + '" style="background-image:url(' + url(rosto) + ')"></i><div><b>' + (k + 1) + '. ' + quem + '</b>' + eu +
        '<span>Missão: ' + horaMissaoTexto(horaMissaoNoDif(L.missao, dif), L) + '</span>' +
        (L.bonus ? '<span class="bonus">Bônus ★: ' + horaMissaoTexto(horaMissaoNoDif(L.bonus, dif)) + '</span>' : '') + '</div></li>';
    }).join('');
    const no = typeof StoryMap !== 'undefined' ? (StoryMap.nodes || []).find((n) => n.id === f.id) : null;
    const ato = no && StoryMap.atos ? StoryMap.atos.find((a) => a.id === no.act) : null;
    const romano = ['', 'I', 'II', 'III', 'IV'];
    const kicker = f.id === 30 ? 'EPÍLOGO' : (ato ? 'ATO ' + (romano[ato.id] || ato.id) + ' · ' + ato.nome : '');
    const extras = p.feitos.indexOf(f.id) >= 0 ? this.missoesDaFase(f.id) : [];
    const opcoes = [
      { rotulo: p.feitos.indexOf(f.id) >= 0 ? '▶ JOGAR DE NOVO' : '▶ COMEÇAR', classe: 'forte', fn: () => this.comecar(f) },
      { rotulo: 'DIFICULDADE: ' + HORA_DIFS[dif].nome, desc: 'Fácil alivia o dano e a missão. Pesadelo aperta os dois.', fica: true, fn: (b) => {
        const n = ((this.dif == null ? this.difSalva() : this.dif) + 1) % HORA_DIFS.length;
        this.setDif(n);
        b.firstChild.textContent = 'DIFICULDADE: ' + HORA_DIFS[n].nome;
      } },
    ];
    extras.forEach((x) => opcoes.push({ rotulo: (x.tipo === 'amigo' ? 'MISSÃO DO AMIGO: ' : 'CAÇA: ') + x.nome, fn: () => this.pegarLado(x, () => this.voltarMapa()) }));
    opcoes.push({ rotulo: 'VOLTAR AO MAPA', fraco: true, fn: () => this.voltarMapa() });
    HoraUI.escolha({
      titulo: 'Fase ' + f.id + ' — ' + f.nome,
      html: (kicker ? '<p class="hora-kicker">' + kicker + '</p>' : '') + '<p class="hora-est">' + '★★★'.slice(0, est) + '<i>' + '★★★'.slice(est) + '</i>' + (f.memoria ? ' · lembrança' : '') + '</p><ul class="hora-lutas">' + linhas + '</ul>',
      classe: 'hora-ficha',
      opcoes,
      voltar: () => this.voltarMapa(),
    });
  },

  nome(id) {
    const d = (typeof FIGHTERS !== 'undefined' ? FIGHTERS : []).find((x) => x.id === id) || (typeof STORY_CAST !== 'undefined' ? STORY_CAST.find((x) => x.id === id) : null);
    return d ? d.name : id;
  },

  comecar(f) {
    this.fase = f;
    this.lutaI = 0;
    this.sub = 0;
    this.carry = null;
    this.bonusFase = [];
    this.fragsFase = 0;
    if (this.dif == null) this.dif = this.difSalva();
    const antes = () => this.cena(HoraCena.linhas(f.id, 'antes'), () => this.lutar(), { semPular: this.primeiraVez(f.id) && f.id === 24 });
    if (f.id === 1) this.cena(HoraCena.linhas(1, 'abertura'), antes, { preto: true });
    else antes();
  },

  primeiraVez(id) { return this.ler().feitos.indexOf(id) < 0; },

  cena(linhas, depois, opt) {
    const o = Object.assign({ mapa: this.fase && this.fase.mapa, depois }, opt || {});
    if (typeof HoraCena === 'undefined' || !linhas || !linhas.length) { depois(); return; }
    HoraCena.play(linhas, o);
  },

  /* ---------- luta ---------- */
  lutar() {
    const f = this.fase;
    const L = f.lutas[this.lutaI];
    if (!L || typeof UI === 'undefined') return;
    const n = this.lutaI + 1;
    const repete = this._repete;
    this._repete = false;
    const entre = this.sub === 0 && !repete ? HoraCena.linhas(f.id, 'entre', n) : [];
    /* a cena do pó (fase 24) não se pula na primeira vez */
    const temPo = entre.some((x) => x && x.tipo === 'po');
    this.cena(entre, () => this.objetivo(L, () => this.lancar(L)), { mapa: L.mapa || f.mapa, semPular: temPo && this.primeiraVez(f.id) });
  },

  objetivo(L, depois) {
    const dif = this.dif == null ? this.difSalva() : this.dif;
    const quem = L.sombra ? HORA_SOMBRAS[L.sombra].nome : this.nome(Array.isArray(L.contra) ? L.contra[this.sub] : L.contra);
    HoraUI.faixa(quem + ' · ' + horaMissaoTexto(horaMissaoNoDif(L.missao, dif), L), 2000, depois);
  },

  lancar(L) {
    const p = this.ler();
    const cfg = HoraLuta.cfg({ fase: this.fase, L, sub: this.sub, dif: this.dif == null ? this.difSalva() : this.dif, carry: this.carry, presentes: p.presentes || [] });
    if (L.contra === 'hora-morta' && typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('sino');
    this.missaoAtual = cfg.horaMissao;
    this.bonusAtual = cfg.horaBonus;
    UI.launch(cfg);
  },

  /* tira HUD, HUD da sombra e o palco da frente; para a luta */
  sairDaLuta(game) {
    const g = game || (typeof UI !== 'undefined' ? UI.game : null);
    if (g && g.running) g.stop();
    if (typeof HUD !== 'undefined' && HUD.hide) HUD.hide();
    if (g && g.shadowHudOff) g.shadowHudOff();
    if (typeof document !== 'undefined') { const sw = document.getElementById('stage-wrap'); if (sw) sw.classList.remove('on'); }
    if (typeof AudioSys !== 'undefined' && AudioSys.stopLoops) AudioSys.stopLoops();
    if (typeof HoraLuta !== 'undefined') HoraLuta.limpar();
  },

  /* sair pela pausa: volta para o mapa, não para o menu */
  desistir() {
    this.sairDaLuta();
    this._lado = null;
    this._ladoDepois = null;
    this.voltarMapa();
  },

  onMatchEnd(res, game) {
    const f = this.fase;
    const L = f && f.lutas[this.lutaI];
    if (!f || !L) return;
    const rel = HoraLuta.relatorio(res, game);
    this.sairDaLuta(game);
    const tem = (ef) => (L.efeitos || []).indexOf(ef) >= 0;
    let ok = horaMissaoOk(this.missaoAtual || L.missao, rel);
    if (tem('podePerder') || tem('naoPerde')) ok = true;
    /* lado (caça, amigo, revancha): só vencer */
    if (this._ladoDepois) {
      const lado = this._lado;
      const fim = this._ladoDepois;
      if (!ok) { this.falhou(() => this.lancar(this.fase.lutas[0]), fim); return; }
      this._lado = null;
      this._ladoDepois = null;
      const p = this.ler();
      p.coletados = p.coletados || [];
      if (lado && p.coletados.indexOf(lado.id) < 0) p.coletados.push(lado.id);
      this.gravar(p);
      if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_ok');
      const item = lado && lado.tipo === 'caca' ? this.coletavel(lado.id) : null;
      if (item) { this.mostrarColetavel(item, fim); return; }
      HoraUI.faixa('Feito: ' + (lado ? lado.nome : ''), 1600, fim);
      return;
    }
    /* dois rivais em sequência (fases 19 e 22): o segundo entra com a vida que sobrou */
    if (Array.isArray(L.contra) && this.sub < L.contra.length - 1 && rel.venceu) {
      this.sub += 1;
      this.carry = { hp: rel.hp };
      this.lutar();
      return;
    }
    if (!ok) {
      this.falhou(() => {
        /* sequência sem recuperar vida: recomeça do começo da sequência */
        if (L.seq || (f.lutas[this.lutaI + 1] && f.lutas[this.lutaI + 1].seq)) {
          while (this.lutaI > 0 && f.lutas[this.lutaI].seq) this.lutaI -= 1;
          this.fragsFase = 0;
        }
        this.bonusFase = this.bonusFase.slice(0, this.lutaI);
        this._repete = true;
        this.sub = 0;
        this.carry = null;
        this.lutar();
      }, () => this.voltarMapa(), horaMissaoTexto(horaMissaoNoDif(L.missao, this.dif == null ? this.difSalva() : this.dif), L));
      return;
    }
    /* bônus */
    this.fragsFase += rel.fragmentos || 0;
    const relB = Object.assign({}, rel);
    if (f.respirarLimpo) relB.respiros = rel.respirosLimpos;
    if (f.bonusDaFase === 'ultima') relB.fragmentos = this.fragsFase;
    /* cada condição do bônus conta (a fase 29 tem duas) */
    const bl = HoraLuta.lista(this.bonusAtual);
    const k = bl.filter((m) => horaMissaoOk(m, relB)).length;
    const bonusOk = bl.length > 0 && k === bl.length;
    this.bonusFase.push({ ok: bonusOk, k, n: bl.length });
    const p = this.ler();
    const msgs = [];
    msgs.push('MISSÃO CUMPRIDA ★');
    if (bonusOk) msgs.push('BÔNUS ★');
    else if (k > 0) msgs.push('BÔNUS ' + k + '/' + bl.length);
    if (L.presente && typeof HORA_PRESENTES !== 'undefined') {
      p.presentes = p.presentes || [];
      if (p.presentes.indexOf(L.presente) < 0) p.presentes.push(L.presente);
      this.gravar(p);
      const pr = HORA_PRESENTES[L.presente];
      msgs.push('Presente: ' + pr.nome + ' (' + pr.desc + ')');
    }
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx(bonusOk ? 'estrela_bonus' : 'missao_ok');
    /* a próxima luta da sequência herda vida (e vidas, na maratona) */
    const prox = f.lutas[this.lutaI + 1];
    this.carry = prox && prox.seq ? { hp: rel.hp, vidas: rel.vidas } : null;
    HoraUI.faixa(msgs.join(' · '), 1700, () => this.depoisDaLuta());
  },

  /* ★★★: a 1ª é a missão; a 2ª e a 3ª vêm dos bônus da fase (roteiro, mapa).
     lista: um { ok, k, n } por luta. */
  contarEstrelas(f, lista) {
    const L = lista || [];
    let b;
    if (f.bonusDaFase === 'todas') b = L.length && L.every((x) => x && x.ok) ? 2 : 0;
    else if (f.bonusDaFase === 'ultima') b = L.length && L[L.length - 1] && L[L.length - 1].ok ? 2 : 0;
    else if (!f.lutas.some((x) => x.bonus)) b = 2;
    else if (f.lutas.length === 1) {
      const x = L[0] || { k: 0, n: 1 };
      b = x.n > 1 ? Math.round(2 * x.k / x.n) : (x.ok ? 2 : 0);
    } else b = L.filter((x) => x && x.ok).length;
    return Math.min(3, 1 + b);
  },

  falhou(denovo, mapa, missao) {
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('missao_falha');
    HoraUI.escolha({
      titulo: 'A missão não fechou',
      html: missao ? '<p class="hora-missao-falhou">Missão: ' + missao + '</p>' : '',
      texto: 'Sem pressa. Dá pra tentar de novo — ou baixar a dificuldade na ficha da fase.',
      opcoes: [{ rotulo: '↻ TENTAR DE NOVO', classe: 'forte', fn: denovo }, { rotulo: 'VOLTAR AO MAPA', fraco: true, fn: mapa }],
      voltar: mapa,
    });
  },

  depoisDaLuta() {
    const f = this.fase;
    this.lutaI += 1;
    this.sub = 0;
    if (this.lutaI < f.lutas.length) { this.lutar(); return; }
    const p = this.ler();
    if (p.feitos.indexOf(f.id) < 0) p.feitos.push(f.id);
    /* estrelas: 1 da missão + até 2 de bônus */
    const est = this.contarEstrelas(f, this.bonusFase);
    p.estrelas = p.estrelas || {};
    p.estrelas[f.id] = Math.max(p.estrelas[f.id] || 0, est);
    p.pos = Math.min(30, f.id + (f.id === 29 ? 0 : 1));
    /* colecionável: dado pelo bônus (o roteiro: "dados por missão bônus") */
    const item = est > 1 ? (this.coletaveisDaFase(f.id).find((c) => (p.coletados || []).indexOf(c.id) < 0) || null) : null;
    if (item) { p.coletados = p.coletados || []; p.coletados.push(item.id); }
    this.gravar(p);
    const final = () => this.cena(HoraCena.linhas(f.id, 'depois'), () => {
      if (f.id === 29) this.finais();
      else if (f.id === 30) this.cena(HoraCena.linhas(30, 'pos'), () => this.cartao(), { preto: true });
      else this.voltarMapa(true);
    });
    if (item) this.mostrarColetavel(item, final);
    else final();
  },

  coletavel(id) { return ((typeof HORA_ROTEIRO !== 'undefined' && HORA_ROTEIRO.coletaveis) || []).find((c) => c.id === id) || null; },
  coletaveisDaFase(id) { return ((typeof HORA_ROTEIRO !== 'undefined' && HORA_ROTEIRO.coletaveis) || []).filter((c) => c.fase === id); },
  mostrarColetavel(item, depois) {
    if (typeof AudioSys !== 'undefined' && AudioSys.storyFx) AudioSys.storyFx('estrela_bonus');
    HoraUI.aviso({ titulo: item.tipo + ' ' + item.id + ' encontrado', texto: item.texto, botao: 'GUARDAR', fn: depois, classe: 'hora-coletavel' });
  },

  voltarMapa(festa) {
    if (typeof StoryMap !== 'undefined') { StoryMap.festa = !!festa; StoryMap.open(); }
  },

  /* ---------- extras no mapa ---------- */
  missoesDaFase(faseId) {
    const p = this.ler();
    const tem = p.coletados || [];
    const todas = [];
    if (typeof HORA_LADOS !== 'undefined') HORA_LADOS.forEach((x) => todas.push(x));
    if (typeof HORA_AMIGOS !== 'undefined') HORA_AMIGOS.forEach((x) => todas.push(x));
    return todas.filter((x) => x.fase === faseId && tem.indexOf(x.id) < 0);
  },

  pegarLado(lado, depois) {
    const real = this.faseDe(lado.fase) || this.fase;
    const difAntes = this.dif;
    this._lado = lado;
    this._ladoDepois = () => { this.fase = real; this.dif = difAntes; depois(); };
    if (lado.dif != null) this.dif = lado.dif;
    this.fase = { id: real.id, nome: lado.nome, mapa: real.mapa, lutas: [{ contra: lado.contra, missao: lado.missao, efeitos: [] }] };
    this.lutaI = 0;
    this.sub = 0;
    this.carry = null;
    this.lancar(this.fase.lutas[0]);
  },

  revancha(item) {
    this.pegarLado(item, () => this.voltarMapa());
  },

  /* ---------- finais ---------- */
  finais() {
    const R = typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO : {};
    this.cena(R.escolha || [], () => {
      HoraUI.escolha({
        classe: 'hora-final',
        opcoes: [
          { rotulo: 'TIRAR A MÁSCARA', fn: () => {
            const p = this.ler();
            p.final = 'mascara';
            this.gravar(p);
            this.cena(HoraCena.linhas(0, 'mascara'), () => { this.fase = this.faseDe(30); this.comecar(this.fase); }, { mapa: 'quarto-infinito' });
          } },
          { rotulo: 'FICAR', fn: () => {
            const p = this.ler();
            if (p.final !== 'mascara') p.final = 'ficar';
            p.ficou = (p.ficou || 0) + 1;
            p.pos = 29;
            this.gravar(p);
            if (typeof Profile !== 'undefined' && Profile.grantAchievement) { try { Profile.grantAchievement('mais-um-dia'); } catch (e) { /* conquista opcional */ } }
            this.cena(HoraCena.linhas(0, 'ficar'), () => this.voltarMapa(), { mapa: 'terminal-559' });
          } },
        ],
      });
    }, { preto: true });
  },

  cartao() {
    const R = typeof HORA_ROTEIRO !== 'undefined' ? HORA_ROTEIRO : {};
    HoraUI.aviso({ titulo: HORA_FIM, texto: HORA_CAP2 + '\n\n' + (R.cap2Fim || ''), botao: 'VOLTAR AO MAPA', fn: () => this.voltarMapa(true), classe: 'hora-final' });
  },
};

if (typeof StoryMap !== 'undefined') {
  StoryMap.onEnter = (n) => HoraModo.entrar(n.id);
}
