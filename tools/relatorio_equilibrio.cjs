#!/usr/bin/env node
/* Relatorio de equilibrio com partidas REAIS (Supabase do jogo).
   Chama a funcao ds_fighters_relatorio_equilibrio (supabase/sql/ds_fighters_relatorio_equilibrio.sql)
   com a chave publica e imprime um relatorio em Markdown:
   - quem esta forte / fraco DE VERDADE (intervalo de confianca de 95% fora de 45-55%)
   - quem parece desequilibrado mas ainda tem poucas lutas
   - tabela completa
   Uso:
     node tools/relatorio_equilibrio.cjs              (ultimos 7 dias)
     node tools/relatorio_equilibrio.cjs --dias 30
     node tools/relatorio_equilibrio.cjs --arquivo dados.json   (sem rede: linhas ja baixadas)
   Usado toda segunda por .github/workflows/relatorio-equilibrio.yml. */
'use strict';
const fs = require('fs');
const path = require('path');

const MIN_LUTAS = 20; /* abaixo disso nem entra na lista de alerta */
const FAIXA = [45, 55]; /* equilibrado */

function config() {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY) return { url: process.env.SUPABASE_URL.replace(/\/+$/, ''), key: process.env.SUPABASE_PUBLISHABLE_KEY };
  const t = fs.readFileSync(path.join(__dirname, '..', 'js', 'config', 'supabase-config.js'), 'utf8');
  return { url: ((t.match(/url:\s*'([^']+)'/) || [])[1] || '').replace(/\/+$/, ''), key: (t.match(/publishableKey:\s*'([^']+)'/) || [])[1] || '' };
}

/* intervalo de Wilson (95%) em %: com poucas lutas ele e largo e nao acusa ninguem a toa */
function wilson(v, n) {
  if (!n) return [0, 100];
  const z = 1.96, p = v / n, d = 1 + z * z / n;
  const c = (p + z * z / (2 * n)) / d, m = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [Math.max(0, (c - m) * 100), Math.min(100, (c + m) * 100)];
}

function nomes() {
  try {
    const vb = fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'voice-book.js'), 'utf8');
    const book = JSON.parse(vb.slice(vb.indexOf('{'), vb.lastIndexOf('}') + 1));
    return Object.fromEntries(Object.entries(book.names || {}).map(([id, r]) => [id, r.text]));
  } catch (e) { return {}; }
}

function relatorio(linhas, dias, hoje = new Date()) {
  const N = nomes();
  const nome = (id) => N[id] || id;
  const rows = linhas.map((r) => {
    const lutas = Number(r.lutas) || 0, vit = Number(r.vitorias) || 0;
    const [lo, hi] = wilson(vit, lutas);
    return { id: r.lutador, lutas, vit, pct: lutas ? (100 * vit) / lutas : 0, lo, hi, vsH: Number(r.lutas_vs_humano) || 0, pctH: r.pct_vs_humano == null ? null : Number(r.pct_vs_humano) };
  }).sort((a, b) => b.pct - a.pct || b.lutas - a.lutas);
  const total = rows.reduce((s, r) => s + r.lutas, 0) / 2;
  const fortes = rows.filter((r) => r.lutas >= MIN_LUTAS && r.lo > FAIXA[1]);
  const fracos = rows.filter((r) => r.lutas >= MIN_LUTAS && r.hi < FAIXA[0]);
  const suspeitos = rows.filter((r) => !fortes.includes(r) && !fracos.includes(r) && (r.pct > FAIXA[1] + 5 || r.pct < FAIXA[0] - 5));
  const f1 = (x) => x.toFixed(1).replace('.', ',');
  const lin = (r) => `- **${nome(r.id)}**: ${f1(r.pct)}% em ${r.lutas} lutas (95%: ${f1(r.lo)}–${f1(r.hi)}%)`;
  const out = [];
  out.push(`## Equilíbrio com partidas reais — últimos ${dias} dias`);
  out.push(`_Gerado em ${hoje.toISOString().slice(0, 10)} • ~${Math.round(total)} lutas com pelo menos um humano • só o lado humano conta_`);
  out.push('');
  if (!rows.length) { out.push('Nenhuma luta gravada nesse período.'); return out.join('\n'); }
  out.push(`### Forte demais (mesmo no pior caso passa de ${FAIXA[1]}%)`);
  out.push(fortes.length ? fortes.map(lin).join('\n') : '- ninguém');
  out.push('');
  out.push(`### Fraco demais (mesmo no melhor caso fica abaixo de ${FAIXA[0]}%)`);
  out.push(fracos.length ? fracos.map(lin).join('\n') : '- ninguém');
  out.push('');
  out.push('### De olho (fora da faixa, mas ainda com poucas lutas para ter certeza)');
  out.push(suspeitos.length ? suspeitos.map(lin).join('\n') : '- ninguém');
  out.push('');
  out.push('<details><summary>Tabela completa</summary>');
  out.push('');
  out.push('| Lutador | Lutas | Vitórias | % | Intervalo 95% | Lutas vs humano | % vs humano |');
  out.push('|---|---:|---:|---:|---|---:|---:|');
  for (const r of rows) out.push(`| ${nome(r.id)} | ${r.lutas} | ${r.vit} | ${f1(r.pct)}% | ${f1(r.lo)}–${f1(r.hi)}% | ${r.vsH} | ${r.pctH == null ? '—' : f1(r.pctH) + '%'} |`);
  out.push('');
  out.push('</details>');
  out.push('');
  out.push(`Critério: só entra em "forte/fraco" quem tem ${MIN_LUTAS}+ lutas e o intervalo de confiança inteiro fora de ${FAIXA[0]}–${FAIXA[1]}%. Para ajustar, use \`node tools/balance_sim.cjs\` e grave em \`js/data/balance-final.js\`.`);
  return out.join('\n');
}

async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const dias = Math.max(1, Math.min(90, Number(arg('dias', 7)) || 7));
  let linhas;
  if (arg('arquivo')) linhas = JSON.parse(fs.readFileSync(arg('arquivo'), 'utf8'));
  else {
    const { url, key } = config();
    const r = await fetch(url + '/rest/v1/rpc/ds_fighters_relatorio_equilibrio', {
      method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ dias }),
    });
    const corpo = await r.text();
    if (r.status === 404 || /could not find the function|PGRST202/i.test(corpo)) {
      console.log('## Equilíbrio com partidas reais\n\nA função `ds_fighters_relatorio_equilibrio` ainda não existe no Supabase do jogo. Rode uma vez `supabase/sql/ds_fighters_relatorio_equilibrio.sql` no SQL Editor do projeto.');
      process.exit(2);
    }
    if (!r.ok) { console.error('Supabase respondeu ' + r.status + ': ' + corpo.slice(0, 200)); process.exit(1); }
    linhas = JSON.parse(corpo);
  }
  console.log(relatorio(linhas, dias));
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { relatorio, wilson };
