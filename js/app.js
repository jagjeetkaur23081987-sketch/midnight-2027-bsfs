// ============================================================================
// app.js — Orchestrates MIDNIGHT 2027 scenes, fuse gate, live countdown,
// red cracker garland, polaroids, sky lanterns, scratch-offs, toast & sharing
// ============================================================================

import { AWARDS, DEFAULT_CONFIG, PACT_ITEMS, POLAROIDS, encodeShareConfig, loadState, saveState } from './data.js';
import { sound } from './audio.js';
import { SkyEngine } from './fireworks.js';
import { attachScratchCard } from './scratch.js';

const state = loadState();
const sky = new SkyEngine(document.getElementById('skyCanvas'), document.getElementById('skyFlash'));

// Cache DOM refs
const gateOverlay = document.getElementById('gateOverlay');
const igniteBtn = document.getElementById('igniteBtn');
const igniteArc = document.getElementById('igniteArc');
const quickEnterBtn = document.getElementById('quickEnterBtn');
const gateSoundBtn = document.getElementById('gateSoundBtn');
const soundBtn = document.getElementById('soundBtn');
const ambientBtn = document.getElementById('ambientBtn');
const soundIcon = document.getElementById('soundIcon');
const toastBanner = document.getElementById('toastBanner');
const midnightOverlay = document.getElementById('midnightOverlay');
const midnightNumber = document.getElementById('midnightNumber');
const midnightSub = document.getElementById('midnightSub');
const crackerStage = document.getElementById('crackerStage');

let currentScene = 'sky';
let scratchControllers = [];
let toastTimer = null;

// Seed sky lanterns immediately so the opening sky feels alive
sky.seedLanterns(state.wishes);

// ==================== STRICT 12:00 AM IST TIME-LOCK ====================
const UNLOCK_AT_MS = new Date('2027-01-01T00:00:00+05:30').getTime();
const timeLockScreen = document.getElementById('timeLockScreen');
const tlDaysWrap = document.getElementById('tlDaysWrap');
const tlDaysSep = document.getElementById('tlDaysSep');
const tlDays = document.getElementById('tlDays');
const tlHours = document.getElementById('tlHours');
const tlMins = document.getElementById('tlMins');
const tlSecs = document.getElementById('tlSecs');
const tlNote = document.getElementById('tlNote');

let timeUnlocked = false;
let timeLockTimer = null;

function releaseTimeLock(autoGrandOpen = false) {
  if (timeUnlocked) return;
  timeUnlocked = true;
  clearInterval(timeLockTimer);
  document.body.classList.remove('time-locked');
  document.title = `MIDNIGHT 2027 — For ${state.config.squadName}`;
  sky.resize();
  sky.setAutoShow(true);

  if (autoGrandOpen) {
    // Watching it strike 12:00 AM launches straight into the fireworks celebration!
    setTimeout(() => {
      unlockExperience();
      triggerCrackerChain(18);
    }, 350);
  }
}

function tickTimeLock() {
  const diff = UNLOCK_AT_MS - Date.now();
  if (diff <= 0) {
    // If they waited for midnight live, auto-celebrate; if arriving later, show the ignition gate
    const waitedLive = timeLockTimer !== null;
    releaseTimeLock(waitedLive);
    return;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const showDays = days > 0;
  tlDaysWrap.hidden = !showDays;
  tlDaysSep.hidden = !showDays;
  tlDays.textContent = String(days).padStart(2, '0');
  tlHours.textContent = String(hours).padStart(2, '0');
  tlMins.textContent = String(mins).padStart(2, '0');
  tlSecs.textContent = String(secs).padStart(2, '0');

  if (diff <= 60000) {
    timeLockScreen.classList.add('is-final-minute');
    tlNote.textContent = diff <= 10000 ? 'GET READY… CELEBRATION INCOMING!! 🎆' : 'Final minute! Turn your sound ON right now 🔊';
  } else {
    timeLockScreen.classList.remove('is-final-minute');
  }
}

// Run immediately before showing anything
if (Date.now() >= UNLOCK_AT_MS) {
  releaseTimeLock(false);
} else {
  document.title = 'Locked Until 12:00 AM ✨';
  tickTimeLock();
  timeLockTimer = setInterval(tickTimeLock, 250);
}

function showToast(message) {
  toastBanner.textContent = message;
  toastBanner.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBanner.classList.remove('is-visible'), 2600);
}

