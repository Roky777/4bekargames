import assert from 'node:assert/strict';
import{normalizeFarmNavigation,nextFarmPlace,FARM_PLAY_ORDER}from'../src/navigation.js';
import{createInitialLabState,serializeLabState}from'../src/lab-state.js';
assert.equal(normalizeFarmNavigation(null).activityId,'seed-tray');assert.equal(normalizeFarmNavigation({activityId:'bad',round:99}).round,7);for(let i=0;i<5;i++)assert.equal(nextFarmPlace(FARM_PLAY_ORDER[i]),FARM_PLAY_ORDER[(i+1)%5]);const saved=serializeLabState(createInitialLabState({navigation:{activityId:'crop-field',round:2},coins:7}));assert.deepEqual(saved.navigation,{activityId:'crop-field',round:2});assert.equal(saved.coins,7);console.log('Sproutville direct-play order and saved activity/round pass.');
