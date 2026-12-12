/* DS Fighters no PC. A página do jogo abre por app://, lendo os arquivos
   do disco (empacotados no instalador). A simulação continua a 60 Hz dentro
   da página; o requestAnimationFrame segue a taxa do monitor (120/144). */
const { app, BrowserWindow, ipcMain, protocol, net, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const updater = require('./updater');
const { toggleFullscreen } = require('./window-keys');

app.setName('DS Fighters');
app.setAppUserModelId('app.dsfighters.desktop');

/* GPU e canvas. Sem isto o Chromium às vezes cai no software e segura o FPS
   quando a janela não está na frente. A taxa de desenho continua a do monitor
   (vsync): a simulação de 60 Hz fica no loop do jogo. */
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('enable-accelerated-2d-canvas');
app.commandLine.appendSwitch('enable-features', 'CanvasOopRasterization');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      codeCache: true,
    },
  },
]);

const SMOKE = process.env.DS_DESKTOP_SMOKE === '1';
const SHOT_DIR = process.env.DS_DESKTOP_SHOT_DIR || '';

let mainWindow = null;
let splash = null;
let screenName = 'title';
let inMatch = false;
let updateReady = null;
let updaterHandle = null;
let booted = false;
let splashCaptured = !SHOT_DIR;

function prefsPath() {
  return path.join(app.getPath('userData'), 'desktop-prefs.json');
}
function loadPrefs() {
  try { return JSON.parse(fs.readFileSync(prefsPath(), 'utf8')); } catch (e) { return {}; }
}
function savePrefs(prefs) {
  try {
    fs.mkdirSync(path.dirname(prefsPath()), { recursive: true });
    fs.writeFileSync(prefsPath(), JSON.stringify(prefs));
  } catch (e) { /* preferencia perdida nao pode derrubar o jogo */ }
}

function safePath(urlPath) {
  let rel = '/';
  try { rel = decodeURIComponent(urlPath || '/'); } catch (e) { return null; }
  rel = rel.replace(/^\/+/, '');
  if (!rel) rel = 'index.html';
  if (rel.includes('\0')) return null;
  const root = path.resolve(app.getAppPath());
  const abs = path.resolve(root, rel);
  const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep;
  if (abs !== root && !abs.startsWith(rootWithSep)) return null;
  const unpackedRoot = root.replace(/app\.asar$/, 'app.asar.unpacked');
  if (unpackedRoot !== root) {
    const unpacked = path.resolve(unpackedRoot, rel);
    const unpackedWithSep = unpackedRoot.endsWith(path.sep) ? unpackedRoot : unpackedRoot + path.sep;
    if ((unpacked === unpackedRoot || unpacked.startsWith(unpackedWithSep)) && fs.existsSync(unpacked)) return unpacked;
  }
  return abs;
}

function gameUrl() {
  return 'app://dsfighters/index.html';
}

