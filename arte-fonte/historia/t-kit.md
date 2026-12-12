# T — "O Rosto Que Não Dorme" (kit e visual) — v3

> Pré-produção. Números no formato de `js/data/kits-final.js` (KITS_FINAL) + `balance-final.js`. 5 poderes (2 simples, 2 carregáveis, 1 ultimate), como todo lutador normal.
> v3: ultimate refeita (**3:34 — Dez Segundos Roubados**: corte no espaço + vazio parado) e poder novo de previsão (**Um Segundo à Frente**) no lugar do Espelho Partido, que era o mais fraco/genérico.

## Visual
- Jovem magro e atlético (~18 anos), postura cansada mas firme.
- **Camiseta branca** lisa, um pouco gasta. **Calça jeans preta** justa.
- **Tênis cano alto vermelho** de lona (sola e cadarço brancos).
- **Moletom preto aberto com o capuz levantado sobre um boné preto**.
- **Luvas pretas sem dedos** com fita nos nós dos dedos.
- **Máscara (v2, conferida com a arte oficial do Party Hard na Steam)**: plástico branco-osso **estilo goleiro de hóquei**, como a do Darius: gota alongada cobrindo o rosto e afinando num **queixo pontudo**, bochechas angulosas, **olhos estreitos e inclinados**, **fendas de respiro** embaixo, **sem boca/sem sorriso**, **tira elástica preta** na testa. Sem sangue/neon. Opcional: rachadura que cresce a cada ato.
- Paleta: preto #111217, branco osso #eeeae0, vermelho tênis #c8202c, violeta #8a5bff, ciano #6fe0ff, carmesim do vazio #b0142e.
- Imagens: `img/t_conceito.jpg`, `img/t_sprites.jpg`, `img/t_habilidades.jpg`, fundo da ultimate `img/ult_vazio_fundo.jpg`.

## Ficha (FIGHTERS)
```js
{
  id: 't', name: 'T', title: 'O Rosto Que Não Dorme',
  bio: 'Acorda todo dia às 5:59 no mesmo dia. Esconde o rosto atrás de uma máscara de plástico branca. Às vezes enxerga um segundo à frente; às vezes rouba dez.',
  colors: { skin: '#c99a76', hair: '#141416', shirt: '#eeeae0', pants: '#141416', shoes: '#c8202c', accent: '#8a5bff' },
  traits: { mask: 'hockey-white', hoodUp: true, cap: true },
  stats: { power: 1.40, speed: 1.12, weight: 1.0, hp: 140, meterRate: 1.35 },
  secret: false, // sugestão: libera ao terminar o modo história
  quotes: {
    intro: ['De novo esse dia.', 'Eu já vi esse golpe.'],
    win: ['Mais um minuto que passou.', 'Amanhã existe?'],
    special: ['ECO!', 'EU VI ISSO!', 'DE NOVO!'],
    super: ['DEZ SEGUNDOS SÃO MEUS!!'],
  },
  moves: {
    punch: { dmg: 6, range: 50, startup: 4, active: 4, recovery: 10 },
    kick:  { dmg: 9, range: 64, startup: 6, active: 4, recovery: 12 },
  },
  special: { name: 'Máscara de Papel', type: 'projectile', cost: 25, proj: { speed: 11, dmg: 11, w: 26, h: 20, color: '#eeeae0', shape: 'bolt' } },
  super:   { name: '3:34 — Dez Segundos Roubados', type: 'timevoid' },
}
```

## Poderes
| Tecla | Nome | slot | kind | Números | O que faz |
|---|---|---|---|---|---|
| 1 | **Máscara de Papel** | simple | shot | dmg 14, speed 11, cd 38, stun 20, fx {blind 60, vuln 140} | Atira uma máscara de energia branca. CEGA e deixa VULNERÁVEL. |
| 2 | **Rastro de Ontem** | simple | dash | dmg 20, speed 18, multiHit 2, cd 42, fx {slow 60} | Avanço que deixa um eco violeta; o golpe se repete meio segundo depois. |
| 3 | **Um Segundo à Frente** *(novo)* | charge (meter 0) | foresight (novo) | janela 180 quadros (3 s), cd 95, contra-ataque dmg 18 + stun 30 | T enxerga o próximo golpe do rival como um fantasma translúcido; desviar/defender na janela = contra-ataque garantido. |
| 4 | **Hora Repetida** | charge (meter 1) | zone (target) | dmg 0.1, time 280, slow 70, cd 96, fx {dizzy 40, meterSlow 180} | Prende o rival num pedaço de tempo que se repete: LENTO, TONTO e medidor travado. |
| 5 | **3:34 — Dez Segundos Roubados** *(nova)* | ultimate | timevoid (novo) | ver abaixo | Corta o espaço, puxa os dois pro vazio parado; 10 s de soco e chute; o dano cai todo na volta. |