// ==================== PERSONALIZATION SYNC ====================
function applyPersonalization() {
  const { squadName, fromName, letter } = state.config;
  document.getElementById('gateSquadName').textContent = squadName;
  document.getElementById('gateFromLine').textContent = `from ${fromName}`;
  document.getElementById('heroSquadName').textContent = squadName.toUpperCase();
  document.getElementById('heroFromTag').textContent = `WITH LOVE FROM ${fromName.toUpperCase()}`;
  document.getElementById('letterSalutation').textContent = `Dear ${squadName},`;
  document.getElementById('letterBody').textContent = letter;
  document.getElementById('letterSign').textContent = `— ${fromName}`;
  if (timeUnlocked) {
    document.title = `MIDNIGHT 2027 — For ${squadName}`;
  }
}

applyPersonalization();

// ==================== OPENING FUSE IGNITION GATE ====================
const ARC_LENGTH = 452.4;
let holdRaf = null;
let holdStart = 0;
let unlocked = false;
let lastFuseTick = 0;
const HOLD_MS = 1150;

function unlockExperience() {
  if (unlocked) return;
  unlocked = true;
  cancelAnimationFrame(holdRaf);
  sound.unlock();
  document.body.classList.remove('locked');
  gateOverlay.classList.add('is-unlocked');

  // Grand opening burst!
  sky.launchFinale();
  setTimeout(() => sky.spellText('2027'), 650);
  showToast(`Happy New Year 2027, ${state.config.squadName}! 🎆`);
}

function startHold() {
  if (unlocked) return;
  sound.unlock();
  holdStart = performance.now();
  igniteBtn.classList.add('is-holding');

  const tick = (now) => {
    const progress = Math.min(1, (now - holdStart) / HOLD_MS);
    igniteArc.style.strokeDashoffset = String(ARC_LENGTH * (1 - progress));
    if (now - lastFuseTick > 75) {
      lastFuseTick = now;
      sound.playFuseTick();
    }
    if (progress >= 1) {
      unlockExperience();
    } else {
      holdRaf = requestAnimationFrame(tick);
    }
  };
  holdRaf = requestAnimationFrame(tick);
}

function cancelHold() {
  if (unlocked) return;
  cancelAnimationFrame(holdRaf);
  igniteBtn.classList.remove('is-holding');
  igniteArc.style.strokeDashoffset = String(ARC_LENGTH);
}

igniteBtn.addEventListener('mousedown', startHold);
igniteBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startHold(); }, { passive: false });
window.addEventListener('mouseup', cancelHold);
window.addEventListener('touchend', cancelHold);
quickEnterBtn.addEventListener('click', unlockExperience);

// ==================== AUDIO TOGGLES ====================
function updateSoundUI() {
  soundIcon.textContent = sound.sfxEnabled ? '🔊' : '🔇';
  soundBtn.classList.toggle('is-active', sound.sfxEnabled);
  gateSoundBtn.textContent = `Sound: ${sound.sfxEnabled ? 'ON' : 'OFF'}`;
}

soundBtn.addEventListener('click', () => {
  sound.unlock();
  const on = sound.toggleSfx();
  updateSoundUI();
  showToast(on ? 'Sound effects ON 🔊' : 'Sound effects muted 🔇');
});

gateSoundBtn.addEventListener('click', () => {
  sound.unlock();
  sound.toggleSfx();
  updateSoundUI();
});

