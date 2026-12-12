/* 30 fases, missões, aviso do CVV, cartão final e save. Sem o historia.js do torneio. */
const fs = require('fs');
const vm = require('vm');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };

const store = {};
const ctx = { console, Math, JSON, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } } };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/story/fases.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/story/modo.js', 'utf8'), ctx);
const fases = vm.runInContext('HORA_FASES', ctx);
check('30 fases', fases.length === 30, String(fases.length));
check('ids de 1 a 30', fases.every((f, i) => f.id === i + 1));
const lutas = fases.reduce((s, f) => s + f.lutas.length, 0);
check('há lutas em toda fase', fases.every((f) => f.lutas.length >= 1) && lutas === 61, String(lutas));
check('fase 12 é sem defender', fases[11].lutas.some((L) => L.missao.tipo === 'semDefender'));
check('fase 16 pede quatro poderes', fases[15].lutas.some((L) => L.missao.tipo === 'usarPoderes' && L.missao.n === 4));
check('difícil no começo não vira parede', vm.runInContext('horaRitmo(4, 2).taken <= 1', ctx));
check('caça dos 23 colecionáveis', vm.runInContext('HORA_LADOS.length === 23', ctx));
check('missões de amigo no mapa', vm.runInContext('HORA_AMIGOS.length >= 8', ctx));
check('camada de revancha', vm.runInContext('HORA_REVANCHE.length >= 8 && HORA_REVANCHE.every((r) => r.dif === 2)', ctx));
check('estrela bônus existe na fase 1', vm.runInContext('horaEstrela(1) && horaEstrela(1).missao.tipo === "usarPoderes"', ctx));
const modoSrc = fs.readFileSync('js/story/modo.js', 'utf8');
const cenaSrc = fs.readFileSync('js/story/cena.js', 'utf8');
check('a luta extra entra no fluxo da fase', modoSrc.includes('oferecerLado') && modoSrc.includes('HORA_LADOS') && modoSrc.includes('coletados'));
check('final da máscara tem 3:34, o ônibus 001 e a mensagem', cenaSrc.includes("fala: '3:34'") && cenaSrc.includes('Ônibus 001') && cenaSrc.includes("l.quem === 'Dev Sênior'"));
check('pós-créditos marca 4:44', cenaSrc.includes("fala: '4:44'"));
check('galeria desenha ícone em cima da arte', cenaSrc.includes('icone') && cenaSrc.includes('oficina-senai-far.png'));
check('chefe é a Hora Morta na 29', fases[28].lutas[0].contra === 'hora-morta' && fases[28].lutas[0].chefe);
check('fase 24 marca o pó', fases[23].lutas.some((L) => L.po));
check('fase 29 pede atender', fases[28].lutas[0].missao.tipo === 'atender');
const aviso = vm.runInContext('HORA_AVISO', ctx);
const fim = vm.runInContext('HORA_FIM', ctx);
check('aviso cita o CVV 188', aviso.includes('CVV — 188') && aviso.includes('cvv.org.br'));
check('cartão final é o texto pedido', fim === 'CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE');
check('capítulo 2 trancado no texto', vm.runInContext('HORA_CAP2', ctx) === 'Capítulo 2 — em breve');

const ok = vm.runInContext('horaMissaoOk', ctx);
check('vencer exige a vitória', ok({ tipo: 'vencer' }, { venceu: true }) && !ok({ tipo: 'vencer' }, { venceu: false }));
check('vida mínima', ok({ tipo: 'vidaMin', n: 50 }, { venceu: true, vida: 50 }) && !ok({ tipo: 'vidaMin', n: 50 }, { venceu: true, vida: 49 }));
check('atender conta os segundos', ok({ tipo: 'atender', n: 3 }, { venceu: true, atendeu: 3 }) && !ok({ tipo: 'atender', n: 3 }, { venceu: true, atendeu: 2 }));
check('missão desconhecida não passa', ok({ tipo: 'inventar' }, { venceu: true }) === false);
const aj = vm.runInContext('horaMissaoNoDif', ctx);
check('fácil afrouxa a vida mínima', aj({ tipo: 'vidaMin', n: 50 }, 0).n < 50);
check('pesadelo aperta a vida mínima', aj({ tipo: 'vidaMin', n: 50 }, 3).n > 50);
check('quatro dificuldades', vm.runInContext('HORA_DIFS.map((d) => d.nome).join(",")', ctx) === 'Fácil,Normal,Difícil,Pesadelo');

vm.runInContext('HoraModo.gravar({ feitos: [1, 2], aviso: true, final: null })', ctx);
const lido = vm.runInContext('HoraModo.ler()', ctx);
check('o save volta do armazenamento local', lido.feitos.join(',') === '1,2' && lido.aviso === true);

const html = fs.readFileSync('index.html', 'utf8');
check('fases carregam e o historia.js antigo continua', html.includes('js/story/fases.js') && html.includes('js/data/historia.js'));
const hist = fs.readFileSync('js/data/historia.js', 'utf8');
check('historia.js do torneio não cita a Hora Morta', !hist.includes('hora-morta'));
const ui = fs.readFileSync('js/ui/ui.js', 'utf8');
check('o fim da luta do capítulo não cai no torneio', ui.includes("game.mode === 'hora'"));

console.log(fails ? 'FASES: ' + fails + ' FALHAS de ' + n : 'FASES: TUDO OK (' + n + ')');
process.exit(fails ? 1 : 0);
