/* F11 entra e sai da tela cheia. Extraído para o teste poder apertar duas vezes. */
function toggleFullscreen(win, input) {
  if (!input || input.type !== 'keyDown' || input.key !== 'F11') return false;
  if (!win || typeof win.setFullScreen !== 'function' || typeof win.isFullScreen !== 'function') return false;
  win.setFullScreen(!win.isFullScreen());
  return true;
}

module.exports = { toggleFullscreen };
