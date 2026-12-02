// RIVALIDADES EM DIALOGO (70 pares): quem provoca fala e o rival responde com a propria voz.
// - 60+ pares, sem par repetido (nem invertido), ids validos, cada um com resposta
// - todos os 140 arquivos existem; a resposta usa o arquivo __resposta
// - no motor: a provocacao sai de quem esta no campo 'a' (em qualquer lado da tela)
//   e a resposta do outro vem DEPOIS, pela fila de falas (nao corta)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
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
  const luta = (l, r) => { const g = new Game(cv); const os = g.say; g.say = function (f, text, file) { __ditas.push([f.def.id, text, file || null]); return os.apply(this, arguments); }; g.start({ mode: 'versus', teams: [[l], [r]], stage: 'treino-dojo', cpu: [false, false], difficulty: 1, roundsToWin: 2, timer: 99 }); for (let t = 0; t < 400; t++) g.tick(); return g; };
  const out = {};
  __ditas.length = 0; luta('dev-veterano', 'john-vibe'); out.normal = __ditas.slice(0, 2);
  __ditas.length = 0; luta('john-vibe', 'dev-veterano'); out.invertido = __ditas.slice(0, 2);
  __ditas.length = 0; luta('emilio', 'odette'); out.antiga = __ditas.slice(0, 2);
  return out;
})()`, ctx);
const book = vm.runInContext('VOICE_BOOK', ctx);
const R2 = book.rivalries;
const ids = new Set(vm.runInContext('FIGHTERS.map((f) => f.id)', ctx));
check('60 a 80 rivalidades', R2.length >= 60 && R2.length <= 80, R2.length + ' pares');
const chaves = R2.map((r) => [r.a, r.b].sort().join('+'));
check('nenhum par repetido (nem invertido)', new Set(chaves).size === chaves.length);
check('ids validos e ninguem rivaliza consigo mesmo', R2.every((r) => ids.has(r.a) && ids.has(r.b) && r.a !== r.b), R2.filter((r) => !ids.has(r.a) || !ids.has(r.b)).map((r) => r.a + '>' + r.b).join(' '));
check('todas tem resposta do rival', R2.every((r) => r.resposta && r.resposta.text && /__resposta\.mp3$/.test(r.resposta.file)));
const falt = R2.flatMap((r) => [r.file, r.resposta && r.resposta.file]).filter((f) => !f || !fs.existsSync(path.join(ROOT, f)) || fs.statSync(path.join(ROOT, f)).size < 2000);
check('140 arquivos de voz gravados', falt.length === 0, falt.slice(0, 4).join(' ') || '140');
const envolvidos = new Set(R2.flatMap((r) => [r.a, r.b]));
check('pelo menos 50 lutadores diferentes tem rival', envolvidos.size >= 50, envolvidos.size + ' lutadores');
const rv = R2.find((r) => r.a === 'dev-veterano' && r.b === 'john-vibe');
check('Dev Veterano provoca e John responde, com voz e nessa ordem', R.normal.length === 2 && R.normal[0][0] === 'dev-veterano' && R.normal[0][1] === rv.text && R.normal[1][0] === 'john-vibe' && R.normal[1][1] === rv.resposta.text && /__resposta\.mp3$/.test(R.normal[1][2] || ''), JSON.stringify(R.normal));
check('com os lados trocados na tela, quem provoca continua sendo o Dev Veterano', R.invertido.length === 2 && R.invertido[0][0] === 'dev-veterano' && R.invertido[1][0] === 'john-vibe', JSON.stringify(R.invertido));
check('rivalidade antiga (Emilio x Odette) agora tem resposta', R.antiga.length === 2 && R.antiga[1][0] === 'odette', JSON.stringify(R.antiga));
console.log(fails ? 'RIVALIDADES: ' + fails + ' FALHAS de ' + n : 'RIVALIDADES: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
