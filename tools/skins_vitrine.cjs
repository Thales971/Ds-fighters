/* Gera as fotos de exemplo das skins em docs/skins/.
   Uso: node tools/skins_vitrine.cjs */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { SKINS, Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'skins');
const ART = '/opt/cursor/artifacts';

function celula(img, skinId) {
  const W = 320, H = 260;
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, W, H);
  Skins.recolor(data.data, skinId, { colors: { accent: '#66ccff' } }, W);
  const out = createCanvas(W, H);
  out.getContext('2d').putImageData(data, 0, 0);
  return out;
}

function grade(titulo, skins, img, cols) {
  const cw = 150, ch = 168, pad = 16;
  const rows = Math.ceil(skins.length / cols);
  const c = createCanvas(pad * 2 + cols * cw, 48 + pad + rows * ch);
  const g = c.getContext('2d');
  g.fillStyle = '#12141c';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#f4f0e6';
  g.font = 'bold 22px sans-serif';
  g.fillText(titulo, pad, 32);
  skins.forEach((sk, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = pad + col * cw, y = 48 + row * ch;
    g.fillStyle = '#1c2030';
    g.fillRect(x, y, cw - 8, ch - 8);
    const cell = celula(img, sk.id);
    g.imageSmoothingEnabled = false;
    g.drawImage(cell, 70, 8, 180, 146, x + 8, y + 4, 120, 98);
    const rar = Skins.rarity(sk.id);
    g.fillStyle = rar ? rar.color : '#9aa4b2';
    g.font = 'bold 13px sans-serif';
    g.fillText(sk.name, x + 8, y + ch - 28);
    g.font = '11px sans-serif';
    g.fillStyle = '#c8c2b4';
    g.fillText(rar ? rar.name : '', x + 8, y + ch - 12);
  });
  return c;
}

