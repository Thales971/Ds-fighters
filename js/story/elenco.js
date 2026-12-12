/* T e Hora Morta. Entram no versus como secretos (código ou, no caso do T,
   o fim do capítulo). O T liberado também entra no torneio. A Hora Morta não.
   A luta de chefe sobe a vida dela para 2000; no versus ela usa a vida normal. */
const STORY_CAST = [
  {
    id: 't',
    name: 'T',
    title: 'O Rosto Que Não Dorme',
    bio: 'Acorda todo dia às 5:59 no mesmo dia. Esconde o rosto atrás de uma máscara de plástico branca. Às vezes enxerga um segundo à frente; às vezes rouba dez.',
    colors: { skin: '#c99a76', hair: '#141416', shirt: '#eeeae0', pants: '#141416', shoes: '#c8202c', accent: '#8a5bff' },
    traits: { mask: 'hockey-white', hoodUp: true, cap: true },
    stats: { power: 2.7, speed: 1.2, weight: 1.05, hp: 166, meterRate: 1.8 },
    secret: true,
    storyOnly: true,
    quotes: {
      intro: ['De novo esse dia.', 'Eu já vi esse golpe.'],
      win: ['Mais um minuto que passou.', 'Amanhã existe?'],
      special: ['ECO!', 'EU VI ISSO!', 'DE NOVO!'],
      super: ['DEZ SEGUNDOS SÃO MEUS!!'],
    },
    moves: {
      punch: { dmg: 6, range: 50, startup: 4, active: 4, recovery: 10 },
      kick: { dmg: 9, range: 64, startup: 6, active: 4, recovery: 12 },
    },
    special: { name: 'Máscara de Papel', type: 'projectile', cost: 25 },
    super: { name: '3:34 — Dez Segundos Roubados', type: 'timevoid' },
  },
  {
    id: 'hora-morta',
    name: 'HORA MORTA',
    title: 'O Minuto Que Não Passa',
    bio: 'O minuto das 3:33 em que T não atendeu. Não quer matar: quer que ele fique.',
    colors: { skin: '#c9b8a2', hair: '#1a1218', shirt: '#2a242c', pants: '#141418', shoes: '#2a2a2e', accent: '#6fe0ff' },
    traits: { clockHead: true, coat: true },
    stats: { power: 2.7, speed: 1.18, weight: 1.12, hp: 166, meterRate: 1.75 },
    secret: true,
    storyOnly: true,
    boss: true,
    quotes: {
      intro: ['Fica.', 'O telefone ainda está tocando.'],
      win: ['Mais um dia igual.', 'Ninguém atendeu.'],
      special: ['BADALADA.', 'DEIXE SEU RECADO.'],
      super: ['HORA MORTA.'],
    },
    moves: {
      punch: { dmg: 6, range: 70, startup: 7, active: 5, recovery: 14 },
      kick: { dmg: 9, range: 78, startup: 9, active: 5, recovery: 16 },
    },
    special: { name: 'Badalada', type: 'barrage', cost: 25 },
    super: { name: 'Hora Morta', type: 'kradial' },
  },
];

