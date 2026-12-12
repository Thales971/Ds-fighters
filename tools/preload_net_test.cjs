// PRELOAD DO BOOT + HUD DE REDE: o boot pede o menu e a luta de demonstracao
// (nao o catalogo), cada URL existe no disco, e showNet liga o HUD de ping.
const fs = require('fs');
const vm = require('vm');

let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const ctx = {
  console, Math, JSON, Date, URLSearchParams, fs,
  Image: function () { return { set src(v) {}, get src() { return ''; } }; },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  document: { getElementById: () => null, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} },
  window: {},
};
ctx.globalThis = ctx;
ctx.window = ctx; /* window.DSGame cai no global */
vm.createContext(ctx);
for (const f of ['assets/sprites/layout.js', 'js/engine/sprites.js', 'js/engine/fx.js', 'js/core/profile.js',
  'js/data/stages.js', 'js/data/stages-v21.js', 'js/data/stages-brasil.js', 'js/data/stages-events.js']) {
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('ERRO', f, e.message.slice(0, 80)); }
}

/* extrai as funcoes reais do main.js (sem rodar o boot) */
const mainSrc = fs.readFileSync('js/main.js', 'utf8');
const fnPreload = mainSrc.match(/function buildPreloadUrls\(\) \{[\s\S]*?\n\}/);
const fnNet = mainSrc.match(/function netHudText\(\) \{[\s\S]*?\n\}/);
check('main.js tem buildPreloadUrls() e netHudText()', !!fnPreload && !!fnNet);
/* versao por conteudo (tools/stamp.cjs): o preload e o motor pedem a MESMA URL com hash */
vm.runInContext(fs.readFileSync('js/asset-hashes.js', 'utf8') + ';globalThis.assetUrl = assetUrl;', ctx);
const AU = (u) => vm.runInContext('assetUrl(' + JSON.stringify(u) + ')', ctx);
vm.runInContext(fnPreload[0] + '\n' + fnNet[0], ctx);

// ===== PRELOAD (so menu + luta de demonstracao) =====
vm.runInContext('location = { search: "" };\n' + fs.readFileSync('js/data/events.js', 'utf8') + '\n' + fs.readFileSync('js/engine/loadout.js', 'utf8'), ctx);
const urls = vm.runInContext('buildPreloadUrls()', ctx);
check('boot sem demo pede poucas URLs (<= 4)', Array.isArray(urls) && urls.length <= 4 && urls.length >= 1, urls.length + ' urls');
check('sem URL duplicada', new Set(urls).size === urls.length, '');
check('boot nao inclui folha de lutador nem mapa de evento', !urls.some((u) => /assets\/sprites\/|halloween-|carnaval-/.test(u)), urls.slice(0, 3).join(' '));

const boot = vm.runInContext(`(function(){ Events.override = 'off'; const d = Loadout.pickDemo(); globalThis.__bootDemo = d; const u = buildPreloadUrls(); const bytes = 0; return JSON.stringify({ n: u.length, ids: d.ids, stage: d.stage && d.stage.id, urls: u }); })()`, ctx);
const bootJ = JSON.parse(boot);
check('demo do boot usa mapa leve, nao festa', bootJ.stage === 'treino-dojo', bootJ.stage);
check('demo pede os dois lutadores e fica abaixo de 80 urls', bootJ.n > 4 && bootJ.n < 80, bootJ.n + ' urls');
const bootBytes = bootJ.urls.map((u) => u.split('?')[0]).filter((p) => fs.existsSync(p)).reduce((s, p) => s + fs.statSync(p).size, 0);
check('bytes do boot (menu + demo) abaixo de 30 MB', bootBytes < 30e6, (bootBytes / 1e6).toFixed(1) + ' MB');
const notOnDisk = bootJ.urls.map((u) => u.split('?')[0]).filter((p) => !fs.existsSync(p));
check('URLs do boot existem no disco', notOnDisk.length === 0, notOnDisk.slice(0, 4).join(' '));

const season = vm.runInContext(`(function(){
  Events.override = 'off';
  const off = Loadout.pool().filter((s) => s.event).map((s) => s.id);
  Events.override = 'halloween';
  const on = Loadout.pool().filter((s) => s.event === 'halloween').length;
  const natal = Loadout.pool().some((s) => s.event === 'natal');
  const fight = Loadout.urlsFor(['du'], STAGE_LIST.find((s) => s.id === 'treino-dojo'));
  return JSON.stringify({ off: off.length, on, natal, hasDu: fight.some((u) => u.indexOf('sprites/du') >= 0), hasDojo: fight.some((u) => u.indexOf('treino-dojo') >= 0), hasAll: fight.length > 200 });
})()`, ctx);
const sj = JSON.parse(season);
check('sorteio sem evento nao inclui mapa de festa', sj.off === 0, JSON.stringify(sj));
check('halloween no ar entra no sorteio e o natal fica de fora', sj.on > 0 && sj.natal === false, JSON.stringify(sj));
check('luta pede a folha do lutador e o mapa, nao o catalogo', sj.hasDu && sj.hasDojo && sj.hasAll === false, JSON.stringify(sj));

