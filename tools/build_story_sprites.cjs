/* Monta as folhas do T e da Hora Morta no formato do jogo (4 colunas x 15 poses, 320x260)
   a partir das artes de referência. O pixel sai da imagem; o fundo magenta/preto sai. */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const COLS = 4;
const ROWS = 15;
const FW = 320;
const FH = 260;
const FEET = 246;

function key(img, test) {
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, img.width, img.height);
  for (let i = 0; i < data.data.length; i += 4) {
    if (test(data.data[i], data.data[i + 1], data.data[i + 2])) data.data[i + 3] = 0;
  }
  g.putImageData(data, 0, 0);
  return c;
}

function bbox(c) {
  const g = c.getContext('2d');
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return { x: 0, y: 0, w: c.width, h: c.height };
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function slice(keyed, cols, rows) {
  const cw = Math.round(keyed.width / cols);
  const ch = Math.round(keyed.height / rows);
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = createCanvas(cw, ch);
      cell.getContext('2d').drawImage(keyed, c * cw, r * ch, cw, ch, 0, 0, cw, ch);
      out.push(cell);
    }
  }
  return out;
}

function place(ctx, cell, ox, oy, scaleY) {
  const b = bbox(cell);
  const sy = scaleY || 1;
  const sc = Math.min(250 / b.w, 220 / b.h) * sy;
  const w = b.w * sc;
  const hh = b.h * sc;
  const x = FW / 2 - w / 2 + (ox || 0);
  const y = FEET - hh + (oy || 0);
  ctx.drawImage(cell, b.x, b.y, b.w, b.h, x, y, w, hh);
}

const T_POSES = [
  [0, 0, 0, 0],
  [1, 2, 1, 2],
  [6, 6, 6, 6],
  [3, 3, 3, 3],
  [0, 4, 4, 0],
  [0, 5, 5, 0],
  [3, 4, 3, 4],
  [3, 5, 5, 3],
  [6, 4, 6, 4],
  [6, 5, 6, 5],
  [8, 8, 8, 8],
  [9, 9, 9, 9],
  [7, 7, 7, 7],
  [10, 10, 10, 10],
  [11, 11, 11, 11],
];

async function sheetT(src) {
  const img = await loadImage(src);
  const keyed = key(img, (r, g, b) => r > 160 && g < 100 && b > 80 && b < 210 && r > g + 50);
  const cells = slice(keyed, 4, 3);
  const sheet = createCanvas(COLS * FW, ROWS * FH);
  const ctx = sheet.getContext('2d');
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      ctx.save();
      ctx.translate(col * FW, row * FH);
      ctx.beginPath(); ctx.rect(0, 0, FW, FH); ctx.clip();
      const bob = row === 0 ? [ -2, 0, 2, 0][col] : (row === 2 ? -18 : 0);
      place(ctx, cells[T_POSES[row][col]], 0, bob, row === 3 || row === 6 || row === 7 ? 0.86 : 1);
      ctx.restore();
    }
  }
  return sheet;
}

async function sheetBoss(src) {
  const img = await loadImage(src);
  const keyed = key(img, (r, g, b) => r < 28 && g < 28 && b < 36);
  const sheet = createCanvas(COLS * FW, ROWS * FH);
  const ctx = sheet.getContext('2d');
  const poses = [
    [0, -2, 1], [6, 0, 1], [-8, -16, 1], [0, 8, 0.82],
    [12, 0, 1], [-10, 0, 1], [8, 4, 0.82], [0, 6, 0.82],
    [10, -16, 1], [-8, -16, 1], [0, -4, 1.04], [4, 2, 1],
    [0, 0, 0.96], [0, 20, 0.7], [0, -6, 1.05],
  ];
  for (let row = 0; row < ROWS; row++) {
    const [ox, oy, sy] = poses[row];
    for (let col = 0; col < COLS; col++) {
      ctx.save();
      ctx.translate(col * FW, row * FH);
      ctx.beginPath(); ctx.rect(0, 0, FW, FH); ctx.clip();
      const wob = (col % 2) ? 2 : -2;
      if (row === 13) ctx.translate(FW / 2, FH / 2), ctx.rotate(0.9), ctx.translate(-FW / 2, -FH / 2);
      place(ctx, keyed, ox + wob, oy, sy);
      ctx.restore();
    }
  }
  return sheet;
}

/* O peito não pode repetir a máscara sorridente. O relógio da cabeça fica. */
function tiraMascaraDoPeito(sheet) {
  const g = sheet.getContext('2d');
  const W = sheet.width;
  const H = sheet.height;
  const img = g.getImageData(0, 0, W, H);
  const d = img.data;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const ox = col * FW;
      const oy = row * FH;
      let x0 = FW, y0 = FH, x1 = 0, y1 = 0;
      for (let y = 0; y < FH; y++) {
        for (let x = 0; x < FW; x++) {
          const a = d[((oy + y) * W + (ox + x)) * 4 + 3];
          if (a > 40) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
      if (y1 <= y0) continue;
      const top = y0 + (y1 - y0) * 0.2;
      const bot = y0 + (y1 - y0) * 0.52;
      const cx = (x0 + x1) / 2;
      const meio = (x1 - x0) * 0.16;
      for (let y = 0; y < FH; y++) {
        if (y < top || y > bot) continue;
        for (let x = 0; x < FW; x++) {
          if (Math.abs(x - cx) > meio) continue;
          const i = ((oy + y) * W + (ox + x)) * 4;
          if (d[i + 3] > 40 && d[i] > 145 && d[i + 1] > 120) {
            d[i] = 32; d[i + 1] = 28; d[i + 2] = 34;
          }
        }
      }
    }
  }
  g.putImageData(img, 0, 0);
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const t = await sheetT(path.join(root, 'arte-fonte/historia/img/t_sprites.jpg'));
  const h = await sheetBoss(path.join(root, 'arte-fonte/historia/img/vilao_hora_morta.jpg'));
  tiraMascaraDoPeito(h);
  const dir = path.join(root, 'assets/sprites');
  fs.writeFileSync(path.join(dir, 't.png'), t.toBuffer('image/png'));
  fs.writeFileSync(path.join(dir, 'hora-morta.png'), h.toBuffer('image/png'));
  const story = path.join(root, 'assets/story');
  fs.mkdirSync(story, { recursive: true });
  fs.copyFileSync(path.join(root, 'arte-fonte/historia/img/ult_vazio_fundo.jpg'), path.join(story, 'vazio.jpg'));
  console.log('folhas', t.width, t.height, h.width, h.height);
}

main().catch((e) => { console.error(e); process.exit(1); });