function createSplash() {
  splash = new BrowserWindow({
    width: 760,
    height: 460,
    frame: false,
    resizable: false,
    center: true,
    show: true,
    backgroundColor: '#120a24',
    icon: path.join(app.getAppPath(), 'assets', 'share', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  splash.loadFile(path.join(__dirname, 'splash.html'));
  splash.webContents.on('did-finish-load', () => {
    if (!SHOT_DIR) return;
    setTimeout(async () => {
      if (!splash || splash.isDestroyed()) return;
      try {
        const png = await splash.capturePage();
        fs.mkdirSync(SHOT_DIR, { recursive: true });
        fs.writeFileSync(path.join(SHOT_DIR, 'splash.png'), png.toPNG());
      } catch (e) { /* a foto do splash é extra */ }
      splashCaptured = true;
      if (booted) closeSplash();
    }, 800);
  });
  splash.on('closed', () => { splash = null; });
}

function closeSplash() {
  if (SHOT_DIR && !splashCaptured) return;
  if (splash && !splash.isDestroyed()) splash.close();
  splash = null;
}

function wireGameWindow(win) {
  win.webContents.setBackgroundThrottling(false);
  win.removeMenu();
  win.setMenuBarVisibility(false);
  win.webContents.on('before-input-event', (event, input) => {
    if (toggleFullscreen(win, input)) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('app://')) event.preventDefault();
  });
  win.webContents.on('did-finish-load', () => {
    if (SMOKE) runSmoke();
  });
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
}

function createMain(showSplash) {
  const prefs = loadPrefs();
  const borderless = !!prefs.borderless;
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 540,
    show: !showSplash,
    frame: !borderless,
    backgroundColor: '#120a24',
    title: 'DS Fighters',
    autoHideMenuBar: true,
    icon: path.join(app.getAppPath(), 'assets', 'share', 'icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });
  wireGameWindow(mainWindow);
  mainWindow.loadURL(gameUrl());
}

function reveal() {
  if (booted) return;
  booted = true;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
  }
  closeSplash();
  if (SHOT_DIR) captureShots().catch(() => app.exit(1));
}

async function captureShots() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  if (mainWindow && !mainWindow.isDestroyed()) {
    await mainWindow.webContents.executeJavaScript(`new Promise((resolve) => {
      const tick = () => { if (!document.getElementById('loader')) return resolve(true); setTimeout(tick, 100); };
      tick();
      setTimeout(() => resolve(false), 20000);
    })`);
    await new Promise((r) => setTimeout(r, 400));
    const png = await mainWindow.capturePage();
    fs.writeFileSync(path.join(SHOT_DIR, 'app.png'), png.toPNG());
    mainWindow.webContents.send('desktop:update-ready', { version: '1.2.0' });
    await mainWindow.webContents.executeJavaScript(`new Promise((resolve) => {
      const tick = () => {
        const box = document.getElementById('pc-update');
        if (box && !box.hidden) return resolve(true);
        setTimeout(tick, 100);
      };
      tick();
      setTimeout(() => resolve(false), 4000);
    })`);
    await new Promise((r) => setTimeout(r, 200));
    const png2 = await mainWindow.capturePage();
    fs.writeFileSync(path.join(SHOT_DIR, 'update.png'), png2.toPNG());
  }
  app.exit(0);
}

async function runSmoke() {
  try {
    const page = await mainWindow.webContents.executeJavaScript(`(async () => {
      const logo = await fetch('assets/ui/logo.png');
      const logoBytes = (await logo.arrayBuffer()).byteLength;
      const music = await fetch('assets/music/menu_theme.mp3');
      const musicBytes = (await music.arrayBuffer()).byteLength;
      const rock = await fetch('assets/music/rock/LEIA-ME.md');
      const audio = document.createElement('audio');
      audio.preload = 'auto';
      const canPlay = await new Promise((resolve) => {
        const timer = setTimeout(() => resolve(false), 8000);
        audio.addEventListener('canplay', () => { clearTimeout(timer); resolve(true); });
        audio.addEventListener('error', () => { clearTimeout(timer); resolve(false); });
        audio.src = 'assets/music/menu_theme.mp3';
      });
      const btn = document.getElementById('btn-pc-download');
      return {
        proto: location.protocol,
        host: location.host,
        logoOk: logo.ok && logoBytes > 1000,
        logoBytes,
        musicOk: music.ok && musicBytes > 1000,
        musicBytes,
        canPlay,
        rockGone: !rock.ok,
        inApp: !!(window.dsDesktop && window.dsDesktop.isApp),
        downloadHidden: !btn || btn.hidden,
        api: window.DS_TOURNAMENT_API || '',
      };
    })()`, true);
    const ok = page && page.proto === 'app:' && page.logoOk && page.musicOk && page.canPlay && page.rockGone && page.inApp && page.downloadHidden;
    console.log('DS_DESKTOP_SMOKE ' + JSON.stringify(Object.assign({ ok, updater: updaterHandle && updaterHandle.status }, page)));
    app.exit(ok ? 0 : 1);
  } catch (e) {
    console.log('DS_DESKTOP_SMOKE ' + JSON.stringify({ ok: false, error: String(e && e.message || e) }));
    app.exit(1);
  }
}

function canOfferUpdate() {
  return !!updateReady && !inMatch && updater.offerAllowed(screenName);
}
function updatePayload() {
  return updateReady ? { version: String(updateReady.version || '') } : null;
}
function maybeOfferUpdate() {
  if (!canOfferUpdate()) return;
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('desktop:update-ready', updatePayload());
}

function setupUpdater() {
  let autoUpdater = null;
  try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { autoUpdater = null; }
  updaterHandle = updater.attachUpdater(autoUpdater, {
    isPackaged: app.isPackaged,
    onReady(info) {
      updateReady = info || {};
      maybeOfferUpdate();
    },
  });
}

function registerIpc() {
  ipcMain.on('desktop:screen', (_event, payload) => {
    if (payload && typeof payload === 'object') {
      screenName = String(payload.name || '');
      inMatch = !!payload.inMatch;
    } else {
      screenName = String(payload || '');
    }
    maybeOfferUpdate();
  });
  ipcMain.handle('desktop:pending-update', () => (canOfferUpdate() ? updatePayload() : null));
  ipcMain.on('desktop:booted', () => { if (!SMOKE) reveal(); });
  ipcMain.handle('desktop:restart-update', () => {
    if (!canOfferUpdate() || !updaterHandle) return false;
    return updaterHandle.restart();
  });
  ipcMain.handle('desktop:is-borderless', () => !!loadPrefs().borderless);
  ipcMain.handle('desktop:borderless', (_event, on) => {
    const prefs = loadPrefs();
    prefs.borderless = !!on;
    savePrefs(prefs);
    /* Trocar a moldura exige outra janela e perderia a luta. Vale na próxima abertura. */
    return { later: true };
  });
  ipcMain.handle('desktop:fullscreen', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return false;
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
    return mainWindow.isFullScreen();
  });
  ipcMain.on('desktop:window', (_event, action) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (action === 'min') mainWindow.minimize();
    else if (action === 'max') {
      if (mainWindow.isMaximized()) mainWindow.unmaximize();
      else mainWindow.maximize();
    } else if (action === 'close') mainWindow.close();
  });
}

app.whenReady().then(() => {
  protocol.handle('app', async (request) => {
    try {
      const url = new URL(request.url);
      let pathname = url.pathname;
      if (pathname === '/' || pathname === '') pathname = '/index.html';
      const file = safePath(pathname);
      if (!file) return new Response('bloqueado', { status: 403 });
      return await net.fetch(pathToFileURL(file).href);
    } catch (e) {
      return new Response('nao achei', { status: 404 });
    }
  });
  registerIpc();
  setupUpdater();
  if (!SMOKE) createSplash();
  createMain(!SMOKE);
  setTimeout(() => { if (!SMOKE) reveal(); }, 25000);
});

app.on('window-all-closed', () => app.quit());
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault());
});
