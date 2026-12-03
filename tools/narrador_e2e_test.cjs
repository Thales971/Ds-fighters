// NARRADOR QUE REAGE no navegador real: falas novas decodificam, uma luta CPU x CPU
// de 25 s tem reacao do narrador e nenhuma reacao cola na outra (2,5 s).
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
    await p.waitForFunction(() => ['primeiro_sangue', 'virada', 'por_um_fio', 'combo5', 'combo10'].every((k) => AudioSys.buffers['v_' + k]), null, { timeout: 40000 }).catch(() => {});
    const buf = await p.evaluate(() => ['primeiro_sangue', 'virada', 'por_um_fio', 'combo5', 'combo8', 'combo10', 'combo15'].filter((k) => !AudioSys.buffers['v_' + k]));
    check('as 7 falas novas do narrador decodificam no navegador', buf.length === 0, buf.join(' ') || 'ok');
    await p.evaluate(() => {
      window.__narr = [];
      const ov = AudioSys.voice.bind(AudioSys);
      AudioSys.voice = (k) => { window.__narr.push([k, DSGame.time]); return ov(k); };
      UI.screen = 'fight';
      DSGame.start({ mode: 'versus', teams: [['henrico'], ['kira']], stage: 'treino-dojo', cpu: [true, true], difficulty: 3, roundsToWin: 2, timer: 99 });
    });
    await sleep(25000);
    const r = await p.evaluate(() => ({ falas: window.__narr, fila: DSGame._narr && DSGame._narr.ditos }));
    const reacoes = r.falas.filter(([k]) => /^(primeiro_sangue|virada|por_um_fio|combo\d+)$/.test(k));
    check('luta de 25 s CPU x CPU: o narrador reagiu (primeiro sangue)', reacoes.some(([k]) => k === 'primeiro_sangue'), r.falas.map(([k]) => k).join(','));
    let junto = 0;
    for (let i = 1; i < reacoes.length; i++) if (reacoes[i][1] - reacoes[i - 1][1] < 150) junto++;
    check('nenhuma reacao a menos de 2,5 s da anterior', junto === 0, reacoes.map(([k, t]) => k + '@' + t).join(' '));
    check('"Combo perfeito!" antigo nao toca mais na luta (tonteira agora e "Ficou tonto!")', !r.falas.some(([k]) => k === 'combo'), r.falas.map(([k]) => k).join(','));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 200));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'NARRADOR E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'NARRADOR E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
