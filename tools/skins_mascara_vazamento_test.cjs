#!/usr/bin/env node
/* Jess: a calca jeans precisa mudar de cor. Nina Vector: o cabelo verde-agua fica.
   Uso: node tools/skins_mascara_vazamento_test.cjs */
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));
const { SKIN_MASCARAS } = require(path.join(__dirname, '..', 'js', 'data', 'skin-mascaras.js'));

const ROOT = path.join(__dirname, '..');
let falhas = 0;
const check = (nome, cond, info) => {
  console.log((cond ? 'OK    ' : 'FALHA ') + nome + (info !== undefined ? ' — ' + info : ''));
  if (!cond) falhas++;
};

async function folha(fid, skinId) {
  const sheet = await loadImage(path.join(ROOT, 'assets', 'sprites', fid + '.png'));
  const info = SKIN_MASCARAS[fid];
  const mi = await loadImage(path.join(ROOT, 'assets', 'skins', 'mascaras', fid + '.png'));
  const mc = createCanvas(mi.width, mi.height);
  mc.getContext('2d').drawImage(mi, 0, 0);
  const md = mc.getContext('2d').getImageData(0, 0, mi.width, mi.height).data;
  const M = new Uint8Array(mi.width * mi.height);
  for (let p = 0, i = 0; p < M.length; p++, i += 4) M[p] = md[i];
  const c = createCanvas(320, 260);
  const g = c.getContext('2d');
  g.drawImage(sheet, 0, 0, 320, 260, 0, 0, 320, 260);
  const data = g.getImageData(0, 0, 320, 260);
  const mm = new Uint8Array(320 * 260);
  for (let y = 0; y < 260; y++) mm.set(M.subarray(y * mi.width, y * mi.width + 320), y * 320);
  const antes = Uint8ClampedArray.from(data.data);
  Skins.recolor(data.data, skinId, { id: fid, colors: { accent: '#66ccff' } }, 320, { m: mm, w: 320, h: 260, pecas: info.pecas });
  return { antes, depois: data.data, mm };
}

(async () => {
  const jess = await folha('jess', 'lava');
  let calca = 0, mudou = 0;
  for (let y = 150; y < 220; y++) for (let x = 110; x < 200; x++) {
    const p = y * 320 + x, i = p * 4;
    if (jess.antes[i + 3] < 40 || jess.mm[p] < 16) continue;
    calca++;
    if (jess.antes[i] !== jess.depois[i] || jess.antes[i + 1] !== jess.depois[i + 1] || jess.antes[i + 2] !== jess.depois[i + 2]) mudou++;
  }
  check('calca da Jess muda de cor na Lava', calca > 400 && mudou === calca, mudou + '/' + calca);

  const nina = await folha('nina-vector', 'neon');
  let cabelo = 0, igual = 0;
  for (let p = 0, i = 0; p < nina.mm.length; p++, i += 4) {
    if (nina.mm[p] !== 1 || nina.antes[i + 3] < 40) continue;
    cabelo++;
    if (nina.antes[i] === nina.depois[i] && nina.antes[i + 1] === nina.depois[i + 1] && nina.antes[i + 2] === nina.depois[i + 2]) igual++;
  }
  check('cabelo da Nina Vector fica na Neon', cabelo > 200 && igual === cabelo, igual + '/' + cabelo);

  let pernaE = 0, mudouE = 0, pernaD = 0, mudouD = 0;
  for (let y = 160; y < 230; y++) for (let x = 90; x < 210; x++) {
    const p = y * 320 + x, i = p * 4;
    if (nina.antes[i + 3] < 40 || nina.mm[p] < 16) continue;
    const mudou = nina.antes[i] !== nina.depois[i] || nina.antes[i + 1] !== nina.depois[i + 1] || nina.antes[i + 2] !== nina.depois[i + 2];
    if (x < 150) { pernaE++; if (mudou) mudouE++; }
    else { pernaD++; if (mudou) mudouD++; }
  }
  check('as duas pernas da Nina Vector mudam de cor', pernaE > 200 && pernaD > 200 && mudouE === pernaE && mudouD === pernaD, mudouE + '/' + pernaE + ' e ' + mudouD + '/' + pernaD);
  console.log(falhas ? 'VAZAMENTO: ' + falhas + ' FALHA(S)' : 'VAZAMENTO: TUDO OK');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
