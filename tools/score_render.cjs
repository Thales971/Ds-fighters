/* Amostras para ouvir. Não entram no site: grava .ogg fora do repositório. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const Score = require(path.join(__dirname, '..', 'js', 'engine', 'score.js'));

const outDir = process.argv[2] || path.join('/opt/cursor/artifacts');
fs.mkdirSync(outDir, { recursive: true });
const picks = ['metal-1', 'rock-3', 'chip-2', 'synth-4', 'sombrio-2', 'menu-1', 'chefe-kernor-1', 'chefe-nucleo-1'];

function wav(pcm, rate) {
  const n = pcm.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]));
    buf.writeInt16LE((s * 32767) | 0, 44 + i * 2);
  }
  return buf;
}

for (const id of picks) {
  const track = Score.get(id);
  const rendered = Score.renderPcm(track, 30, 32000, false);
  const file = path.join(outDir, 'faixa-' + id + '.ogg');
  const ff = spawnSync('ffmpeg', ['-y', '-f', 's16le', '-ar', '32000', '-ac', '1', '-i', 'pipe:0', '-c:a', 'libvorbis', '-q:a', '2', file], {
    input: wav(rendered.pcm, rendered.rate).subarray(44),
    stdio: ['pipe', 'ignore', 'pipe'],
  });
  if (ff.status !== 0) {
    console.error(id, ff.stderr && ff.stderr.toString().slice(-200));
    process.exit(1);
  }
  console.log(track.name, file, fs.statSync(file).size);
}
