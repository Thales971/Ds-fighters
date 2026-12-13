/* Volume igual entre as músicas: as geradas por score.js têm ganho por estilo
   (medido por tools/score_loudness.cjs) e as faixas da história têm ganho que
   leva todas a -14 LUFS. Sem isso o som pulava entre faixas. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { spawnSync } = require('child_process');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const Score = require(path.join(__dirname, '..', 'js', 'engine', 'score.js'));
const styles = [...new Set(Score.tracks.map((t) => t.style))];
check('todo estilo tem ganho', styles.every((s) => Number.isFinite(Score.STYLE_GAIN[s]) && Score.STYLE_GAIN[s] > 1), styles.map((s) => s + '=' + Score.STYLE_GAIN[s]).join(' '));
check('ganho nao exagera', styles.every((s) => Score.STYLE_GAIN[s] <= 6));
/* cadeia: compressor e limitador depois do ganho */
const nodes = [];
const param = () => ({ value: 0 });
const node = (kind) => { const o = { kind, gain: param(), frequency: param(), Q: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), type: '', to: [], connect(d) { this.to.push(d); return d; } }; nodes.push(o); return o; };
const fakeCtx = { createGain: () => node('gain'), createBiquadFilter: () => node('filter'), createDynamicsCompressor: () => node('comp') };
const c = Score.chain(fakeCtx, Score.get('rock-1'), false);
check('cadeia filtro > compressor > ganho > limitador > saida', c.master.to[0] === c.filter && c.filter.to[0] === c.comp && c.comp.to[0] === c.makeup && c.makeup.to[0] === c.limit && c.limit.to[0] === c.out);
check('ganho do estilo aplicado', c.makeup.gain.value === Score.STYLE_GAIN.rock);
check('saida comeca muda (sobe com o volume do jogador)', c.out.gain.value === 0);

/* historia: lufs + ganho = -14 */
const ctx = { console, Math, JSON, fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }), Audio: class { play() { return { catch() {} }; } }, document: { getElementById: () => null } };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/engine/audio.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/trilha.js', 'utf8'), ctx);
const book = vm.runInContext('HORA_TRILHA', ctx);
const A = vm.runInContext('AudioSys', ctx);
const hasFf = spawnSync('ffmpeg', ['-version']).status === 0;
for (const [id, t] of Object.entries(book)) {
  const final = t.lufs + 20 * Math.log10(t.gain);
  check(id + ' fica perto de -14 LUFS', Math.abs(final + 14) < 0.6, final.toFixed(1));
  if (hasFf) {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', t.file, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
    const m = (r.stderr.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop();
    const real = m ? Number(m.match(/-?[\d.]+/)[0]) : NaN;
    check(id + ' lufs anotado bate com o arquivo', Math.abs(real - t.lufs) < 0.5, real + ' vs ' + t.lufs);
  }
}
check('trackGain aceita ganho da historia ate 2.5', A.trackGain(2.27) === 2.27 && A.trackGain(9) === 2.5 && A.trackGain(-1) === 1);
console.log(fails ? 'VOLUME: ' + fails + ' FALHAS de ' + n : 'VOLUME: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
