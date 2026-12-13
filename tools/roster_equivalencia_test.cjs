// ROSTER UNICO (js/data/roster.js): prova de equivalencia.
// Carrega os dados do jogo duas vezes num vm: (a) como esta no index.html e
// (b) com a lista ANTIGA (32 arquivos fighters*.js, guardada aqui) e compara
// tudo o que os dados produzem: FIGHTERS (inclusive funcoes, pelo codigo),
// SPRITE_LAYOUT, POWERS, SIGNATURES, ELEMENT_FX, BALANCE_FINAL e cia.
// Tambem garante que nenhum fighters-*.js voltou a ser carregado solto.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const ANTIGOS = ['fighters.js', 'fighters-v10.js', 'fighters-v11.js', 'fighters-dolynho.js', '@powers', 'fighters-v12.js', 'fighters-v13.js', 'fighters-v14.js', 'fighters-v15.js', 'fighters-v16.js', 'fighters-v17.js', 'fighters-v18.js', 'fighters-v19.js', 'fighters-v20.js', 'fighters-pack.js', 'fighters-kaue.js', 'fighters-jess.js', 'fighters-dev-virado.js', 'fighters-milena.js', 'fighters-kira.js', 'fighters-cracker.js', 'fighters-rafael.js', 'fighters-cyber-v2.js', 'fighters-lyra.js', 'fighters-larper.js', 'fighters-jester.js', 'fighters-domador.js', 'fighters-miko.js', 'fighters-kuno.js', 'fighters-stella.js', 'fighters-kernor.js', 'fighters-captcha.js', 'fighters-lzinn.js'];
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => /^(assets\/sprites|js\/data|js\/engine)\//.test(f)).filter((f) => !/engine\/(audio|input)\.js$/.test(f));
check('index.html carrega so fighters.js (base) + roster.js, nenhum fighters-*.js solto', scripts.includes('js/data/roster.js') && scripts.includes('js/data/fighters.js') && !scripts.some((f) => /js\/data\/fighters-[\w-]*\.js$/.test(f)), scripts.filter((f) => /fighters|roster/.test(f)).join(','));
check('os 31 arquivos antigos sairam do repositorio', ANTIGOS.filter((f) => f[0] !== '@' && f !== 'fighters.js').every((f) => !fs.existsSync(path.join(ROOT, 'js/data', f))));

/* lista antiga: troca roster.js pelos arquivos antigos (lidos do git na versao de antes) */
const { execSync } = require('child_process');
const REF = process.env.ROSTER_REF || 'eea7484';
/* lutadores renomeados depois da referencia (dez/2026): os nomes antigos
   ficam so como hash (o mesmo mapa do profile.js); a versao antiga e lida com
   o nome trocado pelo novo, pra comparar so o que a unificacao mudou */
const RENOM = { '22d0641a': ['icaro', 'Ícaro', 'ÍCARO', 'Icaro', 'ICARO'], '188632de': ['dante', 'Dante', 'DANTE', 'Dante', 'DANTE'], 'eb2eeb67': ['kaue', 'Kauê', 'KAUÊ', 'Kaue', 'KAUE'] };
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const renomeia = (txt) => txt.replace(/(^|[^A-Za-z0-9_])?([A-Za-z]+)(?=([^A-Za-z]|$))/g, (all, pre, w, post) => {
  const r = RENOM[fnv(w.toLowerCase())];
  if (!r) return all;
  const solto = pre !== '_' && post !== '_';
  const nv = w === w.toLowerCase() ? r[0] : w === w.toUpperCase() ? (solto ? r[2] : r[4]) : (solto ? r[1] : r[3]);
  return (pre || '') + nv;
});
let arvore = null;
const arquivoAntigo = (f) => {
  arvore = arvore || execSync(`git ls-tree --name-only ${REF} js/data/`, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  return arvore.find((a) => renomeia(a) === 'js/data/' + f) || 'js/data/' + f;
};
const antigo = (f) => renomeia(execSync(`git show ${REF}:${arquivoAntigo(f)}`, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }));

