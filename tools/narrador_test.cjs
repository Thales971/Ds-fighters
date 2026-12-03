// NARRADOR QUE REAGE (js/engine/narrador.js), com o motor de verdade:
// primeiro sangue, contagem de combo (5/8/10/15), "por um fio" (<15% de vida,
// uma vez por lutador por round), "que virada" (quem ficou 35 pontos atras passa
// o rival), espacamento de 2,5 s, nunca por cima de outra voz, demo/sombra calados,
// treino so com combo, e os arquivos de audio existem.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
check('index.html carrega narrador.js depois do game.js', files.indexOf('js/engine/narrador.js') > files.indexOf('js/engine/game.js'));
let seed = 7;
const M = Object.create(Math);
M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const falas = [];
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
const R = vm.runInContext(`(() => {
  const cv = { width: 960, height: 540, getContext: () => (${fake2d.toString()})(), classList: { toggle() {}, add() {}, remove() {} } };
  const mk = (mode, extra) => { const g = new Game(cv); g.start(Object.assign({ mode, teams: [['emilio'], ['kira']], stage: 'treino-dojo', cpu: [false, false], difficulty: 1, roundsToWin: 2, timer: 99 }, extra || {})); for (let t = 0; t < 400 && g.roundState !== 'fight'; t++) g.tick(); return g; };
  const roda = (g, f) => { for (let t = 0; t < f; t++) g.tick(); };
  const out = {};
  const g = mk('versus');
  const a = g.activeOf(0), b = g.activeOf(1);
  a.x = 400; b.x = 470; a.dir = 1;
  const bate = (atk, vit, d) => { vit.status = {}; vit.hp = Math.max(1, vit.hp); g.registerHit(atk, vit, d || 2, false, 4, false); };
  __falas.length = 0;
  bate(a, b); roda(g, 2);
  out.primeiro = __falas.slice();
  /* combo de 6: fala no 5, nao fala no 6 */
  __falas.length = 0; g._narr.ultimo = -1e9;
  for (let k = 0; k < 5; k++) { bate(a, b); }
  roda(g, 2);
  out.combo5 = __falas.slice();
  bate(a, b); g._narr.ultimo = -1e9; roda(g, 2);
  out.combo6 = __falas.slice();
  bate(a, b); bate(a, b); g._narr.ultimo = -1e9; roda(g, 2);
  out.combo8 = __falas.slice();
  /* espacamento: duas reacoes seguidas -> a segunda espera; sem vez em 1,5 s ela some */
  __falas.length = 0; g._narr.ultimo = g.time; g.narrar('combo10', null, null, 3); roda(g, 60);
  out.esperou = __falas.slice();
  roda(g, 60); out.descartou = __falas.slice();
  /* nao fala por cima de outra voz */
  __falas.length = 0; g._narr.ultimo = -1e9; AudioSys.voiceActive = 1; g.narrar('combo15', null, null, 3); roda(g, 30);
  out.porCima = __falas.slice(); AudioSys.voiceActive = 0; roda(g, 2); out.depois = __falas.slice();
  /* por um fio: uma vez por lutador por round */
  __falas.length = 0; g._narr.ultimo = -1e9; a.hp = a.maxHp; b.hp = b.maxHp * 0.1; roda(g, 3);
  g._narr.ultimo = -1e9; roda(g, 3); out.fio = __falas.slice();
  /* virada: Emilio fica 60 pontos atras e depois passa */
  __falas.length = 0; g._narr.ultimo = -1e9; g._narr.deficit = [0, 0]; g._narr.virou = false;
  a.hp = a.maxHp * 0.2; b.hp = b.maxHp * 0.8; roda(g, 2);
  a.hp = a.maxHp * 0.6; b.hp = b.maxHp * 0.5; g._narr.ultimo = -1e9; roda(g, 2);
  a.hp = a.maxHp * 0.1; b.hp = b.maxHp * 0.9; roda(g, 2); a.hp = a.maxHp * 0.95; b.hp = b.maxHp * 0.2; g._narr.ultimo = -1e9; roda(g, 2);
  out.virada = __falas.filter((x) => x === 'virada').length;
  /* novo round: por um fio volta a valer */
  g.beginRound(); out.reset = JSON.stringify(g._narr.porFio) === '{}' && g._narr.virou === false;
  /* modos calados */
  const d = mk('demo'); __falas.length = 0; const da = d.activeOf(0), db = d.activeOf(1); d.registerHit(da, db, 2, false, 4, false); db.hp = db.maxHp * 0.05; for (let t = 0; t < 10; t++) d.tick();
  out.demo = __falas.slice();
  const tr = mk('training'); __falas.length = 0; const ta = tr.activeOf(0), tb = tr.activeOf(1);
  for (let k = 0; k < 5; k++) tr.registerHit(ta, tb, 1, false, 4, false); tb.hp = tb.maxHp * 0.05; for (let t = 0; t < 5; t++) tr.tick();
  out.treino = __falas.slice();
  /* tonteira: "Ficou tonto!" pelo narrador, nao mais "Combo perfeito!" */
  const g2 = mk('versus'); __falas.length = 0; const x = g2.activeOf(0), y = g2.activeOf(1); x.x = 400; y.x = 470;
  y.stunGauge = 120; y.takeHit(5, { attacker: x, height: 'unblockable', kx: 1, dirSign: 1, stun: 5, noScale: true }); for (let t = 0; t < 4; t++) g2.tick();
  out.tonto = __falas.slice();
  /* aparelho lento: o "LUTE!" ainda toca quando sai o 1o golpe e o combo chega a 5 logo depois.
     A fala do primeiro sangue (uma vez so) nao pode ser trocada pelo combo nem vencer na espera */
  const g3 = mk('versus'); __falas.length = 0; const p1 = g3.activeOf(0), p2 = g3.activeOf(1); p1.x = 400; p2.x = 470;
  AudioSys.voiceActive = 1;
  const bate3 = () => { p2.status = {}; p2.hp = Math.max(1, p2.hp); g3.registerHit(p1, p2, 2, false, 4, false); };
  bate3(); for (let t = 0; t < 40; t++) g3.tick();
  for (let k = 0; k < 4; k++) bate3();
  for (let t = 0; t < 80; t++) g3.tick();
  AudioSys.voiceActive = 0; for (let t = 0; t < 3; t++) g3.tick();
  out.lento = __falas.slice();
  return out;
})()`, ctx);
check('primeiro golpe da luta: "Primeiro sangue!"', R.primeiro.includes('primeiro_sangue'), R.primeiro.join(','));
check('5 golpes de combo: fala "5 golpes!"', R.combo5.includes('combo5'), R.combo5.join(','));
check('no 6o golpe nao repete nem usa o "combo" antigo', R.combo6.length === R.combo5.length && !R.combo6.includes('combo'), R.combo6.join(','));
check('8 golpes: "8 golpes seguidos!"', R.combo8.includes('combo8'), R.combo8.join(','));
check('reacao logo depois de outra espera a vez (2,5 s)', R.esperou.length === 0, R.esperou.join(','));
check('sem vez em 1,5 s, a reacao e descartada (nao fala atrasada)', R.descartou.length === 0, R.descartou.join(','));
check('nao fala por cima de outra voz; fala assim que liberar', R.porCima.length === 0 && R.depois.includes('combo15'), R.porCima.join(',') + ' / ' + R.depois.join(','));
check('"Está por um fio!" uma vez so (Kira com 10%)', R.fio.filter((x) => x === 'por_um_fio').length === 1, R.fio.join(','));
check('"Que virada!" uma vez por round', R.virada === 1, R.virada + 'x');
check('novo round zera "por um fio" e "virada"', R.reset);
check('demo (tela de titulo): narrador calado', R.demo.length === 0, R.demo.join(','));
check('treino: so conta combo (sem "por um fio")', R.treino.includes('combo5') && !R.treino.includes('por_um_fio') && !R.treino.includes('primeiro_sangue'), R.treino.join(','));
check('aparelho lento: "Primeiro sangue!" sai mesmo com o "LUTE!" demorando e um combo de 5 logo em seguida', R.lento[0] === 'primeiro_sangue', R.lento.join(',') || 'nada falado')
check('tonteira: narrador diz "Ficou tonto!" (nao "Combo perfeito!")', R.tonto.includes('tonto') && !R.tonto.includes('combo'), R.tonto.join(','));
const book = vm.runInContext('VOICE_BOOK', ctx);
const chaves = ['primeiro_sangue', 'virada', 'por_um_fio', 'combo5', 'combo8', 'combo10', 'combo15', 'tonto'];
check('8 falas novas do narrador gravadas', chaves.every((k) => book.announcer[k] && fs.statSync(path.join(ROOT, book.announcer[k].file)).size > 3000));
const audio = fs.readFileSync(path.join(ROOT, 'js/engine/audio.js'), 'utf8');
check('audio.js carrega as 8 falas (VOICE_FILES)', chaves.every((k) => audio.includes("'" + k + "'")));
console.log(fails ? 'NARRADOR: ' + fails + ' FALHAS de ' + n : 'NARRADOR: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
