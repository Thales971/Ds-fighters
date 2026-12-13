/* ============================================================
   TABELA UNICA DE BALANCEAMENTO (nov/2026, PR 127)
   Os numeros FINAIS de cada lutador normal: forca (dano), vida, velocidade,
   peso e ganho de medidor. Antes, cada valor passava por varias camadas
   (fighters*.js -> powers-balance-v6..v13 -> balance-v14 FORCA/AJUSTE/DANO)
   e ninguem sabia o numero real. Agora: quer mexer num lutador, mexe AQUI.
   Os de codigo (secretos) nao entram. As habilidades (dano de cada golpe)
   continuam nos arquivos de kit; o relatorio delas sai com:
     node tools/balance_snapshot.cjs --kits
   Primeira versao gerada por tools/balance_snapshot.cjs (le o resultado das
   camadas antigas). Depois de editar a mao, NAO rode o gerador de novo: ele
   sobrescreve a tabela com o resultado das camadas antigas. O relatorio de
   dano das habilidades (--kits) so le, nao grava, com --so-relatorio.
   ============================================================ */
/* nov/2026: buff medido por simulacao (tools/balance_sim.cjs --vs normal, 3 sementes)
   Rafael x1.10, Hana x1.10, Titan x1.05, Dandara x1.04, Lobao x1.05, Kira x1.05, Yumi/Ada/Kael/Tracy x1.03; depois ET x1.12 (+ carro na ultimate),
   Omni x1.08, Kairo x1.03 (x1.08 passou de 60%), Mira x1.05, Kauê x1.04, Cromo x1.02 (forca e vida):
   antes 37-43% de vitoria, depois ~48-53%. */
/* dez/2026 (pedido do dono, simulacao no elenco inteiro): Dante x1.23, Milena x1.14,
   Ícaro x1.09, Meta x1.08, Vigilante x1.08 (eram 34-40%, ficaram 50-54%); Lyra x1.07,
   Rafael x1.07, ET x1.05, Omni x1.05, Dev Senior x1.03, Jess x1.02, Kairo x1.02
   (todos 50-59%). Felipinho x1.12 + dano do kit (kits-final.js): 64% -> 81% contra
   os normais, empatado com Dolynho e Maximilian entre os secretos. */
/* dez/2026 (2a rodada, pedido do dono, cada um testado sozinho contra todos os
   normais em 648 lutas): Tracy x1.13, Larper x1.11, Miko x1.10, Ciberpsicopata x1.10,
   Kuno x1.09, Dev Virado x1.08, Java x1.08, Grika x1.07, Lobao x1.07, Dev Veterano x1.06,
   Root x1.06, Nina x1.05, Xeon x1.05, Gemini x1.05, Dandara x1.04, Hana x1.03,
   Ponteiro x1.03 + soco/chute 8/12 (BALANCE_GOLPES). Eram 38-47%, ficaram 48-54%.
   Depois, com o elenco ja reforcado: Kage x1.06, Kira x1.04, Nimbo x1.03 (42-45% -> 48-51%). */
/* dez/2026 (3a rodada, pedido do dono: "Urbano bem ruinzinho, BHM fraco"): Urbano x1.05
   (50% -> ~60%) e BHM x1.06 (52% -> ~58%), medidos em 3 sementes contra todos os normais. */
/* dez/2026 (6 sementes x 6 lutas contra todos os normais): Jester x1.06, Gemini x1.025,
   Grika x1.02, Winx x0.985 na forca -> os quatro entre 49% e 50%. */
/* dez/2026 (Tomba o Trevoso entra; pedido do dono: "mais forte que o BHM e menos forte que a Lyra").
   10 sementes contra todos os normais, so na forca (a vida segue o tipo de corpo): a Lyra estava
   em 42% (abaixo do BHM) e levou x1.46 -> 62%; Tomba 57%, BHM 55%. Frente a frente (300 lutas
   cada): Tomba vence o BHM em 53% e perde da Lyra (48%). */
