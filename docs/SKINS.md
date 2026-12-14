# Skins do DS Fighters

Guia das skins: o que existe, como funcionam as raridades e as moedas, e como criar uma skin nova.
Imagens de exemplo ficam em `docs/skins/`.

## Onde aparecem

- **Seleção de lutador:** o card mostra a skin, a raridade e o número (`SKIN 12/33`). Troque com **Q/E** (P2: **U/O**, controle L1/R1). Skin trancada mostra o preço; **B** compra (P2: **Y**) ou clique no botão.
- **Guarda-roupa (menu):** saldo de moedas, todas as skins separadas por raridade, prévia no lutador escolhido, compra e "usar neste lutador".
- **Treino:** dá para experimentar qualquer skin sem comprar.
- Valem no Versus, Torneio, Survival e Tag. **Modo história, online e Hora Morta usam sempre o visual original**, para as cenas e as partidas online ficarem iguais para todo mundo.
- A compra vale para **todos** os lutadores. A skin escolhida fica salva por lutador.

Cada lutador do elenco tem pelo menos duas skins em cada raridade (as globais) e mais **duas exclusivas** temáticas (`id` terminado em `-alfa` e `-lenda`), de rara e ultra rara, ou rara e mítica nos chefes. Além disso, cada lutador tem duas skins de praia:

- **Praia** (ultra rara, 1.500–2.500 🪙): a própria roupa do lutador vira camisa havaiana (hibisco de cinco pétalas com folha, preso ao corpo e escurecendo nas dobras) e bermuda de outra cor com o cós claro. O especial ganha respingo, onda, areia e bolhas.
- **Verão Lendário** (mítica, 3.200–5.000 🪙): camisa em degradê de pôr do sol com hibisco branco, bermuda de onda e luz dourada de fim de tarde no contorno. O golpe usa o tema de ondas das míticas e cada lutador ganha três falas de entrada e três de vitória.

**Nenhuma skin cola PNG por cima do lutador.** Chapéu, óculos, asa e cauda em PNG ficavam com cara de adesivo, então todo o visual é pintado dentro do próprio sprite: a roupa original é repintada pela luminosidade, com material e estampa presos ao corpo de cada quadro, seguindo dobra, sombra e contorno do desenho. A folha recolorida só é gerada quando a skin entra em cena, e o cache continua em 8 folhas.

## Raridades

| Raridade | Faixa | O que muda |
|---|---|---|
| Comum | 100–250 🪙 | Só a cor da roupa. |
| Super-comum | 300–600 🪙 | Cor + habilidades recoloridas na cor da skin. |
| Rara | 700–1.200 🪙 | Traje com material próprio pintado na roupa (metal, couro, listras, faixas...) + brilho nos projéteis e anel no acerto. |
| Ultra rara | 1.500–2.500 🪙 | Tudo da rara, com brilho extra na roupa, habilidades em **duas cores**, rastro, segundo anel e aura no chão. |
| Mítica | 3.000–5.000 🪙 | **Textura própria** no corpo todo (escamas, chamas, galáxia, holograma...), contorno aceso na cor da lenda, falas extras, aura animada no parado e explosão de nocaute daquela skin. |

Cada skin tem o próprio `price` dentro da faixa. Peça com mais acessório ou textura custa mais. Se o campo faltar, a loja usa o meio da faixa (175, 450, 950, 2.000, 4.000). O card da seleção, o botão de compra e o Guarda-roupa mostram o preço daquela skin. A lista de raridades do Guarda-roupa mostra a faixa.

Uma mítica no meio da tabela (cerca de 3.550 🪙, entre Faraó e Guardião Cósmico) sai em 60 vitórias. Com a primeira vitória do dia e uma luta perfeita, fica mais perto de 40.

## Lista atual

| Raridade | Skins |
|---|---|
| Comum (10) | Rival, Neon, Sombria, Oceano, Floresta, Vinho, Areia, Ametista, Coral, Menta |
| Super-comum (8) | Dourada, Gelo, Lava, Tóxico, Rosa Choque, Aurora, Rubi, Elétrica |
| Rara (12) | Cavaleiro, Pirata, Ninja, Caubói, Samurai, Viking, Detetive, Monge, Druida, Gladiador, Cangaceiro, Zumbi |
| Ultra rara (20) | Mago, Ciborgue, Anjo, Demônio, Mágico, Vampiro, Astronauta, Super-herói, Pirata Fantasma, Cavaleiro Sombrio, Robô Gigante, Alienígena, Cyberpunk, Ninja de Gelo, Realeza, Cientista Maluco, Múmia, Palhaço Sinistro, Saci, Presidente (só Tremor Urbano) |
| Mítica (8) | Guardião Cósmico (aura de estrelas), Fênix (asas de fogo), Espectro (capuz de névoa), Holograma (scanlines), Faraó (nemes e máscara), Dragão (chifres e cauda), Sereia (cauda), Lobisomem (orelhas e pelo) |

