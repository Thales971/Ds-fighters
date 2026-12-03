// RELATORIO SEMANAL DE EQUILIBRIO (partidas reais):
// - SQL so expoe agregados (security definer, sem leitura da tabela crua)
// - intervalo de Wilson: amostra pequena nao acusa ninguem
// - forte/fraco/de olho certos num conjunto de dados de exemplo
// - workflow semanal publica numa issue fixa
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let fails = 0, n = 0;
const check = (name, c, x) => { n++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + name + (x ? ' — ' + x : '')); if (!c) fails++; };
const { relatorio, wilson } = require('./relatorio_equilibrio.cjs');

const sql = fs.readFileSync(path.join(ROOT, 'supabase/sql/ds_fighters_relatorio_equilibrio.sql'), 'utf8');
check('SQL: funcao security definer, so agregados, execucao liberada pra chave publica', /security definer/.test(sql) && /group by lutador/.test(sql) && /grant execute on function public\.ds_fighters_relatorio_equilibrio\(integer\) to anon/.test(sql) && !/grant select/i.test(sql));
check('SQL: janela limitada (1 a 90 dias) e so o lado humano', /least\(coalesce\(dias, 7\), 90\)/.test(sql) && /where not p1_cpu/.test(sql) && /where not p2_cpu/.test(sql));

const [lo, hi] = wilson(6, 10);
check('Wilson: 6/10 = intervalo largo (nao acusa)', lo < 35 && hi > 80, lo.toFixed(1) + '–' + hi.toFixed(1));
const [lo2, hi2] = wilson(140, 200);
check('Wilson: 140/200 = intervalo estreito acima de 55%', lo2 > 63 && hi2 < 77, lo2.toFixed(1) + '–' + hi2.toFixed(1));

const dados = [
  { lutador: 'winx-exe', lutas: 200, vitorias: 140, pct: 70, lutas_vs_humano: 40, pct_vs_humano: 65 },
  { lutador: 'jester', lutas: 180, vitorias: 54, pct: 30, lutas_vs_humano: 30, pct_vs_humano: 33.3 },
  { lutador: 'gemini', lutas: 8, vitorias: 7, pct: 87.5, lutas_vs_humano: 0, pct_vs_humano: null },
  { lutador: 'emilio', lutas: 300, vitorias: 151, pct: 50.3, lutas_vs_humano: 60, pct_vs_humano: 50 },
];
const md = relatorio(dados, 7, new Date('2026-12-07T12:00:00Z'));
const secao = (t) => (md.split('### ').find((s) => s.startsWith(t)) || '').split('<details>')[0];
check('forte demais: so a Winx', /Winx/i.test(secao('Forte')) && !/Jester|Gemini|Emilio/i.test(secao('Forte')), secao('Forte').split('\n')[1]);
check('fraco demais: so o Jester', /Jester/i.test(secao('Fraco')) && !/Winx|Gemini|Emilio/i.test(secao('Fraco')), secao('Fraco').split('\n')[1]);
check('8 lutas a 87%: vai pra "de olho", nao pra forte', /Gemini/i.test(secao('De olho')) && !/Gemini/i.test(secao('Forte')));
check('Emilio equilibrado nao aparece em nenhum alerta', !/Emilio/.test(secao('Forte') + secao('Fraco') + secao('De olho')));
check('tabela completa com os 4, nomes do jogo e percentual em pt-BR', (md.match(/^\| (?!Lutador|---)/gm) || []).length === 4 && /70,0%/.test(md) && /Winx\.exe|Winx/.test(md));
check('sem dados: mensagem clara', /Nenhuma luta/.test(relatorio([], 7)));

const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/relatorio-equilibrio.yml'), 'utf8');
check('workflow: toda segunda + manual, publica numa issue fixa', /cron: '23 11 \* \* 1'/.test(wf) && /workflow_dispatch/.test(wf) && /issues: write/.test(wf) && /gh issue comment/.test(wf) && /gh issue create/.test(wf));
console.log(fails ? 'RELATORIO EQUILIBRIO: ' + fails + ' FALHAS de ' + n : 'RELATORIO EQUILIBRIO: TUDO OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