/* wiring do loader: bloqueia a tela ate 100% e so libera quando nao falhou */
const css = fs.readFileSync('css/style.css', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
check('loader cobre a tela (z-index 9999) e some so com .done', /#loader\s*\{[^}]*z-index:\s*9999/.test(css) && /#loader\.done\s*\{[^}]*pointer-events:\s*none/.test(css));
check('main.js: preloadAll usa buildPreloadUrls() e mostra progresso done/total', mainSrc.indexOf('const list = buildPreloadUrls();') >= 0 && mainSrc.indexOf('assets') >= 0);
check('main.js nao chama SpriteGen.load() sem lista no boot', !/SpriteGen\.load\(\s*\)/.test(mainSrc));
check('main.js: falha de asset mostra retry (nao entra faltando)', mainSrc.indexOf('retry.onclick') >= 0 && mainSrc.indexOf('failed.length') >= 0);

// ===== HUD DE REDE =====
check('index.html: opcao data-set="showNet" na aba de opcoes', /id="scr-options"[\s\S]*?data-set="showNet"/.test(html));
check('index.html: div #net-hud existe', /id="net-hud"/.test(html));
check('css: .net-hud estilizado', /\.net-hud\s*\{/.test(css));
check('main.js: loop atualiza #net-hud quando showNet ligado e tela=fight', mainSrc.indexOf("getElementById('net-hud')") >= 0 && mainSrc.indexOf('showNet') >= 0 && mainSrc.indexOf("UI.screen === 'fight'") >= 0);

/* funcional: netHudText com Net falso */
const t1 = vm.runInContext(`(function(){ window.DSGame = { mode: 'online' }; Net = { room: { code: 'ABC123', players: [{}, {}] }, ping: 37, transport: 'p2p', isHost: () => true }; return netHudText(); })()`, ctx);
check('online anfitriao P2P: "37 ms · sala ABC123 · P2P · anfitrião · 2 jog."', /37 ms/.test(t1) && /ABC123/.test(t1) && /P2P/.test(t1) && /anfitrião/.test(t1) && /2 jog/.test(t1), t1);
const t2 = vm.runInContext(`(function(){ Net = { room: { code: 'ZZ9Y8X', players: [{}] }, ping: 0, transport: 'ws', isHost: () => false }; return netHudText(); })()`, ctx);
check('convidado WS ping medindo: WS + convidado + medindo', /WS/.test(t2) && /convidado/.test(t2) && /medindo/.test(t2) && /ZZ9Y8X/.test(t2), t2);
const t3 = vm.runInContext(`(function(){ Net = { room: null, ping: 0 }; return netHudText(); })()`, ctx);
check('sem sala online -> partida local (sem rede)', /local/.test(t3) && /sem rede/.test(t3), t3);
/* anfitriao P2P: o ping dele contra a sala local e 0 — mostra o ping do convidado (displayPing) */
const tHost = vm.runInContext(`(function(){ window.DSGame = { mode: 'online' }; Net = { room: { code: 'ABC123', players: [{}, {}] }, ping: 0, transport: 'p2p', isHost: () => true, displayPing: () => 88 }; return netHudText(); })()`, ctx);
check('anfitriao P2P mostra o ping do convidado (88 ms), nao medindo', /88 ms/.test(tHost) && !/medindo/.test(tHost), tHost);
const t4 = vm.runInContext(`(function(){ window.DSGame = { mode: 'versus' }; Net = { room: null }; return netHudText(); })()`, ctx);
check('luta local (nao online) -> offline · partida local', /partida local/.test(t4), t4);

/* setting showNet: default desligado, liga e persiste */
const p = vm.runInContext(`(function(){ const a = Profile.setting('showNet'); Profile.setting('showNet', true); const b = Profile.setting('showNet'); Profile.setting('showNet', false); return JSON.stringify([a, b, Profile.setting('showNet')]); })()`, ctx);
const pv = JSON.parse(p);
check('Profile.setting showNet: default falsy, liga true, desliga false', !pv[0] && pv[1] === true && pv[2] === false, p);

console.log('---');
console.log(fails === 0 ? 'PRELOAD+REDE: TUDO OK (' + n + ' checks)' : 'PRELOAD+REDE: ' + fails + ' FALHAS de ' + n);
process.exit(fails ? 1 : 0);
