// KITS FINAIS: js/data/kits-final.js e a FONTE UNICA dos poderes e assinaturas.
// - as camadas antigas de remendo (powers-balance-v6..v13, balance-v14,
//   kits-v15) nao voltam pro index.html nem pro disco
// - kits-final.js carrega DEPOIS de todo fighters-*/powers-*/kits que mexe em
//   POWERS, e nada depois dele altera os kits (o que esta no arquivo e o que
//   vale em jogo: acaba o "mudei e nao fez efeito")
// - todo lutador do elenco tem kit no kits-final
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { snapshot, ROOT } = require('./roster_snapshot.cjs');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
const OLD = ['powers-balance-v6', 'powers-balance-v7', 'powers-balance-v8', 'powers-balance-v9', 'powers-balance-v10', 'powers-balance-v11', 'powers-balance-v12', 'powers-balance-v13', 'balance-v14', 'kits-v15'];
const back = OLD.filter((f) => files.includes('js/data/' + f + '.js') || fs.existsSync(path.join(ROOT, 'js/data', f + '.js')));
check('camadas antigas de remendo nao voltaram', back.length === 0, back.join(', ') || 'ok');
const ik = files.indexOf('js/data/kits-final.js');
const lastKit = Math.max(...files.map((f, i) => (/^js\/data\/(fighters|powers|kits|devvet|et-carro)/.test(f) && f !== 'js/data/kits-final.js' ? i : -1)));
check('kits-final.js carrega depois de todos os arquivos de lutador/poder', ik > lastKit && lastKit > 0, 'kits-final=' + ik + ' ultimo=' + lastKit);

/* o que esta no arquivo e o que vale em jogo */
const s = snapshot();
const src = fs.readFileSync(path.join(ROOT, 'js/data/kits-final.js'), 'utf8');
const c2 = { console };
vm.createContext(c2);
vm.runInContext(src.replace(/\(\(\) => \{[\s\S]*\}\)\(\);\s*$/, '') + ';this.K=KITS_FINAL;this.X=SIGNATURES_FINAL_EXTRA;', c2);
const K = JSON.parse(JSON.stringify(c2.K));
const ser = (v) => JSON.stringify(require('./roster_snapshot.cjs').ser(v));
const diffP = [], diffS = [];
for (const [id, k] of Object.entries(K)) {
  const { signature, ...kit } = k;
  if (ser(kit) !== JSON.stringify(s.data.POWERS[id])) diffP.push(id);
  if (signature && ser(signature) !== JSON.stringify(s.data.SIGNATURES[id])) diffS.push(id);
}
check('poderes em jogo = kits-final.js (nada depois dele mexe)', diffP.length === 0, diffP.slice(0, 6).join(', ') || Object.keys(K).length + ' kits');
check('assinaturas em jogo = kits-final.js', diffS.length === 0, diffS.slice(0, 6).join(', ') || 'ok');
const semKit = s.data.FIGHTERS.filter((f) => f.id !== 'boneco-treino' && !K[f.id]).map((f) => f.id);
check('todo lutador tem kit no kits-final', semKit.length === 0, semKit.join(', ') || s.data.FIGHTERS.length + ' lutadores');

/* editar o kits-final muda o jogo (prova de fonte unica) */
const html2 = html;
const tmp = path.join(ROOT, 'js/data/kits-final.js');
const orig = src;
try {
  fs.writeFileSync(tmp, orig.split('\n').map((l) => (l.includes('"id":"antibug-shot"') ? l.replace(/"dmg":\d+/, '"dmg":9999') : l)).join('\n'));
  const s2 = snapshot({ html: html2 });
  const p = (s2.data.POWERS['dev-veterano'].powers || []).find((x) => x.id === 'antibug-shot');
  check('mudar um numero no kits-final.js muda o poder em jogo', p && p.dmg === 9999, p && p.dmg);
} finally { fs.writeFileSync(tmp, orig); }

console.log(fails ? `KITS FINAIS: ${fails} FALHAS (${n} checks)` : `KITS FINAIS: TUDO OK (${n} checks)`);
process.exit(fails ? 1 : 0);
