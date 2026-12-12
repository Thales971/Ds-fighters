// MUSICA: so fica no repo o que a playlist usa. A faixa toca sob demanda
// e o jogador pode apontar arquivos do proprio aparelho.
const fs = require('fs');
const path = require('path');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const pl = JSON.parse(fs.readFileSync('assets/music/playlist.json', 'utf8'));
const used = new Set();
for (const k of ['tracks', 'fallback', 'boss', 'shadow', 'menuTracks']) for (const t of pl[k] || []) if (t && t.file) used.add(t.file);
if (pl.menu && pl.menu.file) used.add(pl.menu.file);
const audio = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(mp3|ogg|wav|m4a)$/i.test(f)) audio.push(p.split(path.sep).join('/')); } };
walk('assets/music');
const fora = audio.filter((p) => !used.has(p));
check('nenhum audio fora da playlist', fora.length === 0, fora.slice(0, 3).join(' '));
check('as faixas da playlist continuam no disco', [...used].every((p) => fs.existsSync(p)), [...used].filter((p) => !fs.existsSync(p)).slice(0, 2).join(' '));
const src = fs.readFileSync('js/engine/audio.js', 'utf8');
check('streaming sem pre-carregar a biblioteca', src.includes("preload = 'none'") && src.includes('setOwnFiles'));
const html = fs.readFileSync('index.html', 'utf8');
check('opcao de musicas do aparelho', html.includes('id="btn-own-music"') && html.includes('data-set="ownMusic"'));
console.log('---');
console.log(fails === 0 ? 'MUSICA: TUDO OK (' + n + ' checks) playlist ' + used.size : 'MUSICA: ' + fails + ' FALHAS de ' + n);
process.exit(fails ? 1 : 0);
