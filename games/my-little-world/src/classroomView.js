// Rendering and input handling for the "Classroom" place across Grades 1-3.
import { drawBuddyAvatar } from './avatarRenderer.js';
import { playCheerSound, playHappySound, playPopSound, playWiggleSound, speakText } from './audio.js';
import {
  drawBoardGameTile,
  drawChalkboardPlaque,
  drawDropAnims,
  drawFeltCard,
  drawPaintedButton,
  drawPaintedText,
  drawSpeechBubble,
  drawWickerBasket,
  spawnDropAnim,
} from './artStyle.js';
import {
  finishAdaptiveRound,
  getAdaptiveParams,
  recordAdaptiveCorrect,
  recordAdaptiveMiss,
} from './adaptive.js';
import {
  G2_FEELINGS,
  G3_PLANNER_BLOCKS,
  addPlannerBlock,
  answerClassroomChoice,
  computeClassroomStars,
  getClassroomProgress,
  getCurrentClassroomRound,
} from './classroom.js';

export const CLASS_SPEAKER_RECT = { x: 118, y: 400, w: 98, h: 98 };
export const CLASS_CTA_RECT = { x: 210, y: 1080, w: 300, h: 98 };

const CHOICE_PAIR_RECTS = [
  { x: 76, y: 740, w: 264, h: 220 },
  { x: 380, y: 740, w: 264, h: 220 },
];

const SORT_DRAG_CARD = { x: 280, y: 615, w: 160, h: 144 };
const SAFE_BASKETS = [
  { id: 'safe', label: 'SAFE', x: 96, y: 890, w: 244, h: 150, color: '#DFF4E4', border: '#59B879' },
  { id: 'not_safe', label: 'NOT SAFE', x: 380, y: 890, w: 244, h: 150, color: '#FCE5E1', border: '#E77B6F' },
];
const MOVE_BASKETS = [
  { id: 'moving', label: 'MOVING', x: 96, y: 890, w: 244, h: 150, color: '#DFF4E4', border: '#59B879' },
  { id: 'still', label: 'SITTING STILL', x: 380, y: 890, w: 244, h: 150, color: '#E8ECF9', border: '#748DC9' },
];

const FEELING_RECTS = G2_FEELINGS.map((f, i) => ({
  ...f,
  x: i < 3 ? 52 + i * 212 : 158 + (i - 3) * 212,
  y: i < 3 ? 650 : 840,
  w: 192,
  h: 162,
}));

const EXERCISE_RECTS = [
  { id: 'jump', label: 'JUMP', x: 75, y: 820, w: 172, h: 164, color: '#DFF4EE' },
  { id: 'stretch', label: 'STRETCH', x: 274, y: 820, w: 172, h: 164, color: '#FCEBD5' },
  { id: 'clap', label: 'CLAP', x: 473, y: 820, w: 172, h: 164, color: '#F9E1EA' },
];

