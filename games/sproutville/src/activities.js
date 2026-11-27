// Activity shell shared by the 4 Farm Map places and the "Grow a Plant!" adventure:
// top bar (place banner + progress stars), Sprout cheering in the corner, and the end-of-round
// celebration. Each place's mini-games live in their own module.
import { WORLD_WIDTH } from './lab-state.js';
import { createSprout, animateSprout, setCharacterLookTarget } from './sprout-character.js';
import {
  createWoodenSignBanner,
  createPrimaryButton,
  createProgressDots,
  popInObject,
  spawnCelebrationConfetti,
  createPaperPanel,
  HUD_Y,
} from './ui-components.js';
import { addItemArt } from './painted-art.js';
import { playRisingStarChime, sfx, playCelebrationSound, speak, setMusicMood } from './sound.js';
import { cartoonText } from './game-kit.js';
import { buildSeedTrayLab } from './seed-tray-activity.js';
import { buildFarmBedsLab } from './farm-beds-activity.js';
import { buildCropFieldLab } from './crop-field-activity.js';
import { buildMarketStallLab } from './market-stall-activity.js';
import { buildGrowPlantStory } from './grow-plant-story.js';

const PLACES = {
  'seed-tray': { title: 'Seed Tray', icon: 'place_seed_tray', cheer: 'Seeds sprouted!' },
  'farm-beds': { title: 'Farm Beds', icon: 'place_farm_beds', cheer: 'Happy plants!' },
  'crop-field': { title: 'Crop Field', icon: 'place_crop_field', cheer: 'Great harvest!' },
  'market-stall': { title: 'Market', icon: 'place_market_stall', cheer: 'Happy customers!' },
  'grow-a-plant': { title: 'Grow!', icon: 'seed-packet', cheer: 'You grew a plant!' },
};

