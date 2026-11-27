// Crisp, vibrant 2D cartoon UI & atmosphere helpers matching the bright kids-app style:
// thick #1B2430 ink outlines, saturated colors, glossy highlights, white-outlined
// chunky display headings, and bright cartoon toy bins & tiles.

export const DISPLAY_FONT = '"Fredoka", "Nunito", ui-rounded, "Comic Sans MS", sans-serif';
export const INK = '#1B2430';

export function setDisplayFont(ctx, size, weight = 700) {
  ctx.font = `${weight} ${size}px ${DISPLAY_FONT}`;
}

export function drawPaintedText(ctx, text, x, y, size, color = '#0F3D8A', outline = '#FFFFFF', weight = 700) {
  ctx.save();
  setDisplayFont(ctx, size, weight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(15, 35, 70, 0.25)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(5, Math.round(size * 0.22));
    ctx.strokeText(text, x, y);
  }
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawWoodPlaque(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(15, 35, 70, 0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  // Bright sunny-blue / sky header banner with thick dark outline
  ctx.fillStyle = '#104A9E';
  ctx.beginPath(); ctx.roundRect?.(x, y + 5, w, h, 30); ctx.fill();
  ctx.shadowColor = 'transparent';

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#3BC3FF');
  grad.addColorStop(1, '#1A8FE3');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 30); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Crisp glossy top highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath(); ctx.roundRect?.(x + 18, y + 8, w - 36, 16, 8); ctx.fill();
  ctx.restore();
}

export function drawChalkboardPlaque(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(15, 35, 70, 0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#2B7A22';
  ctx.beginPath(); ctx.roundRect?.(x, y + 5, w, h, 28); ctx.fill();
  ctx.shadowColor = 'transparent';

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#5AD638');
  grad.addColorStop(1, '#39AD24');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 28); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath(); ctx.roundRect?.(x + 18, y + 8, w - 36, 15, 8); ctx.fill();
  ctx.restore();
}

export function drawPaintedButton(ctx, rect, label, now, _assets = {}, variant = 'teal', pressed = false) {
  const pressOffset = pressed ? 5 : 0;
  const pulse = pressed ? 0.97 : 1 + Math.sin(now / 240) * 0.015;
  const w = rect.w * pulse;
  const h = rect.h * pulse;
  const x = rect.x + (rect.w - w) / 2;
  const y = rect.y + (rect.h - h) / 2 + pressOffset;

  const isAmber = variant === 'amber';
  const lipColor = isAmber ? '#C76C0A' : '#1E8A29';
  const topColor = isAmber ? '#FFD335' : '#4EE04B';
  const botColor = isAmber ? '#FF981A' : '#2AB832';

  ctx.save();
  ctx.shadowColor = 'rgba(15, 35, 70, 0.25)';
  ctx.shadowBlur = pressed ? 4 : 12;
  ctx.shadowOffsetY = pressed ? 2 : 6;

  // Darker bottom lip
  ctx.fillStyle = lipColor;
  ctx.beginPath(); ctx.roundRect?.(x, y + 6, w, h, 30); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

  // Bright top face
  ctx.shadowColor = 'transparent';
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, botColor);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 30); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

  // Crisp cartoon glossy pill highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.34, y + h * 0.22, w * 0.26, h * 0.11, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (label) {
    drawPaintedText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1 + pressOffset, 28, '#FFFFFF', '#0D3B82', 700);
  }
}

export function drawFeltCard(ctx, x, y, w, h, _assets = {}, tint = null, glow = false) {
  ctx.save();
  ctx.shadowColor = glow ? 'rgba(255, 209, 40, 0.65)' : 'rgba(15, 35, 70, 0.20)';
  ctx.shadowBlur = glow ? 18 : 10;
  ctx.shadowOffsetY = 6;

  // Crisp cartoon card lip
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath(); ctx.roundRect?.(x, y + 5, w, h, 24); ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = tint || '#FFFFFF';
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 24); ctx.fill();
  ctx.strokeStyle = glow ? '#FFB800' : INK;
  ctx.lineWidth = glow ? 5 : 3.5;
  ctx.stroke();

  // Subtle top glossy rim
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath(); ctx.roundRect?.(x + 12, y + 6, w - 24, 10, 5); ctx.fill();
  ctx.restore();
}

/**
 * Crisp cartoon board-game tile with thick dark ink outline.
 * When picked up (dragging=true), lifts, grows 10%, tilts slightly, and casts a bigger shadow.
 */
