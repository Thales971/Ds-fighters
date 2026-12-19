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
const by = (id) => SKINS.filter((s) => s.rar === id);
const FAIXA = { comum: [100, 250], 'super-comum': [300, 600], rara: [700, 1200], 'ultra-rara': [1500, 2500], mitica: [3000, 5000] };
check('cada skin cabe na faixa da raridade', SKINS.every((s) => !s.rar || (Skins.price(s.id) >= FAIXA[s.rar][0] && Skins.price(s.id) <= FAIXA[s.rar][1])));
check('o preco varia dentro da raridade', RARIDADES.every((r) => new Set(by(r.id).map((s) => Skins.price(s.id))).size >= 3));
check('peca mais elaborada custa mais', Skins.price('pirata') > Skins.price('monge') && Skins.price('fenix') > Skins.price('espectro') && Skins.price('dragao') > Skins.price('lobisomem'));
{
  const rival = SKINS.find((s) => s.id === 'rival');
  const backup = rival.price;
  delete rival.price;
  check('sem price cai no fallback da raridade', Skins.price('rival') === Skins.rarity('rival').price);
  rival.price = backup;
}
const praia = SKINS.filter((s) => s.praia && !s.lendario);
const verao = SKINS.filter((s) => s.lendario);
check('praia fica cadastrada, com preco e fala, esperando a folha real', praia.length >= 64 && praia.every((s) => s.rar === 'ultra-rara' && s.folha === 'praia' && s.price >= 1500 && s.price <= 2500 && s.falas.intro.length && s.falas.win.length));
check('praia sem folha real nao entra na lista do lutador', !Skins.listFor('du').some((s) => s.praia) && !Skins.listFor('jess').some((s) => s.praia));
check('falas de praia nao se repetem', new Set(praia.flatMap((s) => s.falas.intro.concat(s.falas.win))).size === praia.length * 2);
check('verao lendario fica cadastrado e tambem espera a folha real', verao.length === praia.length && verao.every((s) => s.rar === 'mitica' && s.folha === 'verao' && s.price >= 3000 && s.price <= 5000 && s.falas.intro.length >= 3 && s.falas.win.length >= 3));
check('rara, ultra e mitica podem ter detalhe; praia nao cola PNG', SKINS.every((s) => !(s.acc && s.acc.length) || s.rar === 'rara' || s.rar === 'mitica' || s.rar === 'ultra-rara') && SKINS.filter((s) => s.rar === 'rara' && !s.only).every((s) => s.acc && s.acc.length) && SKINS.filter((s) => s.praia).every((s) => !(s.acc && s.acc.length)) && Skins.accFor('pirata').includes('chapeu-pirata') && Skins.accFor('fenix').length > 0 && Skins.accFor('mago').includes('aureola'));
check('todo traje com tema tem material ou textura', SKINS.filter((s) => s.traje && s.id !== 'presidente').every((s) => typeof s.tex === 'string' && (Skins.MATERIAIS.includes(s.tex) || ['galaxia', 'chamas', 'espectro', 'holo', 'farao', 'escamas', 'mares', 'pelagem', 'praia', 'verao', 'magma', 'pesadelo'].includes(s.tex))));
check('toda skin (menos a Original) tem raridade', SKINS.every((s) => s.id === 'original' ? !s.rar : !!Skins.rarity(s.id)));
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
  check('cada cor de habilidade aparece numa skin só', repetidas.length === 0, repetidas.join(', '));
}
check('comum: so cor (sem traje, sem efeito)', by('comum').every((s) => !s.traje && !Skins.fxOf(s.id)));
check('super-comum: cor + efeito de habilidade nivel 1', by('super-comum').every((s) => !s.traje && Skins.fxOf(s.id) && Skins.fxOf(s.id).tier === 1));
check('rara: traje com material pintado + efeito nivel 2', by('rara').every((s) => s.traje && s.tex && Skins.fxOf(s.id).tier === 2));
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
Profile.addCoins(4000);
Skins.registrarFolha('praia', 'du');
r = Profile.buySkin('du-praia');
check('compra da praia com folha registrada', r.ok && Profile.ownsSkin('du-praia'), r.msg);
check('equipa a praia no lutador da folha', Profile.setSkin('du', 'du-praia') && Profile.skinFor('du') === 'du-praia');
Profile.load();
check('praia equipada continua salva', Profile.skinFor('du') === 'du-praia' && Profile.ownsSkin('du-praia'));
check('outro lutador sem folha nao equipa essa praia', Profile.setSkin('jess', 'du-praia') === false && Profile.skinFor('jess') !== 'du-praia');
delete Skins.FOLHAS.praia.du;
check('sem folha, a praia salva volta para a Original', Profile.skinFor('du') === 'original');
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
const fake = (mode, wins, extra) => Object.assign({ mode, teamWins: wins, cfg: { cpu: [false, true] }, teams: [{ members: [{ stats: { maxCombo: 3, dmg: 12 }, tookDamage: 5 }] }] }, extra || {});
check('vitoria paga 60, derrota 20, empate 30', SkinFx.reward(fake('versus', [2, 0])) === 60 && SkinFx.reward(fake('versus', [0, 2])) === 20 && SkinFx.reward(fake('versus', [1, 1])) === 30);
check('treino, demo e online nao pagam', ['training', 'demo', 'online'].every((m) => SkinFx.reward(fake(m, [2, 0])) === 0));
check('versus entre dois jogadores: derrota do P1 paga derrota', SkinFx.reward(fake('versus', [0, 2], { cfg: { cpu: [false, false] } })) === 20);
check('perfeita so se ninguem do time tomou dano', SkinFx.reward(fake('tag', [2, 0], { teams: [{ members: [{ stats: { maxCombo: 1, dmg: 8 }, tookDamage: 0 }, { stats: { maxCombo: 1, dmg: 4 }, tookDamage: 9 }] }] })) === 60);
check('bonus de luta perfeita e combo de 10', SkinFx.reward(fake('arcade', [2, 0], { teams: [{ members: [{ stats: { maxCombo: 12, dmg: 20 }, tookDamage: 0 }] }] })) === 60 + 30 + 15);
check('sem dano causado nao paga', SkinFx.reward(fake('versus', [2, 0], { teams: [{ members: [{ stats: { maxCombo: 1, dmg: 0 }, tookDamage: 5 }] }] })) === 0);
check('desistencia antes de 20s nao paga', SkinFx.reward(fake('versus', [0, 2], { forfeit: true, fightFrames: 19 * 60 })) === 0);
check('nocaute rapido com dano ainda paga', SkinFx.reward(fake('versus', [2, 0], { fightFrames: 12 * 60 })) === 60);
{
  const globais = ['espectro', 'holograma', 'lobisomem', 'farao', 'cosmico', 'sereia', 'dragao', 'fenix'].map((id) => Skins.price(id)).sort((a, b) => a - b);
  const mid = (globais[3] + globais[4]) / 2;
  check('mitica media sai em 40 a 60 vitorias', mid / SkinFx.COINS.win >= 40 && mid / SkinFx.COINS.win <= 60, String(mid));
}
check('primeira vitoria do dia vale 100 e a segunda nao', Profile.claimDailyWin('2026-12-13') === 100 && Profile.claimDailyWin('2026-12-13') === 0 && Profile.claimDailyWin('2026-12-14') === 100);

