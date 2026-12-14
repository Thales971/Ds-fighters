/* DS Fighters — KITS FINAIS (gerado por tools/bake_kits.cjs em nov/2026).
   FONTE UNICA dos poderes (POWERS) e assinaturas (SIGNATURES) de todos os
   lutadores: dano, recarga, velocidade, efeitos, visual de cada poder.
   Pra mudar um poder, EDITE AQUI. Os arquivos fighters-*.js / powers-*.js
   ainda criam os lutadores, mas os numeros de poder deles sao substituidos
   por estes (o teste tools/kits_final_test.cjs garante que nada depois deste
   arquivo mexe nos kits). Forca/vida/velocidade: js/data/balance-final.js. */
const KITS_FINAL = {
  /* DU MAGMA */
  "du": {
    "element": "magma",
    "spamProfile": "chain",
    "theme": "Machado, fúria guerreira, magma e PHP",
    "powers": [
      {"boomerang":true,"burn":200,"cd":40,"desc":"Machado de magma que volta: queima, explode e enche tontura.","dmg":16.5,"fx":{"explode":2,"stun":6},"heavy":true,"homing":0.25,"id":"axe","kind":"shot","name":"Machado $_POST","row":0,"sfx":"axe","slot":"simple","speed":10},
      {"at":"target","burn":280,"cd":66,"delay":16,"desc":"Lava sob o rival: queimadura forte + explosão + stun.","dmg":20.9,"fx":{"explode":3,"stun":10},"id":"geyser","kind":"pillar","launch":-9,"name":"Erupção de Magma","row":1,"sfx":"fire","slot":"simple"},
      {"armor":true,"burstDmg":10,"desc":"Fúria viva: armadura, +60% dano, velocidade e cura.","dmgMult":1.8,"heal":22,"id":"rage","kind":"aura","meter":0,"name":"Fúria do Guerreiro","row":2,"sfx":"ultimate","slot":"charge","speedMult":1.18,"time":520},
      {"burn":140,"desc":"Onda de basalto: dano maior, queima e explode no fim.","dmg":26.4,"fx":{"explode":2},"ground":true,"heavy":true,"height":"low","id":"quake","kind":"shot","launch":-10,"meter":1,"multiHit":2,"name":"Composer Quake","pierce":true,"row":3,"sfx":"explosion","slot":"charge","speed":8},
      {"desc":"Machado colossal: 6 golpes, queimadura longa, explosões e stun no fim.","dmg":66,"finisherPillars":3,"fx":{"burn":300,"explode":4,"stun":20},"hits":8,"id":"apoc","kind":"rush","name":"Fatal Error: Apocalipse PHP","row":4,"sfx":"ultimate","slot":"ultimate","teleport":true},
    ],
    "signature": {"ability":{"burn":120,"explode":3,"stun":8},"desc":"Todo acerto queima forte, explode e enche a barra de tontura. Com pouca vida, +25% de dano.","lowHpRage":1.25,"stunMult":1.2,"trait":"MAGMA VIVO (queima + explosão + stun)"},
  },
  /* IALES OMEGA */
  "iales": {
    "autoAim": true,
    "element": "ia",
    "spamProfile": "heavy",
    "theme": "IAs, código, roubo e acumulação de poderes (auto aim)",
    "powers": [
      {"cd":18,"count":3,"desc":"Três orbes que sempre acertam: roubam vida e deixam vulnerável.","dmg":16.5,"fx":{"drain":0.12,"vuln":140},"id":"prompt","kind":"shot","name":"Prompt Teleguiado","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":10,"spread":0.35},
      {"big":true,"burn":320,"cd":42,"desc":"Dragão de fogo: queima, explode e eletriza os controles.","dmg":40.5,"fx":{"explode":4,"shock":100},"heavy":true,"id":"dragon","kind":"shot","multiHit":3,"name":"Dragão de Fogo Rust","pierce":true,"row":1,"seek":true,"sfx":"dragon","slot":"simple","speed":9},
      {"desc":"Rouba as 5 habilidades por 12 s: cega, bloqueia poderes e atrasa o medidor.","dmg":21,"fx":{"blind":160,"lock":110,"meterSlow":240},"id":"steal","kind":"steal","meter":0,"name":"Ctrl+C dos Poderes","row":2,"sfx":"steal","slot":"charge","time":720},
      {"at":"target","delay":6,"desc":"Neurônios prendem o alvo: choque + veneno + gelo + sangramento + tontura.","dmg":37.5,"fx":{"bleed":160,"chill":120,"poison":200,"shock":140},"id":"neural","kind":"pillar","meter":1,"name":"Rede Neural","row":3,"seek":true,"sfx":"thunder_cast","slot":"charge","stun":90},
      {"count":18,"desc":"Rajada de IAs acumuladas: vulnerável, lento e medidor queimado no finisher.","dmg":13.5,"finisher":50,"fx":{"meterBurn":10,"slow":140,"vuln":240},"id":"afo","kind":"barrage","name":"All For One: Merge Total","row":4,"seek":true,"sfx":"ultimate","slot":"ultimate"},
      {"blockable":true,"cd":124,"delay":18,"desc":"Copia temporariamente cinco poderes dentro do alcance. Aviso antes do impacto; bloqueio, esquiva ou sair do alcance impedem o roubo.","dmg":15,"id":"remotesteal","kind":"steal","name":"Copy-Paste Remoto","range":460,"row":5,"sfx":"steal","slot":"extra","time":420},
      {"cd":65,"desc":"Investida limitada: no acerto de perto, atordoa e copia cinco poderes. Pode ser bloqueada ou evitada; errar encerra a investida.","dmg":27,"id":"grabsteal","kind":"grabsteal","name":"Agarrão Ctrl+C","row":6,"sfx":"dash","slot":"extra","speed":22,"time":720},
      {"cd":31,"desc":"AUTO-AIM: vírus que congela, envenena, desacelera e sangra o alvo.","dmg":36,"fx":{"bleed":200,"chill":160,"freeze":160,"poison":260,"vuln":120},"id":"virus","kind":"shot","multiHit":3,"name":"Vírus de Corrupção","pierce":true,"row":8,"seek":true,"sfx":"magic","slot":"extra","speed":10},
      {"at":"target","cd":55,"desc":"AUTO-AIM: formatação do sistema — paralisia, vertigem, glitch, dreno de vida e medidor queimado.","dmg":58,"fx":{"drain":0.18,"glitch":220,"meterBurn":16,"paralyze":70,"vertigo":140},"id":"format","kind":"blast","launch":-14,"name":"Format C: /IA","radius":300,"row":9,"sfx":"ultimate","slot":"extra"},
      {"desc":"Precisa de 4+ poderes acumulados: dispara TODAS as ultimates do jogo de uma vez no alvo (~250 de dano), cura e drena energia. Mais forte a cada acúmulo.","dmg":250,"id":"afo2","kind":"afo2","name":"All For One: Ação Final","needAfo":4,"perAfo":12,"row":7,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"bleed":90,"blind":90,"drain":0.25,"shock":90,"vuln":150},"desc":"Auto aim + roubo de kit + drena vida; golpes aplicam cegueira, choque, veneno, gelo, sangramento, lentidão, travamento e queimadura.","trait":"TODOS OS STATUS"},
  },
  /* FELIPINHO HYDRO */
  "felipinho": {
    "element": "agua",
    "spamProfile": "chain",
    "theme": "Água, ondas e React",
    "powers": [
      {"cd":48,"desc":"Prende o adversário numa bolha de estado.","dmg":15,"homing":0.55,"id":"bubble","kind":"shot","name":"Bolha useState","row":0,"sfx":"water","slot":"simple","speed":7,"trap":48},
      {"cd":56,"desc":"Onda pelo chão que empurra e deixa lento.","dmg":22,"ground":true,"id":"wave","kind":"shot","name":"Onda Re-render","pierce":true,"push":10,"row":1,"sfx":"water","slot":"simple","slow":120,"speed":9},
      {"defMult":0.5,"desc":"Reflete projéteis, metade do dano e regeneração.","heal":22,"id":"vdom","kind":"aura","meter":0,"name":"Escudo Virtual DOM","reflect":true,"regen":0.04,"row":2,"sfx":"shield","slot":"charge","time":420},
      {"desc":"Chicote de água que puxa o rival para um combo.","dmg":23,"id":"hook","kind":"pull","meter":1,"name":"Hook de Água","range":420,"row":3,"sfx":"water","slot":"charge","stun":40},
      {"at":"wave","desc":"Um tsunami atravessa a arena inteira.","dmg":72,"id":"tsunami","kind":"blast","launch":-10,"name":"Tsunami React 19","push":16,"row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"drain":0.1,"slow":90},"desc":"Habilidades deixam o rival lento e roubam vida.","trait":"ÁGUA"},
  },
  /* ET 1155 */
  "stack": {
    "element": "lata",
    "theme": "Latas velhas, soquete 1155 e overclock seco",
    "powers": [
      {"cd":30,"desc":"Arremessa um processador quadrado de soquete antigo.","dmg":22.5,"fx":{"stun":8},"heavy":true,"id":"chip","kind":"shot","name":"Chip 1155","row":0,"sfx":"heavy","slot":"simple","speed":9},
      {"cd":24,"desc":"Três batidas de chave: abre o gabinete e o rival.","dmg":24,"id":"driver","kind":"dash","name":"Chave de Fenda","row":1,"sfx":"dash","slot":"simple","speed":15},
      {"desc":"Esquenta o clock. Aperte de novo para cortar; se durar até o fim, superaquece.","dmgMult":1.32,"id":"seco","kind":"aura","meter":0,"name":"Overclock Seco","overheat":true,"row":2,"sfx":"fire","slot":"charge","speedMult":1.35,"time":300},
      {"at":"target","desc":"Poça escorregadia no chão. Deixa lento e gruda.","dmg":0.3,"id":"paste","kind":"zone","meter":1,"name":"Pasta Térmica","row":3,"sfx":"water","slot":"charge","slow":45,"time":320},
      {"at":"target","car":{"dmg":16,"scale":1.3,"sheet":"et-car","speed":21},"desc":"O sedan velho do ET atravessa a tela e atropela o rival; logo depois ele monta um PC retrô e explode o gabinete em cima.","dmg":58.5,"id":"debloat","kind":"blast","name":"Debloat Total","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"burn":30,"stun":6},"desc":"Chip 1155, chave de fenda e pasta térmica. O clock sobe — e queima se passar do ponto.","trait":"OVERCLOCK SECO"},
  },
  /* KAGE COMMIT */
  "gitmaster": {
    "element": "sombra",
    "theme": "Sombras, branches e veneno — divide, puxa, some e reescreve a história",
    "powers": [
      {"castRow":3,"cd":29,"count":1,"desc":"Uma shuriken que se divide em três no ar (git branch). Cada corte envenena.","dmg":12.6,"id":"shuriken","kind":"shot","name":"Shuriken de Branch","poison":160,"row":0,"seek":true,"sfx":"whoosh","slot":"simple","speed":13,"split":{"at":13,"color":"#ff3b5c","dmg":1.1,"label":"git branch","n":3,"scale":0.85,"spread":0.3}},
      {"cd":32,"desc":"Avança deixando três commits de sombra pelo caminho. Eles explodem juntos (push!) e o avanço cega o rival.","dmg":13,"echoes":{"color":"#ff3b5c","delay":30,"dmg":4.5,"every":5,"labels":["commit","commit","push!"],"n":3,"row":4,"scale":1.3},"fx":{"blind":60},"id":"gdash","kind":"dash","name":"Commit em Série","row":1,"sfx":"dash","slot":"simple","speed":16},
      {"desc":"Tentáculos de sombra agarram o rival e puxam ele pra sua branch: veneno forte e lentidão.","dmg":21,"fx":{"slow":80},"id":"branch","kind":"pull","meter":0,"name":"git merge","poison":280,"range":330,"ring":"#ff3b5c","row":2,"sfx":"magic","slot":"charge","stun":30},
      {"desc":"Some na fumaça, fica intangível e reaparece atrás do rival. A nuvem que fica pra trás cega quem entrar nela.","fx":{"blind":100},"id":"stash","invuln":60,"kind":"aura","leaveZone":{"dmg":0.03,"fx":{"blind":30},"time":150,"w":170},"meter":1,"name":"git stash","ring":"#c0142e","row":3,"sfx":"dash","slot":"charge","speedMult":1.4,"teleportBehind":true,"time":260},
      {"crack":true,"desc":"Sete cortes reescrevendo a história do rival: cega e faz todo o veneno dele estourar de uma vez (squash).","dmg":62.1,"fx":{"blind":120,"detonate":{"color":"#9dff5a","label":"SQUASH","max":18,"per":0.07,"status":"poison"}},"hits":7,"id":"rebase","kind":"rush","name":"Rebase Interativo","radius":280,"ring":"#ff3b5c","row":4,"sfx":"ultimate","slot":"ultimate","teleport":true},
    ],
    "signature": {"ability":{"blind":60,"poison":120},"desc":"Shurikens envenenam, sombras cegam e ele some na fumaça atrás do rival.","trait":"SOMBRA + VENENO + CEGUEIRA"},
  },
  /* TRACY */
  "bughunter": {
    "element": "veneno",
    "theme": "Insetos, lupa e hotfix — reporta, multiplica e devolve os bugs",
    "powers": [
      {"cd":35,"desc":"Besouro dourado que atordoa. Quando acerta, vira dois besourinhos que voltam pra picar de novo.","dmg":13.5,"homing":0.2,"id":"report","kind":"shot","name":"Bug Report","row":0,"sfx":"magic","slot":"simple","speed":10,"split":{"color":"#ffd23a","dmg":0.15,"homing":0.75,"label":"+2 tickets","life":110,"n":2,"onHit":true,"rehit":18,"scale":0.7,"spread":1.3,"stun":4},"stun":30},
      {"burn":120,"castRow":1,"cd":43,"desc":"Raio concentrado da lupa: queima o rival e deixa o chão em brasa onde ele estava.","dmg":16.2,"id":"lens","kind":"beam","name":"Lupa Solar","range":380,"row":1,"sfx":"fire","slot":"simple","zoneAfter":{"burn":40,"dmg":0.04,"time":140,"w":140}},
      {"big":true,"desc":"Nuvem lenta de bugs venenosos que persegue o rival e pica várias vezes.","dmg":15,"homing":0.06,"id":"swarm","kind":"shot","meter":0,"multiHit":4,"name":"Enxame de Bugs","pierce":true,"poison":300,"row":2,"sfx":"magic","slot":"charge","speed":5.5},
      {"cleanse":true,"desc":"Cura, e todo veneno, lentidão e queimadura que estavam nela passam pro rival (bugs devolvidos).","heal":27,"id":"antidote","kind":"aura","meter":1,"name":"Antídoto Debug","ring":"#9dff5a","row":3,"sfx":"shield","slot":"charge","time":240,"transferDebuffs":true},
      {"at":"self","crack":true,"desc":"Explosão dourada em volta dela: o veneno do rival estoura de uma vez e ela se cura um pouco.","dmg":43,"fx":{"detonate":{"color":"#ffd23a","label":"HOTFIX","max":8,"per":0.03,"status":"poison"}},"heal":8,"id":"hotfix","kind":"blast","name":"Hotfix em Área","radius":260,"ring":"#ffd23a","row":4,"sfx":"explosion","slot":"ultimate"},
    ],
    "signature": {"ability":{"burn":60,"poison":160,"slow":60},"desc":"Bugs causam veneno forte, lentidão e queimadura solar. O besouro se multiplica e o Antídoto devolve os bugs pro rival.","trait":"ENXAME VENENOSO"},
  },
  /* MIRA PIXEL */
  "frontend": {
    "element": "neon",
    "theme": "Neon, CSS e animação — quica, enfileira e anima a tela do rival",
    "powers": [
      {"arc":true,"bounces":2,"cd":32,"desc":"Cubo neon que quica duas vezes pelo chão e eletriza onde estoura.","dmg":12.5,"fx":{"shock":80},"id":"box","kind":"shot","name":"Caixa de Layout","row":0,"sfx":"magic","slot":"simple","speed":8,"zone":{"dmg":0.05,"fx":{"shock":40},"slow":0,"time":90,"w":120}},
      {"cd":35,"desc":"Investida rosa neon que deixa três caixas no caminho; elas explodem em sequência (flex-wrap) e dão choque.","dmg":11,"echoes":{"color":"#ff4fd8","delay":30,"dmg":4,"every":4,"fx":{"shock":40},"labels":["flex","wrap","gap!"],"n":3,"row":1,"scale":1.3},"fx":{"explode":2,"shock":100},"id":"flex","kind":"dash","name":"Flexbox Dash","row":1,"sfx":"dash","slot":"simple","speed":15},
      {"desc":"Gradiente animado: mais velocidade e +30% de dano por alguns segundos.","dmgMult":1.3,"id":"gradient","kind":"aura","meter":0,"name":"Gradiente Animado","ring":"#ff4fd8","row":2,"sfx":"shield","slot":"charge","speedMult":1.45,"time":440},
      {"count":3,"desc":"Três diamantes param no ar (0%), giram e disparam teleguiados (100%): choque + cegueira leve.","dmg":11.3,"fx":{"blind":60,"shock":120},"homing":0.65,"hover":26,"id":"keyframe","kind":"shot","meter":1,"name":"@keyframes","row":3,"sfx":"magic","slot":"charge","speed":9,"spread":0.9},
      {"at":"self","crack":true,"crackTint":"#ff4fd8","desc":"Três ondas neon crescendo pela arena (0%, 50%, 100%): eletriza, cega e explode.","dmg":45,"fx":{"blind":140,"explode":2,"shock":220},"id":"ultra","kind":"blast","name":"CSS Ultra Instinct","radius":320,"ring":"#7df9ff","row":4,"sfx":"ultimate","slot":"ultimate","waves":[{"delay":0,"frac":0.3,"label":"0%","radius":150},{"delay":12,"frac":0.3,"label":"50%","radius":250},{"delay":24,"frac":0.4,"label":"100%","radius":360}]},
    ],
    "signature": {"ability":{"explode":2,"shock":110},"desc":"Neon eletriza os controles do rival (teclas se mexem sozinhas) e causa explosões de luz.","trait":"NEON ELÉTRICO"},
  },
  /* TITAN 500 */
  "backend": {
    "element": "terra",
    "theme": "Pedra, servidores e cache — trava, devolve e derruba",
    "powers": [
      {"arc":true,"cd":56,"desc":"Bloco de erro pesado lançado em arco. Onde cai, o chão racha e deixa o rival lento (servidor caído).","dmg":12,"heavy":true,"id":"e500","kind":"shot","name":"Erro 500","row":0,"sfx":"explosion","slot":"simple","speed":7,"zone":{"dmg":0.06,"slow":40,"time":150,"w":130}},
      {"cd":60,"crackTint":"#c8a070","desc":"Soco de rocha que trava o rival no lugar (SELECT ... FOR UPDATE) e depois lança longe.","dmg":6.5,"id":"query","kind":"quake","kx":18,"launch":-10,"lock":12,"name":"Query Pesada","range":170,"row":1,"sfx":"heavy","slot":"simple"},
      {"desc":"Ergue uma muralha de pedra que bloqueia projéteis e lança quem estiver colado.","dmg":10,"id":"firewall","kind":"wall","meter":0,"name":"Firewall de Pedra","ring":"#c8a070","row":2,"sfx":"explosion","slot":"charge","time":360},
      {"armor":true,"defMult":0.5,"desc":"Super armadura e metade do dano. Golpes corpo a corpo batem no cache e voltam pro rival.","id":"cache","kind":"aura","meter":1,"name":"Armadura de Cache","ring":"#ffd27d","row":3,"sfx":"shield","slot":"charge","thorns":0.1,"thornsLabel":"CACHE HIT!","time":420},
      {"count":6,"crack":true,"craters":{"burn":40,"crack":true,"dmg":0.04,"every":2,"time":160,"w":120},"desc":"Meteoros caem sobre o rival e deixam crateras em brasa no chão.","dmg":36,"id":"meteor","kind":"rain","name":"Chuva de Meteoros","row":4,"sfx":"explosion","slot":"ultimate"},
    ],
    "signature": {"ability":{"explode":2,"vuln":120},"desc":"Muralha e armadura pesada; golpes de rocha dejan o rival vulnerável e lançam longe.","trait":"SERVIDOR DE AÇO"},
  },
  /* CID PIPE */
  "devops": {
    "element": "metal",
    "theme": "Engrenagens, containers e pipelines — vai e volta, barreira e deploy",
    "powers": [
      {"boomerang":true,"cd":37,"desc":"Serra dourada que vai e volta (pipeline), acerta duas vezes e deixa vulnerável.","dmg":14.3,"fx":{"vuln":80},"homing":0.15,"id":"gear","kind":"shot","multiHit":2,"name":"Engrenagem CI","row":0,"sfx":"axe","slot":"simple","speed":9},
      {"cd":35,"desc":"Investida na esteira com explosão e sangramento. Pouco depois ele volta pro ponto de partida (rollback!).","dmg":16,"fx":{"bleed":100,"explode":2},"id":"rollback","kind":"dash","name":"Rollback","rollback":44,"row":1,"sfx":"dash","slot":"simple","speed":15},
      {"at":"target","delay":24,"desc":"Container despenca no rival: stun, vulnerável e explosão. Ele fica no chão como barreira contra projéteis.","dmg":26,"fx":{"explode":2,"vuln":140},"id":"container","kind":"pillar","meter":0,"name":"Container Drop","row":2,"sfx":"heavy","slot":"charge","stun":34,"wallAfter":150},
      {"defMult":0.4,"desc":"Placas de metal: 40% do dano e reflete projéteis.","id":"k8s","kind":"aura","meter":1,"name":"Escudo de Cluster","reflect":true,"ring":"#ffd23a","row":3,"sfx":"shield","slot":"charge","time":380},
      {"count":9,"crack":true,"desc":"Pipeline completo: build, test e deploy de nove foguetes teleguiados + explosão final vulnerável.","dmg":7.8,"finisher":23,"fx":{"explode":3,"vuln":160},"homing":0.7,"id":"cdeploy","kind":"barrage","name":"Deploy Contínuo","row":4,"sfx":"explosion","slot":"ultimate","texts":[[1,"BUILD ✓","#7dff9a"],[14,"TEST ✓","#7dff9a"],[30,"DEPLOY!","#ffd23a"]]},
    ],
    "signature": {"ability":{"explode":3,"vuln":80},"desc":"Containers e foguetes explodem; acertos dejan o rival vulnerável por instantes.","trait":"PIPELINE + EXPLOSÃO"},
  },
  /* ADA ASSERT */
  "qa": {
    "element": "acido",
    "theme": "Ácido, testes e cobertura — marca, corrói e reprova",
    "powers": [
      {"arc":true,"cd":40,"desc":"Tubo de ácido em arco: veneno + vulnerável, e a poça fica no chão onde ele quebra.","dmg":11,"fx":{"vuln":120},"id":"tube","kind":"shot","name":"Tubo de Ensaio","poison":300,"row":0,"sfx":"water","slot":"simple","speed":8,"zone":{"dmg":0.06,"poison":40,"slow":30,"time":180,"w":140}},
      {"at":"target","cd":54,"delay":16,"desc":"X vermelho marca o rival por 5s. O próximo golpe da Ada nele reprova o teste: dano extra e atordoa.","dmg":13,"fx":{"mark":{"bonus":6,"color":"#ff3b3b","label":"ASSERT FALHOU!","stun":18,"tag":"✗ MARCADO","time":300},"slow":80,"vuln":160},"id":"fail","kind":"pillar","name":"Teste Falhou","row":1,"sfx":"block","slot":"simple","stun":30},
      {"at":"target","desc":"Poça corrosiva: dano contínuo + veneno + vulnerável + lento.","dmg":0.24,"fx":{"poison":120,"vuln":120},"id":"puddle","kind":"zone","meter":0,"name":"Poça de Ácido","ring":"#9dff5a","row":2,"sfx":"water","slot":"charge","slow":40,"time":360},
      {"cleanse":true,"defMult":0.45,"desc":"Escudo de testes: 45% do dano, cura e limpa os debuffs dela.","heal":10,"id":"coverage","kind":"aura","meter":1,"name":"Cobertura 100%","ring":"#9dff5a","row":3,"sfx":"shield","slot":"charge","time":460},
      {"count":9,"craters":{"dmg":0.06,"every":3,"poison":100,"time":150,"w":120},"desc":"Chuva ácida de regressão: veneno forte + vulnerável + lento, e cada gota grande deixa uma poça.","dmg":40,"fx":{"slow":100,"vuln":200},"id":"regress","kind":"rain","name":"Suíte de Regressão","poison":340,"row":4,"sfx":"explosion","slot":"ultimate"},
    ],
    "signature": {"ability":{"poison":140,"slow":50,"vuln":200},"desc":"Ácido deixa o rival VULNERÁVEL, envenenado e lento. Quanto mais testes, mais corrosão.","trait":"CORROSÃO TOTAL"},
  },
  /* KAIRO SPRINT */
  "scrum": {
    "element": "tempo",
    "theme": "Tempo, sprints e planning — atrasa o rival e acelera o time",
    "powers": [
      {"cd":24,"count":3,"desc":"Três post-its afiados. Quem leva fica com os poderes bloqueados por um instante.","dmg":12.7,"fx":{"cdLock":50,"cdLockColor":"#ffe14d","cdLockLabel":"BLOQUEADO NO BOARD"},"id":"postit","kind":"shot","name":"Post-it","row":0,"seek":true,"sfx":"whoosh","slot":"simple","speed":10,"spread":0.3},
      {"cd":30,"desc":"O ponteiro do relógio passa duas vezes (tic... tac) e deixa lento.","dmg":25.4,"id":"timebox","kind":"beam","name":"Timebox","range":280,"repeat":{"every":18,"labels":["TIC","TAC"],"n":2},"row":1,"sfx":"whoosh","slot":"simple","slow":120},
      {"cdCut":0.5,"desc":"Velocidade extrema, energia, e as habilidades simples recarregam pela metade.","id":"sprint","kind":"aura","meter":0,"meterGain":30,"name":"Sprint","ring":"#7dd9ff","row":2,"sfx":"shield","slot":"charge","speedMult":1.5,"time":420},
      {"desc":"Relógio teleguiado que congela o rival no tempo (code freeze).","dmg":21.2,"fx":{"chill":120},"homing":0.4,"id":"freeze","kind":"shot","meter":1,"name":"Code Freeze","row":3,"seek":true,"sfx":"magic","slot":"charge","speed":8,"stun":75},
      {"at":"target","crack":true,"desc":"Puxa uma carta de planning (1, 2, 3, 5, 8 ou 13): quanto maior a carta, maior a explosão. Cura o Kairo.","dmg":76.1,"heal":12,"id":"poker","kind":"blast","name":"Planning Poker","poker":true,"radius":300,"ring":"#ffd23a","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"chill":100,"stun":6},"desc":"Tempo acelerado: mais velocidade e energia; habilidades gelam e atordoam. Post-its travam os poderes e o Planning Poker é na sorte da carta.","stunMult":1.15,"trait":"SPRINT + GELO"},
  },
  /* OMNI STACK */
  "fullstack": {
    "element": "arcano",
    "theme": "Camadas arcanas e monolito — front e back ao mesmo tempo",
    "powers": [
      {"burn":100,"cd":42,"count":2,"desc":"Front-end e back-end: um cristal vem baixo (defenda agachado) e o outro vem alto (defenda em pé).","dmg":12,"id":"twin","kind":"shot","lowHigh":true,"name":"Deploy Simultâneo","row":0,"sfx":"magic","slot":"simple","speed":9},
      {"cd":44,"desc":"Investida arcana que queima e explode. Se acertar, troca de lugar com o rival (merge conflict!).","dmg":12,"fx":{"burn":120,"explode":2},"id":"merge","kind":"dash","name":"Merge Dash","row":1,"sfx":"dash","slot":"simple","speed":15,"swap":true},
      {"desc":"Runas refletem projéteis e +35% dano.","dmgMult":1.35,"id":"trace","kind":"aura","meter":0,"name":"Stack Trace","reflect":true,"ring":"#b07dff","row":2,"sfx":"shield","slot":"charge","time":440},
      {"desc":"Muralha arcana que queima e deixa lento quem encostar. Quando o tempo acaba, ela explode.","dmg":12,"fx":{"burn":140,"slow":60},"id":"monolith","kind":"wall","meter":1,"name":"Monolito Perfeito","row":3,"sfx":"heavy","slot":"charge","time":240,"wallBlast":{"burn":100,"color":"#b07dff","dmg":16,"label":"DEPLOY DO MONOLITO!","w":230}},
      {"at":"self","crack":true,"desc":"A gravidade do monolito puxa o rival e tudo explode ao redor: queima + vulnerável + explosão.","dmg":38,"fx":{"burn":200,"explode":3,"vuln":160},"id":"fullstackult","kind":"blast","name":"Monolito Vivo","pullIn":220,"radius":340,"ring":"#b07dff","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"burn":70,"meterBurn":5},"chainBonus":2,"desc":"Camadas arcanas refletem projéteis; combos com 2 golpes a mais e queimadura.","trait":"MONOLITO + COMBO"},
  },
  /* YUMI LAMBDA */
  "kotlin": {
    "element": "kotlin",
    "theme": "Kotlin: velocidade, lambdas, corrotinas e null-safety",
    "powers": [
      {"castRow":1,"cd":16,"count":2,"desc":"Duas setas violeta e laranja muito rápidas.","dmg":14.5,"id":"kbolt","kind":"shot","name":"Seta Kotlin","row":0,"seek":true,"sfx":"whoosh","slot":"simple","speed":15,"spread":0.1,"w":24},
      {"cd":19,"desc":"Investida relâmpago em forma de { it -> }: o corte fica no ar e fecha de novo logo depois.","dmg":24.2,"echoes":{"color":"#ff9a3b","delay":20,"dmg":5,"every":5,"labels":["{ it","-> }"],"n":2,"row":1,"scale":1.3},"id":"lambda","kind":"dash","name":"Corte Lambda","row":1,"sfx":"dash","slot":"simple","speed":19},
      {"at":"target","delay":12,"desc":"Cristais de gelo brotam sob o rival. E por 5s o próximo golpe que a Yumi levar vira null (zero de dano).","dmg":33.8,"fx":{"chill":240},"id":"nullsafe","kind":"pillar","launch":-7,"meter":0,"name":"Cristal Null-Safe","row":2,"selfLabel":"NULL-SAFE","selfStatus":{"nullsafe":300},"sfx":"magic","slot":"charge","stun":34},
      {"count":7,"desc":"Sete rajadas ficam suspensas no ar e depois voltam todas teleguiadas (suspend... resume!).","dmg":10.5,"homing":0.55,"hover":24,"id":"coroutine","kind":"barrage","meter":1,"name":"Corrotinas","row":3,"sfx":"whoosh","slot":"charge","texts":[[1,"suspend","#c9a8ff"],[28,"resume!","#ff9a3b"]]},
      {"count":8,"craters":{"chill":120,"dmg":0.04,"every":2,"time":150,"w":110},"desc":"Triângulos Kotlin despencam, congelam a arena e deixam gelo no chão.","dmg":82.1,"fx":{"chill":300},"hits":8,"id":"kstorm","kind":"rain","name":"Chuva de Lambdas","radius":260,"row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"chill":110},"chainBonus":1,"desc":"A mais rápida do jogo; cristais congelam e dejan o rival lento. Cadeias maiores.","trait":"RAPIDEZ + GELO + CONGELAR"},
  },
  /* ROOT PHANTOM */
  "hacker": {
    "element": "hack",
    "spamProfile": "heavy",
    "theme": "Rootkit: furtividade, backdoor, ransomware e kernel panic",
    "powers": [
      {"cd":33,"cloak":70,"desc":"Avança quase invisível e deixa os controles do rival com glitch. Poucos quadros intangíveis.","dmg":13.1,"fx":{"glitch":40},"iFrames":8,"id":"ghost","kind":"dash","name":"Aproximação Fantasma","phase":true,"row":0,"sfx":"dash","slot":"simple","speed":16},
      {"at":"behind","cd":41,"delay":8,"desc":"Abre um portal atrás do rival e acerta pelas costas: cega e dá choque.","dmg":17.4,"fx":{"blind":60,"shock":80},"id":"backdoor","kind":"pillar","name":"Backdoor","ring":"#3dff8a","row":1,"sfx":"magic","slot":"simple","stun":22},
      {"desc":"Infecção que criptografa os poderes do rival por 2,5s, envenena e faz o medidor dele encher bem mais devagar.","dmg":11.6,"fx":{"cdLock":150,"cdLockColor":"#3dff8a","cdLockLabel":"PODERES CRIPTOGRAFADOS!","meterSlow":280,"poison":220},"homing":0.7,"id":"malware","kind":"shot","meter":0,"name":"Ransomware","row":2,"sfx":"magic","slot":"charge","speed":10},
      {"cloak":true,"desc":"sudo: vira root, fica quase invisível e ganha mais dano e velocidade enquanto a aura durar.","dmgMult":1.22,"id":"root","kind":"aura","meter":1,"name":"Escalada de Privilégio","ring":"#3dff8a","row":3,"sfx":"shield","slot":"charge","speedMult":1.12,"time":280},
      {"at":"target","crack":true,"crackTint":"#3dff8a","desc":"A tela do rival vira uma pane total: tela azul, glitch, choque e sem poderes.","dmg":49.3,"fx":{"blind":140,"glitch":90,"lock":120,"shock":90},"id":"panic","kernel":true,"kind":"blast","name":"Kernel Panic","ring":"#ff3b3b","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"meterBurn":5,"shock":40},"desc":"Some na aproximação, abre backdoor, infecta o medidor e derruba o kernel.","trait":"ROOTKIT"},
  },
  /* KAEL JVM */
  "java": {
    "element": "java",
    "theme": "Java, JVM, café e Garbage Collector — tanque que coleta e empilha",
    "powers": [
      {"burn":120,"cd":48,"desc":"Grão de café em chamas: queima forte e derrama café fervendo no chão.","dmg":11,"heavy":true,"id":"espresso","kind":"shot","name":"Grão Expresso","row":0,"sfx":"fire","slot":"simple","speed":9,"zone":{"burn":30,"dmg":0.04,"time":120,"w":110}},
      {"cd":56,"desc":"Vórtice que puxa o rival, deixa vulnerável e recolhe um buff dele, a aura primeiro (lixo coletado).","dmg":12,"fx":{"purge":1,"vuln":100},"id":"gc","kind":"pull","name":"Garbage Collector","range":320,"row":1,"sfx":"whoosh","slot":"simple","stun":36},
      {"armor":true,"defMult":0.78,"desc":"Super armadura, +15% dano, menos dano recebido e cura.","dmgMult":1.15,"heal":8,"id":"jvm","kind":"aura","meter":0,"name":"JVM Aquecida","ring":"#ff8a2a","row":2,"sfx":"shield","slot":"charge","time":440},
      {"at":"target","delay":18,"desc":"Dois frames despencam um em cima do outro no rival até a pilha estourar: explode e queima.","dmg":17,"fx":{"burn":120,"explode":3},"id":"soe","kind":"pillar","launch":-9,"meter":1,"name":"StackOverflowError","repeat":{"every":14,"frac":0.4,"fxLast":true,"grow":0.25,"labels":["frame","OVERFLOW!"],"n":2,"stun":4},"row":3,"sfx":"explosion","slot":"charge"},
      {"burn":160,"count":6,"crack":true,"desc":"Beans gigantes em chamas caem do céu: explosão + queimadura + vulnerável, e o chão racha.","dmg":32,"fx":{"explode":3,"vuln":160},"id":"beans","kind":"rain","name":"Meteoro de Beans","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"burn":110,"explode":2},"desc":"Armadura pesada, queima e explosão. Com pouca vida, o dano sobe (JIT compilando em fúria).","lowHpRage":1.35,"trait":"TANQUE + JIT + FÚRIA"},
  },
  /* CROMO VX */
  "merc": {
    "element": "cromo",
    "theme": "Implantes cibernéticos, esquiva e tempo desacelerado",
    "powers": [
      {"cd":38,"desc":"Atravessa o rival com intangibilidade e causa sangramento.","dmg":23.4,"fx":{"bleed":120},"iFrames":10,"id":"blink","kind":"dash","name":"Passo Fantasma","phase":true,"row":0,"sfx":"dash","slot":"simple","speed":17},
      {"cd":42,"count":3,"desc":"Três balas em curva que sangram.","dmg":13,"fx":{"bleed":90},"homing":0.65,"id":"smart","kind":"shot","name":"Bala Inteligente","row":1,"sfx":"whoosh","slot":"simple","speed":12,"spread":0.25},
      {"desc":"Tempo desacelera: +30% velocidade, +25% esquiva e i-frames.","grant":"overclock","id":"overclock","invuln":24,"kind":"aura","meter":0,"name":"Overclock Neural","row":2,"sfx":"shield","slot":"charge","speedMult":1.15,"time":400},
      {"desc":"Chicote monomolecular: sangramento longo + vulnerável.","dmg":32.5,"fx":{"bleed":360,"vuln":120},"id":"monowire","kind":"beam","meter":1,"name":"Monofio","pierce":true,"range":290,"row":3,"sfx":"whoosh","slot":"charge","stun":26},
      {"desc":"Oito cortes em tempo parado: sangra e eletriza.","dmg":62,"fx":{"bleed":300,"shock":100},"hits":12,"id":"psycho","kind":"rush","name":"Ciberpsicose","row":4,"sfx":"ultimate","slot":"ultimate","teleport":true},
    ],
    "signature": {"ability":{"bleed":140},"desc":"Passo fantasma atravessa o rival; desvios causam sangramento. Esquiva automática maior.","dodge":0.14,"trait":"ESQUIVA + SANGRAMENTO"},
  },
  /* BHM NOIR */
  "bhm": {
    "element": "sombra",
    "spamProfile": "chain",
    "theme": "Noob Saibot style: clone das sombras, portal e teleporte atrás do rival",
    "powers": [
      {"cd":36,"desc":"Esfera negra: eletriza e cega.","dmg":19.8,"fx":{"blind":90,"shock":120},"id":"plasma","kind":"shot","name":"Bola Sombria","row":0,"sfx":"thunder_cast","slot":"simple","speed":12},
      {"cd":44,"cloak":90,"desc":"Some na sombra ao avançar: intangível e cega.","dmg":25.5,"fx":{"blind":80},"iFrames":10,"id":"shadowdash","kind":"dash","name":"Passo das Sombras","phase":true,"row":1,"sfx":"dash","slot":"simple","speed":21},
      {"big":true,"desc":"Clone sombrio atravessa a arena: cega e eletriza várias vezes.","dmg":28.3,"fx":{"blind":200,"shock":80},"id":"clone","kind":"shot","meter":0,"multiHit":3,"name":"Clone das Sombras","pierce":true,"row":2,"sfx":"magic","slot":"charge","speed":8},
      {"burstDmg":20,"desc":"Afunda na sombra e sai atrás ou por cima do rival com golpe pesado.","dmg":15,"fx":{"bleed":120,"blind":140},"id":"portal","kind":"shadowport","meter":1,"name":"Portal Sombrio","row":3,"sfx":"magic","slot":"charge","time":160},
      {"count":10,"desc":"Raios negros caem: eletriza, cega e bloqueia poderes do rival.","dmg":58,"fx":{"blind":160,"lock":90,"shock":240},"id":"storm","kind":"rain","name":"Eclipse Sombrio","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"blind":90,"shock":80},"desc":"Afunda na sombra, reaparece atrás do rival e invoca clones sombrios que atacam junto. Cega e eletriza.","dodge":0.08,"trait":"CLONE DAS SOMBRAS (estilo Noob Saibot)"},
  },
  /* GEMINI TWINBYTE */
  "gemini": {
    "element": "gemini",
    "spamProfile": "chain",
    "theme": "prismas duplos, órbitas espelhadas e ressonância",
    "powers": [
      {"cd":24,"count":2,"desc":"Dois prismas se cruzam; o rival recebe Resonância e fica marcado para o próximo acerto.","dmg":33.8,"fx":{"resonance":150},"id":"twin-pulse","impactColor":"#68ebff","impactSheets":[],"kind":"shot","name":"Pulso de Dois Prismas","row":0,"seek":true,"sfx":"neon","slot":"simple","speed":10,"stun":16,"visualRow":0,"visualSheet":"gemini","w":26},
      {"cd":26,"desc":"Investida curta alternando os rastros ciano e violeta.","dmg":40.5,"id":"mirror-step","impactColor":"#bd82ff","impactSheets":[],"kind":"dash","name":"Passo Espelhado","row":1,"sfx":"dash","slot":"simple","speed":14,"stun":17,"visualRow":1,"visualSheet":"gemini"},
      {"at":"target","cd":40,"delay":14,"desc":"Uma coluna de duas cores atinge o ponto marcado e lança o rival.","dmg":57.5,"id":"split-prism","impactColor":"#78eaff","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Prisma Dividido","row":2,"sfx":"explosion","slot":"charge","stun":25,"visualRow":2,"visualSheet":"gemini"},
      {"at":"target","cd":47,"desc":"Uma malha de órbitas espelhadas ocupa a área por pouco tempo.","dmg":0.6,"id":"orbit-lattice","impactColor":"#ad83ff","impactSheets":[],"kind":"zone","meter":1,"name":"Órbita em Dueto","row":3,"sfx":"magic","slot":"charge","slow":20,"time":90,"visualRow":3,"visualSheet":"gemini","w":220},
      {"at":"target","cd":68,"desc":"Dois sóis prismáticos convergem numa explosão ampla.","dmg":114.8,"id":"twin-eclipse","impactColor":"#f6d8ff","impactSheets":[],"kind":"blast","launch":-9,"name":"Eclipse Geminado","radius":300,"row":4,"sfx":"ultimate","slot":"ultimate","stun":38,"visualRow":4,"visualSheet":"gemini"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"O próximo acerto consome a marca e causa 15% de dano adicional.","trait":"RESSONÂNCIA"},
  },
  /* META */
  "meta": {
    "element": "meta",
    "spamProfile": "chain",
    "theme": "Estrelas, laços e comunidade — reações, reposts e viralização",
    "powers": [
      {"cd":24,"count":2,"desc":"Estrelas ciano envolvem o rival. Cada reação que acerta enche as barras de carga da Meta.","dmg":33.8,"fx":{"meterGain":1,"slow":35},"id":"starlight-reaction","impactColor":"#70ddff","impactSheets":[],"kind":"shot","name":"Reação Estelar","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":10,"stun":16,"visualRow":0,"visualSheet":"meta","w":26},
      {"cd":26,"desc":"Meta desliza num laço pastel e amarra o rival por um instante.","dmg":40.5,"id":"ribbon-feed","impactColor":"#ff9de2","impactSheets":[],"kind":"dash","name":"Laço de Feed","row":1,"sfx":"dash","slot":"simple","speed":14,"stun":17,"trap":20,"visualRow":1,"visualSheet":"meta"},
      {"at":"target","cd":40,"delay":15,"desc":"A coluna de blocos brilhantes é repostada três vezes, seguindo o rival, até viralizar.","dmg":57.5,"fx":{"vuln":72},"id":"repost-prism","impactColor":"#8cecff","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Repost Prismático","repeat":{"every":16,"follow":true,"frac":0.28,"labels":["repost","repost","VIRAL!"],"n":3},"row":2,"sfx":"explosion","slot":"charge","stun":24,"visualRow":2,"visualSheet":"meta"},
      {"cd":53,"desc":"Uma bolha de estrelas protege Meta: 10% menos dano recebido por até 150 frames.","grant":"veil","id":"community-veil","impactColor":"#f49bdf","impactSheets":[],"kind":"aura","meter":1,"meterGain":2,"name":"Véu da Comunidade","ring":"#f49bdf","row":3,"sfx":"shield","slot":"charge","time":150,"visualRow":3,"visualSheet":"meta"},
      {"at":"target","cd":68,"desc":"Um pulso de estrelas e corações se espalha em três ondas a partir do rival.","dmg":114.8,"fx":{"vuln":56},"id":"community-pulse","impactColor":"#fff0a0","impactSheets":[],"kind":"blast","launch":-9,"name":"Pulso Coletivo","radius":300,"ring":"#fff0a0","row":4,"sfx":"ultimate","slot":"ultimate","stun":38,"visualRow":4,"visualSheet":"meta","waves":[{"delay":0,"frac":0.3,"radius":140},{"delay":10,"frac":0.3,"radius":230},{"delay":20,"frac":0.4,"radius":320}]},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Uma proteção breve reduz o dano recebido sem bloquear comandos.","trait":"VÉU DA COMUNIDADE"},
  },
  /* MIS, A BRASA MISTRAL */
  "mis": {
    "element": "mis",
    "spamProfile": "chain",
    "theme": "chamas douradas, runas de brasa e vertigem térmica",
    "powers": [
      {"burn":42,"cd":32,"desc":"Uma esfera de fogo dourado deixa uma queimadura breve.","dmg":23.4,"id":"mistral-ember","impactColor":"#ffb13b","impactSheets":[],"kind":"shot","name":"Brasa Mistral","row":0,"seek":true,"sfx":"fire","slot":"simple","speed":10,"stun":17,"visualRow":0,"visualSheet":"mis"},
      {"burn":36,"cd":36,"desc":"Investida curta com rastro de fogo e um golpe em brasa.","dmg":29.3,"id":"flame-step","impactColor":"#ff6c2c","impactSheets":[],"kind":"dash","name":"Passo da Labareda","row":1,"sfx":"fire","slot":"simple","speed":13,"stun":21,"visualRow":1,"visualSheet":"mis"},
      {"at":"target","burn":54,"cd":56,"delay":16,"desc":"Uma coluna de carvão incandescente sobe sob o rival.","dmg":39,"id":"cinder-pillar","impactColor":"#ff9736","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Pilar de Cinzas","row":2,"sfx":"explosion","slot":"charge","stun":27,"visualRow":2,"visualSheet":"mis"},
      {"at":"target","burn":30,"cd":63,"desc":"Runas de fogo ocupam o chão por pouco tempo e queimam quem ficar perto.","dmg":0.2,"id":"ember-orbit","impactColor":"#ffc45a","impactSheets":[],"kind":"zone","meter":1,"name":"Órbita de Brasas","row":3,"sfx":"magic","slot":"charge","slow":18,"time":78,"visualRow":3,"visualSheet":"mis","w":220},
      {"at":"target","cd":98,"desc":"Um vórtice de fogo inverte brevemente o viewport de jogo do alvo, causa cegueira e queimadura contínua.","dmg":60.5,"fx":{"blind":82,"burn":72,"vertigo":108},"id":"mistral-vertigo","impactColor":"#ff7040","impactSheets":[],"kind":"blast","launch":-8,"name":"Vórtice de Cabeça para Baixo","radius":210,"row":4,"sfx":"ultimate","slot":"ultimate","stun":36,"visualRow":4,"visualSheet":"mis"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"As chamas podem queimar por janelas curtas; a ultimate também causa cegueira e vertigem visual.","trait":"BRASA MISTRAL"},
  },
  /* DEV SENIOR, ENGENHEIRO DE NANOS */
  "dev-senior": {
    "element": "dev-senior",
    "theme": "punhos pesados, circuitos de nanomáquinas e overdrive",
    "powers": [
      {"cd":42,"desc":"Punho de energia comprimida que ELETRIZA os controles e atrasa o medidor do rival.","dmg":18,"fx":{"meterSlow":30,"shock":60},"id":"pipeline-fist","impactColor":"#f3a348","impactSheets":[],"kind":"shot","name":"Punho de Pipeline","row":0,"sfx":"metal","slot":"simple","speed":10,"stun":19,"visualRow":0,"visualSheet":"dev-senior"},
      {"cd":50,"desc":"Investida pesada que deixa o rival VULNERÁVEL após o impacto.","dmg":24,"fx":{"vuln":90},"id":"cache-flush","impactColor":"#ffad4d","impactSheets":[],"kind":"dash","name":"Cache Flush","row":1,"sfx":"heavy","slot":"simple","speed":13,"stun":25,"visualRow":1,"visualSheet":"dev-senior"},
      {"at":"target","cd":74,"delay":18,"desc":"Golpe de cima para baixo que estoura o chão e ELETRIZA quem estiver perto.","dmg":30,"fx":{"shock":70},"id":"pipeline-impact","impactColor":"#d9d5cb","impactSheets":[],"kind":"pillar","launch":-9,"meter":0,"name":"Impacto de Pipeline","row":2,"sfx":"explosion","slot":"charge","stun":32,"visualRow":2,"visualSheet":"dev-senior"},
      {"at":"target","cd":80,"desc":"Zona de nanomáquinas que CORRÓI com veneno, desacelera e dificulta a fuga.","dmg":0.1,"fx":{"poison":140},"id":"nano-pressure","impactColor":"#ff8b2c","impactSheets":[],"kind":"zone","meter":1,"name":"Pressão de Nanomáquinas","row":3,"sfx":"metal","slot":"charge","slow":28,"time":80,"visualRow":3,"visualSheet":"dev-senior","w":200},
      {"armor":true,"cd":120,"defMult":0.65,"desc":"Dev Senior fica sem camisa e ativa nanomáquinas: superarmadura, +45% de força, 35% menos dano recebido e explosão de ativação por 12 segundos.","dmgMult":1.45,"form":"nano","grant":"nanomachines","heal":42,"hitDmg":30,"id":"nano-overdrive","impactColor":"#ffbd59","impactSheets":[],"kind":"aura","name":"Nano Overdrive","regen":0.06,"row":4,"sfx":"ultimate","slot":"ultimate","speedMult":1.18,"time":760,"visualRow":4,"visualSheet":"dev-senior"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"A ultimate ativa por tempo limitado uma forma sem camisa com armadura e força aumentadas.","trait":"NANOMÁQUINAS"},
  },
  /* DOLYNHO */
  "dolynho": {
    "element": "fizz",
    "theme": "Seu amiguinho: guaraná, espuma e bastante stun",
    "powers": [
      {"cd":38,"desc":"Arremessa uma garrafa gaseificada que deixa o rival tonto e lento.","dmg":13,"fx":{"slow":70,"stun":10},"id":"bottleburst","kind":"shot","name":"Rajada de Garrafa","row":0,"sfx":"water","slot":"simple","speed":10,"stun":20},
      {"cd":46,"desc":"Investida de espuma com impacto pesado e controle de ritmo.","dmg":19.5,"fx":{"chill":110,"stun":12},"id":"fizzdash","kind":"dash","name":"Soco do Amiguinho","row":1,"sfx":"dash","slot":"simple","speed":16,"stun":26},
      {"at":"target","delay":12,"desc":"A pressão da garrafa explode sob o alvo e o mantém no lugar.","dmg":23.4,"fx":{"blind":65,"chill":180,"stun":16},"id":"capgeyser","kind":"pillar","launch":-7,"meter":0,"name":"Pilar da Tampinha","row":2,"sfx":"explosion","slot":"charge","slow":90,"stun":46},
      {"desc":"Uma onda baixa que pula pela arena e interrompe a passada.","dmg":16.9,"fx":{"slow":120,"stun":10},"ground":true,"heavy":true,"id":"foamwave","kind":"shot","meter":1,"name":"Onda Salta-Tampinha","pierce":true,"row":3,"sfx":"water","slot":"charge","slow":120,"speed":8,"stun":34},
      {"at":"target","desc":"A explosão final de gás atordoa, congela o ritmo e abre a guarda.","dmg":54,"fx":{"chill":150,"stun":24,"vuln":100},"heal":8,"id":"dolynhault","kind":"blast","launch":-10,"name":"Amizade Explosiva","row":4,"sfx":"ultimate","slot":"ultimate","stun":58},
    ],
    "signature": {"ability":{"slow":70,"stun":8},"desc":"Cada habilidade aumenta a tontura e reduz o ritmo do rival.","stunMult":1.08,"trait":"STUN / ESPUMA"},
  },
  /* URBANO TREMOR */
  "urbano": {
    "element": "tremor",
    "spamProfile": "chain",
    "theme": "Fruta do tremor: racha o ar, sacode o chão, trava forte e arremessa longe",
    "powers": [
      {"cd":41,"desc":"Racha o ar longe na frente do punho: TRAVA forte (tontura) e joga o rival longe.","dmg":27.4,"fx":{"stun":18},"id":"quakefist","kind":"quake","kx":28,"launch":-11,"lock":42,"name":"Soco Sísmico","range":230,"row":0,"sfx":"heavy","slot":"simple"},
      {"at":"wave","cd":33,"desc":"Onda sísmica longa pelo chão: mais dano e atordoa quem cruzou.","dmg":23,"id":"tremorwave","kind":"blast","launch":-9,"name":"Onda de Tremor","row":1,"sfx":"explosion","slot":"simple","stun":40},
      {"cd":43,"desc":"Puxa de longe, trava pesado e arremessa à queima-roupa.","dmg":30.2,"fx":{"stun":18},"id":"airgrab","kind":"quake","kx":30,"launch":-13,"lock":46,"meter":0,"name":"Agarrar o Céu","pullFirst":true,"range":380,"row":2,"sfx":"heavy","slot":"charge"},
      {"armor":true,"burstDmg":18,"desc":"Armadura de tremor: aguenta golpes, explode e atordoa quem encostar.","fx":{"stun":10},"id":"quakearmor","kind":"aura","meter":1,"name":"Bolha do Tremor","row":3,"sfx":"shield","slot":"charge","time":340},
      {"both":true,"desc":"Racha o ar dos dois lados: dano massivo, trava longa e lança todo mundo.","dmg":66.2,"fx":{"stun":22},"id":"quakeult","kind":"quake","kx":34,"launch":-16,"lock":60,"name":"Terremoto Total","range":900,"row":4,"screen":true,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"stun":16},"desc":"Golpes de perto racham o ar, enchem a barra de tontura e arremessam longe.","stunMult":1.25,"trait":"TREMOR / TRAVA FORTE"},
  },
  /* XEON */
  "xeon": {
    "element": "termico",
    "theme": "Gelo e fogo: lentidão, queimadura e choque térmico",
    "powers": [
      {"cd":32,"desc":"Cristal veloz que deixa o rival LENTO. Se ele estiver queimando, dá choque térmico.","dmg":18,"fx":{"chill":160,"thermal":9},"id":"icespear","impactColor":"#7fd4ff","impactSheet":"water","kind":"shot","name":"Lança de Gelo","row":0,"sfx":"magic","slot":"simple","speed":11},
      {"burn":180,"cd":35,"desc":"Investida em chamas que QUEIMA. Se o rival estiver gelado, dá choque térmico.","dmg":22,"fx":{"thermal":9},"id":"flamefist","impactColor":"#ff6a1c","impactSheet":"fire","kind":"dash","name":"Punho Flamejante","row":1,"sfx":"fire","slot":"simple","speed":15},
      {"at":"target","delay":12,"desc":"Cristais prendem o rival no gelo e, um segundo depois, estilhaçam e acertam de novo.","dmg":21,"fx":{"chill":220},"id":"glacier","impactColor":"#7fd4ff","impactSheet":"water","kind":"pillar","launch":0,"meter":0,"name":"Prisão Glacial","repeat":{"every":40,"frac":0.9,"labels":["","ESTILHAÇOU!"],"n":2},"row":2,"sfx":"magic","slot":"charge","stun":70},
      {"burn":120,"desc":"Uma muralha de fogo nasce na frente dele e avança pela arena, queimando quem estiver no caminho.","dmg":0.22,"id":"firewall","impactColor":"#ff6a1c","impactSheet":"fire","kind":"zone","meter":1,"name":"Muralha de Fogo","row":3,"sfx":"fire","slot":"charge","time":200,"zoneVx":3.2,"zoneW":150},
      {"at":"target","crack":true,"crackTint":"#7fd4ff","desc":"Congela e explode em vapor: gelo + fogo ao mesmo tempo.","dmg":54,"fx":{"burn":200,"chill":120,"explode":8,"thermal":7},"id":"thermal","impactColor":"#f5f1d0","impactSheets":["water","fire"],"kind":"blast","name":"Choque Térmico","ring":"#ff6a1c","row":4,"sfx":"ultimate","slot":"ultimate"},
    ],
    "signature": {"ability":{"burn":70,"chill":70},"desc":"Alterna lentidão e queimadura; com os dois ao mesmo tempo, o choque térmico dá dano extra.","trait":"GELO + FOGO"},
  },
  /* QWEN ASTRA */
  "qwen": {
    "autoAim": true,
    "element": "ia",
    "theme": "Deusa das IAs: tokens, contexto infinito, multimodal e mistura de especialistas",
    "powers": [
      {"cd":34,"count":3,"desc":"Três tokens que sempre trovano o alvo e roubam um pouco de vida.","dmg":8.8,"fx":{"drain":0.036},"id":"token","kind":"shot","name":"Token Teleguiado","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":11,"spread":0.3},
      {"cd":58,"desc":"Raio que atravessa a arena: VULNERÁVEL, lento no medidor e atordoa.","dmg":15.8,"fx":{"meterSlow":96,"vuln":240},"id":"context","kind":"beam","name":"Contexto de 1M","range":900,"row":1,"seek":true,"sfx":"thunder_cast","slot":"simple","stun":34},
      {"count":3,"desc":"Olho, som e imagem: CEGA, ELETRIZA e bloqueia poderes por instantes.","dmg":9.7,"fx":{"blind":112,"lock":36,"shock":100},"id":"multimodal","kind":"shot","meter":0,"name":"Multimodal","pierce":true,"row":2,"seek":true,"sfx":"magic","slot":"charge","speed":8,"spread":0.5},
      {"count":8,"desc":"Dez especialistas atacam em sequência, vulnerável no fim.","dmg":7,"finisher":21,"fx":{"vuln":160},"id":"moe","kind":"barrage","meter":1,"name":"Mistura de Especialistas","row":3,"seek":true,"sfx":"ultimate","slot":"charge"},
      {"at":"target","desc":"Golpe garantido massivo: trava poderes, cega e deixa vulnerável; vira QWEN ASTRA por 13s (+35% dano, +18% velocidade).","dmg":48,"fx":{"blind":84,"lock":180,"vuln":300},"heal":20,"id":"thinking","kind":"blast","name":"Modo Pensamento: Astra","row":4,"sfx":"ultimate","slot":"ultimate","time":640,"transform":"astra"},
    ],
    "signature": {"ability":{"drain":0.03,"lock":12,"meterSlow":30,"vuln":50},"desc":"Tudo persegue o alvo, rouba vida, deixa vulnerável e atrasa o medidor; a ultimate trava poderes e cega.","trait":"AUTO AIM + ROUBO + TRAVA + MEDIDOR"},
  },
  /* VIGILANTE */
  "thl": {
    "element": "tactical",
    "spamProfile": "chain",
    "theme": "Vigilância tática, leitura de campo e controle de ameaça",
    "powers": [
      {"cd":37,"desc":"Um disparo de reconhecimento expõe a ameaça e atrasa seu medidor.","dmg":14.2,"fx":{"blind":70,"meterSlow":150,"vuln":220},"id":"expose","kind":"shot","name":"Expose Tático","row":0,"seek":true,"sfx":"whoosh","slot":"simple","speed":10,"stun":24},
      {"cd":39,"desc":"Avanço curto e preciso que abre um corte difícil de fechar.","dmg":22.7,"fx":{"bleed":240,"slow":70,"vuln":100},"id":"bleedstep","kind":"dash","name":"Passo de Sangria","row":1,"sfx":"dash","slot":"simple","speed":17,"stun":24},
      {"at":"target","desc":"Marca o chão: quem permanece ali fica lento, vulnerável e sem ritmo.","dmg":0.1,"fx":{"chill":120,"meterSlow":180,"vuln":150},"id":"suppressionzone","kind":"zone","meter":0,"name":"Zona de Supressão","row":2,"sfx":"heavy","slot":"charge","slow":62,"time":300},
      {"at":"target","delay":14,"desc":"A caveira tática cai sobre o alvo e reúne todos os dados de abertura.","dmg":26.9,"fx":{"bleed":160,"blind":110,"meterSlow":180,"vuln":180},"id":"skullpillar","kind":"pillar","launch":-5,"meter":1,"name":"Insígnia Caveira","row":3,"sfx":"explosion","slot":"charge","slow":90,"stun":38},
      {"count":8,"desc":"Rajada de supressão que deixa o rival vulnerável e sem poderes por instantes.","dmg":9.9,"finisher":34,"fx":{"bleed":180,"lock":90,"vuln":180},"homing":0.6,"id":"lockdownbarrage","kind":"barrage","name":"Barrage Lockdown","row":4,"sfx":"ultimate","slot":"ultimate","stun":20},
    ],
    "signature": {"ability":{"bleed":70,"slow":55,"vuln":90},"desc":"Lê a ameaça, causa sangramento e acumula vulnerabilidade, lentidão e travas táticas.","trait":"EXPOSE / LOCKDOWN"},
  },
  /* LOBÃO */
  "lobao": {
    "element": "lobo",
    "theme": "Wrestling de lobo: agarrões de perto, cadeira de longe, modo selvagem",
    "powers": [
      {"cd":38,"desc":"Lança uma cadeira de plástico. De longe acerta, mas é fraca e previsível.","dmg":9,"fx":{"bleed":60},"heavy":true,"id":"chairthrow","kind":"shot","name":"Cadeira Voadora","row":0,"sfx":"heavy","slot":"simple","speed":12},
      {"cd":52,"desc":"Puxa o rival para perto rachando o ar e trava: golpe pesado de wrestling.","dmg":16,"fx":{"bleed":120,"stun":8},"id":"wildgrab","kind":"quake","kx":20,"launch":-9,"lock":30,"name":"Agarrão Selvagem","pullFirst":true,"range":130,"row":1,"sfx":"heavy","slot":"simple"},
      {"cd":78,"desc":"Golpe devastador de perto: trava tudo na frente e arremessa longe.","dmg":22,"fx":{"bleed":150,"stun":12},"id":"wolfsuplex","kind":"quake","kx":26,"launch":-13,"lock":42,"meter":0,"name":"Suplex do Lobo","range":170,"row":2,"sfx":"explosion","slot":"charge"},
      {"cd":90,"count":6,"desc":"Cadeiras caem do céu na arena inteira. Longa distância, mas cada uma tira pouco.","dmg":8,"id":"chairrain","kind":"rain","meter":1,"name":"Chuva de Cadeiras","row":3,"sfx":"explosion","slot":"charge"},
      {"armor":true,"burstDmg":12,"desc":"Explosão verde e branca de alcance local: golpe de 30 se o rival estiver perto; 12 s de dano x1,5, +80% velocidade, escudo/armadura temporário e 10% de esquiva.","dmgMult":1.6,"dodge":0.1,"heal":20,"hitDmg":34,"hitLaunch":-11,"hitRadius":300,"hitStun":46,"id":"wildmode","kind":"aura","name":"MODO SELVAGEM","regen":0.08,"row":4,"sfx":"ultimate","slot":"ultimate","speedMult":1.8,"time":720},
    ],
    "signature": {"ability":{"bleed":60},"desc":"Agarrões causam corte. O Modo Selvagem aumenta o dano em 50%, acelera e dá escudo/armadura e esquiva durante a ultimate.","trait":"SELVAGEM DE PERTO"},
  },
  /* WINX.EXE */
  "winx-exe": {
    "element": "winx",
    "theme": "sistema operacional: pop-ups, Alt+Tab, tela azul, desfragmentar e atualizacao forcada",
    "powers": [
      {"cd":46,"count":3,"desc":"3 janelas de ERRO perseguem o rival e tampam a tela dele (CEGO).","dmg":8,"fx":{"blind":45,"glitch":40},"homing":0.4,"id":"popup-erro","impactColor":"#45e6ff","impactSheets":[],"kind":"barrage","name":"Pop-up de Erro","row":0,"seek":true,"sfx":"neon","slot":"simple","visualRow":0,"visualSheet":"winx-exe"},
      {"burstDmg":18,"cd":54,"desc":"Some da janela e reaparece nas COSTAS do rival (aperte soco/chute pra emendar) ou cai por CIMA esmagando: TONTO.","fx":{"dizzy":30},"id":"alt-tab","impactColor":"#ff4fd8","impactSheets":[],"kind":"shadowport","name":"Alt+Tab","row":1,"sfx":"magic","slot":"simple","stun":22,"visualRow":1,"visualSheet":"winx-exe"},
      {"at":"target","big":true,"cd":76,"delay":20,"desc":"O sistema do rival trava: TELA AZUL que CONGELA por um instante.","dmg":20,"fx":{"freeze":45,"glitch":60},"id":"tela-azul","impactColor":"#2a6bff","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Tela Azul","row":2,"sfx":"explosion","slot":"charge","stun":30,"visualRow":2,"visualSheet":"winx-exe"},
      {"cd":92,"desc":"Reorganiza o disco: PUXA o rival pra perto e EMBARALHA os botões dele.","dmg":12,"fx":{"meterSlow":40,"shuffle":150},"id":"desfragmentar","impactColor":"#45e6ff","impactSheets":[],"kind":"pull","meter":1,"name":"Desfragmentar","range":360,"row":3,"sfx":"neon","slot":"charge","stun":30,"visualRow":3,"visualSheet":"winx-exe"},
      {"at":"target","cd":130,"desc":"ULT: \"Instalando atualização 1 de 87...\": botões EMBARALHADOS, SEM PODERES e o medidor do rival cai.","dmg":30,"fx":{"lock":90,"meterBurn":35,"shuffle":240},"id":"atualizacao-forcada","impactColor":"#45e6ff","impactSheets":[],"kind":"blast","launch":-9,"name":"Atualização Forçada","radius":260,"row":4,"sfx":"ultimate","slot":"ultimate","stun":40,"visualRow":4,"visualSheet":"winx-exe"},
    ],
    "signature": {"ability":{"glitch":55,"meterSlow":28},"basic":{"glitch":12},"desc":"Pop-ups que cegam, Alt+Tab pras costas, tela azul, desfragmentar que embaralha e atualização forçada.","trait":"SISTEMA OPERACIONAL"},
  },
  /* DANDARA QUERY */
  "dandara-query": {
    "element": "database",
    "spamProfile": "chain",
    "theme": "consultas rápidas, transações seguras e colunas de dados",
    "powers": [
      {"cd":42,"count":2,"desc":"Um pacote de consulta verde cruza a arena e reduz o ganho de medidor.","dmg":13,"fx":{"meterSlow":50},"id":"select-query","impactColor":"#66db9a","impactSheets":[],"kind":"shot","name":"SELECT Rápido","row":0,"seek":true,"sfx":"whoosh","slot":"simple","speed":10,"stun":16,"visualRow":0,"visualSheet":"dandara-query"},
      {"cd":50,"desc":"Duas faixas de dados se cruzam enquanto Dandara entra no alcance.","dmg":18.2,"fx":{"vuln":55},"id":"join-step","impactColor":"#9dd86d","impactSheets":[],"kind":"dash","name":"JOIN de Aço","row":1,"sfx":"dash","slot":"simple","speed":14,"stun":21,"visualRow":1,"visualSheet":"dandara-query"},
      {"at":"target","cd":74,"delay":14,"desc":"Linhas ordenadas de uma tabela irrompem sob o adversário.","dmg":23.4,"fx":{"meterSlow":50,"vuln":65},"id":"table-master","impactColor":"#63cf81","impactSheets":[],"kind":"pillar","launch":-6,"meter":0,"name":"Tabela Mestra","row":2,"sfx":"explosion","slot":"charge","stun":27,"visualRow":2,"visualSheet":"dandara-query"},
      {"at":"target","cd":88,"desc":"Um anel de grade verde protege a área e pune quem fica parado.","dmg":0.1,"fx":{"slow":65,"vuln":45},"id":"transaction","impactColor":"#a4d56c","impactSheets":[],"kind":"zone","meter":1,"name":"Transação Segura","row":3,"sfx":"metal","slot":"charge","slow":58,"time":156,"visualRow":3,"visualSheet":"dandara-query"},
      {"cd":120,"count":6,"desc":"Colunas e pacotes de dados se acumulam num backup explosivo.","dmg":10.4,"finisher":19,"fx":{"meterSlow":80,"vuln":95},"homing":0.4,"id":"full-backup","impactColor":"#d6c56d","impactSheets":[],"kind":"barrage","name":"Backup Total","row":4,"sfx":"ultimate","slot":"ultimate","stun":22,"visualRow":4,"visualSheet":"dandara-query"},
    ],
    "signature": {"ability":{"meterSlow":24,"vuln":28},"basic":{"meterSlow":16},"desc":"Acertos calculados reduzem o ganho de medidor e abrem vulnerabilidades breves.","trait":"QUERY PRECISA"},
  },
  /* NINA VECTOR */
  "nina-vector": {
    "element": "mecha",
    "spamProfile": "heavy",
    "theme": "piloto e guardião mecânico Kestrel-09",
    "powers": [
      {"cd":30,"count":2,"desc":"Um punho articulado avança em linha curta, com impacto teal e âmbar.","dmg":17,"id":"servo-jab","impactColor":"#53ddc9","impactSheets":[],"kind":"shot","name":"Servo Jab","row":0,"seek":true,"sfx":"metal","slot":"simple","speed":11,"stun":16,"visualRow":0,"visualSheet":"nina-vector"},
      {"cd":36,"desc":"Nina avança enquanto o Kestrel impulsiona a trilha dos propulsores.","dmg":24.4,"iFrames":6,"id":"railstep","impactColor":"#e99a43","impactSheets":[],"kind":"dash","name":"Railstep","phase":true,"row":1,"sfx":"dash","slot":"simple","speed":14,"stun":20,"visualRow":1,"visualSheet":"nina-vector"},
      {"at":"target","cd":56,"delay":16,"desc":"Uma estocada sincronizada do braço mecânico atinge a posição marcada.","dmg":32.1,"id":"kestrel-spear","impactColor":"#e3af52","impactSheets":[],"kind":"pillar","launch":-7,"meter":0,"name":"Kestrel Spear","row":2,"sfx":"explosion","slot":"charge","stun":26,"visualRow":2,"visualSheet":"nina-vector"},
      {"at":"target","cd":66,"desc":"O visor do Kestrel desenha uma grade curta que limita a mobilidade.","dmg":0.1,"fx":{"meterSlow":36},"id":"lock-on-grid","impactColor":"#52d9c1","impactSheets":[],"kind":"zone","meter":1,"name":"Lock-on Grid","row":3,"sfx":"metal","slot":"charge","slow":42,"time":126,"visualRow":3,"visualSheet":"nina-vector"},
      {"cd":92,"count":5,"desc":"Nina e Kestrel-09 sincronizam cinco disparos e um golpe final.","dmg":40,"finisher":28,"homing":0.32,"id":"full-synchrony","impactColor":"#e8a447","impactSheets":[],"kind":"barrage","name":"Full Synchrony","row":4,"sfx":"ultimate","slot":"ultimate","stun":21,"visualRow":4,"visualSheet":"nina-vector"},
    ],
    "signature": {"desc":"Piloto e guardião mecânico atacam juntos; efeitos de combate têm arte própria.","trait":"LINK KESTREL-09"},
  },
  /* DEV VETERANO */
  "dev-veterano": {
    "element": "veterano",
    "theme": "pistola anti-bug, punho de 1TB, correntes de aço, granada e turbina de socos",
    "powers": [
      {"castRow":10,"cd":36,"desc":"Rajada da pistola anti-bug: persegue o rival, faz SANGRAR e deixa lento.","dmg":19,"fx":{"bleed":150,"slow":35},"id":"antibug-shot","impactColor":"#6fd0ff","impactRow":8,"impactSheets":[],"kind":"shot","name":"Tiro Anti-Bug","row":0,"seek":true,"sfx":"fire","slot":"simple","speed":14,"stun":16,"visualRow":0,"visualSheet":"dev-veterano"},
      {"big":true,"castRow":11,"cd":52,"desc":"Dispara um punho de 1TB de energia: paralisa por 1 segundo e deixa o rival VULNERÁVEL.","dmg":28,"fx":{"paralyze":60,"vuln":70},"heavy":true,"id":"one-tb-punch","impactColor":"#ff4040","impactRow":9,"impactSheets":[],"kind":"shot","launch":-6,"name":"Punho de 1TB","row":1,"seek":true,"sfx":"heavy","slot":"simple","speed":11,"stun":32,"visualRow":1,"visualSheet":"dev-veterano"},
      {"castRow":13,"cd":48,"desc":"Correntes de aço agarram, PUXAM para perto e deixam o rival lento.","dmg":22,"fx":{"slow":40},"id":"steel-chains","impactColor":"#6fd0ff","impactRow":12,"impactRow2":16,"impactSheets":[],"kind":"pull","meter":0,"name":"Correntes de Aço","range":400,"row":2,"sfx":"dash","slot":"charge","stun":36,"visualRow":2,"visualSheet":"dev-veterano"},
      {"arc":true,"castRow":null,"cd":62,"desc":"Arremessa uma granada em arco: explode, QUEIMA e deixa uma nuvem de fumaça que deixa lento.","dmg":30,"fx":{"burn":120},"id":"antibug-grenade","impactColor":"#ffb03b","impactRow":5,"impactRow2":14,"impactSheets":[],"kind":"shot","launch":-6,"meter":1,"name":"Granada Anti-Bug","row":3,"sfx":"explosion","slot":"charge","speed":10,"stun":26,"visualRow":3,"visualSheet":"dev-veterano","zone":{"dmg":0.2,"row":6,"slow":40,"time":240,"w":200}},
      {"castRow":15,"cd":110,"desc":"Avança e descarrega uma turbina de socos de energia com onda de choque.","dmg":72,"fx":{"bleed":100,"lock":40},"hits":12,"id":"punch-turbine","impactColor":"#ff4040","impactRow":7,"impactSheets":[],"kind":"rush","name":"Turbina de Socos","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"dev-veterano"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Tiros anti-bug causam sangramento; o soco de 1TB paralisa por 1 segundo; correntes puxam o rival para perto.","trait":"VETERANO DE PRODUÇÃO"},
  },
  /* HANA */
  "hana": {
    "element": "flora",
    "theme": "pétalas cortantes, sementes teleguiadas, vinhas que puxam e floração que cura",
    "powers": [
      {"cd":44,"desc":"Disco giratório de pétalas que CORTA (sangramento) e desacelera o rival.","dmg":15,"fx":{"bleed":120,"slow":40},"id":"petal-saw","impactColor":"#ff7fb0","impactSheets":[],"kind":"shot","name":"Serra de Pétalas","pierce":false,"row":0,"sfx":"magic","slot":"simple","speed":9,"stun":22,"visualRow":0,"visualSheet":"hana"},
      {"cd":32,"count":3,"desc":"Trio de sementes brilhantes que ENVENENA o rival de média distância.","dmg":8,"fx":{"poison":100},"id":"seed-shot","impactColor":"#7fe08a","impactSheets":[],"kind":"shot","name":"Tiro de Sementes","row":1,"sfx":"magic","slot":"simple","speed":13,"spread":0.18,"stun":10,"visualRow":1,"visualSheet":"hana"},
      {"cd":50,"desc":"Vinha espinhosa agarra, puxa pra perto e deixa o rival VULNERÁVEL — setup de garras.","dmg":14,"fx":{"vuln":80},"id":"vine-pull","impactColor":"#3fae5a","impactSheets":[],"kind":"pull","meter":0,"name":"Puxão de Vinhas","range":380,"row":2,"sfx":"dash","slot":"charge","stun":34,"visualRow":2,"visualSheet":"hana"},
      {"at":"target","cd":84,"desc":"Nuvem de pétalas: o rival atravessa devagar enquanto Hana DRENA vida dentro do campo.","dmg":0.06,"fx":{"drain":0.08},"id":"bloom-field","impactColor":"#ff9ecb","impactSheets":[],"kind":"zone","meter":1,"name":"Campo de Floração","row":3,"sfx":"magic","slot":"charge","slow":38,"time":150,"visualRow":3,"visualSheet":"hana","w":240},
      {"cd":110,"defMult":0.8,"desc":"Árvore Sakura nasce no campo e floresce: cura Hana e a buffa com o poder do jardim.","dmgMult":1.2,"heal":65,"id":"sakura-tree","impactColor":"#ff5f9e","impactSheets":[],"kind":"aura","name":"Árvore Sakura","regen":0.05,"row":4,"sfx":"ultimate","slot":"ultimate","speedMult":1.2,"time":300,"visualRow":4,"visualSheet":"hana"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Projéteis leves de média distância e controle de espaço: pétalas que cortam, sementes em trio e vinhas que puxam o rival pra perto das garras.","trait":"JARDIM ARMADO"},
  },
  /* CYBER-PSICOPATA */
  "cyber-psicopata": {
    "element": "chrome",
    "theme": "canhão de plasma, mísseis teleguiados, chute foguete, pisão sísmico e ciberneurose em chamas",
    "powers": [
      {"big":true,"cd":46,"desc":"O braço vira canhão: bola de plasma pesada que QUEIMA.","dmg":15,"fx":{"burn":120},"id":"canhao-plasma","impactColor":"#ff6a1c","impactSheets":["cyber-psicopata-hit"],"kind":"shot","name":"Canhão de Plasma","row":0,"sfx":"fire","slot":"simple","speed":12,"visualRow":0,"visualSheet":"cyber-psicopata"},
      {"cd":54,"count":6,"desc":"6 mísseis teleguiados do pod do ombro: explodem, QUEIMAM e o EMP atrasa o medidor do rival.","dmg":7,"fx":{"burn":90,"meterSlow":40},"homing":0.45,"id":"antihacker-bombing","impactColor":"#ff8a2a","impactSheets":["cyber-psicopata-hit"],"kind":"barrage","name":"Bombardeio Anti-Hacker","row":1,"seek":true,"sfx":"explosion","slot":"simple","stun":16,"visualRow":1,"visualSheet":"cyber-psicopata"},
      {"cd":58,"desc":"Propulsor ligado: atravessa a arena num rastro azul e LANÇA o rival com onda de choque.","dmg":22,"fx":{"burn":80,"launch":-12},"id":"rocket-kick","impactColor":"#4aa8ff","impactSheets":["cyber-psicopata-hit"],"kind":"dash","meter":0,"name":"Chute Foguete","row":2,"sfx":"dash","slot":"charge","speed":17,"stun":34,"visualRow":2,"visualSheet":"cyber-psicopata"},
      {"at":"target","big":true,"cd":80,"delay":22,"desc":"Pisa tão forte que o chão estoura embaixo do rival: LANÇA, deixa LENTO e VULNERÁVEL.","dmg":24,"fx":{"slow":90,"vuln":90},"id":"pisao-sismico","impactColor":"#ffb02a","impactSheets":["cyber-psicopata-hit"],"kind":"pillar","launch":-10,"meter":1,"name":"Pisão Sísmico","row":3,"sfx":"explosion","slot":"charge","stun":30,"visualRow":3,"visualSheet":"cyber-psicopata"},
      {"auraDy":-26,"auraScale":2.45,"cd":120,"defMult":0.8,"desc":"Explode em chamas ao ativar (dano em volta) e passa 10s em fúria: esquiva de habilidades, +força, +velocidade e menos dano recebido.","dmgMult":1.35,"grant":"overclock","heal":20,"hitDmg":20,"hitRadius":260,"hitStun":40,"id":"cyberneurosis","impactColor":"#ff2035","impactSheets":["cyber-psicopata-hit"],"kind":"aura","name":"Ciberneurose","regen":0.03,"row":4,"sfx":"ultimate","slot":"ultimate","speedMult":1.3,"time":600,"visualRow":4,"visualSheet":"cyber-psicopata"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Pesado e resistente: plasma e mísseis de longe, chute foguete e pisão sísmico de perto; na Ciberneurose vira uma fornalha.","trait":"TANK DE PRESSÃO"},
  },
  /* GRIKA, A SONHADORA SOMBRIA */
  "grika": {
    "element": "sombra",
    "theme": "trevas violeta, garras oníricas e singularidade sombria",
    "powers": [
      {"cd":33,"desc":"Fragmento de pesadelo que DESACELERA o rival por um instante.","dmg":19.5,"fx":{"slow":50},"id":"nightmare-shard","impactColor":"#b252f0","impactSheets":[],"kind":"shot","name":"Estilhaço Onírico","row":0,"sfx":"magic","slot":"simple","speed":9,"stun":18,"visualRow":0,"visualSheet":"grika"},
      {"cd":36,"desc":"Cruza a arena num arco violeta e deixa o rival VULNERÁVEL.","dmg":24,"fx":{"vuln":80},"id":"eclipse-lunge","impactColor":"#8d42cf","impactSheets":[],"kind":"dash","name":"Investida do Eclipse","row":1,"sfx":"dash","slot":"simple","speed":13,"stun":22,"visualRow":1,"visualSheet":"grika"},
      {"at":"target","cd":54,"delay":14,"desc":"Garra de sombra golpeia o ponto marcado e CEGA brevemente.","dmg":31.5,"fx":{"blind":70},"id":"nightmare-claw","impactColor":"#cc90ff","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Garra do Pesadelo","row":2,"sfx":"explosion","slot":"charge","stun":28,"visualRow":2,"visualSheet":"grika"},
      {"at":"target","cd":60,"desc":"Correntes prendem o chão: dano contínuo, lentidão e medidor atrasado.","dmg":0.1,"fx":{"meterSlow":40},"id":"sleep-chains","impactColor":"#7f35bd","impactSheets":[],"kind":"zone","meter":1,"name":"Correntes do Sono","row":3,"sfx":"magic","slot":"charge","slow":30,"time":90,"visualRow":3,"visualSheet":"grika","w":210},
      {"at":"target","cd":95,"desc":"Buraco negro no ponto marcado: dano massivo, paralisia curta e vulnerabilidade.","dmg":45,"fx":{"paralyze":30,"vuln":60},"id":"nightmare-singularity","impactColor":"#c06bff","impactSheets":[],"kind":"blast","launch":-8,"name":"Singularidade do Pesadelo","radius":210,"row":4,"sfx":"ultimate","slot":"ultimate","stun":36,"visualRow":4,"visualSheet":"grika"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Ataques de sombra controlam o espaço: lentidão, cegueira e a singularidade paralisa por uma janela limitada.","trait":"PESADELO"},
  },
  /* GUARDA DIGITAL */
  "guarda-digital": {
    "element": "neon",
    "spamProfile": "heavy",
    "theme": "seguranca de rede: taser, algemas, firewall, drones e quarentena",
    "powers": [
      {"cd":44,"desc":"Descarga do taser em linha: ELETRIZA e PARALISA de leve.","dmg":14,"fx":{"paralyze":18,"shock":70},"id":"taser-rede","impactColor":"#2ad4ff","impactSheets":[],"kind":"beam","name":"Taser de Rede","range":300,"row":0,"sfx":"thunder_cast","slot":"simple","stun":20,"visualRow":0,"visualSheet":"guarda-digital"},
      {"cd":60,"desc":"Algemas de dados que PRENDEM o rival no lugar e deixam VULNERÁVEL.","dmg":12,"fx":{"vuln":90},"id":"algemas","impactColor":"#48dfff","impactSheets":[],"kind":"shot","name":"Algemas Criptografadas","row":1,"sfx":"metal","slot":"simple","speed":12,"stun":16,"trap":55,"visualRow":1,"visualSheet":"guarda-digital"},
      {"cd":90,"desc":"Ergue um firewall: BLOQUEIA projéteis e deixa LENTO quem encostar.","dmg":12,"id":"muralha-firewall","impactColor":"#2ad4ff","impactSheets":[],"kind":"wall","meter":0,"name":"Muralha de Firewall","row":2,"sfx":"shield","slot":"charge","slow":30,"time":330,"visualRow":2,"visualSheet":"guarda-digital"},
      {"cd":100,"count":4,"desc":"4 drones bombardeiam a posição do rival, com aviso: VULNERÁVEL + ELETRIZADO.","dmg":20,"fx":{"shock":40,"vuln":80},"id":"drones","impactColor":"#7fe0ff","impactSheets":[],"kind":"rain","meter":1,"name":"Drones de Vigilância","row":3,"sfx":"explosion","slot":"charge","visualRow":3,"visualSheet":"guarda-digital"},
      {"at":"target","cd":130,"desc":"ULT: isola o rival em QUARENTENA: dano contínuo, LENTO, SEM PODERES e medidor travado.","dmg":0.16,"fx":{"lock":100,"meterSlow":90},"id":"quarentena","impactColor":"#2ad4ff","impactSheets":[],"kind":"zone","name":"Quarentena","row":4,"sfx":"ultimate","slot":"ultimate","slow":60,"time":260,"visualRow":4,"visualSheet":"guarda-digital","w":300},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Controle de perímetro: taser, algemas que prendem, firewall, drones e quarentena.","trait":"SENTINELA"},
  },
  /* ENGENHEIRA DE PROMPT */
  "engenheira-prompt": {
    "element": "ia",
    "spamProfile": "chain",
    "theme": "tokens, janelas de contexto e alucinações executáveis",
    "powers": [
      {"cd":24,"count":2,"desc":"Token comprimido queexplode e atrasa o medidor do rival.","dmg":38.2,"fx":{"meterSlow":35},"id":"token-bomb","impactColor":"#b96bff","impactSheets":[],"kind":"shot","name":"Token Bomba","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":11,"stun":16,"visualRow":0,"visualSheet":"engenheira-prompt"},
      {"cd":27,"desc":"Avanço em janela de contexto que deixa o rival VULNERÁVEL.","dmg":47.7,"fx":{"vuln":70},"id":"context-window","impactColor":"#8fd0ff","impactSheets":[],"kind":"dash","name":"Janela de Contexto","row":1,"sfx":"dash","slot":"simple","speed":14,"stun":24,"visualRow":1,"visualSheet":"engenheira-prompt"},
      {"at":"target","cd":40,"delay":14,"desc":"O rival vê o que não existe: dano e CEGUEIRA no ponto marcado.","dmg":63.7,"fx":{"blind":80},"id":"hallucination","impactColor":"#ff7fd0","impactSheets":[],"kind":"pillar","launch":-7,"meter":0,"name":"Alucinação","row":2,"sfx":"explosion","slot":"charge","stun":28,"visualRow":2,"visualSheet":"engenheira-prompt"},
      {"at":"target","cd":45,"desc":"Zona de overflow: dano contínuo, lentidão e medidor travado.","dmg":0.2,"fx":{"meterSlow":45},"id":"context-overflow","impactColor":"#b96bff","impactSheets":[],"kind":"zone","meter":1,"name":"Estouro de Contexto","row":3,"sfx":"magic","slot":"charge","slow":32,"time":540,"visualRow":3,"visualSheet":"engenheira-prompt","w":240},
      {"at":"target","cd":71,"desc":"O prompt perfeito: dano massivo, paralisia curta e vulnerabilidade.","dmg":95.6,"fx":{"paralyze":25,"vuln":60},"id":"supreme-prompt","impactColor":"#ffb0ff","impactSheets":[],"kind":"blast","launch":-9,"name":"Prompt Supremo","radius":330,"row":4,"sfx":"ultimate","slot":"ultimate","stun":38,"visualRow":4,"visualSheet":"engenheira-prompt"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Cada acerto é um prompt: atrasa medidores, cega, desacelera e a ultimate paralisa.","trait":"INSTRUÇÕES EXECUTÁVEIS"},
  },
  /* BONECO DE TREINO */
  "boneco-treino": {
    "element": "madeira",
    "theme": "sparring de madeira — quase não reage",
    "powers": [
      {"cd":90,"desc":"Lascas de madeira voam.","dmg":4,"fx":{},"id":"rangido","impactColor":"#d8b98a","impactSheets":[],"kind":"shot","name":"Rangido","row":0,"sfx":"magic","slot":"simple","speed":6,"stun":8,"visualRow":0,"visualSheet":"engenheira-prompt"},
      {"cd":100,"desc":"O boneco se inclina pra frente.","dmg":5,"fx":{},"id":"balanco","impactColor":"#d8b98a","impactSheets":[],"kind":"dash","name":"Balanço","row":1,"sfx":"dash","slot":"simple","speed":6,"stun":10,"visualRow":1,"visualSheet":"engenheira-prompt"},
      {"at":"target","cd":120,"delay":30,"desc":"Cai pesado no ponto marcado.","dmg":6,"fx":{},"id":"tomba","impactColor":"#d8b98a","impactSheets":[],"kind":"pillar","meter":0,"name":"Tombo","row":2,"sfx":"explosion","slot":"charge","stun":10,"visualRow":2,"visualSheet":"engenheira-prompt"},
      {"at":"target","cd":130,"desc":"Serragem no ar.","dmg":0.02,"fx":{},"id":"poeira","impactColor":"#d8b98a","impactSheets":[],"kind":"zone","meter":1,"name":"Poeira de Serragem","row":3,"sfx":"magic","slot":"charge","slow":15,"time":80,"visualRow":3,"visualSheet":"engenheira-prompt","w":180},
      {"at":"self","cd":200,"desc":"O boneco desmorona em cima do rival.","dmg":8,"fx":{},"id":"desmorona","impactColor":"#d8b98a","impactSheets":[],"kind":"blast","name":"Desmorona","radius":160,"row":4,"sfx":"explosion","slot":"ultimate","stun":12,"visualRow":4,"visualSheet":"engenheira-prompt"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Feito de madeira: apanha, aguenta e quase não revida.","trait":"SPARRING"},
  },
  /* ODETTE */
  "odette": {
    "element": "estilo",
    "spamProfile": "chain",
    "theme": "bolsa de mão, escarpins e golpes de desfile",
    "powers": [
      {"cd":24,"desc":"A bolsa voa na cara do rival e atrasa o medidor dele.","dmg":42.5,"fx":{"meterSlow":35},"id":"flying-handbag","impactColor":"#e8b84a","impactSheets":[],"kind":"shot","name":"Bolsada Voadora","row":0,"seek":true,"sfx":"heavy","slot":"simple","speed":10,"stun":16,"visualRow":0,"visualSheet":"odette"},
      {"cd":27,"desc":"Avanço com escarpin: rasga e deixa o rival SANGRANDO.","dmg":48.9,"fx":{"bleed":110},"id":"heel-hop","impactColor":"#ff6a6a","impactSheets":[],"kind":"dash","name":"Salto Escarpin","row":1,"sfx":"dash","slot":"simple","speed":14,"stun":24,"visualRow":1,"visualSheet":"odette"},
      {"at":"target","cd":40,"delay":14,"desc":"Rajada de golpes precisos que enche a barra de tontura do rival.","dmg":65.3,"fx":{"stun":12},"id":"wallet-strikes","impactColor":"#e8b84a","impactSheets":[],"kind":"pillar","launch":-7,"meter":0,"name":"Carteira de Golpes","radius":290,"row":2,"sfx":"explosion","slot":"charge","stun":32,"visualRow":2,"visualSheet":"odette"},
      {"at":"target","cd":45,"desc":"A passarela domina a área: lentidão e vulnerabilidade.","dmg":0.1,"fx":{"vuln":60},"id":"runway-walk","impactColor":"#ffb84a","impactSheets":[],"kind":"zone","meter":1,"name":"Passe de Moda","row":3,"sfx":"magic","slot":"charge","slow":35,"time":110,"visualRow":3,"visualSheet":"odette","w":220},
      {"cd":71,"desc":"Desfile de socos de perto — cada passo é um golpe.","dmg":104.4,"fx":{"vuln":70},"hits":7,"id":"final-runway","impactColor":"#ffd84a","impactSheets":[],"kind":"rush","name":"Desfile Final","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"odette"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Bolsa que voa, escarpin que rasga e um desfile de golpes que deixa o rival vulnerável.","trait":"ELEGÂNCIA"},
  },
  /* JOHN THE VIBE CODER */
  "john-vibe": {
    "element": "vibe",
    "theme": "socos vibracionais, fuzil herdado e disciplina de aço",
    "powers": [
      {"cd":40,"desc":"Soco de energia vibracional AUTO-AIM que eletriza e deixa vulnerável.","dmg":12,"fx":{"shock":50,"vuln":40},"id":"vibe-punch","impactColor":"#f0c84a","impactSheets":[],"kind":"shot","name":"Soco Vibracional","row":0,"seek":true,"sfx":"heavy","slot":"simple","speed":11,"stun":16,"visualRow":0,"visualSheet":"john-vibe"},
      {"cd":46,"desc":"Investida com as duas pistolas: SANGRA e QUEIMA no contato.","dmg":17,"fx":{"bleed":100,"burn":60},"id":"rifle-charge","impactColor":"#ff8a3a","impactSheets":[],"kind":"dash","name":"Carga de Fuzil","row":1,"sfx":"dash","slot":"simple","speed":15,"stun":26,"visualRow":1,"visualSheet":"john-vibe"},
      {"at":"target","cd":68,"delay":12,"desc":"Punho de precisão: PARALISA e TRAVA os poderes do alvo.","dmg":21,"fx":{"lock":50,"paralyze":40},"id":"aim-fist","impactColor":"#f0c84a","impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Mão que Mira","row":2,"sfx":"explosion","slot":"charge","stun":32,"visualRow":2,"visualSheet":"john-vibe"},
      {"cd":88,"defMult":0.75,"desc":"A doutrina do Dev Veterano: +30% dano, +20% velocidade, −25% dano recebido e cura.","dmgMult":1.3,"heal":15,"id":"doctrine","impactColor":"#f0e0a0","impactSheets":[],"kind":"aura","meter":1,"name":"Doutrina do Mestre","row":3,"sfx":"shield","slot":"charge","speedMult":1.2,"time":360,"visualRow":3,"visualSheet":"john-vibe"},
      {"cd":122,"desc":"Sequência de 6 socos com as duas pistolas: sangra, queima e deixa vulnerável.","dmg":34,"fx":{"bleed":120,"burn":100,"vuln":80},"hits":6,"id":"rifle-inheritance","impactColor":"#ffaa3a","impactSheets":[],"kind":"rush","name":"Herança do Fuzil","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"john-vibe"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Socos vibracionais que eletrizam, sangram, queimam e paralisam. O treino é a única coisa que ninguém rouba.","trait":"HERDEIRO DO FUZIL"},
  },
  /* NIMBO */
  "nimbo": {
    "element": "ruido",
    "theme": "rachaduras de energia cinza, tempestade interna e a Colheita fraca",
    "powers": [
      {"cd":36,"desc":"Projétil de energia cinza AUTO-AIM que desacelera o rival.","dmg":14,"fx":{"slow":40},"id":"crack-shot","impactColor":"#a0a0c0","impactSheets":[],"kind":"shot","name":"Rachadura","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":12,"stun":18,"visualRow":0,"visualSheet":"nimbo"},
      {"cd":42,"desc":"A tempestade dentro dele explode: avanço que ELETRIZA e deixa VULNERÁVEL.","dmg":18,"fx":{"shock":60,"vuln":60},"id":"internal-storm","impactColor":"#c0c0e0","impactSheets":[],"kind":"dash","name":"Tempestade Interna","row":1,"sfx":"dash","slot":"simple","speed":15,"stun":26,"visualRow":1,"visualSheet":"nimbo"},
      {"cd":72,"desc":"Cópia fraca da Colheita: rouba 5 poderes por 8s mas CEGA e TRAVA o próprio uso.","dmg":14,"fx":{"blind":100,"lock":60},"id":"weak-harvest","impactColor":"#8080a0","impactSheets":[],"kind":"steal","meter":0,"name":"Colheita Fraca","row":2,"sfx":"steal","slot":"charge","time":540,"visualRow":2,"visualSheet":"nimbo"},
      {"cd":80,"defMult":0.75,"desc":"O poder ao contrário: DEVOLVE vida e buffa — a tempestade responde a controle.","dmgMult":1.3,"heal":35,"id":"give-back","impactColor":"#e0e0ff","impactSheets":[],"kind":"aura","meter":1,"name":"Devolver","regen":0.05,"row":3,"sfx":"shield","slot":"charge","speedMult":1.2,"time":360,"visualRow":3,"visualSheet":"nimbo"},
      {"at":"target","cd":116,"desc":"A tempestade é desviada para o alvo: dano massivo + paralisia curta + choque + lentidão.","dmg":38,"fx":{"paralyze":30,"shock":120,"slow":80},"id":"redirected-storm","impactColor":"#c0c0e0","impactSheets":[],"kind":"blast","launch":-10,"name":"Tempestade Desviada","radius":240,"row":4,"sfx":"ultimate","slot":"ultimate","stun":40,"visualRow":4,"visualSheet":"nimbo"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Cópia fraca da Colheita que rouba poderes ao custo do próprio corpo — mas aprendeu a devolver.","trait":"PORTADOR RACHADO"},
  },
  /* ÍCARO */
  "icaro": {
    "element": "energia",
    "spamProfile": "chain",
    "theme": "energia solar amarela, espirais e a raposa espiritual verde/azul",
    "powers": [
      {"cd":36,"desc":"Flecha de energia solar AUTO-AIM que queima o rival.","dmg":11.5,"fx":{"burn":120},"id":"solar-arrow","impactColor":"#ffd54a","impactSheets":[],"kind":"shot","name":"Flecha Solar","row":0,"seek":true,"sfx":"magic","slot":"simple","speed":11,"transName":"Flecha Espiritual","visualRow":0,"visualSheet":"icaro"},
      {"cd":58,"desc":"Espiral dupla que ATRAVESSA o alvo e desacelera.","dmg":15,"fx":{"slow":90},"id":"double-spiral","impactColor":"#ffb84a","impactSheets":[],"kind":"shot","multiHit":2,"name":"Espiral Dupla","pierce":true,"row":1,"sfx":"magic","slot":"simple","speed":8,"transName":"Espiral da Raposa","visualRow":1,"visualSheet":"icaro"},
      {"cd":80,"defMult":0.5,"desc":"Cúpula que REFLETE projéteis, reduz dano pela metade e regenera.","heal":12,"id":"energy-dome","impactColor":"#ffe14d","impactSheets":[],"kind":"aura","meter":0,"name":"Cúpula de Energia","reflect":true,"regen":0.04,"row":2,"sfx":"shield","slot":"charge","time":380,"transName":"Cúpula Ancestral","visualRow":2,"visualSheet":"icaro"},
      {"at":"target","burn":180,"cd":90,"delay":10,"desc":"Meteoro solar AUTO-AIM: dano em área, queimadura longa e stun.","dmg":23,"id":"solar-meteor","impactColor":"#ff9a2a","impactSheets":[],"kind":"pillar","launch":-8,"meter":1,"name":"Meteoro Solar","row":3,"seek":true,"sfx":"thunder_cast","slot":"charge","stun":50,"transName":"Cometa Ancestral","visualRow":3,"visualSheet":"icaro"},
      {"armor":true,"cd":120,"cleanse":true,"desc":"TELEPORTE atrás do rival + invulnerabilidade na ativação. Vira a RAPOSA ESPIRITUAL por 12s: +50% de dano, +25% de velocidade, armadura, cura, regeneração e habilidades com a arte transformada. Só ele pode fazer isso.","dmgMult":1.3,"heal":38,"hitDmg":42,"hitRadius":280,"id":"supreme-transformation","impactColor":"#7dff5e","impactSheets":[],"invuln":60,"kind":"aura","name":"Transformação Suprema","regen":0.03,"row":4,"sfx":"ultimate","slot":"ultimate","speedMult":1.25,"teleportBehind":true,"time":480,"transName":"Despertar da Raposa","transform":"trans","visualRow":4,"visualSheet":"icaro"},
    ],
    "signature": {"ability":{"burn":40},"basic":{},"desc":"Energia solar que queima e a transformação em raposa espiritual — dano e velocidade dobrados de perigo.","trait":"CORAÇÃO SOLAR"},
  },
  /* DANTE */
  "dante": {
    "element": "fogo",
    "spamProfile": "chain",
    "theme": "zoner de fogo persistente: poças, muralhas e rastros que queimam e travam",
    "powers": [
      {"arc":true,"cd":46,"desc":"Granada em arco que vira POÇA DE FOGO PERSISTENTE: quem pisar QUEIMA e fica LENTO.","dmg":13.4,"heavy":true,"id":"incendiary-bang","impactColor":"#FF7A1A","impactSheets":[],"kind":"shot","name":"Bang Incendiária","row":0,"sfx":"fire","slot":"simple","speed":7,"visualRow":0,"visualSheet":"dante","zone":{"burn":260,"dmg":0.15,"slow":110,"time":560,"w":180}},
      {"cd":40,"desc":"Projétil direto que EXPLODE no impacto e deixa CHAMAS no chão.","dmg":15.7,"fx":{"explode":3},"id":"fireball","impactColor":"#E8402A","impactSheets":[],"kind":"shot","name":"Bola de Fogo","row":1,"seek":false,"sfx":"fire","slot":"simple","speed":10,"visualRow":1,"visualSheet":"dante","zone":{"burn":220,"dmg":0.11,"slow":60,"time":420,"w":150}},
      {"burn":240,"cd":58,"desc":"Parede vertical de fogo PERSISTENTE: queima e desacelera quem atravessar.","dmg":16,"id":"flame-wall","impactColor":"#FFD24A","impactSheets":[],"kind":"wall","meter":0,"name":"Muralha de Chamas","row":2,"sfx":"fire","slot":"charge","slow":90,"time":500,"visualRow":2,"visualSheet":"dante"},
      {"burn":160,"cd":50,"desc":"Investida envolta em fogo — o RASTRO DE CHAMAS fica queimando no chão.","dmg":18,"fireTrail":380,"fx":{"burn":140,"slow":60},"id":"flame-dash","impactColor":"#FF7A1A","impactSheets":[],"kind":"dash","meter":1,"name":"Avanço Flamejante","row":3,"sfx":"dash","slot":"charge","speed":16,"stun":24,"visualRow":3,"visualSheet":"dante"},
      {"armor":true,"cd":120,"desc":"Deixa um CLONE DE FOGO na arena: se morrer com a Fênix ativa, REVIVE no clone com 40% de vida. Enquanto dura: +10% de força, -10% de recarga e +25% de vampirismo.","grant":"phoenix","heal":26,"id":"phoenix-rebirth","impactColor":"#FFF8E0","impactSheets":[],"kind":"aura","name":"Renascer das Cinzas","row":4,"sfx":"ultimate","slot":"ultimate","time":720,"visualRow":4,"visualSheet":"dante"},
    ],
    "signature": {"ability":{"burn":120,"slow":80},"basic":{"burn":40},"desc":"Zoner de fogo persistente: poças, muralhas e rastros que QUEIMAM e deixam LENTOS; dentro do próprio fogo ele regenera (Fagulha Viva).","trait":"FÊNIX DE NEXO CITY"},
  },
  /* PONTEIRO */
  "ponteiro": {
    "element": "tempo",
    "spamProfile": "heavy",
    "theme": "controle de tempo: lentidão, congelamento e sentinelas de engrenagem",
    "powers": [
      {"cd":90,"desc":"Projétil ciano que aplica 30% de LENTIDÃO por 2 segundos.","dmg":11,"fx":{"slow":120},"id":"pendulo","impactColor":"#00FFFF","impactSheets":[],"kind":"shot","name":"Pêndulo","row":0,"seek":false,"sfx":"magic","slot":"simple","speed":9,"visualRow":0,"visualSheet":"ponteiro"},
      {"cd":360,"desc":"Invoca sentinela de engrenagem com escudo circular que BLOQUEIA projéteis por 12s.","dmg":8,"id":"robo-corda","impactColor":"#D8A03D","impactSheets":[],"kind":"wall","name":"Robô de Corda","row":1,"sfx":"metal","slot":"simple","time":720,"visualRow":1,"visualSheet":"ponteiro"},
      {"cd":240,"desc":"Blink curto com rastro ciano — atravessa o rival intangível.","dmg":13,"iFrames":14,"id":"fenda-temporal","impactColor":"#00FFFF","impactSheets":[],"kind":"dash","meter":0,"name":"Fenda Temporal","phase":true,"row":2,"sfx":"dash","slot":"charge","speed":18,"visualRow":2,"visualSheet":"ponteiro"},
      {"at":"target","cd":300,"desc":"Armadilha no chão: CONGELA quem pisar por 1,5 segundos.","dmg":0.08,"fx":{"freeze":90},"id":"ampulheta","impactColor":"#E8E4D8","impactSheets":[],"kind":"zone","meter":1,"name":"Ampulheta","row":3,"sfx":"magic","slot":"charge","slow":60,"time":600,"visualRow":3,"visualSheet":"ponteiro","w":210},
      {"at":"target","cd":1350,"desc":"CONGELA o oponente por 2 segundos — só Ponteiro age. A hora é dele.","dmg":22,"fx":{"freeze":120,"meterSlow":150,"paralyze":120,"slow":150},"id":"parar-relogio","impactColor":"#00FFFF","impactSheets":[],"kind":"blast","name":"Parar o Relógio","radius":300,"row":4,"sfx":"ultimate","slot":"ultimate","stun":45,"visualRow":4,"visualSheet":"ponteiro"},
    ],
    "signature": {"ability":{"slow":90},"basic":{},"desc":"Oponentes perto dele sofrem 15% de lentidão SEMPRE; habilidades atrasam, congelam e travam o tempo.","trait":"CAMPO LENTO"},
  },
  /* LIA */
  "lia": {
    "element": "vento",
    "theme": "skate: projétil, avanço e área no chão",
    "powers": [
      {"cd":75,"desc":"Manda o shape reto. O vento do shape atrasa quem bloqueia.","dmg":13,"fx":{"slow":90},"id":"ollie","impactColor":"#f0c040","impactSheets":[],"kind":"shot","name":"Ollie","row":0,"sfx":"whoosh","slot":"simple","speed":9,"visualRow":0,"visualSheet":"lia-fx"},
      {"cd":90,"desc":"Avança por baixo — o asfalto risca quem encosta (sangramento).","dmg":9,"fx":{"bleed":120},"iFrames":6,"id":"manual","impactColor":"#2a4a9a","impactSheets":[],"kind":"dash","name":"Manual","row":1,"sfx":"dash","slot":"simple","speed":16,"visualRow":1,"visualSheet":"lia-fx"},
      {"at":"self","cd":200,"desc":"Risca o chão. Quem pisa sangra e fica lento.","dmg":0.4,"fx":{"bleed":100,"slow":80},"id":"grind","impactColor":"#ff7a2a","impactSheets":[],"kind":"zone","meter":0,"name":"Grind","row":2,"sfx":"metal","slot":"charge","time":240,"visualRow":2,"visualSheet":"lia-fx","w":180},
      {"cd":210,"desc":"O shape gira, busca o alvo e volta com mais peso.","dmg":16,"fx":{"slow":100},"id":"kickflip","impactColor":"#f0c040","impactSheets":[],"kind":"shot","meter":1,"name":"Kickflip","row":3,"seek":true,"sfx":"kick","slot":"charge","speed":8,"visualRow":3,"visualSheet":"lia-fx"},
      {"cd":1100,"desc":"Cruza a tela na linha do trem. Um hit só — e tontia no impacto.","dmg":34,"fx":{"dizzy":60},"iFrames":12,"id":"linha-do-trem","impactColor":"#ffd27d","impactSheets":[],"kind":"dash","name":"Linha do Trem","row":4,"sfx":"ultimate","slot":"ultimate","speed":22,"visualRow":4,"visualSheet":"lia-fx"},
    ],
  },
  /* NEXO */
  "nexo": {
    "element": "raio",
    "theme": "rádio: tiro que persegue, muralha e explosão de sinal",
    "powers": [
      {"cd":90,"desc":"Um pulso curto em linha reta — estática que chicoteia (choque).","dmg":9,"fx":{"shock":90},"id":"ping","impactColor":"#5cffc0","impactSheets":[],"kind":"shot","name":"Ping","row":0,"sfx":"magic","slot":"simple","speed":9,"visualRow":0,"visualSheet":"nexo-fx"},
      {"cd":100,"desc":"Pacote pesado teleguiado. Entrega lenta = alvo lento.","dmg":11,"fx":{"slow":110},"id":"pacote","impactColor":"#1f8a62","impactSheets":[],"kind":"shot","name":"Pacote","row":1,"seek":true,"sfx":"whoosh","slot":"simple","speed":7,"visualRow":1,"visualSheet":"nexo-fx"},
      {"cd":180,"desc":"Rajada larga de sinal quente. Queima quem atravessa.","dmg":13,"fx":{"burn":140},"id":"firewall","impactColor":"#7de0ff","impactSheets":[],"kind":"shot","meter":0,"name":"Firewall","row":2,"sfx":"shield","slot":"charge","speed":8,"visualRow":2,"visualSheet":"nexo-fx"},
      {"cd":200,"desc":"Fecha a distância — o aperto dá choque e trava o passo.","dmg":14,"fx":{"shock":120,"slow":80},"id":"handshake","impactColor":"#5cffc0","impactSheets":[],"kind":"dash","meter":1,"name":"Handshake","row":3,"sfx":"dash","slot":"charge","speed":14,"visualRow":3,"visualSheet":"nexo-fx"},
      {"at":"target","cd":1100,"desc":"O morro responde: estouro, vertigem e estática no ar.","dmg":30,"fx":{"shock":140,"vertigo":100},"id":"antena-cheia","impactColor":"#e8fff6","impactSheets":[],"kind":"blast","name":"Antena Cheia","radius":190,"row":4,"sfx":"ultimate","slot":"ultimate","stun":24,"visualRow":4,"visualSheet":"nexo-fx"},
    ],
  },
  /* MAXIMILIAN */
  "maximilian": {
    "element": "tempo",
    "theme": "relogio: lentidão, portal e parada total",
    "powers": [
      {"cd":50,"desc":"Ponteiro de luz. Aplica lentidão.","dmg":18,"fx":{"slow":90},"id":"relogio","impactColor":"#3ee0ff","impactSheets":[],"kind":"shot","name":"Relógio","row":0,"sfx":"magic","slot":"simple","speed":11,"visualRow":0,"visualSheet":"maximilian-fx"},
      {"cd":80,"desc":"Engrenagem que persegue e risca (sangramento).","dmg":12,"fx":{"bleed":110},"id":"engrenagem","impactColor":"#e0b050","impactSheets":[],"kind":"shot","name":"Engrenagem","row":1,"seek":true,"sfx":"metal","slot":"simple","speed":8,"visualRow":1,"visualSheet":"maximilian-fx"},
      {"cd":160,"desc":"Atravessa o rival intangível — a saída deixa vertigem.","dmg":18,"fx":{"vertigo":90},"iFrames":14,"id":"portal","impactColor":"#3ee0ff","impactSheets":[],"kind":"dash","meter":0,"name":"Portal","phase":true,"row":2,"sfx":"dash","slot":"charge","speed":20,"visualRow":2,"visualSheet":"maximilian-fx"},
      {"at":"target","cd":180,"desc":"O cubo quebra em cima do alvo: vidro que risca e atrasa.","dmg":20,"fx":{"bleed":140,"slow":100},"id":"estilhaco","impactColor":"#ffffff","impactSheets":[],"kind":"blast","meter":1,"name":"Estilhaço","radius":160,"row":3,"sfx":"magic","slot":"charge","stun":18,"visualRow":3,"visualSheet":"maximilian-fx"},
      {"cd":700,"desc":"O relógio anda PARA TRÁS: Maximilian volta 3 segundos no tempo — vida e posição restauradas.","dmg":0,"id":"rebobinar","impactColor":"#ffd27d","impactSheets":[],"kind":"rewind","name":"Rebobinar","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"maximilian-fx"},
    ],
  },
  /* KAUÊ */
  "kaue": {
    "element": "terra",
    "spamProfile": "chain",
    "theme": "boxe de rua: jabs em série, gancho que atordoa e o K.O. da quadra",
    "powers": [
      {"cd":60,"count":3,"desc":"Dois jabs direto do treinamento — o segundo risca o corte.","dmg":14,"fx":{"bleed":100},"id":"jab-duplo","impactColor":"#f0c040","impactSheets":[],"kind":"shot","name":"Jab Duplo","row":0,"sfx":"punch","slot":"simple","speed":10,"spread":0.09,"visualRow":0,"visualSheet":"kaue"},
      {"at":"target","cd":85,"desc":"O gancho que fecha o olho de todo rival da quadra (vertigem).","dmg":28,"fx":{"vertigo":90},"id":"gancho","impactColor":"#ff8a3b","impactSheets":[],"kind":"blast","name":"Gancho","radius":220,"row":1,"sfx":"heavy","slot":"simple","stun":26,"visualRow":1,"visualSheet":"kaue"},
      {"at":"self","cd":180,"desc":"A corda varre o chão: quem entra fica lento e sangrando.","dmg":0.22,"fx":{"bleed":80,"slow":90},"id":"corda-de-pular","impactColor":"#7dff9a","impactSheets":[],"kind":"zone","meter":0,"name":"Corda de Pular","row":2,"sfx":"whoosh","slot":"charge","time":300,"visualRow":2,"visualSheet":"kaue","w":240},
      {"cd":150,"desc":"Treino de sombra: atravessa o rival — o choque do ombro desliga o passo.","dmg":24,"fx":{"shock":110},"iFrames":10,"id":"sombra","impactColor":"#9adcff","impactSheets":[],"kind":"dash","meter":1,"name":"Sombra","row":3,"sfx":"dash","slot":"charge","speed":19,"visualRow":3,"visualSheet":"kaue"},
      {"at":"target","cd":1100,"desc":"A sequência completa da madrugada. Quem toma, vai ao chão da quadra.","dmg":78,"fx":{"bleed":200,"slow":140,"vertigo":120},"id":"ko-supremo","impactColor":"#ffd27d","impactSheets":[],"kind":"blast","name":"K.O. Supremo","radius":330,"row":4,"sfx":"ultimate","slot":"ultimate","stun":60,"visualRow":4,"visualSheet":"kaue"},
    ],
    "signature": {"ability":{"bleed":80},"basic":{},"desc":"Boxeador de pressão: tudo que acerta deixa status — sangramento, vertigem, lentidão e choque.","trait":"SANGUE NO OLHO"},
  },
  /* JESS */
  "jess": {
    "element": "terra",
    "theme": "qa: asserts, mocks, coverage e a ultimate que drena as cores",
    "powers": [
      {"cd":55,"desc":"Projétil assert (✓ verde). Aplica ASSERTION FAILED: +10% de dano recebido por 4s.","dmg":10,"fx":{"vuln":240},"id":"to-be","impactColor":"#52D273","impactSheets":[],"kind":"shot","name":"To Be","row":0,"sfx":"magic","slot":"simple","speed":10,"visualRow":0,"visualSheet":"jess"},
      {"cd":80,"desc":"Clone holograma cinza que repete o ÚLTIMO especial do oponente, com 75% do dano dele.","dmg":12,"id":"mock","impactColor":"#9AA3B2","impactSheets":[],"kind":"shot","name":"Mock","row":1,"seek":true,"sfx":"magic","slot":"simple","speed":9,"visualRow":1,"visualSheet":"jess"},
      {"cd":110,"desc":"Hot reload: cancela a recovery num dash curto. 1x por combo.","dmg":6,"iFrames":10,"id":"watch-mode","impactColor":"#9ADCFF","impactSheets":[],"kind":"dash","meter":0,"name":"Watch Mode","row":2,"sfx":"dash","slot":"charge","speed":18,"visualRow":2,"visualSheet":"jess"},
      {"at":"target","cd":160,"desc":"Flash de câmera: stun se o oponente estiver no ar ou em recovery.","dmg":14,"fx":{"freeze":48},"id":"snapshot","impactColor":"#FFFFFF","impactSheets":[],"kind":"blast","meter":1,"name":"Snapshot","radius":150,"row":3,"sfx":"heavy","slot":"charge","stun":20,"visualRow":3,"visualSheet":"jess"},
      {"cd":900,"desc":"Por 6s o oponente vê tudo em cinza e turvo (gás rosa), fica lento constante e com os botões de movimento e de poder invertidos; Jess converte 25% do dano em vida.","dmg":0,"id":"daltonic","impactColor":"#F0C24B","impactSheets":[],"kind":"daltonic","name":"Daltonic Mode","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"jess"},
    ],
    "signature": {"ability":{"vuln":240},"basic":{},"desc":"Zoner técnica: projéteis que marcam, dash que cancela e a ultimate que drena as cores do rival.","trait":"ASSERTION FAILED"},
  },
  /* DEV VIRADO */
  "dev-virado": {
    "element": "terra",
    "spamProfile": "chain",
    "theme": "dev virado: 4 dashes de alto risco (custo baixo, recovery longo se errar) + ult de deploy em sexta à noite",
    "powers": [
      {"cd":70,"desc":"Dash cortante com rastro vermelho: 16 de dano + sangramento (3s) + alvo VULNERÁVEL (+20% dano, 2s). Errou? recovery longo.","dmg":16,"fx":{"bleed":180,"vuln":120},"id":"commit-push","impactColor":"#ff2d55","impactSheets":[],"kind":"dash","name":"Commit Push","row":0,"sfx":"dash","slot":"simple","speed":20,"visualRow":0,"visualSheet":"dev-virado","whiffRecovery":20},
      {"cd":115,"desc":"Dois dashes encadeados automáticos: ~34 de dano massivo e a tela do oponente fica turva por 1,5s.","dmg":17,"fx":{"blind":90},"hits":2,"id":"rebase","impactColor":"#7dd3fc","impactSheets":[],"kind":"rush","name":"Rebase","row":1,"sfx":"dash","slot":"simple","teleport":true,"visualRow":1,"visualSheet":"dev-virado","whiffRecovery":20},
      {"cd":95,"desc":"Investida de ombro: 20 de dano + knockback forte + atordoamento de 0,5s.","dmg":20,"fx":{"shock":30},"id":"force-merge","impactColor":"#fbbf24","impactSheets":[],"kind":"dash","kx":12,"name":"Force Merge","row":2,"sfx":"heavy","slot":"simple","speed":22,"stun":30,"visualRow":2,"visualSheet":"dev-virado","whiffRecovery":20},
      {"cd":125,"desc":"Uppercut lançador: 18 de dano, joga o oponente pro ar; enquanto cai ele fica VULNERÁVEL (+20% dano).","dmg":18,"fx":{"vuln":240},"id":"hotfix","impactColor":"#f87171","impactSheets":[],"kind":"dash","launch":-9,"name":"Hotfix","row":3,"sfx":"heavy","slot":"simple","speed":14,"stun":24,"visualRow":3,"visualSheet":"dev-virado","whiffRecovery":20},
      {"cd":150,"desc":"Sequência de 5 dashes com afterimages (~100 de dano se tudo conectar, o oponente atravessa a tela) terminando em explosão. Aplica sangramento permanente (até o fim da luta).","dmg":20,"fx":{"bleed":36000,"explode":3},"hits":5,"id":"deploy-sexta","impactColor":"#ffe14d","impactSheets":[],"kind":"rush","name":"Deploy de Sexta à Noite","row":4,"sfx":"ultimate","slot":"ultimate","teleport":true,"visualRow":4,"visualSheet":"dev-virado"},
    ],
    "signature": {"ability":{},"basic":{},"chainBonus":1,"desc":"Rushdown puro: todo ataque forte é um dash de alto risco. Abaixo de 25% de vida, +15% de velocidade e dashes custam 5f a menos (pânico de deadline).","lowHpDash":true,"lowHpSpeed":1.15,"trait":"ÚLTIMA CANECA"},
  },
  /* MILENA */
  "milena": {
    "element": "terra",
    "theme": "milena: janelas de alerta e erro — projétil que slow, varredura de bastão, dash intangível e ult tela azul (kernel panic)",
    "powers": [
      {"cd":55,"desc":"Janela de alerta amarela (projétil). Aplica LENTO por ~1,7s + VULNERÁVEL (+20% dano, 2,5s) no impacto.","dmg":10,"fx":{"slow":100,"vuln":150},"id":"alerta","impactColor":"#FFE14D","impactSheets":[],"kind":"shot","name":"Alerta do Sistema","row":0,"sfx":"magic","slot":"simple","speed":9,"visualRow":0,"visualSheet":"milena"},
      {"at":"target","cd":100,"desc":"Giro do bastão verde no alvo: 16 de dano + stun + GELANDO (dano extra de fogo/choque, ~3s).","dmg":16,"fx":{"chill":180},"id":"varredura-verde","impactColor":"#7DFF5E","impactSheets":[],"kind":"blast","name":"Varredura Verde","radius":170,"row":1,"sfx":"heavy","slot":"simple","stun":30,"visualRow":1,"visualSheet":"milena"},
      {"cd":55,"desc":"Dash azul intangível (12f de invuln) atravessando o rival: 10 de dano + VULNERÁVEL por 1,5s.","dmg":10,"fx":{"vuln":90},"iFrames":12,"id":"fuga-do-erro","impactColor":"#5EB8FF","impactSheets":[],"kind":"dash","name":"Fuga do Erro","phase":true,"row":2,"sfx":"dash","slot":"simple","speed":18,"visualRow":2,"visualSheet":"milena"},
      {"cd":120,"count":5,"desc":"Cinco janelas de erro caem no rival: dano + TRAVAMENTO (~2,3s) + CEGO (~1,7s) + VENENO (~2,7s).","dmg":14,"fx":{"blind":100,"glitch":140,"poison":160},"id":"erros-em-cascata","impactColor":"#FF4B4B","impactSheets":[],"kind":"rain","meter":0,"name":"Erros em Cascata","row":3,"sfx":"hazard","slot":"charge","visualRow":3,"visualSheet":"milena"},
      {"at":"target","cd":150,"desc":"KERNEL PANIC no rival: 30 de dano + stun + tela azul (BSOD) + SANGRAMENTO (~5s) + CEGO (~1s).","dmg":30,"fx":{"bleed":300,"blind":60},"id":"tela-azul","impactColor":"#3B6CFF","impactSheets":[],"kernel":true,"kind":"blast","name":"Tela Azul de Kernel","radius":260,"row":4,"sfx":"ultimate","slot":"ultimate","stun":40,"visualRow":4,"visualSheet":"milena"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Zoner de suporte com debuffs em cascata: alerta (lento + vulnerável), bastão (stun + gelando), dash intangível (vulnerável), chuva de erros (travamento + cego + veneno) e a ult tela azul (BSOD + sangramento + cego).","trait":"ALERTA DO SISTEMA"},
  },
  /* KIRA */
  "kira": {
    "element": "metal",
    "theme": "kira: marteleira tank — marretada que racha o ar (quake), muralha azul tank, gancho que puxa o rival, chuva de explosões e ult de marteladas",
    "powers": [
      {"cd":95,"desc":"Martelada que racha o ar: 20 de dano, trava o rival (freeze ~0,6s), arremessa longe e deixa ELETRIZADO.","dmg":20,"fx":{"shock":50},"id":"marretada","impactColor":"#3B82F6","impactSheets":[],"kind":"quake","kx":20,"launch":-8,"lock":34,"name":"Marretada","range":170,"row":0,"sfx":"explosion","slot":"simple","visualRow":0,"visualSheet":"kira"},
      {"cd":140,"defMult":0.5,"desc":"Escudo azul de impacto: reduz 50% do dano por 5s e cura 15 HP na hora.","heal":15,"id":"muralha-azul","impactColor":"#5EB8FF","impactSheets":[],"kind":"aura","name":"Muralha Azul","row":1,"sfx":"magic","slot":"simple","time":300,"visualRow":1,"visualSheet":"kira"},
      {"cd":80,"desc":"Gancho que puxa o rival até perto de você: 10 de dano + stun + VULNERÁVEL + ELETRIZADO.","dmg":10,"fx":{"shock":40,"vuln":120},"id":"gancho-do-martelo","impactColor":"#93C5FD","impactSheets":[],"kind":"pull","name":"Gancho do Martelo","range":380,"row":2,"sfx":"dash","slot":"simple","stun":46,"visualRow":2,"visualSheet":"kira"},
      {"cd":120,"count":6,"desc":"Seis explosões de martelo caem no rival (~24 de dano): QUEIMANDO (~2,7s) + ELETRIZADO.","dmg":24,"fx":{"burn":160,"shock":80},"id":"erupcao","impactColor":"#F59E0B","impactSheets":[],"kind":"rain","meter":0,"name":"Erupção","row":3,"sfx":"explosion","slot":"charge","visualRow":3,"visualSheet":"kira"},
      {"cd":150,"desc":"Sequencia de 4 marteladas que empurra o rival pela tela terminando em explosao: ELETRIZADO + VULNERAVEL (+20% dano, 4s).","dmg":18,"fx":{"explode":3,"shock":160,"vuln":240},"hits":4,"id":"martelada-final","impactColor":"#FFD24D","impactSheets":[],"kind":"rush","name":"Martelada Final","row":4,"sfx":"ultimate","slot":"ultimate","teleport":true,"visualRow":4,"visualSheet":"kira","whiffRecovery":20},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Bruiser tank: marretada em área que trava e arremessa, muralha azul (-50% dano + cura), gancho que puxa o rival para perto e ult de marteladas em sequência. stun x1,2.","stunMult":1.2,"trait":"A MARTELEIRA"},
  },
  /* CRACKER */
  "cracker": {
    "element": "veneno",
    "theme": "cracker: hacker de controle — pacote venenoso (shot), roubo de kit (steal), blink (teleporte), quarentena (jaula/zona) e ult DDoS massivo (barrage)",
    "powers": [
      {"cd":50,"desc":"Projétil verde de dados: 9 de dano + VENENO (~2,3s) + LENTO.","dmg":9,"fx":{"poison":140,"slow":60},"id":"pacote-suspeito","impactColor":"#39FF6A","impactSheets":[],"kind":"shot","name":"Pacote Suspeito","row":0,"sfx":"magic","slot":"simple","speed":11,"visualRow":0,"visualSheet":"cracker"},
      {"blockable":true,"cd":95,"desc":"Invasão a curta distância: 8 de dano e ROUBA O KIT do rival por 7s (você usa os poderes dele) + TRAVAMENTO na tela.","dmg":8,"fx":{"glitch":120},"id":"roubo-de-dados","impactColor":"#FFD24D","impactSheets":[],"kind":"steal","name":"Roubo de Dados","range":150,"row":1,"sfx":"steal","slot":"simple","time":420,"visualRow":1,"visualSheet":"cracker"},
      {"burstDmg":14,"cd":70,"desc":"Teleporte hacker: some e reaparece atrás (ou em cima) do rival; cair em cima dá 14 de dano + TRAVAMENTO.","fx":{"glitch":60},"id":"blink","impactColor":"#4AE3FF","impactSheets":[],"kind":"shadowport","name":"Blink","row":2,"sfx":"magic","slot":"simple","visualRow":2,"visualSheet":"cracker"},
      {"cd":120,"desc":"Jaula de código no rival por ~5s: dano contínuo + LENTO + SEM PODERES enquanto estiver preso lá dentro.","dmg":0.12,"fx":{"glitch":90,"lock":24},"id":"firewall","impactColor":"#B9FF4A","impactSheets":[],"kind":"zone","meter":0,"name":"Quarentena","row":3,"sfx":"hazard","slot":"charge","slow":50,"time":320,"visualRow":3,"visualSheet":"cracker","zoneTall":1.35},
      {"cd":150,"count":12,"desc":"12 pacotes teleguiados caem no rival (~36 de dano): rival fica SEM PODERES (~2,5s) + TRAVAMENTO + CEGO.","dmg":3,"fx":{"blind":120,"glitch":200,"lock":150},"id":"ddos-massivo","impactColor":"#FF6AFF","impactSheets":[],"kind":"barrage","name":"DDoS Massivo","row":4,"seek":true,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"cracker"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Hacker de controle: pacote venenoso de longe, rouba o kit do rival de perto, blink pra trás do alvo, jaula de quarentena e ult DDoS massivo (lock + glitch + cego).","trait":"MALWARE"},
  },
  /* RAFAEL */
  "rafael": {
    "element": "electric",
    "theme": "rafael cyberpunk (James Norris): monofio beam que sangra, soco de chassi em área, dash de overclock, chuva de estilhaços e ult Quebra-ICE (quake de tela inteira)",
    "powers": [
      {"cd":90,"desc":"Fio mono que corta horizontalmente (270px): 16 de dano + stun + SANGRAMENTO (~2,3s).","dmg":16,"fx":{"bleed":140},"id":"corte-espectral","impactColor":"#C0392B","impactSheets":[],"kind":"beam","launch":-6,"name":"Monofio","range":270,"row":0,"sfx":"heavy","slot":"simple","stun":26,"visualRow":0,"visualSheet":"rafael"},
      {"at":"self","cd":110,"desc":"Espadona no chao: dano em area ao redor (14) + ELETRIZADO + LENTO.","dmg":14,"fx":{"shock":40,"slow":100},"id":"slam-no-chao","impactColor":"#FFD24D","impactSheets":[],"kind":"blast","name":"Soco de Chassi","radius":210,"row":1,"sfx":"explosion","slot":"simple","stun":30,"visualRow":1,"visualSheet":"rafael"},
      {"cd":90,"desc":"Dash overclockado: 16 de dano + stun + knockback forte + VULNERÁVEL (2,5s). Errou? recovery longo.","dmg":16,"fx":{"vuln":150},"id":"investida-brutal","impactColor":"#5EB8FF","impactSheets":[],"kind":"dash","kx":14,"name":"Dash de Overclock","row":2,"sfx":"dash","slot":"simple","speed":15,"stun":30,"visualRow":2,"visualSheet":"rafael","whiffRecovery":20},
      {"cd":130,"count":6,"desc":"Seis laminas caem no rival (~22 de dano): SANGRAMENTO (~2,7s) + LENTO.","dmg":22,"fx":{"bleed":160,"slow":80},"id":"chuva-de-laminas","impactColor":"#FFB03B","impactSheets":[],"kind":"rain","meter":0,"name":"Chuva de Estilhaços","row":3,"sfx":"hazard","slot":"charge","visualRow":3,"visualSheet":"rafael"},
      {"both":true,"cd":150,"crackTint":["#FF2E3A","#9DFFB0"],"desc":"ULT: slam que racha a TELA inteira (até 460px): 42 de dano inbloqueável + trava + arremessa + explosão + SANGRAMENTO (~4s) + VULNERÁVEL.","dmg":42,"fx":{"bleed":240,"explode":3,"vuln":200},"id":"impacto-devastador","impactColor":"#FF5A3C","impactSheets":[],"kind":"quake","kx":26,"launch":-12,"lock":40,"name":"Quebra-ICE","range":460,"row":4,"screen":true,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"rafael"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Fixer cyberpunk: monofio beam longo que sangra, soco de chassi em área, dash de overclock e ult Quebra-ICE que racha a tela (inbloqueável). Passivas: ESQUIVA 15% com efeito SANDEVISTAN (slowmo + rastro ciano) + OVERCLOCK abaixo de 35% de vida: +25% dano.","dodge":0.15,"lowHpRage":1.25,"sandevistan":true,"trait":"OVERCLOCK DO FIXER"},
  },
  /* LYRA */
  "lyra": {
    "element": "arcano",
    "theme": "javascript: arrow function, Promise.all, event loop, try/catch e o stack overflow",
    "powers": [
      {"cd":48,"desc":"Cometa \"=>\" de fogo arcano: rápido, QUEIMA.","dmg":11,"fx":{"burn":80},"id":"arrow-function","impactColor":"#FFC83D","impactSheets":["lyra-extra"],"kind":"shot","name":"Arrow Function","row":0,"sfx":"magic","slot":"simple","speed":13,"visualRow":0,"visualSheet":"lyra"},
      {"cd":62,"count":3,"desc":"3 setas roxas em paralelo que seguem o rival: cada uma deixa LENTO.","dmg":5,"fx":{"slow":50},"id":"promise-all","impactColor":"#A47BFF","impactSheets":["lyra-extra"],"kind":"shot","name":"Promise.all","row":1,"seek":true,"sfx":"magic","slot":"simple","speed":11,"spread":0.22,"visualRow":1,"visualSheet":"lyra"},
      {"cd":110,"desc":"Vórtice de ampulhetas no rival por ~5s: dano contínuo, LENTO e o medidor dele carrega devagar.","dmg":0.09,"fx":{"meterSlow":60},"id":"event-loop","impactColor":"#6E5BFF","impactSheets":["lyra-extra"],"kind":"zone","meter":0,"name":"Event Loop","row":2,"sfx":"hazard","slot":"charge","slow":60,"time":300,"visualRow":2,"visualSheet":"lyra"},
      {"cd":120,"defMult":0.7,"desc":"Escudo hexagonal { } por 4s: DEVOLVE projéteis, reduz o dano recebido e cura um pouco.","heal":10,"id":"try-catch","impactColor":"#FFB04A","impactSheets":["lyra-extra"],"kind":"aura","meter":1,"name":"try { } catch","reflect":true,"row":3,"sfx":"shield","slot":"charge","time":240,"visualRow":3,"visualSheet":"lyra"},
      {"cd":150,"desc":"EXCLUSIVA: círculo de runas prende o rival e 3 raios caem nele. A pilha estoura: todos os poderes dele entram em recarga e as barras de carga caem pela metade.","dmg":9,"hits":3,"id":"stack-overflow","impactColor":"#7DE0FF","impactSheets":["lyra-extra"],"kind":"stackoverflow","name":"Stack Overflow","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"lyra"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Zoner de controle: projéteis rápidos, setas teleguiadas, vórtice que prende, escudo que devolve e a ult que zera os poderes do rival.","trait":"CALL STACK"},
  },
  /* LARPER */
  "larper": {
    "element": "veneno",
    "theme": "veneno: bola tóxica, granada de gás, garras ácidas, poça corrosiva e a nuvem da morte",
    "powers": [
      {"cd":48,"desc":"Orbe de toxina: ENVENENA (~2,5s).","dmg":10,"fx":{"poison":150},"id":"bola-toxica","impactColor":"#9DFF2E","impactSheets":["larper-extra"],"kind":"shot","name":"Bola Tóxica","poison":150,"row":0,"sfx":"magic","slot":"simple","speed":11,"visualRow":0,"visualSheet":"larper"},
      {"arc":true,"cd":70,"desc":"Granada que estoura numa nuvem de gás no chão: ENVENENA e deixa LENTO quem fica dentro.","dmg":8,"id":"granada-gas","impactColor":"#7CE61E","impactSheets":["larper-extra"],"kind":"shot","name":"Granada de Gás","poison":120,"row":1,"sfx":"explosion","slot":"simple","speed":9,"visualRow":1,"visualSheet":"larper","zone":{"dmg":0.06,"key":"fx2:larper-extra","poison":120,"row":0,"slow":30,"time":180,"w":170}},
      {"cd":70,"desc":"Investida com garras de ácido: ENVENENA e deixa SANGRANDO.","dmg":18,"fx":{"bleed":90,"poison":160},"id":"garra-acida","impactColor":"#B6FF4A","impactSheets":["larper-extra"],"kind":"dash","meter":0,"name":"Garra Ácida","row":2,"sfx":"dash","slot":"charge","speed":16,"stun":26,"visualRow":2,"visualSheet":"larper"},
      {"cd":110,"desc":"Poça de ácido embaixo do rival por ~5s: dano contínuo, VENENO, LENTO e VULNERÁVEL.","dmg":0.1,"fx":{"vuln":60},"id":"poca-corrosiva","impactColor":"#8BF02A","impactSheets":["larper-extra"],"kind":"zone","meter":1,"name":"Poça Corrosiva","poison":150,"row":3,"sfx":"hazard","slot":"charge","slow":50,"time":300,"visualRow":3,"visualSheet":"larper"},
      {"at":"target","cd":150,"desc":"Caveira de gás explode no rival: VENENO forte, LENTO e CEGO — e a nuvem tóxica fica no chão por ~4s.","dmg":30,"fx":{"blind":100,"poison":320,"slow":140},"id":"nuvem-da-morte","impactColor":"#9DFF2E","impactSheets":["larper-extra"],"kind":"blast","launch":-8,"name":"Nuvem da Morte","row":4,"sfx":"ultimate","slot":"ultimate","stun":34,"visualRow":4,"visualSheet":"larper","zoneAfter":{"dmg":0.09,"key":"fx2:larper-extra","poison":160,"row":0,"slow":40,"time":260,"w":260}},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Tudo dela envenena: orbe de toxina de longe, granada e poça que fecham o espaço, garra ácida de perto e a nuvem da morte na ult.","trait":"CONTAMINAÇÃO"},
  },
  /* JESTER */
  "jester": {
    "element": "caos",
    "theme": "bobo da corte: torta, sino, pirulito hipnótico, code review ✗ e o grande final que embaralha os botões",
    "powers": [
      {"cd":52,"desc":"Torta voadora: o rival fica CEGO (tela embaçada) e LENTO.","dmg":9,"fx":{"blind":160,"slow":50},"id":"torta-na-cara","impactColor":"#FFD23A","impactSheets":["jester-extra"],"kind":"shot","name":"Torta na Cara","row":0,"sfx":"whoosh","slot":"simple","speed":10,"visualRow":0,"visualSheet":"jester"},
      {"at":"target","cd":74,"desc":"Sino toca na orelha do rival: VERTIGEM (a tela dele gira) e fica TONTO.","dmg":10,"fx":{"dizzy":40,"vertigo":200},"id":"sino-do-bobo","impactColor":"#FFC23A","impactSheets":["jester-extra"],"kind":"blast","launch":0,"name":"Sino do Bobo","row":1,"sfx":"magic","slot":"simple","stun":18,"visualRow":1,"visualSheet":"jester"},
      {"boomerang":true,"cd":80,"desc":"Bastão listrado que vai e VOLTA: quem leva fica ELETRIZADO (os controles mexem sozinhos).","dmg":8,"fx":{"shock":160},"id":"pirulito-hipnotico","impactColor":"#FF4F6A","impactSheets":["jester-extra"],"kind":"shot","meter":0,"name":"Pirulito Hipnótico","row":2,"sfx":"whoosh","slot":"charge","speed":11,"visualRow":2,"visualSheet":"jester"},
      {"cd":110,"count":5,"desc":"5 bolas ✗ teleguiadas: cada uma deixa o rival SEM PODERES e com o MEDIDOR LENTO.","dmg":3,"fx":{"lock":70,"meterSlow":150},"id":"code-review","impactColor":"#FF3B3B","impactSheets":["jester-extra"],"kind":"barrage","meter":1,"name":"Code Review ✗","row":3,"seek":true,"sfx":"hazard","slot":"charge","visualRow":3,"visualSheet":"jester"},
      {"cd":150,"desc":"EXCLUSIVA: marretada com explosão e chuva de confete. Os BOTÕES DE PODER do rival ficam EMBARALHADOS por 8s (1-5 viram outros poderes) + TRAVAMENTO.","dmg":26,"id":"grande-final","impactColor":"#FF4FD8","impactSheets":["jester-extra"],"kind":"jesterfinale","name":"Grande Final","row":4,"sfx":"ultimate","shuffle":480,"slot":"ultimate","visualRow":4,"visualSheet":"jester"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Cada golpe atrapalha de um jeito: cega, gira a tela, mexe nos controles, trava os poderes e, na ult, embaralha os botões do rival.","trait":"PALHAÇADA"},
  },
  /* DOMADOR */
  "domador": {
    "element": "agua",
    "theme": "postgres: chicote, query arremessada, estouro do elefante, índice B-tree e o pisão do elefante",
    "powers": [
      {"cd":44,"desc":"Estalo do chicote: rápido, deixa o rival VULNERÁVEL e TONTO por um instante.","dmg":10,"fx":{"dizzy":24,"vuln":90},"id":"chicotada","impactColor":"#FFC34D","impactSheets":["domador-extra"],"kind":"shot","name":"Chicotada","row":0,"sfx":"whoosh","slot":"simple","speed":15,"visualRow":0,"visualSheet":"domador"},
      {"big":true,"cd":66,"desc":"Arremessa um cilindro do banco: pesado, deixa LENTO e com o MEDIDOR LENTO (consulta travada).","dmg":13,"fx":{"meterSlow":80,"slow":90},"id":"query-arremessada","impactColor":"#4FB4FF","impactSheets":["domador-extra"],"kind":"shot","name":"Query Arremessada","row":1,"sfx":"heavy","slot":"simple","speed":10,"visualRow":1,"visualSheet":"domador"},
      {"cd":70,"desc":"O elefante azul dispara pela arena e ATROPELA o rival, jogando ele pra cima.","dmg":22,"fx":{"launch":-10},"id":"estouro-elefante","impactColor":"#5AC8FF","impactSheets":["domador-extra"],"kind":"dash","meter":0,"name":"Estouro do Elefante","row":2,"sfx":"dash","slot":"charge","speed":15,"stun":30,"visualRow":2,"visualSheet":"domador"},
      {"at":"target","cd":100,"delay":18,"desc":"Uma árvore B-tree brota embaixo do rival e PRENDE ele nas raízes (~1s) + LENTO.","dmg":14,"fx":{"slow":60},"id":"indice-btree","impactColor":"#7AD8FF","impactSheets":["domador-extra"],"kind":"pillar","launch":0,"meter":1,"name":"Índice B-Tree","row":3,"sfx":"magic","slot":"charge","stun":20,"trap":70,"visualRow":3,"visualSheet":"domador"},
      {"at":"target","cd":150,"desc":"O elefante invocado pisa no rival: dano pesado, LANÇA, VULNERÁVEL + LENTO, e a onda de choque fica no chão (~3s).","dmg":30,"fx":{"slow":120,"vuln":180},"id":"pisao-elefante","impactColor":"#4FB4FF","impactSheets":["domador-extra"],"kind":"blast","launch":-12,"name":"Pisão do Elefante","row":4,"sfx":"ultimate","slot":"ultimate","stun":36,"visualRow":4,"visualSheet":"domador","zoneAfter":{"dmg":0.06,"key":"fx2:domador-extra","row":0,"slow":50,"time":200,"w":280}},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Peso-pesado de controle: chicote rápido, query que trava o medidor, elefante que atropela, B-tree que prende e o pisão do elefante na ult.","trait":"PICADEIRO"},
  },
  /* MIKO */
  "miko": {
    "element": "arcano",
    "theme": "santuario: ofuda que sela, hamaya, barreira kekkai, portal torii e a kitsune que purifica",
    "powers": [
      {"cd":54,"desc":"Pergaminho sagrado que SELA o rival: fica PARALISADO por um instante.","dmg":9,"fx":{"paralyze":36},"id":"ofuda-selante","impactColor":"#FFE89A","impactSheets":["miko-extra"],"kind":"shot","name":"Ofuda Selante","row":0,"sfx":"magic","slot":"simple","speed":11,"visualRow":0,"visualSheet":"miko"},
      {"cd":60,"desc":"Flecha sagrada muito rápida que ATRAVESSA e deixa VULNERÁVEL.","dmg":12,"fx":{"vuln":90},"id":"hamaya","impactColor":"#FFC23A","impactSheets":["miko-extra"],"kind":"shot","name":"Hamaya","pierce":true,"row":1,"sfx":"whoosh","slot":"simple","speed":17,"visualRow":1,"visualSheet":"miko"},
      {"cd":100,"desc":"Ergue uma barreira de ofudas na frente: BLOQUEIA projéteis e empurra quem estiver colado.","dmg":10,"id":"kekkai","impactColor":"#E8C27A","impactSheets":["miko-extra"],"kind":"wall","meter":0,"name":"Kekkai","row":2,"sfx":"shield","slot":"charge","time":300,"visualRow":2,"visualSheet":"miko"},
      {"burstDmg":16,"cd":80,"desc":"Some num torii e reaparece atrás (ou em cima) do rival; caindo em cima: 16 de dano + TONTO.","fx":{"dizzy":30},"id":"portal-torii","impactColor":"#FF6A3A","impactSheets":["miko-extra"],"kind":"shadowport","meter":1,"name":"Portal Torii","row":3,"sfx":"magic","slot":"charge","visualRow":3,"visualSheet":"miko"},
      {"cd":150,"desc":"EXCLUSIVA: a raposa sagrada ataca e PURIFICA — o rival perde TODOS os buffs (aura, armadura, reflexo, overclock...) e a Miko limpa os próprios debuffs e cura um pouco.","dmg":28,"heal":12,"id":"kitsune","impactColor":"#FFF2C4","impactSheets":["miko-extra"],"kind":"kitsune","name":"Kitsune de Nove Caudas","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"miko"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Selo que paralisa, flecha que atravessa, barreira, portal e a kitsune que apaga os buffs do rival.","trait":"SANTUÁRIO"},
  },
  /* KUNO */
  "kuno": {
    "element": "sombra",
    "theme": "kunoichi: kunais em leque, lamina lunar intangivel, passo das sombras, bomba de fumaca e o dragao que rouba a ultimate",
    "powers": [
      {"cd":50,"count":3,"desc":"3 kunais em leque, muito rápidas: cada uma deixa SANGRANDO.","dmg":5,"fx":{"bleed":90},"id":"chuva-kunai","impactColor":"#D8D8E0","impactSheets":["kuno-extra"],"kind":"shot","name":"Chuva de Kunai","row":0,"sfx":"whoosh","slot":"simple","speed":14,"spread":0.18,"visualRow":0,"visualSheet":"kuno"},
      {"cd":64,"desc":"Corta ATRAVESSANDO o rival em meia-lua: INTANGÍVEL durante o corte (passa por golpes e projéteis).","dmg":14,"iFrames":14,"id":"lamina-lunar","impactColor":"#4FD2FF","impactSheets":["kuno-extra"],"kind":"dash","name":"Lâmina Lunar","phase":true,"row":1,"sfx":"dash","slot":"simple","speed":19,"stun":22,"visualRow":1,"visualSheet":"kuno"},
      {"burstDmg":10,"cd":90,"cloak":150,"desc":"Some e reaparece ATRÁS do rival, quase invisível (FANTASMA) por ~2,5s; colada nele, já sai cortando.","id":"passo-sombras","impactColor":"#8A5BFF","impactSheets":["kuno-extra"],"kind":"aura","meter":0,"name":"Passo das Sombras","row":2,"sfx":"magic","slot":"charge","teleportBehind":true,"time":150,"visualRow":2,"visualSheet":"kuno"},
      {"cd":100,"desc":"Nuvem de fumaça no rival por ~4s: CEGO (tela embaçada) e LENTO enquanto estiver dentro.","dmg":0.05,"fx":{"blind":30},"id":"bomba-fumaca","impactColor":"#9A8AB0","impactSheets":["kuno-extra"],"kind":"zone","meter":1,"name":"Bomba de Fumaça","row":3,"sfx":"hazard","slot":"charge","slow":40,"time":260,"visualRow":3,"visualSheet":"kuno"},
      {"cd":150,"desc":"EXCLUSIVA: Kuno some (invulnerável) e o dragão de lâminas acerta 5 vezes; o primeiro acerto ROUBA até 40% da ULTIMATE do rival pra ela.","dmg":6,"hits":5,"id":"dragao-mil-laminas","impactColor":"#C77DFF","impactSheets":["kuno-extra"],"kind":"kunoult","name":"Dragão das Mil Lâminas","row":4,"sfx":"ultimate","slot":"ultimate","steal":40,"visualRow":4,"visualSheet":"kuno"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Rápida e escorregadia: kunais que sangram, corte intangível, teleporte invisível, fumaça que cega e a ult que rouba a ultimate do rival.","trait":"SOMBRA"},
  },
  /* STELLA */
  "stella": {
    "element": "arcano",
    "theme": "front-end: lua do CSS, chuva de estrelas, coracoes que curam, anel que puxa e o hot reload",
    "powers": [
      {"cd":48,"desc":"Meia-lua de cristal: CONGELANDO + LENTO.","dmg":10,"fx":{"chill":120,"slow":50},"id":"lua-css","impactColor":"#7DF0FF","impactSheets":["stella-extra"],"kind":"shot","name":"Lua do CSS","row":0,"sfx":"magic","slot":"simple","speed":12,"visualRow":0,"visualSheet":"stella"},
      {"cd":70,"count":5,"desc":"5 estrelas caem do céu em cima do rival: VULNERÁVEL.","dmg":14,"fx":{"vuln":90},"id":"chuva-estrelas","impactColor":"#FFB347","impactSheets":["stella-extra"],"kind":"rain","name":"Chuva de Estrelas","row":1,"sfx":"magic","slot":"simple","visualRow":1,"visualSheet":"stella"},
      {"cd":110,"desc":"Corações dourados a envolvem: cura na hora, regenera por 4s e fica intocável por meio segundo.","heal":18,"id":"coracoes-cristal","impactColor":"#FFE14D","impactSheets":["stella-extra"],"invuln":30,"kind":"aura","meter":0,"name":"Corações de Cristal","regen":0.04,"row":2,"sfx":"shield","slot":"charge","time":240,"visualRow":2,"visualSheet":"stella"},
      {"cd":90,"desc":"Anéis de luz PUXAM o rival pra perto dela e deixam TONTO.","dmg":10,"fx":{"dizzy":40},"id":"anel-hipnotico","impactColor":"#D79BFF","impactSheets":["stella-extra"],"kind":"pull","meter":1,"name":"Anel Hipnótico","range":420,"row":3,"sfx":"magic","slot":"charge","stun":40,"visualRow":3,"visualSheet":"stella"},
      {"cd":150,"desc":"EXCLUSIVA: um círculo estelar explode no rival e a Stella RECARREGA TUDO — poderes simples prontos e as duas barras de carga cheias na hora.","dmg":24,"id":"hot-reload","impactColor":"#FFD23A","impactSheets":["stella-extra"],"kind":"hotreload","name":"Hot Reload","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"stella"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Lua que congela, estrelas do céu, corações que curam, anel que puxa e a ult que recarrega todos os poderes.","trait":"PIXEL PERFECT"},
  },
  /* KERNOR */
  "kernor": {
    "element": "kernel",
    "theme": "chefe final: laser, serra, punho da terra, muralha, leque de lâminas, meteoros, orbes, espinhos, raio e buraco negro",
    "powers": [
      {"cd":50,"desc":"Laser do olho vermelho pela arena: QUEIMA e deixa VULNERÁVEL.","dmg":12,"fx":{"burn":90,"vuln":60},"id":"olho-nucleo","impactColor":"#ff2a4a","impactSheets":["kernor-extra"],"kind":"beam","name":"Olho do Núcleo","range":520,"row":0,"sfx":"thunder_cast","slot":"simple","visualRow":0,"visualSheet":"kernor"},
      {"boomerang":true,"cd":58,"desc":"Serra que vai e VOLTA: SANGRANDO.","dmg":9,"fx":{"bleed":120},"id":"disco-serra","impactColor":"#ff7ad9","impactSheets":["kernor-extra"],"kind":"shot","name":"Disco Serra","row":1,"sfx":"whoosh","slot":"simple","speed":10,"visualRow":1,"visualSheet":"kernor"},
      {"at":"target","big":true,"cd":70,"delay":22,"desc":"Um punho de pedra sai do chão embaixo do rival: LANÇA e deixa TONTO.","dmg":20,"fx":{"dizzy":30},"id":"punho-terra","impactColor":"#c8c0b8","impactSheets":["kernor-extra"],"kind":"pillar","launch":-11,"meter":0,"name":"Punho da Terra","row":2,"sfx":"heavy","slot":"charge","stun":30,"visualRow":2,"visualSheet":"kernor"},
      {"cd":100,"desc":"Ergue uma muralha de servidores: BLOQUEIA projéteis e empurra quem estiver colado.","dmg":12,"id":"muralha-servidores","impactColor":"#ff3a3a","impactSheets":["kernor-extra"],"kind":"wall","meter":1,"name":"Muralha de Servidores","row":3,"sfx":"shield","slot":"charge","time":360,"visualRow":3,"visualSheet":"kernor"},
      {"cd":140,"desc":"ULT: 8 lâminas de luz em leque (inclusive pra cima): SEM PODERES + VULNERÁVEL. Pule entre elas!","dmg":7,"fx":{"lock":60,"vuln":120},"id":"panico-nucleo","impactColor":"#ff2a4a","impactSheets":["kernor-extra"],"kind":"kradial","name":"Pânico do Núcleo","row":4,"sfx":"ultimate","slot":"ultimate","visualRow":4,"visualSheet":"kernor"},
      {"cd":120,"count":6,"desc":"6 meteoros caem em cima do rival, com aviso: QUEIMANDO.","dmg":18,"fx":{"burn":100},"id":"chuva-meteoros","impactColor":"#ff6a2a","impactSheets":["kernor-extra"],"kind":"rain","name":"Chuva de Meteoros","row":5,"sfx":"explosion","slot":"extra","visualRow":5,"visualSheet":"kernor"},
      {"cd":110,"count":5,"desc":"5 orbes de espinho que perseguem o rival: ELETRIZADO.","dmg":3,"fx":{"shock":60},"homing":0.5,"id":"orbes-perseguidores","impactColor":"#ff4a6a","impactSheets":["kernor-extra"],"kind":"barrage","name":"Orbes Perseguidores","row":6,"seek":true,"sfx":"magic","slot":"extra","visualRow":6,"visualSheet":"kernor"},
      {"cd":130,"desc":"Espinhos brotam em fileira de uma ponta à outra, com BURACOS seguros: ache o buraco ou pule.","dmg":6,"fx":{"slow":60},"id":"campo-espinhos","impactColor":"#d8d0d8","impactSheets":["kernor-extra"],"kind":"kspikes","name":"Campo de Espinhos","row":7,"sfx":"heavy","slot":"extra","visualRow":7,"visualSheet":"kernor"},
      {"at":"target","cd":90,"delay":26,"desc":"Uma mira trava no rival e o raio cai: SEM PODERES + ELETRIZADO.","dmg":14,"fx":{"lock":50,"shock":60},"id":"raio-do-bug","impactColor":"#ff2a2a","impactSheets":["kernor-extra"],"kind":"pillar","launch":-6,"name":"Raio do Bug","row":8,"sfx":"thunder_cast","slot":"extra","stun":24,"visualRow":8,"visualSheet":"kernor"},
      {"cd":160,"desc":"ULT 2: abre um buraco negro que PUXA o rival por ~3s (dano contínuo, LENTO, SEM PODERES) e termina numa explosão que não dá pra bloquear.","dmg":22,"id":"buraco-negro","impactColor":"#a35bff","impactSheets":["kernor-extra"],"kind":"kblackhole","name":"Buraco Negro","row":9,"sfx":"ultimate","slot":"ultimate","visualRow":9,"visualSheet":"kernor","zoneTall":1.35},
    ],
    "signature": {"ability":{},"basic":{},"desc":"10 habilidades, resiste a efeitos (duram 50% menos) e ataca em padrões: espinhos com buracos, leque de lâminas, meteoros, orbes e buraco negro.","trait":"CHEFE FINAL"},
  },
  /* CAPTCHA GUARD */
  "captcha-guard": {
    "element": "eletrico",
    "theme": "captcha: tiro de verificação, \"selecione os ônibus\", rate limit, firewall humano e acesso negado",
    "powers": [
      {"cd":46,"desc":"Bala de plasma muito rápida: ELETRIZA o rival.","dmg":12,"fx":{"shock":60},"id":"tiro-verificacao","impactColor":"#3FB8FF","impactSheets":["captcha-guard-extra"],"kind":"shot","name":"Tiro de Verificação","row":0,"sfx":"thunder_cast","slot":"simple","speed":15,"visualRow":0,"visualSheet":"captcha-guard"},
      {"cd":62,"count":3,"desc":"3 orbes elétricos que perseguem o rival: cada um deixa LENTO.","dmg":5,"fx":{"slow":50},"id":"selecione-onibus","impactColor":"#7FD8FF","impactSheets":["captcha-guard-extra"],"kind":"shot","name":"Selecione os Ônibus","row":1,"seek":true,"sfx":"magic","slot":"simple","speed":11,"spread":0.22,"visualRow":1,"visualSheet":"captcha-guard"},
      {"cd":110,"desc":"\"Muitas tentativas!\": vórtice no rival por ~5s, dano contínuo, LENTO e o medidor dele quase não carrega.","dmg":0.1,"fx":{"meterSlow":60},"id":"rate-limit","impactColor":"#4A7BFF","impactSheets":["captcha-guard-extra"],"kind":"zone","meter":0,"name":"Rate Limit","row":2,"sfx":"hazard","slot":"charge","slow":60,"time":300,"visualRow":2,"visualSheet":"captcha-guard"},
      {"cd":120,"defMult":0.65,"desc":"Escudo de verificação por 4s: DEVOLVE projéteis, reduz o dano recebido e cura um pouco.","heal":12,"id":"firewall-humano","impactColor":"#58C8FF","impactSheets":["captcha-guard-extra"],"kind":"aura","meter":1,"name":"Firewall Humano","reflect":true,"row":3,"sfx":"shield","slot":"charge","time":240,"visualRow":3,"visualSheet":"captcha-guard"},
      {"cd":150,"desc":"ULT: raio de plasma que cruza a arena: ELETRIZA e deixa VULNERÁVEL. Robô não passa.","dmg":34,"fx":{"shock":90,"vuln":120},"id":"acesso-negado","impactColor":"#9FE8FF","impactSheets":["captcha-guard-extra"],"kind":"beam","launch":-8,"name":"Acesso Negado","range":620,"row":4,"sfx":"ultimate","slot":"ultimate","stun":40,"visualRow":4,"visualSheet":"captcha-guard"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Atirador de controle: bala rápida que eletriza, orbes teleguiados, vórtice que trava o medidor, escudo que devolve e um raio de ponta a ponta.","trait":"VERIFICAÇÃO HUMANA"},
  },
  /* LZINN */
  "lzinn": {
    "element": "sorte",
    "theme": "aposta e sorte de influenciador: fichas, moedas, portas do pachinko, trem do cassino e a roleta 777",
    "powers": [
      {"castRow":16,"cd":40,"desc":"Joga uma ficha de cassino que gira e explode em estrela no rival.","dmg":15,"id":"ficha-da-sorte","impactColor":"#C77DFF","impactRow":5,"impactRow2":14,"impactSheets":[],"kind":"shot","name":"Ficha da Sorte","row":0,"sfx":"magic","slot":"simple","speed":13,"stun":16,"visualRow":0,"visualSheet":"lzinn"},
      {"cd":60,"count":6,"desc":"Uma chuva de moedas de ouro sobre o rival; cada moeda estoura em confete.","dmg":4,"id":"chuva-de-moedas","impactColor":"#FFD23A","impactRow":6,"impactSheets":[],"kind":"barrage","name":"Chuva de Moedas","row":1,"sfx":"magic","slot":"simple","visualRow":1,"visualSheet":"lzinn"},
      {"at":"target","castRow":13,"cd":52,"delay":22,"desc":"As portas do pachinko se abrem sob o rival com raios dourados: lança e deixa VULNERÁVEL.","dmg":22,"fx":{"vuln":60},"id":"portas-do-pachinko","impactColor":"#FFD23A","impactRow":12,"impactSheets":[],"kind":"pillar","launch":-8,"meter":0,"name":"Portas do Pachinko","row":2,"sfx":"explosion","slot":"charge","stun":30,"visualRow":2,"visualSheet":"lzinn"},
      {"big":true,"cd":62,"desc":"O trem do cassino atravessa a arena e atropela o rival.","dmg":28,"drawScale":1.9,"heavy":true,"id":"trem-do-cassino","impactColor":"#C77DFF","impactRow":7,"impactSheets":[],"kind":"shot","launch":-6,"meter":1,"name":"Trem do Cassino","row":3,"sfx":"heavy","slot":"charge","speed":12,"stun":30,"visualRow":3,"visualSheet":"lzinn"},
      {"castRow":8,"cd":110,"chance":0.34,"desc":"Gira a roleta 777. JACKPOT: raios dourados no rival e 5s IMORTAL, regenerando, com barras cheias. Errou: raio menor, devolve barra e a chance do próximo giro sobe.","dmg":12,"hits":3,"id":"jackpot","impactColor":"#FFD23A","impactRow":9,"impactSheets":[],"kind":"jackpot","missDmg":14,"name":"JACKPOT","pity":0.2,"refund":40,"regen":0.002,"row":4,"sfx":"ultimate","slot":"ultimate","time":300,"visualRow":4,"visualSheet":"lzinn"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"A ultimate é uma aposta: no JACKPOT fica imortal, regenera e recarrega tudo por 5 segundos; cada giro errado aumenta a chance do próximo.","trait":"SORTE DE INFLUENCER"},
  },
  /* TOMBA O TREVOSO */
  "tomba": {
    "element": "brasa",
    "theme": "motoqueiro da brasa: corrente com kunai, bafo de fogo, pilar de brasa, moto em chamas e a caveira flamejante",
    "powers": [
      {"castArt":{"row":0,"sheet":"tomba-esp"},"cd":50,"desc":"Joga a kunai na corrente em brasa e puxa o rival pra perto: VEM CÁ! Deixa tonto e queimando.","dmg":14,"fx":{"burn":90},"id":"corrente-infernal","impactColor":"#FF6A1A","impactRow":8,"impactSheets":[],"kind":"pull","name":"Corrente Infernal","range":380,"row":0,"sfx":"metal","slot":"simple","stun":30,"visualRow":0,"visualSheet":"tomba"},
      {"castArt":{"row":3,"sheet":"tomba-esp"},"cd":44,"desc":"Cone de fogo curto na frente: QUEIMA forte quem está perto.","dmg":17,"fx":{"burn":220},"id":"bafo-do-trevoso","impactColor":"#FF8A2A","impactRow":8,"impactSheets":[],"kind":"beam","name":"Bafo do Trevoso","range":170,"row":3,"sfx":"fire","slot":"simple","stun":18,"visualRow":3,"visualSheet":"tomba"},
      {"castArt":{"row":2,"sheet":"tomba-esp"},"castRow":2,"cd":60,"desc":"Some num pilar de fogo e reaparece colado no rival com socos em brasa.","dmg":24,"fx":{"burn":140},"hits":3,"id":"teleporte-de-brasa","impactColor":"#FF6A1A","impactRow":8,"impactSheets":[],"kind":"rush","meter":0,"name":"Teleporte de Brasa","row":2,"sfx":"fire","slot":"charge","teleport":true,"visualRow":2,"visualSheet":"tomba"},
      {"cd":62,"desc":"Atravessa a arena na moto em chamas e deixa um rastro de fogo no chão.","dmg":24,"fx":{"burn":160},"heavy":true,"id":"rastro-da-moto","impactColor":"#FF6A1A","impactRow":8,"impactSheets":[],"kind":"dash","meter":1,"name":"Rastro da Moto","ride":{"foot":14,"row":0,"scale":0.87,"sheet":"tomba-moto","speed":4},"reach":480,"row":4,"sfx":"dash","slot":"charge","speed":18,"trail":{"burn":60,"dmg":0.05,"every":4,"row":8,"time":60,"w":90},"whiffRecovery":16,"visualRow":4,"visualSheet":"tomba"},
      {"castArt":{"row":1,"sheet":"tomba-esp"},"cd":150,"desc":"ULT: o olhar da penitência acende, ele vira a caveira flamejante, atropela o rival na moto do inferno e puxa de volta na corrente. Fica na FORMA CAVEIRA por 8s com +20% de dano.","dmg":48,"form":{"label":"FORMA CAVEIRA","time":480},"fx":{"burn":240,"stun":20},"hits":5,"id":"noite-do-trevoso","impactColor":"#FF6A1A","impactRow":7,"impactSheets":[],"kind":"rush","name":"Noite do Trevoso","ride":{"foot":14,"row":1,"scale":0.87,"sheet":"tomba-moto"},"row":5,"sfx":"ultimate","slot":"ultimate","teleport":true,"visualRow":5,"visualSheet":"tomba"},
    ],
    "signature": {"ability":{},"basic":{},"desc":"Corrente que puxa o rival, bafo de fogo, teleporte num pilar de brasa e a moto que deixa fogo no chão. Na ultimate vira a caveira flamejante com +20% de dano.","trait":"MOTOQUEIRO DA BRASA"},
  },
};
/* assinaturas de quem nao tem kit proprio aqui */
const SIGNATURES_FINAL_EXTRA = {};
(() => {
  for (const [id, k] of Object.entries(KITS_FINAL)) {
    const { signature, ...kit } = JSON.parse(JSON.stringify(k));
    if (POWERS[id]) { for (const key of Object.keys(POWERS[id])) delete POWERS[id][key]; Object.assign(POWERS[id], kit); }
    else POWERS[id] = kit;
    if (signature) SIGNATURES[id] = signature;
  }
  for (const [id, sg] of Object.entries(SIGNATURES_FINAL_EXTRA)) SIGNATURES[id] = JSON.parse(JSON.stringify(sg));
})();
