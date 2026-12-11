/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   TACTICAL AI CONTROLLER (Adapts automatically to all 6 Legends!)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  const DIFFICULTY_CONFIG = {
    EASY: {
      decisionInterval: 0.25,
      lightChance: 0.44,
      heavyChance: 0.24,
      chargeHoldChance: 0.2,
      specialChance: 0.32,
      ultimateChance: 0.55,
      dodgeWaveChance: 0.34,
      evadeChance: 0.2,
    },
    NORMAL: {
      decisionInterval: 0.15,
      lightChance: 0.68,
      heavyChance: 0.45,
      chargeHoldChance: 0.42,
      specialChance: 0.58,
      ultimateChance: 0.82,
      dodgeWaveChance: 0.68,
      evadeChance: 0.44,
    },
    HARD: {
      decisionInterval: 0.09,
      lightChance: 0.85,
      heavyChance: 0.64,
      chargeHoldChance: 0.62,
      specialChance: 0.82,
      ultimateChance: 0.95,
      dodgeWaveChance: 0.88,
      evadeChance: 0.68,
    },
  };

  class AIController {
    constructor(difficulty = "NORMAL") {
      this.difficulty = DIFFICULTY_CONFIG[difficulty] ? difficulty : "NORMAL";
      this.decisionTimer = 0;
      this.currentMoveDir = 0;
      this.isRunning = false;
      this.retreatTimer = 0;
      this.strafePhase = 0;
      this.chargeHoldTimer = 0;
      this.lastAction = "";
      this.repeatCount = 0;
    }

    setDifficulty(diff) {
      if (DIFFICULTY_CONFIG[diff]) this.difficulty = diff;
    }

    reset() {
      this.decisionTimer = 0.2;
      this.currentMoveDir = 0;
      this.isRunning = false;
      this.retreatTimer = 0;
      this.strafePhase = 0;
      this.chargeHoldTimer = 0;
      this.lastAction = "";
      this.repeatCount = 0;
    }

    _varietyPenalty(actionName) {
      if (this.lastAction !== actionName) return 1.0;
      return this.repeatCount >= 2 ? 0.22 : 0.52;
    }

    _recordAction(actionName) {
      if (this.lastAction === actionName) this.repeatCount += 1;
      else {
        this.lastAction = actionName;
        this.repeatCount = 1;
      }
    }

    computeInput(dt, self, opponent, arena, combat) {
      const input = {
        left: false,
        right: false,
        run: false,
        jumpPressed: false,
        attackPressed: false,
        heavyPressed: false,
        heavyHeld: false,
        specialPressed: false,
        ultimatePressed: false,
      };

      if (!self || !opponent || self.state === "KO" || opponent.state === "KO") {
        return input;
      }

      const cfg = DIFFICULTY_CONFIG[this.difficulty];
      this.strafePhase += dt;
      if (this.retreatTimer > 0) this.retreatTimer -= dt;

      const dx = opponent.x - self.x;
      const dist = Math.abs(dx);
      const dirToOpp = dx >= 0 ? 1 : -1;

      if (self.state === "HEAVY_CHARGE") {
        this.chargeHoldTimer -= dt;
        const oppThreat = opponent.state === "ATTACK_STARTUP" && dist < 54;
        input.heavyHeld = this.chargeHoldTimer > 0 && !oppThreat;
        return input;
      }

      // Reactive jump over incoming projectiles
      for (const p of combat.projectiles) {
        if (p.ownerSlot !== self.slotIndex) {
          const approaching = (p.vx > 0 && p.x < self.x) || (p.vx < 0 && p.x > self.x);
          const pDist = Math.abs(self.x - p.x);
          if (approaching && pDist < 96 && pDist > 22 && self.isGrounded(arena.groundY)) {
            if (Math.random() < cfg.dodgeWaveChance * dt * 12) {
              input.jumpPressed = true;
              this.currentMoveDir = dirToOpp;
            }
          }
        }
      }

      this.decisionTimer -= dt;
      if (this.decisionTimer <= 0) {
        this.decisionTimer = cfg.decisionInterval * (0.82 + Math.random() * 0.45);
        this._makeTacticalDecision(self, opponent, arena, dist, dirToOpp, cfg, input);
      }

      if (this.currentMoveDir < 0) {
        if (self.x > arena.leftBound + 24) {
          input.left = true;
          input.run = this.isRunning;
        } else {
          this.currentMoveDir = dirToOpp;
          input.right = true;
        }
      } else if (this.currentMoveDir > 0) {
        if (self.x < arena.rightBound - 24) {
          input.right = true;
          input.run = this.isRunning;
        } else {
          this.currentMoveDir = dirToOpp;
          input.left = true;
        }
      }

      return input;
    }

    _makeTacticalDecision(self, opponent, arena, dist, dirToOpp, cfg, input) {
      const isDashSpecial = self.charData.special.type === "PHANTOM_DASH";
      const isBlitzUlt = self.charData.ultimate.type === "NIGHTMARE_RUSH";
      const lightReach = self.charData.basicAttack.hitbox.width + 12;
      const heavyReach = self.charData.heavyAttack.hitbox.width + 14;

      const oppChargingHeavy = opponent.state === "HEAVY_CHARGE";
      const oppStartup =
        opponent.state === "ATTACK_STARTUP" ||
        opponent.state === "HEAVY_STARTUP" ||
        opponent.state === "SPECIAL_STARTUP";
      const oppRecovering =
        opponent.state === "ATTACK_RECOVERY" ||
        opponent.state === "HEAVY_RECOVERY" ||
        opponent.state === "SPECIAL_RECOVERY";

      if (oppChargingHeavy && dist < 80) {
        if (dist <= lightReach && self.basicCooldown <= 0 && Math.random() < cfg.lightChance) {
          input.attackPressed = true;
          this._recordAction("LIGHT");
          return;
        }
        if (Math.random() < cfg.evadeChance) {
          this.retreatTimer = 0.28;
          this.currentMoveDir = -dirToOpp;
          this.isRunning = false;
          return;
        }
      }

      if (oppStartup && dist < 70 && Math.random() < cfg.evadeChance) {
        if (Math.random() < 0.45 && self.isGrounded(arena.groundY)) {
          input.jumpPressed = true;
          this.currentMoveDir = dirToOpp;
        } else {
          this.retreatTimer = 0.24;
          this.currentMoveDir = -dirToOpp;
        }
        return;
      }

      if (this.retreatTimer > 0) {
        this.currentMoveDir = -dirToOpp;
        this.isRunning = false;
        return;
      }

      // 1. Ultimate Attack when 100% full
      if (
        self.ultMeter >= self.maxUlt &&
        self.ultCooldownLock <= 0 &&
        Math.random() < cfg.ultimateChance * this._varietyPenalty("ULT")
      ) {
        const inUltRange = isBlitzUlt ? dist >= 35 && dist <= 195 : dist >= 55 && dist <= 295;
        if (inUltRange) {
          input.ultimatePressed = true;
          this._recordAction("ULT");
          this.currentMoveDir = 0;
          return;
        }
      }

      // 2. Special Ability (Projectile Zoning vs Dash Ambush)
      if (self.specialCooldown <= 0) {
        const inSpecRange = isDashSpecial
          ? dist >= 68 && dist <= 180
          : dist >= 80 && dist <= 260;
        if (inSpecRange && Math.random() < cfg.specialChance * this._varietyPenalty("SPECIAL")) {
          input.specialPressed = true;
          this._recordAction("SPECIAL");
          this.currentMoveDir = 0;
          return;
        }
      }

      // 3. Heavy / Charged Heavy Attack
      if (
        self.heavyCooldown <= 0 &&
        dist <= heavyReach &&
        Math.random() <
          cfg.heavyChance * (oppRecovering ? 1.4 : 1.0) * this._varietyPenalty("HEAVY")
      ) {
        input.heavyPressed = true;
        input.heavyHeld = true;
        const willCharge =
          (oppRecovering || dist > heavyReach * 0.65) && Math.random() < cfg.chargeHoldChance;
        this.chargeHoldTimer = willCharge ? 0.34 + Math.random() * 0.25 : 0.07;
        this._recordAction("HEAVY");
        return;
      }

      // 4. Light Attack
      if (
        self.basicCooldown <= 0 &&
        dist <= lightReach &&
        Math.random() < cfg.lightChance * this._varietyPenalty("LIGHT")
      ) {
        input.attackPressed = true;
        this._recordAction("LIGHT");
        if (dist < 38 && Math.random() < 0.3) this.retreatTimer = 0.2;
        return;
      }

      // 5. Intelligent Movement (Sprint/Run when far, footsie spacing when close)
      const idealDist = isDashSpecial ? 42 : 66;
      if (dist > idealDist) {
        this.currentMoveDir = dirToOpp;
        this.isRunning = dist > 135;
        if (
          (self.id === "mothman" || isDashSpecial) &&
          dist > 95 &&
          dist < 150 &&
          self.isGrounded(arena.groundY) &&
          Math.random() < 0.18
        ) {
          input.jumpPressed = true;
        }
      } else if (dist < idealDist - 22 && self.basicCooldown > 0) {
        this.currentMoveDir = -dirToOpp;
        this.isRunning = false;
      } else {
        this.currentMoveDir = Math.sin(this.strafePhase * 4.2) > 0 ? dirToOpp : -dirToOpp;
        this.isRunning = false;
      }
    }
  }

  window.ULF.AIController = AIController;
})();
