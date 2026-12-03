// MAIS FALAS POR LUTADOR (js/engine/falas.js), com o motor de verdade:
// 3 entradas que se alternam sem repetir, o segundo lutador responde com voz,
// provocacao ao ganhar round no meio da luta, vitoria + derrota no round que
// decide, vida baixa uma vez por round, e todos os 62 tem as 5 falas novas gravadas.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
check('index.html carrega falas.js depois do game.js', files.indexOf('js/engine/falas.js') > files.indexOf('js/engine/game.js'));
let seed = 7;
const M = Object.create(Math);
M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const falas = [];
const ditas = [];
const AudioSys = new Proxy({ voiceActive: 0 }, { get: (t, k) => (k in t ? t[k] : k === 'voice' ? (name) => { falas.push(name); return true; } : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const ctx = {
  console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return Promise.resolve(); } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) { this._src = v; } }, URLSearchParams,
  Profile: { SECRET_IDS: [], data: { settings: { reducedMotion: true }, unlocked: [], stats: {}, achievements: [] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => true, record() {}, grantAchievement: () => false, hasAchievement: () => true, recordSurvivalBy() {}, recordWinBy() {}, recordStage() {}, skinFor: () => 0, unlockPitoco() {}, hasPitoco() { return false; } },
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, releaseAll() {} },
  AudioSys,
  UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }), pitocoSeq: [] }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
  HUD: new Proxy({}, { get: () => () => {} }), Net: {},
  document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
  window: { addEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node' }, location: { search: '', hash: '' },
  setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e) { check('carga ' + f, false, e.message.slice(0, 80)); } }
ctx.__falas = falas;
ctx.__ditas = ditas;
const R = vm.runInContext(`(() => {
  const cv = { width: 960, height: 540, getContext: () => (${fake2d.toString()})(), classList: { toggle() {}, add() {}, remove() {} } };
  const mk = (ids, extra) => { const g = new Game(cv); const os = g.say; g.say = function (f, text, file) { __ditas.push([f.def.id, text, file || null]); return os.apply(this, arguments); }; g.start(Object.assign({ mode: 'versus', teams: [[ids[0]], [ids[1]]], stage: 'treino-dojo', cpu: [false, false], difficulty: 1, roundsToWin: 2, timer: 99 }, extra || {})); return g; };
  const roda = (g, f) => { for (let t = 0; t < f; t++) g.tick(); };
  const out = {};
  /* entradas: 6 lutas seguidas do Emilio x Kira -> varias entradas diferentes, nunca igual a anterior */
  const entradasA = [], entradasB = [];
  for (let k = 0; k < 6; k++) { __ditas.length = 0; const g = mk(['emilio', 'kira']); roda(g, 400);
    const da = __ditas.filter((x) => x[0] === 'emilio'), db = __ditas.filter((x) => x[0] === 'kira');
    entradasA.push(da[0] && da[0][1]); entradasB.push(db[0] && [db[0][1], db[0][2]]); }
  out.entradasA = entradasA; out.entradasB = entradasB;
  /* round 1 decidido no meio da luta: vencedor provoca; round 2 decide: vitoria + derrota */
  __ditas.length = 0;
  const g = mk(['emilio', 'kira']); roda(g, 400);
  __ditas.length = 0;
  const a = g.activeOf(0), b = g.activeOf(1);
  b.hp = 1; b.status = {}; b.takeHit(50, { attacker: a, height: 'unblockable', kx: 1, dirSign: 1, stun: 5, noScale: true });
  roda(g, 5); out.round1 = __ditas.slice();
  for (let t = 0; t < 600 && g.roundState !== 'fight'; t++) g.tick();
  __ditas.length = 0;
  const a2 = g.activeOf(0), b2 = g.activeOf(1);
  /* vida baixa: Kira com 20% -> uma vez so */
  b2.hp = b2.maxHp * 0.2; roda(g, 3); roda(g, 3); out.vidaBaixa = __ditas.slice();
  __ditas.length = 0;
  b2.hp = 1; b2.status = {}; b2.takeHit(50, { attacker: a2, height: 'unblockable', kx: 1, dirSign: 1, stun: 5, noScale: true });
  roda(g, 10); out.final = __ditas.slice();
  return out;
})()`, ctx);
const book = vm.runInContext('VOICE_BOOK', ctx);
const txt = (id, k) => book.fighters[id] && book.fighters[id][k] && book.fighters[id][k].text;
const intros = ['intro', 'intro2', 'intro3'].map((k) => txt('emilio', k));
check('Emilio: 3 entradas diferentes gravadas', new Set(intros).size === 3, intros.join(' | '));
check('6 lutas: usa pelo menos 2 entradas e nunca repete a da luta anterior', new Set(R.entradasA).size >= 2 && R.entradasA.every((x, i) => i === 0 || x !== R.entradasA[i - 1]) && R.entradasA.every((x) => intros.includes(x)), R.entradasA.join(' | '));
check('o segundo lutador responde COM voz (antes era so legenda)', R.entradasB.every((x) => x && x[1] && /fighters\/kira-intro/.test(x[1])), JSON.stringify(R.entradasB[0]));
check('round ganho no meio da luta: vencedor provoca (taunt), nao diz a vitoria', R.round1.some((x) => x[0] === 'emilio' && x[1] === txt('emilio', 'taunt')) && !R.round1.some((x) => x[1] === txt('emilio', 'win')), JSON.stringify(R.round1));
check('perdedor do round do meio nao diz derrota', !R.round1.some((x) => x[0] === 'kira' && x[1] === txt('kira', 'lose')));
check('vida baixa (20%): Kira fala uma vez so', R.vidaBaixa.filter((x) => x[0] === 'kira' && x[1] === txt('kira', 'lowhp')).length === 1, JSON.stringify(R.vidaBaixa));
const iv = R.final.findIndex((x) => x[0] === 'emilio' && x[1] === txt('emilio', 'win'));
const id = R.final.findIndex((x) => x[0] === 'kira' && x[1] === txt('kira', 'lose'));
check('round que decide: vitoria do Emilio e DEPOIS a derrota da Kira, com arquivo de voz', iv >= 0 && id > iv && /kira-lose\.mp3$/.test(R.final[id][2] || ''), JSON.stringify(R.final));
const ids = Object.keys(book.fighters);
const kinds = ['intro2', 'intro3', 'taunt', 'lowhp', 'lose'];
const falt = [];
for (const fid of ids) for (const k of kinds) { const r = book.fighters[fid][k]; if (!r || !r.text || !fs.existsSync(path.join(ROOT, r.file)) || fs.statSync(path.join(ROOT, r.file)).size < 2000) falt.push(fid + ':' + k); }
check('62 lutadores x 5 falas novas gravadas (310 arquivos)', ids.length >= 62 && falt.length === 0, falt.slice(0, 6).join(' ') || (ids.length * kinds.length) + ' falas');
const repetidas = ids.filter((fid) => new Set(['intro', 'intro2', 'intro3'].map((k) => txt(fid, k))).size < 3);
check('nenhum lutador com entradas repetidas', repetidas.length === 0, repetidas.join(' '));
console.log(fails ? 'FALAS: ' + fails + ' FALHAS de ' + n : 'FALAS: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
