#!/usr/bin/env node
/* Gera js/data/kits-final.js: o estado FINAL de todos os kits (POWERS) e
   assinaturas (SIGNATURES) num arquivo so, a partir do que o jogo monta hoje
   carregando tudo na ordem do index.html.
   Rodado UMA vez (nov/2026) pra aposentar as camadas de remendo
   (powers-balance-v6..v13, balance-v14, kits-v15). Daqui pra frente o
   kits-final.js E a fonte: edite os numeros direto nele.
   Uso: node tools/bake_kits.cjs */
const fs = require('fs');
const path = require('path');
const { snapshot, ROOT } = require('./roster_snapshot.cjs');

const s = snapshot();
if (s.errors.filter((e) => !/events\.js/.test(e)).length) { console.error(s.errors); process.exit(1); }
const { FIGHTERS, POWERS, SIGNATURES } = s.data;
const nameOf = (id) => (FIGHTERS.find((f) => f.id === id) || {}).name || id;
const order = FIGHTERS.map((f) => f.id).filter((id) => POWERS[id]).concat(Object.keys(POWERS).filter((id) => !FIGHTERS.some((f) => f.id === id)));
const J = (v) => JSON.stringify(v);

let out = `/* DS Fighters — KITS FINAIS (gerado por tools/bake_kits.cjs em nov/2026).
   FONTE UNICA dos poderes (POWERS) e assinaturas (SIGNATURES) de todos os
   lutadores: dano, recarga, velocidade, efeitos, visual de cada poder.
   Pra mudar um poder, EDITE AQUI. Os arquivos fighters-*.js / powers-*.js
   ainda criam os lutadores, mas os numeros de poder deles sao substituidos
   por estes (o teste tools/kits_final_test.cjs garante que nada depois deste
   arquivo mexe nos kits). Forca/vida/velocidade: js/data/balance-final.js. */
const KITS_FINAL = {\n`;
for (const id of order) {
  const k = POWERS[id];
  out += `  /* ${nameOf(id)} */\n  ${J(id)}: {\n`;
  for (const key of Object.keys(k).filter((x) => x !== 'powers')) out += `    ${J(key)}: ${J(k[key])},\n`;
  out += `    "powers": [\n`;
  for (const p of k.powers || []) out += `      ${J(p)},\n`;
  out += `    ],\n`;
  if (SIGNATURES[id]) out += `    "signature": ${J(SIGNATURES[id])},\n`;
  out += `  },\n`;
}
out += `};
/* assinaturas de quem nao tem kit proprio aqui */
const SIGNATURES_FINAL_EXTRA = ${J(Object.fromEntries(Object.keys(SIGNATURES).filter((id) => !POWERS[id]).map((id) => [id, SIGNATURES[id]])))};
(() => {
  for (const [id, k] of Object.entries(KITS_FINAL)) {
    const { signature, ...kit } = JSON.parse(JSON.stringify(k));
    if (POWERS[id]) { for (const key of Object.keys(POWERS[id])) delete POWERS[id][key]; Object.assign(POWERS[id], kit); }
    else POWERS[id] = kit;
    if (signature) SIGNATURES[id] = signature;
  }
  for (const [id, sg] of Object.entries(SIGNATURES_FINAL_EXTRA)) SIGNATURES[id] = JSON.parse(JSON.stringify(sg));
})();
`;
fs.writeFileSync(path.join(ROOT, 'js/data/kits-final.js'), out);
console.log('ok js/data/kits-final.js', order.length, 'kits,', (out.length / 1024).toFixed(0), 'KB');
