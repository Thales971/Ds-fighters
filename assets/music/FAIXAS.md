# Trilha sonora do DS Fighters

Toda a música do jogo é **original**. As faixas de `trilhas/` foram geradas por síntese
em `tools/trilhas/` (osciladores, cordas Karplus-Strong, bateria sintetizada, reverb,
compressor e limitador próprios). Não há samples nem trechos de músicas de terceiros.
`battle_rock_1.mp3`, `battle_rock_2.mp3` e `menu_theme.mp3` são as faixas originais
que o jogo já tinha.

## Lutas

- **Curto-Circuito** — punk rock, 176 BPM (`trilhas/curto-circuito.mp3`)
- **Ferro Quente** — hard rock, 128 BPM (`trilhas/ferro-quente.mp3`)
- **Thrash de Garagem** — thrash metal, 168 BPM (`trilhas/thrash-de-garagem.mp3`)
- **Groove Pesado** — groove/nu metal, 100 BPM (`trilhas/groove-pesado.mp3`)
- **Onda de Choque** — surf rock, 164 BPM (`trilhas/onda-de-choque.mp3`)
- **Telhado às 3h** — indie rock, 140 BPM (`trilhas/telhado-as-3h.mp3`)
- **Pixel Riot** — chiptune rock, 150 BPM (`trilhas/pixel-riot.mp3`)
- **Garagem Elétrica** — stoner / fuzz rock, 112 BPM (`trilhas/garagem-eletrica.mp3`)
- **Pancadaria** — pop punk / skate punk, 188 BPM (`trilhas/pancadaria.mp3`)
- **Neon na Pista** — dance-punk / indie eletrônico, 124 BPM (`trilhas/neon-na-pista.mp3`)
- **Festa Proibida** — darksynth / electro house, 118 BPM (`trilhas/festa-proibida.mp3`)
- **Retrovisor** — synthwave com guitarra, 110 BPM (`trilhas/retrovisor.mp3`)
- **Overclock Riff** — rock (`battle_rock_1.mp3`)
- **Kernel Panic Rock** — rock (`battle_rock_2.mp3`)

## Chefe (luta final do torneio)

- **Chefão do Kernel** — metal épico, 150 BPM (`trilhas/chefao-do-kernel.mp3`)
- **Última Fase** — metal industrial, 132 BPM (`trilhas/ultima-fase.mp3`)
- **Boss Rush** — speed metal 8-bit, 180 BPM (`trilhas/boss-rush.mp3`)

## O seu maior inimigo (luta sombria)

- **Espelho Quebrado** — doom / sludge, 66 BPM (`trilhas/espelho-quebrado.mp3`)
- **Reflexo** — dark synth, 92 BPM (`trilhas/reflexo.mp3`)

## Menu

- **Sala de Espera** — indie calmo, 96 BPM (`trilhas/sala-de-espera.mp3`)
- **Tema do Menu** (`menu_theme.mp3`), alternando com a faixa acima

## Como mexer

Mudou uma ficha (andamento, tom, riff, melodia) em `tools/trilhas/fichas.py`? Rode:

```bash
python3 tools/trilhas/gerar.py
```

Ele renderiza, converte para MP3 (128 kbps), refaz `playlist.json` e mede o volume
de cada faixa (LUFS, alvo −12) para o jogo tocar tudo no mesmo nível.
Para uma faixa só: `python3 tools/trilhas/gerar.py ferro-quente`.

## Licença

Trilha composta para o DS Fighters; pode ser usada junto com o jogo.
