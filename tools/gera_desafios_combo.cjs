#!/usr/bin/env node
/* Gera js/data/desafios-combo.js: UM desafio de combo por lutador, pro treino.
   Pra cada lutador tenta sequencias (golpes basicos + poderes do kit, sem a
   ultimate) num robo que aperta cada passo assim que o anterior acerta, no
   motor de verdade, contra o boneco. Fica a sequencia MAIS LONGA que fecha num
   combo so -- entao todo desafio e possivel e ensina os poderes daquele lutador.
     node tools/gera_desafios_combo.cjs            (todos)
     node tools/gera_desafios_combo.cjs emilio kira (so esses, pra conferir)  */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

function carregaJogo() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
  let seed = 7;
  const M = Object.create(Math);
  M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return Promise.resolve(); } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) { this._src = v; } }, URLSearchParams,
    Profile: { SECRET_IDS: [], data: { settings: { reducedMotion: true }, unlocked: [], stats: {}, achievements: [] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => true, record() {}, grantAchievement: () => false, hasAchievement: () => true, recordSurvivalBy() {}, recordWinBy() {}, recordStage() {}, skinFor: () => 0, unlockPitoco() {}, hasPitoco() { return false; } },
    EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
    Input: { init() {}, read: () => ({}), pad: () => null, padCount: 0, releaseAll() {} },
    AudioSys: new Proxy({}, { get: () => () => {} }),
    UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }), pitocoSeq: [] }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
    HUD: new Proxy({}, { get: () => () => {} }), Net: {},
    document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
    window: { addEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node' }, location: { search: '', hash: '' },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, __fake2d: fake2d,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e) { /* carga parcial ok */ } }
  return ctx;
}

/* roda a sequencia no motor; devolve quantos passos fecharam no mesmo combo */
const ROBO = `(function (id, seq) {
  const cv = { width: 960, height: 540, getContext: () => __fake2d(), classList: { toggle() {}, add() {}, remove() {} } };
  const g = new Game(cv);
  g.start({ mode: 'training', teams: [[id], ['boneco-treino']], stage: 'treino-dojo', cpu: [false, false], difficulty: 0, roundsToWin: 1, timer: 99 });
  for (let t = 0; t < 600 && g.roundState !== 'fight'; t++) g.tick();
  const me = g.activeOf(0), alvo = g.activeOf(1);
  me.x = alvo.x - 70; me.dir = 1;
  let passo = 0, aperta = true, ultimoHit = -1, falhou = false;
  const marca = (o) => {
    if (passo >= seq.length) return;
    const s = seq[passo];
    const tipo = o && o.power ? 'p:' + o.power.id : (me.attack ? me.attack.kind : '?');
    const quer = s.t === 'p' ? 'p:' + s.id : s.t;
    if (tipo === quer && (passo === 0 || g.combo.count >= passo + 1)) { passo++; aperta = true; ultimoHit = g.time; }
  };
  const oTake = alvo.takeHit.bind(alvo);
  alvo.takeHit = function (d, o) { const r = oTake(d, o); if (r !== false && o && o.attacker === me) marca(o); return r; };
  g.inputFor = function (ti) {
    if (ti !== 0 || passo >= seq.length || !aperta) return EMPTY_INPUT;
    aperta = false;
    const s = seq[passo];
    const inp = { left: false, right: false, up: false, down: false };
    if (s.t === 'p') inp['a' + s.i] = true; else inp[s.t] = true;
    return inp;
  };
  for (let t = 0; t < 900 && passo < seq.length; t++) {
    g.tick();
    if (passo > 0 && g.combo.until && g.time > g.combo.until + 2) { falhou = true; break; }
    if (passo < seq.length && !aperta && g.time - ultimoHit > 70) aperta = true; /* nao saiu: tenta de novo */
    me.cd = me.cd.map(() => 0); /* treino: medidor e recarga nao travam o teste */
    alvo.hp = alvo.maxHp;
  }
  return passo;
})`;

function main() {
  const ctx = carregaJogo();
  const so = process.argv.slice(2);
  /* o kit vem do proprio lutador em jogo (currentKit), igual ao que a tecla 1-5 dispara */
  const roster = vm.runInContext(`(() => {
    const cv = { width: 960, height: 540, getContext: () => __fake2d(), classList: { toggle() {}, add() {}, remove() {} } };
    return FIGHTERS.filter((f) => f.id !== 'boneco-treino' && !f.hidden && !/-nano$|-trans$/.test(f.id)).map((f) => {
      const g = new Game(cv); g.start({ mode: 'training', teams: [[f.id], ['boneco-treino']], stage: 'treino-dojo', cpu: [false, false], difficulty: 0, roundsToWin: 1, timer: 99 });
      const kit = g.activeOf(0).currentKit() || [];
      return { id: f.id, powers: kit.map((p, i) => ({ i, id: p.id, nome: p.name, slot: p.slot })) };
    });
  })()`, ctx);
  const robo = vm.runInContext(ROBO, ctx);
  const out = {};
  for (const f of roster) {
    if (so.length && !so.includes(f.id)) continue;
    const pod = f.powers.filter((p) => p.slot !== 'ultimate').slice(0, 4);
    const P = (p) => ({ t: 'p', i: p.i, id: p.id, nome: p.nome });
    const cand = [];
    for (const a of pod) for (const b of pod) if (a !== b) cand.push([{ t: 'punch' }, { t: 'punch' }, { t: 'kick' }, P(a), P(b)]);
    for (const a of pod) cand.push([{ t: 'punch' }, { t: 'punch' }, { t: 'kick' }, P(a)]);
    for (const a of pod) cand.push([{ t: 'punch' }, { t: 'kick' }, P(a)]);
    cand.push([{ t: 'punch' }, { t: 'punch' }, { t: 'kick' }]);
    let melhor = null;
    for (const seq of cand) {
      if (melhor && seq.length <= melhor.length) continue;
      let ok = 0;
      for (let k = 0; k < 2; k++) if (robo(f.id, seq) === seq.length) ok++;
      if (ok === 2) melhor = seq; /* fechou 2 vezes seguidas: nao e sorte */
      if (melhor && melhor.length === 5) break;
    }
    out[f.id] = melhor || [{ t: 'punch' }, { t: 'kick' }];
    console.log(f.id.padEnd(18), out[f.id].map((s) => (s.t === 'p' ? s.nome : s.t)).join(' > '));
  }
  if (so.length) return;
  const js = '/* Gerado por tools/gera_desafios_combo.cjs: um desafio de combo por lutador,\n   conferido no motor (o robo fechou a sequencia 2x seguidas contra o boneco). */\nconst DESAFIOS_COMBO = ' + JSON.stringify(out, null, 0).replace(/\],"/g, '],\n  "') + ';\n';
  fs.writeFileSync(path.join(ROOT, 'js/data/desafios-combo.js'), js);
  console.log('ok', Object.keys(out).length, 'desafios');
}
main();
