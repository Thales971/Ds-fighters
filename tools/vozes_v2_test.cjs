// VOZES v2 + EFEITOS v2:
// - todo lutador jogavel tem voz propria: intro, ultimate, vitoria e grito do especial
// - narrador fala o nome de cada lutador na selecao (sem a voz do navegador)
// - a sombra fala com a voz do lutador (6 falas, versao maligna)
// - os arquivos citados existem e nao sao vazios; nenhum mp3 grande demais
// - sons novos (golpes com variacao, bichos, veneno, lava, sombra, gemidos) estao no disco
// - audio.js: sorteio de variacao, assobio no golpe no ar, nome pelo arquivo
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/voice-book.js'), 'utf8') + ';globalThis.VB = VOICE_BOOK;', ctx);
const VB = ctx.VB;
const linhas = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/voice_lines.json'), 'utf8'));
const ids = Object.keys(linhas.fighters);
const existe = (f) => { try { const st = fs.statSync(path.join(ROOT, f)); return st.size > 1500 ? st.size : 0; } catch (e) { return 0; } };

check('62 lutadores com falas no roteiro (todos menos o boneco de treino)', ids.length >= 62 && !ids.includes('boneco-treino'), ids.length + ' lutadores');
const semVoz = ids.filter((id) => !VB.fighters[id] || !['intro', 'ultimate', 'win', 'special'].every((k) => VB.fighters[id][k] && existe(VB.fighters[id][k].file)));
check('cada lutador tem intro, ultimate, vitoria e especial gravados', semVoz.length === 0, semVoz.join(' ') || 'todos');
const novos = ['lzinn', 'kira', 'rafael', 'lyra', 'larper', 'jester', 'domador', 'miko', 'kuno', 'stella', 'kernor', 'captcha-guard', 'henrico', 'jess', 'milena', 'cracker', 'lia', 'nexo', 'maximilian', 'dev-virado'];
check('os 20 lutadores que estavam mudos agora falam', novos.every((id) => VB.fighters[id] && VB.fighters[id].intro), novos.filter((id) => !VB.fighters[id]).join(' '));
const semNome = ids.filter((id) => !VB.names || !VB.names[id] || !existe(VB.names[id].file));
check('narrador grava o nome de cada lutador', semNome.length === 0, semNome.join(' ') || ids.length + ' nomes');
const anunc = ['round1', 'round2', 'round3', 'final', 'fight', 'ko', 'combo', 'perfect', 'timeup', 'youwin', 'youlose', 'draw', 'title', 'ultimate', 'choose'];
check('narrador: round, lutem, KO, vitoria...', anunc.every((k) => VB.announcer[k] && existe(VB.announcer[k].file)), anunc.filter((k) => !(VB.announcer[k] && existe(VB.announcer[k].file))).join(' '));
check('60-80 rivalidades com voz, ida e volta', VB.rivalries.length >= 60 && VB.rivalries.length <= 80 && VB.rivalries.every((r) => existe(r.file) && r.resposta && existe(r.resposta.file)), VB.rivalries.length + ' pares');
const sombraFalta = ids.filter((id) => !(VB.shadow && VB.shadow[id] && VB.shadow[id].length === 6 && VB.shadow[id].every(existe)));
check('sombra: 6 falas malignas na voz de cada lutador', sombraFalta.length === 0, sombraFalta.join(' ') || '6 x ' + ids.length);
check('timbre de cada lutador (sexo e tom) pros gemidos', ids.every((id) => VB.voz && VB.voz[id] && /^[mf]$/.test(VB.voz[id].s)), Object.keys(VB.voz || {}).length + ' timbres');
/* fala em forma de codigo (Lyra: "const vitoria = await voce.cair();") fica como codigo */
const legendas = ids.every((id) => Object.values(VB.fighters[id]).every((r) => r.text && (/[=;]/.test(r.text) || !/\b(voce|nao|ja)\b/.test(r.text))));
check('legendas com acento (sem "voce"/"nao")', legendas);
// tamanho: falas curtas e leves (mp3 mono 56k)
const voz = path.join(ROOT, 'assets/audio/voice');
let total = 0, maior = 0, qual = '';
const anda = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) anda(p); else if (p.endsWith('.mp3')) { const s = fs.statSync(p).size; total += s; if (s > maior) { maior = s; qual = e.name; } } });
anda(voz);
/* as falas so baixam pros lutadores da luta: o que pesa e o pacote de cada lutador */
const porLutador = ids.map((id) => Object.values(VB.fighters[id]).reduce((sum, r) => sum + (existe(r.file) || 0), 0));
const maiorLutador = Math.max(...porLutador);
check('nenhuma fala passa de 80 KB; cada lutador < 400 KB; tudo < 20 MB', maior < 80 * 1024 && maiorLutador < 400 * 1024 && total < 20 * 1024 * 1024, Math.round(maior / 1024) + ' KB (' + qual + '), lutador ' + Math.round(maiorLutador / 1024) + ' KB, total ' + (total / 1048576).toFixed(1) + ' MB');

