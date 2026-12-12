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
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cell, b.x, b.y, b.w, b.h, x, y, w, hh);
}

/* Deitada, inteira dentro da célula. A rotação antiga cortava metade do corpo. */
function placeKo(ctx, cell) {
  const b = bbox(cell);
  const sc = Math.min(300 / b.h, 150 / b.w);
  const vw = b.h * sc;
  const vh = b.w * sc;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate((FW - vw) / 2 + vw / 2, FEET - vh / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(cell, b.x, b.y, b.w, b.h, -(b.w * sc) / 2, -(b.h * sc) / 2, b.w * sc, b.h * sc);
  ctx.restore();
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

/* O fundo preto sai por enchimento a partir da borda. Um corte por
   escuridão comia o casaco, e o redimensionamento com suavização
   deixava o corpo meio transparente. */
function floodKey(img) {
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const imgd = g.getImageData(0, 0, c.width, c.height);
  const d = imgd.data;
  const W = c.width;
  const H = c.height;
  const isBg = (i) => {
    const r = d[i], gg = d[i + 1], b = d[i + 2];
    const mx = Math.max(r, gg, b);
    const mn = Math.min(r, gg, b);
    return d[i + 3] !== 0 && mx < 30 && (mx - mn) < 14;
  };
  const seen = new Uint8Array(W * H);
  const q = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const p = y * W + x;
    if (seen[p] || !isBg(p * 4)) return;
    seen[p] = 1;
    q.push(p);
  };
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (q.length) {
    const p = q.pop();
    const x = p % W;
    const y = (p / W) | 0;
    d[p * 4 + 3] = 0;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  g.putImageData(imgd, 0, 0);
  return c;
}

/* A máscara branca e os cacos azuis do peito viram a camisa de baixo.
   O relógio da cabeça fica. */
function tiraMascaraDoPeito(c) {
  const g = c.getContext('2d');
  const imgd = g.getImageData(0, 0, c.width, c.height);
  const d = imgd.data;
  const W = c.width;
  const H = c.height;
  const x0 = 340;
  const x1 = 490;
  const y0 = 280;
  const y1 = 430;
  const camisa = (x, y) => {
    const yy = Math.min(H - 1, y + 150);
    const i = (yy * W + x) * 4;
    if (d[i + 3] > 200 && d[i] < 210) return [d[i], d[i + 1], d[i + 2]];
    return [168, 164, 160];
  };
  const emblema = (i) => {
    if (d[i + 3] === 0) return false;
    const r = d[i], gg = d[i + 1], b = d[i + 2];
    const clara = r > 185 && gg > 170 && b > 150;
    const caco = b > r + 8 && b > 70 && r < 190;
    return clara || caco;
  };
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * W + x) * 4;
      if (!emblema(i)) continue;
      const [r, gg, b] = camisa(x, y);
      d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  /* As linhas escuras do sorriso ficam no meio do que era o rosto. */
  for (let y = 320; y <= 390; y++) {
    for (let x = 385; x <= 445; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3] === 0) continue;
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      if (r < 90 && gg < 80 && b < 90) {
        const [cr, cg, cb] = camisa(x, y);
        d[i] = cr; d[i + 1] = cg; d[i + 2] = cb;
      }
    }
  }
  g.putImageData(imgd, 0, 0);
}

function solida(sheet) {
  const g = sheet.getContext('2d');
  const img = g.getImageData(0, 0, sheet.width, sheet.height);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 16 ? 255 : 0;
  g.putImageData(img, 0, 0);
}

async function sheetBoss(src) {
  const img = await loadImage(src);
  const keyed = floodKey(img);
  tiraMascaraDoPeito(keyed);
  const sheet = createCanvas(COLS * FW, ROWS * FH);
  const ctx = sheet.getContext('2d');
  /* idle, walk, jump, crouch, punch, kick, cpunch, ckick, jpunch, jkick, special, hit, block, ko, win */
  const poses = [
    [0, 0, 1], [4, 0, 1], [0, -18, 1], [0, 0, 0.78],
    [8, 0, 1], [-8, 0, 1], [0, 0, 0.78], [0, 0, 0.78],
    [6, -18, 1], [-6, -18, 1], [0, 0, 1], [0, 0, 0.92],
    [0, 0, 0.96], [0, 0, 1], [0, 0, 1],
  ];
  for (let row = 0; row < ROWS; row++) {
    const [ox, oy, sy] = poses[row];
    for (let col = 0; col < COLS; col++) {
      ctx.save();
      ctx.translate(col * FW, row * FH);
      ctx.beginPath();
      ctx.rect(0, 0, FW, FH);
      ctx.clip();
      if (row === 13) placeKo(ctx, keyed);
      else place(ctx, keyed, ox + ((col % 2) ? 3 : -3), oy, sy);
      ctx.restore();
    }
  }
  solida(sheet);
  return sheet;
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const t = await sheetT(path.join(root, 'arte-fonte/historia/img/t_sprites.jpg'));
  const h = await sheetBoss(path.join(root, 'arte-fonte/historia/img/vilao_hora_morta.jpg'));
  const dir = path.join(root, 'assets/sprites');
  fs.writeFileSync(path.join(dir, 't.png'), t.toBuffer('image/png'));
  fs.writeFileSync(path.join(dir, 'hora-morta.png'), h.toBuffer('image/png'));
  const story = path.join(root, 'assets/story');
  fs.mkdirSync(story, { recursive: true });
  fs.copyFileSync(path.join(root, 'arte-fonte/historia/img/ult_vazio_fundo.jpg'), path.join(story, 'vazio.jpg'));
  console.log('folhas', t.width, t.height, h.width, h.height);
}

main().catch((e) => { console.error(e); process.exit(1); });