ambientBtn.addEventListener('click', () => {
  const on = sound.toggleAmbient();
  ambientBtn.classList.toggle('is-active', on);
  showToast(on ? 'Midnight ambient vibe ON ♫' : 'Ambient vibe paused');
});

// ==================== SCENE NAVIGATION ====================
function gotoScene(name) {
  if (name === currentScene) return;
  currentScene = name;

  document.querySelectorAll('.scene').forEach((sec) => {
    sec.classList.toggle('is-active', sec.dataset.scene === name);
    if (sec.dataset.scene === name) sec.scrollTop = 0;
  });

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.goto === name);
  });

  // Celebratory mini rocket when hopping between chapters
  if (name === 'sky') {
    sky.launchRocket(window.innerWidth * 0.5, window.innerHeight * 0.25, 'chrysanthemum', true);
  } else if (name === 'awards') {
    // Ensure foil canvases match rendered card widths
    requestAnimationFrame(() => {
      if (!scratchControllers.length) buildScratchCards();
    });
  }
}

document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => gotoScene(btn.dataset.goto));
});
document.getElementById('brandBtn').addEventListener('click', () => gotoScene('sky'));

// ==================== LIVE COUNTDOWN TO 2027 ====================
const TARGET_MIDNIGHT = new Date('2027-01-01T00:00:00+05:30');
let midnightTriggered = false;

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function updateCountdown() {
  const now = new Date();
  const diff = TARGET_MIDNIGHT.getTime() - now.getTime();
  const statusEl = document.getElementById('cdStatus');

  if (diff <= 0) {
    document.getElementById('cdDays').textContent = '00';
    document.getElementById('cdHours').textContent = '00';
    document.getElementById('cdMins').textContent = '00';
    document.getElementById('cdSecs').textContent = '00';
    statusEl.textContent = '🎉 IT IS OFFICIALLY 2027! HAPPY NEW YEAR!';
    if (!midnightTriggered && unlocked) {
      midnightTriggered = true;
      runMidnightSequence();
    }
    return;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  document.getElementById('cdDays').textContent = pad(days);
  document.getElementById('cdHours').textContent = pad(hours);
  document.getElementById('cdMins').textContent = pad(mins);
  document.getElementById('cdSecs').textContent = pad(secs);
  statusEl.textContent = diff < 3600000 ? 'FINAL HOUR BEFORE 2027 ✨' : 'COUNTING DOWN TO MIDNIGHT 2027';
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ==================== MIDNIGHT 3-2-1 CINEMATIC SIMULATION ====================
let sequenceRunning = false;
function runMidnightSequence() {
  if (sequenceRunning) return;
  sequenceRunning = true;
  gotoScene('sky');
  sound.unlock();
  midnightOverlay.classList.add('is-showing');

  const steps = [
    { num: '3', sub: 'Make a wish for the squad...', final: false },
    { num: '2', sub: 'Forget every 2026 stress...', final: false },
    { num: '1', sub: 'Light up the sky!!', final: false },
    { num: '2027', sub: `Happy New Year, ${state.config.squadName}! 🥂`, final: true }
  ];

  steps.forEach((step, idx) => {
    setTimeout(() => {
      midnightNumber.textContent = step.num;
      midnightSub.textContent = step.sub;
      midnightNumber.classList.remove('pop');
      void midnightNumber.offsetWidth;
      midnightNumber.classList.add('pop');
      sound.playTick(step.final);

      if (step.final) {
        sky.launchFinale();
        setTimeout(() => {
          midnightOverlay.classList.remove('is-showing');
          sky.spellText(state.config.skyWord || '2027');
          triggerCrackerChain(14);
          sequenceRunning = false;
        }, 1250);
      }
    }, idx * 950);
  });
}

document.getElementById('simulateMidnightBtn').addEventListener('click', runMidnightSequence);

// ==================== INTERACTIVE RED CRACKER CHAIN (PATAKA GARLAND) ====================
let crackerActive = false;
function triggerCrackerChain(count = 16) {
  if (crackerActive) return;
  crackerActive = true;
  sound.unlock();

  const garland = document.createElement('div');
  garland.className = 'cracker-garland';
  // Randomly left, center-left, or right side so hero stays readable
  const posChoices = ['14%', '86%', '50%'];
  garland.style.left = posChoices[Math.floor(Math.random() * posChoices.length)];

  const rope = document.createElement('div');
  rope.className = 'cracker-rope';
  garland.appendChild(rope);

  const nodes = [];
  for (let i = 0; i < count; i++) {
    const node = document.createElement('div');
    node.className = 'cracker-node';
    garland.appendChild(node);
    nodes.push(node);
  }
  crackerStage.appendChild(garland);

  // Burn bottom-up just like a real festive pataka string!
  let idx = nodes.length - 1;
  const stepPop = () => {
    if (idx < 0) {
      setTimeout(() => {
        garland.remove();
        crackerActive = false;
      }, 360);
      return;
    }
    const node = nodes[idx];
    const rect = node.getBoundingClientRect();
    node.classList.add('is-burning');
    setTimeout(() => {
      node.classList.remove('is-burning');
      node.classList.add('is-popped');
      sound.playCrackerPop();
      sky.spawnCrackerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }, 55);
    idx--;
    setTimeout(stepPop, 85 + Math.random() * 55);
  };
  stepPop();
  showToast('Crackling red pataka chain lit! 🧨');
}

document.getElementById('dropCrackerBtn').addEventListener('click', () => triggerCrackerChain(18));

document.getElementById('spellNameBtn').addEventListener('click', () => {
  sound.unlock();
  sky.spellText(state.config.skyWord || 'BESTIES');
  showToast(`Spelling "${state.config.skyWord || 'BESTIES'}" across the sky ✨`);
});

// ==================== FIREWORK MODE PICKER ====================
document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    sky.setMode(mode);
    document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
    if (mode === 'sparkler') {
      showToast('Sparkler mode! Drag anywhere on the sky to draw 🪄');
    } else {
      showToast(`${btn.querySelector('.mode-name').textContent} mode armed — tap the sky!`);
    }
  });
});

