import assert from "node:assert/strict";
import test from "node:test";
import {
  createOceanRun, GOAL_DISTANCE, isMilestone, MID, rankForRun, RING_COUNT
} from "../ocean-run.js";

test("rank uses collected rows, not score or bonus items", () => {
  assert.equal(RING_COUNT, 453);
  for (const [rings, grade] of [[0,"C"],[181,"C"],[182,"B"],[317,"B"],
    [318,"A"],[407,"A"],[408,"S"],[453,"S"]]) {
    assert.equal(rankForRun({rings}), grade);
  }
});

test("milestones include every hundred after the first", () => {
  assert.deepEqual(Array.from({length:454}, (_,i)=>i).filter(isMilestone),
    [10,30,50,100,200,300,400]);
});

test("aura overlapping a fork awards only the rainbow ring", () => {
  const run = createOceanRun();
  const row = run.items.filter(item => item.index === 4);
  row.forEach((item,i) => Object.assign(item, {x:i ? -3 : 3, y:MID}));
  run.distance = row[0].distance - .1;
  run.aura = 1;
  run.combo = 1;
  run.remaining = 2;
  const collected = [];
  run.step(1/60,0,MID,(item,points)=>collected.push([item.kind,points]));
  assert.deepEqual(collected, [["fork",375]]);
  assert.equal(run.combo,2);
  assert.equal(run.rings,1);
  assert.equal(run.rainbows,1);
  assert.equal(run.score,375);
});

test("both routes can finish with all rows, with no post-finish drift", () => {
  for (const route of ["ring","fork"]) {
    const run = createOceanRun();
    for (let i=0; i<20000 && run.distance<GOAL_DISTANCE; i++) {
      const target = run.items
        .filter(item => item.distance>run.distance && (item.kind==="ring" || item.kind===route))
        .sort((a,b)=>a.distance-b.distance || (a.kind===route ? -1 : 1))[0];
      run.step(1/60,target?.x ?? 0,target?.y ?? MID,()=>{});
    }
    assert.equal(run.distance, GOAL_DISTANCE);
    assert.equal(run.rings,RING_COUNT);
    assert.equal(run.score,route==="fork" ? 5197950 : 2604750);
    const elapsed = run.elapsed;
    run.step(1,0,MID,assert.fail);
    assert.equal(run.elapsed,elapsed);
    run.reset();
    assert.equal(run.rainbows+run.combo+run.distance+run.elapsed+run.score,0);
  }
});