Todas as referências são **arquétipos genéricos** de ficção (samurai, viking, detetive, astronauta...). Nenhuma copia um personagem existente, e a Presidente não lembra nenhum presidente real.

## Skins antigas refeitas

Os IDs não mudaram: quem já comprou continua com a mesma skin. Mudou a cor, o traje ou a habilidade, porque a versão antiga era fraca, parecida com outra ou abaixo da raridade. Antes e depois, nos mesmos lutadores: `docs/skins/antigas-antes.jpg`, `docs/skins/antigas-depois.jpg` e o recorte `docs/skins/antigas-antes-depois.png`.

| ID | Por que |
|---|---|
| sombria | Na roupa preta quase não aparecia. Agora puxa para azul da meia-noite. |
| oceano | Estava colada no Gelo. Agora é azul-marinho mais fundo. |
| floresta | Estava colada no Tóxico e no Druida. Agora é verde-pinho escuro. |
| cavaleiro | Cinza igual ao Ninja. Agora aço com filete de ouro. |
| pirata | O vermelho era tímido e a habilidade era outro dourado. Casaco mais vermelho, habilidade laranja. |
| ninja | Cinza-azulado igual ao Cavaleiro. Agora preto com índigo. |
| cauboi | Marrom igual ao Viking e ao Detetive. Agora camisa jeans e couro. |
| samurai | Vermelho chapado, igual ao Demônio. Agora laca vermelha e ouro. |
| viking | Marrom igual ao Caubói. Agora manto carmesim e pele clara. |
| detetive | Bege igual ao Caubói. Agora sobretudo verde-oliva. |
| anjo | Bege lavado, abaixo de ultra rara. Agora manto creme e ouro. |
| demonio | Vermelho chapado. Agora carvão e brasa, com habilidade própria. |
| magico | Lia como preto, perto do Ninja. Agora fraque com forro vinho. |
| vampiro | Vermelho igual ao Samurai. Agora capa preta e forro vinho. |
| astronauta | Cinza claro, abaixo de ultra rara. Agora macacão branco com painel laranja. |
| heroi | A habilidade dourada era a mesma da Presidente. Agora azul e ouro próprios. |
| cosmico | As estrelas eram raras demais e a roupa lia como roxo chapado. A textura ganhou mais estrelas. |
| fenix | De longe parecia a Lava. As lambidas de fogo ficaram mais claras. |
| holograma | Ciano igual ao Espectro e ao Ciborgue. Agora violeta com varredura. |
| farao | As faixas de lápis-lazúli sumiam no corpo fino. As faixas ficaram mais largas. |

### Exemplos

- Cores: `docs/skins/cores.jpg`
- Trajes novos: `docs/skins/trajes-3.jpg` (e `trajes-1.jpg`, `trajes-2.jpg`)
- Míticas: `docs/skins/miticas.jpg` e as oito juntas em `docs/skins/miticas-vitrine.jpg`
- Vitrine por raridade: `docs/skins/vitrine-comum.jpg`, `vitrine-super.jpg`, `vitrine-rara.jpg`, `vitrine-ultra.jpg`
- Habilidades por raridade: `docs/skins/habilidades.jpg`, `docs/skins/efeitos-raridade.jpg` e numa luta: `docs/skins/efeitos-luta.jpg`
- Lutadores novos com traje: `docs/skins/elenco-novo.jpg` (T, Hora Morta e Kernor)
- Luta com a mítica Dragão: `docs/skins/efeitos-luta-nova.jpg`
- Especial saindo, por raridade e com o tema de cada mítica: `docs/skins/efeitos-golpe.jpg`
- Teste de todas as skins em todos os lutadores (idle e especial): `docs/skins/teste/` (uma folha por lutador) e `docs/skins/teste/RESULTADO.txt`
- Loja e seleção: `docs/skins/guarda-roupa.jpg`, `docs/skins/selecao-raridade.jpg`

## Moedas

| Evento | Moedas |
|---|---|
| Bônus de boas-vindas (uma vez por perfil) | 300 |
| Vitória | 60 |
| Empate | 30 |
| Derrota | 20 |
| Luta perfeita (sem tomar dano) | +30 |
| Combo de 10 ou mais | +15 |
| Primeira vitória do dia | +100 |
| Campeão do torneio (uma vez por torneio) | +400 |
| Desistência em menos de 20 segundos | 0 |
| Luta em que o jogador não causou dano | 0 |

