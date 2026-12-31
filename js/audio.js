// ============================================================================
// audio.js — Procedural Web Audio Synthesizer
// Zero external MP3 dependencies · Real booms, crackles, patakas, chimes & pad
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.sfxEnabled = true;
    this.ambientEnabled = false;
    this.ambientGain = null;
    this.ambientNodes = [];
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(2.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  toggleAmbient() {
    if (!this.unlock()) return false;
    this.ambientEnabled = !this.ambientEnabled;
    if (this.ambientEnabled) {
      this._startAmbient();
    } else {
      this._stopAmbient();
    }
    return this.ambientEnabled;
  }

  _startAmbient() {
    if (this.ambientGain) return;
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.06, now + 1.8);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    filter.Q.value = 1.2;

    master.connect(filter);
    filter.connect(this.ctx.destination);

    // Warm dreamy maj9 midnight chord (F2, C3, E3, G3, A3)
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    this.ambientNodes = freqs.map((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 2) * 4;
      const g = this.ctx.createGain();
      g.gain.value = 0.22 / freqs.length;
      osc.connect(g);
      g.connect(master);
      osc.start();
      return osc;
    });

    this.ambientGain = master;
  }

  _stopAmbient() {
    if (!this.ambientGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const g = this.ambientGain;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    const nodes = this.ambientNodes;
    this.ambientGain = null;
    this.ambientNodes = [];
    setTimeout(() => {
      nodes.forEach((n) => {
        try { n.stop(); } catch {}
      });
    }, 680);
  }

  // Rising rocket whoosh
  playLaunch() {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.34);
    filter.Q.value = 3.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.42);
  }

  // Deep booming burst + high shimmering crackle
  playBoom(intensity = 1) {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.42, 0.22 * intensity);

    // Sub thump
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118 + Math.random() * 24, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.42);

    const thumpGain = this.ctx.createGain();
    thumpGain.gain.setValueAtTime(vol, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(thumpGain);
    thumpGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);

    // Burst roar
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400 + Math.random() * 600, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.72);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(vol * 0.85, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.85);

    // Delicate sparkle crackles
    const crackles = Math.floor(4 + Math.random() * 5);
    for (let i = 0; i < crackles; i++) {
      const delay = 0.08 + Math.random() * 0.45;
      this.playSparkleTick(now + delay, 0.035 * intensity);
    }
  }

  playSparkleTick(when, volume = 0.04) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2800 + Math.random() * 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, when);
    g.gain.exponentialRampToValueAtTime(0.0005, when + 0.045);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.ctx.destination);
    src.start(when);
    src.stop(when + 0.055);
  }

  // Sharp traditional red pataka cracker snap
  playCrackerPop() {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600 + Math.random() * 1100, now);
    bp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28 + Math.random() * 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09 + Math.random() * 0.05);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.16);

    // Quick punchy body
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.18, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(og);
    og.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Crystal champagne glass clink
  playClink() {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const partials = [
      { freq: 1860, gain: 0.14, decay: 1.1 },
      { freq: 2790, gain: 0.09, decay: 0.85 },
      { freq: 4120, gain: 0.06, decay: 0.65 }
    ];
    partials.forEach((p) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(p.gain, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + p.decay);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  // Warm celestial sky lantern release chime
  playLanternChime() {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.1);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  // Confetti popper
  playPopper() {
    if (!this.sfxEnabled || !this.unlock()) return;
    this.playCrackerPop();
    const now = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      this.playSparkleTick(now + 0.04 + i * 0.045, 0.05);
    }
  }

  // Midnight countdown tick
  playTick(isFinal = false) {
    if (!this.sfxEnabled || !this.unlock()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = isFinal ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isFinal ? 880 : 520, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(isFinal ? 0.16 : 0.1, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + (isFinal ? 0.65 : 0.18));
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  // Fuse sizzle while holding button
  playFuseTick() {
    if (!this.sfxEnabled || !this.unlock()) return;
    this.playSparkleTick(this.ctx.currentTime, 0.042);
  }
}

export const sound = new SoundEngine();
