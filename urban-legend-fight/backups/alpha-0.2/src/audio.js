/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.2
   AUDIO ARCHITECTURE (Web Audio API Procedural Retro-Horror Synthesizer)
   Preserves all Alpha 0.1 SFX + adds Heavy, Charge, UltimateReady & Ultimate SFX
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambienceNodes = null;
      this.noiseBuffer = null;

      const savedMute = localStorage.getItem("ulf_muted");
      const savedVol = localStorage.getItem("ulf_volume");
      this.muted = savedMute === "true";
      this.volume = savedVol !== null ? Math.max(0, Math.min(1, Number(savedVol))) : 0.75;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this._syncGain();
        this._buildNoiseBuffer();
        this._startDarkAmbience();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _syncGain() {
      if (!this.masterGain || !this.ctx) return;
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      localStorage.setItem("ulf_muted", String(this.muted));
      this._syncGain();
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.init();
        this.playUIClick();
      }
      return this.muted;
    }

    setVolume(vol) {
      this.volume = Math.max(0, Math.min(1, vol));
      localStorage.setItem("ulf_volume", String(this.volume));
      if (this.volume > 0 && this.muted) {
        this.muted = false;
        localStorage.setItem("ulf_muted", "false");
      }
      this.init();
      this._syncGain();
    }

    _buildNoiseBuffer() {
      if (!this.ctx) return;
      const length = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    _startDarkAmbience() {
      if (!this.ctx || this.ambienceNodes || !this.noiseBuffer) return;
      try {
        const now = this.ctx.currentTime;

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(210, now);
        filter.Q.setValueAtTime(2.5, now);

        const windGain = this.ctx.createGain();
        windGain.gain.setValueAtTime(0.035, now);

        const drone = this.ctx.createOscillator();
        drone.type = "triangle";
        drone.frequency.setValueAtTime(55, now);

        const droneGain = this.ctx.createGain();
        droneGain.gain.setValueAtTime(0.03, now);

        noise.connect(filter);
        filter.connect(windGain);
        windGain.connect(this.masterGain);

        drone.connect(droneGain);
        droneGain.connect(this.masterGain);

        noise.start(now);
        drone.start(now);

        this.ambienceNodes = { noise, drone, windGain, droneGain };
      } catch (_) {
        // Ignore autoplay restrictions prior to first gesture
      }
    }

    _canPlay() {
      this.init();
      return Boolean(this.ctx && this.masterGain && !this.muted);
    }

    playUIHover() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.035);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.045);
    }

    playUIClick() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.setValueAtTime(270, t + 0.04);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }

    playUIConfirmFighter() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const freqs = [110, 164.81, 233.08];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 2 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.56);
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
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.4);
    }

    playJump(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const base = charId === "teke_teke" ? 210 : 140;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.13);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    }

    playStep(charId) {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(charId === "teke_teke" ? 950 : 320, t);
      filter.Q.setValueAtTime(3.0, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(charId === "teke_teke" ? 0.055 : 0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t);
      src.stop(t + 0.05);
    }

    playBasicAttack(charId) {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";

      const gain = this.ctx.createGain();

      if (charId === "el_silbon") {
        filter.frequency.setValueAtTime(680, t);
        filter.frequency.exponentialRampToValueAtTime(210, t + 0.18);
        filter.Q.setValueAtTime(1.8, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      } else {
        filter.frequency.setValueAtTime(1600, t);
        filter.frequency.exponentialRampToValueAtTime(520, t + 0.1);
        filter.Q.setValueAtTime(2.6, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      }

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t);
      src.stop(t + 0.22);
    }

    // ALPHA 0.2: Heavy Charge Wind-up Pulse
    playChargeTick(chargeRatio) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      const baseFreq = 120 + chargeRatio * 240;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, t + 0.07);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.08);
    }

    // ALPHA 0.2: Heavy / Charged Heavy Attack Swing
    playHeavyAttack(charId, isCharged) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";

      if (charId === "el_silbon") {
        // Heavy Sack-of-Bones overhead crush roar
        osc.frequency.setValueAtTime(isCharged ? 185 : 150, t);
        osc.frequency.exponentialRampToValueAtTime(46, t + (isCharged ? 0.34 : 0.25));
      } else {
        // Teke Teke Crimson Scythe cleave shriek
        osc.frequency.setValueAtTime(isCharged ? 720 : 540, t);
        osc.frequency.exponentialRampToValueAtTime(110, t + (isCharged ? 0.28 : 0.2));
      }

      gain.gain.setValueAtTime(isCharged ? 0.24 : 0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.35);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(charId === "el_silbon" ? 420 : 1100, t);
        filter.frequency.exponentialRampToValueAtTime(130, t + 0.26);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(isCharged ? 0.25 : 0.19, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
        src.connect(filter);
        filter.connect(ng);
        ng.connect(this.masterGain);
        src.start(t);
        src.stop(t + 0.28);
      }
    }

    playSpecial(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      if (charId === "el_silbon") {
        // WHISTLE OF DOOM: Haunting Venezuelan folklore whistle scale + sub-dread layer
        const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 622.25];
        const osc = this.ctx.createOscillator();
        const vib = this.ctx.createOscillator();
        const vibGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        vib.type = "sine";
        vib.frequency.setValueAtTime(15, t);
        vibGain.gain.setValueAtTime(13, t);

        osc.frequency.setValueAtTime(523.25, t);
        notes.forEach((freq, idx) => {
          const stepTime = t + idx * 0.072;
          osc.frequency.exponentialRampToValueAtTime(freq, stepTime + 0.05);
        });

        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.23, t + 0.05);
        gain.gain.setValueAtTime(0.21, t + 0.36);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

        vib.connect(vibGain);
        vibGain.connect(osc.frequency);
        osc.connect(gain);
        gain.connect(this.masterGain);

        vib.start(t);
        osc.start(t);
        vib.stop(t + 0.62);
        osc.stop(t + 0.62);
      } else {
        // SUPERNATURAL DASH: Metallic rail-phantom shriek + rapid teke-teke burst
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(920, t);
        osc.frequency.exponentialRampToValueAtTime(180, t + 0.29);
        gain.gain.setValueAtTime(0.17, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.31);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.32);

        if (this.noiseBuffer) {
          for (let i = 0; i < 4; i++) {
            const st = t + i * 0.052;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = this.ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(1300, st);
            const ng = this.ctx.createGain();
            ng.gain.setValueAtTime(0.15, st);
            ng.gain.exponentialRampToValueAtTime(0.001, st + 0.042);
            src.connect(bp);
            bp.connect(ng);
            ng.connect(this.masterGain);
            src.start(st);
            src.stop(st + 0.048);
          }
        }
      }
    }

    // ALPHA 0.2: Ultimate Meter Full Chime
    playUltimateReady() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [293.66, 440, 587.33].forEach((freq, idx) => {
        const st = t + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.14, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.26);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(st);
        osc.stop(st + 0.28);
      });
    }

    // ALPHA 0.2: Ultimate Activation & Signature Soundscapes
    playUltimate(charId) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      // Super flash sub-drop impact
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(110, t);
      sub.frequency.exponentialRampToValueAtTime(36, t + 0.55);
      subGain.gain.setValueAtTime(0.28, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      sub.connect(subGain);
      subGain.connect(this.masterGain);
      sub.start(t);
      sub.stop(t + 0.6);

      if (charId === "el_silbon") {
        // THE FINAL WHISTLE: Dual-octave ghostly dissonant folklore scale + haunting wail
        const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 622.25];
        [1, 0.5].forEach((mult, layer) => {
          const osc = this.ctx.createOscillator();
          const vib = this.ctx.createOscillator();
          const vg = this.ctx.createGain();
          const gain = this.ctx.createGain();

          osc.type = layer === 0 ? "sine" : "triangle";
          vib.type = "sine";
          vib.frequency.setValueAtTime(18, t);
          vg.gain.setValueAtTime(18 * mult, t);

          osc.frequency.setValueAtTime(scale[0] * mult, t + 0.12);
          scale.forEach((f, idx) => {
            osc.frequency.exponentialRampToValueAtTime(f * mult, t + 0.14 + idx * 0.08);
          });

          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(layer === 0 ? 0.25 : 0.15, t + 0.18);
          gain.gain.setValueAtTime(layer === 0 ? 0.24 : 0.14, t + 0.72);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 1.05);

          vib.connect(vg);
          vg.connect(osc.frequency);
          osc.connect(gain);
          gain.connect(this.masterGain);
          vib.start(t);
          osc.start(t);
          vib.stop(t + 1.08);
          osc.stop(t + 1.08);
        });
      } else {
        // NIGHTMARE RUSH: 3-stage railway phantom blitz shrieks
        for (let stage = 0; stage < 3; stage++) {
          const st = t + 0.16 + stage * 0.21;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(1150 + stage * 180, st);
          osc.frequency.exponentialRampToValueAtTime(170, st + 0.19);
          gain.gain.setValueAtTime(0.2, st);
          gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(st);
          osc.stop(st + 0.21);
        }
      }
    }

    playHit(severity) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      // severity can be boolean (backwards-compatible) or "light" | "heavy" | "charged" | "ultimate"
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
      gain.gain.setValueAtTime(isCharged ? 0.32 : isHeavy ? 0.27 : 0.19, t);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        t + (isCharged ? 0.3 : isHeavy ? 0.22 : 0.12)
      );
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + (isCharged ? 0.32 : isHeavy ? 0.23 : 0.13));

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(isCharged ? 2400 : isHeavy ? 1900 : 1400, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(isCharged ? 0.28 : isHeavy ? 0.24 : 0.16, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + (isCharged ? 0.14 : 0.09));
        src.connect(lp);
        lp.connect(ng);
        ng.connect(this.masterGain);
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
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.82);
    }

    playVictory() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const motif = [220, 261.63, 329.63, 440];
      motif.forEach((f, idx) => {
        const st = t + idx * 0.13;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.16, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 3 ? 0.65 : 0.2));
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(st);
        osc.stop(st + (idx === 3 ? 0.68 : 0.22));
      });
    }

    playDefeat() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const motif = [220, 207.65, 155.56, 110];
      motif.forEach((f, idx) => {
        const st = t + idx * 0.17;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.14, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 3 ? 0.75 : 0.24));
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(st);
        osc.stop(st + (idx === 3 ? 0.78 : 0.26));
      });
    }
  }

  window.ULF.AudioEngine = AudioEngine;
})();
