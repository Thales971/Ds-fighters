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
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));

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
  /* jaqueta azul-marinho da cor do cabelo e meia 7/8 da mesma cor: o ombro
     virava cabelo e a jaqueta saia junto com a meia (parte de baixo) */
  kira: { rosto: [162, 97], escuroRoupa: { v: 0.27, u: [0.18, 0.85] }, regioes: { cintura: 0.47, cinturaKO: 0.45, pe: { '5:0': [208, 112], '5:1': [211, 112], '5:2': [208, 112], '5:3': [207, 110] } } },
  /* top preto da cor do cabelo comprido: no meio do tronco e roupa */
  grika: { escuroRoupa: { v: 0.25, u: [0.3, 0.78] } },
  gitmaster: { cabecaRoupa: true, regioes: { cintura: 0.38, cinturaKO: 0.45, pe: { '5:1': [210, 103], '5:2': [210, 103] } } },
  t: { cabecaRoupa: true },
  hacker: { cabecaRoupa: true },
  'captcha-guard': { cabecaRoupa: true },
  'cyber-psicopata': { cabecaRoupa: true },
  dante: { efeito: [[10, 50, 0.6, 0.35]] },
  cracker: { efeito: [[70, 150, 0.45, 0.3]], regioes: { cintura: 0.415, cinturaKO: 0.39 } },
  /* calca/jaqueta marrom ou caqui (cor de pele) que e roupa */
  du: { roupa: [[140, 195, 0, 0, 12], [180, 200, 0, 0, 12], [150, 215, 0, 0, 12]], cabelo: [[165, 88, 0, 0, 10]], contornoPele: true,
    peleIlhada: { vMin: 0.55, todas: true, max: 1500, fundo: 0.03 } },
  /* o poder ciano do soco caia como cabelo: e efeito (vira a cor do fx da skin) */
  urbano: { roupa: [[110, 112, 0, 0, 12], [150, 140, 0, 0, 12], [188, 120, 0, 0, 12]], peleIlhada: { fundo: 0.03, vMin: 0.18 }, efeito: [[160, 205, 0.45, 0.32]], regioes: { cintura: 0.428, cinturaKO: 0.45, pe: { '5:0': [210, 110], '5:3': [212, 108], '9:0': [230, 136], '9:3': [235, 135] } } },
  /* jaqueta de couro: brilho cor de pele/cabelo no meio da jaqueta */
  tomba: { peleIlhada: { fundo: 0.03, vMin: 0.18 }, cabeloSolto: true, regioes: { cintura: 0.47, pe: { '5:0': [[148, 152], [163, 132], [173, 119], [177, 112], [194, 110], [200, 125], [200, 175], [150, 175]], '5:3': [[148, 137], [165, 134], [182, 129], [191, 125], [200, 127], [202, 145], [200, 175], [150, 175]] } } },
  'tomba-caveira': { peleIlhada: { fundo: 0.03, vMin: 0.18 }, cabeloSolto: true, regioes: { cintura: 0.546, cinturaKO: 0.47, pe: { '5:0': [[148, 153], [160, 138], [172, 125], [180, 118], [190, 114], [198, 122], [200, 175], [150, 175]], '5:1': [198, 96], '5:3': [[146, 152], [160, 146], [175, 140], [188, 136], [198, 138], [200, 150], [200, 175], [150, 175]], '9:1': [224, 129], '9:2': [228, 130] }, calca: { '13:1': [[117, 204], [123, 199], [130, 194], [137, 190], [145, 186], [152, 185], [159, 186], [166, 188], [175, 194], [195, 203], [200, 220], [175, 252], [140, 252], [121, 222]] } } },
  /* jaqueta de couro marrom: o brilho do couro tem a cor da sombra do rosto */
  java: { roupa: [[106, 120, 0, 0, 12], [196, 107, 0, 0, 12], [120, 150, 0, 0, 12]], neutro: [[140, 70, 0, 0, 13]], neutroLmin: 27, neutroPeso: 30,
    peleIlhada: { vMin: 0.22 }, barba: true, cabeloHSL: [[0, 60, 0, 0, 0.22, 0.38]] },
  devops: { roupa: [[145, 187, 0, 0, 12], [182, 177, 0, 0, 12], [120, 210, 0, 0, 12]] },
  /* pontas do cabelo de outra cor */
  qwen: { cabelo: [[105, 102, 0, 0, 12], [96, 87, 0, 0, 12], [113, 107, 0, 0, 12]] },
  mis: { rosto: [178, 104], cabeloHSL: [[0, 52, 0.55, 0.28, 0.8]] },
  /* brilho marrom da calca, joelheira e bota no meio da roupa, que pareciam
     pele; o braco robotico e o fuzil sao metal (ficam como estao, e a ilha
     com metal usa o limite padrao) e o poder verde e efeito. Colete, calca e
     bota sao do mesmo verde-oliva escuro: regioes separa colete (de cima) e
     calca+bota (de baixo, lisa: calca tatica escura nos trajes). A arma nas
     costas sobe acima da cabeca e tem tom de pele: cabeca pela pele do rosto */
  rafael: { peleIlhada: { fundo: 0.06, max: 900 }, regioes: { cintura: 0.42, calcaLisa: true, tudo: true, cabeca: 'pele' }, efeito: [[55, 115, 0.45, 0.33]], metalHSL: [[0, 360, 0, 0.16, 1, 0.08], [180, 270, 0, 0.03, 0.6]] },
  /* jeans azul-escuro da coxa ficou de fora da mascara e vazava nas skins */
  jess: { roupa: [[166, 147, 0, 0, 18], [148, 190, 0, 0, 16], [155, 69, 0, 0, 14]] },
  /* cabelo verde-agua marcado como roupa mudava de cor nas skins comuns */
  'nina-vector': { cabelo: [[150, 72, 0, 0, 8], [158, 80, 0, 0, 8]] },
  /* antebraco claro (pessego) que o crescimento pegava como roupa */
  icaro: { pele: [[125, 122, 0, 0, 16], [133, 115, 0, 0, 12], [136, 115, 0, 0, 10], [119, 122, 0, 0, 10]], escuroRoupa: true },
  /* camisa/top preto da mesma cor do bone ou do cabelo */
  felipinho: { escuroRoupa: true },
  /* luva de boxe vermelha colada no rosto na guarda: e roupa, nao pele */
  backend: { escuroRoupa: true, roupaHSL: [[348, 6, 0.6, 0.3, 0.85]] },
  /* tablet aceso na mao: objeto, fica com a cor do desenho em toda skin */
  'engenheira-prompt': { escuroRoupa: true, papeis: { n: [[198, 126], [186, 127], [218, 123]] } },
  /* bola de basquete: objeto, nao roupa */
  kaue: { papeis: { n: [[111, 168]] } },
  /* fraque e calca azul-marinho saem em duas pecas pela luz (sombra e
     brilho do mesmo pano): no traje as duas sao a parte de cima */
  domador: { papeis: { c: [[150, 167]] } },
  /* roupa de cima e de baixo da mesma cor (jaqueta/regata/moletom e calca):
     separa pela cintura, para a skin nao virar macacao. cintura = fracao da
     cabeca ate o pe em pe; cinturaKO = a mesma no nocaute (eixo deitado);
     pe = joelho ou pe levantado por celula ('linha:coluna': [x, y] dentro da
     celula, ou um poligono [[x, y], ...] da coxa quando ela cobre a camiseta
     sem linha entre as duas) onde o automatico (so chute alto) nao basta;
     calca = poligono exato da calca em queda e tombo; punho = munhequeira e
     luva (pedaco de roupa encostado em pele) ficam com a roupa de cima;
     cabelo = poligono do cabelo preto que a analise juntou com a roupa;
     calcaLisa = calca tatica lisa, sem o material do traje (so o Rafael) */
  merc: { regioes: { cintura: 0.503, cinturaKO: 0.5, pe: { '5:0': [218, 144], '9:0': [214, 134] } } },
  thl: { regioes: { cintura: 0.422, cinturaKO: 0.41, pe: { '5:0': [291, 136], '9:0': [270, 137] }, cabelo: { '6:2': [[122, 146], [122, 105], [185, 105], [185, 140], [176, 140], [170, 138], [160, 136], [150, 138], [142, 142], [136, 148]], '7:1': [[166, 141], [162, 128], [168, 108], [214, 106], [214, 142], [200, 142], [185, 136], [173, 142]], '7:2': [[146, 148], [144, 108], [212, 106], [212, 140], [200, 136], [185, 134], [170, 136], [160, 140], [154, 150]], '10:2': [[88, 89], [88, 38], [162, 38], [162, 74], [152, 76], [150, 84], [106, 84], [104, 89]] } } },
  'dev-senior': { regioes: { cintura: 0.461, cinturaKO: 0.38, punho: true, pe: { '5:2': [240, 122], '7:2': [240, 122], '9:2': [240, 97] }, calca: { '11:2': [[135, 95], [315, 95], [315, 258], [110, 258], [112, 215], [124, 170], [135, 125]], '11:3': [[138, 30], [315, 30], [315, 258], [138, 258]] } } },
  'winx-exe': { regioes: { cintura: 0.45, cinturaKO: 0.42 } },
  gemini: { regioes: { cintura: 0.437, cinturaKO: 0.43, pe: { '5:0': [215, 147], '7:0': [215, 147], '9:0': [215, 122] } } },
  /* traje nano cinza (cobre tronco e bracos): cinza da roupa, nao pele */
  'dev-senior-nano': { roupa: [[160, 100, 0, 0, 10], [150, 120, 0, 0, 8], [140, 90, 0, 0, 8], [185, 105, 0, 0, 8]] },
};

