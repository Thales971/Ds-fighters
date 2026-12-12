/* Capítulo 1 — 30 fases. Texto em PT-BR, tirado do roteiro.
   Não substitui o modo "O Último Deploy". */
const HORA_FASES = [
  fase(1, 'Segunda-feira', 'terminal-onibus', 1, [
    ['NARRADOR', 'Cinco e cinquenta e nove. Sempre.'],
    ['T', 'Mesmo ônibus. Mesma poça. Mesmo cara olhando o celular.'],
    ['Lzin', 'Mascarado às seis da manhã? Luta pra live, bora!'],
    ['Jess', 'T, você tá com cara de quem não dormiu. De novo.'],
  ], [
    luta('lzinn', { tipo: 'vencer' }, { tipo: 'usarPoderes', n: 5 }),
    luta('cracker', { tipo: 'combo', n: 3 }, { tipo: 'vidaMin', n: 70 }),
  ], [
    ['Jess', 'Fechado como resolvido.'],
    ['T', 'Ela disse isso ontem. Na mesma hora. Com a mesma voz.'],
  ]),
  fase(2, 'A Fila', 'cafe-madrugada', 1, [
    ['Captcha Guard', 'Prove que você é humano.'],
    ['T', 'Fala. É só falar um café. Todo mundo tá olhando.'],
  ], [
    luta('captcha-guard', { tipo: 'semRecuar' }, { tipo: 'tempoMax', n: 75 }),
    luta('larper', { tipo: 'respirar', n: 2 }, { tipo: 'semPular' }),
  ], [
    ['Jess', 'Ei. Você travou na fila de novo. Tá tudo bem travar.'],
    ['T', 'Pra você é fácil.'],
    ['Jess', 'Não é. Eu só finjo melhor.'],
  ]),
  fase(3, 'A Oficina', 'oficina-senai', 1, [
    ['Dev Sênior', 'Já vi esse bug antes.'],
    ['Dev Sênior', 'Você tá apertando o golpe antes de respirar, garoto.'],
    ['T', 'Por que eu sinto saudade de alguém que tá bem aqui?'],
  ], [
    luta('dev-veterano', { tipo: 'usarPoderes', n: 4 }),
    luta('dev-senior', { tipo: 'sobreviver', n: 60 }),
  ], [
    ['Dev Sênior', 'Experiência conta.'],
    ['Dev Sênior', 'Se um dia eu sumir, não é bug seu, tá?'],
  ]),
  fase(4, 'Plantão', 'corredor-datacenter', 2, [
    ['Dev Veterano', 'Plantão começou.'],
    ['T', 'Ele diz isso todo dia. No mesmo segundo.'],
  ], [luta('dev-veterano', { tipo: 'tempoMax', n: 70 })], [
    ['Dev Veterano', 'Incêndio apagado não é motivo pra ficar aqui pra sempre.'],
  ]),
  fase(5, 'O Homem no Telhado', 'telhado-escola', 2, [
    ['Vigilante', 'Você é que não olhou pra cima.'],
    ['T', 'Quem é você?'],
  ], [luta('thl', { tipo: 'vencer' }, { tipo: 'vidaMin', n: 50 })], [
    ['T', 'Ele luta como eu. Só que mais cansado.'],
  ]),
  fase(6, 'A Ansiedade', 'telhado-escola', 2, [
    ['NARRADOR', 'O peito fecha. O dia não anda.'],
    ['T', 'Respira. Respira.'],
  ], [luta('thl', { tipo: 'respirar', n: 1 }, { tipo: 'vidaMin', n: 40 })], [
    ['T', 'A vinheta abre quando eu paro.'],
  ]),
  fase(7, 'A Raiva', 'quadra-areia', 2, [
    ['Kauê', 'Desde aquele dia.'],
    ['T', 'Eu não queria ter socado você.'],
  ], [luta('kaue', { tipo: 'semUlt' })], [
    ['Kauê', 'Eu ainda guardo as luvas.'],
  ]),
  fase(8, 'Cinzas', 'rua-centro-noite', 2, [
    ['Dante', 'Duas e dezessete. Pra quem não voltou.'],
    ['T', 'Essa hora não é minha. Mas dói igual.'],
  ], [luta('dante', { tipo: 'vencer' })], [
    ['Dante', 'Eu planto uma muda onde a casa queimou.'],
  ]),
  fase(9, 'Ao Vivo', 'estudio-pixel', 2, [
    ['Lzin', 'Chat, olha isso aqui!'],
    ['T', 'Desliga. Por favor.'],
  ], [luta('lzinn', { tipo: 'semParar', n: 3 })], [
    ['Lzin', 'Tá. Sem câmera. Só dessa vez.'],
  ]),
  fase(10, 'A Quadra e a Fênix', 'quadra-areia', 2, [
    ['Kauê', 'Eu já tinha perdoado. Faltava você pedir.'],
    ['Dante', 'A fênix não nasce do grito. Nasce da cinza.'],
  ], [
    luta('kaue', { tipo: 'vencer' }),
    luta('dante', { tipo: 'vidaMin', n: 40 }),
  ], [['T', 'Desculpa. De verdade.']]),
  fase(11, 'Rachadura', 'ponte-rio', 2, [
    ['NARRADOR', 'A ponte rebobina. A água não corre.'],
    ['Urbano', 'Todo mundo acha que o chão treme por minha causa.'],
  ], [luta('urbano', { tipo: 'vencer' })], [
    ['T', 'A dor que se repete vira arma. Não cela.'],
  ]),
  fase(12, 'Mãos Que Tremem', 'ponte-rio', 2, [
    ['Urbano', 'Tremer não é cair.'],
    ['T', 'Mostra as mãos.'],
  ], [luta('urbano', { tipo: 'semDefender' })], [
    ['Urbano', 'Às vezes sou eu que tremo por causa do chão.'],
  ]),
  fase(13, 'Biblioteca de Ontem', 'biblioteca-noturna', 3, [
    ['Lyra', 'Leia até entender. Depois, viva sem entender.'],
    ['T', 'Tem uma página arrancada.'],
  ], [luta('lyra', { tipo: 'usarPoderes', n: 3 })], [
    ['Lyra', 'A página diz: o telefone tocou às 3:33. Era ele.'],
  ]),
  fase(14, 'Lembrança: O Primeiro Deploy', 'oficina-senai', 2, [
    ['Dev Sênior', 'Primeiro deploy do T. Quebrou tudo. Orgulho.'],
    ['T', 'Eu ri sem a máscara. Faz tempo.'],
  ], [luta('dev-senior', { tipo: 'sobreviver', n: 45 })], [
    ['NARRADOR', 'A pele sem máscara é só visual. O medo continua.'],
  ]),
  fase(15, 'A Cadeira Vazia', 'oficina-senai', 3, [
    ['Dev Veterano', 'Faz três meses que ele não vem.'],
    ['T', 'Ele estava aqui hoje de manhã.'],
  ], [luta('dev-veterano', { tipo: 'vencer' })], [
    ['Dev Veterano', 'Ele ligou pra mim também. Eu atendi. Não mudou nada.'],
  ]),
  fase(16, 'O Esquecimento', 'terminal-onibus', 3, [
    ['NARRADOR', 'As barras somem. O último poder fica cinza.'],
    ['T', 'Eu esqueci o que eu ia fazer.'],
  ], [luta('lyra', { tipo: 'usarPoderes', n: 4 })], [
    ['T', 'Memória é igual log: a gente apaga primeiro o que mais dói.'],
  ]),
  fase(17, 'Lzin Offline', 'estudio-pixel', 3, [
    ['Lzin', 'Se eu desligar, fico sozinho de madrugada.'],
    ['T', 'Então fica comigo. Sem live.'],
  ], [luta('lzinn', { tipo: 'vencer' })], [
    ['Lzin', 'Essa é só nossa.'],
  ]),
  fase(18, 'O Ônibus Que Não Vem', 'terminal-onibus', 3, [
    ['T', 'Mesmo ônibus. Mesma poça. Ele não para.'],
    ['NARRADOR', 'O letreiro marca 412. De novo.'],
  ], [luta('cracker', { tipo: 'tempoMax', n: 80 })], [
    ['T', 'O 412 não é linha. É a conta dos dias.'],
  ]),
  fase(19, 'Lembrança: A Noite da Chuva', 'terminal-onibus', 2, [
    ['Dev Sênior', 'Pânico passa. Parece que não, mas passa. Eu espero com você.'],
    ['T', 'Fica.'],
  ], [luta('dev-senior', { tipo: 'vidaMin', n: 35 })], [
    ['NARRADOR', 'A mensagem de voz ainda não foi ouvida.'],
  ]),
  fase(20, 'Sem Máscara', 'telhado-escola', 3, [
    ['Vigilante', 'Sou você daqui a muitos dias. Cheguei até a Hora Morta. E perdi. Toda vez.'],
    ['T', 'Então para de vir sozinho.'],
  ], [luta('thl', { tipo: 'vencer' }, { tipo: 'semUlt' })], [
    ['Vigilante', 'Eu sempre vim sozinho.'],
  ]),
  fase(21, 'A Cidade Vazia', 'rua-centro-noite', 4, [
    ['Hora Morta', 'Fica. Ninguém sai daqui.'],
    ['T', 'Onde foram os outros?'],
  ], [luta('hora-morta', { tipo: 'sobreviver', n: 40 }, null, true)], [
    ['NARRADOR', 'Os sinos eram dela o tempo todo.'],
  ]),
  fase(22, 'Ligações', 'quarto-t', 3, [
    ['Dev Sênior', 'Liga. Mesmo que seja pra falar nada.'],
    ['T', 'Eu seguro o botão. O coração acelera. Eu não solto.'],
  ], [luta('jess', { tipo: 'respirar', n: 1 })], [
    ['Jess', 'Atendi. Pode falar nada.'],
  ]),
  fase(23, 'Jess Não Fecha', 'sala-deploy', 3, [
    ['Jess', 'Tem um bug que eu não consigo reproduzir. Eu finjo que fechei.'],
    ['T', 'Reabre. A gente resolve junto.'],
  ], [luta('jess', { tipo: 'vencer' })], [
    ['Jess', 'Reaberto. Dessa vez a gente resolve junto.'],
  ]),
  fase(24, 'O Último Deploy', 'oficina-senai', 3, [
    ['Dev Sênior', 'Não é bug seu.'],
    ['NARRADOR', 'A Hora Morta levanta a mão. O Dev Sênior sorri, cansado, e vira pó. Sem sangue. Só ausência.'],
    ['T', 'Eu não atendi. Eu cheguei tarde.'],
  ], [luta('dev-senior', { tipo: 'vencer' }, null, false, true)], [
    ['T', 'Ela levou ele. E levou a lembrança junto.'],
  ]),
  fase(25, 'Pedir Ajuda', 'sesi-patio', 3, [
    ['T', 'Eu não vou sozinho. Dessa vez não.'],
    ['Kauê', 'Faltava você pedir.'],
    ['Urbano', 'Tremer não é cair.'],
  ], [
    luta('kaue', { tipo: 'vencer' }),
    luta('urbano', { tipo: 'vidaMin', n: 30 }),
  ], [['T', 'Obrigado por ficar.']]),
  fase(26, 'A Condição de Parada', 'biblioteca-noturna', 3, [
    ['Lyra', 'Um loop para quando alguém atende.'],
    ['T', 'Então a condição sou eu.'],
  ], [luta('lyra', { tipo: 'combo', n: 4 })], [
    ['Lyra', 'Eu não sei. E tô aqui mesmo assim.'],
  ]),
  fase(27, 'As Horas dos Outros', 'represa', 3, [
    ['Lyra', 'Eu achei que a Hora Morta fosse só sua. Olha a água.'],
    ['T', 'Duas e dezessete é a do Dante.'],
    ['Lyra', 'Eu leio pra não sentir. Se eu entendo, não dói.'],
  ], [luta('lyra', { tipo: 'vencer' })], [
    ['Lyra', 'Agora eu não entendo. E tô aqui mesmo assim.'],
  ]),
  fase(28, 'Todas as Sombras', 'telhado-escola', 4, [
    ['T', 'Não é bug seu. Eu digo isso pras minhas sombras.'],
    ['NARRADOR', 'Ansiedade, raiva, esquecimento, silêncio, solidão. Uma de cada vez.'],
  ], [
    luta('thl', { tipo: 'vencer' }),
    luta('jess', { tipo: 'vidaMin', n: 25 }),
  ], [['T', 'Eu lembro. Ainda não ouvi a mensagem.']]),
  fase(29, 'A Hora Morta', 'quarto-t', 4, [
    ['Hora Morta', 'Fica.'],
    ['T', 'Eu atendo.'],
    ['NARRADOR', 'Não basta zerar a vida. É preciso atender o telefone no meio da luta.'],
  ], [luta('hora-morta', { tipo: 'atender', n: 3 }, null, true)], [
    ['NARRADOR', 'A vida chega a zero. A tela fica preta.'],
  ]),
  fase(30, '3:34', 'terminal-onibus', 1, [
    ['T', 'Outro ônibus. A mesma poça. Tudo bem.'],
    ['Jess', 'Reaberto. Dessa vez junto.'],
    ['Dev Sênior', 'Experiência conta.'],
    ['NARRADOR', 'A mensagem inteira toca. O relógio ganha ponteiros.'],
  ], [luta('lzinn', { tipo: 'vencer' }, { tipo: 'vidaMin', n: 50 })], [
    ['NARRADOR', 'CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE'],
  ]),
];

