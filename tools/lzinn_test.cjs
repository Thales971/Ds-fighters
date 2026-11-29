// LZINN (dez/2026): influenciador apostador, ult exclusiva JACKPOT (estilo Hakari).
// - registrado (sprites, atlas de 17 linhas, retrato, tabela, kit no kits-final)
// - roleta: gira ~1s, sorteia; JACKPOT = raios + imortal/regenera/barras cheias;
//   ERROU = raio menor, devolve barra e a chance do proximo giro sobe
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
check('fighters-lzinn.js carregado antes da tabela e dos kits', files.includes('js/data/fighters-lzinn.js') && files.indexOf('js/data/fighters-lzinn.js') < files.indexOf('js/data/balance-final.js') && files.indexOf('js/data/fighters-lzinn.js') < files.indexOf('js/data/kits-final.js'));
let seed = 7;
const M = Object.create(Math);
M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const ctx = {
  console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return Promise.resolve(); } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) { this._src = v; } }, URLSearchParams,
  Profile: { SECRET_IDS: [], data: { settings: { reducedMotion: true }, unlocked: [], stats: {}, achievements: [] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => true, record() {}, grantAchievement: () => false, hasAchievement: () => true, recordSurvivalBy() {}, recordWinBy() {}, recordStage() {}, skinFor: () => 0, unlockPitoco() {}, hasPitoco() { return false; } },
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, releaseAll() {} },
  AudioSys: new Proxy({}, { get: () => () => {} }),
  UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }), pitocoSeq: [] }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
  HUD: new Proxy({}, { get: () => () => {} }), Net: {},
  document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
  window: { addEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node' }, location: { search: '', hash: '' },
  setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
const files2 = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1])
  .filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
for (const f of files2) {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e) { check('carga ' + f, false, e.message.slice(0, 80)); }
}
for (const a of ['assets/sprites/lzinn.png', 'assets/abilities/lzinn.png', 'assets/ui/face-lzinn.png', 'assets/ui/portrait-lzinn.png']) check('arquivo ' + a, fs.existsSync(path.join(ROOT, a)));
const R = vm.runInContext(`(() => {
  const d = FIGHTERS.find((f) => f.id === 'lzinn');
  const kit = POWERS.lzinn && POWERS.lzinn.powers;
  const out = {
    def: !!d, secret: d && d.secret, stats: d && d.stats, tab: BALANCE_FINAL.lzinn,
    kinds: kit && kit.map((p) => p.kind), slots: kit && kit.map((p) => p.slot),
    sheets: kit && kit.every((p) => p.visualSheet === 'lzinn'), assado: !!(KITS_FINAL && KITS_FINAL.lzinn),
    art: ART_SHEETS['abil:lzinn'] && ART_SHEETS['abil:lzinn'].rows, art2: ART_SHEETS['fx2:lzinn'] && ART_SHEETS['fx2:lzinn'].rows,
    roster: ROSTER_PORTRAITS.order.indexOf('lzinn'), sig: SIGNATURES.lzinn && SIGNATURES.lzinn.trait,
    layout: SPRITE_LAYOUT.files.lzinn,
  };
  /* uma luta de verdade: Lzinn x Jester, ult com a roleta forcada pros dois lados */
  const mk = () => { const g = new Game({ width: 960, height: 540, getContext: () => ({}) , classList: { add() {}, remove() {}, toggle() {} } }); g.start({ mode: 'versus', teams: [['lzinn'], ['jester']], stage: 'treino-dojo', cpu: [false, false], roundsToWin: 1, timer: 99 }); for (let t = 0; t < 400 && g.roundState !== 'fight'; t++) g.tick(); return g; };
  const ult = (g, rnd) => {
    const f = g.activeOf(0), o = g.activeOf(1);
    f.x = 380; o.x = 560; f.ultimate = 100; f.cd = f.cd.map(() => 0); f.castLock = 0; f.spamShared = 0; f.state = 'idle';
    const kitUlt = f.currentKit().findIndex((p) => p.slot === 'ultimate');
    const cast = f.tryCast(kitUlt);
    g.rnd = () => rnd;
    const hp0 = o.hp;
    let spun = 0;
    for (let t = 0; t < 140; t++) { g.tick(); if (f._jp) spun++; o.hp = Math.max(o.hp, 1); }
    return { f, o, cast, spun, dano: hp0 - o.hp };
  };
  const g1 = mk(); const a = ult(g1, 0.01);
  out.ganhou = { cast: a.cast, spun: a.spun, jackpot: a.f.has('jackpot'), armadura: a.f.has('armor'), barras: a.f.charge.join(','), dano: Math.round(a.dano) };
  /* imortal: dano letal no jackpot deixa com 1 de vida e ele regenera */
  a.f.hp = 5; a.f.takeHit(999, { attacker: a.o, kx: 3, dirSign: 1, stun: 10 });
  out.imortal = { hp: a.f.hp, vivo: a.f.alive };
  for (let t = 0; t < 60; t++) g1.tick();
  out.regen = a.f.hp;
  const g2 = mk(); const b = ult(g2, 0.99);
  out.errou = { cast: b.cast, jackpot: b.f.has('jackpot'), ult: Math.round(b.f.ultimate), pity: b.f._jpPity, dano: Math.round(b.dano) };
  /* sem jackpot, dano letal derruba normalmente */
  b.f.hp = 5; b.f.takeHit(999, { attacker: b.o, kx: 3, dirSign: 1, stun: 10 });
  out.caiu = !b.f.alive;
  return out;
})()`, ctx);
check('registrado como lutador normal', R.def && !R.secret && R.layout === 'assets/sprites/lzinn.png' && R.sig === 'SORTE DE INFLUENCER', JSON.stringify({ secret: R.secret, layout: R.layout, sig: R.sig }));
check('atributos = tabela final (balance-final.js)', R.tab && R.stats.power === R.tab.power && R.stats.hp === R.tab.hp, JSON.stringify(R.stats));
check('kit de 5 com a ult jackpot, tudo com a arte dele, assado no kits-final', JSON.stringify(R.kinds) === JSON.stringify(['shot', 'barrage', 'pillar', 'shot', 'jackpot']) && R.slots[4] === 'ultimate' && R.sheets && R.assado, JSON.stringify(R.kinds));
check('atlas de 17 linhas registrado (abil + fx2) e retrato na grade', R.art === 17 && R.art2 === 17 && R.roster >= 0, R.art + '/' + R.art2 + ' retrato ' + R.roster);
check('JACKPOT: roleta gira ~1s antes do resultado', R.ganhou.cast && R.ganhou.spun >= 50, 'girou ' + R.ganhou.spun + ' quadros');
check('JACKPOT: estado jackpot + armadura + barras cheias + raios no rival', R.ganhou.jackpot && R.ganhou.armadura && R.ganhou.barras === '100,100' && R.ganhou.dano > 0, JSON.stringify(R.ganhou));
check('JACKPOT: imortal (dano letal deixa com 1 de vida) e regenera', R.imortal.vivo && R.imortal.hp === 1 && R.regen > 1, JSON.stringify(R.imortal) + ' regen=' + R.regen);
check('ERROU: sem jackpot, devolve barra da ult, chance do proximo sobe e ainda da um raio', !R.errou.jackpot && R.errou.ult >= 40 && R.errou.pity > 0 && R.errou.dano > 0, JSON.stringify(R.errou));
check('sem jackpot ele cai normalmente', R.caiu);
console.log(`\nLZINN: ${fails ? fails + ' FALHAS' : 'TUDO OK'} (${n} checks)`);
process.exit(fails ? 1 : 0);
