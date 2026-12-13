/* Vitrine e luta da skin Praia. Uso: node tools/skins_praia.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, loadImage } = require('canvas');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'skins');
const ART = '/opt/cursor/artifacts';

function boot() {
  const ctx = { console, Math, JSON, Date, Number, String, Object, Array, Set, Map, Uint8ClampedArray, setTimeout, Image: function Image() { this.complete = false; }, assetUrl: (u) => u };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/skins.js'), 'utf8') + '\n;globalThis.Skins=Skins;globalThis.SKINS=SKINS;', ctx, { filename: 'skins.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/engine/skin-fx.js'), 'utf8') + '\n;globalThis.SkinFx=SkinFx;', ctx, { filename: 'skin-fx.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/accessories.js'), 'utf8') + '\n;globalThis.ACC_LIST=ACC_LIST;globalThis.accPlacement=accPlacement;globalThis.ACC_DRAW_ORDER=ACC_DRAW_ORDER;', ctx, { filename: 'accessories.js' });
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

function celula(img, row, skinId, Skins) {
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
      g.drawImage(im, Math.round(pl.x), Math.round(pl.y), Math.round(pl.w), Math.round(pl.h));
    }
  };
  paint(accs.filter((a) => a.fit === 'back'));
  g.drawImage(cell, 0, 0);
  paint(accs.filter((a) => a.fit !== 'back'));
  return out;
}

(async () => {
  const ctx = boot();
  const { Skins, SKINS, SkinFx, ACC_LIST, accPlacement, ACC_DRAW_ORDER } = ctx;
  const api = { ACC_LIST, accPlacement, ACC_DRAW_ORDER };
  const pngs = {};
  for (const a of ACC_LIST) {
    const p = path.join(ROOT, a.src);
    if (fs.existsSync(p)) pngs[a.id] = await loadImage(p);
  }
  const dir = path.join(ROOT, 'assets/sprites');
  const folhas = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.png')).sort()) {
    const id = f.replace(/\.png$/, '');
    const skin = Skins.listFor(id).find((s) => s.praia);
    if (!skin) continue;
    folhas.push({ id, skin: skin.id, img: await loadImage(path.join(dir, f)) });
  }
  const cols = 8;
  const cw = 210, ch = 168;
  const rows = Math.ceil(folhas.length / cols);
  const grade = createCanvas(cols * cw + 24, rows * ch + 56);
  const gg = grade.getContext('2d');
  gg.fillStyle = '#12344a';
  gg.fillRect(0, 0, grade.width, grade.height);
  gg.fillStyle = '#f4f0e6';
  gg.font = 'bold 22px sans-serif';
  gg.fillText('Praia — idle e especial', 16, 32);
  folhas.forEach((folha, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 12 + col * cw, y = 48 + row * ch;
    gg.fillStyle = '#0c2434';
    gg.fillRect(x, y, cw - 8, ch - 8);
    const nRows = Math.floor(folha.img.height / 260);
    const idle = comAcc(celula(folha.img, 0, folha.skin, Skins), folha.skin, api, pngs, Skins);
    const esp = comAcc(celula(folha.img, nRows > 10 ? 10 : 0, folha.skin, Skins), folha.skin, api, pngs, Skins);
    gg.imageSmoothingEnabled = false;
    gg.drawImage(idle, 30, 0, 250, 210, x + 4, y + 4, 96, 80);
    gg.drawImage(esp, 30, 0, 250, 210, x + 100, y + 4, 96, 80);
    gg.fillStyle = '#ffb020';
    gg.font = '12px sans-serif';
    gg.fillText(folha.id, x + 8, y + ch - 18);
  });

  const rua = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-far.png'));
  const ruaM = await loadImage(path.join(ROOT, 'assets/maps/v21/rua-centro-noite-mid.png'));
  const abil = await loadImage(path.join(ROOT, 'assets/abilities/jess.png'));
  const luta = createCanvas(960, 540);
  const lg = luta.getContext('2d');
  lg.imageSmoothingEnabled = false;
  lg.drawImage(rua, 0, 0, 960, 540);
  lg.drawImage(ruaM, 0, 0, 960, 540);
  const elenco = ['t', 'jess', 'hora-morta', 'kernor'];
  for (const [i, fid] of elenco.entries()) {
    const folha = folhas.find((f) => f.id === fid);
    const spec = Skins.fxOf(folha.skin);
    const body = comAcc(celula(folha.img, Math.floor(folha.img.height / 260) > 10 ? 10 : 0, folha.skin, Skins), folha.skin, api, pngs, Skins);
    const x = 140 + i * 220;
    lg.drawImage(body, 20, 0, 280, 230, x - 70, 458 - 190, 150, 123);
    const shot = createCanvas(abil.width, abil.height);
    const sg = shot.getContext('2d');
    sg.drawImage(abil, 0, 0);
    const data = sg.getImageData(0, 0, shot.width, shot.height);
    SkinFx.recolorPixels(data.data, spec);
    sg.putImageData(data, 0, 0);
    const sx = x + 54, sy = 300;
    SkinFx.drawPraia(lg, sx, sy, 8, 4, spec);
    lg.drawImage(shot, 128, 0, 128, 128, sx - 24, sy - 24, 52, 52);
    lg.fillStyle = '#f4f0e6';
    lg.font = '14px sans-serif';
    lg.textAlign = 'center';
    lg.fillText(fid + ' · Praia', x, 78);
  }
  lg.textAlign = 'left';
  lg.fillStyle = 'rgba(8,6,12,0.72)';
  lg.fillRect(16, 16, 520, 28);
  lg.fillStyle = '#f4f0e6';
  lg.font = '16px sans-serif';
  lg.fillText('Praia — o especial sai com água, areia e bolhas', 28, 36);

  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(ART, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'praia.jpg'), grade.toBuffer('image/jpeg', { quality: 0.86 }));
  fs.writeFileSync(path.join(OUT, 'praia-luta.jpg'), luta.toBuffer('image/jpeg', { quality: 0.88 }));
  fs.writeFileSync(path.join(ART, 'praia.png'), grade.toBuffer('image/png'));
  fs.writeFileSync(path.join(ART, 'praia-luta.png'), luta.toBuffer('image/png'));
  console.log('praia', folhas.length, 'lutadores');
})().catch((e) => { console.error(e); process.exit(1); });
