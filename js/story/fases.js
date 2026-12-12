/* Capítulo 1 — 30 fases, 61 lutas, como em arte-fonte/historia/roteiro_final.md.
   Cada luta: contra (id ou lista: um depois do outro, sem recuperar vida),
   sombra (o T contra uma sombra dele, no modo sombrio), eu (com quem se joga),
   missao e bonus (um objeto ou uma lista: todos precisam fechar), ai (o "dif"
   do roteiro), efeitos (o que a luta muda no jogo), npc (quem proteger).
   As falas ficam em roteiro.js; o mapa de cada fase em palcos.js. */
const M = {
  vencer: () => ({ tipo: 'vencer' }),
  vidaMin: (n) => ({ tipo: 'vidaMin', n }),
  tempoMax: (n) => ({ tipo: 'tempoMax', n }),
  sobreviver: (n) => ({ tipo: 'sobreviver', n }),
  semDefender: () => ({ tipo: 'semDefender' }),
  semRecuar: () => ({ tipo: 'semRecuar' }),
  semParar: (n) => ({ tipo: 'semParar', n }),
  semPular: () => ({ tipo: 'semPular' }),
  soEspeciais: () => ({ tipo: 'soEspeciais' }),
  semEspeciais: () => ({ tipo: 'semEspeciais' }),
  semUlt: () => ({ tipo: 'semUlt' }),
  terminarComUlt: () => ({ tipo: 'terminarComUlt' }),
  combo: (n) => ({ tipo: 'combo', n }),
  usarPoderes: (n, semRepetir) => ({ tipo: 'usarPoderes', n, semRepetir: !!semRepetir }),
  respirar: (n) => ({ tipo: 'respirar', n }),
  fragmentos: (n) => ({ tipo: 'fragmentos', n }),
  protegerNPC: () => ({ tipo: 'protegerNPC' }),
  sequencia: () => ({ tipo: 'sequencia' }),
  hudOculto: () => ({ tipo: 'hudOculto' }),
  perfeito: (round) => ({ tipo: 'perfeito', round: round || 0 }),
  semPerderVida: () => ({ tipo: 'semPerderVida' }),
  acertar: (n) => ({ tipo: 'acertar', n }),
  contra: (n) => ({ tipo: 'contra', n }),
  acertarUlt: (n) => ({ tipo: 'acertarUlt', n }),
  atender: (n) => ({ tipo: 'atender', n }),
  semRespirar: () => ({ tipo: 'semRespirar' }),
  semNocaute: (n) => ({ tipo: 'semNocaute', n }),
  livre: () => ({ tipo: 'livre' }),
};

/* As nove sombras do T. memória = vida da sombra (fragmento tira 55). */
const HORA_SOMBRAS = {
  ansiedade: { nome: 'A ANSIEDADE', fala: 'Eu já sei o seu próximo golpe.', jeito: 'ansiedade', rapida: 1.22, mem: 520 },
  raiva: { nome: 'A RAIVA', jeito: 'raiva', mem: 520 },
  culpa: { nome: 'A CULPA', fala: 'Você ainda acha que é o original?', mem: 560 },
  silencio: { nome: 'O SILÊNCIO', fala: '...', jeito: 'silencio', mem: 520 },
  fuga: { nome: 'A FUGA', fala: 'Fica. Ninguém sai daqui.', jeito: 'fuga', mem: 440 },
  orgulho: { nome: 'O ORGULHO', fala: 'Você treinou. Eu lembrei.', mem: 520 },
  esquecimento: { nome: 'O ESQUECIMENTO', jeito: 'esquece', mem: 540 },
  espelho: { nome: 'O ESPELHO', fala: 'Não existe golpe que eu não conheça.', mem: 600 },
  solidao: { nome: 'A SOLIDÃO', jeito: 'solidao', mem: 560 },
};

function luta(o) {
  return Object.assign({ eu: 't', ai: null, efeitos: [], bonus: null, missao: M.vencer() }, o);
}
function fase(id, nome, ato, mapa, lutas, extra) {
  return Object.assign({ id, nome, ato, mapa, lutas }, extra || {});
}

