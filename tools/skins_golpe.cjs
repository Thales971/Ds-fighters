/* Foto de luta com o especial saindo, uma faixa por raridade e as oito
   míticas com o efeito temático no golpe. Uso: node tools/skins_golpe.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, loadImage } = require('canvas');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'skins');
const ART = '/opt/cursor/artifacts';

function load(file, tail) {
  const ctx = { console, Math, JSON, Date, Number, String, Object, Array, Set, Map, Uint8ClampedArray, setTimeout, Image: function Image() { this.complete = false; }, assetUrl: (u) => u };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8') + (tail || ''), ctx, { filename: file });
  return ctx;
}

function caixa(canvas) {
  const W = 320, H = 260;
  const d = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  let top = -1;
  const rows = [];
  for (let y = 0; y < H; y++) {
    let mn = -1, mx = -1, cnt = 0;
    for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (mn < 0) mn = x; mx = x; cnt++; }
    if (top < 0 && cnt >= 4) top = y;
    if (top >= 0) rows.push(cnt ? { w: mx - mn + 1, c: (mn + mx) / 2 } : null);
    if (top >= 0 && y > top + 30) break;
  }
  const band = rows.slice(6, 26).filter(Boolean);
  if (top < 0 || band.length < 4) return { x: 160, y: 40, w: 46, h: 53 };
  const ws = band.map((r) => r.w).sort((a, b) => a - b);
  const w = Math.max(18, Math.min(90, ws[Math.floor(ws.length * 0.25)]));
  const narrow = band.filter((r) => r.w <= w * 1.25).map((r) => r.c).sort((a, b) => a - b);
  return { x: narrow.length ? narrow[Math.floor(narrow.length / 2)] : 160, y: top, w, h: w * 1.15 };
}

function recolorCell(img, skinId, Skins, row) {
  const FW = 320, FH = 260;
  const c = createCanvas(FW, FH);
  const g = c.getContext('2d');
  g.drawImage(img, 0, row * FH, FW, FH, 0, 0, FW, FH);
  const data = g.getImageData(0, 0, FW, FH);
  Skins.recolor(data.data, skinId, { colors: { accent: '#66ccff' } }, FW);
  g.putImageData(data, 0, 0);
  return c;
}

function comAcc(cell, skinId, api, pngs, Skins) {
  const accs = (Skins.accFor(skinId) || []).map((id) => api.ACC_LIST.find((a) => a.id === id)).filter(Boolean);
  if (!accs.length) return cell;
  const order = api.ACC_DRAW_ORDER || [];
  accs.sort((p, q) => order.indexOf(p.fit) - order.indexOf(q.fit));
  const box = caixa(cell);
  const out = createCanvas(cell.width, cell.height);
  const g = out.getContext('2d');
  g.imageSmoothingEnabled = false;
  const paint = (lista) => {
    for (const acc of lista) {
      const im = pngs[acc.id];
      if (!im) continue;
      const pl = api.accPlacement(acc, box, 1, im.width, im.height);
      if (acc.id === 'barras-holo') g.globalAlpha = 0.45;
      g.drawImage(im, Math.round(pl.x), Math.round(pl.y), Math.round(pl.w), Math.round(pl.h));
      g.globalAlpha = 1;
    }
  };
  paint(accs.filter((a) => a.fit === 'back'));
  g.drawImage(cell, 0, 0);
  paint(accs.filter((a) => a.fit !== 'back'));
  return out;
}

function tiro(img, spec, SkinFx) {
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  SkinFx.recolorPixels(data.data, spec);
  g.putImageData(data, 0, 0);
  return c;
}

function rastro(g, x, y, tier, c1, c2) {
  if (tier < 2) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
    const n = tier >= 3 ? 6 : 4;
  for (let k = 1; k <= n; k++) {
    g.globalAlpha = 0.9 - k * 0.1;
    g.fillStyle = tier >= 3 && k % 2 ? c2 : c1;
    const s = tier >= 3 ? 7 : 5;
    g.fillRect(x - 16 * k, y - s / 2 + (k % 2 ? 6 : -6), s, s);
  }
  if (tier >= 3) {
    g.globalAlpha = 0.35;
    g.strokeStyle = c2;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x + 28, y, 18, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c1;
    g.beginPath();
    g.arc(x + 28, y, 10, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

(async () => {
  const boot = load('js/data/skins.js', '\n;globalThis.Skins=Skins;');
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/engine/skin-fx.js'), 'utf8') + '\n;globalThis.SkinFx=SkinFx;', boot, { filename: 'js/engine/skin-fx.js' });
  const api = load('js/data/accessories.js', '\n;globalThis.ACC_LIST=ACC_LIST;globalThis.accPlacement=accPlacement;globalThis.ACC_DRAW_ORDER=ACC_DRAW_ORDER;');
  const { Skins, SkinFx } = boot;
  const pngs = {};
  for (const a of api.ACC_LIST) {
    const p = path.join(ROOT, a.src);
    if (fs.existsSync(p)) pngs[a.id] = await loadImage(p);
  }
  const jess = await loadImage(path.join(ROOT, 'assets/sprites/jess.png'));
  const abil = await loadImage(path.join(ROOT, 'assets/abilities/jess.png'));
  const rua = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-far.png'));
  const ruaM = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-mid.png'));

  const cols = 4;
  const pw = 320, ph = 300;
  const faixas = [
    { titulo: 'Por raridade — o especial sai recolorido', ids: ['lava', 'pirata', 'robo', 'fenix'] },
    { titulo: 'Míticas — o golpe tem o tema da skin', ids: ['fenix', 'dragao', 'sereia', 'holograma'] },
    { titulo: 'Míticas — areia, névoa, estrelas e garras', ids: ['farao', 'espectro', 'cosmico', 'lobisomem'] },
  ];
  const c = createCanvas(cols * pw, faixas.length * ph + 8);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;

  faixas.forEach((faixa, row) => {
    const y0 = row * ph;
    g.drawImage(rua, 0, 0, rua.width, rua.height, 0, y0, c.width, ph);
    g.drawImage(ruaM, 0, 0, ruaM.width, ruaM.height, 0, y0, c.width, ph);
    g.fillStyle = 'rgba(8,6,12,0.72)';
    g.fillRect(12, y0 + 10, 620, 28);
    g.fillStyle = '#f4f0e6';
    g.font = 'bold 16px sans-serif';
    g.fillText(faixa.titulo, 22, y0 + 30);
    faixa.ids.forEach((id, i) => {
      const sk = Skins.get(id);
      const spec = Skins.fxOf(id);
      const x = i * pw + pw / 2;
      const feet = y0 + ph - 28;
      const body = comAcc(recolorCell(jess, id, Skins, 10), id, api, pngs, Skins);
      g.drawImage(body, 40, 8, 240, 195, x - 78, feet - 158, 156, 127);
      const shot = tiro(abil, spec, SkinFx);
      const sx = x + 48, sy = feet - 100;
      rastro(g, sx - 6, sy, spec.tier, spec.c1, spec.c2);
      if (spec.tier >= 4) SkinFx.drawTema(g, sx - 8, sy, 8, 6, spec, SkinFx.estilo(id));
      /* celula 1 da folha: a esfera verde, que a recoloracao pinta na cor da skin */
      g.drawImage(shot, 128, 0, 128, 128, sx - 22, sy - 22, 52, 52);
      const rar = Skins.rarity(id);
      g.fillStyle = rar.color;
      g.font = 'bold 13px sans-serif';
      g.textAlign = 'center';
      g.fillText(sk.name, x, y0 + ph - 8);
      g.textAlign = 'left';
    });
  });

  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(ART, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'efeitos-golpe.jpg'), c.toBuffer('image/jpeg', { quality: 0.88 }));
  fs.writeFileSync(path.join(ART, 'efeitos-golpe.png'), c.toBuffer('image/png'));
  console.log('efeitos-golpe em docs/skins/');
})().catch((e) => { console.error(e); process.exit(1); });
