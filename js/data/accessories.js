/* ============================================================
   ACESSÓRIOS UNIVERSAIS — aparecem em TODOS os lutadores na luta,
   encaixados na CABEÇA medida de cada sprite (SpriteGen.headBox).
   Ligados/desligados na tela ACESSÓRIOS do menu e persistidos em
   Profile.setting('acc'). Um por LUGAR (slot): ligar o boné tira
   o gorro, mas óculos/faixa/fone convivem com um chapéu.

   fit (tipo de encaixe):
     'top'      chapéu sentado na cabeça: base em  topo + seat * altura
     'eyes'     centro na altura dos olhos:        topo + at * altura
     'forehead' centro na testa:                   topo + at * altura
     'ears'     base das conchas:                  topo + at * altura
   w = largura da cabeça * wMul; xOff = deslocamento pra frente (fração
   da largura da cabeça) — o desenho espelha quando o lutador vira.
   Arte: assets/acc/*.png (tools/build_acessorios.py gera os novos).
   ============================================================ */
const ACC_LIST = [
  {
    id: 'gorro-natal', icon: '🎅', name: 'Gorro de Natal', slot: 'cabeca', fit: 'top', wMul: 1.3, seat: 0.42, xOff: 0,
    desc: 'Opcional. Só aparece se você ligar aqui — nunca entra sozinho.',
    src: 'assets/acc/gorro-natal.png',
  },
  {
    id: 'bone', icon: '🧢', name: 'Boné', slot: 'cabeca', fit: 'top', wMul: 1.32, seat: 0.36, xOff: 0.16,
    desc: 'Boné vermelho com a aba pra frente. Estilo de quadra.',
    src: 'assets/acc/bone.png',
  },
  {
    id: 'coroa', icon: '👑', name: 'Coroa', slot: 'cabeca', fit: 'top', wMul: 0.92, seat: 0.16, xOff: 0,
    desc: 'Coroa de ouro com gemas. Pra quem é o rei do X1.',
    src: 'assets/acc/coroa.png',
  },
  {
    id: 'oculos', icon: '🕶️', name: 'Óculos Escuros', slot: 'olhos', fit: 'eyes', wMul: 0.95, at: 0.47, xOff: 0.08,
    desc: 'Lente preta com reflexo. Ninguém vê pra onde você olha.',
    src: 'assets/acc/oculos.png',
  },
  {
    id: 'faixa', icon: '🥷', name: 'Faixa Ninja', slot: 'testa', fit: 'forehead', wMul: 1.3, at: 0.26, xOff: -0.16,
    desc: 'Faixa vermelha na testa com as pontas voando pra trás.',
    src: 'assets/acc/faixa.png',
  },
  {
    id: 'fone', icon: '🎧', name: 'Fone Gamer', slot: 'orelhas', fit: 'ears', wMul: 1.32, at: 0.68, xOff: 0,
    desc: 'Headset com LED magenta. Música alta no meio da luta.',
    src: 'assets/acc/fone.png',
  },

  /* NOVOS (dez/2026): arquetipos genericos. Os trajes das skins
     (js/data/skins.js) tambem vestem estes. Arte: tools/build_acessorios_v2.py */
  { id: 'cartola', icon: '🎩', name: 'Cartola', slot: 'cabeca', fit: 'top', wMul: 1.05, seat: 0.3, xOff: 0,
    desc: 'Cartola preta com fita vinho. Elegância de palco.', src: 'assets/acc/cartola.png' },
  { id: 'chapeu-cauboi', icon: '🤠', name: 'Chapéu de Caubói', slot: 'cabeca', fit: 'top', wMul: 1.45, seat: 0.36, xOff: 0,
    desc: 'Aba larga de couro. Duelo ao meio-dia.', src: 'assets/acc/chapeu-cauboi.png' },
  { id: 'chapeu-pirata', icon: '🏴‍☠️', name: 'Chapéu Pirata', slot: 'cabeca', fit: 'top', wMul: 1.4, seat: 0.36, xOff: 0,
    desc: 'Tricórnio preto com borda dourada e caveira.', src: 'assets/acc/chapeu-pirata.png' },
  { id: 'chapeu-mago', icon: '🧙', name: 'Chapéu de Mago', slot: 'cabeca', fit: 'top', wMul: 1.25, seat: 0.36, xOff: 0,
    desc: 'Cone azul com estrelas. Cada golpe é um feitiço.', src: 'assets/acc/chapeu-mago.png' },
  { id: 'elmo', icon: '⛑️', name: 'Elmo', slot: 'cabeca', fit: 'top', wMul: 1.22, seat: 0.86, xOff: 0.04,
    desc: 'Elmo de aço com viseira. Cobre a cabeça inteira.', src: 'assets/acc/elmo.png' },
  { id: 'chifres', icon: '😈', name: 'Chifres', slot: 'chifres', fit: 'top', wMul: 1.15, seat: 0.2, xOff: 0,
    desc: 'Dois chifres vermelhos. Combina com qualquer chapéu? Não muito.', src: 'assets/acc/chifres.png' },
  { id: 'aureola', icon: '😇', name: 'Auréola', slot: 'aura', fit: 'top', wMul: 0.95, seat: -0.08, xOff: 0,
    desc: 'Anel de luz flutuando em cima da cabeça.', src: 'assets/acc/aureola.png' },
  { id: 'tapa-olho', icon: '🏴', name: 'Tapa-olho', slot: 'olhos', fit: 'eyes', wMul: 1.12, at: 0.46, xOff: 0.02,
    desc: 'Tapa-olho com tira. Um olho só já basta.', src: 'assets/acc/tapa-olho.png' },
  { id: 'visor', icon: '🥽', name: 'Visor', slot: 'olhos', fit: 'eyes', wMul: 1.0, at: 0.47, xOff: 0.1,
    desc: 'Visor ciano de ciborgue com brilho.', src: 'assets/acc/visor.png' },
  { id: 'monoculo', icon: '🧐', name: 'Monóculo', slot: 'olhos', fit: 'eyes', wMul: 0.26, at: 0.6, xOff: 0.22,
    desc: 'Monóculo dourado com corrente.', src: 'assets/acc/monoculo.png' },
  { id: 'mascara-ninja', icon: '🥷', name: 'Máscara Ninja', slot: 'rosto', fit: 'eyes', wMul: 0.95, at: 0.74, xOff: 0.06,
    desc: 'Pano escuro no rosto. Só os olhos aparecem.', src: 'assets/acc/mascara-ninja.png' },
  { id: 'bigode', icon: '👨', name: 'Bigodão', slot: 'rosto', fit: 'eyes', wMul: 0.46, at: 0.8, xOff: 0.16,
    desc: 'Bigode de respeito.', src: 'assets/acc/bigode.png' },

  /* SKINS POR RARIDADE (dez/2026): vestidos pelos trajes novos, e tambem
     ligaveis aqui. Arte: tools/build_acessorios_v2.py */
  { id: 'kabuto', icon: '⛩️', name: 'Kabuto', slot: 'cabeca', fit: 'top', wMul: 1.3, seat: 0.48, xOff: 0.02,
    desc: 'Elmo de samurai laqueado com crista dourada.', src: 'assets/acc/kabuto.png' },
  { id: 'elmo-viking', icon: '🪓', name: 'Elmo Viking', slot: 'cabeca', fit: 'top', wMul: 1.55, seat: 0.46, xOff: 0,
    desc: 'Aço, couro e dois chifres. Frio do norte.', src: 'assets/acc/elmo-viking.png' },
  { id: 'chapeu-detetive', icon: '🕵️', name: 'Chapéu de Detetive', slot: 'cabeca', fit: 'top', wMul: 1.4, seat: 0.36, xOff: 0.02,
    desc: 'Chapéu de feltro com fita. Elementar.', src: 'assets/acc/chapeu-detetive.png' },
  { id: 'capacete-astronauta', icon: '👩‍🚀', name: 'Capacete Espacial', slot: 'cabeca', fit: 'top', wMul: 1.6, seat: 1.12, xOff: 0.02,
    desc: 'Bolha de vidro com luz de sinal. Respira fundo.', src: 'assets/acc/capacete-astronauta.png' },
  { id: 'mascara-heroi', icon: '🦸', name: 'Máscara de Herói', slot: 'olhos', fit: 'eyes', wMul: 1.0, at: 0.46, xOff: 0.06,
    desc: 'Máscara de olhos. Identidade secreta garantida.', src: 'assets/acc/mascara-heroi.png' },
  { id: 'presas', icon: '🧛', name: 'Presas', slot: 'rosto', fit: 'eyes', wMul: 0.24, at: 0.82, xOff: 0.18,
    desc: 'Dois caninos afiados. Não sorria demais.', src: 'assets/acc/presas.png' },
  { id: 'coroa-estelar', icon: '🌌', name: 'Coroa Estelar', slot: 'cabeca', fit: 'top', wMul: 1.05, seat: 0.18, xOff: 0,
    desc: 'Três estrelas presas numa tiara do cosmos.', src: 'assets/acc/coroa-estelar.png' },
  { id: 'coroa-chamas', icon: '🔥', name: 'Coroa de Chamas', slot: 'cabeca', fit: 'top', wMul: 1.1, seat: 0.22, xOff: 0,
    desc: 'Fogo que nunca apaga, em cima da cabeça.', src: 'assets/acc/coroa-chamas.png' },
  { id: 'capuz-espectral', icon: '👻', name: 'Capuz Espectral', slot: 'cabeca', fit: 'top', wMul: 1.4, seat: 0.82, xOff: -0.06,
    desc: 'Capuz translúcido de fantasma.', src: 'assets/acc/capuz-espectral.png' },
  { id: 'antena-holo', icon: '📡', name: 'Antenas Holográficas', slot: 'aura', fit: 'top', wMul: 1.1, seat: 0.12, xOff: 0,
    desc: 'Anel de luz e duas antenas de projeção.', src: 'assets/acc/antena-holo.png' },
  { id: 'nemes', icon: '🏺', name: 'Nemes de Faraó', slot: 'cabeca', fit: 'top', wMul: 1.5, seat: 0.98, xOff: -0.04,
    desc: 'Toucado listrado de ouro e lápis-lazúli.', src: 'assets/acc/nemes.png' },

  /* SILHUETA DAS SKINS (dez/2026): asas, cauda e capuz ficam maiores que um
     chapéu, para a mítica e a rara mudarem o contorno e não só a cor. */
  { id: 'asas-fenix', icon: '🔥', name: 'Asas de Fênix', slot: 'costas', fit: 'back', wMul: 5.1, seat: 0.35, hang: 0.22, xOff: 0.02,
    desc: 'Duas asas de fogo abertas atrás do corpo.', src: 'assets/acc/asas-fenix.png' },
  { id: 'cauda-dragao', icon: '🐉', name: 'Cauda de Dragão', slot: 'cauda', fit: 'back', wMul: 4.2, seat: 2.15, hang: 0.12, xOff: -1.25,
    desc: 'Cauda de cobre com espinhos, diferente da barbatana.', src: 'assets/acc/cauda-dragao.png' },
  { id: 'cauda-sereia', icon: '🧜', name: 'Cauda de Sereia', slot: 'cauda', fit: 'back', wMul: 2.9, seat: 2.5, hang: 0.2, xOff: -0.85,
    desc: 'Barbatana que fecha o corpo em vez das pernas.', src: 'assets/acc/cauda-sereia.png' },
  { id: 'orelhas-lobo', icon: '🐺', name: 'Orelhas de Lobo', slot: 'orelhas', fit: 'top', wMul: 1.55, seat: -0.02, xOff: 0,
    desc: 'Duas orelhas altas, com pelo por dentro.', src: 'assets/acc/orelhas-lobo.png' },
  { id: 'mascara-farao', icon: '🎭', name: 'Máscara de Faraó', slot: 'olhos', fit: 'eyes', wMul: 1.12, at: 0.52, xOff: 0.04,
    desc: 'Máscara de ouro com olhos de lápis-lazúli.', src: 'assets/acc/mascara-farao.png' },
  { id: 'capuz-nevoa', icon: '🌫️', name: 'Capuz de Névoa', slot: 'cabeca', fit: 'top', wMul: 1.85, seat: 1.02, xOff: -0.04,
    desc: 'Capuz roxo que desce em névoa pelos ombros.', src: 'assets/acc/capuz-nevoa.png' },
  { id: 'barras-holo', icon: '📺', name: 'Scanlines', slot: 'corpo', fit: 'over', wMul: 2.2, at: 1.7, xOff: 0,
    desc: 'Três faixas finas de projeção. O corpo aparece por baixo.', src: 'assets/acc/barras-holo.png' },
  { id: 'capuz-ninja', icon: '🥷', name: 'Capuz Ninja', slot: 'cabeca', fit: 'top', wMul: 1.62, seat: 0.92, xOff: -0.02,
    desc: 'Capuz preto com a fresta dos olhos.', src: 'assets/acc/capuz-ninja.png' },
  { id: 'chapeu-canga', icon: '⭐', name: 'Chapéu de Couro', slot: 'cabeca', fit: 'top', wMul: 1.58, seat: 0.4, xOff: 0,
    desc: 'Chapéu de couro do cangaço, com estrela na copa.', src: 'assets/acc/chapeu-canga.png' },
  { id: 'elmo-gladiador', icon: '🏟️', name: 'Elmo de Gladiador', slot: 'cabeca', fit: 'top', wMul: 1.32, seat: 0.8, xOff: -0.08,
    desc: 'Bronze com crista vermelha e rosto livre. Não é o elmo fechado do cavaleiro.', src: 'assets/acc/elmo-gladiador.png' },
  { id: 'gola-vampiro', icon: '🧛', name: 'Gola de Vampiro', slot: 'pescoco', fit: 'back', wMul: 2.1, seat: 1.0, hang: 0.8, xOff: -0.1,
    desc: 'Gola alta de capa, preta por fora e vermelha por dentro.', src: 'assets/acc/gola-vampiro.png' },
  { id: 'oculos-protecao', icon: '🥽', name: 'Óculos de Proteção', slot: 'testa', fit: 'forehead', wMul: 1.0, at: 0.2, xOff: 0.06,
    desc: 'Óculos de laboratório na testa. Lente verde-ácido.', src: 'assets/acc/oculos-protecao.png' },
  { id: 'coroa-folhas', icon: '🌿', name: 'Coroa de Folhas', slot: 'cabeca', fit: 'top', wMul: 1.2, seat: 0.48, xOff: 0,
    desc: 'Folhas e uma frutinha. Não é a coroa de ouro.', src: 'assets/acc/coroa-folhas.png' },
  { id: 'chapeu-pirata-fantasma', icon: '👻', name: 'Chapéu Fantasma', slot: 'cabeca', fit: 'top', wMul: 1.45, seat: 0.36, xOff: 0,
    desc: 'Tricórnio translúcido com brilho. Não é o chapéu opaco do pirata.', src: 'assets/acc/chapeu-pirata-fantasma.png' },
  { id: 'asas-dragao', icon: '🐉', name: 'Asas de Dragão', slot: 'costas', fit: 'back', wMul: 6.2, seat: 0.2, hang: 0.18, xOff: 0,
    desc: 'Couro e osso, maiores que as asas de fogo.', src: 'assets/acc/asas-dragao.png' },
  { id: 'chifres-dragao', icon: '🐲', name: 'Chifres de Dragão', slot: 'chifres', fit: 'top', wMul: 1.9, seat: -0.2, xOff: 0,
    desc: 'Dois chifres altos de cobre.', src: 'assets/acc/chifres-dragao.png' },

  /* PREMIOS DOS DESAFIOS DIARIOS (js/ui/desafios.js): trancados ate ganhar;
     cada dia com os 3 desafios completos libera o proximo desta lista.
     Arte: versoes recoloridas (tools/build_acessorios_desafio.py). */
  { id: 'bone-dourado', icon: '🧢', name: 'Boné Dourado', slot: 'cabeca', fit: 'top', wMul: 1.32, seat: 0.36, xOff: 0.16, premio: true,
    desc: 'Prêmio dos desafios do dia. Brilha na quadra.', src: 'assets/acc/bone-dourado.png' },
  { id: 'coroa-cristal', icon: '👑', name: 'Coroa de Cristal', slot: 'cabeca', fit: 'top', wMul: 0.92, seat: 0.16, xOff: 0, premio: true,
    desc: 'Prêmio dos desafios do dia. Gelo puro na cabeça.', src: 'assets/acc/coroa-cristal.png' },
  { id: 'oculos-neon', icon: '🕶️', name: 'Óculos Neon', slot: 'olhos', fit: 'eyes', wMul: 0.95, at: 0.47, xOff: 0.08, premio: true,
    desc: 'Prêmio dos desafios do dia. Reflexo rosa neon.', src: 'assets/acc/oculos-neon.png' },
  { id: 'faixa-dourada', icon: '🥷', name: 'Faixa Dourada', slot: 'testa', fit: 'forehead', wMul: 1.3, at: 0.26, xOff: -0.16, premio: true,
    desc: 'Prêmio dos desafios do dia. Faixa de mestre.', src: 'assets/acc/faixa-dourada.png' },
  { id: 'fone-neon', icon: '🎧', name: 'Fone Neon', slot: 'orelhas', fit: 'ears', wMul: 1.32, at: 0.68, xOff: 0, premio: true,
    desc: 'Prêmio dos desafios do dia. Verde de setup gamer.', src: 'assets/acc/fone-neon.png' },
  { id: 'gorro-roxo', icon: '🎅', name: 'Gorro Roxo', slot: 'cabeca', fit: 'top', wMul: 1.3, seat: 0.42, xOff: 0, premio: true,
    desc: 'Prêmio dos desafios do dia. O gorro da noite.', src: 'assets/acc/gorro-roxo.png' },
];
/* PRAIA (tools/build_praia_acc.py): dois chapeus de sol e um colar havaiano
   no pescoco, em seis combinacoes de flor. O oculos escuro ja existe. */