const DAY_BAR_RECT = { x: 76, y: 580, w: 568, h: 120 };
const PLANNER_BLOCK_RECTS = G3_PLANNER_BLOCKS.map((b, i) => ({
  ...b,
  x: i < 3 ? 64 + i * 204 : 166 + (i - 3) * 204,
  y: i < 3 ? 810 : 950,
  w: 184,
  h: 118,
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

export function speakClassroomPrompt(cr) {
  const r = getCurrentClassroomRound(cr);
  if (!r) return;
  if (r.type === 'day_planner') {
    speakText(r.speech);
    return;
  }
  if (r.type === 'exercise_rhythm') {
    const move = r.moves[r.index];
    if (move) speakText(`${move}!`);
    return;
  }
  const cur = r.items?.[r.index];
  if (cur?.speech) speakText(cur.speech);
}

export function drawClassroomScene(ctx, state, now, assets, editMode, helpers) {
  const { drawBackground, drawPip, drawButton, drawStarRow, drawTargetRing, drawGhostHand, drawHomeButton, drawProgressDots } = helpers;
  let cr = state.classroom;
  let r = getCurrentClassroomRound(cr);
  const ap = getAdaptiveParams(state.adaptive);

  // Gentle auto-continue after 2 wrong tries revealed the answer
  if (!editMode && state.adaptive?.revealUntil > 0 && now >= state.adaptive.revealUntil && r) {
    const tid = state.adaptive.revealTargetId;
    const res = r.type === 'day_planner' ? addPlannerBlock(cr, tid, now) : answerClassroomChoice(cr, tid, now);
    if (res.correct) {
      state.adaptive = res.state.roundIndex !== cr.roundIndex ? finishAdaptiveRound(state.adaptive) : recordAdaptiveCorrect(state.adaptive);
      state.classroom = res.state;
      cr = res.state;
      r = getCurrentClassroomRound(cr);
      playHappySound();
    } else {
      state.adaptive = recordAdaptiveCorrect(state.adaptive);
    }
  }
  const rKey = r ? `${cr.roundIndex}-${r.index ?? 0}-${r.type}` : 'done';
  if (!editMode && r && cr.lastSpokenKey !== rKey) {
    cr.lastSpokenKey = rKey;
    speakClassroomPrompt(cr);
  }

  drawBackground(ctx, assets.cartoon_classroom_bg || assets.classroom_background);

  // Header on painted chalkboard plaque
  drawChalkboardPlaque(ctx, 64, 38, 592, 102);
  drawPaintedText(ctx, 'CLASSROOM', 360, 74, 30, '#FFFDF7', 'rgba(42, 74, 66, 0.55)', 700);
  const prog = getClassroomProgress(cr);
  drawProgressDots(ctx, prog.completed, prog.total, 360, 114, 'paw');

  const lookAt = state.drag ? { x: state.drag.x, y: state.drag.y } : null;
  const pose = now < cr.wiggleUntil ? 'encouraging' : now < cr.poseUntil ? cr.activePose : lookAt ? 'thinking' : 'idle';
  drawBuddyAvatar(ctx, 360, 282, state.world.avatar, { pose, now, scale: 0.85, lookAt });

  if (cr.done) {
    drawStarRow(ctx, computeClassroomStars(cr.misses), 360, 790, 30, 72);
    drawPaintedButton(ctx, CLASS_CTA_RECT, state.world.heroDayActive ? 'NEXT' : 'DONE', now, assets, 'teal');
    drawSparkles(ctx, state.sparkles, now);
    if (!editMode) drawHomeButton(ctx);
    return;
  }

  // Big Speaker button + Painted Paper Speech Bubble
  const speakerPressed = Boolean(state.pressedPoint && pointInRect(state.pressedPoint.x, state.pressedPoint.y, CLASS_SPEAKER_RECT));
  drawPaintedButton(ctx, CLASS_SPEAKER_RECT, '', now, assets, 'teal', speakerPressed);
  drawSpeakerIcon(ctx, CLASS_SPEAKER_RECT.x + 49, CLASS_SPEAKER_RECT.y + 49 + (speakerPressed ? 4 : 0), now);

  let shortLabel = 'CLASSROOM';
  if (r.type === 'choice_story' || r.type === 'sort_safe' || r.type === 'sort_moving') {
    shortLabel = r.items[r.index]?.label || '';
  } else if (r.type === 'pick_feeling') {
    shortLabel = 'FEELING?';
  } else if (r.type === 'exercise_rhythm') {
    shortLabel = (r.moves[r.index] || '').toUpperCase();
  } else if (r.type === 'day_planner') {
    shortLabel = 'DAY PLANNER';
  }

  drawSpeechBubble(ctx, 232, 408, 370, 82, shortLabel, 'left');

  if (r.type === 'choice_story') {
    const cur = r.items[r.index];
    const swapOrder = r.index % 2 === 1;
    const opts = swapOrder ? [cur.bad, cur.good] : [cur.good, cur.bad];
    opts.forEach((opt, i) => {
      const box = CHOICE_PAIR_RECTS[i];
      const isGood = opt.id === cur.good.id;
      const glow = cr.roundMisses > 0 && isGood;
      const wiggle = now < cr.wiggleUntil && !isGood ? Math.sin(now / 32) * 10 : 0;
      drawFeltCard(ctx, box.x + wiggle, box.y, box.w, box.h, assets, isGood && glow ? '#A5E6BA' : null, glow);
      drawStoryChoiceIcon(ctx, opt.id, box.x + wiggle + box.w / 2, box.y + 84, isGood, assets);
      drawPaintedText(ctx, opt.label, box.x + wiggle + box.w / 2, box.y + 178, 22, '#432D1E', null, 700);
      if (glow) drawTargetRing(ctx, box.x + box.w / 2, box.y + box.h / 2, 118, now, '#59B879');
    });
  } else if (r.type === 'sort_safe' || r.type === 'sort_moving') {
    const cur = r.items[r.index];
    const baskets = r.type === 'sort_safe' ? SAFE_BASKETS : MOVE_BASKETS;
    baskets.forEach((b) => {
      const glow = cr.roundMisses > 0 && cur?.target === b.id;
      drawWickerBasket(ctx, b.x, b.y, b.w, b.h, b.label, assets, glow, b.color);
    });
    const dragging = state.drag?.type === 'class_item';
    const wiggle = now < cr.wiggleUntil ? Math.sin(now / 32) * 14 : 0;
    const x = dragging ? state.drag.x - 80 : SORT_DRAG_CARD.x + wiggle;
    const y = dragging ? state.drag.y - 72 : SORT_DRAG_CARD.y;
    drawBoardGameTile(ctx, x, y, 160, 144, {
      assets,
      dragging,
      drawArt: (c, ax, ay) => drawStoryChoiceIcon(c, cur.id, ax, ay, cur.target === 'safe' || cur.target === 'moving'),
    });
    if (cr.roundMisses > 0 || ap.level === 0 || now < (state.adaptive?.revealUntil || 0)) {
      const tb = baskets.find((b) => b.id === cur?.target);
      if (tb) drawGhostHand(ctx, 360, 687, tb.x + tb.w / 2, tb.y + tb.h / 2, now, 0.82, ap.cueSpeed);
    }
  } else if (r.type === 'pick_feeling') {
    const cur = r.items[r.index];
    // Floating cartoon feeling balloons (like POPPING reference!)
    drawFeelingFace(ctx, cur.id, 360, 560, 52);
    FEELING_RECTS.forEach((f, idx) => {
      const glow = cr.roundMisses > 0 && cur.id === f.id;
      const bob = Math.sin(now / 320 + idx * 1.4) * 8;
      // Balloon string
      ctx.save();
      ctx.strokeStyle = '#1B2430'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.x + f.w / 2, f.y + f.h - 20 + bob); ctx.quadraticCurveTo(f.x + f.w / 2 - 12, f.y + f.h + 10 + bob, f.x + f.w / 2 + 4, f.y + f.h + 26 + bob); ctx.stroke();
      ctx.restore();
      drawFeelingFace(ctx, f.id, f.x + f.w / 2, f.y + 66 + bob, 54, glow);
      drawPaintedText(ctx, f.label, f.x + f.w / 2, f.y + 138 + bob, 19, '#0D3B82', '#FFFFFF', 700);
    });
  } else if (r.type === 'exercise_rhythm') {
    const targetMove = r.moves[r.index];
    EXERCISE_RECTS.forEach((p) => {
      const active = p.id === targetMove;
      drawFeltCard(ctx, p.x, p.y, p.w, p.h, assets, active ? '#FCE5A6' : p.color, active);
      if (active) drawTargetRing(ctx, p.x + p.w / 2, p.y + p.h / 2, 82, now, '#F0AE59');
      drawPaintedText(ctx, p.label, p.x + p.w / 2, p.y + p.h / 2, 24, '#432D1E', null, 700);
    });
  } else if (r.type === 'day_planner') {
    // Day Bar + Body-Energy Meter
    drawFeltCard(ctx, DAY_BAR_RECT.x, DAY_BAR_RECT.y, DAY_BAR_RECT.w, DAY_BAR_RECT.h, assets, null, false);
    drawPaintedText(ctx, `SLEEP: ${r.sleepHours}h   ·   PLAY: ${r.playHours}h`, 360, DAY_BAR_RECT.y + 42, 22, '#432D1E', null, 700);
    // Body-energy meter inside day bar
    const sleepPct = Math.min(1, r.sleepHours / 10);
    const playPct = Math.min(1, r.playHours / 1);
    const energy = (sleepPct * 0.65 + playPct * 0.35);
    fillRoundRect(ctx, 110, DAY_BAR_RECT.y + 72, 500, 26, 13, '#E8DFD0');
    if (energy > 0) fillRoundRect(ctx, 110, DAY_BAR_RECT.y + 72, 500 * energy, 26, 13, '#59B879');

    PLANNER_BLOCK_RECTS.forEach((b) => {
      const used = r.placed.includes(b.id);
      const glow = cr.roundMisses > 0 && b.type !== 'screen' && !used;
      const tint = used ? '#D5DDD8' : b.type === 'sleep' ? '#B4C3ED' : b.type === 'play' ? '#A5E6BA' : '#F4A2A8';
      drawFeltCard(ctx, b.x, b.y, b.w, b.h, assets, tint, glow);
      drawPaintedText(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 18, used ? '#8E9994' : '#432D1E', null, 700);
    });
    if (r.placed.length === 0 && !state.drag) {
      drawGhostHand(ctx, PLANNER_BLOCK_RECTS[0].x + 92, PLANNER_BLOCK_RECTS[0].y + 59, 360, DAY_BAR_RECT.y + 60, now);
    }
    if (state.drag?.type === 'planner_block') {
      fillRoundRect(ctx, state.drag.x - 84, state.drag.y - 52, 168, 104, 22, '#FFF6DE');
      strokeRoundRect(ctx, state.drag.x - 84, state.drag.y - 52, 168, 104, 22, '#5BB9A8', 3.5);
      centerText(ctx, state.drag.label, state.drag.x, state.drag.y, 18, '#37445C', 900);
    }
  }

  drawDropAnims(ctx, state.dropAnims, now, (c, id, dx, dy) => drawStoryChoiceIcon(c, id, dx, dy, true));
  drawSparkles(ctx, state.sparkles, now);
  if (!editMode) drawHomeButton(ctx);
}

function drawFeelingFace(ctx, id, cx, cy, r, glow = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (glow) { ctx.shadowColor = '#FFD335'; ctx.shadowBlur = 18; }
  ctx.fillStyle = id === 'happy' ? '#FFD335' : id === 'sad' ? '#29B6F6' : id === 'angry' ? '#FF4F5E' : id === 'scared' ? '#A855F7' : '#4EE04B';
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  // Glossy balloon highlight
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  // Big cartoon eyes
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1B2430'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.14, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.14, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1B2430';
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.14, r * 0.08, 0, Math.PI * 2); ctx.arc(r * 0.3, -r * 0.14, r * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1B2430'; ctx.lineWidth = Math.max(2.5, r * 0.08); ctx.lineCap = 'round';
  ctx.beginPath();
  if (id === 'happy') ctx.arc(0, r * 0.1, r * 0.38, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (id === 'sad') ctx.arc(0, r * 0.45, r * 0.32, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (id === 'angry') {
    ctx.moveTo(-r * 0.48, -r * 0.38); ctx.lineTo(-r * 0.18, -r * 0.26);
    ctx.moveTo(r * 0.48, -r * 0.38); ctx.lineTo(r * 0.18, -r * 0.26);
    ctx.moveTo(-r * 0.28, r * 0.32); ctx.lineTo(r * 0.28, r * 0.32);
  } else if (id === 'scared') {
    ctx.ellipse(0, r * 0.3, r * 0.18, r * 0.24, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(0, r * 0.28, r * 0.2, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

function drawStoryChoiceIcon(ctx, id, cx, cy, positive, assets = {}) {
  const helperIds = ['ask_adult', 'hold_hands', 'parent', 'teacher', 'find_helper', 'help_up', 'invite', 'share_crayons'];
  const carIds = ['run_road', 'ball_road', 'get_in', 'run_alone'];
  const helmetIds = ['helmet', 'buckle_up', 'seatbelt'];

  const sprite = helperIds.includes(id)
    ? assets.cartoon_helper
    : carIds.includes(id)
      ? assets.cartoon_car
      : helmetIds.includes(id)
        ? assets.cartoon_helmet
        : null;

  if (sprite?.complete && sprite.naturalWidth > 0) {
    const maxW = 128;
    const maxH = 112;
    const scale = Math.min(maxW / sprite.naturalWidth, maxH / sprite.naturalHeight);
    const w = sprite.naturalWidth * scale;
    const h = sprite.naturalHeight * scale;
    ctx.drawImage(sprite, cx - w / 2, cy - h / 2, w, h);
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.fillStyle = positive ? '#4EE04B' : '#FF981A';
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(-10, -10, 8, 0, Math.PI * 2); ctx.fill();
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

function getExpectedClassTarget(r) {
  if (!r) return null;
  if (r.type === 'choice_story') return r.items[r.index]?.good?.id || null;
  if (r.type === 'sort_safe' || r.type === 'sort_moving') return r.items[r.index]?.target || null;
  if (r.type === 'pick_feeling') return r.items[r.index]?.id || null;
  if (r.type === 'exercise_rhythm') return r.moves[r.index] || null;
  if (r.type === 'day_planner') {
    const nextBlock = G3_PLANNER_BLOCKS.find((b) => b.type !== 'screen' && !r.placed.includes(b.id));
    return nextBlock?.id || null;
  }
  return null;
}

function applyClassOutcome(state, res, x, y, now) {
  const prevR = state.classroom.roundIndex;
  state.classroom = res.state;
  if (res.correct) {
    state.adaptive = res.state.done || res.state.roundIndex !== prevR
      ? finishAdaptiveRound(state.adaptive)
      : recordAdaptiveCorrect(state.adaptive);
    if (res.state.done) playCheerSound();
    else { playPopSound(); playHappySound(); }
    spawnSparkles(state, x, y, now);
    window.lib?.haptics?.play?.('success');
  } else {
    const tid = getExpectedClassTarget(getCurrentClassroomRound(res.state));
    const m = recordAdaptiveMiss(state.adaptive, tid, now);
    state.adaptive = m.state;
    if (m.shouldReveal) playHappySound();
    else playWiggleSound();
    window.lib?.haptics?.play?.('warning');
  }
}

export function handleClassroomInput(state, phase, point, onComplete) {
  const cr = state.classroom;
  const now = performance.now();

  if (now < (state.adaptive?.revealUntil || 0)) return;

  if (cr.done) {
    if (phase === 'up' && pointInRect(point.x, point.y, CLASS_CTA_RECT)) {
      onComplete(computeClassroomStars(cr.misses));
    }
    return;
  }

  if (phase === 'up' && !state.drag && pointInRect(point.x, point.y, CLASS_SPEAKER_RECT)) {
    speakClassroomPrompt(cr);
    window.lib?.haptics?.play?.('tap');
    return;
  }

  const r = getCurrentClassroomRound(cr);
  if (!r) return;

  if (r.type === 'sort_safe' || r.type === 'sort_moving') {
    const baskets = r.type === 'sort_safe' ? SAFE_BASKETS : MOVE_BASKETS;
    if (phase === 'down' && pointInRect(point.x, point.y, SORT_DRAG_CARD)) {
      state.drag = { type: 'class_item', x: point.x, y: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'class_item') {
      state.drag.x = point.x; state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') { state.drag = null; return; }
    if (phase === 'up') {
      state.drag = null;
      const b = baskets.find((x) => pointInRect(point.x, point.y, x));
      if (b) {
        const res = answerClassroomChoice(cr, b.id, now);
        if (res.correct) spawnDropAnim(state, r.items[r.index].id, point.x, point.y, b.x + b.w / 2, b.y + b.h / 2, now);
        applyClassOutcome(state, res, point.x, point.y, now);
      }
    }
    return;
  }

  if (r.type === 'day_planner') {
    if (phase === 'down') {
      const b = PLANNER_BLOCK_RECTS.find((x) => !r.placed.includes(x.id) && pointInRect(point.x, point.y, x));
      if (b) state.drag = { type: 'planner_block', blockId: b.id, label: b.label, x: point.x, y: point.y, startX: point.x, startY: point.y };
      return;
    }
    if (phase === 'move' && state.drag?.type === 'planner_block') {
      state.drag.x = point.x; state.drag.y = point.y;
      return;
    }
    if (phase === 'cancel') { state.drag = null; return; }
    if (phase === 'up' && state.drag?.type === 'planner_block') {
      const { blockId, startX, startY } = state.drag;
      state.drag = null;
      const isTap = Math.hypot(point.x - startX, point.y - startY) < 25;
      if (isTap || pointInRect(point.x, point.y, DAY_BAR_RECT)) {
        applyClassOutcome(state, addPlannerBlock(cr, blockId, now), point.x, point.y, now);
      }
    }
    return;
  }

  if (phase !== 'up') return;

  if (r.type === 'choice_story') {
    const cur = r.items[r.index];
    const swapOrder = r.index % 2 === 1;
    const opts = swapOrder ? [cur.bad, cur.good] : [cur.good, cur.bad];
    CHOICE_PAIR_RECTS.forEach((box, i) => {
      if (pointInRect(point.x, point.y, box)) {
        applyClassOutcome(state, answerClassroomChoice(cr, opts[i].id, now), point.x, point.y, now);
      }
    });
  } else if (r.type === 'pick_feeling') {
    const f = FEELING_RECTS.find((x) => pointInRect(point.x, point.y, x));
    if (f) applyClassOutcome(state, answerClassroomChoice(cr, f.id, now), point.x, point.y, now);
  } else if (r.type === 'exercise_rhythm') {
    const p = EXERCISE_RECTS.find((x) => pointInRect(point.x, point.y, x));
    if (p) applyClassOutcome(state, answerClassroomChoice(cr, p.id, now), point.x, point.y, now);
  }
}
