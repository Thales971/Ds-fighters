/* T entra no versus ao terminar o capítulo ou com código. Hora Morta só com código.
   Os dois são secretos: o torneio não os sorteia. A vida da Hora Morta no versus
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
check('o torneio marca os dois como código', vm.runInContext('Profile.SECRET_IDS.includes("t") && Profile.SECRET_IDS.includes("hora-morta")', ctx));

vm.runInContext(fs.readFileSync('js/story/fases.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/modo.js', 'utf8'), ctx);
vm.runInContext('Profile.data.unlocked = Profile.data.unlocked.filter((id) => id !== "t");', ctx);
vm.runInContext('HoraModo.gravar({ feitos: [30], aviso: true, final: "mascara" })', ctx);
check('terminar o capítulo libera o T no versus', vm.runInContext('Profile.isUnlocked("t")', ctx));

const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('o sorteio do torneio pula secretos', ui.includes('!d.secret'));

console.log(fails ? 'UNLOCK HISTÓRIA: ' + fails + ' FALHAS de ' + n : 'UNLOCK HISTÓRIA: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
