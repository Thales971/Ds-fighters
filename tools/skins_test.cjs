#!/usr/bin/env node
/* Skins por troca de paleta (js/data/skins.js): pele preservada, roupa muda,
   lista e espelho. Uso: node tools/skins_test.cjs */
const assert = require('assert');
const path = require('path');
const { SKINS, Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));

let n = 0;
const ok = (c, msg) => { assert.ok(c, msg); n++; };
const px = (rgbList) => new Uint8ClampedArray(rgbList.flatMap(([r, g, b]) => [r, g, b, 255]));
const def = { colors: { accent: '#ff4080' } };

ok(SKINS.length >= 2 && SKINS[0].id === 'original', 'lista comeca pela Original e tem alternativas');
ok(new Set(Skins.ids()).size === SKINS.length, 'ids unicos');
const LD = Skins.listFor('du');
ok(Skins.step('original', 1, 'du') === LD[1].id && Skins.step('original', -1, 'du') === LD[LD.length - 1].id, 'setas dao a volta na lista');
ok(Skins.mirror('original') !== 'original' && Skins.mirror('rival') === 'original', 'espelho troca a skin do lado 2');
ok(Skins.valid('rival') && !Skins.valid('xyz') && !Skins.valid(210), 'valida ids');

const pele = [[224, 165, 110], [141, 85, 36], [251, 169, 111], [67, 25, 9]];
const roupa = [[200, 20, 20], [30, 60, 200], [20, 160, 40], [130, 40, 190]];
for (const sk of SKINS.filter((s) => s.id !== 'original' && !s.traje)) {
  const a = px(pele.concat(roupa));
  const before = Array.from(a);
  Skins.recolor(a, sk.id, def);
  pele.forEach((_, i) => ok(a[i * 4] === before[i * 4] && a[i * 4 + 1] === before[i * 4 + 1] && a[i * 4 + 2] === before[i * 4 + 2], `${sk.id}: tom de pele ${pele[i]} preservado`));
  const mudou = roupa.filter((_, j) => { const i = (pele.length + j) * 4; return a[i] !== before[i] || a[i + 1] !== before[i + 1] || a[i + 2] !== before[i + 2]; }).length;
  ok(mudou >= 3, `${sk.id}: roupa colorida muda de cor (${mudou}/${roupa.length})`);
}
const orig = px(roupa);
const copia = Array.from(orig);
Skins.recolor(orig, 'original', def);
ok(Array.from(orig).every((v, i) => v === copia[i]), 'Original nao mexe em nada');
const transp = new Uint8ClampedArray([200, 20, 20, 0]);
Skins.recolor(transp, 'rival', def);
ok(transp[0] === 200, 'pixel transparente fica como esta');

/* trajes e skins exclusivas */
ok(Skins.listFor('urbano').some((s) => s.id === 'presidente'), 'Tremor Urbano tem a skin Presidente');
ok(!Skins.listFor('du').some((s) => s.id === 'presidente') && !Skins.valid('presidente', 'du'), 'Presidente e exclusiva do Tremor Urbano');
ok(Skins.listFor('du').length >= 14, 'todo lutador tem pelo menos 14 visuais');
ok(!Skins.listFor('du').some((s) => s.praia) && !Skins.valid('du-praia', 'du') && !Skins.valid('du-verao', 'du'), 'praia sem folha real nao aparece');
ok(Skins.valid('du-praia') && Skins.valid('du-verao'), 'sem lutador, a praia existe para compra e catalogo');
ok(Skins.registrarFolha('praia', 'du') === 'assets/sprites/skins/praia/du.png' && Skins.folhaDe('du-praia', 'du') === 'assets/sprites/skins/praia/du.png' && Skins.listFor('du').some((s) => s.id === 'du-praia') && Skins.valid('du-praia', 'du') && !Skins.valid('du-praia', 'jess'), 'folha real registrada libera a praia daquele lutador');
delete Skins.FOLHAS.praia.du;
let cur = 'original', seen = new Set();
for (let i = 0; i < 40; i++) { cur = Skins.step(cur, 1, 'du'); seen.add(cur); }
ok(!seen.has('presidente'), 'as setas nao passam pela skin exclusiva de outro lutador');
ok(Skins.accFor('pirata').includes('chapeu-pirata') && Skins.accFor('pirata', 'devops').length === 0 && Skins.accFor('original').length === 0 && Skins.accFor('du-praia').length === 0, 'rara traz acessorio, sem peca em cabeca coberta, e praia nao cola PNG');
ok(Skins.accFor('fenix').includes('asas-fenix') && Skins.accFor('dragao').indexOf('cauda-dragao') < 0 && Skins.accFor('sereia').length === 0 && Skins.accFor('dragao', 'kernor').indexOf('chifres-dragao') < 0, 'mitica traz silhueta limpa, sem cauda colada e sem chifre em cabeca coberta');
ok(Skins.accFor('realeza').includes('coroa') && Skins.accFor('realeza', 'hora-morta').length === 0 && Skins.accFor('realeza', 'devops').length === 0, 'ultra traz detalhe, sem coroa em cabeca coberta');
ok(SKINS.filter((s) => s.traje).every((s) => Array.isArray(s.ramp) && s.ramp.length >= 2), 'todo traje tem rampa de cores');
/* traje numa celula 320x260: pele fica, roupa preta muda */
{
  const W = 320, H = 260, a = new Uint8ClampedArray(W * H * 4);
  const put = (x, y, c) => { const i = (y * W + x) * 4; a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; a[i + 3] = 255; };
  for (let y = 20; y < 240; y++) for (let x = 140; x < 180; x++) put(x, y, y < 60 ? [224, 165, 110] : [30, 30, 36]);
  for (let y = 120; y < 130; y++) for (let x = 150; x < 160; x++) put(x, y, [224, 165, 110]); /* mao */
  Skins.recolor(a, 'mago', def, W);
  const at = (x, y) => Array.from(a.slice((y * W + x) * 4, (y * W + x) * 4 + 3)).join(',');
  ok(at(160, 30) === '224,165,110', 'traje: rosto fica igual');
  ok(at(155, 125) === '224,165,110', 'traje: mao fica igual');
  ok(at(170, 200) !== '30,30,36', 'traje: roupa preta ganha a cor do traje');
}
const acc = require('fs').readFileSync(path.join(__dirname, '..', 'js', 'data', 'accessories.js'), 'utf8');
const accVm = { Image: function Image() { this.complete = false; }, assetUrl: (u) => u };
accVm.globalThis = accVm;
require('vm').createContext(accVm);
require('vm').runInContext(acc + '\n;globalThis.ACC_LIST = ACC_LIST;', accVm);
const accIds = new Set(accVm.ACC_LIST.map((a) => a.id)); /* lista que o jogo monta de verdade, com os lacos */
for (const sk of SKINS) for (const id of (sk.acc || [])) {
  ok(accIds.has(id), `acessorio ${id} do traje ${sk.id} existe`);
  ok(require('fs').existsSync(path.join(__dirname, '..', 'assets', 'acc', id + '.png')), `arte assets/acc/${id}.png existe`);
}

console.log(`skins_test: ${n} verificacoes ok`);
