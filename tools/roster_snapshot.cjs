/* Carrega os dados do jogo na ordem do index.html (como o navegador) e devolve
   um retrato JSON do estado FINAL dos lutadores: FIGHTERS, POWERS, SIGNATURES
   e ELEMENT_FX. Funcoes viram o proprio codigo-fonte (pra comparar tambem).
   Usado por tools/bake_kits.cjs e tools/kits_final_test.cjs.
   snapshot({ html, skip: ['js/data/x.js'] }) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeCtx() {
  const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } });
  const ctx = {
    console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, Number, String, Boolean, RegExp, Map, Set, Symbol, Error, Promise, parseInt, parseFloat, isNaN, isFinite,
    Image: class { set src(v) {} },
    Profile: new Proxy({ SECRET_IDS: ['du', 'iales', 'felipinho', 'maximilian', 'dolynho', 'kernor'], data: { settings: {}, unlocked: [], stats: {}, achievements: [] } }, { get: (t, k) => (k in t ? t[k] : () => null) }),
    AudioSys: new Proxy({}, { get: () => () => {} }),
    UI: new Proxy({}, { get: () => () => {} }),
    Input: new Proxy({}, { get: () => () => {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
    window: { addEventListener() {}, matchMedia: () => ({ matches: false }) }, navigator: { userAgent: 'node' },
    location: { search: '', hash: '' }, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  return ctx;
}

function scriptList(html) {
  return [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1])
    .filter((f) => /^(js\/asset-hashes\.js|assets\/sprites|js\/data)\//.test(f) || f === 'js/asset-hashes.js' || /^js\/engine\/(sprites|fx)\.js$/.test(f));
}

function ser(v, seen = new WeakSet()) {
  if (typeof v === 'function') return '[fn] ' + String(v);
  if (!v || typeof v !== 'object') return v;
  if (seen.has(v)) return '[ciclo]';
  seen.add(v);
  if (Array.isArray(v)) return v.map((x) => ser(x, seen));
  const o = {};
  for (const k of Object.keys(v).sort()) o[k] = ser(v[k], seen);
  return o;
}

function snapshot(opts = {}) {
  const html = opts.html || fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const skip = new Set(opts.skip || []);
  const ctx = makeCtx();
  const errors = [];
  for (const f of scriptList(html)) {
    if (skip.has(f)) continue;
    try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e) { errors.push(f + ': ' + e.message.slice(0, 100)); }
  }
  const g = vm.runInContext('({ FIGHTERS: typeof FIGHTERS !== "undefined" ? FIGHTERS : [], POWERS: typeof POWERS !== "undefined" ? POWERS : {}, SIGNATURES: typeof SIGNATURES !== "undefined" ? SIGNATURES : {}, ELEMENT_FX: typeof ELEMENT_FX !== "undefined" ? ELEMENT_FX : {} })', ctx);
  return {
    errors,
    data: {
      FIGHTERS: ser(g.FIGHTERS),
      POWERS: ser(g.POWERS),
      SIGNATURES: ser(g.SIGNATURES),
      ELEMENT_FX: ser(g.ELEMENT_FX),
    },
    raw: g,
  };
}

module.exports = { snapshot, scriptList, ser, ROOT };
