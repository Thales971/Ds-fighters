// Lutas CPU x CPU no navegador, com skins: captura o 1o uso de cada poder dos dois lados.
// Uso: OUT=/tmp/lutas node tools/lutas_capturas.cjs '[["gitmaster","gitmaster-verao","bughunter","lava","treino-dojo"]]'
// Gera <n>-A<poder>-<0|1>.png, <n>-B..., report.json (poderes usados, vida, erros do console).
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.env.ROOT || path.join(__dirname, '..'); const OUT = process.env.OUT || path.join(require('os').tmpdir(), 'ds-lutas');
fs.mkdirSync(OUT, { recursive: true });
const pw = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const FIGHTS = JSON.parse(process.argv[2]); // [[idA, skinA, idB, skinB, stage], ...]
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  let errs = []; p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load|supabase|tournaments|net::/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://localhost:' + server.address().port + '/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.DSGame && typeof UI !== 'undefined' && UI.screen === 'title', null, { timeout: 30000 });
  await p.evaluate(() => {
    const o = Fighter.prototype.startCast;
    Fighter.prototype.startCast = function (i, pw) { try { window._casts.push({ side: DSGame.fighters().indexOf(this), i, id: pw && pw.id, name: pw && pw.name }); } catch (e) {} return o.apply(this, arguments); };
  });
  const report = [];
  for (const [n, [A, sA, B, sB, stage]] of FIGHTS.entries()) {
    errs = [];
    await p.evaluate(([A, sA, B, sB, stage]) => {
      window._casts = []; window._seen = {}; window._pos = {};
      window.__perf = { level: 0, bad: -1e9, good: 0, quiet: true }; if (DSGame.applyPerf) DSGame.applyPerf(0);
      DSGame.start({ mode: 'versus', teams: [[A], [B]], skins: [[sA], [sB]], stage: stage || 'treino-dojo', cpu: [true, true], difficulty: 2, roundsToWin: 2, timer: 99 });
      UI.show('fight'); HUD.show();
    }, [A, sA, B, sB, stage]);
    await p.waitForFunction(() => DSGame.roundState === 'fight', null, { timeout: 20000 });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${n}-inicio.png` });
    const counts = {}; const posMap = {}; let shots = 0, total = 0, done = false;
    while (!done && total < 9000) {
      const r = await p.evaluate(() => {
        let k = 0;
        while (k < 900) {
          const before = window._casts.length;
          DSGame.capturePrev(); DSGame.tick(); k++;
          if (DSGame.matchOver || DSGame.roundState === 'matchEnd' || (DSGame.winner != null && DSGame.roundState !== 'fight' && DSGame.roundState !== 'intro' && DSGame.roundState !== 'ko' && DSGame.roundState !== 'roundEnd' && false)) return { k, end: true };
          for (let j = before; j < window._casts.length; j++) {
            const c = window._casts[j]; const key = c.side + ':' + c.i;
            if (!window._seen[key]) { window._seen[key] = 1; return { k, cast: c }; }
          }
        }
        return { k };
      });
      total += r.k;
      if (r.end) { done = true; break; }
      if (r.cast) {
        const c = r.cast; const tag = `${n}-${c.side ? 'B' : 'A'}${c.i}`;
        const waits = c.i === 4 ? [40, 50] : [12, 22];
        for (const [j, w] of waits.entries()) {
          const pos = await p.evaluate((w) => { for (let q = 0; q < w; q++) { DSGame.capturePrev(); DSGame.tick(); } window.__perf.level = 0; if (DSGame.applyPerf) DSGame.applyPerf(0); DSGame.render(1); return DSGame.fighters().map((f) => Math.round(f.x)); }, w);
          total += w; posMap[`${tag}-${j}`] = pos;
          await p.screenshot({ path: `${OUT}/${tag}-${j}.png` }); shots++;
        }
      }
      const st = await p.evaluate(() => ({ rs: DSGame.roundState, seen: Object.keys(window._seen).length, ui: UI.screen }));
      if (st.seen >= 10 && total > 2400) done = true;
      if (st.ui !== 'fight') done = true;
    }
    await p.screenshot({ path: `${OUT}/${n}-fim.png` });
    const sum = await p.evaluate(() => {
      const c = {}; for (const x of window._casts) { const k = (x.side ? 'B' : 'A') + x.i + ' ' + x.name; c[k] = (c[k] || 0) + 1; }
      const fs = DSGame.fighters();
      return { casts: c, hp: fs.map((f) => Math.round(f.hp)), wins: DSGame.wins || (DSGame.score) || null, rs: DSGame.roundState, ui: UI.screen };
    });
    report.push({ n, A, sA, B, sB, ticks: total, pos: posMap, errs: errs.slice(0, 5), ...sum });
    console.log(JSON.stringify(report[report.length - 1]));
  }
  fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 1));
  await b.close(); server.close();
})();
