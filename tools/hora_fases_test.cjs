/* Capítulo 1: as 30 fases e as 61 lutas batem com arte-fonte/historia/roteiro_final.md
   (rival ou sombra, missão e bônus de cada luta), missões, save e trancas. */
const fs = require('fs');
const vm = require('vm');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; if (!c) console.log('FALHA ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const store = {};
const ctx = { console, Math, JSON, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } } };
ctx.globalThis = ctx;
vm.createContext(ctx);
['js/story/fases.js', 'js/story/roteiro.js', 'js/story/modo.js'].forEach((f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx));
const fases = vm.runInContext('HORA_FASES', ctx);
const S = vm.runInContext('HORA_SOMBRAS', ctx);

check('30 fases', fases.length === 30, String(fases.length));
check('ids de 1 a 30', fases.every((f, i) => f.id === i + 1));
const lutas = fases.reduce((s, f) => s + f.lutas.length, 0);
check('61 lutas (seção 10 do roteiro)', lutas === 61, String(lutas));

/* tabela do roteiro: [fase, rival ('~sombra'), missão(ões), bônus] */
const R = [
  [1, 'lzinn', 'vencer', 'usarPoderes'], [1, 'cracker', 'combo', 'vidaMin'],
  [2, 'captcha-guard', 'semRecuar', 'tempoMax'], [2, 'larper', 'respirar', 'semPular'],
  [3, 'dev-veterano', 'usarPoderes', 'perfeito'], [3, 'dev-senior', 'sobreviver', 'vencer'],
  [4, 'hacker', 'protegerNPC', 'tempoMax'], [4, 'dev-veterano', 'respirar', 'combo'],
  [5, 'hacker', 'semDefender', 'tempoMax'], [5, 'thl', 'vidaMin', 'combo'],
  [6, '~ansiedade', 'sobreviver+respirar', 'fragmentos'],
  [7, 'kaue', 'semEspeciais', 'combo'], [7, '~raiva', 'semUlt+vencer', 'fragmentos'],
  [8, 'cyber-psicopata', 'protegerNPC', 'vidaMin'], [8, '~culpa', 'fragmentos', 'semPerderVida'],
  [9, 'lzinn', 'combo', 'tempoMax'], [9, '~silencio', 'semParar', 'respirar'],
  [10, 'kaue', 'semRecuar', 'vidaMin'], [10, 'dante', 'semUlt', 'combo'],
  [11, 'urbano', 'tempoMax', 'semPular'], [11, 'larper', 'respirar+vencer', 'vidaMin'],
  [12, 'cyber-psicopata', 'soEspeciais', 'semPular'], [12, '~ansiedade', 'protegerNPC+respirar', 'fragmentos'],
  [13, 'hacker', 'soEspeciais', 'usarPoderes'], [13, '~fuga', 'tempoMax', 'semRecuar'],
  [14, 'dev-senior', 'acertar', 'acertar'], [14, 'cracker', 'protegerNPC', 'terminarComUlt'],
  [15, '~orgulho', 'sequencia', 'semPerderVida'], [15, '~ansiedade', 'sequencia', 'semPerderVida'],
  [16, 'jess', 'hudOculto', 'vidaMin'], [16, '~esquecimento', 'usarPoderes', 'fragmentos'],
  [17, 'cracker', 'semEspeciais', 'tempoMax'], [17, 'lzinn', 'sobreviver+semNocaute', 'combo'],
  [18, 'captcha-guard', 'sobreviver', 'perfeito'], [18, 'cracker', 'semDefender', 'combo'],
  [19, 'larper,captcha-guard', 'protegerNPC', 'semDefender'], [19, '~ansiedade', 'respirar', 'fragmentos'],
  [20, 'thl', 'semDefender', 'tempoMax'], [20, '~espelho', 'fragmentos', 'semPerderVida'],
  [21, '~solidao', 'sobreviver', 'fragmentos'], [21, 'hora-morta', 'sobreviver', 'vencer'],
  [22, 'cracker,hacker', 'protegerNPC', 'semUlt'],
  [23, 'hacker', 'usarPoderes', 'perfeito'], [23, 'jess', 'semDefender', 'vidaMin'],
  [24, 'dev-veterano', 'vencer', 'terminarComUlt'], [24, '~esquecimento', 'combo', 'semDefender'],
  [25, 'kaue', 'semRecuar', 'perfeito'], [25, 'dante', 'vidaMin', 'perfeito'], [25, 'urbano', 'tempoMax', 'perfeito'],
  [26, '~fuga', 'semRecuar', 'respirar'], [26, '~silencio', 'semRecuar', 'respirar'],
  [27, 'thl', 'contra', 'semDefender'], [27, '~espelho', 'acertarUlt', 'semPerderVida'],
  [28, '~ansiedade', 'sequencia', 'fragmentos'], [28, '~raiva', 'sequencia', 'fragmentos'], [28, '~culpa', 'sequencia', 'fragmentos'],
  [28, '~silencio', 'sequencia', 'fragmentos'], [28, '~esquecimento', 'sequencia', 'fragmentos'], [28, '~solidao', 'sequencia', 'fragmentos'],
  [29, 'hora-morta', 'vencer+atender', 'vidaMin+semRespirar'],
  [30, 'lzinn', 'livre', null],
];
check('tabela cobre as 61', R.length === 61, String(R.length));
const tipos = (m) => (!m ? null : (Array.isArray(m) ? m : [m]).map((x) => x.tipo).join('+'));
const todas = [];
fases.forEach((f) => f.lutas.forEach((L) => todas.push([f.id, L])));
R.forEach(([fid, quem, mis, bon], i) => {
  const par = todas[i];
  if (!par) { check('luta ' + (i + 1) + ' existe', false); return; }
  const [id, L] = par;
  const rival = L.sombra ? '~' + L.sombra : (Array.isArray(L.contra) ? L.contra.join(',') : L.contra);
  check('fase ' + fid + ' luta ' + (i + 1) + ': fase certa', id === fid, String(id));
  check('fase ' + fid + ': rival ' + quem, rival === quem, rival);
  check('fase ' + fid + ' × ' + quem + ': missão ' + mis, tipos(L.missao) === mis, tipos(L.missao));
  check('fase ' + fid + ' × ' + quem + ': bônus ' + bon, tipos(L.bonus) === bon, tipos(L.bonus));
});
/* números do roteiro */
const L = (f, k) => fases[f - 1].lutas[k];
check('F1 bônus: os 5 poderes', L(1, 0).bonus.n === 5);
check('F2 tempoMax 75', L(2, 0).bonus.n === 75);
check('F3 perfeito no round 1', L(3, 0).bonus.round === 1);
check('F3 sobreviver 60 s', L(3, 1).missao.n === 60);
check('F6 aguenta 2:30 e respira 3', L(6, 0).missao[0].n === 150 && L(6, 0).missao[1].n === 3);
check('F9 semParar 4 s', L(9, 1).missao.n === 4);
check('F13 tempoMax 180', L(13, 1).missao.n === 180);
check('F14 acertar 1, bônus 3', L(14, 0).missao.n === 1 && L(14, 0).bonus.n === 3);
check('F17 90 s, no máximo 50%', L(17, 1).missao[0].n === 90 && L(17, 1).missao[1].n === 50);
check('F21 3 min e 45 s', L(21, 0).missao.n === 180 && L(21, 1).missao.n === 45);
check('F23 quatro poderes sem repetir', L(23, 0).missao.n === 4 && L(23, 0).missao.semRepetir === true);
check('F24 combo 10', L(24, 1).missao.n === 10);
check('F27 contra-ataque ×3', L(27, 0).missao.n === 3);
check('F28 memória 350, bônus 10 fragmentos', fases[27].lutas.every((x) => x.mem === 350 && x.bonus.n === 10));
check('F29 atender 5 s, vida 30%', L(29, 0).missao[1].n === 5 && L(29, 0).bonus[0].n === 30);
/* mecânicas que o roteiro pede */
const ef = (f, k, e) => (L(f, k).efeitos || []).indexOf(e) >= 0;
check('F6 vinheta de batimento', ef(6, 0, 'vinheta'));
check('F9 o som some (O Silêncio)', ef(9, 1, 'silencio'));
check('F11 a ponte rebobina', ef(11, 0, 'rebobina'));
check('F11 neblina tóxica', ef(11, 1, 'neblina'));
check('F14 o Dev Sênior só defende', ef(14, 0, 'soDefende'));
check('F15 amigos de assistência', ef(15, 0, 'assist') && ef(15, 1, 'assist'));
check('F16 HUD escondido e poder esquecido', ef(16, 0, 'hudOculto') && ef(16, 1, 'esquece'));
check('F21 luz só em volta do T; a Hora Morta pode vencer', ef(21, 0, 'escuro') && ef(21, 1, 'podePerder'));
check('F30 não dá pra perder', ef(30, 0, 'naoPerde'));
check('jogável como Dev Sênior (14, 19, 24)', L(14, 1).eu === 'dev-senior' && L(19, 0).eu === 'dev-senior' && L(24, 0).eu === 'dev-senior');
check('jogável como T jovem (14, 19)', L(14, 0).eu === 't-jovem' && L(19, 1).eu === 't-jovem');
check('amigos a proteger: servidor, Dante, Urbano, T jovem, Jess', ['servidor', 'dante', 'urbano', 't-jovem', 'jess'].every((id) => todas.some(([, x]) => x.npc && x.npc.id === id)));
check('presentes da fase 25', fases[24].lutas.map((x) => x.presente).join(',') === 'luvas,brasa,chao');
check('nove sombras', Object.keys(S).length === 9);
check('chefe é a Hora Morta na 29', L(29, 0).contra === 'hora-morta' && L(29, 0).chefe === true);
check('lembranças: 14, 19, 24', [14, 19, 24].every((id) => fases[id - 1].memoria));
/* missões */
const ok = vm.runInContext('horaMissaoOk', ctx);
check('vencer exige a vitória', ok({ tipo: 'vencer' }, { venceu: true }) && !ok({ tipo: 'vencer' }, { venceu: false }));
check('vida mínima', ok({ tipo: 'vidaMin', n: 50 }, { venceu: true, vida: 50 }) && !ok({ tipo: 'vidaMin', n: 50 }, { venceu: true, vida: 49 }));
check('sobreviver passa no tempo sem cair', ok({ tipo: 'sobreviver', n: 60 }, { venceu: false, caiu: false, segundos: 60 }) && !ok({ tipo: 'sobreviver', n: 60 }, { venceu: false, caiu: true, segundos: 30 }));
check('lista de missões: todas precisam fechar', ok([{ tipo: 'vencer' }, { tipo: 'respirar', n: 2 }], { venceu: true, respiros: 2 }) && !ok([{ tipo: 'vencer' }, { tipo: 'respirar', n: 2 }], { venceu: true, respiros: 1 }));
check('atender conta os segundos', ok({ tipo: 'atender', n: 5 }, { venceu: true, atendeu: 5 }) && !ok({ tipo: 'atender', n: 5 }, { venceu: true, atendeu: 4 }));
check('semNocaute: até 50% no Lzin', ok({ tipo: 'semNocaute', n: 50 }, { danoNele: 50 }) && !ok({ tipo: 'semNocaute', n: 50 }, { danoNele: 51 }));
check('só especiais / sem especiais', ok({ tipo: 'soEspeciais' }, { venceu: true, danoBasico: 0, danoPoder: 99 }) && !ok({ tipo: 'semEspeciais' }, { venceu: true, danoPoder: 5 }));
check('perfeito no round certo', ok({ tipo: 'perfeito', round: 1 }, { venceu: true, perfeito: true, roundsPerfeitos: [1] }) && !ok({ tipo: 'perfeito', round: 1 }, { venceu: true, perfeito: true, roundsPerfeitos: [2] }));
check('missão desconhecida não passa', ok({ tipo: 'inventar' }, { venceu: true }) === false);
check('toda missão tem texto', todas.every(([, x]) => vm.runInContext('horaMissaoTexto', ctx)(x.missao).length > 0));
const aj = vm.runInContext('horaMissaoNoDif', ctx);
check('fácil afrouxa a vida mínima', aj({ tipo: 'vidaMin', n: 50 }, 0).n < 50);
check('pesadelo aperta a vida mínima', aj({ tipo: 'vidaMin', n: 50 }, 3).n > 50);
check('dificuldade vale dentro da lista', aj([{ tipo: 'vidaMin', n: 50 }], 0)[0].n < 50);
check('quatro dificuldades', vm.runInContext('HORA_DIFS.map((d) => d.nome).join(",")', ctx) === 'Fácil,Normal,Difícil,Pesadelo');
check('caça dos 23 colecionáveis', vm.runInContext('HORA_LADOS.length === 23', ctx));
check('caça bate com o roteiro (id e fase)', vm.runInContext('HORA_LADOS.every((l) => HORA_ROTEIRO.coletaveis.some((c) => c.id === l.id && c.fase === l.fase))', ctx));
check('missões de amigo', vm.runInContext('HORA_AMIGOS.length >= 8', ctx));
check('revanchas', vm.runInContext('HORA_REVANCHE.length >= 8 && HORA_REVANCHE.every((r) => r.dif >= 2)', ctx));
/* save e trancas */
vm.runInContext('HoraModo.gravar({ feitos: [1, 2], aviso: true, final: null })', ctx);
vm.runInContext('HoraModo._cache = null', ctx);
const lido = vm.runInContext('HoraModo.ler()', ctx);
check('o save volta do armazenamento local', lido.feitos.join(',') === '1,2' && lido.aviso === true);
check('fase 3 liberada, 4 trancada', vm.runInContext('HoraModo.liberada(3) && !HoraModo.liberada(4)', ctx));
check('epílogo só depois de tirar a máscara', vm.runInContext('!HoraModo.liberada(30, { feitos: [29], final: "ficar" }) && HoraModo.liberada(30, { feitos: [29], final: "mascara" })', ctx));
check('estrelas: fase feita tem pelo menos 1', vm.runInContext('HoraModo.estrelas(1) === 1 && HoraModo.estrelas(5) === 0', ctx));
const est = (id, lista) => vm.runInContext('HoraModo.contarEstrelas(HORA_FASES[' + (id - 1) + '], ' + JSON.stringify(lista) + ')', ctx);
const sim = { ok: true, k: 1, n: 1 }, nao = { ok: false, k: 0, n: 1 };
check('★ duas lutas: missão + 2 bônus = 3', est(1, [sim, sim]) === 3 && est(1, [sim, nao]) === 2 && est(1, [nao, nao]) === 1);
check('★ fase de uma luta só também chega a 3', est(6, [sim]) === 3 && est(6, [nao]) === 1);
check('★ fase 29: cada bônus vale uma', est(29, [{ ok: false, k: 1, n: 2 }]) === 2 && est(29, [{ ok: true, k: 2, n: 2 }]) === 3);
check('★ fase 25: só com os três perfeitos', est(25, [sim, sim, sim]) === 3 && est(25, [sim, nao, sim]) === 1);
check('★ fase 28: conta os fragmentos no fim', est(28, [nao, nao, nao, nao, nao, sim]) === 3);
check('★ epílogo sem bônus fecha com 3', est(30, [{ ok: false, k: 0, n: 0 }]) === 3);
const aviso = vm.runInContext('HORA_AVISO', ctx);
check('aviso cita o CVV 188', aviso.includes('CVV — 188') && aviso.includes('cvv.org.br'));
check('cartão final é o texto pedido', vm.runInContext('HORA_FIM', ctx) === 'CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE');
check('capítulo 2 trancado no texto', vm.runInContext('HORA_CAP2', ctx) === 'Capítulo 2 — em breve');