const BALANCE_FINAL = {
  'stack': { power: 2.52, hp: 154, speed: 1.24, weight: 1, meterRate: 1.4 }, /* ET 1155 */
  'gitmaster': { power: 1.839, hp: 140, speed: 1.24, weight: 0.92, meterRate: 1.3 }, /* KAGE COMMIT */
  'bughunter': { power: 2.394, hp: 154, speed: 1.18, weight: 0.98, meterRate: 1.28 }, /* TRACY (era LYRA TRACE, nome repetido com a LYRA) */
  'frontend': { power: 3.623, hp: 154, speed: 1.2, weight: 0.96, meterRate: 1.3 }, /* MIRA PIXEL */
  'backend': { power: 4.27, hp: 167, speed: 0.94, weight: 1.24, meterRate: 1.08 }, /* TITAN 500 */
  'devops': { power: 2.065, hp: 167, speed: 1.1, weight: 1.12, meterRate: 1.26 }, /* CID PIPE */
  'qa': { power: 4.102, hp: 154, speed: 1.1, weight: 1.04, meterRate: 1.18 }, /* ADA ASSERT */
  'scrum': { power: 1.352, hp: 154, speed: 1.24, weight: 0.96, meterRate: 1.38 }, /* KAIRO SPRINT */
  'fullstack': { power: 4.261, hp: 154, speed: 1.05, weight: 1, meterRate: 1.1 }, /* OMNI STACK */
  'kotlin': { power: 1.056, hp: 154, speed: 1.32, weight: 0.96, meterRate: 1.34 }, /* YUMI LAMBDA */
  'hacker': { power: 2.476, hp: 140, speed: 1.26, weight: 0.94, meterRate: 1.3 }, /* ROOT PHANTOM */
  'java': { power: 1.586, hp: 167, speed: 0.95, weight: 1.16, meterRate: 1.18 }, /* KAEL JVM */
  'merc': { power: 1.751, hp: 140, speed: 1.32, weight: 0.94, meterRate: 1.42 }, /* CROMO VX */
  'bhm': { power: 2.115, hp: 154, speed: 1.26, weight: 1.02, meterRate: 1.42 }, /* BHM NOIR */
  'gemini': { power: 0.667, hp: 154, speed: 1.26, weight: 1.04, meterRate: 1.42 }, /* GEMINI TWINBYTE */
  'meta': { power: 0.797, hp: 154, speed: 1.26, weight: 1.04, meterRate: 1.42 }, /* META */
  'mis': { power: 1.527, hp: 154, speed: 1.22, weight: 1, meterRate: 1.4 }, /* MIS, A BRASA MISTRAL */
  'dev-senior': { power: 0.625, hp: 155, speed: 1.08, weight: 1.12, meterRate: 1.38 }, /* DEV SENIOR, ENGENHEIRO DE NANOS */
  'urbano': { power: 1.671, hp: 167, speed: 1.1, weight: 1.2, meterRate: 1.36 }, /* URBANO TREMOR */
  'xeon': { power: 0.687, hp: 154, speed: 1.12, weight: 1.04, meterRate: 1.28 }, /* XEON */
  'qwen': { power: 0.311, hp: 133, speed: 1.14, weight: 0.98, meterRate: 1.28 }, /* QWEN ASTRA */
  'thl': { power: 1.427, hp: 167, speed: 1.1, weight: 1.1, meterRate: 1.44 }, /* VIGILANTE */
  'lobao': { power: 0.95, hp: 167, speed: 1, weight: 1.3, meterRate: 1.2 }, /* LOBÃO */
  'winx-exe': { power: 2.73, hp: 154, speed: 1.14, weight: 0.98, meterRate: 1.32 }, /* WINX.EXE */
  'dandara-query': { power: 2.402, hp: 154, speed: 1.2, weight: 1, meterRate: 1.38 }, /* DANDARA QUERY */
  'nina-vector': { power: 1.568, hp: 154, speed: 1.3, weight: 0.98, meterRate: 1.38 }, /* NINA VECTOR */
  'dev-veterano': { power: 1.665, hp: 167, speed: 1.14, weight: 1.14, meterRate: 1.4 }, /* DEV VETERANO */
  'hana': { power: 3.303, hp: 140, speed: 1.18, weight: 0.92, meterRate: 1.15 }, /* HANA */
  'cyber-psicopata': { power: 1.614, hp: 167, speed: 1.26, weight: 1.12, meterRate: 1.4 }, /* CYBER-PSICOPATA */
  'grika': { power: 2.218, hp: 154, speed: 1.16, weight: 1.02, meterRate: 1.36 }, /* GRIKA, A SONHADORA SOMBRIA */
  'guarda-digital': { power: 2.864, hp: 154, speed: 1.22, weight: 1.08, meterRate: 1.4 }, /* GUARDA DIGITAL */
  'engenheira-prompt': { power: 0.4, hp: 143, speed: 1.24, weight: 1.04, meterRate: 1.42 }, /* ENGENHEIRA DE PROMPT */
  'odette': { power: 0.826, hp: 154, speed: 1.22, weight: 1.06, meterRate: 1.42 }, /* ODETTE */
  'john-vibe': { power: 2.228, hp: 154, speed: 1.1, weight: 1.05, meterRate: 1.2 }, /* JOHN THE VIBE CODER */
  'nimbo': { power: 0.774, hp: 154, speed: 1.16, weight: 0.96, meterRate: 1.28 }, /* NIMBO */
  'icaro': { power: 0.389, hp: 131, speed: 1.16, weight: 1, meterRate: 1.34 }, /* ÍCARO */
  'dante': { power: 0.532, hp: 124, speed: 1.16, weight: 1.04, meterRate: 1.38 }, /* DANTE */
  'ponteiro': { power: 2.045, hp: 154, speed: 0.98, weight: 1, meterRate: 1.6 }, /* PONTEIRO */
  'lia': { power: 4.822, hp: 140, speed: 1.22, weight: 0.92, meterRate: 1.28 }, /* LIA */
  'nexo': { power: 4.342, hp: 154, speed: 1.06, weight: 1.04, meterRate: 1.12 }, /* NEXO */
  'kaue': { power: 0.655, hp: 150, speed: 1.28, weight: 1.08, meterRate: 1.5 }, /* KAUÊ */
  'jess': { power: 4.677, hp: 140, speed: 1.3, weight: 0.85, meterRate: 1.36 }, /* JESS */
  'dev-virado': { power: 2.962, hp: 140, speed: 1.55, weight: 0.82, meterRate: 1.15 }, /* DEV VIRADO */
  'milena': { power: 4.15, hp: 154, speed: 1.08, weight: 1, meterRate: 1.15 }, /* MILENA */
  'kira': { power: 2.433, hp: 167, speed: 0.95, weight: 1.25, meterRate: 1 }, /* KIRA */
  'cracker': { power: 2.419, hp: 140, speed: 1.12, weight: 0.95, meterRate: 1.1 }, /* CRACKER */
  'rafael': { power: 2.283, hp: 167, speed: 0.85, weight: 1.3, meterRate: 0.95 }, /* RAFAEL */
  'lyra': { power: 5.996, hp: 140, speed: 1.08, weight: 0.9, meterRate: 1.25 }, /* LYRA (dez/2026: forca x1.46, estava em 42% e o dono quer ela acima do Tomba) */
  'larper': { power: 4.183, hp: 154, speed: 1.16, weight: 0.98, meterRate: 1.2 }, /* LARPER */
  'jester': { power: 4.791, hp: 140, speed: 1.15, weight: 0.95, meterRate: 1.3 }, /* JESTER */
  'domador': { power: 2.707, hp: 167, speed: 1.02, weight: 1.12, meterRate: 1.15 }, /* DOMADOR */
  'miko': { power: 5.678, hp: 140, speed: 1.12, weight: 0.9, meterRate: 1.25 }, /* MIKO */
  'kuno': { power: 3.752, hp: 140, speed: 1.3, weight: 0.85, meterRate: 1.3 }, /* KUNO */
  'stella': { power: 4.217, hp: 140, speed: 1.15, weight: 0.88, meterRate: 1.3 }, /* STELLA */
  'captcha-guard': { power: 3.633, hp: 154, speed: 1.12, weight: 1.06, meterRate: 1.32 }, /* CAPTCHA GUARD (so com login: acima da media de proposito) */
  'lzinn': { power: 5.832, hp: 140, speed: 1.18, weight: 0.95, meterRate: 1.3 }, /* LZINN (dez/2026): ~59% de vitoria contra todos os normais (1.650 lutas, 5 sementes), alvo do dono 56-60% */
  'tomba': { power: 2.912, hp: 154, speed: 1.12, weight: 1.05, meterRate: 1.3 }, /* TOMBA O TREVOSO (dez/2026): pedido do dono, mais forte que o BHM e mais fraco que a Lyra */
};
/* secretos (fora do equilibrio dos normais de proposito): valores finais que
   antes ficavam espalhados nos remendos powers-balance-v6..v13 */
