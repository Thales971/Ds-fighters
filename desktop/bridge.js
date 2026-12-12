/* Ponte da página com o .exe. No site, só decide o botão Baixar para PC.
   Dentro do app, esconde esse botão, avisa da versão nova e cuida da janela. */
(function () {
  const BUSY = { fight: true, pause: true, vs: true };
  function inLiveMatch() {
    const name = screenName();
    if (BUSY[name]) return true;
    if (typeof UI === 'undefined') return false;
    const stack = (UI.stack || []).concat([UI.screen || name]);
    return stack.some((s) => BUSY[s]);
  }

  function syncPcButton() {
    const btn = document.getElementById('btn-pc-download');
    if (!btn) return;
    const inApp = document.documentElement.classList.contains('desktop-app') || !!(window.dsDesktop && window.dsDesktop.isApp);
    const mobile = document.body.classList.contains('mobile');
    btn.hidden = inApp || mobile;
  }

  syncPcButton();
  if (document.body) {
    new MutationObserver(syncPcButton).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('resize', syncPcButton);

  const desk = window.dsDesktop;
  if (!desk || !desk.isApp) return;

  document.documentElement.classList.add('desktop-app');
  syncPcButton();

  function watchBoot() {
    const loader = document.getElementById('loader');
    let sent = false;
    const send = () => { if (sent) return; sent = true; desk.booted(); };
    if (!loader) return send();
    const watch = new MutationObserver(() => {
      if (!document.getElementById('loader') || loader.classList.contains('done')) send();
    });
    watch.observe(loader, { attributes: true, attributeFilter: ['class'] });
    setTimeout(send, 20000);
  }
  watchBoot();

  const chrome = document.createElement('div');
  chrome.id = 'win-chrome';
  chrome.hidden = true;
  chrome.innerHTML = '<button type="button" data-win="min" aria-label="Minimizar">_</button><button type="button" data-win="max" aria-label="Maximizar">□</button><button type="button" data-win="close" aria-label="Fechar">×</button>';
  chrome.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-win]');
    if (btn) desk.windowControl(btn.getAttribute('data-win'));
  });
  document.body.appendChild(chrome);

  function syncBorderless(on) {
    document.documentElement.classList.toggle('borderless', !!on);
    chrome.hidden = !on;
    const box = document.getElementById('chk-borderless');
    if (box) box.checked = !!on;
  }
  if (typeof desk.isBorderless === 'function') {
    desk.isBorderless().then(syncBorderless).catch(() => {});
  }
  const border = document.getElementById('chk-borderless');
  if (border) {
    border.addEventListener('change', () => {
      if (typeof desk.setBorderless !== 'function') return;
      desk.setBorderless(border.checked).then(() => {
        if (typeof UI !== 'undefined' && UI.toast) UI.toast('A janela sem borda vale na próxima vez que abrir o jogo');
      }).catch(() => {});
    });
  }

  let pending = null;
  let dismissed = false;
  let overlay = null;

  function screenName() {
    return document.body.dataset.screen || '';
  }

  function hideOffer() {
    if (overlay) overlay.hidden = true;
  }

  function showOffer() {
    if (!pending || dismissed) return;
    if (inLiveMatch()) { hideOffer(); return; }
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'pc-update';
      overlay.innerHTML = '<div class="pc-card" role="dialog" aria-labelledby="pc-update-title"><p class="pc-ver" id="pc-update-ver"></p><h2 id="pc-update-title">Nova versão pronta, reiniciar agora?</h2><p>Ela já foi baixada neste PC. A luta em andamento não é cortada.</p><div class="row"><button type="button" class="btn" id="pc-update-now">REINICIAR AGORA</button><button type="button" class="btn" id="pc-update-later">DEPOIS</button></div></div>';
      const host = document.getElementById('app') || document.body;
      host.appendChild(overlay);
      overlay.querySelector('#pc-update-now').addEventListener('click', () => {
        if (inLiveMatch()) return;
        desk.restartToUpdate();
      });
      overlay.querySelector('#pc-update-later').addEventListener('click', () => {
        dismissed = true;
        hideOffer();
      });
      overlay.addEventListener('keydown', (event) => event.stopPropagation());
    }
    const ver = overlay.querySelector('#pc-update-ver');
    if (ver) ver.textContent = pending.version ? ('VERSÃO ' + pending.version) : '';
    overlay.hidden = false;
  }

  function consider() {
    if (!pending || dismissed) return;
    if (inLiveMatch()) hideOffer();
    else showOffer();
  }
  function pullPending() {
    if (dismissed || typeof desk.pendingUpdate !== 'function') return;
    desk.pendingUpdate().then((info) => {
      if (!info || dismissed) return;
      pending = info;
      consider();
    }).catch(() => {});
  }

  new MutationObserver(() => { pullPending(); consider(); }).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
  pullPending();
  desk.onUpdateReady((info) => {
    pending = info || {};
    dismissed = false;
    consider();
  });
})();
