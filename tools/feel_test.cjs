// FEEL: agarrão não sai no soco, bloqueio não libera cancel, buffer curto, uma escala de combo.
const fs = require('fs');
const vm = require('vm');
const ctx = {
  console, process, Image: class { set src(v) {} }, Math, Date, URLSearchParams,
  Profile: { SECRET_IDS: [], data: { settings: { reducedMotion: false }, unlocked: [] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => false, record() {}, grantAchievement: () => true, hasAchievement: () => false, recordSurvivalBy() {}, recordWinBy() {}, skinFor: () => 0 },
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, releaseAll() {} },
  AudioSys: new Proxy({}, { get: () => () => {} }),
  UI: { show() {}, hide() {}, banner() {}, hud: new Proxy({}, { get: () => () => {} }), toast() {}, onMatchEnd() {}, cutIn() {}, say() {}, floatText() {}, announce() {}, pause() {} },
  Net: {}, AI: { think() { return { left: false, right: false, down: false, up: false, punch: false, kick: false }; }, level: (n) => n },
  document: { getElementById: () => null, createElement: () => ({ getContext: () => ({}), style: {} }), addEventListener() {}, hidden: false },
  window: { addEventListener() {} }, location: { search: '' }, setTimeout, clearTimeout, requestAnimationFrame: (cb) => setTimeout(cb, 16),
};
ctx.globalThis = ctx;
ctx.window = ctx;
vm.createContext(ctx);
const files = ['assets/sprites/layout.js', 'js/engine/sprites.js', 'js/data/fighters.js', 'js/data/powers.js', 'js/data/powers-turbo.js', 'js/data/powers-v4.js', 'js/data/powers-v5.js', 'js/data/powers-v6.js', 'js/data/powers-v7.js', 'js/data/powers-v8.js', 'js/data/powers-v9.js', 'js/data/powers-v10.js', 'js/data/powers-v11.js', 'js/data/roster.js', 'js/data/pets.js', 'js/data/kits-final.js', 'js/data/stages.js', 'js/data/events.js', 'js/data/stages-events.js', 'js/engine/loadout.js', 'js/engine/stage.js', 'js/engine/mechanics.js', 'js/engine/fx.js', 'js/engine/projectile.js', 'js/engine/fighter.js', 'js/engine/weather.js', 'js/engine/game.js', 'js/engine/ai.js', 'js/engine/input.js'];
for (const f of files) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('ERRO', f, e.message.slice(0, 120)); } }
const aiSrc = fs.readFileSync('js/engine/ai.js', 'utf8');
if (!aiSrc.includes('m.willBlock') || !aiSrc.includes('m.threatSig')) { console.log('FALHA a defesa ainda sorteia por quadro'); process.exit(1); }
console.log('OK    defesa decide uma vez por ameaca');

vm.runInContext(`
const fake2d = () => ({ canvas: null, save() {}, restore() {}, clearRect() {}, fillRect() {}, drawImage() {}, translate() {}, scale() {}, rotate() {}, beginPath() {}, ellipse() {}, fill() {}, fillText() {}, measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), set imageSmoothingEnabled(v) {} });
const mk = () => {
  const g = new Game({ width: 960, height: 540, getContext: () => fake2d(), toBuffer: () => Buffer.alloc(10), classList: { remove() {}, add() {}, toggle() {} } });
  g.start({ mode: 'versus', teams: [['du'], ['felipinho']], stage: 'treino-dojo', cpu: [false, false], roundsToWin: 2, timer: Infinity });
  for (let t = 0; t < 700 && g.roundState !== 'fight'; t++) g.tick();
  return g;
};
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const perto = (g) => {
  const a = g.activeOf(0), b = g.activeOf(1);
  a.x = 400; b.x = 450; a.dir = 1; b.dir = -1; a.y = 0; b.y = 0; a.onGround = true; b.onGround = true;
  a.state = 'idle'; b.state = 'idle'; a.stateTime = 0; b.stateTime = 0;
  a.buf = { punch: 0, kick: 0 }; b.buf = { punch: 0, kick: 0 };
  for (let i = 0; i < 10; i++) { a.buf['a' + i] = 0; b.buf['a' + i] = 0; }
  return [a, b];
};
let g = mk();
let [a, b] = perto(g);
a.buf.punch = 8;
a.tryActions({ left: false, right: true, down: false, up: false, punch: true, kick: false });
check('segurar frente e soco perto vira soco, nao agarrão', a.state === 'attack' && a.attack && a.attack.kind === 'punch', a.state + ' ' + (a.attack && a.attack.kind));
[a, b] = perto(g);
a.buf.punch = 8; a.buf.kick = 8;
a.tryActions({ left: false, right: true, down: false, up: false, punch: true, kick: true });
check('soco e chute juntos comecam o agarrão', a.state === 'throw', a.state);
check('agarrão ainda nao segurou no quadro 0', b.state !== 'thrown', b.state);
for (let t = 0; t < 12; t++) a.update({ left: false, right: true, down: false, up: false, punch: false, kick: false });
check('depois do startup o agarrão segura quem esta perto', b.state === 'thrown' || a._throwHold === true, b.state);
[a, b] = perto(g);
b.x = 700;
a.buf.punch = 8; a.buf.kick = 8;
a.tryActions({ left: false, right: true, down: false, up: false, punch: true, kick: true });
for (let t = 0; t < 16; t++) a.update({ left: false, right: true, down: false, up: false, punch: false, kick: false });
check('agarrão longe erra e nao segura', a._throwWhiff === true && b.state !== 'thrown', 'whiff=' + a._throwWhiff + ' ' + b.state);
[a, b] = perto(g);
b.blocking = true; b.state = 'block'; b.crouching = false;
a.startAttack('punch');
let guardou = false;
for (let t = 0; t < 30; t++) {
  a.checkMelee(a.attack);
  if (b.state === 'blockstun') guardou = true;
  a.stateTime++;
}
check('golpe na guarda nao marca hasHit (sem cancel)', guardou && a.hasHit === false, 'guardou=' + guardou + ' hasHit=' + a.hasHit);
a.press({ punch: true, kick: false });
check('buffer de soco dura 8 quadros', a.buf.punch === 8);
b.blocking = false; b.state = 'idle'; b.crouching = false; b.buf.punch = 8; b.hitstun = 4; b.lastHitBy = a;
const antes = b.hp;
b.takeHit(8, { attacker: a, height: 'mid', kx: 2, dirSign: 1, stun: 12 });
check('apanhar esvazia o buffer', b.buf.punch === 0, 'buf=' + b.buf.punch + ' hp ' + antes + '->' + b.hp);
check('tourneyTune medio bloqueia menos que o extremo', AI.tourneyTune(1).block < AI.tourneyTune(2).block && AI.tourneyTune(2).block < AI.tourneyTune(3).block, JSON.stringify([AI.tourneyTune(1).block, AI.tourneyTune(2).block, AI.tourneyTune(3).block]));
console.log('---');
console.log(fails === 0 ? 'FEEL: TUDO OK (' + n + ' checks)' : 'FEEL: ' + fails + ' FALHAS de ' + n);
process.exit(fails ? 1 : 0);
`, ctx);
