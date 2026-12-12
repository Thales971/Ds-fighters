/* Música procedural: cem faixas, sem estalo, sem autoplay, leve no celular. */
const fs = require('fs');
const path = require('path');
const Score = require(path.join(__dirname, '..', 'js', 'engine', 'score.js'));
let fails = 0;
const check = (name, cond, extra) => {
  console.log((cond ? 'OK   ' : 'FALHA') + ' ' + name + (extra ? ' — ' + extra : ''));
  if (!cond) fails++;
};

const tracks = Score.tracks;
check('cem faixas', tracks.length === 100, String(tracks.length));
const ids = new Set(tracks.map((t) => t.id));
const names = new Set(tracks.map((t) => t.name));
check('ids unicos', ids.size === tracks.length);
check('nomes unicos em portugues', names.size === tracks.length && tracks.every((t) => /[a-záàâãéêíóôõúç]/i.test(t.name)));
const keys = new Set(tracks.map((t) => t.key));
const modes = new Set(tracks.map((t) => t.mode));
const bpms = new Set(tracks.map((t) => t.bpm));
check('varia tom, modo e BPM', keys.size >= 8 && modes.size >= 4 && bpms.size >= 15, keys.size + ' tons, ' + modes.size + ' modos, ' + bpms.size + ' bpms');
const styles = ['metal', 'rock', 'chip', 'synth', 'sombrio', 'menu', 'vitoria', 'derrota', 'chefe-kernor', 'chefe-nucleo'];
check('todos os estilos', styles.every((s) => tracks.some((t) => t.style === s)));
check('estrutura intro A B refrao no fonte', /return 'intro'/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'engine', 'score.js'), 'utf8')) && /return 'refrao'/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'engine', 'score.js'), 'utf8')));

const metal = Score.get('metal-1');
const sombrio = Score.get('sombrio-1');
const a = Score.compose(metal, 12, false);
const b = Score.compose(metal, 12, false);
check('compor e deterministico', a.length === b.length && a[0].freq === b[0].freq && a.length > 20);
check('passa do intro', Math.max(...a.map((e) => e.t)) > 8);
['menu-1', 'vitoria-1', 'derrota-1', 'chefe-kernor-1', 'chefe-nucleo-1', 'metal-1'].forEach((id) => {
  const ev = Score.compose(Score.get(id), 20, false);
  check(id + ' frequencia finita', ev.length > 0 && ev.every((e) => Number.isFinite(e.freq) && e.freq > 0));
});
check('cap vale para qualquer voz', Score.admitVoice(5, 6) === true && Score.admitVoice(6, 6) === false && Score.admitVoice(11, 12) === true && Score.admitVoice(12, 12) === false);
const lite = Score.compose(metal, 8, true);
const full = Score.compose(metal, 8, false);
check('celular usa menos notas', lite.length < full.length, lite.length + ' < ' + full.length);
check('teto de vozes baixo no celular', Score.MAX_VOICES_LITE <= 6 && Score.MAX_VOICES <= 12);

function clicks(track) {
  const rendered = Score.renderPcm(track, 2, 22050, false);
  const pcm = rendered.pcm;
  let maxd = 0;
  for (let i = 1; i < pcm.length; i++) {
    const d = Math.abs(pcm[i] - pcm[i - 1]);
    if (d > maxd) maxd = d;
  }
  return { maxd, head: Math.abs(pcm[0]), tail: Math.abs(pcm[pcm.length - 1]), peak: rendered.peak };
}
const c1 = clicks(metal);
const c2 = clicks(sombrio);
check('metal sem estalo', c1.maxd < 0.35 && c1.head < 0.02 && c1.tail < 0.05 && c1.peak < 1, 'delta ' + c1.maxd.toFixed(3));
check('piano sombrio sem estalo', c2.maxd < 0.35 && c2.head < 0.02 && c2.tail < 0.05, 'delta ' + c2.maxd.toFixed(3));

const t0 = Date.now();
Score.renderPcm(metal, 4, 22050, true);
check('render leve', Date.now() - t0 < 1500, (Date.now() - t0) + ' ms');

const stageSynth = Score.styleForStage({ id: 'cyberpunk', weather: ['rain'] }, 'versus');
const stageStory = Score.styleForStage({ id: 'treino-dojo' }, 'historia');
const stageLava = Score.styleForStage({ id: 'rust', embers: true }, 'versus');
check('mapa escolhe estilo', stageSynth === 'synth' && stageStory === 'sombrio' && stageLava === 'metal', [stageSynth, stageStory, stageLava].join(' '));
check('chefe kernor e nucleo sao listas proprias', Score.forBoss('kernor').style === 'chefe-kernor' && Score.forBoss('nucleo').style === 'chefe-nucleo');

const audio = fs.readFileSync(path.join(__dirname, '..', 'js', 'engine', 'audio.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
check('menu procedural nao substitui o mp3 no fonte', /kind === 'menu' \|\| this\.usingOwn\(\)\) return false/.test(audio));
{
  const vm = require('vm');
  const locked = {
    console, Math, Date, setTimeout, clearTimeout, JSON,
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ tracks: [{ file: 'assets/music/battle_rock_1.mp3', title: 'a', gain: 1 }], menu: { file: 'assets/music/menu_theme.mp3', title: 'menu', gain: 1 } }) }),
    Audio: class {
      constructor() { this.src = ''; this.paused = true; this.volume = 1; this.loop = false; this.currentTime = 0; this.started = false; }
      play() { this.started = true; this.paused = false; return { catch() {} }; }
      pause() { this.paused = true; }
      addEventListener() {}
      removeAttribute() {}
      load() {}
    },
    Profile: { data: { settings: { music: 0.3, sfx: 0.8, voice: 0.9, mute: false } }, setting() { return null; } },
    window: {}, document: { addEventListener() {}, body: { classList: { contains: () => false } } },
  };
  locked.globalThis = locked;
  vm.createContext(locked);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'engine', 'audio.js'), 'utf8'), locked, { filename: 'audio.js' });
  const lockedRes = JSON.parse(vm.runInContext(`
    AudioSys.playMusic('battle');
    JSON.stringify({ pending: AudioSys.pending, music: !!AudioSys.music, unlocked: AudioSys.unlocked });
  `, locked));
  check('playMusic travado nao inicia audio', lockedRes.pending === 'battle' && lockedRes.music === false && lockedRes.unlocked === false, JSON.stringify(lockedRes));
}
check('jukebox e volume de musica ja existente', html.includes('id="btn-jukebox"') && html.includes('data-set="music"') && html.includes('id="btn-own-music"'));
const jukeboxSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'ui.js'), 'utf8').split('bindJukebox()')[1].split('updateTouch()')[0];
check('jukebox nao injeta html', !/innerHTML/.test(jukeboxSrc));
check('score entra antes do audio e vai no exe', html.indexOf('js/engine/score.js') > 0 && html.indexOf('js/engine/score.js') < html.indexOf('js/engine/audio.js'));
check('tres mp3 proprios seguem no disco', ['assets/music/menu_theme.mp3', 'assets/music/battle_rock_1.mp3', 'assets/music/battle_rock_2.mp3'].every((p) => fs.existsSync(path.join(__dirname, '..', p))));
check('fonte nao chama start sozinho', !/^Score\.start\(/m.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'engine', 'score.js'), 'utf8')));

console.log('---');
console.log(fails === 0 ? 'SCORE: TUDO OK' : 'SCORE: ' + fails + ' FALHAS');
process.exit(fails ? 1 : 0);
