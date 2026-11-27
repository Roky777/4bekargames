// Rendering and input handling for the "Lunchbox" place on the kitchen table.
import { drawBuddyAvatar } from './avatarRenderer.js';
import { playCheerSound, playHappySound, playPopSound, playWiggleSound, speakText } from './audio.js';
import {
  drawBoardGameTile,
  drawDropAnims,
  drawFeltCard,
  drawPaintedButton,
  drawPaintedText,
  drawSceneSlot,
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
  G1_FOODS,
  G2_FOODS,
  G2_GROUPS,
  G3_PLATE_SECTIONS,
  G3_TIME_MEALS,
  answerG1Sort,
  answerG2Drink,
  answerG2Sort,
  answerG3Time,
  computeLunchStars,
  fixG3SweetLunch,
  getCurrentLunchRound,
  packHealthyFood,
  placeG3Plate,
} from './lunchbox.js';

export const LUNCH_SPEAKER_RECT = { x: 118, y: 400, w: 98, h: 98 };
export const LUNCH_CTA_RECT = { x: 210, y: 1080, w: 300, h: 98 };

const G1_BASKETS = [
  { id: 'everyday', label: 'EVERY DAY', x: 96, y: 890, w: 244, h: 162, color: '#DFF4E4', border: '#59B879' },
  { id: 'sometimes', label: 'SOMETIMES', x: 380, y: 904, w: 244, h: 148, color: '#FCEBD5', border: '#E4A14B' },
];

const G1_DRAG_CARD = { x: 280, y: 690, w: 160, h: 146 };

const PACK_SLOTS = [
  { x: 175, y: 635, w: 165, h: 195 },
  { x: 375, y: 590, w: 170, h: 110 },
  { x: 375, y: 715, w: 170, h: 110 },
];
const PACK_TRAY = [
  { id: 'apple', x: 52, y: 912, w: 114, h: 120 },
  { id: 'carrot', x: 178, y: 912, w: 114, h: 120 },
  { id: 'milk', x: 304, y: 912, w: 114, h: 120 },
  { id: 'rice', x: 430, y: 912, w: 114, h: 120 },
  { id: 'candy', x: 556, y: 912, w: 114, h: 120 },
];

const G2_GROUP_RECTS = G2_GROUPS.map((g, i) => ({
  ...g,
  x: i < 3 ? 52 + i * 212 : 158 + (i - 3) * 212,
  y: i < 3 ? 765 : 935,
  w: 192,
  h: 144,
}));
const G2_DRAG_CARD = { x: 280, y: 565, w: 160, h: 146 };

const G2_DRINK_RECTS = [
  { id: 'water', label: 'WATER', x: 120, y: 680, w: 210, h: 240 },
  { id: 'soda', label: 'SODA', x: 390, y: 680, w: 210, h: 240 },
];

const G3_PLATE_RECTS = {
  produce: { x: 140, y: 525, w: 205, h: 270 },
  grains: { x: 360, y: 525, w: 190, h: 128 },
  protein: { x: 360, y: 667, w: 190, h: 128 },
  dairy: { x: 562, y: 590, w: 120, h: 150 },
};
const G3_PLATE_TRAY = [
  { id: 'apple', x: 78, y: 912, w: 126, h: 122 },
  { id: 'roti', x: 218, y: 912, w: 126, h: 122 },
  { id: 'dal', x: 358, y: 912, w: 126, h: 122 },
  { id: 'milk', x: 498, y: 912, w: 126, h: 122 },
];

const G3_FIX_TRAY = [
  { id: 'apple', x: 88, y: 912, w: 124, h: 122 },
  { id: 'rice', x: 228, y: 912, w: 124, h: 122 },
  { id: 'milk', x: 368, y: 912, w: 124, h: 122 },
  { id: 'candy', x: 508, y: 912, w: 124, h: 122 },
];

const G3_TIME_RECTS = G3_TIME_MEALS.map((m, i) => ({
  ...m,
  x: i % 2 === 0 ? 96 : 380,
  y: i < 2 ? 730 : 910,
  w: 244,
  h: 150,
}));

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

