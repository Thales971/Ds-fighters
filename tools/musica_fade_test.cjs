/* Troca de música sem corte seco: a faixa velha some aos poucos, a nova sobe
   aos poucos, stopMusic() ainda corta na hora, e os loops da história não têm
   buraco de silêncio no fim. */
const fs = require('fs');
const vm = require('vm');
const { spawnSync } = require('child_process');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class FakeAudio {
  constructor() { this.src = ''; this.paused = true; this.ended = false; this.volume = 1; this.loop = false; this.currentTime = 0; this.killed = false; }
  play() { this.paused = false; return { catch() {} }; }
  pause() { this.paused = true; }
  addEventListener() {}
  removeAttribute(k) { if (k === 'src') { this.src = ''; this.killed = true; } }
  load() {}
}
const playlist = {
  tracks: [{ file: 'assets/music/battle_rock_1.mp3', title: 'a', gain: 1 }, { file: 'assets/music/battle_rock_2.mp3', title: 'b', gain: 1 }],
  fallback: [], menu: { file: 'assets/music/menu_theme.mp3', title: 'menu', gain: 1 }, boss: [], shadow: [], menuTracks: [],
};
const ctx = { console, Math, JSON, Date, setTimeout, clearTimeout, setInterval, clearInterval, Audio: FakeAudio,
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(playlist) }), document: { getElementById: () => null } };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/engine/audio.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/trilha.js', 'utf8'), ctx);
const A = vm.runInContext('AudioSys', ctx);

(async () => {
  await A.init();
  A.unlocked = true;
  const menu = A.playMusic('menu', true);
  check('menu toca (sem fade: nada tocava antes)', menu && !menu.paused && menu._fadeK === undefined);
  const volMenu = menu.volume;
  const luta = A.playMusic('battle', true);
  check('luta comeca baixinho', luta && luta !== menu && luta.volume < 0.05, 'vol ' + (luta && luta.volume.toFixed(3)));
  check('menu nao corta na hora', !menu.paused && !menu.killed);
  await wait(500);
  check('menu abaixando', menu.volume < volMenu * 0.8 && menu.volume > 0, menu.volume.toFixed(3) + ' < ' + volMenu.toFixed(3));
  check('luta subindo', luta.volume > 0.02, luta.volume.toFixed(3));
  await wait(1000);
  check('menu some e e descarregado', menu.killed && menu.paused);
  check('luta no volume cheio', Math.abs(luta._fadeK - 1) < 1e-9 && luta.volume > 0.1, luta.volume.toFixed(3));

  /* historia: troca de cena tambem com fade */
  A.storyCue = 'ato3';
  A.playStory('ato3');
  const ato = A.music;
  check('ato da historia entra com fade', ato && ato !== luta && ato._fadeK !== undefined && ato._fadeK < 0.5);
  check('luta ainda some aos poucos', !luta.killed);
  /* stopMusic direto: corta tudo na hora, inclusive o que estava sumindo */
  A.stopMusic();
  check('stopMusic corta a faixa e o fade', ato.killed && luta.killed && A.music === null && A._fading.length === 0);

  /* loops sem buraco no fim (precisa de ffmpeg) */
  const ff = spawnSync('ffmpeg', ['-version']);
  if (ff.status === 0) {
    for (const f of ['poeira', 'final']) {
      const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', 'assets/story/music/' + f + '.ogg', '-af', 'silencedetect=n=-50dB:d=0.3', '-f', 'null', '-'], { encoding: 'utf8' });
      const gaps = (r.stderr.match(/silence_start/g) || []).length;
      check(f + '.ogg sem silencio de 0,3 s ou mais', gaps === 0, gaps + ' trechos');
    }
  } else console.log('(sem ffmpeg: pulei a checagem dos loops)');

  console.log(fails ? 'FADE: ' + fails + ' FALHAS de ' + n : 'FADE: TUDO OK (' + n + ')');
  process.exit(fails ? 1 : 0);
})();