function luta(fundo, a, b, nomeA, nomeB) {
  const c = createCanvas(960, 540);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(fundo, 0, 0, 960, 540);
  const blit = (cell, x) => g.drawImage(cell, 0, 0, 320, 260, x - 160, 458 - 246, 320, 260);
  blit(a, 300);
  blit(b, 660);
  g.fillStyle = 'rgba(8,6,12,0.72)';
  g.fillRect(24, 16, 420, 36);
  g.fillStyle = '#f4f0e6';
  g.font = '16px sans-serif';
  g.fillText(nomeA + '  ×  ' + nomeB, 36, 40);
  return c;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(ART, { recursive: true });
  const jess = await loadImage(path.join(ROOT, 'assets/sprites/jess.png'));
  const t = await loadImage(path.join(ROOT, 'assets/sprites/t.png'));
  const hora = await loadImage(path.join(ROOT, 'assets/sprites/hora-morta.png'));
  const kernor = await loadImage(path.join(ROOT, 'assets/sprites/kernor.png'));
  const rua = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-far.png'));
  const ruaM = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-mid.png'));
  const palco = createCanvas(rua.width, rua.height);
  const pg = palco.getContext('2d');
  pg.drawImage(rua, 0, 0);
  pg.drawImage(ruaM, 0, 0);

  const por = (rar) => SKINS.filter((s) => s.rar === rar);
  const salvar = (c, nome) => {
    const buf = c.toBuffer('image/jpeg', { quality: 0.86 });
    fs.writeFileSync(path.join(OUT, nome), buf);
    fs.writeFileSync(path.join(ART, nome.replace('.jpg', '.png')), c.toBuffer('image/png'));
  };
  salvar(grade('Comuns — só a cor', por('comum'), jess, 5), 'vitrine-comum.jpg');
  salvar(grade('Super-comuns — cor e habilidade', por('super-comum'), jess, 4), 'vitrine-super.jpg');
  salvar(grade('Raras — traje de ficção', por('rara'), jess, 4), 'vitrine-rara.jpg');
  salvar(grade('Ultra raras — duas cores de efeito', por('ultra-rara').filter((s) => s.id !== 'presidente'), jess, 5), 'vitrine-ultra.jpg');
  salvar(grade('Míticas — textura, fala e efeito', por('mitica'), jess, 4), 'miticas-vitrine.jpg');

  const elenco = createCanvas(960, 420);
  const eg = elenco.getContext('2d');
  eg.fillStyle = '#12141c';
  eg.fillRect(0, 0, 960, 420);
  eg.fillStyle = '#f4f0e6';
  eg.font = 'bold 22px sans-serif';
  eg.fillText('T, Hora Morta e Kernor no traje Dragão', 24, 36);
  const trio = [
    [t, 'T'],
    [hora, 'Hora Morta'],
    [kernor, 'Kernor'],
  ];
  trio.forEach(([img, nome], i) => {
    const cell = celula(img, 'dragao');
    eg.imageSmoothingEnabled = false;
    eg.drawImage(cell, 40, 10, 240, 195, 40 + i * 310, 60, 240, 195);
    eg.fillStyle = '#ffb020';
    eg.font = '18px sans-serif';
    eg.fillText(nome, 40 + i * 310, 290);
  });
  salvar(elenco, 'elenco-novo.jpg');

  const efeitos = createCanvas(960, 540);
  const fg = efeitos.getContext('2d');
  fg.imageSmoothingEnabled = false;
  fg.drawImage(palco, 0, 0, 960, 540);
  const demos = [
    ['lava', 1, 160],
    ['zumbi', 2, 360],
    ['robo', 3, 560],
    ['dragao', 4, 760],
  ];
  demos.forEach(([id, tier, x]) => {
    const sk = Skins.get(id);
    const cell = celula(jess, id);
    fg.drawImage(cell, 0, 0, 320, 260, x - 70, 458 - 200, 160, 130);
    fg.save();
    fg.globalCompositeOperation = 'lighter';
    const cores = sk.fx || ['#fff'];
    fg.strokeStyle = cores[0];
    fg.lineWidth = tier >= 3 ? 4 : 2;
    fg.beginPath();
    fg.arc(x, 300, 18 + tier * 8, 0, Math.PI * 2);
    fg.stroke();
    if (tier >= 3) {
      fg.strokeStyle = cores[1] || cores[0];
      fg.beginPath();
      fg.arc(x, 300, 36 + tier * 6, 0, Math.PI * 2);
      fg.stroke();
    }
    if (tier >= 4) {
      fg.fillStyle = cores[0];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        fg.fillRect(x + Math.cos(a) * 48 - 2, 250 + Math.sin(a) * 28 - 2, 4, 4);
      }
    }
    fg.restore();
    const rar = Skins.rarity(id);
    fg.fillStyle = rar.color;
    fg.font = 'bold 14px sans-serif';
    fg.textAlign = 'center';
    fg.fillText(rar.name, x, 80);
    fg.fillStyle = '#f4f0e6';
    fg.font = '13px sans-serif';
    fg.fillText(sk.name, x, 98);
  });
  fg.textAlign = 'left';
  salvar(efeitos, 'efeitos-raridade.jpg');

  const lutaCv = luta(palco, celula(t, 'dragao'), celula(hora, 'original'), 'T · Dragão', 'Hora Morta · original');
  const lg = lutaCv.getContext('2d');
  lg.save();
  lg.globalCompositeOperation = 'lighter';
  lg.strokeStyle = '#e23a12';
  lg.lineWidth = 5;
  lg.beginPath();
  lg.arc(470, 340, 54, 0, Math.PI * 2);
  lg.stroke();
  lg.strokeStyle = '#7ad0ff';
  lg.beginPath();
  lg.arc(470, 340, 86, 0, Math.PI * 2);
  lg.stroke();
  lg.fillStyle = '#e23a12';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    lg.fillRect(470 + Math.cos(a) * 70, 340 + Math.sin(a) * 36, 5, 5);
  }
  lg.restore();
  salvar(lutaCv, 'efeitos-luta-nova.jpg');
  console.log('vitrines em docs/skins/');
})().catch((e) => { console.error(e); process.exit(1); });
