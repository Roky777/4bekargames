// Rendering and input handling for "Pip's Day" (Sequence + Practice across Grades 1-3).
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
  wakePip,
} from './morningAdventure.js';
import {
  advanceBathAction,
  advanceBedtimeAction,
  advancePracticeLevel,
  computePipsDayStars,
  getCurrentPracticeLevel,
  getCurrentSequenceDef,
  placeSequenceCard,
} from './pipsDay.js';

export const PIPS_SPEAKER_RECT = { x: 118, y: 205, w: 98, h: 98 };
export const PIPS_CTA_RECT = { x: 210, y: 1080, w: 300, h: 98 };

// Practice hit rects (matching existing Morning Adventure)
const CLOCK_RECT = { x: 480, y: 330, w: 160, h: 190 };
const MOUTH_RECT = { x: 220, y: 625, w: 280, h: 175 };
const HANDS_RECT = { x: 220, y: 730, w: 280, h: 180 };
const FAUCET_RECT = { x: 265, y: 600, w: 190, h: 195 };
const TOWEL_RECT = { x: 545, y: 590, w: 150, h: 210 };
const SOAP_RECT = { x: 85, y: 955, w: 150, h: 165 };

// Bath rects
const BATH_SHOWER_RECT = { x: 265, y: 210, w: 190, h: 160 };
const BATH_PIP_RECT = { x: 220, y: 380, w: 280, h: 320 };
const BATH_TOWEL_RECT = { x: 520, y: 580, w: 160, h: 210 };

// Bedtime rects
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

function getSequenceSlotRects(count) {
  if (count <= 4) {
    const w = 148;
    const gap = 18;
    const startX = (720 - (count * w + (count - 1) * gap)) / 2;
    return Array.from({ length: count }, (_, i) => ({ x: startX + i * (w + gap), y: 525, w, h: 158 }));
  }
  // 6 cards -> 2 rows of 3 along the sun-to-moon day path
  const w = 190;
  const gap = 22;
  const startX = (720 - (3 * w + 2 * gap)) / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: startX + (i % 3) * (w + gap),
    y: i < 3 ? 445 : 620,
    w,
    h: 150,
  }));
}

function getSequenceTrayRects(tray) {
  const count = tray.length;
  if (count <= 3) {
    const w = 178;
    const gap = 24;
    const startX = (720 - (count * w + (count - 1) * gap)) / 2;
    return tray.map((c, i) => ({ ...c, x: startX + i * (w + gap), y: 840, w, h: 162 }));
  }
  const cols = count <= 4 ? 2 : 3;
  const w = cols === 2 ? 210 : 190;
  const gap = 20;
  return tray.map((c, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === 0 ? Math.min(cols, count) : count - cols;
    const rowStartX = (720 - (itemsInRow * w + (itemsInRow - 1) * gap)) / 2;
    return { ...c, x: rowStartX + col * (w + gap), y: 805 + row * 165, w, h: 146 };
  });
}

export function speakPipsDayPrompt(pd) {
  const seq = getCurrentSequenceDef(pd);
  if (seq) {
    speakText(seq.speech);
    return;
  }
  const level = getCurrentPracticeLevel(pd);
  if (level === 'wake') speakText('Tap the alarm clock to wake Pip!');
  else if (level === 'brush') speakText('Brush Pip’s teeth!');
  else if (level === 'wash') speakText('Wash Pip’s hands!');
  else if (level === 'bath') speakText('Bath time! Turn on the shower, scrub, rinse, and dry!');
  else if (level === 'bedtime') speakText('Bedtime! Pajamas, story, and lights off!');
}

