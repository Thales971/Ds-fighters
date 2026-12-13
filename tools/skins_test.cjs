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
ok(Skins.step('original', 1) === SKINS[1].id && Skins.step('original', -1) === SKINS[SKINS.length - 1].id, 'setas dao a volta na lista');
ok(Skins.mirror('original') !== 'original' && Skins.mirror('rival') === 'original', 'espelho troca a skin do lado 2');
ok(Skins.valid('rival') && !Skins.valid('xyz') && !Skins.valid(210), 'valida ids');

const pele = [[224, 165, 110], [141, 85, 36], [251, 169, 111], [67, 25, 9]];
const roupa = [[200, 20, 20], [30, 60, 200], [20, 160, 40], [130, 40, 190]];
for (const sk of SKINS.filter((s) => s.id !== 'original')) {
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

console.log(`skins_test: ${n} verificacoes ok`);