const hashOf = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);

/* contorno interno (gola, costura) cercado de roupa entra na peca.
   O contorno de fora, que encosta no vazio, continua preto. */
function preencherGola(px, W, H, m) {
  for (let pass = 0; pass < 2; pass++) {
    const add = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      if (m[p] || px[p * 4 + 3] < 40) continue;
      let borda = false; const votos = {};
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const q = (y + dy) * W + x + dx;
        if (px[q * 4 + 3] < 40) borda = true;
        const s = m[q] >> 4;
        if (s) votos[s] = (votos[s] || 0) + 1;
      }
      if (borda) continue;
      let best = 0, n = 0;
      for (const s of Object.keys(votos)) if (votos[s] > n) { n = votos[s]; best = +s; }
      if (n >= 4) add.push([p, best << 4]);
    }
    for (const [p, v] of add) m[p] = v;
  }
}

/* gola e ombro escuros que a mascara deixou de fora: crescem a partir da
   roupa vizinha. Pele, cabelo e o contorno de fora ficam. */
function crescerRoupa(px, W, H, m) {
  for (let pass = 0; pass < 8; pass++) {
    const add = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x, i = p * 4;
      if (m[p] || px[i + 3] < 40) continue;
      if (Skins.isSkinTone(px[i], px[i + 1], px[i + 2])) continue;
      let borda = false, best = 0, n = 0; const votos = {};
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const q = (y + dy) * W + x + dx;
        if (px[q * 4 + 3] < 40) borda = true;
        const s = m[q] >> 4;
        if (s) votos[s] = (votos[s] || 0) + 1;
      }
      if (borda) continue;
      for (const s of Object.keys(votos)) if (votos[s] > n) { n = votos[s]; best = +s; }
      if (n >= 2) add.push([p, best << 4]);
    }
    if (!add.length) break;
    for (const [p, v] of add) m[p] = v;
  }
}

