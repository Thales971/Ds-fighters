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
  console.log(fail ? `ROSTER SKINS: ${fail} FALHAS de ${n}` : `ROSTER SKINS: TUDO OK (${n})`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