document.getElementById('finaleBtn').addEventListener('click', () => {
  sound.unlock();
  sky.launchFinale();
  showToast('GRAND FINALE BARRAGE!! 🔥');
});

// ==================== SCENE 2: POLAROID MEMORY WALL ====================
function renderPolaroids() {
  const grid = document.getElementById('polaroidGrid');
  grid.innerHTML = '';
  POLAROIDS.forEach((p) => {
    const imgSrc = state.photos[p.id] || p.art;
    const slot = document.createElement('div');
    slot.className = 'polaroid-slot';
    slot.style.setProperty('--tilt', `${p.tilt}deg`);
    slot.innerHTML = `
      <div class="polaroid-inner">
        <div class="polaroid-face polaroid-front">
          <span class="polaroid-pin" aria-hidden="true"></span>
          <div class="polaroid-art">
            <img src="${imgSrc}" alt="${p.caption}" style="object-position:${p.pos || 'center 22%'};" />
            <span class="polaroid-date">${p.date}</span>
          </div>
          <div class="polaroid-caption">${p.caption}</div>
          <div class="polaroid-tap-hint">Tap to flip ↻</div>
        </div>
        <div class="polaroid-face polaroid-back">
          <span class="polaroid-stamp">${p.stamp}</span>
          <p class="polaroid-note">“${p.note}”</p>
          <span class="polaroid-back-footer">Archive · ${p.date}</span>
        </div>
      </div>
    `;
    slot.addEventListener('click', () => {
      slot.classList.toggle('is-flipped');
      sound.playSparkleTick(sound.ctx ? sound.ctx.currentTime : 0, 0.04);
    });
    grid.appendChild(slot);
  });
}
renderPolaroids();

// ==================== SCENE 3: WISH SKY LANTERNS ====================
let selectedColor = 'amber';
let selectedEmoji = '✨';
const lanternPreview = document.getElementById('lanternPreview');
const wishInput = document.getElementById('wishInput');
const wishAuthor = document.getElementById('wishAuthor');