/* bastao da Guarda Digital: risco cinza fino. Fica com a cor do desenho. */
function protegerBastao(px, W, H, m) {
  const FW = 320, FH = 260;
  const cinza = (i) => {
    if (px[i + 3] < 40) return false;
    const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]);
    return mx - mn < 32 && mx >= 32;
  };
  for (let cy = 0; cy + FH <= H; cy += FH) for (let cx = 0; cx + FW <= W; cx += FW) {
    const marca = new Uint8Array(FW * FH);
    for (let y = 8; y < FH - 8; y++) for (let x = 8; x < FW - 8; x++) {
      const i = ((cy + y) * W + cx + x) * 4;
      if (!cinza(i) || y < 70 || y > 175) continue;
      let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, c = 0;
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        if (!cinza(((cy + y + dy) * W + cx + x + dx) * 4)) continue;
        sx += dx; sy += dy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; c++;
      }
      if (c < 8 || c > 55) continue;
      const ax = sx / c, ay = sy / c;
      const cxx = sxx / c - ax * ax, cyy = syy / c - ay * ay, cxy = sxy / c - ax * ay;
      const tr = cxx + cyy, det = cxx * cyy - cxy * cxy;
      const disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
      const l1 = tr / 2 + disc, l2 = Math.max(0.4, tr / 2 - disc);
      if (l1 / l2 > 4.5) marca[y * FW + x] = 1;
    }
    const visto = new Uint8Array(FW * FH);
    for (let k = 0; k < FW * FH; k++) {
      if (visto[k] || !marca[k]) continue;
      const fila = [k]; visto[k] = 1; const pts = [];
      let minx = FW, maxx = 0, miny = FH, maxy = 0;
      while (fila.length) {
        const q = fila.pop(); pts.push(q);
        const qx = q % FW, qy = (q - qx) / FW;
        minx = Math.min(minx, qx); maxx = Math.max(maxx, qx); miny = Math.min(miny, qy); maxy = Math.max(maxy, qy);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
          const nk = ny * FW + nx;
          if (visto[nk] || !marca[nk]) continue;
          visto[nk] = 1; fila.push(nk);
        }
      }
      const span = Math.max(maxx - minx + 1, maxy - miny + 1);
      if (pts.length < 12 || span < 14) continue;
      for (const q of pts) {
        const qx = q % FW, qy = (q - qx) / FW;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
          const p = (cy + ny) * W + cx + nx;
          if (m[p] >= 16 && cinza(p * 4)) m[p] = 0;
        }
      }
    }
  }
}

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
  const S = P.pecas(px, W, H, A, { sombraVizinha: !!(DICAS[id] && DICAS[id].contornoPele), regioes: DICAS[id] && DICAS[id].regioes });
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
  preencherGola(px, W, H, m);
  crescerRoupa(px, W, H, m);
  if (id === 'guarda-digital') protegerBastao(px, W, H, m);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, id + '.png'), pngCinza(W, H, m));
  const pecas = S.info.map((s) => [s.n, s.L[0], s.L[1], s.L[2], s.l10, s.l90, s.parte, s.liso ? 1 : s.calca ? 2 : 0, s.v,
    Math.round((s.tr || 0) / Math.max(1, S.info.reduce((t, q) => t + (q.tr || 0), 0)) * 100) / 100,
    Math.round((s.lg || 0) / Math.max(1, S.info.reduce((t, q) => t + (q.lg || 0), 0)) * 100) / 100]);
  /* papel fixo de uma peca (DICAS papeis: { letra: [[x, y], ...] }, ponto na
     celula 0:0): n = objeto que nunca muda de cor (bola, tablet aceso),
     c/b/a/k = papel no traje com desenho. Vai no indice 11 da peca. */
  const pap = DICAS[id] && DICAS[id].papeis;
  if (pap) for (const letra of Object.keys(pap)) for (const [x, y] of pap[letra]) {
    const v = m[y * W + x], k = (v >> 4) - 1;
    if (v >= 16 && pecas[k]) pecas[k][11] = letra;
    else console.warn(`${id}: papel ${letra} em ${x},${y} nao cai em peca de roupa`);
  }
  return { id, folha: hashOf(buf), pecas };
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
    '   Pecas de roupa de cada folha: [pixels, L, a, b, luz 10%, luz 90%, parte, calca (0, 1 lisa, 2 da divisao),\n' +
    '   altura media em pe (0 cabeca, 1 pe), parte do tronco coberta, parte das pernas coberta].\n' +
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
