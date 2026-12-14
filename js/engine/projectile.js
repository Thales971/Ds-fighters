/* ============================================================
   DS FIGHTERS — Entidades de combate.
   Projectile: tiro com sprite de habilidade (teleguiado, bumerangue, chão...).
   Strike: golpe atrasado em um ponto (pilar, meteoro, raio, perigo do mapa).
   Zone: área persistente no chão (ácido, mel).
   Wall: muralha que bloqueia projéteis inimigos.
   Coordenadas: y=0 é o chão, negativo é para cima.
   ============================================================ */
let ENTITY_SEQ = 1;

class Projectile {
  constructor(owner, p, opts = {}) {
    this.id = ENTITY_SEQ++;
    this.type = 'proj';
    this.owner = owner;
    this.p = p;
    this.fid = opts.fid || owner.kitOwnerId(p);
    this.key = p.visualSheet ? 'fx2:' + p.visualSheet : null;
    this.row = Number.isInteger(p.visualRow) ? p.visualRow : p.row;
    this.dir = owner.dir;
    const speed = (p.speed || 8) * (opts.speedMul || 1);
    const ang = opts.angle || 0;
    this.x = owner.x + owner.dir * 46;
    this.y = p.ground ? -34 : (opts.y != null ? opts.y : -96);
    this.vx = Math.cos(ang) * speed * owner.dir;
    this.vy = Math.sin(ang) * speed;
    if (p.arc) { this.vy = -9; this.vx = owner.dir * speed; }
    this.speed = speed;
    this.dmg = opts.dmg != null ? opts.dmg : p.dmg;
    this.hitsLeft = p.multiHit || 1;
    this.rehit = 0;
    this.age = 0;
    this.life = p.boomerang ? 110 : 220;
    this.dead = false;
    this.scale = opts.scale || (p.big ? 1.15 : 0.82);
    this.r = 34 * this.scale;
    this.seek = !!(p.seek || opts.seek);
    this.homing = opts.homing != null ? opts.homing : (p.homing || 0);
    this.target = opts.target || null;
    /* p.bounces (MIRA — Caixa de Layout): em arco, quica no chao N vezes antes de estourar */
    this.bouncesLeft = p.bounces || 0;
    /* p.hover (YUMI — Corrotinas, MIRA — @keyframes): fica parado no ar (suspend)
       e so depois mira e dispara no rival (resume) */
    this.hover = p.hover || 0;
  }
  /* p.split (KAGE — Shuriken de Branch, TRACY — Bug Report): o tiro se divide.
     split.at: no quadro N do voo; split.onHit: depois de acertar (os filhotes
     sobem, dao a volta e voltam teleguiados). Filho nao se divide de novo. */
  fork(game, afterHit) {
    const sp = this.p.split;
    if (!sp || this.child) return;
    const n = sp.n || 2;
    const childP = Object.assign({}, this.p, { split: null, multiHit: 1, bounces: 0, hover: 0 }, sp.stun != null ? { stun: sp.stun } : null);
    const speed = Math.max(6, Math.hypot(this.vx, this.vy) || this.speed);
    const base = afterHit ? -Math.PI / 2 - (Math.sign(this.vx || this.dir) < 0 ? 0 : 0) : Math.atan2(this.vy, this.vx);
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * (sp.spread || (afterHit ? 1.1 : 0.4));
      const c = new Projectile(this.owner, childP, { fid: this.fid, dmg: this.dmg * (sp.dmg || 0.5), scale: this.scale * (sp.scale || 0.8), homing: sp.homing != null ? sp.homing : this.homing, target: this.target });
      c.child = true;
      c.x = this.x; c.y = Math.min(-30, this.y);
      c.vx = Math.cos(base + off) * speed;
      c.vy = Math.sin(base + off) * speed;
      if (afterHit) c.rehit = sp.rehit || 16;
      c.life = sp.life || 120;
      game.projectiles.push(c);
    }
    game.spawnBurst(this.key || ('abil:' + this.fid), this.row, this.x, this.y, Math.sign(this.vx) || this.dir, 1.1);
    if (sp.label) game.floatText(this.x, this.y - 40, sp.label, sp.color || '#fff');
  }
  update(game) {
    this.age++;
    const tgt = this.target && this.target.alive ? this.target : game.enemyOf(this.owner);
    if (this.rehit > 0) this.rehit--;
    if (this.hover > 0) {
      if (this.age < this.hover) {
        this.vx *= 0.8; this.vy *= 0.8;
        this.y += Math.sin((this.age + this.id) * 0.35) * 0.9; /* boia no ar */
        if (this.age % 6 === 0 && game.spark) game.spark(this.x, this.y, '#fff');
        return;
      }
      if (this.age === this.hover && tgt) {
        const dx = tgt.x - this.x;
        const dy = (tgt.y - 90) - this.y;
        const d = Math.hypot(dx, dy) || 1;
        this.vx = (dx / d) * this.speed * 1.25;
        this.vy = (dy / d) * this.speed * 1.25;
        this.dir = Math.sign(this.vx) || this.dir;
        game.spawnBurst(this.key || ('abil:' + this.fid), this.row, this.x, this.y, this.dir, 0.8);
      }
    }
    if (this.p.split && !this.child && !this.p.split.onHit && this.age === (this.p.split.at || 16)) { this.dead = true; this.fork(game, false); return; }
    // auto aim: perseguição perfeita (seek) ou parcial (homing)
    if (tgt && (this.seek || this.homing) && !this.p.ground && !(this.p.boomerang && this.age > 40)) {
      const dx = tgt.x - this.x;
      const dy = (tgt.y - 90) - this.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = this.seek ? Math.max(this.speed, 7) * 1.15 : Math.hypot(this.vx, this.vy);
      const k = this.seek ? 0.35 : this.homing * 0.08;
      this.vx += ((dx / d) * sp - this.vx) * k;
      this.vy += ((dy / d) * sp - this.vy) * k;
    }
    if (this.p.boomerang && this.age > 40) {
      const dx = this.owner.x - this.x;
      const dy = (this.owner.y - 100) - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.vx += (dx / d) * 0.9;
      this.vy += (dy / d) * 0.9;
      if (d < 40 && this.age > 50) { this.dead = true; return; }
    }
    if (this.p.arc) {
      this.vy += 0.45;
      if (this.y >= -10 && this.vy > 0 && this.bouncesLeft > 0) {
        this.bouncesLeft--;
        this.y = -12;
        this.vy = -Math.max(6, Math.abs(this.vy) * 0.78);
        game.spawnBurst(this.key || ('abil:' + this.fid), this.row, this.x, -24, Math.sign(this.vx) || this.dir, 0.9);
        if (game.audio && game.audio.play) game.audio.play('neon', { vol: 0.35, gap: 60 });
      } else if (this.y >= -10) { this.explode(game); return; }
    }
    if (game.weather && game.weather.wind && !this.seek) this.vx += game.weather.wind * 0.02;
    this.x += this.vx;
    this.y += this.vy;
    if (this.p.ground) this.y = -34;
    if (this.y > -12 && !this.p.arc && !this.p.ground) this.y = -12;
    const bounce = game.stageDef && game.stageDef.mech === 'bounce';
    if (bounce && !this.bounced && (this.x < 10 || this.x > game.W - 10)) {
      this.vx = -this.vx;
      this.bounced = true;
      this.dmg *= 1.15;
      game.spawnBurst('arcane', 0, this.x, this.y);
    }
    if (this.age > this.life || this.x < -120 || this.x > game.W + 120 || this.y < -560) this.dead = true;
    if (!tgt || !tgt.alive || this.rehit > 0) return;
    for (const w of game.walls) {
      if (w.owner.team !== this.owner.team && Math.abs(this.x - w.x) < 40 && this.y > -w.h) {
        this.dead = true;
        game.spawnBurst('impact', 2, this.x, this.y);
        game.audio.block();
        return;
      }
    }
    const hb = tgt.hurtbox();
    const hit = this.x + this.r > hb.x && this.x - this.r < hb.x + hb.w && this.y + this.r > hb.y && this.y - this.r < hb.y + hb.h;
    if (!hit) return;
    if (tgt.has('reflect')) {
      this.owner = tgt;
      this.vx = -this.vx * 1.1;
      this.vy = -Math.abs(this.vy) * 0.3;
      this.dir = -this.dir;
      this.target = game.enemyOf(tgt);
      this.seek = false;
      this.homing = 0.4;
      this.age = Math.min(this.age, 40);
      game.spawnBurst('water', 2, this.x, this.y);
      game.audio.play('shield');
      game.floatText(tgt.x, tgt.y - 200, 'REFLETIDO!', '#7de0ff');
      return;
    }
    this.hitsLeft--;
    const p = this.p;
    const sign = Math.sign(this.vx || this.dir);
    const landed = tgt.takeHit(this.dmg / (p.multiHit || 1), {
      attacker: this.owner,
      kx: p.push || (p.heavy ? 7.5 : 5.5),
      dirSign: sign,
      stun: p.stun || (p.heavy ? 18 : 14),
      launch: this.hitsLeft <= 0 ? p.launch : 0,
      height: p.height || (p.ground ? 'low' : 'mid'),
      poison: p.poison, burn: p.burn, slow: p.slow, trap: p.trap, freeze: p.id === 'freeze',
      projectile: true, power: p,
      element: this.owner.elementOf(p),
      heavy: p.heavy,
    });
    if (p.heal) this.owner.heal(p.heal);
    game.spawnAbilityImpact(this.owner, p, this.x, this.y);
    /* so divide se o golpe entrou (esquiva, invulneravel ou null-safe nao dividem) */
    if (p.split && p.split.onHit && !this.child && landed !== false) { this.fork(game, true); this.dead = true; return; }
    /* passThrough (carro do ET): acerta uma vez e segue em frente ate sair da tela */
    if (this.hitsLeft <= 0 && p.passThrough) this.rehit = 9999;
    else if (this.hitsLeft <= 0) { this.dead = true; if (p.zone) this.explode(game); }
    else this.rehit = 9;
  }
  explode(game) {
    this.dead = true;
    /* DANTE: o impacto pode deixar uma zona de fogo persistente (p.zone). */
    const z = Object.assign({ fid: this.fid, key: this.key, row: this.row, x: this.x, w: 140, time: 150, dmg: 0.1, poison: this.p.poison, slow: 20 }, this.p.zone || {});
    game.zones.push(new Zone(this.owner, z));
    game.spawnAbilityImpact(this.owner, this.p, this.x, -20);
  }
  draw(ctx, game) {
    const frame = Math.floor(this.age / 4);
    const rot = this.p.boomerang ? this.age * 0.35 : 0;
    /* drawScale (opcional, por poder): so o desenho cresce, a area de acerto (r) nao
       muda — arte larga e baixa na celula (o trem do Lzinn) ficava miuda */
    const vs = this.scale * (this.p.drawScale || 1);
    const dir = Math.sign(this.vx) || this.dir;
    const key = this.key || ('abil:' + this.fid);
    /* RASTRO DE GLOW: fantasmas com fade + halo aditivo */
    if (!game.reduced) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 2; k++) {
        ctx.globalAlpha = 0.22 / k;
        Art.cell(ctx, key, this.row, frame, this.x - this.vx * 1.6 * k, this.y - this.vy * 1.6 * k, { scale: vs * (1 - k * 0.12), dir, rot, add: true });
      }
      ctx.globalAlpha = 0.15;
      const hg = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, 30 * this.scale);
      hg.addColorStop(0, 'rgba(255,235,200,0.85)');
      hg.addColorStop(1, 'rgba(255,235,200,0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(this.x, this.y, 30 * this.scale, 0, 6.3); ctx.fill();
      ctx.restore();
    }
    if (!game.reduced && !this.p.visualSheet) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      Art.cell(ctx, key, this.row, frame, this.x - this.vx * 2.4, this.y - this.vy * 2.4, { scale: vs * 0.9, dir, rot, add: true });
      ctx.restore();
    }
    Art.cell(ctx, key, this.row, frame, this.x, this.y, { scale: vs, dir, rot });
  }
}