wishInput.addEventListener('input', () => {
  document.getElementById('lanternPreviewText').textContent = wishInput.value.trim() || 'More trips & less stress';
});

document.querySelectorAll('#lanternColors .cdot').forEach((dot) => {
  dot.addEventListener('click', () => {
    selectedColor = dot.dataset.color;
    lanternPreview.dataset.color = selectedColor;
    document.querySelectorAll('#lanternColors .cdot').forEach((d) => d.classList.toggle('is-active', d === dot));
  });
});

document.querySelectorAll('#lanternEmojis .echip').forEach((chip) => {
  chip.addEventListener('click', () => {
    selectedEmoji = chip.dataset.emoji;
    document.getElementById('lanternPreviewEmoji').textContent = selectedEmoji;
    document.querySelectorAll('#lanternEmojis .echip').forEach((c) => c.classList.toggle('is-active', c === chip));
  });
});

function renderWishes() {
  const pills = document.getElementById('wishPills');
  document.getElementById('lanternCount').textContent = String(state.wishes.length);
  pills.innerHTML = '';
  state.wishes
    .slice()
    .reverse()
    .slice(0, 10)
    .forEach((w) => {
      const span = document.createElement('span');
      span.className = 'wish-pill';
      span.innerHTML = `<span>${w.emoji || '✨'}</span><span>${w.text}</span><small>— ${w.author || 'Anon'}</small>`;
      pills.appendChild(span);
    });
}
renderWishes();

document.getElementById('lanternForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = wishInput.value.trim();
  if (!text) return;
  const author = wishAuthor.value.trim() || state.config.fromName || 'Bestie';
  const wish = { text, author, color: selectedColor, emoji: selectedEmoji };
  state.wishes.push(wish);
  saveState(state);
  sky.addLantern(wish);
  sound.playLanternChime();
  sky.spawnSparklerBurst(window.innerWidth * 0.5, window.innerHeight * 0.72, 24);
  renderWishes();
  wishInput.value = '';
  document.getElementById('lanternPreviewText').textContent = 'Sent into the sky!';
  showToast('Your 2027 lantern is floating upward! 🏮');
});

document.getElementById('burstLanternsBtn').addEventListener('click', () => {
  const bonus = [
    { text: 'Good vibes only', color: 'amber', emoji: '✨', author: '2027' },
    { text: 'Main character year', color: 'rose', emoji: '🔥', author: 'Us' },
    { text: 'Big wins incoming', color: 'mint', emoji: '💰', author: 'Squad' }
  ];
  bonus.forEach((w, i) => setTimeout(() => sky.addLantern(w), i * 260));
  sound.playLanternChime();
  showToast('3 bonus sky lanterns released! ✨');
});

// ==================== SCENE 4: SCRATCH-OFF SUPERLATIVES ====================
function updateScratchCount() {
  const revealed = scratchControllers.filter((c) => c.isRevealed()).length;
  document.getElementById('scratchCount').textContent = String(revealed);
  document.getElementById('scratchTotal').textContent = String(AWARDS.length);
}

function buildScratchCards() {
  const grid = document.getElementById('scratchGrid');
  grid.innerHTML = '';
  scratchControllers = [];

  AWARDS.forEach((a) => {
    const card = document.createElement('div');
    card.className = 'scratch-card';
    card.innerHTML = `
      <div class="scratch-reveal">
        <span class="scratch-emoji">${a.emoji}</span>
        <span class="scratch-category">${a.category}</span>
        <h3 class="scratch-title">${a.title}</h3>
        <p class="scratch-sub">${a.sub}</p>
      </div>
      <canvas class="scratch-canvas"></canvas>
    `;
    grid.appendChild(card);

    const canvas = card.querySelector('.scratch-canvas');
    const ctrl = attachScratchCard(canvas, {
      label: '✦ SCRATCH AWARD ✦',
      onReveal: (cv) => {
        const rect = cv.getBoundingClientRect();
        sky.spawnSparklerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
        sound.playLanternChime();
        updateScratchCount();
      }
    });
    scratchControllers.push(ctrl);
  });
  updateScratchCount();
}