const HORA_FASES = [
  /* ATO I — A ROTINA (5:59) */
  fase(1, 'Segunda-feira', 1, 'terminal-559', [
    luta({ contra: 'lzinn', ai: 1, missao: M.vencer(), bonus: M.usarPoderes(5) }),
    luta({ contra: 'cracker', missao: M.combo(3), bonus: M.vidaMin(70) }),
  ]),
  fase(2, 'A Fila', 1, 'cafe-fila', [
    luta({ contra: 'captcha-guard', missao: M.semRecuar(), bonus: M.tempoMax(75) }),
    luta({ contra: 'larper', missao: M.respirar(2), bonus: M.semPular() }),
  ]),
  fase(3, 'A Oficina', 1, 'oficina-7h', [
    luta({ contra: 'dev-veterano', missao: M.usarPoderes(4), bonus: M.perfeito(1) }),
    luta({ contra: 'dev-senior', ai: 1, missao: M.sobreviver(60), bonus: M.vencer() }),
  ]),
  fase(4, 'Plantão', 1, 'datacenter-2h', [
    luta({ contra: 'hacker', missao: M.protegerNPC(), bonus: M.tempoMax(70), npc: { id: 'servidor', nome: 'SERVIDOR CENTRAL', vida: 260 } }),
    luta({ contra: 'dev-veterano', missao: M.respirar(2), bonus: M.combo(6) }),
  ]),
  fase(5, 'O Homem no Telhado', 1, 'telhado-noite', [
    luta({ contra: 'hacker', missao: M.semDefender(), bonus: M.tempoMax(60) }),
    luta({ contra: 'thl', ai: 2, missao: M.vidaMin(40), bonus: M.combo(6) }),
  ]),
  fase(6, 'A Ansiedade', 1, 'quarto-333', [
    luta({ sombra: 'ansiedade', tempo: 150, missao: [M.sobreviver(150), M.respirar(3)], bonus: M.fragmentos(3), efeitos: ['vinheta'] }),
  ]),

  /* ATO II — AS RACHADURAS */
  fase(7, 'A Raiva', 2, 'ginasio-2h', [
    luta({ contra: 'kaue', missao: M.semEspeciais(), bonus: M.combo(5) }),
    luta({ sombra: 'raiva', missao: [M.semUlt(), M.vencer()], bonus: M.fragmentos(4) }),
  ]),
  fase(8, 'Cinzas', 2, 'casa-queimada', [
    luta({ contra: 'cyber-psicopata', missao: M.protegerNPC(), bonus: M.vidaMin(50), npc: { id: 'dante', nome: 'DANTE', vida: 240 } }),
    luta({ sombra: 'culpa', missao: M.fragmentos(5), bonus: M.semPerderVida() }),
  ]),
  fase(9, 'Ao Vivo', 2, 'estudio-live', [
    luta({ contra: 'lzinn', missao: M.combo(8), bonus: M.tempoMax(70) }),
    luta({ sombra: 'silencio', missao: M.semParar(4), bonus: M.respirar(2), efeitos: ['silencio'] }),
  ]),
  fase(10, 'A Quadra e a Fênix', 2, 'quadra-entardecer', [
    luta({ contra: 'kaue', missao: M.semRecuar(), bonus: M.vidaMin(60) }),
    luta({ contra: 'dante', missao: M.semUlt(), bonus: M.combo(7) }),
  ]),
  fase(11, 'Rachadura', 2, 'ponte-333', [
    luta({ contra: 'urbano', missao: M.tempoMax(60), bonus: M.semPular(), efeitos: ['rebobina'] }),
    luta({ contra: 'larper', missao: [M.respirar(2), M.vencer()], bonus: M.vidaMin(60), efeitos: ['neblina'] }),
  ]),
  fase(12, 'Mãos Que Tremem', 2, 'antena-tempestade', [
    luta({ contra: 'cyber-psicopata', missao: M.soEspeciais(), bonus: M.semPular() }),
    luta({ sombra: 'ansiedade', missao: [M.protegerNPC(), M.respirar(2)], bonus: M.fragmentos(3), npc: { id: 'urbano', nome: 'URBANO', vida: 260, acalma: 0.1 } }),
  ]),
  fase(13, 'Biblioteca de Ontem', 2, 'biblioteca-paginas', [
    luta({ contra: 'hacker', missao: M.soEspeciais(), bonus: M.usarPoderes(5) }),
    luta({ sombra: 'fuga', tempo: 210, missao: M.tempoMax(180), bonus: M.semRecuar() }),
  ]),
  fase(14, 'Lembrança: O Primeiro Deploy', 2, 'oficina-passado', [
    luta({ eu: 't-jovem', contra: 'dev-senior', missao: M.acertar(1), bonus: M.acertar(3), efeitos: ['soDefende'] }),
    luta({ eu: 'dev-senior', contra: 'cracker', missao: M.protegerNPC(), bonus: M.terminarComUlt(), npc: { id: 't-jovem', nome: 'T JOVEM', vida: 1, canto: true } }),
  ], { memoria: true }),
  fase(15, 'A Cadeira Vazia', 2, 'oficina-4h', [
    luta({ sombra: 'orgulho', missao: M.sequencia(), bonus: M.semPerderVida(), efeitos: ['assist'] }),
    luta({ sombra: 'ansiedade', seq: true, missao: M.sequencia(), bonus: M.semPerderVida(), efeitos: ['assist', 'vinheta'], versao: 2 }),
  ]),

  /* ATO III — O BURACO NA MEMÓRIA */
  fase(16, 'O Esquecimento', 3, 'terminal-sem-texto', [
    luta({ contra: 'jess', missao: M.hudOculto(), bonus: M.vidaMin(50), efeitos: ['hudOculto'] }),
    luta({ sombra: 'esquecimento', missao: M.usarPoderes(4), bonus: M.fragmentos(5), efeitos: ['esquece'] }),
  ]),
  fase(17, 'Lzin Offline', 3, 'skate-3h', [
    luta({ contra: 'cracker', missao: M.semEspeciais(), bonus: M.tempoMax(60) }),
    luta({ contra: 'lzinn', tempo: 90, missao: [M.sobreviver(90), M.semNocaute(50)], bonus: M.combo(8), efeitos: ['semNocaute'] }),
  ]),
  fase(18, 'O Ônibus Que Não Vem', 3, 'ponto-333', [
    luta({ contra: 'captcha-guard', tempo: 90, missao: M.sobreviver(90), bonus: M.perfeito() }),
    luta({ contra: 'cracker', missao: M.semDefender(), bonus: M.combo(7) }),
  ]),
  fase(19, 'Lembrança: A Noite da Chuva', 3, 'ponto-chuva-passado', [
    luta({ eu: 'dev-senior', contra: ['larper', 'captcha-guard'], missao: M.protegerNPC(), bonus: M.semDefender(), npc: { id: 't-jovem', nome: 'T JOVEM', vida: 220 } }),
    luta({ eu: 't-jovem', sombra: 'ansiedade', versao: 'pequena', missao: M.respirar(3), bonus: M.fragmentos(2), efeitos: ['conta'] }),
  ], { memoria: true }),
  fase(20, 'Sem Máscara', 3, 'telhado-invertido', [
    luta({ contra: 'thl', ai: 3, missao: M.semDefender(), bonus: M.tempoMax(90) }),
    luta({ eu: 't-sem-mascara', sombra: 'espelho', missao: M.fragmentos(6), bonus: M.semPerderVida() }),
  ]),
  fase(21, 'A Cidade Vazia', 3, 'cidade-vazia', [
    luta({ sombra: 'solidao', tempo: 180, missao: M.sobreviver(180), bonus: M.fragmentos(3), efeitos: ['escuro'] }),
    luta({ contra: 'hora-morta', tempo: 45, missao: M.sobreviver(45), bonus: M.vencer(), efeitos: ['podePerder'] }),
  ]),
  fase(22, 'Ligações', 3, 'quarto-dia', [
    luta({ contra: ['cracker', 'hacker'], missao: M.protegerNPC(), bonus: M.semUlt(), npc: { id: 'jess', nome: 'JESS', vida: 300, aliada: true } }),
  ]),
  fase(23, 'Jess Não Fecha', 3, 'deploy-4h', [
    luta({ contra: 'hacker', missao: M.usarPoderes(4, true), bonus: M.perfeito() }),
    luta({ contra: 'jess', missao: M.semDefender(), bonus: M.vidaMin(50) }),
  ]),
  fase(24, 'O Último Deploy', 3, 'oficina-passado', [
    luta({ eu: 'dev-senior', contra: 'dev-veterano', missao: M.vencer(), bonus: M.terminarComUlt() }),
    luta({ sombra: 'esquecimento', versao: 2, mapa: 'oficina-4h', missao: M.combo(10), bonus: M.semDefender(), efeitos: ['esquece', 'tarjas'] }),
  ], { memoria: true }),

  /* ATO IV — 3:33 */
  fase(25, 'Pedir Ajuda', 4, 'sesi-manha', [
    luta({ contra: 'kaue', missao: M.semRecuar(), bonus: M.perfeito(), presente: 'luvas' }),
    luta({ contra: 'dante', missao: M.vidaMin(50), bonus: M.perfeito(), presente: 'brasa' }),
    luta({ contra: 'urbano', missao: M.tempoMax(75), bonus: M.perfeito(), presente: 'chao' }),
  ], { bonusDaFase: 'todas' }),
  fase(26, 'A Condição de Parada', 4, 'biblioteca-ordem', [
    luta({ sombra: 'fuga', versao: 2, missao: M.semRecuar(), bonus: M.respirar(3) }),
    luta({ sombra: 'silencio', versao: 2, seq: true, missao: M.semRecuar(), bonus: M.respirar(3), efeitos: ['silencio'] }),
  ], { bonusDaFase: 'todas', respirarLimpo: true }),
  fase(27, 'As Horas dos Outros', 4, 'represa-relogios', [
    luta({ contra: 'thl', missao: M.contra(3), bonus: M.semDefender() }),
    luta({ sombra: 'espelho', versao: 2, missao: M.acertarUlt(1), bonus: M.semPerderVida() }),
  ]),
  fase(28, 'Todas as Sombras', 4, 'fim-do-mundo',
    ['ansiedade', 'raiva', 'culpa', 'silencio', 'esquecimento', 'solidao'].map((s, k) => luta({
      sombra: s, mem: 350, maratona: true, seq: k > 0, missao: M.sequencia(), bonus: M.fragmentos(10),
      efeitos: s === 'silencio' ? ['silencio'] : (s === 'solidao' ? ['escuro'] : (s === 'esquecimento' ? ['esquece'] : [])),
    })), { bonusDaFase: 'ultima' }),
  fase(29, 'A Hora Morta', 4, 'quarto-infinito', [
    luta({ contra: 'hora-morta', chefe: true, tempo: 180, missao: [M.vencer(), M.atender(5)], bonus: [M.vidaMin(30), M.semRespirar()], efeitos: ['chefe'] }),
  ]),
  fase(30, '3:34', 4, 'terminal-nascer', [
    luta({ contra: 'lzinn', missao: M.livre(), efeitos: ['naoPerde'] }),
  ], { epilogo: true }),
];

