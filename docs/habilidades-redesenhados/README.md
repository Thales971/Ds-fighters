# Habilidades novas dos 13 lutadores redesenhados

A arte dos poderes é a mesma de antes (`assets/abilities/<id>.png`). O que mudou foi o
comportamento: cada lutador ganhou mecânicas próprias. Os números ficam em
`js/data/kits-final.js` (um poder por linha), como sempre.

Capturas: `kage-tracy-mira.jpg`, `titan-cid-ada-kairo-omni.jpg`, `yumi-root-kael-xeon-meta.jpg`.
Teste: `node tools/habilidades_redesenhados_test.cjs`.

## Chaves novas que um poder aceita

| Chave | Onde | O que faz |
| --- | --- | --- |
| `split: {at, n, spread, dmg, scale, homing, onHit}` | tiro | divide o projétil em `n` (no ar em `at` frames, ou ao acertar com `onHit`) |
| `bounces: n` | tiro em arco | quica `n` vezes no chão antes de explodir |
| `hover: frames` | tiro | para no ar, flutua e depois mira no rival |
| `lowHigh: true` | tiro | alterna tiro baixo e alto |
| `repeat: {n, every, frac, follow, labels}` | pilar, raio | repete o golpe `n` vezes |
| `wallAfter`, `zoneAfter` | pilar, raio | deixa barreira ou zona no lugar |
| `echoes: {n, every, delay, dmg}` | investida | cópias atrasadas da investida |
| `rollback: frames` | investida | volta ao ponto de partida (cancela se apanhar) |
| `swap: true` | investida | troca de lugar com o rival |
| `poker`, `pullIn`, `waves` | explosão | carta aleatória multiplica o dano, puxa o rival, ondas em sequência |
| `transferDebuffs`, `cdCut`, `leaveZone`, `thorns` | aura | devolve debuffs, corta recarga, deixa zona, devolve dano corpo a corpo |
| `craters: {every, w, time, dmg}`, `healOnHit` | chuva | crateras no chão, cura ao acertar |
| `wallBlast: {dmg, w}` | muralha | a muralha explode no fim |
| `zoneVx`, `zoneW` | zona | zona que anda pela arena |
| `fx.mark`, `fx.detonate`, `fx.cdLock`, `fx.purge`, `fx.meterGain` | qualquer golpe | marca e detona no próximo golpe, consome status em dano, trava recarga, remove buffs, enche a barra |
| `ring`, `crack`, `texts`, `selfStatus` | qualquer poder | anel de impacto, rachadura, textos na tela, status em si mesmo |
