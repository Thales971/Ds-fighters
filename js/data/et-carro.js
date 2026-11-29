/* DS Fighters — ET 1155: o carro dele na ultimate (nov/2026).
   "Debloat Total" continua montando o PC retro e explodindo o gabinete no
   rival; agora, junto, o sedan velho do ET entra pela tela por tras dele e
   atropela o oponente (dano, empurrao forte e lancamento).
   Arte: assets/fx/et-car.png, desenhada por tools/build_et_car.py.
   O atropelamento e tratado em fighter.js (case 'blast', p.car). */
(() => {
  if (typeof ART_SHEETS !== 'undefined') {
    ART_SHEETS['fx2:et-car'] = { src: 'assets/fx/et-car.png', size: 256, cols: 4, rows: 1, v: 'v99-etcar' };
  }
  /* o poder (p.car no Debloat Total) mora em js/data/kits-final.js */
})();