const HORA_DIFS = [
  { id: 0, nome: 'Fácil', ai: 0, taken: 0.72, vida: -20, tempo: 30, combo: -1 },
  { id: 1, nome: 'Normal', ai: 1, taken: 1, vida: 0, tempo: 0, combo: 0 },
  { id: 2, nome: 'Difícil', ai: 2, taken: 1.18, vida: 8, tempo: -10, combo: 0 },
  { id: 3, nome: 'Pesadelo', ai: 3, taken: 1.4, vida: 15, tempo: -18, combo: 1 },
];

function horaMissaoNoDif(missao, difId) {
  if (!missao) return missao;
  if (Array.isArray(missao)) return missao.map((m) => horaMissaoNoDif(m, difId));
  const d = HORA_DIFS[difId] || HORA_DIFS[1];
  const m = Object.assign({}, missao);
  if (m.tipo === 'vidaMin') m.n = Math.max(10, Math.min(95, (m.n || 50) + d.vida));
  if (m.tipo === 'tempoMax') m.n = Math.max(20, (m.n || 60) + d.tempo);
  if (m.tipo === 'combo') m.n = Math.max(2, (m.n || 3) + d.combo);
  return m;
}

/* Dano e defesa sobem com a fase. O começo não vira parede. */
function horaRitmo(faseId, difId) {
  const d = Math.max(0, Math.min(3, difId | 0));
  const f = Math.max(1, Math.min(30, faseId | 0));
  const taken = [0.66, 0.78, 0.84, 0.98][d] + (f - 1) * [0.001, 0.006, 0.007, 0.009][d];
  const dmg = [0.64, 0.86, 0.98, 1.16][d] + (f - 1) * [0.002, 0.006, 0.008, 0.01][d];
  return { taken: Math.round(taken * 100) / 100, dmg: Math.round(dmg * 100) / 100 };
}

