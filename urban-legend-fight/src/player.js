/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   SHARED FIGHTER ENTITY (Browser + Authoritative Node.js Multiplayer Server)
   Supports all 6 legends, WALK/RUN/JUMP/FALL/LAND/KNOCKBACK/VICTORY/KO,
   Heavy/Charged Attacks, Specials & Ultimates!
   ========================================================================= */

(function (root) {
  const ULF = (root.ULF = root.ULF || {});

  const NOOP_AUDIO = {
    playUltimateReady() {},
    playUltimate() {},
    playSpecial() {},
    playChargeTick() {},
    playHeavyAttack() {},
    playBasicAttack() {},
    playJump() {},
    playStep() {},
    playHit() {},
    playKO() {},
  };

  class Fighter {
    constructor(charData, slotIndex, isAI = false) {
      this.charData = charData;
      this.id = charData.id;
      this.slotIndex = slotIndex;
      this.isAI = isAI;

      this.x = 120;
      this.y = 232;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;

      this.maxHp = charData.physics.maxHp;
      this.hp = this.maxHp;
      this.trailingHp = this.maxHp;

      this.maxUlt = 100;
      this.ultMeter = 0;
      this.ultReadyNotified = false;
      this.ultCooldownLock = 0;

      this.state = "IDLE";
      this.stateTimer = 0;
      this.animTime = 0;

      this.basicCooldown = 0;
      this.heavyCooldown = 0;
      this.heavyMaxCooldown = charData.heavyAttack.cooldown;
      this.specialCooldown = 0;
      this.specialMaxCooldown = charData.special.cooldown;

      this.chargeTime = 0;
      this.chargeTickTimer = 0;
      this.currentHeavyCharged = false;
      this.currentChargeRatio = 0;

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

    reset(x, groundY, facing, preserveUlt = false) {
      this.x = x;
      this.y = groundY;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing;

      this.hp = this.maxHp;
      this.trailingHp = this.maxHp;

      if (!preserveUlt) {
        this.ultMeter = 0;
        this.ultReadyNotified = false;
      }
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
    }

    serialize() {
      return {
        id: this.id,
        x: Math.round(this.x * 10) / 10,
        y: Math.round(this.y * 10) / 10,
        vx: Math.round(this.vx),
        vy: Math.round(this.vy),
        facing: this.facing,
        hp: Math.round(this.hp),
        maxHp: this.maxHp,
        ultMeter: Math.round(this.ultMeter),
        state: this.state,
        basicCooldown: Math.round(this.basicCooldown * 100) / 100,
        heavyCooldown: Math.round(this.heavyCooldown * 100) / 100,
        heavyMaxCooldown: this.heavyMaxCooldown,
        specialCooldown: Math.round(this.specialCooldown * 100) / 100,
        currentChargeRatio: Math.round(this.currentChargeRatio * 100) / 100,
        currentHeavyCharged: this.currentHeavyCharged,
        ultStage: this.ultStage,
        flashTimer: this.flashTimer > 0 ? 0.08 : 0,
      };
    }

    applySnapshot(snap, dt) {
      if (!snap) return;
      // Smooth interpolation for fluid 60fps rendering from 30Hz authoritative ticks
      const lerp = Math.min(1, dt * 24);
      if (Math.abs(snap.x - this.x) > 90) this.x = snap.x;
      else this.x += (snap.x - this.x) * lerp;
      if (Math.abs(snap.y - this.y) > 90) this.y = snap.y;
      else this.y += (snap.y - this.y) * lerp;

      this.vx = snap.vx;
      this.vy = snap.vy;
      this.facing = snap.facing;
      this.hp = snap.hp;
      this.maxHp = snap.maxHp;
      this.ultMeter = snap.ultMeter;
      this.state = snap.state;
      this.basicCooldown = snap.basicCooldown;
      this.heavyCooldown = snap.heavyCooldown;
      this.heavyMaxCooldown = snap.heavyMaxCooldown || this.heavyMaxCooldown;
      this.specialCooldown = snap.specialCooldown;
      this.currentChargeRatio = snap.currentChargeRatio;
      this.currentHeavyCharged = snap.currentHeavyCharged;
      this.ultStage = snap.ultStage;
      if (snap.flashTimer > 0) this.flashTimer = Math.max(this.flashTimer, snap.flashTimer);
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
        if (audio && audio.playUltimateReady) audio.playUltimateReady();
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
        this.state === "KNOCKBACK" ||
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
      if (this.state === "ATTACK_ACTIVE") {
        const hb = this.charData.basicAttack.hitbox;
        const x =
          this.facing === 1 ? this.x + hb.offsetX : this.x - hb.offsetX - hb.width;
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

      if (this.state === "HEAVY_ACTIVE") {
        const hCfg = this.charData.heavyAttack;
        const hb = hCfg.hitbox;
        const extraReach = this.currentHeavyCharged ? 10 : 0;
        const width = hb.width + extraReach;
        const x =
          this.facing === 1 ? this.x + hb.offsetX : this.x - hb.offsetX - width;
        const ratio = this.currentChargeRatio;
        const dmg = this.currentHeavyCharged
          ? Math.round(
              hCfg.damage + (hCfg.chargedDamage - hCfg.damage) * Math.max(0.5, ratio)
            )
          : hCfg.damage;
        const kbXMag = this.currentHeavyCharged ? hCfg.chargedKnockbackX : hCfg.knockbackX;
        const kbY = this.currentHeavyCharged ? hCfg.chargedKnockbackY : hCfg.knockbackY;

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

      if (
        this.state === "SPECIAL_ACTIVE" &&
        this.charData.special.type === "PHANTOM_DASH"
      ) {
        const hb = this.charData.special.hitbox;
        const x =
          this.facing === 1 ? this.x + hb.offsetX : this.x - hb.offsetX - hb.width;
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

      if (
        this.state === "ULT_ACTIVE" &&
        this.charData.ultimate.type === "NIGHTMARE_RUSH"
      ) {
        const uCfg = this.charData.ultimate;
        const hb = uCfg.hitbox;
        const x =
          this.facing === 1 ? this.x + hb.offsetX : this.x - hb.offsetX - hb.width;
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
      const sfx = audio || NOOP_AUDIO;
      if (this.state === "KO" || this.state === "VICTORY") return;

      if (this.state === "HEAVY_CHARGE") {
        const hCfg = this.charData.heavyAttack;
        if (!input.heavyHeld || this.chargeTime >= hCfg.maxChargeTime) {
          this._releaseHeavyCharge(sfx, combat);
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
      const walkSpeed = this.charData.physics.moveSpeed;
      const runSpeed = this.charData.physics.runSpeed || Math.round(walkSpeed * 1.42);

      // 1. ULTIMATE ATTACK (Requires 100% Ultimate Meter)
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
        sfx.playUltimate(this.id);
        combat.triggerUltimateFlash(this);
        return;
      }

      // 2. SPECIAL ABILITY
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
        sfx.playSpecial(this.id);
        combat.emitEvent("special", { charId: this.id, x: this.x, y: this.y });
        combat.spawnCastBurst(
          this.x,
          this.y - this.charData.physics.hurtboxH * 0.55,
          this.id,
          false
        );
        return;
      }

      // 3. HEAVY / CHARGED HEAVY ATTACK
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
        sfx.playChargeTick(0);
        return;
      }

      // 4. LIGHT ATTACK
      if (input.attackPressed && this.basicCooldown <= 0) {
        this.state = "ATTACK_STARTUP";
        this.stateTimer = this.charData.basicAttack.startup;
        this.basicCooldown = this.charData.basicAttack.cooldown;
        this.hasHitThisAction = false;
        if (grounded) this.vx = this.facing * 42;
        if (opponent && Math.abs(opponent.x - this.x) > 2) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        this.gainUltimateMeter(2, sfx);
        sfx.playBasicAttack(this.id);
        combat.emitEvent("light", { charId: this.id });
        return;
      }

      // 5. JUMP
      if (input.jumpPressed && grounded) {
        this.vy = this.charData.physics.jumpForce;
        this.y = arena.groundY - 1;
        this.state = "JUMP";
        sfx.playJump(this.id);
        combat.emitEvent("jump", { charId: this.id, x: this.x, y: arena.groundY });
        combat.spawnDust(this.x, arena.groundY, 5);
      }

      // 6. HORIZONTAL WALK & RUN
      let moveDir = 0;
      if (input.left) moveDir -= 1;
      if (input.right) moveDir += 1;

      if (moveDir !== 0) {
        const running = Boolean(input.run);
        this.vx = moveDir * (running ? runSpeed : walkSpeed);
        if (grounded && this.state !== "JUMP" && this.state !== "FALL") {
          this.state = running ? "RUN" : "WALK";
        }
      } else {
        if (grounded) {
          this.vx = 0;
          if (this.state === "WALK" || this.state === "RUN") this.state = "IDLE";
        } else {
          this.vx *= 0.92;
        }
      }
    }

    _releaseHeavyCharge(sfx, combat) {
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
      this.vx = this.facing * (this.currentHeavyCharged ? 125 : 75);

      this.gainUltimateMeter(this.currentHeavyCharged ? 5 : 3, sfx);
      sfx.playHeavyAttack(this.id, this.currentHeavyCharged);
      combat.emitEvent("heavy", { charId: this.id, charged: this.currentHeavyCharged });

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

      const inUltimate = this.state === "ULT_STARTUP" || this.state === "ULT_ACTIVE";
      const finalDmg = inUltimate ? Math.max(1, Math.round(amount * 0.5)) : amount;

      this.hp = Math.max(0, this.hp - finalDmg);
      this.flashTimer = 0.11;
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
        if (this.state === "HEAVY_CHARGE") {
          this.heavyCooldown = Math.max(this.heavyCooldown, 0.55);
          this.chargeTime = 0;
        }
        this.vx = kbX;
        this.vy = kbY;
        this.state = Math.abs(kbX) >= 210 ? "KNOCKBACK" : "HITSTUN";
        this.stateTimer = hitstunDuration;
      }
    }

    update(dt, arena, opponent, audio, combat) {
      const sfx = audio || NOOP_AUDIO;
      this.animTime += dt;

      if (this.basicCooldown > 0) this.basicCooldown = Math.max(0, this.basicCooldown - dt);
      if (this.heavyCooldown > 0) this.heavyCooldown = Math.max(0, this.heavyCooldown - dt);
      if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
      if (this.ultCooldownLock > 0) this.ultCooldownLock = Math.max(0, this.ultCooldownLock - dt);
      if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

      if (this.trailingHp > this.hp) {
        this.trailingHp = Math.max(this.hp, this.trailingHp - 45 * dt);
      } else if (this.trailingHp < this.hp) {
        this.trailingHp = this.hp;
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }

      if (this.state === "HEAVY_CHARGE") {
        const hCfg = this.charData.heavyAttack;
        this.chargeTime += dt;
        const ratio = Math.min(1, this.chargeTime / hCfg.maxChargeTime);
        this.currentChargeRatio = ratio;

        this.chargeTickTimer -= dt;
        if (this.chargeTickTimer <= 0) {
          this.chargeTickTimer = 0.11;
          sfx.playChargeTick(ratio);
          combat.spawnChargeSpark(this.x, this.y, this.charData.physics.hurtboxH, ratio >= 0.95);
        }
      }

      const groundedBefore = this.isGrounded(arena.groundY);

      if (this.stateTimer > 0 && this.state !== "KO" && this.state !== "HEAVY_CHARGE") {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this._advanceActionState(arena, opponent, sfx, combat);
        }
      }

      // Active Special Mechanics (All 6 Legends)
      if (this.state === "SPECIAL_ACTIVE") {
        const spec = this.charData.special;
        if (spec.type === "PHANTOM_DASH") {
          this.vx = this.facing * spec.dashSpeed;
          this.vy = 0;
          const trailCol =
            spec.dashTheme === "frost"
              ? "#8ce8ff"
              : spec.dashTheme === "scissor"
                ? "#ffffff"
                : "#ff2a44";
          this._emitDashTrail(dt, combat, trailCol);
        } else if (!this.hasSpawnedProjectile) {
          this.hasSpawnedProjectile = true;
          combat.spawnProjectile(this, spec.type, false);
        }
      }

      // Active Ultimate Mechanics (All 6 Legends)
      if (this.state === "ULT_ACTIVE") {
        const ult = this.charData.ultimate;
        if (ult.type === "NIGHTMARE_RUSH") {
          this._updateNightmareRush(dt, opponent, sfx, combat);
        } else if (!this.hasSpawnedProjectile) {
          this.hasSpawnedProjectile = true;
          combat.spawnProjectile(this, ult.type, true);
        }
      }

      // Walking / Running footsteps & dust
      if ((this.state === "WALK" || this.state === "RUN") && groundedBefore) {
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          const baseCadence = this.id === "teke_teke" ? 0.13 : this.id === "krampus" ? 0.34 : 0.27;
          this.stepTimer = this.state === "RUN" ? baseCadence * 0.68 : baseCadence;
          sfx.playStep(this.id);
          if (this.state === "RUN") combat.spawnDust(this.x, arena.groundY, 2);
        }
      }

      // Gravity & Airborne FALL transition
      if (!this.isGrounded(arena.groundY) || this.vy < 0) {
        this.vy += this.charData.physics.gravity * dt;
        if (this.state === "JUMP" && this.vy > 45) {
          this.state = "FALL";
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (this.y >= arena.groundY) {
        if (!groundedBefore && this.vy > 80) {
          combat.spawnDust(this.x, arena.groundY, 5);
          if (this.state === "JUMP" || this.state === "FALL") {
            this.state = "LAND";
            this.stateTimer = 0.085;
          }
        }
        this.y = arena.groundY;
        this.vy = 0;

        if (this.state === "JUMP" || this.state === "FALL") {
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
        if (opponent && Math.abs(opponent.x - this.x) > 3) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
        if (this.ultStage === 2 && opponent) {
          const snapOffset = opponent.x >= this.x ? -26 : 26;
          this.x = Math.max(40, Math.min(440, opponent.x + snapOffset));
          this.facing = opponent.x >= this.x ? 1 : -1;
          combat.spawnNightmareFinisherVFX(opponent.x, opponent.y - 26);
        }
      }

      this.vx = this.ultStage < 2 ? this.facing * ult.dashSpeed : this.facing * 180;
      this.vy = 0;
      this._emitDashTrail(dt, combat, "#ffd166");
    }

    _advanceActionState(arena, opponent, _audio, combat) {
      const grounded = this.y >= arena.groundY - 0.5;
      switch (this.state) {
        case "LAND":
          this.state = "IDLE";
          this.stateTimer = 0;
          break;
        case "ATTACK_STARTUP":
          this.state = "ATTACK_ACTIVE";
          this.stateTimer = this.charData.basicAttack.active;
          break;
        case "ATTACK_ACTIVE":
          this.state = "ATTACK_RECOVERY";
          this.stateTimer = this.charData.basicAttack.recovery;
          break;
        case "ATTACK_RECOVERY":
          this.state = grounded ? "IDLE" : "FALL";
          this.stateTimer = 0;
          break;

        case "HEAVY_STARTUP":
          this.state = "HEAVY_ACTIVE";
          this.stateTimer = this.charData.heavyAttack.active;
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
          this.state = grounded ? "IDLE" : "FALL";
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
          if (this.charData.special.type === "PHANTOM_DASH") this.vx *= 0.25;
          break;
        case "SPECIAL_RECOVERY":
          this.state = grounded ? "IDLE" : "FALL";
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
        case "KNOCKBACK":
          this.state = grounded ? "IDLE" : "FALL";
          this.stateTimer = 0;
          break;
        default:
          break;
      }
    }

    render(ctx, i18n) {
      if (!ULF.Sprites) return;
      const { px, drawPixelText, drawFighterSprite } = ULF.Sprites;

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

      if (this.state === "HEAVY_CHARGE") {
        const barW = 28;
        const barH = 5;
        const bx = Math.round(this.x - barW / 2);
        const by = Math.round(this.y - this.charData.physics.hurtboxH - 16);
        const chargedReady = this.chargeTime >= this.charData.heavyAttack.minChargeThreshold;

        px(ctx, bx - 1, by - 1, barW + 2, barH + 2, "#000000");
        px(ctx, bx, by, barW, barH, "#1c1224");
        const fillW = Math.round((barW - 2) * this.currentChargeRatio);
        if (fillW > 0) {
          px(ctx, bx + 1, by + 1, fillW, barH - 2, chargedReady ? "#ffd166" : "#ff3853");
        }
        if (chargedReady) {
          const maxTxt = i18n ? i18n.t("hudMaxCharge") : "MAXIMO!";
          const chgTxt = i18n ? i18n.t("hudCharging") : "CARREGANDO!";
          drawPixelText(
            ctx,
            this.currentChargeRatio >= 0.96 ? maxTxt : chgTxt,
            this.x,
            by - 8,
            { scale: 1, align: "center", color: "#ffd166", shadow: "#000000" }
          );
        }
      }
    }
  }

  ULF.Fighter = Fighter;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Fighter };
  }
})(typeof window !== "undefined" ? window : globalThis);
