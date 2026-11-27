// Market Stall as a real mini-game: a queue of animal customers walks up to Sprout's stall.
// Each one asks for something; drag or flick the right produce from the counter into their arms.
// They do a happy hop, a coin flies into the coin jar, and the next customer steps up.
import { WORLD_WIDTH } from './lab-state.js';
import { computeStarsFromMistakes, getMarketStallRound } from './plant-lab-data.js';
import { playCelebrationSound, sfx, playHappySound, speak } from './sound.js';
import { createCharacter, animateSprout } from './sprout-character.js';
import { createPaintedSpeechBubble } from './ui-components.js';
import { addItemArt } from './painted-art.js';
import {
  createSticker,
  enableFlick,
  celebrateAt,
  softMiss,
  wobble,
  flyTo,
  glowAt,
  ghostHand,
  cartoonText,
  squash,
  bumpStreak,
  resetStreak,
} from './game-kit.js';

const CUSTOMER_KEYS = ['customer_bunny', 'customer_mole', 'customer_chef'];
const FRONT = { x: WORLD_WIDTH / 2, y: 640 };
const WAIT_SPOTS = [{ x: 560, y: 600, s: 0.7 }, { x: 665, y: 585, s: 0.6 }];
const JAR = { x: 610, y: 245 };

export function buildMarketStallLab(scene, root, grade, subText, callbacks) {
  const { initialCoins, questionsPerRound = 5, showLabels = true, onProgress, onSproutCheer, onCoinEarned, onComplete } = callbacks;
  scene.__sproutShowLabels = showLabels;
  subText.setText('');
  const round = getMarketStallRound(grade, questionsPerRound);
  let coins = initialCoins || 0;
  let mistakes = 0;
  let index = 0;

  // Coin jar with a count
  const jar = scene.add.container(JAR.x, JAR.y);
  const jarArt = addItemArt(scene, 'coin-jar', 0, 0, 96, 110) || scene.add.circle(0, 0, 40, 0xffd23f);
  const coinText = cartoonText(scene, 0, 66, String(coins), 30, '#ffd23f');
  jar.add([jarArt, coinText]);
  root.add(jar);

  // Customers: everyone in the round lines up; the front one is served.
  const customerLayer = scene.add.container(0, 0);
  root.add(customerLayer);
  const people = round.customers.map((c, i) => {
    const ch = createCharacter(scene, WORLD_WIDTH + 140 + i * 90, FRONT.y, CUSTOMER_KEYS[i % CUSTOMER_KEYS.length], { scale: 0.6 });
    ch.mode = 'idle';
    customerLayer.add(ch);
    return { data: c, ch };
  });
  const updater = (time) => people.forEach((p) => { if (p.ch.scene) animateSprout(p.ch, time, p.ch.mode, 0); });
  scene.events.on('update', updater);
  customerLayer.once('destroy', () => scene.events.off('update', updater));

  const moveLine = () => {
    people.forEach((p, i) => {
      const slot = i - index;
      if (slot < 0) return;
      const spot = slot === 0 ? { x: FRONT.x, y: FRONT.y, s: 1.05 } : WAIT_SPOTS[slot - 1] || { x: WORLD_WIDTH + 140, y: 600, s: 0.6 };
      p.ch.parts.baseY = spot.y;
      p.ch.setDepth(slot === 0 ? 5 : 4 - slot);
      scene.tweens.add({ targets: p.ch, x: spot.x, scale: spot.s, duration: 520, ease: 'Sine.Out' });
    });
    customerLayer.sort('depth');
  };

  // Produce on the counter
  const shelfLayer = scene.add.container(0, 0);
  root.add(shelfLayer);
  const n = round.shelves.length;
  const size = Math.min(104, (WORLD_WIDTH - 40) / n - 8);
  const shelfItems = round.shelves.map((item, i) => {
    const hx = WORLD_WIDTH / 2 + (i - (n - 1) / 2) * (size + 8);
    const hy = 1015;
    const s = createSticker(scene, hx, hy, item.id, size, { label: item.label, context: 'market', labelSize: 17 });
    shelfLayer.add(s);
    const entry = { item, s, hx, hy };
    enableFlick(scene, s, { onDrop: (x, y, vx, vy) => serveAttempt(entry, x, y, vx, vy) });
    return entry;
  });

  let bubble = null;
  let served = false;
  let customerMisses = 0;
  // Speedy bonus: a golden star with a shrinking ring; serve before it empties for an extra coin.
  let speedy = null;
  const SPEEDY_MS = { 1: 9000, 2: 7500, 3: 6000 }[grade] || 8000;
  const startSpeedy = () => {
    speedy?.c.destroy();
    const c = scene.add.container(FRONT.x + 130, FRONT.y - 190).setDepth(12);
    const ring = scene.add.graphics();
    const star = addItemArt(scene, 'star', 0, 0, 56, 56);
    c.add([ring]);
    if (star) c.add(star);
    root.add(c);
    const st = { t: 1, active: true };
    const tw = scene.tweens.add({
      targets: st, t: 0, duration: SPEEDY_MS,
      onUpdate: () => {
        ring.clear();
        ring.lineStyle(10, 0x3b2450, 1).beginPath().arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.t).strokePath();
        ring.lineStyle(6, st.t > 0.3 ? 0xffd23f : 0xff9f43, 1).beginPath().arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.t).strokePath();
      },
      onComplete: () => { st.active = false; scene.tweens.add({ targets: c, alpha: 0, scale: 0.5, duration: 250 }); },
    });
    speedy = { c, st, tw };
  };

  function showCustomer() {
    if (bubble) { bubble.destroy(); bubble = null; }
    if (index >= people.length) {
      onProgress?.(people.length, people.length);
      playCelebrationSound();
      onComplete(computeStarsFromMistakes(mistakes), mistakes);
      return;
    }
    onProgress?.(index, people.length);
    served = false;
    customerMisses = 0;
    moveLine();
    const c = people[index].data;
    scene.time.delayedCall(450, () => {
      bubble = createPaintedSpeechBubble(scene, WORLD_WIDTH / 2, 330, 520, 100, c.request);
      startSpeedy();
      bubble.setScale(0);
      root.add(bubble);
      scene.tweens.add({ targets: bubble, scale: 1, duration: 300, ease: 'Back.Out' });
      if (index === 0) {
        const good = shelfItems.find((e) => c.acceptedIds.includes(e.item.id));
        if (good) ghostHand(scene, good.hx, good.hy, FRONT.x, FRONT.y - 40, { delay: 500 });
      }
    });
  }

  function serve(entry) {
    served = true;
    const p = people[index];
    const s = entry.s;
    s.disableInteractive();
    flyTo(scene, s, FRONT.x, FRONT.y - 10, {
      scale: 0.7,
      onDone: () => {
        celebrateAt(scene, FRONT.x, FRONT.y - 60);
        onSproutCheer?.();
        p.ch.mode = 'happy';
        // The item goes home with the customer; a fresh one pops onto the counter.
        shelfLayer.remove(s);
        p.ch.add(s);
        s.setPosition(0, 36).setScale(0.55);
        const fresh = createSticker(scene, entry.hx, entry.hy, entry.item.id, size, { label: entry.item.label, context: 'market', labelSize: 17 });
        fresh.setScale(0);
        shelfLayer.add(fresh);
        scene.tweens.add({ targets: fresh, scale: 1, duration: 300, delay: 300, ease: 'Back.Out' });
        entry.s = fresh;
        enableFlick(scene, fresh, { onDrop: (x, y, vx, vy) => serveAttempt(entry, x, y, vx, vy) });
        payCoin();
        bumpStreak(scene);
        if (speedy?.st.active) {
          speedy.tw.stop();
          speedy.st.active = false;
          speak('Speedy!');
          scene.time.delayedCall(260, payCoin);
          scene.tweens.add({ targets: speedy.c, scale: 1.6, alpha: 0, duration: 400 });
        }
        scene.time.delayedCall(700, () => {
          scene.tweens.add({ targets: p.ch, x: -160, duration: 700, ease: 'Sine.In' });
          index += 1;
          showCustomer();
        });
      },
    });
  }

  function payCoin() {
    const coin = addItemArt(scene, 'coin', FRONT.x, FRONT.y - 120, 64, 64);
    coins += 1;
    onCoinEarned?.();
    if (!coin) { coinText.setText(String(coins)); return; }
    root.add(coin);
    sfx('sfx_coin', playHappySound);
    flyTo(scene, coin, JAR.x, JAR.y - 10, {
      scale: coin.scale * 0.6,
      duration: 520,
      onDone: () => {
        coin.destroy();
        coinText.setText(String(coins));
        squash(scene, jar, 0.2);
      },
    });
    scene.tweens.add({ targets: coin, angle: 720, duration: 520 });
  }

  function serveAttempt(entry, x, y, vx, vy) {
    const back = () => scene.tweens.add({ targets: entry.s, x: entry.hx, y: entry.hy, duration: 280, ease: 'Back.Out' });
    if (served || index >= people.length) { back(); return; }
    const near = Math.hypot(x - FRONT.x, y - (FRONT.y - 40)) < 190
      || (Math.hypot(vx, vy) > 380 && Math.hypot(x + vx * 0.22 - FRONT.x, y + vy * 0.22 - FRONT.y) < 260);
    if (!near) { back(); return; }
    const c = people[index].data;
    if (c.acceptedIds.includes(entry.item.id)) { serve(entry); return; }
    mistakes += 1;
    customerMisses += 1;
    resetStreak(scene);
    softMiss(scene);
    wobble(scene, people[index].ch);
    back();
    if (customerMisses >= 2) {
      served = true;
      const good = shelfItems.find((e) => c.acceptedIds.includes(e.item.id));
      if (good) {
        const g = glowAt(scene, good.hx, good.hy, 70, 1);
        shelfLayer.addAt(g, 0);
        scene.time.delayedCall(800, () => { g.destroy(); served = false; serve(good); });
      }
    }
  }

  showCustomer();
}
