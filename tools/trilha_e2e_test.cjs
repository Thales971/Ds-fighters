// TRILHA DINAMICA (js/engine/trilha.js) no navegador real:
// - regras: ultimo round (os dois a 1 round da vitoria) liga a tensao; vida < 25% do
//   SEU lutador liga o coracao, mais rapido quanto menor a vida; CPU forte nao conta
// - as camadas tocam de verdade (WebAudio), seguem o volume da MUSICA, a musica abaixa
//   com o coracao, e tudo sai na pausa, no fim do round e ao voltar ao menu
const http = require('http');
const fs = require('fs');
const path = require('path');
let pw;
try { pw = require('playwright'); } catch (e) { console.log('SKIP playwright ausente'); process.exit(0); }

const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const pedidos = [];
const faltando = [];
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  let f = path.join(ROOT, u);
  if (u === '/') f = path.join(ROOT, 'index.html');
  if (u.startsWith('/assets/audio/')) pedidos.push(u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u.startsWith('/assets/audio/')) faltando.push(u); r.writeHead(404); return r.end(); }
  if (f.includes(path.join('assets', 'music') + path.sep)) { r.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return r.end(); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, r));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errs = [];
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    await p.waitForFunction(() => typeof UI !== 'undefined' && UI.screen === 'title', null, { timeout: 30000 });
    await p.evaluate(() => { DSGame.applyPerf = () => {}; UI._nudgeShown = 99; UI.pressStart(); });
    await p.waitForFunction(() => UI.screen === 'menu', null, { timeout: 8000 });
    await p.waitForFunction(() => AudioSys.buffers.heartbeat && AudioSys.buffers.tension_loop, null, { timeout: 40000 }).catch(() => {});
    const ok = await p.evaluate(() => !!(AudioSys.buffers.heartbeat && AudioSys.buffers.tension_loop) && [AudioSys.buffers.heartbeat.duration, AudioSys.buffers.tension_loop.duration]);
    check('camadas decodificadas (coracao ~1 s, tensao ~8 s)', ok && ok[0] > 0.9 && ok[0] < 1.2 && ok[1] > 7.9 && ok[1] < 8.3, JSON.stringify(ok));
    const inicia = (cpu, wins) => p.evaluate(([cpu, wins]) => { UI.screen = 'fight'; DSGame.start({ mode: 'versus', teams: [['emilio'], ['kira']], stage: 'treino-dojo', cpu, difficulty: 0, roundsToWin: 2, timer: 99 }); DSGame.__wins = wins; }, [cpu, wins]);
    await inicia([false, false], null); /* dois humanos parados: ninguem ataca durante o teste */
    await p.waitForFunction(() => DSGame.roundState === 'fight', null, { timeout: 20000 });
    const normal = await p.evaluate(() => { const e = DSGame.trilhaEstado(); return { e, camadas: Object.keys(AudioSys.camadas) }; });
    check('luta normal, vida cheia: nenhuma camada', normal.e.tensao === 0 && normal.e.coracao === 0 && normal.camadas.length === 0, JSON.stringify(normal));
    /* vida baixa do jogador humano (Emilio, time 0) */
    const baixo = await p.evaluate(async () => {
      const g = DSGame, me = g.activeOf(0);
      me.hp = me.maxHp * 0.2; await new Promise((r) => setTimeout(r, 900));
      const c = AudioSys.camadas.coracao; const r1 = c && c.src.playbackRate.value;
      me.hp = me.maxHp * 0.05; await new Promise((r) => setTimeout(r, 1500));
      const r2 = c && c.src.playbackRate.value;
      return { tem: !!c, ganho: c && c.g.gain.value, r1, r2, duck: AudioSys.layerDuck, mv: AudioSys.musicVolume(), mvSem: (() => { const d = AudioSys.layerDuck; AudioSys.layerDuck = 1; const v = AudioSys.musicVolume(); AudioSys.layerDuck = d; return v; })() };
    });
    check('seu lutador com 20%: o coracao entra (WebAudio)', baixo.tem && baixo.ganho > 0.05, JSON.stringify(baixo));
    check('com 5% o coracao acelera', baixo.r2 > baixo.r1 + 0.1, baixo.r1 + ' -> ' + baixo.r2);
    check('a musica abaixa um pouco enquanto o coracao bate', baixo.duck === 0.75 && (baixo.mvSem === 0 || baixo.mv < baixo.mvSem), JSON.stringify([baixo.duck, baixo.mv, baixo.mvSem]));
    /* volume da musica no zero: camadas mudas */
    const mudo = await p.evaluate(async () => { const ant = Profile.data.settings.music; const me = DSGame.activeOf(0); me.hp = me.maxHp * 0.1; await new Promise((r) => setTimeout(r, 600)); Profile.data.settings.music = 0; AudioSys.applyVolumes(); await new Promise((r) => setTimeout(r, 2000)); const g = AudioSys.camadas.coracao ? AudioSys.camadas.coracao.g.gain.value : 0; Profile.data.settings.music = ant; AudioSys.applyVolumes(); return g; });
    check('baixou a musica pra zero no meio da luta: camadas ficam mudas na hora (-40 dB)', mudo < 0.01, String(mudo));
    /* pausa */
    const pausa = await p.evaluate(async () => { DSGame.paused = true; await new Promise((r) => setTimeout(r, 2400)); const k = Object.keys(AudioSys.camadas); DSGame.paused = false; return k; });
    check('pausa: as camadas saem', pausa.length === 0, pausa.join(','));
    /* ultimo round: 1 x 1 */
    const ultimo = await p.evaluate(async () => { const g = DSGame; g.teamWins = [1, 1]; g.activeOf(0).hp = g.activeOf(0).maxHp; await new Promise((r) => setTimeout(r, 900)); return { e: g.trilhaEstado(), tem: !!AudioSys.camadas.tensao }; });
    check('ultimo round (1 x 1): a tensao entra', ultimo.e.tensao === 1 && ultimo.tem, JSON.stringify(ultimo));
    /* contra a CPU: a vida baixa da CPU nao liga o SEU coracao */
    await p.evaluate(() => DSGame.stop());
    await inicia([false, true], null);
    await p.waitForFunction(() => DSGame.roundState === 'fight', null, { timeout: 20000 });
    const cpuBaixa = await p.evaluate(() => { const g = DSGame; g.activeOf(1).hp = g.activeOf(1).maxHp * 0.1; return g.trilhaEstado(); });
    check('vida baixa so da CPU nao liga o SEU coracao', cpuBaixa.coracao === 0, JSON.stringify(cpuBaixa));
    const menu = await p.evaluate(async () => { DSGame.stop(); UI.toMenu(); await new Promise((r) => setTimeout(r, 2400)); return Object.keys(AudioSys.camadas); });
    check('voltar ao menu: nada fica tocando', menu.length === 0, menu.join(','));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 200));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'TRILHA E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'TRILHA E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
