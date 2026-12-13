# Tomba o Trevoso — ficha do personagem

> **Ainda NÃO está implementado no jogo.** Esta pasta só tem arte (sprites, efeitos e conceitos) e esta ficha. Nada foi ligado ao código, ao elenco, aos dados ou ao service worker.

## Quem é
**Nome:** Tomba o Trevoso
**Título sugerido:** O Motoqueiro da Brasa
**Visual:** cabelo cacheado volumoso, óculos retangulares finos, cavanhaque, camisa preta aberta por cima da camiseta de banda de metal com caveira, calça jeans cinza larga e tênis preto e branco. Correntes em brasa com kunai nos antebraços e fogo do inferno nas mãos.

**Lore:** Tomba era só o cara do rolê que sempre chegava atrasado, de fone e camiseta de banda. Numa noite de chuva, voltando de um show de metal, a moto dele morreu numa encruzilhada... e voltou a ligar pegando fogo. Desde então, quando alguém faz trapaça em luta, a cabeça dele vira uma caveira em chamas e a corrente vai buscar o culpado: "VEM CÁ!". No resto do tempo, continua o mesmo amigo gente boa.

## Atributos sugeridos (escala do fighters.js)
`stats: { power: 1.40, speed: 1.12, weight: 1.05, hp: 140, meterRate: 1.30 }` — tier médio-alto: abaixo do Du Magma (1.38/138 com super pesada) em resistência e bem abaixo do Iales Omega (1.55/150). Forte, mas não quebrado.

Golpes normais: soco `dmg 6, range 52, startup 5, active 4, recovery 10` · chute `dmg 8, range 64, startup 8, active 4, recovery 14`.

## Kit (cd em quadros a 60 fps, como no jogo)
| # | Habilidade | Inspiração | O que faz | Dano | Custo | Cooldown | Anti-spam |
|---|---|---|---|---|---|---|---|
| 1 | **Corrente Infernal** | Scorpion | Joga a kunai na corrente em brasa; se acertar, puxa o rival pra perto ("VEM CÁ!") e deixa ele tonto 0,4 s | 10 | 25 | cd 120 | Se errar, Tomba fica 22 quadros vulnerável puxando a corrente; puxada não reaplica atordoamento antes de 3 s |
| 2 | **Olhar da Penitência** | Motoqueiro Fantasma | Encara o rival a curta distância: atordoa 0,6 s (só funciona perto, range 70) | 4 | 25 | cd 150 | Rival ganha imunidade a atordoamento por 4 s depois; não funciona em rival no ar |
| 3 | **Teleporte de Brasa** | Scorpion | Some num pilar de fogo e reaparece atrás do rival com um soco flamejante | 11 | 25 | cd 110 | Startup 14 quadros com pilar visível (dá pra reagir/bloquear); só 1 teleporte a cada 2 s |
| 4 | **Bafo do Trevoso** | Scorpion | Cone de fogo curto na frente (range 90), 3 hits pequenos | 3×3 = 9 | 20 | cd 90 | Recovery 18; dano cai 50% se usado 2 vezes seguidas |
| 5 | **Rastro da Moto** | Motoqueiro Fantasma | Avança de moto em chamas atravessando a tela e deixa um rastro de fogo no chão por 1 s (2 de dano se pisar) | 12 (+2) | 25 | cd 150 | Pode ser bloqueado; rastro não acumula; recovery 20 no fim do avanço |
| ★ | **Noite do Trevoso** (ultimate) | Os dois | Vira a caveira flamejante, atravessa o rival na moto do inferno e puxa ele de volta com a corrente pra um soco final | 30 (4 hits) | barra cheia (super) | — | Só com barra cheia; startup 10 com flash de tela; bloqueada leva 25% do dano |

Comparação: projéteis do elenco ficam em 10–14 de dano com custo 25; supers entre 24 e 34. O kit do Tomba fica dentro dessa faixa. Botão espremido não funciona: todos os especiais têm cooldown e as penalidades acima.

