/* Capítulo 1 dentro da luta (story/luta.js): o cfg de cada luta, o relatório
   e as 61 lutas jogadas de ponta a ponta pelo bot (tools/hora_qa_sim.cjs). */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; if (!c) { fails++; console.log('FALHA ' + name + (x ? ' — ' + x : '')); } else console.log('OK    ' + name + (x ? ' — ' + x : '')); };

/* o simulador exporta a api quando é carregado com --runs 0 */
const src = fs.readFileSync(path.join(__dirname, 'hora_qa_sim.cjs'), 'utf8').replace('const t0 = Date.now();', 'module.exports = { api, canvas, uma }; return;');
const mod = { exports: {} };
const argv = process.argv.slice();
process.argv.push('--runs', '0');
new Function('require', 'module', 'exports', '__dirname', 'process', src)(require, mod, mod.exports, __dirname, process);
process.argv = argv;
const { api, canvas, uma } = mod.exports;
const F = (id) => api.HORA_FASES[id - 1];
const cfg = (id, k, dif, extra) => api.HoraLuta.cfg(Object.assign({ fase: F(id), L: F(id).lutas[k], sub: 0, dif: dif == null ? 1 : dif, carry: null, presentes: [] }, extra || {}));

/* cfg */
const c1 = cfg(1, 0);
check('modo hora com palco próprio', c1.mode === 'hora' && c1.stageDef && c1.stageDef.id === 'hora-terminal-559');
check('o T contra o Lzin', c1.teams[0][0] === 't' && c1.teams[1][0] === 'lzinn');
check('luta comum tem 2 rounds', c1.roundsToWin === 2);
check('setup da luta roda depois dos lutadores existirem', typeof c1.onReady === 'function' && typeof c1.onStage === 'function');
const c6 = cfg(6, 0);
check('sombra: o T contra ele mesmo', c6.shadowFight && c6.teams[1][0] === 't' && c6.shadowStory.nome === 'A ANSIEDADE');
check('sombra: um round só, 2:30 da missão', c6.roundsToWin === 1 && c6.timer === 150);
const c29 = cfg(29, 0, 1, { presentes: ['luvas'] });
check('chefe: 2 rounds de 180 s', c29.bossFight && c29.roundsToWin === 2 && c29.timer === 180);
check('chefe: ritmo próprio por dificuldade', c29.horaBoss && cfg(29, 0, 0).horaBoss.dano < cfg(29, 0, 3).horaBoss.dano);
check('luvas: +5% no chefe', c29.horaPace.eu > cfg(29, 0, 1).horaPace.eu);
check('Pesadelo bate mais que Fácil', cfg(5, 1, 3).horaPace.eles > cfg(5, 1, 0).horaPace.eles);
check('Vigilante "dif 3" da fase 20 usa IA 3', cfg(20, 0, 1).cpuDifficulty === 3);
check('dois rivais em sequência (fase 22)', cfg(22, 0, 1, { sub: 1 }).teams[1][0] === 'hacker');
check('a 1ª Hora Morta (fase 21) bate mais forte', cfg(21, 1).horaPace.eles > cfg(21, 0).horaPace.eles || cfg(21, 1).horaPace.eles > 0.3);
check('fase 14: jogável como Dev Sênior', cfg(14, 1).teams[0][0] === 'dev-senior');

/* save novo começa no Normal (Number(null) dava 0 = Fácil) */
const lsGet = api.localStorage.getItem;
check('dificuldade sem save = Normal', api.HoraModo.difSalva() === 1);
api.localStorage.getItem = () => '0';
check('dificuldade salva Fácil continua Fácil', api.HoraModo.difSalva() === 0);
api.localStorage.getItem = () => 'lixo';
check('dificuldade inválida volta pro Normal', api.HoraModo.difSalva() === 1);
api.localStorage.getItem = lsGet;
/* quarto e oficina são lugar fechado: o drama não faz chover dentro */
check('palco interno marcado (quarto, oficina)', api.HoraPalcos.def('quarto-333').indoor === true && api.HoraPalcos.def('oficina-4h').indoor === true);
check('palco aberto continua aberto (terminal, telhado)', api.HoraPalcos.def('terminal-559').indoor === false && api.HoraPalcos.def('telhado-noite').indoor === false);
/* T e Hora Morta têm retrato e atlas de poderes (sem eles o HUD fica vazio) */
const root = path.join(__dirname, '..');
for (const id of ['t', 'hora-morta']) {
  check('retrato e atlas de ' + id, fs.existsSync(path.join(root, 'assets/ui/face-' + id + '.png')) && fs.existsSync(path.join(root, 'assets/abilities/' + id + '.png')));
}

/* uma luta de verdade por tipo */
const tipos = [[1, 0, 'comum'], [4, 0, 'proteger o servidor'], [6, 0, 'sombra'], [14, 0, 'só defende'], [22, 0, 'dois rivais'], [21, 1, 'pode perder'], [29, 0, 'chefe'], [30, 0, 'epílogo']];
for (const [id, k, nome] of tipos) {
  const u = uma(F(id), F(id).lutas[k], 0, 1, null);
  check('luta ' + nome + ' (fase ' + id + ') termina sem erro', !u.erro && !u.travou, u.erro || (u.seg + ' s'));
}
/* relatório */
const g = new api.Game(canvas);
const c = cfg(21, 1); c.cpu = [true, true];
g.start(c);
g.teams[1].members[0].hp = 120;
const rel = api.HoraLuta.relatorio({ winner: 0, seconds: 45 }, g);
check('pode perder: fim do tempo não conta como vitória', rel.venceu === false);
api.HoraLuta.limpar();
const g2 = new api.Game(canvas);
const c2 = cfg(29, 0, 1, { presentes: ['chao'] }); c2.cpu = [true, true];
g2.start(c2);
const eu = g2.teams[0].members[0], hm = g2.teams[1].members[0];
hm.addStatus('slow', 100);
const lento = (hm.status.slow || 0) - hm.now;
check('chefe: efeitos duram metade nela', hm.statusResist === 0.5 && lento > 0 && lento <= 50, lento + ' de 100 frames');
eu.takeHit(30, { attacker: hm, dirSign: 1, kx: 9 });
const vx1 = Math.abs(eu.vx);
eu.hitstun = 0; eu.vx = 0;
eu.takeHit(30, { attacker: hm, dirSign: 1, kx: 9 });
check('Chão Firme: o 1º golpe da fase não empurra, o 2º sim', vx1 < 0.5 && Math.abs(eu.vx) > 1, vx1.toFixed(2) + ' / ' + Math.abs(eu.vx).toFixed(2));
check('chefe só cai depois de atender', (() => { hm.hp = 0; hm.defeat(1); return hm.hp === 1; })());
api.HoraLuta.limpar();

/* as 61 no Normal, uma vez cada */
const r = spawnSync(process.execPath, [path.join(__dirname, 'hora_qa_sim.cjs'), '--runs', '1', '--dif', '1'], { encoding: 'utf8', timeout: 600000 });
const fim = (r.stdout || '').trim().split('\n').pop();
check('bot joga as 61 lutas sem erro nem trava', r.status === 0 && /erros 0 · travadas 0 · carga 0/.test(fim), fim + (r.stderr ? ' | ' + r.stderr.slice(0, 200) : ''));
const linhas = (r.stdout || '').split('\n').filter((l) => /^\s*\d+\s+\d+\s/.test(l));
check('61 linhas no relatório', linhas.length === 61, String(linhas.length));

console.log(fails ? 'LUTA HISTÓRIA: ' + fails + ' FALHAS de ' + n : 'LUTA HISTÓRIA: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
