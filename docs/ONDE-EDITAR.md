# Onde editar cada coisa

Depois da limpeza de nov/2026, cada número tem **um lugar só**.

| Quero mudar… | Arquivo |
|---|---|
| Força, vida, velocidade, peso, ganho de medidor de um lutador | `js/data/balance-final.js` (`BALANCE_FINAL`; secretos em `BALANCE_FINAL_SECRETOS`) |
| Dano, recarga, alcance, efeitos, visual de um **poder** | `js/data/kits-final.js` (procure o nome do lutador) |
| Assinatura (traço especial) de um lutador | `js/data/kits-final.js` (campo `signature` do lutador) |
| Pose errada, escala de pose, KO que tomba | `js/data/sprite-fixes.js` |
| Nome, título, bio, cores, falas, sprite | o bloco do lutador em `js/data/roster.js` (ou `js/data/fighters.js` para o elenco base) |
| Lutadores sugeridos para quem está começando (selo FÁCIL) | `js/data/iniciantes.js` (`LUTADORES_FACEIS`) |
| Folha do boneco de treino | `tools/build_boneco.py` (gera `assets/sprites/boneco-treino.png` da arte original) |

Os arquivos `fighters.js`, `roster.js` e `powers-*.js` ainda **criam** os lutadores e os kits,
mas os números de poder deles são substituídos pelo `kits-final.js`, que carrega
depois de todos. Mudar um dano dentro do `roster.js` **não faz efeito**:
mude no `kits-final.js`.

As camadas de remendo antigas (`powers-balance-v6` a `v13`, `balance-v14`,
`kits-v15`) foram fundidas no `kits-final.js` e apagadas; o teste
`tools/kits_final_test.cjs` impede que voltem e garante que o arquivo é a fonte
real. Depois de editar, rode `npm test` (que também carimba a versão dos arquivos).
