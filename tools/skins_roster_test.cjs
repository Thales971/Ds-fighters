/* Cada folha de lutador aceita recolor e traje sem apagar o sprite.
   Uso: node tools/skins_roster_test.cjs */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));

const ROOT = path.join(__dirname, '..');
const dir = path.join(ROOT, 'assets', 'sprites');
const amostras = ['areia', 'lava', 'monge', 'robo', 'dragao'];
const obrig = ['t', 'hora-morta', 'kernor', 'jess', 'du'];
const formas = new Set(['icaro-trans', 'qwen-astra', 'dev-senior-nano', 'boneco-treino']);

let n = 0, fail = 0;
const check = (name, ok, extra) => { n++; if (!ok) fail++; console.log((ok ? 'OK    ' : 'FALHA ') + name + (extra ? ' — ' + extra : '')); };

(async () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));
  const folhas = [];
  for (const f of files) {
    const img = await loadImage(path.join(dir, f));
    if (img.width % 320 !== 0 || img.height % 260 !== 0 || img.height < 260) continue;
    folhas.push({ id: f.replace(/\.png$/, ''), img });
  }
  check('ha folhas de lutador', folhas.length >= 40, String(folhas.length));
  for (const id of obrig) check('folha ' + id, folhas.some((f) => f.id === id));
  for (const folha of folhas) {
    if (formas.has(folha.id)) continue;
    const L = Skins.listFor(folha.id);
    for (const rar of ['comum', 'super-comum', 'rara', 'ultra-rara', 'mitica']) {
      const q = L.filter((s) => s.rar === rar).length;
      check(folha.id + ' tem 2 ' + rar, q >= 2, String(q));
    }
    const ex = L.filter((s) => s.only && s.only.includes(folha.id)).length;
    check(folha.id + ' tem 2 exclusivas', ex >= 2, String(ex));
  }

  for (const folha of folhas) {
    const W = 320, H = 260;
    const src = createCanvas(folha.img.width, folha.img.height);
    src.getContext('2d').drawImage(folha.img, 0, 0);
    const base = src.getContext('2d').getImageData(0, 0, W, H).data;
    let opacos = 0;
    for (let i = 3; i < base.length; i += 4) if (base[i] > 20) opacos++;
    if (opacos < 200) { check(folha.id + ' tem pixels', false, String(opacos)); continue; }
    for (const skin of amostras) {
      const px = new Uint8ClampedArray(base);
      let estourou = null;
      try { Skins.recolor(px, skin, { colors: { accent: '#66ccff' } }, W); }
      catch (e) { estourou = e.message; }
      check(folha.id + ' ' + skin + ' recolor', !estourou, estourou);
      let sumiu = 0, mudou = 0;
      for (let i = 0; i < px.length; i += 4) {
        if (base[i + 3] < 8 && px[i + 3] !== base[i + 3]) sumiu++;
        if (base[i + 3] > 20 && (px[i] !== base[i] || px[i + 1] !== base[i + 1] || px[i + 2] !== base[i + 2])) mudou++;
      }
      check(folha.id + ' ' + skin + ' nao fura o sprite', sumiu === 0, String(sumiu));
      check(folha.id + ' ' + skin + ' muda alguma cor', mudou > 30, String(mudou));
    }
  }
  let pares = 0, furos = 0, parados = 0;
  for (const folha of folhas) {
    const W = 320, H = 260;
    const src = createCanvas(folha.img.width, folha.img.height);
    src.getContext('2d').drawImage(folha.img, 0, 0);
    const base = src.getContext('2d').getImageData(0, 0, W, H).data;
    const lista = Skins.listFor(folha.id).filter((s) => s.id !== 'original');
    for (const sk of lista) {
      pares++;
      const px = new Uint8ClampedArray(base);
      try { Skins.recolor(px, sk.id, { colors: { accent: '#66ccff' } }, W); }
      catch (e) { check(folha.id + ' ' + sk.id + ' quebrou', false, e.message); continue; }
      let furo = 0, mudou = 0;
      for (let i = 0; i < px.length; i += 4) {
        if (base[i + 3] < 8 && px[i + 3] !== base[i + 3]) furo++;
        else if (base[i + 3] > 20 && (px[i] !== base[i] || px[i + 1] !== base[i + 1] || px[i + 2] !== base[i + 2])) mudou++;
      }
      if (furo) { furos++; check(folha.id + ' ' + sk.id + ' furou', false, String(furo)); }
      if (mudou < 20) { parados++; check(folha.id + ' ' + sk.id + ' nao mudou', false, String(mudou)); }
    }
  }
  check('todos os pares skin x lutador', pares > 3000 && furos === 0 && parados === 0, pares + ' pares, furos ' + furos + ', parados ' + parados);
  console.log(fail ? `ROSTER SKINS: ${fail} FALHAS de ${n}` : `ROSTER SKINS: TUDO OK (${n})`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
