/* Bot do capítulo 1: joga cada fase em cada dificuldade.
   O jogador é uma CPU decente (nível 2). O rival usa a dificuldade escolhida.
   Uso: node tools/hora_qa_sim.cjs --runs 4 --seed 3
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const RUNS = Number(arg('runs', 4));
const SEED = Number(arg('seed', 3));
const SEEDS = String(arg('seeds', String(SEED))).split(',').map((n) => Number(n)).filter((n) => Number.isFinite(n));
const SO_FASE = arg('fase', '');
const FASES = SO_FASE ? SO_FASE.split(',').map((n) => Number(n)) : null;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const M = Object.create(Math); M.random = rng(SEED);
const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const ctx = {
  console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return { catch() {} }; } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) {} }, URLSearchParams,
  Profile: { SECRET_IDS: ['t', 'hora-morta'], data: { settings: { reducedMotion: true, shake: false }, unlocked: ['t'] }, isUnlocked: () => true, petFor: () => null, setting: () => null, reducedMotion: () => true, foraDoTorneio: (id) => id !== 't', record() {}, grantAchievement: () => false, hasAchievement: () => true, recordSurvivalBy() {}, recordWinBy() {}, recordStage() {}, skinFor: () => 0, save() {} },
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, releaseAll() {} },
  AudioSys: new Proxy({}, { get: () => () => {} }),
  UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }) }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
  HUD: new Proxy({}, { get: () => () => {} }), Net: {},
  document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
  window: { addEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node', getGamepads: () => [] },
  location: { search: '', hash: '' }, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1])
  .filter((f) => /^(assets\/sprites|js\/data|js\/engine|js\/story)\//.test(f))
  .filter((f) => !/engine\/(audio|input)\.js$/.test(f));
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { process.stderr.write('carga ' + f + ': ' + e.message.slice(0, 100) + '\n'); }
}

const api = vm.runInContext('({ Game, PETS, HORA_FASES, HORA_DIFS, HoraModo, horaMissaoOk, horaMissaoNoDif, horaRitmo, HORA_LADOS, HORA_AMIGOS, HORA_REVANCHE, horaEstrela })', ctx);
const none = api.PETS.find((p) => p.id === 'none') || api.PETS[0];
const canvas = { width: 960, height: 540, getContext: () => fake2d(), classList: { toggle() {}, add() {}, remove() {} } };

function uma(fase, luta, dif) {
  const missao = api.horaMissaoNoDif(luta.missao, dif.id);
  const ritmo = api.horaRitmo(fase.id, dif.id);
  if (missao && (missao.tipo === 'semDefender' || missao.tipo === 'semRecuar')) ritmo.taken = Math.round(ritmo.taken * 0.78 * 100) / 100;
  const curta = missao && (missao.tipo === 'tempoMax' || missao.tipo === 'sobreviver');
  const g = new api.Game(canvas);
  const rel = { defendeu: false, recuo: 0, parado: 0, pulou: false, poderes: new Set(), respiros: 0, atendeu: 0, respiraHold: 0 };
  g.start({
    mode: 'hora', teams: [['t'], [luta.contra]], stage: fase.mapa || 'treino-dojo', weather: 'clear',
    bossFight: !!luta.chefe, cpu: [true, true], cpuDifficulty: dif.ai, difficulty: dif.ai,
    horaTaken: ritmo.taken, horaDmg: ritmo.dmg, horaFase: fase.id, horaMissao: missao,
    roundsToWin: luta.chefe ? 2 : (curta ? 1 : 2),
    timer: missao && missao.tipo === 'sobreviver' ? missao.n + 12 : (luta.chefe ? 180 : (curta ? 99 : 150)),
    pets: [none, none],
    horaTick: (game) => api.HoraModo.tick(game, rel, luta),
  });
  if (g.weather) { g.weather.set('clear'); g.weather.pool = ['clear']; }
  const jog = g.teams[0].members[0];
  const foe = g.teams[1].members[0];
  jog.aiLevel = 2;
  foe.aiLevel = dif.ai;
  jog.tourneyDef = ritmo.taken;
  let guard = 0;
  const teto = luta.chefe ? 28000 : 20000;
  try {
    while (g.running && guard < teto) {
      g.tick();
      guard++;
      if (missao && missao.tipo === 'semUlt') jog.ultimate = 0;
    }
  } catch (e) {
    return { ko: false, missao: false, erro: String(e.message).slice(0, 80), seg: 0, vida: 0 };
  }
  const venceu = g.teamWins[0] > g.teamWins[1] || (g.teamWins[0] === g.teamWins[1] && jog.hp > foe.hp && jog.hp > 0);
  const vida = jog.maxHp ? Math.round(jog.hp / jog.maxHp * 100) : 0;
  const seg = Math.round((g.fightFrames || guard) / 60);
  const relatorio = {
    venceu, vida, segundos: seg, combo: rel.combo || jog.chain || 0,
    defendeu: rel.defendeu, recuo: rel.recuo || 0, parado: rel.parado || 0, pulou: rel.pulou,
    usouUlt: !!(jog._ultsMatch), poderes: rel.poderes ? rel.poderes.size : 0,
    respiros: rel.respiros || 0, atendeu: Math.floor((rel.atendeu || 0) / 60),
  };
  return { ko: venceu, missao: api.horaMissaoOk(missao, relatorio), seg, vida: venceu ? vida : 0, erro: null };
}

if (arg('extras', '') === '1') {
  const grupos = [
    ['caca', api.HORA_LADOS, 1],
    ['amigo', api.HORA_AMIGOS, 1],
    ['estrela', api.HORA_FASES.map((f) => api.horaEstrela(f.id)).filter(Boolean), 1],
    ['revancha', api.HORA_REVANCHE, 2],
  ];
  const resumo = [];
  const t1 = Date.now();
  for (const [grupo, lista, difId] of grupos) {
    const dif = api.HORA_DIFS[difId];
    let seg = 0, ok = 0, n = 0;
    for (const item of lista) {
      M.random = rng(SEED + item.fase * 17);
      for (let r = 0; r < RUNS; r++) {
        const u = uma({ id: item.fase, mapa: 'treino-dojo' }, { contra: item.contra, missao: item.missao }, dif);
        n++;
        seg += u.seg;
        if (u.missao) ok++;
      }
    }
    const medio = Math.round(seg / Math.max(1, n));
    resumo.push({ grupo, lutas: lista.length, seg: medio, missao: Math.round(100 * ok / Math.max(1, n)), totalMin: Math.round(lista.length * medio / 60) });
    console.log(grupo, 'lutas', lista.length, 'seg', medio, 'missao%', Math.round(100 * ok / Math.max(1, n)), 'min', Math.round(lista.length * medio / 60));
  }
  console.log('extras ' + ((Date.now() - t1) / 1000).toFixed(0) + 's');
  const extraOut = arg('out', '');
  if (extraOut) fs.writeFileSync(extraOut, JSON.stringify(resumo, null, 1));
  process.exit(0);
}

const t0 = Date.now();
const linhas = [];
const lista = FASES ? api.HORA_FASES.filter((f) => FASES.includes(f.id)) : api.HORA_FASES;
for (const fase of lista) {
  for (const dif of api.HORA_DIFS) {
    let ko = 0, ok = 0, seg = 0, vida = 0, erros = 0, n = 0;
    for (const seed of SEEDS) {
      M.random = rng(seed + fase.id * 17 + dif.id * 101);
      for (let r = 0; r < RUNS; r++) {
        for (const luta of fase.lutas) {
          const u = uma(fase, luta, dif);
          n++;
          if (u.erro) erros++;
          if (u.ko) ko++;
          if (u.missao) ok++;
          seg += u.seg; vida += u.vida;
        }
      }
    }
    linhas.push({
      fase: fase.id, nome: fase.nome, dif: dif.nome,
      ko: Math.round(100 * ko / n), missao: Math.round(100 * ok / n),
      seg: Math.round(seg / n), vida: Math.round(vida / Math.max(1, ko)), erros, n,
    });
  }
}
console.log('fase dif ko% missao% seg vida erros');
for (const l of linhas) console.log(String(l.fase).padStart(2), l.dif.padEnd(9), String(l.ko).padStart(3), String(l.missao).padStart(4), String(l.seg).padStart(4), String(l.vida).padStart(4), l.erros ? l.erros : '');
console.log('tempo ' + ((Date.now() - t0) / 1000).toFixed(0) + 's  runs ' + RUNS);
const out = arg('out', '');
if (out) fs.writeFileSync(out, JSON.stringify(linhas, null, 1));
