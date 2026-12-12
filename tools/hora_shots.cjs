/* Stills do capítulo para o relatório: cena, pó, vazio, finais e cartão. */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const OUT = '/opt/cursor/artifacts';

function card(titulo, linhas, botao) {
  const c = createCanvas(960, 540);
  const g = c.getContext('2d');
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, 960, 540);
  g.fillStyle = 'rgba(0,0,0,0.78)';
  g.fillRect(0, 0, 960, 540);
  g.fillStyle = '#121018';
  g.strokeStyle = '#6fe0ff';
  g.lineWidth = 2;
  g.fillRect(180, 120, 600, 300);
  g.strokeRect(180, 120, 600, 300);
  g.fillStyle = '#8fdfff';
  g.font = 'bold 16px sans-serif';
  g.fillText(titulo, 206, 158);
  g.fillStyle = '#f4f0e6';
  g.font = '20px sans-serif';
  linhas.forEach((ln, i) => g.fillText(ln, 206, 200 + i * 32));
  g.fillStyle = '#6fe0ff';
  g.fillRect(206, 350, 180, 44);
  g.fillStyle = '#121018';
  g.font = 'bold 16px sans-serif';
  g.fillText(botao, 230, 378);
  return c;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'hora-cena.png'), card('JESS', ['Reaberto. Dessa vez a gente resolve junto.'], 'AVANÇAR').toBuffer('image/png'));
  const po = createCanvas(960, 540);
  const pg = po.getContext('2d');
  pg.fillStyle = '#0a0a0c';
  pg.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 70; i++) {
    pg.fillStyle = 'rgba(230,224,214,' + (0.3 + (i % 5) * 0.1) + ')';
    pg.fillRect(420 + (i * 17) % 120, 80 + (i * 29) % 280, 3, 3);
  }
  pg.fillStyle = '#f4f0e6';
  pg.font = '20px sans-serif';
  pg.textAlign = 'center';
  pg.fillText('O Dev Sênior vira pó. Sem sangue. Só ausência.', 480, 480);
  fs.writeFileSync(path.join(OUT, 'hora-po.png'), po.toBuffer('image/png'));

  const vz = createCanvas(960, 540);
  const vg = vz.getContext('2d');
  try {
    const img = await loadImage(path.join(__dirname, '..', 'assets/story/vazio.jpg'));
    vg.drawImage(img, 0, 0, 960, 540);
  } catch (e) {
    vg.fillStyle = '#2a0614';
    vg.fillRect(0, 0, 960, 540);
  }
  vg.fillStyle = 'rgba(0,0,0,0.5)';
  vg.fillRect(402, 16, 156, 58);
  vg.strokeStyle = '#6fe0ff';
  vg.strokeRect(402, 16, 156, 58);
  vg.fillStyle = '#eeeae0';
  vg.font = 'bold 28px sans-serif';
  vg.textAlign = 'center';
  vg.fillText('8', 480, 46);
  vg.font = '13px sans-serif';
  vg.fillStyle = '#9aa0b4';
  vg.fillText('+24', 480, 66);
  fs.writeFileSync(path.join(OUT, 'hora-vazio.png'), vz.toBuffer('image/png'));

  const fin = createCanvas(960, 540);
  const fg = fin.getContext('2d');
  fg.fillStyle = '#000';
  fg.fillRect(0, 0, 960, 540);
  ['TIRAR A MÁSCARA', 'FICAR'].forEach((rot, i) => {
    fg.fillStyle = '#6fe0ff';
    fg.fillRect(250 + i * 250, 240, 210, 52);
    fg.fillStyle = '#121018';
    fg.font = 'bold 16px sans-serif';
    fg.textAlign = 'center';
    fg.fillText(rot, 355 + i * 250, 272);
  });
  fs.writeFileSync(path.join(OUT, 'hora-finais.png'), fin.toBuffer('image/png'));
  fs.writeFileSync(path.join(OUT, 'hora-cartao.png'), card('CAPÍTULO 1', ['CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE', 'Capítulo 2 — em breve'], 'VOLTAR AO MAPA').toBuffer('image/png'));
  console.log('stills ok');
}

main().catch((e) => { console.error(e); process.exit(1); });
