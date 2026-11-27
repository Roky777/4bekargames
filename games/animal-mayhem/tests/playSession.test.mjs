import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVITIES, makeRound, restoreRound, chooseAnswer, artFor } from '../src/logic/playSession.js';
import { readFile } from 'node:fs/promises';
const assets=JSON.parse(await readFile(new URL('../asset_map.json',import.meta.url),'utf8'));

test('all nine responsive activities generate unambiguous, illustrated choices',()=>{
  for(let seed=0;seed<60;seed++)for(let i=0;i<ACTIVITIES.length;i++){
    let n=seed+1;const rng=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
    const round=makeRound(i,rng);
    assert.equal(round.questions.length,3);
    for(const q of round.questions){
      assert.equal(new Set(q.choices).size,3);
      assert.equal(q.choices.filter(c=>c===q.answer).length,1);
      for(const choice of q.choices)assert.ok(assets[artFor(choice)],`Missing choice art ${choice}`);
    }
    assert.ok(restoreRound(round,i));
  }
});

test('incorrect taps never advance the question and always leave a correct choice',()=>{
  let round=makeRound(0,()=>.5);const q=round.questions[0],wrong=q.choices.find(c=>c!==q.answer);
  for(let i=0;i<5;i++){const result=chooseAnswer(round,wrong);assert.equal(result.correct,false);round=result.round;}
  assert.equal(round.questionIndex,0);assert.equal(round.mistakes,5);
  assert.equal(chooseAnswer(round,q.answer).correct,true);
  assert.equal(chooseAnswer(round,'foreign-answer').accepted,false);
});

test('saved questions restore only into the matching activity',()=>{
  const round={...makeRound(5),questionIndex:2};
  assert.equal(restoreRound(round,5).questionIndex,2);
  assert.equal(restoreRound(round,6),null);
  assert.equal(restoreRound({...round,questions:[{answer:'bad'}]},5),null);
});
