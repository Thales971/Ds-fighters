// LUTADORES RENOMEADOS (Ícaro, Dante, Kauê): o perfil salvo com o id antigo
// passa pro id novo sem perder nada, e os ids antigos nao aparecem em texto
// em lugar nenhum do jogo (so como hash no profile.js).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const store = {};
const ctx = {
  console: Object.assign({}, console, { error() {} }), Math, Date, JSON, Image: class { set src(v) {} },
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  document: { getElementById: () => null, createElement: () => ({ getContext: () => ({}), style: {} }), addEventListener() {} },
  window: { addEventListener() {} }, setTimeout, clearTimeout,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['js/core/profile.js', 'assets/sprites/layout.js', 'js/data/fighters.js', 'js/data/roster.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
let fails = 0;
const check = (n, c, x) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + n + (x ? ' — ' + x : '')); if (!c) fails++; };

const R = vm.runInContext(`(() => {
  const ids = FIGHTERS.map((f) => f.id);
  const novos = Object.values(Profile.RENOMEADOS);
  /* simula um id antigo qualquer apontando pro Ícaro (o teste nao escreve os
     nomes antigos de verdade) */
  Profile.RENOMEADOS[Profile._hashId('velho-a')] = 'icaro';
  Profile.RENOMEADOS[Profile._hashId('velho-b')] = 'dante';
  const salvo = {
    name: 'velho-a',
    unlocked: ['velho-b', 'kira'],
    skins: { 'velho-a': 120 },
    winBy: { 'velho-a': 7, kira: 2 },
    stats: { fights: 9, wins: 7, survivalBy: { 'velho-b': 4 } },
    settings: { dominio: { 'velho-a': 900, lyra: 10 }, favFighters: ['velho-a', 'velho-b'], historia: { cap: 3 } },
  };
  localStorage.setItem(Profile.KEY, JSON.stringify(salvo));
  localStorage.setItem(Profile.DEVICE_SETTINGS_KEY, JSON.stringify(salvo.settings));
  const d = Profile.load();
  /* id antigo e novo juntos (perfil da nuvem misturado): XP soma */
  const junto = Profile._migraIds({ settings: { dominio: { 'velho-a': 100, icaro: 50 } } });
  return {
    ids, novos, nome: d.name, unlocked: d.unlocked, skins: d.skins, winBy: d.winBy,
    surv: d.stats.survivalBy, dominio: d.settings.dominio, fav: d.settings.favFighters,
    historia: d.settings.historia, junto: junto.settings.dominio.icaro,
    nomes: ['icaro', 'dante', 'kaue'].map((id) => (FIGHTERS.find((f) => f.id === id) || {}).name),
    trans: Profile.idAtual('kira'),
  };
})()`, ctx);

check('os 3 ids novos existem no elenco', ['icaro', 'dante', 'kaue'].every((id) => R.ids.includes(id)), R.nomes.join(', '));
check('nomes na tela: ÍCARO, DANTE, KAUÊ', JSON.stringify(R.nomes) === '["ÍCARO","DANTE","KAUÊ"]', JSON.stringify(R.nomes));
check('mapa de renomeados aponta so pra lutadores que existem (ou a forma raposa)',
  R.novos.every((id) => R.ids.includes(id) || id === 'icaro-trans'), JSON.stringify(R.novos));
check('perfil: desbloqueio migrado', R.unlocked.includes('dante') && !R.unlocked.includes('velho-b'), JSON.stringify(R.unlocked));
check('perfil: vitorias por lutador migradas', R.winBy.icaro === 7 && R.winBy.kira === 2 && !('velho-a' in R.winBy), JSON.stringify(R.winBy));
check('perfil: cor (skin) migrada', R.skins.icaro === 120, JSON.stringify(R.skins));
check('perfil: recorde de sobrevivencia migrado', R.surv.dante === 4, JSON.stringify(R.surv));
check('dominio (XP) migrado', R.dominio.icaro === 900 && R.dominio.lyra === 10, JSON.stringify(R.dominio));
check('favoritos migrados', JSON.stringify(R.fav) === '["icaro","dante"]', JSON.stringify(R.fav));
check('nome do jogador nunca e trocado', R.nome === 'velho-a', R.nome);
check('outros dados intactos', R.historia && R.historia.cap === 3);
check('id antigo + novo juntos: XP soma', R.junto === 150, String(R.junto));
check('id que nao mudou fica igual', R.trans === 'kira');

/* nenhum nome antigo em texto no que vai pro jogo (codigo, dados, vozes, nomes de arquivo) */
const ANTIGOS = ['22d0641a', '188632de', 'eb2eeb67'];
const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const achados = [];
const andar = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'vendor') continue;
    const p = path.join(dir, e.name);
    const rel = path.relative(ROOT, p);
    for (const w of rel.toLowerCase().split(/[^a-z]+/)) if (ANTIGOS.includes(hash(w))) achados.push('arquivo ' + rel);
    if (e.isDirectory()) { andar(p); continue; }
    if (!/\.(js|cjs|json|html|css|md|py|sql)$/.test(e.name)) continue;
    const txt = fs.readFileSync(p, 'utf8').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const palavras = new Set(txt.split(/[^a-z]+/));
    for (const w of palavras) if (ANTIGOS.includes(hash(w))) achados.push(rel);
  }
};
for (const d of ['js', 'assets', 'tools', 'docs', 'arte-fonte', 'online-server', 'supabase']) if (fs.existsSync(path.join(ROOT, d))) andar(path.join(ROOT, d));
for (const f of ['index.html', 'sw.js', 'README.md']) if (fs.existsSync(path.join(ROOT, f))) {
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  for (const w of new Set(txt.split(/[^a-z]+/))) if (ANTIGOS.includes(hash(w))) achados.push(f);
}
check('nenhum nome antigo em arquivos ou textos', achados.length === 0, achados.slice(0, 5).join(', '));

console.log(fails ? `\n${fails} FALHA(S)` : '\nTUDO OK');
process.exit(fails ? 1 : 0);