export function drawPipsDayScene(ctx, state, now, assets, editMode, helpers) {
  const { drawBackground, drawPip, drawButton, drawStarRow, drawTargetRing, drawGhostHand, drawHomeButton, drawProgressDots, drawImageContain } = helpers;
  let pd = state.pipsDay;
  let seq = getCurrentSequenceDef(pd);
  const ap = getAdaptiveParams(state.adaptive);

  // Gentle auto-continue after 2 wrong tries in sequence
  if (!editMode && pd.mode === 'sequence' && seq && state.adaptive?.revealUntil > 0 && now >= state.adaptive.revealUntil) {
    const nextOpenIdx = pd.seqSlots.findIndex((s) => s === null);
    if (nextOpenIdx >= 0) {
      const res = placeSequenceCard(pd, seq.cards[nextOpenIdx].id, nextOpenIdx, now);
      if (res.correct) {
        state.adaptive = res.state.seqIndex !== pd.seqIndex || res.state.mode !== pd.mode
          ? finishAdaptiveRound(state.adaptive)
          : recordAdaptiveCorrect(state.adaptive);
        state.pipsDay = res.state;
        pd = res.state;
        seq = getCurrentSequenceDef(pd);
        playHappySound();
      }
    }
  }

  const level = getCurrentPracticeLevel(pd);
  const key = seq ? `seq-${pd.seqIndex}` : level ? `prac-${level}` : 'done';
  if (!editMode && pd.lastSpokenKey !== key && pd.mode !== 'done') {
    pd.lastSpokenKey = key;
    speakPipsDayPrompt(pd);
  }

  if (pd.mode === 'done') {
    drawBackground(ctx, assets.cozy_home_background);
    drawWoodPlaque(ctx, 64, 38, 592, 102, assets);
    drawPaintedText(ctx, "PIP'S DAY", 360, 89, 32, '#432D1E', 'rgba(255,250,238,0.9)', 700);
    drawPip(ctx, 260, 465, 'breakfast', now, false, assets);
    drawBuddyAvatar(ctx, 465, 475, state.world.avatar, { pose: 'jump', now, scale: 0.95 });
    drawStarRow(ctx, computePipsDayStars(pd.misses), 360, 790, 30, 72);
    drawPaintedButton(ctx, PIPS_CTA_RECT, state.world.heroDayActive ? 'NEXT' : 'DONE', now, assets, 'teal');
    drawSparkles(ctx, state.sparkles, now);
    if (!editMode) drawHomeButton(ctx);
    return;
  }

  if (pd.mode === 'sequence' && seq) {
    drawBackground(ctx, assets.cozy_home_background);
    drawWoodPlaque(ctx, 64, 38, 592, 102, assets);
    drawPaintedText(ctx, "PIP'S DAY", 360, 74, 30, '#432D1E', 'rgba(255,250,238,0.9)', 700);
    drawProgressDots(ctx, pd.seqSlots.filter(Boolean).length, seq.cards.length, 360, 114, 'clock');

    // Sun-to-Moon banner + Speaker
    const speakerPressed = Boolean(state.pressedPoint && pointInRect(state.pressedPoint.x, state.pressedPoint.y, PIPS_SPEAKER_RECT));
    drawPaintedButton(ctx, PIPS_SPEAKER_RECT, '', now, assets, 'teal', speakerPressed);
    drawSpeakerIcon(ctx, PIPS_SPEAKER_RECT.x + 49, PIPS_SPEAKER_RECT.y + 49 + (speakerPressed ? 4 : 0), now);

    // Sun -> Moon day bar
    drawFeltCard(ctx, 232, 214, 370, 82, assets, null, false);
    // Sun icon left, Moon icon right
    ctx.fillStyle = '#F6C244'; ctx.beginPath(); ctx.arc(282, 255, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#60BEAA'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(316, 255); ctx.lineTo(516, 255); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#8094C7'; ctx.beginPath(); ctx.arc(552, 255, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF9F0'; ctx.beginPath(); ctx.arc(559, 251, 14, 0, Math.PI * 2); ctx.fill();

    // Pip cheering at top-center
    const lookAt = state.drag ? { x: state.drag.x, y: state.drag.y } : null;
    const pipReact = now < pd.wiggleUntil ? 'encouraging' : now < pd.celebratingUntil ? 'wave' : lookAt ? 'thinking' : 'idle';
    drawPip(ctx, 360, 365, pipReact, now, false, assets, 0.54, lookAt);

    // Sequence slots (painted wooden picture frames — breathe softly, no grey numbers!)
    const slotRects = getSequenceSlotRects(seq.cards.length);
    const nextOpenIdx = pd.seqSlots.findIndex((s) => s === null);
    slotRects.forEach((sr, i) => {
      const cardId = pd.seqSlots[i];
      const highlight = i === nextOpenIdx;
      drawSceneSlot(ctx, sr.x, sr.y, sr.w, sr.h, now, highlight, Boolean(cardId));
      if (cardId) {
        const card = seq.cards.find((c) => c.id === cardId);
        drawRoutineCardArt(ctx, cardId, sr.x + sr.w / 2, sr.y + 58, assets);
        drawPaintedText(ctx, card?.label || '', sr.x + sr.w / 2, sr.y + sr.h - 24, 15, '#432D1E', 'rgba(255,250,240,0.85)', 700);
      }
    });

    // Shuffled tray (thick board-game tiles!)
    const trayRects = getSequenceTrayRects(pd.seqTray);
    const wiggle = now < pd.wiggleUntil ? Math.sin(now / 32) * 12 : 0;
    trayRects.forEach((tr) => {
      const isDragged = state.drag?.type === 'seq_card' && state.drag.cardId === tr.id;
      if (isDragged) return;
      const isExpected = nextOpenIdx >= 0 && seq.cards[nextOpenIdx].id === tr.id;
      const glow = pd.roundMisses > 0 && isExpected;
      drawBoardGameTile(ctx, tr.x + wiggle, tr.y, tr.w, tr.h, {
        label: tr.label,
        assets,
        glow,
        drawArt: (c, ax, ay) => drawRoutineCardArt(c, tr.id, ax, ay, assets),
      });
    });

    // Ghost hand for first card, easier adaptive level, or after miss
    if (nextOpenIdx >= 0) {
      const expected = seq.cards[nextOpenIdx];
      const tr = trayRects.find((t) => t.id === expected.id);
      const sr = slotRects[nextOpenIdx];
      const revealing = now < (state.adaptive?.revealUntil || 0);
      if (tr && sr && (pd.seqSlots.every((s) => s === null) || pd.roundMisses > 0 || ap.level === 0 || revealing) && !state.drag) {
        drawGhostHand(ctx, tr.x + tr.w / 2, tr.y + tr.h / 2, sr.x + sr.w / 2, sr.y + sr.h / 2, now, 0.82, ap.cueSpeed);
      }
    }

    if (state.drag?.type === 'seq_card') {
      drawBoardGameTile(ctx, state.drag.x - 75, state.drag.y - 70, 150, 140, {
        assets,
        dragging: true,
        drawArt: (c, ax, ay) => drawRoutineCardArt(c, state.drag.cardId, ax, ay, assets),
      });
    }

    drawSparkles(ctx, state.sparkles, now);
    if (!editMode) drawHomeButton(ctx);
    return;
  }

  // PRACTICE LEVELS
  if (level === 'wake') {
    drawBackground(ctx, assets.cozy_home_background);
    drawPracticeHeader(ctx, pd, 'WAKE UP', drawProgressDots);
    if (state.adventure.wakeComplete) {
      drawPip(ctx, 360, 380, 'dress', now, false, assets);
      drawButton(ctx, PIPS_CTA_RECT, 'CONTINUE', now);
    } else {
      drawImageContain(ctx, assets.pip_sleep, 135, 652, 470, 270);
      const clockBob = Math.sin(now / 240) * 3;
      drawImageContain(ctx, assets.alarm_clock, 490, 345 + clockBob, 130, 150);
      drawTargetRing(ctx, 555, 420 + clockBob, 82, now);
    }
  } else if (level === 'brush') {
    const strokes = state.adventure.brushStrokes;
    drawBackground(ctx, assets.bathroom_background);
    drawPracticeHeader(ctx, pd, currentBrushCue(state.adventure), drawProgressDots);
    drawPip(ctx, 360, 380, 'brush', now, false, assets);
    const brushX = strokes % 2 === 0 ? 150 : 570;
    if (strokes < 4) {
      drawGhostHand(ctx, brushX, 720, brushX === 150 ? 570 : 150, 720, now, 0.72);
    }
    drawImageContain(ctx, assets.smile_teeth, MOUTH_RECT.x, MOUTH_RECT.y, MOUTH_RECT.w, MOUTH_RECT.h);
    if (strokes < 4 && !state.drag?.type) {
      drawImageContain(ctx, assets.toothbrush, brushX - 50, 668, 100, 112);
      drawTargetRing(ctx, brushX, 724, 62, now, '#70C9B9');
    }
    drawProgressDots(ctx, strokes, 4, 360, 860);
    if (strokes >= 4) drawButton(ctx, PIPS_CTA_RECT, 'CONTINUE', now);
  } else if (level === 'wash') {
    const phase = state.adventure.handwashPhase;
    drawBackground(ctx, assets.bathroom_background);
    drawPracticeHeader(ctx, pd, currentHandwashCue(state.adventure), drawProgressDots);
    drawPip(ctx, 360, 380, 'wash', now, false, assets);
    drawImageContain(ctx, assets.hand_pair, 205, 725, 310, 202);
    if (phase === 'wet' || phase === 'rinse') drawTargetRing(ctx, 360, 704, 76, now, '#59B6D0');
    if (phase === 'soap') {
      drawTargetRing(ctx, 360, 820, 135 + Math.min(3, state.adventure.soapMisses) * 18, now, '#F0AE59');
      drawImageContain(ctx, assets.tile_wash, SOAP_RECT.x + 20, SOAP_RECT.y + 4, 110, 116);
      drawGhostHand(ctx, SOAP_RECT.x + 75, SOAP_RECT.y + 62, 360, 820, now);
    }
    if (phase === 'scrub') {
      drawGhostHand(ctx, 260, 820, 460, 820, now);
      drawTargetRing(ctx, 360, 820, 137, now, '#70C9B9');
      drawProgressDots(ctx, state.adventure.handwashStrokes, HAND_SCRUB_STROKES_REQUIRED, 360, 945);
    }
    if (phase === 'dry') drawTargetRing(ctx, 620, 695, 73, now, '#F0AE59');
    if (phase === 'done') drawButton(ctx, PIPS_CTA_RECT, 'CONTINUE', now);
  } else if (level === 'bath') {
    drawBackground(ctx, assets.bathroom_background);
    const label = pd.bathPhase === 'shower' ? 'SHOWER' : pd.bathPhase === 'scrub' ? 'SCRUB' : pd.bathPhase === 'rinse' ? 'RINSE' : pd.bathPhase === 'towel' ? 'DRY' : 'SPARKLY!';
    drawPracticeHeader(ctx, pd, label, drawProgressDots);
    drawPip(ctx, 360, 520, pd.bathPhase === 'done' ? 'wave' : 'wash', now, false, assets, 1.02);

    // Showerhead at top
    fillRoundRect(ctx, 315, 220, 90, 36, 16, '#8BA6BD');
    if (pd.bathPhase === 'shower' || pd.bathPhase === 'rinse') {
      drawTargetRing(ctx, 360, 275, 74, now, '#59B6D0');
      ctx.strokeStyle = 'rgba(89,182,208,0.65)'; ctx.lineWidth = 5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(360 + i * 14, 265); ctx.lineTo(360 + i * 18, 360); ctx.stroke();
      }
    }
    if (pd.bathPhase === 'scrub') {
      drawTargetRing(ctx, 360, 520, 125, now, '#70C9B9');
      drawGhostHand(ctx, 270, 520, 450, 520, now);
      drawProgressDots(ctx, pd.bathScrubs, 3, 360, 740);
    }
    if (pd.bathPhase === 'towel') {
      fillRoundRect(ctx, BATH_TOWEL_RECT.x, BATH_TOWEL_RECT.y, BATH_TOWEL_RECT.w, BATH_TOWEL_RECT.h, 24, '#F7B58B');
      strokeRoundRect(ctx, BATH_TOWEL_RECT.x, BATH_TOWEL_RECT.y, BATH_TOWEL_RECT.w, BATH_TOWEL_RECT.h, 24, '#FFFFFF', 4);
      centerText(ctx, 'TOWEL', BATH_TOWEL_RECT.x + 80, BATH_TOWEL_RECT.y + 105, 20, '#FFFFFF', 900);
      drawTargetRing(ctx, BATH_TOWEL_RECT.x + 80, BATH_TOWEL_RECT.y + 105, 86, now, '#F0AE59');
    }
    if (pd.bathPhase === 'done') drawButton(ctx, PIPS_CTA_RECT, 'CONTINUE', now);
  } else if (level === 'bedtime') {
    drawBackground(ctx, assets.cozy_home_background);
    if (pd.bedtimePhase === 'done') {
      ctx.fillStyle = 'rgba(26, 39, 68, 0.56)';
      ctx.fillRect(0, 0, 720, 1280);
    }
    const label = pd.bedtimePhase === 'pajamas' ? 'PAJAMAS' : pd.bedtimePhase === 'story' ? 'STORY' : pd.bedtimePhase === 'lights' ? 'LIGHTS OFF' : 'GOOD NIGHT!';
    drawPracticeHeader(ctx, pd, label, drawProgressDots);
    if (pd.bedtimePhase === 'done') {
      drawImageContain(ctx, assets.pip_sleep, 135, 652, 470, 270);
      drawButton(ctx, PIPS_CTA_RECT, 'CONTINUE', now);
    } else {
      drawPip(ctx, 360, 480, pd.bedtimePhase === 'pajamas' ? 'idle' : 'dress', now, false, assets);
      const cards = [
        { id: 'pajamas', rect: BED_PAJAMAS_RECT, label: 'PAJAMAS', active: pd.bedtimePhase === 'pajamas', color: '#E8ECF9' },
        { id: 'story', rect: BED_STORY_RECT, label: 'STORY', active: pd.bedtimePhase === 'story', color: '#FCEBD5' },
        { id: 'lights', rect: BED_LAMP_RECT, label: 'LIGHTS', active: pd.bedtimePhase === 'lights', color: '#FFF6DE' },
      ];
      cards.forEach((c) => {
        drawFeltCard(ctx, c.rect.x, c.rect.y, c.rect.w, c.rect.h, assets, c.color, c.active);
        drawRoutineCardArt(ctx, c.id, c.rect.x + 82, c.rect.y + 62, assets);
        drawPaintedText(ctx, c.label, c.rect.x + 82, c.rect.y + 132, 16, '#432D1E', null, 700);
        if (c.active) drawTargetRing(ctx, c.rect.x + 82, c.rect.y + 82, 82, now, '#F4B64D');
      });
    }
  }

  // Active drag overlay for brush/soap
  if (state.drag?.type === 'toothbrush') drawImageContain(ctx, assets.toothbrush, state.drag.x - 54, state.drag.y - 60, 108, 120);
  else if (state.drag?.type === 'soap') drawImageContain(ctx, assets.tile_wash, state.drag.x - 55, state.drag.y - 60, 110, 120);

  drawSparkles(ctx, state.sparkles, now);
  if (!editMode) drawHomeButton(ctx);
}