class Strike {
  /* opts: x, delay, w, h, dmg, sheet {key,row,frames}, stun, launch, burn, poison, slow,
     label, warnColor, fromSky, scale, onHit, sound, shake, follow, unblockable */
  constructor(owner, opts) {
    this.id = ENTITY_SEQ++;
    this.type = 'strike';
    this.owner = owner;
    Object.assign(this, { delay: 20, w: 90, h: 200, dmg: 10, scale: 1.4, active: 8, duration: 22 }, opts);
    this.age = 0;
    this.dead = false;
    this.hit = new Set();
  }
  update(game) {
    this.age++;
    if (this.follow && this.age < this.delay && this.follow.alive) this.x += (this.follow.x - this.x) * 0.3;
    if (this.age === this.delay) {
      if (this.sound) game.audio.play(this.sound);
      if (this.shake) game.shake(this.shake);
    }
    const a = this.age - this.delay;
    if (a >= 0 && a < this.active) {
      for (const f of game.fighters()) {
        if (!f.alive || this.hit.has(f)) continue;
        if (this.owner && f.team === this.owner.team) continue;
        if (this.maxOwnerRange && this.owner && Math.abs(f.x - this.owner.x) > this.maxOwnerRange) continue;
        const hb = f.hurtbox();
        if (hb.x < this.x + this.w / 2 && hb.x + hb.w > this.x - this.w / 2 && hb.y < 0 && hb.y + hb.h > -this.h) {
          this.hit.add(f);
          const landed = f.takeHit(this.dmg, {
            attacker: this.owner, kx: this.kx || 3, dirSign: Math.sign(f.x - this.x) || 1,
            stun: this.stun || 18, launch: this.launch == null ? -6 : this.launch, height: this.unblockable ? 'unblockable' : 'mid',
            burn: this.burn, poison: this.poison, slow: this.slow, trap: this.trap, freeze: this.freeze, element: this.element, heavy: true,
            hazard: !this.owner, noScale: !this.owner, power: this.power, ability: !!this.owner,
          });
          if (landed && this.onHit) this.onHit(f, game);
        }
      }
    }
    if (a > this.duration) this.dead = true;
  }
  draw(ctx, game) {
    if (this.age < this.delay) {
      const k = this.age / this.delay;
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(this.age * 0.6);
      ctx.fillStyle = this.warnColor || '#ff3b30';
      ctx.beginPath();
      ctx.ellipse(this.x, -2, (this.w / 2) * (0.5 + k * 0.5), 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.fromSky) {
        ctx.globalAlpha = 0.16;
        ctx.fillRect(this.x - 2, -560, 4, 560);
      }
      ctx.restore();
      if (this.label) game.drawWarnLabel(ctx, this.x, this.label);
      return;
    }
    const a = this.age - this.delay;
    const s = this.sheet;
    if (!s) return;
    const n = s.frames || 4;
    const f = Math.min(n - 1, Math.floor(a / (this.duration / n)));
    const size = (ART_SHEETS[s.key] || { size: 64 }).size * this.scale;
    let y = -size / 2 + (s.dy || 0);
    if (this.fromSky) y -= Math.max(0, 240 - a * 40);
    Art.cell(ctx, s.key, s.row, f, this.x, y, { scale: this.scale, dir: this.dir || 1, sy: s.sy });
  }
}

