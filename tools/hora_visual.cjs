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
  const terminalMap = await loadImage(path.join(root, 'assets/maps/v21/terminal-onibus-far.png'));
  const terminal = await loadImage(path.join(root, 'assets/story/cenas/cena_terminal.jpg'));
  const final = await loadImage(path.join(root, 'assets/story/cenas/cena_final.jpg'));
  const vazio = await loadImage(path.join(root, 'assets/story/vazio.jpg'));
  const senior = await loadImage(path.join(root, 'assets/sprites/dev-senior.png'));
  const t = await loadImage(path.join(root, 'assets/sprites/t.png'));
  const hora = await loadImage(path.join(root, 'assets/sprites/hora-morta.png'));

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
  /* Célula inteira, sem suavizar, pés na linha do chão, longe do poste. */
  g.drawImage(t, 0, 0, 320, 260, 250 - 160, 458 - 246, 320, 260);
  g.drawImage(hora, 0, 0, 320, 260, 500 - 160, 458 - 246, 320, 260);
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

  const ficarTela = (R.ficar || []).concat([{ quem: 'TELA', fala: '5:59' }, { quem: 'TELA', fala: 'Ônibus 414' }]);
  await cena(g, terminalMap, t, ficarTela[3].quem, ficarTela[3].fala + '  ·  5:59  ·  Ônibus 414');
  fs.writeFileSync(path.join(OUT, 'hora-final-ficar.png'), cv.toBuffer('image/png'));
  const voz = (R.epilogo || []).filter((l) => l.quem === 'Dev Sênior');
  await cena(g, terminalMap, senior, 'Dev Sênior', '3:34  ·  Ônibus 001.  ' + (voz[0] ? voz[0].fala : ''));
  fs.writeFileSync(path.join(OUT, 'hora-final-mascara.png'), cv.toBuffer('image/png'));
  await cena(g, terminalMap, senior, 'Dev Sênior', voz[2] ? voz[2].fala : 'Experiência conta.');
  fs.writeFileSync(path.join(OUT, 'hora-final-voz.png'), cv.toBuffer('image/png'));
  const peito = createCanvas(360, 280);
  peito.getContext('2d').drawImage(final, 860, 40, 360, 280, 0, 0, 360, 280);
  fs.writeFileSync(path.join(OUT, 'hora-peito-final.png'), peito.toBuffer('image/png'));
  const poeiraCena = await loadImage(path.join(root, 'assets/story/cenas/cena_poeira.jpg'));
  const peito2 = createCanvas(360, 280);
  peito2.getContext('2d').drawImage(poeiraCena, 880, 20, 360, 280, 0, 0, 360, 280);
  fs.writeFileSync(path.join(OUT, 'hora-peito-poeira.png'), peito2.toBuffer('image/png'));
  const peitoS = createCanvas(320, 260);
  peitoS.getContext('2d').drawImage(hora, 0, 0, 320, 260, 0, 0, 320, 260);
  fs.writeFileSync(path.join(OUT, 'hora-peito-sprite.png'), peitoS.toBuffer('image/png'));

  g.fillStyle = '#07060a';
  g.fillRect(0, 0, 960, 540);
  g.drawImage(final, 0, 0, 960, 540);
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(0, 0, 960, 540);
  g.fillStyle = '#f4f0e6';
  g.font = 'bold 28px sans-serif';
  g.textAlign = 'center';
  g.fillText('4:44', 480, 180);
  g.font = 'bold 22px sans-serif';
  g.fillText(R.posCartao, 480, 230);
  g.font = '20px sans-serif';
  g.fillText('CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE', 480, 300);
  g.fillText('Capítulo 2 — em breve', 480, 340);
  fs.writeFileSync(path.join(OUT, 'hora-cartao.png'), cv.toBuffer('image/png'));

  g.imageSmoothingEnabled = false;
  g.drawImage(oficina, 0, 0, 960, 540);
  g.drawImage(oficinaMid, 0, 0, 960, 540);
  g.fillStyle = 'rgba(8,6,12,0.45)';
  g.fillRect(0, 0, 960, 540);
  g.textAlign = 'left';
  g.fillStyle = '#f4f0e6';
  g.font = 'bold 22px sans-serif';
  g.fillText('COLECIONÁVEIS', 24, 36);
  R.coletaveis.forEach((citem, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const x = 24 + col * 116;
    const y = 52 + row * 78;
    const aberto = i < 6;
    g.fillStyle = i === 0 ? '#6fe0ff' : 'rgba(8,6,12,0.78)';
    g.fillRect(x, y, 104, 70);
    g.strokeStyle = i === 0 ? '#f4f0e6' : '#3a3348';
    g.strokeRect(x, y, 104, 70);
    const ox = x + 30;
    const oy = y + 12;
    g.globalAlpha = aberto ? 1 : 0.35;
    if (citem.tipo === 'Bilhete') {
      g.fillStyle = '#f2d56b';
      g.fillRect(ox, oy, 40, 46);
    } else if (citem.tipo === 'Foto') {
      g.fillStyle = '#f4f0e6';
      g.fillRect(ox, oy, 42, 48);
      g.fillStyle = '#3a6ea5';
      g.fillRect(ox + 4, oy + 4, 34, 26);
    } else if (citem.tipo === 'Recado') {
      g.fillStyle = '#1a1c24';
      g.fillRect(ox - 4, oy + 10, 50, 28);
      g.fillStyle = '#6fe0ff';
      for (let k = 0; k < 7; k++) g.fillRect(ox + k * 6, oy + 28 - (k % 3) * 6, 3, 8 + (k % 3) * 5);
    } else {
      g.fillStyle = '#8c3a3a';
      g.fillRect(ox, oy, 42, 48);
      g.fillStyle = '#f4f0e6';
      g.fillRect(ox + 8, oy + 4, 30, 40);
    }
    g.globalAlpha = 1;
  });
  g.fillStyle = 'rgba(8,6,12,0.88)';
  g.fillRect(24, 360, 912, 156);
  g.strokeStyle = '#6fe0ff';
  g.lineWidth = 2;
  g.strokeRect(24, 360, 912, 156);
  g.fillStyle = '#6fe0ff';
  g.fillRect(24, 324, 140, 36);
  g.fillStyle = '#121018';
  g.font = 'bold 20px sans-serif';
  g.fillText(R.coletaveis[0].tipo, 36, 349);
  g.fillStyle = '#f4f0e6';
  g.font = '22px sans-serif';
  quebra(g, R.coletaveis[0].id + ' — ' + R.coletaveis[0].texto, 860).forEach((t, k) => g.fillText(t, 40, 408 + k * 30));
  fs.writeFileSync(path.join(OUT, 'hora-colecao.png'), cv.toBuffer('image/png'));
  console.log('visuais', R.coletaveis.length);
}

main().catch((e) => { console.error(e); process.exit(1); });
