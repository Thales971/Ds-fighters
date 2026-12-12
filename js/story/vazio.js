/* Ultimate do T (3:34) e o gancho do Um Segundo à Frente.
   Números vêm do poder em STORY_KITS. Não altera o kit de ninguém mais. */
(function storyVoid() {
  if (typeof Game === 'undefined' || typeof Fighter === 'undefined') return;

  function voidCap(v) {
    if (!v || !v.foe) return 0;
    if (v.boss) return v.cap || 120;
    return Math.min(v.p.capAbs || 60, (v.p.capPct || 0.4) * v.foe.maxHp);
  }

  Game.prototype.openTimeVoid = function (owner, p, tgt) {
    const dist = tgt ? Math.abs(tgt.x - owner.x) : 9999;
    const faseC = tgt && (tgt.horaFase === 'C' || tgt._horaFase === 'C');
    const slot = (owner.cast && owner.cast.i != null) ? owner.cast.i : 4;
    const relock = (p.after && p.after.relock) || 1800;
    if (faseC) {
      owner.ultimate = Math.max(owner.ultimate, 50);
      if (this.floatText) this.floatText(tgt.x, tgt.y - 240, 'O TEMPO JÁ É MEU', '#b0142e');
      return;
    }
    const bloqueou = tgt && (tgt.blocking || tgt.state === 'block' || tgt.state === 'blockstun');
    const hit = tgt && tgt.alive && dist <= (p.range || 260) && !bloqueou;
    if (!hit) {
      owner.ultimate = Math.min(100, Math.round((p.whiffRefund || 0.4) * 100));
      owner.cd[slot] = Math.round(relock / 2);
      if (this.floatText) this.floatText(owner.x, owner.y - 220, 'ERROU O CORTE', '#eeeae0');
      return;
    }
    /* Chefe de verdade tem a barra de 2000. No versus a Hora Morta usa vida normal. */
    const boss = !!(tgt.maxHp >= 1500);
    const time = boss && p.boss ? p.boss.time : (p.time || 600);
    owner.cd[slot] = relock;
    if (p.startup) owner.addStatus('invuln', p.startup);
    this.timeVoid = {
      owner, foe: tgt, p, left: time, time, stored: 0, hits: 0,
      canBlock: !!(boss && p.boss && p.boss.canBlock),
      boss, cap: boss && p.boss ? p.boss.cap : null,
    };
    if (this.floatText) this.floatText((owner.x + tgt.x) / 2, 120, 'DEZ SEGUNDOS SÃO MEUS', '#b0142e');
    if (this.audio && this.audio.play) this.audio.play('ultimate');
    if (this.shake) this.shake(12);
  };

  Game.prototype.storeVoidHit = function (dmg) {
    const v = this.timeVoid;
    if (!v) return false;
    const scale = Math.max(v.p.comboFloor || 0.3, 1 - (v.p.comboDecay || 0.04) * v.hits);
    const piece = dmg * (v.p.storeMult || 0.6) * scale;
    v.stored += piece;
    v.hits += 1;
    if (this.floatText && v.foe) this.floatText(v.foe.x, v.foe.y - 180, '+' + Math.round(piece), '#9aa0b4');
    if (this.audio && this.audio.play) this.audio.play('punch');
    return true;
  };

  Game.prototype.tickTimeVoid = function () {
    const v = this.timeVoid;
    if (!v) return;
    /* Sair antes: o dono aperta de novo a ultimate (tecla já gasta — flag). */
    if (v.owner && v.owner._voidLeave) {
      v.left = 0;
      v.owner._voidLeave = false;
    }
    v.left -= 1;
    if (v.foe && v.foe.alive) v.foe.vx = 0;
    if (v.left > 0) return;
    this.resolveTimeVoid();
  };

  Game.prototype.resolveTimeVoid = function () {
    const v = this.timeVoid;
    this.timeVoid = null;
    if (!v || !v.foe || !v.foe.alive) return;
    let dmg = 0;
    if (v.hits > 0) dmg = Math.max(v.p.minDmg || 15, Math.min(voidCap(v), v.stored));
    if (dmg > 0) {
      v.foe.takeHit(dmg, {
        attacker: v.owner, height: 'unblockable', kx: 11, dirSign: v.owner.dir || 1,
        launch: -8, stun: 28, _voidPay: true, heavy: true,
      });
    }
    const add = (v.p.after && v.p.after.selfCdAdd) || 180;
    if (v.owner && v.owner.cd) v.owner.cd = v.owner.cd.map((c) => (c || 0) + add);
    const meter = (v.p.after && v.p.after.foeMeter) || 0.25;
    v.foe.ultimate = Math.min(100, (v.foe.ultimate || 0) + meter * 100);
    v.foe.voidImmuneUntil = (v.foe.frame || 0) + ((v.p.after && v.p.after.foeImmune) || 600);
    if (this.floatText) this.floatText(v.foe.x, v.foe.y - 230, dmg > 0 ? ('ESTALO ' + Math.round(dmg)) : 'O TEMPO VOLTA', '#fff');
    if (this.shake) this.shake(10);
    if (this.audio && this.audio.play) this.audio.play('heavy');
  };

  Game.prototype.drawTimeVoid = function (ctx, W, H) {
    if (!this._voidImg && typeof Image !== 'undefined') {
      const img = new Image();
      const src = 'assets/story/vazio.jpg';
      img.src = (typeof assetUrl === 'function') ? assetUrl(src) : src;
      this._voidImg = img;
    }
    const img = this._voidImg;
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, W, H);
    else {
      ctx.fillStyle = '#2a0614';
      ctx.fillRect(0, 0, W, H);
    }
  };

  Game.prototype.drawTimeVoidHud = function (ctx, W) {
    const v = this.timeVoid;
    if (!v || v.left <= 0) return;
    const sec = Math.max(1, Math.ceil(v.left / 60));
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(W / 2 - 78, 16, 156, 58);
    ctx.strokeStyle = sec <= 3 ? '#ff3355' : '#6fe0ff';
    ctx.strokeRect(W / 2 - 78, 16, 156, 58);
    const suave = this.reduced || (typeof Profile !== 'undefined' && Profile.data && Profile.data.settings && Profile.data.settings.shake === false);
    ctx.fillStyle = sec <= 3 && !suave ? '#ff3355' : '#eeeae0';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(sec), W / 2, 46);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#9aa0b4';
    ctx.fillText('+' + Math.round(v.stored), W / 2, 66);
    ctx.restore();
  };

  Fighter.prototype.noteForesight = function () {
    const foe = this.enemy();
    if (!foe || !foe.foresight || foe.foresight.t <= 0 || foe.foresight.ghost) return;
    foe.foresight.ghost = { x: this.x + this.dir * 48, y: this.y };
    const boss = !!(this.maxHp >= 1500);
    this._fsDelay = boss ? foe.foresight.bossDelay : foe.foresight.delay;
    if (this.game && this.game.floatText) this.game.floatText(foe.x, foe.y - 210, 'FANTASMA', '#8a5bff');
  };
})();
