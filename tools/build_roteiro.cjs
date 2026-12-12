/* Tira as falas do roteiro, sem resumir. Rubrica de cena não vira fala. */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const md = fs.readFileSync(path.join(root, 'arte-fonte/historia/roteiro_final.md'), 'utf8');

const RE = /(?:\*\*)?([A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-Za-zÁÉÍÓÚÃÕÂÊÔÇáéíóúãõâêôç .']{0,28}?)(?:\*\*)?(?:\s*\([^)]{0,120}\))?(?:\s*\[[^\]]{0,80}\])?\s*:\s*"([^"]+)"/g;
const NOMES = {
  'T': 'T', 'T JOVEM': 'T', 'NARRADOR': 'NARRADOR', 'JESS': 'Jess', 'LZIN': 'Lzin',
  'KAUÊ': 'Kauê', 'DANTE': 'Dante', 'URBANO': 'Urbano', 'LYRA': 'Lyra',
  'DEV SÊNIOR': 'Dev Sênior', 'DEV VETERANO': 'Dev Veterano', 'VIGILANTE': 'Vigilante',
  'HORA MORTA': 'Hora Morta', 'CAPTCHA GUARD': 'Captcha Guard', 'CRACKER': 'Cracker',
  'LARPER': 'Larper', 'HACKER': 'Hacker',
};

function quemOk(s) {
  const parts = s.replace(/\*+/g, '').split(/[^A-Za-zÁÉÍÓÚÃÕÂÊÔÇáéíóúãõâêôç]+/).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const q = parts.slice(i).join(' ').toUpperCase();
    if (NOMES[q]) return NOMES[q];
  }
  return '';
}

function falas(bloco) {
  const out = [];
  const vistos = new Set();
  let m;
  const re = new RegExp(RE.source, 'g');
  while ((m = re.exec(bloco))) {
    const quem = quemOk(m[1]);
    const fala = m[2].replace(/\s+/g, ' ').trim();
    if (!quem || fala.length < 2) continue;
    const k = quem + '|' + fala;
    if (vistos.has(k)) continue;
    vistos.add(k);
    out.push({ quem, fala });
  }
  const solta = /\(\s*✓\s*([a-z0-9-]+)\.[^)]*\)\s*:\s*"([^"]+)"/g;
  const porId = { lzinn: 'Lzin', jess: 'Jess', kaue: 'Kauê', dante: 'Dante', urbano: 'Urbano', lyra: 'Lyra', thl: 'Vigilante', 'dev-senior': 'Dev Sênior', 'dev-veterano': 'Dev Veterano', cracker: 'Cracker', larper: 'Larper', 'captcha-guard': 'Captcha Guard', hacker: 'Hacker', t: 'T' };
  while ((m = solta.exec(bloco))) {
    const quem = porId[m[1]];
    const fala = m[2].replace(/\s+/g, ' ').trim();
    if (!quem) continue;
    const k = quem + '|' + fala;
    if (vistos.has(k)) continue;
    vistos.add(k);
    out.push({ quem, fala });
  }
  const suss = /\(sussurro[^)]*\)\s*:\s*"([^"]+)"/g;
  while ((m = suss.exec(bloco))) {
    const fala = m[1].replace(/\s+/g, ' ').trim();
    const k = 'T|' + fala;
    if (vistos.has(k)) continue;
    vistos.add(k);
    out.push({ quem: 'T', fala });
  }
  return out;
}

