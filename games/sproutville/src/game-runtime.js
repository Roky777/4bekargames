import{normalizeFarmNavigation,nextFarmPlace}from './navigation.js';
// Phaser runtime for Sproutville: Plant & Farm Lab.
// Play: TitleScreenScene -> LabActivityScene. Farm and picture levels are optional.
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  MAP_PLACES,
  GROW_BUTTON_TARGET,
  FARM_DECORATIONS,
  createInitialLabState,
  normalizeSettings,
  setGrade,
  recordPlaceStars,
  recordPlantGrown,
  addCoins,
  buyDecoration,
  toggleSound,
  updateAdaptiveDifficulty,
  getTotalStars,
  serializeLabState,
  stepWalkTowardTarget,
} from './lab-state.js';
import { createSprout, animateSprout } from './sprout-character.js';
import {
  createSunnyFarmBackground,
  createHomeButton,
  createSoundToggleButton,
  createStarRow,
  createPrimaryButton,
  createPlaceIllustration,
  createPaperPanel,
  popInObject,
  transitionToScene,
  HUD_Y,
} from './ui-components.js';
import { setSoundEnabled, registerSoundGame, sfx, playPopSound, speak, startMusic } from './sound.js';
import { preloadPaintedAtlases, addItemArt, addUiArt } from './painted-art.js';
import { cartoonText, ghostHand, createPottedPlant } from './game-kit.js';
import { buildActivityView } from './activities.js';