const STORY_KITS = {
  t: {
    element: 'eco',
    spamProfile: 'chain',
    theme: 'Máscara, ecos de si mesmo, previsão de um segundo e o tempo roubado',
    powers: [
      { cd: 38, desc: 'Máscara de energia branca: CEGA e deixa VULNERÁVEL.', dmg: 14, fx: { blind: 60, vuln: 140 }, id: 'mascara-papel', kind: 'shot', name: 'Máscara de Papel', row: 0, sfx: 'whoosh', slot: 'simple', speed: 11, stun: 20 },
      { cd: 42, desc: 'Avanço que deixa um eco: o golpe se repete meio segundo depois.', dmg: 20, fx: { slow: 60 }, id: 'rastro-ontem', kind: 'dash', multiHit: 2, name: 'Rastro de Ontem', row: 1, sfx: 'dash', slot: 'simple', speed: 18, stun: 22 },
      { cd: 95, desc: 'Vê o próximo golpe do rival como um fantasma; desviar ou defender na janela dá contra-ataque garantido.', id: 'um-segundo-a-frente', kind: 'foresight', meter: 0, name: 'Um Segundo à Frente', row: 2, sfx: 'magic', slot: 'charge', time: 180, delayFoe: 18, counter: { dmg: 18, stun: 30, unblockable: true, fx: { vuln: 100 } }, boss: { delayFoe: 9, counterDmg: 12 } },
      { at: 'target', cd: 96, desc: 'Um pedaço de tempo que se repete: LENTO, TONTO e medidor travado.', dmg: 0.1, fx: { dizzy: 40, meterSlow: 180 }, id: 'hora-repetida', kind: 'zone', meter: 1, name: 'Hora Repetida', row: 3, sfx: 'magic', slot: 'charge', slow: 70, time: 280 },
      { cd: 120, desc: 'Corta o espaço: 10 s no vazio parado só de soco e chute; o dano guardado cai todo na volta.', id: 'dez-segundos-roubados', kind: 'timevoid', name: '3:34 — Dez Segundos Roubados', row: 4, sfx: 'ultimate', slot: 'ultimate', range: 260, startup: 20, invuln: true, time: 600, storeMult: 0.6, comboDecay: 0.04, comboFloor: 0.3, capPct: 0.4, capAbs: 60, minDmg: 15, whiffRefund: 0.4, after: { selfCdAdd: 180, foeImmune: 600, foeMeter: 0.25, relock: 1800 }, boss: { time: 300, canBlock: true, cap: 120 } },
    ],
    signature: { ability: { vuln: 80, slow: 40 }, desc: 'Cada habilidade deixa um ECO; com 3 ecos o próximo golpe causa +15%.', trait: 'MÁSCARA / ECO' },
  },
  'hora-morta': {
    element: 'tempo-morto',
    spamProfile: 'heavy',
    theme: 'chefe final: toques de telefone, pêndulo, tempo lento, caixa postal e os 12 ponteiros',
    powers: [
      { cd: 80, count: 4, desc: '4 sinos perseguem o rival e tocam: TONTO.', dmg: 6, fx: { dizzy: 30 }, homing: 0.45, id: 'badalada', kind: 'barrage', name: 'Badalada', row: 0, seek: true, sfx: 'magic', slot: 'simple' },
      { boomerang: true, cd: 60, desc: 'Lâmina de pêndulo que vai e volta: SANGRANDO.', dmg: 16, fx: { bleed: 140 }, heavy: true, id: 'pendulo', kind: 'shot', name: 'Pêndulo', row: 1, sfx: 'whoosh', slot: 'simple', speed: 9 },
      { at: 'target', cd: 110, desc: 'Tempo lento embaixo do rival: LENTO e medidor travado.', dmg: 0.1, fx: { chill: 120, meterSlow: 200 }, id: 'soneca', kind: 'zone', meter: 0, name: 'Soneca', row: 2, sfx: 'heavy', slot: 'charge', slow: 80, time: 300 },
      { armor: true, cd: 200, desc: 'Deixe seu recado: recupera vida e fica com armadura.', heal: 60, id: 'caixa-postal', kind: 'aura', meter: 1, name: 'Caixa Postal', row: 3, sfx: 'shield', slot: 'charge', time: 240 },
      { cd: 150, count: 12, desc: 'ULT: 12 ponteiros de luz em leque: SEM PODERES + VULNERÁVEL. Pule entre eles!', dmg: 8, fx: { lock: 70, vuln: 120 }, id: 'hora-morta-ult', kind: 'kradial', name: 'Hora Morta', row: 4, sfx: 'ultimate', slot: 'ultimate' },
    ],
    signature: { ability: {}, basic: {}, desc: 'Chefe do modo história. Efeitos duram 50% menos; abaixo de metade da vida entra na fase 2.', trait: 'O MINUTO QUE NÃO PASSA' },
  },
};

(function registerStoryCast() {
  if (typeof POWERS !== 'undefined') {
    Object.keys(STORY_KITS).forEach((id) => {
      const { signature, ...kit } = JSON.parse(JSON.stringify(STORY_KITS[id]));
      POWERS[id] = kit;
      if (typeof SIGNATURES !== 'undefined' && signature) SIGNATURES[id] = signature;
    });
  }
  if (typeof SPRITE_LAYOUT !== 'undefined' && SPRITE_LAYOUT.files) {
    SPRITE_LAYOUT.files.t = 'assets/sprites/t.png';
    SPRITE_LAYOUT.files['hora-morta'] = 'assets/sprites/hora-morta.png';
  }
  if (typeof FIGHTERS !== 'undefined' && !FIGHTERS.some((f) => f.id === 't')) {
    STORY_CAST.forEach((f) => FIGHTERS.push(f));
  }
})();