Treino, demo e online não dão moedas. Uma vitória rápida por nocaute, com dano, continua pagando. Saldo, compras e o dia da última vitória premiada ficam no perfil local (`Profile.data.coins`, `Profile.data.skinsOwned`, `Profile.data.skinDaily`); ainda não vão para a nuvem.

**Código secreto:** existe um código, resgatado em *Resgatar código*, que libera todas as skins. Como os outros códigos do jogo, ele não aparece em lugar nenhum do repositório: `js/core/profile.js` guarda só o hash (`SKINS_ALL_HASH`).

## Como funciona por dentro

- `js/data/skins.js`: lista `SKINS`, tabela `RARIDADES` e a recoloração das folhas de sprite. Cores trocam a paleta e preservam a pele. Trajes acham o corpo em cada quadro, deixam a cabeça e repintam a roupa pela luminosidade com a rampa `ramp`. Raras e ultra raras usam um material em `tex` (`Skins.MATERIAIS`: `metal`, `listras`, `couro`, `faixas`, `circuito`, `estrelas`, `brasas`, `bordado`, `emblema`, `manchas`, `gelo`, `folhas`). Míticas usam `tex` (`galaxia`, `chamas`, `espectro`, `holo`, `farao`, `escamas`, `mares`, `pelagem`). Barba e cabelo abaixo do queixo ficam como estão; calça marrom "cor de pele" é reconhecida comparando com o rosto.
- `js/engine/sprites.js`: folha recolorida em cache (`SpriteGen.skinSheet`) e tiras de prévia (`SpriteGen.skinUrl`).
- `js/engine/skin-fx.js`: efeitos por raridade (folhas de habilidade recoloridas em cache, brilho, anéis, partículas, aura), falas extras das míticas e moedas por luta.
- `js/core/profile.js`: moedas, compra (`buySkin`), posse (`ownsSkin`) e o código.
- `js/ui/ui.js`: card da seleção e tela Guarda-roupa.
- `js/data/accessories.js` continua servindo os acessórios que o jogador liga por conta própria; as skins não usam mais.

## Como criar uma skin nova

1. Em `js/data/skins.js`, adicione um objeto em `SKINS`:

```js
// comum: so cor (abs = matiz fixo da roupa)
{ id: 'areia', name: 'Areia', rar: 'comum', abs: 40, sat: 0.7, light: 1.05, tint: { h: 40, s: 0.25 } },

// super-comum: cor + cor das habilidades
{ id: 'gelo', name: 'Gelo', rar: 'super-comum', abs: 192, sat: 0.75, light: 1.16, tint: { h: 192, s: 0.3 }, fx: ['#8fe8ff'] },

// rara: traje (rampa do escuro ao claro) + material pintado + uma cor de efeito
{ id: 'samurai', name: 'Samurai', rar: 'rara', traje: true, tex: 'metal', ramp: ['#1a0606', '#5e0f12', '#b0262a', '#f0d9a8'], fx: ['#ff3b3b'] },

// ultra rara: igual a rara, com duas cores de efeito
{ id: 'mago', name: 'Mago', rar: 'ultra-rara', traje: true, tex: 'estrelas', ramp: [...], fx: ['#a07bff', '#ffe066'] },

// mitica: traje + textura + falas extras
{ id: 'fenix', name: 'Fênix', rar: 'mitica', traje: true, tex: 'chamas', ramp: [...], fx: ['#ff6a00', '#ffe14a'],
  falas: { intro: ['Pode me derrubar. Eu volto das cinzas.'], win: ['Fogo novo, vitória antiga.'] } },

// exclusiva de um lutador
{ id: 'presidente', ..., only: ['urbano'] },
```

2. Material novo: adicione o nome em `Skins.MATERIAIS` e um caso em `Skins._material` (cor sempre a partir da luminosidade `l`, sem pintar a borda). Não use PNG por cima do lutador.
3. Textura mítica nova: adicione um caso em `Skins._tex`.
4. Rode `node tools/stamp.cjs`, depois `node tools/skins_test.cjs` e `node tools/skins_loja_test.cjs`.
5. Confira visualmente em `tools/skins_preview.html` ou no Guarda-roupa.

## Limitações conhecidas

- Os retratos do HUD continuam com o visual original.
- Em alguns lutadores com cabelo muito alto (ex.: Kira), chapéus e elmos ficam um pouco acima da cabeça, porque a medição da cabeça pega o topo do cabelo.
- Moedas e skins compradas ficam só neste navegador.
