import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeGameSave} from '../shared/saveState.js';
test('saving farm or clock activity progress preserves the other activity namespaces',()=>{
 const before={lastActivity:'grow-a-plant',arcadeV1:{sort:{level:8}},townMissionsV1:{tower:{day:2,served:1}},coins:20};
 const after=mergeGameSave(before,{coins:30,navigation:{round:2}});
 assert.equal(after.arcadeV1.sort.level,8);assert.equal(after.townMissionsV1.tower.served,1);assert.equal(after.lastActivity,'grow-a-plant');assert.equal(after.coins,30);
 after.arcadeV1.sort.level=99;assert.equal(before.arcadeV1.sort.level,8);
});
test('a new nested activity state replaces its own previous state, including deleted session fields',()=>{
 const saved=mergeGameSave({train:{sessions:{0:{track:1}},clears:[0]},arcadeV1:{sort:{level:3}}},{train:{sessions:{},clears:[1]}});
 assert.deepEqual(saved.train.sessions,{});assert.equal(saved.train.clears[0],1);assert.equal(saved.arcadeV1.sort.level,3);
 assert.deepEqual(mergeGameSave(null,{stars:2}),{stars:2});
});
