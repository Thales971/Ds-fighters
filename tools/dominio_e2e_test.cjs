// DOMINIO POR PERSONAGEM + CARD DE VITORIA no navegador real:
// - niveis (limites, titulo, barra); XP por luta (vitoria x derrota, combo, ultimates)
// - versus conta, treino nao; 2 humanos: os dois ganham
// - tela de resultado: linha de dominio, subir de nivel avisa
// - selecao: selo de dominio no card; conquistas: lista por lutador
// - card de vitoria: so quando voce vence; imagem 1200x675 com a pose; baixar o PNG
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
    const S = process.env.DSF_SHOTS || '';

    const nv = await p.evaluate(() => [0, 99, 100, 249, 250, 3199, 3200, 99999].map((x) => { const i = Dominio.info(x); return i.nivel + ':' + i.titulo + ':' + i.pct.toFixed(2); }));
    check('niveis: 0-99 nivel 1, 100 nivel 2, 3200 nivel 10 (Lenda, barra cheia)', nv[0] === '1:Novato:0.00' && nv[1].startsWith('1:') && nv[2] === '2:Aprendiz:0.00' && nv[4].startsWith('3:') && nv[5].startsWith('9:') && nv[6] === '10:Lenda:1.00' && nv[7] === '10:Lenda:1.00', nv.join(' '));
    const xp = await p.evaluate(() => [Dominio.ganho({ combo: 0, ults: 0 }, false), Dominio.ganho({ combo: 0, ults: 0 }, true), Dominio.ganho({ combo: 8, ults: 1 }, true), Dominio.ganho({ combo: 40, ults: 9 }, true)]);
    check('XP: 60 derrota, 120 vitoria, combo e ultimate somam com teto (170 max)', JSON.stringify(xp) === '[60,120,140,170]', JSON.stringify(xp));

    /* luta rapida: o jogo de verdade chama UI.onMatchEnd */
    const luta = async (modo, cpu, vence, combo) => p.evaluate(async ({ modo, cpu, vence, combo }) => {
      DSGame.stop(); UI.screen = 'fight';
      DSGame.start({ mode: modo, teams: [['emilio'], ['kira']], stage: 'treino-dojo', cpu, difficulty: 0, roundsToWin: 1, timer: 99 });
      for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
      if (combo) DSGame.activeOf(0).stats.maxCombo = combo;
      DSGame.teamWins = vence ? [1, 0] : [0, 1];
      DSGame.finishMatch();
      await new Promise((r) => setTimeout(r, 1300));
      const b = document.getElementById('btn-card');
      return { tela: UI.screen, xp: Object.assign({}, Profile.setting('dominio') || {}), linhas: [...document.querySelectorAll('#res-body .dom-linha')].map((e) => e.textContent), card: !!b && !b.hidden };
    }, { modo, cpu, vence, combo });
    const v1 = await luta('versus', [false, true], true, 8);
    check('versus vencido: Emilio +130 XP (120 + combo 8 = +10), CPU nao ganha', v1.xp.emilio === 130 && !v1.xp.kira, JSON.stringify(v1.xp));
    check('resultado mostra a linha de dominio com nivel e XP', v1.tela === 'results' && v1.linhas.length === 1 && /NÍVEL 2 · Aprendiz/.test(v1.linhas[0]) && /\+130 XP/.test(v1.linhas[0]) && /SUBIU DE NÍVEL/.test(v1.linhas[0]), v1.linhas.join(' | '));
    check('venceu: botao CARD DE VITORIA aparece', v1.card);
    const v2 = await luta('versus', [false, true], false, 0);
    check('derrota: +60 XP e sem card', v2.xp.emilio === 190 && !v2.card, JSON.stringify(v2.xp) + ' card=' + v2.card);
    const v3 = await luta('training', [false, true], true, 0);
    check('treino nao da XP', v3.xp.emilio === 190, JSON.stringify(v3.xp));
    const v4 = await luta('versus', [false, false], false, 0);
    check('2 humanos: os dois ganham (Emilio 60, Kira 120)', v4.xp.emilio === 250 && v4.xp.kira === 120 && v4.linhas.length === 2 && v4.card, JSON.stringify(v4.xp));

    /* card de vitoria */
    await luta('versus', [false, true], true, 5);
    await p.click('#btn-card');
    const card = await p.evaluate(() => {
      const cv = document.querySelector('#card-prev canvas');
      if (!cv) return null;
      const c = cv.getContext('2d');
      const px = c.getImageData(180, 300, 300, 330).data;
      let cores = new Set();
      for (let i = 0; i < px.length; i += 40) cores.add((px[i] >> 4) + ',' + (px[i + 1] >> 4) + ',' + (px[i + 2] >> 4));
      return { w: cv.width, h: cv.height, visivel: !document.getElementById('card-vitoria').hidden, cores: cores.size, dados: UI._cardDados };
    });
    check('card 1200x675 aparece na tela', card && card.w === 1200 && card.h === 675 && card.visivel, JSON.stringify(card && [card.w, card.h, card.visivel]));
    check('card tem a pose do lutador (muitas cores na area do sprite)', card && card.cores > 40, card && card.cores + ' cores');
    check('dados do card: nome, rival, numeros, mapa, dominio', card && card.dados.nome === 'EMILIO' && card.dados.rival && card.dados.mapa && card.dados.dominio.nivel >= 2 && card.dados.modo === 'VERSUS', JSON.stringify(card && card.dados).slice(0, 200));
    if (S) await p.locator('#card-prev canvas').screenshot({ path: path.join(S, 'card-vitoria.png') });
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('#card-salvar')]);
    const arq = await dl.path();
    const buf = fs.readFileSync(arq);
    check('COMPARTILHAR/SALVAR baixa um PNG (sem compartilhar no desktop)', dl.suggestedFilename() === 'ds-fighters-vitoria-emilio.png' && buf[0] === 0x89 && buf[1] === 0x50 && buf.length > 20000, dl.suggestedFilename() + ' ' + buf.length + ' bytes');
    await p.click('#card-fechar');
    check('FECHAR esconde o card', await p.evaluate(() => document.getElementById('card-vitoria').hidden));

    /* dominio maximo: card dourado */
    const dour = await p.evaluate(() => { const t = Profile.setting('dominio'); t.emilio = 5000; Profile.setting('dominio', t); const cv = UI.desenhaCard(Object.assign({}, UI._cardDados, { dominio: Dominio.de('emilio') })); const d = cv.getContext('2d').getImageData(6, 300, 1, 1).data; return [d[0], d[1], d[2]]; });
    check('nivel 10: moldura dourada no card', dour[0] > 230 && dour[1] > 180 && dour[2] < 100, dour.join());

    /* selecao e conquistas */
    await p.evaluate(() => { DSGame.stop(); UI.toMenu(); });
    await p.waitForFunction(() => UI.screen === 'menu', null, { timeout: 6000 });
    await p.click('#scr-menu [data-go="versus"]');
    await p.waitForFunction(() => UI.screen === 'select' || UI.screen === 'rules', null, { timeout: 6000 });
    if (await p.evaluate(() => UI.screen === 'rules')) { await p.evaluate(() => UI.show('select')); }
    const sel = await p.evaluate(() => {
      const i = FIGHTERS.findIndex((f) => f.id === 'emilio'); UI.flow.cursor[0] = i; UI.renderCard(0);
      const t = document.querySelector('#card-0 .dom-tag'); const a = t ? t.textContent + '|' + t.className : '';
      const j = FIGHTERS.findIndex((f) => f.id === 'lyra'); UI.flow.cursor[0] = j; UI.renderCard(0);
      const t2 = document.querySelector('#card-0 .dom-tag');
      return { emilio: a, lyra: t2 ? t2.textContent : '', n: document.querySelectorAll('#card-0 .dom-tag').length };
    });
    check('selecao: selo DOMÍNIO 10 dourado no Emilio, nivel 1 na Lyra, sem duplicar', /DOMÍNIO 10 · Lenda/.test(sel.emilio) && /nv10/.test(sel.emilio) && /DOMÍNIO 1 · Novato/.test(sel.lyra) && sel.n === 1, JSON.stringify(sel));
    if (S) await p.locator('#card-0').screenshot({ path: path.join(S, 'dominio-selecao.png') });
    await p.evaluate(() => UI.show('conquistas'));
    const conq = await p.evaluate(() => [...document.querySelectorAll('.dom-lista .dom-item b')].map((b) => b.textContent));
    check('conquistas: lista de dominio ordenada (Emilio, Kira)', JSON.stringify(conq) === '["EMILIO","KIRA"]', JSON.stringify(conq));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 300));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'DOMINIO E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'DOMINIO E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
