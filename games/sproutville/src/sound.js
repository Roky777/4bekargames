// Lightweight Web Audio API cartoon sound effects with mute toggle.

let audioCtx = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  updateMusic();
}

// ---- Calm background music (one looping track for the whole game) ----
const MUSIC_VOLUME = 0.22;
let music = null;
export function startMusic() {
  if (!gameRef?.cache?.audio?.exists('bgm_farm')) return;
  if (!music) music = gameRef.sound.add('bgm_farm', { loop: true, volume: 0 });
  updateMusic();
}
function updateMusic() {
  if (!music) return;
  if (!soundEnabled) { if (music.isPlaying) music.pause(); return; }
  if (music.isPaused) music.resume();
  else if (!music.isPlaying) music.play();
  fadeMusic(MUSIC_VOLUME, 800);
}
function fadeMusic(to, ms) {
  if (!music) return;
  const from = music.volume;
  const start = Date.now();
  const step = () => {
    if (!music) return;
    const t = Math.min(1, (Date.now() - start) / ms);
    music.setVolume(from + (to - from) * t);
    if (t < 1) setTimeout(step, 40);
  };
  step();
}
function duckMusic(on) {
  if (music && soundEnabled) fadeMusic(on ? MUSIC_VOLUME * 0.35 : MUSIC_VOLUME, 250);
}

export function isSoundEnabled() {
  return soundEnabled;
}

function getContext() {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch (_err) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Synth beeps are switched off: they stacked up and sounded harsh. Only the soft recorded sounds play.
const SYNTH_ENABLED = false;
function playTone(freq, startOffset, duration, type = 'sine', gainPeak = 0.14) {
  if (!SYNTH_ENABLED) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound() {
  playTone(520, 0, 0.07, 'sine', 0.09);
}

export function playPopSound() {
  playTone(440, 0, 0.05, 'sine', 0.12);
  playTone(660, 0.03, 0.07, 'triangle', 0.11);
}

export function playHappySound() {
  playTone(523.25, 0, 0.12, 'triangle', 0.14); // C5
  playTone(659.25, 0.08, 0.14, 'triangle', 0.14); // E5
  playTone(783.99, 0.16, 0.22, 'triangle', 0.16); // G5
}

export function playRisingStarChime(starIndex = 0) {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const freq = notes[Math.min(starIndex, notes.length - 1)];
  playTone(freq, 0, 0.24, 'triangle', 0.16);
}

// Soft warm "boop" for wrong tries
export function playBoopSound() {
  playTone(230, 0, 0.14, 'sine', 0.11);
}

export const playWiggleSound = playBoopSound;

export function playCelebrationSound() {
  playTone(523.25, 0, 0.14, 'triangle', 0.15);
  playTone(659.25, 0.11, 0.14, 'triangle', 0.15);
  playTone(783.99, 0.22, 0.16, 'triangle', 0.16);
  playTone(1046.5, 0.34, 0.36, 'triangle', 0.18);
}

// Generated cartoon sound effects (loaded by the preload scene). Falls back to a synth tone.
let gameRef = null;
export function registerSoundGame(game) {
  gameRef = game;
}

// Gentle mix: quiet taps, soft feedback, nothing shrill.
const SFX_VOLUME = {
  sfx_tap: 0, sfx_pop: 0.18, sfx_chime: 0.32, sfx_soft_bump: 0.25, sfx_boing: 0, sfx_coin: 0.26,
  sfx_whistle: 0.22, sfx_tractor: 0.14, sfx_cheer: 0.3, sfx_water: 0.25, sfx_pluck: 0.25, sfx_caw: 0.24, sfx_combo: 0.22,
};
let lastSfxAt = {};

let lastAnyAt = 0;
export function sfx(key, fallback) {
  if (!soundEnabled) return;
  if (!SFX_VOLUME[key] && key in SFX_VOLUME) return; // silent keys (taps)
  const now = Date.now();
  if (now - lastAnyAt < 160) return; // one sound at a time: never stack sounds
  if (now - (lastSfxAt[key] || 0) < 250) return;
  lastAnyAt = now;
  lastSfxAt[key] = now;
  try {
    if (gameRef?.cache?.audio?.exists(key)) {
      gameRef.sound.play(key, { volume: SFX_VOLUME[key] ?? 0.35 });
      return;
    }
  } catch (_err) {
    // fall through to the synth tone
  }
  fallback?.();
}

// Read words aloud for children who cannot read yet (browser speech, when available).
let lastSpoken = '';
let lastSpokenAt = 0;
export function speak(text, { force = false } = {}) {
  if (!soundEnabled || !text || typeof window === 'undefined') return;
  const synth = window.speechSynthesis;
  if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return;
  const clean = String(text).replace(/[!?.]+$/, (m) => m[0]).replace(/[^\p{L}\p{N}\s'!?.,&-]/gu, ' ').trim();
  const now = Date.now();
  if (!force && clean === lastSpoken && now - lastSpokenAt < 1500) return;
  lastSpoken = clean;
  lastSpokenAt = now;
  try {
    synth.cancel();
    const u = new window.SpeechSynthesisUtterance(clean);
    u.rate = 0.88;
    u.pitch = 1.25;
    u.volume = 1;
    const voices = synth.getVoices?.() || [];
    const v = voices.find((x) => /en[-_](US|GB|IN)/i.test(x.lang) && /female|samantha|zira|google/i.test(x.name))
      || voices.find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    duckMusic(true);
    u.onend = () => duckMusic(false);
    u.onerror = () => duckMusic(false);
    synth.speak(u);
  } catch (_err) {
    // speech is a bonus; ignore failures
  }
}

/** Music mood: 'calm' slows the track a touch, 'busy' lifts it. */
export function setMusicMood(mood) {
  if (!music) return;
  try { music.setRate(mood === 'calm' ? 0.94 : mood === 'busy' ? 1.07 : 1); } catch (_e) { /* ignore */ }
}
