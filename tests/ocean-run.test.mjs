import assert from "node:assert/strict";
import test from "node:test";
import {
  createOceanRun, GOAL_DISTANCE, isMilestone, MID, rankForRun, RING_COUNT
} from "../ocean-run.js";

test("touch flight responds faster on both axes without changing forward speed", () => {
  for (const touch of [false, true]) {
    const run = createOceanRun(touch);
    const fraction = 1 - Math.exp(-.1 * (touch ? 15 : 10));
    for (let i=0; i<6; i++) run.step(1/60, 8, MID-4, assert.fail);
    assert.ok(Math.abs(run.x - 8*fraction) < 1e-9);
    assert.ok(Math.abs(run.y - (MID-4*fraction)) < 1e-9);
    assert.equal(run.speed,32);
  }
});

test("all 10 km of pickups exist before flight and keep their identities on retry", () => {
  const run = createOceanRun();
  const originals = new Set(run.items);
  assert.equal(originals.size,750);
  for (let pass=0; pass<2; pass++) {
    const counts = {ring:0, fork:0, fish:0, star:0};
    let last = 0;
    for (const item of run.items) {
      assert.ok(originals.has(item));
      assert.equal(item.taken,false);
      assert.ok(item.distance >= last && item.distance <= GOAL_DISTANCE);
      if (item.kind === "star") assert.notEqual(item.index % 8,2);
      counts[item.kind]++;
      last = item.distance;
    }
    assert.deepEqual(counts,{ring:453, fork:225, fish:57, star:15});
    assert.equal(last,9990);
    for (let i=0; i<100; i++) run.step(1/60,0,MID,()=>{});
    assert.equal(run.rings,1);
    run.reset();
  }
});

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
