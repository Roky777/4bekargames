import {applyChildVoice} from '../../../shared/childVoice.js';
// Friendly voice narration (Web Speech API) and synthesized Web Audio sound effects.
// Safe in headless/muted environments: never throws if audio or speech is unavailable.

let audioCtx = null;
let audioSettings = {
  readAloud: true,
  soundEnabled: true,
};

export function setAudioSettings(next = {}) {
  if (typeof next.readAloud === 'boolean') {
    audioSettings.readAloud = next.readAloud;
    if (!next.readAloud) stopSpeech();
  }
  if (typeof next.soundEnabled === 'boolean') {
    audioSettings.soundEnabled = next.soundEnabled;
  }
}

export function getAudioSettings() {
  return { ...audioSettings };
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume?.().catch(() => {});
  }
  return audioCtx;
}

export function speakText(text) {
  if (!audioSettings.readAloud) return;
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    applyChildVoice(utter,window.speechSynthesis);
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors in restricted contexts
  }
}

export function stopSpeech() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

function tone(ctx, freq, startOffset, duration, type = 'sine', gainVal = 0.14) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playHappySound() {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    tone(ctx, 523.25, 0, 0.14, 'triangle', 0.14);
    tone(ctx, 659.25, 0.08, 0.14, 'triangle', 0.14);
    tone(ctx, 783.99, 0.16, 0.22, 'triangle', 0.16);
  } catch {}
}

export function playWiggleSound() {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    tone(ctx, 240, 0, 0.12, 'sine', 0.11);
    tone(ctx, 200, 0.1, 0.14, 'sine', 0.11);
  } catch {}
}

export function playCheerSound() {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    tone(ctx, 523.25, 0, 0.15, 'triangle', 0.15);
    tone(ctx, 659.25, 0.1, 0.15, 'triangle', 0.15);
    tone(ctx, 783.99, 0.2, 0.15, 'triangle', 0.15);
    tone(ctx, 1046.5, 0.3, 0.35, 'triangle', 0.18);
  } catch {}
}

export function playPopSound() {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  } catch {}
}

export function playRisingStarChime(index = 0) {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const freq = notes[Math.min(notes.length - 1, Math.max(0, index))];
  try {
    tone(ctx, freq, 0, 0.22, 'triangle', 0.16);
  } catch {}
}

export function playGiggleSound() {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    tone(ctx, 587.33, 0, 0.08, 'sine', 0.13);
    tone(ctx, 739.99, 0.07, 0.08, 'sine', 0.14);
    tone(ctx, 659.25, 0.14, 0.08, 'sine', 0.13);
    tone(ctx, 880.0, 0.21, 0.14, 'sine', 0.15);
  } catch {}
}

export function playSenseSound(cueId) {
  if (!audioSettings.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (cueId === 'bell') {
      tone(ctx, 880, 0, 0.45, 'sine', 0.16);
      tone(ctx, 1318.5, 0.04, 0.4, 'sine', 0.08);
    } else if (cueId === 'dog') {
      tone(ctx, 280, 0, 0.11, 'sawtooth', 0.08);
      tone(ctx, 320, 0.16, 0.12, 'sawtooth', 0.08);
    } else if (cueId === 'rain') {
      for (let i = 0; i < 6; i++) {
        tone(ctx, 900 + (i % 3) * 260, i * 0.07, 0.06, 'sine', 0.06);
      }
    }
  } catch {}
}

export function playSoftPop(){if(!audioSettings.soundEnabled)return;const ctx=getAudioContext();if(!ctx)return;try{tone(ctx,660,0,.07,'sine',.035);tone(ctx,880,.03,.06,'sine',.025);}catch{}}
