/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   COMPLETE 4-BUS AUDIO ENGINE (Master / Music / SFX / Ambient)
   + EXACT 7-NOTE ASCENDING EL SILBÓN WHISTLE (DÓ-RÉ-MI-FÁ-SOL-LÁ-SI)
   + 3 WHISTLE VERSIONS (Ambient w/ Folklore Distance, Special, Ultimate)
   + UNIQUE SFX FOR ALL 6 LEGENDS & AMBIENT/MUSIC FOR ALL 6 ARENAS
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  // Exact ascending C5 Major 7-note musical scale: DÓ - RÉ - MI - FÁ - SOL - LÁ - SI
  const SILBON_7_NOTES = [
    523.25, // DÓ (C5)
    587.33, // RÉ (D5)
    659.25, // MI (E5)
    698.46, // FÁ (F5)
    783.99, // SOL (G5)
    880.0,  // LÁ (A5)
    987.77, // SI (B5 — haunting sustained final note!)
  ];

  // Subtle retro dark-horror chord/bass motifs per arena
  const ARENA_MUSIC_MOTIFS = {
    llanos: [110.0, 130.81, 146.83, 123.47],
    railway: [98.0, 103.83, 130.81, 92.5],
    river: [116.54, 138.59, 155.56, 110.0],
    village: [130.81, 155.56, 174.61, 123.47],
    bridge: [87.31, 92.5, 116.54, 82.41],
    street: [123.47, 146.83, 164.81, 116.54],
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.ambientGain = null;
      this.noiseBuffer = null;

      this.ambientLoop = null;
      this.musicInterval = null;
      this.musicStep = 0;
      this.currentArenaKey = "llanos";

      const getNum = (k, def) => {
        const v = localStorage.getItem(k);
        return v !== null ? Math.max(0, Math.min(1, Number(v))) : def;
      };

      this.muted = localStorage.getItem("ulf_muted") === "true";
      this.volumeMaster = getNum("ulf_vol_master", getNum("ulf_volume", 0.78));
      this.volumeMusic = getNum("ulf_vol_music", 0.45);
      this.volumeSfx = getNum("ulf_vol_sfx", 0.85);
      this.volumeAmbient = getNum("ulf_vol_ambient", 0.55);
      this.folkloreInvertedWhistle = localStorage.getItem("ulf_folklore_whistle") !== "false";
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.ambientGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.ambientGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this._syncAllGains();
        this._buildNoiseBuffer();
        this._startArenaAmbience(this.currentArenaKey);
        this._startMusicSequencer();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _syncAllGains() {
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volumeMaster, t, 0.02);
      this.musicGain.gain.setTargetAtTime(this.volumeMusic, t, 0.02);
      this.sfxGain.gain.setTargetAtTime(this.volumeSfx, t, 0.02);
      this.ambientGain.gain.setTargetAtTime(this.volumeAmbient, t, 0.02);
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      localStorage.setItem("ulf_muted", String(this.muted));
      this._syncAllGains();
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.init();
        this.playUIClick();
      }
      return this.muted;
    }

    setBusVolume(bus, vol) {
      const clamped = Math.max(0, Math.min(1, vol));
      if (bus === "master") {
        this.volumeMaster = clamped;
        localStorage.setItem("ulf_vol_master", String(clamped));
        if (clamped > 0 && this.muted) this.setMuted(false);
      } else if (bus === "music") {
        this.volumeMusic = clamped;
        localStorage.setItem("ulf_vol_music", String(clamped));
      } else if (bus === "sfx") {
        this.volumeSfx = clamped;
        localStorage.setItem("ulf_vol_sfx", String(clamped));
      } else if (bus === "ambient") {
        this.volumeAmbient = clamped;
        localStorage.setItem("ulf_vol_ambient", String(clamped));
      }
      this.init();
      this._syncAllGains();
    }

    setFolkloreInverted(enabled) {
      this.folkloreInvertedWhistle = Boolean(enabled);
      localStorage.setItem("ulf_folklore_whistle", String(this.folkloreInvertedWhistle));
    }

    _buildNoiseBuffer() {
      if (!this.ctx) return;
      const length = this.ctx.sampleRate * 2.0;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    setArenaAudio(arenaConfig) {
      if (!arenaConfig) return;
      this.currentArenaKey = arenaConfig.musicKey || "llanos";
      this.currentAmbientType = arenaConfig.ambientType || "cornfield";
      if (this.ctx) {
        this._startArenaAmbience(this.currentAmbientType);
      }
    }

    _startArenaAmbience(type) {
      if (!this.ctx || !this.noiseBuffer) return;
      if (this.ambientLoop) {
        try {
          this.ambientLoop.noise.stop();
          this.ambientLoop.drone.stop();
        } catch (_) {}
        this.ambientLoop = null;
      }

      try {
        const now = this.ctx.currentTime;
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        const noiseGain = this.ctx.createGain();
        const drone = this.ctx.createOscillator();
        const droneGain = this.ctx.createGain();

        if (type === "rain") {
          filter.type = "highpass";
          filter.frequency.setValueAtTime(1600, now);
          noiseGain.gain.setValueAtTime(0.05, now);
          drone.type = "sine";
          drone.frequency.setValueAtTime(62, now);
          droneGain.gain.setValueAtTime(0.02, now);
        } else if (type === "river") {
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(480, now);
          filter.Q.setValueAtTime(1.1, now);
          noiseGain.gain.setValueAtTime(0.06, now);
          drone.type = "triangle";
          drone.frequency.setValueAtTime(58, now);
          droneGain.gain.setValueAtTime(0.025, now);
        } else if (type === "snow") {
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(640, now);
          filter.Q.setValueAtTime(3.2, now);
          noiseGain.gain.setValueAtTime(0.055, now);
          drone.type = "sine";
          drone.frequency.setValueAtTime(65.4, now);
          droneGain.gain.setValueAtTime(0.025, now);
        } else if (type === "railway" || type === "bridge") {
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(240, now);
          filter.Q.setValueAtTime(2.8, now);
          noiseGain.gain.setValueAtTime(0.045, now);
          drone.type = "sawtooth";
          drone.frequency.setValueAtTime(type === "bridge" ? 50 : 55, now);
          droneGain.gain.setValueAtTime(0.022, now);
        } else {
          // Cornfield night wind
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(310, now);
          filter.Q.setValueAtTime(2.2, now);
          noiseGain.gain.setValueAtTime(0.05, now);
          drone.type = "triangle";
          drone.frequency.setValueAtTime(55, now);
          droneGain.gain.setValueAtTime(0.025, now);
        }

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ambientGain);

        drone.connect(droneGain);
        droneGain.connect(this.ambientGain);

        noise.start(now);
        drone.start(now);
        this.ambientLoop = { noise, drone };
      } catch (_) {}
    }

    _startMusicSequencer() {
      if (this.musicInterval) return;
      this.musicInterval = setInterval(() => {
        if (!this.ctx || this.muted || this.volumeMusic <= 0.01 || this.ctx.state !== "running") {
          return;
        }
        const motif = ARENA_MUSIC_MOTIFS[this.currentArenaKey] || ARENA_MUSIC_MOTIFS.llanos;
        const freq = motif[this.musicStep % motif.length];
        this.musicStep += 1;

        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(380, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.07, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.56);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.58);
      }, 620);
    }

    _canPlay() {
      this.init();
      return Boolean(this.ctx && this.sfxGain && !this.muted);
    }

    /* =====================================================================
       EL SILBÓN — EXACT 7-NOTE ASCENDING WHISTLE (DÓ-RÉ-MI-FÁ-SOL-LÁ-SI)
       Three distinct versions: Ambient, Special, Ultimate
       ===================================================================== */
    _synthesizeSevenNoteWhistle(options) {
      const t = this.ctx.currentTime;
      const {
        noteStep = 0.14,
        finalHold = 0.34,
        baseGain = 0.2,
        reverbMix = 0.28,
        destination = this.sfxGain,
        octaveLayer = false,
        pitchMult = 1.0,
      } = options;

      const totalDur = noteStep * 6 + finalHold + 0.08;

      // Primary pure human-whistle sine core
      const osc = this.ctx.createOscillator();
      osc.type = "sine";

      // Soft airy 2nd harmonic
      const harm = this.ctx.createOscillator();
      harm.type = "sine";
      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.08, t);

      // Gentle expressive whistle vibrato
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vib.type = "sine";
      vib.frequency.setValueAtTime(5.6, t);
      vibGain.gain.setValueAtTime(4.5, t);
      // Deeper haunting vibrato on the final 7th note (SI)!
      vibGain.gain.setValueAtTime(10.5, t + noteStep * 6);

      // Natural whistling breath air layer tracking pitch
      let breathSrc = null;
      let breathFilter = null;
      let breathGain = null;
      if (this.noiseBuffer) {
        breathSrc = this.ctx.createBufferSource();
        breathSrc.buffer = this.noiseBuffer;
        breathSrc.loop = true;
        breathFilter = this.ctx.createBiquadFilter();
        breathFilter.type = "bandpass";
        breathFilter.Q.setValueAtTime(12, t);
        breathGain = this.ctx.createGain();
        breathGain.gain.setValueAtTime(baseGain * 0.14, t);
      }

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.001, t);

      // Schedule exact ascending DÓ-RÉ-MI-FÁ-SOL-LÁ-SI sequence with smooth human breath glides!
      SILBON_7_NOTES.forEach((rawFreq, idx) => {
        const freq = rawFreq * pitchMult;
        const startT = t + idx * noteStep;
        if (idx === 0) {
          osc.frequency.setValueAtTime(freq, startT);
          harm.frequency.setValueAtTime(freq * 2, startT);
          if (breathFilter) breathFilter.frequency.setValueAtTime(freq, startT);
          env.gain.linearRampToValueAtTime(baseGain, startT + 0.045);
        } else {
          const glide = Math.min(0.032, noteStep * 0.25);
          osc.frequency.setValueAtTime(SILBON_7_NOTES[idx - 1] * pitchMult, startT - glide);
          osc.frequency.exponentialRampToValueAtTime(freq, startT);
          harm.frequency.exponentialRampToValueAtTime(freq * 2, startT);
          if (breathFilter) breathFilter.frequency.exponentialRampToValueAtTime(freq, startT);
          // Slight breath articulation dip between each of the 7 notes so every note is crisp!
          env.gain.setValueAtTime(baseGain * 0.72, startT - 0.015);
          env.gain.linearRampToValueAtTime(
            idx === 6 ? baseGain * 1.12 : baseGain,
            startT + 0.025
          );
        }
      });

      // Distinctive eerie fadeout on final SI note
      const endStart = t + noteStep * 6 + finalHold;
      env.gain.setValueAtTime(baseGain * 1.05, endStart - 0.06);
      env.gain.exponentialRampToValueAtTime(0.001, totalDur + t);

      // Subtle supernatural delay reverb bus
      const dry = this.ctx.createGain();
      dry.gain.setValueAtTime(1 - reverbMix * 0.45, t);
      const delay = this.ctx.createDelay();
      delay.delayTime.setValueAtTime(0.19, t);
      const fb = this.ctx.createGain();
      fb.gain.setValueAtTime(reverbMix, t);
      const wetLp = this.ctx.createBiquadFilter();
      wetLp.type = "lowpass";
      wetLp.frequency.setValueAtTime(1600, t);

      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      osc.connect(env);
      harm.connect(harmGain);
      harmGain.connect(env);
      if (breathSrc && breathFilter && breathGain) {
        breathSrc.connect(breathFilter);
        breathFilter.connect(breathGain);
        breathGain.connect(env);
      }

      env.connect(dry);
      dry.connect(destination);

      env.connect(delay);
      delay.connect(wetLp);
      wetLp.connect(fb);
      fb.connect(delay);
      wetLp.connect(destination);

      osc.start(t);
      harm.start(t);
      vib.start(t);
      if (breathSrc) breathSrc.start(t);

      const stopAt = t + totalDur + 0.05;
      osc.stop(stopAt);
      harm.stop(stopAt);
      vib.stop(stopAt);
      if (breathSrc) breathSrc.stop(stopAt);

      // Optional haunting lower-octave ghost choir layer for ULTIMATE WHISTLE
      if (octaveLayer) {
        const sub = this.ctx.createOscillator();
        const subG = this.ctx.createGain();
        sub.type = "triangle";
        SILBON_7_NOTES.forEach((f, idx) => {
          sub.frequency.setValueAtTime(f * 0.5 * pitchMult, t + idx * noteStep);
        });
        subG.gain.setValueAtTime(0.001, t);
        subG.gain.linearRampToValueAtTime(baseGain * 0.65, t + 0.08);
        subG.gain.exponentialRampToValueAtTime(0.001, stopAt);
        sub.connect(subG);
        subG.connect(destination);
        sub.start(t);
        sub.stop(stopAt);
      }
    }

    // 1. AMBIENT WHISTLE (Folklore distance-inversion: close fighter -> eerie distant whistle!)
    playSilbonAmbientWhistle(distanceNorm = 0.5) {
      if (!this._canPlay()) return;
      const closeness = this.folkloreInvertedWhistle ? distanceNorm : 1 - distanceNorm;
      const gain = 0.075 + closeness * 0.075;
      const reverb = 0.52 - closeness * 0.22;
      this._synthesizeSevenNoteWhistle({
        noteStep: 0.24,
        finalHold: 0.52,
        baseGain: gain,
        reverbMix: Math.max(0.2, reverb),
        destination: this.ambientGain,
      });
    }

    // 2. SPECIAL ATTACK WHISTLE (Focused, piercing combat 7-note ascending scale!)
    playSilbonSpecialWhistle() {
      if (!this._canPlay()) return;
      this._synthesizeSevenNoteWhistle({
        noteStep: 0.115,
        finalHold: 0.28,
        baseGain: 0.24,
        reverbMix: 0.34,
        destination: this.sfxGain,
      });
    }

    // 3. ULTIMATE WHISTLE (Dramatic, layered dual-octave supernatural ascending scale!)
    playSilbonUltimateWhistle() {
      if (!this._canPlay()) return;
      this._synthesizeSevenNoteWhistle({
        noteStep: 0.135,
        finalHold: 0.48,
        baseGain: 0.27,
        reverbMix: 0.5,
        destination: this.sfxGain,
        octaveLayer: true,
      });
    }

    /* =====================================================================
       UI & ARENA EVENT SOUNDS
       ===================================================================== */
    playUIHover() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.035);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.045);
    }

    playUIClick() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(185, t);
      osc.frequency.setValueAtTime(275, t + 0.04);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }

    playUIConfirmFighter() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [110, 164.81, 233.08].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 2 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.54);
      });
    }

    playFightAnnounce() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(146.83, t);
      osc.frequency.exponentialRampToValueAtTime(73.42, t + 0.35);
      gain.gain.setValueAtTime(0.19, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.4);
    }

    playArenaEvent(eventKey) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      if (eventKey === "train_warn") {
        // Japanese railway crossing chime (kan-kan-kan)
        for (let i = 0; i < 3; i++) {
          const st = t + i * 0.28;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(740, st);
          gain.gain.setValueAtTime(0.1, st);
          gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
          osc.connect(gain);
          gain.connect(this.ambientGain);
          osc.start(st);
          osc.stop(st + 0.22);
        }
      } else if (eventKey === "train_pass" && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(420, t);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
        src.connect(lp);
        lp.connect(gain);
        gain.connect(this.ambientGain);
        src.start(t);
        src.stop(t + 1.85);
      } else if (eventKey === "bridge_surge") {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.setValueAtTime(60, t + 0.12);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(this.ambientGain);
        osc.start(t);
        osc.stop(t + 0.38);
      } else if (eventKey === "snow_bells") {
        this._playKrampusBell(0.09, this.ambientGain);
      }
    }

    /* =====================================================================
       PER-CHARACTER MOVEMENT, ATTACK, HEAVY, SPECIAL & ULTIMATE SFX
       ===================================================================== */
    _playKrampusBell(vol = 0.12, dest = this.sfxGain) {
      const t = this.ctx.currentTime;
      [620, 932].forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playJump(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = charId === "mothman" ? "sine" : "triangle";
      const base =
        charId === "teke_teke" || charId === "kuchisake_onna"
          ? 210
          : charId === "krampus"
            ? 95
            : 145;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 2.0, t + 0.14);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.16);
    }

    playStep(charId) {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;

      if (charId === "krampus") {
        // Heavy stomp + faint Alpine cowbell rattle!
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(85, t);
        osc.frequency.exponentialRampToValueAtTime(36, t + 0.08);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.1);
        if (Math.random() < 0.45) this._playKrampusBell(0.04, this.sfxGain);
        return;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      const freq =
        charId === "teke_teke"
          ? 1050
          : charId === "la_llorona"
            ? 520
            : charId === "mothman"
              ? 240
              : 380;
      filter.frequency.setValueAtTime(freq, t);
      filter.Q.setValueAtTime(2.6, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(charId === "teke_teke" ? 0.06 : 0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.06);
    }

    playBasicAttack(charId) {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;

      if (charId === "kuchisake_onna") {
        // Crisp metallic scissor SNIP!
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(2400, t);
        osc.frequency.exponentialRampToValueAtTime(1100, t + 0.075);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.09);
        return;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      const gain = this.ctx.createGain();

      if (charId === "el_silbon") {
        filter.frequency.setValueAtTime(680, t);
        filter.frequency.exponentialRampToValueAtTime(210, t + 0.18);
        gain.gain.setValueAtTime(0.19, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      } else if (charId === "krampus") {
        filter.frequency.setValueAtTime(420, t);
        filter.frequency.exponentialRampToValueAtTime(140, t + 0.2);
        gain.gain.setValueAtTime(0.21, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
      } else if (charId === "la_llorona") {
        filter.frequency.setValueAtTime(980, t);
        filter.frequency.exponentialRampToValueAtTime(340, t + 0.15);
        gain.gain.setValueAtTime(0.17, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      } else {
        filter.frequency.setValueAtTime(1550, t);
        filter.frequency.exponentialRampToValueAtTime(480, t + 0.11);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      }

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.22);
    }

    playChargeTick(chargeRatio) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      const baseFreq = 120 + chargeRatio * 240;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, t + 0.07);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.08);
    }

    playHeavyAttack(charId, isCharged) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      if (charId === "krampus") this._playKrampusBell(0.13, this.sfxGain);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = charId === "kuchisake_onna" ? "square" : "sawtooth";

      const startF =
        charId === "kuchisake_onna"
          ? 1400
          : charId === "teke_teke" || charId === "mothman"
            ? 640
            : 180;
      osc.frequency.setValueAtTime(isCharged ? startF * 1.2 : startF, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + (isCharged ? 0.34 : 0.24));
      gain.gain.setValueAtTime(isCharged ? 0.22 : 0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.36);
    }

    playSpecial(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      if (charId === "el_silbon") {
        // Exact 7-note ascending DÓ-RÉ-MI-FÁ-SOL-LÁ-SI Special Whistle!
        this.playSilbonSpecialWhistle();
        return;
      }

      if (charId === "la_llorona") {
        // Haunting descending ghostly weeping wail
        const osc = this.ctx.createOscillator();
        const vib = this.ctx.createOscillator();
        const vg = this.ctx.createGain();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.58);
        vib.frequency.setValueAtTime(9, t);
        vg.gain.setValueAtTime(16, t);
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
        vib.connect(vg);
        vg.connect(osc.frequency);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        vib.start(t);
        osc.start(t);
        vib.stop(t + 0.64);
        osc.stop(t + 0.64);
        return;
      }

      if (charId === "krampus") {
        this._playKrampusBell(0.16, this.sfxGain);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(135, t);
        osc.frequency.exponentialRampToValueAtTime(52, t + 0.36);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.4);
        return;
      }

      if (charId === "mothman") {
        // Crackling crimson omen electrical beam
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(960, t + 0.14);
        osc.frequency.exponentialRampToValueAtTime(180, t + 0.34);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.38);
        return;
      }

      if (charId === "kuchisake_onna") {
        // Double razor shear snap + spectral whisper swoosh
        for (let i = 0; i < 2; i++) {
          const st = t + i * 0.085;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(2600 - i * 400, st);
          osc.frequency.exponentialRampToValueAtTime(880, st + 0.08);
          g.gain.setValueAtTime(0.14, st);
          g.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(st);
          osc.stop(st + 0.1);
        }
        return;
      }

      // Teke Teke Supernatural Dash
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.29);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.31);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.32);
    }

    playUltimateReady() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [293.66, 440, 587.33].forEach((freq, idx) => {
        const st = t + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.13, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.26);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + 0.28);
      });
    }

    playUltimate(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      // Dramatic super sub-bass activation impact
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(110, t);
      sub.frequency.exponentialRampToValueAtTime(34, t + 0.6);
      subGain.gain.setValueAtTime(0.26, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.64);
      sub.connect(subGain);
      subGain.connect(this.sfxGain);
      sub.start(t);
      sub.stop(t + 0.66);

      if (charId === "el_silbon") {
        // Layered 7-note ascending DÓ-RÉ-MI-FÁ-SOL-LÁ-SI Ultimate Whistle!
        this.playSilbonUltimateWhistle();
      } else if (charId === "la_llorona") {
        // Haunting multi-layer weeping river surge
        [820, 615].forEach((f) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f, t + 0.08);
          o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.95);
          g.gain.setValueAtTime(0.18, t + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.98);
          o.connect(g);
          g.connect(this.sfxGain);
          o.start(t + 0.08);
          o.stop(t + 1.0);
        });
      } else if (charId === "krampus") {
        this._playKrampusBell(0.2, this.sfxGain);
        setTimeout(() => this._playKrampusBell(0.18, this.sfxGain), 190);
      } else {
        // 3-stage blitz / storm shriek (Teke Teke, Mothman, Kuchisake-onna)
        for (let stage = 0; stage < 3; stage++) {
          const st = t + 0.14 + stage * 0.2;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = charId === "kuchisake_onna" ? "square" : "sawtooth";
          osc.frequency.setValueAtTime(1150 + stage * 180, st);
          osc.frequency.exponentialRampToValueAtTime(175, st + 0.19);
          gain.gain.setValueAtTime(0.18, st);
          gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(st);
          osc.stop(st + 0.21);
        }
      }
    }

    playHit(severity) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const isUltimate = severity === "ultimate";
      const isCharged = severity === "charged" || isUltimate;
      const isHeavy = severity === true || severity === "heavy" || isCharged;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isCharged ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(isCharged ? 135 : isHeavy ? 160 : 198, t);
      osc.frequency.exponentialRampToValueAtTime(
        isCharged ? 32 : 42,
        t + (isCharged ? 0.28 : isHeavy ? 0.2 : 0.11)
      );
      gain.gain.setValueAtTime(isCharged ? 0.3 : isHeavy ? 0.25 : 0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (isCharged ? 0.3 : isHeavy ? 0.22 : 0.12));
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + (isCharged ? 0.32 : isHeavy ? 0.23 : 0.13));

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(isCharged ? 2400 : isHeavy ? 1900 : 1400, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(isCharged ? 0.25 : isHeavy ? 0.21 : 0.14, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + (isCharged ? 0.14 : 0.09));
        src.connect(lp);
        lp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.16);
      }
    }

    playKO() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.75);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.82);
    }

    playVictory() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [220, 261.63, 329.63, 440].forEach((f, idx) => {
        const st = t + idx * 0.13;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.15, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 3 ? 0.65 : 0.2));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + (idx === 3 ? 0.68 : 0.22));
      });
    }

    playDefeat() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [220, 207.65, 155.56, 110].forEach((f, idx) => {
        const st = t + idx * 0.17;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.13, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 3 ? 0.75 : 0.24));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + (idx === 3 ? 0.78 : 0.26));
      });
    }
  }

  window.ULF.SILBON_7_NOTES = SILBON_7_NOTES;
  window.ULF.AudioEngine = AudioEngine;
})();
