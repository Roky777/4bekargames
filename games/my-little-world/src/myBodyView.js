// Rendering and input handling for the redesigned "My Body" screen in Pip's bedroom.
import { drawBuddyAvatar } from './avatarRenderer.js';
import { playGiggleSound, playHappySound, playPopSound, playSenseSound, playWiggleSound, speakText } from './audio.js';
import {
  drawBoardGameTile,
  drawDropAnims,
  drawPaintedButton,
  drawPaintedText,
  drawSpeechBubble,
  drawWickerBasket,
  drawWoodPlaque,
  spawnDropAnim,
} from './artStyle.js';
import {
  finishAdaptiveRound,
  getAdaptiveParams,
  recordAdaptiveCorrect,
  recordAdaptiveMiss,
} from './adaptive.js';
import {
  G1_SENSE_BASKETS,
  answerMyBodyQuestion,
  computeMyBodyStars,
  getCurrentMyBodyQuestion,
  getCurrentMyBodyRound,
  getMyBodyProgress,
} from './myBody.js';

export const SPEAKER_BTN_RECT = { x: 118, y: 704, w: 102, h: 102 };
export const MY_BODY_CTA_RECT = { x: 210, y: 1080, w: 300, h: 98 };

// Hitboxes matching the 4-head-tall Buddy standing in the ornate mirror at (360, 468, scale 1.48)
const MIRROR_PART_SPOTS = {
  head: [{ x: 360, y: 322, r: 66 }],
  hair: [{ x: 360, y: 296, r: 66 }],
  eyebrows: [{ x: 360, y: 300, r: 46 }],
  eyes: [{ x: 360, y: 316, r: 48 }],
  ears: [{ x: 292, y: 324, r: 42 }, { x: 428, y: 324, r: 42 }],
  nose: [{ x: 360, y: 334, r: 40 }],
  mouth: [{ x: 360, y: 354, r: 44 }],
  teeth: [{ x: 360, y: 354, r: 48 }],
  chin: [{ x: 360, y: 376, r: 42 }],
  shoulder: [{ x: 304, y: 420, r: 46 }, { x: 416, y: 420, r: 46 }],
  elbow: [{ x: 278, y: 478, r: 48 }, { x: 442, y: 478, r: 48 }],
  wrist: [{ x: 280, y: 536, r: 48 }, { x: 440, y: 536, r: 48 }],
  hands: [{ x: 280, y: 536, r: 54 }, { x: 440, y: 536, r: 54 }],
  nails: [{ x: 280, y: 536, r: 54 }, { x: 440, y: 536, r: 54 }],
  tummy: [{ x: 360, y: 476, r: 56 }],
  knees: [{ x: 330, y: 598, r: 48 }, { x: 390, y: 598, r: 48 }],
  ankle: [{ x: 328, y: 660, r: 48 }, { x: 392, y: 660, r: 48 }],
  feet: [{ x: 328, y: 676, r: 54 }, { x: 392, y: 676, r: 54 }],
  // Grade 3 inner organs (x-ray)
  brain: [{ x: 360, y: 320, r: 54 }],
  heart: [{ x: 378, y: 446, r: 42 }],
  lungs: [{ x: 336, y: 448, r: 40 }, { x: 384, y: 448, r: 40 }],
  stomach: [{ x: 356, y: 492, r: 46 }],
  bones: [{ x: 290, y: 472, r: 46 }],
  muscles: [{ x: 430, y: 472, r: 46 }],
};

const DRAG_CARD_RECT = { x: 280, y: 822, w: 160, h: 142 };

const SENSE_BASKET_RECTS = G1_SENSE_BASKETS.map((b, i) => ({
  id: b.id,
  label: b.label,
  x: 36 + i * 132,
  y: 995,
  w: 120,
  h: 128,
}));

const HABIT_BASKET_RECTS = [
  { id: 'good', label: 'GOOD', x: 132, y: 992, w: 212, h: 132, color: '#DFF4EE' },
  { id: 'not_good', label: 'NOT GOOD', x: 376, y: 992, w: 212, h: 132, color: '#FCE5E1' },
];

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

export function speakMyBodyPrompt(state) {
  const q = getCurrentMyBodyQuestion(state);
  if (!q) return;
  if (q.sound) playSenseSound(q.sound);
  speakText(q.speech);
}

