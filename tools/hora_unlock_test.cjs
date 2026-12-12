/* T entra no versus ao terminar o capítulo ou com código, e também no torneio.
   Hora Morta só com código, e continua fora do torneio. A vida dela no versus
   não é a barra de 2000 do chefe. */
const fs = require('fs');
const vm = require('vm');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const store = {};
const ctx = {
  console, Math, JSON,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  },
  document: { getElementById: () => null, createElement: () => ({ style: {}, appendChild() {}, remove() {} }), addEventListener() {} },
  window: { addEventListener() {} },
};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext('const FIGHTERS = []; const POWERS = {}; const SIGNATURES = {}; const SPRITE_LAYOUT = { files: {} };', ctx);
vm.runInContext(fs.readFileSync('js/core/profile.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/elenco.js', 'utf8'), ctx);
vm.runInContext('Profile.data = Profile._normalize(Profile.defaults());', ctx);

const ids = vm.runInContext('FIGHTERS.map((f) => f.id)', ctx);
check('T e Hora Morta estão na grade do versus', ids.includes('t') && ids.includes('hora-morta'), ids.join(','));
check('os dois são secretos, fora do sorteio do torneio', vm.runInContext('FIGHTERS.filter((f) => f.id === "t" || f.id === "hora-morta").every((f) => f.secret)', ctx));
check('Hora Morta jogável não nasce com 2000 de vida', vm.runInContext('FIGHTERS.find((f) => f.id === "hora-morta").stats.hp < 200', ctx));
check('T trancado até o código ou o fim da história', vm.runInContext('Profile.isUnlocked("t") === false', ctx));
check('Hora Morta trancada', vm.runInContext('Profile.isUnlocked("hora-morta") === false', ctx));
const rt = vm.runInContext('Profile.redeem("T")', ctx);
check('código do T libera só o T', rt.ok === true && vm.runInContext('Profile.isUnlocked("t") && !Profile.isUnlocked("hora-morta")', ctx), rt.msg);
const rh = vm.runInContext('Profile.redeem("Hmrt")', ctx);
check('código da Hora Morta libera ela', rh.ok === true && vm.runInContext('Profile.isUnlocked("hora-morta")', ctx), rh.msg);
check('código repetido avisa', vm.runInContext('Profile.redeem("hmrt").already === true', ctx));
const ruim = vm.runInContext('Profile.redeem("nao-existe")', ctx);
check('erro não revela os códigos novos', ruim.ok === false && !/hmrt/i.test(ruim.msg));
check('os dois continuam na lista de código', vm.runInContext('Profile.SECRET_IDS.includes("t") && Profile.SECRET_IDS.includes("hora-morta")', ctx));
vm.runInContext('Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t"); this.__tFora = Profile.foraDoTorneio("t"); Profile.redeem("T"); this.__tDentro = Profile.foraDoTorneio("t") === false; this.__hmFora = Profile.foraDoTorneio("hora-morta") === true; this.__duFora = Profile.foraDoTorneio("du") === true;', ctx);
check('T trancado não entra no torneio', vm.runInContext('__tFora', ctx) === true);
check('T liberado entra no torneio', vm.runInContext('__tDentro', ctx) === true);
check('Hora Morta liberada continua fora do torneio', vm.runInContext('__hmFora', ctx) === true);
check('os outros códigos continuam fora do torneio', vm.runInContext('__duFora', ctx) === true);
const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('a seleção do torneio usa essa regra', ui.includes('Profile.foraDoTorneio(id)') && ui.includes('Profile.foraDoTorneio(d.id)'));

vm.runInContext(fs.readFileSync('js/story/fases.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/modo.js', 'utf8'), ctx);
vm.runInContext('Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t");', ctx);
vm.runInContext('HoraModo.gravar({ feitos: [29], aviso: true, final: "ficar" })', ctx);
check('o final Ficar libera o T', vm.runInContext('Profile.isUnlocked("t")', ctx));
vm.runInContext('Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t"); Profile.accountUid = "conta-a"; HoraModo.gravar({ feitos: [30], aviso: true, final: "mascara" });', ctx);
check('o final Tirar a máscara libera o T', vm.runInContext('Profile.isUnlocked("t")', ctx));
vm.runInContext('Profile.accountUid = "conta-b"; Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t"); this.__outra = HoraModo.ler();', ctx);
check('outra conta não herda o capítulo nem o T', vm.runInContext('__outra.feitos.length === 0 && Profile.isUnlocked("t") === false', ctx));
vm.runInContext('Profile.accountUid = "conta-a"; Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t"); HoraModo.ler();', ctx);
check('abrir o save da mesma conta libera o T de novo', vm.runInContext('Profile.isUnlocked("t")', ctx));

console.log(fails ? 'UNLOCK HISTÓRIA: ' + fails + ' FALHAS de ' + n : 'UNLOCK HISTÓRIA: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
