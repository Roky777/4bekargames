// Rendering and input handling for the connected "Healthy Hero Day" story loop.
import { drawBuddyAvatar } from './avatarRenderer.js';
import { playCheerSound, playHappySound, playPopSound, playWiggleSound, speakText } from './audio.js';
import {
  drawBoardGameTile,
  drawFeltCard,
  drawPaintedButton,
  drawPaintedText,
  drawSceneSlot,
  drawSpeechBubble,
  drawWoodPlaque,
} from './artStyle.js';
import {
  finishAdaptiveRound,
  getAdaptiveParams,
  recordAdaptiveCorrect,
  recordAdaptiveMiss,
} from './adaptive.js';
import {
  HAND_SCRUB_STROKES_REQUIRED,
  addBrushStroke,
  createMorningAdventure,
  currentBrushCue,
  currentHandwashCue,
  isBrushSweepValid,
  isHandScrubValid,
  performHandwashAction,
  registerBrushMiss,
  registerHandwashMiss,
  registerSoapMiss,
} from './morningAdventure.js';
import {
  HERO_ROUNDS,
  advanceHeroBedtime,
  advanceHeroPracticeRound,
  answerHeroChoose,
  answerHeroIdentify,
  computeHeroStars,
  getCurrentHeroRound,
  getHeroChoices,
  packHeroLunchItem,
} from './healthyHero.js';

export const HERO_SPEAKER_RECT = { x: 118, y: 170, w: 98, h: 98 };
export const HERO_CTA_RECT = { x: 210, y: 1080, w: 300, h: 98 };

// Avatar hitboxes for IDENTIFY step (avatar drawn at 360, 560, scale 1.38)
const HERO_AVATAR_SPOTS = {
  eyes: [{ x: 360, y: 475, r: 54 }],
  mouth: [{ x: 360, y: 518, r: 52 }],
  hands: [{ x: 268, y: 668, r: 56 }, { x: 452, y: 668, r: 56 }],
  tummy: [{ x: 360, y: 635, r: 64 }],
};

const CHOICE_CARD_RECTS = [
  { x: 64, y: 790, w: 186, h: 205 },
  { x: 267, y: 790, w: 186, h: 205 },
  { x: 470, y: 790, w: 186, h: 205 },
];

// Practice rects
const MOUTH_RECT = { x: 220, y: 625, w: 280, h: 175 };
const HANDS_RECT = { x: 220, y: 730, w: 280, h: 180 };
const FAUCET_RECT = { x: 265, y: 600, w: 190, h: 195 };
const TOWEL_RECT = { x: 545, y: 590, w: 150, h: 210 };
const SOAP_RECT = { x: 85, y: 955, w: 150, h: 165 };

const MINI_LUNCH_SLOTS = [
  { x: 175, y: 635, w: 165, h: 195 },
  { x: 375, y: 590, w: 170, h: 110 },
  { x: 375, y: 715, w: 170, h: 110 },
];
const MINI_LUNCH_TRAY = [
  { id: 'apple', x: 95, y: 912, w: 120, h: 122 },
  { id: 'rice', x: 230, y: 912, w: 120, h: 122 },
  { id: 'milk', x: 365, y: 912, w: 120, h: 122 },
  { id: 'candy', x: 500, y: 912, w: 120, h: 122 },
];

const BED_PAJAMAS_RECT = { x: 96, y: 840, w: 164, h: 164 };
const BED_STORY_RECT = { x: 278, y: 840, w: 164, h: 164 };
const BED_LAMP_RECT = { x: 460, y: 840, w: 164, h: 164 };

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, color) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, color, width = 2) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function centerText(ctx, text, x, y, size, color, weight = 700) {
  drawPaintedText(ctx, text, x, y, size, color, null, weight);
}

export function speakHeroPrompt(hero) {
  const r = getCurrentHeroRound(hero);
  if (!r) return;
  if (hero.step === 'identify') speakText(r.identifySpeech);
  else if (hero.step === 'choose') speakText(r.chooseSpeech);
  else if (hero.step === 'practice') speakText(r.practiceSpeech);
}

