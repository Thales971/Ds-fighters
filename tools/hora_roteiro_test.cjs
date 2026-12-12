/* O roteiro do jogo é o roteiro do Thales: cada fala e rubrica de
   js/story/roteiro.js tem que existir, letra por letra, em
   arte-fonte/historia/roteiro_final.md. Nada inventado, nada reescrito. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
let ok = 0;
let bad = 0;
const check = (cond, msg) => { if (cond) ok++; else { bad++; console.log('FALHOU', msg); } };

const md = fs.readFileSync(path.join(ROOT, 'arte-fonte/historia/roteiro_final.md'), 'utf8');
/* tira só a marcação do markdown; o texto fica igual */
const norm = (s) => String(s).replace(/\*\*/g, '').replace(/\*/g, '').replace(/\s+/g, ' ').toLowerCase();
const fonte = norm(md);

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/story/roteiro.js'), 'utf8') + '\nthis.R = HORA_ROTEIRO;', ctx);
const R = ctx.R;

const textos = [];
const junta = (lista, onde) => (lista || []).forEach((l, i) => {
  if (!l) return;
  if (l.fala) textos.push([l.fala, onde + '#' + i + ' ' + (l.quem || '')]);
  if (l.rodape) textos.push([l.rodape, onde + '#' + i + ' rodapé']);
  if (l.nome) textos.push([l.nome, onde + '#' + i + ' nome']);
  if (l.espera) textos.push([l.espera, onde + '#' + i + ' espera']);
  (l.opcoes || []).forEach((o) => textos.push([o, onde + '#' + i + ' opção']));
});
junta(R.abertura, 'abertura');
Object.keys(R.fases).forEach((id) => {
  const f = R.fases[id];
  junta(f.antes, 'fase ' + id + ' antes');
  Object.keys(f.entre || {}).forEach((n) => junta(f.entre[n], 'fase ' + id + ' entre ' + n));
  junta(f.depois, 'fase ' + id + ' depois');
});
['ficar', 'mascara', 'pos', 'escolha', 'ligacoes'].forEach((k) => junta(R[k], k));
junta([R.chefe.ligacao, R.chefe.respira, R.chefe.vigilante].concat(R.chefe.amigos), 'chefe');
(R.coletaveis || []).forEach((c) => textos.push([c.texto, 'coletável ' + c.id]));
textos.push([R.cap2, 'cap2'], [R.cap2Fim, 'cap2Fim']);

textos.forEach(([t, onde]) => check(fonte.includes(norm(t)), onde + ': "' + t + '" não está no roteiro'));

/* as 30 fases têm cena; os 23 colecionáveis estão todos lá */
check(Object.keys(R.fases).length === 30, '30 fases com cena');
check((R.coletaveis || []).length === 23, '23 colecionáveis');
const ids = (R.coletaveis || []).map((c) => c.id).sort().join(',');
check(ids === 'B1,B2,B3,B4,B5,B6,B7,B8,D1,D2,D3,D4,F1,F2,F3,F4,F5,R1,R2,R3,R4,R5,R6', 'ids dos colecionáveis');
/* a cena do pó está na fase 24, antes da segunda luta */
check(((R.fases[24].entre || {})[2] || []).some((l) => l.tipo === 'po'), 'pó na fase 24');
check((R.fases[22].antes || []).some((l) => l.tipo === 'ligar'), 'LIGAR na fase 22');
check((R.fases[25].antes || []).some((l) => l.tipo === 'escolha'), 'CONTAR/FICAR QUIETO na fase 25');
/* falas-âncora que o roteiro repete de propósito */
const tem = (id, quem, fala) => {
  const f = R.fases[id];
  const todas = [].concat(f.antes || [], ...Object.values(f.entre || {}), f.depois || []);
  return todas.some((l) => l.quem === quem && l.fala === fala);
};
check(tem(1, 'T', 'Mesmo ônibus. Mesma poça. Mesmo cara olhando o celular.'), 'fase 1 abre com o ônibus');
check(tem(3, 'Dev Sênior', 'Experiência conta.'), 'fase 3: Experiência conta');
check(tem(24, 'Dev Sênior', 'Não é bug seu.'), 'fase 24: Não é bug seu');
check(tem(28, 'T', 'Não é bug de vocês.'), 'fase 28: Não é bug de vocês');
check(tem(30, 'T', 'Outro ônibus. A mesma poça. ...Tudo bem.'), 'fase 30 fecha o ônibus');

console.log(`hora_roteiro: ${ok} ok, ${bad} falhas (${textos.length} falas conferidas)`);
process.exit(bad ? 1 : 0);
