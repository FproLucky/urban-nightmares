/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   UI MANAGER (Menus, Character & Arena Select, Versus, Settings & Arcade HUD)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const { px, drawPixelText, drawCharacterPortrait, drawFighterSprite } = window.ULF.Sprites;
  const { CHARACTER_ROSTER, CHARACTER_ORDER, ARENA_CATALOG, ARENA_ORDER } = window.ULF;

  class UIManager {
    constructor(game) {
      this.game = game;
      this.selectedCharId = "el_silbon";
      this.selectedArenaId = this.game.arena.id || "night_street";
      this.settingsReturnState = "MAIN_MENU";
      this.crtEnabled = localStorage.getItem("ulf_crt") !== "false";

      this.screens = {
        MAIN_MENU: document.getElementById("screen-main-menu"),
        CHAR_SELECT: document.getElementById("screen-char-select"),
        VERSUS: document.getElementById("screen-versus"),
        SETTINGS: document.getElementById("screen-settings"),
        PAUSED: document.getElementById("screen-pause"),
        MATCH_OVER: document.getElementById("screen-result"),
      };

      this.appShell = document.getElementById("app-shell");
      this.btnPauseQuick = document.getElementById("btn-pause-quick");
      this.btnMuteQuick = document.getElementById("btn-mute-quick");

      // Character & Arena select elements
      this.rosterGrid = document.getElementById("roster-grid");
      this.arenaGrid = document.getElementById("arena-selector-grid");
      this.selectArenaLabel = document.getElementById("select-arena-label");
      this.dossierCanvas = document.getElementById("dossier-preview-canvas");
      this.dossierOrigin = document.getElementById("dossier-origin");
      this.dossierName = document.getElementById("dossier-name");
      this.dossierEpithet = document.getElementById("dossier-epithet");
      this.dossierDesc = document.getElementById("dossier-desc");

      this.dossierHeavyName = document.getElementById("dossier-heavy-name");
      this.dossierHeavyDesc = document.getElementById("dossier-heavy-desc");
      this.dossierSpecialName = document.getElementById("dossier-special-name");
      this.dossierSpecialDesc = document.getElementById("dossier-special-desc");
      this.dossierUltName = document.getElementById("dossier-ult-name");
      this.dossierUltDesc = document.getElementById("dossier-ult-desc");

      this.matchupPreviewText = document.getElementById("matchup-preview-text");

      // Versus elements
      this.vsCanvasP1 = document.getElementById("vs-canvas-p1");
      this.vsCanvasP2 = document.getElementById("vs-canvas-p2");
      this.vsNameP1 = document.getElementById("vs-name-p1");
      this.vsNameP2 = document.getElementById("vs-name-p2");
      this.vsOriginP1 = document.getElementById("vs-origin-p1");
      this.vsOriginP2 = document.getElementById("vs-origin-p2");
      this.vsStageTag = document.getElementById("vs-stage-tag");

      // Settings elements
      this.btnSettingMute = document.getElementById("btn-setting-mute");
      this.inputVolume = document.getElementById("input-volume");
      this.labelVolume = document.getElementById("label-volume");
      this.btnSettingDifficulty = document.getElementById("btn-setting-difficulty");
      this.btnSettingCRT = document.getElementById("btn-setting-crt");

      // Result elements
      this.resultHeading = document.getElementById("result-heading");
      this.resultSubtitle = document.getElementById("result-subtitle");
      this.resultWinnerCanvas = document.getElementById("result-winner-canvas");
      this.statWinnerName = document.getElementById("stat-winner-name");
      this.statHpLeft = document.getElementById("stat-hp-left");
      this.statTimeElapsed = document.getElementById("stat-time-elapsed");

      this._buildRosterCards();
      this._buildArenaCards();
      this._bindEvents();
      this.syncSettingsUI();
      this.selectCharacter(this.selectedCharId, false);
      this.selectArena(this.selectedArenaId, false);
    }

    _buildRosterCards() {
      this.rosterGrid.innerHTML = "";
      this.cardElements = {};

      CHARACTER_ORDER.forEach((charId) => {
        const data = CHARACTER_ROSTER[charId];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "roster-card";
        card.dataset.charId = charId;
        card.setAttribute("role", "option");

        const portraitCanvas = document.createElement("canvas");
        portraitCanvas.width = 64;
        portraitCanvas.height = 64;
        portraitCanvas.className = "card-portrait-canvas";
        drawCharacterPortrait(portraitCanvas, charId, 0, 0, 64, 64, 0);

        const info = document.createElement("div");
        info.className = "card-info";
        info.innerHTML = `
          <div class="card-origin">${data.country}</div>
          <div class="card-name">${data.name}</div>
          <div class="card-style">${data.styleLabel}</div>
        `;

        const indicator = document.createElement("div");
        indicator.className = "card-role-indicator";
        indicator.textContent = "P1";

        card.appendChild(portraitCanvas);
        card.appendChild(info);
        card.appendChild(indicator);

        card.addEventListener("mouseenter", () => {
          this.game.audio.playUIHover();
        });
        card.addEventListener("click", () => {
          this.selectCharacter(charId, true);
        });

        this.rosterGrid.appendChild(card);
        this.cardElements[charId] = { card, portraitCanvas, indicator };
      });
    }

    _buildArenaCards() {
      if (!this.arenaGrid) return;
      this.arenaGrid.innerHTML = "";
      this.arenaButtons = {};

      ARENA_ORDER.forEach((arenaId) => {
        const cfg = ARENA_CATALOG[arenaId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "arena-card-btn";
        btn.dataset.arenaId = arenaId;
        btn.setAttribute("role", "option");

        const swatch = document.createElement("span");
        swatch.className = "arena-swatch";
        swatch.style.backgroundColor = cfg.accent;

        const label = document.createElement("span");
        label.textContent = cfg.shortName;

        btn.appendChild(swatch);
        btn.appendChild(label);

        btn.addEventListener("mouseenter", () => this.game.audio.playUIHover());
        btn.addEventListener("click", () => this.selectArena(arenaId, true));

        this.arenaGrid.appendChild(btn);
        this.arenaButtons[arenaId] = btn;
      });
    }

    _bindEvents() {
      document.querySelectorAll(".pixel-btn, .pixel-icon-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => this.game.audio.playUIHover());
      });

      this.btnMuteQuick.addEventListener("click", () => {
        this.game.audio.toggleMute();
        this.syncSettingsUI();
      });

      this.btnPauseQuick.addEventListener("click", () => {
        this.game.togglePause();
      });

      // Main Menu
      document.getElementById("btn-menu-play").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("CHAR_SELECT");
      });

      document.getElementById("btn-menu-select").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("CHAR_SELECT");
      });

      document.getElementById("btn-menu-settings").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openSettings("MAIN_MENU");
      });

      // Character & Arena Selection
      document.getElementById("btn-select-back").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("MAIN_MENU");
      });

      document.getElementById("btn-confirm-fighter").addEventListener("click", () => {
        this.confirmCharacterSelection();
      });

      // Versus skip
      this.screens.VERSUS.addEventListener("click", () => {
        if (this.game.state === "VERSUS" && this.game.stateTimer < 1.8) {
          this.game.beginArenaFight();
        }
      });

      // Settings
      const closeSettings = () => {
        this.game.audio.playUIClick();
        this.game.setState(this.settingsReturnState);
      };
      document.getElementById("btn-settings-close").addEventListener("click", closeSettings);
      document.getElementById("btn-settings-done").addEventListener("click", closeSettings);

      this.btnSettingMute.addEventListener("click", () => {
        this.game.audio.toggleMute();
        this.syncSettingsUI();
      });

      this.inputVolume.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        this.game.audio.setVolume(val / 100);
        this.syncSettingsUI();
      });

      this.btnSettingDifficulty.addEventListener("click", () => {
        this.game.audio.playUIClick();
        const order = ["EASY", "NORMAL", "HARD"];
        const next = order[(order.indexOf(this.game.ai.difficulty) + 1) % order.length];
        this.game.setDifficulty(next);
        this.syncSettingsUI();
      });

      this.btnSettingCRT.addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.crtEnabled = !this.crtEnabled;
        localStorage.setItem("ulf_crt", String(this.crtEnabled));
        this.syncSettingsUI();
      });

      // Pause
      document.getElementById("btn-pause-resume").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("FIGHTING");
      });

      document.getElementById("btn-pause-restart").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.restartMatch();
      });

      document.getElementById("btn-pause-select").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("CHAR_SELECT");
      });

      document.getElementById("btn-pause-settings").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openSettings("PAUSED");
      });

      document.getElementById("btn-pause-menu").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("MAIN_MENU");
      });

      // Result
      document.getElementById("btn-result-rematch").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.restartMatch();
      });

      document.getElementById("btn-result-select").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("CHAR_SELECT");
      });

      document.getElementById("btn-result-menu").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("MAIN_MENU");
      });
    }

    openSettings(returnState) {
      this.settingsReturnState = returnState || "MAIN_MENU";
      this.syncSettingsUI();
      this.game.setState("SETTINGS");
    }

    syncSettingsUI() {
      const muted = this.game.audio.muted;
      const pct = Math.round(this.game.audio.volume * 100);

      this.btnMuteQuick.textContent = muted ? "SFX: MUTED" : "SFX: ON";
      this.btnSettingMute.textContent = muted ? "MUTED" : "ENABLED";
      this.inputVolume.value = String(pct);
      this.labelVolume.textContent = `${pct}%`;
      this.btnSettingDifficulty.textContent = this.game.ai.difficulty;
      this.btnSettingCRT.textContent = this.crtEnabled ? "ON" : "OFF";

      this.appShell.classList.toggle("crt-enabled", this.crtEnabled);
    }

    getOpponentCharId(p1Id) {
      return p1Id === "el_silbon" ? "teke_teke" : "el_silbon";
    }

    selectArena(arenaId, playSound = true) {
      if (!ARENA_CATALOG[arenaId]) return;
      this.selectedArenaId = arenaId;
      if (playSound) this.game.audio.playUIClick();

      this.game.setArena(arenaId);
      const cfg = ARENA_CATALOG[arenaId];

      if (this.selectArenaLabel) {
        this.selectArenaLabel.textContent = `ARENA: ${cfg.name}`;
      }
      if (this.vsStageTag) {
        this.vsStageTag.textContent = cfg.name;
      }

      if (this.arenaButtons) {
        ARENA_ORDER.forEach((id) => {
          const btn = this.arenaButtons[id];
          if (btn) {
            const isSel = id === arenaId;
            btn.classList.toggle("selected", isSel);
            btn.setAttribute("aria-selected", String(isSel));
          }
        });
      }
    }

    cycleArena(delta) {
      const idx = ARENA_ORDER.indexOf(this.selectedArenaId);
      const nextIdx = (idx + delta + ARENA_ORDER.length) % ARENA_ORDER.length;
      this.selectArena(ARENA_ORDER[nextIdx], true);
    }

    selectCharacter(charId, playSound = true) {
      if (!CHARACTER_ROSTER[charId]) return;
      this.selectedCharId = charId;
      if (playSound) this.game.audio.playUIClick();

      const data = CHARACTER_ROSTER[charId];
      const cpuId = this.getOpponentCharId(charId);
      const cpuData = CHARACTER_ROSTER[cpuId];

      CHARACTER_ORDER.forEach((id) => {
        const entry = this.cardElements[id];
        const isSelected = id === charId;
        entry.card.classList.toggle("selected", isSelected);
        entry.card.setAttribute("aria-selected", String(isSelected));
        entry.indicator.textContent = isSelected ? "P1 SELECTED" : "CPU FOE";
      });

      this.dossierOrigin.textContent = `ORIGIN: ${data.country}`;
      this.dossierName.textContent = data.name;
      this.dossierEpithet.textContent = data.epithet;
      this.dossierDesc.textContent = data.description;

      if (this.dossierHeavyName) {
        this.dossierHeavyName.textContent = `${data.heavyAttack.name} (HOLD: CHARGE)`;
      }
      if (this.dossierHeavyDesc) {
        this.dossierHeavyDesc.textContent = data.heavyAttack.description;
      }
      this.dossierSpecialName.textContent = data.special.name;
      this.dossierSpecialDesc.textContent = data.special.description;
      if (this.dossierUltName) {
        this.dossierUltName.textContent = `ULTIMATE: ${data.ultimate.name}`;
      }
      if (this.dossierUltDesc) {
        this.dossierUltDesc.textContent = data.ultimate.description;
      }

      this._renderStatPips("stat-durability", data.uiStats.durability);
      this._renderStatPips("stat-mobility", data.uiStats.mobility);
      this._renderStatPips("stat-range", data.uiStats.range);
      this._renderStatPips("stat-power", data.uiStats.power);

      this.matchupPreviewText.textContent = `P1: ${data.name}   VS   CPU: ${cpuData.name}`;
    }

    _renderStatPips(containerId, filledCount) {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = "";
      for (let i = 0; i < 5; i++) {
        const pip = document.createElement("span");
        pip.className = i < filledCount ? "stat-pip filled" : "stat-pip";
        el.appendChild(pip);
      }
    }

    confirmCharacterSelection() {
      const p1Id = this.selectedCharId;
      const p2Id = this.getOpponentCharId(p1Id);
      this.game.audio.playUIConfirmFighter();
      this.game.startVersusPresentation(p1Id, p2Id);
    }

    showScreenForState(state) {
      Object.values(this.screens).forEach((el) => el.classList.remove("active"));

      if (this.screens[state]) {
        this.screens[state].classList.add("active");
      }

      const inCombat =
        state === "FIGHT_INTRO" || state === "FIGHTING" || state === "KO_SEQUENCE";
      this.btnPauseQuick.classList.toggle("hidden", !inCombat);
    }

    populateVersusScreen(p1Id, p2Id) {
      const d1 = CHARACTER_ROSTER[p1Id];
      const d2 = CHARACTER_ROSTER[p2Id];
      this.vsNameP1.textContent = d1.name;
      this.vsOriginP1.textContent = d1.country;
      this.vsNameP2.textContent = d2.name;
      this.vsOriginP2.textContent = d2.country;
      if (this.vsStageTag) {
        this.vsStageTag.textContent = this.game.arena.name;
      }

      drawCharacterPortrait(this.vsCanvasP1, p1Id, 0, 0, 128, 128, 0);
      drawCharacterPortrait(this.vsCanvasP2, p2Id, 0, 0, 128, 128, 0);
    }

    populateResultScreen(playerWon, winner, elapsedSec) {
      this.resultHeading.textContent = playerWon ? "VICTORY" : "DEFEAT";
      this.resultHeading.className = playerWon
        ? "result-heading victory"
        : "result-heading defeat";

      const stageName = this.game.arena.name;
      this.resultSubtitle.textContent = playerWon
        ? `${winner.charData.name} REIGNS OVER ${stageName}.`
        : `${winner.charData.name} CONSUMED YOU IN ${stageName}.`;

      this.statWinnerName.textContent = winner.charData.name;
      this.statHpLeft.textContent = `${Math.ceil(winner.hp)} / ${winner.maxHp} HP`;
      this.statTimeElapsed.textContent = `${Math.max(1, Math.round(elapsedSec))}s`;

      drawCharacterPortrait(this.resultWinnerCanvas, winner.id, 0, 0, 96, 96, 0);
    }

    updateLivePreviews(time) {
      if (this.game.state === "CHAR_SELECT" && this.dossierCanvas) {
        const ctx = this.dossierCanvas.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 112, 112);

        px(ctx, 0, 0, 112, 94, "#0b0711");
        ctx.fillStyle = "rgba(217, 30, 54, 0.16)";
        ctx.fillRect(22, 14, 68, 80);
        px(ctx, 0, 94, 112, 18, "#16101f");
        px(ctx, 0, 94, 112, 2, "#3c264a");

        ctx.save();
        ctx.translate(56, 95);
        drawFighterSprite(ctx, this.selectedCharId, "IDLE", time, 1, false);
        ctx.restore();
      } else if (this.game.state === "VERSUS") {
        if (this.game.p1 && this.game.p2) {
          drawCharacterPortrait(this.vsCanvasP1, this.game.p1.id, 0, 0, 128, 128, time);
          drawCharacterPortrait(this.vsCanvasP2, this.game.p2.id, 0, 0, 128, 128, time);
        }
      }
    }

    /* =======================================================================
       ALPHA 0.2 UPGRADED 8-BIT ARCADE HORROR COMBAT HUD (480x270 Pixel Grid)
       Features ornate health bars, Heavy status, Special bar & Ultimate Meter!
       ======================================================================= */
    renderCombatHUD(ctx, p1, p2, matchTimer, state, stateTimer, introText, finishText, time) {
      if (!p1 || !p2) return;

      // ---- 1. PLAYER 1 HUD (LEFT) ----
      // Portrait Box with ornate crimson corner trim
      px(ctx, 6, 6, 30, 30, "#000000");
      px(ctx, 7, 7, 28, 28, "#7a1428");
      px(ctx, 8, 8, 26, 26, "#140b1c");
      drawCharacterPortrait(ctx, p1.id, 9, 9, 24, 24, time);

      drawPixelText(ctx, `P1 ${p1.charData.name}`, 40, 6, {
        scale: 1,
        color: "#f2ece4",
        shadow: "#000000",
      });
      drawPixelText(ctx, `${Math.ceil(p1.hp)}/${p1.maxHp}`, 212, 6, {
        scale: 1,
        align: "right",
        color: "#c9b8c8",
        shadow: "#000000",
      });

      // Health Bar (x=40, y=15, w=172, h=10)
      this._drawHealthBar(ctx, 40, 15, 172, 10, p1.hp, p1.trailingHp, p1.maxHp, false, time);

      // Row 1 Sub-Meters: Heavy Cooldown [L] + Special Cooldown [K]
      this._drawHeavyPip(
        ctx,
        40,
        28,
        74,
        5,
        p1.heavyCooldown,
        p1.heavyMaxCooldown,
        p1.state === "HEAVY_CHARGE",
        "L:HEAVY",
        false,
        time
      );
      this._drawSpecialMeter(
        ctx,
        118,
        28,
        94,
        5,
        p1.specialCooldown,
        p1.specialMaxCooldown,
        `K:${p1.charData.special.shortLabel}`,
        false,
        time
      );

      // Row 2 Sub-Meter: ULTIMATE METER [I] (x=40, y=44, w=172, h=6)
      this._drawUltimateMeter(
        ctx,
        40,
        44,
        172,
        6,
        p1.ultMeter,
        p1.maxUlt,
        "[I] ULTIMATE",
        false,
        time
      );

      // ---- 2. CPU / PLAYER 2 HUD (RIGHT, MIRRORED) ----
      px(ctx, 444, 6, 30, 30, "#000000");
      px(ctx, 445, 7, 28, 28, "#5c2769");
      px(ctx, 446, 8, 26, 26, "#140b1c");
      drawCharacterPortrait(ctx, p2.id, 447, 9, 24, 24, time);

      drawPixelText(ctx, `${p2.charData.name} CPU`, 440, 6, {
        scale: 1,
        align: "right",
        color: "#e6d8eb",
        shadow: "#000000",
      });
      drawPixelText(ctx, `${Math.ceil(p2.hp)}/${p2.maxHp}`, 268, 6, {
        scale: 1,
        align: "left",
        color: "#c9b8c8",
        shadow: "#000000",
      });

      this._drawHealthBar(ctx, 268, 15, 172, 10, p2.hp, p2.trailingHp, p2.maxHp, true, time);

      this._drawSpecialMeter(
        ctx,
        268,
        28,
        94,
        5,
        p2.specialCooldown,
        p2.specialMaxCooldown,
        p2.charData.special.shortLabel,
        true,
        time
      );
      this._drawHeavyPip(
        ctx,
        366,
        28,
        74,
        5,
        p2.heavyCooldown,
        p2.heavyMaxCooldown,
        p2.state === "HEAVY_CHARGE",
        "HEAVY",
        true,
        time
      );

      this._drawUltimateMeter(
        ctx,
        268,
        44,
        172,
        6,
        p2.ultMeter,
        p2.maxUlt,
        "ULTIMATE",
        true,
        time
      );

      // ---- 3. CENTER MATCH TIMER ----
      px(ctx, 220, 6, 40, 27, "#000000");
      px(ctx, 221, 7, 38, 25, "#6e1428");
      px(ctx, 222, 8, 36, 23, "#261430");
      px(ctx, 223, 9, 34, 21, "#0b0610");

      const secs = Math.max(0, Math.ceil(matchTimer));
      const timeStr = secs < 10 ? `0${secs}` : `${secs}`;
      const timerColor = secs <= 15 && Math.sin(time * 12) > 0 ? "#ff3853" : "#ffd166";
      drawPixelText(ctx, timeStr, 240, 12, {
        scale: 2,
        align: "center",
        color: timerColor,
        shadow: "#000000",
      });

      // ---- 4. BOTTOM CONTROLS STRIP ----
      drawPixelText(
        ctx,
        "A/D:MOVE  W:JUMP  J:LIGHT  L:HEAVY(HOLD)  K:SPEC  I:ULT",
        240,
        260,
        {
          scale: 1,
          align: "center",
          color: "#766582",
          shadow: "#000000",
        }
      );

      // ---- 5. CENTER ANNOUNCEMENT BANNERS (FIGHT! / K.O.!) ----
      if (state === "FIGHT_INTRO" && introText) {
        px(ctx, 0, 102, 480, 48, "rgba(7, 4, 11, 0.8)");
        px(ctx, 0, 102, 480, 2, "#d91e36");
        px(ctx, 0, 148, 480, 2, "#d91e36");
        if (introText !== "FIGHT!") {
          drawPixelText(ctx, this.game.arena.name, 240, 108, {
            scale: 1,
            align: "center",
            color: "#ffd166",
            shadow: "#000000",
          });
          drawPixelText(ctx, introText, 240, 122, {
            scale: 2,
            align: "center",
            color: "#ff3853",
            shadow: "#000000",
          });
        } else {
          drawPixelText(ctx, "FIGHT!", 240, 116, {
            scale: 3,
            align: "center",
            color: "#ffd166",
            shadow: "#000000",
          });
        }
      } else if (state === "KO_SEQUENCE" && finishText) {
        const flash = Math.sin(stateTimer * 22) > 0;
        px(ctx, 0, 100, 480, 52, "rgba(8, 3, 10, 0.84)");
        px(ctx, 0, 100, 480, 3, "#ff2a44");
        px(ctx, 0, 149, 480, 3, "#ff2a44");
        drawPixelText(ctx, finishText, 240, 115, {
          scale: 3,
          align: "center",
          color: flash ? "#ffffff" : "#ff3853",
          shadow: "#000000",
        });
      }
    }

    _drawHealthBar(ctx, x, y, w, h, hp, trailingHp, maxHp, alignRight, time) {
      px(ctx, x - 1, y - 1, w + 2, h + 2, "#000000");
      px(ctx, x, y, w, h, "#6e172a");
      px(ctx, x + 1, y + 1, w - 2, h - 2, "#130a18");

      const innerW = w - 4;
      const innerH = h - 4;
      const trailRatio = Math.max(0, Math.min(1, trailingHp / maxHp));
      const hpRatio = Math.max(0, Math.min(1, hp / maxHp));

      const trailW = Math.round(innerW * trailRatio);
      const fillW = Math.round(innerW * hpRatio);

      if (trailW > 0) {
        const tx = alignRight ? x + 2 + (innerW - trailW) : x + 2;
        px(ctx, tx, y + 2, trailW, innerH, "#f2c14e");
      }

      if (fillW > 0) {
        const fx = alignRight ? x + 2 + (innerW - fillW) : x + 2;
        const lowPulse = hpRatio <= 0.25 && Math.sin(time * 15) > 0;
        const mainCol = lowPulse ? "#ff6b7d" : "#d91e36";
        const topCol = lowPulse ? "#ffffff" : "#ff5c73";

        px(ctx, fx, y + 2, fillW, innerH, mainCol);
        px(ctx, fx, y + 2, fillW, 2, topCol);
      }
    }

    _drawHeavyPip(ctx, x, y, w, h, cd, maxCd, isCharging, label, alignRight, time) {
      px(ctx, x - 1, y - 1, w + 2, h + 2, "#000000");
      px(ctx, x, y, w, h, "#170f21");

      const ratio = maxCd > 0 ? Math.max(0, Math.min(1, 1 - cd / maxCd)) : 1;
      const ready = cd <= 0.001;
      const fillW = Math.round((w - 2) * (isCharging ? 1 : ratio));

      if (fillW > 0) {
        const fx = alignRight ? x + 1 + (w - 2 - fillW) : x + 1;
        const col = isCharging
          ? Math.sin(time * 24) > 0
            ? "#ffffff"
            : "#ffd166"
          : ready
            ? "#ff7b3a"
            : "#542838";
        px(ctx, fx, y + 1, fillW, h - 2, col);
      }

      drawPixelText(ctx, isCharging ? "CHARGING!" : label, alignRight ? x + w : x, y + 7, {
        scale: 1,
        align: alignRight ? "right" : "left",
        color: isCharging ? "#ffd166" : ready ? "#ffb085" : "#665873",
        shadow: "#000000",
      });
    }

    _drawSpecialMeter(ctx, x, y, w, h, cd, maxCd, label, alignRight, time) {
      px(ctx, x - 1, y - 1, w + 2, h + 2, "#000000");
      px(ctx, x, y, w, h, "#160f1f");

      const ratio = maxCd > 0 ? Math.max(0, Math.min(1, 1 - cd / maxCd)) : 1;
      const ready = cd <= 0.001;
      const fillW = Math.round((w - 2) * ratio);

      if (fillW > 0) {
        const fx = alignRight ? x + 1 + (w - 2 - fillW) : x + 1;
        const col = ready
          ? Math.sin(time * 10) > 0
            ? "#ffd166"
            : "#ff9f1c"
          : "#7a2e8f";
        px(ctx, fx, y + 1, fillW, h - 2, col);
      }

      drawPixelText(ctx, label, alignRight ? x + w : x, y + 7, {
        scale: 1,
        align: alignRight ? "right" : "left",
        color: ready ? "#ffd166" : "#665873",
        shadow: "#000000",
      });
    }

    _drawUltimateMeter(ctx, x, y, w, h, meter, maxMeter, label, alignRight, time) {
      px(ctx, x - 1, y - 1, w + 2, h + 2, "#000000");
      px(ctx, x, y, w, h, "#1f1229");

      const ratio = Math.max(0, Math.min(1, meter / maxMeter));
      const full = meter >= maxMeter - 0.01;
      const innerW = w - 2;
      const fillW = Math.round(innerW * ratio);

      if (fillW > 0) {
        const fx = alignRight ? x + 1 + (innerW - fillW) : x + 1;
        const pulse = Math.sin(time * 16);
        const col = full
          ? pulse > 0.2
            ? "#ffd166"
            : pulse > -0.4
              ? "#ff3853"
              : "#ffffff"
          : "#c9184a";
        px(ctx, fx, y + 1, fillW, h - 2, col);
        if (full) {
          px(ctx, fx, y + 1, fillW, 1, "#ffffff");
        }
      }

      // 4-cell arcade super bar segment dividers (25% / 50% / 75%)
      for (let seg = 1; seg <= 3; seg++) {
        const sx = x + Math.round((w * seg) / 4);
        px(ctx, sx, y + 1, 1, h - 2, "#09060e");
      }

      const pct = Math.floor(ratio * 100);
      const statusText = full
        ? `${label} READY!`
        : `${label} ${pct}%`;
      drawPixelText(ctx, statusText, alignRight ? x + w : x, y + 8, {
        scale: 1,
        align: alignRight ? "right" : "left",
        color: full ? (Math.sin(time * 14) > 0 ? "#ffd166" : "#ffffff") : "#9d8ca8",
        shadow: "#000000",
      });
    }
  }

  window.ULF.UIManager = UIManager;
})();