class Zone {
  constructor(owner, opts) {
    this.id = ENTITY_SEQ++;
    this.type = 'zone';
    this.owner = owner;
    Object.assign(this, { x: 0, w: 160, time: 300, dmg: 0.1, slow: 0, burn: 0, poison: 0, fx: null, power: null, row: 0, fid: null, key: null }, opts);
    this.age = 0;
    this.dead = false;
  }
  update(game) {
    this.age++;
    if (this.age > this.time) { this.dead = true; return; }
    /* vx (XEON — Muralha de Fogo): a zona anda pela arena ate a parede */
    if (this.vx) {
      this.x += this.vx;
      if (this.x < 40 || this.x > game.W - 40) { this.x = Math.max(40, Math.min(game.W - 40, this.x)); this.vx = 0; }
    }
    for (const f of game.fighters()) {
      if (!f.alive || (this.owner && f.team === this.owner.team)) continue;
      if (Math.abs(f.x - this.x) < this.w / 2 && f.y > -20) {
        if (this.dmg && this.age % 6 === 0) {
          const heatwave = game.weather && game.weather.kind === 'heatwave' && this.owner && this.power && this.owner.weatherDmgMult;
          const climateScale = heatwave ? this.owner.weatherDmgMult(this.power, 'heatwave') : 1;
          f.chip(this.dmg * 6 * climateScale, this.owner);
        }
        if (this.slow) f.addStatus('slow', this.slow);
        if (this.burn && this.age % 20 === 0) f.addStatus('burn', this.burn, this.owner);
        if (this.poison && this.age % 30 === 0) f.addStatus('poison', this.poison, this.owner);
        /* chill no topo (crateras de gelo da YUMI) vale igual ao fx.chill */
        if (this.chill) f.addStatus('chill', this.chill);
        if (this.fx) {
          if (this.fx.chill) f.addStatus('chill', this.fx.chill);
          if (this.fx.shock && this.age % 20 === 0) f.addStatus('shock', this.fx.shock, this.owner); /* MIRA: cubo neon */
          if (this.fx.freeze && this.age % 8 === 0) f.addStatus('freeze', this.fx.freeze, this.owner); /* PONTEIRO: Ampulheta */
          if (this.fx.bleed) f.addStatus('bleed', this.fx.bleed, this.owner);
          if (this.fx.vuln) f.addStatus('vuln', this.fx.vuln);
          if (this.fx.lock) f.addStatus('locked', this.fx.lock);
          if (this.fx.paralyze && this.age % 12 === 0) f.addStatus('paralyze', this.fx.paralyze, this.owner);
          if (this.fx.meterSlow) f.addStatus('meterSlow', this.fx.meterSlow);
          if (this.fx.glitch && this.age % 18 === 0) f.addStatus('glitch', this.fx.glitch);
          if (this.fx.blind && this.age % 10 === 0) f.addStatus('blind', this.fx.blind); /* KUNO: bomba de fumaca */
        }
      }
    }
  }
  draw(ctx) {
    const fade = Math.min(1, (this.time - this.age) / 30);
    if (this.honey) {
      ctx.save();
      ctx.globalAlpha = 0.8 * fade;
      ctx.fillStyle = '#c98a10';
      ctx.beginPath();
      ctx.ellipse(this.x, -2, this.w / 2, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.ellipse(this.x - 10, -5, this.w / 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const key = this.key || ('abil:' + this.fid);
    const size = (ART_SHEETS[key] || { size: 128 }).size;
    const sc = this.w / size;
    const f = 1 + (Math.floor(this.age / 8) % 3);
    ctx.save();
    ctx.globalAlpha = 0.9 * fade;
    if (this.power && this.power.zoneTall) {
      /* zona em pe (CRACKER — Quarentena): a jaula envolve o lutador inteiro,
         apoiada no chao, em vez da mancha achatada padrao */
      const sy = this.power.zoneTall;
      Art.cell(ctx, key, this.row, f, this.x, -size * sc * sy / 2 + 6, { scale: sc, sy });
    } else {
      Art.cell(ctx, key, this.row, f, this.x, -size * sc * 0.25, {
        scale: sc,
        sy: 0.6,
      });
    }
    ctx.restore();
  }
}

class Wall {
  constructor(owner, opts) {
    this.id = ENTITY_SEQ++;
    this.type = 'wall';
    this.owner = owner;
    Object.assign(this, { x: 0, h: 170, time: 360, row: 2, fid: owner.def.id }, opts);
    this.age = 0;
    this.dead = false;
  }
  update(game) {
    this.age++;
    /* blast (OMNI — Monolito Perfeito): quando o tempo acaba, a muralha explode */
    if (this.blast && this.age === this.time - 1 && game && this.owner) {
      const b = this.blast;
      game.strikes.push(new Strike(this.owner, { x: this.x, delay: 2, w: b.w || 220, h: 320, dmg: b.dmg || 10, stun: 24, launch: -9, burn: b.burn || 0, sheet: { key: 'abil:' + this.fid, row: b.row != null ? b.row : this.row, frames: 4 }, scale: 2.4, power: b.power || null, sound: 'explosion', shake: 10, warnColor: b.color }));
      if (b.label) game.floatText(this.x, -260, b.label, b.color || '#fff');
    }
    if (this.age > this.time) this.dead = true;
    /* DANTE — Muralha de Chamas: queima e desacelera quem atravessa. */
    if (this.burn && game) {
      for (const f of game.fighters()) {
        if (!f.alive || (this.owner && f.team === this.owner.team)) continue;
        if (Math.abs(f.x - this.x) < 42) {
          f.addStatus('burn', this.burn, this.owner);
          if (this.slow) f.addStatus('slow', this.slow);
        }
      }
    }
  }
  draw(ctx) {
    const f = this.age < 12 ? Math.floor(this.age / 4) : 3;
    ctx.save();
    if (this.time - this.age < 30) ctx.globalAlpha = (this.time - this.age) / 30;
    Art.ability(ctx, this.fid, this.row, f, this.x, -80, { scale: 1.4, dir: this.owner.dir });
    ctx.restore();
  }
}
