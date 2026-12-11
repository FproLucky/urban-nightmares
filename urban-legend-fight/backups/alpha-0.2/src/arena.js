/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   PLAYABLE ARENAS (480x270 8-Bit Retro Horror Side-View Stages)
   - night_street:     ABANDONED NIGHT STREET (Preserved Alpha 0.1 Stage)
   - cursed_forest:    CURSED FOREST (New Alpha 0.2 Stage 01)
   - abandoned_city:   ABANDONED CITY (New Alpha 0.2 Stage 02)
   - haunted_cemetery: HAUNTED CEMETERY (New Alpha 0.2 Stage 03)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};
  const { px, drawPixelText } = window.ULF.Sprites;

  const ARENA_CATALOG = {
    night_street: {
      id: "night_street",
      name: "ABANDONED NIGHT STREET",
      shortName: "NIGHT STREET",
      accent: "#d91e36",
      fogRgb: "155, 95, 120",
      emberCols: ["#9e1c31", "#ff3853"],
    },
    cursed_forest: {
      id: "cursed_forest",
      name: "CURSED FOREST",
      shortName: "CURSED FOREST",
      accent: "#3ca370",
      fogRgb: "95, 145, 130",
      emberCols: ["#43b581", "#b8f2d8"],
    },
    abandoned_city: {
      id: "abandoned_city",
      name: "ABANDONED CITY",
      shortName: "ABANDONED CITY",
      accent: "#4d7cfe",
      fogRgb: "105, 120, 165",
      emberCols: ["#6c8cff", "#ff5964"],
    },
    haunted_cemetery: {
      id: "haunted_cemetery",
      name: "HAUNTED CEMETERY",
      shortName: "HAUNTED CEMETERY",
      accent: "#c73866",
      fogRgb: "150, 95, 145",
      emberCols: ["#d9385a", "#ffd166"],
    },
  };

  const ARENA_ORDER = [
    "night_street",
    "cursed_forest",
    "abandoned_city",
    "haunted_cemetery",
  ];

  class Arena {
    constructor(arenaId = "night_street") {
      this.width = 480;
      this.height = 270;
      this.groundY = 232;
      this.leftBound = 26;
      this.rightBound = 454;

      this.fogBands = [];
      for (let i = 0; i < 15; i++) {
        this.fogBands.push({
          x: Math.random() * 480,
          y: 162 + Math.random() * 74,
          w: 65 + Math.random() * 100,
          h: 6 + Math.floor(Math.random() * 9),
          speed: (6 + Math.random() * 14) * (i % 2 === 0 ? 1 : -0.7),
          alpha: 0.07 + Math.random() * 0.09,
          front: i >= 9,
        });
      }

      this.embers = [];
      for (let i = 0; i < 24; i++) {
        this.embers.push({
          x: Math.random() * 480,
          y: 30 + Math.random() * 205,
          vx: -5 - Math.random() * 12,
          vy: -4 - Math.random() * 9,
          size: Math.random() > 0.75 ? 2 : 1,
          phase: Math.random() * Math.PI * 2,
        });
      }

      this.sparks = [];
      this.setArena(arenaId);
    }

    setArena(arenaId) {
      const cfg = ARENA_CATALOG[arenaId] || ARENA_CATALOG.night_street;
      this.id = cfg.id;
      this.name = cfg.name;
      this.config = cfg;
      this.sparks = [];
    }

    update(dt, time) {
      for (const f of this.fogBands) {
        f.x += f.speed * dt;
        if (f.x > 520) f.x = -f.w;
        if (f.x + f.w < -40) f.x = 500;
      }

      for (const e of this.embers) {
        e.x += (e.vx + Math.sin(time * 2.2 + e.phase) * 6) * dt;
        e.y += e.vy * dt;
        if (e.y < 14 || e.x < -10) {
          e.x = 30 + Math.random() * 450;
          e.y = 230 + Math.random() * 26;
        }
      }

      // Spark emitters on urban electrical fixtures (Night Street & Abandoned City)
      if (this.id === "night_street" && Math.random() < dt * 2.2) {
        this.sparks.push({
          x: 374 + Math.random() * 16,
          y: 127 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 45,
          vy: -15 + Math.random() * 25,
          life: 0.35 + Math.random() * 0.25,
        });
      } else if (this.id === "abandoned_city" && Math.random() < dt * 2.6) {
        this.sparks.push({
          x: 132 + Math.random() * 6,
          y: 136 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 55,
          vy: -10 + Math.random() * 30,
          life: 0.3 + Math.random() * 0.25,
        });
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 180 * dt;
        s.life -= dt;
        if (s.life <= 0 || s.y >= this.groundY) {
          this.sparks.splice(i, 1);
        }
      }
    }

    renderBackground(ctx, time) {
      if (this.id === "cursed_forest") {
        this._renderCursedForest(ctx, time);
      } else if (this.id === "abandoned_city") {
        this._renderAbandonedCity(ctx, time);
      } else if (this.id === "haunted_cemetery") {
        this._renderHauntedCemetery(ctx, time);
      } else {
        this._renderNightStreet(ctx, time);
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
       ORIGINAL STAGE: ABANDONED NIGHT STREET (Preserved from Alpha 0.1)
       ===================================================================== */
    _renderNightStreet(ctx, time) {
      px(ctx, 0, 0, 480, 52, "#07050b");
      px(ctx, 0, 52, 480, 48, "#0d0712");
      px(ctx, 0, 100, 480, 52, "#160a16");
      px(ctx, 0, 152, 480, 80, "#210d19");

      const starCoords = [
        [34, 22], [88, 15], [142, 34], [204, 19], [268, 28], [312, 14], [442, 26],
      ];
      for (let i = 0; i < starCoords.length; i++) {
        if (Math.sin(time * 3 + i * 1.7) > -0.4) {
          px(ctx, starCoords[i][0], starCoords[i][1], 1, 1, i % 2 === 0 ? "#8e7c94" : "#bf4b5e");
        }
      }

      ctx.fillStyle = "rgba(180, 22, 48, 0.14)";
      ctx.fillRect(346, 26, 52, 52);
      ctx.fillStyle = "rgba(217, 30, 54, 0.22)";
      ctx.fillRect(354, 34, 36, 36);
      px(ctx, 360, 40, 24, 24, "#8f1d30");
      px(ctx, 362, 38, 20, 28, "#b8253d");
      px(ctx, 358, 42, 28, 20, "#b8253d");
      px(ctx, 363, 42, 16, 18, "#e35b6d");
      px(ctx, 368, 46, 5, 4, "#b8253d");
      px(ctx, 364, 53, 4, 3, "#9e1f34");

      const cloudShift = Math.round(Math.sin(time * 0.25) * 14);
      px(ctx, 332 + cloudShift, 52, 68, 6, "#120813");
      px(ctx, 345 + cloudShift, 49, 42, 4, "#190b19");

      const skyline = [
        [0, 108, 46, 124], [48, 92, 38, 140], [92, 118, 52, 114], [156, 98, 44, 134],
        [210, 122, 58, 110], [278, 104, 42, 128], [330, 115, 48, 117], [424, 96, 56, 136],
      ];
      for (const b of skyline) px(ctx, b[0], b[1], b[2], b[3], "#0c0711");
      px(ctx, 176, 70, 2, 28, "#160d1c");
      px(ctx, 173, 80, 8, 1, "#160d1c");
      if (Math.sin(time * 4.2) > 0) px(ctx, 176, 68, 2, 2, "#ff2442");

      px(ctx, 8, 84, 134, 148, "#140d1a");
      px(ctx, 6, 80, 138, 5, "#1f1526");
      px(ctx, 18, 98, 10, 3, "#211529");
      px(ctx, 94, 112, 12, 3, "#211529");
      px(ctx, 52, 152, 14, 3, "#211529");

      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const wx = 22 + col * 38;
          const wy = 98 + row * 38;
          const isHauntedWin = row === 0 && col === 1;
          const winColor = isHauntedWin && Math.sin(time * 6.5) > -0.65 ? "#4a101d" : "#09060d";
          px(ctx, wx, wy, 18, 24, winColor);
          px(ctx, wx - 1, wy + 23, 20, 3, "#251a2e");
          if (row === 1) {
            px(ctx, wx - 1, wy + 6, 20, 3, "#2e1f18");
            px(ctx, wx - 1, wy + 15, 20, 3, "#261913");
          }
        }
      }

      px(ctx, 112, 118, 32, 3, "#291a24");
      px(ctx, 116, 110, 24, 8, "#1c1119");
      px(ctx, 136, 121, 2, 56, "#291a24");
      for (let rung = 126; rung < 175; rung += 7) px(ctx, 132, rung, 6, 1, "#382330");

      px(ctx, 18, 180, 96, 52, "#0e0913");
      px(ctx, 16, 176, 100, 6, "#3b1320");
      for (let sx = 22; sx < 110; sx += 12) px(ctx, sx, 184, 9, 46, "#17101f");

      px(ctx, 142, 148, 176, 84, "#0a060e");
      px(ctx, 142, 132, 26, 100, "#110b16");
      px(ctx, 292, 130, 26, 102, "#110b16");
      px(ctx, 168, 178, 124, 2, "#2d2236");
      for (let fx = 170; fx <= 290; fx += 24) px(ctx, fx, 176, 2, 56, "#251b2e");
      ctx.fillStyle = "rgba(62, 46, 74, 0.35)";
      for (let fx = 174; fx < 288; fx += 6) ctx.fillRect(fx, 181, 1, 49);
      px(ctx, 182, 202, 38, 30, "#151a1c");
      px(ctx, 180, 199, 42, 4, "#22292b");
      px(ctx, 252, 210, 26, 22, "#1b131d");

      px(ctx, 318, 76, 154, 156, "#130c19");
      px(ctx, 315, 72, 160, 5, "#211629");
      for (let col = 0; col < 3; col++) {
        const wx = 334 + col * 42;
        px(ctx, wx, 92, 20, 24, "#08050c");
        px(ctx, wx + 6, 92, 1, 24, "#261b30");
        px(ctx, wx + 13, 92, 1, 24, "#261b30");
        px(ctx, wx - 1, 116, 22, 3, "#24192e");
      }

      const neonOn = Math.sin(time * 19) > -0.78 && Math.sin(time * 3.7) > -0.92;
      px(ctx, 336, 126, 86, 17, "#0b0610");
      px(ctx, 336, 126, 86, 2, neonOn ? "#b81d33" : "#3a0e17");
      px(ctx, 336, 141, 86, 2, neonOn ? "#b81d33" : "#3a0e17");
      drawPixelText(ctx, "NOCHE", 379, 131, {
        scale: 1,
        align: "center",
        color: neonOn ? "#ff3853" : "#4a121d",
        shadow: "#000000",
      });
      if (neonOn) {
        ctx.fillStyle = "rgba(255, 42, 68, 0.11)";
        ctx.fillRect(328, 120, 102, 32);
      }

      px(ctx, 334, 164, 118, 68, "#0d0812");
      for (let sy = 168; sy < 228; sy += 6) px(ctx, 338, sy, 110, 3, "#191122");
      px(ctx, 352, 188, 36, 3, "#6e1120");
      px(ctx, 360, 191, 22, 2, "#8f172a");

      px(ctx, 146, 54, 4, 178, "#0d0912");
      px(ctx, 138, 62, 20, 3, "#181021");
      px(ctx, 314, 58, 4, 174, "#0d0912");
      px(ctx, 306, 66, 20, 3, "#181021");
      for (let wx = 0; wx < 480; wx += 4) {
        const sag = Math.round(Math.sin((wx / 480) * Math.PI) * 12);
        px(ctx, wx, 63 + sag, 4, 1, "#0b0710");
      }

      this._renderBackFog(ctx);

      const lamps = [
        { x: 74, flicker: false },
        { x: 240, flicker: true },
        { x: 406, flicker: false },
      ];
      for (const lamp of lamps) {
        const lx = lamp.x;
        px(ctx, lx, 112, 3, 120, "#14101c");
        px(ctx, lx - 1, 224, 5, 8, "#1e1829");
        px(ctx, lx, 110, 12, 2, "#1c1626");
        px(ctx, lx + 9, 112, 6, 3, "#2a2036");
        const lit = !lamp.flicker || Math.sin(time * 23) > -0.55;
        px(ctx, lx + 10, 115, 4, 2, lit ? "#ffcf99" : "#4a2a2e");
        if (lit) {
          ctx.fillStyle = "rgba(235, 85, 75, 0.055)";
          ctx.fillRect(lx - 14, 117, 52, 115);
          ctx.fillStyle = "rgba(255, 145, 105, 0.065)";
          ctx.fillRect(lx - 4, 117, 32, 115);
        }
      }

      px(ctx, 0, 226, 480, 6, "#1c1524");
      px(ctx, 0, 231, 480, 2, "#2b2036");
      px(ctx, 0, 232, 480, 38, "#100c16");
      px(ctx, 0, 233, 480, 5, "#16111f");
      px(ctx, 0, 256, 480, 14, "#09070d");
      for (let rx = 18; rx < 470; rx += 54) {
        px(ctx, rx, 247, 26, 2, "#2a1e2e");
      }
      ctx.fillStyle = "rgba(185, 28, 52, 0.22)";
      ctx.fillRect(68, 239, 34, 4);
      ctx.fillRect(356, 241, 48, 5);

      for (const s of this.sparks) px(ctx, s.x, s.y, 2, 2, "#ffd166");
    }

    /* =====================================================================
       NEW ARENA 01: CURSED FOREST
       Dark forest, gnarled dead trees, eerie moonlight, glowing eyes & fog
       ===================================================================== */
    _renderCursedForest(ctx, time) {
      // Deep moonlit forest sky bands
      px(ctx, 0, 0, 480, 54, "#05090e");
      px(ctx, 0, 54, 480, 56, "#09131a");
      px(ctx, 0, 110, 480, 62, "#0e1d24");
      px(ctx, 0, 172, 480, 60, "#122629");

      // Large spectral pale-silver full moon centered in forest clearing
      ctx.fillStyle = "rgba(155, 230, 210, 0.10)";
      ctx.fillRect(202, 22, 76, 76);
      ctx.fillStyle = "rgba(185, 245, 230, 0.16)";
      ctx.fillRect(212, 32, 56, 56);
      px(ctx, 220, 40, 40, 40, "#8ebfb5");
      px(ctx, 224, 37, 32, 46, "#bce3da");
      px(ctx, 217, 44, 46, 32, "#bce3da");
      px(ctx, 224, 44, 28, 28, "#e3faf4");
      // Moon craters
      px(ctx, 232, 50, 7, 5, "#9ec9c0");
      px(ctx, 244, 61, 6, 6, "#9ec9c0");

      // Distant jagged pine ridge silhouette
      for (let x = 0; x < 480; x += 14) {
        const h = 48 + ((x * 17) % 34);
        px(ctx, x, 232 - h - 30, 15, h + 30, "#081217");
        px(ctx, x + 4, 232 - h - 38, 7, 8, "#081217");
      }

      // Midground dense dead trunks & misty shafts of moonlight
      ctx.fillStyle = "rgba(190, 245, 230, 0.045)";
      ctx.fillRect(190, 75, 36, 157);
      ctx.fillRect(252, 82, 42, 150);

      const backTrees = [36, 96, 156, 212, 278, 336, 396, 446];
      for (let i = 0; i < backTrees.length; i++) {
        const tx = backTrees[i];
        const tw = 10 + (i % 3) * 4;
        px(ctx, tx, 42, tw, 190, "#0a1418");
        // Crooked dead branches
        px(ctx, tx - 14, 72 + (i % 3) * 16, 16, 3, "#0a1418");
        px(ctx, tx + tw - 2, 64 + (i % 2) * 22, 16, 3, "#0a1418");
      }

      this._renderBackFog(ctx);

      // Foreground gnarled ancient dead trees with claw-like branches & hollow eyes!
      const heroTrees = [
        { x: 18, w: 26, eyeY: 158 },
        { x: 118, w: 18, eyeY: 0 },
        { x: 352, w: 20, eyeY: 168 },
        { x: 434, w: 28, eyeY: 0 },
      ];
      for (let i = 0; i < heroTrees.length; i++) {
        const t = heroTrees[i];
        px(ctx, t.x, 18, t.w, 214, "#0d1117");
        px(ctx, t.x + 3, 24, t.w - 8, 208, "#161d24");
        // Spreading roots at ground
        px(ctx, t.x - 8, 220, t.w + 16, 12, "#0d1117");
        // Gnarled reaching dead branches
        px(ctx, t.x - 22, 56, 24, 5, "#0d1117");
        px(ctx, t.x - 30, 48, 12, 4, "#0d1117");
        px(ctx, t.x + t.w - 2, 68, 26, 5, "#0d1117");
        px(ctx, t.x + t.w + 18, 60, 12, 4, "#0d1117");

        // Unseen forest entity glowing red eyes blinking inside hollow bark!
        if (t.eyeY > 0 && Math.sin(time * 2.8 + i * 2) > -0.35) {
          px(ctx, t.x + 5, t.eyeY, 6, 5, "#050608");
          px(ctx, t.x + 6, t.eyeY + 2, 2, 2, "#ff2442");
          px(ctx, t.x + 9, t.eyeY + 2, 2, 2, "#ff2442");
        }
      }

      // Mossy cursed ritual stones along forest clearing
      px(ctx, 184, 212, 14, 20, "#182426");
      px(ctx, 186, 209, 10, 4, "#233638");
      px(ctx, 189, 216, 4, 8, "#5c1628"); // Faint blood rune mark

      px(ctx, 294, 215, 16, 17, "#162124");

      // Dark forest earth, roots & dead grass floor (groundY = 232)
      px(ctx, 0, 228, 480, 4, "#152624");
      px(ctx, 0, 232, 480, 38, "#0c1414");
      px(ctx, 0, 232, 480, 5, "#182926");
      for (let gx = 8; gx < 474; gx += 18) {
        const sway = Math.round(Math.sin(time * 3 + gx) * 1);
        px(ctx, gx + sway, 228, 2, 4, "#244038");
        px(ctx, gx + 5, 229, 2, 3, "#1b302b");
      }
    }

    /* =====================================================================
       NEW ARENA 02: ABANDONED CITY
       Towering ruined skyscrapers, subtle lit windows, broken streetlights,
       gothic stone rooftop/highway parapet & urban horror skyline
       ===================================================================== */
    _renderAbandonedCity(ctx, time) {
      // Cold midnight blue-violet urban horror sky
      px(ctx, 0, 0, 480, 50, "#050714");
      px(ctx, 0, 50, 480, 55, "#0a1026");
      px(ctx, 0, 105, 480, 65, "#111936");
      px(ctx, 0, 170, 480, 62, "#19182e");

      // Towering pale moon high above center skyline (arcade fighter homage)
      ctx.fillStyle = "rgba(140, 175, 255, 0.14)";
      ctx.fillRect(204, 6, 72, 66);
      px(ctx, 218, 14, 44, 42, "#9bb5e8");
      px(ctx, 222, 12, 36, 46, "#c7dbf7");
      px(ctx, 224, 18, 30, 32, "#eef5ff");

      // Dense ruined skyscraper towers with subtle flickering window grids
      const towers = [
        { x: 6, y: 46, w: 64, h: 186, col: "#0b0e1c" },
        { x: 76, y: 72, w: 54, h: 160, col: "#0e1324" },
        { x: 138, y: 56, w: 58, h: 176, col: "#0a0d1a" },
        { x: 204, y: 84, w: 68, h: 148, col: "#0e1224" },
        { x: 280, y: 52, w: 62, h: 180, col: "#0b0e1c" },
        { x: 348, y: 68, w: 54, h: 164, col: "#0f1426" },
        { x: 408, y: 42, w: 66, h: 190, col: "#0a0d1a" },
      ];

      for (let tIdx = 0; tIdx < towers.length; tIdx++) {
        const b = towers[tIdx];
        px(ctx, b.x, b.y, b.w, b.h, b.col);
        // Jagged broken roof chunks
        px(ctx, b.x + 8, b.y - 5, 16, 5, b.col);
        px(ctx, b.x + b.w - 20, b.y - 3, 12, 3, b.col);

        // Subtle lit pixel windows
        for (let wy = b.y + 10; wy < 214; wy += 11) {
          for (let wx = b.x + 6; wx < b.x + b.w - 8; wx += 9) {
            const hash = (wx * 13 + wy * 7 + tIdx * 5) % 19;
            if (hash < 4) {
              const flicker = hash === 0 ? Math.sin(time * 8 + wx) > -0.4 : true;
              if (flicker) {
                const winCol =
                  hash === 0 ? "#c92a42" : hash === 1 ? "#4f7cac" : "#293f66";
                px(ctx, wx, wy, 4, 5, winCol);
              }
            }
          }
        }
      }

      this._renderBackFog(ctx);

      // Ruined concrete highway parapet & weathered stone gargoyle pillars at edges
      px(ctx, 0, 212, 480, 14, "#151726");
      px(ctx, 0, 210, 480, 3, "#252940");
      for (let bx = 24; bx < 460; bx += 40) {
        px(ctx, bx, 214, 18, 10, "#0e101c");
      }

      // Weathered stone sentinel gargoyle monuments on far left & right
      [14, 434].forEach((gx, idx) => {
        px(ctx, gx, 174, 30, 58, "#161826");
        px(ctx, gx + 4, 162, 22, 14, "#1f2233");
        // Wing silhouettes
        px(ctx, idx === 0 ? gx - 8 : gx + 22, 152, 16, 24, "#121421");
        // Glowing red stone eye
        px(ctx, idx === 0 ? gx + 19 : gx + 9, 167, 2, 2, "#ff2a44");
      });

      // Broken & leaning streetlights (left snapping sparks, right dead/cracked)
      // Left broken sparking pole
      px(ctx, 124, 128, 3, 104, "#171a2b");
      px(ctx, 124, 128, 14, 3, "#22263d");
      px(ctx, 134, 131, 3, 7, "#303654"); // Dangling broken lamp head
      if (Math.sin(time * 31) > 0.2) {
        px(ctx, 134, 137, 4, 3, "#a8dadc");
        ctx.fillStyle = "rgba(130, 185, 255, 0.08)";
        ctx.fillRect(114, 138, 42, 94);
      }

      // Right dim amber surviving sodium streetlight
      px(ctx, 356, 118, 3, 114, "#171a2b");
      px(ctx, 344, 116, 15, 3, "#22263d");
      px(ctx, 343, 119, 5, 2, "#ff9f43");
      ctx.fillStyle = "rgba(255, 130, 75, 0.055)";
      ctx.fillRect(326, 121, 42, 111);

      // Cracked abandoned city street floor (groundY = 232)
      px(ctx, 0, 226, 480, 6, "#1e2133");
      px(ctx, 0, 232, 480, 38, "#10121f");
      px(ctx, 0, 232, 480, 4, "#1b1f33");
      // Asphalt fissures & rubble pixels
      px(ctx, 142, 238, 18, 1, "#080910");
      px(ctx, 158, 239, 12, 2, "#080910");
      px(ctx, 290, 243, 24, 1, "#080910");
      for (let rx = 20; rx < 465; rx += 52) {
        px(ctx, rx, 248, 24, 2, "#292d45");
      }

      for (const s of this.sparks) px(ctx, s.x, s.y, 2, 2, "#9bf6ff");
    }

    /* =====================================================================
       NEW ARENA 03: HAUNTED CEMETERY
       Blood-rose moon with church spire cross, gothic crypt with glowing
       stained glass, crooked tombstones, wrought-iron fence & dead trees
       ===================================================================== */
    _renderHauntedCemetery(ctx, time) {
      // Gothic crimson-plum twilight sky (homage to gothic pixel horror art)
      px(ctx, 0, 0, 480, 52, "#0c0714");
      px(ctx, 0, 52, 480, 54, "#170c21");
      px(ctx, 0, 106, 480, 62, "#261029");
      px(ctx, 0, 168, 480, 64, "#331226");

      // Huge blood-rose full moon on upper right with church spire cross silhouette!
      ctx.fillStyle = "rgba(235, 55, 95, 0.16)";
      ctx.fillRect(304, 14, 78, 78);
      px(ctx, 318, 26, 50, 50, "#c92a4e");
      px(ctx, 323, 22, 40, 58, "#eb4d70");
      px(ctx, 314, 31, 58, 40, "#eb4d70");
      px(ctx, 323, 30, 38, 38, "#ff758f");

      // Distant cathedral spire & iron cross silhouetted directly against the blood moon!
      px(ctx, 334, 52, 14, 90, "#120817");
      px(ctx, 337, 36, 8, 18, "#120817");
      px(ctx, 340, 18, 2, 20, "#120817");
      px(ctx, 335, 24, 12, 2, "#120817");

      // Fluttering pixel bats crossing the moon
      for (let b = 0; b < 3; b++) {
        const bx = 315 + ((Math.floor(time * 14) + b * 24) % 62);
        const by = 36 + b * 11 + Math.round(Math.sin(time * 8 + b) * 3);
        const wing = Math.sin(time * 22 + b) > 0 ? -2 : 1;
        px(ctx, bx, by, 2, 2, "#120817");
        px(ctx, bx - 3, by + wing, 3, 1, "#120817");
        px(ctx, bx + 2, by + wing, 3, 1, "#120817");
      }

      // Old Gothic Stone Crypt / Mausoleum (Left-Center Midground)
      px(ctx, 56, 98, 128, 134, "#150e1c");
      // Steepled crypt roof & cross
      px(ctx, 68, 84, 104, 14, "#1c1226");
      px(ctx, 88, 72, 64, 12, "#150e1c");
      px(ctx, 118, 52, 4, 20, "#150e1c");
      px(ctx, 112, 58, 16, 3, "#150e1c");
      // Glowing amber-crimson stained glass rose window in crypt!
      const candlePulse = Math.sin(time * 5) > -0.5 ? "#ff9f1c" : "#e0533c";
      px(ctx, 108, 106, 24, 24, "#4a1222");
      px(ctx, 111, 109, 18, 18, "#9e1c34");
      px(ctx, 114, 112, 12, 12, candlePulse);
      // Stained-glass lead cross bars
      px(ctx, 119, 106, 2, 24, "#150e1c");
      px(ctx, 108, 117, 24, 2, "#150e1c");
      // Crypt iron archway door
      px(ctx, 104, 162, 32, 70, "#09050d");
      for (let gx = 108; gx < 134; gx += 6) {
        px(ctx, gx, 164, 2, 68, "#291d33");
      }

      // Wrought-iron cemetery fence across background
      px(ctx, 184, 182, 286, 2, "#221529");
      for (let fx = 190; fx < 468; fx += 10) {
        px(ctx, fx, 174, 2, 58, "#190f21");
        px(ctx, fx, 172, 2, 2, "#351e3d");
      }

      // Rows of weathered pixel tombstones & stone crosses
      const graves = [
        { x: 204, w: 18, h: 30, cross: false },
        { x: 238, w: 14, h: 38, cross: true },
        { x: 274, w: 20, h: 26, cross: false },
        { x: 316, w: 16, h: 34, cross: false },
        { x: 362, w: 14, h: 42, cross: true },
        { x: 398, w: 22, h: 28, cross: false },
      ];
      for (const g of graves) {
        const gy = 232 - g.h;
        if (g.cross) {
          px(ctx, g.x + 5, gy, 4, g.h, "#24192e");
          px(ctx, g.x, gy + 8, 14, 4, "#2c1f38");
        } else {
          px(ctx, g.x, gy + 4, g.w, g.h - 4, "#23182b");
          px(ctx, g.x + 2, gy, g.w - 4, 5, "#2f213b");
          px(ctx, g.x + 4, gy + 10, g.w - 8, 2, "#140d1a");
        }
      }

      this._renderBackFog(ctx);

      // Gnarled dead cemetery trees framing left & right edges
      px(ctx, 10, 34, 20, 198, "#0e0812");
      px(ctx, 28, 72, 26, 4, "#0e0812");
      px(ctx, 448, 28, 24, 204, "#0e0812");
      px(ctx, 420, 66, 30, 4, "#0e0812");
      px(ctx, 410, 58, 14, 3, "#0e0812");

      // Ancient mossy stone crypt walkway (groundY = 232)
      px(ctx, 0, 227, 480, 5, "#23172b");
      px(ctx, 0, 232, 480, 38, "#120b18");
      px(ctx, 0, 232, 480, 5, "#2a1b33");
      for (let sx = 6; sx < 476; sx += 34) {
        px(ctx, sx, 233, 28, 4, "#352340");
        px(ctx, sx + 12, 242, 24, 3, "#1d1224");
      }
    }

    renderForeground(ctx) {
      const rgb = this.config.fogRgb;
      const cols = this.config.emberCols;

      for (const f of this.fogBands) {
        if (f.front) {
          ctx.fillStyle = `rgba(${rgb}, ${f.alpha.toFixed(3)})`;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.round(f.w), f.h);
        }
      }

      for (const e of this.embers) {
        px(ctx, e.x, e.y, e.size, e.size, e.size > 1 ? cols[1] : cols[0]);
      }

      px(ctx, 0, 0, 6, 270, "#050308");
      px(ctx, 474, 0, 6, 270, "#050308");
    }
  }

  window.ULF.ARENA_CATALOG = ARENA_CATALOG;
  window.ULF.ARENA_ORDER = ARENA_ORDER;
  window.ULF.Arena = Arena;
})();