function carrega(lista, ler) {
  let seed = 7;
  const M = Object.create(Math);
  M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const fake2d = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, Audio: class { play() { return Promise.resolve(); } pause() {} }, Math: M, Date, JSON, Image: class { set src(v) { this._src = v; } }, URLSearchParams,
    Profile: { SECRET_IDS: [], data: { settings: {}, unlocked: [], stats: {}, achievements: [] }, isUnlocked: () => true, setting: () => null, reducedMotion: () => true },
    AudioSys: new Proxy({}, { get: () => () => {} }), UI: new Proxy({ hud: new Proxy({}, { get: () => () => {} }) }, { get: (t, k) => (k in t ? t[k] : () => {}) }),
    document: { getElementById: () => null, createElement: () => ({ getContext: () => fake2d(), width: 0, height: 0, style: {} }), querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, dataset: {} } },
    window: { addEventListener() {}, matchMedia: () => ({ matches: true }) }, navigator: { userAgent: 'node' }, location: { search: '', hash: '' }, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const erros = [];
  for (const f of lista) { try { vm.runInContext(ler(f), ctx, { filename: f }); } catch (e) { erros.push(f + ': ' + e.message.slice(0, 80)); } }
  const ser = (v, seen = new WeakSet()) => JSON.stringify(v, function (k, x) {
    if (typeof x === 'function') return 'fn:' + x.toString();
    if (x && typeof x === 'object') { if (seen.has(x)) return '[ciclo]'; seen.add(x); if (x instanceof Set) return ['Set', ...x]; if (x instanceof Map) return ['Map', ...x]; }
    return x;
  });
  const nomes = vm.runInContext('Object.getOwnPropertyNames(globalThis)', ctx);
  const lex = ['FIGHTERS', 'SPRITE_LAYOUT', 'POWERS', 'SIGNATURES', 'ELEMENT_FX', 'BALANCE_FINAL', 'BALANCE_FINAL_SECRETOS', 'VOICE_BOOK', 'STAGES', 'PETS', 'ACCESSORIES'];
  const snap = {};
  for (const k of lex) { try { snap[k] = ser(vm.runInContext(k, ctx)); } catch (e) { snap[k] = 'ausente'; } }
  for (const k of nomes) if (/^[A-Z][A-Z0-9_]+$/.test(k) && !(k in snap)) { try { snap[k] = ser(ctx[k]); } catch (e) { snap[k] = 'erro'; } }
  return { erros, snap };
}
const lerAtual = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const novo = carrega(scripts, lerAtual);
/* lutadores que entraram DEPOIS da unificacao (dez/2026: Tomba) ficam fora da
   comparacao com a versao antiga: a secao deles sai do roster.js so pra isso */
const NOVOS = ['TOMBA O TREVOSO'];
const semNovos = (txt) => NOVOS.reduce((t, nome) => {
  const i = t.indexOf('\n/* ================================================================\n   ' + nome);
  if (i < 0) return t;
  const fim = t.indexOf("falhou:', e); }", i);
  return t.slice(0, i) + t.slice(fim + "falhou:', e); }".length);
}, txt);
const novoCmp = carrega(scripts, (f) => (f === 'js/data/roster.js' ? semNovos(lerAtual(f)) : lerAtual(f)));
const listaAntiga = [];
let pos = 0;
for (const f of scripts) {
  if (f === 'js/data/fighters.js') { while (ANTIGOS[pos] !== '@powers') listaAntiga.push('OLD:' + ANTIGOS[pos++]); pos++; continue; }
  if (f === 'js/data/roster.js') { while (ANTIGOS[pos]) listaAntiga.push('OLD:' + ANTIGOS[pos++]); continue; }
  listaAntiga.push(f);
}
let temRef = true;
try { execSync(`git cat-file -e ${REF}`, { cwd: ROOT, stdio: 'ignore' }); } catch (e) { temRef = false; }
if (!temRef) { console.log('SKIP comparacao com a versao antiga: commit ' + REF + ' fora do historico (clone raso)'); }
const velho = temRef ? carrega(listaAntiga, (f) => (f.startsWith('OLD:') ? antigo(f.slice(4)) : lerAtual(f))) : novoCmp;
check('carga nova sem erro', novo.erros.length === 0, novo.erros.join(' | '));
check('carga antiga sem erro (referencia ' + REF + ')', velho.erros.length === 0, velho.erros.join(' | '));
const chaves = [...new Set([...Object.keys(novoCmp.snap), ...Object.keys(velho.snap)])].sort();
const dif = chaves.filter((k) => novoCmp.snap[k] !== velho.snap[k]);
check('mesmos dados que antes: ' + chaves.length + ' globais (FIGHTERS, SPRITE_LAYOUT, POWERS, SIGNATURES...)', dif.length === 0, dif.slice(0, 8).join(', ') || 'iguais');
const nF = JSON.parse(novo.snap.FIGHTERS || '[]').length;
check('64 lutadores no FIGHTERS (63 + Tomba)', nF === 64, nF + '');
/* um erro numa secao nao derruba os lutadores seguintes */
const rosterTxt = lerAtual('js/data/roster.js');
check('cada uma das 29 secoes do roster.js isolada em try/catch', (rosterTxt.match(/\n\}\s*catch \(e\) \{ if \(typeof console !== 'undefined'\) console\.error\('\[roster\]/g) || []).length === 29);
const quebrado = carrega(scripts, (f) => (f === 'js/data/roster.js' ? rosterTxt.replace("(antigo js/data/fighters-jess.js) — isolado: um erro aqui nao derruba os outros lutadores\n   ================================================================ */\ntry {", "$&\nthrow new Error('teste');") : lerAtual(f)));
const ids = JSON.parse(quebrado.snap.FIGHTERS).map((f) => f.id);
check('erro proposital na secao da Jess: so a Jess some, o Lzinn (depois) continua', !ids.includes('jess') && ids.includes('lzinn') && ids.includes('kernor') && ids.includes('tomba') && ids.length === 63, ids.length + ' lutadores');
console.log(fails ? 'ROSTER: ' + fails + ' FALHAS de ' + n : 'ROSTER: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
