/* Capítulo 1 — as falas e rubricas, na ordem em que acontecem.
   Fonte única: arte-fonte/historia/roteiro_final.md. Cada fala aqui é cópia
   literal de lá (tools/hora_roteiro_test.cjs confere letra por letra); quando
   o roteiro traz a "CENA-CHAVE (diálogo completo)", vale ela.

   Formato de cada linha: [quem, fala] ou [quem, fala, 'pensa'].
   Linhas especiais: tela(rubrica), grande(cartão), cel(hora, nome, rodapé),
   { tipo: 'po' } (a cena do pó), { tipo: 'lampejo' } (1 s de pó branco),
   { tipo: 'escolha' } (CONTAR / FICAR QUIETO), { tipo: 'ligar' } (LIGAR 3 s).
   Cada fase: antes (antes da luta 1), entre[n] (antes da luta n), depois. */
const HORA_ROTEIRO = (() => {
  const tela = (fala) => ({ quem: 'TELA', fala });
  const grande = (fala) => ({ quem: 'TELA', fala, grande: true });
  const cel = (hora, nome, rodape) => ({ tipo: 'celular', hora, nome: nome || '', rodape: rodape || '' });
  const PO = { tipo: 'po' };
  const LAMPEJO = { tipo: 'lampejo' };
  const L = (lista) => lista.map((x) => (Array.isArray(x) ? { quem: x[0], fala: x[1], pensa: x[2] === 'pensa' } : x));

  const fases = {
    1: {
      antes: L([
        ['NARRADOR', 'Cinco e cinquenta e nove. Sempre.'],
        ['T', 'Mesmo ônibus. Mesma poça. Mesmo cara olhando o celular.'],
        ['Lzin', 'Chat, olha isso aqui!'],
        ['Lzin', 'Mascarado às seis da manhã? Luta pra live, bora!'],
        ['Jess', 'T, você tá com cara de quem não dormiu. De novo.'],
        ['T', 'Eu durmo. Só acordo no mesmo lugar.'],
      ]),
      entre: { 2: L([['Cracker', 'Vai rodar meu exploit?']]) },
      depois: L([
        ['Jess', 'Fechado como resolvido.'],
        ['T', 'Ela disse isso ontem. Na mesma hora. Com a mesma voz.', 'pensa'],
        ['Jess', "Você fala 'de novo' como se o dia tivesse culpa."],
      ]),
    },
    2: {
      antes: L([
        ['Captcha Guard', 'Prove que você é humano.'],
        ['T', "Fala. É só falar 'um café'. Todo mundo tá olhando.", 'pensa'],
        ['T', '...'],
      ]),
      entre: { 2: L([['Larper', 'Respira fundo.']]) },
      depois: L([
        ['Jess', 'Ei. Você travou na fila de novo. Tá tudo bem travar.'],
        ['T', "Eu ensaiei 'um café, por favor' umas quarenta vezes. Na hora saiu 'oi'."],
        ['T', 'Pra você é fácil.'],
        ['Jess', 'Não é. Eu só finjo melhor.'],
      ]),
    },
    3: {
      antes: L([
        tela('Luz quente das 7h. Tornos. A cadeira de couro gasta. Um gancho vazio na parede.'),
        ['Dev Sênior', 'Já vi esse bug antes.'],
        ['T', 'Nem mostrei o código ainda.'],
        ['Dev Sênior', 'Não precisa. Tá na tua cara. Dormiu quanto? Duas horas? Três?'],
        ['T', 'Dormi o suficiente pra acordar no mesmo lugar.'],
        ['Dev Sênior', 'Cadê meu boné? Juro que deixei aqui.'],
        ['Dev Veterano', 'Plantão começou.'],
        ['Dev Sênior', 'Começou ontem e não terminou, né, Veterano.'],
        ['Dev Sênior', 'Teu golpe sai antes do ar. Respira, depois bate. Golpe com pressa volta pra você.'],
        tela('Tutorial do Rastro de Ontem: o eco violeta repete o golpe meio segundo depois.'),
        ['Dev Sênior', 'Tá vendo? O golpe volta. Tudo volta. Até o que a gente não quer.'],
        ['T', 'Por que eu sinto saudade de alguém que tá bem aqui?', 'pensa'],
      ]),
      depois: L([
        ['Dev Sênior', 'Experiência conta.'],
        ['T', 'Um dia eu te passo.'],
        ['Dev Sênior', 'Tomara. ...E, ó: se eu sumir um dia, não é bug seu. É a vida fazendo deploy sem avisar.'],
        ['T', 'Que papo é esse?'],
        ['Dev Sênior', 'Papo de velho. Vai, some daqui.'],
      ]),
    },
    4: {
      antes: L([
        ['Dev Veterano', 'Plantão começou.'],
        ['T', 'Você não foi pra casa?'],
        ['Dev Veterano', 'Casa é onde o telefone toca. Aqui só toca alarme. Alarme eu sei resolver.'],
      ]),
      depois: L([
        ['Dev Veterano', 'Ele vivia dizendo pra eu ir pra casa. Deixava bilhete no rack.'],
        ['Dev Veterano', 'Incidente encerrado.'],
      ]),
    },
    5: {
      antes: L([
        tela('todas as janelas da cidade apagam juntas, menos a do quarto do T.'),
        ['Hacker', 'Já estou dentro.'],
      ]),
      entre: {
        2: L([
          ['Vigilante', 'Perímetro sob vigilância.'],
          ['T', 'Você não estava aqui ontem.'],
          ['Vigilante', 'Estava. Você é que não olhou pra cima.'],
        ]),
      },
      depois: L([
        ['Vigilante', 'O alvo está exposto.'],
        ['Vigilante', 'Essa máscara não esconde nada. Ela avisa. Hoje à noite, no seu quarto, vai ter alguém com a sua cara.'],
        ['Vigilante', 'Você ainda acha que esse dia é o problema.'],
      ]),
    },
    6: {
      antes: L([
        tela('quarto pequeno, só o monitor ilumina, post-its na parede, cama desfeita, o celular vibrando sozinho em cima da escrivaninha'),
        cel('3:33', '███ ██████'),
        ['A Ansiedade', 'Eu já sei o seu próximo golpe.'],
      ]),
      depois: L([
        LAMPEJO,
        ['T', '...Poeira?'],
        cel('3:33', '', '1 mensagem de voz não ouvida — 3:33'),
        tela('O polegar do T para em cima do play.'),
        ['T', 'É só apertar play. ...Amanhã eu escuto.'],
        tela('Os sinos tocam baixinho. 5:59.'),
        grande('fim do Ato I'),
      ]),
    },
    7: {
      antes: L([
        ['Kauê', 'Treino de madrugada, luta de dia.'],
        ['Kauê', 'Faz anos que você não aparece. Desde aquele dia.'],
        ['T', 'Que dia?'],
        ['Kauê', 'Você sabe. Só finge que esqueceu.'],
      ]),
      depois: L([
        ['T', 'Eu bati em você. Por nada.'],
        ['Kauê', 'Não foi por nada. Você tava se afogando e eu tava perto.'],
        ['Kauê', 'Você não me deve um soco de volta. Deve uma conversa.'],
        ['Kauê', 'Luvas calçadas.'],
      ]),
    },
    8: {
      antes: L([['Cyber-Psicopata', 'Alvo humano detectado.']]),
      entre: {
        2: L([
          ['Dante', 'Já sobrevivi a coisa pior.'],
          ['Dante', 'Quem sai do fogo sente o cheiro por anos.'],
          ['T', 'Como você parou de sentir?'],
          ['Dante', 'Não parei. Parei de fugir do cheiro.'],
          ['A Culpa', 'Você ainda acha que é o original?'],
        ]),
      },
      depois: L([
        ['Dante', 'A fênix sempre volta.'],
        ['T', 'E quem não volta?'],
        tela('silêncio longo'),
        ['Dante', 'Aí a gente carrega. Junto. Não sozinho.'],
        ['Dante', 'Todo dia às duas e dezessete eu acordo. O corpo lembra antes da cabeça.'],
      ]),
    },
    9: {
      antes: L([['Lzin', 'Grava aí que essa vai viralizar.']]),
      entre: {
        2: L([
          tela('o som do jogo some, só fica um zumbido'),
          ['T', '...'],
        ]),
      },
      depois: L([
        ['Lzin', 'Desliguei a live. ...Mano, você tá bem? De verdade, sem câmera.'],
        ['T', 'Não sei responder isso com gente olhando.'],
        ['Lzin', 'Isso não vai pra live!'],
        ['Lzin', 'Sem câmera eu não sei onde pôr a mão.'],
      ]),
    },
    10: {
      antes: L([
        ['Kauê', 'Dante, dois campeões. Um só cinturão.'],
        ['Dante', 'Cinturão derrete no meu fogo, campeão.'],
        ['T', 'Vocês tão brigando pra ver quem sofre mais?'],
        tela('silêncio constrangido'),
        ['Dante', '...Talvez.'],
      ]),
      depois: L([
        ['Kauê', 'Eu nunca disse que doeu. Aquele soco. Doeu.'],
        ['Dante', 'Eu nunca disse que não fui eu que saí primeiro do prédio. Saí. Ele ficou.'],
        ['T', 'Então a gente tá quite de coisa que nunca disse.'],
        ['Kauê', 'Isso é campeonato.'],
      ]),
    },
    11: {
      antes: L([
        ['Urbano', 'Sente o chão tremendo?'],
        ['Urbano', 'Não sou eu, moleque. A cidade tá rachando de dentro. E começa onde você pisa.'],
        tela('A cada 30 s a ponte "rebobina" 2 s.'),
      ]),
      entre: { 2: L([tela('T × Larper na neblina tóxica.'), ['Larper', 'Respira fundo.']]) },
      depois: L([
        ['Urbano', 'As rachaduras tão em mim...'],
        ['Urbano', 'Não é vergonha rachar. Vergonha é passar massa e fingir que é parede nova.'],
        ['Urbano', 'Todo mundo acha que o chão treme por minha causa. Às vezes sou eu que tremo por causa do chão.'],
      ]),
    },
    12: {
      antes: L([
        ['Urbano', 'As rachaduras tão em mim...'],
        ['T', 'Você tá bem?'],
        ['Urbano', 'Tô. É só o barulho.'],
        tela('um trovão; ele se encolhe'),
        ['T', '...Quer respirar junto?'],
        ['Urbano', 'Que papo de coach é esse.'],
        tela('mas respira'),
        ['Cyber-Psicopata', 'Vem. Eu tenho armadura.'],
      ]),
      entre: {
        2: L([
          tela('o Urbano tem uma crise (tremor forte, fica parado no mapa) enquanto a Sombra A Ansiedade ataca os dois.'),
          tela('cada respiração do T acalma o Urbano 10%'),
        ]),
      },
      depois: L([
        ['Urbano', 'Ninguém me viu assim.'],
        ['T', 'Eu vi. E continuo aqui.'],
        ['Urbano', 'O tremor parou...'],
      ]),
    },
    13: {
      antes: L([
        ['Lyra', 'O feitiço está compilando.'],
        ['Lyra', 'São quatrocentas e doze páginas, T. Todas do mesmo dia. E uma foi arrancada.'],
        ['T', 'Eu não escrevo diário.'],
        ['Lyra', 'Escreve. E esquece.'],
        ['Lyra', 'É um laço sem condição de parada. Elegante, até. ...Desculpa. Eu falo bonito quando fico com medo.'],
      ]),
      entre: { 2: L([['A Fuga', 'Fica. Ninguém sai daqui.']]) },
      depois: L([
        tela('a página recuperada só tem uma linha legível:'),
        tela('"o telefone tocou às ████"'),
        ['Lyra', 'A memória não sumiu. Ela tá escondida atrás do medo de lembrar.'],
      ]),
    },
    14: {
      antes: L([
        tela('a Lyra entrega ao T a página 1 do diário — a única com data diferente. Ler a página abre a lembrança.'),
        ['Dev Sênior', 'Já resolvi isso em produção.'],
        ['T jovem', 'Eu quebrei o sistema da escola inteira.'],
        ['Dev Sênior', 'Quebrou bonito. Primeiro deploy tem que quebrar, senão a gente acha que é fácil.'],
        ['Dev Sênior', 'Patch aplicado.'],
      ]),
      depois: L([
        tela('a foto do primeiro deploy é tirada'),
        ['Dev Sênior', 'Guarda essa. Um dia você vai precisar lembrar que já foi bom em começar.'],
      ]),
    },
    15: {
      antes: L([
        tela('Oficina, 4h. Tornos ligados sozinhos. A cadeira de couro coberta de pó branco que não assenta.'),
        ['Jess', 'Fechado como resolvido.'],
        ['Lzin', 'Deixa o like e se inscreve!'],
        ['Kauê', 'O “1” não é sorte.'],
        ['T', 'Para. Vocês tão repetindo. Todo mundo tá repetindo!'],
        ['Dev Veterano', 'Não, T. Quem repete é você. A gente só responde.'],
        ['T', 'Cadê ele? Ele tava aqui ontem. Ele perguntou do boné.'],
        ['Dev Veterano', '...Faz três meses que ele não vem, T.'],
        ['T', 'Mentira.'],
        ['Dev Veterano', 'Eu continuo fazendo plantão porque se eu parar eu sento nessa cadeira. E se eu sentar, ele não vem mesmo.'],
        tela('T encosta no pó da cadeira: chiado, tela branca, 5:59 por meio segundo, volta.'),
        LAMPEJO,
        ['T', 'Eu já vi esse pó.'],
        ['O Orgulho', 'Você treinou. Eu lembrei.'],
      ]),
      depois: L([
        ['Dev Veterano', 'Fim do plantão...'],
        ['Dev Veterano', 'Ele me ligou também, naquela semana. Eu atendi. Falamos de café, de bug, de nada. Não mudou nada, T. Ouviu? Atender ou não atender... não ia mudar o que aconteceu.'],
        ['T', 'Então por que dói tanto?'],
        ['Dev Veterano', 'Porque você gostava dele. Só isso. É só isso.'],
        grande('fim do Ato II'),
      ]),
    },
    16: {
      antes: L([
        ['Jess', 'Bug reproduzido. Agora corrige.'],
        ['Jess', 'Memória é igual bug intermitente: só aparece quando você para de forçar.'],
      ]),
      depois: L([
        tela('caixas de diálogo antigas reaparecem com uma palavra a menos tarjada:'),
        tela('"o telefone tocou às 3:33. era ████"'),
        ['Jess', 'Memória é bug intermitente. Quanto mais você força, menos reproduz.'],
      ]),
    },
    17: {
      antes: L([
        ['Lzin', 'Bora fazer conteúdo!'],
        ['T', 'Tem alguém assistindo?'],
        ['Lzin', 'Não. Mas a luz da câmera fica acesa. Parece que tem.'],
        ['T', 'Por que você não dorme?'],
        ['Lzin', 'Quando eu desligo, o quarto fica muito grande.'],
      ]),
      entre: { 2: L([tela('ele pede a luta pra "ter companhia".')]) },
      depois: L([
        tela('o Lzin desliga a câmera sozinho pela primeira vez.'),
        ['Lzin', '...Fica mais um pouco? Só até clarear.'],
        ['T', 'Fico.'],
      ]),
    },
    18: {
      antes: L([
        tela('ponto vazio sob chuva fina, banco de concreto, um lugar reservado com um boné cinza (do Dev Sênior), o letreiro do ônibus apagado.'),
        ['Captcha Guard', 'Clique nos semáforos.'],
        ['T', 'Eu não quero provar nada. Eu só quero que o ônibus dele chegue.'],
      ]),
      depois: L([
        ['Cracker', 'Conexão recusada...'],
        tela('o ônibus passa — vazio — e não para. Do banco onde estava o boné cinza, sobe uma nuvem fina de pó branco.'),
        LAMPEJO,
        ['NARRADOR', 'Tem esperas que são só jeitos de não ir embora.'],
      ]),
    },
    19: {
      antes: L([
        tela('o T jovem tem uma crise de pânico no ponto (vinheta, falta de ar, mãos no rosto). Ninguém para. Um carro velho encosta.'),
        ['Dev Sênior', 'Ô. Ô, garoto. Olha pra mim. Conta comigo: cinco coisas que você tá vendo.'],
        ['T jovem', 'Chuva... poste... seu carro... teu boné... tua cara feia.'],
        ['Dev Sênior', 'Viu? Já tá melhor. Pânico passa. Parece que não, mas passa. Eu espero com você.'],
        tela('dois vultos encapuzados (Larper e Captcha Guard) se aproximam do T jovem.'),
      ]),
      entre: { 2: L([tela('o Dev Sênior conta "um... dois... três" em cada respiração')]) },
      depois: L([
        ['Dev Sênior', 'Quando bater de novo, me liga. Qualquer hora.'],
        ['T jovem', 'E se for você que precisar?'],
        ['Dev Sênior', 'Aí você atende.'],
      ]),
    },
    20: {
      antes: L([
        tela('Telhado invertido. Cidade no céu. Chuva subindo.'),
        ['Vigilante', 'A área está sob controle.'],
        ['T', 'Nada tá sob controle. Quem é você?'],
        ['Vigilante', 'Você já sabe. Só não quer que seja verdade.'],
        ['Vigilante', 'Eu tirei essa máscara faz muitos dias. Achei que era isso. Olhar no espelho, encarar a cara.'],
        ['Vigilante', 'Cheguei até ela. A Hora Morta. Lutei. Perdi. Voltei pra noite em que você olhou pra cima. Perdi de novo.'],
        ['T', 'Quantas vezes?'],
        ['Vigilante', 'Parei de contar no ônibus quatrocentos.'],
        ['T', 'Por que você perde?'],
        ['Vigilante', '...Eu sempre vim sozinho.'],
        tela('Tutorial de Um Segundo à Frente: o Vigilante ensina a ver o golpe antes dele vir.'),
        ['Vigilante', 'Eu vi cada golpe dela quatrocentas vezes. Isso eu posso te dar. O resto, não.'],
      ]),
      entre: {
        2: L([
          ['Vigilante', 'Missão... comprometida...'],
          ['Vigilante', 'Não. Cumprida. Tira a máscara e olha.'],
          tela('T tira. No reflexo da caixa-d\'água, a sombra mascarada NÃO tira.'),
          ['O Espelho', 'Não existe golpe que eu não conheça.'],
        ]),
      },
      depois: L([
        ['T', 'O rosto é meu. Cansado. Mas é meu.'],
        ['Vigilante', 'Agora faz o que eu não fiz.'],
        ['T', 'O quê?'],
        tela('Ele já foi.'),
      ]),
    },
    21: {
      antes: L([
        tela('carros sem motorista, janelas apagadas, semáforos piscando amarelo.'),
        tela('T tenta ligar: "chamando..." e cai.'),
      ]),
      entre: {
        2: L([
          ['Hora Morta', 'Viu? Aqui você não perde mais ninguém.'],
          ['Hora Morta', 'Porque não tem mais ninguém.'],
          ['Hora Morta', 'Eu já levei alguém que você amava. Levei a lembrança também. De nada.'],
        ]),
      },
      depois: L([['T', '...Isso não é proteção. É cela.']]),
    },
    22: {
      antes: L([
        tela('tela do celular com os contatos (retratos).'),
        tela('Para ligar, segurar o botão LIGAR 3 s enquanto a vinheta de batimento aperta — se soltar, nada acontece de ruim, só pode tentar de novo.'),
        { tipo: 'ligar' },
        tela('T + Jess × Cracker + Hacker'),
      ]),
      depois: [],
    },
    23: {
      antes: L([
        ['Jess', 'Bug reproduzido. Agora corrige.'],
        ['Jess', 'Eu não consigo fechar uma coisa que eu não entendo, T. Eu não sei viver com ticket aberto.'],
        ['T', 'Você não dorme desde quando?'],
        ['Jess', 'Desde que eu percebi que eu não consigo consertar você.'],
      ]),
      entre: { 2: L([tela('ela desconta a frustração')]) },
      depois: L([
        ['Jess', 'Esse bug é crítico!'],
        ['Jess', 'Tá. Ticket aberto. Status: a gente vê amanhã.'],
        ['T', 'Amanhã de verdade?'],
        ['Jess', 'Vamos descobrir.'],
      ]),
    },
    24: {
      antes: L([
        tela('Flashback 1 — oficina, fim de tarde dourado. Jogável como Dev Sênior.'),
        ['Dev Sênior', 'Já resolvi isso em produção.'],
        ['Dev Sênior', 'Veterano, quem apaga mais incêndio?'],
        ['Dev Veterano', 'Eu. Você ainda está lendo o log.'],
      ]),
      entre: {
        2: L([
          ['Dev Sênior', 'Tô ficando velho pra isso...'],
          ['T jovem', 'Você fala isso desde que eu te conheço.'],
          ['Dev Sênior', 'E desde que eu te conheço é verdade.'],
          tela('tira o boné preto da própria cabeça e coloca na do T'),
          ['Dev Sênior', 'Toma. Pra esconder essa cara de quem não dorme.'],
          ['T jovem', 'E você vai esconder a careca com o quê?'],
          ['Dev Sênior', 'Com experiência.'],
          ['Dev Sênior', 'T... se eu ligar tarde da noite qualquer dia, não é emergência. É que a oficina fica grande demais de madrugada.'],
          ['T jovem', 'Tá. Eu atendo.'],
          cel('3:33', 'DEV SÊNIOR'),
          tela('A vinheta fecha. A respiração do T falha. O polegar para. A vibração termina.'),
          ['T jovem', 'Amanhã. Amanhã eu ligo.'],
          tela('Minutos depois, culpado, ele corre até a oficina.'),
          tela('Oficina, 3:33. Luz violeta. O tique-taque do relógio para no meio.'),
          ['Dev Sênior', 'Ah. Você veio.'],
          tela('Atrás dele, sem som, a Hora Morta se forma. Os sinos tocam uma vez.'),
          ['T jovem', 'Sai de perto dele!'],
          ['Hora Morta', 'Você não atendeu. Eu atendi.'],
          ['Dev Sênior', 'Ei. Olha pra mim, não pra ela.'],
          ['Dev Sênior', 'Não é bug seu.'],
          PO,
          ['Hora Morta', 'Agora você não precisa lembrar disso nunca mais.'],
          grande('5:59'),
          tela('Terminal de ônibus, neblina. O jogador entende que todas as manhãs começaram aqui.'),
          tela('Volta ao presente. Luta: O Esquecimento 2 — as tarjas ████ desaparecem conforme o combo cresce.'),
        ]),
      },
      depois: L([
        ['T', 'Eu não atendi. Eu cheguei tarde. E ela levou ele... e levou a lembrança junto.'],
        ['NARRADOR', 'Ele lembrou. Ainda não teve coragem de ouvir.'],
        grande('fim do Ato III'),
      ]),
    },
    25: {
      antes: L([
        tela('Pátio do SESI, manhã. Todos reunidos.'),
        { tipo: 'escolha', opcoes: ['CONTAR', 'FICAR QUIETO'], espera: 'os amigos esperam, e a escolha volta' },
        ['T', 'Ele me ligou. Às três e trinta e três. Eu vi o nome. E eu... travei.'],
        ['T', 'Aí eu fui até lá. E eu vi ele... virar... eu nem sei o nome disso.'],
        ['Lyra', 'Não precisa ter nome.'],
        ['Dante', 'Medo de saber é medo de ficar sozinho com a resposta. Você não vai ficar.'],
        ['Urbano', 'Olha. Treme desde o acidente. Eu escondia. Tremer não é cair.'],
        ['Kauê', 'Eu já tinha perdoado aquele soco faz tempo. Faltava você pedir.'],
        ['T', '...Me desculpa.'],
        ['Kauê', 'Luvas calçadas.'],
        ['Jess', 'A gente não sabe consertar isso. Mas sabe ficar.'],
        ['Lzin', 'E ninguém grava.'],
        tela('Treinos em sequência: cada amigo dá um "presente" para a final.'),
      ]),
      entre: {
        2: L([tela('presente Luvas do Kauê (+5% dano na final)')]),
        3: L([tela('presente Brasa (1 revive com 25% na final)')]),
      },
      depois: L([tela('presente Chão Firme (sem knockback no 1º golpe de cada fase do chefe)')]),
    },
    26: {
      antes: L([
        ['Lyra', 'Achei a condição de parada do laço. Não é vencer. É ouvir.'],
        ['Jess', 'Ouvir a mensagem. Reproduzir, isolar… e aceitar o resultado, seja qual for.'],
        ['Lyra', 'se o tempo tá parado, dá pra roubar dez segundos dele'],
      ]),
      depois: L([
        ['Jess', "Reproduzir, isolar... e aceitar o resultado. Mesmo quando o resultado é 'não tem conserto'."],
      ]),
    },
    27: {
      antes: L([
        ['Lyra', 'Eu achei que a Hora Morta fosse só sua. Olha a água.'],
        ['T', 'Cada relógio é de alguém?'],
        ['Lyra', 'Duas e dezessete é a do Dante. As outras eu não sei.'],
        ['Lyra', '...E eu odeio não saber. Eu leio pra não sentir, sabia? Se eu entendo, não dói.'],
        ['T', 'E agora?'],
        ['Lyra', 'Agora eu não entendo. E tô aqui mesmo assim.'],
      ]),
      entre: { 2: L([tela('o tutorial final da 3:34 — Dez Segundos Roubados no vazio carmesim')]) },
      depois: L([
        ['Vigilante', 'Eu nunca vi isso: você chegar aqui com alguém do lado.'],
        ['Vigilante', 'Na luta, não olha pra mim. Olha pra eles.'],
        ['Vigilante', 'Perímetro sob vigilância.'],
      ]),
    },
    28: {
      antes: L([
        tela('o telhado da escola flutuando num céu de relógios parados, com as janelas do quarto do T em volta.'),
        tela('A Ansiedade → A Raiva → A Culpa → O Silêncio → O Esquecimento → A Solidão. 3 vidas no total para todas.'),
      ]),
      depois: L([
        tela('as sombras não somem: sentam no chão do telhado, cansadas, olhando a cidade junto com T.'),
        ['T', 'Vocês não vão embora, né?'],
        ['Sombras', 'Não. Mas agora a gente anda atrás de você, não na frente.'],
        ['T', 'Não é bug de vocês.'],
      ]),
    },
    29: {
      antes: L([
        tela('Quarto 3:33 Infinito. O celular flutua no centro, vibrando.'),
        ['Hora Morta', 'Quadringentésima décima terceira. Bem-vindo de volta.'],
        ['T', 'Eu lembro de você agora.'],
        ['Hora Morta', 'Eu sou o minuto em que você não atendeu. Eu levei ele. E levei a lembrança, de presente.'],
        ['Hora Morta', 'Aqui ele ainda pergunta do boné toda manhã. Lá fora, a cadeira tá vazia. Fica.'],
        ['T', 'Se eu ficar, eu perco ele de novo todo dia.'],
      ]),
      depois: [],
    },
    30: {
      antes: L([
        tela('Terminal ao nascer do sol de verdade. Relógio com ponteiros. Letreiro do ônibus: 001. Pó passando dourado pela luz, sem chiado.'),
        ['Dev Sênior', 'Ô, garoto. Não precisa ligar de volta, não. Tô bem. Só... a oficina fica grande demais de madrugada. Queria ouvir alguém que entende de bug.'],
        ['Dev Sênior', 'Ei. Se um dia for você quem não conseguir dormir, liga pra alguém, tá? Não fica sozinho com o bug.'],
        ['Dev Sênior', 'Experiência conta.'],
        tela('Silêncio. O T guarda o celular. Os amigos chegam um a um.'),
        ['Jess', 'T? Você tá sem a máscara.'],
        ['T', 'Tô.'],
        ['Jess', 'Reaberto. Dessa vez a gente resolve junto.'],
        ['Lzin', 'Não vou nem gravar. Essa é só nossa.'],
        ['Kauê', 'Treino amanhã? Amanhã de verdade?'],
        ['Dante', 'Sente o cheiro? É só café. Às vezes é só café.'],
        ['Urbano', 'O chão parou. Agora anda em cima dele.'],
        ['Lyra', 'Laço encerrado. Saída: indefinida. ...Gostei.'],
        ['Dev Veterano', 'Fim do plantão...'],
        ['Dev Veterano', 'Hoje eu vou pra casa. A cadeira dele fica lá. A gente não tira.'],
        ['T', 'Outro ônibus. A mesma poça. ...Tudo bem.'],
        ['T', 'Não sei o que vem depois. Pela primeira vez, isso não me assusta tanto.'],
        tela('Luta livre: T × Lzin "pra live de verdade" — sem missão, não dá pra perder.'),
      ]),
      depois: L([
        tela('Créditos sobre fotos da oficina — as Polaroids coletadas aparecem no fim, com a cadeira vazia por último.'),
      ]),
    },
  };

  return {
    abertura: L([
      tela('Tela preta. Só o som de um celular vibrando em cima de madeira. Respiração curta.'),
      cel('3:33', '███ ██████'),
      tela('Um polegar se aproxima de ATENDER… treme… para a dois pixels.'),
      tela('A vibração para. Silêncio. Um sino, muito longe, toca uma vez.'),
      grande('5:59'),
      tela('Terminal de ônibus. Letreiro do ônibus: 412.'),
    ]),
    fases,
    /* Fase 29, no meio da luta (luta.js toca na hora certa) */
    chefe: {
      ligacao: { quem: 'Hora Morta', fala: 'Não atende. Vai doer.' },
      respira: { quem: 'T', fala: 'Respira fundo.' },
      amigos: [
        { quem: 'Jess', id: 'jess', fala: 'Tô aqui!' },
        { quem: 'Kauê', id: 'kaue', fala: 'Segura, campeão!' },
        { quem: 'Urbano', id: 'urbano', fala: 'Esse mundo vai tremer.' },
        { quem: 'Dante', id: 'dante', fala: 'ACENDE!' },
        { quem: 'Lzin', id: 'lzinn', fala: 'Sem câmera, mano. Só eu!' },
        { quem: 'Lyra', id: 'lyra', fala: 'Condição de parada: agora!' },
        { quem: 'Dev Veterano', id: 'dev-veterano', fala: 'As pistolas tão carregadas.' },
      ],
      vigilante: { quem: 'Vigilante', id: 'thl', fala: 'Ameaça neutralizada.' },
    },
    /* Fase 22: quem atende */
    ligacoes: [
      { quem: 'Jess', id: 'jess', fala: 'T? Tá tudo bem? ...Não precisa ter motivo pra ligar.' },
      { quem: 'Kauê', id: 'kaue', fala: 'Fala, campeão. Tô indo aí.' },
      { quem: 'Lzin', id: 'lzinn', fala: 'Sem câmera. Prometo.' },
      { quem: 'Dante', id: 'dante', fala: 'Tô acordado. Sempre tô, nessa hora.' },
    ],
    escolha: [
      tela('Tela preta. Duas opções: [TIRAR A MÁSCARA] / [FICAR].'),
    ],
    ficar: L([
      tela('Tela preta. O T solta o celular. Ele para de vibrar.'),
      ['Hora Morta', 'Boa escolha. Amanhã ele pergunta do boné de novo.'],
      ['T', '...Tá.'],
      tela('O T coloca a máscara. A rachadura se fecha sozinha — liso, perfeito, como novo. Isso é pior.'),
      grande('5:59'),
      tela('Terminal. Letreiro do ônibus: 414.'),
      ['Jess', 'Fechado como resolvido.'],
      ['T', 'Mesmo ônibus. Mesma poça.'],
      tela('Lá em cima, olhando para o T, um vulto sem máscara, de colete tático: o Vigilante — só que agora com o rosto do T, um pouco mais velho. Ele suspira.'),
      ['Vigilante', 'Perímetro sob vigilância.'],
      grande('O DIA RECOMEÇA.'),
    ]),
    mascara: L([
      tela('O T tira a máscara devagar. Ela não cai: ele a segura nas mãos, olha, e coloca em cima da cama. O boné fica.'),
      ['Hora Morta', 'Vai doer.'],
      ['T', 'Vai. É assim que eu sei que é real.'],
      tela('Ele aperta o play. A mensagem começa — mas antes da primeira palavra, o relógio-cabeça da Hora Morta treme.'),
      ['Hora Morta', '...E eu? Pra onde vai o minuto que ninguém atendeu?'],
      ['T', 'Fica comigo. Mas atrás. Não na frente.'],
      tela('O ponteiro treme. E anda.'),
      grande('3:34'),
      tela('A Hora Morta se desmancha em centenas de tiques de relógio que se espalham como vagalumes.'),
      ['NARRADOR', 'Três e trinta e quatro.'],
    ]),
    pos: L([
      tela('Quarto do T, noite calma. O T dorme. O relógio da parede passa de 3:33 para 3:34 sem nada acontecer. A máscara branca está numa prateleira.'),
      tela('Corte. Outro quarto, do outro lado da cidade. Uma jaqueta roxa com detalhes verdes pendurada na cadeira. Um celular vibra em cima de uma mesa cheia de post-its.'),
      cel('4:44', 'T'),
      tela('Uma mão com unhas pintadas de verde se aproxima do ATENDER… e para.'),
      tela('Um sino, muito longe, toca uma vez. Partículas brancas começam a flutuar no quarto.'),
      tela('De volta ao quarto do T: a máscara, sozinha na prateleira, vira lentamente o rosto para a janela.'),
      grande('Toda pessoa tem uma hora que não passa.'),
      grande('CAPÍTULO 1 COMPLETO — NOVOS CAPÍTULOS EM BREVE'),
    ]),
    cap2: 'Toda pessoa tem uma hora que não passa.',
    cap2Fim: 'Você atendeu. Outra pessoa ainda não.',
    coletaveis: [
      { id: 'R1', fase: 6, tipo: 'Recado', texto: 'Ô, garoto. Não precisa ligar de volta—' },
      { id: 'R2', fase: 9, tipo: 'Recado', texto: '...a oficina fica grande demais de madrugada...' },
      { id: 'R3', fase: 15, tipo: 'Recado', texto: '...Tô bem. Só...' },
      { id: 'R4', fase: 16, tipo: 'Recado', texto: '...queria ouvir alguém que entende de bug...' },
      { id: 'R5', fase: 21, tipo: 'Recado', texto: '...se um dia for você quem não conseguir dormir...' },
      { id: 'R6', fase: 26, tipo: 'Recado', texto: '...liga pra alguém, tá? Não fica sozinho com o—' },
      { id: 'B1', fase: 3, tipo: 'Bilhete', texto: 'T: respira antes do golpe. Golpe com pressa volta pra você.' },
      { id: 'B2', fase: 4, tipo: 'Bilhete', texto: 'Veterano: incêndio apagado não é motivo pra ficar de plantão pra sempre. Vai pra casa.' },
      { id: 'B3', fase: 7, tipo: 'Bilhete', texto: 'O Kauê ainda guarda as luvas daquele dia. Ele não tá esperando soco. Tá esperando você.' },
      { id: 'B4', fase: 11, tipo: 'Bilhete', texto: 'O Urbano esconde as mãos no bolso. Não pergunta. Só fica perto.' },
      { id: 'B5', fase: 16, tipo: 'Bilhete', texto: 'Memória é igual log: a gente apaga primeiro o que mais dói. E é o que mais faz falta depois.' },
      { id: 'B6', fase: 22, tipo: 'Bilhete', texto: "Liga. Mesmo que seja pra falar 'nada'." },
      { id: 'B7', fase: 25, tipo: 'Bilhete', texto: 'Equipe boa não é a que não quebra. É a que não deixa ninguém quebrar sozinho.' },
      { id: 'B8', fase: 19, tipo: 'Bilhete', texto: 'Pânico passa. Parece que não, mas passa. Eu espero com você.' },
      { id: 'F1', fase: 5, tipo: 'Foto', texto: '1º deploy do T. Quebrou tudo. Orgulho.' },
      { id: 'F2', fase: 8, tipo: 'Foto', texto: 'Pra quem não voltou. 2:17.' },
      { id: 'F3', fase: 13, tipo: 'Foto', texto: 'Leia até entender. Depois, viva sem entender.' },
      { id: 'F4', fase: 20, tipo: 'Foto', texto: 'Quem é esse cara no teu telhado? Parece você daqui uns anos, kkk.' },
      { id: 'F5', fase: 28, tipo: 'Foto', texto: 'Ainda não sei onde você tá. Mas sei onde você ficava.' },
      { id: 'D1', fase: 1, tipo: 'Diário', texto: 'Dia 412. Mesmo ônibus. Escrevi isso ontem? Não lembro de ter escrito nada.' },
      { id: 'D2', fase: 2, tipo: 'Diário', texto: 'Hoje travei na fila. Todo mundo olhando como se soubesse. Ninguém sabe. Nem eu.' },
      { id: 'D3', fase: 24, tipo: 'Diário', texto: 'Tem uma noite que eu não consigo abrir. É como uma aba que trava quando eu clico.' },
      { id: 'D4', fase: 29, tipo: 'Diário', texto: 'Se eu ler isso de novo amanhã: atende.' },
    ],
  };
})();
