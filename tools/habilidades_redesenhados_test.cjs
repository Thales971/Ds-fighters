// HABILIDADES DOS 13 REDESENHADOS (dez/2026): o Thales pediu pra refazer os poderes de
// Kage, Tracy, Mira, Titan, Cid, Ada, Kairo, Omni, Yumi, Root, Kael, Xeon e Meta com as
// MESMAS artes de habilidade, mas com mais originalidade e efeito. Cada um ganhou uma
// mecanica propria no motor; aqui cada uma e testada numa luta de verdade.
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
const IDS = ['gitmaster', 'bughunter', 'frontend', 'backend', 'devops', 'qa', 'scrum', 'fullstack', 'kotlin', 'hacker', 'java', 'xeon', 'meta'];
const R = vm.runInContext(`(() => {
  const out = {};
  const mk = (a, b) => { const g = new Game({ width: 960, height: 540, getContext: () => ({}), classList: { add() {}, remove() {}, toggle() {} } }); g.start({ mode: 'versus', teams: [[a], [b || 'du']], stage: 'treino-dojo', cpu: [false, false], roundsToWin: 1, timer: 99 }); for (let t = 0; t < 400 && g.roundState !== 'fight'; t++) g.tick(); return g; };
  const prep = (f, o, fx, ox) => { f.x = fx; o.x = ox; f.dir = 1; o.dir = -1; f.ultimate = 100; f.charge = [100, 100]; f.cd = f.cd.map(() => 0); f.castLock = 0; f.spamShared = 0; f.state = 'idle'; o.state = 'idle'; o.hitstun = 0; o.blocking = false; };
  const run = (g, n, keep) => { for (let t = 0; t < n; t++) { g.tick(); if (keep) { const o = g.activeOf(1); o.hp = Math.max(o.hp, 50); } } };
  const cast = (id, i, fx, ox, frames, before) => { const g = mk(id); const f = g.activeOf(0), o = g.activeOf(1); prep(f, o, fx, ox); if (before) before(g, f, o); const hp0 = o.hp; f.tryCast(i); return { g, f, o, hp0 }; };
  out.kits = ${JSON.stringify(IDS)}.map((id) => [id, (POWERS[id].powers || []).length, (POWERS[id].powers || []).every((p) => !p.visualSheet || p.visualSheet === id)]);
  /* KAGE: a shuriken se divide em 3 */
  { const { g } = cast('gitmaster', 0, 200, 800); let max = 0; for (let t = 0; t < 30; t++) { g.tick(); max = Math.max(max, g.projectiles.filter((p) => p.child).length); } out.split = max; }
  /* KAGE: commit em serie deixa 3 marcas que explodem */
  /* (o dano dos ecos e medido contra o mesmo golpe sem ecos: a investida sozinha nao conta) */
  { const dmgOf = (semEcos) => { const pw = POWERS.gitmaster.powers[1]; const keep = pw.echoes; if (semEcos) delete pw.echoes; try { const { g, o, hp0 } = cast('gitmaster', 1, 200, 420); let ecos = 0; for (let t = 0; t < 70; t++) { g.tick(); ecos = Math.max(ecos, g.strikes.length); } return { ecos, dano: Math.round(hp0 - o.hp) }; } finally { pw.echoes = keep; } };
    const com = dmgOf(false), sem = dmgOf(true); out.echoes = { ecos: com.ecos, dano: com.dano, semEcos: sem.dano, dosEcos: com.dano - sem.dano }; }
  /* KAGE: git merge puxa */
  { const { g, f, o } = cast('gitmaster', 2, 200, 480); run(g, 30); out.merge = Math.round(Math.abs(o.x - f.x)); }
  /* KAGE: git stash deixa a nuvem que cega */
  { const { g } = cast('gitmaster', 3, 300, 600); run(g, 12); out.stash = g.zones.length; }
  /* KAGE: rebase consome o veneno (squash) */
  { const { g, o } = cast('gitmaster', 4, 380, 520, 0, (g, f, o) => { o.addStatus('poison', 300, f); }); run(g, 90, true); out.squash = o.has('poison') ? 'ainda envenenado' : 'ok'; }
  /* TRACY: besouro vira 2 */
  { const { g, o } = cast('bughunter', 0, 300, 520); let kids = 0; for (let t = 0; t < 60; t++) { g.tick(); kids = Math.max(kids, g.projectiles.filter((p) => p.child).length); } out.bugs = kids; }
  /* TRACY: lupa deixa chao em brasa */
  { const { g } = cast('bughunter', 1, 300, 520); run(g, 14); out.lupa = g.zones.length; }
  /* TRACY: antidoto devolve os debuffs */
  { const { g, f, o } = cast('bughunter', 3, 300, 520, 0, (g, f, o) => { f.addStatus('poison', 200, o); f.addStatus('slow', 200); }); run(g, 10); out.debug = { dela: f.has('poison') || f.has('slow'), rival: o.has('poison') && o.has('slow') }; }
  /* MIRA: o cubo quica */
  { const { g } = cast('frontend', 0, 150, 900); let quicou = 0; for (let t = 0; t < 120; t++) { g.tick(); for (const p of g.projectiles) if (p.p.id === 'box') quicou = Math.max(quicou, (p.p.bounces || 0) - p.bouncesLeft); } out.quica = quicou; }
  /* MIRA: @keyframes ficam parados no ar e depois disparam */
  { const { g } = cast('frontend', 3, 200, 800); run(g, 28); const a = g.projectiles.map((p) => Math.round(Math.hypot(p.vx, p.vy) * 10) / 10); run(g, 30); const b = g.projectiles.map((p) => Math.round(Math.hypot(p.vx, p.vy))); out.hover = { parado: a, voando: b }; }
  /* MIRA: ult em 3 ondas */
  { const { g } = cast('frontend', 4, 400, 520); let w = 0; for (let t = 0; t < 40; t++) { g.tick(); w = Math.max(w, g.strikes.length); } out.ondas = w; }
  /* TITAN: query trava e lanca (quake) */
  { const { g, o, hp0 } = cast('backend', 1, 300, 420); let travou = false, subiu = false; for (let t = 0; t < 60; t++) { g.tick(); if (o.has('locked') || o.has('trap') || o.state === 'hit') travou = true; if (o.y < -8) subiu = true; } out.quake = { dano: Math.round(hp0 - o.hp), travou, subiu }; }
  /* TITAN: cache hit devolve golpe corpo a corpo */
  { const { g, f, o } = cast('backend', 3, 300, 360); run(g, 12); const ohp = o.hp; f.takeHit(10, { attacker: o, kx: 3, dirSign: 1, stun: 10 }); out.cache = Math.round(ohp - o.hp); }
  /* TITAN: meteoros deixam crateras */
  { const { g } = cast('backend', 4, 300, 520); let z = 0; for (let t = 0; t < 120; t++) { g.tick(); z = Math.max(z, g.zones.length); const o = g.activeOf(1); o.hp = Math.max(o.hp, 50); } out.crateras = z; }
  /* CID: rollback volta pro ponto de partida */
  { const { g, f } = cast('devops', 1, 200, 800); const x0 = f.x; let longe = 0; for (let t = 0; t < 50; t++) { g.tick(); longe = Math.max(longe, f.x - x0); } out.rollback = { longe: Math.round(longe), volta: Math.round(Math.abs(f.x - x0)) }; }
  /* CID: container fica como barreira */
  { const { g } = cast('devops', 2, 200, 520); run(g, 40, true); out.container = g.walls.length; }
  /* CID: serra vai e volta */
  { const { g, f } = cast('devops', 0, 200, 900); let ida = false, volta = false, longe = 0; for (let t = 0; t < 150; t++) { g.tick(); const pr = g.projectiles.find((q) => q.owner === f); if (!pr) continue; if (pr.vx > 0) ida = true; if (ida && pr.vx < 0) volta = true; longe = Math.max(longe, pr.x - 200); } out.serra = { ida, volta, longe: Math.round(longe) }; }
  /* ADA: marca e detona no proximo golpe */
  { const { g, f, o } = cast('qa', 1, 300, 520); run(g, 40, true); const marcado = o.has('marked'); const hp1 = o.hp; o.state = 'idle'; o.hitstun = 0; o.takeHit(6, { attacker: f, kx: 2, dirSign: 1, stun: 8 }); out.assert = { marcado, extra: Math.round(hp1 - o.hp), limpou: !o.has('marked') }; }
  /* KAIRO: planning poker sorteia carta */
  { const { g, f } = cast('scrum', 4, 380, 520); run(g, 40, true); out.poker = f.lastPokerCard; }
  /* KAIRO: post-it trava os poderes */
  { const { g, o } = cast('scrum', 0, 300, 520); run(g, 50, true); out.postit = Math.max(...o.cd.slice(0, 4)); }
  /* KAIRO: sprint corta a recarga das simples */
  { const { g, f } = cast('scrum', 2, 300, 700, 0, (g, f) => { f.cd[0] = 200; f.cd[1] = 200; }); run(g, 8); out.sprint = [Math.round(f.cd[0]), Math.round(f.cd[1])]; }
  /* OMNI: um baixo, um alto */
  { const { g } = cast('fullstack', 0, 200, 800); run(g, 24); out.lowhigh = g.projectiles.map((p) => p.p.height || (p.p.ground ? 'low' : 'mid')).join(','); }
  /* OMNI: merge troca de lugar */
  { const { g, f, o } = cast('fullstack', 1, 300, 420); run(g, 30); out.swap = f.x > o.x; }
  /* OMNI: monolito explode no fim */
  { const { g } = cast('fullstack', 3, 300, 700); let exp = 0; for (let t = 0; t < 260; t++) { g.tick(); exp = Math.max(exp, g.strikes.length); } out.monolito = exp; }
  /* YUMI: null-safe anula o proximo golpe */
  { const { g, f, o } = cast('kotlin', 2, 300, 520); run(g, 10, true); const hp1 = f.hp; const r = f.takeHit(20, { attacker: o, kx: 3, dirSign: -1, stun: 10 }); out.nullsafe = { anulou: r === false && f.hp === hp1, gastou: !f.has('nullsafe') }; }
  /* YUMI: corrotinas suspensas */
  { const { g } = cast('kotlin', 3, 300, 800); run(g, 30); out.suspend = g.projectiles.filter((p) => p.hover && p.age < p.hover).length; }
  /* ROOT: ransomware criptografa os poderes */
  { const { g, o } = cast('hacker', 2, 300, 520); run(g, 60, true); out.ransom = Math.max(...o.cd.slice(0, 4)); }
  /* KAEL: GC recolhe os buffs */
  { const { g, f, o } = cast('java', 1, 300, 520, 0, (g, f, o) => { o.addStatus('armor', 300); o.addStatus('rage', 300); }); run(g, 20); out.gc = (o.has('armor') ? 1 : 0) + (o.has('rage') ? 1 : 0); }
  /* KAEL: stackoverflow empilha 3 */
  { const { g } = cast('java', 3, 300, 520); let k = 0; for (let t = 0; t < 30; t++) { g.tick(); k = Math.max(k, g.strikes.length); } out.pilha = k; }
  /* XEON: muralha de fogo anda */
  { const { g } = cast('xeon', 3, 200, 800); run(g, 10); const z = g.zones[0]; const x1 = z && z.x; run(g, 30); out.muralha = z ? Math.round(z.x - x1) : 0; }
  /* META: repost segue em 3 */
  { const { g } = cast('meta', 2, 300, 520); let k = 0; for (let t = 0; t < 30; t++) { g.tick(); k = Math.max(k, g.strikes.length); } out.repost = k; }
  /* META: reacao enche a barra */
  /* (comparado com o mesmo tiro sem o meterGain: o ganho normal de barra por acerto nao conta) */
  { const barra = (sem) => { const pw = POWERS.meta.powers[0]; const keep = pw.fx; if (sem) pw.fx = Object.assign({}, keep, { meterGain: 0 }); try { const { g, f } = cast('meta', 0, 300, 520); f.charge = [10, 10]; run(g, 40, true); return Math.round(f.charge[0]); } finally { pw.fx = keep; } };
    out.reacao = { com: barra(false), sem: barra(true) }; }
  /* luta inteira CPU x CPU de cada um, sem travar */
  out.lutas = [];
  for (const id of ${JSON.stringify(IDS)}) {
    const g = new Game({ width: 960, height: 540, getContext: () => ({}), classList: { add() {}, remove() {}, toggle() {} } });
    g.start({ mode: 'versus', teams: [[id], ['bhm']], stage: 'treino-dojo', cpu: [true, true], roundsToWin: 1, timer: 99 });
    let err = null;
    try { for (let t = 0; t < 3000 && g.roundState !== 'over' && g.roundState !== 'matchEnd'; t++) g.tick(); } catch (e) { err = e.message; }
    out.lutas.push([id, err, g.activeOf(0).stats.ults + '']);
  }
  /* YUMI: crateras de gelo da Chuva de Lambdas congelam (chill) quem fica nelas */
  /* (espera a chuva acabar, tira o frio e poe o rival em cima de uma cratera: so a cratera pode gelar) */
  { const { g, o } = cast('kotlin', 4, 380, 520); let t = 0; for (; t < 200 && (g.strikes.length || !g.zones.length); t++) { g.tick(); o.hp = Math.max(o.hp, 50); }
    const z = g.zones[0]; let gelo = false; if (z) { o.status.chill = 0; o.x = z.x; o.y = 0; for (let k = 0; k < 12; k++) { g.tick(); o.x = z.x; o.hp = Math.max(o.hp, 50); if (o.has('chill')) gelo = true; } } out.crateraGelo = { gelo, crateras: g.zones.length }; }
  /* YUMI: golpe anulado pelo null-safe nao cura quem bateu (lifesteal) */
  { const g = mk('kotlin', 'du'); const y = g.activeOf(0), a = g.activeOf(1); y.addStatus('nullsafe', 300); a.addStatus('lifesteal', 300); a.hp = 100; const hpY = y.hp; const r = y.takeHit(30, { attacker: a, stun: 14 }); out.nullLifesteal = { anulou: r === false && y.hp === hpY, curou: Math.round(a.hp - 100) }; }
  /* TITAN: cache devolve golpe corpo a corpo, mas nao raio/tiro de longe */
  { const g = mk('backend', 'du'); const t = g.activeOf(0), a = g.activeOf(1); t.x = 400; a.x = 470; t.aura = { thorns: 0.5, row: 3 }; t.addStatus('aura', 300); const hp0 = a.hp;
    t.takeHit(20, { attacker: a, stun: 14, ability: true, power: { kind: 'beam', id: 'raio' } }); const longe = Math.round(hp0 - a.hp);
    t.takeHit(20, { attacker: a, stun: 14 }); out.cacheMelee = { raio: longe, soco: Math.round(hp0 - a.hp) - longe }; }
  return out;
})()`, ctx);
check('os 13 continuam com 5 poderes e a propria arte', R.kits.every(([, n, own]) => n === 5 && own), JSON.stringify(R.kits.filter(([, n, own]) => n !== 5 || !own)));
check('KAGE Shuriken de Branch: se divide em 3 no ar', R.split === 3, R.split);
check('KAGE Commit em Serie: deixa 3 commits que explodem e eles causam dano', R.echoes.ecos >= 3 && R.echoes.dosEcos > 3, JSON.stringify(R.echoes));
check('KAGE git merge: puxa o rival', R.merge < 140, R.merge);
check('KAGE git stash: deixa a nuvem de fumaca', R.stash >= 1, R.stash);
check('KAGE Rebase: o veneno do rival estoura (squash)', R.squash === 'ok', R.squash);
check('TRACY Bug Report: o besouro vira 2 no acerto', R.bugs === 2, R.bugs);
check('TRACY Lupa Solar: deixa o chao em brasa', R.lupa >= 1, R.lupa);
check('TRACY Antidoto Debug: os debuffs dela passam pro rival', !R.debug.dela && R.debug.rival, JSON.stringify(R.debug));
check('MIRA Caixa de Layout: quica no chao', R.quica >= 1, R.quica);
check('MIRA @keyframes: param no ar e depois disparam', R.hover.parado.length === 3 && R.hover.parado.every((v) => v < 2) && R.hover.voando.some((v) => v >= 8), JSON.stringify(R.hover));
check('MIRA CSS Ultra Instinct: 3 ondas', R.ondas === 3, R.ondas);
check('TITAN Query Pesada: trava e lanca (quake)', R.quake.dano > 0 && R.quake.travou && R.quake.subiu, JSON.stringify(R.quake));
check('TITAN Armadura de Cache: golpe corpo a corpo volta (cache hit)', R.cache > 0, R.cache);
check('TITAN Chuva de Meteoros: deixa crateras', R.crateras >= 2, R.crateras);
check('CID Rollback: avanca e volta pro ponto de partida', R.rollback.longe > 150 && R.rollback.volta < 10, JSON.stringify(R.rollback));
check('CID Container Drop: o container fica como barreira', R.container === 1, R.container);
check('CID Engrenagem CI: vai e volta', R.serra.ida && R.serra.volta && R.serra.longe > 80, JSON.stringify(R.serra));
check('ADA Teste Falhou: marca e o proximo golpe detona', R.assert.marcado && R.assert.extra > 10 && R.assert.limpou, JSON.stringify(R.assert));
check('KAIRO Planning Poker: sorteia uma carta de Fibonacci', [1, 2, 3, 5, 8, 13].includes(R.poker), R.poker);
check('KAIRO Post-it: trava os poderes do rival', R.postit > 0, R.postit);
check('KAIRO Sprint: corta a recarga das simples pela metade', R.sprint.every((v) => v <= 100), JSON.stringify(R.sprint));
check('OMNI Deploy Simultaneo: um baixo e um alto', R.lowhigh === 'low,high', R.lowhigh);
check('OMNI Merge Dash: troca de lugar com o rival', R.swap === true, R.swap);
check('OMNI Monolito: explode quando acaba', R.monolito >= 1, R.monolito);
check('YUMI Null-Safe: o proximo golpe vira null', R.nullsafe.anulou && R.nullsafe.gastou, JSON.stringify(R.nullsafe));
check('YUMI Corrotinas: ficam suspensas no ar', R.suspend >= 3, R.suspend);
check('YUMI Chuva de Lambdas: as crateras de gelo deixam o rival com frio (chill)', R.crateraGelo.gelo, JSON.stringify(R.crateraGelo));
check('YUMI Null-Safe: golpe anulado nao cura o atacante (lifesteal)', R.nullLifesteal.anulou && R.nullLifesteal.curou === 0, JSON.stringify(R.nullLifesteal));
check('TITAN Cache: devolve soco, nao devolve raio de longe', R.cacheMelee.raio === 0 && R.cacheMelee.soco > 0, JSON.stringify(R.cacheMelee));
check('ROOT Ransomware: criptografa os poderes do rival', R.ransom > 60, R.ransom);
check('KAEL Garbage Collector: recolhe 1 buff do rival', R.gc === 1, R.gc);
check('KAEL StackOverflowError: 2 frames empilhados', R.pilha === 2, R.pilha);
check('XEON Muralha de Fogo: anda pela arena', R.muralha > 50, R.muralha);
check('META Repost: 3 colunas', R.repost === 3, R.repost);
check('META Reacao Estelar: enche a barra alem do ganho normal', R.reacao.com - R.reacao.sem >= 5, JSON.stringify(R.reacao));
check('luta CPU x CPU dos 13 sem erro no motor', R.lutas.every(([, e]) => !e), JSON.stringify(R.lutas.filter(([, e]) => e)));
console.log(`\nHABILIDADES DOS REDESENHADOS: ${fails ? fails + ' FALHAS' : 'TUDO OK'} (${n} checks)`);
process.exit(fails ? 1 : 0);
