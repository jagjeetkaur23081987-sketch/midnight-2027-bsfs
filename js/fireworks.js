// ============================================================================
// fireworks.js — Cinematic Midnight Sky, Physics Fireworks, Sky Lanterns,
// Sparkler Trails, Particle Text, Confetti Cannons & Skyline Water Reflection
// ============================================================================

import { sound } from './audio.js';

const PALETTES = [
  ['#fff4cc', '#f7d57e', '#ffae42', '#ff7b54'], // Champagne Gold
  ['#fff0f5', '#ff9eb0', '#ff5d8f', '#f7d57e'], // Rose Gold
  ['#e8fff9', '#7ee8cf', '#48bfe3', '#fff4cc'], // Aurora Mint
  ['#fff5e6', '#ffcb77', '#fe6d73', '#ff9f1c'], // Marigold Ember
  ['#f4e8ff', '#d0a2ff', '#ff9eb0', '#fff7d6'], // Velvet Lavender
  ['#ffffff', '#ffe082', '#ff6b6b', '#ffd1dc']  // Festival Classic
];

const LANTERN_COLORS = {
  amber: { core: '#fff7d1', mid: '#ffc451', edge: '#d96b27', glow: 'rgba(255,190,75,0.42)' },
  rose: { core: '#fff0f4', mid: '#ff95aa', edge: '#c44569', glow: 'rgba(255,123,150,0.40)' },
  peach: { core: '#fff4e4', mid: '#ffad75', edge: '#d15a38', glow: 'rgba(255,148,96,0.40)' },
  pearl: { core: '#ffffff', mid: '#d8e0ff', edge: '#7482c4', glow: 'rgba(180,200,255,0.38)' },
  mint: { core: '#eefff9', mid: '#7ce8cf', edge: '#248277', glow: 'rgba(110,232,205,0.38)' }
};

export class SkyEngine {
  constructor(canvas, flashEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.flashEl = flashEl;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.horizonY = this.height * 0.87;

    this.stars = [];
    this.shootingStars = [];
    this.rockets = [];
    this.particles = [];
    this.confetti = [];
    this.smoke = [];
    this.paperBits = [];
    this.lanterns = [];
    this.buildings = [];
    this.textParticles = [];

    this.mode = 'chrysanthemum';
    this.isDrawing = false;
    this.lastDrawPos = null;
    this.ambientGlow = { r: 247, g: 213, b: 126, alpha: 0 };
    this.time = 0;
    this.autoTimer = 0;
    this.autoActive = false;

    this.resize();
    this._initStars();
    this._initSkyline();
    this._bindEvents();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.horizonY = Math.round(this.height * 0.87);
    this._initSkyline();
    if (!this.stars.length) this._initStars();
  }