const html = fs.readFileSync('index.html', 'utf8');
const ordem = ['fases.js', 'roteiro.js', 'palcos.js', 'luta.js', 'caixa.js', 'cena.js', 'modo.js'].map((f) => html.indexOf('js/story/' + f));
check('scripts do capítulo na ordem', ordem.every((x, i) => x > 0 && (i === 0 || x > ordem[i - 1])), ordem.join(','));
check('historia.js antigo continua', html.includes('js/data/historia.js'));
const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('o fim da luta do capítulo não cai no torneio', ui.includes("game.mode === 'hora'"));
check('sair pela pausa volta ao mapa', ui.includes('HoraModo.desistir()'));
/* todo palco usado existe no catálogo de chaves */
const pal = fs.readFileSync('js/story/palcos.js', 'utf8');
const chaves = new Set();
fases.forEach((f) => { chaves.add(f.mapa); f.lutas.forEach((x) => { if (x.mapa) chaves.add(x.mapa); }); });
check('todo mapa das fases tem palco', [...chaves].every((k) => pal.includes("'" + k + "': {")), [...chaves].filter((k) => !pal.includes("'" + k + "': {")).join(','));
check('nenhuma fase usa o mapa inexistente quarto-t', ![...chaves].includes('quarto-t'));

console.log(fails ? 'FASES: ' + fails + ' FALHAS de ' + n : 'FASES: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
