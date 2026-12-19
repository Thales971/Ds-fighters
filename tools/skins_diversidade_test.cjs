#!/usr/bin/env node
/* Duas skins visiveis do mesmo lutador nao podem ficar praticamente iguais.
   Compara a cor media da roupa no idle, a textura e o acessorio.
   Uso: node tools/skins_diversidade_test.cjs */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));
const { SKIN_MASCARAS } = require(path.join(__dirname, '..', 'js', 'data', 'skin-mascaras.js'));

const ROOT = path.join(__dirname, '..');
let ok = 0, falhas = 0;
const check = (nome, cond, info) => {
  if (cond) ok++;
  else { falhas++; console.log('FALHA ' + nome + (info !== undefined ? ' — ' + info : '')); }
};

function mascara(id, img) {
  const info = SKIN_MASCARAS[id];
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data;
  const m = new Uint8Array(img.width * img.height);
  for (let p = 0, i = 0; p < m.length; p++, i += 4) m[p] = d[i];
  return { m, w: img.width, h: img.height, pecas: info.pecas || [] };
}

function assinatura(sheet, M, skinId, def) {
  const W = 320, H = 260;
  const c = createCanvas(W, H);
  const g = c.getContext('2d');
  g.drawImage(sheet, 0, 0, W, H, 0, 0, W, H);
  const data = g.getImageData(0, 0, W, H);
  const mm = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) mm.set(M.m.subarray(y * M.w, y * M.w + W), y * W);
  if (skinId !== 'original') Skins.recolor(data.data, skinId, def, W, { m: mm, w: W, h: H, pecas: M.pecas });
  let r = 0, gv = 0, b = 0, n = 0;
  for (let p = 0, i = 0; p < mm.length; p++, i += 4) {
    if (data.data[i + 3] < 40 || mm[p] < 16) continue;
    r += data.data[i]; gv += data.data[i + 1]; b += data.data[i + 2]; n++;
  }
  const sk = Skins.get(skinId);
  return {
    id: skinId,
    r: n ? r / n : 0, g: n ? gv / n : 0, b: n ? b / n : 0,
    tex: (sk && (sk.tex || sk.rar)) || '',
    acc: ((sk && sk.acc) || []).slice().sort().join(','),
  };
}

function dist(a, b) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

(async () => {
  const lutadores = ['du', 'jess', 'kira', 'stack', 'backend', 'guarda-digital', 'scrum', 'nina-vector', 'java', 'dev-senior', 'maximilian', 'grika'];
  for (const fid of lutadores) {
    const sheet = await loadImage(path.join(ROOT, 'assets', 'sprites', fid + '.png'));
    const maskImg = await loadImage(path.join(ROOT, 'assets', 'skins', 'mascaras', fid + '.png'));
    const M = mascara(fid, maskImg);
    const lista = Skins.listFor(fid).filter((s) => s.id !== 'original');
    const sigs = lista.map((s) => assinatura(sheet, M, s.id, { id: fid, colors: { accent: '#66ccff' } }));
    let pior = null;
    for (let i = 0; i < sigs.length; i++) {
      for (let j = i + 1; j < sigs.length; j++) {
        const d = dist(sigs[i], sigs[j]);
        const mesmoVisual = sigs[i].tex === sigs[j].tex && sigs[i].acc === sigs[j].acc;
        if (mesmoVisual && d < 14 && (!pior || d < pior.d)) pior = { a: sigs[i].id, b: sigs[j].id, d };
      }
    }
    check(fid + ': skins visiveis nao ficam quase iguais', !pior, pior && (pior.a + ' ~ ' + pior.b + ' dist ' + pior.d.toFixed(1)));
  }
  console.log(falhas ? 'DIVERSIDADE: ' + falhas + ' FALHA(S) (' + ok + ' ok)' : 'DIVERSIDADE: TUDO OK (' + ok + ' checks)');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
