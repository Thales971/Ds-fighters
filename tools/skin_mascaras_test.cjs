#!/usr/bin/env node
/* MASCARAS DAS SKINS (tools/build_skin_mascaras.cjs, js/data/skin-mascaras.js):
   - toda folha de lutador tem mascara do mesmo tamanho, feita da folha atual
     (hash igual ao do PNG: folha redesenhada sem mascara nova = falha);
   - a mascara so tem os valores que o jogo entende (peca*16, linha escura
     da peca = peca*16 + 8, cabelo 1, efeito 2, resto 0);
   - com a mascara, a skin nao mexe em pele, rosto, cabelo, contorno nem
     fundo; recolor comum nao mexe em efeito; e a roupa muda de verdade
     (nada de "faltou pintar a calca"). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createCanvas, loadImage } = require('canvas');

const ROOT = path.resolve(__dirname, '..');
const { Skins } = require(path.join(ROOT, 'js', 'data', 'skins.js'));
const { SKIN_MASCARAS } = require(path.join(ROOT, 'js', 'data', 'skin-mascaras.js'));

let ok = 0, falhas = 0;
const check = (nome, cond, info) => {
  if (cond) ok++;
  else { falhas++; console.log('FALHA ' + nome + (info !== undefined ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); }
};

const SPR = path.join(ROOT, 'assets', 'sprites');
const folhas = fs.readdirSync(SPR).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)).filter((id) => {
  const b = fs.readFileSync(path.join(SPR, id + '.png'));
  return b.readUInt32BE(16) === 1280 && b.readUInt32BE(20) === 3900;
});
const FORMA_DE = { 'icaro-trans': 'icaro', 'qwen-astra': 'qwen', 'dev-senior-nano': 'dev-senior', 'tomba-caveira': 'tomba' };

/* pixel fora da mascara que o recolor pode mudar: escuro e sem cor, com 5+
   vizinhos de roupa (dobra, costura, pontinho dentro da peca) */
const dobraNaRoupa = (base, m, p, i, W) => {
  if (base[i] > 75 || base[i + 1] > 75 || base[i + 2] > 75 || !Skins._vizPeca(m, p, W)) return false;
  const [L, a, b] = Skins._lab(base[i], base[i + 1], base[i + 2]);
  return L <= 24 && Math.hypot(a, b) <= 16;
};