/* ---------- ligacoes ---------- */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ui = fs.readFileSync(path.join(ROOT, 'js/ui/ui.js'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
check('index.html carrega skin-fx.js depois de falas.js e game.js', files.indexOf('js/engine/skin-fx.js') > files.indexOf('js/engine/falas.js') && files.indexOf('js/engine/falas.js') > files.indexOf('js/engine/game.js'));
check('menu tem o GUARDA-ROUPA visivel', /data-go="skins"><span>GUARDA-ROUPA/.test(html));
check('selecao mostra preco e compra (B / Y) e trava skin nao comprada', ui.includes('data-skin-buy') && ui.includes("'KeyB'") && ui.includes("'KeyY'") && ui.includes('skinUsable(skin, f.mode)'));
check('loja, guarda-roupa e selecao usam o preco da skin e a faixa da raridade', ui.includes('Skins.price(sk.id)') && ui.includes('Skins.price(pick)') && ui.includes('Skins.price(skin)') && ui.includes('${r.min}–${r.max}'));
check('guia de skins no repositorio', fs.existsSync(path.join(ROOT, 'docs/SKINS.md')));
const guia = fs.existsSync(path.join(ROOT, 'docs/SKINS.md')) ? fs.readFileSync(path.join(ROOT, 'docs/SKINS.md'), 'utf8') : '';
const realHash = (/SKINS_ALL_HASH: '([0-9a-f]{8})'/.exec(src) || [])[1];
const palavras = (guia.toLowerCase().match(/[a-z0-9-]+/g) || []).flatMap((w) => [w, w.replace(/-/g, '')]);
check('guia nao vaza o codigo das skins', !palavras.some((w) => Profile._hashId(w) === realHash));
const accSrc = fs.readFileSync(path.join(ROOT, 'js/data/accessories.js'), 'utf8');
const accVm = { Image: function Image() { this.complete = false; }, assetUrl: (u) => u };
accVm.globalThis = accVm;
require('vm').createContext(accVm);
require('vm').runInContext(accSrc + '\n;globalThis.ACC_LIST = ACC_LIST;', accVm);
const accIds = new Set(accVm.ACC_LIST.map((a) => a.id)); /* lista que o jogo monta de verdade, com os lacos */
const faltam = SKINS.flatMap((s) => s.acc || []).filter((a) => !accIds.has(a) || !fs.existsSync(path.join(ROOT, 'assets/acc', a + '.png')));
check('todo acessorio de traje existe (dados e PNG)', !faltam.length, faltam.join(' '));

console.log(fail ? `SKINS LOJA: ${fail} FALHAS de ${n}` : `SKINS LOJA: TUDO OK (${n} checks)`);
process.exit(fail ? 1 : 0);
