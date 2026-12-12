/* App de PC: janela Electron, assets no disco, updater sem rede, instalador. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { EventEmitter } = require('events');

const ROOT = path.resolve(__dirname, '..');
let fails = 0;
const check = (name, cond, extra) => {
  console.log((cond ? 'OK   ' : 'FALHA') + ' ' + name + (extra ? ' — ' + extra : ''));
  if (!cond) fails++;
};

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const mainJs = fs.readFileSync(path.join(ROOT, 'desktop', 'main.js'), 'utf8');
const updaterJs = fs.readFileSync(path.join(ROOT, 'desktop', 'updater.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
const ui = fs.readFileSync(path.join(ROOT, 'js', 'ui', 'ui.js'), 'utf8');
const bridge = fs.readFileSync(path.join(ROOT, 'desktop', 'bridge.js'), 'utf8');
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const workflow = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'desktop.yml'), 'utf8');
const splash = fs.readFileSync(path.join(ROOT, 'desktop', 'splash.html'), 'utf8');
const { offerAllowed, attachUpdater } = require(path.join(ROOT, 'desktop', 'updater.js'));
const { toggleFullscreen } = require(path.join(ROOT, 'desktop', 'window-keys.js'));

check('package aponta para desktop/main.js', pkg.main === 'desktop/main.js');
check('nome do app é DS Fighters', pkg.build && pkg.build.productName === 'DS Fighters' && pkg.build.nsis && pkg.build.nsis.shortcutName === 'DS Fighters');
check('NSIS x64 com atalhos', pkg.build.win.target[0].target === 'nsis' && pkg.build.win.target[0].arch[0] === 'x64' && pkg.build.nsis.createDesktopShortcut === true && pkg.build.nsis.createStartMenuShortcut === true);
check('assets empacotados e áudio fora do asar', JSON.stringify(pkg.build.files).includes('assets/**/*') && pkg.build.asarUnpack.includes('assets/music/**') && pkg.build.asarUnpack.includes('assets/audio/**'));
check('publish no GitHub Thales971/Ds-fighters', pkg.build.publish.provider === 'github' && pkg.build.publish.owner === 'Thales971' && pkg.build.publish.repo === 'Ds-fighters');
check('electron-updater é dependência do app', !!(pkg.dependencies && pkg.dependencies['electron-updater']));
check('ícone do jogo no instalador', pkg.build.win.icon === 'desktop/build/icon.ico' && fs.existsSync(path.join(ROOT, 'desktop', 'build', 'icon.ico')));

check('GPU ligada e sem desligar aceleração', /ignore-gpu-blocklist/.test(mainJs) && /enable-gpu-rasterization/.test(mainJs) && /enable-accelerated-2d-canvas/.test(mainJs) && /enable-zero-copy/.test(mainJs) && /CanvasOopRasterization/.test(mainJs) && !/disableHardwareAcceleration/.test(mainJs));
check('sem limite de FPS de fundo', /backgroundThrottling:\s*false/.test(mainJs) && /disable-background-timer-throttling/.test(mainJs) && /setBackgroundThrottling\(false\)/.test(mainJs));
check('F11 tela cheia', /toggleFullscreen/.test(mainJs) && (() => {
  let full = false;
  const win = { isFullScreen: () => full, setFullScreen(v) { full = v; } };
  const down = { type: 'keyDown', key: 'F11' };
  if (!toggleFullscreen(win, down) || full !== true) return false;
  if (!toggleFullscreen(win, down) || full !== false) return false;
  return toggleFullscreen(win, { type: 'keyup', key: 'F11' }) === false;
})());
check('janela sem borda opcional', /desktop:borderless/.test(mainJs) && /frame:\s*!borderless/.test(mainJs) && /later:\s*true/.test(mainJs));
check('protocolo app serve o disco', /protocol\.handle\('app'/.test(mainJs) && /safePath/.test(mainJs));
check('splash com o logo', /assets\/ui\/logo\.png/.test(splash) && /CARREGANDO/.test(splash));

check('luta, pausa e versus não recebem o aviso', offerAllowed('fight') === false && offerAllowed('pause') === false && offerAllowed('vs') === false);
check('menu e título podem receber o aviso', offerAllowed('menu') === true && offerAllowed('title') === true && offerAllowed('') === true);
check('updater sem rede não estoura', (() => {
  const fake = new EventEmitter();
  fake.checkForUpdates = () => { const err = new Error('getaddrinfo ENOTFOUND github.com'); throw err; };
  fake.quitAndInstall = () => {};
  const thrown = attachUpdater(fake, { isPackaged: true });
  const rejected = new EventEmitter();
  let ready = false;
  rejected.checkForUpdates = () => Promise.reject(new Error('offline'));
  rejected.quitAndInstall = () => {};
  const pending = attachUpdater(rejected, { isPackaged: true, onReady() { ready = true; } });
  rejected.emit('error', new Error('net'));
  const dev = attachUpdater(fake, { isPackaged: false });
  return thrown.status === 'offline' && pending.status === 'checking' && ready === false && dev.status === 'dev';
})());
check('fonte do updater engole erro de rede', /autoUpdater\.on\('error'/.test(updaterJs) && /autoDownload = true/.test(updaterJs));
check('a página avisa a tela atual e não reinicia na luta', /notifyScreen/.test(ui) && /inLiveMatch/.test(bridge) && /Nova versão pronta, reiniciar agora\?/.test(bridge) && /pending-update/.test(mainJs));
check('torneio aceita a origem do exe', /app:\/\/dsfighters/.test(fs.readFileSync(path.join(ROOT, 'api', 'tournaments.js'), 'utf8')));

check('botão Baixar para PC aponta para o último release', /id="btn-pc-download"[^>]*href="https:\/\/github.com\/Thales971\/Ds-fighters\/releases\/latest"/.test(html) && />Baixar para PC</.test(html) && /id="btn-pc-download"[^>]*hidden/.test(html));
check('botão some no celular e no exe', /html\.desktop-app #btn-pc-download/.test(css) && /body\.mobile #btn-pc-download/.test(css) && /btn\.hidden = inApp \|\| mobile/.test(bridge));
check('online do exe usa o site', /DS_TOURNAMENT_API = 'https:\/\/ds-fighters\.vercel\.app\/api\/tournaments'/.test(html) && /DS_PUBLIC_ORIGIN = 'https:\/\/ds-fighters\.vercel\.app'/.test(html));
check('workflow da tag v* no windows-latest publica o NSIS', /tags:/.test(workflow) && /"v\*"/.test(workflow) && /windows-latest/.test(workflow) && /--win nsis --x64 --publish always/.test(workflow) && /GH_TOKEN/.test(workflow) && /latest\.yml/.test(workflow) && /prerelease/.test(workflow));
check('README explica a tag e o SmartScreen', /git tag v1\.2\.0/.test(readme) && /SmartScreen/.test(readme) && /Executar mesmo assim/.test(readme) && /não tem certificado/.test(readme));

function launchElectron() {
  let electronPath;
  try { electronPath = require('electron'); } catch (e) { return { status: 1, out: 'electron ausente: ' + e.message }; }
  if (typeof electronPath !== 'string') return { status: 1, out: 'electron nao devolveu o binario' };
  const env = Object.assign({}, process.env, { DS_DESKTOP_SMOKE: '1' });
  delete env.ELECTRON_RUN_AS_NODE;
  const direct = process.platform === 'win32' || !!process.env.DISPLAY;
  const cmd = direct ? electronPath : 'xvfb-run';
  const args = direct ? ['--no-sandbox', '.'] : ['-a', '--server-args=-screen 0 1280x800x24', electronPath, '--no-sandbox', '.'];
  const r = spawnSync(cmd, args, { cwd: ROOT, env, encoding: 'utf8', timeout: 90000 });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || ''), error: r.error };
}

const smoke = launchElectron();
const line = (smoke.out || '').split('\n').filter((l) => l.includes('DS_DESKTOP_SMOKE ')).pop() || '';
let page = null;
try { page = JSON.parse(line.replace(/^.*?DS_DESKTOP_SMOKE /, '')); } catch (e) { page = null; }
check('o app abre', smoke.status === 0 && page && page.ok === true, page ? '' : (line || (smoke.error && smoke.error.message) || (smoke.out || '').slice(-240)));
check('assets saem do disco pelo app://', !!(page && page.proto === 'app:' && page.logoOk && page.musicOk && page.canPlay && page.rockGone), page ? ('logo ' + page.logoBytes + ' musica ' + page.musicBytes) : '');
check('dentro do exe o botão de baixar fica escondido', !!(page && page.inApp && page.downloadHidden));
check('updater em desenvolvimento não chama a rede', !!(page && page.updater === 'dev'));

console.log('---');
console.log(fails === 0 ? 'DESKTOP: TUDO OK' : 'DESKTOP: ' + fails + ' FALHAS');
process.exit(fails === 0 ? 0 : 1);
