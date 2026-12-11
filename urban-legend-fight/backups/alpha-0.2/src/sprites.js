/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   2D PIXEL-ART SPRITE, PORTRAIT & BITMAP FONT RENDERER
   Preserves Alpha 0.1 El Silbón & Teke Teke silhouettes + adds Heavy,
   Charged Heavy, Enhanced Special & Ultimate Attack animations!
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  function px(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Crisp 5x7 Pixel Bitmap Font Glyphs
  const FONT_5X7 = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    Ó: ["00110", "01110", "10001", "10001", "10001", "10001", "01110"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
    X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
    "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
    ".": ["00000", "00000", "00000", "00000", "00000", "00110", "00110"],
    "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
    "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
    "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
    "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
    "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  };

  function drawPixelText(ctx, text, x, y, opts = {}) {
    const str = String(text).toUpperCase();
    const scale = opts.scale || 1;
    const color = opts.color || "#e8e2d9";
    const shadow = opts.shadow !== undefined ? opts.shadow : "#000000";
    const align = opts.align || "left";
    const spacing = 1;
    const charW = (5 + spacing) * scale;
    const totalW = Math.max(0, str.length * charW - spacing * scale);

    let startX = Math.round(x);
    if (align === "center") startX = Math.round(x - totalW / 2);
    else if (align === "right") startX = Math.round(x - totalW);
    const startY = Math.round(y);

    if (shadow) {
      ctx.fillStyle = shadow;
      for (let i = 0; i < str.length; i++) {
        const glyph = FONT_5X7[str[i]] || FONT_5X7[" "];
        const gx = startX + i * charW;
        for (let r = 0; r < 7; r++) {
          const row = glyph[r];
          for (let c = 0; c < 5; c++) {
            if (row[c] === "1") {
              ctx.fillRect(gx + c * scale + scale, startY + r * scale + scale, scale, scale);
            }
          }
        }
      }
    }

    ctx.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT_5X7[str[i]] || FONT_5X7[" "];
      const gx = startX + i * charW;
      for (let r = 0; r < 7; r++) {
        const row = glyph[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === "1") {
            ctx.fillRect(gx + c * scale, startY + r * scale, scale, scale);
          }
        }
      }
    }
  }

  /* =========================================================================
     CHARACTER 01: EL SILBÓN — PROCEDURAL PIXEL-ART SPRITE PAINTER
     Preserves iconic tall Llanero spectre + adds Heavy Sack Crush,
     Charged Aura, Enhanced Whistle of Doom & THE FINAL WHISTLE Ultimate!
     ========================================================================= */
  function drawElSilbon(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const walkCycle = Math.sin(time * 9);
    const breathe = Math.round(Math.sin(time * 3.2));
    const isWalk = state === "WALK";
    const isJump = state === "JUMP";
    const isAttack =
      state === "ATTACK_STARTUP" || state === "ATTACK_ACTIVE" || state === "ATTACK_RECOVERY";
    const isHeavyWindup = state === "HEAVY_CHARGE" || state === "HEAVY_STARTUP";
    const isHeavyActive = state === "HEAVY_ACTIVE";
    const isHeavyRec = state === "HEAVY_RECOVERY";
    const isSpecial =
      state === "SPECIAL_STARTUP" || state === "SPECIAL_ACTIVE" || state === "SPECIAL_RECOVERY";
    const isUlt =
      state === "ULT_STARTUP" || state === "ULT_ACTIVE" || state === "ULT_RECOVERY";
    const isHit = state === "HITSTUN";
    const isKO = state === "KO";

    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          hatDark: "#ffffff",
          hatMid: "#f0e6ea",
          hatBand: "#ff99aa",
          coatDark: "#ffffff",
          coatMid: "#e8dde4",
          coatEdge: "#ffd0d8",
          skin: "#ffffff",
          skinShadow: "#e5dfe2",
          eye: "#ff1f3d",
          sackDark: "#ffffff",
          sackMid: "#ede3e6",
          sackLight: "#ffffff",
          bone: "#ffffff",
        }
      : {
          hatDark: "#0d0a12",
          hatMid: "#1d1626",
          hatBand: "#7a1524",
          coatDark: "#100c16",
          coatMid: "#1e1729",
          coatEdge: "#352845",
          skin: "#a5ada2",
          skinShadow: "#687066",
          eye: "#ff2442",
          sackDark: "#2b1c13",
          sackMid: "#473020",
          sackLight: "#61432d",
          bone: "#dfd9c8",
        };

    if (isKO) {
      px(ctx, -26, -12, 24, 11, P.sackMid);
      px(ctx, -24, -10, 18, 7, P.sackDark);
      px(ctx, -32, -4, 9, 2, P.bone);
      px(ctx, -33, -5, 2, 4, P.bone);
      px(ctx, -21, -3, 7, 2, P.bone);
      px(ctx, -8, -10, 32, 9, P.coatDark);
      px(ctx, -4, -12, 22, 7, P.coatMid);
      px(ctx, 20, -6, 10, 4, P.skinShadow);
      px(ctx, 14, -14, 18, 3, P.hatDark);
      px(ctx, 18, -18, 10, 4, P.hatMid);
      px(ctx, 18, -15, 10, 1, P.hatBand);
      ctx.restore();
      return;
    }

    // Supernatural Charging / Ultimate Aura behind El Silbón
    if (!flashWhite && (state === "HEAVY_CHARGE" || isUlt)) {
      const pulse = Math.round(Math.sin(time * 26) * 3);
      ctx.fillStyle = isUlt
        ? "rgba(255, 36, 66, 0.26)"
        : `rgba(255, 180, 50, ${(0.12 + chargeRatio * 0.22).toFixed(2)})`;
      ctx.fillRect(-20 - pulse, -76 - pulse, 40 + pulse * 2, 76 + pulse);
    }

    const levitateY = isUlt ? -6 + Math.round(Math.sin(time * 16) * 2) : 0;
    const leanX = isHeavyActive
      ? 9
      : isHeavyWindup
        ? -5
        : isAttack
          ? 5
          : isHit
            ? -6
            : isWalk
              ? 2
              : 0;
    const bodyBob = (isWalk ? Math.abs(Math.round(walkCycle * 2)) : breathe) + levitateY;

    // Ground shadow
    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-16, -2, 32, 3);
    }

    // ---- 1. LONG SKELETAL LEGS ----
    const strideA = isWalk ? Math.round(walkCycle * 8) : isJump ? -4 : isHeavyActive ? 7 : 0;
    const strideB = isWalk ? Math.round(-walkCycle * 8) : isJump ? 5 : isHeavyActive ? -6 : 0;
    const kneeLift = isJump ? -5 : levitateY;

    px(ctx, -5 + Math.floor(strideB * 0.5), -28 + kneeLift, 4, 15, P.coatDark);
    px(ctx, -5 + strideB, -14 + kneeLift, 3, 12, "#0b0910");
    px(ctx, -5 + strideB, -3 + kneeLift, 7, 3, "#1a141f");

    px(ctx, 2 + Math.floor(strideA * 0.5), -28 + kneeLift, 4, 15, P.coatMid);
    px(ctx, 2 + strideA, -14 + kneeLift, 3, 12, P.coatDark);
    px(ctx, 2 + strideA, -3 + kneeLift, 8, 3, "#241b2b");

    // ---- 2. MASSIVE BURLAP SACK OF BONES (Dynamic during Heavy Sack Crush!) ----
    const torsoY = -61 + bodyBob;
    if (!isHeavyWindup && !isHeavyActive && !isHeavyRec) {
      const sackY = -60 + bodyBob;
      const sackX = -20 + Math.floor(leanX * 0.5);
      px(ctx, sackX + 2, sackY - 5, 3, 6, P.bone);
      px(ctx, sackX + 1, sackY - 6, 5, 2, P.bone);
      px(ctx, sackX + 8, sackY - 4, 2, 5, P.bone);
      px(ctx, sackX, sackY, 15, 26, P.sackDark);
      px(ctx, sackX + 2, sackY + 2, 12, 21, P.sackMid);
      px(ctx, sackX + 3, sackY + 4, 6, 12, P.sackLight);
      px(ctx, sackX + 4, sackY + 8, 5, 5, P.sackLight);
      px(ctx, sackX + 2, sackY + 17, 9, 2, P.sackDark);
      px(ctx, sackX + 12, sackY + 2, 10, 3, P.sackLight);
    }

    // ---- 3. TALL GAUNT TORSO & TATTERED PONCHO ----
    if (isUlt) {
      // Spread poncho wide like dark supernatural raven wings during THE FINAL WHISTLE!
      const wingSpread = Math.round(Math.sin(time * 22) * 3);
      px(ctx, -24 - wingSpread, torsoY + 2, 18, 26, P.coatDark);
      px(ctx, -20 - wingSpread, torsoY + 6, 14, 18, "#4a1220");
      px(ctx, 8 + wingSpread, torsoY + 2, 16, 24, P.coatDark);
    }

    px(ctx, -8 + leanX, torsoY, 16, 35, P.coatDark);
    px(ctx, -6 + leanX, torsoY + 2, 13, 30, P.coatMid);
    px(ctx, -2 + leanX, torsoY + 5, 2, 24, P.coatEdge);
    px(ctx, 3 + leanX, torsoY + 4, 2, 25, "#4a1220");

    const flutter = Math.round(Math.sin(time * (isUlt ? 18 : 7)) * 2);
    px(ctx, -9 + leanX + flutter, torsoY + 33, 3, 5, P.coatDark);
    px(ctx, -4 + leanX, torsoY + 34, 4, 6, P.coatMid);
    px(ctx, 2 + leanX - flutter, torsoY + 33, 4, 5, P.coatDark);
    px(ctx, 7 + leanX, torsoY + 32, 3, 4, P.coatEdge);

    // ---- 4. GAUNT SKULL-LIKE HEAD & SOMBRERO LLANERO ----
    const headX = -3 + leanX + (isSpecial || isUlt ? 2 : 0);
    const headY = -72 + bodyBob + (isSpecial || isUlt ? -3 : 0);

    px(ctx, headX + 2, headY + 9, 4, 4, P.skinShadow);
    px(ctx, headX, headY + 2, 9, 9, P.skinShadow);
    px(ctx, headX + 2, headY + 3, 7, 7, P.skin);
    px(ctx, headX + 3, headY + 7, 3, 2, "#2b2e2c");

    if (isSpecial || isUlt) {
      px(ctx, headX + 7, headY + 6, 3, 4, "#09060d");
      px(ctx, headX + 9, headY + 6, 3, 3, isUlt ? "#ffd166" : "#ff334b");
    } else {
      px(ctx, headX + 5, headY + 8, 4, 1, "#232624");
    }

    px(ctx, headX + 1, headY + 2, 8, 3, "#08060c");
    px(ctx, headX + 6, headY + 3, isSpecial || isUlt ? 3 : 2, 2, isUlt ? "#ffd166" : P.eye);

    px(ctx, headX - 8, headY, 24, 3, P.hatDark);
    px(ctx, headX - 6, headY - 1, 20, 2, P.hatMid);
    px(ctx, headX - 2, headY - 6, 12, 5, P.hatMid);
    px(ctx, headX - 1, headY - 7, 10, 2, P.hatDark);
    px(ctx, headX - 2, headY - 2, 12, 2, P.hatBand);

    // ---- 5. ARMS, HEAVY SACK CRUSH & ATTACK ARCS ----
    if (isHeavyWindup) {
      // Both skeletal arms hoisting the cursed Sack of Bones high above his head!
      const shake = chargeRatio > 0.75 ? Math.round(Math.sin(time * 40)) : 0;
      px(ctx, -4 + leanX, torsoY - 12, 4, 16, P.skin);
      px(ctx, 4 + leanX, torsoY - 12, 4, 16, P.skin);
      // Raised massive bone sack overhead
      const sy = torsoY - 34 + shake;
      px(ctx, -18 + leanX, sy, 24, 22, P.sackDark);
      px(ctx, -16 + leanX, sy + 2, 20, 18, P.sackMid);
      px(ctx, -13 + leanX, sy + 4, 10, 11, P.sackLight);
      px(ctx, 5 + leanX, sy + 6, 7, 3, P.bone);
      px(ctx, 7 + leanX, sy + 12, 6, 3, P.bone);
      if (!flashWhite && chargeRatio > 0.25) {
        px(ctx, -19 + leanX, sy - 2, 26, 2, chargeRatio >= 0.95 ? "#ffd166" : "#ff3853");
      }
    } else if (isHeavyActive) {
      // Devastating downward Sack-of-Bones Slam crashing onto the street!
      px(ctx, 6 + leanX, torsoY + 6, 18, 4, P.coatMid);
      px(ctx, 22 + leanX, torsoY + 10, 12, 5, P.skin);
      // Sack slamming down at ground level ahead of him!
      px(ctx, 26 + leanX, -24, 26, 22, P.sackDark);
      px(ctx, 28 + leanX, -22, 22, 18, P.sackMid);
      px(ctx, 32 + leanX, -18, 12, 10, P.sackLight);
      // Jagged pale bones & crimson shockwave spikes erupting on impact!
      px(ctx, 48 + leanX, -26, 9, 3, P.bone);
      px(ctx, 50 + leanX, -14, 10, 3, P.bone);
      if (!flashWhite) {
        const arcCol = isChargedStrike ? "#ffd166" : "#ff2a44";
        px(ctx, 20 + leanX, -52, 18, 6, arcCol);
        px(ctx, 36 + leanX, -46, 16, 24, arcCol);
        px(ctx, 44 + leanX, -38, 10, 34, "#ffffff");
        // Ground shockwave teeth
        px(ctx, 24 + leanX, -4, 38, 4, arcCol);
        px(ctx, 54 + leanX, -16, 5, 16, arcCol);
        if (isChargedStrike) {
          px(ctx, 61 + leanX, -24, 6, 24, "#ffd166");
        }
      }
    } else if (isHeavyRec) {
      // Dragging heavy sack back from the crater
      px(ctx, 6 + leanX, torsoY + 12, 14, 4, P.skinShadow);
      px(ctx, 18 + leanX, -20, 20, 18, P.sackMid);
      px(ctx, 20 + leanX, -17, 14, 12, P.sackDark);
    } else if (state === "ATTACK_STARTUP") {
      px(ctx, -12 + leanX, torsoY + 4, 8, 4, P.coatEdge);
      px(ctx, -16 + leanX, torsoY + 7, 6, 10, P.skin);
      px(ctx, -17 + leanX, torsoY + 17, 4, 5, P.bone);
    } else if (state === "ATTACK_ACTIVE") {
      px(ctx, 4 + leanX, torsoY + 5, 16, 4, P.coatMid);
      px(ctx, 19 + leanX, torsoY + 6, 16, 3, P.skin);
      px(ctx, 34 + leanX, torsoY + 3, 10, 2, P.bone);
      px(ctx, 35 + leanX, torsoY + 7, 12, 2, P.bone);
      px(ctx, 33 + leanX, torsoY + 11, 10, 2, P.bone);

      if (!flashWhite) {
        px(ctx, 36 + leanX, torsoY - 2, 10, 4, "#ff2a44");
        px(ctx, 42 + leanX, torsoY + 2, 10, 16, "#ff2a44");
        px(ctx, 45 + leanX, torsoY + 5, 7, 22, "#ffb3c0");
        px(ctx, 38 + leanX, torsoY + 18, 11, 18, "#c91833");
        px(ctx, 28 + leanX, torsoY + 32, 14, 10, "#7a1126");
      }
    } else if (state === "ATTACK_RECOVERY") {
      px(ctx, 4 + leanX, torsoY + 8, 13, 4, P.coatMid);
      px(ctx, 16 + leanX, torsoY + 11, 10, 3, P.skinShadow);
      px(ctx, 25 + leanX, torsoY + 12, 5, 4, P.bone);
    } else if (isSpecial || isUlt) {
      px(ctx, 3 + leanX, torsoY + 3, 9, 3, P.coatMid);
      px(ctx, 8 + leanX, headY + 1, 4, 8, P.skin);
      px(ctx, 12 + leanX, torsoY + 8, 12, 3, P.skin);
      px(ctx, 22 + leanX, torsoY + 5, 6, 7, isUlt ? "#ffd166" : "#ff334b");
      if (!flashWhite && state === "SPECIAL_ACTIVE") {
        px(ctx, 16 + leanX, headY + 2, 4, 14, "#ff3853");
      }
    } else {
      const armSwing = isWalk ? Math.round(-walkCycle * 5) : 0;
      px(ctx, 3 + leanX, torsoY + 5, 4, 14, P.coatEdge);
      px(ctx, 4 + leanX + armSwing, torsoY + 18, 3, 12, P.skin);
      px(ctx, 3 + leanX + armSwing, torsoY + 30, 2, 5, P.bone);
      px(ctx, 6 + leanX + armSwing, torsoY + 30, 2, 6, P.bone);
    }

    ctx.restore();
  }

  /* =========================================================================
     CHARACTER 02: TEKE TEKE — PROCEDURAL PIXEL-ART SPRITE PAINTER
     Preserves iconic upper-body phantom + adds Crimson Scythe Heavy Cleave,
     Charge Aura, Enhanced Supernatural Dash & NIGHTMARE RUSH Ultimate!
     ========================================================================= */
  function drawTekeTeke(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const crawlPhase = time * 17;
    const crawlA = Math.round(Math.sin(crawlPhase) * 8);
    const crawlB = Math.round(Math.sin(crawlPhase + Math.PI) * 8);
    const twitch = Math.round(Math.sin(time * 11));

    const isWalk = state === "WALK";
    const isJump = state === "JUMP";
    const isHeavyWindup = state === "HEAVY_CHARGE" || state === "HEAVY_STARTUP";
    const isHeavyActive = state === "HEAVY_ACTIVE";
    const isHeavyRec = state === "HEAVY_RECOVERY";
    const isDash = state === "SPECIAL_ACTIVE" || state === "ULT_ACTIVE";
    const isDashStart = state === "SPECIAL_STARTUP" || state === "ULT_STARTUP";
    const isHit = state === "HITSTUN";
    const isKO = state === "KO";

    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          hairDark: "#ffffff",
          hairMid: "#ebe4ec",
          skin: "#ffffff",
          skinShade: "#e3dce6",
          uniformDark: "#ffffff",
          uniformMid: "#eae2ee",
          crimson: "#ffffff",
          crimsonBright: "#ffffff",
          mist: "#ffffff",
          eye: "#ff1f3d",
        }
      : {
          hairDark: "#080811",
          hairMid: "#191b2e",
          skin: "#cfd7de",
          skinShade: "#8e9ba8",
          uniformDark: "#111624",
          uniformMid: "#1d263d",
          crimson: "#871223",
          crimsonBright: "#e01e37",
          mist: "#590b19",
          eye: "#ff2442",
        };

    if (isKO) {
      px(ctx, -22, -6, 36, 5, P.uniformDark);
      px(ctx, -10, -8, 22, 6, P.hairDark);
      px(ctx, 10, -5, 14, 4, P.skinShade);
      px(ctx, -26, -4, 10, 3, P.crimson);
      ctx.restore();
      return;
    }

    if (!flashWhite && (state === "HEAVY_CHARGE" || state === "ULT_STARTUP" || state === "ULT_ACTIVE")) {
      const pulse = Math.round(Math.sin(time * 30) * 3);
      ctx.fillStyle =
        state === "ULT_ACTIVE" || state === "ULT_STARTUP"
          ? "rgba(255, 36, 66, 0.3)"
          : `rgba(255, 175, 45, ${(0.14 + chargeRatio * 0.24).toFixed(2)})`;
      ctx.fillRect(-26 - pulse, -44 - pulse, 58 + pulse * 2, 44 + pulse);
    }

    const bobY = isDash
      ? -5
      : isHeavyWindup
        ? 5
        : isJump
          ? -3
          : isWalk
            ? Math.abs(Math.round(Math.sin(crawlPhase) * 2))
            : Math.max(0, twitch);

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-20, -2, 40, 3);
    }

    const torsoX = isDash ? -10 : isHeavyActive ? -2 : isDashStart ? -6 : isHit ? -6 : -8;
    const torsoY = -22 - bobY;

    // 1. Severed waist spectral ectoplasm & crimson mist
    const mistDrift = Math.round(Math.sin(time * 14) * 3);
    px(ctx, torsoX - 14 + mistDrift, torsoY + 5, 11, 8, P.mist);
    px(ctx, torsoX - 19 - mistDrift, torsoY + 7, 8, 5, P.crimson);
    px(ctx, torsoX - 23, torsoY + 9 + (twitch % 2), 4, 3, P.crimsonBright);
    px(ctx, torsoX - 11, torsoY + 3, 6, 11, P.crimson);
    if (isDash && !flashWhite) {
      // Extended high-speed phantom ribbon streak during Dash / Nightmare Rush!
      px(ctx, torsoX - 36, torsoY + 6, 18, 4, state === "ULT_ACTIVE" ? "#ffd166" : "#ff2442");
      px(ctx, torsoX - 46, torsoY + 8, 12, 2, "#9e1429");
    }

    // 2. Back crawling/anchor arm
    const backArmX = isWalk ? crawlB : isDash ? -12 : -2;
    px(ctx, torsoX + 8, torsoY + 10, 10, 5, P.uniformDark);
    px(ctx, torsoX + 14 + Math.floor(backArmX * 0.5), torsoY + 14, 8, 4, P.skinShade);
    px(ctx, torsoX + 18 + backArmX, -5, 8, 4, P.skinShade);
    px(ctx, torsoX + 25 + backArmX, -4, 4, 3, P.crimsonBright);

    // 3. Horizontal upper-body torso
    px(ctx, torsoX - 6, torsoY, 24, 14, P.uniformDark);
    px(ctx, torsoX - 3, torsoY + 2, 20, 10, P.uniformMid);
    px(ctx, torsoX - 8, torsoY + 2, 4, 4, P.uniformDark);
    px(ctx, torsoX - 9, torsoY + 8, 5, 4, P.uniformDark);
    px(ctx, torsoX + 10, torsoY + 1, 9, 4, P.crimson);
    px(ctx, torsoX + 12, torsoY + 2, 7, 1, "#e8e2d9");
    const scarfWave = Math.round(Math.sin(time * 15) * 2);
    px(ctx, torsoX - 4, torsoY - 3 + scarfWave, 14, 3, P.crimsonBright);
    px(ctx, torsoX - 12, torsoY - 5 - scarfWave, 9, 3, P.crimson);

    // 4. Head, wild black hair & glowing eyes
    const headX = torsoX + 15 + (isDash ? 6 : isHeavyActive ? 4 : 0);
    const headY = torsoY - 11 + (isDash ? 3 : 0);

    px(ctx, headX, headY + 3, 12, 12, P.skinShade);
    px(ctx, headX + 2, headY + 4, 10, 10, P.skin);
    px(ctx, headX + 6, headY + 7, 5, 4, "#09070f");
    px(ctx, headX + 8, headY + 8, 3, 2, state === "ULT_ACTIVE" ? "#ffd166" : P.eye);
    px(ctx, headX + 8, headY + 12, 3, 2, "#3b0a14");

    const hairWave = Math.round(Math.sin(time * 13) * 2);
    px(ctx, headX - 3, headY, 15, 5, P.hairDark);
    px(ctx, headX - 1, headY + 1, 11, 3, P.hairMid);
    px(ctx, headX + 10, headY + 3, 3, 6, P.hairDark);
    px(ctx, headX + 4, headY + 3, 3, 5, P.hairDark);
    px(ctx, headX - 16, headY + 1 + hairWave, 16, 6, P.hairDark);
    px(ctx, headX - 25, headY + 2 - hairWave, 12, 5, P.hairMid);
    px(ctx, headX - 31, headY + 4 + hairWave, 8, 3, P.hairDark);

    // 5. Front Arm: Light Rend, Heavy Crimson Scythe Cleave, or Dash/Ultimate Spear!
    if (isHeavyWindup) {
      // Rears arm high forming an eerie glowing spectral Crimson Scythe blade overhead!
      px(ctx, torsoX + 14, torsoY - 8, 5, 14, P.skin);
      const bladeCol = !flashWhite && chargeRatio >= 0.95 ? "#ffd166" : P.crimsonBright;
      px(ctx, torsoX + 12, torsoY - 22, 6, 15, bladeCol);
      px(ctx, torsoX + 16, torsoY - 25, 18, 5, bladeCol);
      px(ctx, torsoX + 30, torsoY - 21, 7, 4, "#ffffff");
    } else if (isHeavyActive) {
      // Massive downward Crimson Scythe Cleave!
      px(ctx, torsoX + 16, torsoY + 4, 18, 5, P.skin);
      px(ctx, torsoX + 32, torsoY + 3, 12, 4, "#ffffff");
      if (!flashWhite) {
        const mainArc = isChargedStrike ? "#ffd166" : "#ff2442";
        px(ctx, torsoX + 20, torsoY - 26, 22, 6, mainArc);
        px(ctx, torsoX + 36, torsoY - 22, 16, 28, mainArc);
        px(ctx, torsoX + 44, torsoY - 16, 9, 32, "#ffffff");
        px(ctx, torsoX + 28, torsoY + 10, 24, 10, "#b8172e");
      }
    } else if (isHeavyRec) {
      px(ctx, torsoX + 14, torsoY + 10, 14, 4, P.skinShade);
      px(ctx, torsoX + 27, -5, 8, 4, P.crimson);
    } else if (state === "ATTACK_STARTUP") {
      px(ctx, torsoX + 6, torsoY + 4, 7, 6, P.skin);
      px(ctx, torsoX + 4, torsoY - 2, 5, 6, P.crimsonBright);
    } else if (state === "ATTACK_ACTIVE") {
      px(ctx, torsoX + 14, torsoY + 6, 15, 4, P.skin);
      px(ctx, torsoX + 28, torsoY + 3, 9, 3, "#ffffff");
      px(ctx, torsoX + 29, torsoY + 8, 9, 3, P.crimsonBright);

      if (!flashWhite) {
        px(ctx, torsoX + 28, torsoY - 12, 16, 4, "#ff2a44");
        px(ctx, torsoX + 34, torsoY - 8, 14, 14, "#ffd6dc");
        px(ctx, torsoX + 32, torsoY + 6, 15, 8, "#ff2a44");
        px(ctx, torsoX + 24, torsoY - 16, 12, 4, "#c91833");
      }
    } else if (isDash) {
      px(ctx, torsoX + 18, torsoY + 7, 19, 4, P.skin);
      px(ctx, torsoX + 36, torsoY + 4, 12, 3, "#ffffff");
      px(ctx, torsoX + 35, torsoY + 10, 13, 3, state === "ULT_ACTIVE" ? "#ffd166" : P.crimsonBright);
    } else {
      const frontArmX = isWalk ? crawlA : 4;
      const liftY = isWalk && crawlA > 0 ? -3 : 0;
      px(ctx, torsoX + 10, torsoY + 9, 9, 5, P.uniformMid);
      px(ctx, torsoX + 16 + Math.floor(frontArmX * 0.5), torsoY + 12 + liftY, 9, 4, P.skin);
      px(ctx, torsoX + 21 + frontArmX, -5 + liftY, 9, 4, P.skin);
      px(ctx, torsoX + 29 + frontArmX, -4 + liftY, 4, 3, P.crimsonBright);
    }

    ctx.restore();
  }

  /* =========================================================================
     HIGH-DETAIL PIXEL PORTRAITS (32x32 native pixel grid)
     ========================================================================= */
  function drawCharacterPortrait(canvasOrCtx, charId, destX, destY, destW, destH, time = 0) {
    let ctx = canvasOrCtx;
    let x = destX || 0;
    let y = destY || 0;
    let w = destW;
    let h = destH;

    if (canvasOrCtx && typeof canvasOrCtx.getContext === "function") {
      ctx = canvasOrCtx.getContext("2d");
      w = canvasOrCtx.width;
      h = canvasOrCtx.height;
      x = 0;
      y = 0;
      ctx.clearRect(0, 0, w, h);
    }

    ctx.imageSmoothingEnabled = false;

    const s = w / 32;
    const p = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(
        Math.round(x + gx * s),
        Math.round(y + gy * s),
        Math.ceil(gw * s),
        Math.ceil(gh * s)
      );
    };

    if (charId === "el_silbon") {
      p(0, 0, 32, 32, "#0c0711");
      p(0, 20, 32, 12, "#190b16");
      p(21, 3, 7, 7, "#4d101d");
      p(22, 4, 5, 5, "#87192d");

      p(2, 15, 9, 17, "#362316");
      p(3, 17, 7, 13, "#4f3522");
      p(3, 10, 3, 6, "#dfd9c8");
      p(2, 9, 5, 2, "#dfd9c8");

      p(5, 23, 23, 9, "#110d18");
      p(8, 24, 17, 8, "#1f182b");
      p(14, 24, 4, 8, "#5e1322");

      p(13, 19, 6, 5, "#6b7369");
      p(10, 10, 12, 11, "#7b8579");
      p(11, 11, 10, 9, "#a8b3a6");
      p(11, 15, 3, 3, "#4a5249");
      p(18, 15, 3, 3, "#4a5249");
      p(15, 17, 3, 3, "#0d0912");

      p(9, 9, 14, 4, "#07050b");
      const eyeGlow = Math.sin(time * 5) > -0.7 ? "#ff2442" : "#ff8093";
      p(12, 11, 2, 2, eyeGlow);
      p(18, 11, 2, 2, eyeGlow);

      p(3, 7, 26, 3, "#0d0a13");
      p(5, 6, 22, 2, "#1d1626");
      p(10, 2, 12, 4, "#1d1626");
      p(10, 5, 12, 2, "#871626");
    } else {
      p(0, 0, 32, 32, "#080912");
      p(0, 21, 32, 11, "#140c18");
      p(2, 4, 28, 2, "#191c2e");

      p(4, 3, 24, 27, "#080811");
      p(6, 4, 20, 22, "#151729");

      p(9, 8, 14, 13, "#9aa6b2");
      p(10, 9, 12, 11, "#d2dae0");

      p(9, 7, 14, 4, "#080811");
      p(12, 10, 2, 4, "#080811");
      p(18, 10, 3, 5, "#080811");

      p(10, 13, 4, 3, "#090710");
      p(18, 13, 4, 3, "#090710");
      const eyePulse = Math.sin(time * 7) > -0.6 ? "#ff2442" : "#ff8fa0";
      p(11, 14, 2, 2, eyePulse);
      p(19, 14, 2, 2, eyePulse);

      p(14, 18, 4, 2, "#4a0c19");

      p(6, 22, 20, 10, "#121829");
      p(9, 22, 14, 5, "#911325");
      p(13, 25, 6, 6, "#d91e36");

      p(22, 24, 2, 7, "#cfd7de");
      p(25, 23, 2, 8, "#cfd7de");
      p(28, 25, 2, 6, "#cfd7de");
      p(22, 23, 2, 2, "#ff2442");
      p(25, 22, 2, 2, "#ff2442");
    }
  }

  function drawFighterSprite(
    ctx,
    charId,
    state,
    time,
    facing,
    flashWhite,
    alphaOverride,
    extra
  ) {
    if (charId === "el_silbon") {
      drawElSilbon(ctx, state, time, facing, flashWhite, alphaOverride, extra);
    } else {
      drawTekeTeke(ctx, state, time, facing, flashWhite, alphaOverride, extra);
    }
  }

  window.ULF.Sprites = {
    px,
    drawPixelText,
    drawFighterSprite,
    drawCharacterPortrait,
  };
})();