const BALANCE_FINAL_SECRETOS = {
  'du': { hp: 144, meterRate: 1.48, power: 1.58, speed: 1.1, weight: 1.22 },
  'iales': { hp: 166, meterRate: 2.7, power: 2.6, speed: 1.36, weight: 1.05 },
  'felipinho': { hp: 161, meterRate: 1.58, power: 1.814, speed: 1.26, weight: 1 },
};
/* AJUSTE FINAL (dez/2026): com vida e soco/chute por corpo, a FORCA das habilidades de
   cada um foi reajustada no simulador (12 rodadas, elenco inteiro, ~12 mil lutas cada) ate
   todos ficarem perto de 50% (Lzinn/Urbano/BHM/Captcha um pouco acima, de proposito).
   Quem tem kit muito forte (Ícaro, Engenheira, Dev Senior...) ficou com ate -20% de
   vida do tipo de corpo. A ult do Ícaro foi de 13,7s / dano x1,5 pra 8s / x1,3. */
/* TIPO DE CORPO (dez/2026, pedido do dono: "balanceia a vida e o dano de soco e
   chute de todos"). Pelo peso: leve <= 0.95, pesado >= 1.10, o resto medio.
   - VIDA no jogo (hp da tabela x3): leve 420, medio 462, pesado 500 (o hp de
     cada lutador na tabela acima segue isso: 140 / 154 / 167; kits muito fortes
     ficam com ate -20%)
   - SOCO/CHUTE: dano fixo por corpo, SEPARADO da forca (basicPower = 1);
     a forca (power) agora vale so pras habilidades */
