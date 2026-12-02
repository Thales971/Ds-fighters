// VOZES + EFEITOS v2 no navegador real:
//  - selecao: o narrador diz o nome do lutador (arquivo names/<id>.mp3, nao a voz do navegador)
//  - luta: as falas do lutador sao pre-carregadas e tocam pelo WebAudio (entrada, especial, vitoria)
//  - golpe no ar = assobio; acerto = impacto com variacao; golpe forte = gemido no timbre do lutador
//  - veneno borbulha; luta contra a sombra: zumbido + sussurros, a sombra fala com a voz
//    do proprio lutador (versao maligna) e o narrador fica mais grave
//  - nenhum erro de pagina e nenhum 404 de audio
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
  const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errs = [];
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    await p.waitForFunction(() => typeof UI !== 'undefined' && UI.screen === 'title', null, { timeout: 30000 });
    await p.evaluate(() => { DSGame.applyPerf = () => {}; UI._nudgeShown = 99; UI.pressStart(); });
    await p.waitForFunction(() => UI.screen === 'menu', null, { timeout: 8000 });
    /* espia o que o audio toca */
    await p.evaluate(() => {
      window.__toca = []; window.__falas = []; window.__tts = 0;
      const op = AudioSys.play.bind(AudioSys);
      AudioSys.play = (name, o) => { window.__toca.push([name, o && o.rate]); return op(name, o); };
      const ov = AudioSys.playVoiceFile.bind(AudioSys);
      AudioSys.playVoiceFile = (u) => { window.__falas.push(u); return ov(u); };
      if (window.speechSynthesis) { const os = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (x) => { window.__tts++; return os(x); }; }
    });
    await p.waitForFunction(() => SFX_FILES.every((k) => AudioSys.buffers[k]), null, { timeout: 40000 }).catch(() => {});
    const carregados = await p.evaluate(() => ['punch_2', 'kick_3', 'swing', 'dog_bark', 'cat_meow', 'bird_chirp', 'toxic', 'lava', 'hurt_f1', 'shadow_drone'].filter((k) => !AudioSys.buffers[k]));
    check('sons novos decodificados no navegador', carregados.length === 0, carregados.join(' ') || 'ok');

    /* selecao: nome pelo narrador */
    await p.evaluate(() => UI.menuGo('versus'));
    await p.waitForFunction(() => UI.screen === 'select', null, { timeout: 5000 });
    await p.evaluate(() => { UI.flow.cursor[0] = FIGHTERS.findIndex((d) => d.id === 'lzinn'); UI.selConfirm(0); });
    await sleep(400);
    const nome = await p.evaluate(() => ({ falas: window.__falas.slice(), tts: window.__tts }));
    check('na selecao o narrador diz o nome (arquivo), sem voz do navegador', nome.falas.some((u) => /names\/lzinn\.mp3$/.test(u)) && nome.tts === 0, JSON.stringify(nome));

    /* luta direta: Larper (veneno) x Kira */
    await p.evaluate(() => { UI.screen = 'fight'; DSGame.start({ mode: 'versus', teams: [['larper'], ['kira']], stage: 'treino-dojo', cpu: [true, true], difficulty: 1, roundsToWin: 1, timer: 99 }); });
    await p.waitForFunction(() => DSGame.running && DSGame.roundState === 'fight', null, { timeout: 15000 });
    await sleep(600);
    const pre = await p.evaluate(() => Object.keys(AudioSys._voiceBufs || {}).filter((u) => /fighters\/(larper|kira)-/.test(u)).length);
    check('falas dos dois lutadores pre-carregadas (9 tipos x 2 = 18 arquivos)', pre === 18, pre + ' arquivos');
    const intro = await p.evaluate(() => window.__falas.filter((u) => /fighters\/(larper|kira)-intro|rivalries\//.test(u)));
    check('entrada falada com o arquivo do lutador', intro.length >= 1, intro.join(', '));
    const golpes = await p.evaluate(() => {
      const g = DSGame, a = g.activeOf(0), v = g.activeOf(1);
      window.__toca = [];
      AudioSys.whiff('punch'); AudioSys.whiff('kick');
      window.__var = [];
      const ovar = AudioSys.variant.bind(AudioSys);
      AudioSys.variant = (nm) => { const r = ovar(nm); window.__var.push(r); return r; };
      for (let k = 0; k < 6; k++) AudioSys.impact('punch', false, false);
      AudioSys.variant = ovar;
      v.status = {}; v._gruntAt = 0; v.hp = 400; v.takeHit(30, { attacker: a, height: 'unblockable', kx: 2, dirSign: 1, stun: 10, heavy: true, noScale: true });
      v.addStatus('poison', 200, a);
      return { toca: window.__toca.map((x) => x[0]), vars: window.__var.slice() };
    });
    check('golpe no ar assobia (swing), nao soa como acerto', golpes.toca.slice(0, 2).every((x) => x === 'swing'), golpes.toca.slice(0, 2).join(','));
    const socos = new Set(golpes.vars.filter((x) => /^punch/.test(x)));
    check('socos seguidos variam entre versoes', socos.size >= 2, [...socos].join(','));
    check('golpe forte: impacto pesado + gemido feminino (Kira)', golpes.toca.some((x) => /^heavy/.test(x)) && golpes.toca.some((x) => /^hurt_f\d$/.test(x)), golpes.toca.join(','));
    check('veneno novo borbulha (toxic)', golpes.toca.includes('toxic'), golpes.toca.join(','));
    const esp = await p.evaluate(() => { const g = DSGame, a = g.activeOf(0); AudioSys.stopLine(); window.__falas = []; a._calloutAt = 0; g.voicedSpecial(a, 'BOLA TÓXICA!'); g.voicedSpecial(a, 'BOLA TÓXICA!'); return window.__falas.slice(); });
    check('grito do especial com voz, e nao repete em seguida', esp.length === 1 && /larper-special\.mp3$/.test(esp[0]), esp.join(', '));
    await p.evaluate(() => { DSGame.stop(); UI.toMenu(); });

    /* luta contra a sombra */
    await p.evaluate(() => { Profile.grantAchievement('eu-mesmo'); UI.toMenu(); UI.menuGo('shadow'); });
    await p.waitForFunction(() => UI.screen === 'select', null, { timeout: 5000 });
    await p.evaluate(() => { window.__falas = []; UI.flow.cursor[0] = FIGHTERS.findIndex((d) => d.id === 'emilio'); UI.selConfirm(0); });
    await p.waitForFunction(() => DSGame.running && DSGame.shadow && DSGame.roundState === 'fight', null, { timeout: 20000 });
    await sleep(800);
    const sombra = await p.evaluate(() => ({ loops: Object.keys(AudioSys.loops), dark: AudioSys.voiceDark, falas: window.__falas.filter((u) => /shadow\//.test(u)) }));
    check('sombra: zumbido e sussurros tocando', sombra.loops.includes('shadow_drone') && sombra.loops.includes('shadow_whisper'), sombra.loops.join(','));
    check('sombra: narrador mais grave', sombra.dark === true);
    const fala = await p.evaluate(() => { window.__falas = []; const g = DSGame; g.say(g.activeOf(1), 'x', null); return window.__falas.slice(); });
    check('a sombra fala com a voz do lutador (versao maligna)', fala.length === 1 && /shadow\/emilio-\d\.mp3$/.test(fala[0]), fala.join(', '));
    await p.evaluate(() => { DSGame.stop(); UI.toMenu(); });
    const claro = await p.evaluate(() => AudioSys.voiceDark);
    check('fora da sombra o narrador volta ao normal', claro === false);
    await sleep(800);
    check('nenhum audio pedido deu 404', faltando.length === 0, faltando.slice(0, 5).join(', ') || pedidos.length + ' pedidos');
    check('nenhum erro de pagina', errs.length === 0, errs.slice(0, 3).join(' | '));
  } catch (e) {
    check('execucao sem excecao', false, String(e).slice(0, 200));
  } finally {
    await b.close();
    server.close();
  }
  console.log(fails ? 'VOZES E2E: ' + fails + ' FALHAS (' + n + ' checks)' : 'VOZES E2E: TUDO OK (' + n + ' checks)');
  process.exit(fails ? 1 : 0);
})();