---
## PODER 3 — "UM SEGUNDO À FRENTE" (previsão)
Inspirado na ideia de "ver o futuro imediato", com nome, visual e regra próprios.
- **Ativação:** tecla 3 (carregável, meter 0). Animação curta de 10 quadros (T leva dois dedos à fenda do olho da máscara). Não causa dano por si.
- **Janela:** 180 quadros (3 s). A tela ganha um leve tom ciano dessaturado e um anel de 12 tracinhos (marcas de relógio) em volta do T, apagando um por um.
- **O fantasma:** a primeira vez que o rival **começa** um ataque (soco, chute, poder ou ultimate) dentro da janela, o jogo:
  1. desenha um **fantasma violeta translúcido** (alpha 0.45) do rival já na pose de impacto, no ponto onde o golpe vai acertar, + a caixa de acerto em contorno ciano;
  2. **atrasa o golpe real do rival em +18 quadros** (~0,3 s) — o "segundo à frente" que dá tempo de reagir (contra humano isso é justo: o rival vê o fantasma também e pode desistir/cancelar).
- **Contra-ataque garantido:** se, até o golpe real sair, T **desviar** (dash/pulo pra fora da caixa), **defender** ou **acertar primeiro**, dispara **"EU VI ISSO"**: T some num corte de vidro e reaparece atrás do rival com um golpe **imbloqueável** de 18 de dano + stun 30 (fx {vuln 100}). **1 contra-ataque por ativação.**
- **Se o rival não atacar** nos 3 s: nada acontece; recarga normal (o jogador perde o turno — é a aposta).
- **Balanceamento:** cd 95 (≈ igual aos carregáveis do kit); não acumula com o próprio RESPIRAR; não prevê projétil já disparado antes da janela; contra ultimates o contra-ataque só **anula o primeiro acerto** (não cancela a ult toda). Contra chefe (Kernor / Hora Morta): atraso cai para +9 quadros e o contra-ataque causa 12.
- **IA:** usa quando (a) o rival está em alcance médio e tem medidor de ult cheio, ou (b) o rival atacou 3+ vezes nos últimos 4 s; ao ver o fantasma, reage com chance por nível (fácil 35%, médio 60%, difícil 80%, extremo 95%) escolhendo dash pra trás se o golpe for alto/curto, pulo se for rasteiro, defesa nos demais.
- **Visual:** fantasma violeta com rastro de "quadros pulados" (3 cópias com alpha 0.15); no contra-ataque, a tela "racha" num traço branco fino e volta (6 quadros).
- **Sons:** `previsao_on` (prato invertido + batimento lento), `previsao_fantasma` (ping de vidro agudo quando o fantasma aparece), `previsao_contra` (estalo de vidro + `heavy`).
```js
{"cd":95,"desc":"Vê o próximo golpe do rival como um fantasma; desviar ou defender na janela dá um contra-ataque garantido.","id":"um-segundo-a-frente","kind":"foresight","meter":0,"name":"Um Segundo à Frente","row":2,"sfx":"magic","slot":"charge","time":180,"delayFoe":18,"counter":{"dmg":18,"stun":30,"unblockable":true,"fx":{"vuln":100}},"boss":{"delayFoe":9,"counterDmg":12}}
```

---
## ULTIMATE — "3:34 — DEZ SEGUNDOS ROUBADOS"
Inspirada na ideia de "apagar o tempo" de um anime famoso, mas com nome, regra e visual próprios: aqui T **corta o espaço** e **rouba dez segundos** de um relógio parado — ligando com o tema do loop.

### Ativação
1. Medidor de ultimate cheio + recarga livre (anti-spam sempre ligado em todos os modos, igual aos outros).
2. T faz um corte diagonal com a mão (20 quadros de startup, **invulnerável** nesse tempo). O corte é uma onda curta (alcance 260 px).
3. **Errou?** A ult é gasta, mas T recupera 40% do medidor e a recarga cai pela metade (não é punição total, mas não dá pra jogar a esmo).
4. **Acertou →** a tela **rasga** ao longo do corte como vidro de relógio quebrado; os dois são puxados para o **VAZIO** (fundo `img/ult_vazio_fundo.jpg`: céu carmesim/violeta, espiral, relógios quebrados e cacos parados no ar, chão de vidro com grade vermelha).

