/* Stills do capítulo com a arte de verdade: cena, pó, vazio, finais, cartão, coleção. */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const OUT = '/opt/cursor/artifacts';

function quebra(ctx, texto, largura) {
  const palavras = String(texto || '').split(' ');
  const linhas = [];
  let linha = '';
  palavras.forEach((w) => {
    const t = linha ? linha + ' ' + w : w;
    if (ctx.measureText(t).width > largura && linha) { linhas.push(linha); linha = w; }
    else linha = t;
  });
  if (linha) linhas.push(linha);
  return linhas.slice(0, 4);
}

async function cena(ctx, fundo, sprite, quem, fala, meio) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#07060a';
  ctx.fillRect(0, 0, 960, 540);
  if (fundo) ctx.drawImage(fundo, 0, 0, 960, 540);
  if (meio) ctx.drawImage(meio, 0, 0, 960, 540);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(0, 0, 960, 540);
  if (sprite) ctx.drawImage(sprite, 0, 0, 320, 220, 48, 88, 300, 206);
  ctx.fillStyle = 'rgba(8,6,12,0.88)';
  ctx.fillRect(24, 360, 912, 156);
  ctx.strokeStyle = '#6fe0ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 360, 912, 156);
  ctx.fillStyle = '#6fe0ff';
  ctx.fillRect(24, 324, Math.min(280, 24 + quem.length * 16), 36);
  ctx.fillStyle = '#121018';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(quem, 36, 349);
  ctx.fillStyle = '#f4f0e6';
  ctx.font = '22px sans-serif';
  quebra(ctx, fala, 860).forEach((t, k) => ctx.fillText(t, 40, 408 + k * 30));
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const c = {};
  vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/story/roteiro.js'), 'utf8'), c);
  const R = vm.runInContext('HORA_ROTEIRO', c);
  const oficina = await loadImage(path.join(root, 'assets/maps/v21/oficina-senai-far.png'));
  const oficinaMid = await loadImage(path.join(root, 'assets/maps/v21/oficina-senai-mid.png'));
  const poeira = await loadImage(path.join(root, 'assets/story/cenas/cena_poeira.jpg'));
  const terminal = await loadImage(path.join(root, 'assets/story/cenas/cena_terminal.jpg'));
  const final = await loadImage(path.join(root, 'assets/story/cenas/cena_final.jpg'));
  const vazio = await loadImage(path.join(root, 'assets/story/vazio.jpg'));
  const senior = await loadImage(path.join(root, 'assets/sprites/dev-senior.png'));
  const t = await loadImage(path.join(root, 'assets/sprites/t.png'));
  const hora = await loadImage(path.join(root, 'assets/sprites/hora-morta.png'));
  const jess = await loadImage(path.join(root, 'assets/sprites/jess.png'));

  const cv = createCanvas(960, 540);
  const g = cv.getContext('2d');
  const f3 = R.fases.find((x) => x.id === 3);
  await cena(g, oficina, senior, f3.depois[0].quem, f3.depois[0].fala, oficinaMid);
  fs.writeFileSync(path.join(OUT, 'hora-cena.png'), cv.toBuffer('image/png'));

  const tmp = createCanvas(320, 260);
  const tg = tmp.getContext('2d');
  tg.drawImage(senior, 0, 0, 320, 260, 0, 0, 320, 260);
  const data = tg.getImageData(0, 0, 320, 260).data;
  const graos = [];
  for (let y = 0; y < 260; y += 2) {
    for (let x = 0; x < 320; x += 2) {
      const i = (y * 320 + x) * 4;
      if (data[i + 3] < 40) continue;
      graos.push({ x: 340 + x * (280 / 320), y: 200 + y * (228 / 260), r: data[i], gg: data[i + 1], b: data[i + 2] });
    }
  }
  for (const [nome, avanco] of [['hora-po-1.png', 0], ['hora-po-2.png', 0.45], ['hora-po-3.png', 1]]) {
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#120c10';
    g.fillRect(0, 0, 960, 540);
    g.drawImage(oficina, 0, 0, 960, 540);
    g.drawImage(oficinaMid, 0, 0, 960, 540);
    g.fillStyle = 'rgba(20,0,30,0.35)';
    g.fillRect(0, 0, 960, 540);
    if (avanco <= 0) g.drawImage(senior, 0, 0, 320, 260, 340, 200, 280, 228);
    else {
      graos.forEach((p, n) => {
        const a = Math.max(0, 1 - avanco * 0.85);
        const dx = avanco * (40 + (n % 17));
        const dy = -avanco * (18 + (n % 11));
        g.fillStyle = 'rgba(' + p.r + ',' + p.gg + ',' + p.b + ',' + a + ')';
        g.fillRect(p.x + dx, p.y + dy, 2, 2);
      });
    }
    fs.writeFileSync(path.join(OUT, nome), cv.toBuffer('image/png'));
  }

  g.imageSmoothingEnabled = false;
  g.drawImage(vazio, 0, 0, 960, 540);
  g.drawImage(t, 0, 40, 320, 220, 180, 250, 220, 150);
  g.drawImage(hora, 0, 0, 320, 230, 560, 220, 240, 172);
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(402, 16, 156, 58);
  g.strokeStyle = '#6fe0ff';
  g.strokeRect(402, 16, 156, 58);
  g.fillStyle = '#eeeae0';
  g.font = 'bold 28px sans-serif';
  g.textAlign = 'center';
  g.fillText('8', 480, 46);
  g.font = '13px sans-serif';
  g.fillStyle = '#9aa0b4';
  g.fillText('+24', 480, 66);
  fs.writeFileSync(path.join(OUT, 'hora-vazio.png'), cv.toBuffer('image/png'));

  await cena(g, terminal, t, R.ficar[1] ? R.ficar[1].quem : 'T', R.ficar[1] ? R.ficar[1].fala : R.ficar[0].fala);
  fs.writeFileSync(path.join(OUT, 'hora-final-ficar.png'), cv.toBuffer('image/png'));
  await cena(g, final, jess, 'Jess', 'Reaberto. Dessa vez a gente resolve junto.');
  fs.writeFileSync(path.join(OUT, 'hora-final-mascara.png'), cv.toBuffer('image/png'));

  g.fillStyle = '#07060a';
  g.fillRect(0, 0, 960, 540);
  g.drawImage(final, 0, 0, 960, 540);
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(0, 0, 960, 540);
  g.fillStyle = '#f4f0e6';
  g.font = 'bold 28px sans-serif';
  g.textAlign = 'center';
  g.fillText('CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE', 480, 230);
  g.font = '20px sans-serif';
  g.fillText('Capítulo 2 — em breve', 480, 280);
  g.fillText('Você atendeu. Outra pessoa ainda não.', 480, 330);
  g.fillText(R.posCartao, 480, 380);
  fs.writeFileSync(path.join(OUT, 'hora-cartao.png'), cv.toBuffer('image/png'));

  g.fillStyle = '#100c14';
  g.fillRect(0, 0, 960, 540);
  g.textAlign = 'left';
  g.fillStyle = '#f4f0e6';
  g.font = 'bold 22px sans-serif';
  g.fillText('COLECIONÁVEIS', 24, 36);
  R.coletaveis.forEach((citem, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const x = 24 + col * 114;
    const y = 56 + row * 78;
    const aberto = i < 6;
    g.fillStyle = i === 0 ? '#6fe0ff' : '#241c30';
    g.fillRect(x, y, 104, 68);
    g.fillStyle = aberto ? '#121018' : '#6a6478';
    g.font = 'bold 16px sans-serif';
    g.fillText(citem.id, x + 10, y + 28);
    g.font = '12px sans-serif';
    g.fillText(aberto ? citem.tipo : '???', x + 10, y + 48);
  });
  g.fillStyle = '#16121c';
  g.fillRect(24, 300, 912, 200);
  g.strokeStyle = '#6fe0ff';
  g.strokeRect(24, 300, 912, 200);
  g.fillStyle = '#f4f0e6';
  g.font = '18px sans-serif';
  const abertoTxt = R.coletaveis[0].tipo + ' ' + R.coletaveis[0].id + ' — ' + R.coletaveis[0].texto;
  quebra(g, abertoTxt, 860).forEach((t, k) => g.fillText(t, 40, 340 + k * 26));
  fs.writeFileSync(path.join(OUT, 'hora-colecao.png'), cv.toBuffer('image/png'));
  console.log('visuais', R.coletaveis.length);
}

main().catch((e) => { console.error(e); process.exit(1); });
