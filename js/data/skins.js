/* ============================================================
   DS FIGHTERS — Skins de TODOS os lutadores, por raridade.
   Guia completo: docs/SKINS.md.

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

/* RARIDADES (pedido do Thales, dez/2026). O preco de cada skin fica no
   campo price (faixa da raridade; peca mais elaborada custa mais).
   price na raridade e o fallback, no meio da faixa (min..max):
     comum        100-250   so troca a cor da roupa
     super-comum  300-600   cor + habilidades recoloridas na cor da skin
     rara         700-1200  traje com referencia visivel (chapeu, elmo, capuz)
                  + habilidades recoloridas com brilho e anel no acerto
     ultra-rara   1500-2500 tudo da rara, com brilho extra na roupa,
                  habilidades em DUAS cores, rastro e aura no chao
     mitica       3000-5000 troca de silhueta (asas, cauda, capuz, orelhas),
                  textura, falas, aura no idle e explosao propria no nocaute
   fx = nivel de efeito usado por js/engine/skin-fx.js (0 = nenhum). */
const RARIDADES = [
  { id: 'comum', name: 'Comum', price: 175, min: 100, max: 250, color: '#9aa4b2', fx: 0 },
  { id: 'super-comum', name: 'Super-comum', price: 450, min: 300, max: 600, color: '#4cd07d', fx: 1 },
  { id: 'rara', name: 'Rara', price: 950, min: 700, max: 1200, color: '#3a8bff', fx: 2 },
  { id: 'ultra-rara', name: 'Ultra rara', price: 2000, min: 1500, max: 2500, color: '#b44cff', fx: 3 },
  { id: 'mitica', name: 'Mítica', price: 4000, min: 3000, max: 5000, color: '#ffb020', fx: 4 },
];

