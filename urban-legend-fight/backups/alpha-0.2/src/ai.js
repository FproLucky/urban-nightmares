/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   SUPERNATURAL AI CONTROLLER
   Distance-aware mixups across Light, Heavy, Charged Heavy, Special & Ultimate
   with anti-repetition memory and reactive counter-play!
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
      this.retreatTimer = 0;
      this.strafePhase = 0;

      // Alpha 0.2: Heavy Charge holding & Anti-Repetition tracking
      this.chargeHoldTimer = 0;
      this.lastAction = "";
      this.repeatCount = 0;
    }

    setDifficulty(diff) {
      if (DIFFICULTY_CONFIG[diff]) {
        this.difficulty = diff;
      }
    }

    reset() {
      this.decisionTimer = 0.2;
      this.currentMoveDir = 0;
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
      if (this.lastAction === actionName) {
        this.repeatCount += 1;
      } else {
        this.lastAction = actionName;
        this.repeatCount = 1;
      }
    }

    computeInput(dt, self, opponent, arena, combat) {
      const input = {
        left: false,
        right: false,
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

      // Active Heavy Charge Holding logic (releases early if opponent gets too far or threatens jab)
      if (self.state === "HEAVY_CHARGE") {
        this.chargeHoldTimer -= dt;
        const oppThreat =
          opponent.state === "ATTACK_STARTUP" && dist < 52;
        if (this.chargeHoldTimer > 0 && !oppThreat) {
          input.heavyHeld = true;
        } else {
          input.heavyHeld = false;
        }
        return input;
      }

      // 1. Reactive Dodge: Jump over incoming Whistle of Doom / Final Whistle waves
      for (const p of combat.projectiles) {
        if (p.ownerSlot !== self.slotIndex) {
          const approaching =
            (p.vx > 0 && p.x < self.x) || (p.vx < 0 && p.x > self.x);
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
        } else {
          this.currentMoveDir = dirToOpp;
          input.right = true;
        }
      } else if (this.currentMoveDir > 0) {
        if (self.x < arena.rightBound - 24) {
          input.right = true;
        } else {
          this.currentMoveDir = dirToOpp;
          input.left = true;
        }
      }

      return input;
    }

    _makeTacticalDecision(self, opponent, arena, dist, dirToOpp, cfg, input) {
      const isSilbon = self.id === "el_silbon";
      const oppChargingHeavy = opponent.state === "HEAVY_CHARGE";
      const oppStartup =
        opponent.state === "ATTACK_STARTUP" ||
        opponent.state === "HEAVY_STARTUP" ||
        opponent.state === "SPECIAL_STARTUP";
      const oppRecovering =
        opponent.state === "ATTACK_RECOVERY" ||
        opponent.state === "HEAVY_RECOVERY" ||
        opponent.state === "SPECIAL_RECOVERY";

      // React to player charging a Heavy Attack!
      if (oppChargingHeavy && dist < 78) {
        if (dist <= (isSilbon ? 64 : 44) && self.basicCooldown <= 0 && Math.random() < cfg.lightChance) {
          // Interrupt greedy close-range charge with a fast light poke!
          input.attackPressed = true;
          this._recordAction("LIGHT");
          return;
        }
        if (Math.random() < cfg.evadeChance) {
          this.retreatTimer = 0.28;
          this.currentMoveDir = -dirToOpp;
          return;
        }
      }

      // React to telegraphed close strikes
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
        return;
      }

      // ---- ULTIMATE ACTIVATION CHECK (Requires 100% Ultimate Meter) ----
      if (
        self.ultMeter >= self.maxUlt &&
        self.ultCooldownLock <= 0 &&
        Math.random() < cfg.ultimateChance * this._varietyPenalty("ULT")
      ) {
        const inUltWindow = isSilbon
          ? dist >= 55 && dist <= 290
          : dist >= 35 && dist <= 195;
        if (inUltWindow) {
          input.ultimatePressed = true;
          this._recordAction("ULT");
          this.currentMoveDir = 0;
          return;
        }
      }

      if (isSilbon) {
        // ---- EL SILBÓN AI: Mid-Long Range Zoner & Crushing Sack Heavy Punisher ----
        // 1. Special: Whistle of Doom at mid-to-long range
        if (
          self.specialCooldown <= 0 &&
          dist >= 82 &&
          dist <= 255 &&
          Math.random() < cfg.specialChance * this._varietyPenalty("SPECIAL")
        ) {
          input.specialPressed = true;
          this._recordAction("SPECIAL");
          this.currentMoveDir = 0;
          return;
        }

        // 2. Heavy / Charged Heavy: Sack of Bones Crush at mid-close range or punishing recovery
        if (
          self.heavyCooldown <= 0 &&
          dist >= 34 &&
          dist <= 74 &&
          Math.random() <
            cfg.heavyChance * (oppRecovering ? 1.45 : 1.0) * this._varietyPenalty("HEAVY")
        ) {
          input.heavyPressed = true;
          input.heavyHeld = true;
          const willCharge =
            (dist > 50 || oppRecovering) && Math.random() < cfg.chargeHoldChance;
          this.chargeHoldTimer = willCharge ? 0.36 + Math.random() * 0.25 : 0.08;
          this._recordAction("HEAVY");
          return;
        }

        // 3. Light Attack: Fast Bone-Claw Lash poke
        if (
          self.basicCooldown <= 0 &&
          dist <= 68 &&
          Math.random() < cfg.lightChance * this._varietyPenalty("LIGHT")
        ) {
          input.attackPressed = true;
          this._recordAction("LIGHT");
          if (dist < 38) this.retreatTimer = 0.22;
          return;
        }

        // Spacing & Movement
        if (dist > 66) {
          this.currentMoveDir = dirToOpp;
        } else if (dist < 40 && self.basicCooldown > 0) {
          this.currentMoveDir = -dirToOpp;
        } else {
          this.currentMoveDir = Math.sin(this.strafePhase * 3.5) > 0 ? dirToOpp : -dirToOpp;
        }
      } else {
        // ---- TEKE TEKE AI: High-Speed Rushdown, Crimson Scythe Heavy & Phantom Dash ----
        // 1. Special: Supernatural Dash ambush from mid-range
        if (
          self.specialCooldown <= 0 &&
          dist >= 72 &&
          dist <= 175 &&
          Math.random() < cfg.specialChance * this._varietyPenalty("SPECIAL")
        ) {
          input.specialPressed = true;
          this._recordAction("SPECIAL");
          return;
        }

        // 2. Heavy / Charged Heavy: Crimson Scythe Cleave when in strike zone
        if (
          self.heavyCooldown <= 0 &&
          dist <= 56 &&
          Math.random() <
            cfg.heavyChance * (oppRecovering ? 1.4 : 1.0) * this._varietyPenalty("HEAVY")
        ) {
          input.heavyPressed = true;
          input.heavyHeld = true;
          const willCharge =
            (oppRecovering || dist > 40) && Math.random() < cfg.chargeHoldChance;
          this.chargeHoldTimer = willCharge ? 0.32 + Math.random() * 0.24 : 0.06;
          this._recordAction("HEAVY");
          return;
        }

        // 3. Light Attack: Rapid Frenzied Claw Rend
        if (
          self.basicCooldown <= 0 &&
          dist <= 46 &&
          Math.random() < cfg.lightChance * this._varietyPenalty("LIGHT")
        ) {
          input.attackPressed = true;
          this._recordAction("LIGHT");
          if (Math.random() < 0.28) this.retreatTimer = 0.18;
          return;
        }

        // Aggressive crawl & pounce movement
        if (dist > 40) {
          this.currentMoveDir = dirToOpp;
          if (
            dist > 95 &&
            dist < 145 &&
            self.isGrounded(arena.groundY) &&
            Math.random() < 0.18
          ) {
            input.jumpPressed = true;
          }
        } else {
          this.currentMoveDir = Math.sin(this.strafePhase * 5) > -0.3 ? dirToOpp : -dirToOpp;
        }
      }
    }
  }

  window.ULF.AIController = AIController;
})();