document.getElementById('revealAllBtn').addEventListener('click', () => {
  scratchControllers.forEach((c) => c.reveal());
  sky.fireConfetti(70, 'center');
});

document.getElementById('resetScratchBtn').addEventListener('click', () => {
  scratchControllers.forEach((c) => c.reset());
  updateScratchCount();
});

// ==================== SCENE 5: CHAMPAGNE TOAST & FRIENDSHIP PACT ====================
document.getElementById('cheersCount').textContent = String(state.cheers);

function clinkGlasses() {
  const stage = document.getElementById('toastStage');
  stage.classList.remove('is-clinking');
  void stage.offsetWidth;
  stage.classList.add('is-clinking');

  state.cheers += 1;
  saveState(state);
  document.getElementById('cheersCount').textContent = String(state.cheers);

  sound.playClink();
  sky.fireConfetti(60, 'center');
  const rect = stage.getBoundingClientRect();
  sky.spawnSparklerBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.3, 28);
  setTimeout(() => stage.classList.remove('is-clinking'), 560);
  showToast(`CHEERS #${state.cheers}! To 2027 & forever! 🥂`);
}

document.getElementById('clinkBtn').addEventListener('click', clinkGlasses);
document.getElementById('confettiBtn').addEventListener('click', () => {
  sky.fireConfetti(140, 'corners');
  showToast('Confetti deployed!! 🎊');
});

function renderPact() {
  const list = document.getElementById('pactList');
  list.innerHTML = '';
  let checked = 0;
  PACT_ITEMS.forEach((item, idx) => {
    const isChecked = state.pact.includes(idx);
    if (isChecked) checked++;
    const li = document.createElement('li');
    li.className = `pact-item${isChecked ? ' is-checked' : ''}`;
    li.innerHTML = `
      <span class="pact-check">${isChecked ? '✓' : ''}</span>
      <span class="pact-text">${item}</span>
    `;
    li.addEventListener('click', () => {
      if (state.pact.includes(idx)) {
        state.pact = state.pact.filter((i) => i !== idx);
      } else {
        state.pact.push(idx);
        sound.playLanternChime();
      }
      saveState(state);
      renderPact();
      if (state.pact.length === PACT_ITEMS.length) {
        sky.launchFinale();
        showToast('OFFICIAL 2027 PACT SEALED!! 🥂🔥');
      }
    });
    list.appendChild(li);
  });
  document.getElementById('pactBadge').textContent = `${checked} / ${PACT_ITEMS.length} locked`;
}
renderPact();

// ==================== CUSTOMIZE & SHARE MODAL ====================
const customModal = document.getElementById('customModal');

function buildShareLink() {
  const encoded = encodeShareConfig(state.config);
  const url = `${window.location.origin}${window.location.pathname}#cfg=${encoded}`;
  document.getElementById('shareLinkInput').value = url;
  return url;
}

function renderPhotoEditors() {
  const list = document.getElementById('photoEditList');
  list.innerHTML = '';
  POLAROIDS.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'photo-edit-row';
    const hasCustom = Boolean(state.photos[p.id]);
    row.innerHTML = `
      <div class="photo-edit-info">${p.date} — ${p.caption} ${hasCustom ? '✅' : ''}</div>
      <div style="display:flex;gap:8px;align-items:center;">
        <label class="upload-label">
          Upload pic
          <input type="file" accept="image/*" hidden />
        </label>
        ${hasCustom ? `<button type="button" class="link-btn" data-clear="${p.id}">Reset</button>` : ''}
      </div>
    `;
    const fileInput = row.querySelector('input[type="file"]');
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.photos[p.id] = reader.result;
        saveState(state);
        renderPolaroids();
        renderPhotoEditors();
        showToast(`Updated "${p.caption}" photo! 📸`);
      };
      reader.readAsDataURL(file);
    });
    const clearBtn = row.querySelector('[data-clear]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        delete state.photos[p.id];
        saveState(state);
        renderPolaroids();
        renderPhotoEditors();
      });
    }
    list.appendChild(row);
  });
}