### No vazio (10 s = 600 quadros)
- **Rival travado:** não anda, não pula, não defende, não usa poder nem pet. Fica em pose de "apanhando", **sem empurrão** (não sai do lugar), com um anel de relógio parado em volta.
- **T só soco e chute** (teclas 1–5 ficam cinza e com cadeado). Pulo e dash liberados para montar combos.
- **UI do timer:** no topo, um **mostrador de relógio** com 12 marcas que apagam (uma a cada 50 quadros) + número grande "10…1" no centro; nos 3 últimos segundos o mostrador pulsa vermelho. Embaixo dele, o **contador de dano guardado** ("+0" subindo a cada acerto, cinza — o dano ainda não entrou).
- **O dano não entra na hora:** cada acerto é guardado; faíscas aparecem congeladas no ar, no ponto do golpe.

### A volta ("o estalo")
- Ao zerar o tempo (ou se T apertar a tecla 5 de novo para sair antes): os cacos de vidro se juntam ao contrário, flash branco de 4 quadros, o mapa normal volta e **todas as faíscas congeladas explodem de uma vez**; o dano guardado entra como um golpe só (com knockdown).

### Fórmula de dano (para não quebrar o jogo)
- Cada acerto guardado vale **60%** do dano normal (soco 6 → 3,6; chute 9 → 5,4), com escala de combo: acerto n vale `max(0.3, 1 − 0.04·n)`.
- **Teto contra lutador normal:** `min(60, 40% da vida máxima do alvo)` → ~56 contra um lutador de 140 de vida (igual à ult antiga de 56). Um jogador perfeito em 10 s bate o teto; um jogador médio fica em ~35–45.
- **Piso:** se T acertar pelo menos 1 golpe, entra no mínimo 15.
- **Contra chefe (Kernor, Hora Morta — 2000 de vida):** o chefe tem **"Armadura do Tempo"**: o vazio dura só **5 s**, o rival pode **defender** (mas não andar nem usar poder) e o teto é **120** (6% da vida do chefe). A Hora Morta, na fase C da luta final, é **imune** (ela é o próprio tempo parado) — mostra "O TEMPO JÁ É MEU" e devolve 50% do medidor.
- **Anti-spam:** depois da ult, todos os poderes do T ganham +3 s de recarga; o rival fica 10 s **imune a ser puxado de novo** (ícone de relógio no retrato) e recebe +25% de medidor de compensação; a ult não pode ser reativada antes de 30 s mesmo com medidor cheio. Vale em todos os modos (Arcade, Versus, Torneio, Sobrevivência, eventos, online, chefe), para jogador e IA.
- **IA:** usa quando o rival está a ≤ 260 px, não está defendendo e não está imune; dentro do vazio executa a melhor sequência de soco/chute do seu nível (fácil ~1,5 golpe/s, médio ~2,5, difícil ~3,5, extremo ~4,5 com combos de pulo).
- **Online:** o vazio roda por contagem de quadros, igual nos dois lados (mesmos 600 quadros), sem pausar o relógio da partida (o tempo da luta **também para** no vazio — fica coerente com a ideia).

### Sons da ultimate
| id | Quando | Como produzir |
|---|---|---|
| `vazio_rasgo` | o corte acerta e a tela rasga | vidro quebrando invertido + boom grave (sub 40 Hz, 0,6 s) — mix de `metal`/`explosion` invertidos ou WebAudio: ruído branco em passa-alta subindo + seno 40 Hz |
| `vazio_zumbido` | loop durante os 10 s | drone grave congelado — dá pra derivar do `shadow_drone` existente com playbackRate 0,6 e filtro passa-baixa |
| `vazio_tique` | a cada 1 s (10 vezes); 3 últimos mais altos e agudos | tique de relógio procedural: ruído curto 5 ms em passa-banda 3 kHz + seno 1,2 kHz 20 ms |
| `vazio_golpe_guardado` | cada acerto dentro do vazio | soco/chute normal com `rate 0.7` e volume 50% (som "abafado", porque o dano ainda não entrou) |
| `vazio_estalo` | a volta | vidro se juntando ao contrário (rasgo invertido) + estalo seco + pilha de `heavy`/`heavy_2`/`punch_3` tocados em 120 ms |
| voz | ativação / volta | (nova · t) "Dez segundos são meus." / "...E o tempo volta." |

