#!/usr/bin/env node
/* MASCARAS DAS SKINS (offline): para cada folha de lutador, um PNG em tons
   de cinza do mesmo tamanho dizendo o que cada pixel e:
     byte = 16 * peca de roupa (1..6), 1 = cabelo, 2 = efeito, 0 = o resto
   e js/data/skin-mascaras.js com as pecas (cor media em Lab, faixa de luz,
   cima/baixo/inteiro) e o hash da folha usada. No jogo a skin so repinta
   ROUPA/ESCURO (e efeito nas skins com fx), sem cortar nada: o cabelo, o
   rosto e a pele ficam como o artista desenhou.

   Uso: node tools/build_skin_mascaras.cjs            (todas as folhas)
        node tools/build_skin_mascaras.cjs du lyra    (so essas)
   Folha nova ou redesenhada => rodar de novo (o teste skin_mascaras_test
   barra mascara velha). */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { fork } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SPR = path.join(ROOT, 'assets', 'sprites');
const OUT = path.join(ROOT, 'assets', 'skins', 'mascaras');
const INFO = path.join(ROOT, 'js', 'data', 'skin-mascaras.js');

/* DICAS por lutador. Coordenadas na celula idle (linha 0, coluna 0) da
   folha, ou [x, y, linha, coluna]. rosto = ponto na pele do rosto (rosto
   claro, cabelo cor de pele); rostoClaro = maquiagem branca; cabecaRoupa =
   capuz/capacete/cabeca de robo entram na roupa; efeito / cabeloHSL =
   faixas HSL [h0, h1, s min, l min, l max, s max] que sao fogo/aura ou cabelo;
   cabelo/roupa/pele = pontos cuja cor e daquela parte em toda a folha
   ([x, y, linha, coluna, tolerancia]); escuroRoupa = roupa preta da mesma
   cor do bone/cabelo; peleIlhada = mancha escura "cor de pele" cercada de
   roupa (couro, calca marrom) e roupa ({ vMin, max, fundo, todas, luz }
   afrouxam o limite de altura, tamanho, borda no fundo e luz); neutro = cor
   que e pele num lugar e roupa em outro (decide pelo vizinho); cabeloSolto =
   mancha cor de cabelo no meio da roupa (cabelo curto) e roupa;
   contornoPele = calca da mesma cor da pele: contorno e sombra do braco
   ficam pele, sombra funda da blusa fica da blusa. */
const DICAS = {
  bughunter: { rosto: [174, 92] },
  'dandara-query': { rosto: [180, 95] },
  'dev-virado': { rosto: [160, 92] },
  /* chapeu, mangas e losangos da calca do mesmo vermelho: tudo roupa */
  jester: { rosto: [150, 92], rostoTol: 26, rostoClaro: true, cabecaRoupa: true },
  milena: { rosto: [166, 80] },
  kira: { rosto: [162, 97] },
  gitmaster: { cabecaRoupa: true },
  t: { cabecaRoupa: true },
  hacker: { cabecaRoupa: true },
  'captcha-guard': { cabecaRoupa: true },
  'cyber-psicopata': { cabecaRoupa: true },
  dante: { efeito: [[10, 50, 0.6, 0.35]] },
  cracker: { efeito: [[70, 150, 0.45, 0.3]] },
  /* calca/jaqueta marrom ou caqui (cor de pele) que e roupa */
  du: { roupa: [[140, 195, 0, 0, 12], [180, 200, 0, 0, 12], [150, 215, 0, 0, 12]], cabelo: [[165, 88, 0, 0, 10]], contornoPele: true,
    peleIlhada: { vMin: 0.55, todas: true, max: 1500, fundo: 0.03 } },
  urbano: { roupa: [[110, 112, 0, 0, 12], [150, 140, 0, 0, 12], [188, 120, 0, 0, 12]], peleIlhada: { fundo: 0.03, vMin: 0.18 } },
  /* jaqueta de couro: brilho cor de pele/cabelo no meio da jaqueta */
  tomba: { peleIlhada: { fundo: 0.03, vMin: 0.18 }, cabeloSolto: true },
  'tomba-caveira': { peleIlhada: { fundo: 0.03, vMin: 0.18 }, cabeloSolto: true },
  /* jaqueta de couro marrom: o brilho do couro tem a cor da sombra do rosto */
  java: { roupa: [[106, 120, 0, 0, 12], [196, 107, 0, 0, 12], [120, 150, 0, 0, 12]], neutro: [[140, 70, 0, 0, 13]], neutroLmin: 27, neutroPeso: 30,
    peleIlhada: { vMin: 0.22 }, barba: true, cabeloHSL: [[0, 60, 0, 0, 0.22, 0.38]] },
  devops: { roupa: [[145, 187, 0, 0, 12], [182, 177, 0, 0, 12], [120, 210, 0, 0, 12]] },
  /* pontas do cabelo de outra cor */
  qwen: { cabelo: [[105, 102, 0, 0, 12], [96, 87, 0, 0, 12], [113, 107, 0, 0, 12]] },
  mis: { rosto: [178, 104], cabeloHSL: [[0, 52, 0.55, 0.28, 0.8]] },
  /* brilho marrom da calca no meio da roupa, que parecia pele */
  rafael: { peleIlhada: true },
  /* antebraco claro (pessego) que o crescimento pegava como roupa */
  icaro: { pele: [[125, 122, 0, 0, 16], [133, 115, 0, 0, 12], [136, 115, 0, 0, 10], [119, 122, 0, 0, 10]], escuroRoupa: true },
  /* camisa/top preto da mesma cor do bone ou do cabelo */
  felipinho: { escuroRoupa: true },
  /* luva de boxe vermelha colada no rosto na guarda: e roupa, nao pele */
  backend: { escuroRoupa: true, roupaHSL: [[348, 6, 0.6, 0.3, 0.85]] },
  'engenheira-prompt': { escuroRoupa: true },
  /* traje nano cinza (cobre tronco e bracos): cinza da roupa, nao pele */
  'dev-senior-nano': { roupa: [[160, 100, 0, 0, 10], [150, 120, 0, 0, 8], [140, 90, 0, 0, 8], [185, 105, 0, 0, 8]] },
};

