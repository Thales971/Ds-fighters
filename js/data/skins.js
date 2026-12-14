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

  /* ---------- COMUNS: so a cor ----------
     cores = paleta da skin, peca de roupa maior primeiro (com a mascara da
     folha, Skins._pintar). hue/sat/abs/tint ficam para quem nao tem mascara. */
  /* cor oposta da roupa; roupa cinza/preta/branca ganha um tom da cor oposta */
  { id: 'rival', name: 'Rival', rar: 'comum', espelho: true, hue: 180, sat: 1.05, light: 1, tint: { dh: 180, s: 0.38 } },
  /* um quarto de volta, mais saturada e um pouco mais clara */
  { id: 'neon', name: 'Neon', rar: 'comum', cores: ['#6a2cf0', '#14d8f0', '#ff36b0', '#c8f53a'], hue: 95, sat: 1.35, light: 1.06, tint: { dh: 95, s: 0.5 } },
  /* noite: roupa escura e fria, pouco saturada */
  { id: 'sombria', name: 'Sombria', rar: 'comum', cores: ['#2a2f48', '#4a3868', '#16182a', '#7c86a8'], hue: 0, sat: 0.45, light: 0.72, tint: { h: 232, s: 0.48 } },
  /* abs = matiz fixo: a roupa toda vai para essa cor, com as variacoes de tom */
  { id: 'oceano', name: 'Oceano', rar: 'comum', cores: ['#1f5fb0', '#0f2c58', '#2fc0c8', '#e6d8b8'], abs: 222, sat: 1.25, light: 0.78, tint: { h: 222, s: 0.48 } },
  { id: 'floresta', name: 'Floresta', rar: 'comum', cores: ['#2f6e3c', '#5c4228', '#8cb55a', '#d8c898'], abs: 148, sat: 0.75, light: 0.7, tint: { h: 148, s: 0.34 } },
  { id: 'vinho', name: 'Vinho', rar: 'comum', cores: ['#7c1e40', '#2c1824', '#c88898', '#d6b066'], abs: 342, sat: 0.95, light: 0.8, tint: { h: 342, s: 0.3 } },
  { id: 'areia', name: 'Areia', rar: 'comum', cores: ['#d4bc92', '#86663f', '#f0e6d2', '#3c6a78'], abs: 42, sat: 0.55, light: 1.08, tint: { h: 42, s: 0.22 } },
  { id: 'ametista', name: 'Ametista', rar: 'comum', cores: ['#7a3cc0', '#36205e', '#c6a4ee', '#ece4f6'], abs: 282, sat: 0.85, light: 0.96, tint: { h: 282, s: 0.32 } },
  { id: 'coral', name: 'Coral', rar: 'comum', cores: ['#ee6a54', '#2e4e70', '#ffcab0', '#ffdc84'], abs: 8, sat: 0.9, light: 1.02, tint: { h: 8, s: 0.34 } },
  { id: 'menta', name: 'Menta', rar: 'comum', cores: ['#78d8bc', '#2c6c64', '#eaf8f2', '#f0a2b6'], abs: 158, sat: 0.7, light: 1.1, tint: { h: 158, s: 0.26 } },

  /* ---------- SUPER-COMUNS: cor + habilidades na cor da skin ---------- */
  /* ouro: tudo que não é pele puxa para o dourado */
  { id: 'dourada', name: 'Dourada', rar: 'super-comum', cores: ['#d4a020', '#8a5a12', '#f8dc80', '#4a2c10'], gold: true, fx: ['#ffd23a'] },
  { id: 'gelo', name: 'Gelo', rar: 'super-comum', cores: ['#9cd8f2', '#e6f6ff', '#3a7cb6', '#1a3c66'], abs: 192, sat: 0.75, light: 1.16, tint: { h: 192, s: 0.3 }, fx: ['#8fe8ff'] },
  { id: 'lava', name: 'Lava', rar: 'super-comum', cores: ['#d4401c', '#2a1612', '#ffae2a', '#ff6a2a'], abs: 14, sat: 1.3, light: 0.95, tint: { h: 14, s: 0.42 }, fx: ['#ff5a1f'] },
  { id: 'toxico', name: 'Tóxico', rar: 'super-comum', cores: ['#78d22a', '#2a3222', '#d6fa4a', '#9a40f0'], abs: 96, sat: 1.35, light: 1.02, tint: { h: 96, s: 0.45 }, fx: ['#7dff3a'] },
  { id: 'choque', name: 'Rosa Choque', rar: 'super-comum', cores: ['#f63aa8', '#2c1638', '#ffcdec', '#36e6f6'], abs: 318, sat: 1.3, light: 1.05, tint: { h: 318, s: 0.42 }, fx: ['#ff4fd8'] },
  { id: 'aurora', name: 'Aurora', rar: 'super-comum', cores: ['#20c4a4', '#2a2662', '#9a7cf8', '#d6fcee'], abs: 168, sat: 0.9, light: 1.12, tint: { h: 168, s: 0.34 }, fx: ['#14f0c8'] },
  { id: 'rubi', name: 'Rubi', rar: 'super-comum', cores: ['#be143e', '#3c0c1a', '#f86a8a', '#f4cc76'], abs: 352, sat: 1.25, light: 0.9, tint: { h: 352, s: 0.4 }, fx: ['#e20b45'] },
  { id: 'eletrica', name: 'Elétrica', rar: 'super-comum', cores: ['#2e5cfa', '#121c42', '#78d4ff', '#ffe04a'], abs: 232, sat: 1.15, light: 1.04, tint: { h: 232, s: 0.38 }, fx: ['#3d5bff'] },

  /* ---------- TRAJES (arquetipos de ficcao, genericos) ----------
     ramp = cores da roupa do escuro ao claro: a roupa inteira (abaixo da
     cabeca) e repintada por luminosidade com essa rampa, entao muda de
     verdade mesmo em roupa preta/cinza. tex = material pintado DENTRO do
     sprite (metal, listras, couro...): nada de PNG colado por cima.
     fx = cor (ou duas) das habilidades. */
  /* RARAS */
  { id: 'cavaleiro', name: 'Cavaleiro', rar: 'rara', traje: true, ramp: ['#1c2030', '#5c6570', '#d4b15a', '#f3e2a0'], tex: 'metal', fx: ['#7d93b0'] },
  { id: 'pirata', name: 'Pirata', rar: 'rara', traje: true, ramp: ['#0c1014', '#1c2830', '#8a7040', '#e8d8a0'], tex: 'listras', fx: ['#ff9a2a'] },
  { id: 'ninja', name: 'Ninja', rar: 'rara', traje: true, ramp: ['#05060c', '#10121c', '#2a2458', '#6a5cff'], tex: 'faixas', fx: ['#5c4dff'] },
  { id: 'cauboi', name: 'Caubói', rar: 'rara', traje: true, ramp: ['#1a120c', '#2e4468', '#8a4a22', '#e8c48a'], tex: 'couro', fx: ['#f2a04a'] },
  { id: 'samurai', name: 'Samurai', rar: 'rara', traje: true, ramp: ['#1a0808', '#7a1820', '#e0b45a', '#f8e6b0'], tex: 'metal', fx: ['#e0232a'] },
  { id: 'viking', name: 'Viking', rar: 'rara', traje: true, ramp: ['#16181e', '#3a4250', '#8a9098', '#d8c4a8'], tex: 'metal', fx: ['#d4543c'] },
  { id: 'detetive', name: 'Detetive', rar: 'rara', traje: true, ramp: ['#1c2214', '#3d4a28', '#7a8a48', '#e4d7b0'], tex: 'couro', fx: ['#b7c96a'] },
  { id: 'monge', name: 'Monge', rar: 'rara', traje: true, ramp: ['#3a1804', '#8a4010', '#e8892a', '#ffe0a8'], tex: 'bordado', fx: ['#c45a12'] },
  { id: 'druida', name: 'Druida', rar: 'rara', traje: true, ramp: ['#0c2414', '#1d5a32', '#3d9a58', '#c8f0c0'], tex: 'folhas', fx: ['#2ecc71'] },
  { id: 'gladiador', name: 'Gladiador', rar: 'rara', traje: true, ramp: ['#2a1a0c', '#6a4420', '#c48848', '#f0d8b0'], tex: 'couro', fx: ['#c9843a'] },
  { id: 'cangaceiro', name: 'Cangaceiro', rar: 'rara', traje: true, ramp: ['#2a1c10', '#6a4a28', '#c4924a', '#f0d8a8'], tex: 'couro', fx: ['#e0a040'] },
  { id: 'zumbi', name: 'Zumbi', rar: 'rara', traje: true, ramp: ['#1a2410', '#3a4a22', '#6a8a40', '#c8d8a0'], tex: 'manchas', fx: ['#6a8f20'] },

  /* ULTRA RARAS */
  { id: 'mago', name: 'Mago', rar: 'ultra-rara', traje: true, ramp: ['#120c2e', '#33207a', '#6a48c8', '#c9b6ff'], tex: 'estrelas', fx: ['#a07bff', '#ffe066'] },
  { id: 'ciborgue', name: 'Ciborgue', rar: 'ultra-rara', traje: true, ramp: ['#0a1620', '#1c4054', '#3fa0c0', '#c8f6ff'], tex: 'circuito', fx: ['#46e6ff', '#ff3bd0'] },
  { id: 'anjo', name: 'Anjo', rar: 'ultra-rara', traje: true, ramp: ['#3a3420', '#c6b07a', '#f7f1dc', '#fff8e8'], tex: 'bordado', fx: ['#fff1a8', '#9fd4ff'] },
  { id: 'demonio', name: 'Demônio', rar: 'ultra-rara', traje: true, ramp: ['#14080a', '#3a1014', '#8a2018', '#ffb060'], tex: 'brasas', fx: ['#c41818', '#ff9a3c'] },
  { id: 'magico', name: 'Mágico', rar: 'ultra-rara', traje: true, ramp: ['#0c0c14', '#2a1030', '#7a2060', '#f2efe6'], tex: 'listras', fx: ['#e0306a', '#ffe9c0'] },
  { id: 'vampiro', name: 'Vampiro', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#1a0810', '#4a1020', '#a81830'], tex: 'bordado', fx: ['#8e1238', '#d070ff'] },
  { id: 'astronauta', name: 'Astronauta', rar: 'ultra-rara', traje: true, ramp: ['#1a2430', '#4a5668', '#e8eef4', '#ff7a1a'], tex: 'metal', fx: ['#ff9e2a', '#3aa0ff'] },
  { id: 'heroi', name: 'Super-herói', rar: 'ultra-rara', traje: true, ramp: ['#0a1440', '#16308f', '#2f6bff', '#d6e6ff'], tex: 'emblema', fx: ['#245bff', '#ffcf33'] },
  { id: 'pirata-fantasma', name: 'Pirata Fantasma', rar: 'ultra-rara', traje: true, ramp: ['#041820', '#0a4050', '#3a90a0', '#d0f0f0'], tex: 'listras', fx: ['#2ad0c0', '#e8d8ff'] },
  { id: 'cavaleiro-sombrio', name: 'Cavaleiro Sombrio', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#2a1018', '#6a1828', '#c0a0a8'], tex: 'metal', fx: ['#ff2040', '#6a0a18'] },
  { id: 'robo', name: 'Robô Gigante', rar: 'ultra-rara', traje: true, ramp: ['#101418', '#2a3848', '#6a8098', '#d0e0f0'], tex: 'metal', fx: ['#40e0ff', '#ffb020'] },
  { id: 'alienigena', name: 'Alienígena', rar: 'ultra-rara', traje: true, ramp: ['#06140c', '#123020', '#3a8a40', '#c0f0a0'], tex: 'manchas', fx: ['#39ff6a', '#b06bff'] },
  { id: 'cyberpunk', name: 'Cyberpunk', rar: 'ultra-rara', traje: true, ramp: ['#120818', '#3a1040', '#c02080', '#40e8f0'], tex: 'circuito', fx: ['#ff4d9a', '#7af0ff'] },
  { id: 'ninja-gelo', name: 'Ninja de Gelo', rar: 'ultra-rara', traje: true, ramp: ['#061018', '#103040', '#4aa0c8', '#e8f6ff'], tex: 'gelo', fx: ['#3ec8ff', '#a0ffe8'] },
  { id: 'realeza', name: 'Realeza', rar: 'ultra-rara', traje: true, ramp: ['#2a1808', '#6a4010', '#d4a017', '#fff0c0'], tex: 'bordado', fx: ['#e8b000', '#5b2ad6'] },
  { id: 'cientista', name: 'Cientista Maluco', rar: 'ultra-rara', traje: true, ramp: ['#101418', '#2a3038', '#8a9098', '#e8ffe0'], tex: 'circuito', fx: ['#b6ff4a', '#4ad0ff'] },
  { id: 'mumia', name: 'Múmia', rar: 'ultra-rara', traje: true, ramp: ['#3a2a14', '#8a7040', '#d8c090', '#f4efe0'], tex: 'faixas', fx: ['#e8d2a0', '#2a6a4a'] },
  { id: 'palhaco', name: 'Palhaço Sinistro', rar: 'ultra-rara', traje: true, ramp: ['#1a0610', '#6a1020', '#e02040', '#f0e8d0'], tex: 'listras', fx: ['#ff4d6a', '#39d64a'] },
  { id: 'saci', name: 'Saci', rar: 'ultra-rara', traje: true, ramp: ['#2a0606', '#8a1010', '#e03020', '#f0c060'], tex: 'bordado', fx: ['#ff7a18', '#1f8a3a'] },

  /* MITICAS: troca de visual (tex = textura propria na roupa), falas extras */
  { id: 'cosmico', name: 'Guardião Cósmico', rar: 'mitica', traje: true, tex: 'galaxia', ramp: ['#05031a', '#1a0e52', '#4a2aa8', '#c6a8ff'], fx: ['#7a5cff', '#ff7ae0'],
    falas: { intro: ['As estrelas escolheram um lado. O meu.', 'Sinta o peso de uma galáxia inteira.'], win: ['Volte quando tiver uma constelação de força.', 'Mais uma estrela apagada.'] } },
  { id: 'fenix', name: 'Fênix', rar: 'mitica', traje: true, tex: 'chamas', ramp: ['#4a0800', '#c43a00', '#ffb000', '#fff4c0'], fx: ['#ff6a00', '#ffe14a'],
    falas: { intro: ['Pode me derrubar. Eu volto das cinzas.', 'Cada queda me deixa mais quente.'], win: ['Fogo novo, vitória antiga.', 'Das cinzas, sempre de pé.'] } },
  { id: 'espectro', name: 'Espectro', rar: 'mitica', traje: true, tex: 'espectro', ramp: ['#140c28', '#4a2878', '#a070d0', '#f0e8ff'], fx: ['#c8a0ff', '#6a48c0'],
    falas: { intro: ['Você não acerta o que não está aqui.', 'Já lutei esta luta. Do outro lado.'], win: ['Só restou o eco da sua derrota.', 'Até a próxima assombração.'] } },
  { id: 'holograma', name: 'Holograma', rar: 'mitica', traje: true, tex: 'holo', ramp: ['#12081c', '#3a1860', '#20c0e0', '#f0e8ff'], fx: ['#88a0ff', '#ff3ea8'],
    falas: { intro: ['Projeção carregada. Chance de vitória: cem por cento.', 'Você está lutando contra luz. Boa sorte.'], win: ['Fim da simulação. Resultado salvo.', 'Erro seu. Nenhum erro meu.'] } },
  { id: 'farao', name: 'Faraó', rar: 'mitica', traje: true, tex: 'farao', ramp: ['#2a1a04', '#8a5a0a', '#e0a81a', '#fff0a0'], ramp2: ['#040a2a', '#0a2070', '#2a5cff', '#9ab8ff'], fx: ['#ffcc33', '#2a5cff'],
    falas: { intro: ['Curve-se diante da areia eterna.', 'Meu reino tem mil anos. Sua luta, três rounds.'], win: ['Mais um nome gravado na pirâmide.', 'A areia guarda quem perde.'] } },
  { id: 'dragao', name: 'Dragão', rar: 'mitica', traje: true, tex: 'escamas', ramp: ['#14080c', '#4a1420', '#a83828', '#e8b060'], fx: ['#d4522a', '#ffc14a'],
    falas: { intro: ['O chão treme quando eu acordo.', 'Escama, fogo e paciência. Você tem pouco dos três.'], win: ['Mais um tesouro: a sua derrota.', 'O dragão não divide o céu.'] } },
  { id: 'sereia', name: 'Sereia', rar: 'mitica', traje: true, tex: 'mares', ramp: ['#042818', '#0c6840', '#18b070', '#d8ffe8'], fx: ['#14c888', '#ff6ec7'],
    falas: { intro: ['A maré entrou no ringue.', 'Cante baixo. A onda canta mais alto.'], win: ['A corrente levou quem hesitou.', 'De volta para o fundo, com calma.'] } },
  { id: 'lobisomem', name: 'Lobisomem', rar: 'mitica', traje: true, tex: 'pelagem', ramp: ['#1a140c', '#4a3828', '#8a6848', '#d0b090'], fx: ['#a86838', '#4a2018'],
    falas: { intro: ['A lua não pediu licença.', 'Hoje o instinto joga no meu lugar.'], win: ['A matilha fica com o round.', 'Uivo curto. Vitória longa.'] } },

  /* ---------- SO DE UM LUTADOR ---------- */
  /* Presidente (Tremor Urbano): terno escuro e faixa verde e amarela no peito.
     Generico: nenhum presidente real. */
  { id: 'presidente', name: 'Presidente', rar: 'ultra-rara', traje: true, only: ['urbano'], ramp: ['#07090f', '#141a28', '#2b3550', '#6a7898'], keepWhite: true, faixa: ['#0b8a3c', '#ffd21f'], fx: ['#0bbf4c', '#ffd21f'] },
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
  accFor(id) { const sk = Skins.get(id); return (sk && sk.acc) || []; }, /* nenhuma skin usa mais: tudo e pintado no sprite */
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
  recolor(px, skinId, def, W, M) {
    const sk = Skins.get(skinId);
    if (!sk || sk.id === 'original') return px;
    /* com a MASCARA da folha (SpriteGen.mascara): so a roupa muda, peca por peca */
    if (M && M.m && M.m.length * 4 === px.length && W) return Skins._pintar(px, sk, W, def, M);
    const fh = W ? Skins.faceHue(px, W) : null;
    /* com a folha (W): so a roupa do corpo muda; cabeca, cabelo e pele ficam */
    if (sk.traje || W >= 320) return Skins._traje(px, sk, W, fh, def);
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
  /* sRGB <-> CIE Lab (D65): a troca de cor por peca anda em Lab para manter
     a sombra (L) do desenho e trocar so a cor (a, b) */
  _lab(r, g, b) {
    const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const R = f(r), G = f(g), B = f(b);
    const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const q = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = q(X), fy = q(Y), fz = q(Z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  },
  _labRgb(L, a, b) {
    const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
    const iq = (t) => (t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787);
    const X = iq(fx) * 0.95047, Y = iq(fy), Z = iq(fz) * 1.08883;
    const g = (c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(c * 255))); };
    return [g(X * 3.2406 - Y * 1.5372 - Z * 0.4986), g(-X * 0.9689 + Y * 1.8758 + Z * 0.0415), g(X * 0.0557 - Y * 0.2040 + Z * 1.0570)];
  },
  /* COR ALVO de cada peca (indice 1..N) numa skin de recolor. sk.cores =
     paleta da skin (peca maior primeiro). A cor que ficaria parecida com a
     original da peca e trocada pela proxima da paleta: a skin sempre muda.
     Rival (espelho): cor complementar de cada peca, na mesma luz. */
  _alvos(sk, pecas, def) {
    const out = [null];
    const cores = (sk.cores || []).map((c) => Skins._lab(...Skins._hex(c)));
    const usados = new Set();
    /* a cor principal da paleta vai para a peca que mais aparece: a de cima
       (blusa, jaqueta) pesa mais que a calca do mesmo tamanho */
    const PESO = { cima: 1.3, inteiro: 1, baixo: 0.8 };
    const prio = pecas.map((pc, k) => k).sort((x, y) => pecas[y][0] * (PESO[pecas[y][6]] || 1) - pecas[x][0] * (PESO[pecas[x][6]] || 1));
    prio.forEach((k, r) => {
      const pc = pecas[k];
      const L = pc[1], a = pc[2], b = pc[3], C = Math.hypot(a, b);
      if (sk.espelho || !cores.length) {
        if (C >= 12) { out[k + 1] = [L, -a, -b]; return; }
        /* peca sem cor (preto/branco/cinza): ganha a cor oposta da do lutador,
           com a luz puxada para o meio (branco vira claro colorido, preto vira escuro colorido) */
        const h = ((Skins.accentHue(def) + 180) % 360) * Math.PI / 180;
        const L2 = L > 60 ? L - 24 : L < 30 ? L + 18 : L;
        out[k + 1] = [L2, Math.cos(h) * 44, Math.sin(h) * 44];
        return;
      }
      let j = r % cores.length;
      for (let t = 0; t < cores.length; t++) {
        const c = cores[(r + t) % cores.length];
        const longe = Math.hypot(c[0] - L, (c[1] - a) * 1.4, (c[2] - b) * 1.4) >= 26;
        if (longe && (!usados.has((r + t) % cores.length) || t === cores.length - 1)) { j = (r + t) % cores.length; break; }
      }
      usados.add(j);
      out[k + 1] = cores[j];
    });
    /* a luz de cada peca fica do mesmo lado da peca principal: a parte branca
       de uma roupa nao vira a mais escura (ficaria com cara de negativo) */
    if (!sk.espelho && cores.length && pecas.length > 1) {
      const m = prio[0], L1 = pecas[m][1], T1 = out[m + 1][0];
      for (let i = 0; i < pecas.length; i++) {
        if (i === m) continue;
        const dL = pecas[i][1] - L1, T = out[i + 1];
        if (dL >= 30 && T[0] < T1 + 6) out[i + 1] = [Math.min(95, T1 + 6 + dL * 0.3), T[1], T[2]];
        else if (dL <= -30 && T[0] > T1 - 6) out[i + 1] = [Math.max(5, T1 - 6 + dL * 0.3), T[1], T[2]];
        /* peca quase preta (sola, barra de camisa preta, detalhe): so escurece
           com a cor nova; clara, vira uma faixa estranha no meio da roupa */
        if (pecas[i][1] <= 8 && out[i + 1][0] > 32) out[i + 1] = [32, out[i + 1][1], out[i + 1][2]];
      }
    }
    return out;
  },
  /* pixel escuro sem mascara (dobra, costura, pontinho) dentro de uma peca:
     devolve [peca, vizinhos de roupa] se 5+ dos 8 vizinhos sao roupa */
  _vizPeca(m, p, W) {
    if (p - W - 1 < 0 || p + W + 1 >= m.length) return null;
    let n = 0, a = 0, ca = 0, b = 0, cb = 0;
    for (const q of [p - W - 1, p - W, p - W + 1, p - 1, p + 1, p + W - 1, p + W, p + W + 1]) {
      const s = m[q] >> 4; if (!s) continue; n++;
      if (s === a) ca++; else if (s === b) cb++; else if (!a) { a = s; ca = 1; } else if (!b) { b = s; cb = 1; }
    }
    return n >= 5 ? [ca >= cb ? a : b, n] : null;
  },
  _pintar(px, sk, W, def, M) {
    const m = M.m, pecas = M.pecas || [];
    /* efeito desenhado no sprite (fogo, aura, raio): nas skins com fx vira a
       cor do fx da skin, com a mesma luz; na comum fica como esta */
    const fxC = sk.fx && sk.fx.length ? Skins._hex(sk.fx[0]) : null;
    const fxH = fxC ? Skins._hsl(fxC[0] / 255, fxC[1] / 255, fxC[2] / 255) : null;
    const cacheFx = new Map();
    const efeito = (i) => {
      const k = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
      let o = cacheFx.get(k);
      if (o === undefined) {
        const [h, s, l] = Skins._hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
        if (l < 0.06 || l > 0.97 || s < 0.12) o = -1;
        else { const [r, g, b] = Skins._rgb(fxH[0], Math.max(s, fxH[1] * 0.85), l); o = (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255); }
        cacheFx.set(k, o);
      }
      if (o >= 0) { px[i] = (o >> 16) & 255; px[i + 1] = (o >> 8) & 255; px[i + 2] = o & 255; }
    };
    if (sk.traje) return Skins._trajePecas(px, sk, W, def, M, fxH ? efeito : null);
    const alvo = Skins._alvos(sk, pecas, def);
    /* ganho da sombra por peca: a faixa de luz da peca cabe na cor alvo */
    const ganho = pecas.map((pc, k) => {
      const T = alvo[k + 1]; if (!T) return 1;
      const lo = pc[4] - pc[1], hi = pc[5] - pc[1];
      let g = 1;
      if (hi > 1) g = Math.min(g, (97 - T[0]) / hi);
      if (lo < -1) g = Math.min(g, (T[0] - 6) / -lo);
      return Math.max(0.35, g);
    });
    const cache = new Map();
    for (let p = 0, i = 0; p < m.length; p++, i += 4) {
      const v = m[p];
      if (px[i + 3] < 8) continue;
      let s, tipo = 0;
      if (!v) {
        /* escuro dentro da roupa: pontinho entra na cor da peca, linha vira
           linha escura da cor nova (preto puro em roupa clara vira sujeira) */
        if (px[i] > 75 || px[i + 1] > 75 || px[i + 2] > 75) continue;
        const vz = Skins._vizPeca(m, p, W); if (!vz) continue;
        s = vz[0]; tipo = vz[1] >= 7 ? 1 : 2;
      } else {
        if (v === 2) { if (fxH) efeito(i); continue; }
        s = v >> 4;
        /* linha escura da peca (marcada na mascara: peca*16 + 8) */
        if (v & 8) tipo = 3;
      }
      if (!s || !alvo[s]) continue;
      const key = (s + 8 * tipo) * 16777216 + ((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
      let o = cache.get(key);
      if (o === undefined) {
        const pc = pecas[s - 1], T = alvo[s];
        const [L, a, b] = Skins._lab(px[i], px[i + 1], px[i + 2]);
        if ((tipo === 1 || tipo === 2) && (L > 24 || Math.hypot(a, b) > 16)) { cache.set(key, -1); continue; }
        let L2 = Math.max(1, Math.min(99, T[0] + (L - pc[1]) * ganho[s - 1]));
        if (tipo >= 2) L2 = Math.min(L2, Math.max(L, T[0] * 0.5));
        /* perto do preto/branco a cor some (senao estoura) */
        const f = Math.max(0, Math.min(1, L2 / 22, (100 - L2) / 14));
        const [r, g, bb] = Skins._labRgb(L2, T[1] * f + (a - pc[2]) * 0.25, T[2] * f + (b - pc[3]) * 0.25);
        o = (r << 16) | (g << 8) | bb;
        cache.set(key, o);
      }
      if (o < 0) continue;
      px[i] = (o >> 16) & 255; px[i + 1] = (o >> 8) & 255; px[i + 2] = o & 255;
    }
    return px;
  },
  /* TRAJE com mascara: cada peca pega uma faixa da rampa (a maior no meio,
     a segunda mais escura, a terceira mais clara...) e o material por cima.
     Nada de cintura: em cima/embaixo vem da propria peca. */
  CENTRO_PECA: [0.52, 0.3, 0.74, 0.42, 0.64, 0.36],
  _trajePecas(px, sk, W, def, M, efeito) {
    const FW = 320, FH = 260, m = M.m, pecas = M.pecas || [];
    const H = Math.floor(px.length / 4 / W);
    const ramp = (sk.ramp || ['#000000', '#ffffff']).map(Skins._hex);
    const mk = (rp) => (t) => {
      const x = Math.max(0, Math.min(1, t)) * (rp.length - 1);
      const i = Math.min(rp.length - 2, Math.floor(x)), f = x - i;
      const a = rp[i], b = rp[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    };
    const rampAt = mk(ramp);
    const ramp2At = sk.ramp2 ? mk(sk.ramp2.map(Skins._hex)) : rampAt;
    const faixa = sk.faixa ? sk.faixa.map(Skins._hex) : null;
    sk._rampAt = rampAt;
    sk._W = W;
    sk._wv = 0.56;
    const rimC = sk.rar === 'mitica' && sk.tex !== 'verao' && sk.fx ? Skins._hex(sk.fx[1] || sk.fx[0]) : null;
    const spark = sk.fx && sk.fx[1] ? Skins._hex(sk.fx[1]) : null;
    const baixoP = pecas.map((pc) => pc[6] === 'baixo');
    /* faixa da rampa de cada peca: a maior no meio, as mais escuras que ela
       abaixo e as mais claras acima, na ordem de luz do desenho (o branco da
       roupa nao vira a parte escura) */
    const centroP = pecas.map(() => Skins.CENTRO_PECA[0]);
    if (pecas.length > 1) {
      const L0 = pecas[0][1];
      const esc = pecas.map((pc, k) => k).filter((k) => k && pecas[k][1] <= L0).sort((x, y) => pecas[y][1] - pecas[x][1]);
      const cla = pecas.map((pc, k) => k).filter((k) => k && pecas[k][1] > L0).sort((x, y) => pecas[x][1] - pecas[y][1]);
      esc.forEach((k, n) => { centroP[k] = [0.32, 0.22, 0.14, 0.1, 0.08][n]; });
      cla.forEach((k, n) => { centroP[k] = [0.72, 0.82, 0.9, 0.94, 0.96][n]; });
    }
    for (let cy = 0; cy + FH <= H; cy += FH) {
      for (let cx = 0; cx + FW <= W; cx += FW) {
        /* caixa do corpo: tudo que nao e efeito */
        let x0 = FW, x1 = -1, y0 = FH, y1 = -1;
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const p = (cy + y) * W + cx + x;
            if (px[p * 4 + 3] > 40 && m[p] !== 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          }
        }
        if (x1 < 0) continue;
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const p = (cy + y) * W + cx + x, i = p * 4, v = m[p];
            if (px[i + 3] < 8) continue;
            let s, tipo = 0;
            if (!v) {
              /* escuro dentro da roupa (dobra, pontinho): entra na peca */
              if (px[i] > 75 || px[i + 1] > 75 || px[i + 2] > 75) continue;
              const vz = Skins._vizPeca(m, p, W); if (!vz) continue;
              s = vz[0]; tipo = vz[1] >= 7 ? 1 : 2;
            } else {
              if (v === 2) { if (efeito) efeito(i); continue; }
              s = v >> 4;
              if (v & 8) tipo = 3; /* linha escura da peca */
            }
            if (!s || !pecas[s - 1]) continue;
            const r = px[i], g = px[i + 1], b = px[i + 2];
            const pc = pecas[s - 1];
            if (sk.keepWhite && (Math.max(r, g, b) + Math.min(r, g, b)) / 510 > 0.8 && (Math.max(r, g, b) - Math.min(r, g, b)) < 40) continue; /* camisa branca */
            const lab = Skins._lab(r, g, b), L = lab[0];
            if ((tipo === 1 || tipo === 2) && (L > 24 || Math.hypot(lab[1], lab[2]) > 16)) continue;
            /* luz da peca levada para a faixa dela na rampa */
            const centro = centroP[s - 1];
            let l = Math.max(0, Math.min(1, centro + (L - pc[1]) / 100 * 1.1));
            if (tipo >= 2) l = Math.min(l, centro * 0.5);
            sk._pxBaixo = baixoP[s - 1];
            sk._pxCos = sk._pxBaixo && y > 2 && (m[p - 2 * W] >> 4) !== s && (m[p - 3 * W] >> 4) !== s;
            let c = rampAt(Math.pow(l, 0.8) * 1.12);
            if (sk.rar === 'ultra-rara' && !sk.tex && l > 0.42 && spark) {
              const spk = (((x + cx) * 13) ^ ((y + cy) * 7)) >>> 0;
              if (spk % 29 === 0) c = [c[0] * 0.3 + spark[0] * 0.7, c[1] * 0.3 + spark[1] * 0.7, c[2] * 0.3 + spark[2] * 0.7];
            }
            if (faixa && y > y0 + bh * 0.2 && y < y0 + bh * 0.62 && bh > bw * 0.9) {
              const u = (x - x0) / bw, vv = (y - y0) / bh;
              const ad = Math.abs(vv - (0.2 + (u - 0.3) * 0.85));
              if (ad < 0.06) { const base = ad > 0.042 ? faixa[1] : faixa[0]; const k = 0.55 + l * 0.9; c = [base[0] * k, base[1] * k, base[2] * k]; }
            }
            if (sk.tex) c = Skins._tex(sk, c, l, x, y, cx, cy, x0, y0, bw, bh, ramp2At, px, i);
            if (rimC && (px[i - W * 4 + 3] < 8 || px[i - 4 + 3] < 8 || px[i + 4 + 3] < 8)) c = [c[0] * 0.45 + rimC[0] * 0.55, c[1] * 0.45 + rimC[1] * 0.55, c[2] * 0.45 + rimC[2] * 0.55];
            px[i] = Math.min(255, c[0]); px[i + 1] = Math.min(255, c[1]); px[i + 2] = Math.min(255, c[2]);
          }
        }
      }
    }
    sk._pxBaixo = null; sk._pxCos = null;
    return px;
  },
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
  /* CINTURA: em cada quadro, a linha onde a roupa de cima termina (maior
     troca de cor entre as linhas de 42% a 70% do corpo). Se a folha quase
     nao tem essa troca (manto, macacao, sobretudo), nao ha corte: a roupa
     toda e "de cima" e nada fica cortado no meio. Devolve v (0..1) por
     celula, ou 9 = sem corte. */
  _cinturas(px, W, H, isSkin) {
    const FW = 320, FH = 260, out = [], forca = [];
    for (let cy = 0; cy + FH <= H; cy += FH) {
      for (let cx = 0; cx + FW <= W; cx += FW) {
        let y0 = FH, y1 = -1, x0 = FW, x1 = -1;
        for (let y = 0; y < FH; y++) {
          const row = ((cy + y) * W + cx) * 4;
          for (let x = 0; x < FW; x++) if (px[row + x * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
        }
        if (y1 < 0) { out.push(null); continue; }
        const bh = y1 - y0 + 1, bw = x1 - x0 + 1;
        if (bh < bw * 0.9) { out.push(null); continue; } /* deitado/de lado */
        const ya = Math.floor(y0 + bh * 0.36), yb = Math.ceil(y0 + bh * 0.76);
        const med = [];
        for (let y = ya; y <= yb; y++) {
          let r = 0, g = 0, b = 0, n = 0;
          const row = ((cy + y) * W + cx) * 4;
          for (let x = x0; x <= x1; x++) {
            const j = row + x * 4;
            if (px[j + 3] > 40 && !isSkin(px[j], px[j + 1], px[j + 2])) { r += px[j]; g += px[j + 1]; b += px[j + 2]; n++; }
          }
          med.push(n > 3 ? [r / n, g / n, b / n] : null);
        }
        let best = 0, by = -1, bA = null, bB = null;
        for (let k = 6; k < med.length - 6; k++) {
          const yv = (ya + k - y0) / bh;
          if (yv < 0.42 || yv > 0.7) continue;
          const A = [0, 0, 0], B = [0, 0, 0]; let na = 0, nb = 0;
          for (let q = 1; q <= 6; q++) { const a = med[k - q], b = med[k + q - 1]; if (a) { A[0] += a[0]; A[1] += a[1]; A[2] += a[2]; na++; } if (b) { B[0] += b[0]; B[1] += b[1]; B[2] += b[2]; nb++; } }
          if (na < 3 || nb < 3) continue;
          const d = Math.hypot(A[0] / na - B[0] / nb, A[1] / na - B[1] / nb, A[2] / na - B[2] / nb);
          if (d > best) { best = d; by = yv; bA = [A[0] / na, A[1] / na, A[2] / na]; bB = [B[0] / nb, B[1] / nb, B[2] / nb]; }
        }
        out.push(by < 0 ? null : { v: by, d: best, A: bA, B: bB });
        if (by >= 0) forca.push(best);
      }
    }
    forca.sort((a, b) => a - b);
    const mediana = forca.length ? forca[forca.length >> 1] : 0;
    const vs = out.filter((o) => o && o.d >= mediana * 0.6).map((o) => o.v).sort((a, b) => a - b);
    const vMed = vs.length ? vs[vs.length >> 1] : 0.56;
    const corta = mediana >= Skins.CINTURA_MIN;
    Skins._ultimaCintura = { mediana, vMed, corta };
    return out.map((o) => (!corta ? { v: 9 } : o && o.d >= mediana * 0.6 && Math.abs(o.v - vMed) < 0.08 ? o : { v: vMed }));
  },
  CINTURA_MIN: 38,
  /* TRAJE: celula por celula (320x260), acha o corpo, deixa a cabeca como
     esta (cabelo e rosto) e repinta a roupa pela luminosidade com a rampa. */
  _traje(px, sk, W, fh, def) {
    const FW = 320, FH = 260;
    if (!W) W = FW;
    const H = Math.floor(px.length / 4 / W);
    const ramp = (sk.ramp || ["#000000", "#ffffff"]).map(Skins._hex);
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
    sk._W = W;
    /* recolor (comum/super-comum) passa pelo mesmo corte de corpo, mas a cor
       sai do _mapColor de sempre */
    const recor = !sk.traje;
    const ahRec = recor ? Skins.accentHue(def) : 0;
    const mapa = new Map();
    const mapear = (r, g, b, forca) => {
      const k = ((r << 16) | (g << 8) | b) * 2 + (forca ? 1 : 0);
      let o = mapa.get(k);
      if (o === undefined) { o = Skins._mapColor(r, g, b, sk, ahRec, fh, forca); mapa.set(k, o); }
      return o;
    };
    const rimC = sk.rar === 'mitica' && sk.tex !== 'verao' && sk.fx ? Skins._hex(sk.fx[1] || sk.fx[0]) : null;
    const skinCache = new Map();
    const isSkin = (r, g, b) => {
      const k = (r << 16) | (g << 8) | b;
      let v = skinCache.get(k);
      if (v === undefined) { v = Skins._isSkinPx(r, g, b, fh); skinCache.set(k, v); }
      return v;
    };
    const cint = Skins._cinturas(px, W, H, isSkin);
    const corpo = new Uint16Array(FW * FH), pilha = new Int32Array(FW * FH);
    const cab = new Uint8Array(FW * FH);
    let celula = 0;
    for (let cy = 0; cy + FH <= H; cy += FH) {
      for (let cx = 0; cx + FW <= W; cx += FW) {
        const ci = cint[celula++] || { v: 0.56 };
        sk._wv = ci.v;
        /* corpo = maior pedaco ligado da celula (e os quase tao grandes).
           Bicho de estimacao, efeito e objeto solto ficam com a cor deles e
           nao entram na caixa do corpo. */
        corpo.fill(0);
        const tam = [0];
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const k = y * FW + x;
            if (corpo[k] || px[((cy + y) * W + cx + x) * 4 + 3] <= 40) continue;
            const id = tam.length; let n = 0, sp = 0;
            pilha[sp++] = k; corpo[k] = id;
            while (sp) {
              const q = pilha[--sp]; n++;
              const qx = q % FW, qy = (q - qx) / FW;
              for (let dy = -1; dy <= 1; dy++) {
                const ny = qy + dy; if (ny < 0 || ny >= FH) continue;
                for (let dx = -1; dx <= 1; dx++) {
                  const nx = qx + dx; if (nx < 0 || nx >= FW) continue;
                  const nk = ny * FW + nx;
                  if (!corpo[nk] && px[((cy + ny) * W + cx + nx) * 4 + 3] > 40) { corpo[nk] = id; pilha[sp++] = nk; }
                }
              }
            }
            tam.push(n);
          }
        }
        if (tam.length < 2) continue;
        const maior = Math.max(...tam);
        const fica = tam.map((n) => n >= maior * 0.35);
        let x0 = FW, x1 = -1, y0 = FH, y1 = -1;
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const id = corpo[y * FW + x];
            if (id && fica[id]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          }
        }
        if (x1 < 0) continue;
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        /* em pe: a cabeca e o topo do corpo; deitado/de lado: sem corte */
        const headCut = bh > bw * 0.9 ? y0 + bh * 0.17 : -1;
        /* barba, queixo e cabelo que descem abaixo do corte: acha as colunas
           do rosto (pele acima do corte) e deixa o que e escuro/sem cor ali */
        let fx0 = 1e9, fx1 = -1;
        if (headCut > 0) {
          for (let y = Math.floor(y0 + bh * 0.08); y < headCut; y++) {
            for (let x = x0; x <= x1; x++) {
              const j = ((cy + y) * W + cx + x) * 4;
              if (px[j + 3] > 40 && isSkin(px[j], px[j + 1], px[j + 2])) { if (x < fx0) fx0 = x; if (x > fx1) fx1 = x; }
            }
          }
        }
        const chinCut = y0 + bh * 0.27;
        /* cor do rosto (proporcao g/r e b/r): perna "cor de pele" que nao bate
           com o rosto e calca marrom, nao pele, e entra no traje */
        let fr = 0, fg = 0, fb = 0, fn = 0;
        if (fx1 >= 0) {
          for (let y = Math.floor(y0 + bh * 0.06); y < headCut; y++) {
            for (let x = fx0; x <= fx1; x++) {
              const j = ((cy + y) * W + cx + x) * 4;
              if (px[j + 3] > 40 && isSkin(px[j], px[j + 1], px[j + 2])) { fr += px[j]; fg += px[j + 1]; fb += px[j + 2]; fn++; }
            }
          }
        }
        const rg = fn > 20 ? fg / fr : -1, rb = fn > 20 ? fb / fr : -1;
        const legCut = y0 + bh * 0.58;
        /* CABELO desta celula: modelo de cor pelo cabelo acima do corte (matiz
           dominante, ou claro/escuro se for cabelo sem cor) e preenchimento a
           partir da cabeca por pixels parecidos e ligados. O meio do tronco
           fica de fora para nao vazar para a roupa da mesma cor. */
        cab.fill(0);
        if (headCut > 0) {
          const hist = new Float32Array(24); let nCor = 0, nCinza = 0, lmin = 1, lmax = 0;
          const sem = [];
          /* semente: so o topo da cabeca, acima do rosto (careca = sem cabelo;
             assim a regata/gola na altura do pescoco nao vira "cabelo") */
          let topo = headCut;
          for (let y = y0; y < headCut && topo === headCut; y++) {
            for (let x = Math.max(x0, fx0); x <= Math.min(x1, fx1); x++) {
              const j = ((cy + y) * W + cx + x) * 4;
              if (px[j + 3] > 40 && isSkin(px[j], px[j + 1], px[j + 2])) { topo = y; break; }
            }
          }
          const semFim = topo + (headCut - topo) * 0.3;
          for (let y = y0; y < semFim; y++) {
            for (let x = x0; x <= x1; x++) {
              if (!fica[corpo[y * FW + x]]) continue;
              const j = ((cy + y) * W + cx + x) * 4;
              const r = px[j], g = px[j + 1], b = px[j + 2];
              if (px[j + 3] <= 40 || isSkin(r, g, b)) continue;
              const [hh, ss, ll] = Skins._hsl(r / 255, g / 255, b / 255);
              if (ll < 0.08) continue;
              if (ss > 0.16) { hist[Math.floor(hh / 15) % 24]++; nCor++; } else { nCinza++; if (ll < lmin) lmin = ll; if (ll > lmax) lmax = ll; }
              sem.push(y * FW + x);
            }
          }
          const bins = new Uint8Array(24);
          if (nCor >= 25) {
            const ord = Array.from(hist.keys()).sort((a, b) => hist[b] - hist[a]);
            let acc = 0;
            for (const k of ord) { if (acc >= nCor * 0.7 || hist[k] < nCor * 0.08) break; bins[k] = 1; acc += hist[k]; }
          }
          const cinza = nCinza > nCor && nCinza >= 25;
          const pareceCabelo = (r, g, b) => {
            const [hh, ss, ll] = Skins._hsl(r / 255, g / 255, b / 255);
            if (ll < 0.08) return false;
            if (ss > 0.16) { const k = Math.floor(hh / 15) % 24; return !!(bins[k] || bins[(k + 1) % 24] || bins[(k + 23) % 24]); }
            return cinza && ll >= lmin - 0.06 && ll <= lmax + 0.06;
          };
          const meioX0 = x0 + bw * 0.35, meioX1 = x1 - bw * 0.35, meioY0 = y0 + bh * 0.25, meioY1 = y0 + bh * 0.62, fundo = y0 + bh * 0.85;
          let sp = 0;
          for (const k of sem) { const j = ((cy + Math.floor(k / FW)) * W + cx + (k % FW)) * 4; if (pareceCabelo(px[j], px[j + 1], px[j + 2])) { cab[k] = 1; pilha[sp++] = k; } }
          while (sp) {
            const q = pilha[--sp], qx = q % FW, qy = (q - qx) / FW;
            for (let dy = -1; dy <= 1; dy++) {
              const ny = qy + dy; if (ny < 0 || ny >= FH || ny > fundo) continue;
              for (let dx = -1; dx <= 1; dx++) {
                const nx = qx + dx; if (nx < 0 || nx >= FW) continue;
                const nk = ny * FW + nx;
                if (cab[nk] || !fica[corpo[nk]]) continue;
                if (nx > meioX0 && nx < meioX1 && ny > meioY0 && ny < meioY1) continue;
                const j = ((cy + ny) * W + cx + nx) * 4;
                if (px[j + 3] <= 40 || isSkin(px[j], px[j + 1], px[j + 2]) || !pareceCabelo(px[j], px[j + 1], px[j + 2])) continue;
                cab[nk] = 1; pilha[sp++] = nk;
              }
            }
          }
        }
        /* decide pela perna inteira: se a maior parte do "tom de pele" das
           pernas nao bate com o rosto, a perna e calca (tudo vira traje) */
        let legCloth = false;
        if (rg > 0) {
          let nm = 0, nt = 0;
          for (let y = Math.ceil(legCut); y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const j = ((cy + y) * W + cx + x) * 4;
              const r = px[j], g = px[j + 1], b = px[j + 2];
              if (px[j + 3] > 40 && r > 0 && isSkin(r, g, b)) {
                nt++;
                if (Math.abs(g / r - rg) > 0.13 || Math.abs(b / r - rb) > 0.16) nm++;
              }
            }
          }
          legCloth = nt > 30 && nm > nt * 0.55;
        }
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const i = ((cy + y) * W + cx + x) * 4;
            if (px[i + 3] < 8) continue;
            const r = px[i], g = px[i + 1], b = px[i + 2];
            if (px[i + 3] < 40 || !fica[corpo[y * FW + x]]) {
              /* nevoa quase transparente e pedaco solto (bicho, efeito): o traje
                 nao mexe; a recolor pinta como sempre pintou */
              if (recor) { const o = mapear(r, g, b, false); if (o >= 0) { px[i] = (o >> 16) & 255; px[i + 1] = (o >> 8) & 255; px[i + 2] = o & 255; } }
              continue;
            }
            let forca = false;
            if (isSkin(r, g, b)) {
              /* laranja/marrom bem mais "quente" que o rosto e roupa, nao pele
                 (jaqueta laranja, colete de couro) */
              const quente = rg > 0 && y > chinCut && r > 60 && g / r < rg - 0.2;
              if (!(legCloth && y > legCut) && !quente) continue;
              forca = true;
            }
            if (y < headCut) continue;
            if (y < chinCut && x >= fx0 - 1 && x <= fx1 + 1) {
              const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
              if (mx < 70 || (mx - mn) < 26 * (mx / 255 + 0.2)) continue; /* barba/cabelo escuro ou grisalho */
            }
            /* cabelo comprido que desce pelas costas: cor que so aparece na cabeca */
            if (cab[y * FW + x]) continue;
            if (recor) {
              const o = mapear(r, g, b, forca);
              if (o >= 0) { px[i] = (o >> 16) & 255; px[i + 1] = (o >> 8) & 255; px[i + 2] = o & 255; }
              continue;
            }
            const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
            if (l < 0.035) continue; /* contorno */
            {
              /* brilho de magia (bicho/efeito desenhado junto): claro e muito saturado fica */
              const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
              if (l > 0.6 && (mx - mn) / (255 - Math.abs(mx + mn - 255) + 1) > 0.6 && b > r + 40) continue;
            }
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
            if (rimC && (px[i - W * 4 + 3] < 8 || px[i - 4 + 3] < 8 || px[i + 4 + 3] < 8)) {
              /* mitica: contorno da roupa aceso na cor da lenda (luz propria) */
              c = [c[0] * 0.45 + rimC[0] * 0.55, c[1] * 0.45 + rimC[1] * 0.55, c[2] * 0.45 + rimC[2] * 0.55];
            }
            px[i] = Math.min(255, c[0]); px[i + 1] = Math.min(255, c[1]); px[i + 2] = Math.min(255, c[2]);
          }
        }
      }
    }
    return px;
  },
  /* MATERIAIS dos trajes: tudo pintado dentro do sprite, preso ao corpo do
     quadro (x0/y0), com a cor saindo da luminosidade do pixel (segue dobra e
     sombra) e sem tocar no contorno. Parte de cima = roupa, de baixo (v >=
     cintura, Skins._cinturas) = calca/saia um tom abaixo, para a roupa nao virar um bloco so. */
  MATERIAIS: ['metal', 'listras', 'couro', 'faixas', 'circuito', 'estrelas', 'brasas', 'bordado', 'emblema', 'manchas', 'gelo', 'folhas'],
  _material(sk, l, x, y, x0, y0, bw, bh, ramp2At, px, i) {
    const at = sk._rampAt;
    const W4 = (sk._W || 320) * 4;
    const al = (o) => px[i + o + 3] >= 8;
    const borda = !al(-4) || !al(4) || !al(-W4) || !al(W4);
    const borda2 = borda || !al(-8) || !al(8) || !al(-2 * W4) || !al(2 * W4);
    const u = (x - x0) / bw, v = (y - y0) / bh, lx = x - x0, ly = y - y0;
    const h = (((lx * 73856093) ^ (ly * 19349663)) >>> 0);
    const cl = (t) => Math.max(0, Math.min(1, t));
    if (!sk._c2) {
      const f = (sk.fx && (sk.fx[1] || sk.fx[0])) || '#ffd060';
      sk._c2 = sk.ramp2 ? null : Skins._hex(f);
    }
    /* segunda cor sombreada: ramp2 se houver, senao a cor do efeito */
    const c2 = (t) => {
      if (!sk._c2) return ramp2At(t);
      const k = 0.45 + t * 0.75;
      return sk._c2.map((j) => Math.min(255, j * k));
    };
    const ouro = (t) => [255 * (0.4 + t * 0.6), 196 * (0.4 + t * 0.6), 72 * (0.4 + t * 0.6)];
    const wv = sk._wv || 0.56;
    const baixo = sk._pxBaixo != null ? sk._pxBaixo : v >= wv;
    const base = baixo ? at(cl(l * 0.78 + 0.02)) : at(cl(l * 0.88 + 0.1));
    if (l < 0.16) return base; /* dobra funda / linha do desenho: fica a rampa */
    const m = sk.tex;
    if (m === 'metal') {
      /* placas: costura escura a cada 11 px, rebite claro, brilho forte */
      const k = cl(Math.pow(l, 1.25) * 1.2 + 0.04);
      let out = at(k);
      if (borda) return out;
      if (ly % 11 === 0) return at(k * 0.45);
      if (ly % 11 === 1) out = at(cl(k + 0.18));
      if (ly % 11 === 2 && lx % 14 === 4) return [235, 235, 225];
      if (k > 0.82 && h % 5 === 0) return [255, 255, 245];
      return out;
    }
    if (m === 'listras') {
      if (baixo || borda) return base;
      return (ly % 8) < 4 ? c2(cl(l * 0.9 + 0.1)) : base;
    }
    if (m === 'couro') {
      /* grao do couro e pesponto claro perto da borda da roupa */
      let out = at(cl(l * 0.9 + 0.04 + ((h % 7) - 3) * 0.012));
      if (!borda && borda2 && (lx + ly) % 4 < 2) out = c2(cl(0.55 + l * 0.4));
      return out;
    }
    if (m === 'faixas') {
      /* ataduras/faixas em diagonal com o vao escuro */
      if (borda) return base;
      const d = (lx + ly * 0.6) % 9;
      if (d < 1) return at(cl(l * 0.45));
      if (d < 2) return at(cl(l * 0.95 + 0.14));
      return base;
    }
    if (m === 'circuito') {
      /* trilhas de circuito acesas em cima da roupa escura */
      const dark = at(cl(l * 0.6));
      if (borda) return dark;
      const gx = lx % 12 === 0, gy = ly % 12 === 0;
      const cel = ((Math.floor(lx / 12) * 31 + Math.floor(ly / 12) * 17) >>> 0) % 5;
      if (gx && gy && cel < 3) return c2(1);
      if ((gx && cel < 2) || (gy && cel > 2)) return c2(cl(0.55 + l * 0.5));
      return dark;
    }
    if (m === 'estrelas') {
      if (borda) return base;
      const S = 15, row = Math.floor(ly / S);
      const fx = ((lx + (row % 2) * 7) % S) - 7, fy = (ly % S) - 7;
      const ax = Math.abs(fx), ay = Math.abs(fy);
      if ((ax === 0 && ay <= 2) || (ay === 0 && ax <= 2)) return ax + ay === 0 ? [255, 252, 225] : ouro(cl(0.6 + l * 0.4));
      return base;
    }
    if (m === 'brasas') {
      /* rachaduras com brasa por baixo da roupa escura */
      const dark = at(cl(l * 0.7));
      if (borda) return dark;
      const n = Math.sin(lx * 0.42 + Math.sin(ly * 0.23) * 2.2) + Math.sin(ly * 0.37 - lx * 0.11);
      if (Math.abs(n) < 0.09) return [255, 200 * (0.6 + l * 0.4), 70];
      if (Math.abs(n) < 0.2) return c2(cl(0.5 + l * 0.4));
      return dark;
    }
    if (m === 'bordado') {
      /* barra de ouro bordada na borda da roupa e no cinto, losango no peito */
      if (!borda && borda2) return ouro(cl(0.35 + l * 0.65));
      if (v > wv - 0.01 && v < wv + 0.025) return ouro(cl(0.3 + l * 0.7));
      const dx = Math.abs(u - 0.5) * bw, dy = Math.abs(v - 0.36) * bh;
      if (!baixo && dx + dy < 5) return dx + dy < 2.5 ? c2(cl(0.6 + l * 0.4)) : ouro(cl(0.4 + l * 0.6));
      return base;
    }
    if (m === 'emblema') {
      /* heroi: emblema no peito e cinto amarelo */
      if (v > wv - 0.03 && v < wv + 0.015 && !borda) return ouro(cl(0.4 + l * 0.6));
      const dx = Math.abs(u - 0.5) * bw, dy = (v - 0.34) * bh;
      if (!baixo && Math.abs(dy) < 8 && dx < 9 - Math.abs(dy) * 0.6) {
        if (dx > 7 - Math.abs(dy) * 0.6 || Math.abs(dy) > 6) return at(cl(l * 0.35));
        return c2(cl(0.55 + l * 0.45));
      }
      return base;
    }
    if (m === 'manchas') {
      if (borda) return base;
      const n = Math.sin(lx * 0.3) * Math.sin(ly * 0.27) + Math.sin((lx + ly) * 0.13) * 0.6;
      return n > 0.62 ? c2(cl(0.35 + l * 0.55)) : base;
    }
    if (m === 'gelo') {
      /* geada: borda clara, cristais brilhando */
      if (borda2 && !borda) return at(cl(l * 0.5 + 0.55));
      if (h % 41 === 0) return [235, 255, 255];
      const cr = (lx + ly) % 13 === 0 || (lx - ly + 260) % 13 === 0;
      return cr && !borda ? at(cl(l + 0.25)) : base;
    }
    if (m === 'folhas') {
      if (borda) return base;
      const S = 19, row = Math.floor(ly / S);
      const fx = ((lx + (row % 2) * 9) % S) - 9, fy = (ly % S) - 9;
      const q = fx * fx * 0.5 + fy * fy * 1.6 - fx * fy * 1.1;
      if (q < 9) return Math.abs(fx - fy * 0.7) < 0.8 ? at(cl(l * 0.6)) : c2(cl(0.4 + l * 0.55));
      return base;
    }
    return base;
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
      /* fogo: linguas de chama subindo do pe (amarelo) para o peito (vermelho),
         ondulando com o corpo; as linhas do desenho ficam */
      if (l < 0.16) return at(l * 0.7);
      const lx = x - x0;
      const lingua = 0.16 * Math.sin(lx * 0.3 + Math.sin(y * 0.08) * 2) + 0.08 * Math.sin(lx * 0.71 + 1.3);
      const t = Math.max(0, Math.min(1, (v - 0.2) * 1.15 + lingua));
      let out = at(Math.max(0, Math.min(1, l * 0.45 + t * 0.6)));
      const borda = Math.abs(((v - 0.2) * 1.15 + lingua) % 0.33 - 0.165);
      if (borda < 0.012) out = at(Math.min(1, l * 0.5 + 0.55));
      if (hash % 43 === 0) return [255, 250, 200];
      return out;
    }
    if (sk.tex === 'espectro') {
      /* fantasma: translucido e sumindo da cintura para baixo */
      const a = v < 0.5 ? 0.8 : Math.max(0.16, 0.8 - (v - 0.5) * 1.5); /* some aos poucos, sem degrau */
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
      /* escamas de verdade: meias-luas sobrepostas presas ao corpo, claras
         no topo de cada uma e com a borda escura, brilho de brasa */
      const lx = x - x0, ly = y - y0, SW = 13, SH = 9;
      const row = Math.floor(ly / SH), fx = ((lx + (row % 2) * 6.5) % SW) - SW / 2, fy = (ly % SH);
      const d = Math.sqrt(fx * fx + (fy - 0.5) * (fy - 0.5) * 1.6) / (SW / 2);
      if (l < 0.16) return at(l * 0.8);
      let out = at(Math.max(0, Math.min(1, l * 0.75 + (1 - fy / SH) * 0.28 - 0.04)));
      if (d > 0.92 && d < 1.2) out = at(Math.max(0, l * 0.4));
      else if (fy < 2 && Math.abs(fx) < 1.5 && hash % 3 === 0) out = ramp2At(0.9);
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
      /* pelo: mechas curtas caindo em ondas, com a ponta clara e a raiz escura */
      if (l < 0.16) return at(l * 0.8);
      const lx = x - x0, ly = y - y0;
      const mecha = Math.floor((lx + Math.sin(ly * 0.11) * 3) / 4);
      const fase = (ly + ((mecha * 37) % 11)) % 11;
      const k = fase < 2 ? -0.14 : fase > 8 ? 0.16 : 0;
      return at(Math.max(0, Math.min(1, l * 0.85 + 0.06 + k)));
    }
    if (Skins.MATERIAIS.includes(sk.tex)) return Skins._material(sk, l, x, y, x0, y0, bw, bh, ramp2At, px, i);
    if (sk.tex === 'verao' || sk.tex === 'praia') {
      /* PRAIA: a roupa do proprio sprite repintada, sem nada colado por cima.
         A estampa fica presa ao corpo (x0/y0 do quadro), segue a sombra do
         tecido (a cor da flor sai da luminosidade do pixel) e some nas
         dobras escuras e no contorno, para as linhas do desenho continuarem. */
      const W4 = (sk._W || 320) * 4;
      const borda = px[i - 4 + 3] < 8 || px[i + 4 + 3] < 8 || px[i - W4 + 3] < 8 || px[i + W4 + 3] < 8;
      const lendario = sk.tex === 'verao';
      /* luz de por do sol no contorno de cima/esquerda (so na mitica) */
      const rim = lendario && (px[i - W4 + 3] < 8 || px[i - 8 + 3] < 8);
      const mix = (c1, c2, k) => [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
      let out;
      const wv = sk._wv || 0.56;
      if (sk._pxBaixo != null ? sk._pxBaixo : v >= wv) {
        /* bermuda: lisa, com o cos claro; na mitica, faixas de onda suaves */
        if (!sk._bAt) {
          const br = (sk.bermuda || sk.ramp2 || sk.ramp).map(Skins._hex);
          sk._bAt = (t) => {
            const q = Math.max(0, Math.min(1, t)) * (br.length - 1);
            const k = Math.min(br.length - 2, Math.floor(q)), f = q - k;
            return [0, 1, 2].map((j) => br[k][j] + (br[k + 1][j] - br[k][j]) * f);
          };
        }
        if ((sk._pxCos != null ? sk._pxCos : v < wv + 0.015) && !borda) out = [236, 228, 210].map((j) => j * (0.55 + l * 0.5));
        else if (lendario) {
          const wave = Math.sin((x - x0) * 0.32 + (y - y0) * 0.14 + Math.sin((y - y0) * 0.21) * 1.4);
          out = sk._bAt(l * 0.8 + 0.1 + (wave > 0.72 ? 0.16 : wave < -0.8 ? -0.08 : 0));
        } else out = sk._bAt(l * 0.9 + 0.06);
      } else {
        const base = lendario
          ? at(Math.max(0, Math.min(1, (1 - Math.max(0, Math.min(1, (v - 0.17) / (Math.min(wv, 0.9) - 0.17)))) * 0.62 + l * 0.42)))
          : at(l * 0.85 + 0.12);
        out = base;
        if (!borda && l > 0.2) {
          /* hibisco de 5 petalas numa grade em quincunce presa ao corpo */
          const S = lendario ? 22 : 19;
          const lx = x - x0, ly = y - y0;
          const row = Math.floor(ly / S);
          const fx = ((lx + (row % 2) * (S >> 1)) % S) - (S >> 1), fy = (ly % S) - (S >> 1);
          const r = Math.sqrt(fx * fx + fy * fy);
          const ang = Math.atan2(fy, fx) + row * 0.7;
          const petala = 3.1 + 1.5 * Math.cos(5 * ang);
          const sh = 0.55 + l * 0.6; /* a flor escurece junto com o tecido */
          if (r < 1.25) out = [255 * sh, 205 * sh, 70 * sh];
          else if (r < petala) {
            const fl = lendario ? [255, 246, 232] : ramp2At(0.35 + l * 0.6);
            out = lendario ? fl.map((j) => j * sh) : fl;
            if (r > petala - 0.9) out = mix(out, base, 0.35); /* borda da petala, sem serrilhado */
          } else {
            /* folha: um traco verde saindo da flor, em diagonal */
            const ex = fx - 4.5, ey = fy - 3.5;
            if (ex * ex * 0.6 + ey * ey * 2.2 - ex * ey * 1.4 < 4.2) out = mix(base, [46 * sh * 1.3, 150 * sh * 1.2, 84 * sh * 1.2], 0.8);
          }
        }
      }
      if (rim) out = mix(out, [255, 200, 110], 0.55);
      return out;
    }
    return c;
  },
  /* -1 = mantém a cor; senão 0xRRGGBB */
  /* forca = o corte de corpo ja sabe que e roupa (calca marrom, jaqueta
     laranja): pula o teste de pele */
  _mapColor(r8, g8, b8, sk, ah, fh, forca) {
    if (!forca && Skins.isSkinTone(r8, g8, b8)) return -1;
    const [h, s, l] = Skins._hsl(r8 / 255, g8 / 255, b8 / 255);
    if (!forca) {
      /* perto do tom de pele medido no rosto do lutador */
      if (fh != null && Math.abs(h - fh) <= 7 && s > 0.2 && l > 0.18 && l < 0.88) return -1;
      /* sombra de pele (marrom/rosado escuro e pouco saturado) tambem fica */
      if ((h <= 50 || h >= 335) && s >= 0.06 && s <= 0.62 && l <= 0.62 && r8 > b8 + 6) return -1;
      if (h >= 5 && h <= 50 && l <= 0.3 && r8 > b8 + 6) return -1; /* contorno marrom escuro da pele */
    }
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
  /* o tema (antigo acessorio) vira material pintado no proprio sprite */
  const MAT = {
    elmo: 'metal', visor: 'metal', 'capacete-astronauta': 'metal', kabuto: 'metal', 'elmo-viking': 'metal',
    'chapeu-detetive': 'couro', 'chapeu-cauboi': 'couro', bone: 'couro', cartola: 'listras', 'chapeu-pirata': 'listras',
    coroa: 'bordado', aureola: 'bordado', nemes: 'bordado', faixa: 'bordado', monoculo: 'listras', oculos: 'listras',
    'mascara-ninja': 'faixas', 'capuz-espectral': 'faixas', 'antena-holo': 'circuito', 'oculos-neon': 'circuito', fone: 'circuito',
    'chapeu-mago': 'estrelas', 'coroa-estelar': 'estrelas', chifres: 'brasas', presas: 'brasas', 'coroa-chamas': 'brasas',
    'gorro-natal': 'listras', 'mascara-heroi': 'emblema',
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
    ['dev-veterano', 'Plantão Eterno', 28, 'chapeu-detetive', 'Veterano de Ferro', 206, 'elmo', ''],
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
      id: idR, name: n1, rar: 'rara', traje: true, only, tex: MAT[a1] || 'bordado', ramp: rampa(h1), fx: [livre(h1, 0.78, 0.52)],
      price: precoFaixa('rara', h1, false),
    });
    const fx2 = [livre(h2, 0.8, 0.48), livre(h2 + 42, 0.7, 0.62)];
    if (tex) {
      SKINS.push({
        id: idL, name: n2, rar: 'mitica', traje: true, tex, only, ramp: rampa(h2), fx: fx2,
        price: precoFaixa('mitica', h2, true),
        falas: {
          intro: [n2 + ' não é figurino. É o round.', 'Entra quem aguenta ' + n1.toLowerCase() + '.'],
          win: [n2 + ' fica com a história.', 'Volta quando o visual não for o bastante.'],
        },
      });
    } else {
      SKINS.push({
        id: idL, name: n2, rar: 'ultra-rara', traje: true, tex: MAT[a2] || 'bordado', only, ramp: rampa(h2), fx: fx2,
        price: precoFaixa('ultra-rara', h2, false),
      });
    }
  }
  /* Praia: uma ultra rara por lutador. Camisa havaiana e bermuda pintadas na
     propria roupa do sprite: nada colado por cima (o Thales nao quer adesivo). */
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
    const h = hc + (Math.floor(i / VERAO.length) % 3) * 6; /* desvio pequeno: nada de verde-limao */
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
      fx: [livre(18 + (i % 6) * 3, 0.95, 0.58 + (i % 4) * 0.03), livre(188 + (i % 7) * 3, 0.9, 0.62 + (i % 3) * 0.04)],
      price: 3200 + ((i * 53) % 1801),
      falas: { intro: [fala[0], VF[0], VF2[0]], win: [fala[1], VF[1], VF2[1]] },
    });
  });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { SKINS, Skins };
