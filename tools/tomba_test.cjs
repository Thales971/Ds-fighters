// TOMBA O TREVOSO (dez/2026): motoqueiro da brasa, arte do dono em arte-fonte/tomba-trevoso.
// - registrado (folhas normal + caveira de 15 poses, atlas de especiais e da moto, retrato, tabela, kit)
// - Corrente puxa o rival; Rastro da Moto anda de moto (poseArt) e deixa fogo no chao;
//   a ult vira a forma caveira (folha tomba-caveira, +20% de dano) e depois volta
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
check('roster.js carregado antes da tabela e dos kits', files.includes('js/data/roster.js') && files.indexOf('js/data/roster.js') < files.indexOf('js/data/balance-final.js') && files.indexOf('js/data/roster.js') < files.indexOf('js/data/kits-final.js'));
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
const png = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
for (const a of ['assets/sprites/tomba.png', 'assets/sprites/tomba-caveira.png', 'assets/fx/tomba-esp.png', 'assets/fx/tomba-moto.png', 'assets/abilities/tomba.png', 'assets/ui/face-tomba.png', 'assets/ui/portrait-tomba.png']) check('arquivo ' + a, fs.existsSync(path.join(ROOT, a)));
/* toda folha de lutador tem 15 linhas: uma folha maior muda o layout de TODOS (SpriteGen.reconcile) */
check('folhas normal e caveira em 1280x3900', ['tomba', 'tomba-caveira'].every((k) => png('assets/sprites/' + k + '.png').join('x') === '1280x3900'), ['tomba', 'tomba-caveira'].map((k) => png('assets/sprites/' + k + '.png').join('x')).join(' '));
check('atlas: especiais 1280x1280, moto 1600x800, habilidades 512x1152', png('assets/fx/tomba-esp.png').join('x') === '1280x1280' && png('assets/fx/tomba-moto.png').join('x') === '1600x800' && png('assets/abilities/tomba.png').join('x') === '512x1152');
const R = vm.runInContext(`(() => {
  const d = FIGHTERS.find((f) => f.id === 'tomba');
  const kit = POWERS.tomba && POWERS.tomba.powers;
  const out = {
    def: !!d, secret: d && d.secret, stats: d && d.stats, tab: BALANCE_FINAL.tomba, bhm: BALANCE_FINAL.bhm.power, lyra: BALANCE_FINAL.lyra.power,
    kinds: kit && kit.map((p) => p.kind), slots: kit && kit.map((p) => p.slot),
    sheets: kit && kit.every((p) => p.visualSheet === 'tomba'), assado: !!(KITS_FINAL && KITS_FINAL.tomba),
    art: ['abil:tomba', 'fx2:tomba', 'fx2:tomba-esp', 'fx2:tomba-moto'].map((k) => ART_SHEETS[k] && ART_SHEETS[k].rows).join(','),
    roster: ROSTER_PORTRAITS.order.indexOf('tomba'), sig: SIGNATURES.tomba && SIGNATURES.tomba.trait,
    layout: [SPRITE_LAYOUT.files.tomba, SPRITE_LAYOUT.files['tomba-caveira']].join(','), forma: SpriteGen.SKIN_FORMS.tomba,
    folhasLuta: Loadout.sheetsFor ? Loadout.sheetsFor(['tomba']).join(',') : '',
  };
  const mk = () => { const g = new Game({ width: 960, height: 540, getContext: () => ({}) , classList: { add() {}, remove() {}, toggle() {} } }); g.start({ mode: 'versus', teams: [['tomba'], ['du']], stage: 'treino-dojo', cpu: [false, false], roundsToWin: 1, timer: 99 }); for (let t = 0; t < 400 && g.roundState !== 'fight'; t++) g.tick(); return g; };
  const prep = (f, o, fx, ox) => { f.x = fx; o.x = ox; f.dir = 1; o.dir = -1; f.ultimate = 100; f.charge = [100, 100]; f.cd = f.cd.map(() => 0); f.castLock = 0; f.spamShared = 0; f.state = 'idle'; o.state = 'idle'; o.hitstun = 0; };
  /* CORRENTE: rival longe e puxado pra perto */
  let g = mk(); let f = g.activeOf(0), o = g.activeOf(1);
  prep(f, o, 250, 600);
  f.tryCast(0);
  let hp0 = o.hp;
  for (let t = 0; t < 30; t++) g.tick();
  out.corrente = { dist: Math.round(Math.abs(o.x - f.x)), dano: Math.round(hp0 - o.hp) };
  /* MOTO: anda de moto (poseArt), atravessa ~480px e deixa fogo no chao */
  g = mk(); f = g.activeOf(0); o = g.activeOf(1);
  prep(f, o, 150, 560);
  Art.images['fx2:tomba-moto'] = { naturalWidth: 1600, naturalHeight: 800 };
  f.tryCast(3);
  const x0 = f.x; let moto = 0, zonas = 0; hp0 = o.hp;
  for (let t = 0; t < 40; t++) { g.tick(); const pa = f.poseArt(); if (pa && pa.sheet === 'tomba-moto') moto++; zonas = Math.max(zonas, g.zones.filter((z) => z.trailOf === 'rastro-da-moto').length); }
  out.moto = { anda: Math.round(f.x - x0), moto, zonas, dano: Math.round(hp0 - o.hp) };
  /* ULT: forma caveira com +20% de dano, e volta ao normal depois */
  g = mk(); f = g.activeOf(0); o = g.activeOf(1);
  prep(f, o, 380, 560);
  const m0 = f.dmgMult(f.currentKit()[0]);
  f.tryCast(4);
  hp0 = o.hp;
  for (let t = 0; t < 90; t++) { g.tick(); o.hp = Math.max(o.hp, 1); }
  out.ult = { key: f.spriteKey(), forma: f.has('form'), mult: +(f.dmgMult(f.currentKit()[0]) / m0).toFixed(2), dano: Math.round(hp0 - o.hp) };
  f.status.form = 0;
  for (let t = 0; t < 3; t++) g.tick();
  out.volta = f.spriteKey();
  return out;
})()`, ctx);
check('registrado como lutador normal, fora da historia', R.def && !R.secret && R.layout === 'assets/sprites/tomba.png,assets/sprites/tomba-caveira.png' && R.sig === 'MOTOQUEIRO DA BRASA', JSON.stringify({ secret: R.secret, layout: R.layout, sig: R.sig }));
check('atributos = tabela final, forca entre o BHM e a Lyra', R.tab && R.stats.power === R.tab.power && R.stats.hp === R.tab.hp && R.tab.power > R.bhm && R.tab.power < R.lyra, JSON.stringify(R.stats));
check('kit de 5 (corrente, bafo, teleporte, moto, ult), tudo com a arte dele, assado no kits-final', JSON.stringify(R.kinds) === JSON.stringify(['pull', 'beam', 'rush', 'dash', 'rush']) && R.slots[4] === 'ultimate' && R.sheets && R.assado, JSON.stringify(R.kinds));
check('atlas registrados (habilidades 9 linhas, especiais 4, moto 2) e retrato na grade', R.art === '9,9,4,2' && R.roster >= 0, R.art + ' retrato ' + R.roster);
check('a luta carrega a forma caveira, a moto e os especiais', R.forma && R.forma[0] === 'tomba-caveira' && /fx2:tomba-moto/.test(R.folhasLuta) && /fx2:tomba-esp/.test(R.folhasLuta), R.folhasLuta);
check('CORRENTE INFERNAL: puxa o rival pra perto e machuca', R.corrente.dist < 130 && R.corrente.dano > 0, JSON.stringify(R.corrente));
check('RASTRO DA MOTO: de moto, atravessa a arena e deixa fogo no chao', R.moto.moto >= 20 && R.moto.anda >= 400 && R.moto.zonas >= 5 && R.moto.dano > 0, JSON.stringify(R.moto));
check('NOITE DO TREVOSO: forma caveira com +20% de dano', R.ult.key === 'tomba-caveira' && R.ult.forma && R.ult.mult === 1.2 && R.ult.dano > 0, JSON.stringify(R.ult));
check('depois da forma volta a folha normal', R.volta === 'tomba', R.volta);
console.log(`\nTOMBA: ${fails ? fails + ' FALHAS' : 'TUDO OK'} (${n} checks)`);
process.exit(fails ? 1 : 0);