export function drawBoardGameTile(ctx, x, y, w, h, options = {}) {
  const { label = '', dragging = false, glow = false, tint = null, drawArt = null } = options;
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2 - (dragging ? 8 : 0);
  ctx.translate(cx, cy);
  if (dragging) {
    ctx.scale(1.1, 1.1);
    ctx.rotate(-0.045);
  }

  ctx.shadowColor = dragging ? 'rgba(15, 35, 70, 0.38)' : 'rgba(15, 35, 70, 0.22)';
  ctx.shadowBlur = dragging ? 22 : 10;
  ctx.shadowOffsetY = dragging ? 14 : 6;

  // Solid cartoon bottom lip
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath(); ctx.roundRect?.(-w / 2, -h / 2 + 5, w, h, 22); ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = tint || '#FFFFFF';
  ctx.beginPath(); ctx.roundRect?.(-w / 2, -h / 2, w, h, 22); ctx.fill();
  ctx.strokeStyle = glow ? '#FFB800' : INK;
  ctx.lineWidth = glow ? 5 : 3.5;
  ctx.stroke();

  if (drawArt) {
    drawArt(ctx, 0, label ? -12 : 0);
  }
  if (label) {
    drawPaintedText(ctx, label, 0, h / 2 - 22, 16, INK, '#FFFFFF', 700);
  }
  ctx.restore();
}

