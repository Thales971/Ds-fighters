/* Trilha CC0 do capítulo 1: 7 faixas, créditos, e o modo história pede a faixa certa.
   A pasta assets/music continua só com os três mp3. */
const fs = require('fs');
const vm = require('vm');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const ctx = { console, Math, JSON, fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }), Audio: class { play() { return { catch() {} }; } }, document: { getElementById: () => null } };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/engine/audio.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/trilha.js', 'utf8'), ctx);
const book = vm.runInContext('HORA_TRILHA', ctx);
const ids = Object.keys(book);
check('sete faixas', ids.length === 7, ids.join(','));
ids.forEach((id) => {
  const t = book[id];
  check(id + ' existe e é ogg', fs.existsSync(t.file) && t.file.endsWith('.ogg') && fs.statSync(t.file).size > 20000, t.file);
  check(id + ' é CC0 com página', t.licenca === 'CC0' && /^https:\/\/opengameart\.org\//.test(t.pagina), t.pagina);
});
const cred = fs.readFileSync('assets/story/music/CREDITOS.md', 'utf8');
check('créditos citam CC0 e cada autor', cred.includes('CC0') && ids.every((id) => cred.includes(book[id].autor)));
const music = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = d + '/' + f; if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(mp3|ogg)$/.test(f)) music.push(p); } };
walk('assets/music');
check('assets/music continua com 3 mp3', music.length === 3, music.join(' '));
const modo = fs.readFileSync('js/story/modo.js', 'utf8');
check('a luta pede a faixa da história', modo.includes('storyCue') && modo.includes("'chefe'") && modo.includes("'poeira'") && modo.includes("'final'"));
const html = fs.readFileSync('index.html', 'utf8');
check('trilha carrega e o botão de créditos existe', html.includes('js/story/trilha.js') && html.includes('hora-creditos'));

console.log(fails ? 'TRILHA: ' + fails + ' FALHAS de ' + n : 'TRILHA: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
