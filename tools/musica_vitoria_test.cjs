/* Tema curto de vitória/derrota: a música da fase (inclusive o ogg da
   história) abaixa enquanto ele toca, o tema não abaixa junto, e a música
   volta ao volume certo no fim. */
const fs = require('fs');
const vm = require('vm');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class FakeAudio {
  constructor() { this.src = ''; this.paused = true; this.volume = 1; this.loop = false; this.currentTime = 0; }
  play() { this.paused = false; return { catch() {} }; }
  pause() { this.paused = true; }
  addEventListener() {}
  removeAttribute() {}
  load() {}
}
const stings = [];
const Score = {
  forSting: (k) => ({ id: k + '-1', name: k, style: k }),
  start: () => { const h = { level: null, stopped: false, gain: { connect() {} }, setLevel(v) { this.level = v; }, stop() { this.stopped = true; } }; stings.push(h); return h; },
};
const ctx = { console, Math, JSON, Date, setTimeout, clearTimeout, setInterval, clearInterval, Audio: FakeAudio, Score,
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }), document: { getElementById: () => null } };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/engine/audio.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/trilha.js', 'utf8'), ctx);
const A = vm.runInContext('AudioSys', ctx);
A._useScore = () => false;

(async () => {
  A.unlocked = true;
  A.ctx = { destination: {}, currentTime: 0 };
  A.playStory('ato1');
  await wait(1200);
  const ato = A.music;
  const cheio = ato.volume;
  check('ato da historia tocando', ato && !ato.paused && cheio > 0, cheio.toFixed(3));
  A.sting('vitoria');
  const tema = stings[stings.length - 1];
  await wait(600);
  check('musica do ato abaixa com o tema', ato.volume < cheio * 0.35, ato.volume.toFixed(3) + ' de ' + cheio.toFixed(3));
  check('o tema nao abaixa junto', tema && tema.level > ato.volume * 2, tema && tema.level.toFixed(3));
  check('a musica nao para', !ato.paused);
  await wait(6000 + 1700);
  check('o tema acaba', tema.stopped);
  check('musica volta ao volume certo', Math.abs(ato.volume - cheio) < 0.005, ato.volume.toFixed(3));
  /* trocar de musica no meio do tema: nada fica abaixado */
  A.sting('derrota');
  await wait(300);
  A.playMusic('menu', true);
  check('trocar de musica cancela o abaixamento', A._stingDuck === 1);
  console.log(fails ? 'VITORIA: ' + fails + ' FALHAS de ' + n : 'VITORIA: TUDO OK (' + n + ')');
  process.exit(fails ? 1 : 0);
})();