export function drawSceneSlot(ctx, x, y, w, h, now, highlight = false, filled = false) {
  const breathe = highlight && !filled ? 0.7 + Math.sin(now / 260) * 0.3 : 0.5;
  ctx.save();
  ctx.fillStyle = filled ? '#D1FAE5' : '#E0F2FE';
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 22); ctx.fill();

  ctx.strokeStyle = highlight ? `rgba(255, 184, 0, ${breathe})` : INK;
  ctx.lineWidth = highlight ? 5 : 3.5;
  if (!filled) ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.roundRect?.(x + 2, y + 2, w - 4, h - 4, 20); ctx.stroke();
  ctx.setLineDash([]);

  if (!filled) {
    ctx.fillStyle = highlight ? '#FFD335' : '#7DD3FC';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 12 + Math.sin(now / 300) * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

export function drawSpeechBubble(ctx, x, y, w, h, text, tailSide = 'left') {
  ctx.save();
  ctx.shadowColor = 'rgba(15, 35, 70, 0.20)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect?.(x, y, w, h, 26); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();

  // Tail pointing toward character
  const tx = tailSide === 'left' ? x + 54 : x + w - 54;
  ctx.beginPath();
  ctx.moveTo(tx - 16, y + 1);
  ctx.lineTo(tx - 8, y - 18);
  ctx.lineTo(tx + 14, y + 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  drawPaintedText(ctx, text, x + w / 2, y + h / 2 + 1, 28, '#0F3D8A', '#FFFFFF', 700);
}

/**
 * Bright cartoon toy sorting bin (matching the reference green/yellow/purple bins!).
 */
export function drawWickerBasket(ctx, x, y, w, h, label, assets = {}, glow = false, tagColor = '#4BD149') {
  const isYellow = tagColor === '#FCE5E1' || tagColor === '#FCEBD5';
  const binImg = isYellow ? assets.cartoon_bin_yellow : assets.cartoon_bin_green;

  ctx.save();
  ctx.shadowColor = glow ? 'rgba(255, 209, 40, 0.72)' : 'rgba(15, 35, 70, 0.25)';
  ctx.shadowBlur = glow ? 22 : 12;
  ctx.shadowOffsetY = 6;
  if (binImg?.complete && binImg.naturalWidth > 0) {
    ctx.drawImage(binImg, x + 8, y, w - 16, h - 18);
  } else {
    ctx.fillStyle = isYellow ? '#FFD335' : '#4BD149';
    ctx.beginPath(); ctx.roundRect?.(x + 12, y + 16, w - 24, h - 24, 20); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.restore();

  // Crisp white label badge on the front of the bin
  const tagW = w * 0.82;
  const tagH = 38;
  const tagX = x + (w - tagW) / 2;
  const tagY = y + h - 42;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect?.(tagX, tagY, tagW, tagH, 14); ctx.fill();
  ctx.strokeStyle = glow ? '#FFB800' : INK; ctx.lineWidth = glow ? 4 : 3; ctx.stroke();
  ctx.restore();
  drawPaintedText(ctx, label, x + w / 2, tagY + tagH / 2, 17, INK, null, 700);
}

export function drawThemedProgress(ctx, count, total, cx, cy, theme = 'star') {
  const gap = total > 10 ? 22 : 28;
  const start = cx - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i++) {
    const x = start + i * gap;
    const filled = i < count;
    ctx.save();
    ctx.translate(x, cy);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    if (theme === 'seed') {
      ctx.fillStyle = filled ? '#4EE04B' : '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 10, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (theme === 'paw') {
      ctx.fillStyle = filled ? '#FFD335' : '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 3, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-5.5, -4, 2.5, 0, Math.PI * 2); ctx.arc(0, -6, 2.5, 0, Math.PI * 2); ctx.arc(5.5, -4, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (theme === 'clock') {
      ctx.fillStyle = filled ? '#FFD335' : '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -5); ctx.moveTo(0, 0); ctx.lineTo(4, 0); ctx.stroke();
    } else {
      ctx.fillStyle = filled ? '#FFD335' : '#FFFFFF';
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? 10 : 4.8;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

export function spawnDropAnim(state, itemId, fromX, fromY, toX, toY, now) {
  if (!state.dropAnims) state.dropAnims = [];
  state.dropAnims.push({ itemId, fromX, fromY, toX, toY, born: now, until: now + 360 });
}

export function drawDropAnims(ctx, dropAnims, now, drawItemFn) {
  if (!dropAnims?.length) return;
  for (let i = dropAnims.length - 1; i >= 0; i--) {
    const d = dropAnims[i];
    if (now >= d.until) { dropAnims.splice(i, 1); continue; }
    const t = (now - d.born) / (d.until - d.born);
    const ease = 1 - Math.pow(1 - t, 3);
    const x = d.fromX + (d.toX - d.fromX) * ease;
    const y = d.fromY + (d.toY - d.fromY) * ease - Math.sin(ease * Math.PI) * 32;
    const scale = 1 - ease * 0.55;
    ctx.save();
    ctx.globalAlpha = 1 - ease * 0.7;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawItemFn(ctx, d.itemId, 0, 0);
    ctx.restore();
  }
}

export function spawnThemedConfetti(state, cx, cy, now, theme = 'stars') {
  if (!state.confetti) state.confetti = [];
  const palette = theme === 'leaves'
    ? ['#4EE04B', '#FFD335', '#29B6F6', '#FFFFFF']
    : theme === 'feathers'
      ? ['#A855F7', '#29B6F6', '#FF4F5E', '#FFD335']
      : ['#FFD335', '#29B6F6', '#4EE04B', '#FF4F5E'];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const sp = 2.2 + (i % 4) * 1.4;
    state.confetti.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.8, color: palette[i % palette.length], theme, born: now, until: now + 1250 });
  }
}

export function drawThemedConfetti(ctx, confetti, now) {
  if (!confetti?.length) return;
  ctx.save();
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    if (now >= c.until) { confetti.splice(i, 1); continue; }
    const t = (now - c.born) / 16;
    const px = c.x + c.vx * t;
    const py = c.y + c.vy * t + 0.08 * t * t;
    ctx.save();
    ctx.globalAlpha = 1 - (now - c.born) / (c.until - c.born);
    ctx.fillStyle = c.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.translate(px, py);
    ctx.rotate(t * 0.14 + i);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? 8.5 : 4;
      const a = (k * Math.PI) / 5;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function spawnFlyingStars(state, count, fromX, fromY, toX, toY, now, onStarArrive) {
  if (!state.flyingStars) state.flyingStars = [];
  for (let i = 0; i < count; i++) {
    state.flyingStars.push({
      fromX: fromX + (i - 1) * 44, fromY, toX, toY, index: i,
      born: now + i * 180, until: now + i * 180 + 620, chimePlayed: false, onArrive: onStarArrive,
    });
  }
}

export function drawFlyingStars(ctx, flyingStars, now) {
  if (!flyingStars?.length) return;
  for (let i = flyingStars.length - 1; i >= 0; i--) {
    const s = flyingStars[i];
    if (now < s.born) continue;
    if (!s.chimePlayed) { s.chimePlayed = true; s.onArrive?.(s.index); }
    if (now >= s.until) { flyingStars.splice(i, 1); continue; }
    const t = (now - s.born) / (s.until - s.born);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const x = s.fromX + (s.toX - s.fromX) * ease;
    const y = s.fromY + (s.toY - s.fromY) * ease - Math.sin(ease * Math.PI) * 70;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.2 - ease * 0.5, 1.2 - ease * 0.5);
    ctx.fillStyle = '#FFD335'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? 18 : 8.5;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawScreenTransition(ctx, transition, now) {
  if (!transition) return false;
  const elapsed = now - transition.startedAt;
  if (elapsed >= transition.duration) return false;
  const t = elapsed / transition.duration;
  const alpha = Math.sin(t * Math.PI);
  ctx.save();
  ctx.globalAlpha = Math.min(0.85, alpha);
  ctx.fillStyle = '#3BC3FF';
  for (let i = 0; i < 6; i++) {
    const cx = (i % 2 === 0 ? 180 : 540) + Math.sin(i + t * 3) * 40;
    const cy = 120 + i * 210;
    ctx.beginPath(); ctx.arc(cx, cy, 190 * alpha, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return true;
}

export function drawAtmosphereAndDepth(ctx, now) {
  // Subtle cheerful animated sparkles & drifting fluffy cloud highlight (no muddy sepia)
  ctx.save();
  const bx = 610 + Math.sin(now / 1400) * 38;
  const by = 225 + Math.cos(now / 950) * 16;
  const wing = 5 + Math.abs(Math.sin(now / 110)) * 6;
  ctx.fillStyle = '#FFD335';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(bx - 6, by, wing, 5.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(bx + 6, by, wing, 5.5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