function openModal() {
  document.getElementById('cfgSquad').value = state.config.squadName;
  document.getElementById('cfgFrom').value = state.config.fromName;
  document.getElementById('cfgSkyWord').value = state.config.skyWord;
  document.getElementById('cfgLetter').value = state.config.letter;
  buildShareLink();
  renderPhotoEditors();
  customModal.hidden = false;
}

document.getElementById('customizeBtn').addEventListener('click', openModal);
document.getElementById('closeModalBtn').addEventListener('click', () => (customModal.hidden = true));
customModal.addEventListener('click', (e) => {
  if (e.target === customModal) customModal.hidden = true;
});

document.querySelectorAll('.mtab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.tab;
    document.querySelectorAll('.mtab').forEach((t) => t.classList.toggle('is-active', t === tab));
    document.querySelectorAll('.mtab-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === key));
    if (key === 'share') buildShareLink();
  });
});

document.getElementById('saveCustomBtn').addEventListener('click', () => {
  state.config.squadName = document.getElementById('cfgSquad').value.trim() || DEFAULT_CONFIG.squadName;
  state.config.fromName = document.getElementById('cfgFrom').value.trim() || DEFAULT_CONFIG.fromName;
  state.config.skyWord = document.getElementById('cfgSkyWord').value.trim().toUpperCase() || DEFAULT_CONFIG.skyWord;
  state.config.letter = document.getElementById('cfgLetter').value.trim() || DEFAULT_CONFIG.letter;
  saveState(state);
  applyPersonalization();
  buildShareLink();
  showToast('Saved! Try "Spell Our Name" in the sky ✨');
});

document.getElementById('resetCustomBtn').addEventListener('click', () => {
  state.config = { ...DEFAULT_CONFIG };
  saveState(state);
  applyPersonalization();
  openModal();
  showToast('Defaults restored');
});

document.getElementById('copyShareBtn').addEventListener('click', async () => {
  const url = buildShareLink();
  try {
    await navigator.clipboard.writeText(url);
    showToast('Personalized link copied! Send it to the GC 💌');
  } catch {
    document.getElementById('shareLinkInput').select();
    document.execCommand('copy');
    showToast('Link copied!');
  }
});

document.getElementById('whatsappShareBtn').addEventListener('click', async () => {
  const url = buildShareLink();
  const text = `Happy New Year 2027 ${state.config.squadName}! 🎆 Turn sound ON & hold the fuse button for our secret rooftop celebration: ${url}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: `MIDNIGHT 2027 — For ${state.config.squadName}`, text, url });
      return;
    } catch {}
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

// ==================== KEYBOARD SHORTCUTS ====================
window.addEventListener('keydown', (e) => {
  if (!timeUnlocked) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.code === 'Space') {
    e.preventDefault();
    if (!unlocked) {
      unlockExperience();
      return;
    }
    if (currentScene === 'toast') {
      clinkGlasses();
    } else {
      sky.launchRocket(
        window.innerWidth * (0.2 + Math.random() * 0.6),
        window.innerHeight * (0.16 + Math.random() * 0.34),
        sky.mode === 'sparkler' ? 'chrysanthemum' : sky.mode,
        true
      );
    }
  } else if (e.key.toLowerCase() === 'f') {
    sky.launchFinale();
    showToast('FINALE BARRAGE! 🔥');
  } else if (e.key.toLowerCase() === 'm') {
    sound.toggleSfx();
    updateSoundUI();
  } else if (e.key.toLowerCase() === 'a') {
    const on = sound.toggleAmbient();
    ambientBtn.classList.toggle('is-active', on);
  }
});
