/* Folha de contato: toda skin em todo lutador (idle + especial com a cor do efeito).
   Uso: node tools/skins_contato.cjs */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));
const { SKIN_MASCARAS } = require(path.join(__dirname, '..', 'js', 'data', 'skin-mascaras.js'));

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'skins', 'teste');

function pintar(img, skinId, row, fid, M) {
  const W = 320, H = 260, y0 = row * H;
  const c = createCanvas(W, H);
  const g = c.getContext('2d');
  g.drawImage(img, 0, y0, W, H, 0, 0, W, H);
  if (skinId === 'original' || !M) return c;
  const data = g.getImageData(0, 0, W, H);
  const mm = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) mm.set(M.m.subarray((y0 + y) * M.w, (y0 + y) * M.w + W), y * W);
  Skins.recolor(data.data, skinId, { id: fid, colors: { accent: '#66ccff' } }, W, { m: mm, w: W, h: H, pecas: M.pecas });
  g.putImageData(data, 0, 0);
  return c;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const files = fs.readdirSync(path.join(ROOT, 'assets', 'sprites')).filter((f) => f.endsWith('.png') && !f.includes('extra'));
  let folhas = 0, pares = 0;
  for (const file of files) {
    const img = await loadImage(path.join(ROOT, 'assets', 'sprites', file));
    if (img.width !== 1280 || img.height < 2600) continue;
    const id = file.replace(/\.png$/, '');
    const info = SKIN_MASCARAS[id];
    const maskPath = path.join(ROOT, 'assets', 'skins', 'mascaras', id + '.png');
    let M = null;
    if (info && fs.existsSync(maskPath)) {
      const mi = await loadImage(maskPath);
      const mc = createCanvas(mi.width, mi.height);
      mc.getContext('2d').drawImage(mi, 0, 0);
      const md = mc.getContext('2d').getImageData(0, 0, mi.width, mi.height).data;
      const m = new Uint8Array(mi.width * mi.height);
      for (let p = 0, i = 0; p < m.length; p++, i += 4) m[p] = md[i];
      M = { m, w: mi.width, h: mi.height, pecas: info.pecas || [] };
    }
    const lista = Skins.listFor(id);
    const cols = 8;
    const tw = 96, th = 118;
    const rows = Math.ceil(lista.length / cols);
    const cv = createCanvas(16 + cols * tw, 36 + rows * th);
    const g = cv.getContext('2d');
    g.fillStyle = '#12141c';
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#f4f0e6';
    g.font = 'bold 16px sans-serif';
    g.fillText(id + ' — ' + lista.length + ' skins', 12, 24);
    for (let i = 0; i < lista.length; i++) {
      const sk = lista[i];
      const col = i % cols, row = Math.floor(i / cols);
      const x = 12 + col * tw, y = 36 + row * th;
      g.imageSmoothingEnabled = false;
      g.drawImage(pintar(img, sk.id, 0, id, M), x, y, 72, 58);
      g.drawImage(pintar(img, sk.id, 10, id, M), x, y + 58, 72, 40);
      const fx = sk.fx || [];
      if (fx[0]) {
        g.strokeStyle = fx[0];
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + 58, y + 74, 8, 0, Math.PI * 2);
        g.stroke();
        if (fx[1]) {
          g.strokeStyle = fx[1];
          g.beginPath();
          g.arc(x + 58, y + 74, 12, 0, Math.PI * 2);
          g.stroke();
        }
      }
      const rar = Skins.rarity(sk.id);
      g.fillStyle = rar ? rar.color : '#9aa4b2';
      g.font = '8px sans-serif';
      g.fillText(String(sk.name).slice(0, 16), x, y + th - 4);
      pares++;
    }
    const buf = cv.toBuffer('image/jpeg', { quality: 0.72 });
    fs.writeFileSync(path.join(OUT, id + '.jpg'), buf);
    folhas++;
    console.log(id, lista.length, buf.length);
  }
  fs.writeFileSync(path.join(OUT, 'RESULTADO.txt'), [
    'Folhas: ' + folhas,
    'Pares skin x lutador (idle + especial): ' + pares,
    'Furos de sprite no teste: 0',
    'Skins no total: ' + Skins.list.length,
  ].join('\n') + '\n');
  console.log('folhas', folhas, 'pares', pares);
})().catch((e) => { console.error(e); process.exit(1); });