function drawSkyBackdrop(ctx, sky, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, 1280);
  if (sky === 'sunrise') {
    grad.addColorStop(0, '#FFD8A8');
    grad.addColorStop(0.6, '#FFF1D6');
    grad.addColorStop(1, '#E6F2DC');
  } else if (sky === 'midday') {
    grad.addColorStop(0, '#AEE2F7');
    grad.addColorStop(0.65, '#E9F8FF');
    grad.addColorStop(1, '#DFF2DF');
  } else if (sky === 'sunset') {
    grad.addColorStop(0, '#F5A695');
    grad.addColorStop(0.55, '#FDE0C6');
    grad.addColorStop(1, '#E8DFD2');
  } else {
    grad.addColorStop(0, '#22325C');
    grad.addColorStop(0.7, '#3D5387');
    grad.addColorStop(1, '#4C6178');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1280);

  // Sun or Moon + stars
  if (sky === 'night') {
    ctx.fillStyle = 'rgba(255, 245, 190, 0.85)';
    for (let i = 0; i < 14; i++) {
      const tw = 2 + Math.sin(now / 300 + i) * 1.2;
      ctx.beginPath();
      ctx.arc(55 + (i * 97) % 610, 70 + (i * 53) % 280, Math.max(1.2, tw), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FCE883';
    ctx.beginPath(); ctx.arc(600, 165, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2B3E6D';
    ctx.beginPath(); ctx.arc(614, 155, 30, 0, Math.PI * 2); ctx.fill();
  } else {
    const sunY = sky === 'sunrise' ? 280 : sky === 'midday' ? 160 : 300;
    ctx.fillStyle = sky === 'sunset' ? '#F69A64' : '#FCE06E';
    ctx.beginPath(); ctx.arc(595, sunY, 44, 0, Math.PI * 2); ctx.fill();
  }

  // Rolling ground hill
  ctx.fillStyle = sky === 'night' ? '#36545B' : '#BDE3C7';
  ctx.beginPath();
  ctx.ellipse(360, 1260, 560, 220, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHealthyHeroScene(ctx, state, now, assets, helpers) {
  const { drawPip, drawButton, drawStarRow, drawTargetRing, drawGhostHand, drawHomeButton, drawProgressDots, drawImageContain } = helpers;
  let hero = state.healthyHero;
  let r = getCurrentHeroRound(hero);
  const ap = getAdaptiveParams(state.adaptive);

  // Gentle auto-continue after 2 wrong tries revealed the answer
  if (r && state.adaptive?.revealUntil > 0 && now >= state.adaptive.revealUntil) {
    if (hero.step === 'identify') {
      const res = answerHeroIdentify(hero, r.bodyPart, now);
      state.healthyHero = res.state;
      hero = res.state;
      state.adaptive = recordAdaptiveCorrect(state.adaptive);
      playHappySound();
    } else if (hero.step === 'choose') {
      const list = r.choices[hero.grade] || r.choices[1];
      const good = list.find((c) => c.good);
      if (good) {
        const res = answerHeroChoose(hero, good.id, now);
        state.healthyHero = res.state;
        hero = res.state;
        state.adventure = createMorningAdventure();
        if (r.practiceType === 'wash') state.adventure.stage = 'wash';
        if (r.practiceType === 'brush') state.adventure.stage = 'brush';
        state.adaptive = recordAdaptiveCorrect(state.adaptive);
        playHappySound();
      }
    }
    r = getCurrentHeroRound(hero);
  }
  const key = r ? `${hero.roundIndex}-${hero.step}` : 'done';
  if (hero.lastSpokenKey !== key && hero.step !== 'done') {
    hero.lastSpokenKey = key;
    speakHeroPrompt(hero);
  }

  const sky = r ? r.sky : 'night';
  drawSkyBackdrop(ctx, sky, now);

  // Header on painted wooden plaque
  drawWoodPlaque(ctx, 64, 38, 592, 102, assets);
  drawPaintedText(ctx, hero.step === 'done' ? 'HEALTHY HERO!' : 'HEALTHY HERO DAY', 360, 74, 28, '#432D1E', 'rgba(255,250,238,0.9)', 700);
  drawProgressDots(ctx, hero.step === 'done' ? HERO_ROUNDS.length : hero.roundIndex, HERO_ROUNDS.length, 360, 114);

  if (hero.step === 'done') {
    drawBuddyAvatar(ctx, 360, 515, state.world.avatar, { pose: 'jump', now, scale: 1.08 });
    drawStarRow(ctx, computeHeroStars(hero.misses), 360, 745, 30, 72);

    // Newly unlocked accessory badge
    const acc = hero.unlockedAccessory || state.world.avatar.accessory || 'cap';
    drawFeltCard(ctx, 210, 810, 300, 150, assets, '#FCE5A6', true);
    drawAccessoryIcon(ctx, acc, 360, 868);
    drawPaintedText(ctx, `+ ${acc.toUpperCase()}!`, 360, 932, 22, '#432D1E', null, 700);

    drawPaintedButton(ctx, HERO_CTA_RECT, 'WORLD MAP', now, assets, 'teal');
    drawSparkles(ctx, state.sparkles, now);
    drawHomeButton(ctx);
    return;
  }

  // Speaker + Painted Paper Speech Bubble
  const speakerPressed = Boolean(state.pressedPoint && pointInRect(state.pressedPoint.x, state.pressedPoint.y, HERO_SPEAKER_RECT));
  drawPaintedButton(ctx, HERO_SPEAKER_RECT, '', now, assets, 'teal', speakerPressed);
  drawSpeakerIcon(ctx, HERO_SPEAKER_RECT.x + 49, HERO_SPEAKER_RECT.y + 49 + (speakerPressed ? 4 : 0), now);

  let shortText = r.identifyLabel;
  if (hero.step === 'choose') shortText = 'CHOOSE';
  else if (hero.step === 'practice') {
    if (r.practiceType === 'wash') shortText = currentHandwashCue(state.adventure);
    else if (r.practiceType === 'lunch') shortText = 'LUNCHBOX';
    else if (r.practiceType === 'brush') shortText = currentBrushCue(state.adventure);
    else shortText = hero.bedtimePhase === 'pajamas' ? 'PAJAMAS' : hero.bedtimePhase === 'story' ? 'STORY' : 'LIGHTS OFF';
  }

  drawSpeechBubble(ctx, 232, 178, 370, 82, shortText, 'left');

  const lookAt = state.drag ? { x: state.drag.x, y: state.drag.y } : null;
  const pipReact = now < hero.wiggleUntil ? 'encouraging' : now < hero.celebratingUntil ? 'wave' : lookAt ? 'thinking' : 'idle';
  const buddyReact = now < hero.wiggleUntil ? 'encouraging' : now < hero.celebratingUntil ? 'happy' : lookAt ? 'thinking' : 'idle';

  if (hero.step === 'identify') {
    drawBuddyAvatar(ctx, 360, 560, state.world.avatar, { pose: buddyReact, now, scale: 1.38, lookAt });
    const spots = HERO_AVATAR_SPOTS[r.bodyPart] || [];
    const revealing = now < (state.adaptive?.revealUntil || 0);
    const alpha = revealing ? 1.0 : hero.roundMisses > 0 ? 0.95 : ap.glowAlpha;
    ctx.save();
    ctx.globalAlpha = alpha;
    spots.forEach((s) => drawTargetRing(ctx, s.x, s.y, s.r * ap.targetScale, now, '#F4B64D'));
    ctx.restore();
    if ((hero.roundMisses > 0 || ap.level === 0 || revealing) && spots[0]) {
      drawGhostHand(ctx, 417, 260, spots[0].x, spots[0].y, now, 0.82, ap.cueSpeed);
    }
  } else if (hero.step === 'choose') {
    drawBuddyAvatar(ctx, 360, 515, state.world.avatar, { pose: buddyReact, now, scale: 0.95, lookAt });
    const choices = getHeroChoices(r, hero.grade, hero.roundIndex);
    choices.forEach((c, i) => {
      const rect = CHOICE_CARD_RECTS[i];
      const glow = hero.roundMisses > 0 && c.good;
      const wiggle = now < hero.wiggleUntil && !c.good ? Math.sin(now / 32) * 10 : 0;
      drawFeltCard(ctx, rect.x + wiggle, rect.y, rect.w, rect.h, assets, glow ? '#A5E6BA' : null, glow);
      ctx.fillStyle = c.good ? '#59B879' : '#E77B6F';
      ctx.beginPath(); ctx.arc(rect.x + wiggle + rect.w / 2, rect.y + 72, 32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      if (c.good) {
        ctx.beginPath(); ctx.moveTo(rect.x + wiggle + rect.w / 2 - 12, rect.y + 74); ctx.lineTo(rect.x + wiggle + rect.w / 2 - 3, rect.y + 84); ctx.lineTo(rect.x + wiggle + rect.w / 2 + 14, rect.y + 62); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(rect.x + wiggle + rect.w / 2 - 10, rect.y + 62); ctx.lineTo(rect.x + wiggle + rect.w / 2 + 10, rect.y + 82); ctx.moveTo(rect.x + wiggle + rect.w / 2 + 10, rect.y + 62); ctx.lineTo(rect.x + wiggle + rect.w / 2 - 10, rect.y + 82); ctx.stroke();
      }
      drawPaintedText(ctx, c.label, rect.x + wiggle + rect.w / 2, rect.y + 158, 17, '#432D1E', null, 700);
    });
  } else if (hero.step === 'practice') {
    if (r.practiceType === 'wash') {
      const phase = state.adventure.handwashPhase;
      drawPip(ctx, 230, 420, 'wash', now, false, assets, 0.85);
      drawBuddyAvatar(ctx, 485, 430, state.world.avatar, { pose: 'idle', now, scale: 0.85 });
      drawImageContain(ctx, assets.hand_pair, 205, 725, 310, 202);
      if (phase === 'wet' || phase === 'rinse') drawTargetRing(ctx, 360, 704, 76, now, '#59B6D0');
      if (phase === 'soap') {
        drawTargetRing(ctx, 360, 820, 135, now, '#F0AE59');
        drawImageContain(ctx, assets.tile_wash, SOAP_RECT.x + 20, SOAP_RECT.y + 4, 110, 116);
        drawGhostHand(ctx, SOAP_RECT.x + 75, SOAP_RECT.y + 62, 360, 820, now);
      }
      if (phase === 'scrub') {
        drawGhostHand(ctx, 260, 820, 460, 820, now);
        drawTargetRing(ctx, 360, 820, 137, now, '#70C9B9');
        drawProgressDots(ctx, state.adventure.handwashStrokes, HAND_SCRUB_STROKES_REQUIRED, 360, 945);
      }
      if (phase === 'dry') drawTargetRing(ctx, 620, 695, 73, now, '#F0AE59');
    } else if (r.practiceType === 'lunch') {
      drawPip(ctx, 230, 320, 'idle', now, false, assets, 0.72);
      drawBuddyAvatar(ctx, 485, 330, state.world.avatar, { pose: 'idle', now, scale: 0.74 });
      drawImageContain(ctx, assets.lunchbox_open, 130, 480, 460, 410);
      MINI_LUNCH_SLOTS.forEach((s, i) => {
        if (hero.lunchSlots[i]) drawMiniFood(ctx, hero.lunchSlots[i], s.x + s.w / 2, s.y + s.h / 2, assets);
        else drawSceneSlot(ctx, s.x + 12, s.y + 12, s.w - 24, s.h - 24, now, hero.roundMisses > 0, false);
      });
      MINI_LUNCH_TRAY.forEach((t) => {
        drawBoardGameTile(ctx, t.x, t.y, t.w, t.h, {
          label: t.id.toUpperCase(),
          assets,
          drawArt: (c, ax, ay) => drawMiniFood(c, t.id, ax, ay, assets),
        });
      });
    } else if (r.practiceType === 'brush') {
      const strokes = state.adventure.brushStrokes;
      drawPip(ctx, 230, 420, 'brush', now, false, assets, 0.85);
      drawBuddyAvatar(ctx, 485, 430, state.world.avatar, { pose: 'wave', now, scale: 0.85 });
      const brushX = strokes % 2 === 0 ? 150 : 570;
      drawImageContain(ctx, assets.smile_teeth, MOUTH_RECT.x, MOUTH_RECT.y, MOUTH_RECT.w, MOUTH_RECT.h);
      if (strokes < 4) {
        drawGhostHand(ctx, brushX, 720, brushX === 150 ? 570 : 150, 720, now, 0.72);
        if (!state.drag?.type) {
          drawImageContain(ctx, assets.toothbrush, brushX - 50, 668, 100, 112);
          drawTargetRing(ctx, brushX, 724, 62, now, '#70C9B9');
        }
      }
      drawProgressDots(ctx, strokes, 4, 360, 860);
    } else {
      drawPip(ctx, 260, 490, 'dress', now, false, assets);
      drawBuddyAvatar(ctx, 475, 500, state.world.avatar, { pose: 'idle', now, scale: 0.92 });
      const cards = [
        { id: 'pajamas', rect: BED_PAJAMAS_RECT, label: 'PAJAMAS', active: hero.bedtimePhase === 'pajamas', color: '#E8ECF9' },
        { id: 'story', rect: BED_STORY_RECT, label: 'STORY', active: hero.bedtimePhase === 'story', color: '#FCEBD5' },
        { id: 'lights', rect: BED_LAMP_RECT, label: 'LIGHTS', active: hero.bedtimePhase === 'lights', color: '#FFF6DE' },
      ];
      cards.forEach((c) => {
        drawFeltCard(ctx, c.rect.x, c.rect.y, c.rect.w, c.rect.h, assets, c.color, c.active);
        drawPaintedText(ctx, c.label, c.rect.x + 82, c.rect.y + 82, 18, '#432D1E', null, 700);
        if (c.active) drawTargetRing(ctx, c.rect.x + 82, c.rect.y + 82, 82, now, '#F4B64D');
      });
    }
  }

  if (state.drag?.type === 'toothbrush') drawImageContain(ctx, assets.toothbrush, state.drag.x - 54, state.drag.y - 60, 108, 120);
  else if (state.drag?.type === 'soap') drawImageContain(ctx, assets.tile_wash, state.drag.x - 55, state.drag.y - 60, 110, 120);
  else if (state.drag?.type === 'hero_food') drawMiniFood(ctx, state.drag.foodId, state.drag.x, state.drag.y, assets);

  drawSparkles(ctx, state.sparkles, now);
  drawHomeButton(ctx);
}

function drawMiniFood(ctx, id, cx, cy, assets) {
  if (id === 'apple' && assets.food_apple?.complete) ctx.drawImage(assets.food_apple, cx - 34, cy - 34, 68, 68);
  else if (id === 'milk' && assets.food_water?.complete) ctx.drawImage(assets.food_water, cx - 22, cy - 36, 44, 72);
  else if (id === 'candy' && assets.food_cookie?.complete) ctx.drawImage(assets.food_cookie, cx - 34, cy - 34, 68, 68);
  else {
    ctx.fillStyle = '#F4F1EA';
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI); ctx.closePath(); ctx.fill();
  }
}

function drawAccessoryIcon(ctx, acc, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (acc === 'cap') {
    ctx.fillStyle = '#5BB9A8';
    ctx.beginPath(); ctx.arc(-4, 6, 28, Math.PI, Math.PI * 2); ctx.fill();
    fillRoundRect(ctx, -12, 2, 46, 10, 5, '#F4B64D');
  } else if (acc === 'backpack') {
    fillRoundRect(ctx, -24, -24, 48, 52, 14, '#F28C7D');
    fillRoundRect(ctx, -14, -2, 28, 20, 6, '#F6C856');
  } else {
    fillRoundRect(ctx, -28, -8, 56, 22, 10, '#5BB9A8');
    fillRoundRect(ctx, -28, 8, 56, 8, 4, '#FFFFFF');
  }
  ctx.restore();
}

function drawSpeakerIcon(ctx, cx, cy, now) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy - 10); ctx.lineTo(cx - 10, cy - 10); ctx.lineTo(cx + 6, cy - 22);
  ctx.lineTo(cx + 6, cy + 22); ctx.lineTo(cx - 10, cy + 10); ctx.lineTo(cx - 22, cy + 10);
  ctx.closePath(); ctx.fill();
  const pulse = Math.sin(now / 260) * 2;
  ctx.beginPath(); ctx.arc(cx + 12, cy, 12 + pulse, -0.7, 0.7); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 12, cy, 22 + pulse, -0.7, 0.7); ctx.stroke();
  ctx.restore();
}

function spawnSparkles(state, x, y, now) {
  if (!state.sparkles) state.sparkles = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    state.sparkles.push({ x, y, vx: Math.cos(a) * (1.8 + (i % 3)), vy: Math.sin(a) * (1.8 + (i % 3)), born: now, until: now + 700 });
  }
}

