/* DS Fighters — DEV VETERANO v2 (nov/2026): arte nova do dono (poses 15x4 e 5
   folhas de efeitos em arte-fonte/personagens/dev-veterano-v2) e kit refeito.
   Atlas: assets/abilities/dev-veterano.png (10 linhas, tools/build_devvet_fx.py)
     0 rajada da pistola  1 punho voando  2 corrente  3 granada caindo
     4 punho com rastro + onda (ult)  5 explosao  6 fumaca  7 aneis do soco
     8 impacto do tiro  9 estouro do punho  10 clarao na mao  11 punho carregando
     12 anel de corrente  13 chicote  14 estilhacos  15 esfera de energia  16 espiral
   Cada poder: lancamento (castRow) -> projetil (visualRow) -> acerto (impactRow,
   impactRow2), tudo com a arte do dono. */
(() => {
  const id = 'dev-veterano';
  for (const k of ['abil:' + id, 'fx2:' + id]) if (typeof ART_SHEETS !== 'undefined' && ART_SHEETS[k]) ART_SHEETS[k].rows = 17;
  /* os 5 poderes (danos, castRow/impactRow...) moram em js/data/kits-final.js */
})();