const HORA_AVISO = 'Este capítulo fala sobre ansiedade, luto e memória. Se algo pesar, pausa, respira e conversa com alguém de confiança. Se precisar conversar agora: CVV — 188 (ligação gratuita, 24h) ou cvv.org.br.';
const HORA_FIM = 'CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE';
const HORA_CAP2 = 'Capítulo 2 — em breve';
const HORA_PRESENTES = {
  luvas: { nome: 'Luvas do Kauê', desc: '+5% dano na final' },
  brasa: { nome: 'Brasa', desc: '1 revive com 25% na final' },
  chao: { nome: 'Chão Firme', desc: 'sem knockback no 1º golpe de cada fase do chefe' },
};

/* Texto curto de cada missão, para a tela de objetivo e o HUD da luta. */
/* L (opcional): a luta, para dar nome a quem proteger */
function horaMissaoTexto(m, L) {
  if (!m) return '';
  if (Array.isArray(m)) return m.map((x) => horaMissaoTexto(x, L)).filter(Boolean).join(' + ');
  if (m.tipo === 'protegerNPC' && L && L.npc && L.npc.nome) {
    const nome = L.npc.nome.charAt(0) + L.npc.nome.slice(1).toLowerCase();
    return (L.npc.aliada ? 'Vencer com ' : 'Proteger ') + ({ servidor: 'o servidor', 't-jovem': 'o T jovem' }[L.npc.id] || nome);
  }
  const n = m.n;
  switch (m.tipo) {
    case 'vencer': return 'Vencer';
    case 'vidaMin': return 'Vencer com ' + n + '% de vida';
    case 'tempoMax': return 'Vencer em até ' + n + ' s';
    case 'sobreviver': return 'Aguentar ' + n + ' s';
    case 'semDefender': return 'Vencer sem defender';
    case 'semRecuar': return 'Não recuar mais de 1 s seguido';
    case 'semParar': return 'Nunca ficar ' + n + ' s parado';
    case 'semPular': return 'Vencer sem pular';
    case 'soEspeciais': return 'Só dano de poderes';
    case 'semEspeciais': return 'Só soco e chute';
    case 'semUlt': return 'Vencer sem a ultimate';
    case 'terminarComUlt': return 'Terminar com a ultimate';
    case 'combo': return 'Combo de ' + n + ' golpes';
    case 'usarPoderes': return 'Usar ' + n + ' poderes diferentes' + (m.semRepetir ? ' sem repetir seguido' : '');
    case 'respirar': return 'RESPIRAR ×' + n + ' (defesa parada 2 s)';
    case 'fragmentos': return 'Pegar ' + n + ' fragmentos';
    case 'protegerNPC': return 'Proteger quem está parado';
    case 'sequencia': return 'Sequência sem recuperar vida';
    case 'hudOculto': return 'Vencer sem ver as barras';
    case 'perfeito': return m.round ? 'Round ' + m.round + ' sem tomar dano' : 'Um round sem tomar dano';
    case 'semPerderVida': return 'Não perder nenhuma vida';
    case 'acertar': return 'Acertar ' + n + (n === 1 ? ' golpe' : ' golpes');
    case 'contra': return 'Contra-ataque do Um Segundo à Frente ×' + n;
    case 'acertarUlt': return 'Acertar a ultimate ' + n + ' vez';
    case 'atender': return 'Segurar ATENDER ' + n + ' s';
    case 'semRespirar': return 'Sem usar RESPIRAR';
    case 'semNocaute': return 'Não passar de ' + n + '% de dano nele';
    case 'livre': return 'Sem missão';
    default: return '';
  }
}