```js
{"cd":120,"desc":"Corta o espaço: os dois vão para o vazio parado. 10 s só de soco e chute; o dano guardado cai todo na volta (teto 40% da vida / 60).","id":"dez-segundos-roubados","kind":"timevoid","name":"3:34 — Dez Segundos Roubados","row":4,"sfx":"ultimate","slot":"ultimate","range":260,"startup":20,"invuln":true,"time":600,"storeMult":0.6,"comboDecay":0.04,"comboFloor":0.3,"capPct":0.40,"capAbs":60,"minDmg":15,"whiffRefund":0.4,"after":{"selfCdAdd":180,"foeImmune":600,"foeMeter":0.25,"relock":1800},"boss":{"time":300,"canBlock":true,"cap":120},"immune":["hora-morta:faseC"]}
```

---
## KITS_FINAL completo (v3)
```js
"t": {
  "element": "eco",
  "spamProfile": "chain",
  "theme": "Máscara, ecos de si mesmo, previsão de um segundo e o tempo roubado",
  "powers": [
    {"cd":38,"desc":"Máscara de energia branca: CEGA e deixa VULNERÁVEL.","dmg":14,"fx":{"blind":60,"vuln":140},"id":"mascara-papel","kind":"shot","name":"Máscara de Papel","row":0,"sfx":"whoosh","slot":"simple","speed":11,"stun":20},
    {"cd":42,"desc":"Avanço que deixa um eco: o golpe se repete meio segundo depois.","dmg":20,"fx":{"slow":60},"id":"rastro-ontem","kind":"dash","multiHit":2,"name":"Rastro de Ontem","row":1,"sfx":"dash","slot":"simple","speed":18,"stun":22},
    {"cd":95,"desc":"Vê o próximo golpe do rival como um fantasma; desviar ou defender na janela dá contra-ataque garantido.","id":"um-segundo-a-frente","kind":"foresight","meter":0,"name":"Um Segundo à Frente","row":2,"sfx":"magic","slot":"charge","time":180,"delayFoe":18,"counter":{"dmg":18,"stun":30,"unblockable":true,"fx":{"vuln":100}},"boss":{"delayFoe":9,"counterDmg":12}},
    {"at":"target","cd":96,"desc":"Um pedaço de tempo que se repete: LENTO, TONTO e medidor travado.","dmg":0.1,"fx":{"dizzy":40,"meterSlow":180},"id":"hora-repetida","kind":"zone","meter":1,"name":"Hora Repetida","row":3,"sfx":"magic","slot":"charge","slow":70,"time":280},
    {"cd":120,"desc":"Corta o espaço: 10 s no vazio parado só de soco e chute; o dano guardado cai todo na volta.","id":"dez-segundos-roubados","kind":"timevoid","name":"3:34 — Dez Segundos Roubados","row":4,"sfx":"ultimate","slot":"ultimate","range":260,"startup":20,"invuln":true,"time":600,"storeMult":0.6,"comboDecay":0.04,"comboFloor":0.3,"capPct":0.4,"capAbs":60,"minDmg":15,"whiffRefund":0.4,"after":{"selfCdAdd":180,"foeImmune":600,"foeMeter":0.25,"relock":1800},"boss":{"time":300,"canBlock":true,"cap":120}}
  ],
  "signature": {"ability":{"vuln":80,"slow":40},"desc":"Cada habilidade deixa um ECO; com 3 ecos o próximo golpe causa +15%.","trait":"MÁSCARA / ECO"}
}
```
**Código novo necessário:** `kind: 'foresight'` e `kind: 'timevoid'` (engine), contador de ECO, RESPIRAR (só no modo história). Folha de efeitos (img/t_habilidades.jpg v4): linha 0 Máscara de Papel, 1 Rastro de Ontem, 2 Um Segundo à Frente, 3 Hora Repetida, 4 Dez Segundos Roubados. Passar pelo `tools/balance_sim.cjs` antes de fechar.

## Mecânica do modo história: RESPIRAR
Segurar **defesa parado por 2 s** → a vinheta de ansiedade abre, +8 de medidor, 10% menos dano por 2 s. Recarga 8 s. Desligada fora do modo história. Skin "Sem Máscara" libera na fase 14 (só visual).
