/* Atualização do .exe. O download é em segundo plano. O aviso só sai
   fora da luta, e o reinício só acontece se a pessoa pedir. Sem rede,
   sem release ou aberto pelo código-fonte: o jogo segue. */
const BUSY = new Set(['fight', 'pause', 'vs']);

function offerAllowed(screenName) {
  return !BUSY.has(String(screenName || ''));
}

function attachUpdater(autoUpdater, opts) {
  const options = opts || {};
  const onReady = typeof options.onReady === 'function' ? options.onReady : function () {};
  if (!autoUpdater || typeof autoUpdater.on !== 'function' || typeof autoUpdater.checkForUpdates !== 'function') {
    return { status: 'absent', restart() { return false; } };
  }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false;
  if (!autoUpdater.logger) {
    autoUpdater.logger = { info() {}, warn() {}, error() {}, debug() {} };
  }
  autoUpdater.on('error', (err) => {
    console.error('updater', err && err.message ? err.message : err);
  });
  autoUpdater.on('update-downloaded', (info) => {
    try { onReady(info || {}); } catch (e) { /* o aviso é opcional; a luta continua */ }
  });
  if (!options.isPackaged) return { status: 'dev', restart() { return false; } };
  try {
    const pending = autoUpdater.checkForUpdates();
    if (pending && typeof pending.catch === 'function') {
      pending.catch((err) => { console.error('updater', err && err.message ? err.message : err); });
    }
  } catch (e) {
    console.error('updater', e && e.message ? e.message : e);
    return {
      status: 'offline',
      restart() {
        try { autoUpdater.quitAndInstall(false, true); return true; } catch (err) { return false; }
      },
    };
  }
  return {
    status: 'checking',
    restart() {
      try { autoUpdater.quitAndInstall(false, true); return true; } catch (e) { return false; }
    },
  };
}

module.exports = { offerAllowed, attachUpdater };