/* Missão: verdadeiro se o relatório da luta cumpre a condição. */
function horaMissaoOk(missao, rel) {
  if (!missao) return true;
  if (Array.isArray(missao)) return missao.every((m) => horaMissaoOk(m, rel));
  const r = rel || {};
  const v = !!r.venceu;
  switch (missao.tipo) {
    case 'vencer': return v;
    case 'vidaMin': return v && r.vida >= missao.n;
    case 'tempoMax': return v && r.segundos <= missao.n;
    case 'sobreviver': return v || (!r.caiu && (r.segundos || 0) >= missao.n);
    case 'semDefender': return v && !r.defendeu;
    case 'semRecuar': return v && !r.recuou;
    case 'semParar': return v && (r.paradoMax || 0) < (missao.n || 3) * 60;
    case 'semPular': return v && !r.pulou;
    case 'soEspeciais': return v && !r.danoBasico;
    case 'semEspeciais': return v && !r.danoPoder;
    case 'semUlt': return v && !r.usouUlt;
    case 'terminarComUlt': return v && !!r.fimComUlt;
    case 'combo': return v && (r.combo || 0) >= missao.n;
    case 'usarPoderes': return v && (r.poderes || 0) >= missao.n && (!missao.semRepetir || !r.repetiu);
    case 'respirar': return (v || r.sobreviveu) && (r.respiros || 0) >= (missao.n || 1);
    case 'fragmentos': return (v || r.sobreviveu) && (r.fragmentos || 0) >= missao.n;
    case 'protegerNPC': return v && !r.npcCaiu;
    case 'sequencia': return v;
    case 'hudOculto': return v;
    case 'perfeito': return v && !!r.perfeito && (!missao.round || r.perfeitoRound === missao.round || (r.roundsPerfeitos || []).includes(missao.round));
    case 'semPerderVida': return v && !r.perdeuVida;
    case 'acertar': return (r.acertos || 0) >= missao.n;
    case 'contra': return v && (r.contras || 0) >= missao.n;
    case 'acertarUlt': return v && (r.ultsAcertadas || 0) >= missao.n;
    case 'atender': return v && (r.atendeu || 0) >= (missao.n || 1);
    case 'semRespirar': return v && !(r.respiros > 0);
    case 'semNocaute': return !r.caiu && (r.danoNele || 0) <= missao.n;
    case 'livre': return true;
    default: return false;
  }
}