function drawBedroomDetails(ctx, now) {
  // 1. Cozy patterned oval rug under the standing mirror
  ctx.save();
  ctx.fillStyle = '#E8A87C';
  ctx.beginPath(); ctx.ellipse(360, 682, 240, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F7DFC2';
  ctx.beginPath(); ctx.ellipse(360, 682, 200, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#74C2B3';
  ctx.beginPath(); ctx.ellipse(360, 682, 148, 21, 0, 0, Math.PI * 2); ctx.fill();

  // 2. Painted wooden toy shelf on upper-right wall with toy blocks & plush star
  fillRoundRect(ctx, 526, 250, 152, 18, 8, '#D79E5C');
  strokeRoundRect(ctx, 526, 250, 152, 18, 8, '#B67B3C', 2.5);
  // Toy blocks
  fillRoundRect(ctx, 544, 214, 34, 34, 6, '#F28C7D');
  fillRoundRect(ctx, 582, 220, 28, 28, 6, '#6BBBE0');
  fillRoundRect(ctx, 558, 186, 30, 28, 6, '#F6C244');
  // Plush star on shelf
  ctx.fillStyle = '#FFF2A6';
  ctx.beginPath(); ctx.arc(640, 232, 18, 0, Math.PI * 2); ctx.fill();

  // 3. Glowing star nightlight near baseboard
  const glow = 0.32 + Math.sin(now / 520) * 0.08;
  const nGrad = ctx.createRadialGradient(646, 560, 6, 646, 560, 48);
  nGrad.addColorStop(0, `rgba(255, 224, 120, ${glow + 0.35})`);
  nGrad.addColorStop(1, 'rgba(255, 224, 120, 0)');
  ctx.fillStyle = nGrad;
  ctx.beginPath(); ctx.arc(646, 560, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFE47A';
  ctx.beginPath(); ctx.arc(646, 560, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawMyBodyScene(ctx, state, now, assets, editMode, helpers) {
  const { drawBackground, drawPip, drawStarRow, drawGhostHand, drawHomeButton, drawProgressDots } = helpers;
  let mb = state.myBody;
  const ap = getAdaptiveParams(state.adaptive);

  // Gentle auto-continue after 2 wrong tries revealed the answer
  if (!editMode && state.adaptive?.revealUntil > 0 && now >= state.adaptive.revealUntil) {
    const rq = getCurrentMyBodyQuestion(mb);
    if (rq) {
      const prevR = mb.roundIndex;
      const res = answerMyBodyQuestion(mb, rq.target, now);
      state.myBody = res.state;
      mb = res.state;
      state.adaptive = res.state.roundIndex !== prevR ? finishAdaptiveRound(state.adaptive) : recordAdaptiveCorrect(state.adaptive);
      playHappySound();
    }
  }

  const q = getCurrentMyBodyQuestion(mb);
  const round = getCurrentMyBodyRound(mb);
  const qKey = q ? `${mb.roundIndex}-${mb.questionIndex}-${q.id}` : 'done';
  if (!editMode && q && mb.lastSpokenKey !== qKey) {
    mb.lastSpokenKey = qKey;
    speakMyBodyPrompt(mb);
  }

  drawBackground(ctx, assets.cartoon_bedroom_bg || assets.cozy_home_background);

  // Header with themed star progress tokens
  drawWoodPlaque(ctx, 64, 38, 592, 102, assets);
  drawPaintedText(ctx, 'MY BODY', 360, 74, 30, '#432D1E', 'rgba(255,250,238,0.9)', 700);
  const prog = getMyBodyProgress(mb);
  drawProgressDots(ctx, prog.completed, prog.total, 360, 114, 'star');

  // Ornate Wooden Standing Mirror
  const mirrorImg = assets.ornate_mirror;
  if (mirrorImg?.complete && mirrorImg.naturalWidth > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(52, 34, 18, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(mirrorImg, 210, 148, 300, 560);
    ctx.restore();
  }

  // Child Avatar standing inside the mirror (~4 heads tall, articulated!)
  const lookAt = state.drag ? { x: state.drag.x, y: state.drag.y } : null;
  const pose = now < mb.wiggleUntil ? 'encouraging' : now < mb.poseUntil ? mb.activePose : lookAt ? 'thinking' : 'idle';
  const activePart = now < mb.poseUntil ? mb.activePart : null;
  const revealing = now < (state.adaptive?.revealUntil || 0);

  // Body-part targets are INVISIBLE until needed; only when needed, glow directly on the body!
  const needsGlow = round && (round.type === 'tap_part' || round.type === 'tap_sense' || round.type === 'tap_xray' || round.type === 'match_job' || round.type === 'sort_hygiene');
  const showPartGlow = needsGlow && (mb.roundMisses > 0 || ap.level === 0 || revealing);

  drawBuddyAvatar(ctx, 360, 468, state.world.avatar, {
    pose,
    activePart,
    glowPart: showPartGlow ? q?.target : null,
    now,
    scale: 1.48,
    lookAt,
  });

  // Grade 3 X-ray inner organs overlay
  if (round && (round.type === 'tap_xray' || round.type === 'match_job')) {
    drawXRayOverlay(ctx, q?.target, showPartGlow, now);
  }

  // Soft reflection shine across mirror glass
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(275, 240); ctx.lineTo(315, 240); ctx.lineTo(255, 580); ctx.lineTo(245, 580);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (mb.done) {
    drawStarRow(ctx, computeMyBodyStars(mb.misses), 360, 790, 30, 72);
    drawPaintedButton(ctx, MY_BODY_CTA_RECT, state.world.heroDayActive ? 'NEXT' : 'DONE', now, assets, 'teal');
    drawSparkles(ctx, state.sparkles, now);
    if (!editMode) drawHomeButton(ctx);
    return;
  }

  // Painted Megaphone/Shell Speaker Button + Painted Paper Speech Bubble from Pip
  const speakerPressed = Boolean(state.pressedPoint && pointInRect(state.pressedPoint.x, state.pressedPoint.y, SPEAKER_BTN_RECT));
  drawPaintedButton(ctx, SPEAKER_BTN_RECT, '', now, assets, 'teal', speakerPressed);
  drawMegaphoneShellIcon(ctx, SPEAKER_BTN_RECT.x + 51, SPEAKER_BTN_RECT.y + 51 + (speakerPressed ? 4 : 0), now);

  drawSpeechBubble(ctx, 236, 712, 366, 86, q?.label || '', 'left');

  if (showPartGlow && q) {
    const spots = MIRROR_PART_SPOTS[q.target];
    if (spots?.[0]) {
      drawGhostHand(ctx, 419, 710, spots[0].x, spots[0].y, now, 0.82, ap.cueSpeed);
    }
  }

  // Visual cue item for tap_sense (Grade 1b)
  if (round?.type === 'tap_sense' && q) {
    drawBoardGameTile(ctx, 285, 830, 150, 140, {
      assets,
      drawArt: (c, ax, ay) => drawPictureItem(c, q.id, ax, ay, assets, now),
    });
  }

  // Sorting UI
  if (round?.type === 'sort_senses' && q) {
    SENSE_BASKET_RECTS.forEach((b) => {
      const glow = mb.roundMisses > 0 && b.id === q.target;
      drawWickerBasket(ctx, b.x, b.y, b.w, b.h, b.label, assets, glow);
      drawSenseBasketIcon(ctx, b.id, b.x + b.w / 2, b.y + 42);
    });
    drawDraggableItemCard(ctx, state, q.id, mb.wiggleUntil, now, assets);
    if (mb.roundMisses > 0) {
      const targetBasket = SENSE_BASKET_RECTS.find((b) => b.id === q.target);
      if (targetBasket) drawGhostHand(ctx, 360, 893, targetBasket.x + targetBasket.w / 2, targetBasket.y + 64, now, 0.82, ap.cueSpeed);
    }
  } else if (round?.type === 'sort_hygiene' && q) {
    drawDraggableItemCard(ctx, state, q.id, mb.wiggleUntil, now, assets);
  } else if (round?.type === 'sort_habits' && q) {
    HABIT_BASKET_RECTS.forEach((b) => {
      const glow = mb.roundMisses > 0 && b.id === q.target;
      drawWickerBasket(ctx, b.x, b.y, b.w, b.h, b.label, assets, glow, b.color);
    });
    drawDraggableItemCard(ctx, state, q.id, mb.wiggleUntil, now, assets);
    if (mb.roundMisses > 0) {
      const targetBasket = HABIT_BASKET_RECTS.find((b) => b.id === q.target);
      if (targetBasket) drawGhostHand(ctx, 360, 893, targetBasket.x + targetBasket.w / 2, targetBasket.y + 66, now, 0.82, ap.cueSpeed);
    }
  }

  drawDropAnims(ctx, state.dropAnims, now, (c, id, dx, dy) => drawPictureItem(c, id, dx, dy, assets, now));
  drawSparkles(ctx, state.sparkles, now);
  if (!editMode) drawHomeButton(ctx);
}

function drawDraggableItemCard(ctx, state, itemId, wiggleUntil, now, assets) {
  const dragging = state.drag?.type === 'mybody_item';
  const wiggle = now < wiggleUntil ? Math.sin(now / 32) * 14 : 0;
  const x = dragging ? state.drag.x - 80 : DRAG_CARD_RECT.x + wiggle;
  const y = dragging ? state.drag.y - 71 : DRAG_CARD_RECT.y;
  drawBoardGameTile(ctx, x, y, 160, 142, {
    assets,
    dragging,
    drawArt: (c, ax, ay) => drawPictureItem(c, itemId, ax, ay, assets, now),
  });
}

// Little painted megaphone / shell speaker icon
function drawMegaphoneShellIcon(ctx, cx, cy, now) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#FFF9EE';
  ctx.strokeStyle = '#3A7C70';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(10, -22);
  ctx.quadraticCurveTo(22, 0, 10, 22);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Megaphone handle
  ctx.fillStyle = '#F6C244';
  ctx.beginPath(); ctx.roundRect?.(-16, 8, 9, 14, 4); ctx.fill();
  // Warm sound wave
  const pulse = Math.sin(now / 260) * 2;
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(16, 0, 10 + pulse, -0.65, 0.65); ctx.stroke();
  ctx.restore();
}

function drawXRayOverlay(ctx, targetId, showGlow, now) {
  ctx.save();
  ctx.globalAlpha = 0.88;
  const isGlow = (id) => showGlow && targetId === id;
  // Brain
  ctx.fillStyle = isGlow('brain') ? '#FFE27A' : '#F6A5B8';
  ctx.beginPath(); ctx.ellipse(360, 320, 28, 19, 0, 0, Math.PI * 2); ctx.fill();
  // Lungs
  ctx.fillStyle = isGlow('lungs') ? '#FFE27A' : '#8AD8EE';
  ctx.beginPath(); ctx.ellipse(336, 448, 20, 28, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(384, 448, 20, 28, -0.15, 0, Math.PI * 2); ctx.fill();
  // Heart
  const beat = 1 + Math.sin(now / 180) * 0.06;
  ctx.fillStyle = isGlow('heart') ? '#FFE27A' : '#F26B73';
  ctx.beginPath(); ctx.arc(378, 446, 14 * beat, 0, Math.PI * 2); ctx.fill();
  // Stomach
  ctx.fillStyle = isGlow('stomach') ? '#FFE27A' : '#F6BE65';
  ctx.beginPath(); ctx.ellipse(356, 492, 22, 14, -0.2, 0, Math.PI * 2); ctx.fill();
  // Bones
  ctx.strokeStyle = isGlow('bones') ? '#FFE27A' : '#FFFFFF';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(294, 446); ctx.lineTo(282, 498); ctx.stroke();
  // Muscles
  ctx.fillStyle = isGlow('muscles') ? '#FFE27A' : '#E87373';
  ctx.beginPath(); ctx.ellipse(428, 470, 11, 22, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSenseBasketIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'eyes') {
    ctx.fillStyle = '#2E3D52';
    ctx.beginPath(); ctx.ellipse(-12, 0, 7, 10, 0, 0, Math.PI * 2); ctx.ellipse(12, 0, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'ears') {
    ctx.fillStyle = '#F2B89A';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 19, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'nose') {
    ctx.fillStyle = '#F2B89A';
    ctx.beginPath(); ctx.arc(0, 3, 12, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'mouth') {
    ctx.fillStyle = '#EE7A78';
    ctx.beginPath(); ctx.arc(0, -3, 18, 0, Math.PI); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#F2B89A';
    ctx.beginPath(); ctx.arc(0, 5, 13, 0, Math.PI * 2); ctx.fill();
    for (let i = -2; i <= 2; i++) fillRoundRect(ctx, i * 6 - 2.5, -16 + Math.abs(i) * 3, 5, 16, 2.5, '#F2B89A');
  }
  ctx.restore();
}

function drawPictureItem(ctx, id, cx, cy, assets, now) {
  ctx.save();
  if (id === 'bell' && assets.sensory_bell?.complete) {
    ctx.drawImage(assets.sensory_bell, cx - 32, cy - 46, 64, 92);
  } else if (id === 'toothbrush' && assets.toothbrush?.complete) {
    ctx.drawImage(assets.toothbrush, cx - 42, cy - 42, 84, 84);
  } else if (id === 'soap' && assets.tile_wash?.complete) {
    ctx.drawImage(assets.tile_wash, cx - 42, cy - 42, 84, 84);
  } else if (id === 'rainbow') {
    const colors = ['#F27A7D', '#F6BD5A', '#74C98B', '#6BBBE0'];
    colors.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, cy + 20, 42 - i * 8, Math.PI, Math.PI * 2); ctx.stroke();
    });
  } else if (id === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = '#F28C9A';
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 12, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#F6C244'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'lemon') {
    ctx.fillStyle = '#F7D24B'; ctx.beginPath(); ctx.ellipse(cx, cy, 34, 24, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'teddy') {
    ctx.fillStyle = '#C68B59';
    ctx.beginPath(); ctx.arc(cx - 18, cy - 18, 11, 0, Math.PI * 2); ctx.arc(cx + 18, cy - 18, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8C39E'; ctx.beginPath(); ctx.ellipse(cx, cy + 7, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'dog') {
    ctx.fillStyle = '#B88456'; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 24, cy, 8, 18, 0.2, 0, Math.PI * 2); ctx.ellipse(cx + 24, cy, 8, 18, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'rain') {
    ctx.fillStyle = '#9ACAE8';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx + i * 20, cy + 12, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#DCEBF4';
    ctx.beginPath(); ctx.arc(cx - 14, cy - 14, 18, 0, Math.PI * 2); ctx.arc(cx + 8, cy - 18, 20, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'comb') {
    fillRoundRect(ctx, cx - 34, cy - 16, 68, 14, 6, '#F4B64D');
    for (let i = 0; i < 6; i++) fillRoundRect(ctx, cx - 28 + i * 10, cy - 4, 5, 22, 2, '#F4B64D');
  } else if (id === 'clipper') {
    fillRoundRect(ctx, cx - 26, cy - 10, 52, 18, 8, '#8BA6BD');
  } else if (id === 'tissue') {
    fillRoundRect(ctx, cx - 30, cy + 2, 60, 24, 8, '#74C2B3');
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(cx - 14, cy + 2); ctx.lineTo(cx, cy - 28); ctx.lineTo(cx + 18, cy + 2); ctx.fill();
  } else if (id === 'sleep') {
    ctx.fillStyle = '#F6C244'; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx + 10, cy - 6, 22, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'water' && assets.food_water?.complete) {
    ctx.drawImage(assets.food_water, cx - 26, cy - 44, 52, 88);
  } else if (id === 'exercise') {
    ctx.fillStyle = '#5BB9A8'; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'sweets' && assets.food_cookie?.complete) {
    ctx.drawImage(assets.food_cookie, cx - 40, cy - 40, 80, 80);
  } else if (id === 'screens') {
    fillRoundRect(ctx, cx - 32, cy - 22, 64, 44, 8, '#3B4B61');
    fillRoundRect(ctx, cx - 26, cy - 16, 52, 32, 4, '#88C8F2');
  } else if (id === 'wash') {
    ctx.fillStyle = '#82DEEC'; ctx.beginPath(); ctx.arc(cx - 12, cy, 16, 0, Math.PI * 2); ctx.arc(cx + 14, cy - 8, 12, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function spawnSparkles(state, x, y, now) {
  if (!state.sparkles) state.sparkles = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    state.sparkles.push({
      x, y,
      vx: Math.cos(a) * (1.8 + (i % 3)),
      vy: Math.sin(a) * (1.8 + (i % 3)),
      born: now,
      until: now + 700,
    });
  }
}

function drawSparkles(ctx, sparkles, now) {
  if (!sparkles?.length) return;
  ctx.save();
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    if (now >= s.until) {
      sparkles.splice(i, 1);
      continue;
    }
    const age = (now - s.born) / 16;
    ctx.globalAlpha = 1 - (now - s.born) / (s.until - s.born);
    ctx.fillStyle = i % 2 === 0 ? '#FFD15C' : '#63D4BE';
    ctx.beginPath();
    ctx.arc(s.x + s.vx * age, s.y + s.vy * age, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function findHitPart(x, y, preferredTarget) {
  const checkSpot = (id) => {
    const spots = MIRROR_PART_SPOTS[id] || [];
    return spots.some((s) => Math.hypot(x - s.x, y - s.y) <= s.r);
  };
  if (preferredTarget && checkSpot(preferredTarget)) return preferredTarget;
  for (const id of Object.keys(MIRROR_PART_SPOTS)) {
    if (checkSpot(id)) return id;
  }
  return null;
}

function applyMyBodyOutcome(state, res, q, x, y, now) {
  state.myBody = res.state;
  if (res.correct) {
    const prevR = state.myBody.roundIndex;
    state.adaptive = res.finished || res.state.roundIndex !== prevR
      ? finishAdaptiveRound(state.adaptive)
      : recordAdaptiveCorrect(state.adaptive);
    playPopSound();
    playGiggleSound();
    spawnSparkles(state, x, y, now);
    window.lib?.haptics?.play?.('success');
  } else {
    const m = recordAdaptiveMiss(state.adaptive, q.target, now);
    state.adaptive = m.state;
    if (m.shouldReveal) playHappySound();
    else playWiggleSound();
    window.lib?.haptics?.play?.('warning');
  }
}

export function handleMyBodyInput(state, phase, point, onComplete) {
  const mb = state.myBody;
  const now = performance.now();

  if (now < (state.adaptive?.revealUntil || 0)) return;

  if (mb.done) {
    if (phase === 'up' && pointInRect(point.x, point.y, MY_BODY_CTA_RECT)) {
      onComplete(computeMyBodyStars(mb.misses));
    }
    return;
  }

  if (phase === 'up' && !state.drag && pointInRect(point.x, point.y, SPEAKER_BTN_RECT)) {
    speakMyBodyPrompt(mb);
    window.lib?.haptics?.play?.('tap');
    return;
  }

  const round = getCurrentMyBodyRound(mb);
  const q = getCurrentMyBodyQuestion(mb);
  if (!round || !q) return;

  if (round.type === 'sort_senses' || round.type === 'sort_hygiene' || round.type === 'sort_habits') {
    if (phase === 'down' && pointInRect(point.x, point.y, DRAG_CARD_RECT)) {
      state.drag = { type: 'mybody_item', x: point.x, y: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'mybody_item') {
      state.drag.x = point.x;
      state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') {
      state.drag = null;
      return;
    }
    if (phase === 'up') {
      let choice = null;
      if (round.type === 'sort_senses') {
        const b = SENSE_BASKET_RECTS.find((r) => pointInRect(point.x, point.y, r));
        if (b) choice = b.id;
      } else if (round.type === 'sort_habits') {
        const b = HABIT_BASKET_RECTS.find((r) => pointInRect(point.x, point.y, r));
        if (b) choice = b.id;
      } else if (round.type === 'sort_hygiene') {
        choice = findHitPart(point.x, point.y, q.target);
      }
      state.drag = null;
      if (choice) {
        const prevR = mb.roundIndex;
        const res = answerMyBodyQuestion(mb, choice, now);
        if (res.correct && (round.type === 'sort_senses' || round.type === 'sort_habits')) {
          spawnDropAnim(state, q.id, point.x, point.y, point.x, point.y + 10, now);
        }
        applyMyBodyOutcome(state, res, q, point.x, point.y, now);
        if (res.correct && res.state.roundIndex !== prevR) state.adaptive = finishAdaptiveRound(state.adaptive);
      }
    }
    return;
  }

  if (phase === 'up') {
    const hitId = findHitPart(point.x, point.y, q.target);
    if (hitId) {
      const prevR = mb.roundIndex;
      const res = answerMyBodyQuestion(mb, hitId, now);
      applyMyBodyOutcome(state, res, q, point.x, point.y, now);
      if (res.correct && res.state.roundIndex !== prevR) state.adaptive = finishAdaptiveRound(state.adaptive);
    }
  }
}
