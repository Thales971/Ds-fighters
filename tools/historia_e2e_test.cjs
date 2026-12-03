// MODO HISTORIA no navegador real:
// - dados: 8 capitulos, lutadores/mapas/retratos existem, toda luta comeca no mapa certo
// - tela: so o 1o liberado; trancado avisa; cena com retrato e narrador; AVANCAR/Espaco/PULAR
// - perdeu: TENTAR DE NOVO repete; venceu: salva, CONTINUAR HISTORIA leva ao proximo
// - capitulo final: chefe (2 rounds), EPILOGO, conquista "Ultimo Deploy"
// - VOLTAR: cena -> lista -> menu; fora da historia o TROCAR LUTADOR volta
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

    /* ---- dados ---- */
    const dados = await p.evaluate(() => {
      const stages = new Set(STAGES.map((s) => s.id).concat(TORNEIO.stages));
      return HISTORIA.capitulos.map((c) => ({ id: c.id, eu: !!FIGHTERS.find((f) => f.id === c.eu), contra: !!FIGHTERS.find((f) => f.id === c.contra), mapa: stages.has(c.mapa), falas: c.antes.length + c.depois.length, quem: c.antes.concat(c.depois).filter((f) => f.quem !== 'narrador' && !FIGHTERS.find((x) => x.id === f.quem)).map((f) => f.quem), vazias: c.antes.concat(c.depois).filter((f) => !f.txt || f.txt.length < 4).length }));
    });
    check('8 capitulos com ids unicos', dados.length === 8 && new Set(dados.map((d) => d.id)).size === 8, dados.map((d) => d.id).join());
    check('todo lutador, mapa e quem fala existe', dados.every((d) => d.eu && d.contra && d.mapa && !d.quem.length && !d.vazias && d.falas >= 4), JSON.stringify(dados.filter((d) => !(d.eu && d.contra && d.mapa && !d.quem.length && !d.vazias))));
    const rostos = await p.evaluate(async () => {
      const ids = new Set(); HISTORIA.capitulos.forEach((c) => { ids.add(c.eu); ids.add(c.contra); c.antes.concat(c.depois).forEach((f) => f.quem !== 'narrador' && ids.add(f.quem)); });
      const falta = [];
      for (const id of ids) { const r = await fetch(SpriteGen.faceUrl(id)); if (!r.ok) falta.push(id); }
      return { n: ids.size, falta };
    });
    check('retratos de todos os personagens da historia', rostos.falta.length === 0, rostos.n + ' personagens; faltam ' + rostos.falta.join());
    const lutas = await p.evaluate(async () => {
      const out = [];
      for (let i = 0; i < HISTORIA.capitulos.length; i++) {
        DSGame.stop(); UI.screen = 'fight';
        const cfg = Historia.config(i);
        DSGame.start(JSON.parse(JSON.stringify(cfg)));
        for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 15));
        for (let k = 0; k < 30; k++) DSGame.tick();
        out.push({ i, ok: DSGame.roundState === 'fight', mapa: DSGame.cfg.stage === cfg.stage, eu: DSGame.activeOf(0).def.id === cfg.teams[0][0], ele: DSGame.activeOf(1).def.id === cfg.teams[1][0] });
      }
      DSGame.stop();
      return out;
    });
    check('as 8 lutas comecam no motor, no mapa e com os lutadores certos', lutas.every((l) => l.ok && l.mapa && l.eu && l.ele), JSON.stringify(lutas.filter((l) => !(l.ok && l.mapa && l.eu && l.ele))));
    const chefe = await p.evaluate(() => { const c = Historia.config(7); return [c.bossFight, c.roundsToWin, c.difficulty, c.music, Historia.config(0).bossFight, Historia.config(0).difficulty]; });
    check('capitulo 8 e luta de chefe (2 rounds, dificil); o 1o e facil', JSON.stringify(chefe) === '[true,2,3,"boss",false,1]', JSON.stringify(chefe));

    /* ---- tela de capitulos ---- */
    await p.evaluate(() => UI.toMenu());
    await p.click('#scr-menu [data-go="historia"]');
    await p.waitForFunction(() => UI.screen === 'historia', null, { timeout: 4000 });
    const lista = await p.evaluate(() => [...document.querySelectorAll('#hist-lista .hist-cap')].map((b) => (b.classList.contains('trancado') ? 'T' : 'L')).join(''));
    check('8 capitulos, so o primeiro liberado', lista === 'LTTTTTTT', lista);
    if (S) await p.screenshot({ path: path.join(S, 'historia-lista.png') });
    await p.click('#hist-lista [data-cap="3"]', { force: true });
    check('capitulo trancado nao abre', await p.evaluate(() => UI.screen === 'historia'));

    /* ---- cena ---- */
    await p.click('#hist-lista [data-cap="0"]');
    await p.waitForFunction(() => UI.screen === 'cena', null, { timeout: 4000 });
    const c1 = await p.evaluate(() => ({ nar: document.getElementById('cena-box').classList.contains('narrador'), txt: document.getElementById('cena-txt').textContent, tit: document.getElementById('cena-titulo').textContent, pos: document.getElementById('cena-pos').textContent }));
    check('cena abre com o narrador e o titulo do capitulo', c1.nar && /Nexo City/.test(c1.txt) && c1.tit === 'CAPÍTULO 1 · Faísca' && c1.pos === '1/5', JSON.stringify(c1));
    await p.click('#cena-avanca');
    const c2 = await p.evaluate(() => ({ nar: document.getElementById('cena-box').classList.contains('narrador'), quem: document.getElementById('cena-quem').textContent, bg: document.getElementById('cena-rosto').style.backgroundImage }));
    check('AVANCAR: fala do Emilio com retrato', !c2.nar && c2.quem === 'EMILIO' && /face-emilio/.test(c2.bg), JSON.stringify(c2));
    if (S) await p.screenshot({ path: path.join(S, 'historia-cena.png') });
    await p.keyboard.press('Space');
    check('Espaco avanca a fala', await p.evaluate(() => document.getElementById('cena-pos').textContent === '3/5'));
    await p.keyboard.press('Space'); await p.keyboard.press('Space'); await p.keyboard.press('Space');
    await p.waitForFunction(() => DSGame.running && DSGame.mode === 'historia', null, { timeout: 15000 });
    const l1 = await p.evaluate(() => ({ eu: DSGame.activeOf(0).def.id, ele: DSGame.activeOf(1).def.id, mapa: DSGame.cfg.stage }));
    check('fim da cena: luta do capitulo 1 (Emilio x Cracker na Rua do Centro)', l1.eu === 'emilio' && l1.ele === 'cracker' && l1.mapa === 'rua-centro-noite', JSON.stringify(l1));

    const fimLuta = async (vence) => p.evaluate(async (vence) => {
      for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
      DSGame.teamWins = vence ? [DSGame.cfg.roundsToWin, 0] : [0, DSGame.cfg.roundsToWin];
      DSGame.finishMatch();
      for (let k = 0; k < 100 && UI.screen !== 'results'; k++) await new Promise((r) => setTimeout(r, 30));
      const $ = (id) => document.getElementById(id);
      return { tela: UI.screen, tit: $('res-title').textContent, next: $('btn-next').hidden ? '' : $('btn-next').textContent, again: $('btn-again').textContent, sel: $('btn-res-select').hidden, prog: (Profile.setting('historia') || { feitos: [] }).feitos };
    }, vence);
    const perdeu = await fimLuta(false);
    check('perdeu: TENTE DE NOVO, sem continuar, sem trocar lutador', /DERROTA — TENTE DE NOVO/.test(perdeu.tit) && !perdeu.next && perdeu.again === 'TENTAR DE NOVO' && perdeu.sel && perdeu.prog.length === 0, JSON.stringify(perdeu));
    await p.click('#btn-again');
    await p.waitForFunction(() => DSGame.running && DSGame.mode === 'historia' && UI.screen === 'fight', null, { timeout: 15000 });
    check('TENTAR DE NOVO repete a mesma luta', await p.evaluate(() => DSGame.activeOf(1).def.id === 'cracker'));
    const venceu = await fimLuta(true);
    check('venceu: CAPITULO 1 CONCLUIDO, salvo, CONTINUAR HISTORIA', venceu.tit === 'CAPÍTULO 1 CONCLUÍDO!' && venceu.next === 'CONTINUAR HISTÓRIA' && JSON.stringify(venceu.prog) === '["faisca"]', JSON.stringify(venceu));
    await p.click('#btn-next');
    await p.waitForFunction(() => UI.screen === 'cena', null, { timeout: 4000 });
    const dep = await p.evaluate(() => ({ quem: document.getElementById('cena-quem').textContent, tit: document.getElementById('cena-titulo').textContent, ladder: UI.screen }));
    check('CONTINUAR: cena depois da luta (Cracker conta do Nucleo), nao a chave do torneio', dep.quem === 'CRACKER' && dep.tit === 'CAPÍTULO 1 · Faísca', JSON.stringify(dep));
    await p.click('#cena-avanca'); await p.click('#cena-avanca');
    const cap2 = await p.evaluate(() => document.getElementById('cena-titulo').textContent);
    check('depois da cena: entra o capitulo 2', cap2 === 'CAPÍTULO 2 · Rastro', cap2);
    await p.click('#cena-pula');
    await p.waitForFunction(() => DSGame.running && DSGame.mode === 'historia', null, { timeout: 15000 });
    check('PULAR CENA vai direto pra luta do capitulo 2 (Jess)', await p.evaluate(() => DSGame.activeOf(1).def.id === 'jess'));
    await p.evaluate(() => { DSGame.stop(); UI.historiaComeca(1); });
    await p.waitForFunction(() => UI.screen === 'cena', null, { timeout: 4000 });
    await p.click('#scr-cena [data-back]');
    const voltou = await p.evaluate(() => ({ tela: UI.screen, lista: [...document.querySelectorAll('#hist-lista .hist-cap')].map((b) => (b.classList.contains('feito') ? 'F' : b.classList.contains('trancado') ? 'T' : 'L')).join(''), tot: document.getElementById('hist-total').textContent }));
    check('VOLTAR na cena: lista com o 1 feito e o 2 liberado', voltou.tela === 'historia' && voltou.lista === 'FLTTTTTT' && voltou.tot === '1 de 8 capítulos', JSON.stringify(voltou));

    /* ---- final ---- */
    await p.evaluate(() => { Profile.setting('historia', { feitos: HISTORIA.capitulos.slice(0, 7).map((c) => c.id) }); UI.historiaComeca(7); UI.historiaFim(); });
    await p.waitForFunction(() => DSGame.running && DSGame.mode === 'historia', null, { timeout: 15000 });
    check('capitulo 8: chefe na Fortaleza', await p.evaluate(() => DSGame.activeOf(1).def.id === 'kernor' && DSGame.cfg.stage === 'torneio-fortaleza-do-dev' && DSGame.cfg.bossFight === true));
    const fim = await fimLuta(true);
    check('venceu o chefe: EPILOGO', fim.next === 'EPÍLOGO' && fim.tit === 'CAPÍTULO 8 CONCLUÍDO!', JSON.stringify(fim));
    await p.click('#btn-next');
    await p.waitForFunction(() => UI.screen === 'cena', null, { timeout: 4000 });
    const epi = await p.evaluate(() => document.getElementById('cena-titulo').textContent);
    check('epilogo com titulo proprio', epi === 'EPÍLOGO', epi);
    const toasts = await p.evaluate(() => { const t = []; const o = UI.toast; UI.toast = (...a) => { t.push(a[0]); return o.apply(UI, a); }; for (let k = 0; k < 5; k++) UI.historiaAvanca(); UI.toast = o; return { t, tela: UI.screen, conq: Profile.hasAchievement('historia-fim'), lista: [...document.querySelectorAll('#hist-lista .hist-cap.feito')].length }; });
    check('fim: volta pra lista com os 8 feitos, conquista Ultimo Deploy e aviso', toasts.tela === 'historia' && toasts.conq && toasts.lista === 8 && toasts.t.some((x) => /Último Deploy/.test(x)), JSON.stringify(toasts));
    if (S) await p.screenshot({ path: path.join(S, 'historia-fim.png') });
    await p.click('#scr-historia [data-back]');
    check('VOLTAR na lista leva ao menu', await p.evaluate(() => UI.screen === 'menu'));

    /* fora da historia o botao TROCAR LUTADOR volta */
    const vs = await p.evaluate(async () => {
      UI.flow = { mode: 'versus' }; UI.screen = 'fight';
      DSGame.start({ mode: 'versus', teams: [['emilio'], ['kira']], stage: 'treino-dojo', cpu: [false, true], difficulty: 0, roundsToWin: 1, timer: 99 });
      for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
      DSGame.teamWins = [1, 0]; DSGame.finishMatch();
      return { sel: document.getElementById('btn-res-select').hidden, next: document.getElementById('btn-next').hidden };
    });
    check('versus depois da historia: TROCAR LUTADOR visivel, sem PROXIMO', vs.sel === false && vs.next === true, JSON.stringify(vs));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 300));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'HISTORIA E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'HISTORIA E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