/* Caça do colecionável no mapa: se o bônus da fase não saiu, uma luta extra
   (só vencer) entrega o item. Os ids e as fases são os do roteiro. */
const HORA_LADOS = [
  ['D1', 1, 'lzinn', 'Diário do ônibus'],
  ['D2', 2, 'larper', 'Diário da fila'],
  ['B1', 3, 'dev-senior', 'Bilhete da bancada'],
  ['B2', 4, 'dev-veterano', 'Post-it do rack'],
  ['F1', 5, 'thl', 'Foto do primeiro deploy'],
  ['R1', 6, 'cracker', 'Recado cortado'],
  ['B3', 7, 'kaue', 'Bilhete da arquibancada'],
  ['F2', 8, 'dante', 'Foto de 2:17'],
  ['R2', 9, 'lzinn', 'Recado da oficina'],
  ['B4', 11, 'urbano', 'Bilhete da ponte'],
  ['F3', 13, 'lyra', 'Foto da biblioteca'],
  ['R3', 15, 'dev-veterano', 'Recado pela metade'],
  ['R4', 16, 'lyra', 'Recado do terminal'],
  ['B5', 16, 'jess', 'Bilhete sem texto'],
  ['B8', 19, 'larper', 'Bilhete na chuva'],
  ['F4', 20, 'thl', 'Foto do telhado'],
  ['R5', 21, 'jess', 'Recado da cidade'],
  ['B6', 22, 'jess', 'Bilhete do bolso'],
  ['D3', 24, 'dev-veterano', 'Diário da aba travada'],
  ['B7', 25, 'kaue', 'Bilhete do pátio'],
  ['R6', 26, 'lyra', 'Recado cortado de novo'],
  ['F5', 28, 'thl', 'Foto da cadeira'],
  ['D4', 29, 'hacker', 'Diário de amanhã'],
].map(([id, fase, contra, nome]) => ({ id, fase, nome, contra, missao: { tipo: 'vencer' }, tipo: 'caca' }));

