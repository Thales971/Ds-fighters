/* Mapa do capítulo 1: 30 nós, uma tela por ato, ilha do capítulo 2 trancada, chibi 5x4. */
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
check('quatro atos, cada um com a sua arte', Array.isArray(mapa.atos) && mapa.atos.length === 4 && mapa.atos.every((a) => fs.existsSync(a.img)));
check('toda fase cabe na tela do seu ato (1280x720)', mapa.nos.every((nd) => nd.x > 30 && nd.x < 1250 && nd.y > 120 && nd.y < 690));
check('o epílogo fica no ato I, perto da fase 1', (() => { const a = mapa.nos.find((nd) => nd.id === 30), b = mapa.nos.find((nd) => nd.id === 1); return a.act === 1 && Math.hypot(a.x - b.x, a.y - b.y) < 140; })());
check('fases de um ato não se sobrepõem', mapa.nos.every((a) => mapa.nos.every((b) => a === b || a.act !== b.act || Math.hypot(a.x - b.x, a.y - b.y) > 60)));
check('chefe é a fase 29', mapa.nos.find((nd) => nd.id === 29).chefe);
const html = fs.readFileSync('index.html', 'utf8');
check('botão novo no menu, o da história antiga continua', html.includes('data-go="hora"') && html.includes('data-go="historia"'));
const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('o menu abre o mapa sem trocar o fluxo da história antiga', ui.includes("go === 'hora'") && ui.includes("go === 'historia'") === false);
const src = fs.readFileSync('js/story/mapa.js', 'utf8');
check('entrar na ilha avisa que o capítulo 2 vem depois', src.includes('Novos capítulos em breve'));
check('dá para entrar pelo botão ENTRAR e tocando no T', src.includes("liga('hora-entrar'") && /toque no T/.test(src) && html.includes('id="hora-entrar"'));
check('abas dos atos e setas no mapa', html.includes('id="hora-atos"') && html.includes('id="hora-ant"') && html.includes('id="hora-prox"'));
check('a arte do mapa não tem o T pintado (o T é o chibi do jogo)', !fs.existsSync('assets/story/mapa.png'));
check('os quatro atos com nome', ['A Rotina', 'As Rachaduras', 'O Buraco na Memória', '3:33'].every((n) => mapa.atos.some((a) => a.nome === n)));

/* VOLTAR/Esc no mapa: o mapa abre sem pilha, então tem que cair no menu (antes não fazia nada) */
{
  const vm = require('vm');
  const UI = { screen: 'hora-mapa', stack: [], foi: '', back() { this.foi = 'back-velho'; }, toMenu() { this.foi = 'menu'; }, show() {} };
  const ctx = { UI, document: { querySelector: () => null, getElementById: () => null }, window: { addEventListener() {}, removeEventListener() {} }, cancelAnimationFrame() {}, HoraUI: { aberta: () => false }, console };
  vm.createContext(ctx);
  vm.runInContext(src + ';this.StoryMap = StoryMap;', ctx);
  UI.back();
  check('VOLTAR no mapa vai para o menu', UI.foi === 'menu', UI.foi);
  ctx.HoraUI.aberta = () => true; UI.foi = '';
  UI.back();
  check('VOLTAR com uma caixa aberta não sai do mapa', UI.foi === '', UI.foi);
}
check('caminho longo no mapa vira um salto (não anda 20 fases)', /rota\.length > 4/.test(src) && src.includes('this.saltar'));

(async () => {
  const ch = await loadImage('assets/story/t-chibi.png');
  const fw = Math.floor(ch.width / 4), fh = Math.floor(ch.height / 5);
  check('chibi cabe em 5 linhas e 4 colunas', fw >= 64 && fh >= 64 && fw * 4 <= ch.width && fh * 5 <= ch.height, ch.width + 'x' + ch.height + ' celula ' + fw + 'x' + fh);
  for (const a of mapa.atos) {
    const im = await loadImage(a.img);
    check('arte do ato ' + a.id + ' em 1280x720', im.width === 1280 && im.height === 720, im.width + 'x' + im.height);
  }
  console.log(fails ? 'MAPA: ' + fails + ' FALHAS de ' + n : 'MAPA: TUDO OK (' + n + ')');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