// efeitos sonoros novos
const audio = fs.readFileSync(path.join(ROOT, 'js/engine/audio.js'), 'utf8');
const lista = vm.runInContext(audio.slice(0, audio.indexOf('const AudioSys')) + ';({ SFX_FILES, SFX_VARIANTS })', vm.createContext({}));
const faltam = lista.SFX_FILES.filter((s) => !existe('assets/audio/sfx/' + s + '.mp3'));
check('todo som listado no audio.js existe', faltam.length === 0, faltam.join(' ') || lista.SFX_FILES.length + ' sons');
const novosSfx = ['punch_2', 'punch_3', 'kick_2', 'kick_3', 'heavy_2', 'swing', 'land', 'toxic', 'lava', 'amb_lava', 'dog_bark', 'cat_meow', 'bird_chirp', 'wings', 'amb_birds', 'evil_laugh', 'shadow_drone', 'shadow_whisper', 'hurt_m1', 'hurt_f1', 'ko_m', 'ko_f'];
check('sons novos: golpes, bichos, veneno, lava, sombra, gemidos', novosSfx.every((s) => lista.SFX_FILES.includes(s)), novosSfx.filter((s) => !lista.SFX_FILES.includes(s)).join(' '));
check('golpes sorteiam entre versoes (soco 3, chute 3, forte 2)', lista.SFX_VARIANTS.punch === 3 && lista.SFX_VARIANTS.kick === 3 && lista.SFX_VARIANTS.heavy === 2);
check('golpe no ar usa assobio (nao o som do impacto)', /whiff\(kind\) \{ this\.play\('swing'/.test(audio));
check('nome do lutador na selecao vem do arquivo do narrador', /sayCharacter\(name, id\)/.test(audio) && /AudioSys\.sayCharacter\(d\.name, d\.id\)/.test(fs.readFileSync(path.join(ROOT, 'js/ui/ui.js'), 'utf8')));
const stage = fs.readFileSync(path.join(ROOT, 'js/engine/stage.js'), 'utf8');
check('cachorro late, gato mia e passaro canta com gravacao', /rec\('dog_bark'/.test(stage) && /rec\('cat_meow'/.test(stage) && /rec\('bird_chirp'/.test(stage));
const game = fs.readFileSync(path.join(ROOT, 'js/engine/game.js'), 'utf8');
check('camadas de ambiente: passaros, magma e sombra', /amb_birds/.test(game) && /amb_lava/.test(game) && /shadow_drone/.test(game));
check('erupcao de lava tem som proprio', /sound: 'lava'/.test(fs.readFileSync(path.join(ROOT, 'js/engine/mechanics.js'), 'utf8')));
const fighter = fs.readFileSync(path.join(ROOT, 'js/engine/fighter.js'), 'utf8');
check('veneno borbulha, golpe forte geme, nocaute grita', /play\('toxic'/.test(fighter) && /this\.grunt\(false\)/.test(fighter) && /this\.grunt\(true\)/.test(fighter));
check('sombra fala com arquivo proprio', /book\.shadow\[f\.def\.id\]/.test(fs.readFileSync(path.join(ROOT, 'js/engine/shadow-mode.js'), 'utf8')));
console.log(fails ? 'VOZES v2: ' + fails + ' FALHAS de ' + n : 'VOZES v2: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
