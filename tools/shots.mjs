/* Prints do menu, da selecao, da luta e do celular. Sobe o jogo em http://127.0.0.1:8765. */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const PORT = 8765;
const OUT = '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });
const chrome = process.env.CHROME || 'google-chrome';
const browser = spawn(chrome, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  '--remote-debugging-port=9222', '--window-size=1280,800',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(path) {
  const r = await fetch('http://127.0.0.1:9222' + path);
  return r.json();
}
let ws;
for (let i = 0; i < 40; i++) {
  try {
    const list = await json('/json/list');
    const page = list.find((t) => t.type === 'page');
    if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break; }
  } catch (e) { /* chrome ainda sobe */ }
  await sleep(200);
}
if (!ws) { console.error('chrome sem pagina'); process.exit(1); }
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
};
function send(method, params = {}) {
  const n = ++id;
  return new Promise((res) => { pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
}
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  return r.result && r.result.result && r.result.result.value;
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(r.result.data, 'base64');
  const { writeFileSync } = await import('node:fs');
  writeFileSync(OUT + '/' + name + '.png', buf);
  console.log('shot', name, buf.length);
}
async function size(w, h) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 });
}

await send('Page.enable');
try { await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); } catch (e) { /* chrome antigo */ }
await send('Page.navigate', { url: 'http://127.0.0.1:' + PORT + '/' });
await ev(`new Promise((res) => { const t = setInterval(() => { const l = document.getElementById('loader'); if (!l) { clearInterval(t); res(true); } }, 200); setTimeout(() => res(false), 20000); })`);
await sleep(600);
await size(1280, 800);
await shot('01-titulo');
await ev(`document.querySelector('#btn-start, .title .btn, [data-screen="title"] .btn')?.click() || (UI && UI.show && UI.show('menu'))`);
await sleep(400);
await shot('02-menu');
await ev(`UI.menuGo('arcade')`);
await sleep(500);
await shot('03-selecao');
await ev(`UI.menuGo('versus'); UI.menuGo('versus')`);
await sleep(300);
/* luta curta pra mostrar a HUD e a recarga */
await ev(`(() => {
  const i = FIGHTERS.findIndex((f) => f.id === 'du');
  const j = FIGHTERS.findIndex((f) => f.id === 'felipinho');
  UI.flow = { mode: 'versus', need: 1, picks: [[i], [j]], cursor: [i, j], done: [true, true], p2Human: false, picking: 0, stage: 'treino-dojo', difficulty: 1 };
  UI.launch();
  return true;
})()`);
await sleep(2800);
await ev(`(() => {
  const f = DSGame && DSGame.activeOf && DSGame.activeOf(0);
  if (!f) return 'sem luta';
  f.cd[0] = 90;
  f.spamShared = 40;
  if (HUD && HUD.skills) HUD.skills(f);
  return 'cd';
})()`);
await sleep(200);
await shot('04-luta-cooldown');

const phones = [[360, 640, '360x640-retrato'], [640, 360, '640x360-paisagem'], [390, 844, '390x844-retrato'], [844, 390, '844x390-paisagem'], [1024, 768, '1024x768']];
await ev(`DSGame.stop(); HUD.hide(); UI.toMenu()`);
await sleep(400);
for (const [w, h, name] of phones) {
  await size(w, h);
  await ev(`window.dispatchEvent(new Event('resize')); UI.toMenu()`);
  await sleep(350);
  await shot('menu-' + name);
  await ev(`UI.menuGo('arcade')`);
  await sleep(300);
  await shot('selecao-' + name);
}
await size(844, 390);
await ev(`(() => {
  document.body.classList.add('mobile','landscape');
  if (typeof Profile !== 'undefined') Profile.setting('touch', 'on');
  const i = FIGHTERS.findIndex((f) => f.id === 'du');
  const j = FIGHTERS.findIndex((f) => f.id === 'felipinho');
  UI.flow = { mode: 'versus', need: 1, picks: [[i], [j]], cursor: [i, j], done: [true, true], p2Human: false, stage: 'treino-dojo', difficulty: 1 };
  UI.launch();
  return true;
})()`);
await sleep(2600);
await ev(`window.dispatchEvent(new Event('resize')); if (UI.updateTouch) UI.updateTouch();`);
await shot('luta-844x390');
await size(390, 844);
await ev(`document.body.classList.remove('landscape'); window.dispatchEvent(new Event('resize'))`);
await sleep(400);
await shot('luta-390x844-retrato');

browser.kill();
ws.close();
console.log('shots ok');
process.exit(0);