const CORPO_DE = (w) => (w <= 0.95 ? 'leve' : w >= 1.10 ? 'pesado' : 'medio');
const BALANCE_CORPO = {
  leve: { hp: 140, punch: 11, kick: 17 },
  medio: { hp: 154, punch: 12, kick: 18 },
  pesado: { hp: 167, punch: 13, kick: 20 },
};
/* excecao por lutador (soco/chute), se um dia precisar: { id: { punch, kick } } */
const BALANCE_GOLPES = {};
(() => {
  for (const f of FIGHTERS) {
    const s = BALANCE_FINAL[f.id];
    if (s && f.stats && !f.secret) {
      Object.assign(f.stats, s);
      /* golpes normais pelo tipo de corpo, com forca basica 1 (nao seguem a forca das habilidades) */
      const c = BALANCE_CORPO[CORPO_DE(s.weight)];
      const gp = Object.assign({ punch: c.punch, kick: c.kick }, BALANCE_GOLPES[f.id] || {});
      f.stats.basicPower = 1;
      /* copia propria: alguns lutadores dividiam o MESMO objeto moves (ex.: Mis) */
      if (f.moves) { f.moves = Object.assign({}, f.moves); for (const k of ['punch', 'kick']) if (f.moves[k]) f.moves[k] = Object.assign({}, f.moves[k], { dmg: gp[k] }); }
    }
    const sx = BALANCE_FINAL_SECRETOS[f.id];
    if (sx && f.stats) Object.assign(f.stats, sx);
  }
})();
