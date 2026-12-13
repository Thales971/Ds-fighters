#!/usr/bin/env node
/* Mede o volume (LUFS, EBU R128) das músicas geradas por js/engine/score.js
   no Chromium, com a mesma cadeia do jogo (Score.chain + Score.voice), e
   compara com os mp3 de luta. Uso:
     node tools/score_loudness.cjs          (tabela)
     node tools/score_loudness.cjs --fit    (sugere STYLE_GAIN para -14 LUFS)
   Precisa de playwright e ffmpeg. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TARGET = -14;
const SECONDS = Number(process.env.SECONDS_RENDER || 60);
const STYLES = ['metal', 'rock', 'chip', 'synth', 'sombrio', 'menu', 'vitoria', 'derrota', 'chefe-kernor', 'chefe-nucleo'];

function measure(file) {
  /* ffmpeg escreve o relatorio do ebur128 no stderr */
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  return (r.stderr || '') + (r.stdout || '');
}
function parse(text) {
  const i = text.match(/I:\s+(-?[\d.]+) LUFS/g);
  const p = text.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/g);
  return {
    lufs: i ? Number(i[i.length - 1].match(/-?[\d.]+/)[0]) : NaN,
    peak: p ? Number((p[p.length - 1].match(/-?[\d.]+/) || ['-99'])[0]) : NaN,
  };
}
function lufsOf(file) { return parse(measure(file)); }

(async () => {
  const fit = process.argv.includes('--fit');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'score-lufs-'));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'js/engine/score.js'), 'utf8') });
  const rows = [];
  for (const style of STYLES) {
    const ids = await page.evaluate((st) => globalThis.Score.byStyle(st).slice(0, 3).map((t) => t.id), style);
    const vals = [];
    for (const id of ids) {
      const b64 = await page.evaluate(async ({ id, sec }) => {
        const S = globalThis.Score;
        const track = S.get(id);
        const sr = 44100;
        const ctx = new OfflineAudioContext(1, sec * sr, sr);
        const c = S.chain(ctx, track, false);
        c.filter.frequency.value = 2400; /* calor 0, como no começo da luta */
        c.out.gain.value = 1;
        c.out.connect(ctx.destination);
        for (const ev of S.compose(track, sec, false)) S.voice(ctx, c.master, ev, 0.05);
        const buf = await ctx.startRendering();
        const ch = buf.getChannelData(0);
        const pcm = new Int16Array(ch.length);
        for (let i = 0; i < ch.length; i++) pcm[i] = Math.max(-1, Math.min(1, ch[i])) * 32767;
        const u = new Uint8Array(pcm.buffer);
        let s = '';
        for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
        return btoa(s);
      }, { id, sec: SECONDS });
      const raw = path.join(tmp, id + '.raw');
      const wav = path.join(tmp, id + '.wav');
      fs.writeFileSync(raw, Buffer.from(b64, 'base64'));
      execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', raw, wav]);
      vals.push(lufsOf(wav));
    }
    const lufs = vals.reduce((a, v) => a + v.lufs, 0) / vals.length;
    const peak = Math.max(...vals.map((v) => v.peak));
    const gain = await page.evaluate((st) => globalThis.Score.STYLE_GAIN[st], style);
    rows.push({ style, lufs, peak, gain });
  }
  await browser.close();
  console.log('estilo          LUFS   pico dBFS  ganho');
  for (const r of rows) console.log(r.style.padEnd(14) + r.lufs.toFixed(1).padStart(7) + r.peak.toFixed(1).padStart(10) + String(r.gain).padStart(8));
  for (const f of ['assets/music/battle_rock_1.mp3', 'assets/music/battle_rock_2.mp3']) {
    const v = lufsOf(path.join(ROOT, f));
    console.log(path.basename(f).padEnd(14) + v.lufs.toFixed(1).padStart(7) + v.peak.toFixed(1).padStart(10) + '   (mp3)');
  }
  if (fit) {
    console.log('\nSTYLE_GAIN sugerido (alvo ' + TARGET + ' LUFS):');
    for (const r of rows) console.log("  '" + r.style + "': " + (r.gain * Math.pow(10, (TARGET - r.lufs) / 20)).toFixed(2) + ',');
  }
  fs.rmSync(tmp, { recursive: true, force: true });
})();
