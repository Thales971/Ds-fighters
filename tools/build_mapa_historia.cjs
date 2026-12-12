/* Mapa 2.5D do capítulo 1 a partir da maquete (Ato I) e do fundo do vazio.
   Os quatro climas são a mesma arte, com a cor de cada ato. O chibi sai da folha magenta. */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const W = 2000;
const H = 1280;

const NOMES = [
  'Terminal de ônibus', 'Café da madrugada', 'Oficina SENAI', 'Datacenter', 'Telhado da escola', 'Prédio do T',
  'Ginásio da quadra', 'Rua da casa queimada', 'Estúdio pixel', 'Quadra de areia', 'Ponte do rio', 'Antena do morro', 'Biblioteca noturna', 'Oficina dourada', 'Cadeira vazia',
  'Terminal sem letreiros', 'Pista de skate', 'Ponto de ônibus 3:33', 'Ponto na chuva', 'Telhado invertido', 'Centro vazio', 'Quarto do T', 'Sala de deploy', 'Oficina às 3:33',
  'Pátio do SESI', 'Biblioteca reorganizada', 'Represa dos relógios', 'Telhado no Fim do Mundo', 'Quarto 3:33 Infinito',
  'Terminal ao nascer do sol',
];

function nos() {
  const out = [];
  const push = (i, x, y, act) => out.push({
    id: i + 1, x, y, act, nome: NOMES[i],
    memoria: i + 1 === 14 || i + 1 === 19 || i + 1 === 24,
    chefe: i + 1 === 29,
  });
  for (let i = 0; i < 6; i++) push(i, 160 + i * 210, 1080, 1);
  for (let i = 0; i < 9; i++) push(6 + i, 1680 - i * 170, 610, 2);
  for (let i = 0; i < 9; i++) push(15 + i, 180 + i * 180, 390, 3);
  for (let i = 0; i < 5; i++) push(24 + i, 360 + i * 240, 150, 4);
  push(29, 160, 960, 1);
  return out;
}

function grade(ctx, img, x, y, w, h, tint, op) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = op;
  ctx.fillStyle = tint;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function keyMagenta(img) {
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, img.width, img.height);
  for (let i = 0; i < data.data.length; i += 4) {
    const r = data.data[i], gv = data.data[i + 1], b = data.data[i + 2];
    if (r > 160 && gv < 100 && b > 80 && b < 210 && r > gv + 50) data.data[i + 3] = 0;
  }
  g.putImageData(data, 0, 0);
  return c;
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const mapa = await loadImage(path.join(root, 'arte-fonte/historia/img/mapa_mundo_ato1.jpg'));
  const vazio = await loadImage(path.join(root, 'arte-fonte/historia/img/ult_vazio_fundo.jpg'));
  const chibi = await loadImage(path.join(root, 'arte-fonte/historia/img/t_chibi_mapa.jpg'));
  const c = createCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#1c2834';
  g.fillRect(0, 0, W, H);
  g.drawImage(vazio, 0, 0, W, 300);
  g.save();
  g.globalAlpha = 0.28;
  g.fillStyle = '#6a1020';
  g.fillRect(0, 0, W, 300);
  g.restore();
  grade(g, mapa, 0, 280, W, 220, '#0c1020', 0.5);
  grade(g, mapa, 0, 500, W, 220, '#c47a3a', 0.22);
  grade(g, mapa, 0, 720, 1500, 560, '#9eb4c4', 0.12);
  g.drawImage(mapa, 900, 0, 380, 260, 1640, 20, 320, 220);

  const nodes = nos();
  g.strokeStyle = 'rgba(232,220,200,0.85)';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  nodes.forEach((n, i) => { if (i === 0) g.moveTo(n.x, n.y); else g.lineTo(n.x, n.y); });
  g.stroke();
  nodes.forEach((n) => {
    g.beginPath();
    g.fillStyle = '#d7fff8';
    g.arc(n.x, n.y, 16, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#7ee0ff';
    g.lineWidth = 4;
    g.stroke();
  });

  const story = path.join(root, 'assets/story');
  fs.mkdirSync(story, { recursive: true });
  fs.writeFileSync(path.join(story, 'mapa.png'), c.toBuffer('image/png'));
  const keyed = keyMagenta(chibi);
  fs.writeFileSync(path.join(story, 't-chibi.png'), keyed.toBuffer('image/png'));
  fs.writeFileSync(path.join(story, 'mapa-nos.json'), JSON.stringify({ w: W, h: H, nos: nodes, cap2: { x: 1760, y: 120, nome: 'Capítulo 2 — em breve' } }, null, 2));
  console.log('mapa', nodes.length, 'nos');
}

main().catch((e) => { console.error(e); process.exit(1); });
