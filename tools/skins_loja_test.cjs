#!/usr/bin/env node
/* Skins por raridade, moedas e loja (js/data/skins.js, js/core/profile.js,
   js/engine/skin-fx.js). Uso: node tools/skins_loja_test.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0, fail = 0;
const check = (name, ok, extra) => { n++; if (!ok) fail++; console.log((ok ? 'OK    ' : 'FALHA ') + name + (extra ? ' — ' + extra : '')); };

const store = {};
const ctx = {
  console, Math, JSON, Date, Number, String, Object, Array, Set, Map, Uint8ClampedArray, setTimeout,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  window: { matchMedia: () => ({ matches: false }) },
};
ctx.globalThis = ctx;
vm.createContext(ctx);
const load = (f, tail) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8') + (tail || ''), ctx, { filename: f });
load('js/data/skins.js', '\n;globalThis.Skins = Skins; globalThis.SKINS = SKINS; globalThis.RARIDADES = RARIDADES;');
load('js/core/profile.js', '\n;globalThis.Profile = Profile;');
load('js/engine/skin-fx.js', '\n;globalThis.SkinFx = SkinFx;');
const { Skins, SKINS, RARIDADES, Profile, SkinFx } = ctx;

/* ---------- raridades ---------- */
check('5 raridades em ordem: comum, super-comum, rara, ultra-rara, mitica', RARIDADES.map((r) => r.id).join() === 'comum,super-comum,rara,ultra-rara,mitica');
check('precos sobem com a raridade', RARIDADES.every((r, i) => !i || r.price > RARIDADES[i - 1].price), RARIDADES.map((r) => r.price).join(' < '));
check('toda skin (menos a Original) tem raridade', SKINS.every((s) => s.id === 'original' ? !s.rar : !!Skins.rarity(s.id)));
const by = (id) => SKINS.filter((s) => s.rar === id);
check('ha skins em todas as raridades', RARIDADES.every((r) => by(r.id).length >= 4), RARIDADES.map((r) => r.id + ':' + by(r.id).length).join(' '));
check('meta de quantidade por raridade', by('comum').length >= 10 && by('super-comum').length >= 8 && by('rara').length >= 12 && by('ultra-rara').length >= 10 && by('mitica').length >= 8, RARIDADES.map((r) => r.id + ':' + by(r.id).length).join(' '));
{
  const visto = new Map();
  const repetidas = [];
  for (const s of SKINS) for (const c of s.fx || []) {
    const k = c.toLowerCase();
    if (visto.has(k) && visto.get(k) !== s.id) repetidas.push(k + ' ' + visto.get(k) + '/' + s.id);
    else visto.set(k, s.id);
  }
  const soOuro = repetidas.filter((x) => x.indexOf('#ffd21f') < 0);
  check('cada skin nova tem cor de habilidade propria', soOuro.length === 0, soOuro.join(', ') || 'ouro do heroi e da presidente ja era compartilhado');
}
check('comum: so cor (sem traje, sem efeito)', by('comum').every((s) => !s.traje && !Skins.fxOf(s.id)));
check('super-comum: cor + efeito de habilidade nivel 1', by('super-comum').every((s) => !s.traje && Skins.fxOf(s.id) && Skins.fxOf(s.id).tier === 1));
check('rara: traje com acessorio + efeito nivel 2', by('rara').every((s) => s.traje && s.acc.length && Skins.fxOf(s.id).tier === 2));
check('ultra rara: traje + efeito em duas cores (nivel 3)', by('ultra-rara').every((s) => s.traje && Skins.fxOf(s.id).tier === 3 && s.fx.length === 2));
check('mitica: textura propria, falas extras e efeito nivel 4', by('mitica').every((s) => s.tex && s.falas && s.falas.intro.length && s.falas.win.length && Skins.fxOf(s.id).tier === 4));
check('Presidente continua exclusiva do Tremor Urbano', Skins.valid('presidente', 'urbano') && !Skins.valid('presidente', 'du'));

