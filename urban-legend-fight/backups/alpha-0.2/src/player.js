/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   FIGHTER ENTITY (Light, Heavy, Charged Heavy, Specials, Ultimate Meter & VFX)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const { px, drawPixelText, drawFighterSprite } = window.ULF.Sprites;

  class Fighter {
    constructor(charData, slotIndex, isAI = false) {
      this.charData = charData;
      this.id = charData.id;
      this.slotIndex = slotIndex; // 0 = P1, 1 = P2/CPU
      this.isAI = isAI;

      this.x = 120;
      this.y = 232;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;

      this.maxHp = charData.physics.maxHp;
      this.hp = this.maxHp;
      this.trailingHp = this.maxHp;

      // ALPHA 0.2: Ultimate Meter (0..100)
      this.maxUlt = 100;
      this.ultMeter = 0;
      this.ultReadyNotified = false;
      this.ultCooldownLock = 0;

      this.state = "IDLE";
      this.stateTimer = 0;
      this.animTime = 0;

      // Attack Cooldowns
      this.basicCooldown = 0;
      this.heavyCooldown = 0;
      this.heavyMaxCooldown = charData.heavyAttack.cooldown;
      this.specialCooldown = 0;
      this.specialMaxCooldown = charData.special.cooldown;

      // Heavy Charge State
      this.chargeTime = 0;
      this.chargeTickTimer = 0;
      this.currentHeavyCharged = false;
      this.currentChargeRatio = 0;

      // Ultimate Multi-Stage Tracking
      this.ultStage = 0;
      this.ultStageTime = 0;

      this.hasHitThisAction = false;
      this.hasSpawnedProjectile = false;
      this.flashTimer = 0;
      this.stepTimer = 0;
      this.afterimageTimer = 0;
      this.afterimages = [];
      this.totalDamageDealt = 0;
    }

    reset(x, groundY, facing) {
      this.x = x;
      this.y = groundY;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing;

      this.hp = this.maxHp;
      this.trailingHp = this.maxHp;

      this.ultMeter = 0;
      this.ultReadyNotified = false;
      this.ultCooldownLock = 0;

      this.state = "IDLE";
      this.stateTimer = 0;
      this.animTime = 0;

      this.basicCooldown = 0;
      this.heavyCooldown = 0;
      this.specialCooldown = 0;

      this.chargeTime = 0;
      this.chargeTickTimer = 0;
      this.currentHeavyCharged = false;
      this.currentChargeRatio = 0;

      this.ultStage = 0;
      this.ultStageTime = 0;

      this.hasHitThisAction = false;
      this.hasSpawnedProjectile = false;
      this.flashTimer = 0;
      this.afterimages = [];
      this.totalDamageDealt = 0;
    }

    gainUltimateMeter(amount, audio) {
      if (
        amount <= 0 ||
        this.state === "ULT_STARTUP" ||
        this.state === "ULT_ACTIVE" ||
        this.state === "KO"
      ) {
        return;
      }
      const prev = this.ultMeter;
      this.ultMeter = Math.min(this.maxUlt, this.ultMeter + amount);
      if (prev < this.maxUlt && this.ultMeter >= this.maxUlt && !this.ultReadyNotified) {
        this.ultReadyNotified = true;
        if (audio) audio.playUltimateReady();
      }
    }

    isGrounded(groundY) {
      return this.y >= groundY - 0.5 && this.vy >= 0;
    }

    isBusy() {
      return (
        this.state === "ATTACK_STARTUP" ||
        this.state === "ATTACK_ACTIVE" ||
        this.state === "ATTACK_RECOVERY" ||
        this.state === "HEAVY_CHARGE" ||
        this.state === "HEAVY_STARTUP" ||
        this.state === "HEAVY_ACTIVE" ||
        this.state === "HEAVY_RECOVERY" ||
        this.state === "SPECIAL_STARTUP" ||
        this.state === "SPECIAL_ACTIVE" ||
        this.state === "SPECIAL_RECOVERY" ||
        this.state === "ULT_STARTUP" ||
        this.state === "ULT_ACTIVE" ||
        this.state === "ULT_RECOVERY" ||
        this.state === "HITSTUN" ||
        this.state === "KO" ||
        this.state === "VICTORY"
      );
    }

    isPhasingDash() {
      return (
        (this.state === "SPECIAL_ACTIVE" &&
          this.charData.special.type === "PHANTOM_DASH") ||
        (this.state === "ULT_ACTIVE" &&
          this.charData.ultimate.type === "NIGHTMARE_RUSH")
      );
    }

    getHurtbox() {
      const w = this.charData.physics.hurtboxW;
      const h = this.charData.physics.hurtboxH;
      return {
        x: this.x - w / 2,
        y: this.y - h,
        w,
        h,
      };
    }

    getActiveAttackBox() {
      // 1. Light Attack
      if (this.state === "ATTACK_ACTIVE") {
        const hb = this.charData.basicAttack.hitbox;
        const x =
          this.facing === 1
            ? this.x + hb.offsetX
            : this.x - hb.offsetX - hb.width;
        return {
          x,
          y: this.y + hb.offsetY,
          w: hb.width,
          h: hb.height,
          damage: this.charData.basicAttack.damage,
          kbX: this.charData.basicAttack.knockbackX * this.facing,
          kbY: this.charData.basicAttack.knockbackY,
          hitType: "light",
          hitstun: 0.24,
        };
      }

      // 2. Heavy / Charged Heavy Attack
      if (this.state === "HEAVY_ACTIVE") {
        const hCfg = this.charData.heavyAttack;
        const hb = hCfg.hitbox;
        const extraReach = this.currentHeavyCharged ? 10 : 0;
        const width = hb.width + extraReach;
        const x =
          this.facing === 1
            ? this.x + hb.offsetX
            : this.x - hb.offsetX - width;

        const ratio = this.currentChargeRatio;
        const dmg = this.currentHeavyCharged
          ? Math.round(
              hCfg.damage + (hCfg.chargedDamage - hCfg.damage) * Math.max(0.5, ratio)
            )
          : hCfg.damage;
        const kbXMag = this.currentHeavyCharged
          ? hCfg.chargedKnockbackX
          : hCfg.knockbackX;
        const kbY = this.currentHeavyCharged
          ? hCfg.chargedKnockbackY
          : hCfg.knockbackY;

        return {
          x,
          y: this.y + hb.offsetY,
          w: width,
          h: hb.height,
          damage: dmg,
          kbX: kbXMag * this.facing,
          kbY,
          hitType: this.currentHeavyCharged ? "charged" : "heavy",
          hitstun: this.currentHeavyCharged ? 0.38 : 0.3,
        };
      }

      // 3. Special Ability (Teke Teke Supernatural Dash)
      if (
        this.state === "SPECIAL_ACTIVE" &&
        this.charData.special.type === "PHANTOM_DASH"
      ) {
        const hb = this.charData.special.hitbox;
        const x =
          this.facing === 1
            ? this.x + hb.offsetX
            : this.x - hb.offsetX - hb.width;
        return {
          x,
          y: this.y + hb.offsetY,
          w: hb.width,
          h: hb.height,
          damage: this.charData.special.damage,
          kbX: this.charData.special.knockbackX * this.facing,
          kbY: this.charData.special.knockbackY,
          hitType: "special",
          hitstun: 0.28,
        };
      }

      // 4. Ultimate Attack (Teke Teke Nightmare Rush 3-Stage Blitz)
      if (
        this.state === "ULT_ACTIVE" &&
        this.charData.ultimate.type === "NIGHTMARE_RUSH"
      ) {
        const uCfg = this.charData.ultimate;
        const hb = uCfg.hitbox;
        const x =
          this.facing === 1
            ? this.x + hb.offsetX
            : this.x - hb.offsetX - hb.width;
        const isFinisher = this.ultStage >= 2;
        return {
          x,
          y: this.y + hb.offsetY,
          w: hb.width,
          h: hb.height,
          damage: uCfg.stageDamages[this.ultStage] || 14,
          kbX: (isFinisher ? uCfg.knockbackX : 95) * this.facing,
          kbY: isFinisher ? uCfg.knockbackY : -55,
          hitType: isFinisher ? "ultimate" : "special",
          hitstun: isFinisher ? 0.42 : 0.26,
        };
      }

      return null;
    }

    applyInput(input, arena, opponent, audio, combat) {
      if (this.state === "KO" || this.state === "VICTORY") return;

      // Active Heavy Charge Hold / Release handling
      if (this.state === "HEAVY_CHARGE") {
        const hCfg = this.charData.heavyAttack;
        if (!input.heavyHeld || this.chargeTime >= hCfg.maxChargeTime) {
          this._releaseHeavyCharge(audio, combat);
        }
        return;
      }

      if (!this.isBusy() && opponent) {
        if (Math.abs(opponent.x - this.x) > 4) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
      }

      if (this.isBusy()) return;

      const grounded = this.isGrounded(arena.groundY);
      const speed = this.charData.physics.moveSpeed;

      // 1. ULTIMATE ATTACK (I / U — Requires 100% Ultimate Meter)
      if (
        input.ultimatePressed &&
        this.ultMeter >= this.maxUlt &&
        this.ultCooldownLock <= 0
      ) {
        this.ultMeter = 0;
        this.ultReadyNotified = false;
        this.ultCooldownLock = 2.0;
        this.state = "ULT_STARTUP";
        this.stateTimer = this.charData.ultimate.startup;
        this.ultStage = 0;
        this.ultStageTime = 0;
        this.hasHitThisAction = false;
        this.hasSpawnedProjectile = false;
        this.vx = 0;
        if (opponent && Math.abs(opponent.x - this.x) > 2) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        audio.playUltimate(this.id);
        combat.triggerUltimateFlash(this, this.charData.ultimate.name);
        return;
      }

      // 2. SPECIAL ABILITY (K)
      if (input.specialPressed && this.specialCooldown <= 0) {
        this.state = "SPECIAL_STARTUP";
        this.stateTimer = this.charData.special.startup;
        this.specialCooldown = this.charData.special.cooldown;
        this.hasHitThisAction = false;
        this.hasSpawnedProjectile = false;
        if (grounded) this.vx *= 0.25;
        if (opponent && Math.abs(opponent.x - this.x) > 2) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        audio.playSpecial(this.id);
        combat.spawnCastBurst(
          this.x,
          this.y - this.charData.physics.hurtboxH * 0.55,
          this.id,
          false
        );
        return;
      }

      // 3. HEAVY / CHARGED HEAVY ATTACK (L — Tap for Heavy, Hold to Charge!)
      if (input.heavyPressed && this.heavyCooldown <= 0) {
        this.state = "HEAVY_CHARGE";
        this.chargeTime = 0;
        this.chargeTickTimer = 0.05;
        this.currentHeavyCharged = false;
        this.currentChargeRatio = 0;
        this.hasHitThisAction = false;
        if (grounded) this.vx = 0;
        if (opponent && Math.abs(opponent.x - this.x) > 2) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        audio.playChargeTick(0);
        return;
      }

      // 4. LIGHT ATTACK (J)
      if (input.attackPressed && this.basicCooldown <= 0) {
        this.state = "ATTACK_STARTUP";
        this.stateTimer = this.charData.basicAttack.startup;
        this.basicCooldown = this.charData.basicAttack.cooldown;
        this.hasHitThisAction = false;
        if (grounded) {
          this.vx = this.facing * 42;
        }
        if (opponent && Math.abs(opponent.x - this.x) > 2) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        this.gainUltimateMeter(2, audio);
        audio.playBasicAttack(this.id);
        return;
      }

      // 5. JUMP (W)
      if (input.jumpPressed && grounded) {
        this.vy = this.charData.physics.jumpForce;
        this.y = arena.groundY - 1;
        this.state = "JUMP";
        audio.playJump(this.id);
        combat.spawnDust(this.x, arena.groundY, 5);
      }

      // 6. HORIZONTAL MOVE (A / D)
      let moveDir = 0;
      if (input.left) moveDir -= 1;
      if (input.right) moveDir += 1;

      if (moveDir !== 0) {
        this.vx = moveDir * speed;
        if (grounded && this.state !== "JUMP") {
          this.state = "WALK";
        }
      } else {
        if (grounded) {
          this.vx = 0;
          if (this.state === "WALK") this.state = "IDLE";
        } else {
          this.vx *= 0.92;
        }
      }
    }

    _releaseHeavyCharge(audio, combat) {
      const hCfg = this.charData.heavyAttack;
      this.currentChargeRatio = Math.min(1, this.chargeTime / hCfg.maxChargeTime);
      this.currentHeavyCharged = this.chargeTime >= hCfg.minChargeThreshold;

      this.state = "HEAVY_STARTUP";
      this.stateTimer = hCfg.startup;
      this.heavyMaxCooldown = this.currentHeavyCharged
        ? hCfg.chargedCooldown
        : hCfg.cooldown;
      this.heavyCooldown = this.heavyMaxCooldown;
      this.hasHitThisAction = false;

      // Forward power step during heavy strike
      this.vx = this.facing * (this.currentHeavyCharged ? 125 : 75);

      this.gainUltimateMeter(this.currentHeavyCharged ? 5 : 3, audio);
      audio.playHeavyAttack(this.id, this.currentHeavyCharged);

      if (this.currentHeavyCharged) {
        combat.spawnCastBurst(
          this.x,
          this.y - this.charData.physics.hurtboxH * 0.6,
          this.id,
          true
        );
      }
    }

    takeDamage(amount, kbX, kbY, hitstunDuration = 0.24, audio = null) {
      if (this.state === "KO") return;

      // Supernatural poise during Ultimate startup/execution: 50% damage reduction & uninterruptible
      const inUltimate =
        this.state === "ULT_STARTUP" || this.state === "ULT_ACTIVE";
      const finalDmg = inUltimate ? Math.max(1, Math.round(amount * 0.5)) : amount;

      this.hp = Math.max(0, this.hp - finalDmg);
      this.flashTimer = 0.11;

      // Defender builds comeback Ultimate Meter on taking damage
      this.gainUltimateMeter(finalDmg * 0.65, audio);

      if (this.hp <= 0) {
        this.hp = 0;
        this.vx = kbX;
        this.vy = kbY;
        this.state = "KO";
        this.stateTimer = 99;
        return;
      }

      if (!inUltimate) {
        // Interrupt charging if hit mid-charge (applies brief cooldown penalty)
        if (this.state === "HEAVY_CHARGE") {
          this.heavyCooldown = Math.max(this.heavyCooldown, 0.55);
          this.chargeTime = 0;
        }
        this.vx = kbX;
        this.vy = kbY;
        this.state = "HITSTUN";
        this.stateTimer = hitstunDuration;
      }
    }

    update(dt, arena, opponent, audio, combat) {
      this.animTime += dt;

      if (this.basicCooldown > 0) this.basicCooldown = Math.max(0, this.basicCooldown - dt);
      if (this.heavyCooldown > 0) this.heavyCooldown = Math.max(0, this.heavyCooldown - dt);
      if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
      if (this.ultCooldownLock > 0) this.ultCooldownLock = Math.max(0, this.ultCooldownLock - dt);
      if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

      if (this.trailingHp > this.hp) {
        this.trailingHp = Math.max(this.hp, this.trailingHp - 45 * dt);
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) {
          this.afterimages.splice(i, 1);
        }
      }

      // Accumulate Heavy Charge energy & emit charge sparks
      if (this.state === "HEAVY_CHARGE") {
        const hCfg = this.charData.heavyAttack;
        this.chargeTime += dt;
        const ratio = Math.min(1, this.chargeTime / hCfg.maxChargeTime);
        this.currentChargeRatio = ratio;

        this.chargeTickTimer -= dt;
        if (this.chargeTickTimer <= 0) {
          this.chargeTickTimer = 0.11;
          audio.playChargeTick(ratio);
          combat.spawnChargeSpark(
            this.x,
            this.y,
            this.charData.physics.hurtboxH,
            ratio >= 0.95
          );
        }
      }

      const groundedBefore = this.isGrounded(arena.groundY);

      if (this.stateTimer > 0 && this.state !== "KO" && this.state !== "HEAVY_CHARGE") {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this._advanceActionState(arena, opponent, audio, combat);
        }
      }

      // Active Special Mechanics (Enhanced Alpha 0.2 presentation)
      if (this.state === "SPECIAL_ACTIVE") {
        const spec = this.charData.special;
        if (spec.type === "SONIC_WAVE" && !this.hasSpawnedProjectile) {
          this.hasSpawnedProjectile = true;
          combat.spawnSonicWave(this, false);
        } else if (spec.type === "PHANTOM_DASH") {
          this.vx = this.facing * spec.dashSpeed;
          this.vy = 0;
          this._emitDashTrail(dt, combat, "#ff2a44");
        }
      }

      // Active Ultimate Mechanics (THE FINAL WHISTLE & NIGHTMARE RUSH)
      if (this.state === "ULT_ACTIVE") {
        const ult = this.charData.ultimate;
        if (ult.type === "FINAL_WHISTLE" && !this.hasSpawnedProjectile) {
          this.hasSpawnedProjectile = true;
          combat.spawnSonicWave(this, true);
        } else if (ult.type === "NIGHTMARE_RUSH") {
          this._updateNightmareRush(dt, opponent, audio, combat);
        }
      }

      if (this.state === "WALK" && groundedBefore) {
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          this.stepTimer = this.id === "teke_teke" ? 0.13 : 0.28;
          audio.playStep(this.id);
        }
      }

      if (!this.isGrounded(arena.groundY) || this.vy < 0) {
        this.vy += this.charData.physics.gravity * dt;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (this.y >= arena.groundY) {
        if (!groundedBefore && this.vy > 80) {
          combat.spawnDust(this.x, arena.groundY, 4);
        }
        this.y = arena.groundY;
        this.vy = 0;

        if (this.state === "JUMP") {
          this.state = "IDLE";
        }

        if (this.isBusy() && !this.isPhasingDash()) {
          const damping = Math.pow(0.0015, dt);
          this.vx *= damping;
          if (Math.abs(this.vx) < 4) this.vx = 0;
        }
      }

      const halfW = this.charData.physics.hurtboxW * 0.5;
      if (this.x < arena.leftBound + halfW) {
        this.x = arena.leftBound + halfW;
        if (this.vx < 0) this.vx = 0;
      }
      if (this.x > arena.rightBound - halfW) {
        this.x = arena.rightBound - halfW;
        if (this.vx > 0) this.vx = 0;
      }
    }

    _emitDashTrail(dt, combat, accentColor) {
      this.afterimageTimer -= dt;
      if (this.afterimageTimer <= 0) {
        this.afterimageTimer = 0.032;
        this.afterimages.push({
          x: this.x,
          y: this.y,
          facing: this.facing,
          time: this.animTime,
          life: 0.22,
          maxLife: 0.22,
          state: this.state,
        });
        combat.spawnDashSpark(this.x - this.facing * 12, this.y - 4, accentColor);
      }
    }

    _updateNightmareRush(dt, opponent, _audio, combat) {
      const ult = this.charData.ultimate;
      this.ultStageTime += dt;
      const targetStage = Math.min(2, Math.floor(this.ultStageTime / ult.stageDuration));

      if (targetStage !== this.ultStage) {
        this.ultStage = targetStage;
        this.hasHitThisAction = false;

        // Re-aim toward opponent for Stage 2 rebound blitz & Stage 3 severance finisher!
        if (opponent && Math.abs(opponent.x - this.x) > 3) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }

        if (this.ultStage === 2 && opponent) {
          // Stage 3 Finisher: snap into close striking distance & unleash giant crimson X-slash!
          const snapOffset = opponent.x >= this.x ? -26 : 26;
          this.x = Math.max(40, Math.min(440, opponent.x + snapOffset));
          this.facing = opponent.x >= this.x ? 1 : -1;
          combat.spawnNightmareFinisherVFX(opponent.x, opponent.y - 26);
        }
      }

      if (this.ultStage < 2) {
        this.vx = this.facing * ult.dashSpeed;
      } else {
        this.vx = this.facing * 180;
      }
      this.vy = 0;
      this._emitDashTrail(dt, combat, "#ffd166");
    }

    _advanceActionState(arena, opponent, _audio, combat) {
      const grounded = this.y >= arena.groundY - 0.5;
      switch (this.state) {
        case "ATTACK_STARTUP":
          this.state = "ATTACK_ACTIVE";
          this.stateTimer = this.charData.basicAttack.active;
          break;
        case "ATTACK_ACTIVE":
          this.state = "ATTACK_RECOVERY";
          this.stateTimer = this.charData.basicAttack.recovery;
          break;
        case "ATTACK_RECOVERY":
          this.state = grounded ? "IDLE" : "JUMP";
          this.stateTimer = 0;
          break;

        case "HEAVY_STARTUP":
          this.state = "HEAVY_ACTIVE";
          this.stateTimer = this.charData.heavyAttack.active;
          // Ground impact dust & heavy camera thud when Sack Crush / Scythe Cleave lands!
          combat.spawnHeavySwingVFX(
            this.x + this.facing * 38,
            arena.groundY,
            this.currentHeavyCharged,
            this.facing
          );
          break;
        case "HEAVY_ACTIVE":
          this.state = "HEAVY_RECOVERY";
          this.stateTimer = this.currentHeavyCharged
            ? this.charData.heavyAttack.chargedRecovery
            : this.charData.heavyAttack.recovery;
          break;
        case "HEAVY_RECOVERY":
          this.state = grounded ? "IDLE" : "JUMP";
          this.stateTimer = 0;
          this.currentHeavyCharged = false;
          this.currentChargeRatio = 0;
          break;

        case "SPECIAL_STARTUP":
          this.state = "SPECIAL_ACTIVE";
          this.stateTimer = this.charData.special.active;
          break;
        case "SPECIAL_ACTIVE":
          this.state = "SPECIAL_RECOVERY";
          this.stateTimer = this.charData.special.recovery;
          if (this.charData.special.type === "PHANTOM_DASH") {
            this.vx *= 0.25;
          }
          break;
        case "SPECIAL_RECOVERY":
          this.state = grounded ? "IDLE" : "JUMP";
          this.stateTimer = 0;
          break;

        case "ULT_STARTUP":
          this.state = "ULT_ACTIVE";
          this.stateTimer = this.charData.ultimate.active;
          this.ultStage = 0;
          this.ultStageTime = 0;
          if (opponent && Math.abs(opponent.x - this.x) > 2) {
            this.facing = opponent.x >= this.x ? 1 : -1;
          }
          break;
        case "ULT_ACTIVE":
          this.state = "ULT_RECOVERY";
          this.stateTimer = this.charData.ultimate.recovery;
          this.vx *= 0.2;
          break;
        case "ULT_RECOVERY":
        case "HITSTUN":
          this.state = grounded ? "IDLE" : "JUMP";
          this.stateTimer = 0;
          break;

        default:
          break;
      }
    }

    render(ctx) {
      // 1. Ghostly Dash / Ultimate Afterimages
      for (const ghost of this.afterimages) {
        const alpha = (ghost.life / ghost.maxLife) * 0.52;
        ctx.save();
        ctx.translate(Math.round(ghost.x), Math.round(ghost.y));
        drawFighterSprite(
          ctx,
          this.id,
          ghost.state || "SPECIAL_ACTIVE",
          ghost.time,
          ghost.facing,
          false,
          alpha
        );
        ctx.restore();
      }

      // 2. Main Fighter Sprite
      ctx.save();
      ctx.translate(Math.round(this.x), Math.round(this.y));
      drawFighterSprite(
        ctx,
        this.id,
        this.state,
        this.animTime,
        this.facing,
        this.flashTimer > 0,
        undefined,
        {
          chargeRatio: this.currentChargeRatio,
          isCharged: this.currentHeavyCharged,
        }
      );
      ctx.restore();

      // 3. Live Overhead Pixel Charge Gauge while holding Heavy [L]
      if (this.state === "HEAVY_CHARGE") {
        const barW = 28;
        const barH = 5;
        const bx = Math.round(this.x - barW / 2);
        const by = Math.round(this.y - this.charData.physics.hurtboxH - 16);
        const chargedReady =
          this.chargeTime >= this.charData.heavyAttack.minChargeThreshold;

        px(ctx, bx - 1, by - 1, barW + 2, barH + 2, "#000000");
        px(ctx, bx, by, barW, barH, "#1c1224");
        const fillW = Math.round((barW - 2) * this.currentChargeRatio);
        if (fillW > 0) {
          px(
            ctx,
            bx + 1,
            by + 1,
            fillW,
            barH - 2,
            chargedReady ? "#ffd166" : "#ff3853"
          );
        }
        if (chargedReady) {
          drawPixelText(
            ctx,
            this.currentChargeRatio >= 0.96 ? "MAX!" : "CHARGE!",
            this.x,
            by - 8,
            {
              scale: 1,
              align: "center",
              color: "#ffd166",
              shadow: "#000000",
            }
          );
        }
      }
    }
  }

  window.ULF.Fighter = Fighter;
})();
