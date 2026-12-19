/* Gera as fotos de exemplo das skins em docs/skins/.
   Uso: node tools/skins_vitrine.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, loadImage } = require('canvas');
const { SKINS, Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));
const { SKIN_MASCARAS } = require(path.join(__dirname, '..', 'js', 'data', 'skin-mascaras.js'));

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'skins');
const ART = '/opt/cursor/artifacts';

const mascaras = {};
async function mascaraDe(fid) {
  if (mascaras[fid]) return mascaras[fid];
  const info = SKIN_MASCARAS[fid];
  const img = await loadImage(path.join(ROOT, 'assets', 'skins', 'mascaras', fid + '.png'));
  const c = createCanvas(img.width, img.height);
  c.getContext('2d').drawImage(img, 0, 0);
  const d = c.getContext('2d').getImageData(0, 0, img.width, img.height).data;
  const m = new Uint8Array(img.width * img.height);
  for (let p = 0, i = 0; p < m.length; p++, i += 4) m[p] = d[i];
  mascaras[fid] = { m, w: img.width, h: img.height, pecas: (info && info.pecas) || [] };
  return mascaras[fid];
}

function celula(img, skinId, fid, M) {
  const W = 320, H = 260;
  const c = createCanvas(img.width, img.height);
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, W, H);
  if (skinId !== 'original' && M) {
    const mm = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) mm.set(M.m.subarray(y * M.w, y * M.w + W), y * W);
    Skins.recolor(data.data, skinId, { id: fid, colors: { accent: '#66ccff' } }, W, { m: mm, w: W, h: H, pecas: M.pecas });
  }
  const out = createCanvas(W, H);
  out.getContext('2d').putImageData(data, 0, 0);
  return out;
}

function accApi() {
  const ctx = { console, Math, Image: function Image() { this.complete = false; }, assetUrl: (u) => u };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/accessories.js'), 'utf8') + '\n;globalThis.ACC_LIST=ACC_LIST;globalThis.accPlacement=accPlacement;globalThis.ACC_DRAW_ORDER=ACC_DRAW_ORDER;', ctx);
  return ctx;
}

function caixaCabeca(canvas) {
  const W = 320, H = 260;
  const d = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  let top = -1;
  const rows = [];
  for (let y = 0; y < H; y++) {
    let mn = -1, mx = -1, cnt = 0;
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 40) { if (mn < 0) mn = x; mx = x; cnt++; }
    }
    if (top < 0 && cnt >= 4) top = y;
    if (top >= 0) rows.push(cnt ? { w: mx - mn + 1, c: (mn + mx) / 2 } : null);
    if (top >= 0 && y > top + 30) break;
  }
  const band = rows.slice(6, 26).filter(Boolean);
  if (top < 0 || band.length < 4) return { x: 160, y: 40, w: 46, h: 53 };
  const ws = band.map((r) => r.w).sort((a, b) => a - b);
  const w = Math.max(18, Math.min(90, ws[Math.floor(ws.length * 0.25)]));
  const narrow = band.filter((r) => r.w <= w * 1.25).map((r) => r.c).sort((a, b) => a - b);
  const cx = narrow.length ? narrow[Math.floor(narrow.length / 2)] : 160;
  return { x: cx, y: top, w, h: w * 1.15 };
}

function compor(img, skinId, api, pngs, fid, M) {
  const cell = celula(img, skinId, fid, M);
  const accs = Skins.accFor(skinId, fid).map((id) => api.ACC_LIST.find((a) => a.id === id)).filter(Boolean);
  if (!accs.length) return cell;
  const order = api.ACC_DRAW_ORDER || [];
  accs.sort((p, q) => order.indexOf(p.fit) - order.indexOf(q.fit));
  const box = caixaCabeca(cell);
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

function grade(titulo, skins, img, cols, api, pngs, fid, M) {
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
    const cell = compor(img, sk.id, api, pngs, fid, M);
    g.imageSmoothingEnabled = false;
    g.drawImage(cell, 24, 0, 272, 230, x + 4, y + 2, cw - 16, 112);
    const rar = Skins.rarity(sk.id);
    if (rar && rar.fx >= 3) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = (sk.fx && sk.fx[0]) || rar.color;
      g.globalAlpha = rar.fx >= 4 ? 0.55 : 0.32;
      g.beginPath();
      g.ellipse(x + (cw - 8) / 2, y + 108, rar.fx >= 4 ? 40 : 28, 8, 0, 0, Math.PI * 2);
      g.fill();
      if (rar.fx >= 4) {
        g.globalAlpha = 0.95;
        g.fillStyle = (sk.fx && sk.fx[1]) || '#fff';
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          g.fillRect(x + (cw - 8) / 2 + Math.cos(a) * 34 - 1, y + 48 + Math.sin(a) * 26 - 1, 3, 3);
        }
      }
      g.restore();
    }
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

  const api = accApi();
  const pngs = {};
  for (const a of api.ACC_LIST) {
    const p = path.join(ROOT, a.src);
    if (fs.existsSync(p)) pngs[a.id] = await loadImage(p);
  }
  const por = (rar) => SKINS.filter((s) => s.rar === rar && !s.only);
  const salvar = (c, nome) => {
    const buf = c.toBuffer('image/jpeg', { quality: 0.86 });
    fs.writeFileSync(path.join(OUT, nome), buf);
    fs.writeFileSync(path.join(ART, nome.replace('.jpg', '.png')), c.toBuffer('image/png'));
  };
  const jessM = await mascaraDe('jess');
  const tM = await mascaraDe('t');
  const horaM = await mascaraDe('hora-morta');
  const kernorM = await mascaraDe('kernor');
  salvar(grade('Comuns — só a cor', por('comum'), jess, 5, api, pngs, 'jess', jessM), 'vitrine-comum.jpg');
  salvar(grade('Super-comuns — cor e habilidade', por('super-comum'), jess, 4, api, pngs, 'jess', jessM), 'vitrine-super.jpg');
  salvar(grade('Raras — traje limpo e peça que não tapa o rosto', por('rara'), jess, 4, api, pngs, 'jess', jessM), 'vitrine-rara.jpg');
  salvar(grade('Ultra raras — brilho e duas cores', por('ultra-rara').filter((s) => s.id !== 'presidente'), jess, 5, api, pngs, 'jess', jessM), 'vitrine-ultra.jpg');
  salvar(grade('Míticas — silhueta, aura e nocaute', por('mitica'), jess, 4, api, pngs, 'jess', jessM), 'miticas-vitrine.jpg');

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
    const fid = nome === 'T' ? 't' : nome === 'Hora Morta' ? 'hora-morta' : 'kernor';
    const cell = compor(img, 'dragao', api, pngs, fid, fid === 't' ? tM : fid === 'hora-morta' ? horaM : kernorM);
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
    const cell = compor(jess, id, api, pngs, 'jess', jessM);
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

  const lutaCv = luta(palco, compor(t, 'dragao', api, pngs, 't', tM), compor(hora, 'original', api, pngs, 'hora-morta', horaM), 'T · Dragão', 'Hora Morta · original');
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
