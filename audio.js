// Web Audio API chiptune BGM & SFX engine (no external audio files required)
class TetrisAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;

    this.bgmEnabled = true;
    this.sfxEnabled = true;
    this.volume = 0.45;

    this.isPlayingBgm = false;
    this.stepIndex = 0;
    this.bgmTimer = null;
    this.nextNoteTime = 0;
    this.tempo = 148; // upbeat arcade tempo

    // Classic Korobeiniki-inspired melody [midiNote, durationInEighths]
    // null = rest
    this.melody = [
      // Phrase A
      [76, 2], [71, 1], [72, 1], [74, 2], [72, 1], [71, 1],
      [69, 2], [69, 1], [72, 1], [76, 2], [74, 1], [72, 1],
      [71, 3], [72, 1], [74, 2], [76, 2],
      [72, 2], [69, 2], [69, 4],

      // Phrase B
      [null, 1], [74, 2], [77, 1], [81, 2], [79, 1], [77, 1],
      [76, 3], [72, 1], [76, 2], [74, 1], [72, 1],
      [71, 2], [71, 1], [72, 1], [74, 2], [76, 2],
      [72, 2], [69, 2], [69, 4],

      // Phrase C (sparkling bridge)
      [76, 4], [72, 4],
      [74, 4], [71, 4],
      [72, 4], [69, 4],
      [68, 4], [71, 2], [null, 2],

      [76, 4], [72, 4],
      [74, 4], [71, 4],
      [72, 2], [76, 2], [81, 4],
      [80, 6], [null, 2],
    ];

    // Expanded bass sequence aligned by total eighths (128 eighths)
    this.bassPattern = [
      // Phrase A (32 eighths)
      [52, 2], [40, 2], [52, 2], [40, 2],
      [45, 2], [57, 2], [45, 2], [57, 2],
      [44, 2], [56, 2], [44, 2], [56, 2],
      [45, 2], [57, 2], [45, 2], [48, 2],

      // Phrase B (32 eighths)
      [50, 2], [62, 2], [50, 2], [62, 2],
      [48, 2], [60, 2], [48, 2], [60, 2],
      [47, 2], [59, 2], [44, 2], [56, 2],
      [45, 2], [57, 2], [45, 2], [40, 2],

      // Phrase C1 (32 eighths)
      [45, 2], [52, 2], [45, 2], [52, 2],
      [47, 2], [55, 2], [47, 2], [55, 2],
      [48, 2], [55, 2], [45, 2], [52, 2],
      [40, 2], [52, 2], [40, 2], [52, 2],

      // Phrase C2 (32 eighths)
      [45, 2], [52, 2], [45, 2], [52, 2],
      [47, 2], [55, 2], [47, 2], [55, 2],
      [45, 2], [52, 2], [57, 2], [52, 2],
      [40, 2], [52, 2], [47, 2], [40, 2],
    ];

    this.melodyCursor = 0;
    this.melodyWait = 0;
    this.bassCursor = 0;
    this.bassWait = 0;
    this.totalEighths = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? 0.36 : 0;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.72 : 0;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = enabled;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(enabled ? 0.36 : 0, this.ctx.currentTime, 0.03);
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.72 : 0, this.ctx.currentTime, 0.02);
    }
  }

  startBgm() {
    if (!this.ensureContext()) return;
    if (this.isPlayingBgm) return;
    this.isPlayingBgm = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  stopBgm() {
    this.isPlayingBgm = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  resetBgm() {
    this.melodyCursor = 0;
    this.melodyWait = 0;
    this.bassCursor = 0;
    this.bassWait = 0;
    this.totalEighths = 0;
  }

  scheduler() {
    if (!this.isPlayingBgm || !this.ctx) return;

    const eighthDur = 60 / this.tempo / 2;
    const lookAhead = 0.14;

    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      if (this.melodyWait <= 0) {
        const [note, len] = this.melody[this.melodyCursor];
        if (note !== null) {
          this.playBgmTone(this.midiToFreq(note), this.nextNoteTime, len * eighthDur * 0.88, "square", 0.22);
          // Subtle harmony shimmer one octave down on longer notes
          if (len >= 2) {
            this.playBgmTone(this.midiToFreq(note - 12), this.nextNoteTime, len * eighthDur * 0.72, "triangle", 0.1);
          }
        }
        this.melodyWait = len;
        this.melodyCursor = (this.melodyCursor + 1) % this.melody.length;
      }

      if (this.bassWait <= 0) {
        const [bNote, bLen] = this.bassPattern[this.bassCursor];
        if (bNote !== null) {
          this.playBgmTone(this.midiToFreq(bNote), this.nextNoteTime, bLen * eighthDur * 0.82, "sawtooth", 0.14, true);
        }
        this.bassWait = bLen;
        this.bassCursor = (this.bassCursor + 1) % this.bassPattern.length;
      }

      // Light chiptune percussion groove
      const beatStep = this.totalEighths % 8;
      if (beatStep === 0 || beatStep === 4) {
        this.playKick(this.nextNoteTime);
      }
      if (beatStep === 2 || beatStep === 6) {
        this.playHat(this.nextNoteTime, 0.045);
      }

      this.melodyWait -= 1;
      this.bassWait -= 1;
      this.totalEighths += 1;
      this.nextNoteTime += eighthDur;
    }

    this.bgmTimer = setTimeout(() => this.scheduler(), 35);
  }

  playBgmTone(freq, startTime, duration, type, peakGain, useFilter = false) {
    if (!this.ctx || !this.bgmGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + Math.max(0.03, duration));

    if (useFilter) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playKick(startTime) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);

    gain.gain.setValueAtTime(0.24, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);

    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + 0.11);
  }

  playHat(startTime, vol) {
    if (!this.ctx || !this.bgmGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.035);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(5200, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    noise.start(startTime);
  }

  // SFX helper
  tone(freq, dur, type = "square", peak = 0.2, slideTo = null, delay = 0) {
    if (!this.sfxEnabled || !this.ensureContext() || !this.sfxGain) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    }

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playMove() {
    this.tone(240, 0.045, "triangle", 0.16, 200);
  }

  playRotate() {
    this.tone(420, 0.06, "square", 0.11, 610);
  }

  playHold() {
    this.tone(330, 0.06, "triangle", 0.18, 490);
    this.tone(490, 0.07, "triangle", 0.14, 620, 0.04);
  }

  playSoftDrop() {
    this.tone(170, 0.035, "triangle", 0.09, 130);
  }

  playHardDrop() {
    this.tone(190, 0.11, "sawtooth", 0.18, 52);
    this.tone(520, 0.05, "square", 0.08, 120);
  }

  playLock() {
    this.tone(145, 0.055, "triangle", 0.15, 95);
  }

  playLineClear(linesCleared, combo) {
    // Base pitch rises smoothly with combo count
    const comboBoost = Math.pow(1.06, Math.min(combo, 12));
    if (linesCleared >= 4) {
      // Tetris fanfare!
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.tone(n * comboBoost, 0.18, "square", 0.16, n * comboBoost * 1.01, idx * 0.05);
        this.tone(n * 0.5 * comboBoost, 0.22, "triangle", 0.15, null, idx * 0.05);
      });
    } else {
      const notes = linesCleared === 1
        ? [523.25, 659.25]
        : linesCleared === 2
          ? [523.25, 659.25, 783.99]
          : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n * comboBoost, 0.12 + idx * 0.02, "square", 0.13, null, idx * 0.045);
      });
    }

    // Extra sparkle burst on combo >= 2
    if (combo >= 2) {
      const sparkleBase = 880 * comboBoost;
      for (let i = 0; i < Math.min(combo, 5); i++) {
        this.tone(sparkleBase + i * 160, 0.12, "triangle", 0.12, sparkleBase + i * 240, 0.08 + i * 0.035);
      }
    }
  }

  playGameOver() {
    const notes = [392, 349.23, 311.13, 261.63, 196];
    notes.forEach((n, i) => {
      this.tone(n, 0.24, "sawtooth", 0.16, n * 0.92, i * 0.12);
    });
  }
}

window.TetrisAudio = TetrisAudio;
