/* Bot do Capítulo 1: joga as 61 lutas, com o mesmo cfg que o jogo monta
   (HoraLuta.cfg), em cada dificuldade. O T é uma CPU nível 2 e segura o
   ATENDER na luta da Hora Morta; o resto (RESPIRAR, proteger o amigo) fica
   por conta da IA, então a % de missão é só um indicativo — o que vale aqui
   é ninguém travar, nenhum erro e o tempo de cada luta.
   Uso: node tools/hora_qa_sim.cjs [--runs 2] [--seed 3] [--fase 6,29] [--dif 1] [--out x.json]
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const RUNS = Number(arg('runs', 2));
const SEED = Number(arg('seed', 3));
const SO_FASE = arg('fase', '');
const FASES = SO_FASE ? SO_FASE.split(',').map(Number) : null;
const SO_DIF = arg('dif', '');
const DIFS = SO_DIF ? SO_DIF.split(',').map(Number) : [0, 1, 2, 3];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const M = Object.create(Math); M.random = rng(SEED);
const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: [], width: 1 })), set: (t, k, v) => { t[k] = v; return true; } });
const el = () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {}, classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, appendChild() {}, addEventListener() {}, remove() {}, setAttribute() {} });
let fim = null;
const ctx = {
  console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return { catch() {} }; } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) {} }, URLSearchParams,
  Profile: { SECRET_IDS: ['t', 'hora-morta'], data: { settings: { reducedMotion: true, shake: false }, unlocked: ['t'] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => true, foraDoTorneio: (id) => id !== 't', record() {}, grantAchievement: () => false, hasAchievement: () => true, recordSurvivalBy() {}, recordWinBy() {}, recordStage() {}, skinFor: () => 0, save() {}, redeem() {} },
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, releaseAll() {} },
  AudioSys: new Proxy({}, { get: () => () => {} }),
  UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }), onMatchEnd: (r) => { fim = r; } }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
  HUD: new Proxy({}, { get: () => () => {} }), Net: {},
  localStorage: { getItem: () => null, setItem() {} },
  document: { getElementById: () => null, createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, removeEventListener() {}, body: Object.assign(el(), { dataset: {} }) },
  window: { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node', getGamepads: () => [] },
  location: { search: '', hash: '' }, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
};
ctx.globalThis = ctx;
vm.createContext(ctx);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1])
  .filter((f) => /^(assets\/sprites|js\/data|js\/engine|js\/story)\//.test(f))
  .filter((f) => !/engine\/(audio|input)\.js$/.test(f));
let cargaErros = 0;
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { cargaErros++; process.stderr.write('carga ' + f + ': ' + e.message.slice(0, 100) + '\n'); }
}

const api = vm.runInContext('({ Game, HORA_FASES, HORA_DIFS, HoraLuta, HoraPalcos, horaMissaoOk, HoraModo: typeof HoraModo !== "undefined" ? HoraModo : null, localStorage })', ctx);
/* sem pintar palco no Node (getImageData não existe aqui) */
api.HoraPalcos.aplicar = () => {};
/* o bot segura o ATENDER na fase C do chefe */
api.HoraLuta.segurandoAtender = () => true;
const canvas = { width: 960, height: 540, getContext: () => fake2d(), classList: { toggle() {}, add() {}, remove() {} } };

function uma(fase, L, sub, dif, carry) {
  const c = api.HoraLuta.cfg({ fase, L, sub, dif, carry, presentes: fase.id === 29 ? ['luvas', 'brasa', 'chao'] : [] });
  c.cpu = [true, true];
  const g = new api.Game(canvas);
  fim = null;
  let guard = 0;
  try {
    g.start(c);
    if (g.weather && g.weather.set) { g.weather.set('clear'); g.weather.pool = ['clear']; }
    const jog = g.teams[0].members[0];
    jog.aiLevel = 2;
    const teto = 60 * 60 * 14;
    while (g.running && !fim && guard < teto) { g.tick(); guard++; }
  } catch (e) {
    api.HoraLuta.limpar();
    return { erro: String(e.stack || e.message).split('\n').slice(0, 3).join(' | ').slice(0, 220) };
  }
  const res = fim || { winner: -1, seconds: Math.round(guard / 60) };
  const rel = api.HoraLuta.relatorio(res, g);
  const ef = (k) => (L.efeitos || []).indexOf(k) >= 0;
  const ok = api.horaMissaoOk(c.horaMissao, rel) || ef('podePerder') || ef('naoPerde');
  const bonus = c.horaBonus ? api.horaMissaoOk(c.horaBonus, rel) : false;
  api.HoraLuta.limpar();
  return { travou: !fim, venceu: rel.venceu, ok, bonus, seg: rel.segundos, vida: rel.vida, hp: rel.hp, vidas: rel.vidas };
}

const t0 = Date.now();
const linhas = [];
let erros = 0, travas = 0;
const lista = FASES ? api.HORA_FASES.filter((f) => FASES.includes(f.id)) : api.HORA_FASES;
for (const fase of lista) {
  fase.lutas.forEach((L, li) => {
    const quem = L.sombra ? 'sombra ' + L.sombra : (Array.isArray(L.contra) ? L.contra.join('+') : L.contra);
    for (const d of DIFS) {
      let n = 0, ko = 0, ok = 0, bo = 0, seg = 0, err = '';
      for (let r = 0; r < RUNS; r++) {
        M.random = rng(SEED + fase.id * 17 + li * 5 + d * 101 + r * 1009);
        const partes = Array.isArray(L.contra) ? L.contra.length : 1;
        let carry = null, u = null, total = 0;
        for (let sub = 0; sub < partes; sub++) {
          u = uma(fase, L, sub, d, carry);
          if (u.erro) break;
          total += u.seg;
          if (!u.venceu) break;
          carry = { hp: u.hp };
        }
        n++;
        if (u.erro) { err = u.erro; erros++; continue; }
        if (u.travou) travas++;
        if (u.venceu) ko++;
        if (u.ok) ok++;
        if (u.bonus) bo++;
        seg += total;
      }
      linhas.push({ fase: fase.id, luta: li + 1, quem, dif: api.HORA_DIFS[d].nome, ko: Math.round(100 * ko / n), missao: Math.round(100 * ok / n), bonus: Math.round(100 * bo / n), seg: Math.round(seg / Math.max(1, n)), erro: err });
    }
  });
}
console.log('fase luta rival                         dif        ko% miss% bon%  seg');
for (const l of linhas) {
  console.log(String(l.fase).padStart(2), String(l.luta).padStart(4), ' ' + l.quem.padEnd(28), l.dif.padEnd(9), String(l.ko).padStart(4), String(l.missao).padStart(5), String(l.bonus).padStart(4), String(l.seg).padStart(5), l.erro ? 'ERRO ' + l.erro : '');
}
const normal = linhas.filter((l) => l.dif === 'Normal');
if (normal.length) console.log('tempo médio no Normal: ' + Math.round(normal.reduce((s, l) => s + l.seg, 0) / normal.length) + ' s por luta');
console.log('erros ' + erros + ' · travadas ' + travas + ' · carga ' + cargaErros + ' · ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
const out = arg('out', '');
if (out) fs.writeFileSync(out, JSON.stringify(linhas, null, 1));
process.exit(erros || cargaErros ? 1 : 0);