export function buildActivityView(scene, activityId, grade, callbacks) {
  const {
    initialCoins,
    unlockedSeeds,
    difficulty = 'normal',
    settings = { questionsPerRound: 5, growDays: 5, showLabels: true },
    onCompletePlace,
    onPlantGrown,
    onCoinEarned,
    onGoHome,
    onReplay,
    onNext,
    onRoundProgress,
  } = callbacks;
  const place = PLACES[activityId] || PLACES['seed-tray'];
  scene.__sproutGrade = grade;
  const root = scene.add.container(0, 0).setDepth(5);
  const fg = scene.add.container(0, 0).setDepth(20);
  let sproutMode = 'idle';

  // Sprout cheers from the bottom-left corner and watches what the child drags.
  const activeSprout = createSprout(scene, 92, 1172, { scale: 0.56 });
  fg.add(activeSprout);
  if (window.__STANDALONE) activeSprout.setVisible(false);
  const onDrag = (_p, _obj, dragX, dragY) => {
    if (sproutMode === 'idle') sproutMode = 'thinking';
    setCharacterLookTarget(activeSprout, { x: dragX, y: dragY });
  };
  const onDragEnd = () => {
    setCharacterLookTarget(activeSprout, null);
    if (sproutMode === 'thinking') sproutMode = 'idle';
  };
  scene.input.on('drag', onDrag);
  scene.input.on('dragend', onDragEnd);
  scene.events.once('shutdown', () => {
    scene.input.off('drag', onDrag);
    scene.input.off('dragend', onDragEnd);
  });

  // Top bar: place banner between the Home (left) and Sound (right) buttons.
  const banner = createWoodenSignBanner(scene, 310, HUD_Y, 320, 92, place.title, place.icon);
  banner.setDepth(30);
  scene.__streak = 0;
  setMusicMood({ 'seed-tray': 'busy', 'crop-field': 'busy', 'market-stall': 'busy' }[activityId] || 'calm');

  const subText = scene.add.text(0, 0, '').setVisible(false);
  const dots = scene.add.container(0, 0).setDepth(30);
  const setProgress = (stepIndex, totalSteps = settings.questionsPerRound || 5) => {
    dots.removeAll(true);
    dots.add(createProgressDots(scene, WORLD_WIDTH / 2, 142, stepIndex, totalSteps));
  };
  setProgress(0, activityId === 'grow-a-plant' ? 4 : (settings.questionsPerRound || 5));

  const cheer = () => {
    sproutMode = (scene.__streak || 0) >= 2 ? 'joy' : 'happy';
    scene.time.delayedCall(1100, () => { if (sproutMode === 'happy' || sproutMode === 'joy') sproutMode = 'idle'; });
  };

  const showCelebration = (stars) => {
    sproutMode = 'happy';
    window.lib?.haptics?.play('success');
    sfx('sfx_cheer', playCelebrationSound);
    spawnCelebrationConfetti(scene);
    speak(place.cheer);

    const card = scene.add.container(WORLD_WIDTH / 2, 600).setDepth(60);
    const dim = scene.add.rectangle(0, 40, WORLD_WIDTH, 1400, 0x2a1840, 0.35).setInteractive();
    const panel = createPaperPanel(scene, 0, 0, 520, 470);
    const trophy = addItemArt(scene, activityId === 'grow-a-plant' ? 'sunflower-tall' : 'harvest', 0, -110, 170, 170);
    card.add([dim, panel]);
    if (trophy) {
      card.add(trophy);
      scene.tweens.add({ targets: trophy, angle: { from: -8, to: 8 }, yoyo: true, repeat: -1, duration: 500 });
    }
    for (let i = 0; i < 3; i++) {
      const sx = (i - 1) * 96;
      const slot = addItemArt(scene, 'star', sx, 40, 84, 84);
      if (slot) { slot.setTint(0x8f86ad).setAlpha(0.5); card.add(slot); }
      if (i < stars) {
        const st = addItemArt(scene, 'star', sx, 320, 84, 84);
        if (!st) continue;
        const sc = st.scale;
        st.setScale(sc * 0.4);
        card.add(st);
        scene.tweens.add({
          targets: st, y: 40, scale: sc * 1.15, duration: 420, delay: 250 + i * 280, ease: 'Back.Out',
          onStart: () => playRisingStarChime(i),
          onComplete: () => scene.tweens.add({ targets: st, scale: sc, duration: 120 }),
        });
      }
    }
    const morePlay = createPrimaryButton(scene,0,162,330,94,'More play ▶',0xffdf50,0,()=>onNext?.(),{fontSize:30});
    card.add(morePlay);
    root.add(card);
    popInObject(scene, card, 0);
  };

  scene.__celebrate = showCelebration; // used by automated screenshot checks
  const shared = {
    difficulty,
    questionsPerRound: settings.questionsPerRound,
    growDays: settings.growDays,
    showLabels: settings.showLabels,
    onProgress: (idx, total) => {setProgress(idx, total);onRoundProgress?.(idx,total);},
    onSproutCheer: cheer,
  };

  if (activityId === 'seed-tray') {
    buildSeedTrayLab(scene, root, grade, subText, { ...shared, onComplete: (stars, m) => { onCompletePlace('seed-tray', stars, m); showCelebration(stars); } });
  } else if (activityId === 'farm-beds') {
    buildFarmBedsLab(scene, root, grade, subText, { ...shared, onComplete: (stars, m) => { onCompletePlace('farm-beds', stars, m); showCelebration(stars); } });
  } else if (activityId === 'crop-field') {
    buildCropFieldLab(scene, root, grade, subText, { ...shared, onComplete: (stars, m) => { onCompletePlace('crop-field', stars, m); showCelebration(stars); } });
  } else if (activityId === 'market-stall') {
    buildMarketStallLab(scene, root, grade, subText, {
      ...shared,
      initialCoins,
      onCoinEarned,
      onComplete: (stars, m) => { onCompletePlace('market-stall', stars, m); showCelebration(stars); },
    });
  } else {
    buildGrowPlantStory(scene, root, grade, unlockedSeeds, subText, {
      ...shared,
      onComplete: (speciesId, stars, m) => { onPlantGrown(speciesId, m); showCelebration(stars); },
    });
  }

  return {
    root,
    update(time) {
      animateSprout(activeSprout, time, sproutMode, 0);
    },
  };
}
