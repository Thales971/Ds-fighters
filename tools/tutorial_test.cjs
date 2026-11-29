const fs = require('fs');
const vm = require('vm');
const localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ctx = {
  console, Image: class { set src(v) {} }, Math, Date, JSON, localStorage,
  Profile: null, // carregado do arquivo real
  EMPTY_INPUT: Object.freeze({ left: false, right: false, down: false, up: false, punch: false, kick: false }),
  Input: { init() {}, releaseAll() {}, read: () => ({ left: false, right: false, down: false, up: false, punch: false, kick: false }), pad: () => null, padCount: 0, label: () => '1', padLabel: () => '', menu: () => ({}) },
  AudioSys: new Proxy({}, { get: () => () => {} }),
  Net: {},
  AI: { think() { return { left: false, right: false, down: false, up: false, punch: false, kick: false }; } },
  document: { getElementById: () => null, querySelectorAll: () => [], createElement: () => ({ getContext: () => ({}), style: {} }), addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
  window: { addEventListener() {}, matchMedia: () => ({ matches: false }) }, navigator: { maxTouchPoints: 0 }, setTimeout, clearTimeout, requestAnimationFrame: (cb) => setTimeout(cb, 16),
  fetch: () => Promise.resolve({ ok: false, json: async () => ({}) }),
  performance: { now: () => Date.now() },
};
ctx.globalThis = ctx;
vm.createContext(ctx);
const files = ['js/core/profile.js', 'assets/sprites/layout.js', 'js/engine/sprites.js', 'js/data/fighters.js', 'js/data/fighters-v10.js', 'js/data/fighters-v11.js', 'js/data/powers.js', 'js/data/powers-turbo.js', 'js/data/powers-v4.js', 'js/data/powers-v5.js', 'js/data/powers-v6.js', 'js/data/powers-v7.js', 'js/data/powers-v8.js', 'js/data/powers-v9.js', 'js/data/powers-v10.js', 'js/data/powers-v11.js', 'js/data/fighters-v12.js', 'js/data/fighters-v13.js', 'js/data/fighters-v14.js', 'js/data/fighters-v15.js', 'js/data/fighters-v16.js', 'js/data/fighters-v17.js', 'js/data/fighters-v18.js', 'js/data/fighters-v19.js', 'js/data/pets.js', 'js/data/kits-final.js', 'js/data/iniciantes.js', 'js/data/stages.js', 'js/engine/stage.js', 'js/engine/mechanics.js', 'js/engine/fx.js', 'js/engine/projectile.js', 'js/engine/fighter.js', 'js/engine/weather.js', 'js/engine/game.js', 'js/engine/ai.js', 'js/ui/hud.js', 'js/ui/ui.js'];
for (const f of files) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('ERRO', f, e.message.slice(0, 80)); } }
vm.runInContext(`
let fails = 0;
const check = (n, c, x) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + n + (x ? ' — ' + x : '')); if (!c) fails++; };
Profile.data = { unlocked: [], settings: {}, stats: {} };

// 1) jogador NOVO: botao visivel
check('jogador novo: tutorialDone indefinido', !Profile.setting('tutorialDone'));
// stubs de HUD/banner/DOM (sem DOM real no teste)
const elStub = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: { setProperty() {} }, hidden: false, innerHTML: '', textContent: '', dataset: {}, addEventListener() {}, focus() {}, querySelectorAll: () => [], querySelector: () => elStub(), setAttribute() {}, getAttribute: () => null });
UI.$ = (id) => elStub();
document.getElementById = () => elStub();
document.querySelectorAll = () => [];
document.querySelector = () => elStub();
HUD.hide = () => {}; HUD.reset = () => {}; HUD.update = () => {};
UI.banner = (t, c, sub) => { (globalThis.banners = globalThis.banners || []).push(String(t) + (sub ? ' | ' + sub : '')); };
UI.toast = () => {};
HUD.hide = () => {}; HUD.reset = () => {}; HUD.update = () => {};
UI.banner = (t, c, sub) => { (globalThis.banners = globalThis.banners || []).push(String(t) + (sub ? ' | ' + sub : '')); };
UI.toast = () => {};

// cria o jogo como o main.js faz
const fake2d = () => ({ canvas: null, save() {}, restore() {}, clearRect() {}, fillRect() {}, drawImage() {}, translate() {}, scale() {}, rotate() {}, beginPath() {}, ellipse() {}, fill() {}, fillText() {}, measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), set imageSmoothingEnabled(v) {} });
UI.game = new Game({ width: 960, height: 540, getContext: () => fake2d(), toBuffer: () => Buffer.alloc(10), classList: { remove() {}, add() {}, toggle() {} } });

// 2) inicia o tutorial
UI.startTutorial();
check('startTutorial abre a selecao', UI.screen === 'select' && UI.flow && UI.flow.tutorial === true, 'screen=' + UI.screen);
// inicia a luta de treino direto (o launch real chama tutorialBegin no callback do VS)
UI.flow.picks[0] = [0]; UI.flow.picks[1] = [2];
UI.screen = 'fight';
UI.game.start({ mode: 'training', teams: [['du'], ['boneco-treino']], stage: 'treino-dojo', cpu: [false, false], roundsToWin: 99, timer: Infinity, dummy: 'stand', autoHeal: true });
UI.tutorialBegin();
check('tutorialBegin disparou no inicio da luta', !!UI.tutorial, 'tutorial=' + !!UI.tutorial);
check('caminho curto: 5 passos (ANDE, ATAQUE, BLOQUEIO, ESPECIAL, ULTIMATE)', UI.tutorial.steps.map((x) => x.title).join(',') === 'ANDE,ATAQUE,BLOQUEIO,ESPECIAL,ULTIMATE', UI.tutorial.steps.map((x) => x.title).join(','));
check('selecao do treino comeca num lutador FACIL', FIGHTERS[UI.flow.cursor[0]] && LUTADORES_FACEIS.includes(FIGHTERS[UI.flow.cursor[0]].id), FIGHTERS[UI.flow.cursor[0]] && FIGHTERS[UI.flow.cursor[0]].id);
check('lista de faceis: 5 lutadores, nenhum secreto', LUTADORES_FACEIS.length === 5 && LUTADORES_FACEIS.every((id) => { const d = FIGHTERS.find((x) => x.id === id); return !d || !d.secret; }));
const easySlots = selFilterSlots(FIGHTERS, '', 'easy', [], () => true).filter((i) => i < FIGHTERS.length).map((i) => FIGHTERS[i].id);
check('filtro FÁCEIS mostra so os faceis', easySlots.join(',') === FIGHTERS.filter((d) => LUTADORES_FACEIS.includes(d.id)).map((d) => d.id).join(','), easySlots.join(','));
const g = UI.game;
for (let t = 0; t < 700 && g.roundState !== 'fight'; t++) { g.tick(); UI.tick({}); }
check('luta de treino rodando', g.roundState === 'fight');
const T = UI.tutorial;
const f = g.activeOf(0);
const run = (n) => { for (let t = 0; t < n; t++) { g.tick(); UI.tick({}); } };
// 1: andar
for (let t = 0; t < 60; t++) { f.x += 6; g.tick(); UI.tick({}); }
check('passo ANDE concluido', T.step >= 1, 'step=' + T.step);
// 2: 2 socos + 1 chute
f.state = 'idle'; f.crouching = false;
for (let k = 0; k < 2; k++) { f.startAttack('punch'); run(34); }
check('so socos ainda nao conclui ATAQUE', T.step === 1, 'step=' + T.step);
f.startAttack('kick'); run(34);
check('passo ATAQUE concluido', T.step >= 2, 'step=' + T.step + ' socos=' + T.punches + ' chutes=' + T.kicks);
// 3: bloqueio
/* segura PARA TRAS de verdade (pelo controle), como o jogador faz */
const readOrig = Input.read;
Input.read = () => ({ left: f.dir === 1, right: f.dir === -1, down: false, up: false, punch: false, kick: false });
run(40);
Input.read = readOrig;
check('passo BLOQUEIO concluido', T.step >= 3, 'step=' + T.step + ' blocks=' + T.blocks);
run(10);
// 4: especial
f.cd = [0,0,0,0,0,0,0,0,0,0]; f.castLock = 0; f.spamShared = 0; f.charge = [100,100]; f.ultimate = 100; f.state = 'idle';
f.tryCast(0); run(20);
check('passo ESPECIAL concluido', T.step >= 4, 'step=' + T.step + ' casts=' + T.casts);
// 5: ultimate
for (let t = 0; t < 200 && (f.spamShared > 0); t++) { g.tick(); UI.tick({}); }
f.cd = [0,0,0,0,0,0,0,0,0,0]; f.castLock = 0; f.spamShared = 0; f.ultimate = 100; f.state = 'idle';
f.tryCast(4); run(100);
check('caminho curto CONCLUIDO', !UI.tutorial, 'step=' + (UI.tutorial ? UI.tutorial.step : 'finalizado'));
check('banner final mostra o tempo', (globalThis.banners || []).some((b) => /TREINO CONCLUÍDO/.test(b) && /Em [0-9]+s/.test(b)), (globalThis.banners || []).slice(-1)[0]);
// 4) jogador deixou de ser novo
check('tutorialDone gravado', Profile.setting('tutorialDone') === true);
check('tutorial encerrado', UI.tutorial === null);
// 5) treino AVANCADO opcional (botao TECNICAS AVANCADAS do fim)
UI.flow.tutorialAdvanced = true; UI._advDone = true;
UI.tutorialBegin();
check('avancado: 6 passos (pulo, agachar, combo, jump-cancel, pulo duplo, dash)', UI.tutorial && UI.tutorial.advanced && UI.tutorial.steps.length === 6, UI.tutorial && UI.tutorial.steps.map((x) => x.title).join(','));
const A = UI.tutorial;
f.vy = -13; f.y = -10; f.onGround = false; run(10);
check('avancado PULE', A.step >= 1, 'step=' + A.step);
run(60); f.state = 'crouch';
for (let t = 0; t < 30; t++) { f.crouching = true; g.tick(); UI.tick({}); f.crouching = true; }
check('avancado AGACHE', A.step >= 2, 'step=' + A.step);
f.crouching = false;
A.chains = 2; run(1); A.jumpCancels = 1; run(1); A.doubleJumps = 1; run(1); A.dashes = 1; run(5);
check('avancado CONCLUIDO', !UI.tutorial);
check('fim do avancado sem flag pendurada', UI.flow.tutorialAdvanced === false);
// 5) jogador veterano: se rodar de novo e concluir, tudo normal
console.log('---');
globalThis.__fails = fails;
`, ctx);
/* roster COMPLETO (ordem do index.html): todo lutador facil existe e nao e secreto */
{
  const { snapshot } = require('./roster_snapshot.cjs');
  const s = snapshot();
  const all = s.raw.FIGHTERS;
  const faceis = vm.runInContext('LUTADORES_FACEIS', ctx);
  const ok = faceis.every((id) => { const d = all.find((x) => x.id === id); return d && !d.secret; });
  console.log((ok ? 'OK   ' : 'FALHA') + ' lutadores faceis existem no roster completo e nao sao secretos');
  if (!ok) ctx.__fails++;
}
console.log(ctx.__fails === 0 ? 'TUTORIAL: TUDO OK' : 'TUTORIAL: ' + ctx.__fails + ' FALHAS');
if (ctx.__fails) process.exitCode = 1;
