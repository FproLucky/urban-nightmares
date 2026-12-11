/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   SIX CHARACTER-SPECIFIC ARENAS + INTERACTIVE ENVIRONMENT SYSTEM
   01. MILHARAL DOS LLANOS (El Silbón)
   02. ESTAÇÃO FERROVIÁRIA ABANDONADA (Teke Teke)
   03. RIO DAS ALMAS (La Llorona)
   04. VILA DA MEIA-NOITE (Krampus)
   05. PONTE DAS SOMBRAS (Mothman)
   06. RUA DO SILÊNCIO (Kuchisake-onna)
   ========================================================================= */

(function (root) {
  const ULF = (root.ULF = root.ULF || {});
  const Sprites = ULF.Sprites || {};
  const px = Sprites.px || (() => {});
  const drawPixelText = Sprites.drawPixelText || (() => {});

  const ARENA_CATALOG = {
    milharal_llanos: {
      id: "milharal_llanos",
      ownerId: "el_silbon",
      name: { "pt-BR": "MILHARAL DOS LLANOS", en: "LLANOS CORNFIELD" },
      shortName: { "pt-BR": "MILHARAL DOS LLANOS", en: "LLANOS CORNFIELD" },
      description: {
        "pt-BR":
          "Vasto milharal sob o luar das planícies venezuelanas e colombianas. As plantações balançam ao vento e reagem aos passos enquanto um assobio distante corta a névoa.",
        en: "A vast moonlit cornfield across the Venezuelan and Colombian plains. Tall stalks sway and part as fighters move while a distant whistle haunts the fog.",
      },
      interactive: true,
      interactiveDesc: {
        "pt-BR": "Milharal reativo ao movimento, rajadas de vento e sombras ao longe",
        en: "Movement-reactive cornfield stalks, wind gusts, and distant shadows",
      },
      accent: "#d49b38",
      fogRgb: "165, 138, 105",
      emberCols: ["#a87b32", "#ffcf70"],
      ambientType: "cornfield",
      musicKey: "llanos",
    },

    estacao_ferroviaria: {
      id: "estacao_ferroviaria",
      ownerId: "teke_teke",
      name: {
        "pt-BR": "ESTAÇÃO FERROVIÁRIA ABANDONADA",
        en: "ABANDONED RAILWAY STATION",
      },
      shortName: { "pt-BR": "ESTAÇÃO FERROVIÁRIA", en: "RAILWAY STATION" },
      description: {
        "pt-BR":
          "Plataforma ferroviária japonesa deserta na madrugada. Lâmpadas piscantes, relógio antigo e um trem fantasma que atravessa os trilhos sombrios ao fundo.",
        en: "A deserted midnight Japanese train platform with flickering tubes, a ticking station clock, and a spectral phantom train thundering past in the fog.",
      },
      interactive: true,
      interactiveDesc: {
        "pt-BR": "Trem fantasma telegrafado ao fundo, luzes piscantes e relógio ativo",
        en: "Telegraphed distant phantom train, flickering platform lights, moving clock",
      },
      accent: "#4da3b8",
      fogRgb: "110, 145, 165",
      emberCols: ["#4da3b8", "#ff4d63"],
      ambientType: "railway",
      musicKey: "railway",
    },

    rio_almas: {
      id: "rio_almas",
      ownerId: "la_llorona",
      name: { "pt-BR": "RIO DAS ALMAS", en: "RIVER OF SOULS" },
      shortName: { "pt-BR": "RIO DAS ALMAS", en: "RIVER OF SOULS" },
      description: {
        "pt-BR":
          "Uma ponte de madeira antiga sobre um rio escuro rodeado por salgueiros-chorões. A lua reflete nas águas agitadas enquanto almas flutuam na bruma.",
        en: "An ancient wooden bridge spanning a dark river lined with weeping willows. Moonlight shimmers across cursed water as ghostly wisps drift in the mist.",
      },
      interactive: false,
      interactiveDesc: {
        "pt-BR": "Água animada, reflexo lunar, névoa flutuante e salgueiros ao vento",
        en: "Animated water reflections, drifting soul wisps, and swaying willows",
      },
      accent: "#36c5e8",
      fogRgb: "95, 165, 185",
      emberCols: ["#36c5e8", "#c2fbff"],
      ambientType: "river",
      musicKey: "river",
    },

    vila_meia_noite: {
      id: "vila_meia_noite",
      ownerId: "krampus",
      name: { "pt-BR": "VILA DA MEIA-NOITE", en: "MIDNIGHT VILLAGE" },
      shortName: { "pt-BR": "VILA DA MEIA-NOITE", en: "MIDNIGHT VILLAGE" },
      description: {
        "pt-BR":
          "Vilarejo alpino congelado sob forte nevasca e decorações natalinas sombrias. Lanternas oscilam com o vento gélido enquanto sinos ecoam da floresta escura.",
        en: "A frozen Alpine village buried in snow beneath eerie Christmas garlands, swaying lanterns, and dark winter pines echoing with distant bells.",
      },
      interactive: true,
      interactiveDesc: {
        "pt-BR": "Nevasca dinâmica, lanternas oscilantes e rajadas geladas",
        en: "Dynamic snowfall squalls, swaying warm lanterns, and icy wind gusts",
      },
      accent: "#e6b84c",
      fogRgb: "165, 185, 215",
      emberCols: ["#b5d8ff", "#ffffff"],
      ambientType: "snow",
      musicKey: "village",
    },

    ponte_sombras: {
      id: "ponte_sombras",
      ownerId: "mothman",
      name: { "pt-BR": "PONTE DAS SOMBRAS", en: "BRIDGE OF SHADOWS" },
      shortName: { "pt-BR": "PONTE DAS SOMBRAS", en: "BRIDGE OF SHADOWS" },
      description: {
        "pt-BR":
          "Imensa ponte industrial metálica encoberta por neblina densa e luzes vermelhas de alerta. Cabos de alta tensão estalam sobre a cidade distante.",
        en: "A massive abandoned steel bridge shrouded in heavy fog, pulsing red warning beacons, and crackling high-voltage cables over distant city lights.",
      },
      interactive: true,
      interactiveDesc: {
        "pt-BR": "Surtos elétricos nos cabos, luzes vermelhas de alerta e nuvens tempestuosas",
        en: "Telegraphed overhead electrical surges, blinking red beacons, storm fog",
      },
      accent: "#ff2a44",
      fogRgb: "130, 115, 145",
      emberCols: ["#ff2a44", "#a8dadc"],
      ambientType: "bridge",
      musicKey: "bridge",
    },

    rua_silencio: {
      id: "rua_silencio",
      ownerId: "kuchisake_onna",
      name: { "pt-BR": "RUA DO SILÊNCIO", en: "STREET OF SILENCE" },
      shortName: { "pt-BR": "RUA DO SILÊNCIO", en: "STREET OF SILENCE" },
      description: {
        "pt-BR":
          "Beco tradicional japonês sob chuva noturna intensa, letreiros de neon piscantes, máquinas de venda iluminadas e reflexos vermelhos no asfalto molhado.",
        en: "A rain-drenched Japanese backstreet glowing with flickering neon signs, humming vending machines, dark alley silhouettes, and wet pavement reflections.",
      },
      interactive: false,
      interactiveDesc: {
        "pt-BR": "Chuva animada, reflexos no chão molhado, neon piscante e relâmpagos",
        en: "Animated rain streaks, puddle splashes, flickering neon, and lightning",
      },
      accent: "#e01e5a",
      fogRgb: "145, 90, 125",
      emberCols: ["#ff4d79", "#72efdd"],
      ambientType: "rain",
      musicKey: "street",
    },
  };

  const ARENA_ORDER = [
    "milharal_llanos",
    "estacao_ferroviaria",
    "rio_almas",
    "vila_meia_noite",
    "ponte_sombras",
    "rua_silencio",
  ];

  class Arena {
    constructor(arenaId = "milharal_llanos") {
      this.width = 480;
      this.height = 270;
      this.groundY = 232;
      this.leftBound = 26;
      this.rightBound = 454;

      const savedInteractive =
        typeof window !== "undefined" && window.localStorage
          ? window.localStorage.getItem("ulf_interactive_arenas")
          : null;
      this.interactiveEnabled = savedInteractive !== "false";

      // Shared atmospheric fog layers
      this.fogBands = [];
      for (let i = 0; i < 15; i++) {
        this.fogBands.push({
          x: Math.random() * 480,
          y: 160 + Math.random() * 76,
          w: 65 + Math.random() * 100,
          h: 6 + Math.floor(Math.random() * 9),
          speed: (6 + Math.random() * 14) * (i % 2 === 0 ? 1 : -0.7),
          alpha: 0.065 + Math.random() * 0.085,
          front: i >= 9,
        });
      }

      // Weather & ambient particles (snowflakes, rain drops, fireflies, leaves, embers)
      this.weatherParticles = [];
      for (let i = 0; i < 42; i++) {
        this.weatherParticles.push({
          x: Math.random() * 480,
          y: Math.random() * 240,
          vx: -15 - Math.random() * 25,
          vy: 35 + Math.random() * 80,
          size: Math.random() > 0.7 ? 2 : 1,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Cornfield stalks with individual reactive bend angles!
      this.cornStalks = [];
      for (let i = 0; i < 34; i++) {
        this.cornStalks.push({
          x: 10 + i * 14 + ((i * 7) % 5),
          h: 34 + ((i * 11) % 24),
          front: i % 3 === 0,
          bend: 0,
          phase: i * 0.65,
        });
      }

      // Interactive arena event state
      this.eventTimer = 9;
      this.activeEvent = null; // { type, phase, timer, progress, x }
      this.eventBannerText = "";
      this.eventBannerTimer = 0;
      this.whistleAmbientTimer = 7.5;
      this.lightningFlash = 0;
      this.sparks = [];

      this.setArena(arenaId);
    }

    setInteractive(enabled) {
      this.interactiveEnabled = Boolean(enabled);
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("ulf_interactive_arenas", String(this.interactiveEnabled));
      }
      if (!this.interactiveEnabled) {
        this.activeEvent = null;
        this.eventBannerTimer = 0;
      }
    }

    setArena(arenaId) {
      const cfg = ARENA_CATALOG[arenaId] || ARENA_CATALOG.milharal_llanos;
      this.id = cfg.id;
      this.config = cfg;
      this.sparks = [];
      this.activeEvent = null;
      this.eventTimer = 8.5;
      this.eventBannerTimer = 0;
      this.whistleAmbientTimer = 6.5;
      this.lightningFlash = 0;
    }

    getDisplayName(i18n) {
      if (i18n && i18n.pick) return i18n.pick(this.config.name);
      return this.config.name["pt-BR"];
    }

    update(dt, time, fighters = null, audio = null, i18n = null, combat = null) {
      if (this.eventBannerTimer > 0) this.eventBannerTimer = Math.max(0, this.eventBannerTimer - dt);
      if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt);

      // 1. Fog drift
      const windBoost =
        this.activeEvent && this.activeEvent.type === "WIND" && this.activeEvent.phase === "ACTIVE"
          ? 2.8
          : 1.0;

      for (const f of this.fogBands) {
        f.x += f.speed * windBoost * dt;
        if (f.x > 520) f.x = -f.w;
        if (f.x + f.w < -40) f.x = 500;
      }

      // 2. Weather particles (Snow in Vila, Rain in Rua, Spores/Leaves/Sparks elsewhere)
      for (const p of this.weatherParticles) {
        if (this.id === "rua_silencio") {
          p.x -= 52 * dt;
          p.y += 235 * dt;
          if (p.y > this.groundY + 6 || p.x < -10) {
            p.x = Math.random() * 540;
            p.y = -10 - Math.random() * 40;
          }
        } else if (this.id === "vila_meia_noite") {
          p.x += (-24 * windBoost + Math.sin(time * 2.5 + p.phase) * 14) * dt;
          p.y += (32 + (p.size * 12)) * dt;
          if (p.y > this.groundY + 8 || p.x < -12) {
            p.x = Math.random() * 510;
            p.y = -6 - Math.random() * 20;
          }
        } else {
          p.x += (-10 * windBoost + Math.sin(time * 2 + p.phase) * 8) * dt;
          p.y -= (6 + (p.size * 4)) * dt;
          if (p.y < 14 || p.x < -10) {
            p.x = 20 + Math.random() * 460;
            p.y = 228 + Math.random() * 24;
          }
        }
      }

      // 3. Cornfield stalk reactive physics (Milharal dos Llanos)
      if (this.id === "milharal_llanos") {
        for (const s of this.cornStalks) {
          let targetBend = Math.sin(time * 2.4 + s.phase) * (windBoost > 1.5 ? 7 : 2.5);
          if (this.interactiveEnabled && fighters) {
            for (const f of fighters) {
              if (!f) continue;
              const dx = s.x - f.x;
              if (Math.abs(dx) < 26 && f.y > 195) {
                const pushDir = dx >= 0 ? 1 : -1;
                targetBend += pushDir * (1 - Math.abs(dx) / 26) * 10;
              }
            }
          }
          s.bend += (targetBend - s.bend) * Math.min(1, dt * 8);
        }

        // Ambient 7-note El Silbón folklore whistle in Milharal (or whenever El Silbón is present!)
        if (audio && fighters && fighters.length === 2) {
          this.whistleAmbientTimer -= dt;
          if (this.whistleAmbientTimer <= 0) {
            this.whistleAmbientTimer = 11 + Math.random() * 7;
            const hasSilbon =
              fighters[0].id === "el_silbon" || fighters[1].id === "el_silbon";
            if (hasSilbon || this.id === "milharal_llanos") {
              const distNorm = Math.min(1, Math.abs(fighters[0].x - fighters[1].x) / 360);
              audio.playSilbonAmbientWhistle(distNorm);
            }
          }
        }
      }

      // 4. Occasional lightning flash in Rua do Silêncio
      if (this.id === "rua_silencio" && Math.random() < dt * 0.16) {
        this.lightningFlash = 0.16;
      }

      // 5. Sparks on Ponte das Sombras & Estação Ferroviária
      if (
        (this.id === "ponte_sombras" && Math.random() < dt * 3.0) ||
        (this.id === "estacao_ferroviaria" && Math.random() < dt * 1.4)
      ) {
        this.sparks.push({
          x: this.id === "ponte_sombras" ? 110 + Math.random() * 260 : 230 + Math.random() * 30,
          y: this.id === "ponte_sombras" ? 72 + Math.random() * 14 : 96,
          vx: (Math.random() - 0.5) * 55,
          vy: -10 + Math.random() * 35,
          life: 0.35 + Math.random() * 0.2,
          color: this.id === "ponte_sombras" ? "#ff4d63" : "#9bf6ff",
        });
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 170 * dt;
        s.life -= dt;
        if (s.life <= 0 || s.y >= this.groundY) this.sparks.splice(i, 1);
      }

      // 6. Interactive Arena Environmental Events (Fair, Telegraphed, Toggleable ON/OFF)
      if (this.interactiveEnabled && this.config.interactive) {
        this._updateInteractiveEvent(dt, audio, i18n, combat);
      }
    }

    _updateInteractiveEvent(dt, audio, i18n, combat) {
      if (!this.activeEvent) {
        this.eventTimer -= dt;
        if (this.eventTimer <= 0) {
          this.eventTimer = 14 + Math.random() * 6;
          if (this.id === "estacao_ferroviaria") {
            this.activeEvent = { type: "TRAIN", phase: "TELEGRAPH", timer: 1.8, x: -240 };
            this.eventBannerText = i18n ? i18n.t("hudEventTrain") : "TREM FANTASMA SE APROXIMANDO!";
            this.eventBannerTimer = 1.9;
            if (audio) audio.playArenaEvent("train_warn");
          } else if (this.id === "milharal_llanos") {
            this.activeEvent = { type: "WIND", phase: "ACTIVE", timer: 3.2, x: 0 };
            this.eventBannerText = i18n ? i18n.t("hudEventWind") : "RAJADA DOS LLANOS!";
            this.eventBannerTimer = 1.6;
            if (audio) audio.playArenaEvent("wind_gust");
          } else if (this.id === "ponte_sombras") {
            this.activeEvent = { type: "SURGE", phase: "TELEGRAPH", timer: 1.2, x: 240 };
            this.eventBannerText = i18n ? i18n.t("hudEventStorm") : "SURTO ELETRICO NA PONTE!";
            this.eventBannerTimer = 1.6;
            if (audio) audio.playArenaEvent("bridge_surge");
          } else if (this.id === "vila_meia_noite") {
            this.activeEvent = { type: "WIND", phase: "ACTIVE", timer: 3.0, x: 0 };
            if (audio) audio.playArenaEvent("snow_bells");
          }
        }
        return;
      }

      const ev = this.activeEvent;
      ev.timer -= dt;

      if (ev.type === "TRAIN") {
        if (ev.phase === "TELEGRAPH" && ev.timer <= 0) {
          ev.phase = "ACTIVE";
          ev.timer = 2.1;
          ev.x = -260;
          if (audio) audio.playArenaEvent("train_pass");
          if (combat) combat.triggerShake(2.2, 1.5);
        } else if (ev.phase === "ACTIVE") {
          ev.x += 520 * dt;
          if (ev.timer <= 0 || ev.x > 580) this.activeEvent = null;
        }
      } else if (ev.type === "SURGE") {
        if (ev.phase === "TELEGRAPH" && ev.timer <= 0) {
          ev.phase = "ACTIVE";
          ev.timer = 1.1;
          this.lightningFlash = 0.25;
          if (combat) combat.triggerShake(3.0, 0.35);
        } else if (ev.phase === "ACTIVE" && ev.timer <= 0) {
          this.activeEvent = null;
        }
      } else if (ev.timer <= 0) {
        this.activeEvent = null;
      }
    }

    renderBackground(ctx, time) {
      switch (this.id) {
        case "milharal_llanos":
          this._renderMilharalLlanos(ctx, time);
          break;
        case "estacao_ferroviaria":
          this._renderEstacaoFerroviaria(ctx, time);
          break;
        case "rio_almas":
          this._renderRioAlmas(ctx, time);
          break;
        case "vila_meia_noite":
          this._renderVilaMeiaNoite(ctx, time);
          break;
        case "ponte_sombras":
          this._renderPonteSombras(ctx, time);
          break;
        case "rua_silencio":
          this._renderRuaSilencio(ctx, time);
          break;
        default:
          this._renderMilharalLlanos(ctx, time);
      }
    }

    _renderBackFog(ctx) {
      const rgb = this.config.fogRgb;
      for (const f of this.fogBands) {
        if (!f.front) {
          ctx.fillStyle = `rgba(${rgb}, ${f.alpha.toFixed(3)})`;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.round(f.w), f.h);
        }
      }
    }

    /* =====================================================================
       ARENA 01: MILHARAL DOS LLANOS (El Silbón)
       ===================================================================== */
    _renderMilharalLlanos(ctx, time) {
      px(ctx, 0, 0, 480, 56, "#060812");
      px(ctx, 0, 56, 480, 52, "#0d1221");
      px(ctx, 0, 108, 480, 56, "#191926");
      px(ctx, 0, 164, 480, 68, "#261d1c");

      // Huge radiant full moon over the Llanos plains
      ctx.fillStyle = "rgba(255, 224, 145, 0.12)";
      ctx.fillRect(194, 18, 92, 92);
      ctx.fillStyle = "rgba(255, 232, 168, 0.18)";
      ctx.fillRect(208, 30, 64, 64);
      px(ctx, 218, 38, 44, 44, "#e6cf8b");
      px(ctx, 222, 34, 36, 52, "#f5e3ad");
      px(ctx, 214, 42, 52, 36, "#f5e3ad");
      px(ctx, 224, 44, 32, 30, "#fff6d6");
      px(ctx, 232, 50, 7, 5, "#d6be7a");

      // Distant plains hills & rural Llanos ranch house
      px(ctx, 0, 152, 160, 80, "#0e1018");
      px(ctx, 260, 158, 220, 74, "#0d0f17");
      // Rural ranch house with dim warm lantern window
      px(ctx, 312, 142, 46, 32, "#120d14");
      px(ctx, 308, 138, 54, 5, "#1f1518");
      px(ctx, 326, 152, 8, 9, Math.sin(time * 4) > -0.6 ? "#d9822b" : "#3a2012");

      // Creaking wooden ranch windmill on right (homage to reference art!)
      px(ctx, 412, 98, 4, 96, "#120e12");
      px(ctx, 405, 138, 18, 2, "#120e12");
      const bladeRot = Math.floor(time * 3) % 2;
      px(ctx, 396, 98 + bladeRot, 36, 3, "#1f171a");
      px(ctx, 412 + bladeRot, 82, 3, 36, "#1f171a");
      px(ctx, 401, 86, 26, 2, "#171114");
      px(ctx, 401, 110, 26, 2, "#171114");

      // Occasional distant shadowy wanderer silhouette appearing in the mist!
      if (Math.sin(time * 0.45) > 0.35) {
        const sx = 175 + Math.round(Math.sin(time * 0.25) * 18);
        px(ctx, sx, 162, 6, 26, "#08060a");
        px(ctx, sx - 5, 161, 16, 2, "#08060a"); // Distant hat brim!
        px(ctx, sx + 2, 165, 2, 1, "#ff2442");
      }

      // Wooden rural fence across horizon
      px(ctx, 0, 198, 480, 3, "#261a14");
      px(ctx, 0, 210, 480, 3, "#1f1510");
      for (let fx = 16; fx < 476; fx += 38) {
        px(ctx, fx, 190, 5, 42, "#2b1d15");
      }

      this._renderBackFog(ctx);

      // Background animated cornfield stalks!
      for (const s of this.cornStalks) {
        if (!s.front) {
          const topX = s.x + Math.round(s.bend);
          const baseY = 230;
          const topY = baseY - s.h;
          px(ctx, s.x, baseY - Math.floor(s.h * 0.5), 3, Math.floor(s.h * 0.5), "#1d2415");
          px(ctx, topX, topY, 3, Math.floor(s.h * 0.55), "#2d381e");
          // Leaves & golden corn cob glint
          px(ctx, topX - 5, topY + 10, 12, 2, "#3c4a25");
          px(ctx, topX + 1, topY + 14, 3, 7, "#b58b35");
          px(ctx, topX - 1, topY - 4, 4, 4, "#7a6332");
        }
      }

      // Dusty rural plains dirt trail (groundY = 232)
      px(ctx, 0, 228, 480, 4, "#241b14");
      px(ctx, 0, 232, 480, 38, "#140f0c");
      px(ctx, 0, 232, 480, 5, "#261c15");
      for (let dx = 12; dx < 470; dx += 28) {
        px(ctx, dx, 240 + (dx % 7), 12, 2, "#1f1712");
      }
    }

    /* =====================================================================
       ARENA 02: ESTAÇÃO FERROVIÁRIA ABANDONADA (Teke Teke)
       ===================================================================== */
    _renderEstacaoFerroviaria(ctx, time) {
      px(ctx, 0, 0, 480, 58, "#050912");
      px(ctx, 0, 58, 480, 62, "#0b1421");
      px(ctx, 0, 120, 480, 112, "#101b29");

      // Pale moon above dark station tunnel
      ctx.fillStyle = "rgba(170, 220, 240, 0.14)";
      ctx.fillRect(58, 16, 48, 48);
      px(ctx, 68, 24, 28, 28, "#c2e0eb");
      px(ctx, 72, 22, 20, 32, "#e8f7fc");

      // Dark tunnel & steel tracks in background
      px(ctx, 0, 134, 480, 68, "#080d14");
      px(ctx, 0, 186, 480, 2, "#2a3947");
      px(ctx, 0, 194, 480, 3, "#374b5c");
      for (let tx = 8; tx < 480; tx += 18) {
        px(ctx, tx, 188, 6, 8, "#18212b");
      }

      // Interactive Phantom Train passing behind platform!
      if (this.activeEvent && this.activeEvent.type === "TRAIN") {
        const blink = Math.sin(time * 24) > 0;
        // Crossing warning signal lights
        px(ctx, 424, 126, 6, 56, "#1f2733");
        px(ctx, 418, 132, 18, 6, "#11161f");
        px(ctx, 420, 133, 5, 4, blink ? "#ff2442" : "#3a0e17");
        px(ctx, 429, 133, 5, 4, !blink ? "#ffd166" : "#3a2e10");

        if (this.activeEvent.phase === "ACTIVE") {
          const tx = Math.round(this.activeEvent.x);
          // Spectral headlight beam
          ctx.fillStyle = "rgba(190, 245, 255, 0.16)";
          ctx.fillRect(tx + 220, 140, 90, 48);
          // Train cars roaring across background tracks
          px(ctx, tx, 136, 224, 52, "#16202e");
          px(ctx, tx, 136, 224, 4, "#4da3b8");
          px(ctx, tx, 174, 224, 4, "#9e1c34");
          for (let wx = tx + 12; wx < tx + 210; wx += 26) {
            px(ctx, wx, 146, 18, 18, "#8be9fd");
            px(ctx, wx + 4, 152, 6, 12, "#16202e"); // Eerie passenger silhouette
          }
        }
      }

      // Overhead Japanese station canopy & iron support pillars
      px(ctx, 0, 68, 480, 16, "#121a24");
      px(ctx, 0, 82, 480, 4, "#243445");
      [78, 236, 396].forEach((pxX) => {
        px(ctx, pxX, 86, 8, 146, "#16202b");
        px(ctx, pxX + 2, 86, 3, 146, "#243445");
      });

      // Flickering fluorescent ceiling lamps
      [112, 204, 304, 372].forEach((lx, i) => {
        const lit = i !== 1 || Math.sin(time * 26) > -0.45;
        px(ctx, lx, 86, 24, 3, lit ? "#d6f9ff" : "#25333d");
        if (lit) {
          ctx.fillStyle = "rgba(155, 235, 255, 0.065)";
          ctx.fillRect(lx - 14, 89, 52, 142);
        }
      });

      // Japanese station sign board & animated ticking clock!
      px(ctx, 136, 102, 76, 20, "#0b111a");
      px(ctx, 136, 102, 76, 2, "#4da3b8");
      drawPixelText(ctx, "ESTACAO", 174, 108, {
        scale: 1,
        align: "center",
        color: "#c7ecf5",
        shadow: "#000000",
      });

      // Moving Station Clock (x=298, y=104)
      px(ctx, 290, 98, 22, 22, "#1c2733");
      px(ctx, 292, 100, 18, 18, "#d4e6eb");
      const secAng = time * 1.4;
      const hx = 301 + Math.round(Math.cos(secAng) * 6);
      const hy = 109 + Math.round(Math.sin(secAng) * 6);
      px(ctx, 300, 108, 2, 2, "#0c1117");
      px(ctx, 301, 103, 1, 6, "#0c1117");
      px(ctx, hx, hy, 2, 2, "#d91e36");

      // Empty wooden platform bench
      px(ctx, 118, 210, 56, 6, "#2c2224");
      px(ctx, 122, 216, 4, 14, "#161a21");
      px(ctx, 166, 216, 4, 14, "#161a21");

      this._renderBackFog(ctx);

      // Concrete railway platform & yellow safety tactile line (groundY = 232)
      px(ctx, 0, 224, 480, 8, "#222b36");
      px(ctx, 0, 226, 480, 3, "#a88f32"); // Iconic Japanese platform yellow safety line
      px(ctx, 0, 232, 480, 38, "#151c24");
      px(ctx, 0, 232, 480, 5, "#1f2936");
      for (let gx = 20; gx < 470; gx += 44) {
        px(ctx, gx, 236, 2, 34, "#0f151c");
      }

      for (const s of this.sparks) px(ctx, s.x, s.y, 2, 2, s.color);
    }

    /* =====================================================================
       ARENA 03: RIO DAS ALMAS (La Llorona)
       ===================================================================== */
    _renderRioAlmas(ctx, time) {
      px(ctx, 0, 0, 480, 54, "#040b12");
      px(ctx, 0, 54, 480, 56, "#081724");
      px(ctx, 0, 110, 480, 60, "#0d2230");

      // Silver moon & shimmering river reflection
      ctx.fillStyle = "rgba(120, 225, 245, 0.14)";
      ctx.fillRect(204, 18, 72, 72);
      px(ctx, 218, 30, 44, 44, "#bfeef7");
      px(ctx, 224, 34, 32, 34, "#ebfdff");

      // Dark distant shoreline & abandoned riverside shrine
      px(ctx, 0, 144, 480, 26, "#07111a");
      px(ctx, 356, 120, 42, 32, "#0b1621");
      px(ctx, 352, 116, 50, 5, "#112230");
      px(ctx, 374, 130, 6, 9, "#36c5e8");

      // Animated dark river water (y = 166..232) with moon reflection bands!
      px(ctx, 0, 166, 480, 66, "#091c29");
      for (let ry = 172; ry < 224; ry += 7) {
        const wave = Math.round(Math.sin(time * 3.2 + ry * 0.4) * 6);
        px(ctx, 214 + wave, ry, 52 - (ry - 170) * 0.4, 2, "#7ae9ff");
        px(ctx, 40 - wave, ry + 2, 36, 1, "#183d54");
        px(ctx, 340 + wave, ry + 1, 44, 1, "#183d54");
      }

      // Swaying weeping willow trees framing left and right banks!
      [24, 424].forEach((tx, idx) => {
        px(ctx, tx, 26, 24, 206, "#091217");
        const sway = Math.round(Math.sin(time * 2.1 + idx) * 3);
        for (let vx = -14; vx <= 36; vx += 7) {
          const vh = 68 + ((vx * 9 + 40) % 42);
          px(ctx, tx + vx + sway, 46, 3, vh, "#12292e");
        }
      });

      this._renderBackFog(ctx);

      // Ancient weathered wooden bridge railing & planks (groundY = 232)
      px(ctx, 0, 206, 480, 3, "#2b201b");
      px(ctx, 0, 217, 480, 3, "#1f1714");
      for (let bx = 18; bx < 474; bx += 42) {
        px(ctx, bx, 202, 6, 30, "#33251e");
      }

      px(ctx, 0, 229, 480, 41, "#1c1512");
      px(ctx, 0, 232, 480, 6, "#2e221d");
      for (let pl = 8; pl < 478; pl += 24) {
        px(ctx, pl, 232, 2, 38, "#0f0b09");
      }
    }

    /* =====================================================================
       ARENA 04: VILA DA MEIA-NOITE (Krampus)
       ===================================================================== */
    _renderVilaMeiaNoite(ctx, time) {
      px(ctx, 0, 0, 480, 56, "#070b17");
      px(ctx, 0, 56, 480, 58, "#0f172b");
      px(ctx, 0, 114, 480, 118, "#192338");

      // Pale winter moon
      px(ctx, 366, 26, 34, 34, "#d4e6ff");
      px(ctx, 370, 30, 26, 26, "#f2f8ff");

      // Distant snowy dark pine forest
      for (let x = 0; x < 480; x += 18) {
        const h = 44 + ((x * 13) % 34);
        px(ctx, x, 232 - h - 42, 16, h + 42, "#0b1421");
        px(ctx, x + 5, 232 - h - 48, 6, 6, "#9fb8d4");
      }

      // Old Alpine European timber houses with snow-covered roofs & warm windows
      const houses = [
        { x: 18, y: 112, w: 112, h: 120 },
        { x: 176, y: 124, w: 118, h: 108 },
        { x: 340, y: 106, w: 120, h: 126 },
      ];
      houses.forEach((h, idx) => {
        px(ctx, h.x, h.y, h.w, h.h, "#1a141d");
        // Steep snow-laden gable roof
        px(ctx, h.x - 6, h.y - 6, h.w + 12, 10, "#cadcf0");
        px(ctx, h.x + 8, h.y - 16, h.w - 16, 12, "#241926");
        px(ctx, h.x + 6, h.y - 18, h.w - 12, 5, "#dcebff");
        // Timber crossbeams
        px(ctx, h.x + 4, h.y + 38, h.w - 8, 3, "#2b1d1c");
        // Glowing warm village windows
        for (let col = 0; col < 2; col++) {
          const wx = h.x + 20 + col * 52;
          const wy = h.y + 18;
          const glow = Math.sin(time * 3 + idx + col) > -0.6 ? "#ff9f1c" : "#6e3416";
          px(ctx, wx, wy, 20, 24, glow);
          px(ctx, wx + 9, wy, 2, 24, "#1a141d");
          px(ctx, wx, wy + 11, 20, 2, "#1a141d");
        }
        // Festive dark-red & gold Christmas garland across eaves!
        for (let gx = h.x + 6; gx < h.x + h.w - 8; gx += 12) {
          px(ctx, gx, h.y + 6, 4, 4, (gx / 12) % 2 === 0 ? "#d91e36" : "#ffd166");
        }
      });

      this._renderBackFog(ctx);

      // Swaying winter iron street lanterns
      const sway = Math.round(Math.sin(time * 3.5) * 3);
      [146, 318].forEach((lx) => {
        px(ctx, lx, 126, 4, 106, "#14101a");
        px(ctx, lx, 124, 14, 3, "#14101a");
        px(ctx, lx + 11 + sway, 127, 6, 9, "#ffd166");
        ctx.fillStyle = "rgba(255, 195, 95, 0.10)";
        ctx.fillRect(lx - 12 + sway, 134, 52, 98);
      });

      // Snow-covered village road (groundY = 232)
      px(ctx, 0, 227, 480, 7, "#b6cde6");
      px(ctx, 0, 232, 480, 38, "#7e95b0");
      px(ctx, 0, 232, 480, 5, "#dcebff");
      px(ctx, 0, 254, 480, 16, "#465870");
    }

    /* =====================================================================
       ARENA 05: PONTE DAS SOMBRAS (Mothman)
       ===================================================================== */
    _renderPonteSombras(ctx, time) {
      px(ctx, 0, 0, 480, 58, "#06050b");
      px(ctx, 0, 58, 480, 62, "#100c1a");
      px(ctx, 0, 120, 480, 112, "#1a1324");

      // Distant city skyline lights shimmering through dense fog
      for (let cx = 14; cx < 466; cx += 24) {
        const ch = 22 + ((cx * 17) % 36);
        px(ctx, cx, 196 - ch, 18, ch + 36, "#0b0912");
        if ((cx / 24) % 2 === 0) {
          px(ctx, cx + 4, 196 - ch + 6, 3, 3, "#ff9f1c");
          px(ctx, cx + 10, 196 - ch + 14, 3, 3, "#8ecae6");
        }
      }

      // Massive dark industrial suspension bridge steel towers!
      const surge =
        this.activeEvent && this.activeEvent.type === "SURGE" && this.activeEvent.phase === "ACTIVE";
      [88, 368].forEach((tx) => {
        px(ctx, tx, 28, 22, 204, "#12111c");
        px(ctx, tx + 4, 34, 14, 198, "#1c1a2b");
        px(ctx, tx - 8, 66, 38, 6, "#252338");
        px(ctx, tx - 6, 130, 34, 6, "#252338");
        // Blinking crimson aviation warning beacons at bridge peaks!
        if (Math.sin(time * 5.2) > -0.2 || surge) {
          px(ctx, tx + 8, 22, 6, 6, "#ff1e38");
          ctx.fillStyle = "rgba(255, 30, 56, 0.2)";
          ctx.fillRect(tx - 6, 10, 34, 30);
        }
      });

      // Sweeping suspension cables & crackling overhead electrical surge arcs!
      for (let x = 0; x < 480; x += 6) {
        const sag = Math.round(Math.sin(((x - 98) / 280) * Math.PI) * 52);
        const cy = x < 98 || x > 378 ? 62 : 42 + sag;
        px(ctx, x, cy, 6, 2, surge ? "#ff4d63" : "#262436");
        if (x % 24 === 0 && cy < 214) {
          px(ctx, x, cy, 1, 214 - cy, "#181624");
        }
      }

      if (surge) {
        // Dramatic telegraphed high-voltage crimson/blue arc across overhead cables
        for (let ax = 110; ax < 370; ax += 14) {
          const ay = 68 + Math.round(Math.sin(time * 42 + ax) * 10);
          px(ctx, ax, ay, 14, 2, "#9bf6ff");
          px(ctx, ax + 4, ay + 2, 8, 2, "#ff2442");
        }
      }

      this._renderBackFog(ctx);

      // Steel bridge guardrails & cracked concrete roadway (groundY = 232)
      px(ctx, 0, 210, 480, 4, "#252336");
      px(ctx, 0, 220, 480, 4, "#1b1a29");
      for (let rx = 10; rx < 474; rx += 28) px(ctx, rx, 210, 4, 22, "#2a283d");

      px(ctx, 0, 232, 480, 38, "#101018");
      px(ctx, 0, 232, 480, 5, "#1e1d2b");
      for (let dx = 22; dx < 460; dx += 52) px(ctx, dx, 246, 26, 2, "#4a3b22");

      for (const s of this.sparks) px(ctx, s.x, s.y, 2, 2, s.color);
    }

    /* =====================================================================
       ARENA 06: RUA DO SILÊNCIO (Kuchisake-onna)
       ===================================================================== */
    _renderRuaSilencio(ctx, time) {
      px(ctx, 0, 0, 480, 58, "#06080f");
      px(ctx, 0, 58, 480, 62, "#0d121c");
      px(ctx, 0, 120, 480, 112, "#15111e");

      if (this.lightningFlash > 0) {
        ctx.fillStyle = "rgba(210, 235, 255, 0.22)";
        ctx.fillRect(0, 0, 480, 180);
      }

      // Traditional Japanese shopfronts & dark alley gap
      px(ctx, 10, 74, 152, 158, "#120e1a");
      px(ctx, 8, 70, 158, 6, "#241b2e"); // Tiled roof eaves
      px(ctx, 162, 122, 122, 110, "#08060c"); // Shadowy alleyway receding!
      px(ctx, 284, 68, 186, 164, "#140f1c");
      px(ctx, 280, 64, 194, 6, "#261c30");

      // Distant alley silhouette flickering in lightning
      if (this.lightningFlash > 0 || Math.sin(time * 0.7) > 0.6) {
        px(ctx, 216, 178, 10, 34, "#0f0a14");
        px(ctx, 218, 182, 6, 3, "#ece9e2"); // Faint distant masked silhouette!
      }

      // Glowing Japanese vertical neon signs!
      const neonA = Math.sin(time * 16) > -0.7;
      px(ctx, 134, 88, 22, 74, "#09060e");
      px(ctx, 136, 90, 18, 70, neonA ? "#b8183b" : "#380a16");
      drawPixelText(ctx, "Y", 145, 96, { scale: 1, align: "center", color: "#fff" });
      drawPixelText(ctx, "O", 145, 112, { scale: 1, align: "center", color: "#fff" });
      drawPixelText(ctx, "R", 145, 128, { scale: 1, align: "center", color: "#fff" });
      drawPixelText(ctx, "U", 145, 144, { scale: 1, align: "center", color: "#fff" });

      px(ctx, 294, 92, 22, 68, "#09060e");
      px(ctx, 296, 94, 18, 64, "#1b7a8c");
      drawPixelText(ctx, "2", 305, 102, { scale: 1, align: "center", color: "#d6f9ff" });
      drawPixelText(ctx, "4", 305, 118, { scale: 1, align: "center", color: "#d6f9ff" });
      drawPixelText(ctx, "H", 305, 134, { scale: 1, align: "center", color: "#d6f9ff" });

      // Glowing Japanese Vending Machine on right street corner!
      const vendFlicker = Math.sin(time * 22) > -0.85;
      px(ctx, 356, 162, 42, 70, "#1c1e2e");
      px(ctx, 360, 168, 34, 30, vendFlicker ? "#cfeef7" : "#40525c");
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          px(ctx, 363 + c * 6, 171 + r * 9, 4, 6, (r + c) % 2 === 0 ? "#ff4d63" : "#4ea8de");
        }
      }
      px(ctx, 364, 212, 26, 12, "#0b0d14");
      if (vendFlicker) {
        ctx.fillStyle = "rgba(175, 235, 255, 0.08)";
        ctx.fillRect(344, 162, 66, 70);
      }

      this._renderBackFog(ctx);

      // Rain-slicked Japanese asphalt with colorful wet neon reflections! (groundY = 232)
      px(ctx, 0, 228, 480, 42, "#0d0b14");
      px(ctx, 0, 232, 480, 5, "#191526");
      // Wet reflections on pavement
      ctx.fillStyle = "rgba(224, 30, 90, 0.25)";
      ctx.fillRect(126, 236, 36, 16);
      ctx.fillStyle = "rgba(54, 197, 232, 0.22)";
      ctx.fillRect(288, 236, 36, 14);
      ctx.fillStyle = "rgba(195, 240, 255, 0.2)";
      ctx.fillRect(354, 236, 46, 18);

      // Rain puddle splash rings on asphalt!
      for (let i = 0; i < 6; i++) {
        const rx = 42 + ((i * 83 + Math.floor(time * 24)) % 400);
        const rw = 4 + (Math.floor(time * 12 + i) % 5) * 2;
        px(ctx, rx, 238 + (i % 3) * 5, rw, 1, "#89b0c7");
      }
    }

    renderForeground(ctx) {
      // Foreground reactive cornfield stalks in Milharal dos Llanos!
      if (this.id === "milharal_llanos") {
        for (const s of this.cornStalks) {
          if (s.front) {
            const topX = s.x + Math.round(s.bend * 1.15);
            const h = Math.min(28, Math.floor(s.h * 0.55));
            px(ctx, topX, 270 - h, 4, h, "#171f10");
            px(ctx, topX - 4, 270 - h + 6, 10, 2, "#29361b");
          }
        }
      }

      // Foreground fog
      const rgb = this.config.fogRgb;
      for (const f of this.fogBands) {
        if (f.front) {
          ctx.fillStyle = `rgba(${rgb}, ${f.alpha.toFixed(3)})`;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.round(f.w), f.h);
        }
      }

      // Foreground Weather (Diagonal Pixel Rain / Snowfall / Embers)
      const cols = this.config.emberCols;
      for (const p of this.weatherParticles) {
        if (this.id === "rua_silencio") {
          ctx.fillStyle = "rgba(185, 220, 240, 0.45)";
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 7);
          ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) + 5, 1, 4);
        } else if (this.id === "vila_meia_noite") {
          px(ctx, p.x, p.y, p.size, p.size, p.size > 1 ? "#ffffff" : "#b5d8ff");
        } else {
          px(ctx, p.x, p.y, p.size, p.size, p.size > 1 ? cols[1] : cols[0]);
        }
      }

      // Telegraphed Arena Event subtle top alert banner
      if (this.eventBannerTimer > 0 && this.eventBannerText) {
        px(ctx, 110, 56, 260, 14, "rgba(10, 6, 15, 0.85)");
        px(ctx, 110, 56, 260, 1, this.config.accent);
        px(ctx, 110, 69, 260, 1, this.config.accent);
        drawPixelText(ctx, this.eventBannerText, 240, 60, {
          scale: 1,
          align: "center",
          color: "#ffd166",
          shadow: "#000000",
        });
      }

      px(ctx, 0, 0, 6, 270, "#050308");
      px(ctx, 474, 0, 6, 270, "#050308");
    }
  }

  ULF.ARENA_CATALOG = ARENA_CATALOG;
  ULF.ARENA_ORDER = ARENA_ORDER;
  ULF.Arena = Arena;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ARENA_CATALOG, ARENA_ORDER, Arena };
  }
})(typeof window !== "undefined" ? window : globalThis);
