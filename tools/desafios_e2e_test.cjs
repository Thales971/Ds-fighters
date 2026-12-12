// DESAFIOS no navegador real:
// - desafios do dia: 3, sempre os mesmos pra mesma data, mudam entre dias, lutador sorteado nao e secreto
// - tela DESAFIOS no menu: os 3 + os 6 premios trancados
// - acessorio-premio trancado: nao liga nem forcando o perfil; tela de acessorios mostra cadeado
// - completar os 3 libera UM premio (uma vez por dia), salvo no perfil
// - lutas: versus conta (soco/chute, vitoria), treino nao conta
// - treino: painel do desafio de combo; um robo apertando a sequencia do lutador fecha o desafio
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

    /* ---- desafios do dia ---- */
    const dia = await p.evaluate(() => {
      const a = Desafios.doDia('2026-12-02'), b = Desafios.doDia('2026-12-02');
      const semana = ['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'].map((d) => Desafios.doDia(d).map((x) => x.id + x.lutador).join());
      const fora = [].concat(Profile.SECRET_IDS, Profile.LOGIN_IDS);
      const lutadores = Array.from({ length: 60 }, (_, k) => Desafios.doDia('2027-01-' + (k + 1)).map((x) => x.lutador)[0]);
      return { a, igual: JSON.stringify(a) === JSON.stringify(b), distintos: new Set(a.map((x) => x.id)).size, mudam: new Set(semana.concat(a.map((x) => x.id + x.lutador).join())).size, secreto: lutadores.filter((l) => fora.includes(l)), todosTipos: Object.keys(Desafios.TIPOS).length, hoje: Desafios.hoje() };
    });
    check('3 desafios distintos por dia, mesma data = mesmos desafios', dia.igual && dia.distintos === 3 && dia.a.length === 3, JSON.stringify(dia.a));
    check('desafios mudam de um dia pro outro', dia.mudam >= 5, dia.mudam + ' combinacoes em 6 dias');
    check('lutador sorteado nunca e secreto nem de login', dia.secreto.length === 0, dia.secreto.join());
    check('7 tipos de desafio', dia.todosTipos === 7);

    /* ---- tela DESAFIOS ---- */
    await p.click('#scr-menu [data-go="desafios"]');
    await p.waitForFunction(() => UI.screen === 'desafios', null, { timeout: 4000 });
    const tela = await p.evaluate(() => ({ linhas: document.querySelectorAll('#desafios-dia .des-row').length, feitos: document.querySelectorAll('#desafios-dia .des-row.ok').length, premios: [...document.querySelectorAll('#desafios-premios .des-acc')].map((e) => e.textContent), combo: document.getElementById('desafios-combo').textContent }));
    check('tela DESAFIOS: 3 desafios, nenhum feito', tela.linhas === 3 && tela.feitos === 0, JSON.stringify(tela));
    check('tela DESAFIOS: 6 premios, todos trancados', tela.premios.length === 6 && tela.premios.every((t) => t.startsWith('🔒')), tela.premios.join(' | '));
    check('tela DESAFIOS: contador de combos do treino (0 de 62)', /0 de 62/.test(tela.combo), tela.combo);

    /* ---- premio trancado ---- */
    const tranc = await p.evaluate(() => { Profile.setting('acc', { 'bone-dourado': true, 'gorro-natal': true }); return { premio: accOn('bone-dourado'), normal: accOn('gorro-natal') }; });
    check('acessorio-premio nao liga sem ganhar (mesmo forcando o perfil); o normal liga', tranc.premio === false && tranc.normal === true, JSON.stringify(tranc));
    await p.evaluate(() => UI.show('acc'));
    const accTela = await p.evaluate(() => [...document.querySelectorAll('#acc-list .acc-toggle')].filter((b) => b.disabled).map((b) => b.dataset.acc));
    check('tela ACESSORIOS: os 6 premios com cadeado e botao travado', accTela.length === 6 && accTela.includes('bone-dourado'), accTela.join());

    /* ---- lutas contam: versus sim, treino nao ---- */
    const luta = async (modo, socar) => p.evaluate(async ({ modo, socar }) => {
      DSGame.stop(); UI.screen = 'fight';
      DSGame.start({ mode: modo, teams: [['icaro'], ['kira']], stage: 'treino-dojo', cpu: [false, true], difficulty: 0, roundsToWin: 1, timer: 99 });
      for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
      const visto = [];
      const orig = Desafios.confere;
      Desafios.confere = (m) => { visto.push(m); return { novos: [], premio: null }; };
      /* aperta soco pelo Input (o caminho do teclado), nao trocando o inputFor */
      const or = Input.read;
      if (socar) { let k = 0; Input.read = function (slot) { const r = or.apply(this, arguments); return slot === 0 && k++ < 3 ? Object.assign({}, r, { punch: true }) : r; }; }
      for (let k = 0; k < 20; k++) DSGame.tick();
      Input.read = or;
      DSGame.teamWins = [1, 0];
      DSGame.finishMatch();
      Desafios.confere = orig;
      return visto;
    }, { modo, socar });
    const vs = await luta('versus', true);
    check('versus: fim da luta confere os desafios (venceu, lutador, usou soco)', vs.length === 1 && vs[0].venceu === true && vs[0].lutador === 'icaro' && vs[0].usouBasico === true, JSON.stringify(vs));
    const vs2 = await luta('versus', false);
    check('versus sem soco/chute: usouBasico falso (vale o "so poderes")', vs2.length === 1 && vs2[0].usouBasico === false, JSON.stringify(vs2));
    const tr = await luta('training', true);
    check('treino nao conta pros desafios do dia', tr.length === 0, JSON.stringify(tr));

    /* ---- completar os 3 libera um premio, uma vez ---- */
    const ganho = await p.evaluate(() => {
      DSGame.stop();
      const toasts = []; const ot = UI.toast; UI.toast = (t) => toasts.push(t);
      const lut = Desafios.doDia(Desafios.hoje())[0].lutador;
      const tudo = { venceu: true, lutador: lut, usouBasico: false, maxCombo: 9, ults: 3, roundPerfeito: true, segundos: 30, comboTreino: true };
      const r1 = Desafios.confere(tudo);
      const r2 = Desafios.confere(tudo);
      UI.toast = ot;
      return { n1: r1.novos.length, premio: r1.premio && r1.premio.id, n2: r2.novos.length, premio2: r2.premio, ganhos: Profile.setting('accGanhos'), on: (Profile.setting('acc', { 'bone-dourado': true }), accOn('bone-dourado')), lista: Desafios.lista().filter((d) => d.feito).length };
    });
    await sleep(6000);
    check('luta que cumpre tudo fecha os 3 e da o Bone Dourado', ganho.n1 === 3 && ganho.premio === 'bone-dourado' && ganho.lista === 3, JSON.stringify(ganho));
    check('no mesmo dia nao ganha de novo', ganho.n2 === 0 && !ganho.premio2 && JSON.stringify(ganho.ganhos) === '["bone-dourado"]', JSON.stringify(ganho.ganhos));
    check('premio ganho liga normalmente', ganho.on === true);
    const amanha = await p.evaluate(() => {
      const s = Profile.setting('desafios'); s.dia = '2000-01-01'; Profile.setting('desafios', s);
      const lut = Desafios.doDia(Desafios.hoje())[0].lutador; /* o desafio de lutador muda com a data */
      const r = Desafios.confere({ venceu: true, lutador: lut, maxCombo: 99, ults: 9, roundPerfeito: true, segundos: 10, comboTreino: true, usouBasico: false });
      return { feitos: Profile.setting('desafios').feitos.length, dia: Profile.setting('desafios').dia, premio: r.premio && r.premio.id };
    });
    check('dia novo: zera e o proximo premio e a Coroa de Cristal', amanha.premio === 'coroa-cristal' && amanha.dia === dia.hoje, JSON.stringify(amanha));

    /* ---- treino: desafio de combo ---- */
    await p.reload();
    await p.waitForFunction(() => typeof UI !== 'undefined' && UI.screen === 'title', null, { timeout: 30000 });
    await p.evaluate(() => { DSGame.applyPerf = () => {}; UI._nudgeShown = 99; UI.pressStart(); });
    const pegouPremios = await p.evaluate(() => Profile.setting('accGanhos'));
    check('premios sobrevivem ao recarregar', JSON.stringify(pegouPremios) === '["bone-dourado","coroa-cristal"]', JSON.stringify(pegouPremios));
    for (const id of ['icaro', 'kira', 'lzinn']) {
      const r = await p.evaluate(async (id) => {
        DSGame.stop(); UI.screen = 'fight';
        DSGame.start({ mode: 'training', teams: [[id], ['boneco-treino']], stage: 'treino-dojo', cpu: [false, true], dummy: 'stand', difficulty: 0, roundsToWin: 99, timer: 99 });
        document.getElementById('hud').classList.remove('hidden');
        for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
        DSGame.tick();
        const el = document.getElementById('desafio-combo');
        const painel = { visivel: !!el && !el.hidden, passos: el ? el.querySelectorAll('.dc-p').length : 0, txt: el ? el.textContent : '' };
        const g = DSGame, me = g.activeOf(0), alvo = g.activeOf(1), seq = Desafios.comboDe(id);
        /* o laco abaixo e sincrono: o requestAnimationFrame do jogo nao entra no meio */
        me.x = alvo.x - 70; me.dir = 1;
        let aperta = true, ult = g.time, vez = -1;
        const oi = g.inputFor;
        g.inputFor = function (ti) {
          if (ti !== 0) return oi.apply(this, arguments);
          const c = g._comboDes; if (!c || c.feito || !aperta) return EMPTY_INPUT;
          if (vez !== c.passo) { vez = c.passo; ult = g.time; }
          aperta = false;
          const s = seq[c.passo]; const inp = {}; if (s.t === 'p') inp['a' + s.i] = true; else inp[s.t] = true; return inp;
        };
        const oc = g.comboPasso; g.comboPasso = function () { const r = oc.apply(this, arguments); aperta = true; return r; };
        for (let t = 0; t < 1500 && !(g._comboDes && g._comboDes.feito); t++) {
          g.tick();
          if (!aperta && g.time - ult > 70) { aperta = true; ult = g.time; }
          me.cd = me.cd.map(() => 0); alvo.hp = alvo.maxHp;
        }
        g.inputFor = oi; g.comboPasso = oc;
        DSGame.tick();
        const tit = document.querySelector('#desafio-combo .dc-tit');
        return { dbg: JSON.stringify(g._comboDes && { passo: g._comboDes.passo }) + ' t=' + g.time + ' st=' + me.state + ' rs=' + g.roundState, painel, seq: seq.length, feito: !!(g._comboDes && g._comboDes.feito), salvo: !!Desafios.combosFeitos()[id], marca: tit ? tit.textContent : '' };
      }, id);
      check('treino ' + id + ': painel com ' + r.seq + ' passos e teclas', r.painel.visivel && r.painel.passos === r.seq && /DESAFIO DE COMBO/.test(r.painel.txt), r.painel.txt.slice(0, 90));
      check('treino ' + id + ': robo fecha o desafio, salvo e marcado ✓', r.feito && r.salvo && /✓/.test(r.marca), r.dbg);
    }
    const fora = await p.evaluate(async () => {
      DSGame.stop(); UI.screen = 'fight';
      DSGame.start({ mode: 'versus', teams: [['icaro'], ['kira']], stage: 'treino-dojo', cpu: [false, true], difficulty: 0, roundsToWin: 1, timer: 99 });
      for (let k = 0; k < 300 && DSGame.roundState !== 'fight'; k++) await new Promise((r) => setTimeout(r, 20));
      DSGame.tick();
      const el = document.getElementById('desafio-combo');
      return !el || el.hidden;
    });
    check('fora do treino o painel de combo some', fora);
    await p.evaluate(() => { DSGame.stop(); UI.show('desafios'); });
    const cont = await p.evaluate(() => document.getElementById('desafios-combo').textContent);
    check('tela DESAFIOS conta os combos feitos (3 de 62)', /3 de 62/.test(cont), cont);
    await p.click('#scr-desafios [data-back]');
    await p.waitForFunction(() => UI.screen === 'menu', null, { timeout: 4000 }).catch(() => {});
    check('VOLTAR da tela DESAFIOS leva ao menu', await p.evaluate(() => UI.screen === 'menu'), await p.evaluate(() => UI.screen));
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 300));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'DESAFIOS E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'DESAFIOS E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
