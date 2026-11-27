import assert from 'node:assert/strict';
import{heroFrame,HERO_CLIPS}from'../src/heroAnimation.js';
for(const pose of ['idle','wave','walk','happy','blink','sleep'])for(let t=0;t<20000;t+=31){const f=heroFrame(pose,t);assert.ok(HERO_CLIPS.includes(f.clip));assert.ok(Number.isInteger(f.frame)&&f.frame>=0&&f.frame<8);}
assert.equal(heroFrame('blink',20).frame,4);assert.equal(heroFrame('walk',0).clip,'walk');assert.notEqual(heroFrame('walk',0).frame,heroFrame('walk',110).frame);
console.log('Character animation: valid frame scheduling, blink pose and walking advancement passed.');