function fase(id, nome, mapa, dif, antes, lutas, depois) {
  return { id, nome, mapa, dif, antes: linhas(antes), lutas, depois: linhas(depois) };
}
function luta(contra, missao, bonus, chefe, po) {
  return { contra, missao, bonus: bonus || null, chefe: !!chefe, po: !!po };
}
function linhas(arr) { return arr.map(([quem, fala]) => ({ quem, fala })); }

const HORA_DIFS = [
  { id: 0, nome: 'Fácil', ai: 0, taken: 0.72, vida: -20, tempo: 30, combo: -1 },
  { id: 1, nome: 'Normal', ai: 1, taken: 1, vida: 0, tempo: 0, combo: 0 },
  { id: 2, nome: 'Difícil', ai: 2, taken: 1.18, vida: 8, tempo: -10, combo: 0 },
  { id: 3, nome: 'Pesadelo', ai: 3, taken: 1.4, vida: 15, tempo: -18, combo: 1 },
];

function horaMissaoNoDif(missao, difId) {
  if (!missao) return missao;
  const d = HORA_DIFS[difId] || HORA_DIFS[1];
  const m = Object.assign({}, missao);
  if (m.tipo === 'vidaMin') m.n = Math.max(10, Math.min(95, (m.n || 50) + d.vida));
  if (m.tipo === 'tempoMax') m.n = Math.max(20, (m.n || 60) + d.tempo);
  if (m.tipo === 'combo') m.n = Math.max(2, (m.n || 3) + d.combo);
  if (m.tipo === 'sobreviver' && difId === 0) m.n = Math.max(20, (m.n || 40) - 15);
  if (m.tipo === 'atender' && difId === 0) m.n = Math.max(1, (m.n || 3) - 1);
  if (m.tipo === 'atender' && difId === 3) m.n = (m.n || 3) + 1;
  return m;
}