  _initStars() {
    const count = Math.min(220, Math.floor((this.width * this.height) / 5600));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * (this.horizonY * 0.94),
      r: 0.5 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 2.2,
      hue: Math.random() > 0.7 ? '#ffe8b5' : Math.random() > 0.45 ? '#ffd9e1' : '#eef2ff'
    }));
  }

  _initSkyline() {
    const buildings = [];
    let x = -10;
    while (x < this.width + 20) {
      const w = 26 + Math.random() * 54;
      const h = 24 + Math.random() * (this.height * 0.14);
      const hasSpire = Math.random() > 0.78;
      const windows = [];
      const cols = Math.max(2, Math.floor((w - 10) / 10));
      const rows = Math.max(1, Math.floor((h - 14) / 12));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() > 0.56) {
            windows.push({
              ox: 6 + c * 10,
              oy: 8 + r * 12,
              warm: Math.random() > 0.3,
              twinkle: Math.random() * 10
            });
          }
        }
      }
      buildings.push({ x, w, h, hasSpire, windows });
      x += w - 3 + Math.random() * 6;
    }
    this.buildings = buildings;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    const pointerDown = (x, y) => {
      sound.unlock();
      if (this.mode === 'sparkler') {
        this.isDrawing = true;
        this.lastDrawPos = { x, y };
        this.spawnSparklerBurst(x, y, 10);
        return;
      }
      this.launchRocket(x, y, this.mode);
    };

    const pointerMove = (x, y) => {
      if (this.mode === 'sparkler' && this.isDrawing) {
        this.spawnSparklerTrail(this.lastDrawPos, { x, y });
        this.lastDrawPos = { x, y };
        if (Math.random() > 0.7) sound.playFuseTick();
      } else if (Math.random() > 0.62) {
        // Gentle golden stardust following cursor
        this.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.7,
          vy: (Math.random() - 0.5) * 0.7 + 0.3,
          alpha: 0.75,
          decay: 0.032,
          color: Math.random() > 0.4 ? '#f7d57e' : '#ff9eb0',
          size: 1 + Math.random() * 1.4,
          gravity: 0.015,
          drag: 0.96,
          trail: []
        });
      }
    };

    const pointerUp = () => {
      this.isDrawing = false;
      this.lastDrawPos = null;
    };

    this.canvas.addEventListener('mousedown', (e) => pointerDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => pointerMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', pointerUp);

    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        const t = e.touches[0];
        if (t) pointerDown(t.clientX, t.clientY);
      },
      { passive: true }
    );
    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        const t = e.touches[0];
        if (t && this.mode === 'sparkler') {
          e.preventDefault();
          pointerMove(t.clientX, t.clientY);
        }
      },
      { passive: false }
    );
    window.addEventListener('touchend', pointerUp);
  }

  setMode(mode) {
    this.mode = mode;
  }

  setAutoShow(active) {
    this.autoActive = active;
  }

  seedLanterns(wishes) {
    this.lanterns = [];
    wishes.forEach((w, idx) => {
      this.addLantern(w, {
        y: this.horizonY * (0.22 + (idx % 5) * 0.14) + Math.random() * 40,
        x: this.width * (0.1 + ((idx * 0.21) % 0.8)) + (Math.random() - 0.5) * 50
      });
    });
  }

  addLantern(wish, startPos = null) {
    const colorKey = LANTERN_COLORS[wish.color] ? wish.color : 'amber';
    this.lanterns.push({
      x: startPos ? startPos.x : this.width * (0.15 + Math.random() * 0.7),
      y: startPos ? startPos.y : this.horizonY - 12,
      scale: 0.72 + Math.random() * 0.48,
      vy: 0.22 + Math.random() * 0.24,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.6 + Math.random() * 0.7,
      color: LANTERN_COLORS[colorKey],
      emoji: wish.emoji || '✨',
      label: (wish.text || '').slice(0, 18)
    });
    if (this.lanterns.length > 26) {
      this.lanterns.shift();
    }
  }

  launchRocket(targetX, targetY, style = 'chrysanthemum', playAudio = true) {
    const clampedY = Math.min(Math.max(targetY, this.height * 0.09), this.horizonY * 0.78);
    const startX = targetX + (Math.random() - 0.5) * 140;
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const dx = targetX - startX;
    const dy = clampedY - this.horizonY;
    const dist = Math.hypot(dx, dy);
    const speed = 11.5 + Math.random() * 3.5;

    this.rockets.push({
      x: startX,
      y: this.horizonY,
      tx: targetX,
      ty: clampedY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      style,
      palette,
      trail: []
    });

    if (playAudio && Math.random() > 0.15) {
      sound.playLaunch();
    }
  }

  explode(x, y, style, palette) {
    const mainColor = palette[1];
    this._pulseSky(mainColor, style === 'willow' ? 0.28 : 0.22);
    sound.playBoom(style === 'willow' ? 1.15 : 0.92);

    if (style === 'heart') {
      const count = 90;
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speed = 0.28 + Math.random() * 0.06;
        this.particles.push({
          x,
          y,
          vx: hx * speed,
          vy: hy * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.005,
          color: i % 3 === 0 ? '#fff0f5' : i % 2 === 0 ? '#ff6b8b' : '#f7d57e',
          size: 2.4 + Math.random() * 1.4,
          gravity: 0.032,
          drag: 0.968,
          trail: []
        });
      }
      return;
    }

    if (style === 'saturn') {
      // Inner core sphere
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.1 + Math.random() * 2.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          decay: 0.014,
          color: palette[0],
          size: 2.2,
          gravity: 0.04,
          drag: 0.96,
          trail: []
        });
      }
      // Tilted ring
      const tilt = (Math.random() - 0.5) * 0.85;
      const ringCount = 66;
      for (let i = 0; i < ringCount; i++) {
        const a = (i / ringCount) * Math.PI * 2;
        const rx = Math.cos(a) * 6.4;
        const ry = Math.sin(a) * 2.2;
        const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
        const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
        this.particles.push({
          x,
          y,
          vx,
          vy,
          alpha: 1,
          decay: 0.011,
          color: i % 2 === 0 ? palette[1] : palette[2],
          size: 2.3,
          gravity: 0.03,
          drag: 0.97,
          trail: []
        });
      }
      return;
    }

    if (style === 'willow') {
      const count = 95;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.4 + Math.random() * 5.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 0.6,
          alpha: 1,
          decay: 0.0072 + Math.random() * 0.0038,
          color: i % 4 === 0 ? '#fff6cf' : '#f7c95d',
          size: 1.9 + Math.random() * 1.1,
          gravity: 0.088,
          drag: 0.972,
          trail: [],
          maxTrail: 9
        });
      }
      return;
    }

    // Classic lush Chrysanthemum
    const count = 100 + Math.floor(Math.random() * 30);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.09;
      const layer = Math.random() > 0.3 ? 1 : 0.55;
      const sp = (2.6 + Math.random() * 4.4) * layer;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.007,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 1.8 + Math.random() * 1.7,
        gravity: 0.055,
        drag: 0.966,
        trail: [],
        maxTrail: 5,
        twinkle: Math.random() > 0.62
      });
    }
  }

  spawnSparklerTrail(from, to) {
    if (!from) return;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.min(18, Math.floor(dist / 4)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5 + 0.4,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.012,
        color: Math.random() > 0.3 ? '#fff3bd' : '#ffae42',
        size: 2.2 + Math.random() * 1.6,
        gravity: 0.04,
        drag: 0.95,
        trail: []
      });
    }
  }

  spawnSparklerBurst(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 3.8;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: 0.025 + Math.random() * 0.02,
        color: i % 2 === 0 ? '#fff6cf' : '#ff9b42',
        size: 2 + Math.random() * 1.5,
        gravity: 0.07,
        drag: 0.94,
        trail: []
      });
    }
  }

  // Triggered by the red pataka garland cracker chain
  spawnCrackerBurst(x, y) {
    this._pulseSky('#ff9d5c', 0.14);
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.2 + Math.random() * 6.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: 0.032 + Math.random() * 0.022,
        color: Math.random() > 0.35 ? '#ffd470' : '#ff5252',
        size: 2 + Math.random() * 1.6,
        gravity: 0.09,
        drag: 0.93,
        trail: []
      });
    }
    // Flying red paper wrapper bits
    for (let i = 0; i < 8; i++) {
      this.paperBits.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 9,
        vy: -2 - Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 3,
        alpha: 1,
        color: Math.random() > 0.25 ? '#e63946' : '#f7d57e'
      });
    }
    // Soft white smoke puff
    this.smoke.push({
      x,
      y,
      r: 12 + Math.random() * 14,
      vr: 0.9,
      vy: -0.6 - Math.random() * 0.6,
      vx: (Math.random() - 0.5) * 0.7,
      alpha: 0.28
    });
  }

  // Confetti cannons from bottom corners or center
  fireConfetti(count = 130, origin = 'corners') {
    sound.playPopper();
    const colors = ['#f7d57e', '#fff4cc', '#ff7b8a', '#ffae42', '#7ee8cf', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const fromLeft = origin === 'corners' ? i % 2 === 0 : false;
      const sx = origin === 'center' ? this.width / 2 : fromLeft ? 20 : this.width - 20;
      const sy = origin === 'center' ? this.height * 0.48 : this.height * 0.88;
      const angle =
        origin === 'center'
          ? Math.random() * Math.PI * 2
          : fromLeft
          ? -Math.PI * (0.2 + Math.random() * 0.28)
          : -Math.PI * (0.52 + Math.random() * 0.28);
      const sp = origin === 'center' ? 4 + Math.random() * 10 : 9 + Math.random() * 12;

      this.confetti.push({
        x: sx,
        y: sy,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * Math.PI,
        vtilt: 0.08 + Math.random() * 0.14,
        alpha: 1
      });
    }
  }

  // Grand multi-wave choreographed fireworks finale
  launchFinale() {
    const styles = ['chrysanthemum', 'willow', 'heart', 'saturn', 'chrysanthemum'];
    const total = 14;
    for (let i = 0; i < total; i++) {
      setTimeout(() => {
        const tx = this.width * (0.1 + Math.random() * 0.8);
        const ty = this.horizonY * (0.16 + Math.random() * 0.42);
        this.launchRocket(tx, ty, styles[i % styles.length], true);
      }, i * 190);
    }
    setTimeout(() => this.fireConfetti(140, 'corners'), 1200);
  }

  // Sample offscreen text and burst shimmering golden sky letters
  spellText(rawText) {
    const text = (rawText || '2027').trim().toUpperCase().slice(0, 12);
    if (!text) return;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d');
    const fontSize = Math.min(130, Math.max(46, Math.floor((this.width * 0.78) / Math.max(3.8, text.length * 0.72))));
    off.width = Math.min(this.width, Math.max(420, Math.floor(text.length * fontSize * 0.9)));
    off.height = Math.ceil(fontSize * 1.55);

    octx.font = `800 ${fontSize}px "Fraunces", Georgia, serif`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = '#fff';
    octx.fillText(text, off.width / 2, off.height / 2);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const gap = this.width < 600 ? 5 : 6;
    const centerX = this.width / 2;
    const centerY = this.height * 0.25;

    sound.playBoom(1.1);
    this._pulseSky('#f7d57e', 0.34);

    for (let y = 0; y < off.height; y += gap) {
      for (let x = 0; x < off.width; x += gap) {
        if (img[(y * off.width + x) * 4 + 3] > 140) {
          const tx = centerX + (x - off.width / 2);
          const ty = centerY + (y - off.height / 2);
          this.textParticles.push({
            x: centerX + (Math.random() - 0.5) * 90,
            y: centerY + 30 + (Math.random() - 0.5) * 40,
            tx,
            ty,
            color: Math.random() > 0.25 ? '#ffe79e' : '#ff9eb0',
            size: 1.9 + Math.random() * 1.3,
            life: 0,
            maxLife: 195 + Math.random() * 45
          });
        }
      }
    }
  }

  _pulseSky(hex, strength = 0.25) {
    if (this.flashEl) {
      this.flashEl.style.opacity = String(Math.min(0.45, strength));
      setTimeout(() => {
        if (this.flashEl) this.flashEl.style.opacity = '0';
      }, 95);
    }
    const clean = hex.replace('#', '');
    if (clean.length === 6) {
      this.ambientGlow = {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
        alpha: Math.min(0.32, strength * 1.1)
      };
    }
  }

  _loop() {
    this.time += 0.016;
    const ctx = this.ctx;

    // 1. Deep rich midnight gradient sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.horizonY);
    skyGrad.addColorStop(0, '#04040e');
    skyGrad.addColorStop(0.55, '#0b0c22');
    skyGrad.addColorStop(0.88, '#1b1126');
    skyGrad.addColorStop(1, '#2c1727');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle exploding firework sky glow
    if (this.ambientGlow.alpha > 0.005) {
      const g = ctx.createRadialGradient(
        this.width / 2,
        this.height * 0.34,
        10,
        this.width / 2,
        this.height * 0.34,
        this.width * 0.72
      );
      g.addColorStop(0, `rgba(${this.ambientGlow.r},${this.ambientGlow.g},${this.ambientGlow.b},${this.ambientGlow.alpha})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.width, this.horizonY);
      this.ambientGlow.alpha *= 0.94;
    }

    // 2. Twinkling stars + occasional shooting star
    this._drawStars(ctx);

    // 3. Soft crescent moon glow
    this._drawMoon(ctx);

    // 4. Floating Sky Lanterns
    this._updateAndDrawLanterns(ctx);

    // 5. Auto ambient background show
    if (this.autoActive) {
      this.autoTimer += 1;
      if (this.autoTimer > 125) {
        this.autoTimer = 0;
        const styles = ['chrysanthemum', 'willow', 'saturn', 'heart'];
        this.launchRocket(
          this.width * (0.14 + Math.random() * 0.72),
          this.horizonY * (0.18 + Math.random() * 0.38),
          styles[Math.floor(Math.random() * styles.length)],
          false
        );
      }
    }

    // 6. Smoke puffs (behind sparks)
    this._updateAndDrawSmoke(ctx);

    // 7. Rockets
    this._updateAndDrawRockets(ctx);

    // 8. Firework & sparkler particles
    this._updateAndDrawParticles(ctx);

    // 9. Particle sky text
    this._updateAndDrawTextParticles(ctx);

    // 10. Flying red paper bits from patakas
    this._updateAndDrawPaper(ctx);

    // 11. Water reflections & city skyline silhouette
    this._drawWaterReflection(ctx);
    this._drawSkyline(ctx);

    // 12. Foreground Confetti ribbons
    this._updateAndDrawConfetti(ctx);

    requestAnimationFrame(this._loop);
  }

  _drawStars(ctx) {
    for (const s of this.stars) {
      const a = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Shooting star
    if (Math.random() < 0.004 && this.shootingStars.length < 2) {
      this.shootingStars.push({
        x: Math.random() * this.width * 0.75,
        y: Math.random() * this.height * 0.28,
        vx: 7 + Math.random() * 4,
        vy: 3.5 + Math.random() * 2,
        life: 0,
        maxLife: 45
      });
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life++;
      const alpha = 1 - st.life / st.maxLife;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 11, st.y - st.vy * 11);
      grad.addColorStop(0, `rgba(255,244,214,${alpha})`);
      grad.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 11, st.y - st.vy * 11);
      ctx.stroke();
      if (st.life >= st.maxLife) this.shootingStars.splice(i, 1);
    }
  }

  _drawMoon(ctx) {
    const mx = this.width * 0.82;
    const my = this.height * 0.17;
    const glow = ctx.createRadialGradient(mx, my, 12, mx, my, 108);
    glow.addColorStop(0, 'rgba(255, 244, 204, 0.24)');
    glow.addColorStop(1, 'rgba(255, 244, 204, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#070817';
    ctx.beginPath();
    ctx.arc(mx + 9, my - 5, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  _updateAndDrawLanterns(ctx) {
    for (const l of this.lanterns) {
      l.y -= l.vy;
      l.swayPhase += 0.014 * l.swaySpeed;
      const sx = l.x + Math.sin(l.swayPhase) * 18;
      if (l.y < -50) {
        l.y = this.horizonY + 12;
        l.x = this.width * (0.1 + Math.random() * 0.8);
      }

      const r = 13 * l.scale;
      const glow = ctx.createRadialGradient(sx, l.y, 1, sx, l.y, r * 3.1);
      glow.addColorStop(0, l.color.glow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, l.y, r * 3.1, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(sx, l.y + r * 0.4, 1, sx, l.y, r * 1.15);
      body.addColorStop(0, l.color.core);
      body.addColorStop(0.55, l.color.mid);
      body.addColorStop(1, l.color.edge);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(sx - r * 0.62, l.y - r * 0.82, r * 1.24, r * 1.55, [r * 0.6, r * 0.6, r * 0.25, r * 0.25]);
      ctx.fill();
    }
  }

  _updateAndDrawSmoke(ctx) {
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.x += s.vx;
      s.y += s.vy;
      s.r += s.vr;
      s.alpha -= 0.0055;
      if (s.alpha <= 0) {
        this.smoke.splice(i, 1);
        continue;
      }
      const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(220,210,205,${s.alpha})`);
      g.addColorStop(1, 'rgba(220,210,205,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _updateAndDrawRockets(ctx) {
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      // Glowing tail
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const ratio = t / r.trail.length;
        ctx.globalAlpha = ratio * 0.72;
        ctx.fillStyle = r.palette[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.2 + ratio * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (Math.hypot(r.tx - r.x, r.ty - r.y) < 16 || r.y <= r.ty) {
        this.explode(r.x, r.y, r.style, r.palette);
        this.rockets.splice(i, 1);
      }
    }
  }

  _updateAndDrawParticles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.maxTrail) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();
      }

      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0.02) {
        this.particles.splice(i, 1);
        continue;
      }

      const twinkle = p.twinkle ? (Math.random() > 0.3 ? 1 : 0.25) : 1;
      const alpha = p.alpha * twinkle;

      if (p.trail && p.trail.length > 1) {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = p.size * 0.7;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) ctx.lineTo(p.trail[k].x, p.trail[k].y);
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _updateAndDrawTextParticles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.textParticles.length - 1; i >= 0; i--) {
      const tp = this.textParticles[i];
      tp.life++;
      tp.x += (tp.tx - tp.x) * 0.09;
      tp.y += (tp.ty - tp.y) * 0.09;
      const drift = tp.life > 140 ? (tp.life - 140) * 0.04 : 0;
      const alpha = tp.life < 20 ? tp.life / 20 : Math.max(0, 1 - (tp.life - 130) / (tp.maxLife - 130));
      ctx.globalAlpha = alpha * (0.75 + 0.25 * Math.sin(this.time * 14 + i));
      ctx.fillStyle = tp.color;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y + drift, tp.size, 0, Math.PI * 2);
      ctx.fill();
      if (tp.life >= tp.maxLife) this.textParticles.splice(i, 1);
    }
    ctx.restore();
  }

  _updateAndDrawPaper(ctx) {
    for (let i = this.paperBits.length - 1; i >= 0; i--) {
      const b = this.paperBits[i];
      b.vy += 0.14;
      b.vx *= 0.98;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.alpha -= 0.012;
      if (b.alpha <= 0 || b.y > this.height + 20) {
        this.paperBits.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
  }

  _drawWaterReflection(ctx) {
    const waterH = this.height - this.horizonY;
    const wg = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
    wg.addColorStop(0, '#190f24');
    wg.addColorStop(1, '#04040c');
    ctx.fillStyle = wg;
    ctx.fillRect(0, this.horizonY, this.width, waterH);

    // Subtle shimmer of active ambient glow in water
    if (this.ambientGlow.alpha > 0.01) {
      const rg = ctx.createRadialGradient(
        this.width / 2,
        this.horizonY + waterH * 0.2,
        10,
        this.width / 2,
        this.horizonY + waterH * 0.2,
        this.width * 0.55
      );
      rg.addColorStop(0, `rgba(${this.ambientGlow.r},${this.ambientGlow.g},${this.ambientGlow.b},${this.ambientGlow.alpha * 0.85})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, this.horizonY, this.width, waterH);
    }

    // Horizon line ripples
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.14)';
    ctx.lineWidth = 1;
    for (let y = this.horizonY + 8; y < this.height; y += 11) {
      const wave = Math.sin(this.time * 2.2 + y * 0.25) * 18;
      ctx.beginPath();
      ctx.moveTo(this.width * 0.18 + wave, y);
      ctx.lineTo(this.width * 0.82 - wave, y);
      ctx.stroke();
    }
  }

  _drawSkyline(ctx) {
    ctx.fillStyle = '#070613';
    for (const b of this.buildings) {
      const top = this.horizonY - b.h;
      ctx.fillRect(b.x, top, b.w, b.h + 2);
      if (b.hasSpire) {
        ctx.fillRect(b.x + b.w / 2 - 1.5, top - 18, 3, 18);
      }
      for (const win of b.windows) {
        const flicker = 0.5 + 0.5 * Math.sin(this.time * 0.8 + win.twinkle);
        ctx.fillStyle = win.warm
          ? `rgba(255, 214, 130, ${0.28 + flicker * 0.28})`
          : `rgba(255, 160, 175, ${0.2 + flicker * 0.2})`;
        ctx.fillRect(b.x + win.ox, top + win.oy, 4, 5);
      }
      ctx.fillStyle = '#070613';
    }
  }

  _updateAndDrawConfetti(ctx) {
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.vy += 0.22;
      c.vx *= 0.99;
      c.x += c.vx + Math.sin(c.tilt) * 1.1;
      c.y += c.vy;
      c.tilt += c.vtilt;
      if (c.y > this.height + 30) {
        this.confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.tilt);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, (-c.h / 2) * Math.cos(c.tilt * 2), c.w, c.h * Math.max(0.25, Math.abs(Math.cos(c.tilt * 2))));
      ctx.restore();
    }
  }
}
