/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   CHARACTER ROSTER & ABILITY SPECIFICATIONS
   Preserves El Silbón & Teke Teke + adds Heavy, Charged Heavy & Ultimates
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  const CHARACTER_ROSTER = {
    el_silbon: {
      id: "el_silbon",
      name: "EL SILBÓN",
      country: "VENEZUELA",
      epithet: "THE WHISTLING SPECTER OF LOS LLANOS",
      styleLabel: "LONG-RANGE ZONER / HEAVY",
      description:
        "A towering, skeletal wanderer from Venezuelan folklore carrying a cursed sack of bones. His long reach, crushing bone-sack slams, and dreadful whistle dominate mid-to-long range.",
      uiStats: {
        durability: 5,
        mobility: 3,
        range: 5,
        power: 4,
      },
      physics: {
        maxHp: 135,
        moveSpeed: 134,
        jumpForce: -355,
        gravity: 980,
        hurtboxW: 24,
        hurtboxH: 66,
      },
      basicAttack: {
        name: "BONE-CLAW LASH",
        damage: 13,
        startup: 0.08,
        active: 0.13,
        recovery: 0.17,
        cooldown: 0.44,
        knockbackX: 165,
        knockbackY: -60,
        hitbox: { offsetX: 10, offsetY: -60, width: 56, height: 58 },
      },
      heavyAttack: {
        name: "SACK OF BONES CRUSH",
        shortLabel: "SACK CRUSH",
        description:
          "Hoists his massive bone-filled sack overhead and slams it violently into the ground. Hold [L] to charge a devastating shockwave smash.",
        damage: 22,
        chargedDamage: 32,
        minChargeThreshold: 0.3,
        maxChargeTime: 0.72,
        startup: 0.14,
        active: 0.16,
        recovery: 0.27,
        chargedRecovery: 0.33,
        cooldown: 1.2,
        chargedCooldown: 1.5,
        knockbackX: 225,
        chargedKnockbackX: 300,
        knockbackY: -95,
        chargedKnockbackY: -135,
        hitbox: { offsetX: 8, offsetY: -58, width: 62, height: 58 },
      },
      special: {
        name: "WHISTLE OF DOOM",
        shortLabel: "WHISTLE",
        description:
          "Emits a haunting supernatural whistle that projects an expanding multi-ring crimson sound-wave across the arena.",
        type: "SONIC_WAVE",
        damage: 24,
        startup: 0.16,
        active: 0.19,
        recovery: 0.2,
        cooldown: 3.5,
        projectileSpeed: 275,
        projectileRange: 295,
        knockbackX: 245,
        knockbackY: -110,
      },
      ultimate: {
        name: "THE FINAL WHISTLE",
        shortLabel: "FINAL WHISTLE",
        description:
          "Unleashes a colossal multi-pulse supernatural sound-wave tsunami of skulls and cursed notes across the battlefield.",
        type: "FINAL_WHISTLE",
        pulseDamage: 14, // Up to 3 pulses = 42 total damage
        maxPulses: 3,
        startup: 0.26,
        active: 0.36,
        recovery: 0.28,
        projectileSpeed: 320,
        projectileRange: 420,
        knockbackX: 285,
        knockbackY: -135,
      },
    },

    teke_teke: {
      id: "teke_teke",
      name: "TEKE TEKE",
      country: "JAPAN",
      epithet: "VENGEFUL PHANTOM OF THE RAIL CROSSING",
      styleLabel: "HIGH-SPEED RUSHDOWN",
      description:
        "A relentless upper-body entity from Japanese urban legend. She crawls at terrifying speed to overwhelm foes with rapid slashes, crimson scythe cleaves, and phantom blitzes.",
      uiStats: {
        durability: 3,
        mobility: 5,
        range: 2,
        power: 4,
      },
      physics: {
        maxHp: 105,
        moveSpeed: 218,
        jumpForce: -385,
        gravity: 980,
        hurtboxW: 34,
        hurtboxH: 34,
      },
      basicAttack: {
        name: "FRENZIED CLAW REND",
        damage: 10,
        startup: 0.05,
        active: 0.1,
        recovery: 0.11,
        cooldown: 0.28,
        knockbackX: 122,
        knockbackY: -45,
        hitbox: { offsetX: 8, offsetY: -40, width: 38, height: 38 },
      },
      heavyAttack: {
        name: "CRIMSON SCYTHE CLEAVE",
        shortLabel: "SCYTHE CLEAVE",
        description:
          "Forms a gleaming spectral scythe claw overhead and cleaves forward in a razor arc. Hold [L] to charge a bone-shattering rend.",
        damage: 19,
        chargedDamage: 28,
        minChargeThreshold: 0.28,
        maxChargeTime: 0.68,
        startup: 0.11,
        active: 0.14,
        recovery: 0.24,
        chargedRecovery: 0.3,
        cooldown: 1.05,
        chargedCooldown: 1.35,
        knockbackX: 215,
        chargedKnockbackX: 285,
        knockbackY: -90,
        chargedKnockbackY: -130,
        hitbox: { offsetX: 6, offsetY: -50, width: 52, height: 50 },
      },
      special: {
        name: "SUPERNATURAL DASH",
        shortLabel: "DASH",
        description:
          "Propels forward in a blinding phantom streak with dense crimson pixel trails, slicing through enemies on contact.",
        type: "PHANTOM_DASH",
        damage: 22,
        startup: 0.09,
        active: 0.27,
        recovery: 0.15,
        cooldown: 3.0,
        dashSpeed: 495,
        knockbackX: 235,
        knockbackY: -105,
        hitbox: { offsetX: -12, offsetY: -38, width: 54, height: 37 },
      },
      ultimate: {
        name: "NIGHTMARE RUSH",
        shortLabel: "NIGHTMARE RUSH",
        description:
          "Executes a relentless 3-stage phantom criss-cross dash assault culminating in an explosive crimson severance finisher.",
        type: "NIGHTMARE_RUSH",
        stageDamages: [12, 12, 16], // 40 total damage across 3 blitz stages
        startup: 0.22,
        stageDuration: 0.21,
        active: 0.63,
        recovery: 0.26,
        dashSpeed: 620,
        knockbackX: 285,
        knockbackY: -140,
        hitbox: { offsetX: -18, offsetY: -44, width: 66, height: 44 },
      },
    },
  };

  const CHARACTER_ORDER = ["el_silbon", "teke_teke"];

  const PLANNED_LEGENDS = [
    { id: "la_llorona", name: "LA LLORONA", country: "MEXICO" },
    { id: "krampus", name: "KRAMPUS", country: "ALPINE FOLKLORE" },
    { id: "kuchisake_onna", name: "KUCHISAKE-ONNA", country: "JAPAN" },
    { id: "el_cuco", name: "EL CUCO", country: "IBERIA / LATIN AMERICA" },
    { id: "mothman", name: "MOTHMAN", country: "USA" },
    { id: "bloody_mary", name: "BLOODY MARY", country: "WESTERN FOLKLORE" },
    { id: "slender_man", name: "SLENDER MAN", country: "INTERNET HORROR" },
    { id: "the_rake", name: "THE RAKE", country: "INTERNET HORROR" },
    { id: "aka_manto", name: "AKA MANTO", country: "JAPAN" },
    { id: "hanako_san", name: "HANAKO-SAN", country: "JAPAN" },
    { id: "pontianak", name: "PONTIANAK", country: "SOUTHEAST ASIA" },
    { id: "baba_yaga", name: "BABA YAGA", country: "SLAVIC FOLKLORE" },
  ];

  window.ULF.CHARACTER_ROSTER = CHARACTER_ROSTER;
  window.ULF.CHARACTER_ORDER = CHARACTER_ORDER;
  window.ULF.PLANNED_LEGENDS = PLANNED_LEGENDS;
})();
