// MAIS FALAS no navegador real: a entrada do segundo lutador so comeca quando a do
// primeiro termina (nenhuma fala corta a outra), e no fim da luta a derrota vem depois da vitoria.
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
    await p.evaluate(() => {
      window.__linhas = []; /* [arquivo, inicio ms, fim ms] */
      const ov = AudioSys.playVoiceFile.bind(AudioSys);
      AudioSys.playVoiceFile = (u) => { const t0 = performance.now(); const row = [u.split('/').pop(), Math.round(t0), null, !!AudioSys._lineSrc]; window.__linhas.push(row);
        const r = ov(u); const espera = () => { const l = AudioSys._lineSrc; if (l && !l.__vigiada) { l.__vigiada = true; const oe = l.src.onended; l.src.onended = function () { row[2] = Math.round(performance.now()); if (oe) oe.apply(this, arguments); }; } else if (!l) setTimeout(espera, 20); }; setTimeout(espera, 20); return r; };
      UI.screen = 'fight';
      DSGame.start({ mode: 'versus', teams: [['emilio'], ['kira']], stage: 'treino-dojo', cpu: [true, true], difficulty: 1, roundsToWin: 1, timer: 99 });
    });
    await p.waitForFunction(() => DSGame.roundState === 'fight', null, { timeout: 20000 });
    await p.waitForFunction(() => window.__linhas.length >= 2 && window.__linhas[1][2], null, { timeout: 20000 }).catch(() => {});
    const entrada = await p.evaluate(() => window.__linhas.slice(0, 2));
    check('Emilio fala a entrada e a Kira responde com voz', entrada.length === 2 && /^emilio-intro/.test(entrada[0][0]) && /^kira-intro/.test(entrada[1][0]), JSON.stringify(entrada));
    check('a resposta so comeca depois que a primeira termina (nao corta)', entrada.length === 2 && entrada[0][2] && entrada[1][1] >= entrada[0][2] - 30 && !entrada[1][3], JSON.stringify(entrada));
    /* fim da luta: KO decide (1 round) -> vitoria e depois derrota */
    await p.evaluate(() => { window.__linhas = []; const g = DSGame, a = g.activeOf(0), v = g.activeOf(1); v.status = {}; v.hp = 1; v.takeHit(99, { attacker: a, height: 'unblockable', kx: 1, dirSign: 1, stun: 5, noScale: true }); });
    await p.waitForFunction(() => window.__linhas.length >= 2, null, { timeout: 15000 }).catch(() => {});
    const fim = await p.evaluate(() => window.__linhas.map((x) => x.slice()));
    const iw = fim.findIndex((x) => /^emilio-win/.test(x[0])), il = fim.findIndex((x) => /^kira-lose/.test(x[0]));
    check('KO que decide: vitoria do Emilio e depois a derrota da Kira', iw >= 0 && il > iw, JSON.stringify(fim));
    check('a derrota nao corta a vitoria', iw >= 0 && il > iw && !fim[il][3], JSON.stringify(fim));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 200));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'FALAS E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'FALAS E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
