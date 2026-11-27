// Painterly character renderer & expressive animator for Sprout and all farm friends.
// Supports idle (breathing, blinking, small sway), wave, walk, happy (jump + sparkle eyes),
// thinking (head tilt), encourage (warm nod), and looking at what the child is dragging.

export function createCharacter(scene, x, y, textureKey = 'sprout_hero', options = {}) {
  const scale = options.scale ?? 1;
  const targetHeight = options.height ?? 176;
  const container = scene.add.container(x, y).setScale(scale);

  const shadow = scene.add.ellipse(0, 78, 108, 24, 0x2d4f28, 0.28);
  container.add(shadow);

  if (scene.textures.exists(textureKey)) {
    const sprite = scene.add.image(0, -6, textureKey);
    const ratio = targetHeight / (sprite.height || 512);
    sprite.setScale(ratio);

    // Subtle sparkle eyes overlay for 'happy' reaction
    const sparkleL = scene.add.star(-18, -22, 4, 3, 9, 0xfff8b5).setVisible(false);
    const sparkleR = scene.add.star(18, -22, 4, 3, 9, 0xfff8b5).setVisible(false);
    // Warm encouraging heart/nod badge for 'encourage' reaction
    const encourageBadge = scene.add.star(38, -56, 5, 6, 13, 0xffd75e).setStrokeStyle(2, 0xc68214).setVisible(false);

    container.add([sprite, sparkleL, sparkleR, encourageBadge]);
    container.parts = {
      isSprite: true,
      baseY: y,
      baseScale: scale,
      sprite,
      spriteScale: ratio,
      shadow,
      sparkleL,
      sparkleR,
      encourageBadge,
      lookTarget: null,
    };
    return container;
  }

  // Fallback procedural Sprout if texture is unavailable
  const outline = 0x2f7546;
  const body = scene.add.ellipse(0, 11, 102, 114, 0x82d25c).setStrokeStyle(5, outline);
  const eyeL = scene.add.circle(-18, 5, 9, 0x224331);
  const eyeR = scene.add.circle(18, 5, 9, 0x224331);
  container.add([body, eyeL, eyeR]);
  container.parts = { isSprite: false, baseY: y, baseScale: scale, shadow, lookTarget: null };
  return container;
}

// ---- Sparky: the game's mascot (animated 2D frames rendered from the 3D Sparky rig) ----
const SPARKY_CLIPS = {
  idle: { n: 24, rate: 8 },
  wave: { n: 26, rate: 8 },
  happy: { n: 22, rate: 8 },
  excited: { n: 22, rate: 8 },
  surprised: { n: 20, rate: 8 },
  walk: { n: 8, rate: 10 },
  hop: { n: 10, rate: 10 },
  think: { n: 24, rate: 8 },
};
const MODE_TO_CLIP = { idle: 'idle', wave: 'wave', walk: 'walk', happy: 'happy', thinking: 'think', encourage: 'hop', surprised: 'surprised', joy: 'excited' };

function ensureSparkyAnims(scene) {
  if (!scene.textures.exists('sv_sparky')) return false;
  Object.entries(SPARKY_CLIPS).forEach(([clip, { n, rate }]) => {
    const key = `sparky_${clip}`;
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: Array.from({ length: n }, (_, i) => ({ key: 'sv_sparky', frame: `${clip}_${String(i).padStart(2, '0')}` })),
      frameRate: rate,
      repeat: -1,
    });
  });
  return true;
}

export function createSprout(scene, x, y, options = {}) {
  if (!ensureSparkyAnims(scene)) return createCharacter(scene, x, y, 'sprout_hero', options);
  const scale = options.scale ?? 1;
  const container = scene.add.container(x, y).setScale(scale);
  const shadow = scene.add.ellipse(0, 86, 96, 20, 0x2a1840, 0.22);
  const sprite = scene.add.sprite(0, -4, 'sv_sparky', 'idle_00');
  const ratio = 200 / sprite.height;
  sprite.setScale(ratio);
  sprite.play('sparky_idle');
  container.add([shadow, sprite]);
  container.parts = { isSparky: true, baseY: y, baseScale: scale, sprite, spriteScale: ratio, shadow, clip: 'idle', lookTarget: null };
  return container;
}

/** A single still frame of Sparky (for speech bubbles and icons). */
export function addSparkyFace(scene, x, y, height = 90) {
  if (!scene.textures.exists('sv_sparky')) return null;
  const img = scene.add.image(x, y, 'sv_sparky', 'idle_00');
  img.setScale(height / img.height);
  return img;
}