const pedacos = md.split(/### FASE (\d+)/);
const fases = [];
for (let i = 1; i < pedacos.length; i += 2) {
  const id = Number(pedacos[i]);
  const corpo = pedacos[i + 1].split(/\n### /)[0];
  const chave = corpo.search(/#### CENA-CHAVE/);
  let antes;
  let depois;
  if (chave >= 0) {
    const chaveBloco = corpo.slice(chave);
    const meio = chaveBloco.search(/Depois das lutas|Volta ao presente/);
    if (meio >= 0) {
      antes = falas(corpo.slice(0, corpo.search(/\n- \*\*Luta/)) + '\n' + chaveBloco.slice(0, meio));
      depois = falas(chaveBloco.slice(meio));
    } else {
      antes = falas(corpo.slice(0, corpo.search(/\n- \*\*Luta/)));
      depois = falas(chaveBloco);
    }
  } else {
    const dep = corpo.search(/\*\*Depois/);
    const luta = corpo.search(/\n- \*\*Luta/);
    const corte = dep >= 0 ? dep : luta;
    antes = falas(corte < 0 ? corpo : corpo.slice(0, corte));
    depois = falas(corte < 0 ? '' : corpo.slice(corte));
  }
  if (id === 24) {
    const seq = falas(corpo.slice(corpo.search(/#### CENA-CHAVE/)));
    let iPo = -1;
    seq.forEach((l, i) => { if (l.fala === 'Não é bug seu.') iPo = i; });
    if (iPo >= 0) seq.splice(iPo + 1, 0, { tipo: 'po' });
    const volta = seq.findIndex((l) => l.fala && l.fala.indexOf('Eu não atendi') === 0);
    antes = seq.slice(0, volta < 0 ? seq.length : volta);
    depois = volta < 0 ? [] : seq.slice(volta);
  }
  const po = id === 24;
  fases.push({ id, antes, depois, po });
}

const fin = md.split('## FINAIS')[1].split('## GANCHOS')[0];
const ficar = falas(fin.split('### FINAL "TIRAR')[0]);
const mascaraBloco = fin.split('### FINAL "TIRAR A MÁSCARA"')[1].split('### EPÍLOGO')[0];
const mascara = falas(mascaraBloco);
const epi = fin.split('### EPÍLOGO')[1].split('### PÓS-CRÉDITOS')[0];
const epilogo = falas(epi);
const pos = fin.split('### PÓS-CRÉDITOS')[1] || '';
const posFalas = falas(pos);
const posCartao = (pos.match(/\*\*Texto na tela:\*\* "([^"]+)"/) || [])[1] || 'Toda pessoa tem uma hora que não passa.';

const colBloco = md.split('## COLECIONÁVEIS')[1].split('## PODERES')[0];
const coletaveis = [];
const cre = /- ([RBFD]\d+) \(([^)]+)\): ([^\n]+)/g;
let cm;
while ((cm = cre.exec(colBloco))) {
  const id = cm[1];
  const onde = cm[2];
  const resto = cm[3].trim();
  const aspas = [...resto.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  const texto = aspas.length ? aspas.join(' ') : resto.replace(/\*\([^*]*\)\*/g, '').trim();
  const fase = Number((onde.match(/fase (\d+)/) || [])[1] || 0);
  const tipo = id[0] === 'R' ? 'Recado' : id[0] === 'B' ? 'Bilhete' : id[0] === 'F' ? 'Foto' : 'Diário';
  coletaveis.push({ id, fase, tipo, texto });
}

const abertura = [
  { quem: 'TELA', fala: '3:33' },
  { quem: 'TELA', fala: '5:59' },
  { quem: 'TELA', fala: '412' },
];

function palavras(arr) {
  return (arr || []).reduce((s, l) => s + (l.fala ? l.fala.split(/\s+/).filter(Boolean).length : 0), 0);
}
let total = palavras(abertura) + palavras(ficar) + palavras(mascara) + palavras(epilogo) + palavras(posFalas);
fases.forEach((f) => { total += palavras(f.antes) + palavras(f.depois); });
coletaveis.forEach((c) => { total += c.texto.split(/\s+/).filter(Boolean).length; });

const dados = { abertura, fases, ficar, mascara, epilogo, pos: posFalas, posCartao, coletaveis };
const js = '/* Gerado por tools/build_roteiro.cjs a partir de arte-fonte/historia/roteiro_final.md. Não resumir. */\nconst HORA_ROTEIRO = ' + JSON.stringify(dados) + ';\n';
fs.writeFileSync(path.join(root, 'js/story/roteiro.js'), js);
console.log('fases', fases.length, 'coletaveis', coletaveis.length, 'palavras', total);
fases.forEach((f) => console.log(String(f.id).padStart(2), 'antes', f.antes.length, 'depois', f.depois.length));
if (coletaveis.length !== 23) process.exit(1);