const SKINS = [
  { id: 'original', name: 'Original', rar: null },

  /* ---------- COMUNS: so a cor ---------- */
  /* cor oposta da roupa; roupa cinza/preta/branca ganha um tom da cor oposta */
  { id: 'rival', name: 'Rival', rar: 'comum', hue: 180, sat: 1.05, light: 1, tint: { dh: 180, s: 0.38 } },
  /* um quarto de volta, mais saturada e um pouco mais clara */
  { id: 'neon', name: 'Neon', rar: 'comum', hue: 95, sat: 1.35, light: 1.06, tint: { dh: 95, s: 0.5 } },
  /* noite: roupa escura e fria, pouco saturada */
  { id: 'sombria', name: 'Sombria', rar: 'comum', hue: 0, sat: 0.45, light: 0.72, tint: { h: 232, s: 0.48 } },
  /* abs = matiz fixo: a roupa toda vai para essa cor, com as variacoes de tom */
  { id: 'oceano', name: 'Oceano', rar: 'comum', abs: 222, sat: 1.25, light: 0.78, tint: { h: 222, s: 0.48 } },
  { id: 'floresta', name: 'Floresta', rar: 'comum', abs: 148, sat: 0.75, light: 0.7, tint: { h: 148, s: 0.34 } },
  { id: 'vinho', name: 'Vinho', rar: 'comum', abs: 342, sat: 0.95, light: 0.8, tint: { h: 342, s: 0.3 } },
  { id: 'areia', name: 'Areia', rar: 'comum', abs: 42, sat: 0.55, light: 1.08, tint: { h: 42, s: 0.22 } },
  { id: 'ametista', name: 'Ametista', rar: 'comum', abs: 282, sat: 0.85, light: 0.96, tint: { h: 282, s: 0.32 } },
  { id: 'coral', name: 'Coral', rar: 'comum', abs: 8, sat: 0.9, light: 1.02, tint: { h: 8, s: 0.34 } },
  { id: 'menta', name: 'Menta', rar: 'comum', abs: 158, sat: 0.7, light: 1.1, tint: { h: 158, s: 0.26 } },

  /* ---------- SUPER-COMUNS: cor + habilidades na cor da skin ---------- */
  /* ouro: tudo que não é pele puxa para o dourado */
  { id: 'dourada', name: 'Dourada', rar: 'super-comum', gold: true, fx: ['#ffd23a'] },
  { id: 'gelo', name: 'Gelo', rar: 'super-comum', abs: 192, sat: 0.75, light: 1.16, tint: { h: 192, s: 0.3 }, fx: ['#8fe8ff'] },
  { id: 'lava', name: 'Lava', rar: 'super-comum', abs: 14, sat: 1.3, light: 0.95, tint: { h: 14, s: 0.42 }, fx: ['#ff5a1f'] },
  { id: 'toxico', name: 'Tóxico', rar: 'super-comum', abs: 96, sat: 1.35, light: 1.02, tint: { h: 96, s: 0.45 }, fx: ['#7dff3a'] },
  { id: 'choque', name: 'Rosa Choque', rar: 'super-comum', abs: 318, sat: 1.3, light: 1.05, tint: { h: 318, s: 0.42 }, fx: ['#ff4fd8'] },
  { id: 'aurora', name: 'Aurora', rar: 'super-comum', abs: 168, sat: 0.9, light: 1.12, tint: { h: 168, s: 0.34 }, fx: ['#14f0c8'] },
  { id: 'rubi', name: 'Rubi', rar: 'super-comum', abs: 352, sat: 1.25, light: 0.9, tint: { h: 352, s: 0.4 }, fx: ['#e20b45'] },
  { id: 'eletrica', name: 'Elétrica', rar: 'super-comum', abs: 232, sat: 1.15, light: 1.04, tint: { h: 232, s: 0.38 }, fx: ['#3d5bff'] },

  /* ---------- TRAJES (arquetipos de ficcao, genericos) ----------
     ramp = cores da roupa do escuro ao claro: a roupa inteira (abaixo da
     cabeca) e repintada por luminosidade com essa rampa, entao muda de
     verdade mesmo em roupa preta/cinza. acc = acessorios que o traje veste
     (js/data/accessories.js), por cima do que o jogador ligou.
     fx = cor (ou duas) das habilidades. */
  /* RARAS */
  { id: 'cavaleiro', name: 'Cavaleiro', rar: 'rara', traje: true, ramp: ['#1c2030', '#5c6570', '#d4b15a', '#f3e2a0'], acc: ['elmo'], fx: ['#7d93b0'] },
  { id: 'pirata', name: 'Pirata', rar: 'rara', traje: true, ramp: ['#0c1014', '#1c2830', '#8a7040', '#e8d8a0'], acc: ['chapeu-pirata', 'tapa-olho'], fx: ['#ff9a2a'] },
  { id: 'ninja', name: 'Ninja', rar: 'rara', traje: true, ramp: ['#05060c', '#10121c', '#2a2458', '#6a5cff'], acc: ['capuz-ninja', 'mascara-ninja'], fx: ['#5c4dff'] },
  { id: 'cauboi', name: 'Caubói', rar: 'rara', traje: true, ramp: ['#1a120c', '#2e4468', '#8a4a22', '#e8c48a'], acc: ['chapeu-cauboi'], fx: ['#f2a04a'] },
  { id: 'samurai', name: 'Samurai', rar: 'rara', traje: true, ramp: ['#1a0808', '#7a1820', '#e0b45a', '#f8e6b0'], acc: ['kabuto'], fx: ['#e0232a'] },
  { id: 'viking', name: 'Viking', rar: 'rara', traje: true, ramp: ['#16181e', '#3a4250', '#8a9098', '#d8c4a8'], acc: ['elmo-viking'], fx: ['#d4543c'] },
  { id: 'detetive', name: 'Detetive', rar: 'rara', traje: true, ramp: ['#1c2214', '#3d4a28', '#7a8a48', '#e4d7b0'], acc: ['chapeu-detetive'], fx: ['#b7c96a'] },
  { id: 'monge', name: 'Monge', rar: 'rara', traje: true, ramp: ['#3a1804', '#8a4010', '#e8892a', '#ffe0a8'], acc: ['faixa'], fx: ['#c45a12'] },
  { id: 'druida', name: 'Druida', rar: 'rara', traje: true, ramp: ['#0c2414', '#1d5a32', '#3d9a58', '#c8f0c0'], acc: ['coroa-folhas'], fx: ['#2ecc71'] },
  { id: 'gladiador', name: 'Gladiador', rar: 'rara', traje: true, ramp: ['#2a1a0c', '#6a4420', '#c48848', '#f0d8b0'], acc: ['elmo-gladiador'], fx: ['#c9843a'] },
  { id: 'cangaceiro', name: 'Cangaceiro', rar: 'rara', traje: true, ramp: ['#2a1c10', '#6a4a28', '#c4924a', '#f0d8a8'], acc: ['chapeu-canga'], fx: ['#e0a040'] },
  { id: 'zumbi', name: 'Zumbi', rar: 'rara', traje: true, ramp: ['#1a2410', '#3a4a22', '#6a8a40', '#c8d8a0'], acc: ['presas'], fx: ['#6a8f20'] },

  /* ULTRA RARAS */
  { id: 'mago', name: 'Mago', rar: 'ultra-rara', traje: true, ramp: ['#120c2e', '#33207a', '#6a48c8', '#c9b6ff'], acc: ['chapeu-mago'], fx: ['#a07bff', '#ffe066'] },
  { id: 'ciborgue', name: 'Ciborgue', rar: 'ultra-rara', traje: true, ramp: ['#0a1620', '#1c4054', '#3fa0c0', '#c8f6ff'], acc: ['visor'], fx: ['#46e6ff', '#ff3bd0'] },
  { id: 'anjo', name: 'Anjo', rar: 'ultra-rara', traje: true, ramp: ['#3a3420', '#c6b07a', '#f7f1dc', '#fff8e8'], acc: ['aureola'], fx: ['#fff1a8', '#9fd4ff'] },
  { id: 'demonio', name: 'Demônio', rar: 'ultra-rara', traje: true, ramp: ['#14080a', '#3a1014', '#8a2018', '#ffb060'], acc: ['chifres'], fx: ['#c41818', '#ff9a3c'] },
  { id: 'magico', name: 'Mágico', rar: 'ultra-rara', traje: true, ramp: ['#0c0c14', '#2a1030', '#7a2060', '#f2efe6'], acc: ['cartola', 'monoculo'], fx: ['#e0306a', '#ffe9c0'] },
  { id: 'vampiro', name: 'Vampiro', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#1a0810', '#4a1020', '#a81830'], acc: ['gola-vampiro', 'presas'], fx: ['#8e1238', '#d070ff'] },
  { id: 'astronauta', name: 'Astronauta', rar: 'ultra-rara', traje: true, ramp: ['#1a2430', '#4a5668', '#e8eef4', '#ff7a1a'], acc: ['capacete-astronauta'], fx: ['#ff9e2a', '#3aa0ff'] },
  { id: 'heroi', name: 'Super-herói', rar: 'ultra-rara', traje: true, ramp: ['#0a1440', '#16308f', '#2f6bff', '#d6e6ff'], acc: ['mascara-heroi'], fx: ['#245bff', '#ffcf33'] },
  { id: 'pirata-fantasma', name: 'Pirata Fantasma', rar: 'ultra-rara', traje: true, ramp: ['#041820', '#0a4050', '#3a90a0', '#d0f0f0'], acc: ['chapeu-pirata-fantasma', 'tapa-olho'], fx: ['#2ad0c0', '#e8d8ff'] },
  { id: 'cavaleiro-sombrio', name: 'Cavaleiro Sombrio', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#2a1018', '#6a1828', '#c0a0a8'], acc: ['elmo'], fx: ['#ff2040', '#6a0a18'] },
  { id: 'robo', name: 'Robô Gigante', rar: 'ultra-rara', traje: true, ramp: ['#101418', '#2a3848', '#6a8098', '#d0e0f0'], acc: ['visor'], fx: ['#40e0ff', '#ffb020'] },
  { id: 'alienigena', name: 'Alienígena', rar: 'ultra-rara', traje: true, ramp: ['#06140c', '#123020', '#3a8a40', '#c0f0a0'], acc: ['antena-holo'], fx: ['#39ff6a', '#b06bff'] },
  { id: 'cyberpunk', name: 'Cyberpunk', rar: 'ultra-rara', traje: true, ramp: ['#120818', '#3a1040', '#c02080', '#40e8f0'], acc: ['oculos-neon'], fx: ['#ff4d9a', '#7af0ff'] },
  { id: 'ninja-gelo', name: 'Ninja de Gelo', rar: 'ultra-rara', traje: true, ramp: ['#061018', '#103040', '#4aa0c8', '#e8f6ff'], acc: ['mascara-ninja'], fx: ['#3ec8ff', '#a0ffe8'] },
  { id: 'realeza', name: 'Realeza', rar: 'ultra-rara', traje: true, ramp: ['#2a1808', '#6a4010', '#d4a017', '#fff0c0'], acc: ['coroa'], fx: ['#e8b000', '#5b2ad6'] },
  { id: 'cientista', name: 'Cientista Maluco', rar: 'ultra-rara', traje: true, ramp: ['#101418', '#2a3038', '#8a9098', '#e8ffe0'], acc: ['oculos-protecao', 'monoculo'], fx: ['#b6ff4a', '#4ad0ff'] },
  { id: 'mumia', name: 'Múmia', rar: 'ultra-rara', traje: true, ramp: ['#3a2a14', '#8a7040', '#d8c090', '#f4efe0'], acc: ['nemes'], fx: ['#e8d2a0', '#2a6a4a'] },
  { id: 'palhaco', name: 'Palhaço Sinistro', rar: 'ultra-rara', traje: true, ramp: ['#1a0610', '#6a1020', '#e02040', '#f0e8d0'], acc: ['cartola'], fx: ['#ff4d6a', '#39d64a'] },
  { id: 'saci', name: 'Saci', rar: 'ultra-rara', traje: true, ramp: ['#2a0606', '#8a1010', '#e03020', '#f0c060'], acc: ['gorro-natal'], fx: ['#ff7a18', '#1f8a3a'] },

  /* MITICAS: troca de visual (tex = textura propria na roupa), falas extras */
  { id: 'cosmico', name: 'Guardião Cósmico', rar: 'mitica', traje: true, tex: 'galaxia', ramp: ['#05031a', '#1a0e52', '#4a2aa8', '#c6a8ff'], acc: ['coroa-estelar'], fx: ['#7a5cff', '#ff7ae0'],
    falas: { intro: ['As estrelas escolheram um lado. O meu.', 'Sinta o peso de uma galáxia inteira.'], win: ['Volte quando tiver uma constelação de força.', 'Mais uma estrela apagada.'] } },
  { id: 'fenix', name: 'Fênix', rar: 'mitica', traje: true, tex: 'chamas', ramp: ['#4a0800', '#c43a00', '#ffb000', '#fff4c0'], acc: ['coroa-chamas', 'asas-fenix'], fx: ['#ff6a00', '#ffe14a'],
    falas: { intro: ['Pode me derrubar. Eu volto das cinzas.', 'Cada queda me deixa mais quente.'], win: ['Fogo novo, vitória antiga.', 'Das cinzas, sempre de pé.'] } },
  { id: 'espectro', name: 'Espectro', rar: 'mitica', traje: true, tex: 'espectro', ramp: ['#140c28', '#4a2878', '#a070d0', '#f0e8ff'], acc: ['capuz-nevoa'], fx: ['#c8a0ff', '#6a48c0'],
    falas: { intro: ['Você não acerta o que não está aqui.', 'Já lutei esta luta. Do outro lado.'], win: ['Só restou o eco da sua derrota.', 'Até a próxima assombração.'] } },
  { id: 'holograma', name: 'Holograma', rar: 'mitica', traje: true, tex: 'holo', ramp: ['#12081c', '#3a1860', '#20c0e0', '#f0e8ff'], acc: ['antena-holo', 'barras-holo'], fx: ['#88a0ff', '#ff3ea8'],
    falas: { intro: ['Projeção carregada. Chance de vitória: cem por cento.', 'Você está lutando contra luz. Boa sorte.'], win: ['Fim da simulação. Resultado salvo.', 'Erro seu. Nenhum erro meu.'] } },
  { id: 'farao', name: 'Faraó', rar: 'mitica', traje: true, tex: 'farao', ramp: ['#2a1a04', '#8a5a0a', '#e0a81a', '#fff0a0'], ramp2: ['#040a2a', '#0a2070', '#2a5cff', '#9ab8ff'], acc: ['nemes', 'mascara-farao'], fx: ['#ffcc33', '#2a5cff'],
    falas: { intro: ['Curve-se diante da areia eterna.', 'Meu reino tem mil anos. Sua luta, três rounds.'], win: ['Mais um nome gravado na pirâmide.', 'A areia guarda quem perde.'] } },
  { id: 'dragao', name: 'Dragão', rar: 'mitica', traje: true, tex: 'escamas', ramp: ['#14080c', '#4a1420', '#a83828', '#e8b060'], acc: ['chifres-dragao', 'asas-dragao', 'cauda-dragao'], fx: ['#d4522a', '#ffc14a'],
    falas: { intro: ['O chão treme quando eu acordo.', 'Escama, fogo e paciência. Você tem pouco dos três.'], win: ['Mais um tesouro: a sua derrota.', 'O dragão não divide o céu.'] } },
  { id: 'sereia', name: 'Sereia', rar: 'mitica', traje: true, tex: 'mares', ramp: ['#042818', '#0c6840', '#18b070', '#d8ffe8'], acc: ['cauda-sereia'], fx: ['#14c888', '#ff6ec7'],
    falas: { intro: ['A maré entrou no ringue.', 'Cante baixo. A onda canta mais alto.'], win: ['A corrente levou quem hesitou.', 'De volta para o fundo, com calma.'] } },
  { id: 'lobisomem', name: 'Lobisomem', rar: 'mitica', traje: true, tex: 'pelagem', ramp: ['#1a140c', '#4a3828', '#8a6848', '#d0b090'], acc: ['orelhas-lobo', 'presas'], fx: ['#a86838', '#4a2018'],
    falas: { intro: ['A lua não pediu licença.', 'Hoje o instinto joga no meu lugar.'], win: ['A matilha fica com o round.', 'Uivo curto. Vitória longa.'] } },

  /* ---------- SO DE UM LUTADOR ---------- */
  /* Presidente (Tremor Urbano): terno escuro e faixa verde e amarela no peito.
     Generico: nenhum presidente real. */
  { id: 'presidente', name: 'Presidente', rar: 'ultra-rara', traje: true, only: ['urbano'], ramp: ['#07090f', '#141a28', '#2b3550', '#6a7898'], keepWhite: true, faixa: ['#0b8a3c', '#ffd21f'], acc: [], fx: ['#0bbf4c', '#ffd21f'] },
];

const Skins = {
  list: SKINS,
  raridades: RARIDADES,
  /* raridade da skin (objeto de RARIDADES) ou null para a Original */
  rarity(id) { const sk = Skins.get(id); return sk && sk.rar ? RARIDADES.find((r) => r.id === sk.rar) || null : null; },
  /* preco da skin: o campo price, ou o fallback do meio da faixa */
  price(id) {
    const sk = Skins.get(id);
    if (!sk || sk.id === 'original') return 0;
    if (typeof sk.price === 'number') return sk.price;
    const r = Skins.rarity(id);
    return r ? r.price : 0;
  },
  /* efeitos de habilidade: { tier, c1, c2 } ou null (comum / original) */
  fxOf(id) {
    const sk = Skins.get(id), r = Skins.rarity(id);
    if (!sk || !r || !r.fx || !sk.fx || !sk.fx.length) return null;
    return { tier: r.fx, c1: sk.fx[0], c2: sk.fx[1] || sk.fx[0], id: sk.id };
  },
  /* falas extras (so miticas): { intro: [...], win: [...] } ou null */
  falas(id) { const sk = Skins.get(id); return (sk && sk.falas) || null; },
  ids() { return SKINS.map((s) => s.id); },
  get(id) { return SKINS.find((s) => s.id === id) || SKINS[0]; },
  /* skins que o lutador pode usar (as "only" sao exclusivas de alguem) */
  listFor(fid) { return SKINS.filter((s) => !s.only || (fid && s.only.includes(fid))); },
  valid(id, fid) {
    const sk = typeof id === 'string' && SKINS.find((s) => s.id === id);
    if (!sk) return false;
    return !sk.only || !fid || sk.only.includes(fid);
  },
  /* acessorios que o traje veste (fighter.js desenha junto com os ligados) */
  accFor(id) { const sk = Skins.get(id); return (sk && sk.acc) || []; },
  /* skin seguinte/anterior na lista do lutador (setas da seleção) */
  step(id, dir, fid) {
    const L = Skins.listFor(fid);
    const i = Math.max(0, L.findIndex((s) => s.id === id));
    return L[(i + (dir < 0 ? L.length - 1 : 1)) % L.length].id;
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
    const fh = W ? Skins.faceHue(px, W) : null;
    if (sk.traje) return Skins._traje(px, sk, W, fh);
    const ah = Skins.accentHue(def);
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
  _hex(h) { const v = parseInt(h.replace('#', ''), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; },
  /* pixel de pele (mesmas regras dos recolors; o contorno mais escuro da
     pele fica de fora para a roupa preta tambem ganhar a cor do traje) */
  _isSkinPx(r, g, b, fh) {
    const [h, s, l] = Skins._hsl(r / 255, g / 255, b / 255);
    /* couro/tecido marrom escuro nao e pele: pele escura ainda e saturada */
    if (l < 0.3 && !(l >= 0.16 && s >= 0.42)) return false;
    if (Skins.isSkinTone(r, g, b)) return true;
    if (fh != null && Math.abs(h - fh) <= 7 && s > 0.2 && l > 0.18 && l < 0.88) return true;
    return (h <= 50 || h >= 335) && s >= 0.12 && s <= 0.62 && l >= 0.2 && l <= 0.62 && r > b + 6;
  },
  /* TRAJE: celula por celula (320x260), acha o corpo, deixa a cabeca como
     esta (cabelo e rosto) e repinta a roupa pela luminosidade com a rampa. */
  _traje(px, sk, W, fh) {
    const FW = 320, FH = 260;
    if (!W) W = FW;
    const H = Math.floor(px.length / 4 / W);
    const ramp = sk.ramp.map(Skins._hex);
    const faixa = sk.faixa ? sk.faixa.map(Skins._hex) : null;
    const rampAt = (t) => {
      const x = Math.max(0, Math.min(1, t)) * (ramp.length - 1);
      const i = Math.min(ramp.length - 2, Math.floor(x)), f = x - i;
      const a = ramp[i], b = ramp[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    };
    const ramp2 = sk.ramp2 ? sk.ramp2.map(Skins._hex) : null;
    const ramp2At = (t) => {
      if (!ramp2) return rampAt(t);
      const x = Math.max(0, Math.min(1, t)) * (ramp2.length - 1);
      const i = Math.min(ramp2.length - 2, Math.floor(x)), f = x - i;
      const a = ramp2[i], b = ramp2[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    };
    const rampOf = rampAt;
    sk._rampAt = rampOf;
    const skinCache = new Map();
    const isSkin = (r, g, b) => {
      const k = (r << 16) | (g << 8) | b;
      let v = skinCache.get(k);
      if (v === undefined) { v = Skins._isSkinPx(r, g, b, fh); skinCache.set(k, v); }
      return v;
    };
    for (let cy = 0; cy + FH <= H; cy += FH) {
      for (let cx = 0; cx + FW <= W; cx += FW) {
        /* caixa do corpo na celula */
        let x0 = FW, x1 = -1, y0 = FH, y1 = -1;
        for (let y = 0; y < FH; y++) {
          const row = ((cy + y) * W + cx) * 4;
          for (let x = 0; x < FW; x++) {
            if (px[row + x * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          }
        }
        if (x1 < 0) continue;
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        /* em pe: a cabeca e o topo do corpo; deitado/de lado: sem corte */
        const headCut = bh > bw * 0.9 ? y0 + bh * 0.17 : -1;
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const i = ((cy + y) * W + cx + x) * 4;
            if (px[i + 3] < 8) continue;
            const r = px[i], g = px[i + 1], b = px[i + 2];
            if (isSkin(r, g, b)) continue;
            if (y < headCut) continue;
            const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
            if (l < 0.035) continue; /* contorno */
            if (sk.keepWhite && l > 0.8 && (Math.max(r, g, b) - Math.min(r, g, b)) < 40) continue; /* camisa branca */
            let c = rampAt(Math.pow(l, 0.8) * 1.12);
            /* ultra: pontinhos da segunda cor, para a roupa nao parecer so a rampa da rara */
            if (sk.rar === 'ultra-rara' && !sk.tex && l > 0.42) {
              const spk = (((x + cx) * 13) ^ ((y + cy) * 7)) >>> 0;
              if (spk % 29 === 0 && sk.fx && sk.fx[1]) {
                const spark = Skins._hex(sk.fx[1]);
                c = [c[0] * 0.3 + spark[0] * 0.7, c[1] * 0.3 + spark[1] * 0.7, c[2] * 0.3 + spark[2] * 0.7];
              }
            }
            if (faixa && y > y0 + bh * 0.2 && y < y0 + bh * 0.62 && bh > bw * 0.9) {
              /* faixa presidencial: do ombro ao quadril, na diagonal */
              const u = (x - x0) / bw, v = (y - y0) / bh;
              const d = v - (0.2 + (u - 0.3) * 0.85);
              const ad = Math.abs(d);
              if (ad < 0.06) {
                const base = ad > 0.042 ? faixa[1] : faixa[0];
                const k = 0.55 + l * 0.9;
                c = [base[0] * k, base[1] * k, base[2] * k];
              }
            }
            if (sk.tex) c = Skins._tex(sk, c, l, x, y, cx, cy, x0, y0, bw, bh, ramp2At, px, i);
            px[i] = Math.min(255, c[0]); px[i + 1] = Math.min(255, c[1]); px[i + 2] = Math.min(255, c[2]);
          }
        }
      }
    }
    return px;
  },
  /* TEXTURAS DAS MITICAS (troca de visual): recebe a cor da rampa e devolve
     a cor final; pode mexer na transparencia (px[i + 3]). u/v = posicao no
     corpo (0..1). As texturas ficam presas a celula, entao brilham um pouco
     de um quadro para o outro, como tecido magico. */
  _tex(sk, c, l, x, y, cx, cy, x0, y0, bw, bh, ramp2At, px, i) {
    const u = (x - x0) / bw, v = (y - y0) / bh;
    const hash = (((x + cx) * 73856093) ^ ((y + cy) * 19349663)) >>> 0;
    const at = sk._rampAt;
    if (sk.tex === 'galaxia') {
      /* nebulosa roxa e rosa com estrelinhas */
      const neb = 0.5 + 0.5 * Math.sin(x * 0.09 + y * 0.05) * Math.cos(y * 0.07 - x * 0.03);
      let out = at(l * 0.75 + neb * 0.35);
      if (neb > 0.82) out = [out[0] * 0.7 + 255 * 0.3 * 0.9, out[1] * 0.7 + 122 * 0.3, out[2] * 0.7 + 224 * 0.3];
      if (hash % 17 === 0) out = [255, 255, 255];
      else if (hash % 17 === 1) out = [255, 170, 240];
      return out;
    }
    if (sk.tex === 'chamas') {
      /* fogo: amarelo embaixo, vermelho em cima, com lambidas */
      const flick = 0.16 * Math.sin(x * 0.35 + y * 0.12) + 0.1 * Math.sin(y * 0.5 - x * 0.2);
      const out = at(Math.max(0, Math.min(1, l * 0.4 + (1 - v) * 0.45 + flick)));
      if (hash % 29 === 0) return [255, 250, 200];
      return out;
    }
    if (sk.tex === 'espectro') {
      /* fantasma: translucido e sumindo da cintura para baixo */
      const a = v > 0.58 ? Math.max(0.12, 1 - (v - 0.58) * 2.1) : 0.78;
      px[i + 3] = Math.round(px[i + 3] * a);
      const wisp = 0.08 * Math.sin(y * 0.25 + x * 0.1);
      return at(Math.min(1, l * 0.9 + 0.15 + wisp));
    }
    if (sk.tex === 'holo') {
      /* holograma: ciano com linhas de varredura */
      px[i + 3] = Math.round(px[i + 3] * 0.84);
      const ry = (y + cy) % 4;
      let out = at(l * 0.85 + 0.18);
      if (ry === 0) out = [out[0] * 0.35, out[1] * 0.45, out[2] * 0.55];
      else if (ry === 1 && (hash % 7 === 0)) out = [255, 120, 240];
      return out;
    }
    if (sk.tex === 'farao') {
      /* faixas de ouro e lapis-lazuli; gola toda de ouro */
      if (v < 0.28) return at(l * 0.8 + 0.28);
      const band = Math.floor((y - y0) / 5) % 2;
      return band ? ramp2At(l * 0.85 + 0.2) : at(l * 0.75 + 0.3);
    }
    if (sk.tex === 'escamas') {
      /* escamas: xadrez de brilho por cima da rampa de fogo */
      const scale = (Math.floor(u * 14) + Math.floor(v * 18)) % 2;
      const out = at(l * 0.7 + (scale ? 0.24 : 0.04));
      if (hash % 19 === 0) return [Math.min(255, out[0] + 80), Math.min(255, out[1] + 40), out[2] * 0.6];
      return out;
    }
    if (sk.tex === 'mares') {
      /* água: faixas de onda e um pouco de transparência na barra */
      const wave = 0.5 + 0.5 * Math.sin(u * 16 + v * 5);
      px[i + 3] = Math.round(px[i + 3] * (v > 0.72 ? 0.7 : 0.92));
      const out = at(l * 0.62 + wave * 0.3);
      if (hash % 37 === 0) return [210, 255, 255];
      return out;
    }
    if (sk.tex === 'pelagem') {
      /* pelo: listras escuras e claras no sentido do corpo */
      const streak = Math.sin(x * 0.85 + y * 0.12) > 0.15 ? 0.2 : -0.1;
      return at(Math.max(0, Math.min(1, l * 0.82 + streak)));
    }
    if (sk.tex === 'verao') {
      /* Verao Lendario: camisa em por do sol (dourado no ombro, coral, roxo
         na barra) com hibisco branco e brilho de sol; bermuda de onda. */
      if (v >= 0.56) {
        const wave = 0.5 + 0.5 * Math.sin(u * 18 + v * 6 + Math.sin(y * 0.2) * 1.2);
        if (v < 0.575) return [255 * (0.6 + l * 0.4), 214 * (0.6 + l * 0.4), 90 * (0.6 + l * 0.4)];
        if (wave > 0.9 && hash % 3 === 0) return [235, 255, 255];
        return ramp2At(l * 0.55 + wave * 0.38);
      }
      const t = Math.max(0, Math.min(1, (v - 0.17) / 0.39));
      const row = Math.floor(y / 16);
      const dx = ((x + (row % 2) * 9) % 18) - 9, dy = (y % 16) - 8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) return [255, 226, 120];
      if (d2 <= 8) return [255 * (0.75 + l * 0.3), 246 * (0.75 + l * 0.3), 236 * (0.75 + l * 0.3)];
      if (hash % 53 === 0) return [255, 250, 210];
      return at(Math.max(0, Math.min(1, (1 - t) * 0.78 + l * 0.32)));
    }
    if (sk.tex === 'praia') {
      /* camisa havaiana: hibiscos numa grade fixa da celula; bermuda lisa de
         outra cor, com o cos claro. Sem furar o sprite. */
      if (v >= 0.56) {
        if (!sk._bAt) {
          const br = (sk.bermuda || sk.ramp).map(Skins._hex);
          sk._bAt = (t) => {
            const q = Math.max(0, Math.min(1, t)) * (br.length - 1);
            const k = Math.min(br.length - 2, Math.floor(q)), f = q - k;
            return [0, 1, 2].map((j) => br[k][j] + (br[k + 1][j] - br[k][j]) * f);
          };
        }
        if (v < 0.575) return [236, 232, 220].map((j) => j * (0.6 + l * 0.5));
        return sk._bAt(l * 0.9 + 0.08);
      }
      const row = Math.floor(y / 12);
      const dx = ((x + (row % 2) * 7) % 14) - 7, dy = (y % 12) - 6;
      const d2 = dx * dx + dy * dy;
      const k = 0.62 + l * 0.55;
      if (d2 <= 1) return [255 * k, 214 * k, 80 * k];
      if (d2 <= 6) return ramp2At(0.5 + l * 0.45 - (d2 >= 5 ? 0.14 : 0));
      if ((dx === 4 && dy === 3) || (dx === 5 && dy === 3) || (dx === 4 && dy === 4)) return [60 * k, 168 * k, 92 * k];
      return at(l * 0.85 + 0.14);
    }
    return c;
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
      if (sk.abs != null) nh = sk.abs + ((((h - ah) % 360) + 540) % 360 - 180) * 0.12; /* cor fixa, com variacao */
      else if (sk.tint && sk.tint.h != null) nh = sk.tint.h + (h - 200) * 0.15; /* sombria: tudo puxa para o azul */
    }
    const [r, g, b] = Skins._rgb(((nh % 360) + 360) % 360, ns, nl);
    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  },
};

/* Preco proprio de cada skin global. Dentro da faixa, a peca com mais
   acessorio ou textura custa mais. Exclusivas recebem o delas logo abaixo. */
const PRECO_SKIN = {
  rival: 120, neon: 210, sombria: 160, oceano: 190, floresta: 170, vinho: 230, areia: 100, ametista: 250, coral: 140, menta: 180,
  dourada: 600, gelo: 340, lava: 520, toxico: 400, choque: 360, aurora: 480, rubi: 560, eletrica: 440,
  monge: 700, zumbi: 760, cavaleiro: 820, detetive: 880, cauboi: 940, gladiador: 980, druida: 1020, ninja: 1060, viking: 1100, samurai: 1140, cangaceiro: 1160, pirata: 1200,
  saci: 1500, palhaco: 1580, cientista: 1660, heroi: 1740, mumia: 1820, vampiro: 1880, mago: 1960, 'ninja-gelo': 2020, alienigena: 2080, magico: 2140,
  'cavaleiro-sombrio': 2180, 'pirata-fantasma': 2220, ciborgue: 2280, anjo: 2320, demonio: 2360, cyberpunk: 2400, robo: 2440, astronauta: 2480, realeza: 2500, presidente: 2500,
  espectro: 3000, holograma: 3100, lobisomem: 3300, farao: 3500, cosmico: 3600, sereia: 4200, dragao: 4600, fenix: 5000,
};
for (const s of SKINS) if (PRECO_SKIN[s.id] != null) s.price = PRECO_SKIN[s.id];

/* Exclusivas: 2 por lutador (rara + ultra, ou rara + mítica nos chefes).
   A folha só é pintada quando a skin entra em cena (cache de 8). */
(function skinsExclusivas() {
  const FORMAS = { icaro: ['icaro-trans'], qwen: ['qwen-astra'], 'dev-senior': ['dev-senior-nano'], tomba: ['tomba-caveira'] };
  const usados = new Set();
  for (const s of SKINS) for (const c of s.fx || []) usados.add(String(c).toLowerCase());
  const hex = (h, s, l) => {
    const [r, g, b] = Skins._rgb(((h % 360) + 360) % 360, s, l);
    const n = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
    return '#' + n(r) + n(g) + n(b);
  };
  const livre = (h, s, l) => {
    for (let n = 0; n < 48; n++) {
      const c = hex(h + n * 5, s, l);
      if (!usados.has(c)) { usados.add(c); return c; }
    }
    return hex(h, s, l);
  };
  const rampa = (h) => [0.14, 0.32, 0.52, 0.78].map((l, i) => hex(h + (i === 3 ? 16 : 0), i === 0 ? 0.4 : 0.72, l));
  const FAIXA = { rara: [700, 1200], 'ultra-rara': [1500, 2500], mitica: [3000, 5000] };
  const precoFaixa = (rar, h, sobe) => {
    const [lo, hi] = FAIXA[rar];
    const t = Math.max(0, Math.min(1, ((Math.abs(h) % 40) + (sobe ? 16 : 0)) / 52));
    return lo + Math.round((hi - lo) * t);
  };
  /* textura mitica ganha a peca que muda a silhueta (asa, cauda, capuz...) */
  const EXTRA = {
    chamas: ['asas-fenix'],
    escamas: ['chifres-dragao', 'asas-dragao', 'cauda-dragao'],
    mares: ['cauda-sereia'],
    pelagem: ['orelhas-lobo'],
    espectro: ['capuz-nevoa'],
    holo: ['barras-holo'],
    farao: ['mascara-farao'],
    galaxia: ['coroa-estelar'],
  };
  /* fid, nome rara, matiz, acessório, nome da lenda, matiz 2, acessório 2, textura (mítica) ou '' */
  const temas = [
    ['du', 'Barão do Magma', 16, 'elmo', 'Apocalipse PHP', 8, 'chifres', 'chamas'],
    ['iales', 'Trono das IAs', 272, 'coroa-estelar', 'Enxame Soberano', 280, 'antena-holo', 'galaxia'],
    ['felipinho', 'Maré React', 196, 'aureola', 'Rei das Águas', 188, 'coroa', 'mares'],
    ['stack', 'Visitante da Lata', 92, 'capacete-astronauta', 'Imperador 1155', 84, 'visor', ''],
    ['gitmaster', 'Sombra do Commit', 248, 'mascara-ninja', 'Ninja sem Rastro', 258, 'kabuto', ''],
    ['bughunter', 'Caçadora Noturna', 330, 'chapeu-detetive', 'Lupa Carmesim', 348, 'monoculo', ''],
    ['frontend', 'Paleta Viva', 300, 'oculos-neon', 'Musa do Pixel', 312, 'coroa', ''],
    ['backend', 'Servidor Negro', 210, 'elmo', 'Colosso de Aço', 200, 'visor', ''],
    ['devops', 'Mestre do Cano', 36, 'chapeu-detetive', 'Engenheiro a Vapor', 28, 'cartola', ''],
    ['qa', 'Fiscal Dourado', 48, 'monoculo', 'Selo Vermelho', 4, 'chapeu-detetive', ''],
    ['scrum', 'Facilitador Lunar', 220, 'aureola', 'Sprint Eterna', 230, 'coroa', ''],
    ['fullstack', 'Arco de Stacks', 128, 'visor', 'Quem Veste Tudo', 150, 'cartola', ''],
    ['kotlin', 'Lambda de Gelo', 176, 'chapeu-mago', 'Dev da Neve', 184, 'elmo', ''],
    ['hacker', 'Fantasma Root', 268, 'capuz-espectral', 'Rei do Terminal', 290, 'visor', ''],
    ['java', 'Café Eterno', 24, 'cartola', 'Mestre da JVM', 32, 'monoculo', ''],
    ['merc', 'Contrato Negro', 340, 'elmo', 'Mercenário Cromado', 180, 'visor', ''],
    ['bhm', 'Raio Violeta', 262, 'aureola', 'Noir Elétrico', 250, 'oculos', ''],
    ['gemini', 'Duas Frequências', 168, 'antena-holo', 'Gêmea Eclipse', 300, 'mascara-heroi', ''],
    ['meta', 'Rede Dourada', 44, 'coroa', 'Conectora Estelar', 200, 'antena-holo', ''],
    ['mis', 'Brasa Mistral', 18, 'coroa-chamas', 'Nerd em Chamas', 40, 'chapeu-mago', 'chamas'],
    ['dev-senior', 'Último Plantão', 30, 'chapeu-detetive', 'Mentor de Ouro', 46, 'coroa', 'farao'],
    ['dolynho', 'Amiguinho Foguete', 14, 'gorro-natal', 'Festa Explosiva', 55, 'coroa-chamas', ''],
    ['urbano', 'Rei do Concreto', 22, 'elmo', 'Rachador', 6, 'chifres', 'escamas'],
    ['xeon', 'Coroa de Plasma', 320, 'coroa', 'Rainha Térmica', 12, 'coroa-chamas', 'chamas'],
    ['qwen', 'Constelação', 270, 'coroa-estelar', 'Deusa Astra', 286, 'aureola', 'galaxia'],
    ['thl', 'Sentinela', 140, 'elmo', 'Vigia do Lockdown', 210, 'capacete-astronauta', ''],
    ['lobao', 'Lobo da Lua', 26, 'presas', 'Alfa da Matilha', 34, 'chifres', 'pelagem'],
    ['winx-exe', 'Fada do Sistema', 292, 'aureola', 'Guardiã do Desktop', 190, 'antena-holo', 'holo'],
    ['dandara-query', 'Oráculo SQL', 160, 'chapeu-mago', 'Guardiã dos Dados', 205, 'monoculo', ''],
    ['nina-vector', 'Lança Estelar', 214, 'elmo', 'Pilota do Kestrel', 226, 'capacete-astronauta', ''],
    ['hana', 'Jardim Vivo', 118, 'coroa', 'Druida de Código', 136, 'chapeu-mago', ''],
    ['cyber-psicopata', 'SLA Carmesim', 354, 'visor', 'Enforcement', 0, 'mascara-ninja', ''],
    ['grika', 'Debaixo da Cama', 236, 'capuz-espectral', 'Sonhadora Sombria', 252, 'chapeu-mago', 'espectro'],
    ['guarda-digital', 'Muralha', 208, 'elmo', 'Sentinela do Perímetro', 198, 'visor', ''],
    ['engenheira-prompt', 'Arquiteta', 306, 'monoculo', 'Prompt Supremo', 276, 'chapeu-mago', ''],
    ['lia', 'Motoboy da Noite', 64, 'bone', 'Entregadora', 80, 'chapeu-cauboi', ''],
    ['nexo', 'Voz da Antena', 100, 'antena-holo', 'Rádio do Morro', 52, 'bone', ''],
    ['maximilian', 'Relógio de Ouro', 42, 'coroa', 'Mago da Hora', 50, 'chapeu-mago', 'farao'],
    ['t', 'Sem Máscara', 200, 'mascara-heroi', 'Guardião das 3:34', 188, 'capuz-espectral', 'holo'],
    ['hora-morta', 'Relógio Partido', 332, 'coroa-estelar', 'Minuto Eterno', 260, 'nemes', 'espectro'],
    ['jess', 'Bug Crítico', 328, 'oculos', 'Reabertura', 310, 'chapeu-detetive', ''],
    ['dante', 'Cinzas do 2:17', 20, 'elmo', 'Fênix do Incêndio', 38, 'coroa-chamas', 'chamas'],
    ['kaue', 'Luvas de Ouro', 40, 'faixa', 'Campeão da Quadra', 58, 'coroa', ''],
    ['lyra', 'Laço Encerrado', 156, 'chapeu-mago', 'Bibliotecária', 172, 'monoculo', ''],
    ['lzinn', 'Fora do Ar', 294, 'fone', 'Estrela da Live', 318, 'oculos-neon', ''],
    ['cracker', 'Exploit', 2, 'visor', 'Rachadura', 346, 'mascara-ninja', ''],
    ['captcha-guard', 'Prova Humana', 122, 'elmo', 'Muralha Captcha', 142, 'visor', ''],
    ['dev-veterano', 'Plantão Eterno', 168, 'chapeu-detetive', 'Veterano de Ferro', 206, 'elmo', ''],
    ['dev-virado', 'Código Quebrado', 288, 'oculos-neon', 'Bug Vivo', 334, 'capuz-espectral', ''],
    ['domador', 'Domador', 70, 'chapeu-cauboi', 'Fera Solta', 86, 'chifres', ''],
    ['icaro', 'Asas de Cera', 54, 'aureola', 'Queda do Sol', 10, 'coroa-chamas', ''],
    ['jester', 'Bobo Sinistro', 336, 'cartola', 'Corte do Rei', 48, 'coroa', ''],
    ['john-vibe', 'Onda', 164, 'oculos', 'Vibe Noturna', 244, 'fone', ''],
    ['kernor', 'Olho do Núcleo', 356, 'aureola', 'Colosso', 12, 'chifres', 'escamas'],
    ['kira', 'Martelo Azul', 216, 'elmo', 'Muralha', 204, 'elmo-viking', ''],
    ['kuno', 'Lâmina da Noite', 254, 'mascara-ninja', 'Kunoichi', 266, 'kabuto', ''],
    ['larper', 'Cosplay Real', 74, 'chapeu-pirata', 'Personagem Vivo', 110, 'elmo', ''],
    ['miko', 'Santuário', 4, 'nemes', 'Sacerdotisa', 338, 'aureola', ''],
    ['milena', 'Passo de Moda', 324, 'cartola', 'Desfile', 60, 'coroa', ''],
    ['nimbo', 'Nuvem', 194, 'aureola', 'Tempestade', 222, 'elmo', ''],
    ['odette', 'Lago', 186, 'coroa', 'Cisne Negro', 308, 'capuz-espectral', ''],
    ['ponteiro', 'Cursor', 178, 'monoculo', 'Seta', 126, 'visor', ''],
    ['rafael', 'Portador', 358, 'elmo', 'Rachado', 8, 'chifres', ''],
    ['stella', 'Estrela', 50, 'coroa-estelar', 'Constelação Menor', 234, 'aureola', ''],
    ['tomba', 'Estrada Molhada', 212, 'bone', 'Brasa da Encruzilhada', 18, 'coroa-chamas', ''],
  ];
  for (const [fid, n1, h1, a1, n2, h2, a2, tex] of temas) {
    const only = [fid].concat(FORMAS[fid] || []);
    const idR = (fid + '-alfa').slice(0, 24);
    const idL = (fid + '-lenda').slice(0, 24);
    SKINS.push({
      id: idR, name: n1, rar: 'rara', traje: true, only, ramp: rampa(h1), acc: [a1], fx: [livre(h1, 0.78, 0.52)],
      price: precoFaixa('rara', h1, false),
    });
    const fx2 = [livre(h2, 0.8, 0.48), livre(h2 + 42, 0.7, 0.62)];
    const accL = tex ? [...new Set([a2].concat(EXTRA[tex] || []))] : [a2];
    if (tex) {
      SKINS.push({
        id: idL, name: n2, rar: 'mitica', traje: true, tex, only, ramp: rampa(h2), acc: accL, fx: fx2,
        price: precoFaixa('mitica', h2, true),
        falas: {
          intro: [n2 + ' não é figurino. É o round.', 'Entra quem aguenta ' + n1.toLowerCase() + '.'],
          win: [n2 + ' fica com a história.', 'Volta quando o visual não for o bastante.'],
        },
      });
    } else {
      SKINS.push({
        id: idL, name: n2, rar: 'ultra-rara', traje: true, only, ramp: rampa(h2), acc: [a2], fx: fx2,
        price: precoFaixa('ultra-rara', h2, false),
      });
    }
  }
  /* Praia: uma ultra rara por lutador. Camisa florida, bermuda, oculos,
     chapeu de palha ou bone, e um item que nao repete o desenho do vizinho. */
  const PRAIA_FALA = [
    ['Bora pro mar!', 'A maré levou o round.'],
    ['A maré escolheu o meu lado.', 'Volta quando a água baixar.'],
    ['A prancha já está na água.', 'A prancha ficou com a vitória.'],
    ['O balde encheu de areia.', 'Balde cheio, round ganho.'],
    ['A toalha é o meu ringue.', 'A toalha continua no lugar.'],
    ['Sombra boa, soco melhor.', 'Na sombra eu ganho também.'],
    ['A estampa é mais forte que o golpe.', 'A estampa não desbotou.'],
    ['O servidor esfriou na água.', 'Servidor online, rival offline.'],
    ['O cano virou chuveiro.', 'O chuveiro fechou o round.'],
    ['Aprovado: dia de praia.', 'Selo de verão: aprovado.'],
    ['A sprint acaba na areia.', 'A sprint acabou na areia.'],
    ['Levo a stack e o protetor.', 'A stack sobreviveu ao sal.'],
    ['O gelo virou picolé.', 'O picolé derreteu. Eu não.'],
    ['Root na areia molhada.', 'Acesso root à vitória.'],
    ['O café agora é água de coco.', 'O coco ficou para o vencedor.'],
    ['Contrato assinado no quiosque.', 'Contrato cumprido na areia.'],
    ['O raio também gosta de verão.', 'O raio acertou a onda, não a mim.'],
    ['Duas boias, um round.', 'Uma boia sobrou. A minha.'],
    ['A rede pega onda, não só dado.', 'A rede segurou o round.'],
    ['A brasa apagou na espuma.', 'A brasa secou na vitória.'],
    ['O plantão hoje é no calçadão.', 'O plantão rendeu um pôr do sol.'],
    ['O foguete virou balde.', 'O balde do foguete transbordou.'],
    ['O concreto também toma sol.', 'O concreto aguentou a maré.'],
    ['Plasma não, protetor solar.', 'Protetor solar: fator vitória.'],
    ['A constelação refletiu na água.', 'A constelação ficou no céu. O round, comigo.'],
    ['A sentinela vigia a maré.', 'A sentinela não piscou.'],
    ['O lobo trocou a lua pelo sol.', 'O lobo voltou seco.'],
    ['A fada foi de chinelo.', 'Chinelo no lugar, vitória também.'],
    ['A consulta hoje é na areia.', 'Consulta encerrada na areia.'],
    ['A lança virou remo.', 'O remo chegou primeiro.'],
    ['O jardim desceu para a praia.', 'O jardim floresceu na praia.'],
    ['Até o SLA tira folga.', 'Folga concedida. Para mim.'],
    ['Debaixo do guarda-sol, não da cama.', 'O guarda-sol ficou de pé.'],
    ['A muralha hoje é de areia.', 'Muralha de areia, vitória sólida.'],
    ['O prompt pede protetor.', 'O prompt devolveu: você ganhou.'],
    ['A entrega é na beira da água.', 'Entrega feita antes da maré.'],
    ['O rádio toca moda de verão.', 'O rádio anunciou o vencedor.'],
    ['O relógio marcou meio-dia na areia.', 'Meio-dia. E o round é meu.'],
    ['Primeira vez no mar. Vamos.', 'A primeira praia já valeu.'],
    ['O relógio parou no horário da praia.', 'O relógio marca a minha vitória.'],
    ['Bug encontrado: areia no teclado.', 'Bug fechado. Praia aberta.'],
    ['As cinzas viraram areia quente.', 'A areia cobriu quem perdeu.'],
    ['A quadra hoje é a beira-mar.', 'Beira-mar, placar fechado.'],
    ['O laço ficou na canga.', 'A canga ficou comigo.'],
    ['A live é direto da areia.', 'A live acabou no meu nome.'],
    ['Exploit na onda. Falhou.', 'A onda não explorou nada.'],
    ['Prove que você é humano: entra na água.', 'Humano confirmado. Vitória também.'],
    ['O veterano trouxe a cadeira.', 'A cadeira nem balançou.'],
    ['O código quebrou foi o do guarda-sol.', 'O guarda-sol sobreviveu.'],
    ['A fera também quer o mar.', 'A fera volta para a sombra.'],
    ['As asas secaram no sol.', 'As asas secaram a tempo.'],
    ['O bobo trouxe o balde.', 'O balde do bobo ganhou.'],
    ['A onda é a minha doutrina.', 'A doutrina da onda fechou.'],
    ['Até o núcleo tira o dia.', 'O núcleo tirou o dia. E o round.'],
    ['O martelo ficou na toalha.', 'O martelo descansou na vitória.'],
    ['A lâmina hoje corta água.', 'A água não cortou o meu round.'],
    ['Vim de bermuda. O round também.', 'Bermuda no lugar. Vitória também.'],
    ['O santuário hoje é a maré.', 'A maré abençoou este round.'],
    ['O desfile é descalço.', 'Descalço e campeão.'],
    ['A nuvem fez sombra na areia.', 'A sombra da nuvem ficou para o outro.'],
    ['O lago inteiro veio junto.', 'O lago comemorou baixo.'],
    ['O cursor apontou para o mar.', 'O cursor parou no vencedor.'],
    ['O portador trouxe o balde.', 'O balde voltou cheio.'],
    ['A estrela caiu na espuma.', 'A estrela não afundou.'],
    ['A moto atolou na areia. Eu não.', 'A corrente secou no varal.'],
    ['Até o boneco merece um dia de sol.', 'O boneco voltou sem lasca.'],
  ];
  /* paletas de verao: camisa, flor e bermuda. Nada de neon no corpo todo. */
  const VERAO = [
    [8, 48, '#1b3a5c'], [176, 335, '#f0e2c0'], [202, 45, '#2a2a3a'], [34, 330, '#1f6f8b'],
    [150, 10, '#3b2f5c'], [332, 52, '#f2f0ea'], [24, 190, '#1e4f6e'], [214, 30, '#d8c49a'],
    [40, 340, '#2a4a6a', 0.1], [272, 160, '#e6e0d0'], [354, 200, '#24324a'], [186, 18, '#5a3a2a'],
  ];
  const rampaCamisa = (h, sat) => [0.3, 0.48, 0.66, 0.84].map((l, i) => hex(h + (i === 3 ? 8 : 0), sat != null ? sat : (i === 0 ? 0.45 : 0.68), l + (sat != null ? 0.08 : 0)));
  const rampaFlor = (h) => [0.42, 0.6, 0.76, 0.9].map((l) => hex(h, 0.82, l));
  const rampaBermuda = (c) => {
    const [r, g, b] = Skins._hex(c).map((v) => v / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2;
    const S = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * L - 1));
    let H = 0;
    if (mx !== mn) H = mx === r ? 60 * (((g - b) / (mx - mn)) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4);
    return [0.45, 0.72, 1, 1.25].map((k) => hex(H, Math.min(0.6, S), Math.max(0.08, Math.min(0.92, L * k))));
  };
  const CHAPEUS = ['chapeu-palha', 'bone-virado'];
  const VERAO_FALA = [
    ['O sol nasceu do meu lado.', 'Pôr do sol com placar fechado.'],
    ['Hoje a onda sou eu.', 'A onda passou. Você ficou.'],
    ['Prancha nas costas, coroa na cabeça.', 'A coroa nem molhou.'],
    ['Maré alta de poder.', 'Maré baixa pra você.'],
    ['Até o mar abriu passagem.', 'O mar aplaudiu de pé.'],
    ['Verão lendário, round lendário.', 'Lenda de verão confirmada.'],
    ['Traz o protetor fator mil.', 'Nem o protetor te salvou.'],
    ['O tubo perfeito chegou.', 'Saí do tubo campeão.'],
    ['Areia quente, golpe mais quente.', 'Queimou mais que o sol do meio-dia.'],
    ['Hibisco na coroa, raio no punho.', 'Flor no cabelo e vitória na mão.'],
  ];
  temas.concat([['boneco-treino']]).forEach((row, i) => {
    const fid = row[0];
    const only = [fid].concat(FORMAS[fid] || []);
    const [hc, hf, bc, sat] = VERAO[i % VERAO.length];
    const h = hc + Math.floor(i / VERAO.length) * 7;
    const fala = PRAIA_FALA[i];
    SKINS.push({
      id: (fid + '-praia').slice(0, 24),
      name: 'Praia',
      rar: 'ultra-rara',
      traje: true,
      tex: 'praia',
      praia: true,
      only,
      ramp: rampaCamisa(h, sat),
      ramp2: rampaFlor(hf),
      bermuda: rampaBermuda(bc),
      acc: [CHAPEUS[i % 2], 'oculos', 'colar-flores-' + ((i % 6) + 1)],
      fx: [livre(186 + (i % 8) * 3, 0.85, 0.5 + (i % 5) * 0.05), livre(hf, 0.85, 0.6 + (i % 4) * 0.04)],
      price: 1500 + ((i * 37) % 1001),
      falas: { intro: [fala[0]], win: [fala[1]] },
    });
    /* Verao Lendario: a mitica da praia, para quem quer apelar. */
    const VF = VERAO_FALA[i % VERAO_FALA.length], VF2 = VERAO_FALA[(i + 5) % VERAO_FALA.length];
    SKINS.push({
      id: (fid + '-verao').slice(0, 24),
      name: 'Verão Lendário',
      rar: 'mitica',
      traje: true,
      tex: 'verao',
      praia: true,
      lendario: true,
      only,
      ramp: ['#3a0e4a', '#a0286a', '#ff6a4a', '#ffd25a'],
      ramp2: ['#05284a', '#0a64a0', '#22b8d8', '#9af2ff'],
      acc: ['coroa-hibisco', 'oculos-neon', 'colar-flores-' + (((i + 3) % 6) + 1), 'prancha-surf-' + ((i % 3) + 1)],
      fx: [livre(18 + (i % 6) * 3, 0.95, 0.58 + (i % 4) * 0.03), livre(188 + (i % 7) * 3, 0.9, 0.62 + (i % 3) * 0.04)],
      price: 3200 + ((i * 53) % 1801),
      falas: { intro: [fala[0], VF[0], VF2[0]], win: [fala[1], VF[1], VF2[1]] },
    });
  });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { SKINS, Skins };