export function setCharacterLookTarget(character, targetOrNull) {
  if (!character?.parts) return;
  character.parts.lookTarget = targetOrNull;
}

export function animateSprout(sprout, time, mode = 'idle', dirX = 0) {
  if (!sprout?.parts) return;
  if (sprout.parts.isSparky) {
    const p = sprout.parts;
    const clip = MODE_TO_CLIP[mode] || 'idle';
    if (p.clip !== clip) {
      p.clip = clip;
      p.sprite.play(`sparky_${clip}`);
    }
    const float = Math.sin(time / 420) * 6;
    sprout.y = p.baseY + (mode === 'walk' ? Math.abs(Math.sin(time / 120)) * -8 : float);
    p.shadow.setScale(1 - float * 0.012);
    if (mode === 'walk' && dirX) p.sprite.setFlipX(dirX < 0);
    else if (p.lookTarget) p.sprite.setFlipX(p.lookTarget.x < sprout.x - 30);
    else p.sprite.setFlipX(false);
    return;
  }
  const {
    baseY,
    isSprite,
    sprite,
    spriteScale,
    shadow,
    sparkleL,
    sparkleR,
    encourageBadge,
    lookTarget,
  } = sprout.parts;

  if (!isSprite) {
    sprout.y = baseY + Math.sin(time / 320) * 3;
    return;
  }

  sparkleL?.setVisible(mode === 'happy');
  sparkleR?.setVisible(mode === 'happy');
  encourageBadge?.setVisible(mode === 'encourage');

  // Natural periodic blink every ~3.6 seconds
  const blinkCycle = time % 3600;
  const isBlinking = blinkCycle > 3460 && mode === 'idle';
  const blinkScaleY = isBlinking ? 0.94 : 1;

  if (mode === 'wave') {
    const bob = Math.sin(time / 240) * 6;
    sprout.y = baseY + bob;
    sprite.rotation = Math.sin(time / 200) * 0.08;
    sprite.setScale(spriteScale * (1 + Math.sin(time / 240) * 0.025), spriteScale * (1 - Math.sin(time / 240) * 0.025));
    shadow.setScale(1 - bob * 0.015);
    return;
  }

  if (mode === 'walk') {
    const hop = Math.abs(Math.sin(time / 95)) * 11;
    sprout.y = baseY - hop;
    sprite.rotation = dirX * 0.09 + Math.sin(time / 95) * 0.04;
    sprite.setFlipX(dirX < 0);
    shadow.setScale(1 - hop * 0.018);
    return;
  }

  if (mode === 'happy') {
    const leap = Math.abs(Math.sin(time / 145)) * 22;
    sprout.y = baseY - leap;
    sprite.rotation = Math.sin(time / 145) * 0.1;
    sprite.setScale(spriteScale * 1.05, spriteScale * 0.95);
    if (sparkleL && sparkleR) {
      const sScale = 0.8 + Math.abs(Math.sin(time / 120)) * 0.5;
      sparkleL.setScale(sScale);
      sparkleR.setScale(sScale);
    }
    shadow.setScale(1 - leap * 0.014);
    return;
  }

  if (mode === 'thinking') {
    const tilt = lookTarget
      ? Math.max(-0.18, Math.min(0.18, (lookTarget.x - sprout.x) / 900))
      : 0.12;
    sprout.y = baseY + Math.sin(time / 320) * 2;
    sprite.rotation = tilt;
    if (lookTarget) sprite.setFlipX(lookTarget.x < sprout.x - 20);
    sprite.setScale(spriteScale, spriteScale);
    shadow.setScale(1);
    return;
  }

  if (mode === 'encourage') {
    const nod = Math.sin(time / 150) * 7;
    sprout.y = baseY + nod;
    sprite.rotation = Math.sin(time / 150) * 0.06;
    sprite.setScale(spriteScale * 1.02, spriteScale * (1 - Math.abs(nod) * 0.004));
    shadow.setScale(1);
    return;
  }

  // Idle: gentle breathing, periodic blink, small sway
  const breathe = Math.sin(time / 360) * 2.5;
  sprout.y = baseY + breathe;
  sprite.rotation = lookTarget
    ? Math.max(-0.12, Math.min(0.12, (lookTarget.x - sprout.x) / 1100))
    : Math.sin(time / 720) * 0.025;
  if (lookTarget) sprite.setFlipX(lookTarget.x < sprout.x - 25);
  sprite.setScale(
    spriteScale * (1 + Math.sin(time / 360) * 0.015),
    spriteScale * (1 - Math.sin(time / 360) * 0.015) * blinkScaleY,
  );
  shadow.setScale(1);
}
