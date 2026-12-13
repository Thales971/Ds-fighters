/* ============================================================
   DS FIGHTERS — o que a tela atual precisa baixar.
   O boot nao pede o elenco nem os mapas. Cada luta pede o lutador,
   o mapa, as camadas e as folhas de efeito daquela luta.
   Mapa de evento so entra no sorteio enquanto o evento esta no ar.
   ============================================================ */
const Loadout = {
  au(u) {
    return (typeof assetUrl === 'function' ? assetUrl : (x) => x)(u);
  },
  eventLive(id) {
    if (!id) return false;
    if (typeof Events === 'undefined' || !Events.active) return false;
    const ev = Events.active();
    return !!(ev && ev.id === id);
  },
  stageOk(s) {
    if (!s || !s.event) return true;
    return this.eventLive(s.event);
  },
  /* Arenas que o sorteio e a grade podem mostrar sem baixar festa fora de época. */
  pool() {
    const list = (typeof STAGE_LIST !== 'undefined' && STAGE_LIST) ? STAGE_LIST : [];
    const ok = list.filter((s) => this.stageOk(s));
    if (ok.length) return ok;
    const plain = list.filter((s) => !s.event);
    return plain.length ? plain : list;
  },
  /* folhas das formas transformadas (SpriteGen.SKIN_FORMS: Qwen Astra, Dev
     Senior nano, Icaro raposa, Tomba caveira) baixam junto com o lutador */
  withForms(ids) {
    const forms = (typeof SpriteGen !== 'undefined' && SpriteGen.SKIN_FORMS) || {};
    return (ids || []).reduce((acc, id) => acc.concat([id], forms[id] || []), []);
  },
  sheetsFor(ids) {
    const keys = [];
    const book = (typeof ART_SHEETS !== 'undefined') ? ART_SHEETS : null;
    if (!book) return keys;
    (ids || []).forEach((id) => {
      ['abil:' + id, 'fx2:' + id, 'fx2:' + id + '-fx', 'fx2:' + id + '-extra', 'fx2:' + id + '-hit', 'fx2:' + id + '-electric', 'fx2:' + id + '-moto', 'fx2:' + id + '-esp'].forEach((k) => {
        if (book[k]) keys.push(k);
      });
    });
    ['bichos', 'flora', 'torcida', 'fauna', 'pickups', 'pets', 'pitoco', 'fx2:firefly', 'fx2:impact'].forEach((k) => {
      if (book[k]) keys.push(k);
    });
    return keys;
  },
  urlsFor(ids, stage) {
    const urls = [];
    this.withForms(ids).forEach((id) => {
      if (id && typeof SpriteGen !== 'undefined') urls.push(SpriteGen.url(id));
    });
    if (typeof Art !== 'undefined') {
      this.sheetsFor(ids).forEach((k) => {
        const s = ART_SHEETS[k];
        if (s) urls.push(Art.url(s.src, s.v));
      });
    }
    if (typeof FX_LAYOUT !== 'undefined' && FX_LAYOUT.sheets) {
      Object.values(FX_LAYOUT.sheets).forEach((src) => urls.push(this.au(src)));
    }
    if (stage) {
      if (stage.image) urls.push(this.au(stage.image));
      if (stage.sheet) urls.push(this.au(stage.sheet));
      (stage.layers || []).forEach((l) => { if (l && l.src) urls.push(this.au(String(l.src))); });
    }
    ['assets/fx/rain-streaks.png', 'assets/fx/mare.png', 'assets/weather/petals.png', 'assets/weather/neon.png', 'assets/weather/snowflakes.png', 'assets/weather/leaf.png', 'assets/weather/spark.png', 'assets/pets/pitoco.png'].forEach((p) => urls.push(this.au(p)));
    return [...new Set(urls)];
  },
  /* Primeira luta atras do titulo: dois lutadores liberados e um mapa leve. */
  pickDemo() {
    const list = (typeof FIGHTERS !== 'undefined' && FIGHTERS) ? FIGHTERS : [];
    const open = list.filter((f) => f && f.id && f.id !== 'boneco-treino' && (typeof Profile === 'undefined' || !Profile.isUnlocked || Profile.isUnlocked(f.id)));
    const a = (open[0] && open[0].id) || (list[0] && list[0].id) || 'du';
    const b = (open[1] && open[1].id) || a;
    const pool = this.pool();
    const stage = pool.find((s) => s.id === 'treino-dojo') || pool.find((s) => s.image && !s.sheet && !s.event) || pool[0] || null;
    return { ids: [a, b], stage: stage };
  },
  begin(demo) {
    if (!demo) return;
    if (typeof SpriteGen !== 'undefined' && SpriteGen.load) SpriteGen.load(this.withForms(demo.ids || []));
    if (typeof Art !== 'undefined' && Art.load) Art.load(this.sheetsFor(demo.ids || []));
    if (typeof Fx !== 'undefined' && Fx.load) Fx.load();
  },
};