/* ---------- moedas e compra ---------- */
Profile.load();
check('perfil novo ganha bonus de boas-vindas', Profile.coins() === Profile.COINS_WELCOME, String(Profile.coins()));
Profile.save(); Profile.load();
check('bonus nao se repete ao recarregar', Profile.coins() === Profile.COINS_WELCOME, String(Profile.coins()));
check('Original sempre e do jogador; as outras comecam trancadas', Profile.ownsSkin('original') && !Profile.ownsSkin('rival') && !Profile.ownsSkin('fenix'));
let r = Profile.buySkin('fenix');
check('sem moedas suficientes a compra falha e nada muda', !r.ok && Profile.coins() === Profile.COINS_WELCOME && !Profile.ownsSkin('fenix'), r.msg);
r = Profile.buySkin('rival');
check('compra de comum desconta o preco e libera a skin', r.ok && Profile.ownsSkin('rival') && Profile.coins() === Profile.COINS_WELCOME - Skins.price('rival'), r.msg);
check('comprar de novo nao cobra outra vez', Profile.buySkin('rival').already && Profile.coins() === Profile.COINS_WELCOME - Skins.price('rival'));
Profile.addCoins(5000);
r = Profile.buySkin('fenix');
check('mitica comprada com moedas ganhas', r.ok && Profile.ownsSkin('fenix'));
Profile.load();
check('compras e saldo ficam salvos', Profile.ownsSkin('fenix') && Profile.ownsSkin('rival') && Profile.coins() === Profile.COINS_WELCOME - Skins.price('rival') + 5000 - Skins.price('fenix'));
check('skin desconhecida nao e vendida', !Profile.buySkin('nao-existe').ok);
const saldo = Profile.coins();
check('addCoins ignora valor negativo', Profile.addCoins(-999) === saldo && Profile.coins() === saldo);

/* ---------- codigo que libera todas (so o hash no codigo-fonte) ---------- */
const src = fs.readFileSync(path.join(ROOT, 'js/core/profile.js'), 'utf8');
check('profile.js guarda so o hash do codigo das skins', /SKINS_ALL_HASH: '[0-9a-f]{8}'/.test(src));
Profile.SKINS_ALL_HASH = Profile._hashId('codigo-de-teste');
r = Profile.redeem('CODIGO-DE-TESTE');
check('codigo libera todas as skins (sem diferenciar maiusculas)', r.ok && r.skins && SKINS.every((s) => Profile.ownsSkin(s.id)), r.msg);
check('codigo de novo avisa que ja esta liberado', Profile.redeem('codigo-de-teste').already);

/* ---------- efeitos ---------- */
const sp = Skins.fxOf('lava');
const px = new Uint8ClampedArray([40, 120, 255, 255, 255, 255, 255, 255, 0, 0, 0, 255, 60, 200, 255, 0]);
SkinFx.recolorPixels(px, sp);
const [h] = Skins._hsl(px[0] / 255, px[1] / 255, px[2] / 255);
const hLava = SkinFx._hue(sp.c1);
check('habilidade azul vira a cor da skin (Lava ~ laranja)', Math.abs(h - hLava) < 6, 'matiz ' + Math.round(h) + ' / esperado ' + Math.round(hLava));
check('nucleo branco, contorno preto e pixel transparente ficam', px[4] === 255 && px[5] === 255 && px[8] === 0 && px[12] === 60);
const two = Skins.fxOf('mago');
const dark = new Uint8ClampedArray([30, 120, 30, 255]), light = new Uint8ClampedArray([150, 240, 150, 255]);
SkinFx.recolorPixels(dark, two); SkinFx.recolorPixels(light, two);
const hd = Skins._hsl(dark[0] / 255, dark[1] / 255, dark[2] / 255)[0], hl = Skins._hsl(light[0] / 255, light[1] / 255, light[2] / 255)[0];
check('ultra rara: escuro na 1a cor e claro na 2a', Math.abs(hd - SkinFx._hue(two.c1)) < 12 && Math.abs(hl - SkinFx._hue(two.c2)) < 25, Math.round(hd) + ' / ' + Math.round(hl));
check('sem skin ou sombra: sem efeito', SkinFx.spec({ skin: 'original' }) === null && SkinFx.spec({ skin: 'fenix', shadowSelf: true }) === null && SkinFx.spec({ skin: 'rival' }) === null);
check('lutador com mitica tem efeito nivel 4', SkinFx.spec({ skin: 'cosmico' }).tier === 4);