(async () => {
  check('ha folhas de lutador', folhas.length >= 60, folhas.length);
  for (const id of folhas) {
    const info = SKIN_MASCARAS[id];
    const mp = path.join(ROOT, 'assets', 'skins', 'mascaras', id + '.png');
    check(`${id}: tem mascara`, !!info && fs.existsSync(mp));
    if (!info || !fs.existsSync(mp)) continue;
    const hash = crypto.createHash('sha1').update(fs.readFileSync(path.join(SPR, id + '.png'))).digest('hex').slice(0, 8);
    check(`${id}: mascara feita desta folha (rode node tools/build_skin_mascaras.cjs ${id})`, info.folha === hash, { mascara: info.folha, folha: hash });
    const b = fs.readFileSync(mp);
    check(`${id}: mascara 1280x3900`, b.readUInt32BE(16) === 1280 && b.readUInt32BE(20) === 3900);
    check(`${id}: 1 a 6 pecas de roupa`, Array.isArray(info.pecas) && info.pecas.length >= 1 && info.pecas.length <= 6, info.pecas && info.pecas.length);
  }

  /* recolor com mascara, lutador por lutador (pele/cabelo/rosto intactos) */
  const SKINS_TESTE = ['rival', 'neon', 'sombria', 'areia', 'dourada', 'lava', 'cavaleiro', 'ninja', 'mago', 'demonio', 'cosmico', 'espectro', 'holograma', 'fenix'];
  const amostra = folhas.filter((id, i) => i % 3 === 0 || ['du', 'qwen', 'mis', 'milena', 'dandara-query', 'felipinho', 'urbano', 'lyra'].includes(id));
  for (const id of amostra) {
    const info = SKIN_MASCARAS[id];
    if (!info) continue;
    const img = await loadImage(path.join(SPR, id + '.png'));
    const W = img.width, H = img.height;
    const c = createCanvas(W, H); c.getContext('2d').drawImage(img, 0, 0);
    const base = c.getContext('2d').getImageData(0, 0, W, H).data;
    const mi = await loadImage(path.join(ROOT, 'assets', 'skins', 'mascaras', id + '.png'));
    const mc = createCanvas(W, H); mc.getContext('2d').drawImage(mi, 0, 0);
    const md = mc.getContext('2d').getImageData(0, 0, W, H).data;
    const m = new Uint8Array(W * H);
    let ruins = 0, roupa = 0;
    for (let p = 0; p < W * H; p++) {
      m[p] = md[p * 4];
      const v = m[p];
      if (!(v === 0 || v === 1 || v === 2 || ((v % 16 === 0 || v % 16 === 8) && v >= 16 && v <= 104))) ruins++;
      if (v >= 16 && !(v & 8) && base[p * 4 + 3] >= 8) roupa++;
    }
    check(`${id}: valores da mascara validos`, ruins === 0, ruins);
    check(`${id}: mascara acha roupa`, roupa > 20000, roupa);
    const M = { m, w: W, h: H, pecas: info.pecas };
    const dono = FORMA_DE[id] || id;
    check(`${id}: praia sem folha real fica fora da lista`, !Skins.listFor(dono).some((s) => s.praia));
    for (const sk of SKINS_TESTE) {
      const def = Skins.get(sk);
      if (!def || def.id !== sk) continue;
      const px = new Uint8ClampedArray(base);
      Skins.recolor(px, sk, null, W, M);
      /* so Espectro e Holograma pintam o cabelo; as outras miticas deixam cabelo e barba */
      const extra = def.rar === 'mitica' && def.tex !== 'verao' ? (Skins.MITICA_EXTRA[def.tex] || {}) : {};
      const pintaCab = !!(extra.cab && (def.tex === 'espectro' || def.tex === 'holo'));
      let mexeuFora = 0, mexeuEfeito = 0, mudou = 0, tot = 0, linhaClara = 0, mexeuCab = 0, cabTot = 0;
      for (let p = 0, i = 0; p < W * H; p++, i += 4) {
        if (base[i + 3] < 8) continue;
        const dif = px[i] !== base[i] || px[i + 1] !== base[i + 1] || px[i + 2] !== base[i + 2];
        const v = m[p];
        if (v === 1) { cabTot++; if (dif) { if (pintaCab) mexeuCab++; else mexeuFora++; } }
        else if (v === 0) { if (dif && !extra.corpo && !dobraNaRoupa(base, m, p, i, W)) mexeuFora++; }
        else if (v === 2) { if (dif) mexeuEfeito++; }
        else if (v & 8) { /* linha da peca: muda de cor, mas continua linha escura */
          if (!def.traje && Skins._lab(px[i], px[i + 1], px[i + 2])[0] > Math.max(Skins._lab(base[i], base[i + 1], base[i + 2])[0], 50) + 3) linhaClara++;
        }
        else { tot++; if (Math.abs(px[i] - base[i]) + Math.abs(px[i + 1] - base[i + 1]) + Math.abs(px[i + 2] - base[i + 2]) > 24) mudou++; }
      }
      check(`${id} ${sk}: pele, rosto, barba${pintaCab ? '' : ', cabelo'} e contorno intactos (so dobra escura dentro da roupa muda)`, mexeuFora === 0, mexeuFora);
      if (pintaCab && cabTot > 400) check(`${id} ${sk}: espectro e holograma pintam o cabelo sem apagar o traco`, mexeuCab >= cabTot * 0.5, { mexeuCab, cabTot });
      if (!def.fx) check(`${id} ${sk}: comum nao mexe no efeito`, mexeuEfeito === 0, mexeuEfeito);
      check(`${id} ${sk}: linha escura da peca continua escura`, linhaClara === 0, linhaClara);
      check(`${id} ${sk}: a roupa muda (>= 55%)`, tot > 0 && mudou >= tot * 0.55, { mudou, tot });
    }
  }

  /* sem mascara (node, folha nova): o caminho antigo continua funcionando */
  {
    const px = new Uint8ClampedArray([200, 30, 30, 255, 230, 180, 150, 255]);
    Skins.recolor(px, 'neon', null, 0);
    check('sem mascara: recolor antigo ainda pinta a roupa', px[0] !== 200 || px[1] !== 30);
  }
  /* toda recolor tem paleta (ou e o espelho) */
  for (const s of Skins.list.filter((s) => s.rar === 'comum' || s.rar === 'super-comum')) {
    check(`${s.id}: recolor com paleta por peca`, s.espelho || (Array.isArray(s.cores) && s.cores.length >= 3), s.cores);
  }
  console.log(falhas ? `SKIN MASCARAS: ${falhas} FALHA(S) (${ok} ok)` : `SKIN MASCARAS: TUDO OK (${ok} checks)`);
  process.exit(falhas ? 1 : 0);
})();