function drawPracticeHeader(ctx, pd, subtitle, drawProgressDots) {
  drawWoodPlaque(ctx, 64, 34, 592, 120);
  drawPaintedText(ctx, "PIP'S DAY", 360, 70, 28, '#432D1E', 'rgba(255,250,238,0.9)', 700);
  drawPaintedText(ctx, subtitle, 360, 106, 20, '#3E8F82', 'rgba(255,250,238,0.9)', 700);
  drawProgressDots(ctx, pd.practiceIndex, pd.practiceLevels.length, 360, 134, 'clock');
}

function drawRoutineCardArt(ctx, id, cx, cy, assets) {
  if (id === 'wake' && assets.alarm_clock?.complete) {
    ctx.drawImage(assets.alarm_clock, cx - 30, cy - 34, 60, 68);
  } else if ((id === 'wash' || id === 'soap' || id === 'wet' || id === 'palms' || id === 'fingers') && assets.tile_wash?.complete) {
    ctx.drawImage(assets.tile_wash, cx - 32, cy - 32, 64, 64);
  } else if ((id === 'brush' || id === 'top' || id === 'bottom' || id === 'tongue') && assets.toothbrush?.complete) {
    ctx.drawImage(assets.toothbrush, cx - 32, cy - 32, 64, 64);
  } else if ((id === 'breakfast' || id === 'dinner') && assets.tile_breakfast?.complete) {
    ctx.drawImage(assets.tile_breakfast, cx - 32, cy - 32, 64, 64);
  } else if ((id === 'pajamas' || id === 'change') && assets.tile_dress?.complete) {
    ctx.drawImage(assets.tile_dress, cx - 32, cy - 32, 64, 64);
  } else if (id === 'water' && assets.food_water?.complete) {
    ctx.drawImage(assets.food_water, cx - 22, cy - 36, 44, 72);
  } else if (id === 'toilet') {
    ctx.save();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#C8DDD5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect?.(cx - 20, cy - 28, 40, 26, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 22, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = id === 'sleep' || id === 'lights' ? '#8094C7' : id === 'story' ? '#E4A14B' : '#60BEAA';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawSpeakerIcon(ctx, cx, cy, now) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy - 10);
  ctx.lineTo(cx - 10, cy - 10);
  ctx.lineTo(cx + 6, cy - 22);
  ctx.lineTo(cx + 6, cy + 22);
  ctx.lineTo(cx - 10, cy + 10);
  ctx.lineTo(cx - 22, cy + 10);
  ctx.closePath();
  ctx.fill();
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

function finishPracticeLevel(state, now) {
  state.adventure = createMorningAdventure();
  state.pipsDay = advancePracticeLevel(state.pipsDay, now);
  if (state.pipsDay.mode === 'done') playCheerSound();
  else playHappySound();
  spawnSparkles(state, 360, 500, now);
}

export function handlePipsDayInput(state, phase, point, onComplete) {
  const pd = state.pipsDay;
  const now = performance.now();

  if (now < (state.adaptive?.revealUntil || 0)) return;

  if (pd.mode === 'done') {
    if (phase === 'up' && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      onComplete(computePipsDayStars(pd.misses));
    }
    return;
  }

  if (pd.mode === 'sequence') {
    if (phase === 'up' && !state.drag && pointInRect(point.x, point.y, PIPS_SPEAKER_RECT)) {
      speakPipsDayPrompt(pd);
      window.lib?.haptics?.play?.('tap');
      return;
    }
    const seq = getCurrentSequenceDef(pd);
    if (!seq) return;
    const trayRects = getSequenceTrayRects(pd.seqTray);
    const slotRects = getSequenceSlotRects(seq.cards.length);

    if (phase === 'down') {
      const tr = trayRects.find((t) => pointInRect(point.x, point.y, t));
      if (tr) state.drag = { type: 'seq_card', cardId: tr.id, x: point.x, y: point.y, startX: point.x, startY: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'seq_card') {
      state.drag.x = point.x; state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') { state.drag = null; return; }
    if (phase === 'up' && state.drag?.type === 'seq_card') {
      const { cardId, startX, startY } = state.drag;
      state.drag = null;
      const isTap = Math.hypot(point.x - startX, point.y - startY) < 24;
      let targetSlot = slotRects.findIndex((s) => pointInRect(point.x, point.y, s));
      if (targetSlot < 0 && isTap) targetSlot = pd.seqSlots.findIndex((s) => s === null);
      if (targetSlot >= 0) {
        const res = placeSequenceCard(pd, cardId, targetSlot, now);
        state.pipsDay = res.state;
        if (res.correct) {
          state.adaptive = res.state.seqIndex !== pd.seqIndex || res.state.mode !== pd.mode
            ? finishAdaptiveRound(state.adaptive)
            : recordAdaptiveCorrect(state.adaptive);
          playPopSound();
          playHappySound();
          spawnSparkles(state, point.x, point.y, now);
          window.lib?.haptics?.play?.('success');
        } else {
          const nextOpen = pd.seqSlots.findIndex((s) => s === null);
          const tid = nextOpen >= 0 ? seq.cards[nextOpen].id : null;
          const m = recordAdaptiveMiss(state.adaptive, tid, now);
          state.adaptive = m.state;
          if (m.shouldReveal) playHappySound();
          else playWiggleSound();
          window.lib?.haptics?.play?.('warning');
        }
      }
    }
    return;
  }

  // PRACTICE input
  const level = getCurrentPracticeLevel(pd);
  if (level === 'wake') {
    if (phase !== 'up') return;
    if (state.adventure.wakeComplete && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      finishPracticeLevel(state, now);
    } else if (!state.adventure.wakeComplete && pointInRect(point.x, point.y, CLOCK_RECT)) {
      state.adventure = wakePip(state.adventure);
      playHappySound();
      spawnSparkles(state, 555, 420, now);
    }
  } else if (level === 'brush') {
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
        playHappySound();
        spawnSparkles(state, point.x, point.y, now);
      } else {
        state.adventure = registerBrushMiss(state.adventure);
        playWiggleSound();
      }
      state.drag = null;
    } else if (phase === 'up' && state.adventure.brushStrokes >= 4 && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      finishPracticeLevel(state, now);
    }
  } else if (level === 'wash') {
    // Ensure adventure stage is 'wash' for performHandwashAction
    if (state.adventure.stage !== 'wash') state.adventure = { ...state.adventure, stage: 'wash' };
    const phaseNow = state.adventure.handwashPhase;
    if (phase === 'down' && phaseNow === 'soap' && pointInRect(point.x, point.y, SOAP_RECT)) {
      state.drag = { type: 'soap', startX: point.x, startY: point.y, x: point.x, y: point.y };
    } else if (phase === 'down' && phaseNow === 'scrub' && pointInRect(point.x, point.y, HANDS_RECT)) {
      state.drag = { type: 'hand-rub', startX: point.x, startY: point.y, x: point.x, y: point.y };
    } else if (phase === 'move' && (state.drag?.type === 'soap' || state.drag?.type === 'hand-rub')) {
      state.drag.x = point.x; state.drag.y = point.y;
    } else if (phase === 'up' && state.drag?.type === 'soap') {
      const boost = Math.min(3, state.adventure.soapMisses) * 20;
      const forgivingHands = { x: HANDS_RECT.x - boost, y: HANDS_RECT.y - boost, w: HANDS_RECT.w + boost * 2, h: HANDS_RECT.h + boost * 2 };
      if (pointInRect(point.x, point.y, forgivingHands)) {
        state.adventure = performHandwashAction(state.adventure, 'soap');
        playHappySound();
      } else {
        state.adventure = registerSoapMiss(state.adventure);
        playWiggleSound();
      }
      state.drag = null;
    } else if (phase === 'up' && state.drag?.type === 'hand-rub') {
      if (isHandScrubValid(state.drag.startX, state.drag.startY, point.x, point.y, state.adventure.handwashMisses) && pointInRect(point.x, point.y, HANDS_RECT)) {
        state.adventure = performHandwashAction(state.adventure, 'stroke');
        playHappySound();
        spawnSparkles(state, point.x, point.y, now);
      } else {
        state.adventure = registerHandwashMiss(state.adventure);
        playWiggleSound();
      }
      state.drag = null;
    } else if (phase === 'up' && (phaseNow === 'wet' || phaseNow === 'rinse') && pointInRect(point.x, point.y, FAUCET_RECT)) {
      state.adventure = performHandwashAction(state.adventure, 'faucet');
      playHappySound();
    } else if (phase === 'up' && phaseNow === 'dry' && pointInRect(point.x, point.y, TOWEL_RECT)) {
      state.adventure = performHandwashAction(state.adventure, 'towel');
      playHappySound();
    } else if (phase === 'up' && phaseNow === 'done' && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      finishPracticeLevel(state, now);
    }
  } else if (level === 'bath') {
    if (pd.bathPhase === 'scrub') {
      if (phase === 'down' && pointInRect(point.x, point.y, BATH_PIP_RECT)) {
        state.drag = { type: 'bath-scrub', startX: point.x, startY: point.y };
      } else if (phase === 'up' && state.drag?.type === 'bath-scrub') {
        const moved = Math.hypot(point.x - state.drag.startX, point.y - state.drag.startY) >= 50;
        state.drag = null;
        if (moved || pointInRect(point.x, point.y, BATH_PIP_RECT)) {
          const res = advanceBathAction(pd, 'scrub', now);
          state.pipsDay = res.state;
          if (res.changed) { playHappySound(); spawnSparkles(state, point.x, point.y, now); }
        }
      }
      return;
    }
    if (phase !== 'up') return;
    if ((pd.bathPhase === 'shower' || pd.bathPhase === 'rinse') && pointInRect(point.x, point.y, BATH_SHOWER_RECT)) {
      state.pipsDay = advanceBathAction(pd, 'shower', now).state;
      playHappySound();
    } else if (pd.bathPhase === 'towel' && pointInRect(point.x, point.y, BATH_TOWEL_RECT)) {
      state.pipsDay = advanceBathAction(pd, 'towel', now).state;
      playHappySound();
    } else if (pd.bathPhase === 'done' && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      finishPracticeLevel(state, now);
    }
  } else if (level === 'bedtime') {
    if (phase !== 'up') return;
    if (pd.bedtimePhase === 'pajamas' && pointInRect(point.x, point.y, BED_PAJAMAS_RECT)) {
      state.pipsDay = advanceBedtimeAction(pd, 'pajamas', now).state;
      playHappySound(); spawnSparkles(state, point.x, point.y, now);
    } else if (pd.bedtimePhase === 'story' && pointInRect(point.x, point.y, BED_STORY_RECT)) {
      state.pipsDay = advanceBedtimeAction(pd, 'story', now).state;
      playHappySound(); spawnSparkles(state, point.x, point.y, now);
    } else if (pd.bedtimePhase === 'lights' && pointInRect(point.x, point.y, BED_LAMP_RECT)) {
      state.pipsDay = advanceBedtimeAction(pd, 'lights', now).state;
      playHappySound(); spawnSparkles(state, point.x, point.y, now);
    } else if (pd.bedtimePhase === 'done' && pointInRect(point.x, point.y, PIPS_CTA_RECT)) {
      finishPracticeLevel(state, now);
    }
  }
}
