// ============================================================================
// scratch.js — Realistic Holographic Gold Foil Scratch-Off Card Controller
// Supports mouse + touch, detects % cleared, bursts away cleanly at 44%+
// ============================================================================

export function attachScratchCard(canvas, { onReveal, label = 'SCRATCH HERE ✦' } = {}) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let isDown = false;
  let revealed = false;
  let lastPoint = null;
  let strokeCount = 0;

  function paintFoil() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(220, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;
    revealed = false;
    strokeCount = 0;

    ctx.globalCompositeOperation = 'source-over';

    // Metallic champagne-gold gradient foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89b3c');
    grad.addColorStop(0.28, '#f8e29b');
    grad.addColorStop(0.5, '#d6a545');
    grad.addColorStop(0.75, '#fff1bf');
    grad.addColorStop(1, '#b67c2c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle holographic sheen diagonal stripes
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffffff';
    for (let x = -h; x < w + h; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 10, 0);
      ctx.lineTo(x + 10 - h * 0.55, h);
      ctx.lineTo(x - h * 0.55, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Fine foil glitter specks
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(130,85,18,0.28)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    // Center embossed stamp text
    ctx.fillStyle = 'rgba(54, 34, 8, 0.72)';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 - 8);
    ctx.font = 'italic 500 15px "Fraunces", Georgia, serif';
    ctx.fillStyle = 'rgba(54, 34, 8, 0.58)';
    ctx.fillText('drag or rub to reveal', w / 2, h / 2 + 16);
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function scratchTo(pt) {
    if (revealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 44;

    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(pt.x, pt.y);
    } else {
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    }
    ctx.stroke();
    lastPoint = pt;
    strokeCount++;

    if (strokeCount % 6 === 0) {
      checkCleared();
    }
  }

  function checkCleared() {
    if (revealed) return;
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    const step = 16;
    for (let i = 3; i < data.length; i += 4 * step) {
      total++;
      if (data[i] < 120) cleared++;
    }
    if (cleared / total > 0.42) {
      reveal();
    }
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    canvas.parentElement?.classList.add('is-revealed');
    onReveal?.(canvas);
  }

  const onDown = (e) => {
    isDown = true;
    lastPoint = null;
    scratchTo(getPos(e));
  };
  const onMove = (e) => {
    if (!isDown || revealed) return;
    e.preventDefault();
    scratchTo(getPos(e));
  };
  const onUp = () => {
    isDown = false;
    lastPoint = null;
    if (!revealed) checkCleared();
  };

  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, { passive: true });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onUp);

  paintFoil();

  return {
    reset: () => {
      canvas.parentElement?.classList.remove('is-revealed');
      paintFoil();
    },
    reveal,
    isRevealed: () => revealed
  };
}
