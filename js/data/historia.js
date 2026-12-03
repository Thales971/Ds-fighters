/* DS Fighters — MODO HISTORIA: "O Ultimo Deploy".
   8 capitulos. Cada um: cena antes (falas com retrato), a luta, e a cena depois.
   quem = id do lutador (retrato e nome) ou 'narrador'.
   eu = quem voce controla; contra = a CPU; mapa = id do palco; dif = 1..3 (CPU). */
const HISTORIA = {
  titulo: 'O Último Deploy',
  capitulos: [
    {
      id: 'faisca', titulo: 'Faísca', eu: 'emilio', contra: 'cracker', mapa: 'rua-centro-noite', dif: 1,
      linha: 'Seu brilho vai pagar a minha conta de luz.',
      antes: [
        { quem: 'narrador', txt: 'Nexo City, duas da manhã. As luzes da cidade piscam todas no mesmo ritmo, como se alguém estivesse puxando a energia pelos fios.' },
        { quem: 'emilio', txt: 'De novo esse pisca-pisca... e o meu peito esquentando junto. Tem alguém mexendo nas linhas.' },
        { quem: 'cracker', txt: 'Opa, achei o carregador portátil da cidade. Você brilha bonito no meu scanner, garoto.' },
        { quem: 'emilio', txt: 'Era você sugando a energia do bairro?' },
        { quem: 'cracker', txt: 'Eu só abro as portas. Quem bebe a energia mora bem mais fundo. Mas antes: me passa esse brilho aí.' },
      ],
      depois: [
        { quem: 'cracker', txt: 'Tá bom, tá bom! Os pacotes que eu desvio vão todos pra um endereço só... o Núcleo. Ninguém que foi lá voltou pra contar.' },
        { quem: 'emilio', txt: 'Então é pra lá que eu vou.' },
      ],
    },
    {
      id: 'rastro', titulo: 'Rastro', eu: 'emilio', contra: 'jess', mapa: 'corredor-datacenter', dif: 1,
      linha: 'Reproduzir, isolar, fechar.',
      antes: [
        { quem: 'narrador', txt: 'Seguindo o rastro dos pacotes, Emilio entra num datacenter que deveria estar desligado há anos.' },
        { quem: 'jess', txt: 'Parado. Consumo de energia anormal, comportamento estranho... você é o bug que eu caço há uma semana.' },
        { quem: 'emilio', txt: 'Eu não sou bug! Eu estou atrás do mesmo problema que você!' },
        { quem: 'jess', txt: 'Todo bug diz isso. Vou reproduzir, isolar e fechar.' },
      ],
      depois: [
        { quem: 'jess', txt: '...Seu padrão de energia é estável. O bug não é você. Meus logs apontam pra Fábrica de Builds.' },
        { quem: 'jess', txt: 'Cuidado lá dentro: tem gás no ar e alguém vigiando as esteiras.' },
      ],
    },
    {
      id: 'veneno', titulo: 'Veneno no Ar', eu: 'emilio', contra: 'larper', mapa: 'torneio-fabrica-de-builds', dif: 2,
      linha: 'Respira fundo. Ou melhor, não.',
      antes: [
        { quem: 'narrador', txt: 'Na Fábrica de Builds, as esteiras rodam sozinhas e o ar tem cheiro de solda... e de algo pior.' },
        { quem: 'larper', txt: 'Visitante. Respira fundo. ...Ou melhor, não.' },
        { quem: 'emilio', txt: 'Você está vigiando a fábrica pra quem?' },
        { quem: 'larper', txt: 'Pra quem paga em silêncio. O contrato veio do Núcleo: ninguém passa pela fábrica.' },
      ],
      depois: [
        { quem: 'larper', txt: 'Hm. Você aguenta toxina melhor que os outros. Leva isso: o mapa da Ponte do Cache.' },
        { quem: 'larper', txt: 'Do outro lado da ponte começa o caminho até a Fortaleza. E lá eu não entro.' },
      ],
    },
    {
      id: 'fixer', titulo: 'A Porta dos Fundos', eu: 'rafael', contra: 'captcha-guard', mapa: 'cyberpunk', dif: 2,
      linha: 'Selecione todas as imagens com semáforos.',
      antes: [
        { quem: 'narrador', txt: 'Enquanto isso, do outro lado da cidade, alguém tenta entrar no mesmo sistema por outro caminho.' },
        { quem: 'rafael', txt: 'Contrato simples: chegar na porta do Núcleo e abrir por dentro. O cliente é um garoto que brilha. Ele ainda nem sabe que me contratou.' },
        { quem: 'captcha-guard', txt: 'Selecione todas as imagens com semáforos.' },
        { quem: 'rafael', txt: 'Eu não vim fazer teste. Vim passar.' },
        { quem: 'captcha-guard', txt: 'Então prove que é humano.' },
      ],
      depois: [
        { quem: 'rafael', txt: 'Porta aberta. Agora o garoto tem um caminho.' },
        { quem: 'rafael', txt: 'E eu tenho uma dívida antiga pra cobrar do Núcleo.' },
      ],
    },
    {
      id: 'martelo', titulo: 'Martelada', eu: 'emilio', contra: 'kira', mapa: 'torneio-ponte-do-cache', dif: 2,
      linha: 'Aguenta uma martelada antes de falar.',
      antes: [
        { quem: 'narrador', txt: 'Na Ponte do Cache, a neblina guarda dados velhos que nunca foram apagados.' },
        { quem: 'kira', txt: 'Ninguém atravessa essa ponte. Da última vez que alguém foi pro Núcleo, a minha cidade inteira apagou.' },
        { quem: 'emilio', txt: 'Então você sabe o que tem lá. Eu vou pra desligar isso.' },
        { quem: 'kira', txt: 'Muita gente disse isso. Mostra que aguenta uma martelada antes.' },
      ],
      depois: [
        { quem: 'kira', txt: '...Você levantou todas as vezes.' },
        { quem: 'kira', txt: 'Tá. Eu vou junto até a Cidade Git. Depois disso, é com você.' },
      ],
    },
    {
      id: 'spec', titulo: 'A Especificação', eu: 'lyra', contra: 'hacker', mapa: 'biblioteca-noturna', dif: 2,
      linha: 'Quem lê demais, some.',
      antes: [
        { quem: 'narrador', txt: 'Na Biblioteca Noturna, Lyra lê a especificação do Núcleo procurando uma brecha.' },
        { quem: 'lyra', txt: 'Aqui: o Núcleo é um processo que nunca termina. Não dá pra derrubar... mas dá pra fazer ele esperar.' },
        { quem: 'hacker', txt: 'Fechando essa página. Quem lê demais, some.' },
        { quem: 'lyra', txt: 'Você é o rootkit que esconde o Núcleo dos logs.' },
        { quem: 'hacker', txt: 'E você é só mais uma aba aberta.' },
      ],
      depois: [
        { quem: 'lyra', txt: 'Achei. Uma promessa que nunca resolve: se o golpe certo chegar na hora certa, o Núcleo trava esperando.' },
        { quem: 'lyra', txt: 'Preciso avisar o garoto antes que ele chegue na Fortaleza.' },
      ],
    },
    {
      id: 'veterano', titulo: 'Último Teste', eu: 'emilio', contra: 'dev-senior', mapa: 'torneio-cidade-git', dif: 3,
      linha: 'Último teste antes de produção.',
      antes: [
        { quem: 'narrador', txt: 'Cidade Git Destruída. Conflitos de merge queimam em cada esquina.' },
        { quem: 'dev-senior', txt: 'Eu fiz o primeiro deploy do Núcleo, garoto. Há vinte anos. Ele devia proteger a cidade.' },
        { quem: 'emilio', txt: 'Ele está bebendo a energia de todo mundo!' },
        { quem: 'dev-senior', txt: 'Eu sei. E se você não aguenta comigo, não aguenta com ele. Último teste antes de produção.' },
      ],
      depois: [
        { quem: 'dev-senior', txt: 'Bom. Muito bom.' },
        { quem: 'dev-senior', txt: 'A Lyra mandou um recado: quando ele travar, não pare de bater. Vai. Termina o que eu comecei.' },
      ],
    },
    {
      id: 'nucleo', titulo: 'O Núcleo', eu: 'emilio', contra: 'kernor', mapa: 'torneio-fortaleza-do-dev', dif: 3, chefe: true,
      linha: 'Eu nunca termino.',
      antes: [
        { quem: 'narrador', txt: 'A Fortaleza do Dev. No centro, um colosso de pedra negra com uma auréola de luz. O olho vermelho se abre.' },
        { quem: 'kernor', txt: 'PROCESSO EM EXECUÇÃO. ENERGIA INSUFICIENTE. FONTE DETECTADA: VOCÊ.' },
        { quem: 'emilio', txt: 'Era isso o tempo todo... você precisa de mim pra continuar rodando.' },
        { quem: 'kernor', txt: 'TODO PROCESSO QUER CONTINUAR. EU NUNCA TERMINO.' },
        { quem: 'emilio', txt: 'Hoje termina.' },
      ],
      depois: [
        { quem: 'narrador', txt: 'O olho vermelho apaga. Pela primeira vez em vinte anos, o Núcleo recebe um sinal de encerramento... e obedece.' },
        { quem: 'emilio', txt: 'As luzes pararam de piscar.' },
        { quem: 'kira', txt: 'E a minha cidade acendeu de novo.' },
        { quem: 'dev-senior', txt: 'Último deploy concluído. Bom trabalho, garoto.' },
        { quem: 'narrador', txt: 'FIM. Obrigado por jogar O Último Deploy.' },
      ],
    },
  ],
};
