# 🥊 DS FIGHTERS

Jogo de luta 2D arcade no navegador — pixel art, JS/HTML/CSS puro, **sem engine**.

▶️ **Jogar agora:** <https://ds-fighters.vercel.app>

🖥️ **No PC, pelo instalador:** [Baixar para PC](https://github.com/Thales971/Ds-fighters/releases/latest) (o botão também fica na tela de título, no computador, fora do celular e fora do .exe).

A tela de título conta os lutadores e as arenas direto de `FIGHTERS` e `STAGE_LIST`. Nesta versão ela mostra **62 lutadores** e **116 arenas**. Não copie um número antigo para outro documento: a tela é a conta certa.

## ✨ O que tem no jogo

- **Modos:** Versus local (2 jogadores no mesmo teclado) ou contra CPU · 2×2 por equipes com troca · **Arcade "Torneio até o Chefe"** (Larper, Cyber Psicopata, Rafael, Dev Senior, Lyra, Nimbo e o chefe **Kernor**, com a trilha própria na luta final) · Survival · Morte Súbita · Treino com boneco configurável · Tutorial guiado · Regras personalizadas (rounds, tempo, vida infinita) · Online P2P até 4 jogadores · Torneio com chave (Redis na Vercel).
- **Arenas vivas:** cada uma tem **clima aleatório** (chuva com anéis no chão, tempestade com raio, nevasca, aurora boreal, eclipse solar, arco-íris, neblina, onda de calor, granizo, ventania, chuva de folhas, vagalumes, confete, fogos...), **fauna reagindo à luta** (pombos que fogem, gato que se assusta, peixes na água, morcegos à noite — sempre no bioma certo) e **mecânica própria** (maré alta, lava, baixa gravidade, raio, esteira, …).
- **Gráficos:** palcos com arte própria, iluminação com halos, vignette de drama, letterbox de cinema no round final, reflexo molhado no chão na chuva/maré, aberração cromática no golpe pesado/KO, qualidade gráfica (Baixo/Médio/Alto) e limite de FPS ajustável.
- **Progressão local:** perfil no navegador, conquistas, mascotes com bônus, skins e códigos secretos para desbloquear lutadores extras.

## 🎮 Controles

| Ação | Jogador 1 | Jogador 2 |
|---|---|---|
| Mover / pular / agachar | `WASD` | Setas |
| Soco / chute | Botão esquerdo / direito do mouse | `J` / `K` |
| Poderes 1–5 | `1` `2` `3` `4` `5` | Numpad `1`–`5` |
| Poderes 6–10 (só alguns lutadores) | `6` `7` `8` `9` `0` | Numpad `6`–`9`, `0` |
| Trocar de lutador (2×2) | `R` | `L` |
| Defender | Segurar para trás | Segurar para trás |
| Pausa | `Esc` ou `P` | — |

Também dá pra jogar no **controle (gamepad, padrão PS4)**. Na seleção: `WASD`/setas movem, `Enter` confirma, `Backspace` volta. No versus local, o jogador 2 entra apertando `J`.

## 🖥️ Versão para PC (.exe)

O jogo fica de três jeitos: celular pelo link, PC pelo link e PC pelo instalador. O .exe leva os mapas, os lutadores e o áudio dentro dele, então a luta local abre rápido e sem gastar a banda da Vercel. Torneio online, ranking e Supabase continuam indo para <https://ds-fighters.vercel.app>.

Para abrir a janela a partir do código:

```bash
npm install
npm run desktop
```

F11 alterna a tela cheia. Em Opções, "Janela sem borda" tira a barra do Windows. A simulação segue a 60 quadros por segundo e o desenho acompanha o monitor (120/144 Hz quando o limite de FPS está em "Sem limite").

### Lançar uma versão nova

A versão que o updater compara é a tag, não um número escrito à mão.

1. Com o código que deve ir para o PC já na `main` (ou na branch que você vai marcar).
2. Crie e envie a tag:

```bash
git tag v1.2.0
git push origin v1.2.0
```

3. O workflow **PC Windows** (`.github/workflows/desktop.yml`) roda no `windows-latest`, gera o instalador NSIS `DS-Fighters-Setup.exe` e publica o release com o `latest.yml`. Esse arquivo é o que o app consulta ao abrir.
4. Tag **sem hífen** (`v1.2.0`) é release estável. O botão "Baixar para PC" aponta para `releases/latest`, e o .exe já instalado baixa essa versão em segundo plano. Fora de uma luta, aparece "Nova versão pronta, reiniciar agora?".
5. Tag **com hífen** (`v1.2.0-beta.1`) sai como pré-release. O updater estável ignora, e `releases/latest` continua na última estável.

O app checa o GitHub ao abrir, baixa em silêncio e só pergunta quando a pessoa está no menu ou no título. Sem internet, ou se ainda não existe release, o jogo abre do mesmo jeito.

### Aviso do Windows (SmartScreen)

O instalador **não tem certificado de assinatura** (isso é pago, e este projeto não compra). Na primeira vez o Windows mostra "O Windows protegeu o seu PC". Dá para seguir em **Mais informações** → **Executar mesmo assim**. O atalho "DS Fighters" fica na área de trabalho e no menu Iniciar.

## ▶️ Rodar local

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

Sem build, sem dependências: é só servir os arquivos. (Nesse servidor local o torneio fica oculto, porque não existe a Function `/api`.)

## 🗂️ Estrutura

```
index.html          tela única; carrega os scripts na ordem certa
desktop/            janela Electron, splash, updater e o ícone do instalador
css/style.css       tema retrô (fonte Press Start 2P, painéis, animações)
js/engine/          game.js (loop/sim 60Hz + render), fighter.js, stage.js (palco+clima+fauna),
                    weather.js (16 climas), mechanics.js (mecânicas de arena), vfx.js, ai.js, net/
js/data/            lutadores, poderes, palcos, balanceamento, conquistas, mascotes (arquivos vN = expansões)
js/ui/              telas (menu, seleção, arenas, opções, HUD...), conta/login
js/core/            profile.js (progresso local + resgatar código), input.js, audio.js
assets/             sprites, mapas, climas, fauna, músicas, fx (pixel art gerada em tools/)
tools/              ~60 suítes de teste em Node (vm) + geradores de sprites/atlas
online-server/      servidor WebSocket opcional p/ online
api/                Functions Vercel (torneio com Redis)
docs/               CONTENT-PIPELINE.md: como adicionar lutador/arena/clima
```

## 🧪 Testes

```bash
for f in tools/*_test.cjs; do printf '%-32s ' "$f"; node "$f" 2>&1 | tail -1; done
```

Cada suite imprime `TUDO OK (N checks)`. Algumas suites legadas exigem `jsdom` (não instalado) ou têm falhas pré-existentes — rode no `main` para comparar.

## 🤫 Códigos secretos

 Existem códigos que desbloqueiam lutadores e mascotes secretos. Este README não lista os códigos. Eles estão na lógica de resgate do jogo, então quem lê o código-fonte consegue achá-los. A trilha do menu e duas de luta continuam em mp3. As outras faixas (cerca de cem, com nome em português) nascem no jogo a partir de tom, ritmo e BPM, sem arquivo pesado. Em Opções dá para ouvir e favoritar. Música do aparelho continua tendo prioridade.

## 🌐 Online, torneio e login

- **Online (salas até 4):** P2P via PeerJS, ou servidor WebSocket próprio em `online-server/`.
- **Torneio (2–32):** chave gravada em Redis (Upstash na Vercel). Sem Redis configurado, o menu explica o que falta em vez de quebrar. Detalhes em [HOSPEDAGEM.md](HOSPEDAGEM.md).
- **Login com Google:** Supabase; o jogo funciona 100% offline no navegador mesmo sem login. Guia em [SUPABASE.md](SUPABASE.md).

## 🚀 Deploy

Vercel, site estático: `vercel.json` com `framework: null` e sem build — cada push na `main` publica de novo. Variáveis de ambiente (Upstash/Supabase) só no painel da Vercel, nunca no código. Detalhes em [HOSPEDAGEM.md](HOSPEDAGEM.md).

## ➕ Como adicionar conteúdo

Lutador, arena, clima, poder, mascote, evento sazonal: passo a passo com testes em [docs/CONTENT-PIPELINE.md](docs/CONTENT-PIPELINE.md).

---

Arte, código e efeitos originais. Músicas do proprietário. Jogo gratuito. 🥊