const hashOf = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);

/* PNG cinza 8 bits, filtro "Up" (mascara tem faixas iguais: comprime bem) */
function pngCinza(W, H, data) {
  const raw = Buffer.alloc((W + 1) * H);
  for (let y = 0; y < H; y++) {
    let s0 = 0, s2 = 0;
    for (let x = 0; x < W; x++) { const v = data[y * W + x]; s0 += v ? 1 : 0; if (y) s2 += v !== data[(y - 1) * W + x] ? 1 : 0; }
    const up = y && s2 < s0;
    raw[y * (W + 1)] = up ? 2 : 0;
    for (let x = 0; x < W; x++) {
      const v = data[y * W + x];
      raw[y * (W + 1) + 1 + x] = up ? (v - data[(y - 1) * W + x]) & 255 : v;
    }
  }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, d) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, d]))); return Buffer.concat([len, t, d, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

async function umaFolha(id) {
  const { createCanvas, loadImage } = require(path.join(ROOT, 'node_modules', 'canvas'));
  const P = require('./skin_partes.cjs');
  const file = path.join(SPR, id + '.png');
  const buf = fs.readFileSync(file);
  const img = await loadImage(buf);
  const W = img.width, H = img.height;
  const c = createCanvas(W, H), g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, W, H).data;
  const A = P.analisar(px, W, H, DICAS[id]);
  const S = P.pecas(px, W, H, A, { sombraVizinha: !!(DICAS[id] && DICAS[id].contornoPele) });
  const m = new Uint8Array(W * H);
  /* no jogo so importa: roupa (peca 1..6, *16), linha escura da peca
     (*16 + 8), cabelo (1), efeito (2); o resto (pele, rosto, contorno,
     fundo) = 0 e fica como esta */
  for (let p = 0; p < W * H; p++) {
    const l = A.lbl[p];
    m[p] = S.slot[p] ? S.slot[p] << 4 : l === P.R.CABELO ? 1 : l === P.R.EFEITO || l === P.R.SOLTO ? 2 : 0;
  }
  /* dobra/contorno escuro dentro da peca: peca*16 + 8 (linha da cor nova) */
  P.linhas(px, W, H, m, A.lbl, DICAS[id]);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, id + '.png'), pngCinza(W, H, m));
  return { id, folha: hashOf(buf), pecas: S.info.map((s) => [s.n, s.L[0], s.L[1], s.L[2], s.l10, s.l90, s.parte]) };
}

function folhas() {
  return fs.readdirSync(SPR).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)).filter((id) => {
    const b = fs.readFileSync(path.join(SPR, id + '.png'));
    return b.readUInt32BE(16) === 1280 && b.readUInt32BE(20) === 3900; /* so folhas de lutador */
  }).sort();
}

function gravarInfo(res) {
  const antigo = {};
  if (fs.existsSync(INFO)) {
    for (const ln of fs.readFileSync(INFO, 'utf8').split('\n')) {
      const mm = ln.match(/^  '([^']+)': (\{.*\}),$/);
      if (mm) antigo[mm[1]] = mm[2];
    }
  }
  for (const r of res) antigo[r.id] = JSON.stringify({ folha: r.folha, pecas: r.pecas });
  const ids = Object.keys(antigo).sort();
  const txt = '/* GERADO por tools/build_skin_mascaras.cjs: nao editar a mao.\n' +
    '   Pecas de roupa de cada folha: [pixels, L, a, b, luz 10%, luz 90%, parte].\n' +
    '   folha = hash da folha usada (se a folha mudar, a mascara e ignorada). */\n' +
    'const SKIN_MASCARAS = {\n' + ids.map((id) => `  '${id}': ${antigo[id]},`).join('\n') + '\n};\n' +
    "if (typeof module !== 'undefined' && module.exports) module.exports = { SKIN_MASCARAS };\n";
  fs.writeFileSync(INFO, txt);
}

if (process.env.SKIN_MASCARA_FILHO) {
  process.on('message', async (ids) => {
    const out = [];
    for (const id of ids) { try { out.push(await umaFolha(id)); } catch (e) { out.push({ id, erro: String(e && e.stack || e) }); } }
    process.send(out);
    process.exit(0);
  });
} else {
  const pedidas = process.argv.slice(2);
  const ids = pedidas.length ? pedidas : folhas();
  const N = Math.min(ids.length, Math.max(1, require('os').cpus().length));
  const partes = Array.from({ length: N }, (_, i) => ids.filter((_, j) => j % N === i));
  const t0 = Date.now();
  Promise.all(partes.map((lista) => new Promise((ok) => {
    const f = fork(__filename, [], { env: Object.assign({}, process.env, { SKIN_MASCARA_FILHO: '1' }) });
    f.on('message', ok);
    f.send(lista);
  }))).then((rs) => {
    const res = [].concat(...rs);
    const ruins = res.filter((r) => r.erro);
    ruins.forEach((r) => console.error('ERRO', r.id, r.erro));
    gravarInfo(res.filter((r) => !r.erro));
    console.log(`mascaras: ${res.length - ruins.length} folhas em ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (ruins.length) process.exit(1);
  });
}
