// CONTROLES E ACESSIBILIDADE no navegador real:
// - Opcoes > Controles: remapear tecla do J1 clicando e apertando, conflito avisado,
//   botao do mouse, Esc cancela, salvo no perfil (sobrevive ao recarregar), restaurar padrao
// - a tecla nova funciona na luta
// - treino: historico de comandos e dados do golpe aparecem; versus: comandos so se ligar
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
  const b = await pw.chromium.launch();
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    const abre = async () => {
      await p.goto(url);
      await p.waitForFunction(() => typeof UI !== 'undefined' && UI.screen === 'title', null, { timeout: 30000 });
      await p.evaluate(() => { DSGame.applyPerf = () => {}; UI._nudgeShown = 99; UI.pressStart(); });
      await p.waitForFunction(() => UI.screen === 'menu', null, { timeout: 8000 });
    };
    await abre();
    await p.evaluate(() => UI.show('options'));
    await p.click('#btn-controles');
    await p.waitForFunction(() => UI.screen === 'controles', null, { timeout: 4000 });
    const linhas = await p.evaluate(() => document.querySelectorAll('#ctrl-lista .ctrl-row:not(.ctrl-cab)').length);
    /* 7 básicas (direções, soco, chute, troca) + 10 slots de poder */
    check('tela de controles com as 17 acoes (J1 e J2)', linhas === 17, linhas + ' linhas');
    /* soco do J1 -> F */
    await p.click('.ctrl-tecla[data-p="p1"][data-acao="punch"]');
    await p.keyboard.press('KeyF');
    const soco = await p.evaluate(() => ({ map: Input.p1.punch, txt: document.querySelector('.ctrl-tecla[data-p="p1"][data-acao="punch"]').textContent, salvo: Profile.setting('teclas') }));
    check('clicar em Soco (J1) e apertar F: soco vira F, na tela e salvo', JSON.stringify(soco.map) === '["KeyF"]' && soco.txt === 'F' && soco.salvo && JSON.stringify(soco.salvo.p1.punch) === '["KeyF"]', JSON.stringify(soco));
    /* conflito: chute do J1 -> F tira o F do soco e avisa */
    await p.click('.ctrl-tecla[data-p="p1"][data-acao="kick"]');
    await p.keyboard.press('KeyF');
    const conf = await p.evaluate(() => ({ soco: Input.p1.punch, chute: Input.p1.kick, aviso: document.getElementById('ctrl-aviso').textContent }));
    check('tecla repetida: sai da acao antiga e avisa', JSON.stringify(conf.chute) === '["KeyF"]' && conf.soco.length === 0 && /Saiu de Soco/.test(conf.aviso), JSON.stringify(conf));
    /* mouse: soco do J1 -> botao esquerdo */
    await p.click('.ctrl-tecla[data-p="p1"][data-acao="punch"]');
    await p.mouse.click(640, 80);
    check('botao do mouse vale (soco J1 = mouse esquerdo)', JSON.stringify(await p.evaluate(() => Input.p1.punch)) === '["MouseLeft"]');
    /* Esc cancela */
    await p.click('.ctrl-tecla[data-p="p2"][data-acao="punch"]');
    await p.keyboard.press('Escape');
    check('Esc cancela sem mudar nada', JSON.stringify(await p.evaluate(() => Input.p2.punch)) === '["KeyJ"]');
    /* poder 1 do J1 -> Q e sobrevive ao recarregar */
    await p.click('.ctrl-tecla[data-p="p1"][data-acao="a0"]');
    await p.keyboard.press('KeyQ');
    await abre();
    const depois = await p.evaluate(() => ({ a0: Input.p1.a0, kick: Input.p1.kick }));
    check('recarregou a pagina: as teclas novas continuam', JSON.stringify(depois.a0) === '["KeyQ"]' && JSON.stringify(depois.kick) === '["KeyF"]', JSON.stringify(depois));
    /* a tecla nova funciona na luta (treino) */
    await p.evaluate(() => { UI.screen = 'fight'; DSGame.start({ mode: 'training', teams: [['icaro'], ['boneco-treino']], stage: 'treino-dojo', cpu: [false, false], difficulty: 0, roundsToWin: 1, timer: 99 }); document.getElementById('hud').classList.remove('hidden'); });
    await p.waitForFunction(() => DSGame.roundState === 'fight', null, { timeout: 20000 });
    await p.keyboard.down('KeyD'); await sleep(150); await p.keyboard.up('KeyD');
    await p.keyboard.press('KeyF'); await sleep(200);
    const lido = await p.evaluate(() => (DSGame._cmds || []).map((c) => c.dir + c.bt).join(' '));
    check('na luta: andar (D) e chute na tecla nova (F) aparecem no historico', /r/.test(lido) && /C/.test(lido), lido);
    const hist = await p.evaluate(() => { const el = document.getElementById('cmd-hist'); return { vis: el && !el.hidden, linhas: el ? el.querySelectorAll('.cmd').length : 0 }; });
    check('treino: historico de comandos visivel na tela', hist.vis && hist.linhas >= 2, JSON.stringify(hist));
    /* dados do golpe: soco no boneco (encosta e soca) */
    const fd = await p.evaluate(async () => {
      const g = DSGame, me = g.activeOf(0), alvo = g.activeOf(1); me.x = alvo.x - 60; me.dir = 1;
      for (let k = 0; k < 40 && !g._golpe; k++) { Input.keys.add('MouseLeft'); Input.pressed.add('MouseLeft'); await new Promise((r) => setTimeout(r, 50)); Input.keys.delete('MouseLeft'); await new Promise((r) => setTimeout(r, 120)); me.x = alvo.x - 60; }
      const el = document.getElementById('frame-data');
      return { g: g._golpe, vis: el && !el.hidden, txt: el ? el.textContent : '' };
    });
    check('treino: soco no boneco mostra dano, inicio, recuperacao e vantagem', fd.vis && fd.g && fd.g.dano > 0 && fd.g.ini > 0 && /Vantagem/.test(fd.txt), JSON.stringify(fd));
    check('vantagem do soco que acerta fica numa faixa real (-3 a +8 quadros)', fd.g && fd.g.vant >= -3 && fd.g.vant <= 8, fd.g && String(fd.g.vant));
    /* versus: comandos escondidos por padrao; ligando "sempre" aparecem */
    const vs = await p.evaluate(async () => {
      DSGame.stop(); UI.screen = 'fight';
      DSGame.start({ mode: 'versus', teams: [['icaro'], ['kira']], stage: 'treino-dojo', cpu: [false, true], difficulty: 0, roundsToWin: 1, timer: 99 });
      document.getElementById('hud').classList.remove('hidden');
      for (let k = 0; k < 200 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 30));
      await new Promise((r) => setTimeout(r, 200));
      const antes = !document.getElementById('cmd-hist').hidden;
      Profile.setting('inputDisplay', 'sempre');
      await new Promise((r) => setTimeout(r, 200));
      const depois = !document.getElementById('cmd-hist').hidden;
      Profile.setting('inputDisplay', 'treino');
      return { antes, depois, dados: !document.getElementById('frame-data') || document.getElementById('frame-data').hidden };
    });
    check('versus: historico escondido por padrao e aparece com "em toda luta local"', !vs.antes && vs.depois, JSON.stringify(vs));
    check('versus: dados do golpe so no treino', vs.dados);
    /* restaurar padrao */
    await p.evaluate(() => { DSGame.stop(); UI.show('controles'); });
    await p.click('#ctrl-padrao');
    const pad = await p.evaluate(() => ({ punch: Input.p1.punch, kick: Input.p1.kick, a0: Input.p1.a0, salvo: Profile.setting('teclas') }));
    check('restaurar padrao: tudo volta e o salvo some', JSON.stringify(pad.punch) === '["MouseLeft"]' && JSON.stringify(pad.kick) === '["MouseRight"]' && JSON.stringify(pad.a0) === '["Digit1"]' && !pad.salvo, JSON.stringify(pad));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 200));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'CONTROLES E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'CONTROLES E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