export function startGame(Phaser, mode) {
  document.documentElement.style.cssText = 'width:100%;height:100%;margin:0;overflow:hidden;background:#bfeaf5;';
  document.body.style.cssText = 'width:100%;height:100%;margin:0;overflow:hidden;background:#bfeaf5;';
  let root = document.getElementById('sproutville-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'sproutville-root';
    root.style.cssText = 'width:100%;height:100%;overflow:hidden;touch-action:none;';
    document.body.appendChild(root);
  }
  root.replaceChildren();

  const shared = {
    mode,
    settings: normalizeSettings(window.gameConfig?.settings),
    labState: createInitialLabState(null),
    loaded: false,
    phaserGame: null,
  };
  shared.labState = {...setGrade(shared.labState, shared.settings.grade),soundEnabled:shared.settings.sound};
  setSoundEnabled(shared.settings.sound);

  function syncSettingsFromConfig() {
    shared.settings = normalizeSettings(window.gameConfig?.settings);
    shared.labState = setGrade(shared.labState, shared.settings.grade);
    shared.labState = { ...shared.labState, soundEnabled: shared.settings.sound };
    setSoundEnabled(shared.settings.sound);
  }

  function registerGameParameters() {
    if (!window.lib?.showGameParameters) return;
    window.lib.showGameParameters({
      name: 'Sproutville Settings',
      params: {
        Grade: {
          key: 'settings.grade',
          type: 'dropdown',
          options: [
            { label: 'Grade 1', value: 1 },
            { label: 'Grade 2', value: 2 },
            { label: 'Grade 3', value: 3 },
          ],
          onChange: (value) => {
            const cfg = window.gameConfig || (window.gameConfig = {});
            cfg.settings = { ...(cfg.settings || {}), grade: Number(value) };
            syncSettingsFromConfig();
            saveState();
            const active = shared.phaserGame?.scene?.getScenes(true)?.[0];
            if (active && (active.scene.key === 'farm-map' || active.scene.key === 'lab-activity')) {
              active.scene.restart();
            }
          },
        },
        'Questions per round': {
          key: 'settings.questionsPerRound',
          type: 'dropdown',
          options: [
            { label: '3', value: 3 },
            { label: '5', value: 5 },
            { label: '8', value: 8 },
          ],
          onChange: (value) => {
            const cfg = window.gameConfig || (window.gameConfig = {});
            cfg.settings = { ...(cfg.settings || {}), questionsPerRound: Number(value) };
            syncSettingsFromConfig();
            const active = shared.phaserGame?.scene?.getScenes(true)?.[0];
            if (active && active.scene.key === 'lab-activity') active.scene.restart();
          },
        },
        'Days in the grow simulation': {
          key: 'settings.growDays',
          type: 'dropdown',
          options: [
            { label: '3', value: 3 },
            { label: '5', value: 5 },
            { label: '7', value: 7 },
          ],
          onChange: (value) => {
            const cfg = window.gameConfig || (window.gameConfig = {});
            cfg.settings = { ...(cfg.settings || {}), growDays: Number(value) };
            syncSettingsFromConfig();
            const active = shared.phaserGame?.scene?.getScenes(true)?.[0];
            if (active && active.scene.key === 'lab-activity') active.scene.restart();
          },
        },
        'Show word labels on pictures': {
          key: 'settings.showLabels',
          type: 'checkbox',
          onChange: (value) => {
            const cfg = window.gameConfig || (window.gameConfig = {});
            cfg.settings = { ...(cfg.settings || {}), showLabels: Boolean(value) };
            syncSettingsFromConfig();
            const active = shared.phaserGame?.scene?.getScenes(true)?.[0];
            if (active && active.scene.key === 'lab-activity') active.scene.restart();
          },
        },
        Sound: {
          key: 'settings.sound',
          type: 'checkbox',
          onChange: (value) => {
            const cfg = window.gameConfig || (window.gameConfig = {});
            cfg.settings = { ...(cfg.settings || {}), sound: Boolean(value) };
            syncSettingsFromConfig();
            saveState();
            const active = shared.phaserGame?.scene?.getScenes(true)?.[0];
            if (active && (active.scene.key === 'farm-map' || active.scene.key === 'lab-activity')) {
              active.scene.restart();
            }
          },
        },
      },
    });
  }
  registerGameParameters();

  let loadPromise=null,savePending=null,savePromise=null;
  function loadSavedState(){if(loadPromise)return loadPromise;shared.loaded=true;loadPromise=(async()=>{try{const response=await window.lib?.getUserGameState?.(),data=response&&Object.prototype.hasOwnProperty.call(response,'state')?response.state:response;if(data&&typeof data==='object'){shared.labState=createInitialLabState(data);if(shared.settings.sound===false)shared.labState.soundEnabled=false;setSoundEnabled(shared.labState.soundEnabled);}}catch{}})();return loadPromise;}
  function saveState(){if(shared.mode==='edit')return Promise.resolve();savePending=serializeLabState(shared.labState);if(savePromise)return savePromise;savePromise=(async()=>{while(savePending){const data=savePending;savePending=null;try{await window.lib?.saveUserGameState?.(data);}catch{}}})().finally(()=>{savePromise=null;});return savePromise;}

  const ASSET_IDS = [
    'title_farm_bg',
    'farm_map_bg',
    'greenhouse_bg',
    'garden_beds_bg',
    'crop_field_bg',
    'market_stall_bg',
    'sprout_hero',
    'customer_bunny',
    'customer_mole',
    'customer_chef',
  ];
  const SFX_IDS = ['sfx_pop', 'sfx_boing', 'sfx_coin', 'sfx_whistle', 'sfx_tractor', 'sfx_cheer', 'sfx_tap',
    'sfx_chime', 'sfx_soft_bump', 'sfx_water', 'sfx_pluck', 'sfx_caw', 'sfx_combo', 'bgm_farm'];
  const LEVELS = [
    { grade: 1, color: 0x8ee04f, art: 'dry-seed', artSize: 96 },
    { grade: 2, color: 0x6cc6ff, art: 'tiny-shoot', artSize: 124 },
    { grade: 3, color: 0xffb347, art: 'flowering-plant', artSize: 150 },
  ];
  const levelInfo = (grade) => LEVELS.find((l) => l.grade === grade) || LEVELS[0];

  class PreloadScene extends Phaser.Scene {
    constructor() {
      super('preload');
    }

    preload() {
      this.cameras.main.setBackgroundColor('#8fd3ff');
      this.load.setCORS('anonymous');
      ASSET_IDS.forEach((id) => {
        const asset = window.lib?.getAsset?.(id);
        if (asset?.url) this.load.image(id, asset.url);
      });
      SFX_IDS.forEach((id) => {
        const asset = window.lib?.getAsset?.(id);
        if (asset?.url) this.load.audio(id, asset.url);
      });
      preloadPaintedAtlases(this);
      // Friendly loading bar
      const bar = this.add.graphics();
      this.load.on('progress', (v) => {
        bar.clear();
        bar.fillStyle(0x3b2450, 1).fillRoundedRect(160, 620, 400, 40, 20);
        bar.fillStyle(0x8ee04f, 1).fillRoundedRect(166, 626, Math.max(28, 388 * v), 28, 14);
      });
    }

    create() {
      if (window.__STANDALONE && shared.mode !== 'edit') {
        loadSavedState().then(() => { if (this.scene.isActive()) this.scene.start('lab-activity', {activityId:window.__ENTRY_ACTIVITY||normalizeFarmNavigation(shared.labState.navigation).activityId}); });
      } else this.scene.start(shared.mode === 'edit' ? 'farm-map' : 'title');
    }
  }

  // Shared top bar: Sound on the right (Home is added by the scenes that need it).
  function addSoundButton(scene) {
    if (window.__STANDALONE) return;
    createSoundToggleButton(scene, 0, 0, shared.labState.soundEnabled, () => {
      shared.labState = toggleSound(shared.labState);
      setSoundEnabled(shared.labState.soundEnabled);
      saveState();
      return shared.labState.soundEnabled;
    });
  }

  class TitleScreenScene extends Phaser.Scene {
    constructor() {
      super('title');
    }

    create() {
      if (shared.mode === 'edit') {
        this.scene.start('farm-map');
        return;
      }
      loadSavedState();
      createSunnyFarmBackground(this, { bgKey: 'title_farm_bg' });

      const logo = addUiArt(this, 'logo_sign', WORLD_WIDTH / 2, 250, WORLD_WIDTH - 50, 290);
      if (logo) {
        logo.setDepth(5);
        this.tweens.add({ targets: logo, angle: { from: -1.5, to: 1.5 }, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.InOut' });
      }
      const title = cartoonText(this, WORLD_WIDTH / 2, 262, 'Sproutville', 78).setDepth(6);
      this.tweens.add({ targets: title, scale: 1.04, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });

      this.sprout = createSprout(this, WORLD_WIDTH / 2, 760, { scale: 1.5 }).setDepth(4);

      // Big round PLAY button (a picture, no words)
      const play = this.add.container(WORLD_WIDTH / 2, 1050).setDepth(12);
      const lip = this.add.circle(0, 8, 100, 0x3b2450);
      const base = this.add.circle(0, 0, 100, 0x3b2450);
      const face = this.add.circle(0, -2, 90, 0x58c94a);
      const shine = this.add.ellipse(0, -46, 110, 36, 0xffffff, 0.4);
      const tri = this.add.graphics();
      tri.fillStyle(0x3b2450, 1).fillTriangle(-26, -46, -26, 46, 52, 0);
      tri.fillStyle(0xffffff, 1).fillTriangle(-18, -34, -18, 34, 38, 0);
      play.add([lip, base, face, shine, tri]);
      play.setSize(220, 220).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: play, scale: 1.08, yoyo: true, repeat: -1, duration: 650, ease: 'Sine.InOut' });
      play.on('pointerdown', async () => {
        startMusic();
        window.lib?.haptics?.play('tap');
        sfx('sfx_pop', playPopSound);
        speak("Let's grow!");
        await loadSavedState();
        if(this._starting)return;this._starting=true;transitionToScene(this,'lab-activity',{activityId:normalizeFarmNavigation(shared.labState.navigation).activityId});
      });
      popInObject(this, play, 200);
      addSoundButton(this);
    }

    update(time) {
      if (this.sprout) animateSprout(this.sprout, time, 'wave', 0);
    }
  }

  class GradePickerScene extends Phaser.Scene {
    constructor() {
      super('grade-picker');
    }

    create() {
      createSunnyFarmBackground(this, { bgKey: 'title_farm_bg' });
      createHomeButton(this, () => transitionToScene(this, 'farm-map'));
      addSoundButton(this);
      this.sprout = createSprout(this, WORLD_WIDTH / 2, 290, { scale: 1.1 }).setDepth(4);
      speak('Pick your level!');

      LEVELS.forEach((lvl, i) => {
        const y = 560 + i * 245;
        const isCurrent = shared.labState.grade === lvl.grade;
        const card = this.add.container(WORLD_WIDTH / 2, y).setDepth(8);
        const glow = this.add.graphics();
        if (isCurrent) {
          glow.fillStyle(0xfff27a, 0.85).fillRoundedRect(-300, -112, 600, 224, 50);
          this.tweens.add({ targets: glow, alpha: { from: 0.5, to: 1 }, yoyo: true, repeat: -1, duration: 600 });
        }
        const panel = createPaperPanel(this, 0, 0, 580, 200);
        if (panel.setTint) panel.setTint(lvl.color);
        // Big number badge
        const badge = this.add.container(-210, -4);
        badge.add([this.add.circle(0, 0, 62, 0x3b2450), this.add.circle(0, -3, 56, 0xffd23f), cartoonText(this, 0, -6, String(lvl.grade), 74)]);
        // The plant grows bigger with each level
        const art = addItemArt(this, lvl.art, 0, 2, lvl.artSize, lvl.artSize);
        // Difficulty: 1, 2 or 3 stars
        const stars = this.add.container(196, 0);
        for (let s = 0; s < lvl.grade; s++) {
          const st = addItemArt(this, 'star', 0, (s - (lvl.grade - 1) / 2) * 50, 52, 52) || this.add.star(0, (s - 1) * 50, 5, 10, 22, 0xffd23f);
          stars.add(st);
        }
        card.add([glow, panel, badge, stars]);
        if (art) card.add(art);
        if (isCurrent) {
          const check = this.add.container(258, -82);
          check.add([this.add.circle(0, 0, 30, 0x3b2450), this.add.circle(0, -2, 25, 0x58c94a), cartoonText(this, 0, -2, '✓', 34)]);
          card.add(check);
        }
        card.setSize(580, 200).setInteractive({ useHandCursor: true });
        card.on('pointerdown', () => {
          card.setScale(0.96);
          window.lib?.haptics?.play('tap');
          sfx('sfx_pop', playPopSound);
        });
        card.on('pointerup', () => {
          card.setScale(1);
          speak(`Level ${lvl.grade}`);
          shared.labState = setGrade(shared.labState, lvl.grade);
          const cfg = window.gameConfig || (window.gameConfig = {});
          cfg.settings = { ...(cfg.settings || {}), grade: lvl.grade };
          syncSettingsFromConfig();
          saveState();
          transitionToScene(this,'lab-activity',{activityId:normalizeFarmNavigation(shared.labState.navigation).activityId});
        });
        card.on('pointerout', () => card.setScale(1));
        popInObject(this, card, 90 * i);
      });
    }

    update(time) {
      if (this.sprout) animateSprout(this.sprout, time, 'wave', 0);
    }
  }

  class FarmMapScene extends Phaser.Scene {
    constructor() {
      super('farm-map');
    }

    create() {
      createSunnyFarmBackground(this, { bgKey: 'farm_map_bg' });
      this.input.once('pointerdown', () => startMusic());

      if (shared.mode === 'play') {
        const choices=createPrimaryButton(this,66,HUD_Y,104,104,'',0xfff5d8,0,()=>transitionToScene(this,'grade-picker'));choices.setName('picture-levels').setDepth(32);const gridInk=this.add.graphics();for(let row=0;row<2;row++)for(let col=0;col<3;col++)gridInk.fillStyle(0x479aaa).fillRoundedRect(-26+col*19,-16+row*22,13,14,3);choices.add(gridInk);
        const directPlay=createPrimaryButton(this,WORLD_WIDTH/2,HUD_Y,230,104,'',0x7ed957,0,()=>transitionToScene(this,'lab-activity',{activityId:normalizeFarmNavigation(shared.labState.navigation).activityId}));directPlay.setName('continue-play').setDepth(32);const playInk=this.add.graphics();playInk.fillStyle(0xffffff).fillTriangle(-17,-24,-17,24,28,0);directPlay.add(playInk);
        addSoundButton(this);
      } else {
        cartoonText(this, WORLD_WIDTH / 2, 70, 'Drag the places to arrange the map', 24).setDepth(6);
      }

      this.walkingTarget = null;
      this.placeCards = {};

      MAP_PLACES.forEach((place, idx) => {
        const pos = getPlacePosition(place);
        const card = this.add.container(pos.x, pos.y).setDepth(4);
        const shadow = this.add.ellipse(0, 66, 230, 40, 0x2a1840, 0.18);
        const big = place.id === 'seed-tray' ? 1.18 : 1; // the greenhouse art has more empty margin
        const art = createPlaceIllustration(this, place.id, 0, -18, 280 * big, 220 * big);
        const stars = createStarRow(this, 0, 118, shared.labState.stars[place.id] || 0, 0.9);
        card.add([shadow, art, stars]);
        if (shared.labState.grade && shared.mode === 'play') {
          const name = cartoonText(this, 0, 80, place.label, 22);
          card.add(name);
        }
        if (shared.mode === 'edit') {
          card.setSize(280, 260);
          card.setInteractive(new Phaser.Geom.Rectangle(0, 0, 280, 260), Phaser.Geom.Rectangle.Contains);
          this.input.setDraggable(card);
          card.placeId = place.id;
        } else {
          this.tweens.add({ targets: art, y: art.y - 6, yoyo: true, repeat: -1, duration: 1500 + idx * 230, ease: 'Sine.InOut' });
          const hit = this.add.zone(0, 0, 280, 260).setInteractive({ useHandCursor: true });
          card.add(hit);
          hit.on('pointerdown', () => {
            if (this.walkingTarget) return;
            window.lib?.haptics?.play('tap');
            sfx('sfx_pop', playPopSound);
            speak(place.label);
            this.tweens.add({ targets: card, scale: 0.94, yoyo: true, duration: 120 });
            this.walkSproutTo({ id: place.id, x: card.x, y: card.y + place.walkOffsetY });
          });
        }
        this.placeCards[place.id] = card;
        if (shared.mode === 'play') popInObject(this, card, 70 * idx);
      });

      if (shared.mode === 'edit') {
        this.enableMapEditor();
      } else {
        // "Grow a Plant" is a place on the map like the others: a pot with a flower, a seed packet and a can.
        const grow = this.add.container(GROW_BUTTON_TARGET.x, GROW_BUTTON_TARGET.y).setDepth(4);
        const gShadow = this.add.ellipse(0, 92, 300, 46, 0x2a1840, 0.18);
        const gPot = createPottedPlant(this, 0, 18, 150, 'sunflower', 200, { context: 'grown' });
        const gPacket = addItemArt(this, 'seed-packet', 118, 46, 96, 112);
        const gCan = addItemArt(this, 'can', -122, 52, 110, 100);
        grow.add([gShadow, gPot]);
        if (gPacket) grow.add(gPacket);
        if (gCan) grow.add(gCan);
        grow.add(cartoonText(this, 0, 112, GROW_BUTTON_TARGET.label.replace('!', ''), 22));
        grow.add(createStarRow(this, 0, 150, shared.labState.stars[GROW_BUTTON_TARGET.id] || 0, 0.9));
        const gHit = this.add.zone(0, 0, 340, 320).setInteractive({ useHandCursor: true });
        grow.add(gHit);
        gHit.on('pointerdown', () => {
          if (this.walkingTarget) return;
          window.lib?.haptics?.play('tap');
          speak('Grow a plant!');
          this.tweens.add({ targets: grow, scale: 0.94, yoyo: true, duration: 120 });
          this.walkSproutTo({ id: GROW_BUTTON_TARGET.id, x: GROW_BUTTON_TARGET.walkX, y: GROW_BUTTON_TARGET.walkY });
        });
        this.tweens.add({ targets: gPot, y: gPot.y - 6, yoyo: true, repeat: -1, duration: 1700, ease: 'Sine.InOut' });
        popInObject(this, grow, 300);
        this.growBtn = grow;
      }

      this.decorLayer = this.add.container(0, 0).setDepth(2);
      this.renderDecorations();

      // Sparky waits on the path beside the Grow place (not in front of any place)
      this.sprout = createSprout(this, 108, 1010, { scale: 0.8 }).setDepth(8);
      this.sproutPos = { x: 108, y: 1010 };
      this.sproutDirX = 0;
      if (shared.mode === 'play') this.showNextPlace();
    }

    /** One clear "play here next" signal: a glowing ring, a gentle pulse and a tapping hand. */
    showNextPlace() {
      const order = [...MAP_PLACES.map((p) => p.id), GROW_BUTTON_TARGET.id];
      const stars = shared.labState.stars || {};
      const last = shared.lastPlace;
      const start = last && order.includes(last) ? (order.indexOf(last) + 1) % order.length : 0;
      const rotated = order.slice(start).concat(order.slice(0, start));
      const min = Math.min(...rotated.map((id) => stars[id] || 0));
      const nextId = rotated.find((id) => (stars[id] || 0) === min);
      const isGrow = nextId === GROW_BUTTON_TARGET.id;
      const target = isGrow ? this.growBtn : this.placeCards[nextId];
      if (!target) return;
      const tx = target.x;
      const ty = isGrow ? target.y : target.y - 18;
      const glowR = isGrow ? 120 : 150;
      const glow = this.add.circle(tx, ty, glowR, 0xfff27a, 0.55).setDepth(3);
      glow.setStrokeStyle(10, 0xffffff, 1);
      this.tweens.add({ targets: glow, scale: { from: 0.92, to: 1.08 }, alpha: { from: 0.55, to: 0.95 }, yoyo: true, repeat: -1, duration: 600 });
      this.time.delayedCall(900, () => {
        target.setScale(1);
        this.tweens.add({ targets: target, scale: { from: 1, to: 1.07 }, yoyo: true, repeat: -1, duration: 650, ease: 'Sine.InOut' });
      });
      // a tapping hand every few seconds until the child taps something
      const label = isGrow ? GROW_BUTTON_TARGET.label : (MAP_PLACES.find((p) => p.id === nextId)?.label || '');
      this.time.delayedCall(500, () => speak(`Let's play! Tap the ${label.replace('!', '')}!`));
      const hint = this.time.addEvent({ delay: 4000, loop: true, startAt: 2800, callback: () => { if (!this.walkingTarget) ghostHand(this, tx, ty, tx, ty, { tap: true, delay: 0, depth: 31 }); } });
      this.input.once('pointerdown', () => hint.remove());
      this.nextCta = { glow };
    }

    walkSproutTo(target) {
      this.walkingTarget = target;
    }

    renderDecorations() {
      this.decorLayer.removeAll(true);
      const owned = new Set(shared.labState.decorations);
      const add = (id, x, y, w, h, context) => {
        const img = addItemArt(this, id, x, y, w, h, context);
        if (img) this.decorLayer.add(img);
        return img;
      };
      if (owned.has('fences')) {
        for (let fx = 60; fx <= WORLD_WIDTH - 60; fx += 120) add('fence', fx, 1236, 128, 84);
      }
      if (owned.has('pond')) add('pond', 615, 1105, 160, 112);
      if (owned.has('scarecrow')) {
        const sc = add('scarecrow', 660, 960, 96, 144);
        if (sc) this.tweens.add({ targets: sc, angle: { from: -4, to: 4 }, yoyo: true, repeat: -1, duration: 1400 });
      }
      if (owned.has('flowers')) [[40, 512], [680, 512], [40, 835], [680, 835]].forEach(([fx, fy]) => add('flowers', fx, fy, 86, 80));
      shared.labState.grownPlants.slice(-6).forEach((speciesId, idx) => {
        const plant = add(speciesId, [70, 650, 140, 580, 210, 510][idx], 1000, 70, 98, 'grown');
        if (plant) {
          plant.setOrigin(0.5, 1).setY(1250);
          this.tweens.add({ targets: plant, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 1600 + idx * 140 });
        }
      });
    }

    openDecorShop() {
      if (this.shopOverlay) return;
      speak('Farm shop!');
      const overlay = this.add.container(0, 0).setDepth(40);
      this.shopOverlay = overlay;
      const dim = this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x2a1840, 0.5).setInteractive();
      const panel = createPaperPanel(this, WORLD_WIDTH / 2, 640, 600, 820);
      const piggy = addItemArt(this, 'piggy', WORLD_WIDTH / 2 - 50, 300, 110, 100);
      const coinIcon = addItemArt(this, 'coin', WORLD_WIDTH / 2 + 40, 300, 56, 56);
      const coinLbl = cartoonText(this, WORLD_WIDTH / 2 + 100, 300, String(shared.labState.coins), 44, '#ffd23f');
      overlay.add([dim, panel, coinLbl]);
      if (piggy) overlay.add(piggy);
      if (coinIcon) overlay.add(coinIcon);
      const ART = { fences: 'fence', pond: 'pond', scarecrow: 'scarecrow', flowers: 'flowers' };
      FARM_DECORATIONS.forEach((item, i) => {
        const iy = 430 + i * 140;
        const owned = shared.labState.decorations.includes(item.id);
        const canAfford = shared.labState.coins >= item.cost;
        const color = owned ? 0x8ee04f : canAfford ? 0xffd23f : 0xcfc8e0;
        const btn = createPrimaryButton(this, WORLD_WIDTH / 2, iy, 480, 120, '', color, 0, () => {
          if (owned) return;
          if (!canAfford) { speak('Earn more coins at the market!'); return; }
          shared.labState = buyDecoration(shared.labState, item.id);
          saveState();
          sfx('sfx_coin', playPopSound);
          this.shopOverlay.destroy();
          this.shopOverlay = null;
          this.scene.restart();
        });
        const art = addItemArt(this, ART[item.id] || item.id, -150, -4, 100, 92);
        if (art) btn.addAt(art, btn.list.length - 1);
        if (owned) {
          btn.addAt(cartoonText(this, 110, -4, '✓', 56), btn.list.length - 1);
        } else {
          const c = addItemArt(this, 'coin', 70, -4, 54, 54);
          if (c) btn.addAt(c, btn.list.length - 1);
          btn.addAt(cartoonText(this, 140, -4, String(item.cost), 44), btn.list.length - 1);
        }
        overlay.add(btn);
      });
      const close = this.add.container(WORLD_WIDTH / 2 + 262, 262);
      close.add([this.add.circle(0, 0, 38, 0x3b2450), this.add.circle(0, -2, 33, 0xff5a6e), cartoonText(this, 0, -4, '✕', 40)]);
      close.setSize(90, 90).setInteractive({ useHandCursor: true });
      close.on('pointerup', () => { overlay.destroy(); this.shopOverlay = null; });
      overlay.add(close);
      popInObject(this, overlay, 0);
    }

    enableMapEditor() {
      this.input.on('dragstart', (_pointer, obj) => obj.setAlpha(0.85));
      this.input.on('drag', (_pointer, obj, dragX, dragY) => {
        if (!obj.placeId) return;
        obj.x = Phaser.Math.Clamp(dragX, 150, WORLD_WIDTH - 150);
        obj.y = Phaser.Math.Clamp(dragY, 270, 920);
        const config = window.gameConfig || (window.gameConfig = {});
        const prevPlaces = config.editor?.places || {};
        config.editor = {
          ...(config.editor || {}),
          places: { ...prevPlaces, [obj.placeId]: { x: Math.round(obj.x), y: Math.round(obj.y) } },
        };
      });
      this.input.on('dragend', (_pointer, obj) => obj.setAlpha(1));
    }

    update(time, deltaMs) {
      if (!this.sprout) return;
      if (this.walkingTarget && shared.mode === 'play') {
        const step = stepWalkTowardTarget(this.sproutPos, this.walkingTarget, deltaMs / 1000);
        this.sproutPos = { x: step.x, y: step.y };
        this.sprout.x = step.x;
        this.sprout.y = step.y;
        this.sprout.parts.baseY = step.y;
        animateSprout(this.sprout, time, 'walk', step.dirX);
        if (step.arrived) {
          const destId = this.walkingTarget.id;
          this.walkingTarget = null;
          transitionToScene(this, 'lab-activity', { activityId: destId });
        }
      } else {
        animateSprout(this.sprout, time, 'idle', 0);
      }
    }
  }

  class LabActivityScene extends Phaser.Scene {
    constructor() {
      super('lab-activity');
    }

    init(data) {
      this.__transitioning=false;this.__lastGesture=null;this.__helpFn=null;this.__hintHand=null;this.activityId = data?.activityId || 'seed-tray';
      shared.lastPlace = this.activityId;
    }

    create() {
      const bgKeyMap = {
        'seed-tray': 'greenhouse_bg',
        'farm-beds': 'garden_beds_bg',
        'crop-field': 'crop_field_bg',
        'market-stall': 'market_stall_bg',
        'grow-a-plant': 'garden_beds_bg',
      };
      createSunnyFarmBackground(this, { bgKey: bgKeyMap[this.activityId] || 'farm_map_bg' });

      const previous=normalizeFarmNavigation(shared.labState.navigation);this.__resumeRound=previous.activityId===this.activityId?previous.round:0;shared.labState={...shared.labState,navigation:{activityId:this.activityId,round:this.__resumeRound}};saveState();
      const grade = shared.labState.grade || 1;
      this.activityView = buildActivityView(this, this.activityId, grade, {
        initialCoins: shared.labState.coins,
        unlockedSeeds: shared.labState.unlockedSeeds,
        difficulty: shared.labState.difficulty,
        settings: shared.settings,
        onRoundProgress:(round,total)=>{if(round<total){shared.labState={...shared.labState,navigation:{activityId:this.activityId,round}};saveState();}},
        onNext:()=>transitionToScene(this,'lab-activity',{activityId:nextFarmPlace(this.activityId)}),
        onCompletePlace: (placeId, stars, mistakes) => {
          shared.labState = recordPlaceStars(shared.labState, placeId, stars);shared.labState={...shared.labState,navigation:{activityId:nextFarmPlace(placeId),round:0}};
          shared.labState = updateAdaptiveDifficulty(shared.labState, mistakes);
          saveState();
        },
        onPlantGrown: (speciesId, mistakes) => {
          shared.labState = recordPlantGrown(shared.labState, speciesId);shared.labState={...shared.labState,navigation:{activityId:'seed-tray',round:0}};
          shared.labState = updateAdaptiveDifficulty(shared.labState, mistakes);
          saveState();
        },
        onCoinEarned: () => {
          shared.labState = addCoins(shared.labState, 1);
          saveState();
        },
        onGoHome: () => transitionToScene(this, 'farm-map'),
        onReplay: () => transitionToScene(this, 'lab-activity', { activityId: this.activityId }),
      });

      createHomeButton(this, () => transitionToScene(this, 'farm-map'));const help=createPrimaryButton(this,546,HUD_Y,100,100,'?',0xfff5d8,0,()=>{if(this.__helpFn)this.__helpFn();else if(this.__lastGesture){const h=this.__lastGesture;ghostHand(this,h[0],h[1],h[2],h[3],{...h[4],delay:0});}},{fontSize:46});help.setName('show-me').setDepth(36);
      addSoundButton(this);
    }

    update(time) {
      if (this.activityView?.update) this.activityView.update(time);
    }
  }

  class AutoPauseScene extends Phaser.Scene{constructor(){super('auto-pause');}init(data){this.resumeKey=data.resumeKey;}create(){try{window.speechSynthesis?.cancel();}catch{}this.playingSounds=this.sound.sounds.filter(s=>s.isPlaying);this.sound.pauseAll();this.add.rectangle(360,640,720,1280,0x173c48,.8).setInteractive();cartoonText(this,360,430,'Paused',40);const resume=createPrimaryButton(this,360,680,220,170,'',0x7ed957,0,()=>{this.playingSounds.forEach(s=>{if(s.isPaused)s.resume();});this.scene.resume(this.resumeKey);this.scene.stop();});resume.setName('resume-game');const ink=this.add.graphics();ink.fillStyle(0xffffff).fillTriangle(-20,-32,-20,32,35,0);resume.add(ink);}}
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: root,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    backgroundColor: '#8fd3ff',
    transparent: false,
    antialias: true,
    roundPixels: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
    },
    input: { activePointers: 2 },
    scene: [PreloadScene, TitleScreenScene, GradePickerScene, FarmMapScene, LabActivityScene,AutoPauseScene],
  });
  shared.phaserGame = game;window.__SPROUT_GAME=game;window.__SPROUT_SHARED=shared;
  window.setGameMuted = (muted) => { shared.labState.soundEnabled = !muted; setSoundEnabled(!muted); game.sound.mute = muted; if (muted) window.speechSynthesis?.cancel(); };
  registerSoundGame(game);
  return game;
}

function getPlacePosition(place) {
  const saved = window.gameConfig?.editor?.places?.[place.id];
  const x = Number(saved?.x);
  const y = Number(saved?.y);
  return {
    x: Number.isFinite(x) ? Math.max(150, Math.min(WORLD_WIDTH - 150, x)) : place.defaultX,
    y: Number.isFinite(y) ? Math.max(270, Math.min(920, y)) : place.defaultY,
  };
}
