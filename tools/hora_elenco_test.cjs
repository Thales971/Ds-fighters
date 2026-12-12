/* T e Hora Morta: kit do roteiro, anti-spam, vazio com teto, fase 2 abaixo de 50%.
   Não mexe no FIGHTERS do arcade (continua 63) nem no historia.js do torneio. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, loadImage } = require('canvas');

let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const html = fs.readFileSync('index.html', 'utf8');
check('historia.js do torneio continua no index', html.includes('js/data/historia.js') && html.includes('js/ui/historia.js'));
check('elenco da história carrega depois do kits-final', html.indexOf('js/story/elenco.js') > html.indexOf('js/data/kits-final.js'));

const ctx = {
  console, Math, JSON, Object, Array, Image: class { set src(v) { this._src = v; } },
  document: { getElementById: () => null, createElement: () => createCanvas(8, 8) },
};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext('const POWERS = {}; const SIGNATURES = {}; const SPRITE_LAYOUT = { files: {} };', ctx);
vm.runInContext(fs.readFileSync('js/story/elenco.js', 'utf8'), ctx);
const cast = vm.runInContext('STORY_CAST', ctx);
const powers = vm.runInContext('POWERS', ctx);
const t = cast.find((f) => f.id === 't');
const hm = cast.find((f) => f.id === 'hora-morta');
check('T está no elenco, vida de versus e abaixo do teto', !!t && t.stats.hp === 166 && t.stats.hp < 200);
check('Hora Morta id hora-morta, chefe, vida de versus normal', hm && hm.id === 'hora-morta' && hm.boss && hm.stats.hp === 166 && hm.stats.hp < 500);
check('T tem 5 poderes e perfil chain', powers.t.powers.length === 5 && powers.t.spamProfile === 'chain');
check('Hora Morta tem perfil heavy (anti-spam)', powers['hora-morta'].spamProfile === 'heavy');
const ids = powers.t.powers.map((p) => p.id);
check('poderes do T na ordem do kit', ids.join(',') === 'mascara-papel,rastro-ontem,um-segundo-a-frente,hora-repetida,dez-segundos-roubados');
const ult = powers.t.powers[4];
check('ult 10s, teto 60, relock 30s', ult.time === 600 && ult.capAbs === 60 && ult.after.relock === 1800);
check('ult de chefe 5s e teto 120', ult.boss.time === 300 && ult.boss.cap === 120);
const krad = powers['hora-morta'].powers[4];
check('ult da Hora Morta são 12 ponteiros', krad.kind === 'kradial' && krad.count === 12);
check('folhas registradas', vm.runInContext('SPRITE_LAYOUT.files.t', ctx) === 'assets/sprites/t.png');

const fighter = fs.readFileSync('js/engine/fighter.js', 'utf8');
check('o motor conhece foresight e timevoid', fighter.includes("case 'foresight'") && fighter.includes("case 'timevoid'"));
check('leque usa count e o Kernor sem count continua 8', fighter.includes('p.count || 8'));
check('fase 2 da Hora Morta tem texto próprio', fighter.includes('O RELÓGIO ACELERA') && fighter.includes('NÚCLEO EM FÚRIA'));

const pngT = fs.readFileSync('assets/sprites/t.png');
const pngH = fs.readFileSync('assets/sprites/hora-morta.png');
check('folha do T existe', pngT.length > 10000);
check('folha da Hora Morta existe', pngH.length > 10000);
check('fundo do vazio copiado', fs.existsSync('assets/story/vazio.jpg'));

(async () => {
  const im = await loadImage(path.resolve('assets/sprites/t.png'));
  check('folha do T é 4x15 de 320x260', im.width === 1280 && im.height === 3900, im.width + 'x' + im.height);
  const hmIm = await loadImage(path.resolve('assets/sprites/hora-morta.png'));
  check('folha da Hora Morta no mesmo formato', hmIm.width === 1280 && hmIm.height === 3900);

  /* teto do estalo: 8 socos de 6 viram bem menos que 60, e o piso é 15 */
  const fake = {
    timeVoid: null,
    floatText() {},
    audio: { play() {} },
    shake() {},
  };
  const Game = function Game() {};
  const Fighter = function Fighter() {};
  const box = { console, Math, Game, Fighter, Image: class { set src(v) { this._src = v; } } };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(fs.readFileSync('js/story/vazio.js', 'utf8'), box);
  const g = new (vm.runInContext('Game', box))();
  Object.assign(g, fake);
  const foe = { alive: true, x: 400, y: 0, maxHp: 420, hp: 420, ultimate: 0, cd: [0, 0, 0, 0, 0], frame: 0, def: {}, takeHit(d) { this.hp -= d; this.last = d; } };
  const owner = { x: 300, dir: 1, cd: [0, 0, 0, 0, 0], cast: { i: 4 }, ultimate: 0, addStatus() {} };
  g.openTimeVoid(owner, ult, foe);
  check('acerto abre o vazio de 600 quadros', g.timeVoid && g.timeVoid.left === 600);
  for (let i = 0; i < 40; i++) g.storeVoidHit(6);
  const antes = foe.hp;
  g.resolveTimeVoid();
  const pago = antes - foe.hp;
  check('estalo paga no mínimo 15 e no máximo 60', pago >= 15 && pago <= 60, String(Math.round(pago)));
  check('vazio fechou', g.timeVoid == null);

  const boss = { alive: true, x: 500, y: 0, maxHp: 2000, hp: 2000, ultimate: 0, def: { boss: true }, takeHit(d) { this.last = d; this.hp -= d; } };
  const owner2 = { x: 300, dir: 1, cd: [0, 0, 0, 0, 0], cast: { i: 4 }, ultimate: 0, addStatus() {} };
  g.openTimeVoid(owner2, ult, boss);
  check('chefe fica 300 quadros e pode defender', g.timeVoid && g.timeVoid.left === 300 && g.timeVoid.canBlock);
  for (let i = 0; i < 80; i++) g.storeVoidHit(9);
  g.resolveTimeVoid();
  check('teto do chefe é 120', boss.last <= 120 && boss.last >= 15, String(Math.round(boss.last)));

  const longe = { alive: true, x: 900, y: 0, maxHp: 420, def: {}, blocking: false, state: 'idle' };
  const owner3 = { x: 100, dir: 1, cd: [0, 0, 0, 0, 100], cast: { i: 4 }, ultimate: 0, addStatus() {} };
  g.openTimeVoid(owner3, ult, longe);
  check('corte longe gasta a ult e devolve 40% do medidor', !g.timeVoid && owner3.ultimate === 40, String(owner3.ultimate));
  check('recarga do erro é metade do relock', owner3.cd[4] === 900);

  console.log(fails ? 'ELENCO HISTÓRIA: ' + fails + ' FALHAS de ' + n : 'ELENCO HISTÓRIA: TUDO OK (' + n + ')');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
