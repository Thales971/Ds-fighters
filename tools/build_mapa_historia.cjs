/* Mapa do capítulo 1 (A Hora Morta): uma tela por ato, cada uma com a sua arte
   (arte-fonte/historia/img/mapa-atos/atoN.jpg, gerada no Canva, sem personagem nem
   marcador pintado). As fases ficam em cima do caminho de pedras de cada arte, em
   coordenadas de 1280x720. O T do mapa é o chibi (t-chibi.png), desenhado pelo jogo.
   Uso: node tools/build_mapa_historia.cjs */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const W = 1280;
const H = 720;

const ATOS = [
  { id: 1, nome: 'A Rotina' },
  { id: 2, nome: 'As Rachaduras' },
  { id: 3, nome: 'O Buraco na Memória' },
  { id: 4, nome: '3:33' },
];

const NOMES = [
  'Terminal de ônibus', 'Café da madrugada', 'Oficina SENAI', 'Datacenter', 'Telhado da escola', 'Prédio do T',
  'Ginásio da quadra', 'Rua da casa queimada', 'Estúdio pixel', 'Quadra de areia', 'Ponte do rio', 'Antena do morro', 'Biblioteca noturna', 'Oficina dourada', 'Cadeira vazia',
  'Terminal sem letreiros', 'Pista de skate', 'Ponto de ônibus 3:33', 'Ponto na chuva', 'Telhado invertido', 'Centro vazio', 'Quarto do T', 'Sala de deploy', 'Oficina às 3:33',
  'Pátio do SESI', 'Biblioteca reorganizada', 'Represa dos relógios', 'Telhado no Fim do Mundo', 'Quarto 3:33 Infinito',
  'Terminal ao nascer do sol',
];

/* posição de cada fase (id 1..30) no caminho da arte do seu ato */
const POS = {
  1: [1, 104, 404], 2: [1, 292, 446], 3: [1, 486, 476], 4: [1, 668, 514], 5: [1, 858, 552], 6: [1, 1040, 586],
  7: [2, 1190, 512], 8: [2, 1012, 528], 9: [2, 846, 560], 10: [2, 686, 548], 11: [2, 566, 476], 12: [2, 446, 448], 13: [2, 322, 428], 14: [2, 196, 408], 15: [2, 66, 400],
  16: [3, 64, 392], 17: [3, 194, 432], 18: [3, 332, 480], 19: [3, 472, 506], 20: [3, 612, 520], 21: [3, 752, 526], 22: [3, 892, 522], 23: [3, 1032, 516], 24: [3, 1172, 506],
  25: [4, 124, 336], 26: [4, 380, 336], 27: [4, 640, 404], 28: [4, 912, 334], 29: [4, 1160, 352],
  30: [1, 196, 372],
};

function nos() {
  return NOMES.map((nome, i) => {
    const id = i + 1;
    const [act, x, y] = POS[id];
    return { id, act, x, y, nome, memoria: id === 14 || id === 19 || id === 24, chefe: id === 29 };
  });
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const story = path.join(root, 'assets/story');
  fs.mkdirSync(story, { recursive: true });
  for (const a of ATOS) {
    const img = await loadImage(path.join(root, 'arte-fonte/historia/img/mapa-atos/ato' + a.id + '.jpg'));
    const c = createCanvas(W, H);
    c.getContext('2d').drawImage(img, 0, 0, W, H);
    fs.writeFileSync(path.join(story, 'mapa-ato' + a.id + '.jpg'), c.toBuffer('image/jpeg', { quality: 0.86 }));
    a.img = 'assets/story/mapa-ato' + a.id + '.jpg';
  }
  const chibi = path.join(root, 'assets/story/t-chibi.png');
  if (!fs.existsSync(chibi)) throw new Error('falta assets/story/t-chibi.png');
  const out = { w: W, h: H, atos: ATOS, nos: nos(), cap2: { act: 1, x: 1068, y: 150, nome: 'Capítulo 2 — em breve' } };
  fs.writeFileSync(path.join(story, 'mapa-nos.json'), JSON.stringify(out, null, 2));
  console.log('mapa:', out.nos.length, 'fases em', ATOS.length, 'atos');
}

main().catch((e) => { console.error(e); process.exit(1); });