/* Missão de cada amigo (mini-arcos do roteiro), com a vida normal. */
const HORA_AMIGOS = [
  { id: 'amigo-veterano', fase: 4, nome: 'O plantão do Veterano', contra: 'dev-veterano' },
  { id: 'amigo-dante', fase: 8, nome: 'Dante e a casa queimada', contra: 'dante' },
  { id: 'amigo-kaue', fase: 10, nome: 'Kauê e as luvas', contra: 'kaue' },
  { id: 'amigo-urbano', fase: 12, nome: 'Urbano mostra as mãos', contra: 'urbano' },
  { id: 'amigo-lzin', fase: 17, nome: 'Lzin sem a live', contra: 'lzinn' },
  { id: 'amigo-vigilante', fase: 20, nome: 'O Vigilante sempre veio sozinho', contra: 'thl' },
  { id: 'amigo-jess', fase: 23, nome: 'Jess reabre o chamado', contra: 'jess' },
  { id: 'amigo-lyra', fase: 27, nome: 'Lyra admite "não sei"', contra: 'lyra' },
].map((x) => Object.assign(x, { missao: { tipo: 'vencer' }, tipo: 'amigo' }));

/* Revanchas, abertas fase a fase: IA um grau acima, a mesma vida. */
const HORA_REVANCHE = [
  { id: 'rev-5', fase: 5, nome: 'O Homem no Telhado, de novo', contra: 'thl', dif: 2 },
  { id: 'rev-7', fase: 7, nome: 'A Raiva, de novo', contra: 'kaue', dif: 2 },
  { id: 'rev-10', fase: 10, nome: 'A Fênix, de novo', contra: 'dante', dif: 2 },
  { id: 'rev-12', fase: 12, nome: 'Mãos Que Tremem, de novo', contra: 'urbano', dif: 2 },
  { id: 'rev-23', fase: 23, nome: 'Jess Não Fecha, de novo', contra: 'jess', dif: 2 },
  { id: 'rev-24', fase: 24, nome: 'O Último Deploy, de novo', contra: 'dev-veterano', dif: 2 },
  { id: 'rev-27', fase: 27, nome: 'O último treino, de novo', contra: 'thl', dif: 3 },
  { id: 'rev-29', fase: 29, nome: 'A Hora Morta, de novo', contra: 'hora-morta', dif: 2 },
].map((x) => Object.assign(x, { missao: { tipo: 'vencer' }, tipo: 'revancha' }));