ACC_LIST.push(
  { id: 'chapeu-palha', icon: '👒', name: 'Chapéu de Palha', slot: 'cabeca', fit: 'top', wMul: 1.5, seat: 0.4, xOff: 0.04,
    desc: 'Palha trançada e fita vermelha. Sombra garantida.', src: 'assets/acc/chapeu-palha.png' },
  { id: 'bone-virado', icon: '🧢', name: 'Boné Virado', slot: 'cabeca', fit: 'top', wMul: 1.32, seat: 0.36, xOff: -0.06,
    desc: 'A aba fica para trás. Clássico de verão.', src: 'assets/acc/bone-virado.png' },
);
/* Verão Lendário (mítica de praia): coroa de hibisco e prancha nas costas. */
ACC_LIST.push(
  { id: 'coroa-hibisco', icon: '🌺', name: 'Coroa de Hibisco', slot: 'cabeca', fit: 'top', wMul: 1.36, seat: 0.4, xOff: 0.02,
    desc: 'Coroa de hibiscos com folha de palmeira.', src: 'assets/acc/coroa-hibisco.png' },
);
for (let n = 1; n <= 3; n++) {
  ACC_LIST.push({
    id: 'prancha-surf-' + n, icon: '🏄', name: 'Prancha de Surfe', slot: 'costas', fit: 'back', wMul: 1.25, maxW: 54, seat: 1.55, hang: 0.5, xOff: -0.5,
    desc: 'Prancha presa nas costas. Só a ponta passa do ombro.', src: 'assets/acc/prancha-surf-' + n + '.png',
  });
}
for (let n = 1; n <= 6; n++) {
  ACC_LIST.push({
    id: 'colar-flores-' + n, icon: '🌺', name: 'Colar de Flores', slot: 'pescoco', fit: 'over', wMul: 1.05, at: 1.08, xOff: 0.06,
    desc: 'Colar havaiano. Cada lutador ganha uma combinação de flores.', src: 'assets/acc/colar-flores-' + n + '.png',
  });
}
/* ordem de desenho: o que fica mais "pra dentro" primeiro, chapéu por último */
const ACC_DRAW_ORDER = ['back', 'ears', 'eyes', 'forehead', 'top', 'over'];
const ACC_IMAGES = {};
for (const a of ACC_LIST) {
  try {
    const img = new Image();
    img.src = (typeof assetUrl === 'function' ? assetUrl : (u) => u)(a.src);
    ACC_IMAGES[a.id] = img;
  } catch (e) { /* sem DOM (teste): o desenho usa fallback */ }
}
/* Nenhum acessório entra sozinho. O jogador liga na tela ACESSÓRIOS. */
const ACC_DEFAULTS = {};
/* premio dos desafios: so vale depois de ganho (Profile.setting('accGanhos')) */
function accGanho(id) {
  const acc = ACC_LIST.find((a) => a.id === id);
  if (!acc || !acc.premio) return true;
  const g = (typeof Profile !== 'undefined' && Profile.setting && Profile.setting('accGanhos')) || [];
  return Array.isArray(g) && g.includes(id);
}
function accOn(id) {
  if (!accGanho(id)) return false;
  const s = (typeof Profile !== 'undefined' && Profile.setting('acc')) || null;
  const v = (s && s[id] !== undefined) ? s[id] : ACC_DEFAULTS[id];
  return !!v;
}
function accAnyOn() { return ACC_LIST.some((a) => accOn(a.id)); }
/* Liga/desliga um acessório respeitando 1 por lugar: devolve as configurações novas. */
function accToggle(settings, id, on) {
  const s = Object.assign({}, ACC_DEFAULTS, settings || {});
  const acc = ACC_LIST.find((a) => a.id === id);
  if (!acc) return s;
  if (on) for (const o of ACC_LIST) if (o.slot === acc.slot && o.id !== id) s[o.id] = false;
  s[id] = !!on;
  return s;
}
/* Onde desenhar o acessório, em coordenadas da CÉLULA do sprite (antes da escala
   do lutador): box = SpriteGen.headBox (x = centro, y = topo, w/h da cabeça).
   Devolve { x, y, w, h } do retângulo do acessório olhando pra direita. */
function accPlacement(acc, box, sc, imgW, imgH) {
  const s = sc || 1;
  /* maxW: teto em px do sprite (a prancha nao cresce quando a cabeca medida fica larga num golpe) */
  const w = Math.min(box.w * (acc.wMul || 1), acc.maxW || Infinity) * s;
  const h = w * (imgH / Math.max(1, imgW));
  const cx = (box.x + (acc.xOff || 0) * box.w) * s;
  const top = box.y * s, hh = box.h * s;
  let y;
  if (acc.fit === 'back') y = top + hh * (acc.seat == null ? 1 : acc.seat) - h * (acc.hang == null ? 0.25 : acc.hang);
  else if (acc.fit === 'over') y = top + hh * (acc.at == null ? 1.5 : acc.at) - h / 2;
  else if (acc.fit === 'top') y = top + hh * (acc.seat == null ? 0.35 : acc.seat) - h;
  else if (acc.fit === 'ears') y = top + hh * (acc.at == null ? 0.68 : acc.at) - h;
  else y = top + hh * (acc.at == null ? 0.4 : acc.at) - h / 2;
  return { x: cx - w / 2, y, w, h };
}
