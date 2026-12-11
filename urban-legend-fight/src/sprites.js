/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   HIGH-DETAIL 8-BIT PIXEL ART SPRITES, 6 PORTRAITS & PT-BR BITMAP FONT
   Full animation states: IDLE, WALK, RUN, JUMP, FALL, LAND, ATTACK,
   HEAVY_CHARGE/HEAVY, SPECIAL, ULTIMATE, HITSTUN, KNOCKBACK, VICTORY, KO
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  function px(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Crisp 5x7 Pixel Bitmap Font with full Brazilian Portuguese accent support!
  const FONT_5X7 = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    Á: ["00110", "01110", "10001", "11111", "10001", "10001", "10001"],
    À: ["01100", "01110", "10001", "11111", "10001", "10001", "10001"],
    Â: ["00100", "01010", "01110", "10001", "11111", "10001", "10001"],
    Ã: ["01101", "00000", "01110", "10001", "11111", "10001", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    Ç: ["01111", "10000", "10000", "10000", "01111", "00100", "01100"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    É: ["00110", "11111", "10000", "11110", "10000", "10000", "11111"],
    Ê: ["00100", "01010", "11111", "10000", "11110", "10000", "11111"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    Í: ["00110", "00000", "01110", "00100", "00100", "00100", "01110"],
    J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    Ó: ["00110", "01110", "10001", "10001", "10001", "10001", "01110"],
    Ô: ["00100", "01010", "01110", "10001", "10001", "10001", "01110"],
    Õ: ["01101", "00000", "01110", "10001", "10001", "10001", "01110"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    Ú: ["00110", "00000", "10001", "10001", "10001", "10001", "01110"],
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
    ",": ["00000", "00000", "00000", "00000", "00110", "00010", "00100"],
    ";": ["00000", "00100", "00000", "00000", "00110", "00010", "00100"],
    "'": ["00100", "00100", "00000", "00000", "00000", "00000", "00000"],
    "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
    "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
    "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
    "|": ["00100", "00100", "00100", "00100", "00100", "00100", "00100"],
    "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
    ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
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

  function parseAnimFlags(state) {
    return {
      isWalk: state === "WALK",
      isRun: state === "RUN",
      isJump: state === "JUMP",
      isFall: state === "FALL",
      isLand: state === "LAND",
      isAttack:
        state === "ATTACK_STARTUP" || state === "ATTACK_ACTIVE" || state === "ATTACK_RECOVERY",
      isHeavyWindup: state === "HEAVY_CHARGE" || state === "HEAVY_STARTUP",
      isHeavyActive: state === "HEAVY_ACTIVE",
      isHeavyRec: state === "HEAVY_RECOVERY",
      isSpecial:
        state === "SPECIAL_STARTUP" || state === "SPECIAL_ACTIVE" || state === "SPECIAL_RECOVERY",
      isUlt:
        state === "ULT_STARTUP" || state === "ULT_ACTIVE" || state === "ULT_RECOVERY",
      isHit: state === "HITSTUN" || state === "KNOCKBACK",
      isKnockback: state === "KNOCKBACK",
      isVictory: state === "VICTORY",
      isKO: state === "KO",
    };
  }

  /* =========================================================================
     01. EL SILBÓN — Venezuela / Colômbia (~74px tall skeletal Llanero)
     ========================================================================= */
  function drawElSilbon(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const freq = F.isRun ? 15 : 9;
    const walkCycle = Math.sin(time * freq);
    const breathe = Math.round(Math.sin(time * 3.2));
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          hatDark: "#ffffff", hatMid: "#f0e6ea", hatBand: "#ff99aa",
          coatDark: "#ffffff", coatMid: "#e8dde4", coatEdge: "#ffd0d8",
          skin: "#ffffff", skinShadow: "#e5dfe2", eye: "#ff1f3d",
          sackDark: "#ffffff", sackMid: "#ede3e6", sackLight: "#ffffff", bone: "#ffffff",
        }
      : {
          hatDark: "#0d0a12", hatMid: "#1e1729", hatBand: "#8a1628",
          coatDark: "#100c16", coatMid: "#20182d", coatEdge: "#382b4a",
          skin: "#abb3a8", skinShadow: "#687066", eye: "#ff2442",
          sackDark: "#2b1c13", sackMid: "#4a3221", sackLight: "#694931", bone: "#e6e0ce",
        };

    if (F.isKO) {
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

    if (!flashWhite && (state === "HEAVY_CHARGE" || F.isUlt)) {
      const pulse = Math.round(Math.sin(time * 26) * 3);
      ctx.fillStyle = F.isUlt
        ? "rgba(255, 36, 66, 0.26)"
        : `rgba(255, 180, 50, ${(0.12 + chargeRatio * 0.22).toFixed(2)})`;
      ctx.fillRect(-20 - pulse, -78 - pulse, 40 + pulse * 2, 78 + pulse);
    }

    const levitateY = F.isUlt ? -6 + Math.round(Math.sin(time * 16) * 2) : 0;
    const crouchY = F.isLand ? 4 : F.isRun ? 2 : 0;
    const leanX = F.isHeavyActive
      ? 9
      : F.isHeavyWindup
        ? -5
        : F.isRun
          ? 7
          : F.isAttack
            ? 5
            : F.isKnockback
              ? -9
              : F.isHit
                ? -6
                : F.isWalk
                  ? 2
                  : 0;
    const bodyBob =
      (F.isWalk || F.isRun ? Math.abs(Math.round(walkCycle * (F.isRun ? 3 : 2))) : breathe) +
      levitateY +
      crouchY;

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-16, -2, 32, 3);
    }

    // Long skeletal legs
    const strideAmp = F.isRun ? 12 : 8;
    const strideA = F.isWalk || F.isRun ? Math.round(walkCycle * strideAmp) : F.isJump ? -5 : F.isFall ? 4 : F.isHeavyActive ? 7 : 0;
    const strideB = F.isWalk || F.isRun ? Math.round(-walkCycle * strideAmp) : F.isJump ? 6 : F.isFall ? -3 : F.isHeavyActive ? -6 : 0;
    const kneeLift = F.isJump ? -6 : F.isFall ? -3 : levitateY;

    px(ctx, -5 + Math.floor(strideB * 0.5), -28 + kneeLift + crouchY, 4, 15 - crouchY, P.coatDark);
    px(ctx, -5 + strideB, -14 + kneeLift, 3, 12, "#0b0910");
    px(ctx, -5 + strideB, -3 + kneeLift, 7, 3, "#1a141f");

    px(ctx, 2 + Math.floor(strideA * 0.5), -28 + kneeLift + crouchY, 4, 15 - crouchY, P.coatMid);
    px(ctx, 2 + strideA, -14 + kneeLift, 3, 12, P.coatDark);
    px(ctx, 2 + strideA, -3 + kneeLift, 8, 3, "#241b2b");

    // Sack of bones on back
    const torsoY = -61 + bodyBob;
    if (!F.isHeavyWindup && !F.isHeavyActive && !F.isHeavyRec) {
      const sackY = -60 + bodyBob;
      const sackX = -21 + Math.floor(leanX * 0.5);
      px(ctx, sackX + 2, sackY - 5, 3, 6, P.bone);
      px(ctx, sackX + 1, sackY - 6, 5, 2, P.bone);
      px(ctx, sackX + 8, sackY - 4, 2, 5, P.bone);
      px(ctx, sackX, sackY, 16, 26, P.sackDark);
      px(ctx, sackX + 2, sackY + 2, 13, 21, P.sackMid);
      px(ctx, sackX + 3, sackY + 4, 6, 12, P.sackLight);
      px(ctx, sackX + 4, sackY + 8, 5, 5, P.sackLight);
      px(ctx, sackX + 2, sackY + 17, 10, 2, P.sackDark);
      px(ctx, sackX + 12, sackY + 2, 10, 3, P.sackLight);
    }

    // Poncho & torso
    if (F.isUlt || F.isFall) {
      const wingSpread = Math.round(Math.sin(time * 20) * 3);
      px(ctx, -22 - wingSpread, torsoY + 3, 16, 24, P.coatDark);
      px(ctx, -18 - wingSpread, torsoY + 7, 12, 16, "#4a1220");
      px(ctx, 8 + wingSpread, torsoY + 3, 14, 22, P.coatDark);
    }

    px(ctx, -8 + leanX, torsoY, 16, 35, P.coatDark);
    px(ctx, -6 + leanX, torsoY + 2, 13, 30, P.coatMid);
    px(ctx, -2 + leanX, torsoY + 5, 2, 24, P.coatEdge);
    px(ctx, 3 + leanX, torsoY + 4, 2, 25, "#591324");

    const flutter = Math.round(Math.sin(time * (F.isRun || F.isUlt ? 18 : 7)) * 2);
    px(ctx, -9 + leanX + flutter, torsoY + 33, 3, 5, P.coatDark);
    px(ctx, -4 + leanX, torsoY + 34, 4, 6, P.coatMid);
    px(ctx, 2 + leanX - flutter, torsoY + 33, 4, 5, P.coatDark);
    px(ctx, 7 + leanX, torsoY + 32, 3, 4, P.coatEdge);

    // Gaunt skull-like head & wide sombrero llanero
    const headX = -3 + leanX + (F.isSpecial || F.isUlt ? 2 : 0);
    const headY = -72 + bodyBob + (F.isSpecial || F.isUlt ? -3 : 0);

    px(ctx, headX + 2, headY + 9, 4, 4, P.skinShadow);
    px(ctx, headX, headY + 2, 9, 9, P.skinShadow);
    px(ctx, headX + 2, headY + 3, 7, 7, P.skin);
    px(ctx, headX + 3, headY + 7, 3, 2, "#2b2e2c");

    if (F.isSpecial || F.isUlt) {
      px(ctx, headX + 7, headY + 6, 3, 4, "#09060d");
      px(ctx, headX + 9, headY + 6, 3, 3, F.isUlt ? "#ffd166" : "#ff334b");
    } else {
      px(ctx, headX + 5, headY + 8, 4, 1, "#232624");
    }

    px(ctx, headX + 1, headY + 2, 8, 3, "#08060c");
    px(ctx, headX + 6, headY + 3, F.isSpecial || F.isUlt ? 3 : 2, 2, F.isUlt ? "#ffd166" : P.eye);

    px(ctx, headX - 9, headY, 26, 3, P.hatDark);
    px(ctx, headX - 7, headY - 1, 22, 2, P.hatMid);
    px(ctx, headX - 2, headY - 6, 12, 5, P.hatMid);
    px(ctx, headX - 1, headY - 7, 10, 2, P.hatDark);
    px(ctx, headX - 2, headY - 2, 12, 2, P.hatBand);

    // Victory floating musical notes
    if (F.isVictory && !flashWhite) {
      const ny = -86 - Math.round((time * 18) % 16);
      px(ctx, headX + 12, ny, 3, 3, "#ffd166");
      px(ctx, headX + 14, ny - 6, 1, 7, "#ffd166");
      px(ctx, headX + 14, ny - 6, 4, 2, "#ff3853");
    }

    // Arms & combat poses
    if (F.isHeavyWindup) {
      const shake = chargeRatio > 0.75 ? Math.round(Math.sin(time * 40)) : 0;
      px(ctx, -4 + leanX, torsoY - 12, 4, 16, P.skin);
      px(ctx, 4 + leanX, torsoY - 12, 4, 16, P.skin);
      const sy = torsoY - 34 + shake;
      px(ctx, -18 + leanX, sy, 24, 22, P.sackDark);
      px(ctx, -16 + leanX, sy + 2, 20, 18, P.sackMid);
      px(ctx, -13 + leanX, sy + 4, 10, 11, P.sackLight);
      px(ctx, 5 + leanX, sy + 6, 7, 3, P.bone);
      px(ctx, 7 + leanX, sy + 12, 6, 3, P.bone);
      if (!flashWhite && chargeRatio > 0.25) {
        px(ctx, -19 + leanX, sy - 2, 26, 2, chargeRatio >= 0.95 ? "#ffd166" : "#ff3853");
      }
    } else if (F.isHeavyActive) {
      px(ctx, 6 + leanX, torsoY + 6, 18, 4, P.coatMid);
      px(ctx, 22 + leanX, torsoY + 10, 12, 5, P.skin);
      px(ctx, 26 + leanX, -24, 26, 22, P.sackDark);
      px(ctx, 28 + leanX, -22, 22, 18, P.sackMid);
      px(ctx, 32 + leanX, -18, 12, 10, P.sackLight);
      px(ctx, 48 + leanX, -26, 9, 3, P.bone);
      px(ctx, 50 + leanX, -14, 10, 3, P.bone);
      if (!flashWhite) {
        const arcCol = isChargedStrike ? "#ffd166" : "#ff2a44";
        px(ctx, 20 + leanX, -52, 18, 6, arcCol);
        px(ctx, 36 + leanX, -46, 16, 24, arcCol);
        px(ctx, 44 + leanX, -38, 10, 34, "#ffffff");
        px(ctx, 24 + leanX, -4, 38, 4, arcCol);
        px(ctx, 54 + leanX, -16, 5, 16, arcCol);
        if (isChargedStrike) px(ctx, 61 + leanX, -24, 6, 24, "#ffd166");
      }
    } else if (F.isHeavyRec) {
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
    } else if (F.isSpecial || F.isUlt || F.isVictory) {
      px(ctx, 3 + leanX, torsoY + 3, 9, 3, P.coatMid);
      px(ctx, 8 + leanX, headY + 1, 4, 8, P.skin);
      px(ctx, 12 + leanX, torsoY + 8, 12, 3, P.skin);
      if (!F.isVictory) px(ctx, 22 + leanX, torsoY + 5, 6, 7, F.isUlt ? "#ffd166" : "#ff334b");
    } else {
      const armSwing = F.isWalk || F.isRun ? Math.round(-walkCycle * (F.isRun ? 8 : 5)) : 0;
      px(ctx, 3 + leanX, torsoY + 5, 4, 14, P.coatEdge);
      px(ctx, 4 + leanX + armSwing, torsoY + 18, 3, 12, P.skin);
      px(ctx, 3 + leanX + armSwing, torsoY + 30, 2, 5, P.bone);
      px(ctx, 6 + leanX + armSwing, torsoY + 30, 2, 6, P.bone);
    }

    ctx.restore();
  }

  /* =========================================================================
     02. TEKE TEKE — Japão (Low upper-body crawling railway phantom)
     ========================================================================= */
  function drawTekeTeke(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const crawlPhase = time * (F.isRun ? 26 : 17);
    const crawlA = Math.round(Math.sin(crawlPhase) * (F.isRun ? 11 : 8));
    const crawlB = Math.round(Math.sin(crawlPhase + Math.PI) * (F.isRun ? 11 : 8));
    const twitch = Math.round(Math.sin(time * 11));
    const isDash = state === "SPECIAL_ACTIVE" || state === "ULT_ACTIVE";
    const isDashStart = state === "SPECIAL_STARTUP" || state === "ULT_STARTUP";
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          hairDark: "#ffffff", hairMid: "#ebe4ec", skin: "#ffffff", skinShade: "#e3dce6",
          uniformDark: "#ffffff", uniformMid: "#eae2ee", crimson: "#ffffff",
          crimsonBright: "#ffffff", mist: "#ffffff", eye: "#ff1f3d",
        }
      : {
          hairDark: "#080811", hairMid: "#191b2e", skin: "#cfd7de", skinShade: "#8e9ba8",
          uniformDark: "#111624", uniformMid: "#1d263d", crimson: "#871223",
          crimsonBright: "#e01e37", mist: "#590b19", eye: "#ff2442",
        };

    if (F.isKO) {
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
      : F.isHeavyWindup || F.isVictory
        ? 6
        : F.isLand
          ? -4
          : F.isJump
            ? -3
            : F.isWalk || F.isRun
              ? Math.abs(Math.round(Math.sin(crawlPhase) * 2))
              : Math.max(0, twitch);

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-20, -2, 40, 3);
    }

    const torsoX = isDash ? -10 : F.isHeavyActive ? -2 : F.isRun ? -5 : isDashStart ? -6 : F.isHit ? -7 : -8;
    const torsoY = -22 - bobY;

    const mistDrift = Math.round(Math.sin(time * 14) * 3);
    px(ctx, torsoX - 14 + mistDrift, torsoY + 5, 11, 8, P.mist);
    px(ctx, torsoX - 19 - mistDrift, torsoY + 7, 8, 5, P.crimson);
    px(ctx, torsoX - 23, torsoY + 9 + (twitch % 2), 4, 3, P.crimsonBright);
    px(ctx, torsoX - 11, torsoY + 3, 6, 11, P.crimson);
    if ((isDash || F.isRun) && !flashWhite) {
      px(ctx, torsoX - 36, torsoY + 6, 18, 4, state === "ULT_ACTIVE" ? "#ffd166" : "#ff2442");
      px(ctx, torsoX - 46, torsoY + 8, 12, 2, "#9e1429");
    }

    const backArmX = F.isWalk || F.isRun ? crawlB : isDash ? -12 : -2;
    px(ctx, torsoX + 8, torsoY + 10, 10, 5, P.uniformDark);
    px(ctx, torsoX + 14 + Math.floor(backArmX * 0.5), torsoY + 14, 8, 4, P.skinShade);
    px(ctx, torsoX + 18 + backArmX, -5, 8, 4, P.skinShade);
    px(ctx, torsoX + 25 + backArmX, -4, 4, 3, P.crimsonBright);

    px(ctx, torsoX - 6, torsoY, 24, 14, P.uniformDark);
    px(ctx, torsoX - 3, torsoY + 2, 20, 10, P.uniformMid);
    px(ctx, torsoX - 8, torsoY + 2, 4, 4, P.uniformDark);
    px(ctx, torsoX - 9, torsoY + 8, 5, 4, P.uniformDark);
    px(ctx, torsoX + 10, torsoY + 1, 9, 4, P.crimson);
    px(ctx, torsoX + 12, torsoY + 2, 7, 1, "#e8e2d9");
    const scarfWave = Math.round(Math.sin(time * 15) * 2);
    px(ctx, torsoX - 4, torsoY - 3 + scarfWave, 14, 3, P.crimsonBright);
    px(ctx, torsoX - 12, torsoY - 5 - scarfWave, 9, 3, P.crimson);

    const headX = torsoX + 15 + (isDash ? 6 : F.isHeavyActive ? 4 : 0);
    const headY = torsoY - 11 + (isDash ? 3 : F.isVictory ? -3 : 0);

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

    if (F.isHeavyWindup) {
      px(ctx, torsoX + 14, torsoY - 8, 5, 14, P.skin);
      const bladeCol = !flashWhite && chargeRatio >= 0.95 ? "#ffd166" : P.crimsonBright;
      px(ctx, torsoX + 12, torsoY - 22, 6, 15, bladeCol);
      px(ctx, torsoX + 16, torsoY - 25, 18, 5, bladeCol);
      px(ctx, torsoX + 30, torsoY - 21, 7, 4, "#ffffff");
    } else if (F.isHeavyActive) {
      px(ctx, torsoX + 16, torsoY + 4, 18, 5, P.skin);
      px(ctx, torsoX + 32, torsoY + 3, 12, 4, "#ffffff");
      if (!flashWhite) {
        const mainArc = isChargedStrike ? "#ffd166" : "#ff2442";
        px(ctx, torsoX + 20, torsoY - 26, 22, 6, mainArc);
        px(ctx, torsoX + 36, torsoY - 22, 16, 28, mainArc);
        px(ctx, torsoX + 44, torsoY - 16, 9, 32, "#ffffff");
        px(ctx, torsoX + 28, torsoY + 10, 24, 10, "#b8172e");
      }
    } else if (F.isHeavyRec) {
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
      const frontArmX = F.isWalk || F.isRun ? crawlA : 4;
      const liftY = (F.isWalk || F.isRun) && crawlA > 0 ? -3 : 0;
      px(ctx, torsoX + 10, torsoY + 9, 9, 5, P.uniformMid);
      px(ctx, torsoX + 16 + Math.floor(frontArmX * 0.5), torsoY + 12 + liftY, 9, 4, P.skin);
      px(ctx, torsoX + 21 + frontArmX, -5 + liftY, 9, 4, P.skin);
      px(ctx, torsoX + 29 + frontArmX, -4 + liftY, 4, 3, P.crimsonBright);
    }

    ctx.restore();
  }

  /* =========================================================================
     03. LA LLORONA — México (Floating ghostly white-clad weeping woman)
     ========================================================================= */
  function drawLaLlorona(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const hover = Math.round(Math.sin(time * (F.isRun ? 10 : 4.2)) * 3) - (F.isUlt ? 8 : 4);
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          dressLight: "#ffffff", dressMid: "#f0f8ff", dressShade: "#d9eeff",
          hair: "#ffffff", skin: "#ffffff", tear: "#7ce8ff", water: "#ffffff",
        }
      : {
          dressLight: "#e3f2f7", dressMid: "#b5d2de", dressShade: "#638496",
          hair: "#090a12", skin: "#c8d9e0", tear: "#5ef2ff", water: "#36c5e8",
        };

    if (F.isKO) {
      // Dissolved wet white robes & pooling spectral water
      px(ctx, -28, -5, 56, 5, P.water);
      px(ctx, -20, -10, 42, 7, P.dressMid);
      px(ctx, -14, -12, 26, 6, P.dressLight);
      px(ctx, 10, -10, 14, 5, P.hair);
      ctx.restore();
      return;
    }

    if (!flashWhite && (state === "HEAVY_CHARGE" || F.isUlt)) {
      const pulse = Math.round(Math.sin(time * 24) * 3);
      ctx.fillStyle = F.isUlt
        ? "rgba(72, 224, 255, 0.28)"
        : `rgba(94, 242, 255, ${(0.12 + chargeRatio * 0.22).toFixed(2)})`;
      ctx.fillRect(-20 - pulse, -72 - pulse, 40 + pulse * 2, 72 + pulse);
    }

    const leanX = F.isRun ? 8 : F.isHeavyActive ? 8 : F.isAttack ? 5 : F.isHit ? -6 : F.isWalk ? 3 : 0;

    // Rippling ghostly water aura beneath floating dress
    if (alphaOverride === undefined) {
      const rip = Math.round(Math.sin(time * 8) * 3);
      ctx.fillStyle = "rgba(54, 197, 232, 0.35)";
      ctx.fillRect(-18 - rip, -3, 36 + rip * 2, 3);
      ctx.fillStyle = "rgba(180, 245, 255, 0.45)";
      ctx.fillRect(-10, -2, 20, 2);
    }

    // Flowing tattered white bridal gown & floating water wisps
    const hemWave = Math.round(Math.sin(time * (F.isRun ? 16 : 8)) * 3);
    const baseY = hover + (F.isLand ? 3 : 0);

    px(ctx, -13 + leanX - hemWave, -22 + baseY, 26, 20, P.dressShade);
    px(ctx, -10 + leanX, -38 + baseY, 21, 34, P.dressMid);
    px(ctx, -7 + leanX, -52 + baseY, 15, 44, P.dressLight);
    // Ragged ghostly skirt trails floating backward
    px(ctx, -18 + leanX - hemWave, -16 + baseY, 8, 12, P.dressMid);
    px(ctx, -23 + leanX + hemWave, -10 + baseY, 7, 7, P.water);
    px(ctx, -5 + leanX, -6 + baseY, 4, 6, P.dressLight);
    px(ctx, 4 + leanX + hemWave, -7 + baseY, 4, 6, P.dressMid);

    // Wet bridal lace veil & cascading jet-black hair
    const headX = -4 + leanX;
    const headY = -66 + baseY;
    px(ctx, headX - 11 - hemWave, headY + 2, 16, 26, P.dressMid);
    px(ctx, headX - 6, headY + 1, 14, 24, P.hair);
    px(ctx, headX - 14 - hemWave, headY + 8, 10, 14, P.hair);

    // Pale weeping face & glowing cyan tear trails
    px(ctx, headX + 1, headY + 3, 10, 10, P.skin);
    px(ctx, headX, headY + 1, 12, 4, P.hair);
    px(ctx, headX + 8, headY + 3, 3, 8, P.hair);
    // Luminous weeping eyes + vertical tear streaks
    px(ctx, headX + 4, headY + 6, 3, 2, "#0a101a");
    px(ctx, headX + 5, headY + 6, 2, 2, F.isUlt ? "#ffffff" : P.tear);
    px(ctx, headX + 5, headY + 8, 1, 5, P.tear);
    // Wailing open mouth during special / ult / victory
    if (F.isSpecial || F.isUlt || F.isVictory) {
      px(ctx, headX + 6, headY + 10, 3, 3, "#090d14");
    }

    // Arms & Ghostly Water Attacks
    if (F.isHeavyWindup) {
      px(ctx, -2 + leanX, headY + 10, 6, 14, P.dressLight);
      px(ctx, 2 + leanX, headY + 2, 5, 12, P.skin);
      if (!flashWhite) {
        px(ctx, -10 + leanX, headY - 8, 22, 6, chargeRatio >= 0.95 ? "#ffd166" : P.water);
      }
    } else if (F.isHeavyActive) {
      px(ctx, 6 + leanX, -48 + baseY, 18, 5, P.dressLight);
      px(ctx, 22 + leanX, -48 + baseY, 10, 4, P.skin);
      if (!flashWhite) {
        const waveCol = isChargedStrike ? "#ffd166" : P.water;
        px(ctx, 26 + leanX, -58 + baseY, 18, 52, waveCol);
        px(ctx, 36 + leanX, -52 + baseY, 12, 46, "#e8fbff");
        px(ctx, 44 + leanX, -36 + baseY, 10, 32, waveCol);
      }
    } else if (state === "ATTACK_ACTIVE") {
      px(ctx, 6 + leanX, -48 + baseY, 16, 4, P.dressLight);
      px(ctx, 21 + leanX, -48 + baseY, 12, 3, P.skin);
      if (!flashWhite) {
        px(ctx, 30 + leanX, -56 + baseY, 16, 8, P.water);
        px(ctx, 36 + leanX, -48 + baseY, 14, 24, "#d6f9ff");
        px(ctx, 28 + leanX, -26 + baseY, 16, 12, P.water);
      }
    } else if (F.isSpecial || F.isUlt || F.isVictory) {
      // Both arms raised lamenting toward the sky
      px(ctx, 5 + leanX, -54 + baseY, 12, 4, P.dressLight);
      px(ctx, 14 + leanX, -62 + baseY, 4, 10, P.skin);
      if (!flashWhite) {
        px(ctx, 13 + leanX, -68 + baseY, 8, 6, F.isUlt ? "#ffffff" : P.tear);
      }
    } else {
      // Drifting spectral arms reaching forward mournfully
      const sway = Math.round(Math.sin(time * 5) * 2);
      px(ctx, 5 + leanX, -48 + baseY, 11, 5, P.dressLight);
      px(ctx, 14 + leanX, -46 + baseY + sway, 8, 3, P.skin);
      px(ctx, 12 + leanX, -44 + baseY, 6, 12, P.dressMid); // Hanging wet sleeve
    }

    ctx.restore();
  }

  /* =========================================================================
     04. KRAMPUS — Folclore Alpino (Massive horned fur beast with chains & bells)
     ========================================================================= */
  function drawKrampus(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const freq = F.isRun ? 13 : 7.5;
    const walkCycle = Math.sin(time * freq);
    const breathe = Math.round(Math.sin(time * 2.8));
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          furDark: "#ffffff", furMid: "#ede4e6", furLight: "#ffffff",
          horn: "#ffffff", bell: "#ffffff", chain: "#ffffff",
          eye: "#ff2442", tongue: "#ff6b7d", frost: "#ffffff",
        }
      : {
          furDark: "#140e12", furMid: "#291c20", furLight: "#452f34",
          horn: "#c9bea8", bell: "#e6b84c", chain: "#6b7380",
          eye: "#ff331f", tongue: "#d91e36", frost: "#8ce8ff",
        };

    if (F.isKO) {
      px(ctx, -28, -14, 54, 13, P.furDark);
      px(ctx, -22, -16, 38, 10, P.furMid);
      px(ctx, 16, -20, 12, 5, P.horn);
      px(ctx, -6, -8, 18, 4, P.chain);
      px(ctx, 2, -6, 5, 5, P.bell);
      ctx.restore();
      return;
    }

    if (!flashWhite && (state === "HEAVY_CHARGE" || F.isUlt)) {
      const pulse = Math.round(Math.sin(time * 22) * 3);
      ctx.fillStyle = F.isUlt
        ? "rgba(140, 232, 255, 0.28)"
        : `rgba(255, 185, 65, ${(0.14 + chargeRatio * 0.22).toFixed(2)})`;
      ctx.fillRect(-26 - pulse, -78 - pulse, 52 + pulse * 2, 78 + pulse);
    }

    const crouchY = F.isLand ? 5 : state === "SPECIAL_ACTIVE" ? 6 : 0;
    const leanX = state === "SPECIAL_ACTIVE"
      ? 10
      : F.isHeavyActive
        ? 8
        : F.isRun
          ? 7
          : F.isHit
            ? -6
            : F.isWalk
              ? 2
              : 0;
    const bodyBob = (F.isWalk || F.isRun ? Math.abs(Math.round(walkCycle * 2)) : breathe) + crouchY;

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(-20, -2, 40, 3);
    }

    // Thick cloven beast legs
    const sAmp = F.isRun ? 10 : 7;
    const legA = F.isWalk || F.isRun ? Math.round(walkCycle * sAmp) : F.isJump ? -4 : 0;
    const legB = F.isWalk || F.isRun ? Math.round(-walkCycle * sAmp) : F.isJump ? 5 : 0;
    const lift = F.isJump ? -5 : 0;

    px(ctx, -10 + Math.floor(legB * 0.5), -26 + lift + crouchY, 8, 15 - crouchY, P.furDark);
    px(ctx, -9 + legB, -12 + lift, 6, 9, P.furMid);
    px(ctx, -10 + legB, -4 + lift, 9, 4, "#0b080a");

    px(ctx, 2 + Math.floor(legA * 0.5), -26 + lift + crouchY, 8, 15 - crouchY, P.furMid);
    px(ctx, 3 + legA, -12 + lift, 6, 9, P.furDark);
    px(ctx, 2 + legA, -4 + lift, 10, 4, "#0b080a");

    // Huge broad shaggy torso + Alpine chains & golden cowbells!
    const torsoY = -60 + bodyBob;
    px(ctx, -16 + leanX, torsoY, 32, 36, P.furDark);
    px(ctx, -13 + leanX, torsoY + 3, 26, 29, P.furMid);
    px(ctx, -10 + leanX, torsoY + 6, 16, 14, P.furLight);

    // Diagonal iron chains across chest
    px(ctx, -13 + leanX, torsoY + 5, 6, 4, P.chain);
    px(ctx, -7 + leanX, torsoY + 10, 6, 4, P.chain);
    px(ctx, -1 + leanX, torsoY + 15, 6, 4, P.chain);
    px(ctx, 5 + leanX, torsoY + 20, 7, 4, P.chain);
    // Ringing Alpine Cowbells swaying on belt!
    const bellSwing = Math.round(Math.sin(time * 14) * 2);
    px(ctx, -8 + leanX + bellSwing, torsoY + 25, 6, 7, P.bell);
    px(ctx, 4 + leanX - bellSwing, torsoY + 26, 6, 7, P.bell);

    // Horned Krampus head, glowing ember eyes & snarling crimson tongue
    const headX = -4 + leanX + (state === "SPECIAL_ACTIVE" ? 7 : 0);
    const headY = -72 + bodyBob + (state === "SPECIAL_ACTIVE" ? 9 : 0);

    // Curved massive ram horns!
    px(ctx, headX - 6, headY - 8, 5, 10, P.horn);
    px(ctx, headX - 11, headY - 11, 7, 5, P.horn);
    px(ctx, headX + 8, headY - 9, 5, 10, P.horn);
    px(ctx, headX + 12, headY - 12, 7, 5, P.horn);

    px(ctx, headX - 3, headY, 16, 14, P.furDark);
    px(ctx, headX, headY + 2, 13, 10, P.furMid);
    px(ctx, headX + 6, headY + 4, 3, 2, P.eye);
    px(ctx, headX + 10, headY + 4, 2, 2, P.eye);
    // Iconic hanging red tongue
    px(ctx, headX + 9, headY + 10, 4, 6, P.tongue);

    // Birch-switch bundle & Frost-Chain Attacks
    if (F.isHeavyWindup) {
      px(ctx, -14 + leanX, torsoY - 16, 8, 22, P.furMid);
      px(ctx, -18 + leanX, torsoY - 26, 20, 12, P.chain);
      px(ctx, -10 + leanX, torsoY - 22, 8, 8, P.bell);
    } else if (F.isHeavyActive) {
      px(ctx, 10 + leanX, torsoY + 8, 20, 7, P.furLight);
      px(ctx, 28 + leanX, torsoY + 12, 24, 6, P.chain);
      if (!flashWhite) {
        const col = isChargedStrike ? "#ffd166" : P.frost;
        px(ctx, 30 + leanX, -44, 26, 42, col);
        px(ctx, 42 + leanX, -38, 12, 36, "#ffffff");
        px(ctx, 24 + leanX, -8, 42, 8, col);
      }
    } else if (state === "ATTACK_ACTIVE") {
      // Birch-branch bundle lash
      px(ctx, 10 + leanX, torsoY + 8, 16, 6, P.furLight);
      px(ctx, 25 + leanX, torsoY + 4, 24, 3, "#6b472b");
      px(ctx, 26 + leanX, torsoY + 9, 26, 3, "#8a5d38");
      px(ctx, 24 + leanX, torsoY + 14, 22, 3, "#6b472b");
      if (!flashWhite) {
        px(ctx, 44 + leanX, torsoY, 10, 26, P.frost);
      }
    } else if (state === "SPECIAL_ACTIVE") {
      // Glacial Horned Charge Aura!
      if (!flashWhite) {
        px(ctx, headX + 14, headY - 8, 14, 44, P.frost);
        px(ctx, headX + 22, headY, 8, 30, "#ffffff");
      }
    } else {
      const swing = F.isWalk || F.isRun ? Math.round(-walkCycle * 6) : 0;
      px(ctx, 8 + leanX, torsoY + 8, 8, 16, P.furLight);
      px(ctx, 12 + leanX + swing, torsoY + 18, 14, 4, "#5e3d24"); // Birch twigs in hand
      px(ctx, 14 + leanX + swing, torsoY + 21, 16, 3, "#785030");
    }

    ctx.restore();
  }

  /* =========================================================================
     05. MOTHMAN — Estados Unidos (Winged obsidian cryptid with glowing red eyes)
     ========================================================================= */
  function drawMothman(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const flapSpeed = F.isJump || F.isFall || F.isRun || F.isUlt ? 18 : 6;
    const flap = Math.round(Math.sin(time * flapSpeed) * 7);
    const hover = F.isJump || F.isFall || F.isUlt ? -6 : Math.round(Math.sin(time * 5) * 2) - 2;
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);

    const P = flashWhite
      ? {
          bodyDark: "#ffffff", bodyMid: "#eae4ee", wingDark: "#ffffff",
          wingEdge: "#ffd6dc", eye: "#ff1f3d", staticCol: "#ffffff",
        }
      : {
          bodyDark: "#0b0a12", bodyMid: "#1b1929", wingDark: "#14111f",
          wingEdge: "#362742", eye: "#ff1e38", staticCol: "#ff3853",
        };

    if (F.isKO) {
      px(ctx, -30, -9, 60, 8, P.wingDark);
      px(ctx, -14, -12, 28, 10, P.bodyDark);
      px(ctx, 8, -8, 3, 2, "#6e1020");
      ctx.restore();
      return;
    }

    if (!flashWhite && (state === "HEAVY_CHARGE" || F.isUlt)) {
      const pulse = Math.round(Math.sin(time * 28) * 3);
      ctx.fillStyle = F.isUlt
        ? "rgba(255, 30, 56, 0.3)"
        : `rgba(255, 90, 90, ${(0.14 + chargeRatio * 0.24).toFixed(2)})`;
      ctx.fillRect(-30 - pulse, -74 - pulse, 60 + pulse * 2, 74 + pulse);
    }

    const leanX = F.isRun ? 7 : F.isHeavyActive ? 8 : F.isHit ? -6 : 0;
    const baseY = hover + (F.isLand ? 4 : 0);

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-16, -2, 32, 3);
    }

    // ---- HUGE JAGGED MOTH WINGS (Unmistakable Silhouette!) ----
    const wingSpread = F.isUlt || F.isHeavyActive || F.isVictory ? 10 : F.isJump || F.isFall ? 6 : 0;
    // Left / trailing giant wing
    px(ctx, -32 - wingSpread + leanX, -62 + baseY - flap, 26 + wingSpread, 24, P.wingDark);
    px(ctx, -28 - wingSpread + leanX, -58 + baseY - flap, 18 + wingSpread, 14, P.wingEdge);
    px(ctx, -26 - wingSpread + leanX, -38 + baseY - Math.floor(flap * 0.5), 18, 16, P.wingDark);
    // Eye-spot crimson glyph on wing
    if (!flashWhite) {
      px(ctx, -22 - wingSpread + leanX, -54 + baseY - flap, 5, 5, "#590f1f");
      px(ctx, -21 - wingSpread + leanX, -53 + baseY - flap, 3, 3, "#b81d33");
    }

    // Right / forward upper wing silhouette
    px(ctx, 4 + leanX, -60 + baseY + Math.floor(flap * 0.5), 22 + wingSpread, 18, P.wingDark);
    px(ctx, 8 + leanX, -56 + baseY + Math.floor(flap * 0.5), 14 + wingSpread, 10, P.wingEdge);

    // Legs
    const step = F.isWalk || F.isRun ? Math.round(Math.sin(time * 12) * 6) : 0;
    px(ctx, -6 + leanX - step, -24 + baseY, 4, 22, P.bodyDark);
    px(ctx, 2 + leanX + step, -24 + baseY, 4, 22, P.bodyMid);

    // Humanoid shadowed moth torso
    px(ctx, -9 + leanX, -52 + baseY, 18, 30, P.bodyDark);
    px(ctx, -6 + leanX, -49 + baseY, 12, 24, P.bodyMid);

    // Head, feathered moth antennae & ICONIC GLOWING CRIMSON EYES!
    const headX = -5 + leanX;
    const headY = -64 + baseY;
    // Feathered antennae
    px(ctx, headX - 2, headY - 7, 3, 7, P.wingEdge);
    px(ctx, headX + 9, headY - 7, 3, 7, P.wingEdge);
    px(ctx, headX - 4, headY - 8, 4, 2, P.staticCol);
    px(ctx, headX + 10, headY - 8, 4, 2, P.staticCol);

    px(ctx, headX, headY, 12, 13, P.bodyDark);
    // Oversized luminous crimson eyes
    const eyeW = F.isSpecial || F.isUlt ? 4 : 3;
    px(ctx, headX + 3, headY + 4, eyeW, 3, P.eye);
    px(ctx, headX + 8, headY + 4, eyeW, 3, P.eye);
    if (!flashWhite) {
      px(ctx, headX + 4, headY + 5, 1, 1, "#ffffff");
      px(ctx, headX + 9, headY + 5, 1, 1, "#ffffff");
    }

    // Combat wing-slashes & static omen aura
    if (F.isHeavyActive) {
      if (!flashWhite) {
        const col = isChargedStrike ? "#ffd166" : "#ff1e38";
        px(ctx, 14 + leanX, -58 + baseY, 34, 48, col);
        px(ctx, 28 + leanX, -50 + baseY, 16, 36, "#ffffff");
      }
    } else if (state === "ATTACK_ACTIVE") {
      px(ctx, 8 + leanX, -48 + baseY, 24, 14, P.wingEdge);
      if (!flashWhite) {
        px(ctx, 28 + leanX, -54 + baseY, 16, 30, "#ff2a44");
        px(ctx, 34 + leanX, -48 + baseY, 8, 18, "#ffffff");
      }
    } else if (F.isSpecial || F.isUlt) {
      // Glowing static beam charging from eyes
      if (!flashWhite) {
        px(ctx, headX + 11, headY + 3, 10, 5, F.isUlt ? "#ffd166" : "#ff2442");
      }
    }

    ctx.restore();
  }

  /* =========================================================================
     06. KUCHISAKE-ONNA — Japão (Masked trench-coat urban legend with giant shears)
     ========================================================================= */
  function drawKuchisakeOnna(ctx, state, time, facing, flashWhite, alphaOverride, extra = {}) {
    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.scale(facing, 1);

    const F = parseAnimFlags(state);
    const freq = F.isRun ? 16 : 10;
    const walkCycle = Math.sin(time * freq);
    const breathe = Math.round(Math.sin(time * 3.8));
    const chargeRatio = extra.chargeRatio || 0;
    const isChargedStrike = Boolean(extra.isCharged);
    const maskOff = F.isHeavyActive || F.isUlt || F.isVictory || state === "SPECIAL_ACTIVE";

    const P = flashWhite
      ? {
          coatDark: "#ffffff", coatMid: "#efe6eb", coatTrim: "#ff99aa",
          hair: "#ffffff", skin: "#ffffff", mask: "#ffffff",
          steel: "#ffffff", crimson: "#ff2442",
        }
      : {
          coatDark: "#1c1721", coatMid: "#362b3b", coatTrim: "#8c1528",
          hair: "#080810", skin: "#d6dde3", mask: "#ece9e2",
          steel: "#d9e3eb", crimson: "#e01e37",
        };

    if (F.isKO) {
      px(ctx, -24, -8, 44, 7, P.coatDark);
      px(ctx, -16, -10, 28, 6, P.coatMid);
      px(ctx, 14, -7, 12, 4, P.hair);
      px(ctx, -28, -5, 16, 3, P.steel);
      ctx.restore();
      return;
    }

    if (!flashWhite && (state === "HEAVY_CHARGE" || F.isUlt)) {
      const pulse = Math.round(Math.sin(time * 26) * 3);
      ctx.fillStyle = F.isUlt
        ? "rgba(255, 30, 56, 0.28)"
        : `rgba(255, 185, 65, ${(0.12 + chargeRatio * 0.22).toFixed(2)})`;
      ctx.fillRect(-18 - pulse, -70 - pulse, 36 + pulse * 2, 70 + pulse);
    }

    const crouchY = F.isLand ? 4 : 0;
    const leanX = state === "SPECIAL_ACTIVE" || state === "ULT_ACTIVE"
      ? 9
      : F.isRun
        ? 7
        : F.isHeavyActive
          ? 7
          : F.isHit
            ? -6
            : 0;
    const bodyBob = (F.isWalk || F.isRun ? Math.abs(Math.round(walkCycle * 2)) : breathe) + crouchY;

    if (alphaOverride === undefined) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-14, -2, 28, 3);
    }

    // Legs & dark boots
    const sAmp = F.isRun ? 11 : 7;
    const legA = F.isWalk || F.isRun ? Math.round(walkCycle * sAmp) : F.isJump ? -4 : 0;
    const legB = F.isWalk || F.isRun ? Math.round(-walkCycle * sAmp) : F.isJump ? 5 : 0;
    const lift = F.isJump ? -5 : 0;

    px(ctx, -4 + Math.floor(legB * 0.5), -24 + lift + crouchY, 4, 22 - crouchY, "#0c0a12");
    px(ctx, 2 + Math.floor(legA * 0.5), -24 + lift + crouchY, 4, 22 - crouchY, "#171320");

    // Long stylish dark trench coat with crimson inner lapel
    const torsoY = -54 + bodyBob;
    const coatBillow = Math.round(Math.sin(time * (F.isRun ? 18 : 8)) * 2);
    px(ctx, -9 + leanX - coatBillow, torsoY + 14, 20 + coatBillow, 24, P.coatDark);
    px(ctx, -7 + leanX, torsoY, 15, 34, P.coatMid);
    px(ctx, 2 + leanX, torsoY + 2, 4, 28, P.coatTrim);
    // Belt
    px(ctx, -7 + leanX, torsoY + 16, 15, 3, "#0d0912");

    // Head, long streaming jet-black hair & ICONIC SURGICAL MASK (or slit smile!)
    const headX = -3 + leanX;
    const headY = -65 + bodyBob;
    px(ctx, headX - 10 - coatBillow, headY + 2, 14, 24, P.hair);
    px(ctx, headX, headY + 2, 10, 11, P.skin);
    px(ctx, headX - 1, headY, 12, 4, P.hair);
    px(ctx, headX + 8, headY + 2, 2, 6, P.hair);
    // Piercing dark eyes
    px(ctx, headX + 4, headY + 5, 2, 2, "#08060c");
    px(ctx, headX + 7, headY + 5, 2, 2, maskOff ? P.crimson : "#08060c");

    if (maskOff) {
      // Dramatic terrifying crimson slit grin revealed during Heavy/Special/Ultimate!
      px(ctx, headX + 2, headY + 9, 8, 2, P.crimson);
      px(ctx, headX + 3, headY + 10, 6, 1, "#ffffff");
    } else {
      // Iconic pale surgical mask covering lower face!
      px(ctx, headX + 2, headY + 8, 8, 5, P.mask);
      px(ctx, headX, headY + 9, 2, 1, P.mask);
    }

    // Giant gleaming shears & scissor slash arcs!
    if (F.isHeavyWindup) {
      px(ctx, -8 + leanX, torsoY + 2, 10, 4, P.coatMid);
      // Giant opened shears gleaming behind shoulder
      px(ctx, -18 + leanX, torsoY - 12, 14, 3, P.steel);
      px(ctx, -16 + leanX, torsoY - 4, 14, 3, P.steel);
      px(ctx, -6 + leanX, torsoY - 6, 5, 5, P.crimson);
    } else if (F.isHeavyActive) {
      px(ctx, 6 + leanX, torsoY + 6, 14, 4, P.coatMid);
      px(ctx, 19 + leanX, torsoY + 2, 26, 3, P.steel);
      px(ctx, 19 + leanX, torsoY + 10, 26, 3, P.steel);
      if (!flashWhite) {
        const col = isChargedStrike ? "#ffd166" : P.crimson;
        px(ctx, 26 + leanX, torsoY - 16, 24, 44, col);
        px(ctx, 34 + leanX, torsoY - 10, 10, 32, "#ffffff");
      }
    } else if (state === "ATTACK_ACTIVE") {
      px(ctx, 6 + leanX, torsoY + 7, 14, 4, P.coatMid);
      px(ctx, 19 + leanX, torsoY + 6, 22, 2, P.steel);
      px(ctx, 19 + leanX, torsoY + 10, 22, 2, P.steel);
      if (!flashWhite) {
        px(ctx, 34 + leanX, torsoY - 2, 14, 22, "#ffffff");
        px(ctx, 38 + leanX, torsoY + 2, 10, 14, P.crimson);
      }
    } else if (state === "SPECIAL_ACTIVE" || state === "ULT_ACTIVE") {
      px(ctx, 6 + leanX, torsoY + 7, 14, 4, P.coatMid);
      px(ctx, 20 + leanX, torsoY + 5, 28, 3, "#ffffff");
      px(ctx, 20 + leanX, torsoY + 10, 28, 3, P.crimson);
    } else {
      const sw = F.isWalk || F.isRun ? Math.round(-walkCycle * 5) : 0;
      px(ctx, 4 + leanX, torsoY + 8, 5, 13, P.coatMid);
      // Gleaming long shears held downward at her side
      px(ctx, 7 + leanX + sw, torsoY + 19, 14, 2, P.steel);
      px(ctx, 7 + leanX + sw, torsoY + 22, 12, 2, "#9aaab8");
      px(ctx, 4 + leanX + sw, torsoY + 19, 4, 4, P.crimson);
    }

    ctx.restore();
  }

  /* =========================================================================
     HIGH-DETAIL 32x32 PIXEL PORTRAITS FOR ALL 6 LEGENDS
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
      p(21, 3, 7, 7, "#6e1627");
      p(22, 4, 5, 5, "#b8243c");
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
    } else if (charId === "teke_teke") {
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
    } else if (charId === "la_llorona") {
      p(0, 0, 32, 32, "#061018");
      p(0, 22, 32, 10, "#0c2230");
      // Flowing white bridal veil & dark wet hair
      p(4, 3, 24, 29, "#7d9eb0");
      p(6, 4, 20, 26, "#090b14");
      p(9, 8, 14, 13, "#a8c2cf");
      p(10, 9, 12, 11, "#d6eaf2");
      p(9, 7, 14, 3, "#090b14");
      // Weeping glowing cyan eyes & tear streaks
      p(11, 12, 3, 2, "#08121a");
      p(18, 12, 3, 2, "#08121a");
      const tearCol = Math.sin(time * 6) > -0.5 ? "#63f5ff" : "#d9ffff";
      p(12, 12, 2, 2, tearCol);
      p(19, 12, 2, 2, tearCol);
      p(12, 14, 1, 6, "#36c5e8");
      p(19, 14, 1, 6, "#36c5e8");
      p(14, 17, 4, 2, "#1c3340");
      // White wet dress collar
      p(6, 22, 20, 10, "#b5d2de");
      p(9, 23, 14, 9, "#e3f2f7");
    } else if (charId === "krampus") {
      p(0, 0, 32, 32, "#0a0e17");
      p(0, 20, 32, 12, "#141d2e");
      // Curved Alpine ram horns
      p(3, 2, 7, 4, "#c9bea8");
      p(5, 5, 4, 6, "#9e927c");
      p(22, 2, 7, 4, "#c9bea8");
      p(23, 5, 4, 6, "#9e927c");
      // Massive shaggy beast face
      p(7, 7, 18, 16, "#1a1114");
      p(9, 9, 14, 12, "#332227");
      // Glowing ember eyes
      const krEye = Math.sin(time * 5) > -0.6 ? "#ff381f" : "#ffd166";
      p(11, 12, 3, 2, krEye);
      p(18, 12, 3, 2, krEye);
      // Snarling fangs & long red tongue
      p(11, 17, 10, 3, "#0a0608");
      p(12, 17, 2, 2, "#ece6d8");
      p(18, 17, 2, 2, "#ece6d8");
      p(14, 18, 4, 6, "#d91e36");
      // Chains & golden cowbell at neck
      p(5, 24, 22, 8, "#21161a");
      p(8, 25, 16, 3, "#6b7380");
      p(13, 26, 6, 6, "#e6b84c");
    } else if (charId === "mothman") {
      p(0, 0, 32, 32, "#08060d");
      p(0, 18, 32, 14, "#1a0a16");
      // Huge dark jagged moth wings behind head
      p(1, 8, 9, 20, "#1c1729");
      p(22, 8, 9, 20, "#1c1729");
      p(3, 12, 4, 4, "#8c1528");
      p(25, 12, 4, 4, "#8c1528");
      // Feathered antennae
      p(9, 2, 3, 7, "#382847");
      p(20, 2, 3, 7, "#382847");
      p(7, 2, 4, 2, "#ff3853");
      p(21, 2, 4, 2, "#ff3853");
      // Shadowed head & unmistakable huge crimson eyes!
      p(9, 8, 14, 15, "#0d0b14");
      p(10, 10, 12, 12, "#191626");
      const mEye = Math.sin(time * 9) > -0.6 ? "#ff1e38" : "#ff8595";
      p(10, 13, 5, 4, mEye);
      p(17, 13, 5, 4, mEye);
      p(12, 14, 2, 2, "#ffffff");
      p(19, 14, 2, 2, "#ffffff");
      p(7, 23, 18, 9, "#0d0b14");
    } else {
      // Kuchisake-onna
      p(0, 0, 32, 32, "#0b0812");
      p(0, 18, 32, 14, "#1e0c18");
      // Long black hair framing pale face
      p(5, 3, 22, 27, "#080810");
      p(7, 4, 18, 22, "#141424");
      p(9, 8, 14, 14, "#cfd7de");
      p(9, 7, 14, 3, "#080810");
      // Sharp dark eyes
      p(11, 11, 3, 2, "#09070f");
      p(18, 11, 3, 2, "#09070f");
      p(12, 11, 1, 1, "#ff2442");
      p(19, 11, 1, 1, "#ff2442");
      // Iconic white surgical mask with subtle crimson stain edge
      p(9, 15, 14, 7, "#edeae4");
      p(10, 16, 12, 5, "#ffffff");
      p(10, 18, 12, 1, "#d91e36");
      // Trench coat & gleaming shear blades
      p(6, 23, 20, 9, "#2d2333");
      p(13, 23, 6, 9, "#8c1528");
      p(23, 21, 7, 2, "#d9e3eb");
      p(23, 25, 7, 2, "#d9e3eb");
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
    switch (charId) {
      case "el_silbon":
        drawElSilbon(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      case "teke_teke":
        drawTekeTeke(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      case "la_llorona":
        drawLaLlorona(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      case "krampus":
        drawKrampus(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      case "mothman":
        drawMothman(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      case "kuchisake_onna":
        drawKuchisakeOnna(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
      default:
        drawElSilbon(ctx, state, time, facing, flashWhite, alphaOverride, extra);
        break;
    }
  }

  window.ULF.Sprites = {
    px,
    drawPixelText,
    drawFighterSprite,
    drawCharacterPortrait,
  };
})();
