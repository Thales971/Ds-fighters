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
