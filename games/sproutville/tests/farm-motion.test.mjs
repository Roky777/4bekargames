import test from 'node:test';
import assert from 'node:assert/strict';
import {ARRIVAL_PATH,ARRIVAL_SECONDS,VISITOR_SPEED,travelPoint,pathPoint,walkFrame} from '../src/farm-motion.js';
test('travel uses distance through corners rather than equal time for unequal legs',()=>{const path=[[0,0],[30,0],[30,170]];assert.deepEqual([travelPoint(20,path).x,travelPoint(20,path).y],[20,0]);assert.deepEqual([travelPoint(40,path).x,travelPoint(40,path).y],[30,10]);assert.deepEqual([pathPoint(1,path).x,pathPoint(1,path).y],[30,170]);});
test('arrival finishes at the neighbour station and footfall frames follow distance',()=>{const end=travelPoint(ARRIVAL_SECONDS*VISITOR_SPEED,ARRIVAL_PATH);assert.equal(end.x,390);assert.equal(end.y,470);assert.equal(walkFrame(0),0);assert.equal(walkFrame(11),1);assert.equal(walkFrame(88),0);assert.ok(ARRIVAL_SECONDS>6);});