## Formato dos sprites e efeitos
**Sprites de personagem** (igual ao jogo: `assets/sprites/layout.js` / `js/engine/sprites.js`): células **320×260**, **4 colunas**, pés na linha **y = 246**, virado pra direita, PNG transparente. Cada pose usa os primeiros quadros da linha; as colunas que sobram são quadros extras.
- `sprites/tomba.png` (1280×3900): 15 poses na ordem `idle, walk, jump, crouch, punch, kick, cpunch, ckick, jpunch, jkick, special, hit, block, ko, win`. A linha `special` é a Corrente Infernal.
- `sprites/tomba-caveira.png` (1280×3900): **forma caveira flamejante completa**, as mesmas 15 poses.
- `sprites/tomba-especiais.png` (1280×1040): uma linha por especial: corrente-infernal, olhar-da-penitencia, teleporte-de-brasa (queima na coluna de fogo, some, reaparece, soco), bafo-do-trevoso.
- `sprites/tomba-moto.png` (**1600×520, células 400×260**, 4 colunas): célula mais larga para a moto não ser encolhida. Linha 0: rastro-da-moto. Linha 1: noite-do-trevoso (vira caveira, moto, puxada da corrente, pose final).
- `sprites/quadros/`: cada quadro separado.

**Efeitos de habilidade** (mesmo formato de `assets/abilities/*.png`, como Du Magma e Hana: PNG transparente, células 128×128, 4 colunas, **uma linha por habilidade, 4 quadros animados** que crescem/mudam, só efeito, sem personagem). Ficam em `efeitos-jogo/`:
- `efeitos-jogo/tomba.png` (512×640, 5 linhas, `row` 0 a 4 na mesma ordem do kit): 0 Corrente Infernal (kunai na corrente em brasa que estica pra direita), 1 Olhar da Penitência (olhos, caveira em chamas e raio de fogo pra direita), 2 Teleporte de Brasa (pilar de fogo que sobe e vira brasas), 3 Bafo do Trevoso (cone de fogo que cresce pra direita), 4 Rastro da Moto (roda em chamas com rastro de fogo).
- `efeitos-jogo/tomba-extra.png` (512×512, 4 linhas, no estilo dos `*-extra.png` de impacto/super): 0 Noite do Trevoso (caveira flamejante com correntes), 1 moto espectral da ultimate, 2 anel de caveirinhas em chamas e correntes (atordoamento), 3 impacto de brasa com elos de corrente.
- `efeitos-jogo/quadros/`: cada célula 128×128 separada.

## Arquivos
- `conceito.jpg`: folha de conceito aprovada
- `sprites/tomba.png`, `tomba-caveira.png`, `tomba-especiais.png`, `tomba-moto.png`, `quadros/*.png`
- `efeitos-jogo/tomba.png`, `efeitos-jogo/tomba-extra.png`, `efeitos-jogo/quadros/*.png`
- `habilidades/`: arte conceitual de cada habilidade (corrente-infernal, olhar-da-penitencia, teleporte-de-brasa, bafo-do-trevoso, rastro-da-moto, noite-do-trevoso, noite-do-trevoso-fundo)
- `preview/folha-de-contato.png` e `preview/comparacao-efeitos.png` (Tomba ao lado de du.png e hana.png)

## Status
Só arte. Para colocar no jogo depois, é preciso: copiar `sprites/tomba.png` pra `assets/sprites/` e `efeitos-jogo/tomba*.png` pra `assets/abilities/`, registrar no `layout.js`, criar a entrada em `js/data/fighters.js`, ligar `abil:tomba` no `js/engine/fx.js` (size 128, cols 4, rows 5; o extra com rows 4) e atualizar o `asset-hashes.js` e o service worker. A moto (`tomba-moto.png`, célula 400×260) precisa de tratamento próprio no código.

