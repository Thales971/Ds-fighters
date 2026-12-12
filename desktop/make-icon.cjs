/* Gera desktop/build/icon.ico a partir do ícone do jogo (PNG dentro do ICO,
   tamanhos que o Windows e o NSIS usam). Sem certificado e sem ferramenta extra. */
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const ROOT = path.resolve(__dirname, '..');
const srcPath = path.join(ROOT, 'assets', 'share', 'icon-512.png');
const outPath = path.join(__dirname, 'build', 'icon.ico');
const SIZES = [16, 32, 48, 256];

function resize(src, size) {
  const dst = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y++) {
    const sy = Math.min(src.height - 1, Math.floor(y * src.height / size));
    for (let x = 0; x < size; x++) {
      const sx = Math.min(src.width - 1, Math.floor(x * src.width / size));
      const si = (sy * src.width + sx) << 2;
      const di = (y * size + x) << 2;
      dst.data[di] = src.data[si];
      dst.data[di + 1] = src.data[si + 1];
      dst.data[di + 2] = src.data[si + 2];
      dst.data[di + 3] = src.data[si + 3];
    }
  }
  return PNG.sync.write(dst);
}

function toIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = Buffer.alloc(16 * pngs.length);
  let offset = 6 + entries.length;
  pngs.forEach((png, i) => {
    const size = SIZES[i];
    const at = i * 16;
    entries.writeUInt8(size >= 256 ? 0 : size, at);
    entries.writeUInt8(size >= 256 ? 0 : size, at + 1);
    entries.writeUInt16LE(1, at + 4);
    entries.writeUInt16LE(32, at + 6);
    entries.writeUInt32LE(png.length, at + 8);
    entries.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, entries, ...pngs]);
}

const src = PNG.sync.read(fs.readFileSync(srcPath));
const pngs = SIZES.map((size) => resize(src, size));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, toIco(pngs));
console.log('icone', outPath, fs.statSync(outPath).size);
