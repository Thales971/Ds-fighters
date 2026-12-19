/* Mapa do capítulo 1: 30 nós, quatro atos, ilha do capítulo 2 trancada, chibi 5x4. */
const fs = require('fs');
const { loadImage } = require('canvas');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const mapa = JSON.parse(fs.readFileSync('assets/story/mapa-nos.json', 'utf8'));
check('30 fases no mapa', mapa.nos.length === 30, String(mapa.nos.length));
const atos = [0, 0, 0, 0, 0];
mapa.nos.forEach((nd) => { atos[nd.act] = (atos[nd.act] || 0) + 1; });
check('ato I tem 7 nós (6 + o epílogo que volta)', atos[1] === 7, JSON.stringify(atos));
check('ato II tem 9', atos[2] === 9);
check('ato III tem 9', atos[3] === 9);
check('ato IV tem 5', atos[4] === 5);
check('capítulo 2 é um ponto separado, sem id de fase', mapa.cap2 && !mapa.cap2.id && /em breve/i.test(mapa.cap2.nome));
check('chefe é a fase 29', mapa.nos.find((nd) => nd.id === 29).chefe);
const html = fs.readFileSync('index.html', 'utf8');
check('HISTÓRIA no menu abre a Hora Morta; O Último Deploy fica em EXTRAS como bônus', /data-go="hora"><span>HISTÓRIA</.test(html) && (() => {
  /* o bônus tem que estar dentro do grupo EXTRAS: depois do título EXTRAS e antes do próximo grupo */
  const ini = html.indexOf('mm-grupo">EXTRAS');
  const fim = html.indexOf('mm-grupo">', ini + 1);
  const b = html.indexOf('data-go="historia"');
  return ini >= 0 && b > ini && (fim < 0 || b < fim) && html.split('data-go="historia"').length === 2;
})());
const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('o menu abre o mapa sem trocar o fluxo da história antiga', ui.includes("go === 'hora'") && ui.includes("go === 'historia'") === false);
const src = fs.readFileSync('js/story/mapa.js', 'utf8');
check('entrar na ilha avisa que o capítulo 2 vem depois', src.includes('Novos capítulos em breve'));
check('os quatro atos no rótulo do mapa', src.includes('A Rotina') && src.includes('As Rachaduras') && src.includes('O Buraco na Memória') && src.includes('Ato IV · 3:33'));

(async () => {
  const ch = await loadImage('assets/story/t-chibi.png');
  const fw = Math.floor(ch.width / 4), fh = Math.floor(ch.height / 5);
  check('chibi cabe em 5 linhas e 4 colunas', fw >= 64 && fh >= 64 && fw * 4 <= ch.width && fh * 5 <= ch.height, ch.width + 'x' + ch.height + ' celula ' + fw + 'x' + fh);
  const im = await loadImage('assets/story/mapa.png');
  check('mapa ilustrado existe', im.width === 2000 && im.height === 1280, im.width + 'x' + im.height);
  console.log(fails ? 'MAPA: ' + fails + ' FALHAS de ' + n : 'MAPA: TUDO OK (' + n + ')');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