export function speakLunchPrompt(lb) {
  const r = getCurrentLunchRound(lb);
  if (!r) return;
  if (r.type === 'g3_time') {
    const cur = r.items[r.index];
    if (cur) speakText(cur.speech);
    return;
  }
  speakText(r.speech);
}

function drawCookingTableBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 1280);
  grad.addColorStop(0, '#14C8FF');
  grad.addColorStop(1, '#4CE2FF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1280);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 18;
  for (let y = 120; y < 1280; y += 110) {
    ctx.beginPath();
    for (let x = 0; x <= 720; x += 60) {
      const wy = y + Math.sin(x * 0.025) * 10;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
}

export function drawLunchboxScene(ctx, state, now, assets, editMode, helpers) {
  const { drawBackground, drawPip, drawButton, drawStarRow, drawTargetRing, drawGhostHand, drawHomeButton, drawProgressDots, drawImageContain } = helpers;
  let lb = state.lunchbox;
  let r = getCurrentLunchRound(lb);
  const ap = getAdaptiveParams(state.adaptive);

  // Gentle auto-continue after 2 wrong tries revealed the answer
  if (!editMode && state.adaptive?.revealUntil > 0 && now >= state.adaptive.revealUntil && r) {
    const tid = state.adaptive.revealTargetId;
    let res = { state: lb, correct: false };
    if (r.type === 'g1_sort') res = answerG1Sort(lb, tid, now);
    else if (r.type === 'g1_pack') res = packHealthyFood(lb, 'apple', -1, now);
    else if (r.type === 'g2_sort') res = answerG2Sort(lb, tid, now);
    else if (r.type === 'g2_drinks') res = answerG2Drink(lb, tid, now);
    else if (r.type === 'g3_time') res = answerG3Time(lb, tid, now);
    else if (r.type === 'g3_fix') res = fixG3SweetLunch(lb, 'apple', -1, now);
    if (res.correct) {
      state.adaptive = res.state.roundIndex !== lb.roundIndex ? finishAdaptiveRound(state.adaptive) : recordAdaptiveCorrect(state.adaptive);
      state.lunchbox = res.state;
      lb = res.state;
      r = getCurrentLunchRound(lb);
      playHappySound();
    } else {
      state.adaptive = recordAdaptiveCorrect(state.adaptive);
    }
  }
  if (lb.roundMisses > 0 || ap.level === 0 || now < (state.adaptive?.revealUntil || 0)) {
    // Visual cues use adaptive speed
  }
  const rKey = r ? `${lb.roundIndex}-${r.index ?? 0}-${r.type}` : 'done';
  if (!editMode && r && lb.lastSpokenKey !== rKey) {
    lb.lastSpokenKey = rKey;
    speakLunchPrompt(lb);
  }

  drawCookingTableBackdrop(ctx);

  // Header
  drawWoodPlaque(ctx, 64, 38, 592, 102, assets);
  drawPaintedText(ctx, 'LUNCHBOX', 360, 74, 30, '#FFFFFF', '#0D3B82', 700);
  drawProgressDots(ctx, lb.done ? lb.rounds.length : lb.roundIndex, lb.rounds.length, 360, 114, 'seed');

  // Hungry/Happy Child Buddy centered above kitchen table (tracks dragged food & reacts!)
  const lookAt = state.drag ? { x: state.drag.x, y: state.drag.y } : null;
  const buddyPose = lb.done ? 'happy' : now < lb.wiggleUntil ? 'encouraging' : now < lb.celebratingUntil ? 'happy' : lookAt ? 'thinking' : 'idle';
  drawBuddyAvatar(ctx, 360, 280, state.world.avatar, { pose: buddyPose, now, scale: 0.85, lookAt });

  if (lb.done) {
    // Closed lunchbox with happy click + energy stars
    drawClosedLunchbox(ctx, 360, 620, now);
    drawStarRow(ctx, computeLunchStars(lb.misses), 360, 820, 30, 72);
    drawPaintedButton(ctx, LUNCH_CTA_RECT, state.world.heroDayActive ? 'NEXT' : 'DONE', now, assets, 'teal');
    drawSparkles(ctx, state.sparkles, now);
    if (!editMode) drawHomeButton(ctx);
    return;
  }

  // Big Speaker button + Painted Paper Speech Bubble
  const speakerPressed = Boolean(state.pressedPoint && pointInRect(state.pressedPoint.x, state.pressedPoint.y, LUNCH_SPEAKER_RECT));
  drawPaintedButton(ctx, LUNCH_SPEAKER_RECT, '', now, assets, 'teal', speakerPressed);
  drawSpeakerIcon(ctx, LUNCH_SPEAKER_RECT.x + 49, LUNCH_SPEAKER_RECT.y + 49 + (speakerPressed ? 4 : 0), now);

  let shortLabel = 'LUNCHBOX';
  if (r.type === 'g1_sort') shortLabel = G1_FOODS.find((f) => f.id === r.items[r.index])?.label || 'FOOD';
  else if (r.type === 'g1_pack') shortLabel = 'HEALTHY × 3';
  else if (r.type === 'g2_sort') shortLabel = G2_FOODS.find((f) => f.id === r.items[r.index])?.label || 'GROUP';
  else if (r.type === 'g2_drinks') shortLabel = 'DRINK?';
  else if (r.type === 'g3_plate') shortLabel = 'BALANCE';
  else if (r.type === 'g3_fix') shortLabel = 'ONLY SWEETS!';
  else if (r.type === 'g3_time') shortLabel = r.items[r.index]?.label || 'MEAL';

  drawSpeechBubble(ctx, 232, 408, 370, 82, shortLabel, 'left');

  if (r.type === 'g1_sort') {
    const foodId = r.items[r.index];
    const food = G1_FOODS.find((f) => f.id === foodId);
    G1_BASKETS.forEach((b) => {
      const glow = lb.roundMisses > 0 && food?.category === b.id;
      drawWickerBasket(ctx, b.x, b.y, b.w, b.h, b.label, assets, glow, b.color);
    });
    drawFoodDragCard(ctx, state, G1_DRAG_CARD, foodId, lb.wiggleUntil, now, assets);
    if (lb.roundMisses > 0 && food) {
      const tb = G1_BASKETS.find((b) => b.id === food.category);
      if (tb) drawGhostHand(ctx, 360, 763, tb.x + tb.w / 2, tb.y + tb.h / 2, now);
    }
  } else if (r.type === 'g1_pack') {
    drawImageContain(ctx, assets.lunchbox_open, 130, 480, 460, 410);
    PACK_SLOTS.forEach((s, i) => {
      if (r.slots[i]) drawFoodArt(ctx, r.slots[i], s.x + s.w / 2, s.y + s.h / 2, 92, assets);
      else drawSceneSlot(ctx, s.x + 12, s.y + 12, s.w - 24, s.h - 24, now, lb.roundMisses > 0, false);
    });
    PACK_TRAY.forEach((t) => {
      const glow = lb.roundMisses > 0 && t.id !== 'candy';
      drawBoardGameTile(ctx, t.x, t.y, t.w, t.h, {
        label: t.id.toUpperCase(),
        assets,
        glow,
        drawArt: (c, ax, ay) => drawFoodArt(c, t.id, ax, ay, 66, assets),
      });
    });
    if (!r.slots.some(Boolean) && !state.drag) {
      drawGhostHand(ctx, PACK_TRAY[0].x + 57, PACK_TRAY[0].y + 60, PACK_SLOTS[0].x + 82, PACK_SLOTS[0].y + 95, now);
    }
  } else if (r.type === 'g2_sort') {
    const foodId = r.items[r.index];
    const food = G2_FOODS.find((f) => f.id === foodId);
    G2_GROUP_RECTS.forEach((g) => {
      const glow = lb.roundMisses > 0 && food?.group === g.id;
      drawFeltCard(ctx, g.x, g.y, g.w, g.h, assets, g.color, glow);
      drawPaintedText(ctx, g.label, g.x + g.w / 2, g.y + g.h / 2, 22, '#432D1E', 'rgba(255,250,240,0.85)', 700);
    });
    drawFoodDragCard(ctx, state, G2_DRAG_CARD, foodId, lb.wiggleUntil, now, assets);
    if (lb.roundMisses > 0 && food) {
      const tg = G2_GROUP_RECTS.find((g) => g.id === food.group);
      if (tg) drawGhostHand(ctx, 360, 638, tg.x + tg.w / 2, tg.y + tg.h / 2, now);
    }
  } else if (r.type === 'g2_drinks') {
    G2_DRINK_RECTS.forEach((d) => {
      const glow = lb.roundMisses > 0 && d.id === r.target;
      drawFeltCard(ctx, d.x, d.y, d.w, d.h, assets, glow ? '#A5E6BA' : null, glow);
      drawFoodArt(ctx, d.id, d.x + d.w / 2, d.y + 96, 118, assets);
      drawPaintedText(ctx, d.label, d.x + d.w / 2, d.y + 198, 24, '#432D1E', null, 700);
      if (glow) drawTargetRing(ctx, d.x + d.w / 2, d.y + d.h / 2, 116, now, '#59B879');
    });
  } else if (r.type === 'g3_plate') {
    // Balance meter
    const filled = Object.values(r.slots).filter(Boolean).length;
    fillRoundRect(ctx, 130, 818, 460, 28, 14, '#E2E7DF');
    if (filled > 0) fillRoundRect(ctx, 130, 818, (460 * filled) / 4, 28, 14, '#59B879');
    centerText(ctx, `${Math.round((filled / 4) * 100)}%`, 360, 864, 18, '#37445C', 800);

    // Round wooden cooking board (like the COOKING reference!)
    ctx.save();
    ctx.fillStyle = '#C87D3A'; ctx.strokeStyle = '#1B2430'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect?.(210, 770, 56, 110, 24); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(360, 665, 195, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE08A';
    ctx.beginPath(); ctx.arc(360, 665, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Split plate sections (painted ceramic/felt trays!)
    G3_PLATE_SECTIONS.forEach((sec) => {
      const sr = G3_PLATE_RECTS[sec.id];
      const glow = lb.roundMisses > 0 && !r.slots[sec.id];
      drawFeltCard(ctx, sr.x, sr.y, sr.w, sr.h, assets, sec.color, glow);
      if (r.slots[sec.id]) drawFoodArt(ctx, r.slots[sec.id], sr.x + sr.w / 2, sr.y + sr.h / 2, 86, assets);
      else drawPaintedText(ctx, sec.label, sr.x + sr.w / 2, sr.y + sr.h / 2, 16, '#1B2430', '#FFFFFF', 700);
    });
    G3_PLATE_TRAY.forEach((t) => {
      drawBoardGameTile(ctx, t.x, t.y, t.w, t.h, {
        label: t.id.toUpperCase(),
        assets,
        drawArt: (c, ax, ay) => drawFoodArt(c, t.id, ax, ay, 68, assets),
      });
    });
  } else if (r.type === 'g3_fix') {
    drawImageContain(ctx, assets.lunchbox_open, 130, 480, 460, 410);
    PACK_SLOTS.forEach((s, i) => {
      const fid = r.slots[i];
      const isSweet = ['cake', 'candy', 'soda'].includes(fid);
      if (isSweet) strokeRoundRect(ctx, s.x + 8, s.y + 8, s.w - 16, s.h - 16, 18, '#F16964', 4);
      drawFoodArt(ctx, fid, s.x + s.w / 2, s.y + s.h / 2, 86, assets);
    });
    G3_FIX_TRAY.forEach((t) => {
      const glow = lb.roundMisses > 0 && t.id !== 'candy';
      drawBoardGameTile(ctx, t.x, t.y, t.w, t.h, {
        label: t.id.toUpperCase(),
        assets,
        glow,
        drawArt: (c, ax, ay) => drawFoodArt(c, t.id, ax, ay, 68, assets),
      });
    });
  } else if (r.type === 'g3_time') {
    const cur = r.items[r.index];
    G3_TIME_RECTS.forEach((m) => {
      const glow = lb.roundMisses > 0 && cur?.id === m.id;
      drawFeltCard(ctx, m.x, m.y, m.w, m.h, assets, null, glow);
      drawFoodArt(ctx, m.food, m.x + m.w / 2, m.y + 58, 72, assets);
      drawPaintedText(ctx, m.altLabel, m.x + m.w / 2, m.y + 122, 18, '#432D1E', null, 700);
    });
  }

  if (state.drag?.type === 'lunch_food') {
    drawBoardGameTile(ctx, state.drag.x - 68, state.drag.y - 68, 136, 136, {
      assets,
      dragging: true,
      drawArt: (c, ax, ay) => drawFoodArt(c, state.drag.foodId, ax, ay, 88, assets),
    });
  }

  drawDropAnims(ctx, state.dropAnims, now, (c, id, dx, dy) => drawFoodArt(c, id, dx, dy, 88, assets));
  drawSparkles(ctx, state.sparkles, now);
  if (!editMode) drawHomeButton(ctx);
}

function drawFoodDragCard(ctx, state, rect, foodId, wiggleUntil, now, assets) {
  const dragging = state.drag?.type === 'lunch_food';
  const wiggle = now < wiggleUntil ? Math.sin(now / 32) * 14 : 0;
  const bounce = dragging ? 0 : Math.sin(now / 260) * 5;
  const x = dragging ? state.drag.x - 80 : rect.x + wiggle;
  const y = dragging ? state.drag.y - 73 : rect.y + bounce;
  drawBoardGameTile(ctx, x, y, 160, 146, {
    assets,
    dragging,
    drawArt: (c, ax, ay) => {
      drawFoodArt(c, foodId, ax, ay, 96, assets);
      c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1B2430'; c.lineWidth = 2;
      c.beginPath(); c.arc(ax - 12, ay - 6, 7, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(ax + 12, ay - 6, 7, 0, Math.PI * 2); c.fill(); ctx.stroke();
      c.fillStyle = '#1B2430';
      c.beginPath(); c.arc(ax - 11, ay - 6, 3.2, 0, Math.PI * 2); c.arc(ax + 13, ay - 6, 3.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(ax, ay + 6, 8, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    },
  });
}

function drawClosedLunchbox(ctx, cx, cy, now) {
  const bob = Math.sin(now / 260) * 4;
  ctx.save();
  ctx.translate(cx, cy + bob);
  fillRoundRect(ctx, -120, -78, 240, 156, 36, '#6AC6B5');
  strokeRoundRect(ctx, -120, -78, 240, 156, 36, '#FFFFFF', 5);
  fillRoundRect(ctx, -36, -98, 72, 28, 12, '#4FA998');
  fillRoundRect(ctx, -28, 56, 56, 30, 10, '#F6C856');
  ctx.restore();
}

function drawFoodArt(ctx, id, cx, cy, size, assets) {
  const assetMap = {
    apple: 'food_apple',
    broccoli: 'food_broccoli',
    bread: 'food_sandwich',
    water: 'food_water',
    milk: 'food_water',
    cookie: 'food_cookie',
    cake: 'food_cookie',
    banana: 'cartoon_banana',
    carrot: 'cartoon_carrot',
    candy: 'cartoon_candy',
  };
  const img = assetMap[id] ? assets[assetMap[id]] : null;
  if (img?.complete && img.naturalWidth > 0) {
    const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.36;
  if (id === 'carrot') {
    ctx.fillStyle = '#F28C38';
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.4); ctx.lineTo(r * 0.8, r * 0.7); ctx.lineTo(-r * 0.2, r * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#59B879';
    ctx.beginPath(); ctx.arc(-r * 0.5, -r * 0.5, r * 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'banana') {
    ctx.strokeStyle = '#F6CE46'; ctx.lineWidth = r * 0.45; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.75, 0.2 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (id === 'rice' || id === 'dal') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, 4, r * 0.9, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = id === 'dal' ? '#F2B644' : '#F4F1EA';
    ctx.beginPath(); ctx.ellipse(0, 2, r * 0.82, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'roti') {
    ctx.fillStyle = '#E5BE8A';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C99B60';
    ctx.beginPath(); ctx.arc(-6, -4, 4, 0, Math.PI * 2); ctx.arc(8, 5, 5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'egg') {
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.7, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F6BE46';
    ctx.beginPath(); ctx.arc(0, 2, r * 0.32, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'beans' || id === 'paneer' || id === 'cheese' || id === 'yogurt') {
    fillRoundRect(ctx, -r * 0.7, -r * 0.6, r * 1.4, r * 1.2, 10, id === 'cheese' ? '#F6D258' : id === 'beans' ? '#B86A50' : '#FFF7E8');
  } else if (id === 'fish') {
    ctx.fillStyle = '#73B8D8';
    ctx.beginPath(); ctx.ellipse(-4, 0, r * 0.8, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.6, 0); ctx.lineTo(r * 1.05, -r * 0.35); ctx.lineTo(r * 1.05, r * 0.35); ctx.closePath(); ctx.fill();
  } else if (id === 'candy') {
    ctx.fillStyle = '#F27794';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.lineTo(-r, -r * 0.35); ctx.lineTo(-r, r * 0.35); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(r, -r * 0.35); ctx.lineTo(r, r * 0.35); ctx.closePath(); ctx.fill();
  } else if (id === 'chips') {
    fillRoundRect(ctx, -r * 0.65, -r * 0.75, r * 1.3, r * 1.5, 10, '#F18850');
    ctx.fillStyle = '#FCE181'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'soda') {
    fillRoundRect(ctx, -r * 0.5, -r * 0.8, r, r * 1.6, 10, '#E85D66');
    fillRoundRect(ctx, -r * 0.5, -r * 0.15, r, r * 0.35, 2, '#FFFFFF');
  } else {
    ctx.fillStyle = '#6AC6B5';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.fill();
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

function getExpectedLunchTarget(r) {
  if (!r) return null;
  if (r.type === 'g1_sort') return G1_FOODS.find((f) => f.id === r.items[r.index])?.category || null;
  if (r.type === 'g2_sort') return G2_FOODS.find((f) => f.id === r.items[r.index])?.group || null;
  if (r.type === 'g2_drinks') return r.target;
  if (r.type === 'g3_time') return r.items[r.index]?.id || null;
  if (r.type === 'g1_pack' || r.type === 'g3_fix') return 'apple';
  return null;
}

function applyLunchOutcome(state, res, x, y, now) {
  const prevR = state.lunchbox.roundIndex;
  state.lunchbox = res.state;
  if (res.correct) {
    state.adaptive = res.state.done || res.state.roundIndex !== prevR
      ? finishAdaptiveRound(state.adaptive)
      : recordAdaptiveCorrect(state.adaptive);
    if (res.state.done) playCheerSound();
    else { playPopSound(); playHappySound(); }
    spawnSparkles(state, x, y, now);
    window.lib?.haptics?.play?.('success');
  } else {
    const tid = getExpectedLunchTarget(getCurrentLunchRound(res.state));
    const m = recordAdaptiveMiss(state.adaptive, tid, now);
    state.adaptive = m.state;
    if (m.shouldReveal) playHappySound();
    else playWiggleSound();
    window.lib?.haptics?.play?.('warning');
  }
}

export function handleLunchboxInput(state, phase, point, onComplete) {
  const lb = state.lunchbox;
  const now = performance.now();

  if (now < (state.adaptive?.revealUntil || 0)) return;

  if (lb.done) {
    if (phase === 'up' && pointInRect(point.x, point.y, LUNCH_CTA_RECT)) {
      onComplete(computeLunchStars(lb.misses));
    }
    return;
  }

  if (phase === 'up' && !state.drag && pointInRect(point.x, point.y, LUNCH_SPEAKER_RECT)) {
    speakLunchPrompt(lb);
    window.lib?.haptics?.play?.('tap');
    return;
  }

  const r = getCurrentLunchRound(lb);
  if (!r) return;

  if (r.type === 'g1_sort' || r.type === 'g2_sort') {
    const cardRect = r.type === 'g1_sort' ? G1_DRAG_CARD : G2_DRAG_CARD;
    const foodId = r.items[r.index];
    if (phase === 'down' && pointInRect(point.x, point.y, cardRect)) {
      state.drag = { type: 'lunch_food', foodId, x: point.x, y: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'lunch_food') {
      state.drag.x = point.x; state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') { state.drag = null; return; }
    if (phase === 'up') {
      state.drag = null;
      if (r.type === 'g1_sort') {
        const b = G1_BASKETS.find((x) => pointInRect(point.x, point.y, x));
        if (b) {
          const res = answerG1Sort(lb, b.id, now);
          if (res.correct) spawnDropAnim(state, foodId, point.x, point.y, b.x + b.w / 2, b.y + b.h / 2, now);
          applyLunchOutcome(state, res, point.x, point.y, now);
        }
      } else {
        const g = G2_GROUP_RECTS.find((x) => pointInRect(point.x, point.y, x));
        if (g) {
          const res = answerG2Sort(lb, g.id, now);
          if (res.correct) spawnDropAnim(state, foodId, point.x, point.y, g.x + g.w / 2, g.y + g.h / 2, now);
          applyLunchOutcome(state, res, point.x, point.y, now);
        }
      }
    }
    return;
  }

  if (r.type === 'g1_pack' || r.type === 'g3_plate' || r.type === 'g3_fix') {
    const tray = r.type === 'g1_pack' ? PACK_TRAY : r.type === 'g3_plate' ? G3_PLATE_TRAY : G3_FIX_TRAY;
    if (phase === 'down') {
      const item = tray.find((t) => pointInRect(point.x, point.y, t));
      if (item) state.drag = { type: 'lunch_food', foodId: item.id, x: point.x, y: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'lunch_food') {
      state.drag.x = point.x; state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') { state.drag = null; return; }
    if (phase === 'up' && state.drag?.type === 'lunch_food') {
      const foodId = state.drag.foodId;
      state.drag = null;
      if (r.type === 'g1_pack') {
        const sIdx = PACK_SLOTS.findIndex((s) => pointInRect(point.x, point.y, s));
        if (sIdx >= 0) applyLunchOutcome(state, packHealthyFood(lb, foodId, sIdx, now), point.x, point.y, now);
      } else if (r.type === 'g3_fix') {
        const sIdx = PACK_SLOTS.findIndex((s) => pointInRect(point.x, point.y, s));
        if (sIdx >= 0) applyLunchOutcome(state, fixG3SweetLunch(lb, foodId, sIdx, now), point.x, point.y, now);
      } else {
        const secId = Object.keys(G3_PLATE_RECTS).find((k) => pointInRect(point.x, point.y, G3_PLATE_RECTS[k]));
        if (secId) applyLunchOutcome(state, placeG3Plate(lb, foodId, secId, now), point.x, point.y, now);
      }
    }
    return;
  }

  if (phase === 'up') {
    if (r.type === 'g2_drinks') {
      const d = G2_DRINK_RECTS.find((x) => pointInRect(point.x, point.y, x));
      if (d) applyLunchOutcome(state, answerG2Drink(lb, d.id, now), point.x, point.y, now);
    } else if (r.type === 'g3_time') {
      const m = G3_TIME_RECTS.find((x) => pointInRect(point.x, point.y, x));
      if (m) applyLunchOutcome(state, answerG3Time(lb, m.id, now), point.x, point.y, now);
    }
  }
}
