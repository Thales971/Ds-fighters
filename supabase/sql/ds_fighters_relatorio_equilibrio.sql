-- DS Fighters: relatorio semanal de equilibrio com partidas REAIS.
-- Cole no SQL Editor do projeto do jogo e rode uma vez (depois de
-- ds_fighters_match_results.sql). O workflow .github/workflows/relatorio-equilibrio.yml
-- chama esta funcao toda segunda e publica o resultado numa issue.
--
-- Devolve SO agregados (taxa de vitoria por lutador): a tabela continua sem
-- leitura publica. Conta so o lado HUMANO de cada luta (o que interessa pro
-- equilibrio e o lutador nas maos de gente), de todos os modos gravados
-- (versus, arcade, torneio...), separando o que foi contra CPU.
create or replace function public.ds_fighters_relatorio_equilibrio(dias integer default 7)
returns table (
  lutador text,
  lutas bigint,
  vitorias bigint,
  pct numeric,
  lutas_vs_humano bigint,
  pct_vs_humano numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with janela as (
    select * from public.ds_fighters_match_results
    where created_at >= now() - make_interval(days => greatest(1, least(coalesce(dias, 7), 90)))
      and winner in (0, 1)
  ),
  lados as (
    select p1 as lutador, (winner = 0) as venceu, p2_cpu as contra_cpu from janela where not p1_cpu
    union all
    select p2, (winner = 1), p1_cpu from janela where not p2_cpu
  )
  select
    lutador,
    count(*) as lutas,
    count(*) filter (where venceu) as vitorias,
    round(100.0 * avg(venceu::int), 1) as pct,
    count(*) filter (where not contra_cpu) as lutas_vs_humano,
    round(100.0 * avg(venceu::int) filter (where not contra_cpu), 1) as pct_vs_humano
  from lados
  group by lutador
  order by pct desc, lutas desc;
$$;

revoke all on function public.ds_fighters_relatorio_equilibrio(integer) from public;
grant execute on function public.ds_fighters_relatorio_equilibrio(integer) to anon, authenticated;
