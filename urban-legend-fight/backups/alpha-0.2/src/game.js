/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   CORE GAME CONTROLLER (requestAnimationFrame Loop, Expanded Input & Arenas)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const {
    AudioEngine,
    Arena,
    CombatSystem,
    Fighter,
    AIController,
    UIManager,
    CHARACTER_ROSTER,
    CHARACTER_ORDER,
    Sprites,
  } = window.ULF;

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      const savedArena = localStorage.getItem("ulf_arena") || "night_street";
      this.audio = new AudioEngine();
      this.arena = new Arena(savedArena);
      this.combat = new CombatSystem();

      const savedDiff = localStorage.getItem("ulf_difficulty") || "NORMAL";
      this.ai = new AIController(savedDiff);

      this.state = "MAIN_MENU";
      this.stateTimer = 0;
      this.globalTime = 0;
      this.lastTimestamp = 0;

      this.p1CharId = "el_silbon";
      this.p2CharId = "teke_teke";
      this.p1 = null;
      this.p2 = null;

      this.matchDuration = 99;
      this.matchTimer = 99;
      this.matchElapsed = 0;
      this.introText = "";
      this.finishText = "";

      // Responsive keyboard state + arcade input buffer (120ms)
      this.keysDown = new Set();
      this.inputBuffer = {
        jump: 0,
        attack: 0,
        heavy: 0,
        special: 0,
        ultimate: 0,
      };

      this.ui = new UIManager(this);
      this._bindKeyboard();
      this.setState("MAIN_MENU");
    }

    setArena(arenaId) {
      this.arena.setArena(arenaId);
      localStorage.setItem("ulf_arena", this.arena.id);
    }

    setDifficulty(diff) {
      this.ai.setDifficulty(diff);
      localStorage.setItem("ulf_difficulty", this.ai.difficulty);
    }

    setState(newState) {
      this.state = newState;
      this.ui.showScreenForState(newState);
    }

    togglePause() {
      if (this.state === "FIGHTING" || this.state === "FIGHT_INTRO") {
        this.audio.playUIClick();
        this.setState("PAUSED");
      } else if (this.state === "PAUSED") {
        this.audio.playUIClick();
        this.setState("FIGHTING");
      }
    }

    startVersusPresentation(p1Id, p2Id) {
      this.p1CharId = p1Id;
      this.p2CharId = p2Id;

      this.p1 = new Fighter(CHARACTER_ROSTER[p1Id], 0, false);
      this.p2 = new Fighter(CHARACTER_ROSTER[p2Id], 1, true);
      this.p1.reset(128, this.arena.groundY, 1);
      this.p2.reset(352, this.arena.groundY, -1);

      this.ui.populateVersusScreen(p1Id, p2Id);
      this.stateTimer = 2.2;
      this.setState("VERSUS");
    }

    beginArenaFight() {
      if (!this.p1 || !this.p2) {
        this.p1 = new Fighter(CHARACTER_ROSTER[this.p1CharId], 0, false);
        this.p2 = new Fighter(CHARACTER_ROSTER[this.p2CharId], 1, true);
      }

      this.p1.reset(124, this.arena.groundY, 1);
      this.p2.reset(356, this.arena.groundY, -1);
      this.combat.reset();
      this.ai.reset();

      this.matchTimer = this.matchDuration;
      this.matchElapsed = 0;
      this.inputBuffer.jump = 0;
      this.inputBuffer.attack = 0;
      this.inputBuffer.heavy = 0;
      this.inputBuffer.special = 0;
      this.inputBuffer.ultimate = 0;

      this.introText = "NIGHTMARE ENGAGED";
      this.stateTimer = 1.25;
      this.announcedFight = false;
      this.setState("FIGHT_INTRO");
    }

    restartMatch() {
      this.beginArenaFight();
    }

    _bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        const key = (e.key || "").toLowerCase();

        this.audio.init();

        // Quick Mute shortcut (M)
        if ((code === "KeyM" || key === "m") && !e.repeat) {
          this.audio.toggleMute();
          this.ui.syncSettingsUI();
          return;
        }

        // Escape: Pause / Back navigation
        if (code === "Escape" && !e.repeat) {
          if (
            this.state === "FIGHTING" ||
            this.state === "FIGHT_INTRO" ||
            this.state === "PAUSED"
          ) {
            this.togglePause();
          } else if (this.state === "SETTINGS") {
            this.audio.playUIClick();
            this.setState(this.ui.settingsReturnState);
          } else if (this.state === "CHAR_SELECT") {
            this.audio.playUIClick();
            this.setState("MAIN_MENU");
          }
          return;
        }

        // Keyboard support inside Character & Arena Select
        if (this.state === "CHAR_SELECT" && !e.repeat) {
          if (code === "KeyQ" || key === "q") {
            this.ui.cycleArena(-1);
            return;
          }
          if (code === "KeyE" || key === "e") {
            this.ui.cycleArena(1);
            return;
          }
          if (
            code === "KeyA" ||
            code === "KeyD" ||
            code === "KeyW" ||
            code === "KeyS" ||
            code === "ArrowLeft" ||
            code === "ArrowRight" ||
            code === "ArrowUp" ||
            code === "ArrowDown"
          ) {
            const idx = CHARACTER_ORDER.indexOf(this.ui.selectedCharId);
            const nextId = CHARACTER_ORDER[(idx + 1) % CHARACTER_ORDER.length];
            this.ui.selectCharacter(nextId, true);
            return;
          }
          if (code === "Enter" || code === "Space" || code === "KeyJ" || key === "j") {
            e.preventDefault();
            this.ui.confirmCharacterSelection();
            return;
          }
        }

        if (this.state === "VERSUS" && !e.repeat) {
          if (
            (code === "Enter" || code === "Space" || code === "KeyJ" || key === "j") &&
            this.stateTimer < 1.85
          ) {
            e.preventDefault();
            this.beginArenaFight();
            return;
          }
        }

        // Track gameplay controls (A / D / W / J / L / K / I)
        const normalized = this._normalizeControl(code, key);
        if (normalized) {
          if (["JUMP", "ATTACK", "HEAVY", "SPECIAL", "ULTIMATE"].includes(normalized)) {
            e.preventDefault();
          }
          if (!this.keysDown.has(normalized)) {
            this.keysDown.add(normalized);
            if (normalized === "JUMP") this.inputBuffer.jump = 0.12;
            if (normalized === "ATTACK") this.inputBuffer.attack = 0.12;
            if (normalized === "HEAVY") this.inputBuffer.heavy = 0.12;
            if (normalized === "SPECIAL") this.inputBuffer.special = 0.12;
            if (normalized === "ULTIMATE") this.inputBuffer.ultimate = 0.14;
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        const normalized = this._normalizeControl(e.code, (e.key || "").toLowerCase());
        if (normalized) {
          this.keysDown.delete(normalized);
        }
      });

      window.addEventListener("blur", () => {
        this.keysDown.clear();
      });
    }

    _normalizeControl(code, key) {
      if (code === "KeyA" || key === "a") return "LEFT";
      if (code === "KeyD" || key === "d") return "RIGHT";
      if (code === "KeyW" || key === "w") return "JUMP";
      if (code === "KeyJ" || key === "j") return "ATTACK";
      if (code === "KeyL" || key === "l" || code === "KeyO" || key === "o") return "HEAVY";
      if (code === "KeyK" || key === "k") return "SPECIAL";
      if (code === "KeyI" || key === "i" || code === "KeyU" || key === "u") return "ULTIMATE";
      return null;
    }

    _consumePlayer1Input(dt) {
      const jumpPressed = this.inputBuffer.jump > 0;
      const attackPressed = this.inputBuffer.attack > 0;
      const heavyPressed = this.inputBuffer.heavy > 0;
      const specialPressed = this.inputBuffer.special > 0;
      const ultimatePressed = this.inputBuffer.ultimate > 0;

      this.inputBuffer.jump = Math.max(0, this.inputBuffer.jump - dt);
      this.inputBuffer.attack = Math.max(0, this.inputBuffer.attack - dt);
      this.inputBuffer.heavy = Math.max(0, this.inputBuffer.heavy - dt);
      this.inputBuffer.special = Math.max(0, this.inputBuffer.special - dt);
      this.inputBuffer.ultimate = Math.max(0, this.inputBuffer.ultimate - dt);

      if (this.p1 && !this.p1.isBusy()) {
        if (jumpPressed && this.p1.isGrounded(this.arena.groundY)) this.inputBuffer.jump = 0;
        if (attackPressed && this.p1.basicCooldown <= 0) this.inputBuffer.attack = 0;
        if (heavyPressed && this.p1.heavyCooldown <= 0) this.inputBuffer.heavy = 0;
        if (specialPressed && this.p1.specialCooldown <= 0) this.inputBuffer.special = 0;
        if (ultimatePressed && this.p1.ultMeter >= this.p1.maxUlt) {
          this.inputBuffer.ultimate = 0;
        }
      }

      return {
        left: this.keysDown.has("LEFT"),
        right: this.keysDown.has("RIGHT"),
        jumpPressed,
        attackPressed,
        heavyPressed,
        heavyHeld: this.keysDown.has("HEAVY"),
        specialPressed,
        ultimatePressed,
      };
    }

    start() {
      this.lastTimestamp = performance.now();
      const loop = (now) => {
        const rawDt = (now - this.lastTimestamp) / 1000;
        this.lastTimestamp = now;
        const dt = Math.min(0.05, Math.max(0, rawDt));

        this.update(dt);
        this.render();

        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    update(dt) {
      this.globalTime += dt;

      if (this.state !== "PAUSED") {
        this.arena.update(dt, this.globalTime);
      }

      this.ui.updateLivePreviews(this.globalTime);

      if (this.state === "VERSUS") {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.beginArenaFight();
        }
        return;
      }

      if (this.state === "FIGHT_INTRO") {
        this.stateTimer -= dt;
        if (!this.announcedFight && this.stateTimer <= 0.45) {
          this.announcedFight = true;
          this.introText = "FIGHT!";
          this.audio.playFightAnnounce();
        }
        this.p1.update(dt, this.arena, this.p2, this.audio, this.combat);
        this.p2.update(dt, this.arena, this.p1, this.audio, this.combat);
        if (this.stateTimer <= 0) {
          this.setState("FIGHTING");
        }
        return;
      }

      if (this.state === "FIGHTING") {
        this.matchElapsed += dt;
        this.matchTimer = Math.max(0, this.matchTimer - dt);

        const frozen = this.combat.update(dt, this.p1, this.p2, this.arena, this.audio);

        if (!frozen) {
          const p1Input = this._consumePlayer1Input(dt);
          const p2Input = this.ai.computeInput(dt, this.p2, this.p1, this.arena, this.combat);

          this.p1.applyInput(p1Input, this.arena, this.p2, this.audio, this.combat);
          this.p2.applyInput(p2Input, this.arena, this.p1, this.audio, this.combat);

          this.p1.update(dt, this.arena, this.p2, this.audio, this.combat);
          this.p2.update(dt, this.arena, this.p1, this.audio, this.combat);
        }

        if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.matchTimer <= 0) {
          this.finishText = this.p1.hp <= 0 || this.p2.hp <= 0 ? "K.O.!" : "TIME OVER!";
          this.stateTimer = 1.45;
          this.setState("KO_SEQUENCE");
        }
        return;
      }

      if (this.state === "KO_SEQUENCE") {
        const slowDt = dt * 0.38;
        this.combat.update(slowDt, this.p1, this.p2, this.arena, this.audio);
        this.p1.update(slowDt, this.arena, this.p2, this.audio, this.combat);
        this.p2.update(slowDt, this.arena, this.p1, this.audio, this.combat);

        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this._concludeMatch();
        }
      }
    }

    _concludeMatch() {
      const p1Pct = this.p1.hp / this.p1.maxHp;
      const p2Pct = this.p2.hp / this.p2.maxHp;
      const playerWon = p1Pct >= p2Pct && this.p1.hp > 0;
      const winner = playerWon ? this.p1 : this.p2;

      if (playerWon) {
        this.audio.playVictory();
      } else {
        this.audio.playDefeat();
      }

      this.ui.populateResultScreen(playerWon, winner, this.matchElapsed);
      this.setState("MATCH_OVER");
    }

    render() {
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      const shake = this.combat.getCameraOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      // 1. Selected Arena Background
      this.arena.renderBackground(ctx, this.globalTime);

      // 2. Fighters & Combat VFX
      if (
        this.state === "MAIN_MENU" ||
        this.state === "CHAR_SELECT" ||
        this.state === "VERSUS" ||
        (this.state === "SETTINGS" && this.ui.settingsReturnState === "MAIN_MENU")
      ) {
        ctx.save();
        ctx.translate(310, this.arena.groundY);
        Sprites.drawFighterSprite(ctx, "el_silbon", "IDLE", this.globalTime, 1, false);
        ctx.restore();

        ctx.save();
        ctx.translate(412, this.arena.groundY);
        Sprites.drawFighterSprite(ctx, "teke_teke", "IDLE", this.globalTime, -1, false);
        ctx.restore();
      } else if (this.p1 && this.p2) {
        this.p1.render(ctx);
        this.p2.render(ctx);
        this.combat.render(ctx);
      }

      // 3. Arena Foreground Fog & Embers
      this.arena.renderForeground(ctx);

      ctx.restore();

      // 4. Arcade Combat HUD
      if (
        this.state === "FIGHT_INTRO" ||
        this.state === "FIGHTING" ||
        this.state === "PAUSED" ||
        this.state === "KO_SEQUENCE" ||
        this.state === "MATCH_OVER" ||
        (this.state === "SETTINGS" && this.ui.settingsReturnState === "PAUSED")
      ) {
        this.ui.renderCombatHUD(
          ctx,
          this.p1,
          this.p2,
          this.matchTimer,
          this.state,
          this.stateTimer,
          this.introText,
          this.finishText,
          this.globalTime
        );
      }
    }
  }

  window.ULF.Game = Game;
})();