/* ---------- moedas por luta ---------- */
const fake = (mode, wins, extra) => Object.assign({ mode, teamWins: wins, cfg: { cpu: [false, true] }, teams: [{ members: [{ stats: { maxCombo: 3 }, tookDamage: 5 }] }] }, extra || {});
check('vitoria paga 50, derrota 15, empate 25', SkinFx.reward(fake('versus', [2, 0])) === 50 && SkinFx.reward(fake('versus', [0, 2])) === 15 && SkinFx.reward(fake('versus', [1, 1])) === 25);
check('treino, demo e online nao pagam', ['training', 'demo', 'online'].every((m) => SkinFx.reward(fake(m, [2, 0])) === 0));
check('versus entre dois jogadores: derrota do P1 paga derrota', SkinFx.reward(fake('versus', [0, 2], { cfg: { cpu: [false, false] } })) === 15);
check('perfeita so se ninguem do time tomou dano', SkinFx.reward(fake('tag', [2, 0], { teams: [{ members: [{ stats: { maxCombo: 1 }, tookDamage: 0 }, { stats: { maxCombo: 1 }, tookDamage: 9 }] }] })) === 50);
check('bonus de luta perfeita e combo de 10', SkinFx.reward(fake('arcade', [2, 0], { teams: [{ members: [{ stats: { maxCombo: 12 }, tookDamage: 0 }] }] })) === 50 + 25 + 10);

/* ---------- ligacoes ---------- */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ui = fs.readFileSync(path.join(ROOT, 'js/ui/ui.js'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
check('index.html carrega skin-fx.js depois de falas.js e game.js', files.indexOf('js/engine/skin-fx.js') > files.indexOf('js/engine/falas.js') && files.indexOf('js/engine/falas.js') > files.indexOf('js/engine/game.js'));
check('menu tem o GUARDA-ROUPA visivel', /data-go="skins"><span>GUARDA-ROUPA/.test(html));
check('selecao mostra preco e compra (B / Y) e trava skin nao comprada', ui.includes('data-skin-buy') && ui.includes("'KeyB'") && ui.includes("'KeyY'") && ui.includes('skinUsable(skin, f.mode)'));
check('guia de skins no repositorio', fs.existsSync(path.join(ROOT, 'docs/SKINS.md')));
const guia = fs.existsSync(path.join(ROOT, 'docs/SKINS.md')) ? fs.readFileSync(path.join(ROOT, 'docs/SKINS.md'), 'utf8') : '';
const realHash = (/SKINS_ALL_HASH: '([0-9a-f]{8})'/.exec(src) || [])[1];
const palavras = (guia.toLowerCase().match(/[a-z0-9-]+/g) || []).flatMap((w) => [w, w.replace(/-/g, '')]);
check('guia nao vaza o codigo das skins', !palavras.some((w) => Profile._hashId(w) === realHash));
const accIds = new Set([...fs.readFileSync(path.join(ROOT, 'js/data/accessories.js'), 'utf8').matchAll(/id: '([a-z0-9-]+)'/g)].map((m) => m[1]));
const faltam = SKINS.flatMap((s) => s.acc || []).filter((a) => !accIds.has(a) || !fs.existsSync(path.join(ROOT, 'assets/acc', a + '.png')));
check('todo acessorio de traje existe (dados e PNG)', !faltam.length, faltam.join(' '));

console.log(fail ? `SKINS LOJA: ${fail} FALHAS de ${n}` : `SKINS LOJA: TUDO OK (${n} checks)`);
process.exit(fail ? 1 : 0);
