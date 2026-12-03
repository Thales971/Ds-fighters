/* ============================================================
   DS FIGHTERS — Lutadores.
   O nome que aparece na seleção, na HUD e no placar é só o campo
   `name` deste arquivo. Para renomear alguém, mude esse campo.
   ============================================================ */

const FIGHTERS = [
  {
    id: 'du',
    name: 'DU MAGMA',
    title: 'O Guerreiro do Magma e do PHP',
    bio: 'Careca, barba grisalha (preta e branca) e óculos. Machado de magma na mão e fúria que compila em runtime.',
    colors: { skin: '#d9a066', hair: '#3a2a1a', shirt: '#7a1f1f', pants: '#4a3524', shoes: '#2a1c10', accent: '#ffd27d' },
    traits: { bald: true, beard: 'full', glasses: 'square', muscular: true, scar: true },
    stats: { power: 1.38, speed: 1.02, weight: 1.25, hp: 138, meterRate: 1.38 },
    secret: true,
    quotes: {
      intro: ['Garoto... o build vai quebrar. Em você.', 'A barba cresce. A fúria compila.'],
      win: ['Meu código é impecável, garoto.', 'Você foi depreciado.'],
      special: ['MACHADO $_POST!', 'ERUPÇÃO!', 'COMPOSER QUAKE!'],
      super: ['FATAL ERROR: APOCALIPSE PHP!!'],
    },
    moves: {
      punch: { dmg: 6, range: 52, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 9, range: 64, startup: 8, active: 4, recovery: 14 },
    },
    special: {
      name: 'Lâmina do Caos', type: 'projectile', cost: 25,
      proj: { speed: 9, dmg: 12, w: 26, h: 20, color: '#ff5030', shape: 'axe', pierce: false },
    },
    super: {
      name: 'Fúria do Deus do Código', type: 'melee-rush', dmg: 26, hits: 4,
    },
  },
  {
    id: 'iales',
    name: 'IALES OMEGA',
    title: 'O All For One das IAs',
    bio: 'Comanda um enxame de IAs. Rouba as cinco habilidades do rival, acumula tudo e nunca erra o alvo.',
    colors: { skin: '#e8c39e', hair: '#111111', shirt: '#1a1a22', pants: '#101018', shoes: '#000', accent: '#b26bff' },
    traits: { hairStyle: 'slick', suit: true, tubes: true, multipleEyes: true },
    stats: { power: 1.55, speed: 1.15, weight: 1.05, hp: 150, meterRate: 1.65 },
    secret: true,
    quotes: {
      intro: ['Todos os seus poderes... são meus agora.', 'Eu coleciono habilidades como coleciono bugs.'],
      win: ['Mais um poder para a minha coleção.', 'Seu talento foi... roubado.'],
      special: ['PROMPT ENVIADO!', 'CTRL+C NOS SEUS PODERES!', 'DRAGÃO DE RUST, VAI!', 'MEU MODELO JÁ TE PREVIU!'],
      super: ['ALL FOR ONE: MERGE TOTAL!!'],
    },
    moves: {
      punch: { dmg: 5, range: 50, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 8, range: 62, startup: 8, active: 4, recovery: 13 },
    },
    special: {
      name: 'Poder Roubado', type: 'cycle-projectile', cost: 20,
      cycle: [
        { label: 'FIREWALL', speed: 8, dmg: 10, w: 22, h: 22, color: '#ff7b1c', shape: 'fire' },
        { label: 'RAIO DE DEPLOY', speed: 13, dmg: 12, w: 10, h: 30, color: '#ffe14d', shape: 'bolt' },
        { label: 'DDoS', speed: 6, dmg: 8, w: 26, h: 26, color: '#7dff5e', shape: 'orb', multi: 3 },
        { label: 'VOID NULL', speed: 10, dmg: 14, w: 24, h: 24, color: '#b26bff', shape: 'void' },
      ],
    },
    super: {
      name: 'ALL FOR ONE', type: 'multi-projectile', dmg: 8, count: 8,
    },
  },
  {
    id: 'felipinho',
    name: 'FELIPINHO HYDRO',
    title: 'O Mestre das Águas e do React',
    bio: 'Jovem de boné para trás, meia barba e corrente dourada. Domina a água como componentes React: cada onda é um re-render.',
    colors: { skin: '#c98e5f', hair: '#2b1c10', shirt: '#3fae5a', pants: '#3a6ea8', shoes: '#f2f2f2', accent: '#ffe14d' },
    traits: { nerd: true, glasses: 'round', cap: 'backwards', chain: true },
    stats: { power: 1.44, speed: 1.24, weight: 1.0, hp: 142, meterRate: 1.55},
    secret: true,
    quotes: {
      intro: ['Teu estado vai mudar agora, doido.', 'useEffect: afogar o adversário.'],
      win: ['Re-render concluído. Você foi desmontado.', 'GG. Hidratação completa.'],
      special: ['ONDA RE-RENDER!', 'BOLHA useState!', 'HOOK DE ÁGUA!'],
      super: ['TSUNAMI REACT 19!!'],
    },
    moves: {
      punch: { dmg: 5, range: 48, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 8, range: 60, startup: 7, active: 4, recovery: 12 },
    },
    special: {
      name: 'Carro Cheat', type: 'projectile', cost: 25,
      proj: { speed: 12, dmg: 16, w: 56, h: 26, color: '#3fae5a', shape: 'car', heavy: true },
    },
    super: {
      name: 'Modo Deus (GTA)', type: 'buff-rush', dmg: 20, buff: { invincible: 150, dmgMult: 2 },
    },
  },
  {
    id: 'stack',
    name: 'ET 1155',
    title: 'O Alien das Latas',
    bio: 'Boné preto, óculos, barba e camisa estampada. O alien das latas é apelido: conserta gabinetes, arremessa chips e chega acelerando de carro.',
    colors: { skin: '#d6aa8c', hair: '#29221f', shirt: '#303035', pants: '#45658a', shoes: '#343237', accent: '#3ef0d8' },
    traits: { beard: 'short', glasses: 'square', cap: 'forward' },
    stats: { power: 1.35, speed: 1.2, weight: 0.96, hp: 122, meterRate: 1.15 },
    quotes: {
      intro: ['Essa lata ainda liga.', '1155 no lugar. Seco.'],
      win: ['Ficou seco.', 'Debloat concluído.'],
      special: ['CHIP 1155!', 'CHAVE DE FENDA!', 'PASTA TÉRMICA!'],
      super: ['DEBLOAT TOTAL!!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 9, range: 62, startup: 8, active: 4, recovery: 13 },
    },
    special: {
      name: 'Resposta Aceita', type: 'projectile', cost: 25, heal: 6,
      proj: { speed: 8, dmg: 11, w: 30, h: 22, color: '#58cc02', shape: 'check' },
    },
    super: {
      name: 'Copy-Paste Massivo', type: 'multi-projectile', dmg: 7, count: 6,
    },
  },
  {
    id: 'gitmaster',
    name: 'KAGE COMMIT',
    title: 'O Ninja dos Commits',
    bio: 'Some e reaparece num piscar de olhos. Nunca deixa rastro.',
    colors: { skin: '#d9a066', hair: '#222', shirt: '#23272e', pants: '#16181d', shoes: '#f85149', accent: '#f85149' },
    traits: { hood: true, mask: true },
    stats: { power: 1.08, speed: 1.28, weight: 0.88, hp: 104 },
    quotes: {
      intro: ['Você não me viu chegar.', 'git commit -m "luta" --force'],
      win: ['Commitado: vitória. Push na sua cara.'],
      special: ['GIT DASH!', 'RESET --HARD NA SUA CARA!'],
      super: ['REBASE INTERATIVO!'],
    },
    moves: {
      punch: { dmg: 5, range: 48, startup: 3, active: 3, recovery: 8 },
      kick: { dmg: 8, range: 60, startup: 6, active: 3, recovery: 11 },
    },
    special: {
      name: 'Git Dash', type: 'dash-strike', cost: 20, dmg: 10, range: 120,
    },
    super: {
      name: 'Rebase Interativo', type: 'melee-rush', dmg: 24, hits: 5,
    },
  },
  {
    id: 'bughunter',
    name: 'TRACY',
    title: 'A Caçadora de Defeitos',
    bio: 'Encontra o bug antes dele existir. Sua lupa queima.',
    colors: { skin: '#f0c8a0', hair: '#ff7b1c', shirt: '#2d6cdf', pants: '#1f3a5f', shoes: '#111', accent: '#ffd700' },
    traits: { ponytail: true, visor: true, armor: true },
    stats: { power: 0.93, speed: 1.08, weight: 0.95, hp: 98 },
    quotes: {
      intro: ['Achamos o bug. E o bug é você.', 'Não é bug, é feature... da minha vitória.'],
      win: ['Bug corrigido: você. Status: derrotado.'],
      special: ['BUG REPORT!', 'REPRODUÇÃO 100%!'],
      super: ['HOTFIX EM ÁREA!'],
    },
    moves: {
      punch: { dmg: 5, range: 50, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 8, range: 60, startup: 7, active: 4, recovery: 12 },
    },
    special: {
      name: 'Bug Report', type: 'projectile', cost: 25, stun: 40,
      proj: { speed: 10, dmg: 9, w: 22, h: 22, color: '#ffd700', shape: 'bug' },
    },
    super: {
      name: 'Hotfix em Área', type: 'aoe', dmg: 22, radius: 220,
    },
  },
  {
    id: 'frontend',
    name: 'MIRA PIXEL',
    title: 'A Estilista do CSS',
    bio: 'Pinta a tela de gradientes e joga caixas de layout no inimigo.',
    colors: { skin: '#f2c9a0', hair: '#ff4fa3', shirt: '#7b61ff', pants: '#2b2b3a', shoes: '#fff', accent: '#00e0ff' },
    traits: { hairStyle: 'long', glasses: 'round', stylish: true },
    stats: { power: 1.3, speed: 1.2, weight: 0.96, hp: 128, meterRate: 1.2 },
    quotes: {
      intro: [' Essa luta vai ficar LINDA. Like e share!', 'centralizado com flexbox, pô!'],
      win: ['#vitória { display: block; }'],
      special: ['GRADIENTE ANIMADO!', 'BOX-SHADOW NO OLHO!'],
      super: ['CSS ULTRA INSTINCT!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 9, range: 62, startup: 6, active: 4, recovery: 11 },
    },
    special: {
      name: 'Caixa de Layout', type: 'projectile', cost: 25,
      proj: { speed: 7, dmg: 10, w: 30, h: 30, color: '#00e0ff', shape: 'box', rotate: true },
    },
    super: {
      name: 'CSS Ultra Instinct', type: 'multi-projectile', dmg: 6, count: 7,
    },
  },
  {
    id: 'backend',
    name: 'TITAN 500',
    title: 'O Servidor de Aço',
    bio: 'Musculoso, mora no servidor. Um erro 500 seu e acabou.',
    colors: { skin: '#b5793f', hair: '#151515', shirt: '#20242b', pants: '#101216', shoes: '#000', accent: '#ff3b30' },
    traits: { muscular: true, beard: 'full', tank: true },
    stats: { power: 1.12, speed: 0.9, weight: 1.24, hp: 124 },
    quotes: {
      intro: ['Bem-vindo ao servidor. Check-in: agora. Check-out: nunca.', 'Meu backend aguenta 1 milhão de requisições... e 1 milhão de socos.'],
      win: ['HTTP 200: você foi processado.'],
      special: ['500 INTERNAL SERVER ERROR!', 'SOBRECARGA NO SERVIDOR!'],
      super: ['DDoS DE SOCOS!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 6, active: 4, recovery: 13 },
      kick: { dmg: 8, range: 60, startup: 8, active: 4, recovery: 15 },
    },
    special: {
      name: 'Erro 500', type: 'projectile', cost: 25,
      proj: { speed: 6, dmg: 14, w: 36, h: 26, color: '#ff3b30', shape: 'server', heavy: true },
    },
    super: {
      name: 'DDoS de Socos', type: 'melee-rush', dmg: 28, hits: 3,
    },
  },
  {
    id: 'devops',
    name: 'CID PIPE',
    title: 'O Mestre do Pipeline',
    bio: 'Tudo automatizado: até a surra. CI/CD de socos.',
    colors: { skin: '#e0b090', hair: '#4a3a2a', shirt: '#0e7a5f', pants: '#23303a', shoes: '#f5c542', accent: '#f5c542' },
    traits: { helmet: true, vest: true },
    stats: { power: 1.12, speed: 1.02, weight: 1.1, hp: 116 },
    quotes: {
      intro: ['Pipeline iniciado: build, test, deploy... de soco.', 'Se quebrou o build, eu quebro você.'],
      win: ['Deploy em produção: vitória. Zero downtime.'],
      special: ['PIPELINE DE SOCOS!', 'BUILD PASSOU!'],
      super: ['DEPLOY CONTÍNUO!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 8, range: 62, startup: 8, active: 4, recovery: 13 },
    },
    special: {
      name: 'Pipeline', type: 'projectile', cost: 25, multiHit: 3,
      proj: { speed: 9, dmg: 5, w: 24, h: 24, color: '#f5c542', shape: 'gear', multiHit: 3 },
    },
    super: {
      name: 'Deploy Contínuo', type: 'multi-projectile', dmg: 6, count: 9,
    },
  },
  {
    id: 'qa',
    name: 'ADA ASSERT',
    title: 'O Fiscal de Qualidade',
    bio: 'Testa tudo. Se falhar o teste, leva stun longo.',
    colors: { skin: '#f0c8a0', hair: '#5a3a1a', shirt: '#ffffff', pants: '#37474f', shoes: '#263238', accent: '#e53935' },
    traits: { clipboard: true, vest: true, hairStyle: 'bun' },
    stats: { power: 1.2, speed: 1.08, weight: 1.04, hp: 120, meterRate: 1.1 },
    quotes: {
      intro: ['Vou rodar o teste... em você.', 'Critério de aceite: você derrotado.'],
      win: ['Teste aprovado: minha vitória. Bug seu: derrota.'],
      special: ['TESTE FALHOU!', 'REPRODUZINDO O KO!'],
      super: ['SUÍTE DE TESTES COMPLETA!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 9, range: 62, startup: 6, active: 4, recovery: 11 },
    },
    special: {
      name: 'Teste Falhou', type: 'projectile', cost: 25, stun: 48,
      proj: { speed: 8, dmg: 8, w: 26, h: 26, color: '#e53935', shape: 'clipboard' },
    },
    super: {
      name: 'Suíte de Testes', type: 'aoe', dmg: 24, radius: 200,
    },
  },
  {
    id: 'scrum',
    name: 'KAIRO SPRINT',
    title: 'O Facilitador Ágil',
    bio: 'Daily de 15 minutos... de porrada. E ainda cura um pouco.',
    colors: { skin: '#d9a066', hair: '#2f2f2f', shirt: '#4054b2', pants: '#2e3440', shoes: '#1c1f26', accent: '#a3be8c' },
    traits: { suit: true, glasses: 'square', beard: 'short' },
    stats: { power: 1.08, speed: 1.12, weight: 0.94, hp: 108, meterRate: 1.18 },
    quotes: {
      intro: ['Daily rápido: 3 rounds. Impedimentos? Nenhum.', 'Vamos fazer essa sprint até o KO.'],
      win: ['Sprint completa. Retrospectiva: você perdeu feio.'],
      special: ['DAILY STANDUP!', 'BLOQUEIO REMOVIDO!'],
      super: ['PLANNING POKER!'],
    },
    moves: {
      punch: { dmg: 5, range: 48, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 7, range: 58, startup: 7, active: 4, recovery: 11 },
    },
    special: {
      name: 'Daily Standup', type: 'heal-strike', cost: 30, heal: 12, dmg: 8, range: 90,
    },
    super: {
      name: 'Planning Poker', type: 'aoe', dmg: 20, radius: 240, heal: 8,
    },
  },
  {
    id: 'fullstack',
    name: 'OMNI STACK',
    title: 'O Que Faz Tudo',
    bio: 'Front, back, banco, deploy... e ainda sobra soco.',
    colors: { skin: '#e8b98f', hair: '#3b2a1a', shirt: '#6d28d9', pants: '#1f2937', shoes: '#e5e7eb', accent: '#22d3ee' },
    traits: { hoodie: true, glasses: 'square', beard: 'short' },
    stats: { power: 1.09, speed: 1.03, weight: 1.0, hp: 110 },
    quotes: {
      intro: ['Eu faço o front, o back... e o KO.', 'É fullstack: até a derrota é completa.'],
      win: ['Deploy completo: frontend, backend e vitória.'],
      special: ['DEPLOY SIMULTÂNEO!', 'FRONT + BACK + SOCO!'],
      super: ['MONOLITO PERFEITO!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 5, active: 4, recovery: 10 },
      kick: { dmg: 9, range: 62, startup: 8, active: 4, recovery: 13 },
    },
    special: {
      name: 'Deploy Simultâneo', type: 'projectile', cost: 25,
      proj: { speed: 8, dmg: 9, w: 24, h: 24, color: '#22d3ee', shape: 'layers', multi: 3 },
    },
    super: {
      name: 'Monolito Perfeito', type: 'multi-projectile', dmg: 7, count: 8,
    },
  },
  {
    id: 'kotlin',
    name: 'YUMI LAMBDA',
    title: 'A Dev Kotlin',
    bio: 'Baixinha, cabelo platinado e óculos redondos. A mais rápida do jogo: setas, lambdas e cristais Kotlin.',
    colors: { skin: '#f3d3b5', hair: '#e8e2f0', shirt: '#7f52ff', pants: '#2b1d4f', shoes: '#f88909', accent: '#a97bff' },
    traits: { glasses: 'round' },
    stats: { power: 1.0, speed: 1.4, weight: 0.82, hp: 100 },
    quotes: {
      intro: ['Null pointer? Não comigo.', 'Compila rápido. Bate mais rápido.'],
      win: ['Null-safe e invicta.', 'Isso foi uma corrotina de porrada.'],
      special: ['CORTE LAMBDA!', 'CRISTAL NULL-SAFE!'],
      super: ['CHUVA DE LAMBDAS!!'],
    },
    moves: {
      punch: { dmg: 6, range: 48, startup: 3, active: 3, recovery: 8 },
      kick: { dmg: 8, range: 60, startup: 6, active: 4, recovery: 10 },
    },
    special: { name: 'Seta Kotlin', type: 'projectile', cost: 25, proj: { speed: 12, dmg: 7, w: 22, h: 18, color: '#a97bff', shape: 'bolt' } },
    super: { name: 'Chuva de Lambdas', type: 'multi-projectile', dmg: 6, count: 8 },
  },
  {
    id: 'hacker',
    name: 'ROOT PHANTOM',
    title: 'O Rootkit',
    bio: 'Capuz, fone verde e visor. Some na aproximação, abre backdoor e derruba o kernel.',
    colors: { skin: '#a8714a', hair: '#1a1410', shirt: '#14161c', pants: '#2a2d36', shoes: '#111', accent: '#00ff66' },
    traits: { hoodie: true, beard: 'short' },
    stats: { power: 1.12, speed: 1.16, weight: 0.96, hp: 112, meterRate: 1.12 },
    quotes: {
      intro: ['Já estou dentro.', 'Você não vai me ver chegar.'],
      win: ['Kernel em pânico.', 'Acesso root confirmado.'],
      special: ['BACKDOOR!', 'MALWARE!', 'FANTASMA!'],
      super: ['KERNEL PANIC!!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 3, active: 4, recovery: 8 },
      kick: { dmg: 9, range: 62, startup: 6, active: 4, recovery: 10 },
    },
    special: { name: 'Glitch', type: 'projectile', cost: 25, proj: { speed: 9, dmg: 8, w: 24, h: 24, color: '#00ff66', shape: 'bolt' } },
    super: { name: 'sudo rm -rf', type: 'aoe', dmg: 22, radius: 220 },
  },
  {
    id: 'java',
    name: 'KAEL JVM',
    title: 'O Mestre do Back-end',
    bio: 'Jaqueta de couro, punhos em chamas de café. 25 anos de JVM: aguenta tudo e explode tudo.',
    colors: { skin: '#5a3a24', hair: '#111', shirt: '#7a3b1c', pants: '#1f2a44', shoes: '#3a2414', accent: '#f89820' },
    traits: { jacket: true, beard: 'short', muscular: true },
    stats: { power: 1.05, speed: 0.98, weight: 1.16, hp: 118, meterRate: 1.15 },
    quotes: {
      intro: ['Write once. Bate everywhere.', 'Já estava em produção quando você nasceu.'],
      win: ['Garbage collected.', 'Exception in thread "você": KO.'],
      special: ['GRÃO EXPRESSO!', 'STACK OVERFLOW!'],
      super: ['METEORO DE BEANS!!'],
    },
    moves: {
      punch: { dmg: 7, range: 52, startup: 5, active: 4, recovery: 11 },
      kick: { dmg: 10, range: 64, startup: 9, active: 5, recovery: 14 },
    },
    special: { name: 'Grão Expresso', type: 'projectile', cost: 25, proj: { speed: 8, dmg: 10, w: 26, h: 22, color: '#f89820', shape: 'bolt' } },
    super: { name: 'Meteoro de Beans', type: 'aoe', dmg: 26, radius: 220 },
  },
  {
    id: 'merc',
    name: 'CROMO VX',
    title: 'O Mercenário Cibernético',
    bio: 'Pardo, cabelo raspado, jaqueta amarela. Implante neural que desacelera o tempo e desvia de tudo.',
    colors: { skin: '#8d5a3b', hair: '#111', shirt: '#f7e600', pants: '#15161c', shoes: '#111', accent: '#00f0ff' },
    traits: { jacket: true },
    stats: {power: 1.30, speed: 1.14, weight: 1.0, hp: 132, meterRate: 1.16},
    quotes: {
      intro: ['Contrato aceito. Você é o alvo.', 'Tempo é dinheiro. O seu acabou.'],
      win: ['Pagamento recebido.', 'Rápido demais pra você.'],
      special: ['PASSO FANTASMA!', 'MONOFIO!'],
      super: ['CIBERPSICOSE!!'],
    },
    moves: {
      punch: { dmg: 5, range: 48, startup: 3, active: 4, recovery: 9 },
      kick: { dmg: 8, range: 60, startup: 6, active: 4, recovery: 11 },
    },
    special: { name: 'Bala Inteligente', type: 'projectile', cost: 25, proj: { speed: 12, dmg: 7, w: 18, h: 12, color: '#00f0ff', shape: 'bolt' } },
    super: { name: 'Ciberpsicose', type: 'melee-rush', dmg: 24, hits: 6 },
  },
  {
    id: 'bhm',
    name: 'BHM NOIR',
    title: 'O Raio das Sombras',
    bio: 'Cabelo preto raspado nas laterais, moletom verde, jeans baggy e tênis. Raios azuis e sombras do submundo.',
    colors: { skin: '#e9c3a5', hair: '#1a1410', shirt: '#6b7d4a', pants: '#8fb3d9', shoes: '#eee', accent: '#4da3ff' },
    traits: { hoodie: true },
    stats: {power: 1.46, speed: 1.16, weight: 1.05, hp: 144, meterRate: 1.28},
    quotes: {
      intro: ['Vai chover raio.', 'Minha sombra já tá atrás de você.'],
      win: ['Relampejou e acabou.', 'Volta pras sombras.'],
      special: ['TORPEDO TROVÃO!', 'CLONE DAS SOMBRAS!'],
      super: ['TEMPESTADE DO SUBMUNDO!!'],
    },
    moves: {
      punch: { dmg: 8, range: 52, startup: 4, active: 4, recovery: 8 },
      kick: { dmg: 12, range: 66, startup: 6, active: 4, recovery: 10 },
    },
    special: { name: 'Bola de Plasma', type: 'projectile', cost: 25, proj: { speed: 10, dmg: 8, w: 24, h: 24, color: '#4da3ff', shape: 'bolt' } },
    super: { name: 'Tempestade', type: 'aoe', dmg: 24, radius: 220 },
  },
];

/* ===== Lutadores que antes ficavam em fighters-v10.js, fighters-v11.js e fighters-dolynho.js.
   Ficam AQUI (antes dos powers*.js) porque os powers-v8/v9 ajustam lutadores ja cadastrados. ===== */

/* ================================================================
   (antigo js/data/fighters-v10.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V10 — Gemini e Meta. Carregado após fighters.js e antes dos kits. */
(() => {
  const ids = ['gemini', 'meta'];
  // Folhas V10/V11 sao 4x15 (uma linha por pose) apos a correcao de sprites;
  // nao precisa mais de rows custom — o padrao do motor (linha = indice da pose) vale.
  ids.forEach((id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    };
  });

  FIGHTERS.push(
    {
      id: 'gemini',
      name: 'GEMINI TWINBYTE',
      title: 'A Combatente das Duas Frequências',
      bio: 'Lutador adulto de presença andrógina, acompanhado por dois prismas espelhados. Alterna golpes ciano e violeta e marca o rival com Resonância.',
      colors: { skin: '#d9ad8d', hair: '#142344', shirt: '#edf4ff', pants: '#18233e', shoes: '#202c4c', accent: '#56eaff' },
      traits: { dualTone: true, prismDrones: true, hairStyle: 'short' },
      stats: { power: 1.52, speed: 1.32, weight: 0.96, hp: 142, meterRate: 1.30 },
      quotes: {
        intro: ['Duas ideias. Um só golpe.', 'Sincronizando os prismas.'],
        win: ['As duas frequências concordam.', 'Dueto concluído.'],
        special: ['RESSONÂNCIA!', 'PRISMA DUPLO!', 'ÓRBITA EM DUPLA!'],
        super: ['ECLIPSE GEMINADO!'],
      },
      moves: {
        punch: { dmg: 9, range: 54, startup: 4, active: 4, recovery: 9 },
        kick: { dmg: 13, range: 66, startup: 6, active: 4, recovery: 11 },
      },
      special: {
        name: 'Pulso de Dois Prismas', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 10, w: 26, h: 22, color: '#67eaff', shape: 'orb', visualSheet: 'gemini', visualRow: 0 },
      },
      super: { name: 'Eclipse Geminado', type: 'aoe', dmg: 34, radius: 210, visualSheet: 'gemini', visualRow: 4 },
    },
    {
      id: 'meta',
      name: 'META',
      title: 'A Conectora de Comunidades',
      bio: 'Mulher adulta de anime kawaii, cabelo azul-claro, óculos redondos cianos e presilhas de estrela. Usa ondas luminosas e protege-se com o Véu da Comunidade.',
      colors: { skin: '#f1c6ac', hair: '#75d9ff', shirt: '#f5f5ff', pants: '#25273a', shoes: '#eaf8ff', accent: '#62dfff' },
      traits: { glasses: 'round', starClips: true, longHair: true, kawaii: true },
      stats: { power: 1.52, speed: 1.32, weight: 0.96, hp: 142, meterRate: 1.30 },
      quotes: {
        intro: ['Todo mundo conectado?', 'Brilho, foco e movimento!'],
        win: ['A comunidade brilhou.', 'Conexão encerrada com estilo.'],
        special: ['REAÇÃO ESTELAR!', 'LAÇO DE FEED!', 'REPOST PRISMÁTICO!'],
        super: ['PULSO COLETIVO!'],
      },
      moves: {
        punch: { dmg: 9, range: 54, startup: 4, active: 4, recovery: 9 },
        kick: { dmg: 13, range: 66, startup: 6, active: 4, recovery: 11 },
      },
      special: {
        name: 'Reação Estelar', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 14, w: 25, h: 22, color: '#70dcff', shape: 'orb', visualSheet: 'meta', visualRow: 0 },
      },
      super: { name: 'Pulso Coletivo', type: 'aoe', dmg: 46, radius: 240, visualSheet: 'meta', visualRow: 4 },
    },
  );
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v10.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-v11.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* DS Fighters V11 — Mis e Dev Senior. Carregado após V10. */
(() => {
  const ids = ['mis', 'dev-senior', 'dev-senior-nano'];
  // Folhas V10/V11 sao 4x15 (uma linha por pose) apos a correcao de sprites;
  // nao precisa mais de rows custom — o padrao do motor (linha = indice da pose) vale.
  ids.forEach((id) => {
    SPRITE_LAYOUT.files[id] = `assets/sprites/${id}.png`;
    SPRITE_LAYOUT.perFighter[id] = Object.assign(SPRITE_LAYOUT.perFighter[id] || {}, {
      frames: Object.fromEntries(SPRITE_LAYOUT.poses.map((pose) => [pose, 4])),
    });
  });

  const moves = {
    punch: { dmg: 7, range: 52, startup: 5, active: 4, recovery: 11 },
    kick: { dmg: 10, range: 65, startup: 8, active: 4, recovery: 14 },
  };
  FIGHTERS.push(
    {
      id: 'mis',
      name: 'MIS, A BRASA MISTRAL',
      title: 'A Nerd da Chama Dourada',
      bio: 'Feiticeira adulta, estudiosa e kawaii. O vestido preto de detalhes laranja, a gravata vermelha e o cabelo dourado em fogo anunciam as chamas que ela escreve no ar.',
      colors: { skin: '#f0c5a6', hair: '#ff9b31', shirt: '#1b1720', pants: '#25202a', shoes: '#17151b', accent: '#ff7b25' },
      traits: { hairGradient: ['#ffdf62', '#ff9b31', '#ed4b27'], nerd: true, fireMage: true },
      stats: { power: 1.37, speed: 1.10, weight: 0.98, hp: 126, meterRate: 1.18 },
      quotes: {
        intro: ['Anote: combustão controlada.', 'O experimento começa agora.'],
        win: ['Hipótese confirmada.', 'A chama ficou no ponto.'],
        special: ['BRASA MISTRAL!', 'CHAMA DE CACHE!', 'FOGO, EM LETRAS GRANDES!'],
        super: ['VÓRTICE DE CABEÇA PARA BAIXO!'],
      },
      moves,
      special: {
        name: 'Brasa Mistral', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 12, w: 28, h: 24, color: '#ff8427', shape: 'orb', visualSheet: 'mis', visualRow: 0 },
      },
      super: { name: 'Vórtice de Cabeça para Baixo', type: 'aoe', dmg: 30, radius: 210, visualSheet: 'mis', visualRow: 4 },
    },
    {
      id: 'dev-senior',
      name: 'DEV SENIOR, ENGENHEIRO DE NANOS',
      title: 'O Último Deploy',
      bio: 'Veterano de ombros largos, cabeça raspada e barba cinza. Resolve tudo no braço — e, no overdrive, libera nanomáquinas que reforçam o corpo e cada impacto.',
      colors: { skin: '#c98f69', hair: '#b9b3aa', shirt: '#22232a', pants: '#17191d', shoes: '#101114', accent: '#f29438' },
      traits: { veteran: true, nanomachines: true, heavyBrawler: true },
      stats: { power: 1.46, speed: 1.04, weight: 1.1, hp: 155, meterRate: 1.35 },
      quotes: {
        intro: ['Já vi esse bug antes.', 'Sem camisa, sem desculpas.'],
        win: ['Patch aplicado.', 'Pode subir para produção.'],
        special: ['PIPELINE DE IMPACTO!', 'NANOMÁQUINAS!', 'SEM DÍVIDA TÉCNICA!'],
        super: ['NANOMACHINES, RELEASE TOTAL!'],
      },
      moves,
      special: {
        name: 'Punho de Pipeline', type: 'projectile', cost: 25,
        proj: { row: 0, speed: 10, dmg: 13, w: 32, h: 26, color: '#f29438', shape: 'bolt', visualSheet: 'dev-senior', visualRow: 0 },
      },
      super: { name: 'Nano Overdrive', type: 'aoe', dmg: 34, radius: 200, visualSheet: 'dev-senior', visualRow: 4 },
    },
  );
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-v11.js falhou:', e); }

/* ================================================================
   (antigo js/data/fighters-dolynho.js) — isolado: um erro aqui nao derruba os outros lutadores
   ================================================================ */
try {
/* ============================================================
   DOLYNHO — lutador SECRETO: so entra com o codigo proprio dele
   (a comparacao do codigo fica so em profile.js — nunca escrito
   aqui, nem em README, nem em mensagem de erro).
   Sprite (assets/sprites/dolynho.png), sheet de habilidades
   (assets/abilities/dolynho.png), retrato no atlas e vozes pt-BR
   ja existiam nos assets — faltava so a ficha na grade.
   Stats no nivel dos outros secretos top-tier (Du Magma /
   Felipinho Hydro): power/HP/meter altos, kit de "fizz" com
   muito stun (POWERS.dolynho em powers-v5.js + buff do v9).
   ============================================================ */
(() => {
  FIGHTERS.push({
    id: 'dolynho',
    name: 'DOLYNHO',
    title: 'O Amiguinho Explosivo',
    bio: 'O amiguinho que virou lenda: garrafa de guaran\u00e1, tampinha explosiva e um abra\u00e7o que d\u00e1 stun. Secret\u00e3o de verdade \u2014 s\u00f3 entra com c\u00f3digo.',
    colors: { skin: '#e8b88a', hair: '#241408', shirt: '#7a3a12', pants: '#2e1c0c', shoes: '#f2e2c0', accent: '#ffd24d' },
    traits: { kid: true, cap: 'forward' },
    /* BUFF no nivel do Du (1.38/1.02/1.25/138/1.38) e do Felipinho Hydro
       (1.44/1.24/1.0/142/1.55): power e meter no topo, HP alto, peso medio. */
    stats: { power: 2.25, speed: 1.24, weight: 1.10, hp: 166, meterRate: 1.55 }, /* fase 3: no nivel do Du (torneio CPU x CPU entre secretos); hp 166 = teto de 500 na luta */
    secret: true,
    quotes: {
      intro: ['Oi pessoal, eu sou o Dolynho, seu amiguinho!', 'Vai de guaran\u00e1, vai!'],
      win: ['Amizade que d\u00e1 stun!', 'Foi de abra\u00e7o e foi embora!'],
      special: ['GUARAN\u00c1 GELADO!', 'TAMPINHA NO AR!', 'ESPUMA AT\u00c9 O TETO!'],
      super: ['AMIZADE EXPLOSIVA!!'],
    },
    moves: {
      punch: { dmg: 6, range: 54, startup: 4, active: 4, recovery: 9 },
      kick: { dmg: 9, range: 66, startup: 7, active: 4, recovery: 12 },
    },
  });
})();
} catch (e) { if (typeof console !== 'undefined') console.error('[roster] fighters-dolynho.js falhou:', e); }