const HORA_AVISO = 'Este capítulo fala sobre ansiedade, luto e memória. Se algo pesar, pausa, respira e conversa com alguém de confiança. Se precisar conversar agora: CVV — 188 (ligação gratuita, 24h) ou cvv.org.br.';
const HORA_FIM = 'CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE';
const HORA_CAP2 = 'Capítulo 2 — em breve';

/* Missão: devolve verdadeiro se o relatório da luta cumpre a condição. */
function horaMissaoOk(missao, rel) {
  if (!missao) return true;
  const r = rel || {};
  switch (missao.tipo) {
    case 'vencer': return !!r.venceu;
    case 'vidaMin': return !!r.venceu && r.vida >= missao.n;
    case 'tempoMax': return !!r.venceu && r.segundos <= missao.n;
    case 'sobreviver': return !!r.venceu || (r.segundos || 0) >= missao.n;
    case 'semDefender': return !!r.venceu && !r.defendeu;
    case 'semRecuar': return !!r.venceu && (r.recuo || 0) < 60;
    case 'semParar': return !!r.venceu && (r.parado || 0) < (missao.n || 3) * 60;
    case 'semPular': return !!r.venceu && !r.pulou;
    case 'semUlt': return !!r.venceu && !r.usouUlt;
    case 'combo': return !!r.venceu && (r.combo || 0) >= missao.n;
    case 'usarPoderes': return !!r.venceu && (r.poderes || 0) >= missao.n;
    case 'respirar': return !!r.venceu && (r.respiros || 0) >= (missao.n || 1);
    case 'atender': return !!r.venceu && (r.atendeu || 0) >= (missao.n || 1);
    default: return false;
  }
}
