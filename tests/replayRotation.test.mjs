import test from 'node:test';import assert from 'node:assert/strict';
import {easyPlayTarget,normalizeAdventure} from '../games/my-little-world/src/playLogic.js';
test('healthy adventure replays rotate after the whole path is complete',()=>{const p=normalizeAdventure();for(const levels of Object.values(p.clears))levels.fill(1);const first=easyPlayTarget(p);p.clears[first.world][first.level]++;const next=easyPlayTarget(p);assert.notDeepEqual([next.world,next.level],[first.world,first.level]);});
