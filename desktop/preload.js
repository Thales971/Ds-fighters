const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dsDesktop', {
  isApp: true,
  notifyScreen(name, inMatch) { ipcRenderer.send('desktop:screen', { name: String(name || ''), inMatch: !!inMatch }); },
  pendingUpdate() { return ipcRenderer.invoke('desktop:pending-update'); },
  onUpdateReady(cb) {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('desktop:update-ready', (_event, info) => cb(info || {}));
  },
  restartToUpdate() { return ipcRenderer.invoke('desktop:restart-update'); },
  setBorderless(on) { return ipcRenderer.invoke('desktop:borderless', !!on); },
  isBorderless() { return ipcRenderer.invoke('desktop:is-borderless'); },
  toggleFullscreen() { return ipcRenderer.invoke('desktop:fullscreen'); },
  windowControl(action) { ipcRenderer.send('desktop:window', String(action || '')); },
  booted() { ipcRenderer.send('desktop:booted'); },
});
