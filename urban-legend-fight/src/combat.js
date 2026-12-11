/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   SHARED COMBAT SYSTEM (Browser + Authoritative Node.js Multiplayer Server)
   Supports all 6 legend projectile & blitz styles + VFX intensity toggle!
   ========================================================================= */

(function (root) {
  const ULF = (root.ULF = root.ULF || {});

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  class CombatSystem {
    constructor(opts = {}) {
      this.headless = Boolean(opts.headless);
      this.onEvent = opts.onEvent || null;
      this.vfxHigh =
        typeof window !== "undefined" && window.localStorage
          ? window.localStorage.getItem("ulf_vfx_high") !== "false"
          : true;

      this.projectiles = [];
      this.particles = [];
      this.rings = [];
      this.slashLines = [];
      this.popups = [];
      this.shakeTime = 0;
      this.shakeMagnitude = 0;
      this.hitStopTimer = 0;

      this.ultBannerTimer = 0;
      this.ultBannerText = "";
      this.ultBannerActor = "";
      this.screenFlashTimer = 0;
    }

    setVfxHigh(high) {
      this.vfxHigh = Boolean(high);
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("ulf_vfx_high", String(this.vfxHigh));
      }
    }

    reset() {
      this.projectiles = [];
      this.particles = [];
      this.rings = [];
      this.slashLines = [];
      this.popups = [];
      this.shakeTime = 0;
      this.shakeMagnitude = 0;
      this.hitStopTimer = 0;
      this.ultBannerTimer = 0;
      this.ultBannerText = "";
      this.ultBannerActor = "";
      this.screenFlashTimer = 0;
    }

    emitEvent(type, payload) {
      if (this.onEvent) this.onEvent(type, payload);
    }

    serializeProjectiles() {
      return this.projectiles.map((p) => ({
        kind: p.kind,
        isUltimate: p.isUltimate,
        x: Math.round(p.x),
        y: Math.round(p.y),
        facing: p.facing,
        w: p.w,
        h: p.h,
        age: Math.round(p.age * 100) / 100,
      }));
    }

    applyProjectileSnapshots(list) {
      this.projectiles = (list || []).map((p) => ({
        kind: p.kind,
        isUltimate: p.isUltimate,
        x: p.x,
        y: p.y,
        facing: p.facing,
        w: p.w,
        h: p.h,
        age: p.age,
      }));
    }

    triggerShake(magnitude, duration) {
      if (this.headless) return;
      const mult = this.vfxHigh ? 1 : 0.45;
      this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude * mult);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    triggerUltimateFlash(fighter, i18n) {
      const ultName =
        i18n && i18n.pick
          ? i18n.pick(fighter.charData.ultimate.name)
          : fighter.charData.ultimate.name["pt-BR"] || fighter.charData.ultimate.name;
      this.ultBannerActor = fighter.charData.name;
      this.ultBannerText = ultName;
      this.ultBannerTimer = 1.25;
      this.screenFlashTimer = 0.22;
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.14);
      this.triggerShake(6.5, 0.28);
      this.emitEvent("ult_flash", {
        charId: fighter.id,
        actor: fighter.charData.name,
        ultName,
        x: fighter.x,
        y: fighter.y,
      });
      this.spawnCastBurst(
        fighter.x,
        fighter.y - fighter.charData.physics.hurtboxH * 0.55,
        fighter.id,
        true
      );
    }

    getCameraOffset() {
      if (this.shakeTime <= 0) return { x: 0, y: 0 };
      return {
        x: Math.round((Math.random() * 2 - 1) * this.shakeMagnitude),
        y: Math.round((Math.random() * 2 - 1) * this.shakeMagnitude),
      };
    }

    _scaleCount(n) {
      return this.vfxHigh ? n : Math.max(2, Math.floor(n * 0.45));
    }

    spawnDust(x, y, count = 5) {
      if (this.headless) return;
      const c = this._scaleCount(count);
      for (let i = 0; i < c; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y - 1 - Math.random() * 3,
          vx: (Math.random() - 0.5) * 58,
          vy: -12 - Math.random() * 28,
          size: Math.random() > 0.5 ? 3 : 2,
          color: "#5c4d66",
          gravity: 40,
          life: 0.25 + Math.random() * 0.15,
        });
      }
    }

    spawnChargeSpark(x, y, hurtboxH, isMax) {
      if (this.headless) return;
      for (let i = 0; i < this._scaleCount(4); i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y - 4 - Math.random() * (hurtboxH * 0.7),
          vx: (Math.random() - 0.5) * 20,
          vy: -45 - Math.random() * 55,
          size: isMax ? 3 : 2,
          color: isMax ? "#ffd166" : i % 2 === 0 ? "#ff3853" : "#ffb703",
          gravity: -20,
          life: 0.24,
        });
      }
    }

    spawnHeavySwingVFX(x, groundY, isCharged, dir) {
      if (this.headless) return;
      const count = this._scaleCount(isCharged ? 14 : 8);
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: groundY - 2,
          vx: dir * (25 + Math.random() * 110) + (Math.random() - 0.5) * 40,
          vy: -35 - Math.random() * (isCharged ? 95 : 55),
          size: isCharged && i % 2 === 0 ? 3 : 2,
          color: isCharged
            ? i % 2 === 0
              ? "#ffd166"
              : "#ff2a44"
            : i % 2 === 0
              ? "#a38f9e"
              : "#ff3853",
          gravity: 280,
          life: 0.24 + Math.random() * 0.16,
        });
      }
      if (isCharged) this.triggerShake(4.5, 0.14);
    }

    spawnDashSpark(x, y, accentColor = "#ff2a44") {
      if (this.headless) return;
      for (let i = 0; i < this._scaleCount(4); i++) {
        this.particles.push({
          x,
          y: y - Math.random() * 18,
          vx: (Math.random() - 0.5) * 52,
          vy: -20 - Math.random() * 52,
          size: i === 0 ? 3 : 2,
          color: i === 0 ? "#ffffff" : accentColor,
          gravity: 110,
          life: 0.22 + Math.random() * 0.12,
        });
      }
    }

    spawnCastBurst(x, y, charId, isSuper = false) {
      if (this.headless) return;
      const colA = isSuper
        ? "#ffd166"
        : charId === "la_llorona"
          ? "#5ef2ff"
          : charId === "krampus"
            ? "#8ce8ff"
            : "#e8e2d9";
      const colB = charId === "la_llorona" ? "#36c5e8" : "#ff3853";
      const count = this._scaleCount(isSuper ? 18 : 10);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const spd = (isSuper ? 75 : 45) + Math.random() * 55;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: isSuper && i % 2 === 0 ? 3 : 2,
          color: i % 2 === 0 ? colA : colB,
          gravity: 0,
          life: isSuper ? 0.32 : 0.22,
        });
      }
    }

    spawnNightmareFinisherVFX(x, y) {
      if (this.headless) return;
      this.slashLines.push({ x, y, size: 44, life: 0.28, maxLife: 0.28, color: "#ffd166" });
      this.rings.push({
        x, y, radius: 6, maxRadius: 42, life: 0.28, maxLife: 0.28, hitType: "ultimate",
      });
    }

    spawnHitVFX(x, y, hitType, dir) {
      if (this.headless) return;
      const isUlt = hitType === "ultimate";
      const isCharged = hitType === "charged";
      const isHeavyOrSpec = hitType === "heavy" || hitType === "special" || isCharged || isUlt;

      const count = this._scaleCount(isUlt ? 26 : isCharged ? 22 : isHeavyOrSpec ? 16 : 10);
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x,
          y,
          vx:
            dir * (45 + Math.random() * (isCharged || isUlt ? 185 : 135)) +
            (Math.random() - 0.5) * 80,
          vy: -35 + (Math.random() - 0.5) * (isCharged || isUlt ? 175 : 135),
          size: isHeavyOrSpec && i % 3 === 0 ? 3 : 2,
          color:
            i % 3 === 0
              ? "#ffffff"
              : isCharged || isUlt
                ? i % 2 === 0
                  ? "#ffd166"
                  : "#ff2442"
                : "#ff3853",
          gravity: 260,
          life: 0.22 + Math.random() * 0.24,
        });
      }

      this.rings.push({
        x,
        y,
        radius: 4,
        maxRadius: isUlt ? 38 : isCharged ? 30 : isHeavyOrSpec ? 23 : 14,
        life: isUlt ? 0.28 : isHeavyOrSpec ? 0.21 : 0.14,
        maxLife: isUlt ? 0.28 : isHeavyOrSpec ? 0.21 : 0.14,
        hitType,
      });

      if (isHeavyOrSpec) {
        this.slashLines.push({
          x,
          y,
          size: isUlt ? 38 : isCharged ? 30 : 22,
          life: 0.18,
          maxLife: 0.18,
          color: isCharged || isUlt ? "#ffd166" : "#ff3853",
        });
      }
    }

    spawnDamagePopup(x, y, damage, hitType, i18n) {
      if (this.headless) return;
      const t = (k, fallback) => (i18n && i18n.t ? i18n.t(k) : fallback);
      let text = `-${damage}`;
      let color = "#ff4d63";
      if (hitType === "ultimate") {
        text = `-${damage}!! ${t("hudUltHit", "SUPREMO")}`;
        color = "#ffffff";
      } else if (hitType === "charged") {
        text = `-${damage}!! ${t("hudChargedHit", "CARREGADO")}`;
        color = "#ffd166";
      } else if (hitType === "heavy") {
        text = `-${damage}! ${t("hudHeavyHit", "PESADO")}`;
        color = "#ff9f1c";
      } else if (hitType === "special") {
        text = `-${damage}!`;
        color = "#ffd166";
      }

      this.popups.push({
        x,
        y,
        text,
        color,
        life: hitType === "charged" || hitType === "ultimate" ? 0.85 : 0.65,
      });
    }

    // Spawns themed projectiles for El Silbón, La Llorona, Krampus & Mothman!
    spawnProjectile(owner, kind, isUltimate = false) {
      const cfg = isUltimate ? owner.charData.ultimate : owner.charData.special;
      const isWater = kind === "WATER_WAVE" || kind === "WATER_TSUNAMI";
      const isFrost = kind === "FROST_AVALANCHE";
      const isOmen = kind === "OMEN_ORB" || kind === "OMEN_STORM";

      this.projectiles.push({
        kind,
        isUltimate,
        ownerSlot: owner.slotIndex,
        ownerRef: owner,
        x: owner.x + owner.facing * (isUltimate ? 28 : 22),
        y: isUltimate
          ? owner.y - 48
          : isWater
            ? owner.y - 22
            : isOmen
              ? owner.y - 44
              : owner.y - 35,
        startX: owner.x + owner.facing * 22,
        vx: owner.facing * cfg.projectileSpeed,
        facing: owner.facing,
        maxRange: cfg.projectileRange,
        w: isUltimate ? 54 : isWater ? 38 : isOmen ? 28 : 32,
        h: isUltimate ? 96 : isWater ? 38 : isOmen ? 34 : 52,
        damage: isUltimate ? cfg.pulseDamage : cfg.damage,
        pulsesRemaining: isUltimate ? cfg.maxPulses : 1,
        pulseCooldown: 0,
        kbX: cfg.knockbackX * owner.facing,
        kbY: cfg.knockbackY,
        age: 0,
        isFrost,
      });

      this.triggerShake(isUltimate ? 7.5 : 3.8, isUltimate ? 0.32 : 0.16);
    }

    update(dt, f1, f2, arena, audio, i18n) {
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        if (this.shakeTime === 0) this.shakeMagnitude = 0;
      }
      if (this.ultBannerTimer > 0) this.ultBannerTimer = Math.max(0, this.ultBannerTimer - dt);
      if (this.screenFlashTimer > 0) this.screenFlashTimer = Math.max(0, this.screenFlashTimer - dt);

      this._updateVFX(dt);

      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        return true;
      }

      // 1. Pushbox Separation
      if (!f1.isPhasingDash() && !f2.isPhasingDash() && f1.state !== "KO" && f2.state !== "KO") {
        const hb1 = f1.getHurtbox();
        const hb2 = f2.getHurtbox();
        if (rectsOverlap(hb1, hb2)) {
          const minDist = (hb1.w + hb2.w) * 0.46;
          const dx = f2.x - f1.x;
          const absDx = Math.abs(dx);
          if (absDx < minDist) {
            const push = (minDist - absDx) * 0.5;
            const dir = dx >= 0 ? 1 : -1;
            f1.x = Math.max(arena.leftBound + 12, f1.x - dir * push);
            f2.x = Math.min(arena.rightBound - 12, f2.x + dir * push);
          }
        }
      }

      // 2. Melee / Heavy / Dash / Blitz Hit Checks
      this._checkFighterAttack(f1, f2, audio, i18n);
      this._checkFighterAttack(f2, f1, audio, i18n);

      // 3. Projectiles (Sonic Waves, Water Waves, Omen Static Orbs, Frost Avalanche)
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.age += dt;
        p.x += p.vx * dt;
        if (p.pulseCooldown > 0) p.pulseCooldown -= dt;

        if (!this.headless && Math.random() < dt * (p.isUltimate ? 26 : 16)) {
          this.spawnDust(p.x, arena.groundY, p.isUltimate ? 2 : 1);
        }

        const target = p.ownerSlot === 0 ? f2 : f1;
        const projBox = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };

        if (
          target.state !== "KO" &&
          p.pulseCooldown <= 0 &&
          rectsOverlap(projBox, target.getHurtbox())
        ) {
          p.pulsesRemaining -= 1;
          const isFinalPulse = p.pulsesRemaining <= 0;
          const kbX = isFinalPulse ? p.kbX : p.kbX * 0.42;
          const kbY = isFinalPulse ? p.kbY : -40;

          this._registerHit(
            p.ownerRef,
            target,
            p.damage,
            kbX,
            kbY,
            p.isUltimate ? "ultimate" : "special",
            0.32,
            p.x,
            p.y,
            audio,
            i18n
          );

          if (isFinalPulse) {
            this.projectiles.splice(i, 1);
            continue;
          } else {
            p.pulseCooldown = 0.095;
          }
        }

        const traveled = Math.abs(p.x - p.startX);
        if (traveled >= p.maxRange || p.x < -36 || p.x > arena.width + 36) {
          this.projectiles.splice(i, 1);
        }
      }

      return false;
    }

    _checkFighterAttack(attacker, defender, audio, i18n) {
      if (attacker.hasHitThisAction || defender.state === "KO") return;
      const atkBox = attacker.getActiveAttackBox();
      if (!atkBox) return;

      const hurtBox = defender.getHurtbox();
      if (rectsOverlap(atkBox, hurtBox)) {
        attacker.hasHitThisAction = true;
        const hitX =
          (Math.max(atkBox.x, hurtBox.x) +
            Math.min(atkBox.x + atkBox.w, hurtBox.x + hurtBox.w)) *
          0.5;
        const hitY =
          (Math.max(atkBox.y, hurtBox.y) +
            Math.min(atkBox.y + atkBox.h, hurtBox.y + hurtBox.h)) *
          0.5;

        this._registerHit(
          attacker,
          defender,
          atkBox.damage,
          atkBox.kbX,
          atkBox.kbY,
          atkBox.hitType,
          atkBox.hitstun || 0.24,
          hitX,
          hitY,
          audio,
          i18n
        );
      }
    }

    _registerHit(attacker, defender, damage, kbX, kbY, hitType, hitstun, hitX, hitY, audio, i18n) {
      defender.takeDamage(damage, kbX, kbY, hitstun, audio);
      if (attacker) {
        attacker.totalDamageDealt += damage;
        if (hitType !== "ultimate") {
          const mult = hitType === "charged" ? 1.05 : hitType === "heavy" ? 0.95 : 0.85;
          attacker.gainUltimateMeter(damage * mult, audio);
        }
      }

      const isKO = defender.hp <= 0;
      const dir = kbX >= 0 ? 1 : -1;

      this.emitEvent("hit", {
        hitX: Math.round(hitX),
        hitY: Math.round(hitY),
        defenderX: Math.round(defender.x),
        defenderY: Math.round(defender.y - defender.charData.physics.hurtboxH - 10),
        damage,
        hitType,
        dir,
        isKO,
      });

      this.spawnHitVFX(hitX, hitY, isKO ? "ultimate" : hitType, dir);
      this.spawnDamagePopup(
        defender.x,
        defender.y - defender.charData.physics.hurtboxH - 10,
        damage,
        hitType,
        i18n
      );

      if (isKO) {
        this.hitStopTimer = 0.14;
        this.triggerShake(10, 0.38);
        if (audio) {
          audio.playHit("ultimate");
          audio.playKO();
        }
      } else if (hitType === "ultimate") {
        this.hitStopTimer = 0.095;
        this.triggerShake(8.5, 0.26);
        if (audio) audio.playHit("ultimate");
      } else if (hitType === "charged") {
        this.hitStopTimer = 0.11;
        this.triggerShake(8.0, 0.25);
        if (audio) audio.playHit("charged");
      } else if (hitType === "heavy" || hitType === "special") {
        this.hitStopTimer = 0.075;
        this.triggerShake(5.8, 0.2);
        if (audio) audio.playHit("heavy");
      } else {
        this.hitStopTimer = 0.045;
        this.triggerShake(3.2, 0.11);
        if (audio) audio.playHit("light");
      }
    }

    _updateVFX(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        const progress = 1 - r.life / r.maxLife;
        r.radius = 4 + (r.maxRadius - 4) * progress;
        if (r.life <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.slashLines.length - 1; i >= 0; i--) {
        this.slashLines[i].life -= dt;
        if (this.slashLines[i].life <= 0) this.slashLines.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 28 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    render(ctx) {
      if (!ULF.Sprites) return;
      const { px, drawPixelText } = ULF.Sprites;

      if (this.screenFlashTimer > 0 && this.vfxHigh) {
        ctx.fillStyle = "rgba(180, 16, 42, 0.26)";
        ctx.fillRect(0, 0, 480, 270);
      }

      // ---- 1. ALL CHARACTER PROJECTILES ----
      for (const p of this.projectiles) {
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.scale(p.facing, 1);
        const pulse = Math.round(Math.sin(p.age * 28) * 4);

        if (p.kind === "WATER_WAVE" || p.kind === "WATER_TSUNAMI") {
          // La Llorona spectral weeping river surge / deluge
          const h = p.isUltimate ? 44 : 18;
          px(ctx, 8, -h - pulse, 10, h * 2 + pulse * 2, "#36c5e8");
          px(ctx, 14, -h + 4, 5, h * 2 - 8, "#d9fcff");
          px(ctx, -6, -h + 6, 14, h * 2 - 8, "#1c8eb3");
          px(ctx, -18, -h + 12, 12, h * 2 - 14, "#0f5370");
          // Ghostly weeping soul eye inside wave
          px(ctx, -2, -6, 6, 6, "#d9fcff");
          px(ctx, 0, -4, 2, 2, "#061521");
        } else if (p.kind === "FROST_AVALANCHE") {
          // Krampus towering jagged glacial spikes & snow blizzard
          px(ctx, 10, -44, 10, 88, "#8ce8ff");
          px(ctx, 16, -34, 6, 78, "#ffffff");
          px(ctx, -6, -36, 14, 80, "#4ea8de");
          px(ctx, -20, -24, 12, 68, "#265c85");
          px(ctx, -4, -12 + pulse, 8, 8, "#ffd166"); // Glinting Alpine bell inside storm!
        } else if (p.kind === "OMEN_ORB" || p.kind === "OMEN_STORM") {
          // Mothman crimson hypnotic static orb / lightning pillar
          if (p.isUltimate) {
            px(ctx, 8, -46, 12, 92, "#ff1e38");
            px(ctx, 12, -42, 4, 84, "#ffffff");
            px(ctx, -8, -38 + pulse, 10, 76, "#b8183b");
            px(ctx, -22, -26 - pulse, 8, 52, "#ffd166");
          } else {
            px(ctx, -10, -10, 20, 20, "#9e1429");
            px(ctx, -7, -7, 14, 14, "#ff1e38");
            px(ctx, -3, -3, 6, 6, "#ffffff");
            px(ctx, -16, -2 + pulse, 10, 2, "#ffd166");
          }
        } else if (p.isUltimate) {
          // El Silbón THE FINAL WHISTLE tsunami
          px(ctx, 14, -44 - pulse, 8, 88 + pulse * 2, "#ff2442");
          px(ctx, 19, -38, 5, 76, "#ffffff");
          px(ctx, 8, -48, 8, 8, "#ffd166");
          px(ctx, 8, 40, 8, 8, "#ffd166");
          px(ctx, 0, -36 + pulse, 7, 72 - pulse * 2, "#ffd166");
          px(ctx, -14, -28, 6, 56, "#d91e36");
          const skY = Math.round(Math.sin(p.age * 18) * 6);
          px(ctx, -10, -8 + skY, 10, 9, "#dfd9c8");
          px(ctx, -8, -5 + skY, 2, 2, "#09060d");
          px(ctx, -3, -5 + skY, 2, 2, "#ff2442");
        } else {
          // El Silbón WHISTLE OF DOOM 7-note crimson sonic wave
          px(ctx, 8, -24 - pulse, 6, 48 + pulse * 2, "#ff2442");
          px(ctx, 12, -18, 4, 36, "#ffffff");
          px(ctx, -3, -17 + pulse, 5, 34 - pulse * 2, "#ff5c73");
          px(ctx, 0, -12, 3, 24, "#ffd166");
          px(ctx, -13, -12, 4, 24, "#9e1429");
          const n1 = -13 + Math.round(Math.sin(p.age * 16) * 5);
          px(ctx, -9, n1, 3, 3, "#ffffff");
          px(ctx, -7, n1 - 6, 1, 7, "#ffffff");
          px(ctx, -7, n1 - 6, 4, 2, "#ff3853");
        }
        ctx.restore();
      }

      // ---- 2. X-SLASH LINES ----
      for (const sl of this.slashLines) {
        const s = sl.size;
        for (let step = -s; step <= s; step += 3) {
          px(ctx, sl.x + step, sl.y + step, 3, 3, sl.color);
          px(ctx, sl.x + step, sl.y - step, 3, 3, "#ffffff");
        }
      }

      // ---- 3. RINGS & PARTICLES & POPUPS ----
      for (const r of this.rings) {
        const rad = Math.round(r.radius);
        const isBig = r.hitType === "charged" || r.hitType === "ultimate";
        ctx.strokeStyle = isBig ? "#ffd166" : "#ff3853";
        ctx.lineWidth = isBig ? 2 : 1;
        ctx.strokeRect(Math.round(r.x - rad), Math.round(r.y - rad), rad * 2, rad * 2);
      }

      for (const pt of this.particles) px(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);

      for (const pop of this.popups) {
        drawPixelText(ctx, pop.text, pop.x, pop.y, {
          scale: 1, align: "center", color: pop.color, shadow: "#000000",
        });
      }

      if (this.ultBannerTimer > 0) {
        px(ctx, 48, 66, 384, 22, "rgba(10, 5, 14, 0.9)");
        px(ctx, 48, 66, 384, 2, "#ffd166");
        px(ctx, 48, 86, 384, 2, "#ff2442");
        drawPixelText(ctx, `${this.ultBannerActor}: ${this.ultBannerText}!`, 240, 73, {
          scale: 1, align: "center", color: "#ffd166", shadow: "#000000",
        });
      }
    }
  }

  ULF.CombatSystem = CombatSystem;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { CombatSystem };
  }
})(typeof window !== "undefined" ? window : globalThis);
