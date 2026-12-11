/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   CORE GAME CONTROLLER (1P vs IA, 2P Local, Online Authoritative Client,
   Best-of-1/3/5 Round System, Double-Tap Run & Browser Gamepad API)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const {
    i18n,
    AudioEngine,
    Arena,
    CombatSystem,
    Fighter,
    AIController,
    NetworkClient,
    UIManager,
    CHARACTER_ROSTER,
    ARENA_CATALOG,
    Sprites,
  } = window.ULF;

  function createInputController() {
    return {
      keysDown: new Set(),
      buffer: { jump: 0, attack: 0, heavy: 0, special: 0, ultimate: 0 },
      lastTapDir: 0,
      lastTapTime: 0,
      runningDir: 0,
      gpPrev: { jump: false, attack: false, heavy: false, special: false, ultimate: false },
    };
  }

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      this.i18n = i18n;
      this.audio = new AudioEngine();

      const savedArena = localStorage.getItem("ulf_arena") || "milharal_llanos";
      this.arena = new Arena(ARENA_CATALOG[savedArena] ? savedArena : "milharal_llanos");
      this.combat = new CombatSystem();

      const savedDiff = localStorage.getItem("ulf_difficulty") || "NORMAL";
      this.ai = new AIController(savedDiff);
      this.network = new NetworkClient(this);

      const savedBestOf = Number(localStorage.getItem("ulf_best_of")) || 3;
      this.bestOf = [1, 3, 5].includes(savedBestOf) ? savedBestOf : 3;

      this.mode = "SINGLE"; // SINGLE | LOCAL | ONLINE
      this.state = "MAIN_MENU"; // MAIN_MENU | CHAR_SELECT | ARENA_SELECT | ONLINE | VERSUS | ROUND_INTRO | FIGHTING | PAUSED | ROUND_OVER | MATCH_OVER | SETTINGS | CREDITS
      this.stateTimer = 0;
      this.globalTime = 0;
      this.lastTimestamp = 0;

      this.p1CharId = "el_silbon";
      this.p2CharId = "teke_teke";
      this.p1 = null;
      this.p2 = null;

      this.round = 1;
      this.roundsWon = [0, 0];
      this.matchDuration = 99;
      this.matchTimer = 99;
      this.matchElapsed = 0;
      this.bannerText = "";
      this.announcedFight = false;

      // Dual independent input controllers (P1 + P2 Local + Gamepad API)
      this.ctrl = [createInputController(), createInputController()];
      this.onlineSnapshot = null;
      this.onlineInputSendTimer = 0;
      this.connectedGamepads = 0;

      this.ui = new UIManager(this);
      this._bindKeyboard();
      this.audio.setArenaAudio(this.arena.config);
      this.setState("MAIN_MENU");
    }

    setArena(arenaId) {
      this.arena.setArena(arenaId);
      localStorage.setItem("ulf_arena", this.arena.id);
      this.audio.setArenaAudio(this.arena.config);
    }

    setDifficulty(diff) {
      this.ai.setDifficulty(diff);
      localStorage.setItem("ulf_difficulty", this.ai.difficulty);
    }

    cycleBestOf() {
      const order = [1, 3, 5];
      this.bestOf = order[(order.indexOf(this.bestOf) + 1) % order.length];
      localStorage.setItem("ulf_best_of", String(this.bestOf));
    }

    setState(newState) {
      this.state = newState;
      this.ui.showScreenForState(newState);
    }

    togglePause() {
      if (this.mode === "ONLINE") {
        // In online mode, ESC toggles overlay without freezing authoritative server match
        if (this.state === "FIGHTING" || this.state === "ROUND_INTRO") {
          this.audio.playUIClick();
          this.setState("PAUSED");
        } else if (this.state === "PAUSED") {
          this.audio.playUIClick();
          this.setState("FIGHTING");
        }
        return;
      }

      if (this.state === "FIGHTING" || this.state === "ROUND_INTRO") {
        this.audio.playUIClick();
        this.setState("PAUSED");
      } else if (this.state === "PAUSED") {
        this.audio.playUIClick();
        this.setState("FIGHTING");
      }
    }

    startLocalOrSingleMatch(p1Id, p2Id, arenaId) {
      this.p1CharId = p1Id;
      this.p2CharId = p2Id;
      if (arenaId) this.setArena(arenaId);

      this.round = 1;
      this.roundsWon = [0, 0];
      this.matchElapsed = 0;

      this.p1 = new Fighter(CHARACTER_ROSTER[p1Id], 0, false);
      this.p2 = new Fighter(CHARACTER_ROSTER[p2Id], 1, this.mode === "SINGLE");
      this.p1.reset(124, this.arena.groundY, 1, false);
      this.p2.reset(356, this.arena.groundY, -1, false);

      this.ui.populateVersusScreen(p1Id, p2Id, this.mode, this.bestOf);
      this.stateTimer = 2.0;
      this.setState("VERSUS");
    }

    beginRound(isFirstRound) {
      if (!this.p1 || !this.p2) {
        this.p1 = new Fighter(CHARACTER_ROSTER[this.p1CharId], 0, false);
        this.p2 = new Fighter(CHARACTER_ROSTER[this.p2CharId], 1, this.mode === "SINGLE");
      }
      this.p1.reset(124, this.arena.groundY, 1, !isFirstRound);
      this.p2.reset(356, this.arena.groundY, -1, !isFirstRound);
      this.combat.reset();
      this.ai.reset();
      this._clearBuffers();

      this.matchTimer = this.matchDuration;
      this.bannerText = `${this.i18n.t("hudRound")} ${this.round}`;
      this.stateTimer = 1.25;
      this.announcedFight = false;
      this.setState("ROUND_INTRO");
    }

    restartMatch() {
      this.round = 1;
      this.roundsWon = [0, 0];
      this.matchElapsed = 0;
      this.beginRound(true);
    }

    _clearBuffers() {
      for (const c of this.ctrl) {
        c.buffer.jump = 0;
        c.buffer.attack = 0;
        c.buffer.heavy = 0;
        c.buffer.special = 0;
        c.buffer.ultimate = 0;
      }
    }

    /* =====================================================================
       ONLINE AUTHORITATIVE MATCH SYNCHRONIZATION HANDLERS
       ===================================================================== */
    onOnlineMatchStart(msg) {
      this.mode = "ONLINE";
      this.p1CharId = msg.p1CharId;
      this.p2CharId = msg.p2CharId;
      this.bestOf = msg.bestOf || 3;
      this.arena.setInteractive(msg.interactiveEnabled !== false);
      this.setArena(msg.arenaId);

      this.round = 1;
      this.roundsWon = [0, 0];
      this.matchElapsed = 0;
      this.onlineSnapshot = null;

      this.p1 = new Fighter(CHARACTER_ROSTER[msg.p1CharId], 0, false);
      this.p2 = new Fighter(CHARACTER_ROSTER[msg.p2CharId], 1, false);
      this.p1.reset(124, this.arena.groundY, 1, false);
      this.p2.reset(356, this.arena.groundY, -1, false);
      this.combat.reset();

      this.ui.populateVersusScreen(this.p1CharId, this.p2CharId, "ONLINE", this.bestOf);
      this.setState("VERSUS");
    }

    onOnlineStateSnapshot(snap) {
      this.onlineSnapshot = snap;
      this.round = snap.round;
      this.bestOf = snap.bestOf;
      this.roundsWon = snap.roundsWon;
      this.matchTimer = snap.matchTimer;
      this.matchElapsed = snap.matchElapsed;

      this.combat.applyProjectileSnapshots(snap.projectiles);

      // Process authoritative server combat & round events for local SFX/VFX!
      if (snap.events && snap.events.length) {
        for (const ev of snap.events) {
          this._handleServerEvent(ev);
        }
      }

      if (this.state !== "PAUSED" && this.state !== "SETTINGS") {
        if (snap.phase === "VERSUS") {
          this.setState("VERSUS");
        } else if (snap.phase === "ROUND_INTRO") {
          this.bannerText = `${this.i18n.t("hudRound")} ${snap.round}`;
          this.setState("ROUND_INTRO");
        } else if (snap.phase === "FIGHTING") {
          this.setState("FIGHTING");
        } else if (snap.phase === "ROUND_OVER") {
          this.setState("ROUND_OVER");
        } else if (snap.phase === "MATCH_OVER" && this.state !== "MATCH_OVER") {
          const winner = snap.matchWinnerSlot === 0 ? this.p1 : this.p2;
          const myWon = snap.matchWinnerSlot === this.network.slot;
          if (myWon) this.audio.playVictory();
          else this.audio.playDefeat();
          this.ui.populateResultScreen(snap.matchWinnerSlot, winner, snap.roundsWon, snap.matchElapsed);
          this.setState("MATCH_OVER");
        }
      }
    }

    _handleServerEvent(ev) {
      const d = ev.payload || {};
      switch (ev.type) {
        case "fight_start":
          this.audio.playFightAnnounce();
          break;
        case "jump":
          this.audio.playJump(d.charId);
          this.combat.spawnDust(d.x || 240, this.arena.groundY, 4);
          break;
        case "light":
          this.audio.playBasicAttack(d.charId);
          break;
        case "heavy":
          this.audio.playHeavyAttack(d.charId, d.charged);
          break;
        case "special":
          this.audio.playSpecial(d.charId);
          break;
        case "ult_flash":
          this.audio.playUltimate(d.charId);
          this.combat.ultBannerActor = d.actor || "";
          this.combat.ultBannerText = d.ultName || "";
          this.combat.ultBannerTimer = 1.25;
          this.combat.screenFlashTimer = 0.22;
          this.combat.triggerShake(6.5, 0.28);
          break;
        case "hit":
          this.combat.spawnHitVFX(d.hitX, d.hitY, d.isKO ? "ultimate" : d.hitType, d.dir);
          this.combat.spawnDamagePopup(d.defenderX, d.defenderY, d.damage, d.hitType, this.i18n);
          this.combat.triggerShake(d.isKO ? 10 : d.hitType === "light" ? 3.2 : 6.5, 0.2);
          this.audio.playHit(d.isKO ? "ultimate" : d.hitType);
          if (d.isKO) this.audio.playKO();
          break;
        case "round_end":
          this.bannerText = d.byKO ? this.i18n.t("hudKO") : this.i18n.t("hudTimeOver");
          break;
        default:
          break;
      }
    }

    onOnlineOpponentLeft() {
      this.ui.showToast(this.i18n.t("onlineOpponentLeft"));
      if (this.state !== "ONLINE" && this.state !== "MAIN_MENU") {
        this.setState("ONLINE");
      }
    }

    /* =====================================================================
       DUAL KEYBOARD (P1 + P2 LOCAL) & BROWSER GAMEPAD API INPUT HANDLING
       ===================================================================== */
    _bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        // Ignore game hotkeys when typing in room code / server URL input fields!
        if (
          e.target &&
          (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")
        ) {
          return;
        }

        const code = e.code;
        const key = (e.key || "").toLowerCase();
        this.audio.init();

        if ((code === "KeyM" || key === "m") && !e.repeat) {
          this.audio.toggleMute();
          this.ui.syncSettingsUI();
          return;
        }

        if (code === "Escape" && !e.repeat) {
          if (this.state === "FIGHTING" || this.state === "ROUND_INTRO" || this.state === "PAUSED") {
            this.togglePause();
          } else if (this.state === "SETTINGS") {
            this.audio.playUIClick();
            this.setState(this.ui.settingsReturnState);
          } else if (this.state === "CREDITS" || this.state === "CHAR_SELECT" || this.state === "ONLINE") {
            this.audio.playUIClick();
            this.setState("MAIN_MENU");
          } else if (this.state === "ARENA_SELECT") {
            this.audio.playUIClick();
            this.setState(this.ui.arenaGalleryMode ? "MAIN_MENU" : "CHAR_SELECT");
          }
          return;
        }

        // Keyboard navigation in Character Select (P1: A/D + J, P2 Local: Arrows + Num1)
        if (this.state === "CHAR_SELECT" && !e.repeat) {
          if (code === "KeyA" || key === "a") return this.ui.cycleFighter(1, -1);
          if (code === "KeyD" || key === "d") return this.ui.cycleFighter(1, 1);
          if (code === "ArrowLeft") return this.ui.cycleFighter(2, -1);
          if (code === "ArrowRight") return this.ui.cycleFighter(2, 1);
          if (code === "Enter" || code === "Space" || code === "KeyJ" || code === "Numpad1") {
            e.preventDefault();
            return this.ui.handleCharSelectConfirm();
          }
        }

        // Keyboard navigation in Arena Select
        if (this.state === "ARENA_SELECT" && !e.repeat) {
          if (code === "KeyA" || code === "ArrowLeft" || code === "KeyQ") return this.ui.cycleArena(-1);
          if (code === "KeyD" || code === "ArrowRight" || code === "KeyE") return this.ui.cycleArena(1);
          if (code === "Enter" || code === "Space" || code === "KeyJ") {
            e.preventDefault();
            document.getElementById("btn-arena-confirm").click();
            return;
          }
        }

        // Match Combat Controls: P1 (WASD + J/K/L/U) & P2 Local (Arrows + Numpad1-4 / ,.;')
        const mapped = this._mapKey(code, key);
        if (mapped) {
          const { player, action } = mapped;
          const c = this.ctrl[player];
          if (
            ["LEFT", "RIGHT", "JUMP", "ATTACK", "HEAVY", "SPECIAL", "ULTIMATE"].includes(action)
          ) {
            e.preventDefault();
          }

          if (!c.keysDown.has(action)) {
            c.keysDown.add(action);
            if (action === "LEFT" || action === "RIGHT") {
              const dir = action === "LEFT" ? -1 : 1;
              const now = performance.now();
              if (c.lastTapDir === dir && now - c.lastTapTime < 260) {
                c.runningDir = dir;
              } else {
                c.runningDir = 0;
              }
              c.lastTapDir = dir;
              c.lastTapTime = now;
            }
            if (action === "JUMP") c.buffer.jump = 0.12;
            if (action === "ATTACK") c.buffer.attack = 0.12;
            if (action === "HEAVY") c.buffer.heavy = 0.12;
            if (action === "SPECIAL") c.buffer.special = 0.12;
            if (action === "ULTIMATE") c.buffer.ultimate = 0.14;
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        const mapped = this._mapKey(e.code, (e.key || "").toLowerCase());
        if (mapped) {
          const c = this.ctrl[mapped.player];
          c.keysDown.delete(mapped.action);
          if (
            (mapped.action === "LEFT" && c.runningDir === -1) ||
            (mapped.action === "RIGHT" && c.runningDir === 1)
          ) {
            c.runningDir = 0;
          }
        }
      });

      window.addEventListener("blur", () => {
        for (const c of this.ctrl) {
          c.keysDown.clear();
          c.runningDir = 0;
        }
      });
    }

    _mapKey(code, key) {
      // PLAYER 1: A/D Move, W Jump, J Light, K Heavy(Hold:Charge), L Special, U Ultimate
      if (code === "KeyA" || key === "a") return { player: 0, action: "LEFT" };
      if (code === "KeyD" || key === "d") return { player: 0, action: "RIGHT" };
      if (code === "KeyW" || key === "w") return { player: 0, action: "JUMP" };
      if (code === "KeyJ" || key === "j") return { player: 0, action: "ATTACK" };
      if (code === "KeyK" || key === "k") return { player: 0, action: "HEAVY" };
      if (code === "KeyL" || key === "l") return { player: 0, action: "SPECIAL" };
      if (code === "KeyU" || key === "u") return { player: 0, action: "ULTIMATE" };

      // PLAYER 2 (Local): Arrows Move/Jump, Numpad 1/2/3/4 (+ laptop fallback , . ; ')
      if (code === "ArrowLeft") return { player: 1, action: "LEFT" };
      if (code === "ArrowRight") return { player: 1, action: "RIGHT" };
      if (code === "ArrowUp") return { player: 1, action: "JUMP" };
      if (code === "Numpad1" || code === "Comma") return { player: 1, action: "ATTACK" };
      if (code === "Numpad2" || code === "Period") return { player: 1, action: "HEAVY" };
      if (code === "Numpad3" || code === "Semicolon") return { player: 1, action: "SPECIAL" };
      if (code === "Numpad4" || code === "Quote") return { player: 1, action: "ULTIMATE" };

      return null;
    }

    _pollGamepads() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return [null, null];
      const pads = navigator.getGamepads();
      const active = [];
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) active.push(pads[i]);
      }
      if (active.length !== this.connectedGamepads) {
        this.connectedGamepads = active.length;
        this.ui.updateGamepadLabel(active.length);
      }
      return [active[0] || null, active[1] || null];
    }

    _consumePlayerInput(playerIdx, dt, fighter, gamepad) {
      const c = this.ctrl[playerIdx];
      let left = c.keysDown.has("LEFT");
      let right = c.keysDown.has("RIGHT");
      let run =
        (left && c.runningDir === -1) ||
        (right && c.runningDir === 1);
      let heavyHeld = c.keysDown.has("HEAVY");

      let jumpPressed = c.buffer.jump > 0;
      let attackPressed = c.buffer.attack > 0;
      let heavyPressed = c.buffer.heavy > 0;
      let specialPressed = c.buffer.special > 0;
      let ultimatePressed = c.buffer.ultimate > 0;

      // Merge Browser Gamepad API inputs seamlessly
      if (gamepad) {
        const axX = gamepad.axes[0] || 0;
        const dLeft = gamepad.buttons[14]?.pressed;
        const dRight = gamepad.buttons[15]?.pressed;
        if (axX < -0.25 || dLeft) left = true;
        if (axX > 0.25 || dRight) right = true;
        if (Math.abs(axX) > 0.85 || gamepad.buttons[4]?.pressed) run = true;

        const gJump = Boolean(gamepad.buttons[0]?.pressed || gamepad.buttons[12]?.pressed);
        const gLight = Boolean(gamepad.buttons[2]?.pressed);
        const gHeavy = Boolean(gamepad.buttons[3]?.pressed);
        const gSpec = Boolean(gamepad.buttons[1]?.pressed);
        const gUlt = Boolean(gamepad.buttons[5]?.pressed || gamepad.buttons[7]?.pressed);

        if (gJump && !c.gpPrev.jump) jumpPressed = true;
        if (gLight && !c.gpPrev.attack) attackPressed = true;
        if (gHeavy && !c.gpPrev.heavy) heavyPressed = true;
        if (gSpec && !c.gpPrev.special) specialPressed = true;
        if (gUlt && !c.gpPrev.ultimate) ultimatePressed = true;
        if (gHeavy) heavyHeld = true;

        c.gpPrev = {
          jump: gJump,
          attack: gLight,
          heavy: gHeavy,
          special: gSpec,
          ultimate: gUlt,
        };
      }

      c.buffer.jump = Math.max(0, c.buffer.jump - dt);
      c.buffer.attack = Math.max(0, c.buffer.attack - dt);
      c.buffer.heavy = Math.max(0, c.buffer.heavy - dt);
      c.buffer.special = Math.max(0, c.buffer.special - dt);
      c.buffer.ultimate = Math.max(0, c.buffer.ultimate - dt);

      if (fighter && !fighter.isBusy()) {
        if (jumpPressed && fighter.isGrounded(this.arena.groundY)) c.buffer.jump = 0;
        if (attackPressed && fighter.basicCooldown <= 0) c.buffer.attack = 0;
        if (heavyPressed && fighter.heavyCooldown <= 0) c.buffer.heavy = 0;
        if (specialPressed && fighter.specialCooldown <= 0) c.buffer.special = 0;
        if (ultimatePressed && fighter.ultMeter >= fighter.maxUlt) c.buffer.ultimate = 0;
      }

      return {
        left,
        right,
        run,
        jumpPressed,
        attackPressed,
        heavyPressed,
        heavyHeld,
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
      const pads = this._pollGamepads();

      const activeFighters =
        this.p1 && this.p2 && (this.state === "FIGHTING" || this.state === "ROUND_INTRO")
          ? [this.p1, this.p2]
          : null;

      if (this.state !== "PAUSED") {
        this.arena.update(dt, this.globalTime, activeFighters, this.audio, this.i18n, this.combat);
      }

      this.ui.updateLivePreviews(this.globalTime);

      // ---- ONLINE CLIENT TICK (Interpolates Authoritative Server State & Sends Inputs) ----
      if (this.mode === "ONLINE" && this.p1 && this.p2 && this.onlineSnapshot) {
        this.p1.animTime += dt;
        this.p2.animTime += dt;
        this.p1.applySnapshot(this.onlineSnapshot.p1, dt);
        this.p2.applySnapshot(this.onlineSnapshot.p2, dt);
        if (this.p1.trailingHp > this.p1.hp) this.p1.trailingHp = Math.max(this.p1.hp, this.p1.trailingHp - 45 * dt);
        if (this.p2.trailingHp > this.p2.hp) this.p2.trailingHp = Math.max(this.p2.hp, this.p2.trailingHp - 45 * dt);
        this.combat._updateVFX(dt);
        if (this.combat.shakeTime > 0) this.combat.shakeTime = Math.max(0, this.combat.shakeTime - dt);
        if (this.combat.ultBannerTimer > 0) this.combat.ultBannerTimer = Math.max(0, this.combat.ultBannerTimer - dt);
        if (this.combat.screenFlashTimer > 0) this.combat.screenFlashTimer = Math.max(0, this.combat.screenFlashTimer - dt);

        if (this.state === "FIGHTING") {
          this.onlineInputSendTimer -= dt;
          const myFighter = this.network.slot === 0 ? this.p1 : this.p2;
          const inp = this._consumePlayerInput(0, dt, myFighter, pads[0]);
          const hasAction =
            inp.jumpPressed || inp.attackPressed || inp.heavyPressed || inp.specialPressed || inp.ultimatePressed;
          if (hasAction || this.onlineInputSendTimer <= 0) {
            this.onlineInputSendTimer = 1 / 30;
            this.network.sendInput(inp);
          }
        }
        return;
      }

      // ---- OFFLINE (1P VS IA & 2P LOCAL) SIMULATION ----
      if (this.state === "VERSUS") {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) this.beginRound(true);
        return;
      }

      if (this.state === "ROUND_INTRO") {
        this.stateTimer -= dt;
        if (!this.announcedFight && this.stateTimer <= 0.45) {
          this.announcedFight = true;
          this.bannerText = this.i18n.t("hudFight");
          this.audio.playFightAnnounce();
        }
        this.p1.update(dt, this.arena, this.p2, this.audio, this.combat);
        this.p2.update(dt, this.arena, this.p1, this.audio, this.combat);
        if (this.stateTimer <= 0) this.setState("FIGHTING");
        return;
      }

      if (this.state === "FIGHTING") {
        this.matchElapsed += dt;
        this.matchTimer = Math.max(0, this.matchTimer - dt);

        const frozen = this.combat.update(dt, this.p1, this.p2, this.arena, this.audio, this.i18n);

        if (!frozen) {
          const p1Input = this._consumePlayerInput(0, dt, this.p1, pads[0]);
          const p2Input =
            this.mode === "LOCAL"
              ? this._consumePlayerInput(1, dt, this.p2, pads[1])
              : this.ai.computeInput(dt, this.p2, this.p1, this.arena, this.combat);

          this.p1.applyInput(p1Input, this.arena, this.p2, this.audio, this.combat);
          this.p2.applyInput(p2Input, this.arena, this.p1, this.audio, this.combat);

          this.p1.update(dt, this.arena, this.p2, this.audio, this.combat);
          this.p2.update(dt, this.arena, this.p1, this.audio, this.combat);
        }

        if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.matchTimer <= 0) {
          const byKO = this.p1.hp <= 0 || this.p2.hp <= 0;
          const p1Pct = this.p1.hp / this.p1.maxHp;
          const p2Pct = this.p2.hp / this.p2.maxHp;

          if (p1Pct > p2Pct) {
            this.roundsWon[0] += 1;
            this.p1.state = "VICTORY";
            this.bannerText = byKO ? this.i18n.t("hudKO") : this.i18n.t("hudTimeOver");
          } else if (p2Pct > p1Pct) {
            this.roundsWon[1] += 1;
            this.p2.state = "VICTORY";
            this.bannerText = byKO ? this.i18n.t("hudKO") : this.i18n.t("hudTimeOver");
          } else {
            this.bannerText = this.i18n.t("hudDraw");
          }

          this.stateTimer = 1.65;
          this.setState("ROUND_OVER");
        }
        return;
      }

      if (this.state === "ROUND_OVER") {
        const slowDt = dt * 0.38;
        this.combat.update(slowDt, this.p1, this.p2, this.arena, this.audio, this.i18n);
        this.p1.update(slowDt, this.arena, this.p2, this.audio, this.combat);
        this.p2.update(slowDt, this.arena, this.p1, this.audio, this.combat);

        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          const needed = Math.ceil(this.bestOf / 2);
          if (this.roundsWon[0] >= needed || this.roundsWon[1] >= needed) {
            const winnerSlot = this.roundsWon[0] >= needed ? 0 : 1;
            const winner = winnerSlot === 0 ? this.p1 : this.p2;
            if (winnerSlot === 0 || this.mode === "LOCAL") this.audio.playVictory();
            else this.audio.playDefeat();
            this.ui.populateResultScreen(winnerSlot, winner, this.roundsWon, this.matchElapsed);
            this.setState("MATCH_OVER");
          } else {
            this.round += 1;
            this.beginRound(false);
          }
        }
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      const shake = this.combat.getCameraOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      this.arena.renderBackground(ctx, this.globalTime);

      const inAttract =
        this.state === "MAIN_MENU" ||
        this.state === "CHAR_SELECT" ||
        this.state === "ARENA_SELECT" ||
        this.state === "ONLINE" ||
        this.state === "CREDITS" ||
        this.state === "VERSUS" ||
        (this.state === "SETTINGS" && this.ui.settingsReturnState === "MAIN_MENU");

      if (inAttract) {
        const leftId = this.ui ? this.ui.p1CharId : "el_silbon";
        const rightId = this.ui ? this.ui.p2CharId : "teke_teke";
        ctx.save();
        ctx.translate(310, this.arena.groundY);
        Sprites.drawFighterSprite(ctx, leftId, "IDLE", this.globalTime, 1, false);
        ctx.restore();
        ctx.save();
        ctx.translate(414, this.arena.groundY);
        Sprites.drawFighterSprite(ctx, rightId, "IDLE", this.globalTime, -1, false);
        ctx.restore();
      } else if (this.p1 && this.p2) {
        this.p1.render(ctx, this.i18n);
        this.p2.render(ctx, this.i18n);
        this.combat.render(ctx);
      }

      this.arena.renderForeground(ctx);
      ctx.restore();

      const showHUD =
        this.state === "ROUND_INTRO" ||
        this.state === "FIGHTING" ||
        this.state === "PAUSED" ||
        this.state === "ROUND_OVER" ||
        this.state === "MATCH_OVER" ||
        (this.state === "SETTINGS" && this.ui.settingsReturnState === "PAUSED");

      if (showHUD) {
        this.ui.renderCombatHUD(
          ctx,
          this.p1,
          this.p2,
          this.matchTimer,
          this.state,
          this.stateTimer,
          this.bannerText,
          this.roundsWon,
          this.bestOf,
          this.round,
          this.globalTime
        );
      }
    }
  }

  window.ULF.Game = Game;
})();
