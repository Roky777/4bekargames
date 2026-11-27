// Painterly gouache-style renderer for the customizable Child Buddy Avatar.
// Friendly picture-book child proportions (~4 heads tall), articulated shoulders,
// elbows, hands, knees, ankles & feet, soft fabric folds, warm sunlight, contact
// shadow, part-specific animations, and on-body soft glow highlights.
import { HAIR_COLORS, HAIR_STYLES, OUTFIT_COLORS, SKIN_TONES } from './worldState.js';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawLimbSegment(ctx, x1, y1, x2, y2, thickness, color, highlightColor, glow = false) {
  ctx.save();
  ctx.lineCap = 'round';
  if (glow) {
    ctx.shadowColor = '#FFD15C';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = 'rgba(255, 224, 118, 0.9)';
    ctx.lineWidth = thickness + 10;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = thickness + 5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  if (highlightColor) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = thickness * 0.28;
    ctx.beginPath(); ctx.moveTo(x1 - 2, y1 - 2); ctx.lineTo(x2 - 2, y2 - 2); ctx.stroke();
  }
  ctx.restore();
}

function drawHand(ctx, x, y, angle, skin, glow = false, thumbsUp = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (glow) {
    ctx.shadowColor = '#FFD15C';
    ctx.shadowBlur = 20;
  }
  ctx.fillStyle = skin.fill;
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Readable little fingers + thumb
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 4.5, 8, 2.6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(thumbsUp ? 0 : -9, thumbsUp ? -11 : -2, 3.2, 6.5, thumbsUp ? 0 : -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBuddyAvatar(ctx, x, y, avatar, options = {}) {
  const { pose = 'idle', activePart = null, glowPart = null, now = 0, scale = 1, lookAt = null } = options;
  const skin = SKIN_TONES[avatar?.skinIndex || 0] || SKIN_TONES[0];
  const hairStyle = HAIR_STYLES[avatar?.hairStyleIndex || 0] || HAIR_STYLES[0];
  const hairColor = HAIR_COLORS[avatar?.hairColorIndex || 0] || HAIR_COLORS[0];
  const outfit = OUTFIT_COLORS[avatar?.outfitIndex || 0] || OUTFIT_COLORS[0];
  const glasses = Boolean(avatar?.glasses);
  const accessory = avatar?.accessory || null;

  const isHappy = pose === 'happy' || pose === 'jump' || pose === 'wave';
  const isThinking = pose === 'thinking' || Boolean(lookAt);
  const isEncouraging = pose === 'encouraging';

  const breath = Math.sin(now / 580 + 0.8);
  const sway = pose === 'idle' ? Math.sin(now / 720) * 0.02 : 0;
  const kneeBend = activePart === 'knees' ? Math.abs(Math.sin(now / 130)) * 12 : 0;
  const jumpOffset = isHappy ? -Math.abs(Math.sin(now / 145)) * 14 : kneeBend;
  const shoulderLift = activePart === 'shoulder' ? -Math.abs(Math.sin(now / 130)) * 8 : 0;
  const headTilt = isThinking ? 0.07 : isEncouraging ? Math.sin(now / 180) * 0.06 : (activePart === 'head' || activePart === 'chin') ? Math.sin(now / 120) * 0.14 : sway;
  const bob = breath * 1.8;
  const blinkPhase = (now + 700) % 4100;
  const blinking = pose === 'blink' || activePart === 'eyes' || (blinkPhase > 3500 && blinkPhase < 3630);

  let lookX = 0;
  let lookY = 0;
  if (lookAt) {
    const dx = lookAt.x - x;
    const dy = lookAt.y - (y - 90 * scale);
    const dist = Math.hypot(dx, dy) || 1;
    lookX = (dx / dist) * 3.0;
    lookY = (dy / dist) * 2.4;
  }

  // 4-head-tall proportions centered around hip/torso:
  // Head center: y = -104 (r = 44 -> 88px tall), total height ~320px (-152 to +168)
  ctx.save();
  ctx.translate(x, y + jumpOffset);
  ctx.scale(scale, scale);

  // Soft contact shadow on ground
  ctx.fillStyle = 'rgba(54, 40, 26, 0.20)';
  ctx.beginPath();
  ctx.ellipse(0, 156 - jumpOffset * 0.6, 56, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional backpack behind shoulders
  if (accessory === 'backpack') {
    ctx.fillStyle = '#E87B6D';
    roundRect(ctx, -46, -42 + bob, 92, 72, 22);
    ctx.fill();
    ctx.fillStyle = '#F6C856';
    roundRect(ctx, -28, -14 + bob, 56, 28, 9);
    ctx.fill();
  }

  // Articulated Legs: Thigh -> Knee -> Shin/Ankle -> Foot/Shoe
  const footWiggle = (activePart === 'feet' || activePart === 'ankle') ? Math.sin(now / 85) * 0.28 : 0;
  const legLeftKnee = { x: -20, y: 88 + kneeBend * 0.5 };
  const legRightKnee = { x: 20, y: 88 + kneeBend * 0.5 };
  const legLeftAnkle = { x: -22, y: 136 - kneeBend * 0.3 };
  const legRightAnkle = { x: 22, y: 136 - kneeBend * 0.3 - Math.abs(footWiggle) * 18 };

  // Thighs (shorts/pants)
  drawLimbSegment(ctx, -18, 42 + bob, legLeftKnee.x, legLeftKnee.y, 24, outfit.pants, 'rgba(255,255,255,0.14)', false);
  drawLimbSegment(ctx, 18, 42 + bob, legRightKnee.x, legRightKnee.y, 24, outfit.pants, 'rgba(255,255,255,0.14)', false);
  // Shins
  drawLimbSegment(ctx, legLeftKnee.x, legLeftKnee.y, legLeftAnkle.x, legLeftAnkle.y, 19, skin.fill, 'rgba(255,252,240,0.2)', glowPart === 'knees');
  drawLimbSegment(ctx, legRightKnee.x, legRightKnee.y, legRightAnkle.x, legRightAnkle.y, 19, skin.fill, 'rgba(255,252,240,0.2)', glowPart === 'knees');

  // Knee joints (soft fabric/skin highlight)
  if (glowPart === 'knees') {
    ctx.save();
    ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 224, 118, 0.85)';
    ctx.beginPath(); ctx.arc(legLeftKnee.x, legLeftKnee.y, 14, 0, Math.PI * 2); ctx.arc(legRightKnee.x, legRightKnee.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (glowPart === 'ankle') {
    ctx.save();
    ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 224, 118, 0.85)';
    ctx.beginPath(); ctx.arc(legLeftAnkle.x, legLeftAnkle.y, 13, 0, Math.PI * 2); ctx.arc(legRightAnkle.x, legRightAnkle.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Readable Feet / Shoes
  [
    { ax: legLeftAnkle.x, ay: legLeftAnkle.y, rot: 0, dir: -1 },
    { ax: legRightAnkle.x, ay: legRightAnkle.y, rot: footWiggle, dir: 1 },
  ].forEach((f) => {
    ctx.save();
    ctx.translate(f.ax, f.ay + 6);
    ctx.rotate(f.rot);
    if (glowPart === 'feet') {
      ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 20;
    }
    ctx.fillStyle = accessory === 'sneakers' ? '#5BB9A8' : outfit.trim;
    roundRect(ctx, f.dir < 0 ? -24 : -14, -6, 38, 21, 10);
    ctx.fill();
    ctx.fillStyle = '#FFF9EE';
    roundRect(ctx, f.dir < 0 ? -24 : -14, 9, 38, 6, 3);
    ctx.fill();
    ctx.restore();
  });

  // Soft fabric shirt/torso with folds & warm rim light
  const shirtGrad = ctx.createRadialGradient(-14, -22 + bob, 8, 0, 6 + bob, 62);
  shirtGrad.addColorStop(0, outfit.shirt);
  shirtGrad.addColorStop(1, outfit.trim);
  ctx.save();
  if (glowPart === 'tummy') {
    ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 22;
  }
  ctx.fillStyle = shirtGrad;
  roundRect(ctx, -38, -44 + bob, 76, 94, 26);
  ctx.fill();
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();
  // Soft fabric fold lines & warm cream rim
  ctx.strokeStyle = 'rgba(255, 250, 236, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-26, -36 + bob); ctx.quadraticCurveTo(-32, 0 + bob, -28, 36 + bob); ctx.stroke();
  ctx.strokeStyle = 'rgba(42, 32, 24, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, 16 + bob); ctx.quadraticCurveTo(0, 22 + bob, 14, 15 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, 30 + bob); ctx.quadraticCurveTo(4, 34 + bob, 16, 28 + bob); ctx.stroke();

  // Articulated Arms: Shoulder -> Elbow -> Wrist/Hand
  const lShoulder = { x: -38, y: -32 + bob + shoulderLift };
  const rShoulder = { x: 38, y: -32 + bob + shoulderLift };
  let lElbow = { x: -56, y: 8 + bob };
  let rElbow = { x: 56, y: 8 + bob };
  let lHand = { x: -54, y: 46 + bob };
  let rHand = { x: 54, y: 46 + bob };

  if (isHappy || pose === 'wave' || activePart === 'hands' || activePart === 'wrist') {
    const wave = Math.sin(now / 110) * 14;
    lElbow = { x: -58, y: -14 + bob };
    lHand = { x: -54 + wave * 0.6, y: -52 + bob };
    rElbow = { x: 58, y: 4 + bob };
    rHand = { x: 54 - wave * 0.4, y: 40 + bob };
  } else if (activePart === 'elbow') {
    const bend = Math.sin(now / 120) * 12;
    rElbow = { x: 62, y: 2 + bob };
    rHand = { x: 46, y: -34 + bend + bob };
  } else if (activePart === 'nose') {
    rElbow = { x: 58, y: -12 + bob };
    rHand = { x: 12, y: -88 + bob };
  } else if (activePart === 'ears' || pose === 'listen') {
    lElbow = { x: -62, y: -22 + bob };
    lHand = { x: -46, y: -84 + bob };
  } else if (activePart === 'tummy') {
    rElbow = { x: 52, y: 6 + bob };
    rHand = { x: 8, y: 12 + bob };
  } else if (isEncouraging) {
    rElbow = { x: 58, y: 4 + bob };
    rHand = { x: 64, y: -26 + bob };
  }

  // Sleeves + forearms
  drawLimbSegment(ctx, lShoulder.x, lShoulder.y, lElbow.x, lElbow.y, 20, outfit.shirt, 'rgba(255,255,255,0.22)', glowPart === 'shoulder');
  drawLimbSegment(ctx, rShoulder.x, rShoulder.y, rElbow.x, rElbow.y, 20, outfit.shirt, 'rgba(255,255,255,0.22)', glowPart === 'shoulder');
  drawLimbSegment(ctx, lElbow.x, lElbow.y, lHand.x, lHand.y, 16, skin.fill, 'rgba(255,252,240,0.25)', glowPart === 'elbow');
  drawLimbSegment(ctx, rElbow.x, rElbow.y, rHand.x, rHand.y, 16, skin.fill, 'rgba(255,252,240,0.25)', glowPart === 'elbow');

  if (glowPart === 'elbow') {
    ctx.save(); ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 224, 118, 0.88)';
    ctx.beginPath(); ctx.arc(lElbow.x, lElbow.y, 12, 0, Math.PI * 2); ctx.arc(rElbow.x, rElbow.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (glowPart === 'wrist') {
    ctx.save(); ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 224, 118, 0.88)';
    ctx.beginPath(); ctx.arc(lHand.x, lHand.y - 8, 12, 0, Math.PI * 2); ctx.arc(rHand.x, rHand.y - 8, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawHand(ctx, lHand.x, lHand.y, 0.2, skin, glowPart === 'hands' || glowPart === 'nails', false);
  drawHand(ctx, rHand.x, rHand.y, -0.2, skin, glowPart === 'hands' || glowPart === 'nails', isEncouraging);

  // Soft neck connecting head and shirt
  ctx.fillStyle = skin.shade;
  roundRect(ctx, -10, -62 + bob, 20, 26, 8);
  ctx.fill();

  // Head group (~1/4 of total height: r = 46)
  ctx.save();
  ctx.translate(0, -98 + bob);
  ctx.rotate(headTilt);

  // Back hair
  ctx.fillStyle = hairColor.shade;
  if (hairStyle === 'bob') {
    ctx.beginPath(); ctx.ellipse(0, 8, 52, 50, 0, 0, Math.PI * 2); ctx.fill();
  } else if (hairStyle === 'puffs') {
    ctx.beginPath(); ctx.arc(-46, -34, 21, 0, Math.PI * 2); ctx.arc(46, -34, 21, 0, Math.PI * 2); ctx.fill();
  } else if (hairStyle === 'curly') {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 48, -2 + Math.sin(a) * 44, 19, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Ears
  ctx.save();
  if (glowPart === 'ears') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 18; }
  ctx.fillStyle = skin.shade;
  ctx.beginPath(); ctx.arc(-46, 2, 10, 0, Math.PI * 2); ctx.arc(46, 2, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Head sphere with painterly shading & warm rim light
  const headGrad = ctx.createRadialGradient(-14, -18, 10, 0, -2, 52);
  headGrad.addColorStop(0, skin.fill);
  headGrad.addColorStop(1, skin.shade);
  ctx.save();
  if (glowPart === 'head' || glowPart === 'hair') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 22; }
  ctx.fillStyle = headGrad;
  ctx.beginPath(); ctx.arc(0, -2, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1B2430';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 252, 240, 0.28)';
  ctx.beginPath(); ctx.ellipse(-18, -28, 16, 8, -0.45, 0, Math.PI * 2); ctx.fill();

  // Soft blush
  const blushL = ctx.createRadialGradient(-26, 12, 2, -26, 12, 10);
  blushL.addColorStop(0, 'rgba(241, 126, 116, 0.55)'); blushL.addColorStop(1, 'rgba(241, 126, 116, 0)');
  ctx.fillStyle = blushL; ctx.beginPath(); ctx.ellipse(-26, 12, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  const blushR = ctx.createRadialGradient(26, 12, 2, 26, 12, 10);
  blushR.addColorStop(0, 'rgba(241, 126, 116, 0.55)'); blushR.addColorStop(1, 'rgba(241, 126, 116, 0)');
  ctx.fillStyle = blushR; ctx.beginPath(); ctx.ellipse(26, 12, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();

  // Eyebrows
  const browLift = activePart === 'eyebrows' ? Math.sin(now / 110) * 4 : 0;
  ctx.save();
  if (glowPart === 'eyebrows') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 14; }
  ctx.strokeStyle = hairColor.shade;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -18 + browLift); ctx.quadraticCurveTo(-16, -22 + browLift, -9, -18 + browLift);
  ctx.moveTo(9, -18 + browLift); ctx.quadraticCurveTo(16, -22 + browLift, 24, -18 + browLift);
  ctx.stroke();
  ctx.restore();

  // Big expressive eyes with dual highlights
  const eyeY = -4;
  ctx.save();
  if (glowPart === 'eyes') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 16; }
  if (blinking) {
    ctx.strokeStyle = '#34455A'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, eyeY); ctx.quadraticCurveTo(-16, eyeY - 5, -8, eyeY);
    ctx.moveTo(8, eyeY); ctx.quadraticCurveTo(16, eyeY - 5, 24, eyeY);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#253346';
    ctx.beginPath();
    ctx.ellipse(-16 + lookX, eyeY + lookY, 6.2, 8.5, 0, 0, Math.PI * 2);
    ctx.ellipse(16 + lookX, eyeY + lookY, 6.2, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-18 + lookX, eyeY - 3 + lookY, isHappy ? 3.2 : 2.4, 0, Math.PI * 2);
    ctx.arc(14 + lookX, eyeY - 3 + lookY, isHappy ? 3.2 : 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-14 + lookX, eyeY + 2.5 + lookY, 1.2, 0, Math.PI * 2);
    ctx.arc(18 + lookX, eyeY + 2.5 + lookY, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Nose
  ctx.save();
  if (glowPart === 'nose') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 16; }
  ctx.fillStyle = skin.shade;
  ctx.beginPath(); ctx.ellipse(0, 7, 4.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Glasses
  if (glasses) {
    ctx.strokeStyle = '#4B5E78'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-16, eyeY, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, eyeY, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, eyeY); ctx.lineTo(4, eyeY); ctx.stroke();
  }

  // Smile / mouth
  ctx.save();
  if (glowPart === 'mouth' || glowPart === 'teeth') { ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 16; }
  ctx.strokeStyle = '#34455A'; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-11, 20);
  ctx.quadraticCurveTo(0, isHappy ? 31 : 27, 11, 20);
  ctx.stroke();
  ctx.restore();

  if (glowPart === 'chin') {
    ctx.save(); ctx.shadowColor = '#FFD15C'; ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(255, 224, 118, 0.85)';
    ctx.beginPath(); ctx.arc(0, 38, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Front hair bangs
  ctx.fillStyle = hairColor.fill;
  if (hairStyle === 'short') {
    ctx.beginPath();
    ctx.arc(0, -14, 45, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(18, -24, 0, -30);
    ctx.quadraticCurveTo(-18, -24, -42, -12);
    ctx.fill();
  } else if (hairStyle === 'puffs') {
    ctx.beginPath(); ctx.arc(0, -13, 45, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.beginPath(); ctx.arc(-44, -34, 18, 0, Math.PI * 2); ctx.arc(44, -34, 18, 0, Math.PI * 2); ctx.fill();
  } else if (hairStyle === 'bob') {
    ctx.beginPath(); ctx.arc(0, -13, 47, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
  } else if (hairStyle === 'curly') {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(-30 + i * 15, -37 + (i % 2) * 4, 14, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (accessory === 'cap') {
    ctx.fillStyle = '#5BB9A8';
    ctx.beginPath(); ctx.arc(0, -20, 46, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F4B64D';
    roundRect(ctx, -14, -26, 62, 12, 6); ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}
