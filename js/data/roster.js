/* DS Fighters — ROSTER: todos os lutadores cadastrados DEPOIS dos powers*.js
   (antes eram 28 arquivos soltos: fighters-v12.js ... fighters-v20.js, fighters-pack.js
   e um arquivo por personagem). Carrega no lugar onde ficava o fighters-v12.js porque
   cada secao escreve em POWERS / SIGNATURES / ELEMENT_FX (definidos nos powers*.js).
   Os lutadores base (e os que os powers-v8/v9 ajustam) ficam em fighters.js.
   Personagem novo: acrescente uma secao no fim deste arquivo.
   tools/roster_equivalencia_test.cjs prova que o jogo carrega os mesmos dados de antes. */

/* ================================================================
   (antigo js/data/fighters-v12.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V12 — Dev Veterano (Kaíke): veterano blindado com duas pistolas
   anti-bug, soco de 1TB, correntes de aço e a Turbina de Socos.
   Arte enviada pelo proprietário em arte-fonte/personagens/, recortada por
   tools/integrate_dev_veterano.py. Carregado após o V11. */
(() => {
  const id = 'dev-veterano';
  SPRITE_LAYOUT.files[id] = 'assets/sprites/dev-veterano.png';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
  });

  const visual = (row, color) => ({
    visualSheet: id,
    visualRow: row,
    impactSheets: [],
    impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'DEV VETERANO',
      title: 'O Veterano de Produção',
      bio: 'Veterano blindado de ombros largos e duas pistolas anti-bug. Resolve incidente no braço: tiro certeiro que faz sangrar, soco de 1TB que trava qualquer sistema por um segundo e correntes de aço que puxam o rival pra briga de perto.',
      colors: { skin: '#c9986d', hair: '#2a2620', shirt: '#3a3f47', pants: '#23262b', shoes: '#15171b', accent: '#7fe08a' },
      traits: { veteran: true, dualPistols: true, chains: true, heavyBrawler: true },
      stats: { power: 1.36, speed: 1.04, weight: 1.06, hp: 144, meterRate: 1.18 },
      secret: false,
      quotes: {
        intro: ['Já apaguei incidente pior que você.', 'Postmortem depois da luta.'],
        win: ['Incidente resolvido.', 'Fecha o ticket.'],
        special: ['TIRO ANTI-BUG!', 'SOCO DE 1TB!', 'CORRENTE, PUXA!'],
        super: ['TURBINA DE SOCOS!!'],
      },
      moves: {
        punch: { dmg: 6, range: 52, startup: 5, active: 4, recovery: 10 },
        kick: { dmg: 10, range: 66, startup: 7, active: 4, recovery: 12 },
      },
      special: {
        name: 'Tiro Anti-Bug', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 11, dmg: 12, w: 26, h: 20, color: '#7fe08a', shape: 'bolt', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Turbina de Socos', type: 'melee-rush', dmg: 32, hits: 7, visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'veterano',
      theme: 'pistolas anti-bug, soco de 1TB, correntes de aço e rajada de socos',
      powers: [
        Object.assign({
          id: 'antibug-shot', name: 'Tiro Anti-Bug', slot: 'simple', row: 0,
          kind: 'shot', dmg: 14, speed: 12, stun: 14, cd: 40,
          fx: { bleed: 150, slow: 35 }, sfx: 'fire',
          desc: 'Tiro certeiro das duas pistolas: SANGRA e desacelera o rival.',
        }, visual(0, '#7fe08a')),
        Object.assign({
          id: 'one-tb-punch', name: 'Soco de 1TB', slot: 'simple', row: 1,
          kind: 'pillar', at: 'target', delay: 10, dmg: 20, stun: 30, launch: -6, cd: 58,
          fx: { paralyze: 60, vuln: 70 }, sfx: 'heavy',
          desc: 'Soco de 1TB: paralisia de 1 segundo e deixa o rival VULNERÁVEL.',
        }, visual(1, '#6fd0ff')),
        Object.assign({
          id: 'steel-chains', name: 'Correntes de Aço', slot: 'charge', meter: 0, row: 2,
          kind: 'pull', range: 380, dmg: 15, stun: 34, cd: 52, sfx: 'dash',
          fx: { slow: 40 },
          desc: 'Correntes agarram, PUXAM para perto e deixam o rival lento.',
        }, visual(2, '#ffb03b')),
        Object.assign({
          id: 'antibug-volley', name: 'Saraivada Anti-Bug', slot: 'charge', meter: 1, row: 3,
          kind: 'barrage', dmg: 7, count: 6, homing: 0.35, stun: 16, cd: 74,
          fx: { bleed: 120, meterSlow: 35 }, sfx: 'fire',
          desc: 'Rajada anti-bug teleguiada: cada acerto SANGRA e atrasa o medidor.',
        }, visual(3, '#7fe08a')),
        Object.assign({
          id: 'punch-turbine', name: 'Turbina de Socos', slot: 'ultimate', row: 4,
          kind: 'rush', dmg: 54, hits: 12, cd: 110,
          fx: { lock: 40, bleed: 100 }, sfx: 'ultimate',
          desc: 'Avança e descarrega uma turbina de socos de perto — dano alto, só à queima-roupa.',
        }, visual(4, '#6fd0ff')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    veterano: { sheet: 'dev-veterano', color: '#7fe08a' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'VETERANO DE PRODUÇÃO',
      desc: 'Tiros anti-bug causam sangramento; o soco de 1TB paralisa por 1 segundo; correntes puxam o rival para perto.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v12.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v13.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V13 — Hana e Cyber-Psicopata. Arte enviada pelo proprietário em
   arte-fonte/personagens/, recortada por tools/integrate_fighter.py (grid
   detectado por projeção de alpha). Carregado após o V12. */
(() => {
  const register = (id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    });
  };
  const visual = (id, row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  /* ================== HANA — a jardineira de código ================== */
  register('hana');
  FIGHTERS.push(
    {
      id: 'hana',
      name: 'HANA',
      title: 'A Jardineira de Código Vivo',
      bio: 'Dev de sistemas vivos que compila com luz do sol: cabelo vermelho longo, armadura verde com detalhes em preto e branco e garras de poda industrial. Onde ela pisa nasce API — e quem pisa sem permissão fica preso nas raízes.',
      colors: { skin: '#f0c8a8', hair: '#d02838', shirt: '#1f7a3d', pants: '#173022', shoes: '#101410', accent: '#ff7fb0' },
      traits: { longHair: true, metalClaws: true, organicCode: true },
      stats: { power: 1.24, speed: 1.18, weight: 0.92, hp: 132, meterRate: 1.15 },
      secret: false,
      quotes: {
        intro: ['Reguei o jardim pra você.', 'Toda função é uma semente.'],
        win: ['Colheita completa.', 'O jardim ficou limpo.'],
        special: ['SERRA DE PÉTALAS!', 'TIRO DE SEMENTES!', 'VINHA, PUXA!'],
        super: ['ÁRVORE SAKURA!!'],
      },
      moves: {
        punch: { dmg: 8, range: 54, startup: 3, active: 4, recovery: 8 },
        kick: { dmg: 12, range: 68, startup: 5, active: 4, recovery: 10 },
      },
      special: {
        name: 'Tiro de Sementes', type: 'projectile', cost: 25,
        proj: { row: 1, speed: 13, dmg: 7, w: 20, h: 16, color: '#7fe08a', shape: 'orb', visualSheet: 'hana', visualRow: 1 },
      },
      super: { name: 'Árvore Sakura', type: 'buff-rush', heal: 40, buff: { invincible: 150, dmgMult: 2 }, visualSheet: 'hana', visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    hana: {
      element: 'flora',
      theme: 'pétalas cortantes, sementes teleguiadas, vinhas que puxam e floração que cura',
      powers: [
        Object.assign({
          id: 'petal-saw', name: 'Serra de Pétalas', slot: 'simple', row: 0,
          kind: 'shot', dmg: 15, speed: 9, stun: 22, cd: 44, pierce: false,
          fx: { slow: 40, bleed: 120 }, sfx: 'magic',
          desc: 'Disco giratório de pétalas que CORTA (sangramento) e desacelera o rival.',
        }, visual('hana', 0, '#ff7fb0')),
        Object.assign({
          id: 'seed-shot', name: 'Tiro de Sementes', slot: 'simple', row: 1,
          kind: 'shot', dmg: 8, speed: 13, stun: 10, cd: 32, count: 3, spread: 0.18,
          fx: { poison: 100 }, sfx: 'magic',
          desc: 'Trio de sementes brilhantes que ENVENENA o rival de média distância.',
        }, visual('hana', 1, '#7fe08a')),
        Object.assign({
          id: 'vine-pull', name: 'Puxão de Vinhas', slot: 'charge', meter: 0, row: 2,
          kind: 'pull', range: 380, dmg: 14, stun: 34, cd: 50, sfx: 'dash',
          fx: { vuln: 80 },
          desc: 'Vinha espinhosa agarra, puxa pra perto e deixa o rival VULNERÁVEL — setup de garras.',
        }, visual('hana', 2, '#3fae5a')),
        Object.assign({
          id: 'bloom-field', name: 'Campo de Floração', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', at: 'target', time: 150, w: 240, dmg: 0.06, slow: 38, cd: 84, sfx: 'magic',
          fx: { drain: 0.08 },
          desc: 'Nuvem de pétalas: o rival atravessa devagar enquanto Hana DRENA vida dentro do campo.',
        }, visual('hana', 3, '#ff9ecb')),
        Object.assign({
          id: 'sakura-tree', name: 'Árvore Sakura', slot: 'ultimate', row: 4,
          kind: 'aura', time: 300, heal: 65, regen: 0.05, speedMult: 1.2, dmgMult: 1.2, defMult: 0.8, cd: 110,
          sfx: 'ultimate',
          desc: 'Árvore Sakura nasce no campo e floresce: cura Hana e a buffa com o poder do jardim.',
        }, visual('hana', 4, '#ff5f9e')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    flora: { sheet: 'hana', color: '#ff7fb0' },
    hana: { sheet: 'hana', color: '#ff7fb0' },
  });
  Object.assign(SIGNATURES, {
    hana: {
      trait: 'JARDIM ARMADO',
      desc: 'Projéteis leves de média distância e controle de espaço: pétalas que cortam, sementes em trio e vinhas que puxam o rival pra perto das garras.',
      basic: {},
      ability: {},
    },
  });

  /* ================== CYBER-PSICOPATA — o enforcement de SLA ================== */
  register('cyber-psicopata');
  FIGHTERS.push(
    {
      id: 'cyber-psicopata',
      name: 'CYBER-PSICOPATA',
      title: 'O Enforcement de SLA',
      bio: '96% máquina, 4% humano: corpo brutamontes de chrome, placas gunmetal, um único olho óptico vermelho e pod de foguetes no ombro. Cada acerto pesa — e quanto mais a luta dura, mais forte ele fica.',
      colors: { skin: '#8a8f96', hair: '#101216', shirt: '#1a1d22', pants: '#0e1013', shoes: '#0a0b0d', accent: '#ff2a2a' },
      traits: { chromeBody: true, rocketPod: true, singleRedOptic: true, heavyBrawler: true },
      stats: { power: 1.62, speed: 1.06, weight: 1.20, hp: 168, meterRate: 1.32 },
      secret: false,
      quotes: {
        intro: ['Contrato assinado. Bônus garantido.', 'Seu uptime acabou.'],
        win: ['SLA cumprido.', 'Peça nova já encomendada.'],
        special: ['INVESTIDA QUEBRA-CÓDIGO!', 'BOMBARDEIO ANTI-HACKER!', 'CHUTE FOGUETE!'],
        super: ['CIBERNEUROSE!!'],
      },
      moves: {
        punch: { dmg: 8, range: 54, startup: 6, active: 5, recovery: 12 },
        kick: { dmg: 12, range: 70, startup: 9, active: 5, recovery: 15 },
      },
      special: {
        name: 'Investida Quebra-Código', type: 'dash-strike', cost: 25,
        proj: { row: 0, speed: 15, dmg: 18, w: 30, h: 24, color: '#ff2a2a', shape: 'bolt', visualSheet: 'cyber-psicopata', visualRow: 0 },
      },
      super: { name: 'Ciberneurose', type: 'buff-rush', dmg: 26, buff: { invincible: 150, dmgMult: 2 }, visualSheet: 'cyber-psicopata', visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    'cyber-psicopata': {
      element: 'chrome',
      theme: 'punhos hidráulicos, foguetes teleguiados e ciberneurose',
      powers: [
        Object.assign({
          id: 'codebreaker-charge', name: 'Investida Quebra-Código', slot: 'simple', row: 0,
          kind: 'dash', dmg: 20, speed: 16, stun: 28, cd: 46,
          fx: { vuln: 90, shock: 50 }, sfx: 'heavy',
          desc: 'Dash + soco hidráulico: quebra o guarda, ELETRIZA e deixa o rival vulnerável.',
        }, visual('cyber-psicopata', 0, '#ff2a2a')),
        Object.assign({
          id: 'antihacker-bombing', name: 'Bombardeio Anti-Hacker', slot: 'simple', row: 1,
          kind: 'barrage', dmg: 8, count: 6, homing: 0.45, stun: 16, cd: 52,
          fx: { burn: 130, meterSlow: 40 }, sfx: 'explosion',
          desc: 'Saraivada de foguetes: QUEIMA o chão e atrasa o medidor do rival com o EMP.',
        }, visual('cyber-psicopata', 1, '#ff6a2a')),
        Object.assign({
          id: 'rocket-kick', name: 'Chute Foguete', slot: 'charge', meter: 0, row: 2,
          kind: 'dash', dmg: 23, speed: 17, stun: 34, cd: 58,
          fx: { launch: -12, bleed: 110 }, sfx: 'dash',
          desc: 'Chute foguete que LANÇA contra a parede e deixa o rival SANGRANDO.',
        }, visual('cyber-psicopata', 2, '#ffb02a')),
        Object.assign({
          id: 'overload', name: 'Sobrecarga', slot: 'charge', meter: 1, row: 3,
          kind: 'aura', time: 400, speedMult: 1.4, dmgMult: 1.3, defMult: 0.75, heal: 15, cd: 80, sfx: 'shield',
          desc: 'Circuitos sobrecarregados: +velocidade, +força e menos dano recebido por alguns segundos.',
        }, visual('cyber-psicopata', 3, '#ff2a4a')),
        Object.assign({
          id: 'cyberneurosis', name: 'Ciberneurose', slot: 'ultimate', row: 4,
          kind: 'aura', time: 720, grant: 'overclock', speedMult: 1.35, dmgMult: 1.4, defMult: 0.8, heal: 20, regen: 0.04, cd: 120, sfx: 'ultimate',
          desc: 'Por 10 segundos: esquiva de habilidades, +soco e chute, +agilidade e +força. A hora do show.',
        }, visual('cyber-psicopata', 4, '#ff2035')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    chrome: { sheet: 'cyber-psicopata', color: '#ff2a2a' },
    'cyber-psicopata': { sheet: 'cyber-psicopata', color: '#ff2a2a' },
  });
  Object.assign(SIGNATURES, {
    'cyber-psicopata': {
      trait: 'TANK DE PRESSÃO',
      desc: 'Lento, mas cada acerto pesa; quanto mais a luta dura, mais forte fica com Sobrecarga e Ciberneurose.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v13.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v14.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V14 — Grika reformulada (novo design) e Guarda Digital.
   Arte do dono em arte-fonte/personagens/, recortada por
   tools/integrate_fighter.py (flood-fill + grid por projeção).
   Carregado após o V13. */
(() => {
  const register = (id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    });
  };
  const visual = (id, row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  /* ================== GRIKA — a sonhadora sombria (reformulada) ================== */
  register('grika');
  FIGHTERS.push(
    {
      id: 'grika',
      name: 'GRIKA, A SONHADORA SOMBRIA',
      title: 'A Voz Debaixo da Cama',
      bio: 'Gótica de cabelo violeta longo, top curto, shorts, botas altas e guardas de braço. Seus pesadelos ganham garras, correntes de sombra e uma singularidade que engole o chão.',
      colors: { skin: '#e4c7bf', hair: '#6a2fae', shirt: '#201c28', pants: '#16151d', shoes: '#100f15', accent: '#a24ce8' },
      traits: { gothic: true, nightmare: true, longHair: true },
      stats: { power: 1.30, speed: 1.05, weight: 1.0, hp: 130, meterRate: 1.16 },
      secret: false,
      quotes: {
        intro: ['Apague a luz. O sonho começa.', 'Não olhe para o fundo.'],
        win: ['O pesadelo era seu.', 'Acorde quando puder.'],
        special: ['GARRA DO PESADELO!', 'NOITE SEM FIM!', 'SOMBRA, PRENDA!'],
        super: ['SINGULARIDADE DO PESADELO!'],
      },
      moves: {
        punch: { dmg: 6, range: 52, startup: 5, active: 4, recovery: 10 },
        kick: { dmg: 9, range: 64, startup: 7, active: 4, recovery: 12 },
      },
      special: {
        name: 'Estilhaço Onírico', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 9, dmg: 13, w: 26, h: 22, color: '#9d4ce9', shape: 'orb', visualSheet: 'grika', visualRow: 0 },
      },
      super: { name: 'Singularidade do Pesadelo', type: 'aoe', dmg: 30, radius: 210, visualSheet: 'grika', visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    grika: {
      element: 'sombra',
      theme: 'trevas violeta, garras oníricas e singularidade sombria',
      powers: [
        Object.assign({
          id: 'nightmare-shard', name: 'Estilhaço Onírico', slot: 'simple', row: 0,
          kind: 'shot', dmg: 13, speed: 9, stun: 18, cd: 44,
          fx: { slow: 50 }, sfx: 'magic',
          desc: 'Fragmento de pesadelo que DESACELERA o rival por um instante.',
        }, visual('grika', 0, '#b252f0')),
        Object.assign({
          id: 'eclipse-lunge', name: 'Investida do Eclipse', slot: 'simple', row: 1,
          kind: 'dash', dmg: 16, speed: 13, stun: 22, cd: 48,
          fx: { vuln: 80 }, sfx: 'dash',
          desc: 'Cruza a arena num arco violeta e deixa o rival VULNERÁVEL.',
        }, visual('grika', 1, '#8d42cf')),
        Object.assign({
          id: 'nightmare-claw', name: 'Garra do Pesadelo', slot: 'charge', meter: 0, row: 2,
          kind: 'pillar', at: 'target', delay: 14, dmg: 21, stun: 28, launch: -8, cd: 72,
          fx: { blind: 70 }, sfx: 'explosion',
          desc: 'Garra de sombra golpeia o ponto marcado e CEGA brevemente.',
        }, visual('grika', 2, '#cc90ff')),
        Object.assign({
          id: 'sleep-chains', name: 'Correntes do Sono', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', at: 'target', time: 90, w: 210, dmg: 0.12, slow: 30, cd: 80,
          fx: { meterSlow: 40 }, sfx: 'magic',
          desc: 'Correntes prendem o chão: dano contínuo, lentidão e medidor atrasado.',
        }, visual('grika', 3, '#7f35bd')),
        Object.assign({
          id: 'nightmare-singularity', name: 'Singularidade do Pesadelo', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 30, stun: 36, launch: -8, radius: 210, cd: 126,
          fx: { paralyze: 30, vuln: 60 }, sfx: 'ultimate',
          desc: 'Buraco negro no ponto marcado: dano massivo, paralisia curta e vulnerabilidade.',
        }, visual('grika', 4, '#c06bff')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    sombra: { sheet: 'grika', color: '#a24ce8' },
    grika: { sheet: 'grika', color: '#a24ce8' },
  });
  Object.assign(SIGNATURES, {
    grika: {
      trait: 'PESADELO',
      desc: 'Ataques de sombra controlam o espaço: lentidão, cegueira e a singularidade paralisa por uma janela limitada.',
      basic: {},
      ability: {},
    },
  });

  /* ================== GUARDA DIGITAL — a sentinela do perímetro ================== */
  register('guarda-digital');
  FIGHTERS.push(
    {
      id: 'guarda-digital',
      name: 'GUARDA DIGITAL',
      title: 'A Sentinela do Perímetro',
      bio: 'Agente de segurança cibernética de cabelo escuro e traje preto-azul: patrulha a arena com tiros de firewall, prende invasores no campo de detenção e multa quem tenta escapar.',
      colors: { skin: '#e8c4a8', hair: '#1a1620', shirt: '#101826', pants: '#0c1220', shoes: '#0a0e18', accent: '#2ad4ff' },
      traits: { digitalGuard: true, energyBlast: true, hairStyle: 'long' },
      stats: { power: 1.22, speed: 1.08, weight: 1.0, hp: 136, meterRate: 1.14 },
      secret: false,
      quotes: {
        intro: ['Perímetro protegido.', 'Identificação, por favor.'],
        win: ['Invasor contido.', 'Registro no log.'],
        special: ['TIRO DE FIREWALL!', 'BLITZ DE SEGURANÇA!', 'CAMPO DE DETENÇÃO!'],
        super: ['LOCKDOWN TOTAL!'],
      },
      moves: {
        punch: { dmg: 6, range: 52, startup: 4, active: 4, recovery: 9 },
        kick: { dmg: 9, range: 64, startup: 6, active: 4, recovery: 11 },
      },
      special: {
        name: 'Tiro de Firewall', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 12, dmg: 11, w: 22, h: 18, color: '#2ad4ff', shape: 'bolt', visualSheet: 'guarda-digital', visualRow: 0 },
      },
      super: { name: 'Lockdown Total', type: 'aoe', dmg: 26, radius: 240, visualSheet: 'guarda-digital', visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    'guarda-digital': {
      element: 'neon',
      theme: 'tiros de firewall, blitz de patrulha e campos de detenção',
      powers: [
        Object.assign({
          id: 'firewall-shot', name: 'Tiro de Firewall', slot: 'simple', row: 0,
          kind: 'shot', dmg: 11, speed: 12, stun: 14, cd: 40,
          fx: { lock: 60 }, sfx: 'neon',
          desc: 'Tiro de firewall que TRAVA os comandos do rival por um instante.',
        }, visual('guarda-digital', 0, '#2ad4ff')),
        Object.assign({
          id: 'security-blitz', name: 'Blitz de Segurança', slot: 'simple', row: 1,
          kind: 'dash', dmg: 15, speed: 14, stun: 30, cd: 48,
          fx: { shock: 40 }, sfx: 'dash',
          desc: 'Patulha relâmpago que ELETRIZA e atordoa no contato.',
        }, visual('guarda-digital', 1, '#48dfff')),
        Object.assign({
          id: 'detention-field', name: 'Campo de Detenção', slot: 'charge', meter: 0, row: 2,
          kind: 'zone', at: 'target', time: 120, w: 220, dmg: 0.08, slow: 35, cd: 78,
          fx: { meterSlow: 45 }, sfx: 'neon',
          desc: 'Campo de detenção: dano contínuo, lentidão e medidor atrasado.',
        }, visual('guarda-digital', 2, '#2ad4ff')),
        Object.assign({
          id: 'digital-fine', name: 'Multa Digital', slot: 'charge', meter: 1, row: 3,
          kind: 'shot', dmg: 10, speed: 11, stun: 20, cd: 60,
          fx: { meterSlow: 60, drain: 0.06 }, sfx: 'magic',
          desc: 'Multa digital que DRENA o medidor do invasor.',
        }, visual('guarda-digital', 3, '#7fe0ff')),
        Object.assign({
          id: 'total-lockdown', name: 'Lockdown Total', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'self', dmg: 26, stun: 40, launch: -9, radius: 240, cd: 128,
          fx: { paralyze: 40, lock: 70 }, sfx: 'ultimate',
          desc: 'Lockdown em área: dano forte, paralisia curta e comandos travados.',
        }, visual('guarda-digital', 4, '#2ad4ff')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    'guarda-digital': { sheet: 'guarda-digital', color: '#2ad4ff' },
  });
  Object.assign(SIGNATURES, {
    'guarda-digital': {
      trait: 'SENTINELA',
      desc: 'Controle de perímetro: tiros que travam comandos, campo de detenção e multa que drena o medidor.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v14.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v15.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V15 — Engenheira de Prompt e Boneco de Treino.
   Arte do dono em arte-fonte/personagens/, recortada por
   tools/integrate_fighter.py. Carregado após o V14. */
(() => {
  const register = (id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    });
  };
  const visual = (id, row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  /* ================== ENGENHEIRA DE PROMPT ================== */
  register('engenheira-prompt');
  FIGHTERS.push(
    {
      id: 'engenheira-prompt',
      name: 'ENGENHEIRA DE PROMPT',
      title: 'A Arquiteta de Instruções',
      bio: 'Engenheira de prompts de cabelo violeta, casaco roxo e visor futurista: escreve instruções que viram realidade. Cada habilidade dela é um prompt executado na cara do rival.',
      colors: { skin: '#eec4a8', hair: '#7a3fd0', shirt: '#1a1424', pants: '#241a30', shoes: '#141020', accent: '#b96bff' },
      traits: { promptEngineer: true, visor: true, hairStyle: 'long' },
      stats: { power: 1.44, speed: 1.22, weight: 0.96, hp: 146, meterRate: 1.30 },
      secret: false,
      quotes: {
        intro: ['Deixa que eu escrevo o final.', 'Prompt aceito. Executando.'],
        win: ['Resposta gerada.', 'Refinamento concluído.'],
        special: ['TOKEN BOMBA!', 'JANELA DE CONTEXTO!', 'ALUCINAÇÃO!'],
        super: ['PROMPT SUPREMO!!'],
      },
      moves: {
        punch: { dmg: 9, range: 56, startup: 3, active: 4, recovery: 8 },
        kick: { dmg: 13, range: 68, startup: 5, active: 4, recovery: 10 },
      },
      special: {
        name: 'Token Bomba', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 11, dmg: 12, w: 24, h: 20, color: '#b96bff', shape: 'orb', visualSheet: 'engenheira-prompt', visualRow: 0 },
      },
      super: { name: 'Prompt Supremo', type: 'aoe', dmg: 30, radius: 220, visualSheet: 'engenheira-prompt', visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    'engenheira-prompt': {
      element: 'ia',
      theme: 'tokens, janelas de contexto e alucinações executáveis',
      powers: [
        Object.assign({
          id: 'token-bomb', name: 'Token Bomba', slot: 'simple', row: 0,
          kind: 'shot', dmg: 12, speed: 11, stun: 16, cd: 42,
          fx: { meterSlow: 35 }, sfx: 'magic',
          desc: 'Token comprimido queexplode e atrasa o medidor do rival.',
        }, visual('engenheira-prompt', 0, '#b96bff')),
        Object.assign({
          id: 'context-window', name: 'Janela de Contexto', slot: 'simple', row: 1,
          kind: 'dash', dmg: 15, speed: 14, stun: 24, cd: 48,
          fx: { vuln: 70 }, sfx: 'dash',
          desc: 'Avanço em janela de contexto que deixa o rival VULNERÁVEL.',
        }, visual('engenheira-prompt', 1, '#8fd0ff')),
        Object.assign({
          id: 'hallucination', name: 'Alucinação', slot: 'charge', meter: 0, row: 2,
          kind: 'pillar', at: 'target', delay: 14, dmg: 20, stun: 28, launch: -7, cd: 70,
          fx: { blind: 80 }, sfx: 'explosion',
          desc: 'O rival vê o que não existe: dano e CEGUEIRA no ponto marcado.',
        }, visual('engenheira-prompt', 2, '#ff7fd0')),
        Object.assign({
          id: 'context-overflow', name: 'Estouro de Contexto', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', at: 'target', time: 110, w: 220, dmg: 0.10, slow: 32, cd: 80,
          fx: { meterSlow: 45 }, sfx: 'magic',
          desc: 'Zona de overflow: dano contínuo, lentidão e medidor travado.',
        }, visual('engenheira-prompt', 3, '#b96bff')),
        Object.assign({
          id: 'supreme-prompt', name: 'Prompt Supremo', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 30, stun: 38, launch: -9, radius: 220, cd: 126,
          fx: { paralyze: 25, vuln: 60 }, sfx: 'ultimate',
          desc: 'O prompt perfeito: dano massivo, paralisia curta e vulnerabilidade.',
        }, visual('engenheira-prompt', 4, '#ffb0ff')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    ia: { sheet: 'engenheira-prompt', color: '#b96bff' },
    'engenheira-prompt': { sheet: 'engenheira-prompt', color: '#b96bff' },
  });
  Object.assign(SIGNATURES, {
    'engenheira-prompt': {
      trait: 'INSTRUÇÕES EXECUTÁVEIS',
      desc: 'Cada acerto é um prompt: atrasa medidores, cega, desacelera e a ultimate paralisa.',
      basic: {},
      ability: {},
    },
  });

  /* ================== BONECO DE TREINO ================== */
  register('boneco-treino');
  FIGHTERS.push(
    {
      id: 'boneco-treino',
      name: 'BONECO DE TREINO',
      title: 'Madeira de Lei',
      bio: 'O boneco de madeira do dojo: apanha sem reclamar, nunca desiste e é o sparring perfeito do treinamento.',
      colors: { skin: '#c8a06a', hair: '#6a4a28', shirt: '#8a6a40', pants: '#7a5a34', shoes: '#5a4020', accent: '#d8b98a' },
      traits: { trainingDummy: true, wooden: true },
      stats: { power: 0.8, speed: 0.7, weight: 1.4, hp: 400, meterRate: 0.5 },
      secret: false,
      quotes: { intro: ['...'], win: ['...'], special: ['...'], super: ['...'] },
      moves: {
        punch: { dmg: 3, range: 46, startup: 8, active: 4, recovery: 16 },
        kick: { dmg: 4, range: 58, startup: 10, active: 4, recovery: 18 },
      },
      special: { name: 'Rangido', type: 'projectile', cost: 50, proj: { row: 0, speed: 6, dmg: 4, w: 20, h: 16, color: '#d8b98a', shape: 'orb' } },
      super: { name: 'Tombo', type: 'aoe', dmg: 8, radius: 160 },
    },
  );
  Object.assign(POWERS, {
    'boneco-treino': {
      element: 'madeira',
      theme: 'sparring de madeira — quase não reage',
      powers: [
        Object.assign({ id: 'rangido', name: 'Rangido', slot: 'simple', row: 0, kind: 'shot', dmg: 4, speed: 6, stun: 8, cd: 90, fx: {}, sfx: 'magic', desc: 'Lascas de madeira voam.' }, visual('engenheira-prompt', 0, '#d8b98a')),
        Object.assign({ id: 'balanco', name: 'Balanço', slot: 'simple', row: 1, kind: 'dash', dmg: 5, speed: 6, stun: 10, cd: 100, fx: {}, sfx: 'dash', desc: 'O boneco se inclina pra frente.' }, visual('engenheira-prompt', 1, '#d8b98a')),
        Object.assign({ id: 'tomba', name: 'Tombo', slot: 'charge', meter: 0, row: 2, kind: 'pillar', at: 'target', delay: 30, dmg: 6, stun: 10, cd: 120, fx: {}, sfx: 'explosion', desc: 'Cai pesado no ponto marcado.' }, visual('engenheira-prompt', 2, '#d8b98a')),
        Object.assign({ id: 'poeira', name: 'Poeira de Serragem', slot: 'charge', meter: 1, row: 3, kind: 'zone', at: 'target', time: 80, w: 180, dmg: 0.02, slow: 15, cd: 130, fx: {}, sfx: 'magic', desc: 'Serragem no ar.' }, visual('engenheira-prompt', 3, '#d8b98a')),
        Object.assign({ id: 'desmorona', name: 'Desmorona', slot: 'ultimate', row: 4, kind: 'blast', at: 'self', dmg: 8, stun: 12, radius: 160, cd: 200, fx: {}, sfx: 'explosion', desc: 'O boneco desmorona em cima do rival.' }, visual('engenheira-prompt', 4, '#d8b98a')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    madeira: { sheet: 'engenheira-prompt', color: '#d8b98a' },
    'boneco-treino': { sheet: 'engenheira-prompt', color: '#d8b98a' },
  });
  Object.assign(SIGNATURES, {
    'boneco-treino': { trait: 'SPARRING', desc: 'Feito de madeira: apanha, aguenta e quase não revida.', basic: {}, ability: {} },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v15.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v16.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V16 — Odette: elegante, bolsa de mao e golpes precisos.
   Arte do dono em arte-fonte/personagens/, recortada por
   tools/integrate_fighter.py. Carregado apos o V15. */
(() => {
  const id = 'odette';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });
  FIGHTERS.push(
    {
      id,
      name: 'ODETTE',
      title: 'A Elegância em Pessoa',
      bio: 'Executiva impecável de afro grande, argolas douradas, blazer marrom e bolsa de mão que bate como martelo. Luta com postura, precisão e um desfile de golpes.',
      colors: { skin: '#8a5a3a', hair: '#1a1018', shirt: '#6a2430', pants: '#181420', shoes: '#e8e4dc', accent: '#e8b84a' },
      traits: { stylish: true, handbag: true, afroHair: true },
      stats: { power: 1.26, speed: 1.12, weight: 0.98, hp: 130, meterRate: 1.14 },
      secret: false,
      quotes: {
        intro: ['Postura primeiro.', 'Isso não vai ficar barato.'],
        win: ['Desfile encerrado.', 'Elegância venceu.'],
        special: ['BOLSADA!', 'SALTO ESCARPIN!', 'CARTEIRA DE GOLPES!'],
        super: ['DEFILE FINAL!!'],
      },
      moves: {
        punch: { dmg: 6, range: 52, startup: 4, active: 4, recovery: 9 },
        kick: { dmg: 9, range: 66, startup: 6, active: 4, recovery: 11 },
      },
      special: {
        name: 'Bolsada Voadora', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 13, w: 26, h: 22, color: '#e8b84a', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Desfile Final', type: 'melee-rush', dmg: 32, hits: 7, visualSheet: id, visualRow: 4 },
    },
  );
  Object.assign(POWERS, {
    [id]: {
      element: 'estilo',
      theme: 'bolsa de mão, escarpins e golpes de desfile',
      powers: [
        Object.assign({
          id: 'flying-handbag', name: 'Bolsada Voadora', slot: 'simple', row: 0,
          kind: 'shot', dmg: 13, speed: 10, stun: 16, cd: 42,
          fx: { meterSlow: 35 }, sfx: 'heavy',
          desc: 'A bolsa voa na cara do rival e atrasa o medidor dele.',
        }, visual(0, '#e8b84a')),
        Object.assign({
          id: 'heel-hop', name: 'Salto Escarpin', slot: 'simple', row: 1,
          kind: 'dash', dmg: 15, speed: 14, stun: 24, cd: 48,
          fx: { bleed: 110 }, sfx: 'dash',
          desc: 'Avanço com escarpin: rasga e deixa o rival SANGRANDO.',
        }, visual(1, '#ff6a6a')),
        Object.assign({
          id: 'wallet-strikes', name: 'Carteira de Golpes', slot: 'charge', meter: 0, row: 2,
          kind: 'pillar', at: 'target', delay: 14, dmg: 20, stun: 32, launch: -7, cd: 70,
          fx: { stun: 12 }, sfx: 'explosion',
          desc: 'Rajada de golpes precisos que enche a barra de tontura do rival.',
        }, visual(2, '#e8b84a')),
        Object.assign({
          id: 'runway-walk', name: 'Passe de Moda', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', at: 'target', time: 110, w: 220, dmg: 0.09, slow: 35, cd: 80,
          fx: { vuln: 60 }, sfx: 'magic',
          desc: 'A passarela domina a área: lentidão e vulnerabilidade.',
        }, visual(3, '#ffb84a')),
        Object.assign({
          id: 'final-runway', name: 'Desfile Final', slot: 'ultimate', row: 4,
          kind: 'rush', dmg: 32, hits: 7, cd: 126,
          fx: { vuln: 70 }, sfx: 'ultimate',
          desc: 'Desfile de socos de perto — cada passo é um golpe.',
        }, visual(4, '#ffd84a')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, {
    estilo: { sheet: id, color: '#e8b84a' },
    [id]: { sheet: id, color: '#e8b84a' },
  });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'ELEGÂNCIA',
      desc: 'Bolsa que voa, escarpin que rasga e um desfile de golpes que deixa o rival vulnerável.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v16.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v17.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V17 — John the Vibe Coder: herdeiro do fuzil, discipulo do Du.
   Inimigo do Lobao. One-For-All style: socos com efeitos variados.
   Arte do dono em arte-fonte/personagens/, recortada por
   tools/integrate_fighter.py. Carregado apos o V16. */
(() => {
  const id = 'john-vibe';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'JOHN THE VIBE CODER',
      title: 'O Herdeiro do Fuzil',
      bio: 'Discípulo do Dev Veterano. Nasceu na periferia de Nexo City, entrou na milícia dev ainda moleque. Sem nenhum dom, só teimosia — herdou as duas pistolas de treino do mestre e a doutrina: disciplina, distância, nunca desperdiçar tiro. Odeia quem rouba o que não construiu. Fala pouco, mira melhor.',
      colors: { skin: '#d4a97e', hair: '#1a1418', shirt: '#e8e4dc', pants: '#1a1a20', shoes: '#101014', accent: '#f0c84a' },
      traits: { veteran: true, dualPistols: true, glowingFist: true, hairStyle: 'short' },
      stats: { power: 1.36, speed: 1.10, weight: 1.05, hp: 140, meterRate: 1.20 },
      secret: false,
      quotes: {
        intro: ['Treino é a única coisa que ninguém te rouba.', 'Dez horas por dia. Sem desculpa.'],
        win: ['Isso foi construído, não herdado.', 'Disciplina vence dom.'],
        special: ['SOCO VIBRACIONAL!', 'CARGA DE FUZIL!', 'MÃO QUE MIRA!'],
        super: ['HERANÇA DO FUZIL!!'],
      },
      moves: {
        punch: { dmg: 7, range: 54, startup: 4, active: 5, recovery: 10 },
        kick: { dmg: 10, range: 68, startup: 6, active: 5, recovery: 12 },
      },
      special: {
        name: 'Soco Vibracional', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 11, dmg: 12, w: 26, h: 22, color: '#f0c84a', shape: 'bolt', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Herança do Fuzil', type: 'melee-rush', dmg: 34, hits: 6, visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'vibe',
      theme: 'socos vibracionais, fuzil herdado e disciplina de aço',
      powers: [
        Object.assign({
          id: 'vibe-punch', name: 'Soco Vibracional', slot: 'simple', row: 0,
          kind: 'shot', dmg: 12, speed: 11, seek: true, stun: 16, cd: 40,
          fx: { shock: 50, vuln: 40 }, sfx: 'heavy',
          desc: 'Soco de energia vibracional AUTO-AIM que eletriza e deixa vulnerável.',
        }, visual(0, '#f0c84a')),
        Object.assign({
          id: 'rifle-charge', name: 'Carga de Fuzil', slot: 'simple', row: 1,
          kind: 'dash', dmg: 17, speed: 15, stun: 26, cd: 46,
          fx: { bleed: 100, burn: 60 }, sfx: 'dash',
          desc: 'Investida com as duas pistolas: SANGRA e QUEIMA no contato.',
        }, visual(1, '#ff8a3a')),
        Object.assign({
          id: 'aim-fist', name: 'Mão que Mira', slot: 'charge', meter: 0, row: 2,
          kind: 'pillar', at: 'target', delay: 12, dmg: 21, stun: 32, launch: -8, cd: 68,
          fx: { paralyze: 40, lock: 50 }, sfx: 'explosion',
          desc: 'Punho de precisão: PARALISA e TRAVA os poderes do alvo.',
        }, visual(2, '#f0c84a')),
        Object.assign({
          id: 'doctrine', name: 'Doutrina do Mestre', slot: 'charge', meter: 1, row: 3,
          kind: 'aura', time: 360, dmgMult: 1.3, speedMult: 1.2, defMult: 0.75, heal: 15, cd: 88,
          sfx: 'shield',
          desc: 'A doutrina do Dev Veterano: +30% dano, +20% velocidade, −25% dano recebido e cura.',
        }, visual(3, '#f0e0a0')),
        Object.assign({
          id: 'rifle-inheritance', name: 'Herança do Fuzil', slot: 'ultimate', row: 4,
          kind: 'rush', dmg: 34, hits: 6, cd: 122,
          fx: { bleed: 120, burn: 100, vuln: 80 }, sfx: 'ultimate',
          desc: 'Sequência de 6 socos com as duas pistolas: sangra, queima e deixa vulnerável.',
        }, visual(4, '#ffaa3a')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    vibe: { sheet: id, color: '#f0c84a' },
    [id]: { sheet: id, color: '#f0c84a' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'HERDEIRO DO FUZIL',
      desc: 'Socos vibracionais que eletrizam, sangram, queimam e paralisam. O treino é a única coisa que ninguém rouba.',
      basic: {},
      ability: {},
    },
  });
})();

/* ================== NIMBO — o Portador Rachado ================== */
(() => {
  const id = 'nimbo';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'NIMBO',
      title: 'O Portador Rachado',
      bio: 'Discípulo de Thales, o Arquiteto. Recebeu uma cópia fraca da Colheita do Ruído — o corpo racha a cada habilidade roubada, veias cinza de energia que se espalham. O prognóstico era apodrecer. O Arquiteto o recolheu não pra curar, mas pra ensinar: o poder de roubar pode devolver o que foi tirado.',
      colors: { skin: '#d8c4b4', hair: '#e8e8e8', shirt: '#1a1a22', pants: '#121218', shoes: '#0c0c10', accent: '#a0a0c0' },
      traits: { crackedVeins: true, longHair: true, tatteredCape: true, harvestCopy: true },
      stats: { power: 1.44, speed: 1.16, weight: 0.96, hp: 142, meterRate: 1.28 },
      secret: false,
      quotes: {
        intro: ['O Ruído me deu isso. Eu não pedi.', 'A deterioração é a minha barra de vida.'],
        win: ['Isso foi devolvido, não roubado.', 'A tempestade responde a controle.'],
        special: [' Rachadura!', 'TEMPESTADE INTERNA!', 'COLHEITA FRACA!'],
        super: ['TEMPESTADE DEVIADA!!'],
      },
      moves: {
        punch: { dmg: 6, range: 52, startup: 4, active: 4, recovery: 9 },
        kick: { dmg: 9, range: 66, startup: 6, active: 4, recovery: 11 },
      },
      special: {
        name: 'Rachadura', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 11, w: 24, h: 20, color: '#a0a0c0', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Tempestade Desviada', type: 'aoe', dmg: 32, radius: 220, visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'ruido',
      theme: 'rachaduras de energia cinza, tempestade interna e a Colheita fraca',
      powers: [
        Object.assign({
          id: 'crack-shot', name: 'Rachadura', slot: 'simple', row: 0,
          kind: 'shot', dmg: 14, speed: 12, seek: true, stun: 18, cd: 36,
          fx: { slow: 40 }, sfx: 'magic',
          desc: 'Projétil de energia cinza AUTO-AIM que desacelera o rival.',
        }, visual(0, '#a0a0c0')),
        Object.assign({
          id: 'internal-storm', name: 'Tempestade Interna', slot: 'simple', row: 1,
          kind: 'dash', dmg: 18, speed: 15, stun: 26, cd: 42,
          fx: { shock: 60, vuln: 60 }, sfx: 'dash',
          desc: 'A tempestade dentro dele explode: avanço que ELETRIZA e deixa VULNERÁVEL.',
        }, visual(1, '#c0c0e0')),
        Object.assign({
          id: 'weak-harvest', name: 'Colheita Fraca', slot: 'charge', meter: 0, row: 2,
          kind: 'steal', time: 540, dmg: 14, cd: 72,
          fx: { blind: 100, lock: 60 }, sfx: 'steal',
          desc: 'Cópia fraca da Colheita: rouba 5 poderes por 8s mas CEGA e TRAVA o próprio uso.',
        }, visual(2, '#8080a0')),
        Object.assign({
          id: 'give-back', name: 'Devolver', slot: 'charge', meter: 1, row: 3,
          kind: 'aura', time: 360, heal: 35, regen: 0.05, dmgMult: 1.3, speedMult: 1.2, defMult: 0.75, cd: 80,
          sfx: 'shield',
          desc: 'O poder ao contrário: DEVOLVE vida e buffa — a tempestade responde a controle.',
        }, visual(3, '#e0e0ff')),
        Object.assign({
          id: 'redirected-storm', name: 'Tempestade Desviada', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 38, stun: 40, launch: -10, radius: 240, cd: 116,
          fx: { paralyze: 30, shock: 120, slow: 80 }, sfx: 'ultimate',
          desc: 'A tempestade é desviada para o alvo: dano massivo + paralisia curta + choque + lentidão.',
        }, visual(4, '#c0c0e0')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    ruido: { sheet: id, color: '#a0a0c0' },
    [id]: { sheet: id, color: '#a0a0c0' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'PORTADOR RACHADO',
      desc: 'Cópia fraca da Colheita que rouba poderes ao custo do próprio corpo — mas aprendeu a devolver.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v17.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v18.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V18 — ÍCARO: o garoto da energia solar que se transforma
   numa raposa espiritual verde/azul. Arte do dono em
   arte-fonte/personagens/ (icaro-*.jpg), recortada por
   tools/integrate_fighter.py. Forma normal + forma TRANSFORMADA
   (icaro-trans.png, ativada pela ultimate). Carregado apos o V17. */
(() => {
  const id = 'icaro';
  const tid = 'icaro-trans';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.files[tid] = `assets/sprites/${tid}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  SPRITE_LAYOUT.perFighter[tid] = Object.assign(SPRITE_LAYOUT.perFighter[tid] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'ÍCARO',
      title: 'O Coração Solar',
      bio: 'Garoto do bairro novo de Nexo City. Descobriu cedo que a energia que corria nas linhas da cidade respondia a ele — treino de rua, caderno de sketches e um segredo: quando o peito esquenta demais, ele vira outra coisa. Uma raposa espiritual verde e azul que não pede licença.',
      colors: { skin: '#e8c39e', hair: '#6a4a28', shirt: '#1a1a20', pants: '#2a4a7a', shoes: '#101014', accent: '#ffd54a' },
      traits: { glowingFist: true, hairStyle: 'short' },
      stats: { power: 1.56, speed: 1.14, weight: 1.0, hp: 142, meterRate: 1.3 },
      secret: false,
      quotes: {
        intro: ['Esquenta, coração.', 'Se eu perder o controle... desvia.'],
        win: ['Ainda tô aprendendo.', 'A raposa quis ganhar, não eu.'],
        special: ['FLECHA SOLAR!', 'ESPIRAL!', 'CÚPULA!'],
        super: ['TRANSFORMAÇÃO SUPREMA!!'],
      },
      moves: {
        punch: { dmg: 7, range: 54, startup: 4, active: 4, recovery: 10 },
        kick: { dmg: 10, range: 68, startup: 6, active: 5, recovery: 12 },
      },
      special: {
        name: 'Flecha Solar', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 12, w: 26, h: 22, color: '#ffd54a', shape: 'bolt', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Transformação Suprema', type: 'transform', visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'energia',
      theme: 'energia solar amarela, espirais e a raposa espiritual verde/azul',
      powers: [
        Object.assign({
          id: 'solar-arrow', name: 'Flecha Solar', transName: 'Flecha Espiritual', slot: 'simple', row: 0,
          kind: 'shot', dmg: 10, speed: 11, seek: true, cd: 36,
          fx: { burn: 80 }, sfx: 'magic',
          desc: 'Flecha de energia solar AUTO-AIM que queima o rival.',
        }, visual(0, '#ffd54a')),
        Object.assign({
          id: 'double-spiral', name: 'Espiral Dupla', transName: 'Espiral da Raposa', slot: 'simple', row: 1,
          kind: 'shot', dmg: 13, speed: 8, pierce: true, multiHit: 2, cd: 58,
          fx: { slow: 90 }, sfx: 'magic',
          desc: 'Espiral dupla que ATRAVESSA o alvo e desacelera.',
        }, visual(1, '#ffb84a')),
        Object.assign({
          id: 'energy-dome', name: 'Cúpula de Energia', transName: 'Cúpula Ancestral', slot: 'charge', meter: 0, row: 2,
          kind: 'aura', time: 380, defMult: 0.5, reflect: true, heal: 12, regen: 0.04, cd: 80,
          sfx: 'shield',
          desc: 'Cúpula que REFLETE projéteis, reduz dano pela metade e regenera.',
        }, visual(2, '#ffe14d')),
        Object.assign({
          id: 'solar-meteor', name: 'Meteoro Solar', transName: 'Cometa Ancestral', slot: 'charge', meter: 1, row: 3,
          kind: 'pillar', at: 'target', delay: 10, dmg: 20, stun: 40, launch: -8, burn: 140, seek: true, cd: 90,
          sfx: 'thunder_cast',
          desc: 'Meteoro solar AUTO-AIM: dano em área, queimadura longa e stun.',
        }, visual(3, '#ff9a2a')),
        Object.assign({
          id: 'supreme-transformation', name: 'Transformação Suprema', transName: 'Despertar da Raposa', slot: 'ultimate', row: 4,
          kind: 'aura', time: 760, transform: 'trans', heal: 32, armor: true, hitDmg: 36, hitRadius: 260,
          dmgMult: 1.5, speedMult: 1.25, invuln: 60, teleportBehind: true, cleanse: true, regen: 0.03,
          cd: 120, sfx: 'ultimate',
          desc: 'TELEPORTE atrás do rival + invulnerabilidade na ativação. Vira a RAPOSA ESPIRITUAL por 12s: +50% de dano, +25% de velocidade, armadura, cura, regeneração e habilidades com a arte transformada. Só ele pode fazer isso.',
        }, visual(4, '#7dff5e')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    energia: { sheet: id, color: '#ffd54a' },
    [id]: { sheet: id, color: '#ffd54a' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'CORAÇÃO SOLAR',
      desc: 'Energia solar que queima e a transformação em raposa espiritual — dano e velocidade dobrados de perigo.',
      basic: {},
      ability: { burn: 40 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v18.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v19.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V19 — DANTE, a Fênix de Nexo City.
   Zoner de dano contínuo: cada chama que ele acende fica na arena, queimando
   e travando o oponente, enquanto ele se cura dentro do próprio fogo
   (Passiva: Fagulha Viva). Arte do dono em arte-fonte/personagens/
   (dante-*.jpg), recortada por tools/integrate_fighter.py. */
(() => {
  const id = 'dante';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'DANTE',
      title: 'A Fênix de Nexo City',
      bio: 'Bombeiro aposentado que sobreviveu a um incêndio que não devia ter sobrevivido — 60% do corpo em cicatrizes de queimadura. Descobriu que o fogo reconhece quem ele não queima: as chamas dele obedecem. Agora luta ouvindo música no fone branco, calmo demais pra quem faz a arena pegar fogo.',
      colors: { skin: '#c8956b', hair: '#2a1a12', shirt: '#1A1216', pants: '#241a20', shoes: '#101014', accent: '#FF7A1A' },
      traits: { headphones: true, fireJacket: true, firefighter: true, scars: true },
      stats: { power: 1.60, speed: 1.14, weight: 1.04, hp: 150, meterRate: 1.34 },
      secret: false,
      quotes: {
        intro: ['O fogo não me queima. Você não é o fogo.', 'Relaxa. Vai doer só o tempo todo.'],
        win: ['Acendeu mais rápido do que apagou.', 'A cozinha fechou.'],
        special: ['ACENDE!', 'SÓ O RASTO!', 'PIÇA DE FOGO!'],
        super: ['RENASCE, FÊNIX!!'],
      },
      moves: {
        punch: { dmg: 7, range: 54, startup: 5, active: 4, recovery: 10 },
        kick: { dmg: 10, range: 66, startup: 6, active: 5, recovery: 12 },
      },
      special: {
        name: 'Bola de Fogo', type: 'projectile', cost: 25,
        proj: { row: 1, speed: 10, dmg: 14, w: 28, h: 24, color: '#FF7A1A', shape: 'orb', visualSheet: id, visualRow: 1 },
      },
      super: { name: 'Renascer das Cinzas', type: 'transform', visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'fogo',
      theme: 'zoner de fogo persistente: poças, muralhas e rastros que queimam e travam',
      powers: [
        Object.assign({
          id: 'incendiary-bang', name: 'Bang Incendiária', slot: 'simple', row: 0,
          kind: 'shot', dmg: 12, speed: 7, arc: true, heavy: true,
          zone: { w: 180, time: 480, dmg: 0.13, burn: 220, slow: 110 },
          cd: 46, sfx: 'fire',
          desc: 'Granada em arco que vira POÇA DE FOGO PERSISTENTE: quem pisar QUEIMA e fica LENTO.',
        }, visual(0, '#FF7A1A')),
        Object.assign({
          id: 'fireball', name: 'Bola de Fogo', slot: 'simple', row: 1,
          kind: 'shot', dmg: 14, speed: 10, seek: false,
          zone: { w: 150, time: 360, dmg: 0.11, burn: 180, slow: 60 },
          fx: { explode: 3 }, cd: 40, sfx: 'fire',
          desc: 'Projétil direto que EXPLODE no impacto e deixa CHAMAS no chão.',
        }, visual(1, '#E8402A')),
        Object.assign({
          id: 'flame-wall', name: 'Muralha de Chamas', slot: 'charge', meter: 0, row: 2,
          kind: 'wall', time: 420, dmg: 12, burn: 200, slow: 90, cd: 58, sfx: 'fire',
          desc: 'Parede vertical de fogo PERSISTENTE: queima e desacelera quem atravessar.',
        }, visual(2, '#FFD24A')),
        Object.assign({
          id: 'flame-dash', name: 'Avanço Flamejante', slot: 'charge', meter: 1, row: 3,
          kind: 'dash', dmg: 15, speed: 16, stun: 24, fireTrail: 300, burn: 160,
          fx: { burn: 140, slow: 60 }, cd: 50, sfx: 'dash',
          desc: 'Investida envolta em fogo — o RASTRO DE CHAMAS fica queimando no chão.',
        }, visual(3, '#FF7A1A')),
        Object.assign({
          id: 'phoenix-rebirth', name: 'Renascer das Cinzas', slot: 'ultimate', row: 4,
          kind: 'aura', time: 660, grant: 'phoenix', armor: true, heal: 18,
          cd: 120, sfx: 'ultimate', /* +10% de força vem do status FÊNIX (dmgMult) */
          desc: 'Deixa um CLONE DE FOGO na arena: se morrer com a Fênix ativa, REVIVE no clone com 40% de vida. Enquanto dura: +10% de força, -10% de recarga e +25% de vampirismo.',
        }, visual(4, '#FFF8E0')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    fênix: { sheet: id, color: '#FF7A1A' },
    [id]: { sheet: id, color: '#FF7A1A' },
  });

  /* STATUS: todo acerto de habilidade do DANTE aplica QUEIMANDO + LENTO —
     o zoner transforma a arena numa cozinha. */
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'FÊNIX DE NEXO CITY',
      desc: 'Zoner de fogo persistente: poças, muralhas e rastros que QUEIMAM e deixam LENTOS; dentro do próprio fogo ele regenera (Fagulha Viva).',
      basic: { burn: 40 },
      ability: { burn: 120, slow: 80 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v19.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v20.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V20 — PONTEIRO, o Relojoeiro Quebrado.
   Controle/tempo: não vence no dano, vence por nunca deixar você agir na
   hora certa. Arte do dono em arte-fonte/personagens/ (ponteiro-*.jpg),
   recortada por tools/integrate_fighter.js. */
(() => {
  const id = 'ponteiro';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'PONTEIRO',
      title: 'O Relojoeiro Quebrado',
      bio: 'Relojoeiro que perdeu a família num acidente e passou 30 anos tentando rebobinar o relógio daquela noite. Enlouqueceu, mas o cubo ciano que ele encontrou fala com ele — e o tempo realmente obedece. A máscara de osso esconde o rosto que ele não quer mais ver.',
      colors: { skin: '#E8E4D8', hair: '#1A1F3A', shirt: '#1A1F3A', pants: '#141830', shoes: '#0e1020', accent: '#00FFFF' },
      traits: { boneMask: true, hood: true, floatingCube: true, gears: true, tall: true },
      stats: { power: 1.34, speed: 0.98, weight: 1.00, hp: 300, meterRate: 1.60 },
      secret: false,
      quotes: {
        intro: ['O tempo é meu cliente mais fiel.', 'Você está atrasado. Sempre esteve.'],
        win: ['O relógio nunca mentiu pra mim.', 'Rebobinado.'],
        special: ['PÊNDULO!', 'ENGRENAGENS!', 'A HORA ERRADA!'],
        super: ['PARE O RELÓGIO!!'],
      },
      moves: {
        punch: { dmg: 6, range: 56, startup: 5, active: 4, recovery: 10 },
        kick: { dmg: 9, range: 70, startup: 7, active: 4, recovery: 12 },
      },
      special: {
        name: 'Pêndulo', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 9, dmg: 11, w: 26, h: 22, color: '#00FFFF', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Parar o Relógio', type: 'freeze', visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'tempo',
      theme: 'controle de tempo: lentidão, congelamento e sentinelas de engrenagem',
      powers: [
        Object.assign({
          id: 'pendulo', name: 'Pêndulo', slot: 'simple', row: 0,
          kind: 'shot', dmg: 11, speed: 9, seek: false, cd: 90,
          fx: { slow: 120 }, sfx: 'magic',
          desc: 'Projétil ciano que aplica 30% de LENTIDÃO por 2 segundos.',
        }, visual(0, '#00FFFF')),
        Object.assign({
          id: 'robo-corda', name: 'Robô de Corda', slot: 'simple', row: 1,
          kind: 'wall', time: 720, dmg: 8, cd: 360, sfx: 'metal',
          desc: 'Invoca sentinela de engrenagem com escudo circular que BLOQUEIA projéteis por 12s.',
        }, visual(1, '#D8A03D')),
        Object.assign({
          id: 'fenda-temporal', name: 'Fenda Temporal', slot: 'charge', meter: 0, row: 2,
          kind: 'dash', dmg: 13, speed: 18, phase: true, iFrames: 14, cd: 240, sfx: 'dash',
          desc: 'Blink curto com rastro ciano — atravessa o rival intangível.',
        }, visual(2, '#00FFFF')),
        Object.assign({
          id: 'ampulheta', name: 'Ampulheta', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', at: 'target', time: 600, w: 210, dmg: 0.08, slow: 60, cd: 300, sfx: 'magic',
          fx: { freeze: 90 },
          desc: 'Armadilha no chão: CONGELA quem pisar por 1,5 segundos.',
        }, visual(3, '#E8E4D8')),
        Object.assign({
          id: 'parar-relogio', name: 'Parar o Relógio', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 22, stun: 45, radius: 300, cd: 1350, sfx: 'ultimate',
          fx: { freeze: 120, paralyze: 120, slow: 150, meterSlow: 150 }, /* nerf nov/2026: 3s -> 2s, dano 30 -> 22 */
          desc: 'CONGELA o oponente por 2 segundos — só Ponteiro age. A hora é dele.',
        }, visual(4, '#00FFFF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    tempo: { sheet: 'arcano', color: '#00FFFF' },
    [id]: { sheet: id, color: '#00FFFF' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'CAMPO LENTO',
      desc: 'Oponentes perto dele sofrem 15% de lentidão SEMPRE; habilidades atrasam, congelam e travam o tempo.',
      basic: {},
      ability: { slow: 90 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v20.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-pack.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* Três lutadores novos. Carrega depois do balanceamento, então os números daqui valem.
   Maximilian é secreto: só entra com código (os códigos não ficam escritos em lugar
   nenhum público — nem README, nem comentário, nem mensagem de erro). */
(() => {
  const frames = Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4]));
  const add = (id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, { frames });
  };
  const visual = (id, row, color) => ({ visualSheet: id + '-fx', visualRow: row, impactSheets: [], impactColor: color });

  add('lia');
  FIGHTERS.push({
    id: 'lia',
    name: 'LIA',
    title: 'A Entregadora do SESI',
    bio: 'Leva encomenda de skate entre a estação de Valinhos e o ginásio. O shape é o projétil. Chega antes do round pensar.',
    colors: { skin: '#e0b090', hair: '#1a120c', shirt: '#111111', pants: '#2a4a9a', shoes: '#f2f2f2', accent: '#f0c040' },
    stats: { power: 1.38, speed: 1.22, weight: 0.92, hp: 300, meterRate: 1.28 },
    secret: false,
    quotes: {
      intro: ['O shape chega antes de você.', 'Valinhos inteira cabe nesse corredor.'],
      win: ['Entrega feita. Sem atraso.', 'O chão era meu.'],
      special: ['Ollie!', 'Grind!', 'Kickflip!'],
      super: ['LINHA DO TREM!!'],
    },
    moves: {
      punch: { dmg: 6, range: 54, startup: 4, active: 3, recovery: 9 },
      kick: { dmg: 8, range: 68, startup: 6, active: 4, recovery: 11 },
    },
  });
  Object.assign(POWERS, {
    lia: {
      element: 'vento',
      theme: 'skate: projétil, avanço e área no chão',
      powers: [
        Object.assign({ id: 'ollie', name: 'Ollie', slot: 'simple', row: 0, kind: 'shot', dmg: 13, speed: 9, cd: 75, sfx: 'whoosh', fx: { slow: 90 }, desc: 'Manda o shape reto. O vento do shape atrasa quem bloqueia.' }, visual('lia', 0, '#f0c040')),
        Object.assign({ id: 'manual', name: 'Manual', slot: 'simple', row: 1, kind: 'dash', dmg: 9, speed: 16, iFrames: 6, cd: 90, sfx: 'dash', fx: { bleed: 120 }, desc: 'Avança por baixo — o asfalto risca quem encosta (sangramento).' }, visual('lia', 1, '#2a4a9a')),
        Object.assign({ id: 'grind', name: 'Grind', slot: 'charge', meter: 0, row: 2, kind: 'zone', at: 'self', time: 240, w: 180, dmg: 0.4, cd: 200, sfx: 'metal', fx: { bleed: 100, slow: 80 }, desc: 'Risca o chão. Quem pisa sangra e fica lento.' }, visual('lia', 2, '#ff7a2a')),
        Object.assign({ id: 'kickflip', name: 'Kickflip', slot: 'charge', meter: 1, row: 3, kind: 'shot', dmg: 16, speed: 8, seek: true, cd: 210, sfx: 'kick', fx: { slow: 100 }, desc: 'O shape gira, busca o alvo e volta com mais peso.' }, visual('lia', 3, '#f0c040')),
        Object.assign({ id: 'linha-do-trem', name: 'Linha do Trem', slot: 'ultimate', row: 4, kind: 'dash', dmg: 34, speed: 22, iFrames: 12, cd: 1100, sfx: 'ultimate', fx: { dizzy: 60 }, desc: 'Cruza a tela na linha do trem. Um hit só — e tontia no impacto.' }, visual('lia', 4, '#ffd27d')),
      ],
    },
  });

  add('nexo');
  FIGHTERS.push({
    id: 'nexo',
    name: 'NEXO',
    title: 'O Rádio do Morro',
    bio: 'Sobe a antena de madrugada e desce com o fone ainda chiando. O sinal atravessa guarda e vira parede.',
    colors: { skin: '#c89870', hair: '#3a2414', shirt: '#1f8a62', pants: '#143028', shoes: '#5a3a22', accent: '#5cffc0' },
    stats: { power: 1.28, speed: 1.06, weight: 1.04, hp: 305, meterRate: 1.12 },
    secret: false,
    quotes: {
      intro: ['Tá me ouvindo? Agora vai ouvir.', 'O morro inteiro está na frequência.'],
      win: ['Sinal limpo. Você caiu fora da área.', 'Pode desligar.'],
      special: ['Ping!', 'Pacote!', 'Firewall!'],
      super: ['ANTENA CHEIA!!'],
    },
    moves: {
      punch: { dmg: 7, range: 58, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 9, range: 66, startup: 7, active: 4, recovery: 12 },
    },
  });
  Object.assign(POWERS, {
    nexo: {
      element: 'raio',
      theme: 'rádio: tiro que persegue, muralha e explosão de sinal',
      powers: [
        Object.assign({ id: 'ping', name: 'Ping', slot: 'simple', row: 0, kind: 'shot', dmg: 9, speed: 9, cd: 90, sfx: 'magic', fx: { shock: 90 }, desc: 'Um pulso curto em linha reta — estática que chicoteia (choque).' }, visual('nexo', 0, '#5cffc0')),
        Object.assign({ id: 'pacote', name: 'Pacote', slot: 'simple', row: 1, kind: 'shot', dmg: 11, speed: 7, seek: true, cd: 100, sfx: 'whoosh', fx: { slow: 110 }, desc: 'Pacote pesado teleguiado. Entrega lenta = alvo lento.' }, visual('nexo', 1, '#1f8a62')),
        Object.assign({ id: 'firewall', name: 'Firewall', slot: 'charge', meter: 0, row: 2, kind: 'shot', dmg: 13, speed: 8, cd: 180, sfx: 'shield', fx: { burn: 140 }, desc: 'Rajada larga de sinal quente. Queima quem atravessa.' }, visual('nexo', 2, '#7de0ff')),
        Object.assign({ id: 'handshake', name: 'Handshake', slot: 'charge', meter: 1, row: 3, kind: 'dash', dmg: 14, speed: 14, cd: 200, sfx: 'dash', fx: { shock: 120, slow: 80 }, desc: 'Fecha a distância — o aperto dá choque e trava o passo.' }, visual('nexo', 3, '#5cffc0')),
        Object.assign({ id: 'antena-cheia', name: 'Antena Cheia', slot: 'ultimate', row: 4, kind: 'blast', at: 'target', dmg: 30, stun: 24, radius: 190, cd: 1100, sfx: 'ultimate', fx: { vertigo: 100, shock: 140 }, desc: 'O morro responde: estouro, vertigem e estática no ar.' }, visual('nexo', 4, '#e8fff6')),
      ],
    },
  });

  add('maximilian');
  FIGHTERS.push({
    id: 'maximilian',
    name: 'MAXIMILIAN',
    title: 'O Mago da Hora',
    bio: 'Relojoeiro de cabelo branco e casaco vinho. O relógio de bolso manda no round. Secreto de propósito: não é para o campeonato normal.',
    colors: { skin: '#f0d2b0', hair: '#f4f4f4', shirt: '#f3e6d0', pants: '#6e2438', shoes: '#5a3a22', accent: '#e0b050' },
    stats: { power: 2.15, speed: 1.34, weight: 1.0, hp: 390, meterRate: 2.2 },
    secret: true,
    quotes: {
      intro: ['A hora é minha. A sua já passou.', 'Fica parado. Eu rebobino o resto.'],
      win: ['Rebobinado.', 'Você chegou tarde demais.'],
      special: ['Engrenagem!', 'Portal!', 'Estilhaço!'],
      super: ['MEIA-NOITE!!'],
    },
    moves: {
      punch: { dmg: 9, range: 64, startup: 4, active: 4, recovery: 8 },
      kick: { dmg: 12, range: 76, startup: 6, active: 5, recovery: 10 },
    },
  });
  Object.assign(POWERS, {
    maximilian: {
      element: 'tempo',
      theme: 'relogio: lentidão, portal e parada total',
      powers: [
        Object.assign({ id: 'relogio', name: 'Relógio', slot: 'simple', row: 0, kind: 'shot', dmg: 18, speed: 11, cd: 50, sfx: 'magic', fx: { slow: 90 }, desc: 'Ponteiro de luz. Aplica lentidão.' }, visual('maximilian', 0, '#3ee0ff')),
        Object.assign({ id: 'engrenagem', name: 'Engrenagem', slot: 'simple', row: 1, kind: 'shot', dmg: 12, speed: 8, seek: true, cd: 80, sfx: 'metal', fx: { bleed: 110 }, desc: 'Engrenagem que persegue e risca (sangramento).' }, visual('maximilian', 1, '#e0b050')),
        Object.assign({ id: 'portal', name: 'Portal', slot: 'charge', meter: 0, row: 2, kind: 'dash', dmg: 18, speed: 20, phase: true, iFrames: 14, cd: 160, sfx: 'dash', fx: { vertigo: 90 }, desc: 'Atravessa o rival intangível — a saída deixa vertigem.' }, visual('maximilian', 2, '#3ee0ff')),
        Object.assign({ id: 'estilhaco', name: 'Estilhaço', slot: 'charge', meter: 1, row: 3, kind: 'blast', at: 'target', dmg: 20, stun: 18, radius: 160, cd: 180, sfx: 'magic', fx: { bleed: 140, slow: 100 }, desc: 'O cubo quebra em cima do alvo: vidro que risca e atrasa.' }, visual('maximilian', 3, '#ffffff')),
        Object.assign({ id: 'rebobinar', name: 'Rebobinar', slot: 'ultimate', row: 4, kind: 'rewind', dmg: 0, cd: 700, sfx: 'ultimate', desc: 'O relógio anda PARA TRÁS: Maximilian volta 3 segundos no tempo — vida e posição restauradas.' }, visual('maximilian', 4, '#ffd27d')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    lia: { sheet: 'arcane', color: '#f0c040' },
    nexo: { sheet: 'lightning', color: '#5cffc0' },
    maximilian: { sheet: 'arcane', color: '#3ee0ff' },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-pack.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-kaue.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — KAUÊ, o Campeão da Quadra.
   Arte do dono em arte-fonte/kaue-personagem/ (recortada para
   assets/sprites/kaue.png). Pedido: nível do BHM e Dante PRA CIMA.
   Arquétipo: boxeador de rua — pressão constante, status em tudo. */
(() => {
  const id = 'kaue';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { block: 0.7, crouch: 0.7, cpunch: 0.75, ckick: 0.75, hit: 0.8, special: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'KAUÊ',
      title: 'O Campeão da Quadra',
      bio: 'Campeão de boxe da quadra de Valinhos. Treina de madrugada com o som do ginásio vazando pela fresta. O "1" na regata não é vaidade: é aviso.',
      colors: { skin: '#8a5a3a', hair: '#1a120c', shirt: '#f2f2f2', pants: '#111111', shoes: '#e8e8e8', accent: '#f0c040' },
      traits: { afro: true, glasses: true, jersey: true },
      stats: { power: 1.74, speed: 1.28, weight: 1.08, hp: 164, meterRate: 1.50 },
      secret: false,
      quotes: {
        intro: ['A quadra é minha casa.', 'Você treina? Eu moro aqui.'],
        win: ['O "1" não é sorte.', 'Volta pro treino.'],
        special: ['JAB!', 'GANCHO!', 'COMBO DA QUADRA!'],
        super: ['K.O. SUPREMO!!'],
      },
      moves: {
        punch: { dmg: 9, range: 62, startup: 3, active: 4, recovery: 8 },
        kick: { dmg: 13, range: 76, startup: 5, active: 4, recovery: 9 },
      },
      special: {
        name: 'Jab Duplo', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 12, w: 26, h: 22, color: '#f0c040', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'K.O. Supremo', type: 'blast', visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'terra',
      theme: 'boxe de rua: jabs em série, gancho que atordoa e o K.O. da quadra',
      powers: [
        Object.assign({
          id: 'jab-duplo', name: 'Jab Duplo', slot: 'simple', row: 0,
          kind: 'shot', dmg: 14, speed: 10, count: 3, spread: 0.09, cd: 60, sfx: 'punch',
          fx: { bleed: 100 },
          desc: 'Dois jabs direto do treinamento — o segundo risca o corte.',
        }, visual(0, '#f0c040')),
        Object.assign({
          id: 'gancho', name: 'Gancho', slot: 'simple', row: 1,
          kind: 'blast', at: 'target', dmg: 28, stun: 26, radius: 220, cd: 85, sfx: 'heavy',
          fx: { vertigo: 90 },
          desc: 'O gancho que fecha o olho de todo rival da quadra (vertigem).',
        }, visual(1, '#ff8a3b')),
        Object.assign({
          id: 'corda-de-pular', name: 'Corda de Pular', slot: 'charge', meter: 0, row: 2,
          kind: 'zone', at: 'self', time: 300, w: 240, dmg: 0.22, cd: 180, sfx: 'whoosh',
          fx: { slow: 90, bleed: 80 },
          desc: 'A corda varre o chão: quem entra fica lento e sangrando.',
        }, visual(2, '#7dff9a')),
        Object.assign({
          id: 'sombra', name: 'Sombra', slot: 'charge', meter: 1, row: 3,
          kind: 'dash', dmg: 24, speed: 19, iFrames: 10, cd: 150, sfx: 'dash',
          fx: { shock: 110 },
          desc: 'Treino de sombra: atravessa o rival — o choque do ombro desliga o passo.',
        }, visual(3, '#9adcff')),
        Object.assign({
          id: 'ko-supremo', name: 'K.O. Supremo', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 78, stun: 60, radius: 330, cd: 1100, sfx: 'ultimate',
          fx: { vertigo: 120, bleed: 200, slow: 140 },
          desc: 'A sequência completa da madrugada. Quem toma, vai ao chão da quadra.',
        }, visual(4, '#ffd27d')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, {
    terra: { sheet: 'arcano', color: '#f0c040' },
    [id]: { sheet: id, color: '#f0c040' },
  });

  /* boxeador de pressao: encadeia como o BHM */
  POWERS[id].spamProfile = 'chain';

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'SANGUE NO OLHO',
      desc: 'Boxeador de pressão: tudo que acerta deixa status — sangramento, vertigem, lentidão e choque.',
      basic: {},
      ability: { bleed: 80 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-kaue.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-jess.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — JESS, a QA Tester.
   Ficha do dono: zoner técnica, a mais frágil do roster (paga pelos
   projéteis), melhor dash, dano individual baixo, aposta na distância.
   "Jess ganha o jogo cedo ou perde o jogo tarde." */
(() => {
  const id = 'jess';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.85, walk: 0.85, jump: 0.85, crouch: 0.7, punch: 0.85, kick: 0.85, cpunch: 0.75, ckick: 0.75, jpunch: 0.85, jkick: 0.85, block: 0.7, special: 0.8, hit: 0.8, ko: 0.8, win: 0.75 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'JESS',
      title: 'A QA Tester',
      bio: 'QA de verdade: reproduz, isola e fecha. A jaqueta violeta é o uniforme, o ✓ verde é o veredito. Zona a tela com asserts e pune quem entra desligado.',
      colors: { skin: '#FFE8D0', hair: '#F5D76E', shirt: '#FFFFFF', pants: '#1E2A5A', shoes: '#F5F5F5', accent: '#7C3AED' },
      traits: { ponytail: true, glasses: true },
      stats: { power: 1.18, speed: 1.30, weight: 0.85, hp: 159, meterRate: 1.36 },
      secret: false,
      quotes: {
        intro: ['Mais um bug pra fechar.', 'Coverage 100%. Você, 0%.'],
        win: ['Reproduzido, corrigido, fechado.', 'Marcar como resolvido.'],
        special: ['TO BE!', 'ASSERT!', 'MOCK!'],
        super: ['DALTONIC MODE!!'],
      },
      moves: {
        punch: { dmg: 7, range: 52, startup: 4, active: 4, recovery: 8 },   /* jab: encadeia */
        kick: { dmg: 12, range: 66, startup: 8, active: 4, recovery: 10 },  /* cruzado */
      },
      special: {
        name: 'To Be', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 10, w: 26, h: 22, color: '#52D273', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Daltonic Mode', type: 'buff', visualSheet: id, visualRow: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'terra',
      theme: 'qa: asserts, mocks, coverage e a ultimate que drena as cores',
      powers: [
        Object.assign({
          id: 'to-be', name: 'To Be', slot: 'simple', row: 0,
          kind: 'shot', dmg: 10, speed: 10, cd: 55, sfx: 'magic',
          fx: { vuln: 240 },
          desc: 'Projétil assert (✓ verde). Aplica ASSERTION FAILED: +10% de dano recebido por 4s.',
        }, visual(0, '#52D273')),
        Object.assign({
          id: 'mock', name: 'Mock', slot: 'simple', row: 1,
          kind: 'shot', dmg: 12, speed: 9, seek: true, cd: 80, sfx: 'magic',
          desc: 'Clone holograma cinza que repete o ÚLTIMO especial do oponente, com 75% do dano dele.',
        }, visual(1, '#9AA3B2')),
        Object.assign({
          id: 'watch-mode', name: 'Watch Mode', slot: 'charge', meter: 0, row: 2,
          kind: 'dash', dmg: 6, speed: 18, iFrames: 10, cd: 110, sfx: 'dash',
          desc: 'Hot reload: cancela a recovery num dash curto. 1x por combo.',
        }, visual(2, '#9ADCFF')),
        Object.assign({
          id: 'snapshot', name: 'Snapshot', slot: 'charge', meter: 1, row: 3,
          kind: 'blast', at: 'target', dmg: 14, stun: 20, radius: 150, cd: 160, sfx: 'heavy',
          fx: { freeze: 48 },
          desc: 'Flash de câmera: stun se o oponente estiver no ar ou em recovery.',
        }, visual(3, '#FFFFFF')),
        Object.assign({
          id: 'daltonic', name: 'Daltonic Mode', slot: 'ultimate', row: 4,
          kind: 'daltonic', dmg: 0, cd: 900, sfx: 'ultimate',
          desc: 'Por 6s o oponente vê tudo em cinza e turvo (gás rosa), fica lento constante e com os botões de movimento e de poder invertidos; Jess converte 25% do dano em vida.',
        }, visual(4, '#F0C24B')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#52D273' } });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'ASSERTION FAILED',
      desc: 'Zoner técnica: projéteis que marcam, dash que cancela e a ultimate que drena as cores do rival.',
      basic: {},
      ability: { vuln: 240 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-jess.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-dev-virado.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — DEV VIRADO, "O Que Virou a Noite".
   Ficha do dono: rushdown velocista puro, o mais rápido do roster — TODO ataque
   forte dele é um dash. Entra, corta, sai. Caneta esferográfica branca como
   punhal. Passiva "Última Caneca": abaixo de 25% de vida fica +15% mais rápido
   e os dashes custam 5f a menos (hooks lowHpSpeed/lowHpDash no fighter.js). */
(() => {
  const id = 'dev-virado';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.85, walk: 0.88, jump: 0.85, crouch: 0.72, punch: 0.85, kick: 0.88, cpunch: 0.75, ckick: 0.78, jpunch: 0.85, jkick: 0.85, special: 0.85, hit: 0.82, block: 0.75, ko: 0.8, win: 0.85 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'DEV VIRADO',
      title: 'O Que Virou a Noite',
      bio: 'Rushdown velocista puro: o mais rápido do roster e todo ataque forte dele é um dash. Pele pálida, olhos arregalados de olheira, moletom teal manchado de café e a caneta branca na mão direita, segurada como punhal. Entra, corta, sai — e se errar o dash, apanha.',
      colors: { skin: '#F2E3D5', hair: '#14100E', shirt: '#0F766E', pants: '#3A3F45', shoes: '#7A5230', accent: '#5EEAD4' },
      traits: {},
      stats: { power: 1.0, speed: 1.55, weight: 0.82, hp: 163, meterRate: 1.15 },
      secret: false,
      quotes: {
        intro: ['Já virou a noite. Você não.', 'Na minha máquina funciona.'],
        win: ['Deploy feito. Sem teste. Achismo.', 'Rollback? Nunca ouvi falar.'],
        lose: ['Rollback...', 'Era pra funcionar na minha máquina...'],
        taunt: ['Na minha máquina funciona.'],
        special: ['Commit!', 'Push!', 'Merge!'],
        super: ['DEPLOY! DE SEXTA! À NOITE!'],
      },
      moves: {
        punch: { dmg: 8, range: 50, startup: 4, active: 4, recovery: 8 },   /* canetada (jab): encadeia 2x */
        kick: { dmg: 14, range: 62, startup: 8, active: 4, recovery: 12 },  /* chute frontal; agachado = rasteira */
      },
      special: {
        name: 'Commit Push', type: 'melee-rush', dmg: 16, hits: 1,
        proj: { speed: 0, dmg: 16, w: 30, h: 30, color: '#ff2d55', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Deploy de Sexta à Noite', type: 'melee-rush', dmg: 20, hits: 5 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'terra',
      theme: 'dev virado: 4 dashes de alto risco (custo baixo, recovery longo se errar) + ult de deploy em sexta à noite',
      spamProfile: 'chain',
      powers: [
        Object.assign({
          id: 'commit-push', name: 'Commit Push', slot: 'simple', row: 0,
          kind: 'dash', dmg: 16, speed: 20, cd: 70, whiffRecovery: 20, sfx: 'dash',
          fx: { bleed: 180, vuln: 120 },
          desc: 'Dash cortante com rastro vermelho: 16 de dano + sangramento (3s) + alvo VULNERÁVEL (+20% dano, 2s). Errou? recovery longo.',
        }, visual(0, '#ff2d55')),
        Object.assign({
          id: 'rebase', name: 'Rebase', slot: 'simple', row: 1,
          kind: 'rush', hits: 2, dmg: 17, teleport: true, cd: 115, whiffRecovery: 20, sfx: 'dash',
          fx: { blind: 90 },
          desc: 'Dois dashes encadeados automáticos: ~34 de dano massivo e a tela do oponente fica turva por 1,5s.',
        }, visual(1, '#7dd3fc')),
        Object.assign({
          id: 'force-merge', name: 'Force Merge', slot: 'simple', row: 2,
          kind: 'dash', dmg: 20, speed: 22, stun: 30, kx: 12, cd: 95, whiffRecovery: 20, sfx: 'heavy',
          fx: { shock: 30 },
          desc: 'Investida de ombro: 20 de dano + knockback forte + atordoamento de 0,5s.',
        }, visual(2, '#fbbf24')),
        Object.assign({
          id: 'hotfix', name: 'Hotfix', slot: 'simple', row: 3,
          kind: 'dash', dmg: 18, speed: 14, stun: 24, launch: -9, cd: 125, whiffRecovery: 20, sfx: 'heavy',
          fx: { vuln: 240 },
          desc: 'Uppercut lançador: 18 de dano, joga o oponente pro ar; enquanto cai ele fica VULNERÁVEL (+20% dano).',
        }, visual(3, '#f87171')),
        Object.assign({
          id: 'deploy-sexta', name: 'Deploy de Sexta à Noite', slot: 'ultimate', row: 4,
          kind: 'rush', hits: 5, dmg: 20, teleport: true, cd: 150, sfx: 'ultimate',
          fx: { bleed: 36000, explode: 3 },
          desc: 'Sequência de 5 dashes com afterimages (~100 de dano se tudo conectar, o oponente atravessa a tela) terminando em explosão. Aplica sangramento permanente (até o fim da luta).',
        }, visual(4, '#ffe14d')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#ff2d55' } });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'ÚLTIMA CANECA',
      desc: 'Rushdown puro: todo ataque forte é um dash de alto risco. Abaixo de 25% de vida, +15% de velocidade e dashes custam 5f a menos (pânico de deadline).',
      basic: {},
      ability: {},
      chainBonus: 1,      /* canetada encadeia 2x */
      lowHpSpeed: 1.15,   /* Última Caneca: +15% speed abaixo de 25% */
      lowHpDash: true,    /* Última Caneca: dashes -5f de cooldown abaixo de 25% */
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-dev-virado.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-milena.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — MILENA, "A Janela de Erro".
   Arte do dono (arte-fonte/milena-personagem/): cabelo roxo, jaqueta branca com detalhes
   pretos, calça preta, tênis branco e bastão verde; tema de janelas de
   alerta/erro do sistema. Zoner de suporte: projétil de alerta, varredura com
   o bastão, dash intangível e ult que derruba a "tela azul" no rival. */
(() => {
  const id = 'milena';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.85, walk: 0.85, jump: 0.85, crouch: 0.72, punch: 0.85, kick: 0.85, cpunch: 0.75, ckick: 0.75, jpunch: 0.85, jkick: 0.85, special: 0.85, hit: 0.8, block: 0.75, ko: 0.8, win: 0.85 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'MILENA',
      title: 'A Janela de Erro',
      bio: 'Cabelo roxo, jaqueta branca e o bastão verde na mão: ela aparece quando o sistema chia. Zoner de suporte que joga janelas de alerta no rival, varre com o bastão e, na ultimate, derruba a tela azul inteira em cima dele.',
      colors: { skin: '#F5DFC8', hair: '#7C3AED', shirt: '#F5F5F5', pants: '#17171C', shoes: '#EDEDED', accent: '#7DFF5E' },
      traits: {},
      stats: { power: 1.12, speed: 1.08, weight: 1.0, hp: 170, meterRate: 1.15 },
      secret: false,
      quotes: {
        intro: ['Erro 404: resistência não encontrada.', 'Alerta do sistema: invasor detectado.'],
        win: ['Sistema restaurado. O bug era você.', 'Patch aplicado com sucesso.'],
        lose: ['Conexão perdida...', 'Erro fatal: eu caí.'],
        taunt: ['Esse alerta é pra você.'],
        special: ['Alerta!', 'Bug encontrado!'],
        super: ['TELA AZUL DE KERNEL!!'],
      },
      moves: {
        punch: { dmg: 7, range: 56, startup: 5, active: 4, recovery: 10 },  /* bastonada (jab) */
        kick: { dmg: 11, range: 66, startup: 8, active: 4, recovery: 12 },   /* chute frontal */
      },
      special: {
        name: 'Alerta do Sistema', type: 'projectile', cost: 25,
        proj: { speed: 9, dmg: 10, w: 26, h: 22, color: '#FFE14D', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Tela Azul de Kernel', type: 'blast', dmg: 30, radius: 260 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'terra',
      theme: 'milena: janelas de alerta e erro — projétil que slow, varredura de bastão, dash intangível e ult tela azul (kernel panic)',
      powers: [
        Object.assign({
          id: 'alerta', name: 'Alerta do Sistema', slot: 'simple', row: 0,
          kind: 'shot', dmg: 10, speed: 9, cd: 55, sfx: 'magic',
          fx: { slow: 100, vuln: 150 },
          desc: 'Janela de alerta amarela (projétil). Aplica LENTO por ~1,7s + VULNERÁVEL (+20% dano, 2,5s) no impacto.',
        }, visual(0, '#FFE14D')),
        Object.assign({
          id: 'varredura-verde', name: 'Varredura Verde', slot: 'simple', row: 1,
          kind: 'blast', at: 'target', dmg: 16, stun: 30, radius: 170, cd: 100, sfx: 'heavy',
          fx: { chill: 180 },
          desc: 'Giro do bastão verde no alvo: 16 de dano + stun + GELANDO (dano extra de fogo/choque, ~3s).',
        }, visual(1, '#7DFF5E')),
        Object.assign({
          id: 'fuga-do-erro', name: 'Fuga do Erro', slot: 'simple', row: 2,
          kind: 'dash', dmg: 10, speed: 18, phase: true, iFrames: 12, cd: 55, sfx: 'dash',
          fx: { vuln: 90 },
          desc: 'Dash azul intangível (12f de invuln) atravessando o rival: 10 de dano + VULNERÁVEL por 1,5s.',
        }, visual(2, '#5EB8FF')),
        Object.assign({
          id: 'erros-em-cascata', name: 'Erros em Cascata', slot: 'charge', meter: 0, row: 3,
          kind: 'rain', count: 5, dmg: 14, cd: 120, sfx: 'hazard',
          fx: { glitch: 140, blind: 100, poison: 160 },
          desc: 'Cinco janelas de erro caem no rival: dano + TRAVAMENTO (~2,3s) + CEGO (~1,7s) + VENENO (~2,7s).',
        }, visual(3, '#FF4B4B')),
        Object.assign({
          id: 'tela-azul', name: 'Tela Azul de Kernel', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 30, stun: 40, radius: 260, kernel: true, cd: 150, sfx: 'ultimate',
          fx: { bleed: 300, blind: 60 },
          desc: 'KERNEL PANIC no rival: 30 de dano + stun + tela azul (BSOD) + SANGRAMENTO (~5s) + CEGO (~1s).',
        }, visual(4, '#3B6CFF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#7DFF5E' } });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'ALERTA DO SISTEMA',
      desc: 'Zoner de suporte com debuffs em cascata: alerta (lento + vulnerável), bastão (stun + gelando), dash intangível (vulnerável), chuva de erros (travamento + cego + veneno) e a ult tela azul (BSOD + sangramento + cego).',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-milena.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-kira.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — KIRA, "A Marteleira".
   Arte do dono (arte-fonte/milena-personagem/Kira personagem/): cabelo azul longo,
   casaco preto com detalhes brancos, saia, botas e um martelo azul com
   simbolo de seta. Bruiser pesado: pancada de martelo que atordoa, muralha
   azul que reduz dano, investida com o martelo e ult de marteladas em
   sequencia terminando em explosao. Todas as poses olham pra direita. */
(() => {
  const id = 'kira';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.92, walk: 0.92, jump: 0.9, crouch: 0.78, punch: 0.92, kick: 0.95, cpunch: 0.8, ckick: 0.82, jpunch: 0.9, jkick: 0.9, special: 0.92, hit: 0.88, block: 0.82, ko: 0.85, win: 0.92 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'KIRA',
      title: 'A Marteleira',
      bio: 'Cabelo azul longo, casaco preto e o martelo azul com simbolo de seta na mão: bruiser pesada que resolve no impacto. Pancadas que atordoam, muralha azul que segura o tranco e uma ultimate de marteladas que termina em explosão.',
      colors: { skin: '#F5DFC8', hair: '#1E3A8A', shirt: '#14141C', pants: '#1C1C26', shoes: '#2A2A35', accent: '#3B82F6' },
      traits: {},
      stats: { power: 1.25, speed: 0.95, weight: 1.25, hp: 200, meterRate: 1.0 },
      secret: false,
      quotes: {
        intro: ['Martelo carregado. Vamos resolver no impacto.', 'A seta do meu martelo aponta pra sua cara.'],
        win: ['Impacto confirmado.', 'Cabeça de martelo não perdoa.'],
        lose: ['...meu martelo pesa demais hoje.', 'Preciso recalibrar a mira.'],
        taunt: ['Vem pro alcance do martelo.'],
        special: ['MARRETADA!', 'Impacto!'],
        super: ['MARTELADA FINAL!!'],
      },
      moves: {
        punch: { dmg: 9, range: 58, startup: 5, active: 4, recovery: 10 },   /* jab com o cabo do martelo */
        kick: { dmg: 14, range: 72, startup: 9, active: 4, recovery: 13 },   /* giro do martelo (alcance maior) */
      },
      special: {
        name: 'Marretada', type: 'melee-rush', dmg: 14, hits: 1,
        proj: { speed: 0, dmg: 14, w: 34, h: 34, color: '#3B82F6', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Martelada Final', type: 'melee-rush', dmg: 16, hits: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'metal',
      theme: 'kira: marteleira tank — marretada que racha o ar (quake), muralha azul tank, gancho que puxa o rival, chuva de explosões e ult de marteladas',
      powers: [
        Object.assign({
          id: 'marretada', name: 'Marretada', slot: 'simple', row: 0,
          kind: 'quake', range: 170, dmg: 20, lock: 34, kx: 20, launch: -8, cd: 95, sfx: 'explosion',
          fx: { shock: 50 },
          desc: 'Martelada que racha o ar: 20 de dano, trava o rival (freeze ~0,6s), arremessa longe e deixa ELETRIZADO.',
        }, visual(0, '#3B82F6')),
        Object.assign({
          id: 'muralha-azul', name: 'Muralha Azul', slot: 'simple', row: 1,
          kind: 'aura', time: 300, defMult: 0.5, heal: 15, cd: 140, sfx: 'magic',
          desc: 'Escudo azul de impacto: reduz 50% do dano por 5s e cura 15 HP na hora.',
        }, visual(1, '#5EB8FF')),
        Object.assign({
          id: 'gancho-do-martelo', name: 'Gancho do Martelo', slot: 'simple', row: 2,
          kind: 'pull', range: 380, dmg: 10, stun: 46, cd: 80, sfx: 'dash',
          fx: { vuln: 120, shock: 40 },
          desc: 'Gancho que puxa o rival até perto de você: 10 de dano + stun + VULNERÁVEL + ELETRIZADO.',
        }, visual(2, '#93C5FD')),
        Object.assign({
          id: 'erupcao', name: 'Erupção', slot: 'charge', meter: 0, row: 3,
          kind: 'rain', count: 6, dmg: 24, cd: 120, sfx: 'explosion',
          fx: { burn: 160, shock: 80 },
          desc: 'Seis explosões de martelo caem no rival (~24 de dano): QUEIMANDO (~2,7s) + ELETRIZADO.',
        }, visual(3, '#F59E0B')),
        Object.assign({
          id: 'martelada-final', name: 'Martelada Final', slot: 'ultimate', row: 4,
          kind: 'rush', hits: 4, dmg: 18, teleport: true, cd: 150, whiffRecovery: 20, sfx: 'ultimate',
          fx: { explode: 3, shock: 160, vuln: 240 },
          desc: 'Sequencia de 4 marteladas que empurra o rival pela tela terminando em explosao: ELETRIZADO + VULNERAVEL (+20% dano, 4s).',
        }, visual(4, '#FFD24D')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#3B82F6' } });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'A MARTELEIRA',
      desc: 'Bruiser tank: marretada em área que trava e arremessa, muralha azul (-50% dano + cura), gancho que puxa o rival para perto e ult de marteladas em sequência. stun x1,2.',
      basic: {},
      ability: {},
      stunMult: 1.2,   /* martelo atordoa mais que o normal */
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-kira.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-cracker.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — CRACKER, "O Hacker".
   Arte do dono (arte-fonte/pitoco-pet/.../Craker-personagem/): cabelo verde, oculos,
   roupa preta com detalhes verdes, tenis e um laptop de tela verde na mao.
   Zoner/rush hibrido tematico de invasao: pacote que envenena, exploit que
   expoe (vuln), blink de invasao, jaula de quarentena, chuva de requisicoes (DDoS) e
   ult rootkit que trava os poderes do rival. */
(() => {
  const id = 'cracker';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.88, walk: 0.88, jump: 0.86, crouch: 0.74, punch: 0.88, kick: 0.9, cpunch: 0.76, ckick: 0.78, jpunch: 0.86, jkick: 0.86, special: 0.88, hit: 0.84, block: 0.78, ko: 0.82, win: 0.88 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'CRACKER',
      title: 'O Hacker',
      bio: 'Cabelo verde, oculos e o laptop de tela verde na mão: entra no sistema do rival sem pedir permissão. Pacote que envenena, exploit que expõe, dash intangível de invasão e a ultimate rootkit que trava tudo do oponente.',
      colors: { skin: '#F5DFC8', hair: '#1FA83C', shirt: '#101018', pants: '#181822', shoes: '#EDEDED', accent: '#39FF6A' },
      traits: {},
      stats: { power: 1.1, speed: 1.12, weight: 0.95, hp: 175, meterRate: 1.1 },
      secret: false,
      quotes: {
        intro: ['Sistema aberto. Entra.', 'Sua rede não me aguenta.'],
        win: ['Acesso concedido.', 'Backup corrompido com sucesso.'],
        lose: ['Conexão recusada...', 'O firewall me pegou.'],
        taunt: ['Vai rodar meu exploit?'],
        special: ['EXECUTANDO!', 'Injetando pacote!'],
        super: ['ROOTKIT ATIVADO!!'],
      },
      moves: {
        punch: { dmg: 8, range: 54, startup: 5, active: 4, recovery: 9 },   /* tecladaço (jab) */
        kick: { dmg: 12, range: 64, startup: 8, active: 4, recovery: 12 },  /* chute com o laptop fechado */
      },
      special: {
        name: 'Pacote Suspeito', type: 'melee-rush', dmg: 13, hits: 1,
        proj: { speed: 0, dmg: 13, w: 28, h: 28, color: '#39FF6A', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Rootkit', type: 'melee-rush', dmg: 15, hits: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'veneno',
      theme: 'cracker: hacker de controle — pacote venenoso (shot), roubo de kit (steal), blink (teleporte), quarentena (jaula/zona) e ult DDoS massivo (barrage)',
      powers: [
        Object.assign({
          id: 'pacote-suspeito', name: 'Pacote Suspeito', slot: 'simple', row: 0,
          kind: 'shot', dmg: 9, speed: 11, cd: 50, sfx: 'magic',
          fx: { poison: 140, slow: 60 },
          desc: 'Projétil verde de dados: 9 de dano + VENENO (~2,3s) + LENTO.',
        }, visual(0, '#39FF6A')),
        Object.assign({
          id: 'roubo-de-dados', name: 'Roubo de Dados', slot: 'simple', row: 1,
          kind: 'steal', range: 150, dmg: 8, time: 420, blockable: true, cd: 95, sfx: 'steal',
          fx: { glitch: 120 },
          desc: 'Invasão a curta distância: 8 de dano e ROUBA O KIT do rival por 7s (você usa os poderes dele) + TRAVAMENTO na tela.',
        }, visual(1, '#FFD24D')),
        Object.assign({
          id: 'blink', name: 'Blink', slot: 'simple', row: 2,
          kind: 'shadowport', burstDmg: 14, cd: 70, sfx: 'magic',
          fx: { glitch: 60 },
          desc: 'Teleporte hacker: some e reaparece atrás (ou em cima) do rival; cair em cima dá 14 de dano + TRAVAMENTO.',
        }, visual(2, '#4AE3FF')),
        Object.assign({
          /* id mantido ('firewall') pra nao quebrar perfis/testes; o nome mudou:
             hacker nao queima ninguem — ele ISOLA o rival numa jaula de codigo. */
          id: 'firewall', name: 'Quarentena', slot: 'charge', meter: 0, row: 3,
          kind: 'zone', time: 320, dmg: 0.12, slow: 50, cd: 120, sfx: 'hazard', zoneTall: 1.35,
          fx: { lock: 24, glitch: 90 },
          desc: 'Jaula de código no rival por ~5s: dano contínuo + LENTO + SEM PODERES enquanto estiver preso lá dentro.',
        }, visual(3, '#B9FF4A')),
        Object.assign({
          id: 'ddos-massivo', name: 'DDoS Massivo', slot: 'ultimate', row: 4,
          kind: 'barrage', count: 12, dmg: 3, seek: true, cd: 150, sfx: 'ultimate',
          fx: { lock: 150, glitch: 200, blind: 120 },
          desc: '12 pacotes teleguiados caem no rival (~36 de dano): rival fica SEM PODERES (~2,5s) + TRAVAMENTO + CEGO.',
        }, visual(4, '#FF6AFF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#39FF6A' } });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'MALWARE',
      desc: 'Hacker de controle: pacote venenoso de longe, rouba o kit do rival de perto, blink pra trás do alvo, jaula de quarentena e ult DDoS massivo (lock + glitch + cego).',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-cracker.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-rafael.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — RAFAEL, "A Lâmina Pesada".
   Arte do dono (arte-fonte/pitoco-pet/Rafael-personagem/): cabelo loiro curto, outfit
   verde-escuro sem manga com armadura preta e uma arma preta pesada
   (espadona) segurada com as duas maos. Bruiser lento e pesado: cada golpe
   causa muito dano e debuffs; abaixo de 35% de vida entra em FÚRIA e causa
   ainda mais dano (hook lowHpRage). Todas as poses olham pra direita. */
(() => {
  const id = 'rafael';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    poseScale: { idle: 0.95, walk: 0.95, jump: 0.92, crouch: 0.8, punch: 0.95, kick: 0.98, cpunch: 0.82, ckick: 0.85, jpunch: 0.92, jkick: 0.92, special: 0.95, hit: 0.9, block: 0.85, ko: 0.88, win: 0.95 },
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: [], impactColor: color,
  });

  FIGHTERS.push(
    {
      id,
      name: 'RAFAEL',
      title: 'O Fixer de Night City',
      bio: 'Cabelo loiro, chrome preto sobre roupa verde e arma pesada nas duas mãos — o fixer de Night City. Monofio corta de longe, o dash overclocka, e com pouca vida o sistema entra em OVERCLOCK: +25% de dano.',
      colors: { skin: '#F5DFC8', hair: '#E8C95A', shirt: '#1E4D2B', pants: '#101014', shoes: '#2A2A32', accent: '#C0392B' },
      traits: {},
      stats: { power: 1.3, speed: 0.85, weight: 1.3, hp: 210, meterRate: 0.95 },
      secret: false,
      quotes: {
        intro: ['Night City não perdoa quem hesita.', 'Meu chrome não falha.'],
        win: ['Serviço entregue. Pago em eddies.', 'Seu ICE não me aguentou.'],
        lose: ['...sistema superaqueceu.', 'Vou fazer um tune-up e volto.'],
        taunt: ['Vem pro alcance do monofio.'],
        special: ['MONOFIO!', 'QUICKHACK!'],
        super: ['QUEBRA-ICE!!'],
      },
      moves: {
        punch: { dmg: 10, range: 60, startup: 6, active: 4, recovery: 12 },  /* coronhada da arma (jab) */
        kick: { dmg: 15, range: 74, startup: 10, active: 4, recovery: 14 },  /* chute com a arma de lado */
      },
      special: {
        name: 'Monofio', type: 'melee-rush', dmg: 15, hits: 1,
        proj: { speed: 0, dmg: 15, w: 36, h: 36, color: '#C0392B', shape: 'orb', visualSheet: id, visualRow: 0 },
      },
      super: { name: 'Quebra-ICE', type: 'melee-rush', dmg: 18, hits: 4 },
    },
  );

  Object.assign(POWERS, {
    [id]: {
      element: 'electric',
      theme: 'rafael cyberpunk (James Norris): monofio beam que sangra, soco de chassi em área, dash de overclock, chuva de estilhaços e ult Quebra-ICE (quake de tela inteira)',
      powers: [
        Object.assign({
          id: 'corte-espectral', name: 'Monofio', slot: 'simple', row: 0,
          kind: 'beam', range: 270, dmg: 16, stun: 26, launch: -6, cd: 90, sfx: 'heavy',
          fx: { bleed: 140 },
          desc: 'Fio mono que corta horizontalmente (270px): 16 de dano + stun + SANGRAMENTO (~2,3s).',
        }, visual(0, '#C0392B')),
        Object.assign({
          id: 'slam-no-chao', name: 'Soco de Chassi', slot: 'simple', row: 1,
          kind: 'blast', at: 'self', dmg: 14, stun: 30, radius: 210, cd: 110, sfx: 'explosion',
          fx: { shock: 40, slow: 100 },
          desc: 'Espadona no chao: dano em area ao redor (14) + ELETRIZADO + LENTO.',
        }, visual(1, '#FFD24D')),
        Object.assign({
          id: 'investida-brutal', name: 'Dash de Overclock', slot: 'simple', row: 2,
          kind: 'dash', dmg: 16, speed: 15, stun: 30, kx: 14, cd: 90, whiffRecovery: 20, sfx: 'dash',
          fx: { vuln: 150 },
          desc: 'Dash overclockado: 16 de dano + stun + knockback forte + VULNERÁVEL (2,5s). Errou? recovery longo.',
        }, visual(2, '#5EB8FF')),
        Object.assign({
          id: 'chuva-de-laminas', name: 'Chuva de Estilhaços', slot: 'charge', meter: 0, row: 3,
          kind: 'rain', count: 6, dmg: 22, cd: 130, sfx: 'hazard',
          fx: { bleed: 160, slow: 80 },
          desc: 'Seis laminas caem no rival (~22 de dano): SANGRAMENTO (~2,7s) + LENTO.',
        }, visual(3, '#FFB03B')),
        Object.assign({
          id: 'impacto-devastador', name: 'Quebra-ICE', slot: 'ultimate', row: 4,
          kind: 'quake', screen: true, both: true, range: 460, dmg: 42, lock: 40, kx: 26, launch: -12, cd: 150, sfx: 'ultimate',
          fx: { explode: 3, bleed: 240, vuln: 200 },
          desc: 'ULT: slam que racha a TELA inteira (até 460px): 42 de dano inbloqueável + trava + arremessa + explosão + SANGRAMENTO (~4s) + VULNERÁVEL.',
        }, visual(4, '#FF5A3C')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#C0392B' } });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'OVERCLOCK DO FIXER',
      desc: 'Fixer cyberpunk: monofio beam longo que sangra, soco de chassi em área, dash de overclock e ult Quebra-ICE que racha a tela (inbloqueável). Passivas: ESQUIVA 15% com efeito SANDEVISTAN (slowmo + rastro ciano) + OVERCLOCK abaixo de 35% de vida: +25% dano.',
      basic: {},
      ability: {},
      lowHpRage: 1.25,   /* OVERCLOCK: +25% dano abaixo de 35% de vida */
      dodge: 0.15,       /* ESQUIVA DO FIXER: 15% dos golpes/projecteis desviam sozinhos (pesado e lento, compensa na defesa) */
      sandevistan: true, /* esquiva aciona efeito Sandevistan: slowmo + flash ciano + rastro */
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-rafael.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-cyber-v2.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — CYBER-PSICOPATA v2 (nov/2026).
   Arte nova do dono (arte-fonte/personagens/Ciber v2 *.jpg):
     poses   -> tools/integrate_fighter.py cyber-psicopata
     poderes -> tools/build_ciber_fx.py (atlas animado + explosao de impacto)
   Carregado DEPOIS de todas as camadas antigas de balanceamento (v9..v13) e
   ANTES do balance-v14: o kit aqui e definitivo (nada de "tone" por cima) e
   o multiplicador de FORCA do v14 continua valendo pros stats. */
(() => {
  const id = 'cyber-psicopata';
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v63-ciber';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* acessorio: cabeca medida pelo tronco (sprites.js _headScanBody) */
    accHide: ['jump', 'jkick', 'ko'],
  });

  const f = FIGHTERS.find((x) => x.id === id);
  if (f) {
    f.title = 'O Enforcement de SLA';
    f.bio = '96% máquina, 4% humano: um brutamontes de chrome com visor vermelho, punho hidráulico, canhão de plasma no braço e pod de mísseis. Lento pra começar, impossível de parar depois — e quando entra em Ciberneurose, pega fogo.';
    f.stats = { power: 1.5, speed: 1.26, weight: 1.12, hp: 160, meterRate: 1.4 };
    f.quotes = {
      intro: ['Contrato assinado. Bônus garantido.', 'Seu uptime acabou.'],
      win: ['SLA cumprido.', 'Peça nova já encomendada.'],
      lose: ['Falha crítica... reiniciando...', 'Garantia vencida.'],
      taunt: ['Vem. Eu tenho armadura.'],
      special: ['CANHÃO DE PLASMA!', 'BOMBARDEIO ANTI-HACKER!', 'CHUTE FOGUETE!', 'PISÃO SÍSMICO!'],
      super: ['CIBERNEUROSE!!'],
    };
  }

  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['cyber-psicopata-hit'], impactColor: color,
  });

  POWERS[id] = {
    element: 'chrome',
    theme: 'canhão de plasma, mísseis teleguiados, chute foguete, pisão sísmico e ciberneurose em chamas',
    powers: [
      Object.assign({
        id: 'canhao-plasma', name: 'Canhão de Plasma', slot: 'simple', row: 0,
        kind: 'shot', dmg: 15, speed: 12, big: true, cd: 46, sfx: 'fire',
        fx: { burn: 120 },
        desc: 'O braço vira canhão: bola de plasma pesada que QUEIMA.',
      }, visual(0, '#ff6a1c')),
      Object.assign({
        id: 'antihacker-bombing', name: 'Bombardeio Anti-Hacker', slot: 'simple', row: 1,
        kind: 'barrage', dmg: 7, count: 6, homing: 0.45, seek: true, stun: 16, cd: 54, sfx: 'explosion',
        fx: { burn: 90, meterSlow: 40 },
        desc: '6 mísseis teleguiados do pod do ombro: explodem, QUEIMAM e o EMP atrasa o medidor do rival.',
      }, visual(1, '#ff8a2a')),
      Object.assign({
        id: 'rocket-kick', name: 'Chute Foguete', slot: 'charge', meter: 0, row: 2,
        kind: 'dash', dmg: 22, speed: 17, stun: 34, cd: 58, sfx: 'dash',
        fx: { launch: -12, burn: 80 },
        desc: 'Propulsor ligado: atravessa a arena num rastro azul e LANÇA o rival com onda de choque.',
      }, visual(2, '#4aa8ff')),
      Object.assign({
        id: 'pisao-sismico', name: 'Pisão Sísmico', slot: 'charge', meter: 1, row: 3,
        kind: 'pillar', at: 'target', big: true, dmg: 24, stun: 30, launch: -10, delay: 22, cd: 80, sfx: 'explosion',
        fx: { slow: 90, vuln: 90 },
        desc: 'Pisa tão forte que o chão estoura embaixo do rival: LANÇA, deixa LENTO e VULNERÁVEL.',
      }, visual(3, '#ffb02a')),
      Object.assign({
        id: 'cyberneurosis', name: 'Ciberneurose', slot: 'ultimate', row: 4,
        kind: 'aura', time: 600, grant: 'overclock', speedMult: 1.3, dmgMult: 1.35, defMult: 0.8, heal: 20, regen: 0.03,
        hitDmg: 20, hitRadius: 260, hitStun: 40, cd: 120, sfx: 'ultimate', auraScale: 2.45, auraDy: -26,
        desc: 'Explode em chamas ao ativar (dano em volta) e passa 10s em fúria: esquiva de habilidades, +força, +velocidade e menos dano recebido.',
      }, visual(4, '#ff2035')),
    ],
  };

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'TANK DE PRESSÃO',
      desc: 'Pesado e resistente: plasma e mísseis de longe, chute foguete e pisão sísmico de perto; na Ciberneurose vira uma fornalha.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-cyber-v2.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-lyra.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — LYRA, a Maga do JavaScript (nov/2026).
   Arte do dono (arte-fonte/personagens/Maga JS *.jpg): elfa de cabelo
   prateado, manto azul com bordado dourado e cajado com o orbe {}.
     poses   -> tools/integrate_fighter.py lyra
     poderes -> tools/build_lyra_fx.py (atlas animado + circulo/impacto extra)
   Zoner de controle: arrow function de longe, Promise.all em leque, Event
   Loop que prende o rival, try/catch que devolve projetil e a ULT EXCLUSIVA
   "Stack Overflow": estoura a pilha do rival — todos os poderes dele entram
   em recarga e as barras de carga caem pela metade. */
(() => {
  const id = 'lyra';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v65-lyra';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* acessorio: cabeca medida pelo tronco (sprites.js _headScanBody) */
    accHide: ['kick', 'win'],
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['lyra-extra'], impactColor: color,
  });

  FIGHTERS.push({
    id,
    name: 'LYRA',
    title: 'A Maga do JavaScript',
    bio: 'Elfa que aprendeu magia lendo a especificação do ECMAScript inteira. O cajado guarda um orbe { } que compila feitiço em tempo de execução: arrow functions, promessas em paralelo e um event loop que prende qualquer um. Quando ela perde a paciência, a pilha do rival estoura.',
    colors: { skin: '#F7E2D2', hair: '#E6E6F2', shirt: '#2B2F8C', pants: '#23266E', shoes: '#6B3F22', accent: '#FFC83D' },
    traits: { longHair: true, elfEars: true, staff: true },
    stats: { power: 1.12, speed: 1.08, weight: 0.9, hp: 150, meterRate: 1.25 },
    secret: false,
    quotes: {
      intro: ['const vitoria = await voce.cair();', 'Tudo é objeto. Inclusive você.'],
      win: ['return vitoria;', 'Promise resolvida.'],
      lose: ['undefined is not a function...', 'Esqueci o await...'],
      taunt: ['typeof voce === "bug"'],
      special: ['=> ARROW FUNCTION!', 'PROMISE.ALL!', 'EVENT LOOP!', 'TRY... CATCH!'],
      super: ['STACK OVERFLOW!!'],
    },
    moves: {
      punch: { dmg: 7, range: 70, startup: 5, active: 4, recovery: 10 },   /* estocada com o cajado */
      kick: { dmg: 11, range: 82, startup: 8, active: 5, recovery: 13 },   /* giro do cajado (arco) */
    },
    special: {
      name: 'Arrow Function', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 13, dmg: 11, w: 28, h: 18, color: '#FFC83D', shape: 'bolt', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'Stack Overflow', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'arcano',
      theme: 'javascript: arrow function, Promise.all, event loop, try/catch e o stack overflow',
      powers: [
        Object.assign({
          id: 'arrow-function', name: 'Arrow Function', slot: 'simple', row: 0,
          kind: 'shot', dmg: 11, speed: 13, cd: 48, sfx: 'magic',
          fx: { burn: 80 },
          desc: 'Cometa "=>" de fogo arcano: rápido, QUEIMA.',
        }, visual(0, '#FFC83D')),
        Object.assign({
          id: 'promise-all', name: 'Promise.all', slot: 'simple', row: 1,
          kind: 'shot', count: 3, spread: 0.22, dmg: 5, speed: 11, seek: true, cd: 62, sfx: 'magic',
          fx: { slow: 50 },
          desc: '3 setas roxas em paralelo que seguem o rival: cada uma deixa LENTO.',
        }, visual(1, '#A47BFF')),
        Object.assign({
          id: 'event-loop', name: 'Event Loop', slot: 'charge', meter: 0, row: 2,
          kind: 'zone', time: 300, dmg: 0.09, slow: 60, cd: 110, sfx: 'hazard',
          fx: { meterSlow: 60 },
          desc: 'Vórtice de ampulhetas no rival por ~5s: dano contínuo, LENTO e o medidor dele carrega devagar.',
        }, visual(2, '#6E5BFF')),
        Object.assign({
          id: 'try-catch', name: 'try { } catch', slot: 'charge', meter: 1, row: 3,
          kind: 'aura', time: 240, reflect: true, defMult: 0.7, heal: 10, cd: 120, sfx: 'shield',
          desc: 'Escudo hexagonal { } por 4s: DEVOLVE projéteis, reduz o dano recebido e cura um pouco.',
        }, visual(3, '#FFB04A')),
        Object.assign({
          id: 'stack-overflow', name: 'Stack Overflow', slot: 'ultimate', row: 4,
          kind: 'stackoverflow', dmg: 9, hits: 3, cd: 150, sfx: 'ultimate',
          desc: 'EXCLUSIVA: círculo de runas prende o rival e 3 raios caem nele. A pilha estoura: todos os poderes dele entram em recarga e as barras de carga caem pela metade.',
        }, visual(4, '#7DE0FF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#FFC83D' } });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'CALL STACK',
      desc: 'Zoner de controle: projéteis rápidos, setas teleguiadas, vórtice que prende, escudo que devolve e a ult que zera os poderes do rival.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-lyra.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-larper.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — LARPER, a toxicologista de rua (veneno), nov/2026.
   Arte do dono (arte-fonte/personagens/Larper *.jpg): tranças com pontas
   verdes, mascara de gas, traje tatico preto com linhas verdes e cartuchos
   de gas na cintura.
     poses   -> tools/integrate_fighter.py larper
     poderes -> tools/build_larper_fx.py (atlas animado + nuvem/impacto extra)
   Pressao de veneno: tudo dela deixa o rival ENVENENADO; a granada e a ult
   deixam nuvem toxica no chao pra fechar espaco. */
(() => {
  const id = 'larper';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v66-larper';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* acessorio: cabeca medida pelo tronco (sprites.js _headScanBody) */
    accHide: ['hit', 'ko'],
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['larper-extra'], impactColor: color,
  });

  FIGHTERS.push({
    id,
    name: 'LARPER',
    title: 'A Toxicologista',
    bio: 'Ninguém sabe o rosto dela: só a máscara de gás e os olhos verdes acesos. Carrega cartuchos de toxina na cintura e transforma qualquer arena num laboratório a céu aberto. Respira fundo? Melhor não.',
    colors: { skin: '#7A4A2E', hair: '#141414', shirt: '#121612', pants: '#0E120E', shoes: '#0B0D0B', accent: '#9DFF2E' },
    traits: { gasMask: true, braids: true, toxinCanisters: true },
    stats: { power: 1.1, speed: 1.16, weight: 0.98, hp: 160, meterRate: 1.2 },
    secret: false,
    quotes: {
      intro: ['Respira fundo. Vai.', 'Esse ar já é meu.'],
      win: ['Área contaminada.', 'Devia ter trazido máscara.'],
      lose: ['O filtro... entupiu...', 'Vazamento no traje...'],
      taunt: ['Sente esse cheiro?'],
      special: ['BOLA TÓXICA!', 'GRANADA DE GÁS!', 'GARRA ÁCIDA!', 'POÇA CORROSIVA!'],
      super: ['NUVEM DA MORTE!!'],
    },
    moves: {
      punch: { dmg: 8, range: 56, startup: 5, active: 4, recovery: 9 },
      kick: { dmg: 12, range: 68, startup: 8, active: 5, recovery: 12 },
    },
    special: {
      name: 'Bola Tóxica', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 11, dmg: 10, w: 26, h: 26, color: '#9DFF2E', shape: 'orb', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'Nuvem da Morte', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'veneno',
      theme: 'veneno: bola tóxica, granada de gás, garras ácidas, poça corrosiva e a nuvem da morte',
      powers: [
        Object.assign({
          id: 'bola-toxica', name: 'Bola Tóxica', slot: 'simple', row: 0,
          kind: 'shot', dmg: 10, speed: 11, poison: 150, cd: 48, sfx: 'magic',
          fx: { poison: 150 },
          desc: 'Orbe de toxina: ENVENENA (~2,5s).',
        }, visual(0, '#9DFF2E')),
        Object.assign({
          id: 'granada-gas', name: 'Granada de Gás', slot: 'simple', row: 1,
          kind: 'shot', dmg: 8, speed: 9, arc: true, cd: 70, sfx: 'explosion', poison: 120,
          zone: { key: 'fx2:larper-extra', row: 0, w: 170, time: 180, dmg: 0.06, poison: 120, slow: 30 },
          desc: 'Granada que estoura numa nuvem de gás no chão: ENVENENA e deixa LENTO quem fica dentro.',
        }, visual(1, '#7CE61E')),
        Object.assign({
          id: 'garra-acida', name: 'Garra Ácida', slot: 'charge', meter: 0, row: 2,
          kind: 'dash', dmg: 18, speed: 16, stun: 26, cd: 70, sfx: 'dash',
          fx: { poison: 160, bleed: 90 },
          desc: 'Investida com garras de ácido: ENVENENA e deixa SANGRANDO.',
        }, visual(2, '#B6FF4A')),
        Object.assign({
          id: 'poca-corrosiva', name: 'Poça Corrosiva', slot: 'charge', meter: 1, row: 3,
          kind: 'zone', time: 300, dmg: 0.1, slow: 50, poison: 150, cd: 110, sfx: 'hazard',
          fx: { vuln: 60 },
          desc: 'Poça de ácido embaixo do rival por ~5s: dano contínuo, VENENO, LENTO e VULNERÁVEL.',
        }, visual(3, '#8BF02A')),
        Object.assign({
          id: 'nuvem-da-morte', name: 'Nuvem da Morte', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 30, stun: 34, launch: -8, cd: 150, sfx: 'ultimate',
          fx: { poison: 320, slow: 140, blind: 100 },
          zoneAfter: { key: 'fx2:larper-extra', row: 0, w: 260, time: 260, dmg: 0.09, poison: 160, slow: 40 },
          desc: 'Caveira de gás explode no rival: VENENO forte, LENTO e CEGO — e a nuvem tóxica fica no chão por ~4s.',
        }, visual(4, '#9DFF2E')),
      ],
    },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'CONTAMINAÇÃO',
      desc: 'Tudo dela envenena: orbe de toxina de longe, granada e poça que fecham o espaço, garra ácida de perto e a nuvem da morte na ult.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-larper.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-jester.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — JESTER, o Bobo da Corte (nov/2026).
   Arte do dono (arte-fonte/personagens/Jester *.jpg): bobo de chapéu de
   guizos, gola dourada, roupa vinho com losangos, malabares de ✓ e ✗.
     poses   -> tools/integrate_fighter.py jester
     poderes -> tools/build_jester_fx.py (atlas animado + extra de impacto)
   Pedido do dono: ataques bem diferentes, cada um com um efeito que ATRAPALHA
   e IRRITA o rival — tela embaçada, tela girando, controle que mexe sozinho,
   poderes travados e, na ult exclusiva, os botões de poder EMBARALHADOS. */
(() => {
  const id = 'jester';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v67-jester';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* acessorio: cabeca medida pelo tronco (sprites.js _headScanBody) */
    accHide: ['jump', 'jpunch', 'jkick', 'ko'],
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['jester-extra'], impactColor: color,
  });

  FIGHTERS.push({
    id,
    name: 'JESTER',
    title: 'O Bobo da Corte',
    bio: 'Aprovou seu PR com um ✓ e reprovou com um ✗ no mesmo segundo. O bobo da corte não quer ganhar: quer te ver errando. Torta na cara, sino na orelha, pirulito hipnótico e um code review que trava tudo — e no grande final, nenhum botão faz o que devia.',
    colors: { skin: '#F8F2EC', hair: '#1A1212', shirt: '#7A1222', pants: '#8A1426', shoes: '#141014', accent: '#FFD23A' },
    traits: { jesterHat: true, bells: true, clownNose: true },
    stats: { power: 1.15, speed: 1.15, weight: 0.95, hp: 160, meterRate: 1.3 },
    secret: false,
    quotes: {
      intro: ['Vamos brincar?', 'Seu PR? Reprovado. Hahaha!'],
      win: ['A plateia amou!', 'Erro seu, risada minha.'],
      lose: ['A piada... era eu...', 'Ninguém riu...'],
      taunt: ['Aperta o botão... qualquer um!'],
      special: ['TORTA NA CARA!', 'DING DONG!', 'OLHA O PIRULITO!', 'CODE REVIEW: ✗!'],
      super: ['GRANDE FINAL!!'],
    },
    moves: {
      punch: { dmg: 7, range: 56, startup: 5, active: 4, recovery: 9 },   /* empurrão com a luva */
      kick: { dmg: 11, range: 68, startup: 7, active: 5, recovery: 11 },  /* chute de corrida */
    },
    special: {
      name: 'Torta na Cara', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 10, dmg: 9, w: 30, h: 22, color: '#FFD23A', shape: 'orb', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'Grande Final', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'caos',
      theme: 'bobo da corte: torta, sino, pirulito hipnótico, code review ✗ e o grande final que embaralha os botões',
      powers: [
        Object.assign({
          id: 'torta-na-cara', name: 'Torta na Cara', slot: 'simple', row: 0,
          kind: 'shot', dmg: 9, speed: 10, cd: 52, sfx: 'whoosh',
          fx: { blind: 160, slow: 50 },
          desc: 'Torta voadora: o rival fica CEGO (tela embaçada) e LENTO.',
        }, visual(0, '#FFD23A')),
        Object.assign({
          id: 'sino-do-bobo', name: 'Sino do Bobo', slot: 'simple', row: 1,
          kind: 'blast', at: 'target', dmg: 10, stun: 18, launch: 0, cd: 74, sfx: 'magic',
          fx: { vertigo: 200, dizzy: 40 },
          desc: 'Sino toca na orelha do rival: VERTIGEM (a tela dele gira) e fica TONTO.',
        }, visual(1, '#FFC23A')),
        Object.assign({
          id: 'pirulito-hipnotico', name: 'Pirulito Hipnótico', slot: 'charge', meter: 0, row: 2,
          kind: 'shot', dmg: 8, speed: 11, boomerang: true, cd: 80, sfx: 'whoosh',
          fx: { shock: 160 },
          desc: 'Bastão listrado que vai e VOLTA: quem leva fica ELETRIZADO (os controles mexem sozinhos).',
        }, visual(2, '#FF4F6A')),
        Object.assign({
          id: 'code-review', name: 'Code Review ✗', slot: 'charge', meter: 1, row: 3,
          kind: 'barrage', dmg: 3, count: 5, seek: true, cd: 110, sfx: 'hazard',
          fx: { lock: 70, meterSlow: 150 },
          desc: '5 bolas ✗ teleguiadas: cada uma deixa o rival SEM PODERES e com o MEDIDOR LENTO.',
        }, visual(3, '#FF3B3B')),
        Object.assign({
          id: 'grande-final', name: 'Grande Final', slot: 'ultimate', row: 4,
          kind: 'jesterfinale', dmg: 26, shuffle: 480, cd: 150, sfx: 'ultimate',
          desc: 'EXCLUSIVA: marretada com explosão e chuva de confete. Os BOTÕES DE PODER do rival ficam EMBARALHADOS por 8s (1-5 viram outros poderes) + TRAVAMENTO.',
        }, visual(4, '#FF4FD8')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#FFD23A' } });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'PALHAÇADA',
      desc: 'Cada golpe atrapalha de um jeito: cega, gira a tela, mexe nos controles, trava os poderes e, na ult, embaralha os botões do rival.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-jester.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-domador.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — DOMADOR DE PGADMIN (nov/2026).
   Arte do dono (arte-fonte/personagens/Domador *.jpg): mestre de picadeiro
   de cartola e bigode, casaca azul com dragonas douradas, chicote vermelho
   e o ELEFANTE AZUL do PostgreSQL flutuando no ombro.
     poses   -> tools/integrate_fighter.py domador
     poderes -> tools/build_domador_fx.py (atlas animado + extra)
   Peso-pesado de controle: chicote rapido, query arremessada, estouro do
   elefante, indice B-tree que prende e a ult PISAO DO ELEFANTE com onda de
   choque no chao. */
(() => {
  const id = 'domador';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v68-domador';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* acessorio: cabeca medida pelo tronco (sprites.js _headScanBody) */
    accHide: ['jump', 'jpunch', 'ko'],
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['domador-extra'], impactColor: color,
  });

  FIGHTERS.push({
    id,
    name: 'DOMADOR',
    title: 'O Domador de pgAdmin',
    bio: 'Respeitável público! O mestre do picadeiro domou o elefante mais teimoso do mundo: o PostgreSQL. Com um estalo do chicote o banco obedece — queries voam, índices brotam do chão e, no grande número, a pata do elefante desce do céu.',
    colors: { skin: '#E8B48E', hair: '#151010', shirt: '#14204A', pants: '#101A3C', shoes: '#0C0C10', accent: '#4FB4FF' },
    traits: { topHat: true, mustache: true, whip: true, elephantPet: true },
    stats: { power: 1.2, speed: 1.02, weight: 1.12, hp: 170, meterRate: 1.15 },
    secret: false,
    quotes: {
      intro: ['Respeitável público!', 'O elefante obedece. E você?'],
      win: ['Aplausos para o elefante!', 'COMMIT. Fim do espetáculo.'],
      lose: ['O elefante... fugiu do picadeiro...', 'Deadlock no picadeiro...'],
      taunt: ['SELECT * FROM aplausos;'],
      special: ['CHICOTADA!', 'QUERY NA CARA!', 'ESTOURO DO ELEFANTE!', 'ÍNDICE B-TREE!'],
      super: ['PISÃO DO ELEFANTE!!'],
    },
    moves: {
      punch: { dmg: 8, range: 58, startup: 6, active: 4, recovery: 10 },
      kick: { dmg: 13, range: 70, startup: 9, active: 5, recovery: 13 },
    },
    special: {
      name: 'Chicotada', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 15, dmg: 10, w: 30, h: 20, color: '#FFC34D', shape: 'bolt', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'Pisão do Elefante', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'agua',
      theme: 'postgres: chicote, query arremessada, estouro do elefante, índice B-tree e o pisão do elefante',
      powers: [
        Object.assign({
          id: 'chicotada', name: 'Chicotada', slot: 'simple', row: 0,
          kind: 'shot', dmg: 10, speed: 15, cd: 44, sfx: 'whoosh',
          fx: { vuln: 90, dizzy: 24 },
          desc: 'Estalo do chicote: rápido, deixa o rival VULNERÁVEL e TONTO por um instante.',
        }, visual(0, '#FFC34D')),
        Object.assign({
          id: 'query-arremessada', name: 'Query Arremessada', slot: 'simple', row: 1,
          kind: 'shot', dmg: 13, speed: 10, big: true, cd: 66, sfx: 'heavy',
          fx: { slow: 90, meterSlow: 80 },
          desc: 'Arremessa um cilindro do banco: pesado, deixa LENTO e com o MEDIDOR LENTO (consulta travada).',
        }, visual(1, '#4FB4FF')),
        Object.assign({
          id: 'estouro-elefante', name: 'Estouro do Elefante', slot: 'charge', meter: 0, row: 2,
          kind: 'dash', dmg: 22, speed: 15, stun: 30, cd: 70, sfx: 'dash',
          fx: { launch: -10 },
          desc: 'O elefante azul dispara pela arena e ATROPELA o rival, jogando ele pra cima.',
        }, visual(2, '#5AC8FF')),
        Object.assign({
          id: 'indice-btree', name: 'Índice B-Tree', slot: 'charge', meter: 1, row: 3,
          kind: 'pillar', at: 'target', dmg: 14, stun: 20, launch: 0, delay: 18, trap: 70, cd: 100, sfx: 'magic',
          fx: { slow: 60 },
          desc: 'Uma árvore B-tree brota embaixo do rival e PRENDE ele nas raízes (~1s) + LENTO.',
        }, visual(3, '#7AD8FF')),
        Object.assign({
          id: 'pisao-elefante', name: 'Pisão do Elefante', slot: 'ultimate', row: 4,
          kind: 'blast', at: 'target', dmg: 30, stun: 36, launch: -12, cd: 150, sfx: 'ultimate',
          fx: { vuln: 180, slow: 120 },
          zoneAfter: { key: 'fx2:domador-extra', row: 0, w: 280, time: 200, dmg: 0.06, slow: 50 },
          desc: 'O elefante invocado pisa no rival: dano pesado, LANÇA, VULNERÁVEL + LENTO, e a onda de choque fica no chão (~3s).',
        }, visual(4, '#4FB4FF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#4FB4FF' } });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'PICADEIRO',
      desc: 'Peso-pesado de controle: chicote rápido, query que trava o medidor, elefante que atropela, B-tree que prende e o pisão do elefante na ult.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-domador.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-miko.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — MIKO, a sacerdotisa (nov/2026). Arte do dono
   (arte-fonte/personagens/Miko *.jpg): kimono branco, hakama vermelho, gohei
   e ofudas. poses -> tools/integrate_fighter.py miko; poderes ->
   tools/build_miko_fx.py. Controle sagrado: selo que paralisa, flecha que
   atravessa, barreira kekkai, portal torii e a ult exclusiva KITSUNE que
   PURIFICA (tira os buffs do rival e limpa os debuffs dela). */
(() => {
  const id = 'miko';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v71-miko';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true, /* gohei/ofuda em volta da cabeca */
    accHide: ['ko', 'kick', 'jkick'],
  });
  const visual = (row, color) => ({ visualSheet: id, visualRow: row, impactSheets: ['miko-extra'], impactColor: color });

  FIGHTERS.push({
    id,
    name: 'MIKO',
    title: 'A Sacerdotisa do Santuário',
    bio: 'Guardiã do santuário da colina: com o gohei e uma pilha de ofudas ela sela qualquer bug, ergue barreiras e abre portais pelos torii. Quando a raposa de nove caudas responde ao chamado, nenhum buff do rival sobrevive.',
    colors: { skin: '#F8E0CC', hair: '#120E12', shirt: '#F4F2EE', pants: '#B4161E', shoes: '#6B4422', accent: '#FFD27D' },
    traits: { longHair: true, gohei: true, ofuda: true },
    stats: { power: 1.1, speed: 1.12, weight: 0.9, hp: 155, meterRate: 1.25 },
    secret: false,
    quotes: {
      intro: ['O santuário está protegido.', 'Que os espíritos me guiem.'],
      win: ['Purificado.', 'Que a paz volte ao santuário.'],
      lose: ['O selo... rompeu...', 'Perdão, kami-sama...'],
      taunt: ['Seu bug já tem selo.'],
      special: ['OFUDA!', 'HAMAYA!', 'KEKKAI!', 'PORTAL TORII!'],
      super: ['KITSUNE, VENHA!!'],
    },
    moves: {
      punch: { dmg: 7, range: 58, startup: 5, active: 4, recovery: 9 },
      kick: { dmg: 12, range: 72, startup: 8, active: 5, recovery: 12 },
    },
    special: { name: 'Ofuda Selante', type: 'projectile', cost: 25, proj: { row: 0, speed: 11, dmg: 9, w: 24, h: 30, color: '#FFE89A', shape: 'orb', visualSheet: id, visualRow: 0 } },
    super: { name: 'Kitsune de Nove Caudas', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'arcano',
      theme: 'santuario: ofuda que sela, hamaya, barreira kekkai, portal torii e a kitsune que purifica',
      powers: [
        Object.assign({ id: 'ofuda-selante', name: 'Ofuda Selante', slot: 'simple', row: 0, kind: 'shot', dmg: 9, speed: 11, cd: 54, sfx: 'magic', fx: { paralyze: 36 },
          desc: 'Pergaminho sagrado que SELA o rival: fica PARALISADO por um instante.' }, visual(0, '#FFE89A')),
        Object.assign({ id: 'hamaya', name: 'Hamaya', slot: 'simple', row: 1, kind: 'shot', dmg: 12, speed: 17, pierce: true, cd: 60, sfx: 'whoosh', fx: { vuln: 90 },
          desc: 'Flecha sagrada muito rápida que ATRAVESSA e deixa VULNERÁVEL.' }, visual(1, '#FFC23A')),
        Object.assign({ id: 'kekkai', name: 'Kekkai', slot: 'charge', meter: 0, row: 2, kind: 'wall', time: 300, dmg: 10, cd: 100, sfx: 'shield',
          desc: 'Ergue uma barreira de ofudas na frente: BLOQUEIA projéteis e empurra quem estiver colado.' }, visual(2, '#E8C27A')),
        Object.assign({ id: 'portal-torii', name: 'Portal Torii', slot: 'charge', meter: 1, row: 3, kind: 'shadowport', burstDmg: 16, cd: 80, sfx: 'magic', fx: { dizzy: 30 },
          desc: 'Some num torii e reaparece atrás (ou em cima) do rival; caindo em cima: 16 de dano + TONTO.' }, visual(3, '#FF6A3A')),
        Object.assign({ id: 'kitsune', name: 'Kitsune de Nove Caudas', slot: 'ultimate', row: 4, kind: 'kitsune', dmg: 28, heal: 12, cd: 150, sfx: 'ultimate',
          desc: 'EXCLUSIVA: a raposa sagrada ataca e PURIFICA — o rival perde TODOS os buffs (aura, armadura, reflexo, overclock...) e a Miko limpa os próprios debuffs e cura um pouco.' }, visual(4, '#FFF2C4')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#FFE89A' } });
  Object.assign(SIGNATURES, { [id]: { trait: 'SANTUÁRIO', desc: 'Selo que paralisa, flecha que atravessa, barreira, portal e a kitsune que apaga os buffs do rival.', basic: {}, ability: {} } });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-miko.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-kuno.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — KUNO, a kunoichi (nov/2026). Arte do dono
   (arte-fonte/personagens/Kuno *.jpg): ninja de preto com detalhes roxos,
   mascara, rabo de cavalo e kunais. poses -> tools/integrate_fighter.py kuno;
   poderes -> tools/build_kuno_fx.py. Assassina rapida e escorregadia: kunais
   em leque que sangram, lamina lunar que atravessa o rival intangivel, passo
   das sombras (some e aparece atras), bomba de fumaca que cega e a ult
   exclusiva que ROUBA a ultimate do rival. */
(() => {
  const id = 'kuno';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v72-kuno';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true,
    accHide: ['ko', 'jump'],
  });
  const visual = (row, color) => ({ visualSheet: id, visualRow: row, impactSheets: ['kuno-extra'], impactColor: color });

  FIGHTERS.push({
    id,
    name: 'KUNO',
    title: 'A Kunoichi das Sombras',
    bio: 'Ninguém viu ela entrar. Kunais em leque, uma lâmina lunar que passa através de você e uma bomba de fumaça na hora certa. No golpe final, o dragão das mil lâminas leva até a sua ultimate embora.',
    colors: { skin: '#F2D6C2', hair: '#1A1420', shirt: '#151218', pants: '#1A1620', shoes: '#D8D8E0', accent: '#B06BFF' },
    traits: { ponytail: true, mask: true, kunai: true },
    stats: { power: 1.05, speed: 1.3, weight: 0.85, hp: 145, meterRate: 1.3 },
    secret: false,
    quotes: {
      intro: ['Você nem me viu chegar.', 'Silêncio.'],
      win: ['Missão cumprida.', 'Sem rastros.'],
      lose: ['Fui... descoberta...', 'A sombra falhou.'],
      taunt: ['Atrás de você.'],
      special: ['KUNAI!', 'LÂMINA LUNAR!', 'PASSO DAS SOMBRAS!', 'FUMAÇA!'],
      super: ['DRAGÃO DAS MIL LÂMINAS!!'],
    },
    moves: {
      punch: { dmg: 7, range: 58, startup: 4, active: 4, recovery: 8 },
      kick: { dmg: 11, range: 72, startup: 7, active: 4, recovery: 10 },
    },
    special: { name: 'Chuva de Kunai', type: 'projectile', cost: 25, proj: { row: 0, speed: 14, dmg: 5, w: 26, h: 14, color: '#D8D8E0', shape: 'bolt', visualSheet: id, visualRow: 0 } },
    super: { name: 'Dragão das Mil Lâminas', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'sombra',
      theme: 'kunoichi: kunais em leque, lamina lunar intangivel, passo das sombras, bomba de fumaca e o dragao que rouba a ultimate',
      powers: [
        Object.assign({ id: 'chuva-kunai', name: 'Chuva de Kunai', slot: 'simple', row: 0, kind: 'shot', count: 3, spread: 0.18, dmg: 5, speed: 14, cd: 50, sfx: 'whoosh', fx: { bleed: 90 },
          desc: '3 kunais em leque, muito rápidas: cada uma deixa SANGRANDO.' }, visual(0, '#D8D8E0')),
        Object.assign({ id: 'lamina-lunar', name: 'Lâmina Lunar', slot: 'simple', row: 1, kind: 'dash', dmg: 14, speed: 19, phase: true, iFrames: 14, stun: 22, cd: 64, sfx: 'dash',
          desc: 'Corta ATRAVESSANDO o rival em meia-lua: INTANGÍVEL durante o corte (passa por golpes e projéteis).' }, visual(1, '#4FD2FF')),
        Object.assign({ id: 'passo-sombras', name: 'Passo das Sombras', slot: 'charge', meter: 0, row: 2, kind: 'aura', time: 150, teleportBehind: true, cloak: 150, burstDmg: 10, cd: 90, sfx: 'magic',
          desc: 'Some e reaparece ATRÁS do rival, quase invisível (FANTASMA) por ~2,5s; colada nele, já sai cortando.' }, visual(2, '#8A5BFF')),
        Object.assign({ id: 'bomba-fumaca', name: 'Bomba de Fumaça', slot: 'charge', meter: 1, row: 3, kind: 'zone', time: 260, dmg: 0.05, slow: 40, cd: 100, sfx: 'hazard', fx: { blind: 30 },
          desc: 'Nuvem de fumaça no rival por ~4s: CEGO (tela embaçada) e LENTO enquanto estiver dentro.' }, visual(3, '#9A8AB0')),
        Object.assign({ id: 'dragao-mil-laminas', name: 'Dragão das Mil Lâminas', slot: 'ultimate', row: 4, kind: 'kunoult', dmg: 6, hits: 5, steal: 40, cd: 150, sfx: 'ultimate',
          desc: 'EXCLUSIVA: Kuno some (invulnerável) e o dragão de lâminas acerta 5 vezes; o primeiro acerto ROUBA até 40% da ULTIMATE do rival pra ela.' }, visual(4, '#C77DFF')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#B06BFF' } });
  Object.assign(SIGNATURES, { [id]: { trait: 'SOMBRA', desc: 'Rápida e escorregadia: kunais que sangram, corte intangível, teleporte invisível, fumaça que cega e a ult que rouba a ultimate do rival.', basic: {}, ability: {} } });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-kuno.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-stella.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — STELLA, a Maga do Front-end (nov/2026). Arte do dono
   (arte-fonte/personagens/Maga Front *.jpg): maria-chiquinhas douradas,
   tiara, laço vermelho e varinha de estrela. poses ->
   tools/integrate_fighter.py stella; poderes -> tools/build_stella_fx.py.
   Zoner fofa e chata: lua que corta, chuva de estrelas, coracoes que curam,
   anel que puxa o rival e a ult exclusiva HOT RELOAD que recarrega TUDO. */
(() => {
  const id = 'stella';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v73-stella-franja';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: { skipRaised: true },
    /* ko deitada e o chute no ar sobem um membro no eixo da cabeça:
       o chapéu ia parar no pé. Nas outras poses a cabeça medida segura o acessório. */
    accHide: ['ko', 'jkick'],
  });
  const visual = (row, color) => ({ visualSheet: id, visualRow: row, impactSheets: ['stella-extra'], impactColor: color });

  FIGHTERS.push({
    id,
    name: 'STELLA',
    title: 'A Maga do Front-end',
    bio: 'Transforma qualquer layout quebrado numa obra de arte com um giro da varinha. Centraliza div na primeira tentativa, joga a lua do CSS em quem atrapalha e, quando o deploy aperta, faz um HOT RELOAD e volta com tudo carregado.',
    colors: { skin: '#FCE3D0', hair: '#F2C24A', shirt: '#F6F6FA', pants: '#4A7BE0', shoes: '#C4161C', accent: '#FFD23A' },
    traits: { twinTails: true, tiara: true, wand: true },
    stats: { power: 1.08, speed: 1.15, weight: 0.88, hp: 150, meterRate: 1.3 },
    secret: false,
    quotes: {
      intro: ['Vou centralizar você... no chão!', 'Pelo poder do CSS!'],
      win: ['Pixel perfect!', 'display: vitoria;'],
      lose: ['O layout... quebrou...', 'Esqueci o !important...'],
      taunt: ['Seu z-index é baixo demais.'],
      special: ['LUA DO CSS!', 'CHUVA DE ESTRELAS!', 'CORAÇÕES DE CRISTAL!', 'ANEL HIPNÓTICO!'],
      super: ['HOT RELOAD!!'],
    },
    moves: {
      punch: { dmg: 7, range: 64, startup: 5, active: 4, recovery: 9 },
      kick: { dmg: 11, range: 70, startup: 8, active: 5, recovery: 11 },
    },
    special: { name: 'Lua do CSS', type: 'projectile', cost: 25, proj: { row: 0, speed: 12, dmg: 10, w: 28, h: 28, color: '#7DF0FF', shape: 'orb', visualSheet: id, visualRow: 0 } },
    super: { name: 'Hot Reload', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'arcano',
      theme: 'front-end: lua do CSS, chuva de estrelas, coracoes que curam, anel que puxa e o hot reload',
      powers: [
        Object.assign({ id: 'lua-css', name: 'Lua do CSS', slot: 'simple', row: 0, kind: 'shot', dmg: 10, speed: 12, cd: 48, sfx: 'magic', fx: { chill: 120, slow: 50 },
          desc: 'Meia-lua de cristal: CONGELANDO + LENTO.' }, visual(0, '#7DF0FF')),
        Object.assign({ id: 'chuva-estrelas', name: 'Chuva de Estrelas', slot: 'simple', row: 1, kind: 'rain', count: 5, dmg: 14, cd: 70, sfx: 'magic', fx: { vuln: 90 },
          desc: '5 estrelas caem do céu em cima do rival: VULNERÁVEL.' }, visual(1, '#FFB347')),
        Object.assign({ id: 'coracoes-cristal', name: 'Corações de Cristal', slot: 'charge', meter: 0, row: 2, kind: 'aura', time: 240, heal: 18, regen: 0.04, invuln: 30, cd: 110, sfx: 'shield',
          desc: 'Corações dourados a envolvem: cura na hora, regenera por 4s e fica intocável por meio segundo.' }, visual(2, '#FFE14D')),
        Object.assign({ id: 'anel-hipnotico', name: 'Anel Hipnótico', slot: 'charge', meter: 1, row: 3, kind: 'pull', range: 420, dmg: 10, stun: 40, cd: 90, sfx: 'magic', fx: { dizzy: 40 },
          desc: 'Anéis de luz PUXAM o rival pra perto dela e deixam TONTO.' }, visual(3, '#D79BFF')),
        Object.assign({ id: 'hot-reload', name: 'Hot Reload', slot: 'ultimate', row: 4, kind: 'hotreload', dmg: 24, cd: 150, sfx: 'ultimate',
          desc: 'EXCLUSIVA: um círculo estelar explode no rival e a Stella RECARREGA TUDO — poderes simples prontos e as duas barras de carga cheias na hora.' }, visual(4, '#FFD23A')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#FFD23A' } });
  Object.assign(SIGNATURES, { [id]: { trait: 'PIXEL PERFECT', desc: 'Lua que congela, estrelas do céu, corações que curam, anel que puxa e a ult que recarrega todos os poderes.', basic: {}, ability: {} } });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-stella.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-kernor.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — KERNOR, o chefe final do torneio (nov/2026).
   Arte do dono (arte-fonte/kernor-chefe-torneio/): colosso de pedra negra com chifres,
   olho vermelho e aureola. poses -> tools/integrate_fighter.py kernor;
   poderes -> tools/build_kernor_fx.py (atlas 4x10 + extra).
   Chefe: 10 habilidades, resiste a debuffs (duram 40% menos), muita vida e
   peso. Ataques de padrao de chefe final: campo de espinhos com buracos
   seguros, leque de laminas, meteoros, orbes que perseguem e buraco negro.
   Secreto (desbloqueio por codigo), fora do online. */
(() => {
  const id = 'kernor';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v74-kernor';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: { dy: 36 }, /* a aureola e o primeiro pixel: o chapeu senta nos chifres, abaixo do anel */
    accHide: ['ko', 'jkick', 'kick'],
  });
  const visual = (row, color) => ({ visualSheet: id, visualRow: row, impactSheets: ['kernor-extra'], impactColor: color });

  FIGHTERS.push({
    id,
    name: 'KERNOR',
    title: 'O Colosso do Núcleo',
    bio: 'Dizem que ele é o processo que nunca termina: um colosso de pedra negra com uma auréola de luz e um olho vermelho que enxerga cada bug do sistema. Guarda a Fortaleza do Dev no fim do torneio. Quem chega até ele precisa aprender os padrões — ou cair.',
    colors: { skin: '#3a3a40', hair: '#1a1a1e', shirt: '#2a2a30', pants: '#222228', shoes: '#18181c', accent: '#ff2a4a' },
    traits: { horns: true, halo: true, stone: true },
    stats: { power: 3.9, speed: 1.0, weight: 1.35, hp: 500, meterRate: 1.45 }, /* top 2 do jogo: ~96% contra os normais (so o Iales acima) */
    statusResist: 0.5, /* todo status negativo dura METADE nele */
    secret: true,
    boss: true,
    quotes: {
      intro: ['PROCESSO KERNOR INICIADO.', 'Você chegou longe demais.'],
      win: ['Processo encerrado.', 'Volte quando compilar.'],
      lose: ['Impossível... um SIGKILL...', 'O núcleo... cedeu...'],
      taunt: ['Aprenda o padrão. Ou caia.'],
      special: ['OLHO DO NÚCLEO!', 'SERRA!', 'PUNHO DA TERRA!', 'MURALHA!', 'METEOROS!', 'ORBES!', 'ESPINHOS!', 'RAIO DO BUG!'],
      super: ['PÂNICO DO NÚCLEO!!', 'BURACO NEGRO!!'],
    },
    moves: {
      punch: { dmg: 10, range: 66, startup: 7, active: 5, recovery: 13 },
      kick: { dmg: 15, range: 80, startup: 10, active: 6, recovery: 16 },
    },
    special: { name: 'Olho do Núcleo', type: 'beam', cost: 25, proj: { row: 0, speed: 0, dmg: 14, w: 30, h: 20, color: '#ff2a4a', shape: 'beam', visualSheet: id, visualRow: 0 } },
    super: { name: 'Pânico do Núcleo', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'kernel',
      theme: 'chefe final: laser, serra, punho da terra, muralha, leque de lâminas, meteoros, orbes, espinhos, raio e buraco negro',
      powers: [
        Object.assign({ id: 'olho-nucleo', name: 'Olho do Núcleo', slot: 'simple', row: 0, kind: 'beam', range: 520, dmg: 12, cd: 50, sfx: 'thunder_cast', fx: { burn: 90, vuln: 60 },
          desc: 'Laser do olho vermelho pela arena: QUEIMA e deixa VULNERÁVEL.' }, visual(0, '#ff2a4a')),
        Object.assign({ id: 'disco-serra', name: 'Disco Serra', slot: 'simple', row: 1, kind: 'shot', dmg: 9, speed: 10, boomerang: true, cd: 58, sfx: 'whoosh', fx: { bleed: 120 },
          desc: 'Serra que vai e VOLTA: SANGRANDO.' }, visual(1, '#ff7ad9')),
        Object.assign({ id: 'punho-terra', name: 'Punho da Terra', slot: 'charge', meter: 0, row: 2, kind: 'pillar', at: 'target', big: true, dmg: 20, stun: 30, launch: -11, delay: 22, cd: 70, sfx: 'heavy', fx: { dizzy: 30 },
          desc: 'Um punho de pedra sai do chão embaixo do rival: LANÇA e deixa TONTO.' }, visual(2, '#c8c0b8')),
        Object.assign({ id: 'muralha-servidores', name: 'Muralha de Servidores', slot: 'charge', meter: 1, row: 3, kind: 'wall', time: 360, dmg: 12, cd: 100, sfx: 'shield',
          desc: 'Ergue uma muralha de servidores: BLOQUEIA projéteis e empurra quem estiver colado.' }, visual(3, '#ff3a3a')),
        Object.assign({ id: 'panico-nucleo', name: 'Pânico do Núcleo', slot: 'ultimate', row: 4, kind: 'kradial', dmg: 7, cd: 140, sfx: 'ultimate', fx: { lock: 60, vuln: 120 },
          desc: 'ULT: 8 lâminas de luz em leque (inclusive pra cima): SEM PODERES + VULNERÁVEL. Pule entre elas!' }, visual(4, '#ff2a4a')),
        Object.assign({ id: 'chuva-meteoros', name: 'Chuva de Meteoros', slot: 'extra', row: 5, kind: 'rain', count: 6, dmg: 18, cd: 120, sfx: 'explosion', fx: { burn: 100 },
          desc: '6 meteoros caem em cima do rival, com aviso: QUEIMANDO.' }, visual(5, '#ff6a2a')),
        Object.assign({ id: 'orbes-perseguidores', name: 'Orbes Perseguidores', slot: 'extra', row: 6, kind: 'barrage', count: 5, dmg: 3, seek: true, homing: 0.5, cd: 110, sfx: 'magic', fx: { shock: 60 },
          desc: '5 orbes de espinho que perseguem o rival: ELETRIZADO.' }, visual(6, '#ff4a6a')),
        Object.assign({ id: 'campo-espinhos', name: 'Campo de Espinhos', slot: 'extra', row: 7, kind: 'kspikes', dmg: 6, cd: 130, sfx: 'heavy', fx: { slow: 60 },
          desc: 'Espinhos brotam em fileira de uma ponta à outra, com BURACOS seguros: ache o buraco ou pule.' }, visual(7, '#d8d0d8')),
        Object.assign({ id: 'raio-do-bug', name: 'Raio do Bug', slot: 'extra', row: 8, kind: 'pillar', at: 'target', dmg: 14, stun: 24, launch: -6, delay: 26, cd: 90, sfx: 'thunder_cast', fx: { lock: 50, shock: 60 },
          desc: 'Uma mira trava no rival e o raio cai: SEM PODERES + ELETRIZADO.' }, visual(8, '#ff2a2a')),
        Object.assign({ id: 'buraco-negro', name: 'Buraco Negro', slot: 'ultimate', row: 9, kind: 'kblackhole', dmg: 22, cd: 160, sfx: 'ultimate', zoneTall: 1.35,
          desc: 'ULT 2: abre um buraco negro que PUXA o rival por ~3s (dano contínuo, LENTO, SEM PODERES) e termina numa explosão que não dá pra bloquear.' }, visual(9, '#a35bff')),
      ],
    },
  });
  Object.assign(ELEMENT_FX, { kernel: { sheet: id, color: '#ff2a4a' }, [id]: { sheet: id, color: '#ff2a4a' } });
  Object.assign(SIGNATURES, { [id]: { trait: 'CHEFE FINAL', desc: '10 habilidades, resiste a efeitos (duram 50% menos) e ataca em padrões: espinhos com buracos, leque de lâminas, meteoros, orbes e buraco negro.', basic: {}, ability: {} } });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-kernor.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-captcha.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — CAPTCHA GUARD (nov/2026). So libera com LOGIN (conta por email).
   Arte do dono (arte-fonte/pitoco-pet/Rafael-personagem/Captcha-guard-personagem/):
   segurança de armadura cromada, visor azul e pistola de plasma.
     poses   -> tools/integrate_fighter.py captcha-guard
     poderes -> tools/build_captcha_fx.py (atlas 4x5 + estouro de impacto)
   Kit de "prove que você é humano": tiro que ELETRIZA, orbes "selecione os
   ônibus" que perseguem, Rate Limit que trava o medidor do rival, escudo
   Firewall Humano que devolve projéteis e a ULT "ACESSO NEGADO": um raio que
   cruza a arena, ELETRIZA e deixa VULNERÁVEL. Acima da média de propósito
   (recompensa por criar conta). */
(() => {
  const id = 'captcha-guard';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.ver = SPRITE_LAYOUT.ver || {};
  SPRITE_LAYOUT.ver[id] = 'v82-captcha';
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    headScan: true,
    accHide: ['ko', 'jkick'],
  });
  const visual = (row, color) => ({
    visualSheet: id, visualRow: row, impactSheets: ['captcha-guard-extra'], impactColor: color,
  });

  FIGHTERS.push({
    id,
    name: 'CAPTCHA GUARD',
    title: 'O Segurança do Login',
    bio: 'Fica na porta de todo site perguntando se você é humano. Já barrou um milhão de robôs e não tem paciência pra quem erra os semáforos. Armadura cromada, visor azul e uma pistola de plasma que só dispara depois de verificar o alvo. Só trabalha pra quem tem conta.',
    colors: { skin: '#8A5A3C', hair: '#16161A', shirt: '#9AA3B0', pants: '#1C1D22', shoes: '#141418', accent: '#3FB8FF' },
    traits: { beard: true, visor: true, armor: true },
    stats: { power: 2.45, speed: 1.12, weight: 1.06, hp: 340, meterRate: 1.32 }, /* ~62% contra os normais (balance-final.js) */
    secret: false,
    loginReward: true,
    quotes: {
      intro: ['Prove que você é humano.', 'Selecione todos os perdedores.'],
      win: ['Verificação concluída.', 'Acesso liberado. Pra mim.'],
      lose: ['Falha na verificação...', 'Era um robô... o tempo todo...'],
      taunt: ['Clique nos semáforos.'],
      special: ['VERIFICANDO!', 'SELECIONE OS ÔNIBUS!', 'RATE LIMIT!', 'FIREWALL!'],
      super: ['ACESSO NEGADO!!'],
    },
    moves: {
      punch: { dmg: 8, range: 68, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 12, range: 80, startup: 8, active: 5, recovery: 13 },
    },
    special: {
      name: 'Tiro de Verificação', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 15, dmg: 12, w: 30, h: 16, color: '#3FB8FF', shape: 'bolt', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'Acesso Negado', type: 'buff', visualSheet: id, visualRow: 4 },
  });

  Object.assign(POWERS, {
    [id]: {
      element: 'eletrico',
      theme: 'captcha: tiro de verificação, "selecione os ônibus", rate limit, firewall humano e acesso negado',
      powers: [
        Object.assign({
          id: 'tiro-verificacao', name: 'Tiro de Verificação', slot: 'simple', row: 0,
          kind: 'shot', dmg: 12, speed: 15, cd: 46, sfx: 'thunder_cast',
          fx: { shock: 60 },
          desc: 'Bala de plasma muito rápida: ELETRIZA o rival.',
        }, visual(0, '#3FB8FF')),
        Object.assign({
          id: 'selecione-onibus', name: 'Selecione os Ônibus', slot: 'simple', row: 1,
          kind: 'shot', count: 3, spread: 0.22, dmg: 5, speed: 11, seek: true, cd: 62, sfx: 'magic',
          fx: { slow: 50 },
          desc: '3 orbes elétricos que perseguem o rival: cada um deixa LENTO.',
        }, visual(1, '#7FD8FF')),
        Object.assign({
          id: 'rate-limit', name: 'Rate Limit', slot: 'charge', meter: 0, row: 2,
          kind: 'zone', time: 300, dmg: 0.1, slow: 60, cd: 110, sfx: 'hazard',
          fx: { meterSlow: 60 },
          desc: '"Muitas tentativas!": vórtice no rival por ~5s, dano contínuo, LENTO e o medidor dele quase não carrega.',
        }, visual(2, '#4A7BFF')),
        Object.assign({
          id: 'firewall-humano', name: 'Firewall Humano', slot: 'charge', meter: 1, row: 3,
          kind: 'aura', time: 240, reflect: true, defMult: 0.65, heal: 12, cd: 120, sfx: 'shield',
          desc: 'Escudo de verificação por 4s: DEVOLVE projéteis, reduz o dano recebido e cura um pouco.',
        }, visual(3, '#58C8FF')),
        Object.assign({
          id: 'acesso-negado', name: 'Acesso Negado', slot: 'ultimate', row: 4,
          kind: 'beam', range: 620, dmg: 34, stun: 40, launch: -8, cd: 150, sfx: 'ultimate',
          fx: { shock: 90, vuln: 120 },
          desc: 'ULT: raio de plasma que cruza a arena: ELETRIZA e deixa VULNERÁVEL. Robô não passa.',
        }, visual(4, '#9FE8FF')),
      ],
    },
  });

  Object.assign(ELEMENT_FX, { [id]: { sheet: id, color: '#3FB8FF' } });
  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'VERIFICAÇÃO HUMANA',
      desc: 'Atirador de controle: bala rápida que eletriza, orbes teleguiados, vórtice que trava o medidor, escudo que devolve e um raio de ponta a ponta.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-captcha.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-lzinn.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — LZINN, o Influenciador da Sorte (dez/2026).
   Amigo do dono, influenciador do TikTok que transforma cada luta em live e
   aposta tudo na roleta 777 (estilo Hakari, de Jujutsu Kaisen).
   Arte do dono em arte-fonte/personagens/lzinn/ (4 folhas de poses + 7 de efeitos):
     poses   -> tools/integrate_fighter.py lzinn
     poderes -> tools/build_lzinn_fx.py (assets/abilities/lzinn.png, 17 linhas)
       0 ficha girando  1 moedas  2 portas com raios  3 trem  4 777 dourado
       5 estrela (acerto da ficha)  6 moedas + confete  7 explosao  8 roleta girando
       9 jackpot estourando  10 raio  11 arco-iris  12 brilho dourado  13 porta surgindo
       14 estilhacos de ficha  15 estouro do raio  16 clarao na mao
   Ult exclusiva 'jackpot' (js/engine/fighter.js): a roleta gira e sorteia —
   no JACKPOT ele fica imortal, regenera e recarrega tudo por 5 segundos. */
(() => {
  const id = 'lzinn';
  SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
  SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
    frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
  });
  FIGHTERS.push({
    id,
    name: 'LZINN',
    title: 'O Influenciador da Sorte',
    bio: 'Influenciador do TikTok que transforma toda luta em live. Aposta tudo na roleta 777: quando dá JACKPOT, nada derruba ele — e o chat vai à loucura.',
    colors: { skin: '#D9A27C', hair: '#1A1414', shirt: '#B9B9BD', pants: '#6F93C8', shoes: '#1B1B1B', accent: '#FFD23A' },
    traits: { curlyHair: true, chain: true, hoodie: true, gambler: true },
    stats: { power: 2.5, speed: 1.18, weight: 0.95, hp: 340, meterRate: 1.3 },
    secret: false,
    quotes: {
      intro: ['Grava aí que essa vai viralizar.', 'Aposta comigo? A banca sou eu.'],
      win: ['Deixa o like e se inscreve!', 'Jackpot no primeiro giro.'],
      lose: ['Corta essa parte da live...', 'A banca sempre ganha... hoje não.'],
      taunt: ['Chat, olha isso!'],
      special: ['FICHA DA SORTE!', 'CHUVA DE MOEDAS!', 'ABRE AS PORTAS!', 'PIUÍ!'],
      super: ['JACKPOT!!'],
    },
    moves: {
      punch: { dmg: 7, range: 56, startup: 5, active: 4, recovery: 9 },
      kick: { dmg: 11, range: 70, startup: 7, active: 4, recovery: 12 },
    },
    special: {
      name: 'Ficha da Sorte', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 13, dmg: 12, w: 26, h: 20, color: '#FFD23A', shape: 'orb', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'JACKPOT', type: 'jackpot', visualSheet: id, visualRow: 4 },
  });

  /* os 5 poderes (danos, recargas, castRow/impactRow, a ult 'jackpot') moram em
     js/data/kits-final.js — assados por tools/bake_kits.cjs */

  Object.assign(ELEMENT_FX, {
    sorte: { sheet: 'arcano', color: '#FFD23A' },
    [id]: { sheet: id, color: '#FFD23A' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'SORTE DE INFLUENCER',
      desc: 'A ultimate é uma aposta: no JACKPOT fica imortal, regenera e recarrega tudo por 5 segundos; cada giro errado aumenta a chance do próximo.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-lzinn.js falhou:', e); }

/* ================================================================
   TOMBA O TREVOSO — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters — TOMBA O TREVOSO, o Motoqueiro da Brasa (dez/2026).
   Arte do dono em arte-fonte/tomba-trevoso/ (ficha em FICHA.md). Montagem:
     tools/build_tomba.py -> assets/sprites/tomba.png e tomba-caveira.png (15 poses),
       assets/fx/tomba-esp.png (poses dos especiais, celula 320: 0 corrente,
       1 olhar, 2 teleporte, 3 bafo), assets/fx/tomba-moto.png (celula 400:
       0 rastro da moto, 1 noite do trevoso) e assets/abilities/tomba.png
       (9 linhas: 0 corrente, 1 olhar, 2 pilar de fogo, 3 bafo, 4 roda em chamas,
       5 caveira flamejante, 6 moto espectral, 7 anel de caveirinhas, 8 brasa com elos).
   O motor desenha as poses dos especiais e a moto pelo poseArt (fighter.js):
   p.castArt na conjuracao e p.ride no dash/rush. A ult liga a forma caveira
   (def.formSprite) por p.form.time quadros. Fica fora do modo historia. */
(() => {
  const id = 'tomba';
  for (const k of [id, id + '-caveira']) {
    SPRITE_LAYOUT.files[k] = `assets/sprites/${k}.png`;
    SPRITE_LAYOUT.perFighter[k] = Object.assign(SPRITE_LAYOUT.perFighter[k] || {}, {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    });
  }
  FIGHTERS.push({
    id,
    name: 'TOMBA O TREVOSO',
    title: 'O Motoqueiro da Brasa',
    bio: 'Era só o cara do rolê que chegava atrasado de fone e camiseta de banda. Numa noite de chuva a moto morreu numa encruzilhada e voltou a ligar pegando fogo. Quando alguém trapaceia, a cabeça vira caveira em chamas e a corrente vai buscar o culpado.',
    colors: { skin: '#9A6A4C', hair: '#16110F', shirt: '#1C1B1F', pants: '#6E7078', shoes: '#E6E6E6', accent: '#FF6A1A' },
    traits: { curlyHair: true, glasses: true, chain: true },
    stats: { power: 2.912, speed: 1.12, weight: 1.05, hp: 154, meterRate: 1.3 },
    formSprite: 'tomba-caveira',
    formMult: 1.2,
    secret: false,
    quotes: {
      intro: ['VEM CÁ!', 'Cheguei atrasado, mas cheguei pegando fogo.'],
      win: ['Trapaça aqui não passa.', 'Volta pro rolê, foi mal aí.'],
      lose: ['A moto morreu de novo...', 'Nem o inferno segura essa.'],
      taunt: ['Tá com medo da corrente?'],
      special: ['VEM CÁ!', 'Sente o bafo!', 'Brasa!', 'Acelera!'],
      super: ['NOITE DO TREVOSO!'],
    },
    moves: {
      punch: { dmg: 7, range: 54, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 10, range: 66, startup: 8, active: 4, recovery: 13 },
    },
    special: {
      name: 'Corrente Infernal', type: 'projectile', cost: 25,
      proj: { row: 0, speed: 13, dmg: 12, w: 30, h: 18, color: '#FF6A1A', shape: 'orb', visualSheet: id, visualRow: 0 },
    },
    super: { name: 'NOITE DO TREVOSO', type: 'rush', visualSheet: id, visualRow: 5 },
  });

  /* os 5 poderes moram em js/data/kits-final.js; forca/vida em balance-final.js */

  Object.assign(ELEMENT_FX, {
    brasa: { sheet: 'fire', color: '#FF6A1A' },
    [id]: { sheet: id, color: '#FF6A1A' },
  });

  Object.assign(SIGNATURES, {
    [id]: {
      trait: 'MOTOQUEIRO DA BRASA',
      desc: 'Corrente que puxa o rival, bafo de fogo, teleporte num pilar de brasa e a moto que deixa fogo no chão. Na ultimate vira a caveira flamejante com +20% de dano.',
      basic: {},
      ability: {},
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] tomba falhou:', e); }
