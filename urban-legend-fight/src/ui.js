/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   UI MANAGER (PT-BR/EN Localization, 6-Legend Arcade Select, Dedicated
   6-Arena Select, Online Lobby, Settings, Credits & Diamond-Round HUD)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const { px, drawPixelText, drawCharacterPortrait, drawFighterSprite } = window.ULF.Sprites;
  const { CHARACTER_ROSTER, CHARACTER_ORDER, ARENA_CATALOG, ARENA_ORDER } = window.ULF;

  class UIManager {
    constructor(game) {
      this.game = game;
      this.i18n = game.i18n;

      this.p1CharId = "el_silbon";
      this.p2CharId = "teke_teke";
      this.selectedArenaId = this.game.arena.id || "milharal_llanos";
      this.localSelectTurn = 1; // 1 = P1 choosing, 2 = P2 choosing (in LOCAL mode)
      this.galleryMode = false;
      this.arenaGalleryMode = false;
      this.settingsReturnState = "MAIN_MENU";

      this.crtEnabled = localStorage.getItem("ulf_crt") !== "false";
      this.scaleMode = localStorage.getItem("ulf_scale") || "fit";
      this.onlineStatus = "offline";
      this.toastTimer = null;

      this.screens = {
        MAIN_MENU: document.getElementById("screen-main-menu"),
        CHAR_SELECT: document.getElementById("screen-char-select"),
        ARENA_SELECT: document.getElementById("screen-arena-select"),
        ONLINE: document.getElementById("screen-online"),
        VERSUS: document.getElementById("screen-versus"),
        SETTINGS: document.getElementById("screen-settings"),
        CREDITS: document.getElementById("screen-credits"),
        PAUSED: document.getElementById("screen-pause"),
        MATCH_OVER: document.getElementById("screen-result"),
      };

      this.appShell = document.getElementById("app-shell");
      this.toastEl = document.getElementById("toast-notification");
      this.badgeOnlineTop = document.getElementById("badge-online-top");
      this.btnPauseQuick = document.getElementById("btn-pause-quick");
      this.btnMuteQuick = document.getElementById("btn-mute-quick");

      this.rosterGrid = document.getElementById("roster-grid");
      this.arenaCardsGrid = document.getElementById("arena-cards-grid");

      this._buildRosterTiles();
      this._buildArenaCards();
      this._populateOnlineDropdowns();
      this._bindEvents();
      this.applyLocalization();
      this.syncSettingsUI();
      this.refreshCharSelectUI();
      this.refreshArenaSelectUI();
    }

    t(key) {
      return this.i18n.t(key);
    }

    pick(obj) {
      return this.i18n.pick(obj);
    }

    showToast(text) {
      if (!this.toastEl) return;
      this.toastEl.textContent = text;
      this.toastEl.classList.remove("hidden");
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 2600);
    }

    applyLocalization() {
      document.title = this.t("appTitle");
      const versionTag = document.getElementById("lbl-version-tag");
      if (versionTag) versionTag.textContent = this.t("versionTag");
      const eye = document.getElementById("lbl-eyebrow-main");
      if (eye) eye.textContent = this.t("eyebrowMain");
      const sub = document.getElementById("lbl-subtitle-main");
      if (sub) sub.textContent = this.t("subtitleMain");

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = this.t(key);
      });

      const codeInput = document.getElementById("input-room-code");
      if (codeInput) codeInput.placeholder = this.t("onlineCodePlaceholder");

      this._buildArenaCards();
      this._populateOnlineDropdowns();
      this.syncSettingsUI();
      this.refreshCharSelectUI();
      this.refreshArenaSelectUI();
      this.setOnlineStatus(this.onlineStatus);
    }

    _buildRosterTiles() {
      this.rosterGrid.innerHTML = "";
      this.rosterTiles = {};

      CHARACTER_ORDER.forEach((charId) => {
        const data = CHARACTER_ROSTER[charId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "roster-tile";
        btn.dataset.charId = charId;

        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 64;
        c.className = "tile-portrait";
        drawCharacterPortrait(c, charId, 0, 0, 64, 64, 0);

        const nm = document.createElement("div");
        nm.className = "tile-name";
        nm.textContent = data.name;

        const tagP1 = document.createElement("span");
        tagP1.className = "tile-tag tag-p1 hidden";
        tagP1.textContent = "J1";

        const tagP2 = document.createElement("span");
        tagP2.className = "tile-tag tag-p2 hidden";
        tagP2.textContent = "J2";

        btn.appendChild(c);
        btn.appendChild(nm);
        btn.appendChild(tagP1);
        btn.appendChild(tagP2);

        btn.addEventListener("mouseenter", () => this.game.audio.playUIHover());
        btn.addEventListener("click", () => this.handleRosterTileClick(charId));

        this.rosterGrid.appendChild(btn);
        this.rosterTiles[charId] = { btn, tagP1, tagP2 };
      });
    }

    _buildArenaCards() {
      if (!this.arenaCardsGrid) return;
      this.arenaCardsGrid.innerHTML = "";
      this.arenaCards = {};

      ARENA_ORDER.forEach((arenaId) => {
        const cfg = ARENA_CATALOG[arenaId];
        const owner = CHARACTER_ROSTER[cfg.ownerId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "arena-tile-card";
        btn.dataset.arenaId = arenaId;

        const top = document.createElement("div");
        top.className = "arena-tile-top";

        const title = document.createElement("span");
        title.className = "arena-tile-title";
        title.textContent = this.pick(cfg.shortName);

        const star = document.createElement("span");
        star.className = "arena-sig-star hidden";
        star.textContent = "★";

        top.appendChild(title);
        top.appendChild(star);

        const own = document.createElement("div");
        own.className = "arena-tile-owner";
        own.textContent = `${this.t("arenaLegendOwner")} ${owner ? owner.name : ""}`;

        btn.appendChild(top);
        btn.appendChild(own);

        btn.addEventListener("mouseenter", () => this.game.audio.playUIHover());
        btn.addEventListener("click", () => this.selectArena(arenaId, true));

        this.arenaCardsGrid.appendChild(btn);
        this.arenaCards[arenaId] = { btn, star };
      });
    }

    _populateOnlineDropdowns() {
      const charSel = document.getElementById("select-online-char");
      const arenaSel = document.getElementById("select-online-arena");
      if (charSel) {
        const prev = charSel.value || this.p1CharId;
        charSel.innerHTML = "";
        CHARACTER_ORDER.forEach((id) => {
          const opt = document.createElement("option");
          opt.value = id;
          opt.textContent = CHARACTER_ROSTER[id].name;
          charSel.appendChild(opt);
        });
        charSel.value = CHARACTER_ROSTER[prev] ? prev : "el_silbon";
      }
      if (arenaSel) {
        const prev = arenaSel.value || this.selectedArenaId;
        arenaSel.innerHTML = "";
        ARENA_ORDER.forEach((id) => {
          const opt = document.createElement("option");
          opt.value = id;
          opt.textContent = this.pick(ARENA_CATALOG[id].name);
          arenaSel.appendChild(opt);
        });
        arenaSel.value = ARENA_CATALOG[prev] ? prev : "milharal_llanos";
      }
    }

    _bindEvents() {
      document.querySelectorAll(".pixel-btn, .pixel-icon-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => this.game.audio.playUIHover());
      });

      this.btnMuteQuick.addEventListener("click", () => {
        this.game.audio.toggleMute();
        this.syncSettingsUI();
      });

      this.btnPauseQuick.addEventListener("click", () => this.game.togglePause());

      // Main Menu (7 Functional Sections)
      document.getElementById("btn-menu-play").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openCharacterSelect("SINGLE", false);
      });

      document.getElementById("btn-menu-local").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openCharacterSelect("LOCAL", false);
      });

      document.getElementById("btn-menu-online").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openOnlineHub();
      });

      document.getElementById("btn-menu-characters").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openCharacterSelect("SINGLE", true);
      });

      document.getElementById("btn-menu-arenas").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openArenaSelect(true);
      });

      document.getElementById("btn-menu-settings").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openSettings("MAIN_MENU");
      });

      document.getElementById("btn-menu-credits").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("CREDITS");
      });

      document.getElementById("btn-credits-close").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("MAIN_MENU");
      });

      // Character Select
      document.getElementById("btn-select-back").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("MAIN_MENU");
      });

      document.getElementById("btn-cycle-p2").addEventListener("click", () => {
        this.cycleFighter(2, 1);
      });

      document.getElementById("btn-confirm-fighter").addEventListener("click", () => {
        this.handleCharSelectConfirm();
      });

      // Arena Select
      document.getElementById("btn-arena-back").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState(this.arenaGalleryMode ? "MAIN_MENU" : "CHAR_SELECT");
      });

      document.getElementById("btn-arena-audio-preview").addEventListener("click", () => {
        this.game.audio.init();
        this.game.audio.setArenaAudio(ARENA_CATALOG[this.selectedArenaId]);
        if (this.selectedArenaId === "milharal_llanos") {
          this.game.audio.playSilbonAmbientWhistle(0.75);
        } else {
          this.game.audio.playUIConfirmFighter();
        }
        this.showToast(this.pick(ARENA_CATALOG[this.selectedArenaId].name));
      });

      document.getElementById("btn-arena-interactive-toggle").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.arena.setInteractive(!this.game.arena.interactiveEnabled);
        this.syncSettingsUI();
        this.refreshArenaSelectUI();
      });

      document.getElementById("btn-arena-rounds-toggle").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.cycleBestOf();
        this.syncSettingsUI();
        this.refreshArenaSelectUI();
      });

      document.getElementById("btn-arena-confirm").addEventListener("click", () => {
        this.game.audio.playUIConfirmFighter();
        if (this.arenaGalleryMode) {
          this.game.setState("MAIN_MENU");
          return;
        }
        this.game.startLocalOrSingleMatch(this.p1CharId, this.p2CharId, this.selectedArenaId);
      });

      // Online Hub & Room Lobby
      document.getElementById("btn-online-back").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.network.roomCode) this.game.network.leaveRoom();
        this.game.setState("MAIN_MENU");
      });

      const serverInput = document.getElementById("input-server-url");
      if (serverInput) {
        serverInput.value = this.game.network.getDefaultWsUrl();
        serverInput.addEventListener("change", () => {
          this.game.network.setCustomUrl(serverInput.value);
          this.game.network.connect();
        });
      }

      document.getElementById("btn-online-quick").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.network.quickMatch();
      });

      document.getElementById("btn-online-create").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.network.createRoom(false);
      });

      document.getElementById("btn-online-private").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.network.createRoom(true);
      });

      document.getElementById("btn-online-join").addEventListener("click", () => {
        this.game.audio.playUIClick();
        const code = document.getElementById("input-room-code").value;
        this.game.network.joinRoom(code);
      });

      document.getElementById("btn-copy-code").addEventListener("click", () => {
        const code = this.game.network.roomCode;
        if (code && navigator.clipboard) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        this.showToast(`${this.t("onlineCopied")} (${code || ""})`);
      });

      document.getElementById("select-online-char").addEventListener("change", (e) => {
        this.game.audio.playUIClick();
        this.game.network.selectChar(e.target.value);
      });

      document.getElementById("select-online-arena").addEventListener("change", (e) => {
        this.game.audio.playUIClick();
        const rounds = Number(document.getElementById("select-online-rounds").value) || 3;
        this.selectArena(e.target.value, false);
        this.game.network.selectArena(e.target.value, this.game.arena.interactiveEnabled, rounds);
      });

      document.getElementById("select-online-rounds").addEventListener("change", (e) => {
        this.game.audio.playUIClick();
        const arena = document.getElementById("select-online-arena").value;
        this.game.network.selectArena(arena, this.game.arena.interactiveEnabled, Number(e.target.value));
      });

      document.getElementById("btn-online-ready").addEventListener("click", () => {
        this.game.audio.playUIConfirmFighter();
        this.game.network.toggleReady();
      });

      document.getElementById("btn-online-leave").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.network.leaveRoom();
      });

      // Versus click skip (single/local only)
      this.screens.VERSUS.addEventListener("click", () => {
        if (
          this.game.mode !== "ONLINE" &&
          this.game.state === "VERSUS" &&
          this.game.stateTimer < 1.8
        ) {
          this.game.beginRound(true);
        }
      });

      // Settings
      const closeSettings = () => {
        this.game.audio.playUIClick();
        this.game.setState(this.settingsReturnState);
      };
      document.getElementById("btn-settings-close").addEventListener("click", closeSettings);
      document.getElementById("btn-settings-done").addEventListener("click", closeSettings);

      document.getElementById("btn-setting-lang").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.i18n.toggleLanguage();
        this.applyLocalization();
      });

      document.getElementById("btn-setting-mute").addEventListener("click", () => {
        this.game.audio.toggleMute();
        this.syncSettingsUI();
      });

      const bindSlider = (id, bus) => {
        document.getElementById(id).addEventListener("input", (e) => {
          this.game.audio.setBusVolume(bus, Number(e.target.value) / 100);
          this.syncSettingsUI();
        });
      };
      bindSlider("input-vol-master", "master");
      bindSlider("input-vol-music", "music");
      bindSlider("input-vol-sfx", "sfx");
      bindSlider("input-vol-ambient", "ambient");

      document.getElementById("btn-setting-difficulty").addEventListener("click", () => {
        this.game.audio.playUIClick();
        const order = ["EASY", "NORMAL", "HARD"];
        const next = order[(order.indexOf(this.game.ai.difficulty) + 1) % order.length];
        this.game.setDifficulty(next);
        this.syncSettingsUI();
      });

      document.getElementById("btn-setting-rounds").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.cycleBestOf();
        this.syncSettingsUI();
        this.refreshArenaSelectUI();
      });

      document.getElementById("btn-setting-interactive").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.arena.setInteractive(!this.game.arena.interactiveEnabled);
        this.syncSettingsUI();
        this.refreshArenaSelectUI();
      });

      document.getElementById("btn-setting-folklore").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.audio.setFolkloreInverted(!this.game.audio.folkloreInvertedWhistle);
        this.syncSettingsUI();
      });

      document.getElementById("btn-setting-fullscreen").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });

      document.getElementById("btn-setting-scale").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.scaleMode = this.scaleMode === "fit" ? "pixel" : "fit";
        localStorage.setItem("ulf_scale", this.scaleMode);
        this.syncSettingsUI();
      });

      document.getElementById("btn-setting-crt").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.crtEnabled = !this.crtEnabled;
        localStorage.setItem("ulf_crt", String(this.crtEnabled));
        this.syncSettingsUI();
      });

      document.getElementById("btn-setting-vfx").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.combat.setVfxHigh(!this.game.combat.vfxHigh);
        this.syncSettingsUI();
      });

      // Pause
      document.getElementById("btn-pause-resume").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.game.setState("FIGHTING");
      });

      document.getElementById("btn-pause-restart").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") {
          this.game.network.requestRematch();
          this.showToast(this.t("waitingOpponentChar"));
        } else {
          this.game.restartMatch();
        }
      });

      document.getElementById("btn-pause-select").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") this.game.network.leaveRoom();
        this.openCharacterSelect(this.game.mode === "LOCAL" ? "LOCAL" : "SINGLE", false);
      });

      document.getElementById("btn-pause-arena").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") this.game.network.leaveRoom();
        this.openArenaSelect(false);
      });

      document.getElementById("btn-pause-settings").addEventListener("click", () => {
        this.game.audio.playUIClick();
        this.openSettings("PAUSED");
      });

      document.getElementById("btn-pause-menu").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") this.game.network.leaveRoom();
        this.game.setState("MAIN_MENU");
      });

      // Result
      document.getElementById("btn-result-rematch").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") {
          this.game.network.requestRematch();
          this.showToast(this.t("waitingOpponentChar"));
        } else {
          this.game.restartMatch();
        }
      });

      document.getElementById("btn-result-select").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") {
          this.game.setState("ONLINE");
        } else {
          this.openCharacterSelect(this.game.mode === "LOCAL" ? "LOCAL" : "SINGLE", false);
        }
      });

      document.getElementById("btn-result-arena").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") {
          this.game.setState("ONLINE");
        } else {
          this.openArenaSelect(false);
        }
      });

      document.getElementById("btn-result-menu").addEventListener("click", () => {
        this.game.audio.playUIClick();
        if (this.game.mode === "ONLINE") this.game.network.leaveRoom();
        this.game.setState("MAIN_MENU");
      });
    }

    /* =====================================================================
       NAVIGATION & SELECTION HANDLERS
       ===================================================================== */
    openCharacterSelect(mode, isGallery = false) {
      this.game.mode = mode;
      this.galleryMode = isGallery;
      this.localSelectTurn = 1;
      this.refreshCharSelectUI();
      this.game.setState("CHAR_SELECT");
    }

    openArenaSelect(isGallery = false) {
      this.arenaGalleryMode = isGallery;
      // Recommend signature arena of P1 cleanly without restricting selection!
      if (!isGallery && CHARACTER_ROSTER[this.p1CharId]) {
        this.selectArena(CHARACTER_ROSTER[this.p1CharId].signatureArena, false);
      }
      this.refreshArenaSelectUI();
      this.game.setState("ARENA_SELECT");
    }

    openOnlineHub() {
      this.game.mode = "ONLINE";
      this.game.setState("ONLINE");
      this.game.network.connect();
    }

    openSettings(returnState) {
      this.settingsReturnState = returnState || "MAIN_MENU";
      this.syncSettingsUI();
      this.game.setState("SETTINGS");
    }

    handleRosterTileClick(charId) {
      if (this.game.mode === "LOCAL" && this.localSelectTurn === 2 && !this.galleryMode) {
        this.p2CharId = charId;
      } else {
        this.p1CharId = charId;
        if (this.game.mode === "SINGLE" && this.p2CharId === charId) {
          const nextIdx = (CHARACTER_ORDER.indexOf(charId) + 1) % CHARACTER_ORDER.length;
          this.p2CharId = CHARACTER_ORDER[nextIdx];
        }
      }
      this.game.audio.playUIClick();
      this.refreshCharSelectUI();
    }

    cycleFighter(playerNum, delta) {
      const cur = playerNum === 1 ? this.p1CharId : this.p2CharId;
      const idx = CHARACTER_ORDER.indexOf(cur);
      const next = CHARACTER_ORDER[(idx + delta + CHARACTER_ORDER.length) % CHARACTER_ORDER.length];
      if (playerNum === 1) this.p1CharId = next;
      else this.p2CharId = next;
      this.game.audio.playUIClick();
      this.refreshCharSelectUI();
    }

    handleCharSelectConfirm() {
      this.game.audio.playUIConfirmFighter();
      if (this.galleryMode) {
        this.openCharacterSelect("SINGLE", false);
        return;
      }
      if (this.game.mode === "LOCAL" && this.localSelectTurn === 1) {
        this.localSelectTurn = 2;
        this.refreshCharSelectUI();
        return;
      }
      this.openArenaSelect(false);
    }

    selectArena(arenaId, playSound = true) {
      if (!ARENA_CATALOG[arenaId]) return;
      this.selectedArenaId = arenaId;
      if (playSound) this.game.audio.playUIClick();
      this.game.setArena(arenaId);
      this.refreshArenaSelectUI();
    }

    cycleArena(delta) {
      const idx = ARENA_ORDER.indexOf(this.selectedArenaId);
      const next = ARENA_ORDER[(idx + delta + ARENA_ORDER.length) % ARENA_ORDER.length];
      this.selectArena(next, true);
    }

    refreshCharSelectUI() {
      const d1 = CHARACTER_ROSTER[this.p1CharId];
      const d2 = CHARACTER_ROSTER[this.p2CharId];
      const isLocal = this.game.mode === "LOCAL" && !this.galleryMode;

      document.getElementById("char-select-heading").textContent = this.galleryMode
        ? this.t("charGalleryTitle")
        : isLocal
          ? this.t("charSelectTitleLocal")
          : this.t("charSelectTitle");

      document.getElementById("char-select-subhint").textContent = this.galleryMode
        ? this.t("subtitleMain")
        : isLocal
          ? this.localSelectTurn === 1
            ? this.t("p1TurnHint")
            : this.t("p2TurnHint")
          : this.t("p1TurnHint");

      document.getElementById("char-mode-pill").textContent = this.galleryMode
        ? this.t("modeGallery")
        : isLocal
          ? this.t("modeLocal")
          : this.t("modeSingle");

      // Highlight tiles in 2x3 grid
      CHARACTER_ORDER.forEach((id) => {
        const entry = this.rosterTiles[id];
        const isP1 = id === this.p1CharId;
        const isP2 = id === this.p2CharId;
        entry.btn.classList.toggle("sel-p1", isP1);
        entry.btn.classList.toggle("sel-p2", isP2);
        entry.tagP1.classList.toggle("hidden", !isP1);
        entry.tagP2.classList.toggle("hidden", !isP2);
        entry.tagP2.textContent = isLocal ? "J2" : "IA";
      });

      // P1 Panel
      const sig1 = ARENA_CATALOG[d1.signatureArena];
      document.getElementById("p1-origin").textContent = this.pick(d1.country);
      document.getElementById("p1-name").textContent = d1.name;
      document.getElementById("p1-epithet").textContent = this.pick(d1.epithet);
      document.getElementById("p1-sig-arena").textContent = `${this.t("signatureArenaLabel")}: ${this.pick(sig1.shortName)}`;
      document.getElementById("p1-bio").textContent = this.pick(d1.description);
      document.getElementById("p1-move-light").textContent = this.pick(d1.basicAttack.name);
      document.getElementById("p1-move-heavy").textContent = this.pick(d1.heavyAttack.name);
      document.getElementById("p1-move-special").textContent = this.pick(d1.special.name);
      document.getElementById("p1-move-ult").textContent = this.pick(d1.ultimate.name);

      this._renderStatPips("stat-durability", d1.uiStats.durability);
      this._renderStatPips("stat-mobility", d1.uiStats.mobility);
      this._renderStatPips("stat-range", d1.uiStats.range);
      this._renderStatPips("stat-power", d1.uiStats.power);

      // P2 / CPU Panel
      const sig2 = ARENA_CATALOG[d2.signatureArena];
      document.getElementById("p2-pick-badge").textContent = isLocal ? "J2" : "IA";
      document.getElementById("p2-origin").textContent = this.pick(d2.country);
      document.getElementById("p2-name").textContent = d2.name;
      document.getElementById("p2-epithet").textContent = this.pick(d2.epithet);
      document.getElementById("p2-sig-arena").textContent = `${this.t("signatureArenaLabel")}: ${this.pick(sig2.shortName)}`;
      document.getElementById("p2-bio").textContent = this.pick(d2.description);
      document.getElementById("p2-move-light").textContent = this.pick(d2.basicAttack.name);
      document.getElementById("p2-move-heavy").textContent = this.pick(d2.heavyAttack.name);
      document.getElementById("p2-move-special").textContent = this.pick(d2.special.name);
      document.getElementById("p2-move-ult").textContent = this.pick(d2.ultimate.name);

      document.getElementById("matchup-preview-text").textContent = `${d1.name}   VS   ${d2.name}`;

      const confirmBtn = document.getElementById("btn-confirm-fighter");
      if (this.galleryMode) {
        confirmBtn.textContent = `${this.t("menuPlay")} ▶`;
      } else if (isLocal && this.localSelectTurn === 1) {
        confirmBtn.textContent = this.t("confirmP1Next");
      } else if (isLocal && this.localSelectTurn === 2) {
        confirmBtn.textContent = this.t("confirmP2Next");
      } else {
        confirmBtn.textContent = this.t("confirmFighter");
      }
    }

    refreshArenaSelectUI() {
      const cfg = ARENA_CATALOG[this.selectedArenaId] || ARENA_CATALOG.milharal_llanos;
      const owner = CHARACTER_ROSTER[cfg.ownerId];
      const p1Sig = CHARACTER_ROSTER[this.p1CharId]?.signatureArena;
      const p2Sig = CHARACTER_ROSTER[this.p2CharId]?.signatureArena;

      document.getElementById("arena-select-heading").textContent = this.arenaGalleryMode
        ? this.t("arenaGalleryTitle")
        : this.t("arenaSelectTitle");
      document.getElementById("arena-select-owner").textContent =
        `${this.t("arenaLegendOwner")} ${owner ? owner.name : ""}`;

      ARENA_ORDER.forEach((id) => {
        const entry = this.arenaCards[id];
        if (!entry) return;
        entry.btn.classList.toggle("selected", id === this.selectedArenaId);
        const isSig = id === p1Sig || id === p2Sig;
        entry.star.classList.toggle("hidden", !isSig);
      });

      const isCurrentSig = this.selectedArenaId === p1Sig || this.selectedArenaId === p2Sig;
      document.getElementById("arena-detail-sig-badge").classList.toggle("hidden", !isCurrentSig);
      document.getElementById("arena-detail-sig-badge").textContent = `★ ${this.t("signatureBadge")}`;
      document.getElementById("arena-detail-interactive-badge").textContent = cfg.interactive
        ? this.t("interactiveYes")
        : this.t("interactiveNo");
      document.getElementById("arena-detail-name").textContent = this.pick(cfg.name);
      document.getElementById("arena-detail-desc").textContent = this.pick(cfg.description);
      document.getElementById("arena-detail-inter-desc").textContent = this.pick(cfg.interactiveDesc);

      document.getElementById("btn-arena-interactive-toggle").textContent = this.game.arena
        .interactiveEnabled
        ? this.t("on")
        : this.t("off");

      const boKey = this.game.bestOf === 1 ? "bo1" : this.game.bestOf === 5 ? "bo5" : "bo3";
      document.getElementById("btn-arena-rounds-toggle").textContent = this.t(boKey);
      document.getElementById("arena-footer-summary").textContent =
        `${this.pick(cfg.name)} • ${this.t(boKey)}`;

      document.getElementById("btn-arena-confirm").textContent = this.arenaGalleryMode
        ? this.t("done")
        : this.t("startMatchBtn");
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

    /* =====================================================================
       ONLINE UI SYNC CALLBACKS
       ===================================================================== */
    setOnlineStatus(status) {
      this.onlineStatus = status;
      const connected = status === "connected";
      if (this.badgeOnlineTop) {
        this.badgeOnlineTop.textContent = connected
          ? this.t("onlineBadgeConnected")
          : this.t("onlineBadgeOffline");
        this.badgeOnlineTop.className = `status-chip ${connected ? "online" : "offline"}`;
      }
      const setLbl = document.getElementById("lbl-settings-online");
      if (setLbl) {
        setLbl.textContent = connected
          ? this.t("onlineBadgeConnected")
          : this.t("onlineBadgeOffline");
      }
      const line = document.getElementById("online-status-line");
      if (line) {
        line.textContent =
          status === "connected"
            ? this.t("onlineStatusConnected")
            : status === "connecting"
              ? this.t("onlineStatusConnecting")
              : this.t("onlineStatusError");
      }
    }

    updateOnlinePing(ms) {
      const el = document.getElementById("lbl-online-ping");
      if (el) el.textContent = `${ms} ms`;
    }

    onOnlineQueueWaiting() {
      this.showToast(this.t("onlineSearching"));
      const line = document.getElementById("online-status-line");
      if (line) line.textContent = this.t("onlineSearching");
    }

    onOnlineRoomJoined(msg) {
      document.getElementById("online-view-hub").classList.add("hidden");
      document.getElementById("online-view-room").classList.remove("hidden");
      document.getElementById("lbl-room-code").textContent = msg.code;
    }

    onOnlineLeftRoom() {
      document.getElementById("online-view-room").classList.add("hidden");
      document.getElementById("online-view-hub").classList.remove("hidden");
    }

    onOnlineRoomUpdate(room) {
      document.getElementById("lbl-room-code").textContent = room.code;
      const p0 = room.players[0];
      const p1 = room.players[1];

      const s0 = document.getElementById("room-slot-0");
      const s1 = document.getElementById("room-slot-1");
      s0.classList.toggle("ready", Boolean(p0 && p0.ready));
      s1.classList.toggle("ready", Boolean(p1 && p1.ready));

      document.getElementById("room-p1-char").textContent = p0
        ? CHARACTER_ROSTER[p0.charId]?.name || p0.charId
        : this.t("onlineEmptySlot");
      document.getElementById("room-p1-ready").textContent = p0
        ? p0.ready
          ? this.t("onlineReadyState")
          : this.t("onlineNotReady")
        : "---";

      document.getElementById("room-p2-char").textContent = p1
        ? CHARACTER_ROSTER[p1.charId]?.name || p1.charId
        : this.t("onlineEmptySlot");
      document.getElementById("room-p2-ready").textContent = p1
        ? p1.ready
          ? this.t("onlineReadyState")
          : this.t("onlineNotReady")
        : "---";

      const mySlot = room.players[this.game.network.slot];
      const charSel = document.getElementById("select-online-char");
      const arenaSel = document.getElementById("select-online-arena");
      const roundSel = document.getElementById("select-online-rounds");
      if (mySlot && charSel) charSel.value = mySlot.charId;
      if (arenaSel && ARENA_CATALOG[room.arenaId]) {
        arenaSel.value = room.arenaId;
        this.selectArena(room.arenaId, false);
      }
      if (roundSel) roundSel.value = String(room.bestOf || 3);

      const readyBtn = document.getElementById("btn-online-ready");
      if (readyBtn && mySlot) {
        readyBtn.textContent = mySlot.ready
          ? this.t("onlineCancelReadyBtn")
          : this.t("onlineReadyBtn");
      }

      document.getElementById("online-room-message").textContent =
        p0 && p1 ? this.t("onlineRoomReadyMsg") : this.t("onlineWaitingPlayer");
    }

    onOnlineError(code) {
      const map = {
        ROOM_NOT_FOUND:
          this.i18n.lang === "pt-BR" ? "Sala não encontrada." : "Room not found.",
        ROOM_FULL:
          this.i18n.lang === "pt-BR" ? "Esta sala já está cheia." : "Room is full.",
        RECONNECT_FAILED:
          this.i18n.lang === "pt-BR" ? "Falha ao reconectar." : "Reconnect failed.",
      };
      this.showToast(map[code] || code);
    }

    /* =====================================================================
       SETTINGS, VERSUS, RESULT & SCREEN VISIBILITY
       ===================================================================== */
    syncSettingsUI() {
      const a = this.game.audio;
      const pct = (v) => `${Math.round(v * 100)}%`;

      this.btnMuteQuick.textContent = a.muted ? this.t("sfxMuted") : this.t("sfxOn");
      this.btnPauseQuick.textContent = this.t("pauseQuick");
      document.getElementById("btn-setting-lang").textContent =
        this.i18n.lang === "pt-BR" ? "PORTUGUÊS (BR)" : "ENGLISH";
      document.getElementById("btn-setting-mute").textContent = a.muted
        ? this.t("muted")
        : this.t("on");

      document.getElementById("input-vol-master").value = String(Math.round(a.volumeMaster * 100));
      document.getElementById("label-vol-master").textContent = pct(a.volumeMaster);
      document.getElementById("input-vol-music").value = String(Math.round(a.volumeMusic * 100));
      document.getElementById("label-vol-music").textContent = pct(a.volumeMusic);
      document.getElementById("input-vol-sfx").value = String(Math.round(a.volumeSfx * 100));
      document.getElementById("label-vol-sfx").textContent = pct(a.volumeSfx);
      document.getElementById("input-vol-ambient").value = String(Math.round(a.volumeAmbient * 100));
      document.getElementById("label-vol-ambient").textContent = pct(a.volumeAmbient);

      const diffKey =
        this.game.ai.difficulty === "EASY"
          ? "diffEasy"
          : this.game.ai.difficulty === "HARD"
            ? "diffHard"
            : "diffNormal";
      document.getElementById("btn-setting-difficulty").textContent = this.t(diffKey);

      const boKey = this.game.bestOf === 1 ? "bo1" : this.game.bestOf === 5 ? "bo5" : "bo3";
      document.getElementById("btn-setting-rounds").textContent = this.t(boKey);
      document.getElementById("btn-setting-interactive").textContent = this.game.arena
        .interactiveEnabled
        ? this.t("on")
        : this.t("off");
      document.getElementById("btn-setting-folklore").textContent = a.folkloreInvertedWhistle
        ? this.t("on")
        : this.t("off");

      document.getElementById("btn-setting-scale").textContent =
        this.scaleMode === "pixel" ? this.t("scalePixel") : this.t("scaleFit");
      document.getElementById("btn-setting-crt").textContent = `CRT: ${
        this.crtEnabled ? this.t("on") : this.t("off")
      }`;
      document.getElementById("btn-setting-vfx").textContent = `VFX: ${
        this.game.combat.vfxHigh ? this.t("vfxHigh") : this.t("vfxReduced")
      }`;

      this.appShell.classList.toggle("crt-enabled", this.crtEnabled);
      this.appShell.classList.toggle("scale-pixel", this.scaleMode === "pixel");
    }

    updateGamepadLabel(count) {
      const el = document.getElementById("lbl-gamepad-status");
      if (!el) return;
      el.textContent =
        count > 0
          ? `${this.t("setGamepadConnected")}: ${count}`
          : this.t("setGamepadNone");
    }

    showScreenForState(state) {
      Object.values(this.screens).forEach((el) => el.classList.remove("active"));
      if (this.screens[state]) this.screens[state].classList.add("active");

      const inCombat =
        state === "ROUND_INTRO" || state === "FIGHTING" || state === "ROUND_OVER";
      this.btnPauseQuick.classList.toggle("hidden", !inCombat);
    }

    populateVersusScreen(p1Id, p2Id, mode, bestOf) {
      const d1 = CHARACTER_ROSTER[p1Id];
      const d2 = CHARACTER_ROSTER[p2Id];
      document.getElementById("vs-role-p1").textContent = this.t("p1Label");
      document.getElementById("vs-role-p2").textContent =
        mode === "SINGLE" ? this.t("cpuLabel") : this.t("p2Label");
      document.getElementById("vs-name-p1").textContent = d1.name;
      document.getElementById("vs-origin-p1").textContent = this.pick(d1.country);
      document.getElementById("vs-name-p2").textContent = d2.name;
      document.getElementById("vs-origin-p2").textContent = this.pick(d2.country);
      document.getElementById("vs-stage-tag").textContent = this.game.arena.getDisplayName(this.i18n);
      const boKey = bestOf === 1 ? "bo1" : bestOf === 5 ? "bo5" : "bo3";
      document.getElementById("vs-rounds-tag").textContent = this.t(boKey);

      drawCharacterPortrait(document.getElementById("vs-canvas-p1"), p1Id, 0, 0, 128, 128, 0);
      drawCharacterPortrait(document.getElementById("vs-canvas-p2"), p2Id, 0, 0, 128, 128, 0);
    }

    populateResultScreen(winnerSlot, winner, roundsWon, elapsedSec) {
      const mode = this.game.mode;
      const mySlot = mode === "ONLINE" ? this.game.network.slot : 0;
      const localWon = winnerSlot === mySlot;

      const heading = document.getElementById("result-heading");
      if (mode === "LOCAL") {
        heading.textContent = winnerSlot === 0 ? this.t("resultP1Wins") : this.t("resultP2Wins");
        heading.className = "result-heading victory";
      } else {
        heading.textContent = localWon ? this.t("resultVictory") : this.t("resultDefeat");
        heading.className = localWon ? "result-heading victory" : "result-heading defeat";
      }

      document.getElementById("result-subtitle").textContent =
        `${winner.charData.name} • ${this.game.arena.getDisplayName(this.i18n)}`;
      document.getElementById("stat-winner-name").textContent = winner.charData.name;
      document.getElementById("stat-round-score").textContent = `${roundsWon[0]} - ${roundsWon[1]}`;
      document.getElementById("stat-hp-left").textContent = `${Math.ceil(winner.hp)} / ${winner.maxHp} HP`;
      document.getElementById("stat-time-elapsed").textContent = `${Math.max(1, Math.round(elapsedSec))}s`;

      drawCharacterPortrait(
        document.getElementById("result-winner-canvas"),
        winner.id,
        0,
        0,
        96,
        96,
        0
      );
    }

    updateLivePreviews(time) {
      if (this.game.state === "CHAR_SELECT") {
        const drawStage = (canvasId, charId, facing) => {
          const cv = document.getElementById(canvasId);
          if (!cv) return;
          const ctx = cv.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, 96, 96);
          px(ctx, 0, 0, 96, 80, "#0b0711");
          ctx.fillStyle = "rgba(217, 30, 54, 0.16)";
          ctx.fillRect(18, 10, 60, 70);
          px(ctx, 0, 80, 96, 16, "#16101f");
          px(ctx, 0, 80, 96, 2, "#3c264a");
          ctx.save();
          ctx.translate(48, 82);
          drawFighterSprite(ctx, charId, "IDLE", time, facing, false);
          ctx.restore();
        };
        drawStage("p1-preview-canvas", this.p1CharId, 1);
        drawStage("p2-preview-canvas", this.p2CharId, -1);
      } else if (this.game.state === "VERSUS" && this.game.p1 && this.game.p2) {
        drawCharacterPortrait(document.getElementById("vs-canvas-p1"), this.game.p1.id, 0, 0, 128, 128, time);
        drawCharacterPortrait(document.getElementById("vs-canvas-p2"), this.game.p2.id, 0, 0, 128, 128, time);
      }
    }

    /* =======================================================================
       ALPHA 0.25 ARCADE HORROR COMBAT HUD (With Diamond Round Indicators!)
       ======================================================================= */
    renderCombatHUD(
      ctx,
      p1,
      p2,
      matchTimer,
      state,
      stateTimer,
      bannerText,
      roundsWon,
      bestOf,
      roundNum,
      time
    ) {
      if (!p1 || !p2) return;
      const neededWins = Math.ceil(bestOf / 2);

      // ---- 1. PLAYER 1 HUD (LEFT) ----
      px(ctx, 6, 6, 30, 30, "#000000");
      px(ctx, 7, 7, 28, 28, "#7a1428");
      px(ctx, 8, 8, 26, 26, "#140b1c");
      drawCharacterPortrait(ctx, p1.id, 9, 9, 24, 24, time);

      drawPixelText(ctx, `J1 ${p1.charData.name}`, 40, 6, {
        scale: 1, color: "#f2ece4", shadow: "#000000",
      });
      drawPixelText(ctx, `${Math.ceil(p1.hp)}/${p1.maxHp}`, 212, 6, {
        scale: 1, align: "right", color: "#c9b8c8", shadow: "#000000",
      });

      this._drawHealthBar(ctx, 40, 15, 172, 10, p1.hp, p1.trailingHp, p1.maxHp, false, time);

      // Row 1: Heavy [K] + Special [L]
      this._drawHeavyPip(
        ctx, 40, 28, 74, 5, p1.heavyCooldown, p1.heavyMaxCooldown,
        p1.state === "HEAVY_CHARGE", `K:${this.t("hudHeavyShort")}`, false, time
      );
      this._drawSpecialMeter(
        ctx, 118, 28, 94, 5, p1.specialCooldown, p1.specialMaxCooldown,
        `L:${this.pick(p1.charData.special.shortLabel)}`, false, time
      );

      // Row 2: Ultimate Meter [U]
      this._drawUltimateMeter(
        ctx, 40, 44, 172, 6, p1.ultMeter, p1.maxUlt, `[U] ${this.t("hudUltShort")}`, false, time
      );

      // ---- 2. PLAYER 2 / CPU HUD (RIGHT) ----
      px(ctx, 444, 6, 30, 30, "#000000");
      px(ctx, 445, 7, 28, 28, "#3b5bdb");
      px(ctx, 446, 8, 26, 26, "#140b1c");
      drawCharacterPortrait(ctx, p2.id, 447, 9, 24, 24, time);

      const p2RoleTag = this.game.mode === "SINGLE" ? "IA" : "J2";
      drawPixelText(ctx, `${p2.charData.name} ${p2RoleTag}`, 440, 6, {
        scale: 1, align: "right", color: "#e6d8eb", shadow: "#000000",
      });
      drawPixelText(ctx, `${Math.ceil(p2.hp)}/${p2.maxHp}`, 268, 6, {
        scale: 1, align: "left", color: "#c9b8c8", shadow: "#000000",
      });

      this._drawHealthBar(ctx, 268, 15, 172, 10, p2.hp, p2.trailingHp, p2.maxHp, true, time);

      this._drawSpecialMeter(
        ctx, 268, 28, 94, 5, p2.specialCooldown, p2.specialMaxCooldown,
        this.pick(p2.charData.special.shortLabel), true, time
      );
      this._drawHeavyPip(
        ctx, 366, 28, 74, 5, p2.heavyCooldown, p2.heavyMaxCooldown,
        p2.state === "HEAVY_CHARGE", this.t("hudHeavyShort"), true, time
      );

      this._drawUltimateMeter(
        ctx, 268, 44, 172, 6, p2.ultMeter, p2.maxUlt, this.t("hudUltShort"), true, time
      );

      // ---- 3. CENTER TIMER & DIAMOND ROUND WIN COUNTERS ----
      px(ctx, 220, 6, 40, 27, "#000000");
      px(ctx, 221, 7, 38, 25, "#6e1428");
      px(ctx, 222, 8, 36, 23, "#261430");
      px(ctx, 223, 9, 34, 21, "#0b0610");

      const secs = Math.max(0, Math.ceil(matchTimer));
      const timeStr = secs < 10 ? `0${secs}` : `${secs}`;
      const timerColor = secs <= 15 && Math.sin(time * 12) > 0 ? "#ff3853" : "#ffd166";
      drawPixelText(ctx, timeStr, 240, 12, {
        scale: 2, align: "center", color: timerColor, shadow: "#000000",
      });

      // Diamond Round Pips beneath Timer (P1 left, P2 right)
      drawPixelText(ctx, `R${roundNum}`, 240, 35, {
        scale: 1, align: "center", color: "#9d8ca8", shadow: "#000000",
      });
      for (let i = 0; i < neededWins; i++) {
        // P1 diamond pips (extending left from center)
        const lx = 224 - i * 8;
        px(ctx, lx - 1, 35, 6, 6, "#000000");
        px(ctx, lx, 36, 4, 4, i < roundsWon[0] ? "#ffd166" : "#2b1d36");
        // P2 diamond pips (extending right from center)
        const rx = 252 + i * 8;
        px(ctx, rx - 1, 35, 6, 6, "#000000");
        px(ctx, rx, 36, 4, 4, i < roundsWon[1] ? "#36c5e8" : "#2b1d36");
      }

      // ---- 4. BOTTOM CONTROLS HINT ----
      const hintKey = this.game.mode === "LOCAL" ? "hudBottomHint2P" : "hudBottomHint1P";
      drawPixelText(ctx, this.t(hintKey), 240, 260, {
        scale: 1, align: "center", color: "#766582", shadow: "#000000",
      });

      // ---- 5. ROUND INTRO / K.O. / ROUND WINNER BANNERS ----
      if ((state === "ROUND_INTRO" || state === "ROUND_OVER") && bannerText) {
        const flash = state === "ROUND_OVER" && Math.sin(stateTimer * 20) > 0;
        px(ctx, 0, 102, 480, 48, "rgba(7, 4, 11, 0.84)");
        px(ctx, 0, 102, 480, 2, "#ff2a44");
        px(ctx, 0, 148, 480, 2, "#ff2a44");
        drawPixelText(ctx, bannerText, 240, 118, {
          scale: bannerText.length > 10 ? 2 : 3,
          align: "center",
          color: flash ? "#ffffff" : "#ffd166",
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
      const trailW = Math.round(innerW * Math.max(0, Math.min(1, trailingHp / maxHp)));
      const fillW = Math.round(innerW * Math.max(0, Math.min(1, hp / maxHp)));

      if (trailW > 0) {
        const tx = alignRight ? x + 2 + (innerW - trailW) : x + 2;
        px(ctx, tx, y + 2, trailW, innerH, "#f2c14e");
      }
      if (fillW > 0) {
        const fx = alignRight ? x + 2 + (innerW - fillW) : x + 2;
        const lowPulse = hp / maxHp <= 0.25 && Math.sin(time * 15) > 0;
        px(ctx, fx, y + 2, fillW, innerH, lowPulse ? "#ff6b7d" : "#d91e36");
        px(ctx, fx, y + 2, fillW, 2, lowPulse ? "#ffffff" : "#ff5c73");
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
          ? Math.sin(time * 24) > 0 ? "#ffffff" : "#ffd166"
          : ready ? "#ff7b3a" : "#542838";
        px(ctx, fx, y + 1, fillW, h - 2, col);
      }
      drawPixelText(ctx, isCharging ? this.t("hudCharging") : label, alignRight ? x + w : x, y + 7, {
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
        const col = ready ? (Math.sin(time * 10) > 0 ? "#ffd166" : "#ff9f1c") : "#7a2e8f";
        px(ctx, fx, y + 1, fillW, h - 2, col);
      }
      drawPixelText(ctx, label, alignRight ? x + w : x, y + 7, {
        scale: 1, align: alignRight ? "right" : "left",
        color: ready ? "#ffd166" : "#665873", shadow: "#000000",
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
        const col = full ? (pulse > 0.2 ? "#ffd166" : pulse > -0.4 ? "#ff3853" : "#ffffff") : "#c9184a";
        px(ctx, fx, y + 1, fillW, h - 2, col);
        if (full) px(ctx, fx, y + 1, fillW, 1, "#ffffff");
      }
      for (let seg = 1; seg <= 3; seg++) {
        px(ctx, x + Math.round((w * seg) / 4), y + 1, 1, h - 2, "#09060e");
      }
      const pct = Math.floor(ratio * 100);
      const statusText = full ? this.t("hudUltReady") : `${label} ${pct}%`;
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