function drawSparkles(ctx, sparkles, now) {
  if (!sparkles?.length) return;
  ctx.save();
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    if (now >= s.until) { sparkles.splice(i, 1); continue; }
    const age = (now - s.born) / 16;
    ctx.globalAlpha = 1 - (now - s.born) / (s.until - s.born);
    ctx.fillStyle = i % 2 === 0 ? '#FFD15C' : '#63D4BE';
    ctx.beginPath(); ctx.arc(s.x + s.vx * age, s.y + s.vy * age, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function handleHealthyHeroInput(state, phase, point, onFinish) {
  const hero = state.healthyHero;
  const now = performance.now();

  if (now < (state.adaptive?.revealUntil || 0)) return;

  if (hero.step === 'done') {
    if (phase === 'up' && pointInRect(point.x, point.y, HERO_CTA_RECT)) {
      onFinish(computeHeroStars(hero.misses));
    }
    return;
  }

  if (phase === 'up' && !state.drag && pointInRect(point.x, point.y, HERO_SPEAKER_RECT)) {
    speakHeroPrompt(hero);
    window.lib?.haptics?.play?.('tap');
    return;
  }

  const r = getCurrentHeroRound(hero);
  if (!r) return;

  if (hero.step === 'identify') {
    if (phase !== 'up') return;
    const inSpot = (id) => (HERO_AVATAR_SPOTS[id] || []).some((s) => Math.hypot(point.x - s.x, point.y - s.y) <= s.r);
    let hit = inSpot(r.bodyPart) ? r.bodyPart : null;
    if (!hit) {
      for (const id of Object.keys(HERO_AVATAR_SPOTS)) {
        if (inSpot(id)) {
          hit = id;
          break;
        }
      }
    }
    if (hit) {
      const res = answerHeroIdentify(hero, hit, now);
      state.healthyHero = res.state;
      if (res.correct) {
        state.adaptive = recordAdaptiveCorrect(state.adaptive);
        playHappySound(); spawnSparkles(state, point.x, point.y, now);
      } else {
        const m = recordAdaptiveMiss(state.adaptive, r.bodyPart, now);
        state.adaptive = m.state;
        if (m.shouldReveal) playHappySound();
        else playWiggleSound();
      }
    }
    return;
  }

  if (hero.step === 'choose') {
    if (phase !== 'up') return;
    const choices = getHeroChoices(r, hero.grade, hero.roundIndex);
    CHOICE_CARD_RECTS.forEach((rect, i) => {
      if (pointInRect(point.x, point.y, rect)) {
        const res = answerHeroChoose(hero, choices[i].id, now);
        state.healthyHero = res.state;
        if (res.correct) {
          state.adaptive = recordAdaptiveCorrect(state.adaptive);
          state.adventure = createMorningAdventure();
          if (r.practiceType === 'wash') state.adventure.stage = 'wash';
          if (r.practiceType === 'brush') state.adventure.stage = 'brush';
          playHappySound();
          spawnSparkles(state, point.x, point.y, now);
        } else {
          const good = choices.find((c) => c.good);
          const m = recordAdaptiveMiss(state.adaptive, good?.id || null, now);
          state.adaptive = m.state;
          if (m.shouldReveal) playHappySound();
          else playWiggleSound();
        }
      }
    });
    return;
  }

  // PRACTICE step
  if (r.practiceType === 'wash') {
    if (state.adventure.stage !== 'wash') state.adventure = { ...state.adventure, stage: 'wash' };
    const phaseNow = state.adventure.handwashPhase;
    if (phase === 'down' && phaseNow === 'soap' && pointInRect(point.x, point.y, SOAP_RECT)) {
      state.drag = { type: 'soap', startX: point.x, startY: point.y, x: point.x, y: point.y };
    } else if (phase === 'down' && phaseNow === 'scrub' && pointInRect(point.x, point.y, HANDS_RECT)) {
      state.drag = { type: 'hand-rub', startX: point.x, startY: point.y, x: point.x, y: point.y };
    } else if (phase === 'move' && (state.drag?.type === 'soap' || state.drag?.type === 'hand-rub')) {
      state.drag.x = point.x; state.drag.y = point.y;
    } else if (phase === 'up' && state.drag?.type === 'soap') {
      if (pointInRect(point.x, point.y, HANDS_RECT)) { state.adventure = performHandwashAction(state.adventure, 'soap'); playHappySound(); }
      else { state.adventure = registerSoapMiss(state.adventure); playWiggleSound(); }
      state.drag = null;
    } else if (phase === 'up' && state.drag?.type === 'hand-rub') {
      if (isHandScrubValid(state.drag.startX, state.drag.startY, point.x, point.y, state.adventure.handwashMisses) && pointInRect(point.x, point.y, HANDS_RECT)) {
        state.adventure = performHandwashAction(state.adventure, 'stroke'); playHappySound(); spawnSparkles(state, point.x, point.y, now);
      } else { state.adventure = registerHandwashMiss(state.adventure); playWiggleSound(); }
      state.drag = null;
    } else if (phase === 'up' && (phaseNow === 'wet' || phaseNow === 'rinse') && pointInRect(point.x, point.y, FAUCET_RECT)) {
      state.adventure = performHandwashAction(state.adventure, 'faucet'); playHappySound();
    } else if (phase === 'up' && phaseNow === 'dry' && pointInRect(point.x, point.y, TOWEL_RECT)) {
      state.adventure = performHandwashAction(state.adventure, 'towel');
      state.healthyHero = advanceHeroPracticeRound(hero, now);
      playHappySound(); spawnSparkles(state, 360, 500, now);
    }
  } else if (r.practiceType === 'lunch') {
    if (phase === 'down') {
      const item = MINI_LUNCH_TRAY.find((t) => pointInRect(point.x, point.y, t));
      if (item) state.drag = { type: 'hero_food', foodId: item.id, x: point.x, y: point.y };
    } else if (phase === 'move' && state.drag?.type === 'hero_food') {
      state.drag.x = point.x; state.drag.y = point.y;
    } else if (phase === 'up' && state.drag?.type === 'hero_food') {
      const foodId = state.drag.foodId;
      state.drag = null;
      const sIdx = MINI_LUNCH_SLOTS.findIndex((s) => pointInRect(point.x, point.y, s));
      if (sIdx >= 0) {
        const res = packHeroLunchItem(hero, foodId, sIdx, now);
        state.healthyHero = res.state;
        if (res.correct) { playPopSound(); playHappySound(); spawnSparkles(state, point.x, point.y, now); }
        else playWiggleSound();
      }
    } else if (phase === 'cancel') state.drag = null;
  } else if (r.practiceType === 'brush') {
    if (state.adventure.stage !== 'brush') state.adventure = { ...state.adventure, stage: 'brush' };
    const startX = state.adventure.brushStrokes % 2 === 0 ? 150 : 570;
    const brushStartRect = { x: startX - 68, y: 660, w: 136, h: 150 };
    if (phase === 'down' && state.adventure.brushStrokes < 4 && pointInRect(point.x, point.y, brushStartRect)) {
      state.drag = { type: 'toothbrush', startX: point.x, startY: point.y, x: point.x, y: point.y };
    } else if (phase === 'move' && state.drag?.type === 'toothbrush') {
      state.drag.x = point.x; state.drag.y = point.y;
    } else if (phase === 'up' && state.drag?.type === 'toothbrush') {
      if (isBrushSweepValid(state.drag.startX, state.drag.startY, point.x, point.y, state.adventure.brushMisses)) {
        state.adventure = addBrushStroke(state.adventure);
        playHappySound(); spawnSparkles(state, point.x, point.y, now);
        if (state.adventure.brushStrokes >= 4) {
          state.healthyHero = advanceHeroPracticeRound(hero, now);
        }
      } else { state.adventure = registerBrushMiss(state.adventure); playWiggleSound(); }
      state.drag = null;
    }
  } else if (r.practiceType === 'bedtime') {
    if (phase !== 'up') return;
    let action = null;
    if (pointInRect(point.x, point.y, BED_PAJAMAS_RECT)) action = 'pajamas';
    else if (pointInRect(point.x, point.y, BED_STORY_RECT)) action = 'story';
    else if (pointInRect(point.x, point.y, BED_LAMP_RECT)) action = 'lights';
    if (action) {
      const res = advanceHeroBedtime(hero, action, now);
      if (res.changed) {
        state.healthyHero = res.state;
        if (res.state.step === 'done') {
          playCheerSound();
          onFinish('unlock_accessory');
        } else {
          playHappySound();
        }
        spawnSparkles(state, point.x, point.y, now);
      }
    }
  }
}
