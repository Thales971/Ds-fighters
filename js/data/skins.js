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
  { id: 'areia', name: 'Areia', rar: 'comum', cores: ['#e0c48a', '#8a6238', '#f6ecd4', '#2f6270'], abs: 42, sat: 0.62, light: 1.04, tint: { h: 42, s: 0.28 } },
  { id: 'ametista', name: 'Ametista', rar: 'comum', cores: ['#7a3cc0', '#36205e', '#c6a4ee', '#ece4f6'], abs: 282, sat: 0.85, light: 0.96, tint: { h: 282, s: 0.32 } },
  { id: 'coral', name: 'Coral', rar: 'comum', cores: ['#ff8a78', '#3a6a88', '#ffe0d4', '#ffdc84'], abs: 4, sat: 0.72, light: 1.12, tint: { h: 4, s: 0.28 } },
  { id: 'menta', name: 'Menta', rar: 'comum', cores: ['#3dcc7a', '#1e6a40', '#d8ffe8', '#f0a2b6'], abs: 142, sat: 0.85, light: 1.06, tint: { h: 142, s: 0.32 } },

  /* ---------- SUPER-COMUNS: cor + habilidades na cor da skin ---------- */
  /* ouro: tudo que não é pele puxa para o dourado */
  { id: 'dourada', name: 'Dourada', rar: 'super-comum', cores: ['#d4a020', '#8a5a12', '#f8dc80', '#4a2c10'], gold: true, fx: ['#ffd23a'] },
  { id: 'gelo', name: 'Gelo', rar: 'super-comum', cores: ['#b8ecff', '#3a88c8', '#f4fcff', '#163a62'], abs: 198, sat: 0.7, light: 1.16, tint: { h: 198, s: 0.3 }, fx: ['#8fe8ff'] },
  { id: 'lava', name: 'Lava', rar: 'super-comum', cores: ['#c42808', '#2a100c', '#ff8a18', '#ff4a12'], abs: 12, sat: 1.4, light: 0.88, tint: { h: 12, s: 0.48 }, fx: ['#ff5a1f'] },
  { id: 'toxico', name: 'Tóxico', rar: 'super-comum', cores: ['#78d22a', '#2a3222', '#d6fa4a', '#9a40f0'], abs: 96, sat: 1.35, light: 1.02, tint: { h: 96, s: 0.45 }, fx: ['#7dff3a'] },
  { id: 'choque', name: 'Rosa Choque', rar: 'super-comum', cores: ['#f63aa8', '#2c1638', '#ffcdec', '#36e6f6'], abs: 318, sat: 1.3, light: 1.05, tint: { h: 318, s: 0.42 }, fx: ['#ff4fd8'] },
  { id: 'aurora', name: 'Aurora', rar: 'super-comum', cores: ['#7a4cff', '#1a1848', '#f0a0ff', '#d6fcee'], abs: 278, sat: 1.05, light: 1.02, tint: { h: 278, s: 0.38 }, fx: ['#c080ff'] },
  { id: 'rubi', name: 'Rubi', rar: 'super-comum', cores: ['#be143e', '#3c0c1a', '#f86a8a', '#f4cc76'], abs: 352, sat: 1.25, light: 0.9, tint: { h: 352, s: 0.4 }, fx: ['#e20b45'] },
  { id: 'eletrica', name: 'Elétrica', rar: 'super-comum', cores: ['#2e5cfa', '#121c42', '#78d4ff', '#ffe04a'], abs: 232, sat: 1.15, light: 1.04, tint: { h: 232, s: 0.38 }, fx: ['#3d5bff'] },

  /* ---------- TRAJES (arquetipos de ficcao, genericos) ----------
     ramp = cores da roupa do escuro ao claro: a roupa inteira (abaixo da
     cabeca) e repintada por luminosidade com essa rampa, entao muda de
     verdade mesmo em roupa preta/cinza. tex = material pintado DENTRO do
     sprite (metal, listras, couro...): nada de PNG colado por cima.
     fx = cor (ou duas) das habilidades. */
  /* RARAS */
  { id: 'cavaleiro', name: 'Cavaleiro', rar: 'rara', traje: true, acc: ['elmo'], ramp: ['#1c2030', '#5c6570', '#d4b15a', '#f3e2a0'], tex: 'metal', fx: ['#7d93b0'] },
  { id: 'pirata', name: 'Pirata', rar: 'rara', traje: true, acc: ['chapeu-pirata'], ramp: ['#0c1014', '#1c2830', '#8a7040', '#e8d8a0'], tex: 'listras', fx: ['#ff9a2a'] },
  { id: 'ninja', name: 'Ninja', rar: 'rara', traje: true, acc: ['faixa'], ramp: ['#05060c', '#10121c', '#2a2458', '#6a5cff'], tex: 'faixas', fx: ['#5c4dff'] },
  { id: 'cauboi', name: 'Caubói', rar: 'rara', traje: true, acc: ['chapeu-cauboi'], ramp: ['#1a120c', '#2e4468', '#8a4a22', '#e8c48a'], tex: 'couro', fx: ['#f2a04a'] },
  { id: 'samurai', name: 'Samurai', rar: 'rara', traje: true, acc: ['kabuto'], ramp: ['#1a0808', '#7a1820', '#e0b45a', '#f8e6b0'], tex: 'metal', fx: ['#e0232a'] },
  { id: 'viking', name: 'Viking', rar: 'rara', traje: true, acc: ['elmo-viking'], ramp: ['#16181e', '#3a4250', '#8a9098', '#d8c4a8'], tex: 'metal', fx: ['#d4543c'] },
  { id: 'detetive', name: 'Detetive', rar: 'rara', traje: true, acc: ['chapeu-detetive'], ramp: ['#1c2214', '#3d4a28', '#7a8a48', '#e4d7b0'], tex: 'couro', fx: ['#b7c96a'] },
  { id: 'monge', name: 'Monge', rar: 'rara', traje: true, acc: ['faixa'], ramp: ['#3a1804', '#8a4010', '#e8892a', '#ffe0a8'], tex: 'bordado', fx: ['#c45a12'] },
  { id: 'druida', name: 'Druida', rar: 'rara', traje: true, acc: ['coroa-folhas'], ramp: ['#0c2414', '#1d5a32', '#3d9a58', '#c8f0c0'], tex: 'folhas', fx: ['#2ecc71'] },
  { id: 'gladiador', name: 'Gladiador', rar: 'rara', traje: true, acc: ['elmo-gladiador'], ramp: ['#2a1a0c', '#6a4420', '#c48848', '#f0d8b0'], tex: 'couro', fx: ['#c9843a'] },
  { id: 'cangaceiro', name: 'Cangaceiro', rar: 'rara', traje: true, acc: ['chapeu-canga'], ramp: ['#2a1c10', '#6a4a28', '#c4924a', '#f0d8a8'], tex: 'couro', fx: ['#e0a040'] },
  { id: 'zumbi', name: 'Zumbi', rar: 'rara', traje: true, acc: ['faixa'], ramp: ['#1a2410', '#3a4a22', '#6a8a40', '#c8d8a0'], tex: 'manchas', fx: ['#6a8f20'] },

  /* ULTRA RARAS */
  { id: 'mago', name: 'Mago', rar: 'ultra-rara', traje: true, acc: ['aureola'], ramp: ['#120c2e', '#33207a', '#6a48c8', '#c9b6ff'], tex: 'estrelas', fx: ['#a07bff', '#ffe066'] },
  { id: 'ciborgue', name: 'Ciborgue', rar: 'ultra-rara', traje: true, acc: ['antena-holo'], ramp: ['#0a1620', '#1c4054', '#3fa0c0', '#c8f6ff'], tex: 'circuito', fx: ['#46e6ff', '#ff3bd0'] },
  { id: 'anjo', name: 'Anjo', rar: 'ultra-rara', traje: true, acc: ['aureola'], ramp: ['#3a3420', '#c6b07a', '#f7f1dc', '#fff8e8'], tex: 'bordado', fx: ['#fff1a8', '#9fd4ff'] },
  { id: 'demonio', name: 'Demônio', rar: 'ultra-rara', traje: true, acc: ['chifres'], ramp: ['#14080a', '#3a1014', '#8a2018', '#ffb060'], tex: 'brasas', fx: ['#c41818', '#ff9a3c'] },
  { id: 'magico', name: 'Mágico', rar: 'ultra-rara', traje: true, acc: ['cartola'], ramp: ['#0c0c14', '#2a1030', '#7a2060', '#f2efe6'], tex: 'listras', fx: ['#e0306a', '#ffe9c0'] },
  { id: 'vampiro', name: 'Vampiro', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#1a0810', '#4a1020', '#a81830'], tex: 'bordado', fx: ['#8e1238', '#d070ff'] },
  { id: 'astronauta', name: 'Astronauta', rar: 'ultra-rara', traje: true, ramp: ['#1a2430', '#4a5668', '#e8eef4', '#ff7a1a'], tex: 'metal', fx: ['#ff9e2a', '#3aa0ff'] },
  { id: 'heroi', name: 'Super-herói', rar: 'ultra-rara', traje: true, ramp: ['#0a1440', '#16308f', '#2f6bff', '#d6e6ff'], tex: 'emblema', fx: ['#245bff', '#ffcf33'] },
  { id: 'pirata-fantasma', name: 'Pirata Fantasma', rar: 'ultra-rara', traje: true, ramp: ['#041820', '#0a4050', '#3a90a0', '#d0f0f0'], tex: 'listras', fx: ['#2ad0c0', '#e8d8ff'] },
  { id: 'cavaleiro-sombrio', name: 'Cavaleiro Sombrio', rar: 'ultra-rara', traje: true, ramp: ['#0a0608', '#2a1018', '#6a1828', '#c0a0a8'], tex: 'metal', fx: ['#ff2040', '#6a0a18'] },
  { id: 'robo', name: 'Robô Gigante', rar: 'ultra-rara', traje: true, acc: ['antena-holo'], ramp: ['#101418', '#2a3848', '#6a8098', '#d0e0f0'], tex: 'metal', fx: ['#40e0ff', '#ffb020'] },
  { id: 'alienigena', name: 'Alienígena', rar: 'ultra-rara', traje: true, acc: ['antena-holo'], ramp: ['#06140c', '#123020', '#3a8a40', '#c0f0a0'], tex: 'manchas', fx: ['#39ff6a', '#b06bff'] },
  { id: 'cyberpunk', name: 'Cyberpunk', rar: 'ultra-rara', traje: true, acc: ['antena-holo'], ramp: ['#120818', '#3a1040', '#c02080', '#40e8f0'], tex: 'circuito', fx: ['#ff4d9a', '#7af0ff'] },
  { id: 'ninja-gelo', name: 'Ninja de Gelo', rar: 'ultra-rara', traje: true, ramp: ['#061018', '#103040', '#4aa0c8', '#e8f6ff'], tex: 'gelo', fx: ['#3ec8ff', '#a0ffe8'] },
  { id: 'realeza', name: 'Realeza', rar: 'ultra-rara', traje: true, acc: ['coroa'], ramp: ['#2a1808', '#6a4010', '#d4a017', '#fff0c0'], tex: 'bordado', fx: ['#e8b000', '#5b2ad6'] },
  { id: 'cientista', name: 'Cientista Maluco', rar: 'ultra-rara', traje: true, acc: ['antena-holo'], ramp: ['#101418', '#2a3038', '#8a9098', '#e8ffe0'], tex: 'circuito', fx: ['#b6ff4a', '#4ad0ff'] },
  { id: 'mumia', name: 'Múmia', rar: 'ultra-rara', traje: true, ramp: ['#3a2a14', '#8a7040', '#d8c090', '#f4efe0'], tex: 'faixas', fx: ['#e8d2a0', '#2a6a4a'] },
  { id: 'palhaco', name: 'Palhaço Sinistro', rar: 'ultra-rara', traje: true, ramp: ['#1a0610', '#6a1020', '#e02040', '#f0e8d0'], tex: 'listras', fx: ['#ff4d6a', '#39d64a'] },
  { id: 'saci', name: 'Saci', rar: 'ultra-rara', traje: true, ramp: ['#2a0606', '#8a1010', '#e03020', '#f0c060'], tex: 'bordado', fx: ['#ff7a18', '#1f8a3a'] },

  /* MITICAS: troca de visual (tex = textura propria na roupa), falas extras */
  { id: 'cosmico', name: 'Guardião Cósmico', rar: 'mitica', traje: true, tex: 'galaxia', acc: ['coroa-estelar'], ramp: ['#05031a', '#1a0e52', '#4a2aa8', '#c6a8ff'], fx: ['#7a5cff', '#ff7ae0'],
    falas: { intro: ['As estrelas escolheram um lado. O meu.', 'Sinta o peso de uma galáxia inteira.'], win: ['Volte quando tiver uma constelação de força.', 'Mais uma estrela apagada.'] } },
  { id: 'fenix', name: 'Fênix', rar: 'mitica', traje: true, tex: 'chamas', acc: ['asas-fenix'], ramp: ['#4a0800', '#c43a00', '#ffb000', '#fff4c0'], fx: ['#ff6a00', '#ffe14a'],
    falas: { intro: ['Pode me derrubar. Eu volto das cinzas.', 'Cada queda me deixa mais quente.'], win: ['Fogo novo, vitória antiga.', 'Das cinzas, sempre de pé.'] } },
  { id: 'espectro', name: 'Espectro', rar: 'mitica', traje: true, tex: 'espectro', ramp: ['#140c28', '#4a2878', '#a070d0', '#f0e8ff'], fx: ['#c8a0ff', '#6a48c0'],
    falas: { intro: ['Você não acerta o que não está aqui.', 'Já lutei esta luta. Do outro lado.'], win: ['Só restou o eco da sua derrota.', 'Até a próxima assombração.'] } },
  { id: 'holograma', name: 'Holograma', rar: 'mitica', traje: true, tex: 'holo', acc: ['antena-holo'], ramp: ['#12081c', '#3a1860', '#20c0e0', '#f0e8ff'], fx: ['#88a0ff', '#ff3ea8'],
    falas: { intro: ['Projeção carregada. Chance de vitória: cem por cento.', 'Você está lutando contra luz. Boa sorte.'], win: ['Fim da simulação. Resultado salvo.', 'Erro seu. Nenhum erro meu.'] } },
  { id: 'farao', name: 'Faraó', rar: 'mitica', traje: true, tex: 'farao', acc: ['coroa'], ramp: ['#2a1a04', '#8a5a0a', '#e0a81a', '#fff0a0'], ramp2: ['#040a2a', '#0a2070', '#2a5cff', '#9ab8ff'], fx: ['#ffcc33', '#2a5cff'],
    falas: { intro: ['Curve-se diante da areia eterna.', 'Meu reino tem mil anos. Sua luta, três rounds.'], win: ['Mais um nome gravado na pirâmide.', 'A areia guarda quem perde.'] } },
  { id: 'dragao', name: 'Dragão', rar: 'mitica', traje: true, tex: 'escamas', acc: ['asas-dragao', 'chifres-dragao', 'cauda-dragao'], ramp: ['#14080c', '#4a1420', '#a83828', '#e8b060'], fx: ['#d4522a', '#ffc14a'],
    falas: { intro: ['O chão treme quando eu acordo.', 'Escama, fogo e paciência. Você tem pouco dos três.'], win: ['Mais um tesouro: a sua derrota.', 'O dragão não divide o céu.'] } },
  { id: 'sereia', name: 'Sereia', rar: 'mitica', traje: true, tex: 'mares', acc: ['cauda-sereia'], ramp: ['#042818', '#0c6840', '#18b070', '#d8ffe8'], fx: ['#14c888', '#ff6ec7'],
    falas: { intro: ['A maré entrou no ringue.', 'Cante baixo. A onda canta mais alto.'], win: ['A corrente levou quem hesitou.', 'De volta para o fundo, com calma.'] } },
  { id: 'lobisomem', name: 'Lobisomem', rar: 'mitica', traje: true, tex: 'pelagem', acc: ['orelhas-lobo'], ramp: ['#1a140c', '#4a3828', '#8a6848', '#d0b090'], fx: ['#a86838', '#4a2018'],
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
  /* Folhas reais de praia, por pasta e lutador. Vazio = a skin nao aparece.
     Quando a leva chegar: Skins.registrarFolha('praia', 'du'). */
  FOLHAS: { praia: {}, verao: {} },
  FORMAS: { icaro: ['icaro-trans'], qwen: ['qwen-astra'], 'dev-senior': ['dev-senior-nano'], tomba: ['tomba-caveira'] },
  registrarFolha(pasta, fid, src) {
    if (!pasta || !fid) return null;
    if (!Skins.FOLHAS[pasta]) Skins.FOLHAS[pasta] = {};
    const path = src || ('assets/sprites/skins/' + pasta + '/' + fid + '.png');
    Skins.FOLHAS[pasta][fid] = path;
    return path;
  },
  /* caminho da folha real desta skin neste lutador, ou null */
  folhaDe(skinId, fid) {
    const sk = typeof skinId === 'string' && SKINS.find((s) => s.id === skinId);
    if (!sk || !sk.folha || !fid) return null;
    const map = Skins.FOLHAS[sk.folha] || {};
    if (map[fid]) return map[fid];
    for (const base of Object.keys(Skins.FORMAS)) {
      if (Skins.FORMAS[base].includes(fid) && map[base]) return map[base];
    }
    return null;
  },
  /* skins que o lutador pode usar. Praia so entra com folha real registrada. */
  listFor(fid) {
    return SKINS.filter((s) => {
      if (s.only && !(fid && s.only.includes(fid))) return false;
      if (s.folha && !Skins.folhaDe(s.id, fid)) return false;
      return true;
    });
  },
  valid(id, fid) {
    const sk = typeof id === 'string' && SKINS.find((s) => s.id === id);
    if (!sk) return false;
    if (sk.only && fid && !sk.only.includes(fid)) return false;
    /* sem lutador: a skin existe (compra e catalogo). Com lutador: praia so com folha dele. */
    if (sk.folha && fid && !Skins.folhaDe(sk.id, fid)) return false;
    return true;
  },
  /* Silhueta e peca de cabeca. Rara usa chapeu, elmo ou faixa acima do rosto.
     Praia nao cola PNG. Cabeca coberta nao recebe peca de cabeca. */
  accFor(id, fid) {
    const sk = Skins.get(id);
    const acc = (sk && sk.acc) || [];
    if (!acc.length || !fid) return acc;
    if (!Skins.cabecaCoberta(fid)) return acc;
    return acc.filter((a) => !Skins.ACC_CABECA.has(a));
  },
  ACC_CABECA: new Set(['coroa-estelar', 'chifres-dragao', 'orelhas-lobo', 'coroa-hibisco', 'coroa', 'chifres', 'aureola', 'antena-holo', 'cartola', 'elmo', 'chapeu-pirata', 'chapeu-cauboi', 'chapeu-detetive', 'chapeu-mago', 'chapeu-canga', 'kabuto', 'elmo-viking', 'elmo-gladiador', 'coroa-folhas', 'coroa-chamas', 'faixa', 'bone', 'gorro-natal', 'fone']),
  /* capacete, mascara, capuz ou cabeca que nao e de gente: peca de cabeca nao entra */
  cabecaCoberta(fid) {
    return Skins.PRAIA_COBERTO.has(fid);
  },
  PRAIA_COBERTO: new Set(['kernor', 'hora-morta', 'domador', 'boneco-treino', 'gitmaster', 'hacker', 'captcha-guard', 'cyber-psicopata', 't', 'jester', 'xeon', 'guarda-digital', 'lobao', 'dolynho', 'devops']),
  /* amigos e pessoas reais: camisa de verao e bermuda. Na duvida, tambem camisa. */
  PRAIA_PESSOA: new Set(['du', 'iales', 'felipinho', 'maximilian', 't', 'tomba', 'tomba-caveira', 'rafael', 'kaue', 'dante', 'jess', 'lyra', 'milena', 'lzinn', 'urbano', 'thl', 'stack', 'lobao', 'dolynho', 'dev-senior', 'dev-senior-nano', 'dev-veterano', 'dev-virado', 'java', 'john-vibe']),
  /* 100% ficticios adultos. Fora desta lista a praia fica de camisa. */
  PRAIA_FIC: new Set(['hana', 'grika', 'engenheira-prompt', 'lia', 'meta', 'mis', 'qwen', 'qwen-astra', 'kotlin', 'frontend', 'bughunter', 'qa', 'kira', 'stella', 'odette', 'miko', 'nina-vector', 'dandara-query', 'winx-exe', 'kuno', 'nexo', 'gemini', 'merc', 'bhm', 'backend', 'devops', 'scrum', 'fullstack', 'icaro', 'icaro-trans', 'nimbo', 'ponteiro', 'larper']),
  PRAIA_FEM: new Set(['hana', 'grika', 'engenheira-prompt', 'lia', 'meta', 'mis', 'qwen', 'qwen-astra', 'kotlin', 'frontend', 'bughunter', 'qa', 'kira', 'stella', 'odette', 'miko', 'nina-vector', 'dandara-query', 'winx-exe', 'kuno']),
  banhoDe(fid) {
    if (!fid || Skins.PRAIA_PESSOA.has(fid) || Skins.PRAIA_COBERTO.has(fid) || !Skins.PRAIA_FIC.has(fid)) return null;
    return Skins.PRAIA_FEM.has(fid) ? 'f' : 'm';
  },
  _prepPraia(sk, def) {
    if (!sk || !sk.praia) { if (sk) sk._banho = null; return; }
    const fid = def && def.id;
    sk._banho = Skins.banhoDe(fid);
    const hex = def && def.colors && def.colors.skin;
    sk._pele = hex && /^#?[0-9a-f]{6}$/i.test(String(hex).replace('#', '')) ? Skins._hex(hex.charAt(0) === '#' ? hex : '#' + hex) : [214, 164, 118];
  },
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
    Skins._prepPraia(sk, def);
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
    pecas.forEach((pc, k) => { if (pc[11] === 'n') alvo[k + 1] = null; }); /* objeto: nao muda */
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
    sk._ramp2At = ramp2At;
    sk._W = W;
    sk._m = m;
    sk._wv = 0.56;
    sk._fx2 = sk.fx && sk.fx[1] ? Skins._hex(sk.fx[1]) : null;
    sk._fx1 = sk.fx && sk.fx[0] ? Skins._hex(sk.fx[0]) : null;
    const rimC = sk.rar === 'mitica' && sk.tex !== 'verao' && sk.fx ? Skins._hex(sk.fx[1] || sk.fx[0]) : null;
    const spark = sk.fx && sk.fx[1] ? Skins._hex(sk.fx[1]) : null;
    const baixoP = pecas.map((pc) => pc[6] === 'baixo');
    /* calca da divisao em cima/embaixo (mascara [7]: 2 = calca, 1 = calca
       tatica lisa): o cinto do heroi e a barra bordada vao no cos dela */
    /* traje com DESENHO: papel de cada peca. c = maior peca de cima (ou
       inteira), b = maior peca de baixo, a = apoio, k = apoio bem mais claro
       que a de cima (camisa branca continua clara) */
    const D = (Skins.DESENHOS && Skins.DESENHOS[sk.id]) || null;
    let mainC = -1, mainB = -1;
    const totalN = pecas.reduce((t, pc) => t + pc[0], 0) || 1;
    if (D) {
      if (pecas.every((pc) => pc.length >= 11)) {
        /* mascara com cobertura em pe ([9] tronco, [10] pernas): c = a peca
           que mais cobre o tronco (jaqueta, nao a calca grande), b = a calca
           da divisao ou a que mais cobre as pernas */
        const fl = pecas.findIndex((pc) => pc[7] === 1 || pc[7] === 2);
        pecas.forEach((pc, k) => { if (k !== fl && (mainC < 0 || pc[9] > pecas[mainC][9])) mainC = k; });
        if (fl >= 0) mainB = fl;
        else pecas.forEach((pc, k) => { if (k !== mainC && pc[10] >= 0.25 && pc[10] > pc[9] && (mainB < 0 || pc[10] > pecas[mainB][10])) mainB = k; });
        /* calca de cintura alta que tambem pega o tronco: o top (so em cima) e o c */
        if (fl < 0 && mainC >= 0 && pecas[mainC][10] >= 0.6) {
          let top = -1;
          pecas.forEach((pc, k) => { if (k !== mainC && pc[9] >= 0.25 && pc[10] <= 0.05 && (top < 0 || pc[9] > pecas[top][9])) top = k; });
          if (top >= 0) { mainB = mainC; mainC = top; }
        }
      } else {
        let bc = -1, bb = -1;
        pecas.forEach((pc, k) => { if (baixoP[k]) { if (pc[0] > bb) { bb = pc[0]; mainB = k; } } else if (pc[0] > bc) { bc = pc[0]; mainC = k; } });
      }
      if (mainC < 0) { mainC = mainB; mainB = -1; }
    }
    const L0 = mainC >= 0 ? pecas[mainC][1] : 50;
    const roleP = D ? pecas.map((pc, k) => (/^[cbak]$/.test(pc[11] || '') ? pc[11] : k === mainB ? 'b' : k === mainC ? 'c' : pc[1] > L0 + 22 ? 'k' : 'a')) : null;
    /* luz de referencia: peca posta como c/b pela mascara segue a luz da c/b
       principal (sombra e brilho do mesmo pano continuam diferentes) */
    const refL = pecas.map((pc, k) => (roleP && pc[11] === 'c' && mainC >= 0 ? pecas[mainC][1] : roleP && pc[11] === 'b' && mainB >= 0 ? pecas[mainB][1] : pc[1]));
    let calcaS = pecas.findIndex((pc) => pc[7] === 1 || pc[7] === 2) + 1;
    if (D && !calcaS && mainB >= 0 && pecas[mainB][0] / totalN > 0.15) calcaS = mainB + 1;
    const querCinto = calcaS > 0 && ((D && D.cinto) || sk.tex === 'emblema' || sk.tex === 'bordado');
    const Pd = D ? {} : null;
    const W4 = W * 4;
    const cintoTop = querCinto ? new Int16Array(FW) : null;
    /* mitica: so Espectro e Holograma pintam o cabelo. Pele, rosto e barba ficam. */
    const extra = sk.rar === 'mitica' && sk.tex !== 'verao' ? (Skins.MITICA_EXTRA[sk.tex] || null) : null;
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
        sk._cintoCel = false;
        if (cintoTop) {
          /* cos: 1a linha da calca em cada coluna, com a roupa de cima logo
             acima (ate 3 px, pula o contorno). So as colunas perto da mediana:
             a coxa levantada do chute nao ganha cinto na diagonal */
          cintoTop.fill(-1);
          const ys = [];
          for (let x = x0; x <= x1; x++) {
            for (let y = y0 + 3; y <= y1; y++) {
              const q = m[(cy + y) * W + cx + x];
              if (q < 16 || (q >> 4) !== calcaS) continue;
              for (let k = 1; k <= 3; k++) {
                const q2 = m[(cy + y - k) * W + cx + x];
                if (q2 >= 16 && (q2 >> 4) !== calcaS && pecas[(q2 >> 4) - 1] && !baixoP[(q2 >> 4) - 1]) { cintoTop[x] = y; ys.push(y); break; }
              }
              break;
            }
          }
          if (ys.length >= 8) {
            ys.sort((a, b) => a - b);
            const med = ys[ys.length >> 1];
            let n = 0;
            for (let x = x0; x <= x1; x++) { if (cintoTop[x] >= 0 && Math.abs(cintoTop[x] - med) <= 5) n++; else cintoTop[x] = -1; }
            sk._cintoCel = n >= 8;
            sk._cintoMed = med;
          }
        }
        if (extra || D) {
          /* centro da cabeca (media do topo do corpo) e pescoco (1a linha de
             roupa de cima perto desse centro): gola do farao, barriga do dragao */
          let sx = 0, n = 0;
          const yh = y0 + Math.max(4, Math.round(bh * 0.1));
          for (let y = y0; y <= yh; y++) for (let x = x0; x <= x1; x++) { const p = (cy + y) * W + cx + x; if (px[p * 4 + 3] > 40 && m[p] !== 2) { sx += x; n++; } }
          const xc = n ? sx / n : x0 + bw / 2;
          let yn = -1;
          /* pescoco: 1a linha em que a maior parte do meio (+-10 px do centro
             da cabeca) ja e roupa de cima, sem contar o contorno */
          for (let y = y0 + Math.round(bh * 0.1); y < y0 + bh * 0.48 && yn < 0; y++) {
            let tot = 0, rp = 0;
            for (let x = Math.max(0, Math.round(xc) - 10); x <= Math.min(FW - 1, Math.round(xc) + 10); x++) {
              const p = (cy + y) * W + cx + x;
              if (px[p * 4 + 3] < 40) continue;
              tot++;
              const q = m[p];
              if (q >= 16 && !(q & 8) && pecas[(q >> 4) - 1] && !baixoP[(q >> 4) - 1]) rp++;
            }
            if (tot >= 6 && rp >= tot * 0.5) yn = y;
          }
          sk._xc = xc; sk._yn = yn < 0 ? y0 + bh * 0.18 : yn;
        }
        if (D) {
          Pd.xc = Math.round(sk._xc); Pd.yn = Math.round(sk._yn);
          Pd.bw = bw; Pd.bh = bh; Pd.y0 = y0;
          Pd.deitado = bh < bw * 0.9;
          Pd.wy = sk._cintoCel ? sk._cintoMed : Math.round(y0 + bh * 0.56);
          if (Pd.wy < Pd.yn + bh * 0.2) Pd.wy = Math.round(Pd.yn + bh * 0.3);
        }
        for (let y = 0; y < FH; y++) {
          for (let x = 0; x < FW; x++) {
            const p = (cy + y) * W + cx + x, i = p * 4, v = m[p];
            if (px[i + 3] < 8) continue;
            let s, tipo = 0;
            if (!v) {
              /* escuro dentro da roupa (dobra, pontinho): entra na peca */
              const vz = (px[i] > 75 || px[i + 1] > 75 || px[i + 2] > 75) ? null : Skins._vizPeca(m, p, W);
              if (!vz) continue;
              s = vz[0]; tipo = vz[1] >= 7 ? 1 : 2;
            } else {
              if (v === 2) { if (efeito) efeito(i); continue; }
              if (v === 1) {
                /* cabelo e barba ficam. So Espectro e Holograma pintam o cabelo, e ainda da para ler o traco. */
                if (extra && extra.cab && (sk.tex === 'espectro' || sk.tex === 'holo')) Skins._cabeloPx(sk, extra.cab, px, i, x, y, cx, cy, x0, y0, bw, bh);
                continue;
              }
              s = v >> 4;
              if (v & 8) tipo = 3; /* linha escura da peca */
            }
            if (!s || !pecas[s - 1]) continue;
            if (pecas[s - 1][11] === 'n') continue; /* objeto (bola, tablet): fica como esta */
            const r = px[i], g = px[i + 1], b = px[i + 2];
            const pc = pecas[s - 1];
            /* barba ou cabelo escuro que a mascara marcou como roupa: fica.
               Roupa escura no peito nao entra nessa guarda. */
            if ((y - y0) / bh < 0.28) {
              const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
              if (mx < 96 && mx - mn < 40) {
                let perto = false;
                for (let dy = -1; dy <= 1 && !perto; dy++) for (let dx = -1; dx <= 1; dx++) {
                  const q = (cy + y + dy) * W + cx + x + dx;
                  if (q < 0 || q >= m.length) continue;
                  if (m[q] === 1) { perto = true; break; }
                }
                if (perto) continue;
              }
            }
            if (sk.keepWhite && (Math.max(r, g, b) + Math.min(r, g, b)) / 510 > 0.8 && (Math.max(r, g, b) - Math.min(r, g, b)) < 40) continue; /* camisa branca */
            const lab = Skins._lab(r, g, b), L = lab[0];
            if ((tipo === 1 || tipo === 2) && (L > 24 || Math.hypot(lab[1], lab[2]) > 16)) continue;
            sk._pxPeca = s;
            sk._pxTipo = tipo;
            /* luz da peca levada para a faixa dela na rampa */
            const centro = centroP[s - 1];
            let l = Math.max(0, Math.min(1, centro + (L - pc[1]) / 100 * 1.1));
            if (tipo >= 2) l = Math.min(l, centro * 0.5);
            sk._pxBaixo = baixoP[s - 1];
            sk._pxLiso = pc[7] === 1;
            sk._pxCinto = sk._cintoCel && s === calcaS && cintoTop[x] >= 0 && y >= cintoTop[x] && y < cintoTop[x] + 7;
            if (D) {
              const P = Pd;
              P.role = roleP[s - 1];
              let ld = 0.5 + (L - refL[s - 1]) * 0.011;
              if (tipo === 1 || tipo === 2) ld = Math.min(ld, 0.2);
              P.l = ld < 0 ? 0 : ld > 1 ? 1 : ld;
              P.tipo = tipo; P.x = x; P.y = y;
              P.lx = x - P.xc + 300; P.ly = y - P.yn + 300;
              P.h = ((P.lx * 73856093) ^ (P.ly * 19349663)) >>> 0;
              const a1 = (o) => px[i + o + 3] >= 8;
              P.borda = !a1(-4) || !a1(4) || !a1(-W4) || !a1(W4);
              P.borda2 = P.borda || !a1(-8) || !a1(8) || !a1(-2 * W4) || !a1(2 * W4);
              /* barra (gola, punho, barra da tunica): so na beira com pele/cabelo
                 claro ou onde a parte de cima encontra a calca; entre duas pecas
                 do mesmo traje (placas da armadura, forro) nao */
              let bp = false;
              for (const o of [-2, 2, -2 * W, 2 * W]) {
                const q = m[p + o], j = (p + o) * 4;
                if ((q >> 4) === s || px[j + 3] < 8) continue;
                if (q >= 16) { if (roleP[(q >> 4) - 1] === 'b' && P.role !== 'b') { bp = true; break; } continue; }
                if (px[j] + px[j + 1] + px[j + 2] > 150) { bp = true; break; }
              }
              P.bordaPeca = bp;
              const vv = (y - y0) / bh;
              P.cinto = sk._cintoCel ? sk._pxCinto : !P.deitado && P.role === 'c' && vv > 0.525 && vv < 0.565;
              const cor = Skins._desenho(D, P);
              if (!cor) { px[i + 3] = 0; continue; }
              px[i] = Math.min(255, cor[0]); px[i + 1] = Math.min(255, cor[1]); px[i + 2] = Math.min(255, cor[2]);
              continue;
            }
            /* cos da bermuda: em cima tem outra coisa do corpo (camisa, pele),
               nao o fundo; senao a borda inclinada da perna virava cos claro */
            sk._pxCos = sk._pxBaixo && y > 2 && (m[p - 2 * W] >> 4) !== s && (m[p - 3 * W] >> 4) !== s && px[i - 2 * W * 4 + 3] >= 8 && px[i - 3 * W * 4 + 3] >= 8;
            let c = rampAt(Math.pow(l, 0.8) * 1.12);
            /* ultra sem textura: a rampa de 2-3 tons ja diferencia; pontinho solto sujava a roupa */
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
    sk._pxBaixo = null; sk._pxCos = null; sk._pxLiso = false; sk._cintoCel = false; sk._pxCinto = false;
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
            /* ultra sem textura fica na rampa limpa: pontinho solto virava ruido */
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
  /* DESENHOS DOS TRAJES (personalidade): cada traje global e uma roupa
     pensada pro tema, e nao uma cor so com textura por cima. Cor propria pra
     parte de cima (c), de baixo (b), pecas de apoio (a: camisa por baixo,
     luva, faixa) e pecas claras de apoio (k); padrao por parte; detalhe no
     peito (tabardo, botoes, painel, emblema...), faixa diagonal (sash ou
     cartucheira em X), barra nas bordas da peca e cinto. Tudo pintado dentro
     do sprite pela luz do desenho: dobra, sombra e contorno continuam.
     Padroes presos ao pescoco (P.xc/P.yn), entao andam junto com o corpo. */
  RAMPAS: {
    ouro: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
    prata: ['#1c2026', '#5a626c', '#b4bcc6', '#ffffff'],
    couro: ['#1e1008', '#4a2c16', '#8a5a30', '#d4a474'],
    creme: ['#2e281c', '#8a7e62', '#e2d8bc', '#fffaf0'],
    branco: ['#2a2e34', '#8a929c', '#e4e8ee', '#ffffff'],
    preto: ['#050507', '#121216', '#2a2a32', '#5c5c6a'],
    corda: ['#2a1c0c', '#6a5030', '#b8985e', '#ecdcae'],
  },
  DESENHOS: {
    /* armadura de placas com tabardo azul e cruz dourada; cota de malha embaixo */
    cavaleiro: { c: ['#12161c', '#444e5c', '#98a4b2', '#eef3f8'], b: ['#0e1116', '#323a46', '#6a7684', '#b4bec9'], a: ['#081028', '#18307a', '#3264cc', '#a4c0ff'],
      pc: 'placas', pb: 'malha', pa: 'liso', peito: 'tabardo', emblema: 'cruz', cinto: 'couro' },
    /* camisa creme listrada de vermelho, calca escura e faixa vermelha na cintura */
    pirata: { c: ['#2a2014', '#7a6a4a', '#dccfa8', '#fbf6e6'], b: ['#0c0a08', '#261c14', '#54422e', '#94805e'], a: ['#2a0606', '#781414', '#c82a26', '#f2806e'], x: ['#2a0606', '#781414', '#c82a26', '#f2806e'],
      pc: 'tecido', pb: 'liso', pa: 'liso', cinto: 'a', fivela: 'ouro' },
    /* azul-noite (preto azulado), faixa vermelha no peito (alca da espada) e na cintura */
    ninja: { c: ['#04050c', '#0f1530', '#243262', '#5a6ea8'], b: ['#04050a', '#0c1128', '#1c2850', '#4a5c90'], a: ['#1a0406', '#4a0a12', '#8e1622', '#d05058'],
      pc: 'tecido', pb: 'tecido', pa: 'liso', diag: 'faixa', cinto: 'a' },
    /* camisa xadrez vermelha, colete/apoio de couro, jeans e fivela prateada */
    cauboi: { c: ['#260806', '#681a12', '#b03a24', '#ec9a82'], b: ['#0a1220', '#1c2e50', '#3a5a90', '#8eacdc'], a: ['#2a1a0c', '#6a4424', '#b07a44', '#ecc89a'], x: ['#2e281c', '#8a7e62', '#e2d8bc', '#fffaf0'],
      pc: 'xadrez', pb: 'jeans', pa: 'couro', cinto: 'couro', fivela: 'prata' },
    /* armadura laqueada vermelha em laminas com amarracao dourada, hakama escura com pregas */
    samurai: { c: ['#1a0606', '#6a1010', '#c22626', '#f27262'], b: ['#06080e', '#141c2e', '#2c3c5e', '#6c7ea2'], a: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
      pc: 'placas', pb: 'tecido', pa: 'liso', cinto: 'ouro' },
    /* couro com borda de pele, calca de la com tiras cruzadas */
    viking: { c: ['#1a100a', '#4a2e1a', '#8c5c34', '#d8a472'], b: ['#12161c', '#2c3846', '#5a6a7e', '#a8b4c4'], a: ['#16181c', '#3a3e46', '#7a808a', '#c8ccd2'],
      pc: 'couro', pb: 'tecido', pa: 'liso', borda: 'pelo', cinto: 'couro', fivela: 'prata' },
    /* sobretudo caqui com botoes em duas fileiras e cinto, calca grafite */
    detetive: { c: ['#1a1810', '#4a4030', '#8a7a58', '#e4d8b0'], b: ['#101418', '#2a3038', '#4a5560', '#8a96a0'], a: ['#14100c', '#3a2c20', '#6a5440', '#b09a80'], k: ['#2e281c', '#8a7e62', '#e2d8bc', '#fffaf0'],
      pc: 'tecido', pb: 'liso', pa: 'liso', peito: 'botoes', cinto: 'c', fivela: 'prata' },
    /* tunica acafroada com faixa grena na diagonal (de um ombro ao quadril) */
    monge: { c: ['#3a1804', '#8a4010', '#e88a2a', '#ffdaa0'], b: ['#2e1404', '#6e320c', '#c06c1c', '#f2c080'], a: ['#1e0606', '#4a0e0e', '#8c1e18', '#cc5a48'],
      pc: 'tecido', pb: 'tecido', pa: 'liso', diag: 'faixa', cinto: 'a' },
    /* manto verde com folhas, calca marrom e cinto de corda */
    druida: { c: ['#0a1a0c', '#1d4a26', '#3d8a48', '#b8e8a8'], b: ['#140e08', '#3a2a18', '#6a5030', '#b09068'], a: ['#2a1c0c', '#5e4422', '#a07a44', '#e0c898'], x: ['#2a3a0a', '#4e7414', '#8cc030', '#d8f490'],
      pc: 'folhas', pb: 'tecido', pa: 'liso', borda: 'cipo', cinto: 'corda' },
    /* bronze com correia de couro no peito, saiote vermelho em tiras */
    gladiador: { c: ['#2a2218', '#8a6a38', '#d4b06a', '#fff0c8'], b: ['#3a0808', '#8a1414', '#d02828', '#ff8a78'], a: ['#1a1c22', '#4a5058', '#8a929c', '#d8dee6'],
      pc: 'placas', pb: 'tiras', pa: 'liso', diag: 'faixa', cinto: 'couro', fivela: 'ouro' },
    /* gibao de couro com cartucheiras cruzadas, calca ocre e lenco verde-sertao */
    cangaceiro: { c: ['#2a1808', '#6a3e18', '#b87430', '#f0c888'], b: ['#1a2410', '#3a5a28', '#6a8a40', '#c8d890'], a: ['#0e2a18', '#1e6a38', '#3aaa58', '#b8f0c0'],
      pc: 'couro', pb: 'tecido', pa: 'liso', diag: 'x', cinto: 'couro', fivela: 'ouro' },
    /* roupa rasgada e desbotada, manchas escuras e verdes */
    zumbi: { c: ['#142018', '#2a4a32', '#4a7a52', '#b8e0b0'], b: ['#1a140c', '#3a3020', '#6a5a40', '#b0a080'], a: ['#0e1a06', '#26420e', '#4e7a1e', '#a6d060'],
      pc: 'rasgado', pb: 'rasgado', pa: 'liso' },
    /* manto azul-noite com estrelas e luas douradas e barra dourada */
    mago: { c: ['#0a0a26', '#1e1c5e', '#3e3aaa', '#aaa8ff'], b: ['#08081c', '#18164a', '#302c86', '#8a86e0'], a: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
      pc: 'astros', pb: 'astros', pa: 'liso', borda: 'ouro', cinto: 'a' },
    /* placas grafite com emendas ciano acesas e nucleo brilhando no peito */
    ciborgue: { c: ['#0a0e12', '#242c34', '#56626e', '#bcc8d4'], b: ['#080a0e', '#1c2228', '#424c58', '#98a4b0'], a: ['#04202a', '#0a6a80', '#2ad8f0', '#c8fcff'],
      pc: 'painel', pb: 'painel', pa: 'liso', neon: true, peito: 'nucleo', cinto: 'a' },
    /* tunica marfim com barra dourada e brilho suave */
    anjo: { c: ['#3a3428', '#a89a7a', '#ece4cc', '#fffaf0'], b: ['#34302a', '#9a8e76', '#e2dac4', '#fff8ec'], a: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
      pc: 'tecido', pb: 'tecido', pa: 'liso', borda: 'ouro', cinto: 'a', luz: true },
    /* preto e carmim com rachaduras de lava acesas */
    demonio: { c: ['#0a0406', '#2a0a0e', '#5a1418', '#a83020'], b: ['#080305', '#22080c', '#4a1014', '#8a2418'], a: ['#3a0a02', '#a02a06', '#ff7a1a', '#ffe08a'],
      pc: 'lava', pb: 'lava', pa: 'liso', cinto: 'a' },
    /* fraque preto com peitilho branco e gravata-borboleta vermelha */
    magico: { c: ['#060608', '#16161c', '#30303c', '#6c6c82'], b: ['#060608', '#141418', '#2a2a34', '#5e5e72'], a: ['#2a0408', '#7a0a18', '#d01c34', '#ff7a8a'], k: ['#2a2e34', '#8a929c', '#e4e8ee', '#ffffff'],
      pc: 'cetim', pb: 'liso', pa: 'liso', peito: 'gravata', cinto: 'c' },
    /* preto com colete carmim bordado de ouro */
    vampiro: { c: ['#050406', '#140a10', '#2c1420', '#5e3044'], b: ['#050406', '#120a0e', '#261420', '#52303e'], a: ['#1a0206', '#580a16', '#a8142a', '#ee5a6a'],
      pc: 'cetim', pb: 'liso', pa: 'brocado', peito: 'colete', borda: 'ouro', cinto: 'c' },
    /* traje branco com remendos laranja, painel de controle no peito e joelheira */
    astronauta: { c: ['#2a2e34', '#7a828e', '#dae0e8', '#ffffff'], b: ['#262a30', '#727a86', '#d2d8e0', '#ffffff'], a: ['#3a1402', '#a04008', '#ff8a1a', '#ffd8a0'],
      pc: 'tecido', pb: 'tecido', pa: 'liso', peito: 'painel', cinto: 'a' },
    /* malha azul com emblema de losango dourado e cinto dourado */
    heroi: { c: ['#0a1440', '#16308f', '#2f6bff', '#cfe0ff'], b: ['#081034', '#122878', '#2656dc', '#b8ccff'], a: ['#3a0606', '#8a1212', '#e02a2a', '#ff8a7a'],
      pc: 'malha-fina', pb: 'malha-fina', pa: 'liso', peito: 'losango', cinto: 'ouro', fivela: 'ouro' },
    /* listras verde-agua fantasmas que somem na barra da calca */
    'pirata-fantasma': { c: ['#041820', '#0a4050', '#3a92a2', '#d2f2f2'], b: ['#03121a', '#083442', '#2a7888', '#b8e6e8'], a: ['#10283a', '#2a5a78', '#7ab0d0', '#e6f6ff'], x: ['#10283a', '#2a5a78', '#9cd0e6', '#f4fcff'],
      pc: 'tecido', pb: 'fantasma', pa: 'liso', borda: 'brilho', cinto: 'a' },
    /* placas pretas com emendas carmim acesas */
    'cavaleiro-sombrio': { c: ['#060608', '#18161c', '#38303e', '#7c6c84'], b: ['#050507', '#141218', '#2e2834', '#6a5c72'], a: ['#200206', '#6a0612', '#e01c34', '#ff8a96'],
      pc: 'tecido', pb: 'tecido', pa: 'liso', peito: 'tabardo', emblema: 'nenhum', cinto: 'a' },
    /* robo de anime generico: peito azul com grade amarela, pernas brancas, detalhes vermelhos */
    robo: { c: ['#081030', '#14307a', '#2a5ad8', '#9ab8ff'], b: ['#30343c', '#8a909c', '#dde2ea', '#ffffff'], a: ['#3a0606', '#8a1010', '#e02424', '#ff8a80'], x: ['#3a2a02', '#9a7008', '#f0c820', '#fff4a0'],
      pc: 'painel', pb: 'painel', pa: 'painel', peito: 'grade', cinto: 'a' },
    /* traje verde-escuro com manchas bioluminescentes */
    alienigena: { c: ['#04140c', '#0c3a20', '#1a7a40', '#7af0a0'], b: ['#030e08', '#0a2c18', '#166434', '#64d88a'], a: ['#1a0630', '#4a1480', '#a040ff', '#e6b8ff'],
      pc: 'bio', pb: 'bio', pa: 'liso', borda: 'brilho', cinto: 'a' },
    /* jaqueta preta com linhas neon rosa e ciano */
    cyberpunk: { c: ['#08060c', '#1a1420', '#342a40', '#6a5a80'], b: ['#06050a', '#141018', '#2a2234', '#5a4c6c'], a: ['#2a0418', '#8a0a50', '#ff3aa0', '#ffc0e4'], x: ['#022a2e', '#08808a', '#30f0f8', '#d0ffff'],
      pc: 'circuito', pb: 'circuito', pa: 'liso', neon: true, borda: 'neon', cinto: 'a' },
    /* ninja azul-gelo com cristais de geada */
    'ninja-gelo': { c: ['#06121c', '#143850', '#4aa0c8', '#e2f6ff'], b: ['#050f18', '#102e44', '#3a88b0', '#cceeff'], a: ['#0a1a3a', '#1a3a8a', '#4a7aff', '#c8d8ff'],
      pc: 'geada', pb: 'geada', pa: 'liso', diag: 'faixa', cinto: 'a' },
    /* manto purpura com brocado dourado e barra de arminho */
    realeza: { c: ['#140620', '#3a1060', '#7a2ab0', '#d2aaff'], b: ['#160408', '#4a0c18', '#8a1a2a', '#d87a88'], a: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
      pc: 'brocado', pb: 'tecido', pa: 'liso', borda: 'arminho', cinto: 'a', fivela: 'ouro' },
    /* jaleco branco com bolso e canetas, manchas de quimica verde, calca escura */
    cientista: { c: ['#2a3034', '#8a949c', '#e6ecf0', '#ffffff'], b: ['#0c0e10', '#22262a', '#464c54', '#8a929c'], a: ['#0c1a2a', '#26486c', '#6e9ccc', '#dceeff'], x: ['#0e2a06', '#2a7a10', '#7af02a', '#e0ffb0'],
      pc: 'jaleco', pb: 'liso', pa: 'liso', peito: 'bolso', cinto: 'b' },
    /* ataduras em diagonal com vao escuro e manchas de tempo */
    mumia: { c: ['#3a3020', '#8a7a5a', '#dacea8', '#f6f0e0'], b: ['#342a1c', '#7e6e50', '#cebf98', '#f0e8d4'], a: ['#1e1810', '#4a3e2c', '#7e6c52', '#bcae94'],
      pc: 'ataduras', pb: 'ataduras', pa: 'liso' },
    /* losangos vermelho e creme, pompons no peito, calca roxa listrada de verde */
    palhaco: { c: ['#2a0610', '#7a1020', '#e02040', '#ffb8c4'], b: ['#140820', '#3a1660', '#6a2ab0', '#c8a0f0'], a: ['#0a2a0a', '#1a6a1a', '#3ad048', '#b8ffb8'], x: ['#2e281c', '#8a7e62', '#efe6cc', '#fffaf0'],
      pc: 'losangos', pb: 'listras-v', pa: 'liso', peito: 'pompons', cinto: 'a' },
    /* vermelho do gorro do saci, com redemoinhos e calca escura */
    saci: { c: ['#2a0606', '#7a1010', '#d02a20', '#ff8a70'], b: ['#1a0e08', '#40281a', '#6e4a30', '#b08a68'], a: ['#3a2606', '#8a6010', '#e0b040', '#fff2b0'],
      pc: 'redemoinho', pb: 'tecido', pa: 'liso', cinto: 'a' },
  },
  _mkRamp(cs) {
    const rp = cs.map(Skins._hex);
    return (t) => {
      const x = (t < 0 ? 0 : t > 1 ? 1 : t) * (rp.length - 1);
      const i = Math.min(rp.length - 2, Math.floor(x)), f = x - i;
      const a = rp[i], b = rp[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    };
  },
  _rampasDesenho(D) {
    const R = {};
    for (const k of Object.keys(Skins.RAMPAS)) R[k] = Skins._mkRamp(Skins.RAMPAS[k]);
    for (const k of ['c', 'b', 'a', 'x', 'k']) if (D[k]) R[k] = Skins._mkRamp(D[k]);
    if (!R.k) R.k = R.creme;
    if (!R.x) R.x = R.a;
    D._r = R;
    return R;
  },
  /* pixel de roupa do traje com desenho. P = contexto do pixel (ver _trajePecas) */
  _desenho(D, P) {
    const R = D._r || Skins._rampasDesenho(D);
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    const role = P.role, l = P.l;
    const at = R[role] || R.c;
    if (P.tipo === 3) return at(cl(l * 0.7)); /* linha do desenho: fica escura na cor nova */
    /* cinto (no cos da calca, ou na altura da cintura em pe) */
    if (P.cinto && D.cinto && !P.borda) {
      const rc = R[D.cinto] || R.couro;
      if (D.fivela && Math.abs(P.x - P.xc) <= 3) return (R[D.fivela] || R.ouro)(cl(0.45 + l * 0.55));
      return rc(cl(0.2 + l * 0.7));
    }
    if (role !== 'b' && !P.deitado) {
      if (D.peito) { const pe = Skins._peito(D, P, R, at); if (pe) return pe; }
      if (D.diag) { const dg = Skins._diagonal(D, P, R); if (dg) return dg; }
    }
    /* barra nas bordas da peca (gola, punho, barra da tunica) */
    if (D.borda && P.bordaPeca && !P.borda && role !== 'b') {
      const t = Skins._barra(D.borda, P, R, at);
      if (t) return t;
    }
    const pad = role === 'b' ? D.pb : (role === 'a' || role === 'k') ? D.pa : D.pc;
    let out = Skins._padrao(pad, at, l, P, R, D);
    if (D.luz && !P.borda && l > 0.55) out = Skins._mixc(out, [255, 252, 236], (l - 0.55) * 0.5);
    return out;
  },
  _padrao(pad, at, l, P, R, D) {
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    const lx = P.lx, ly = P.ly, h = P.h;
    switch (pad) {
      case 'placas': {
        /* placas: costura escura, chanfro claro embaixo da costura, rebite, brilho */
        const row = Math.floor(ly / 12), py = ly % 12, px = (lx + (row % 2) * 10) % 20;
        if (py === 0 || px === 0) return at(cl(l * 0.32));
        if (py === 1 || px === 1) return at(cl(l * 1.05 + 0.2));
        if (py === 3 && (px === 3 || px === 17)) return D.neon ? R.a(0.9) : [236, 236, 228];
        if (D.neon && (py === 0 || px === 0)) return R.a(cl(0.5 + l * 0.5));
        const k = cl(Math.pow(l, 1.15) * 1.12 + 0.03);
        if (k > 0.82 && h % 5 === 0) return [255, 255, 250];
        return at(k);
      }
      case 'malha': return at(cl(l * 0.92 + 0.04));
      case 'lamelar': {
        /* laminas horizontais laqueadas com amarracao dourada */
        const py = ly % 7;
        if (py === 0) return at(cl(l * 0.28));
        if (py === 1) return at(cl(l + 0.22));
        if ((py === 3 || py === 4) && lx % 10 === 5) return R.ouro(cl(0.55 + l * 0.4));
        return at(cl(l * 1.04));
      }
      case 'listras': return (ly % 14) < 3 ? R.x(cl(l * 0.88 + 0.06)) : at(l);
      case 'listras-v': return (lx % 16) < 3 ? R.a(cl(l * 0.86 + 0.08)) : at(l);
      case 'xadrez': return at(l);
      case 'jeans': return at(cl(l + ((lx + ly) % 3 === 0 ? 0.06 : 0) + (h % 17 === 0 ? 0.09 : 0)));
      case 'sarja': return at(cl(l + ((lx + ly * 2) % 4 === 0 ? 0.05 : 0)));
      case 'pregas': { const q = lx % 9; if (q === 0) return at(cl(l * 0.45)); if (q === 1) return at(cl(l + 0.08)); return at(l); }
      case 'tiras': {
        /* saiote de tiras de couro ate a coxa, depois o pano */
        const q = lx % 7;
        if (ly - (P.wy - P.yn) < P.bh * 0.16) { if (q === 0) return at(cl(l * 0.3)); return R.couro(cl(0.15 + l * 0.75)); }
        return at(l);
      }
      case 'couro': {
        let out = at(cl(l * 0.92 + 0.03 + ((h % 7) - 3) * 0.012));
        if (P.bordaPeca && !P.borda && (lx + ly) % 4 < 2) out = R.k(cl(0.5 + l * 0.4)); /* pesponto */
        return out;
      }
      case 'tecido': return at(cl(l + ((h % 11) === 0 ? 0.04 : 0)));
      case 'malha-fina': return at(cl(l + ((lx % 3 === 0 && ly % 3 === 0) ? 0.05 : 0)));
      case 'cetim': return at(cl(Math.pow(l, 0.9) + (l > 0.5 && (lx + ly) % 6 === 0 ? 0.06 : 0)));
      case 'rasgado': {
        /* pano gasto em dois tons, com um rasgo grande e raro */
        const n = Skins._fbm(lx * 0.04 + 3, ly * 0.04 + 11);
        if (n > 0.78) return at(cl(l * 0.35));
        return at(cl(l * 0.96));
      }
      case 'astros': {
        /* poucas estrelas grandes no manto, sem pontinho espalhado */
        if (P.borda) return at(l);
        const S = 28, row = Math.floor(ly / S), col = Math.floor((lx + (row % 2) * 14) / S);
        if (((row * 7 + col * 13) >>> 0) % 3 !== 0) return at(l);
        const fx = ((lx + (row % 2) * 14) % S) - 14, fy = (ly % S) - 14;
        const ax = Math.abs(fx), ay = Math.abs(fy);
        if ((ax === 0 && ay <= 3) || (ay === 0 && ax <= 3)) return ax + ay === 0 ? [255, 250, 220] : R.ouro(cl(0.62 + l * 0.35));
        return at(l);
      }
      case 'painel': {
        /* placa lisa: so a emenda horizontal, sem grade miuda */
        if (ly % 22 === 0) return at(cl(l * 0.62));
        return at(l);
      }
      case 'acolchoado': {
        /* traje espacial: gomos acolchoados horizontais */
        const py = ly % 10;
        if (py === 0) return at(cl(l * 0.6));
        if (py === 1 || py === 2) return at(cl(l + 0.08));
        return at(l);
      }
      case 'bio': {
        /* poucas manchas grandes que brilham, sem chuvisco */
        const n = Skins._fbm(lx * 0.045 + 5, ly * 0.045 + 2);
        if (n > 0.72) return Skins._mixc(R.a(cl(0.55 + l * 0.35)), [230, 255, 236], (n - 0.72) * 1.2);
        return at(l);
      }
      case 'circuito': {
        /* jaqueta lisa com uma costura neon: a grade antiga virava ruido */
        if (!P.borda && lx % 18 === 0) return R.a(cl(0.42 + l * 0.4));
        return at(l);
      }
      case 'geada': {
        if (P.borda2 && !P.borda) return at(cl(l * 0.5 + 0.55));
        if (h % 67 === 0) return [236, 255, 255];
        return at(l);
      }
      case 'folhas': {
        if (P.borda) return at(l);
        const S = 19, row = Math.floor(ly / S);
        const fx = ((lx + (row % 2) * 9) % S) - 9, fy = (ly % S) - 9;
        const q = fx * fx * 0.5 + fy * fy * 1.6 - fx * fy * 1.1;
        if (q < 9) return Math.abs(fx - fy * 0.7) < 0.8 ? at(cl(l * 0.6)) : R.x(cl(0.35 + l * 0.55));
        return at(l);
      }
      case 'lava': {
        /* carvao limpo, com poucas brasas grandes no peito e na barra */
        const dark = at(cl(l * 0.82));
        if (P.borda) return dark;
        if (ly % 26 === 5 && lx % 21 === 7 && l > 0.3) return R.a(0.9);
        return dark;
      }
      case 'brocado': return at(l);
      case 'losangos': {
        /* losango grande, dois tons, sem xadrez miudo */
        const a = Math.floor((lx + ly) / 36), b = Math.floor((lx - ly + 1300) / 36);
        return (a + b) % 2 ? R.x(cl(l * 0.92 + 0.03)) : at(l);
      }
      case 'ataduras': {
        const d = (lx + ly * 2 + Math.floor(ly / 9) * 3) % 10;
        if (d === 0) return at(cl(l * 0.4));
        if (d === 1) return at(cl(l * 0.85));
        return at(cl(l + (Math.floor((lx + ly * 2) / 10) % 3 === 0 ? 0.04 : 0)));
      }
      case 'jaleco': {
        /* jaleco branco com respingos de quimica verde */
        const n = Skins._fbm(lx * 0.11 + 17, ly * 0.11 + 3);
        if (n > 0.8) return (R.x || R.a)(cl(0.55 + l * 0.4));
        return at(l);
      }
      case 'redemoinho': {
        /* redemoinhos pequenos (espiral clara), esparsos */
        const S = 18, row = Math.floor(ly / S);
        const fx = ((lx + (row % 2) * 9) % S) - 9, fy = (ly % S) - 9;
        const r = Math.hypot(fx, fy);
        if (r < 6.5 && r > 1) { const ang = Math.atan2(fy, fx); if (Math.abs(((ang + r * 0.9) % (Math.PI)) ) < 0.55) return at(cl(l + 0.3)); }
        return at(l);
      }
      case 'fantasma': {
        /* vira nevoa da metade da canela pra baixo (em pe; deitado nao) */
        const vy = (P.y - P.y0) / P.bh;
        if (!P.deitado && vy > 0.66) {
          const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
          const f = Math.min(1, (vy - 0.66) / 0.3) * 0.85;
          /* vira nevoa clara pontilhada (nao buraco): o pe continua preso ao corpo */
          if (f * 16 > B[(ly & 3) * 4 + (lx & 3)]) return R.x(cl(0.62 + l * 0.3 + f * 0.12));
        }
        return (ly % 8) < 4 ? R.x(cl(l * 0.9 + 0.06)) : at(l);
      }
      default: return at(l);
    }
  },
  /* detalhe do peito, preso ao pescoco (P.xc, P.yn) */
  _peito(D, P, R, at) {
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    const dx = P.x - P.xc, dy = P.y - P.yn, ax = Math.abs(dx), l = P.l, bh = P.bh, bw = P.bw;
    const cint = P.wy - P.yn;
    switch (D.peito) {
      case 'tabardo': {
        const W = Math.max(6, Math.round(bh * 0.055));
        if (dy < 1 || dy > cint + 2 || ax > W) return null;
        if (ax >= W - 1) return R.ouro(cl(0.35 + l * 0.6));
        const ey = Math.round(bh * 0.13);
        if (D.emblema === 'cruz' && ((ax <= 1 && Math.abs(dy - ey) <= 7) || (Math.abs(dy - ey + 2) <= 1 && ax <= 5))) return R.ouro(cl(0.6 + l * 0.4));
        return R.a(cl(0.2 + l * 0.8));
      }
      case 'botoes': {
        const bx = Math.round(bh * 0.03);
        if (dy < 8 || dy > cint - 4) return null;
        const yy = (dy - 8) % 10, xx = Math.abs(ax - bx);
        if (yy <= 1 && xx <= 1) return yy === 0 && xx === 0 ? R.k(0.9) : R.preto(0.3);
        return null;
      }
      case 'nucleo': {
        const cy = Math.round(bh * 0.12), r = Math.hypot(dx, dy - cy);
        if (r <= 2) return [255, 255, 255];
        if (r <= 4.2) return R.a(0.95);
        if (r <= 5.4) return R.preto(0.4);
        if (r <= 8) return Skins._mixc(at(l), R.a(0.8), 0.35 * (8 - r) / 2.6);
        return null;
      }
      case 'gravata': {
        if (dy < 0 || dy > cint - 2) return null;
        const W = Math.max(4, Math.round(bh * 0.03));
        if (dy <= 7 && ax <= 7) {
          if (ax <= 1 && dy >= 2 && dy <= 5) return R.a(0.35);
          if (ax >= 2 && Math.abs(dy - 3.5) <= 0.8 + ax * 0.42) return R.a(cl(0.45 + l * 0.5));
        }
        if (ax <= W) return R.k(cl(0.55 + l * 0.45));
        return null;
      }
      case 'colete': {
        const W = Math.max(6, Math.round(bh * 0.05));
        if (dy < 3 || dy > cint || ax > W) return null;
        if (ax === 0 && (dy - 6) % 9 === 0) return R.ouro(0.85);
        return Skins._padrao('brocado', R.a, cl(0.15 + l * 0.85), P, R, D);
      }
      case 'painel': {
        const cy = Math.round(bh * 0.12), yy = dy - cy;
        if (Math.abs(yy) > 5 || ax > 8) return null;
        if (Math.abs(yy) === 5 || ax === 8) return R.preto(0.5);
        if (yy >= -2 && yy <= -1) {
          if (dx >= -6 && dx <= -5) return [240, 60, 60];
          if (dx >= -2 && dx <= -1) return [60, 220, 90];
          if (dx >= 2 && dx <= 3) return [70, 150, 255];
        }
        if (yy >= 1 && yy <= 2 && dx >= -6 && dx <= 5) return dx % 3 === 0 ? R.a(0.9) : R.preto(0.6);
        return R.prata(cl(0.3 + l * 0.4));
      }
      case 'losango': {
        const cy = Math.round(bh * 0.12), yy = Math.abs(dy - cy), d = ax * 0.9 + yy;
        if (d <= 3) return [255, 255, 255];
        if (d <= 7.5) return R.ouro(cl(0.55 + l * 0.45));
        if (d <= 8.6) return R.preto(0.3);
        return null;
      }
      case 'grade': {
        const cy = Math.round(bh * 0.1), yy = dy - cy;
        if (yy < -4 || yy > 6 || ax > 10) return null;
        if (Math.abs(yy - 1) === 5 || ax === 10) return R.preto(0.5);
        return (yy + 10) % 3 === 0 ? R.preto(0.6) : R.x(cl(0.5 + l * 0.5));
      }
      case 'bolso': {
        const x0 = Math.round(bh * 0.03), x1 = x0 + Math.round(bh * 0.05), y0 = Math.round(bh * 0.08), y1 = y0 + Math.round(bh * 0.06);
        const sx = dx * (P.lado || 1);
        if (sx < x0 || sx > x1 || dy < y0 - 5 || dy > y1) return null;
        if (dy < y0) { if (sx === x0 + 2) return [40, 90, 220]; if (sx === x0 + 4 && dy >= y0 - 3) return [220, 40, 40]; return null; }
        if (dy === y0 || sx === x0 || sx === x1) return at(cl(l * 0.55));
        return null;
      }
      case 'pompons': {
        for (const f of [0.06, 0.13, 0.2]) {
          const r = Math.hypot(dx, dy - bh * f);
          if (r <= 2.6) return r <= 1 ? [255, 255, 255] : R.k(cl(0.6 + l * 0.4));
          if (r <= 3.4) return R.preto(0.35);
        }
        return null;
      }
      default: return null;
    }
  },
  /* faixa diagonal (sash, alca) ou duas em X (cartucheira) no tronco */
  _diagonal(D, P, R) {
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    const dy = P.y - P.yn, cint = P.wy - P.yn;
    if (dy < 2 || dy > cint) return null;
    const ombro = P.bh * 0.09, W = Math.max(2.5, P.bh * 0.02);
    const linha = (s) => {
      /* do ombro (xc + s*ombro, yn) ao quadril oposto (xc - s*ombro, wy) */
      const x = P.xc + s * ombro - (2 * s * ombro) * (dy / cint);
      return Math.abs(P.x - x);
    };
    const ds = D.diag === 'x' ? [linha(1), linha(-1)] : [linha(P.lado || 1)];
    const d = Math.min.apply(null, ds);
    if (d > W) return null;
    if (d > W - 1) return R.preto(0.35);
    if (D.diag === 'x' && (Math.floor(dy) % 4) === 0) return R.ouro(cl(0.6 + P.l * 0.4)); /* balas */
    return (D.diag === 'x' ? R.couro : R.a)(cl(0.25 + P.l * 0.7));
  },
  /* barra na borda da peca */
  _barra(tipo, P, R, at) {
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    const l = P.l;
    switch (tipo) {
      case 'ouro': return R.ouro(cl(0.35 + l * 0.65));
      case 'pelo': return R.creme(cl(0.3 + l * 0.6 + ((P.h % 3) - 1) * 0.08));
      case 'arminho': return (P.h % 9 === 0) ? R.preto(0.2) : R.branco(cl(0.6 + l * 0.4));
      case 'neon': return R.a(cl(0.65 + l * 0.35));
      case 'brilho': return Skins._mixc(at(cl(l + 0.25)), [255, 255, 255], 0.25);
      case 'cipo': return R.x(cl(0.3 + l * 0.6));
      default: return null;
    }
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
    /* cinto (heroi) e barra bordada: no cos da calca quando a mascara divide
       a roupa; senao numa altura fixa do corpo (cintura media), so em pe:
       deitado (nocaute) a altura fixa virava um risco do peito ao pe */
    const cinto = sk._cintoCel ? !!sk._pxCinto : bh > bw * 0.9 ? null : false;
    if (sk._pxLiso) {
      if (cinto && !borda && (sk.tex === 'emblema' || sk.tex === 'bordado')) return ouro(cl(0.4 + l * 0.6));
      /* calca tatica (peca lisa da mascara): pano escuro da cor do traje,
         meio acinzentado, sem placa/estampa; o desenho (bolso, dobra) fica */
      const t = at(cl(l * 0.66 + 0.02)), g = t[0] * 0.3 + t[1] * 0.59 + t[2] * 0.11;
      return [t[0] * 0.55 + g * 0.45, t[1] * 0.55 + g * 0.45, t[2] * 0.55 + g * 0.45];
    }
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
      if (k > 0.86 && h % 17 === 0) return [255, 255, 245];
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
      /* poucas trilhas largas: a roupa continua lisa, sem grade miuda */
      const dark = at(cl(l * 0.62 + 0.04));
      if (borda) return dark;
      const gx = lx % 18 === 0, gy = ly % 18 === 0;
      const cel = ((Math.floor(lx / 18) * 31 + Math.floor(ly / 18) * 17) >>> 0) % 5;
      if (gx && gy && cel === 0) return c2(0.95);
      if ((gx && cel < 2) || (gy && cel === 4)) return c2(cl(0.5 + l * 0.4));
      return dark;
    }
    if (m === 'estrelas') {
      /* poucas estrelas grandes, so no pano claro: nada de pontinho espalhado */
      if (borda || baixo) return base;
      const S = 26, row = Math.floor(ly / S), col = Math.floor((lx + (row % 2) * 13) / S);
      if (((col * 17 + row * 31) >>> 0) % 3 !== 0) return base;
      const fx = ((lx + (row % 2) * 13) % S) - 13, fy = (ly % S) - 13;
      const ax = Math.abs(fx), ay = Math.abs(fy);
      if ((ax === 0 && ay <= 3) || (ay === 0 && ax <= 3)) return ax + ay === 0 ? [255, 252, 225] : ouro(cl(0.62 + l * 0.35));
      return base;
    }
    if (m === 'brasas') {
      /* carvao limpo com poucas brasas na barra e no peito, sem rachadura miuda */
      const dark = at(cl(l * 0.78 + 0.02));
      if (borda) return dark;
      if (ly % 23 === 4 && lx % 19 === 6 && l > 0.28) return [255, 156, 58];
      if (!baixo && v > 0.3 && v < 0.36 && Math.abs(u - 0.5) < 0.08) return c2(cl(0.55 + l * 0.35));
      return dark;
    }
    if (m === 'bordado') {
      /* barra de ouro bordada na borda da roupa e no cinto, losango no peito */
      if (!borda && borda2) return ouro(cl(0.35 + l * 0.65));
      if (cinto != null ? cinto : v > wv - 0.01 && v < wv + 0.025) return ouro(cl(0.3 + l * 0.7));
      const dx = Math.abs(u - 0.5) * bw, dy = Math.abs(v - 0.36) * bh;
      if (!baixo && dx + dy < 5) return dx + dy < 2.5 ? c2(cl(0.6 + l * 0.4)) : ouro(cl(0.4 + l * 0.6));
      return base;
    }
    if (m === 'emblema') {
      /* heroi: emblema no peito e cinto amarelo */
      if ((cinto != null ? cinto : v > wv - 0.03 && v < wv + 0.015) && !borda) return ouro(cl(0.4 + l * 0.6));
      const dx = Math.abs(u - 0.5) * bw, dy = (v - 0.34) * bh;
      if (!baixo && Math.abs(dy) < 8 && dx < 9 - Math.abs(dy) * 0.6) {
        if (dx > 7 - Math.abs(dy) * 0.6 || Math.abs(dy) > 6) return at(cl(l * 0.35));
        return c2(cl(0.55 + l * 0.45));
      }
      return base;
    }
    if (m === 'manchas') {
      /* poucas manchas grandes, sem chuvisco */
      if (borda) return base;
      const n = Math.sin(lx * 0.11) * Math.sin(ly * 0.1) + Math.sin((lx + ly) * 0.05) * 0.45;
      return n > 0.78 ? c2(cl(0.4 + l * 0.45)) : base;
    }
    if (m === 'gelo') {
      /* geada: borda clara e um brilho raro, sem grade de cristal */
      if (borda2 && !borda) return at(cl(l * 0.5 + 0.55));
      if (h % 67 === 0) return [235, 255, 255];
      return base;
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
  /* MITICAS: o que muda alem da roupa. cab = cabelo pintado no tema.
     Pele, rosto, olhos e barba ficam em todas, inclusive Espectro e Holograma. */
  MITICA_EXTRA: {
    galaxia: { cab: 'astral' }, chamas: { cab: 'fogo' }, espectro: { cab: 'fantasma' },
    holo: { cab: 'holo' }, farao: { cab: 'nemes' }, escamas: { cab: 'brasa' },
    mares: { cab: 'mar' }, pelagem: { cab: 'pelo' },
    magma: {}, pesadelo: { cab: 'sombra' },
  },
  BAYER4: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
  _h2(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  },
  /* ruido suave (value noise) e soma de 3 oitavas */
  _vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = Skins._h2(xi, yi), b = Skins._h2(xi + 1, yi), c = Skins._h2(xi, yi + 1), d = Skins._h2(xi + 1, yi + 1);
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  },
  _fbm(x, y) { return Skins._vn(x, y) * 0.55 + Skins._vn(x * 2.03 + 17, y * 2.03 + 9) * 0.3 + Skins._vn(x * 4.1 + 5, y * 4.1 + 31) * 0.15; },
  _mixc(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; },
  /* estrela numa grade G x G: 0 nada, 1 fraca, 2 centro forte, 3 braco da cruz */
  _estrela(x, y, G) {
    const gx = Math.floor(x / G), gy = Math.floor(y / G);
    const h = (Skins._h2(gx + 913, gy + 377) * 1e6) | 0;
    if (h % 3) return 0;
    const sx = gx * G + 1 + ((h >> 3) % (G - 2)), sy = gy * G + 1 + ((h >> 7) % (G - 2));
    const big = ((h >> 11) % 4) === 0;
    if (x === sx && y === sy) return big ? 2 : 1;
    if (big && Math.abs(x - sx) + Math.abs(y - sy) === 1) return 3;
    return 0;
  },
  /* escamas sobrepostas: centros em fileiras (meio passo de deslocamento),
     a fileira de cima cobre o topo da de baixo. Devolve d (0 centro, 1 borda)
     e dy (-1 topo, 1 baixo) da escama visivel */
  _escama(lx, ly, SW, SH, R) {
    const r0 = Math.floor(ly / SH) - 1;
    for (let r = r0; r <= r0 + 3; r++) {
      const off = (r & 1) ? SW / 2 : 0;
      const k = Math.round((lx - off) / SW);
      for (const kk of [k, k - 1, k + 1]) {
        const cxs = kk * SW + off, cys = r * SH;
        const dx = lx - cxs, dy = ly - cys, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) return { d: d / R, dy: dy / R };
      }
    }
    return { d: 1, dy: 1 };
  },
  /* tufos de pelo: mechas pontudas para baixo em fileiras com meio passo de
     deslocamento; cada mecha tem tamanho, posicao e inclinacao proprios (hash),
     para nao virar estampa repetida. A fileira de cima cobre a raiz da de baixo.
     Devolve v (0 raiz, 1 ponta), e (0 meio, 1 borda), s (-1..1 de lado a lado)
     e h (sorteio da mecha) */
  _tufo(lx, ly, SW, SH) {
    const r0 = Math.floor(ly / SH) - 3;
    for (let r = r0; r <= r0 + 3; r++) {
      const off = (r & 1) ? SW / 2 : 0;
      const k = Math.round((lx - off) / SW);
      for (const kk of [k, k - 1, k + 1]) {
        const h = Skins._h2(kk * 7 + 101, r * 13 + 57), g = Skins._h2(kk * 11 + 3, r * 5 + 211);
        const L = SH * (1.7 + h * 0.9);
        const cxs = kk * SW + off + (g - 0.5) * SW * 0.45, cys = r * SH + (h - 0.5) * SH * 0.5;
        const dy = ly - cys;
        if (dy < 0 || dy >= L) continue;
        const q = dy / L;
        const w = SW * (0.56 + g * 0.22) * Math.pow(1 - q, 0.85) + 0.5;
        const dx = lx - cxs - (h - 0.5) * SW * 0.55 * q;
        if (Math.abs(dx) < w) return { v: q, e: Math.abs(dx) / w, s: dx / w, h };
      }
    }
    return { v: 0, e: 1, s: 0, h: 0 };
  },
  /* some em pontilhado (Bayer 4x4) da cintura para baixo: v = altura no corpo */
  _dissolve(px, i, x, y, v) {
    const f = 1 - Math.max(0, (v - 0.55) * 1.8);
    const th = (Skins.BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    px[i + 3] = Math.round(px[i + 3] * (f > th ? 0.9 : 0.14));
  },
  /* holograma: borda esquerda puxa para o magenta e a direita para o ciano */
  _bordaRGB(c, px, i) {
    if (px[i - 4 + 3] < 8) return Skins._mixc(c, [255, 60, 200], 0.55);
    if (px[i + 4 + 3] < 8) return Skins._mixc(c, [60, 255, 255], 0.55);
    return c;
  },
  _linho(l) {
    const k = Math.max(0, Math.min(1, l * 0.9 + 0.22));
    return Skins._mixc([92, 76, 52], [250, 242, 222], k);
  },
  _cabeloPx(sk, modo, px, i, x, y, cx, cy, x0, y0, bw, bh) {
    const at = sk._rampAt;
    const L = Skins._lab(px[i], px[i + 1], px[i + 2])[0];
    const t = Math.max(0, Math.min(1, (L - 6) / 52));
    const h = (((x + cx) * 73856093) ^ ((y + cy) * 19349663)) >>> 0;
    let c;
    if (modo === 'fogo') { c = at(Math.min(1, 0.34 + t * 0.56 + (h % 4) * 0.025)); if (h % 31 === 0) c = [255, 248, 206]; }
    else if (modo === 'astral') { c = at(0.08 + t * 0.42); if (h % 19 === 0) c = [255, 255, 255]; }
    else if (modo === 'fantasma') c = Skins._mixc(at(0.66 + t * 0.34), [238, 242, 255], 0.3);
    else if (modo === 'holo') { c = at(0.45 + t * 0.5); if ((y + cy) % 3 === 0) c = [c[0] * 0.5, c[1] * 0.55, c[2] * 0.62]; px[i + 3] = Math.round(px[i + 3] * 0.84); }
    else if (modo === 'nemes') c = (Math.floor((y - y0) / 3) % 2) ? sk._ramp2At(0.22 + t * 0.5) : at(0.46 + t * 0.5);
    else if (modo === 'brasa') c = Skins._mixc(at(0.16 + t * 0.5), [255, 120, 40], 0.12);
    else if (modo === 'mar') { c = at(0.3 + t * 0.6); if (h % 23 === 0) c = Skins._mixc(c, [230, 255, 255], 0.6); }
    else if (modo === 'pelo') { const k = 72 + t * 132; c = [k * 0.95, k * 0.97, k * 1.05]; }
    else if (modo === 'sombra') {
      /* pesadelo: cabelo de sombra, mechas claras acendem na cor do medo */
      c = at(0.06 + t * 0.4);
      if (t > 0.55 && sk._fx1) c = Skins._mixc(c, sk._fx1, Math.min(0.75, (t - 0.55) * 1.6));
    }
    else return;
    px[i] = Math.min(255, c[0]); px[i + 1] = Math.min(255, c[1]); px[i + 2] = Math.min(255, c[2]);
  },
  _corpoPx(sk, modo, px, i, x, y, cx, cy, x0, y0, bw, bh) {
    const at = sk._rampAt;
    const L = Skins._lab(px[i], px[i + 1], px[i + 2])[0];
    const t = Math.max(0, Math.min(1, L / 100));
    let c;
    if (modo === 'holo') {
      c = L < 14 ? at(0.2) : at(Math.min(1, 0.36 + t * 0.64));
      if ((y + cy) % 3 === 0) c = [c[0] * 0.5, c[1] * 0.55, c[2] * 0.62];
      c = Skins._bordaRGB(c, px, i);
      px[i + 3] = Math.round(px[i + 3] * 0.82);
    } else if (modo === 'fantasma') {
      c = L < 14 ? at(0.16) : Skins._mixc(at(0.6 + t * 0.4), [236, 240, 255], 0.35);
      Skins._dissolve(px, i, x, y, (y - y0) / bh);
    } else if (modo === 'palida') {
      /* pesadelo: so a pele fica palida, cinza-lilas, com a luz do desenho;
         contorno, olhos, boca e acessorios continuam como estao */
      if (L < 18 || !Skins._isSkinPx(px[i], px[i + 1], px[i + 2])) return;
      const k = Math.max(0, Math.min(1, (L - 18) / 70));
      c = [70 + k * 150, 62 + k * 146, 92 + k * 152];
    } else return;
    px[i] = Math.min(255, c[0]); px[i + 1] = Math.min(255, c[1]); px[i + 2] = Math.min(255, c[2]);
  },
  _tex(sk, c, l, x, y, cx, cy, x0, y0, bw, bh, ramp2At, px, i) {
    const u = (x - x0) / bw, v = (y - y0) / bh;
    const hash = (((x + cx) * 73856093) ^ ((y + cy) * 19349663)) >>> 0;
    const at = sk._rampAt;
    if (sk.tex === 'galaxia') {
      /* espaco profundo preso ao quadro: a roupa vira uma janela para o ceu.
         Nebulosa em duas cores (ruido suave) e estrelas de 1 px, algumas em cruz */
      const gx = x - 160, gy = y - 246;
      const n = Skins._fbm(gx * 0.03 + 3.1, gy * 0.03 + 7.7);
      const neb = Math.max(0, n - 0.36) / 0.64;
      let out = at(Math.max(0, Math.min(1, l * 0.4 + neb * neb * 0.8 + 0.02)));
      const n2 = Skins._fbm(gx * 0.05 + 21, gy * 0.05 + 4);
      if (sk._fx2 && n2 > 0.58) out = Skins._mixc(out, sk._fx2, Math.min(0.6, (n2 - 0.58) * 2.4));
      if (l < 0.1) return at(l * 0.5);
      const st = Skins._estrela(x, y, 7);
      if (st === 2) return [255, 255, 255];
      if (st === 3) return Skins._mixc(out, [255, 255, 255], 0.6);
      if (st === 1) return Skins._mixc(out, [215, 205, 255], 0.75);
      return out;
    }
    if (sk.tex === 'chamas') {
      /* fogo em faixas de pixel art: brasa escura no peito, laranja no meio e
         amarelo quase branco na barra. Cada divisa sobe em linguas pontudas
         (picos estreitos), com uma linha escura de contorno, como decalque */
      if (l < 0.14) return at(l * 0.6);
      const lx = x - x0;
      const pico = (z) => { const c = 0.5 + 0.5 * Math.cos(z); return c * c * c * c; };
      const T = (v - 0.14) / 0.8;
      let band = 0;
      const lim = [0.22, 0.46, 0.7];
      for (let k = 0; k < 3; k++) {
        const fq = [0.34, 0.27, 0.41][k], ph = [0.3, 2.1, 4.4][k];
        const sobe = 0.2 * pico(lx * fq + ph) + 0.09 * pico(lx * fq * 2.3 + ph * 1.7);
        if (T + sobe > lim[k]) band = k + 1;
        else break;
      }
      let out = at(Math.max(0, Math.min(1, [0.17, 0.38, 0.62, 0.86][band] + (l - 0.5) * 0.55)));
      /* contorno escuro na borda de cima de cada lingua */
      if (band > 0) {
        const k = band - 1, fq = [0.34, 0.27, 0.41][k], ph = [0.3, 2.1, 4.4][k];
        const fr = T + 0.2 * pico(lx * fq + ph) + 0.09 * pico(lx * fq * 2.3 + ph * 1.7) - lim[k];
        if (fr < 0.018) out = at(Math.max(0, [0.17, 0.38, 0.62, 0.86][k] - 0.08));
      }
      if (band >= 2 && hash % 53 === 0) return [255, 250, 214];
      return out;
    }
    if (sk.tex === 'espectro') {
      /* fantasma: tecido indigo com fios de nevoa clara subindo, e o corpo
         some em pontilhado (pixel art) da cintura para baixo */
      const lx = x - x0, ly = y - y0;
      const w = Skins._fbm(lx * 0.1 + 5, ly * 0.022 + lx * 0.004);
      const fio = w > 0.56 ? (w - 0.56) * 1.9 : 0;
      const out = at(Math.max(0, Math.min(1, l * 0.5 + 0.1 + fio)));
      Skins._dissolve(px, i, x, y, v);
      return out;
    }
    if (sk.tex === 'holo') {
      /* holograma: luz ciano translucida, linhas de varredura, grade fina e a
         segunda peca na outra cor; borda com separacao de cor (RGB) */
      px[i + 3] = Math.round(px[i + 3] * 0.84);
      let out = at(Math.min(1, l * 0.68 + 0.3));
      if ((sk._pxPeca || 1) > 1 && sk._fx2) out = Skins._mixc(out, sk._fx2, 0.5);
      const yy = y + cy;
      if (yy % 3 === 0) out = [out[0] * 0.45, out[1] * 0.5, out[2] * 0.6];
      else if (x % 8 === 0 || y % 8 === 0) out = Skins._mixc(out, [255, 255, 255], 0.22);
      return Skins._bordaRGB(out, px, i);
    }
    if (sk.tex === 'farao') {
      /* farao: gola larga (usekh) de ouro, lapis-lazuli e turquesa em volta do
         pescoco, tunica de linho com pregas; embaixo saiote de linho com cinto
         e avental de ouro listrado de azul */
      const gold = (k) => at(Math.max(0, Math.min(1, k)));
      const lap = (k) => ramp2At(Math.max(0, Math.min(1, k)));
      const xc = sk._xc != null ? sk._xc : x0 + bw / 2;
      if (l < 0.1) return at(l * 0.6);
      if (!sk._pxBaixo) {
        const yc = (sk._yn != null ? sk._yn : y0 + bh * 0.18) - 6;
        const r = Math.hypot((x - xc) * 0.85, (y - yc) * 1.05);
        if (y >= yc + 2 && r < 44) {
          const fx = Math.floor(Math.max(0, r - 8) / 4.5);
          const tipo = [0, 1, 0, 2, 0, 3, 1, 0][Math.min(7, fx)];
          if (tipo === 0) return gold(l * 0.5 + 0.45);
          if (tipo === 1) return lap(l * 0.5 + 0.32);
          if (tipo === 2) return Skins._mixc(lap(l * 0.5 + 0.38), [40, 210, 196], 0.62);
          return (((x + y) & 1) === 0) ? gold(0.92) : lap(l * 0.45 + 0.22);
        }
        const lin = Skins._linho(l);
        return ((Math.round(x - xc) % 5 + 5) % 5 === 0) ? Skins._mixc(lin, [120, 100, 70], 0.14) : lin;
      }
      const s2 = sk._pxPeca;
      const W4 = (sk._W || 320);
      /* cinto: as 4 primeiras linhas da peca de baixo */
      /* cinto: ate 5 linhas abaixo de onde comeca a roupa de cima */
      let cinto = false;
      if (sk._m) for (let k = 1; k <= 5; k++) { const q = sk._m[(i >> 2) - k * W4]; if (q >= 16 && (q >> 4) !== s2) { cinto = true; break; } }
      if (cinto) return (Math.abs(x - xc) % 6 < 3) ? gold(l * 0.5 + 0.48) : lap(l * 0.5 + 0.3);
      if (Math.abs(x - xc) < 6) return (Math.floor((y - y0) / 3) % 2) ? gold(l * 0.5 + 0.45) : lap(l * 0.5 + 0.3);
      const lin = Skins._linho(l);
      return ((Math.round(x - xc) % 3 + 3) % 3 === 0) ? Skins._mixc(lin, [120, 100, 70], 0.16) : lin;
    }
    if (sk.tex === 'escamas') {
      /* dragao: escamas sobrepostas (cada fileira cobre o topo da de baixo,
         sobra a meia-lua), com a borda acesa de brasa e placas na barriga */
      if (l < 0.14) return at(l * 0.7);
      const xc = sk._xc != null ? sk._xc : x0 + bw / 2;
      if (!sk._pxBaixo && sk._yn != null && Math.abs(x - xc) < 8 && y > sk._yn + 8 && y < sk._yn + bh * 0.34) {
        const pl = (y - sk._yn) % 6;
        return pl === 0 ? at(Math.max(0, l * 0.92 - 0.2)) : Skins._mixc(at(Math.min(1, l * 0.92 + 0.12)), sk._fx2 || [255, 196, 90], 0.22);
      }
      const e = Skins._escama(x - x0, y - y0, 16, 9, 9.2);
      /* a escama entra como relevo sobre a luz do desenho: placas de armadura,
         dobras e musculos continuam aparecendo por baixo */
      let out = at(Math.max(0, Math.min(1, l * 0.92 + ((1 - e.d) - 0.5) * 0.3 - e.dy * 0.1)));
      if (e.d > 0.86) out = at(Math.max(0, l * 0.92 - 0.2));
      else if (e.d > 0.7 && e.dy > 0) out = Skins._mixc(out, sk._fx2 || [255, 190, 80], 0.42);
      else if (e.d < 0.3 && e.dy < 0.2) out = Skins._mixc(out, [255, 236, 196], 0.25);
      return out;
    }
    if (sk.tex === 'mares') {
      /* sereia: em cima agua com a rede de luz da caustica (presa ao quadro,
         como janela para o mar); embaixo cauda de escamas pequenas furta-cor */
      if (l < 0.1) return at(l * 0.6);
      if (sk._pxBaixo) {
        const e = Skins._escama(x - x0, y - y0, 12, 7, 7);
        const iri = 0.5 + 0.5 * Math.sin((x - x0 + y - y0) * 0.11);
        let out = Skins._mixc(at(Math.min(1, l * 0.58 + (1 - e.d) * 0.22 + 0.04)), sk._fx2 || [255, 110, 200], iri * 0.38);
        if (e.d > 0.84) out = at(Math.max(0, l * 0.34));
        else if (e.d < 0.32 && e.dy < 0.1) out = Skins._mixc(out, [230, 255, 250], 0.45);
        return out;
      }
      const gx = x - 160, gy = y - 246;
      const n = Skins._fbm(gx * 0.05 + 7, gy * 0.05 + 3);
      const crista = 1 - Math.abs(n * 2 - 1);
      let out = at(Math.max(0, Math.min(1, l * 0.56 + 0.14 + (n - 0.5) * 0.3)));
      if (crista > 0.9) out = Skins._mixc(out, [214, 255, 246], Math.min(0.75, (crista - 0.9) * 7));
      if (hash % 47 === 0) out = [214, 255, 255];
      return out;
    }
    if (sk.tex === 'magma') {
      /* rocha escura com veios de magma: a luz do desenho continua (placas,
         dobras, costuras) e as linhas escuras da roupa viram rachaduras
         acesas, como se o corpo estivesse rachando por dentro */
      const hot = sk._fx1 || [255, 106, 26], hot2 = sk._fx2 || [255, 208, 112];
      const gx = x - x0, gy = y - y0;
      if (sk._pxTipo >= 2) {
        const n = Skins._fbm(gx * 0.09 + 7, gy * 0.09 + 19);
        const k = 0.35 + n * 0.8;
        return k > 0.78 ? Skins._mixc(hot, hot2, Math.min(1, (k - 0.78) * 3)) : Skins._mixc([hot[0] * 0.5, hot[1] * 0.22, hot[2] * 0.12], hot, k / 0.78);
      }
      if (l < 0.1) return at(l * 0.6);
      let out = at(Math.max(0, Math.min(1, l * 0.74)));
      const n = Skins._fbm(gx * 0.055 + 13, gy * 0.055 + 5);
      const cr = 1 - Math.abs(n * 2 - 1);
      if (cr > 0.962) out = Skins._mixc(hot, hot2, Math.min(1, (cr - 0.962) / 0.03));
      else if (cr > 0.9) out = Skins._mixc(out, [hot[0] * 0.6, hot[1] * 0.28, hot[2] * 0.14], (cr - 0.9) / 0.062 * 0.55);
      return out;
    }
    if (sk.tex === 'pesadelo') {
      /* o monstro debaixo da cama: a roupa vira escuridao com olhos acesos
         olhando de dentro dela (pares de pontos, alguns semicerrados) */
      const gx = x - x0, gy = y - y0, G = 13, H2 = 11;
      const cgx = Math.floor(gx / G), cgy = Math.floor(gy / H2);
      const h = Skins._h2(cgx * 31 + 7, cgy * 17 + 3);
      let out = at(Math.max(0, Math.min(1, l * 0.62)));
      if (h < 0.3 && l > 0.08) {
        const ex = cgx * G + 3 + ((h * 997) | 0) % (G - 8), ey = cgy * H2 + 3 + ((h * 7919) | 0) % (H2 - 5);
        const dy = gy - ey, dx = gx - ex;
        const fechado = h < 0.08;
        const olho = (dx === 0 || dx === 1 || dx === 4 || dx === 5) && (fechado ? dy === 0 : (dy === 0 || (dy === 1 && (dx === 0 || dx === 4))));
        if (olho) return Skins._mixc(sk._fx1 || [255, 58, 208], [255, 236, 250], fechado ? 0.05 : (dy === 0 && (dx === 1 || dx === 5) ? 0.55 : 0.1));
        if (!fechado && dy >= -1 && dy <= 2 && dx >= -1 && dx <= 6) out = Skins._mixc(out, sk._fx1 || [255, 58, 208], 0.22);
      }
      return out;
    }
    if (sk.tex === 'pelagem') {
      /* lobisomem: pelo em mechas pontudas que se sobrepoem como telhas (a de
         cima cobre a raiz da de baixo), com 2 ou 3 sulcos que convergem para a
         ponta; raiz e borda escuras, ponta prateada de luar */
      if (l < 0.12) return at(l * 0.8);
      const f = Skins._tufo(x - x0, y - y0, 10, 7);
      /* fios dentro da mecha: cada fio com o seu tom, sulco escuro entre eles */
      const fs = f.s * 2.2 + f.h * 5, fi = Math.floor(fs), fr = fs - fi;
      const sulco = f.v > 0.1 && Math.abs(fr - 0.5) < 0.14;
      const tom = Skins._h2(fi + 77, (f.h * 9973) | 0) - 0.5;
      let out = at(Math.max(0, Math.min(1, l * 0.9 + (f.v - 0.45) * 0.3 + tom * 0.12 - (sulco ? 0.11 : 0))));
      if (f.e > 0.86) out = at(Math.max(0, l * 0.9 - 0.22));
      else if (f.v > 0.76 && f.e < 0.42 && l > 0.25 && !sulco) out = Skins._mixc(out, [206, 214, 230], 0.32);
      return out;
    }
    if (Skins.MATERIAIS.includes(sk.tex)) return Skins._material(sk, l, x, y, x0, y0, bw, bh, ramp2At, px, i);
    if (sk.tex === 'verao' || sk.tex === 'praia') {
      /* PRAIA: a roupa do proprio sprite, em 2-3 tons de verao. Flor grande e
         rara, so na camisa. Sem bolinha, sem brilho chapado na bota. */
      const W4 = (sk._W || 320) * 4;
      const borda = px[i - 4 + 3] < 8 || px[i + 4 + 3] < 8 || px[i - W4 + 3] < 8 || px[i + W4 + 3] < 8;
      const lendario = sk.tex === 'verao';
      const rim = lendario && (px[i - W4 + 3] < 8 || px[i - 8 + 3] < 8);
      const mix = (c1, c2, k) => [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
      const baixo = sk._pxBaixo != null ? sk._pxBaixo : v >= (sk._wv || 0.56);
      /* bota/sapato: o pe do corpo fica escuro e liso, sem cor de bermuda */
      if (v > 0.9) {
        const k = 0.35 + l * 0.45;
        return [28 * k + 18, 36 * k + 16, 48 * k + 18];
      }
      if (!sk._bAt) {
        const br = (sk.bermuda || sk.ramp2 || sk.ramp).map(Skins._hex);
        sk._bAt = (t) => {
          const q = Math.max(0, Math.min(1, t)) * (br.length - 1);
          const k = Math.min(br.length - 2, Math.floor(q)), f = q - k;
          return [0, 1, 2].map((j) => br[k][j] + (br[k + 1][j] - br[k][j]) * f);
        };
      }
      let out;
      if (baixo) {
        if ((sk._pxCos != null ? sk._pxCos : v < (sk._wv || 0.56) + 0.02) && !borda) out = [232, 224, 206].map((j) => j * (0.62 + l * 0.38));
        else out = sk._bAt(l * 0.88 + 0.08);
      } else if (sk._banho === 'm') {
        /* ficticio adulto: o tronco segue a pele do lutador, com a sombra do desenho */
        const pele = sk._pele || [214, 164, 118];
        const k = 0.52 + l * 0.62;
        out = [Math.min(255, pele[0] * k), Math.min(255, pele[1] * k), Math.min(255, pele[2] * k)];
      } else if (sk._banho === 'f') {
        /* ficticia adulta: top esportivo liso, cor de tecido, nunca tom de pele */
        out = at(Math.min(1, l * 0.7 + 0.28));
      } else {
        out = at(l * 0.84 + 0.12);
        /* poucas flores grandes, so na camisa de quem usa camisa */
        if (!borda && l > 0.28) {
          const S = 34;
          const lx = x - x0, ly = y - y0;
          const row = Math.floor(ly / S), col = Math.floor((lx + (row % 2) * 16) / S);
          if (((row * 3 + col * 5) & 3) === 0) {
            const fx = ((lx + (row % 2) * 16) % S) - 16, fy = (ly % S) - 16;
            const rr = Math.sqrt(fx * fx + fy * fy);
            const ang = Math.atan2(fy, fx);
            const petala = 4.2 + 1.6 * Math.cos(5 * ang);
            const sh = 0.62 + l * 0.42;
            if (rr < 1.4) out = [255 * sh, 210 * sh, 80 * sh];
            else if (rr < petala) {
              const fl = lendario ? [255, 246, 232] : ramp2At(0.45 + l * 0.45);
              out = fl.map((j) => j * sh);
            }
          }
        }
      }
      if (rim) out = mix(out, [255, 214, 140], 0.28);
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
  /* rampa das miticas exclusivas: cada tema tem a forma de rampa da sua mitica
     global (o fogo sobe para o amarelo, a galaxia fica no escuro, o espectro
     clareia...), so o tom muda. Sem isso a ponta clara da rampa comum virava
     rosa-salmao no fogo vermelho e cinza no faraó. */
  const rampaMitica = (tex, h) => {
    const q = (a) => a.map(([dh, s, l]) => hex(h + dh, s, l));
    const hw = h > 180 ? h - 360 : h;
    if (tex === 'chamas') return (h > 70 && h < 300)
      ? q([[0, 0.9, 0.1], [0, 0.95, 0.32], [-10, 1, 0.56], [-30, 0.9, 0.88]])
      : q([[0, 0.9, 0.12], [4, 0.95, 0.34], [Math.min(20, 52 - hw), 1, 0.5], [Math.min(36, 58 - hw), 1, 0.82]]);
    if (tex === 'galaxia') return q([[0, 0.75, 0.06], [2, 0.7, 0.19], [4, 0.6, 0.41], [10, 1, 0.83]]);
    if (tex === 'mares') return q([[0, 0.8, 0.09], [0, 0.78, 0.23], [0, 0.75, 0.4], [-8, 1, 0.9]]);
    if (tex === 'farao') return q([[0, 0.75, 0.09], [0, 0.86, 0.29], [0, 0.79, 0.49], [8, 1, 0.81]]);
    if (tex === 'escamas') return q([[-25, 0.45, 0.06], [-15, 0.57, 0.18], [0, 0.62, 0.41], [30, 0.73, 0.64]]);
    if (tex === 'pelagem') return q([[0, 0.2, 0.075], [0, 0.16, 0.22], [0, 0.14, 0.42], [0, 0.18, 0.72]]);
    if (tex === 'holo') return q([[40, 0.56, 0.07], [38, 0.6, 0.235], [0, 0.75, 0.5], [0, 1, 0.92]]);
    if (tex === 'espectro') return q([[0, 0.54, 0.1], [4, 0.5, 0.31], [9, 0.52, 0.63], [0, 1, 0.95]]);
    if (tex === 'magma') return q([[0, 0.18, 0.06], [0, 0.14, 0.16], [0, 0.12, 0.3], [0, 0.12, 0.55]]);
    if (tex === 'pesadelo') return q([[0, 0.5, 0.04], [0, 0.45, 0.1], [0, 0.4, 0.2], [0, 0.35, 0.36]]);
    return rampa(h);
  };
  /* pedra do colar do faraó exclusivo (a mitica global usa lapis-lazuli) */
  const PEDRA = { 'dev-senior': 168, maximilian: 352 };
  /* cores de efeito proprias quando o tom puro nao combina (lobo prateado: luar, nao azul royal) */
  const FX_LENDA = {
    lobao: ['#8fb0ec', '#e8eeff'],
    urbano: ['#ff6a1a', '#ffd070'], kernor: ['#ff3a1a', '#ffb050'],
    grika: ['#ff3ad0', '#8a3aff'],
  };
  const rampaPedra = (p) => [[0.8, 0.09], [0.85, 0.24], [0.9, 0.45], [0.9, 0.78]].map(([s, l]) => hex(p, s, l));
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
    ['iales', 'Trono das IAs', 272, 'coroa-estelar', 'Enxame Soberano', 205, 'antena-holo', 'galaxia'],
    ['felipinho', 'Maré React', 196, 'aureola', 'Rei das Águas', 188, 'coroa', 'mares'],
    ['stack', 'Visitante da Lata', 92, 'capacete-astronauta', 'Imperador 1155', 286, 'visor', ''],
    ['gitmaster', 'Sombra do Commit', 248, 'mascara-ninja', 'Ninja sem Rastro', 258, 'kabuto', ''],
    ['bughunter', 'Caçadora Noturna', 330, 'chapeu-detetive', 'Lupa Carmesim', 348, 'monoculo', ''],
    ['frontend', 'Paleta Viva', 300, 'oculos-neon', 'Musa do Pixel', 312, 'coroa', ''],
    ['backend', 'Servidor Negro', 210, 'elmo', 'Colosso de Aço', 28, 'visor', ''],
    ['devops', 'Mestre do Cano', 36, 'chapeu-detetive', 'Engenheiro a Vapor', 28, 'cartola', ''],
    ['qa', 'Fiscal Dourado', 48, 'monoculo', 'Selo Vermelho', 4, 'chapeu-detetive', ''],
    ['scrum', 'Facilitador Lunar', 220, 'aureola', 'Sprint Eterna', 318, 'coroa', ''],
    ['fullstack', 'Arco de Stacks', 128, 'visor', 'Quem Veste Tudo', 150, 'cartola', ''],
    ['kotlin', 'Lambda de Gelo', 176, 'chapeu-mago', 'Dev da Neve', 184, 'elmo', ''],
    ['hacker', 'Fantasma Root', 268, 'capuz-espectral', 'Rei do Terminal', 290, 'visor', ''],
    ['java', 'Café Eterno', 198, 'cartola', 'Mestre da JVM', 32, 'monoculo', ''],
    ['merc', 'Contrato Negro', 340, 'elmo', 'Mercenário Cromado', 180, 'visor', ''],
    ['bhm', 'Raio Violeta', 262, 'aureola', 'Noir Elétrico', 250, 'oculos', ''],
    ['gemini', 'Duas Frequências', 168, 'antena-holo', 'Gêmea Eclipse', 300, 'mascara-heroi', ''],
    ['meta', 'Rede Dourada', 44, 'coroa', 'Conectora Estelar', 200, 'antena-holo', ''],
    ['mis', 'Brasa Mistral', 18, 'coroa-chamas', 'Nerd em Chamas', 40, 'chapeu-mago', 'chamas'],
    ['dev-senior', 'Último Plantão', 30, 'chapeu-detetive', 'Mentor de Ouro', 168, 'coroa', 'galaxia'],
    ['dolynho', 'Amiguinho Foguete', 14, 'gorro-natal', 'Festa Explosiva', 55, 'coroa-chamas', ''],
    ['urbano', 'Rei do Concreto', 22, 'elmo', 'Rachador', 30, 'chifres', 'magma'],
    ['xeon', 'Coroa de Plasma', 320, 'coroa', 'Rainha Térmica', 215, 'coroa-chamas', 'chamas'],
    ['qwen', 'Constelação', 270, 'coroa-estelar', 'Deusa Astra', 286, 'aureola', 'galaxia'],
    ['thl', 'Sentinela', 140, 'elmo', 'Vigia do Lockdown', 210, 'capacete-astronauta', ''],
    ['lobao', 'Lobo da Lua', 26, 'presas', 'Alfa da Matilha', 220, 'chifres', 'pelagem'],
    ['winx-exe', 'Fada do Sistema', 292, 'aureola', 'Guardiã do Desktop', 300, 'antena-holo', 'holo'],
    ['dandara-query', 'Oráculo SQL', 160, 'chapeu-mago', 'Guardiã dos Dados', 205, 'monoculo', ''],
    ['nina-vector', 'Lança Estelar', 214, 'elmo', 'Pilota do Kestrel', 24, 'capacete-astronauta', ''],
    ['hana', 'Jardim Vivo', 118, 'coroa', 'Druida de Código', 136, 'chapeu-mago', ''],
    ['cyber-psicopata', 'SLA Carmesim', 354, 'visor', 'Enforcement', 0, 'mascara-ninja', ''],
    ['grika', 'Debaixo da Cama', 312, 'capuz-espectral', 'Sonhadora Sombria', 290, 'chapeu-mago', 'pesadelo'],
    ['guarda-digital', 'Muralha', 208, 'elmo', 'Sentinela do Perímetro', 52, 'visor', ''],
    ['engenheira-prompt', 'Arquiteta', 306, 'monoculo', 'Prompt Supremo', 276, 'chapeu-mago', ''],
    ['lia', 'Motoboy da Noite', 64, 'bone', 'Entregadora', 80, 'chapeu-cauboi', ''],
    ['nexo', 'Voz da Antena', 100, 'antena-holo', 'Rádio do Morro', 52, 'bone', ''],
    ['maximilian', 'Relógio de Ouro', 42, 'coroa', 'Mago da Hora', 292, 'chapeu-mago', 'holo'],
    ['t', 'Sem Máscara', 200, 'mascara-heroi', 'Guardião das 3:34', 130, 'capuz-espectral', 'holo'],
    ['hora-morta', 'Relógio Partido', 332, 'coroa-estelar', 'Minuto Eterno', 165, 'nemes', 'espectro'],
    ['jess', 'Bug Crítico', 328, 'oculos', 'Reabertura', 310, 'chapeu-detetive', ''],
    ['dante', 'Cinzas do 2:17', 20, 'elmo', 'Fênix do Incêndio', 24, 'coroa-chamas', 'chamas'],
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
    ['kernor', 'Olho do Núcleo', 356, 'aureola', 'Colosso', 265, 'chifres', 'magma'],
    ['kira', 'Martelo Azul', 216, 'elmo', 'Muralha', 6, 'elmo-viking', ''],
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
    const ROSTO = { visor: 'faixa', oculos: 'faixa', 'oculos-neon': 'faixa', 'mascara-ninja': 'faixa', 'mascara-heroi': 'faixa', monoculo: 'faixa', presas: 'chifres', 'capacete-astronauta': 'elmo', nemes: 'coroa', 'capuz-espectral': 'faixa', 'capuz-nevoa': 'faixa' };
    SKINS.push({
      id: idR, name: n1, rar: 'rara', traje: true, only, acc: [ROSTO[a1] || a1], tex: MAT[a1] || 'bordado', ramp: rampa(h1), fx: [livre(h1, 0.78, 0.52)],
      price: precoFaixa('rara', h1, false),
    });
    const fx2 = FX_LENDA[fid] || [livre(h2, 0.8, 0.48), livre(h2 + 42, 0.7, 0.62)];
    if (tex) {
      const accL = tex === 'chamas' ? ['asas-fenix'] : tex === 'escamas' ? ['asas-dragao', 'chifres-dragao', 'cauda-dragao'] : tex === 'mares' ? ['cauda-sereia'] : tex === 'pelagem' ? ['orelhas-lobo'] : tex === 'galaxia' ? ['coroa-estelar'] : tex === 'farao' ? ['coroa'] : tex === 'holo' ? ['antena-holo'] : [];
      SKINS.push({
        id: idL, name: n2, rar: 'mitica', traje: true, tex, only, acc: accL, ramp: rampaMitica(tex, h2), fx: fx2,
        ...(tex === 'farao' ? { ramp2: rampaPedra(PEDRA[fid] != null ? PEDRA[fid] : 222) } : {}),
        price: precoFaixa('mitica', h2, true),
        falas: {
          intro: [n2 + ' não é figurino. É o round.', 'Entra quem aguenta ' + n1.toLowerCase() + '.'],
          win: [n2 + ' fica com a história.', 'Volta quando o visual não for o bastante.'],
        },
      });
    } else {
      SKINS.push({
        id: idL, name: n2, rar: 'ultra-rara', traje: true, acc: [ROSTO[a2] || a2], tex: MAT[a2] || 'bordado', only, ramp: rampa(h2), fx: fx2,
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
    [6, 48, '#16324f'], [174, 6, '#1b3a5c'], [200, 42, '#1a3f5c'], [46, 174, '#24556e'],
    [160, 8, '#1e4f6e'], [210, 46, '#16324f', 0.18], [4, 200, '#1b3a5c'], [186, 42, '#24556e'],
    [32, 174, '#1a3f5c'], [168, 6, '#16324f'], [12, 160, '#1e4f6e'], [196, 48, '#1b3a5c'],
  ];
  const rampaCamisa = (h, sat) => {
    const s = sat != null ? sat : 0.62;
    return [0.34, 0.5, 0.66, 0.82].map((l) => hex(h, s, l));
  };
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
      folha: 'praia',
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
      folha: 'verao',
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
