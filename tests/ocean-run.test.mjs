import assert from "node:assert/strict";
import test from "node:test";
import {
  createOceanRun, GOAL_DISTANCE, honorsForRun, isMilestone, MID, RANGE, RISE, rankForRun, RING_COUNT
} from "../ocean-run.js";

const honorForRun = run => honorsForRun(run)[0]?.name ?? null;

test("all earned titles are available in grade order, only after finishing", () => {
  const run = {distance:GOAL_DISTANCE, rings:437, rainbows:119, maxCombo:437, score:3187950, fish:42, stars:8};
  assert.deepEqual(honorsForRun(run).map(h=>h.name),[
    "伝説の海王","虹の航海士","蒼海のエース","リングの達人","海の釣り名人","連鎖の達人","大漁みっちー"
  ]);
  assert.deepEqual(honorsForRun({...run,distance:9999}),[]);
  assert.deepEqual(honorsForRun({...run,fish:57,stars:15}).map(h=>h.icon),
    ["chest","trident","compass","stars","ace","ring","hook","chain","comet","fish"]);
});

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

test("steering boost improves tracking without changing travel or item timers", () => {
  for (const touch of [false,true]) {
    const normal = createOceanRun(touch);
    const fast = createOceanRun(touch);
    normal.boost = fast.boost = 2;
    normal.aura = fast.aura = 3;
    normal.step(1/60, 8, MID-4, assert.fail);
    fast.step(1/60, 8, MID-4, assert.fail, 1.8);
    assert.ok(fast.x > normal.x && fast.y < normal.y);
    for (const key of ["speed","distance","elapsed","boost","aura","score"]) {
      assert.equal(fast[key], normal[key]);
    }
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

test("a pickup-free flight earns a title only at the finish, even zero-point items disqualify it", () => {
  const run = createOceanRun();
  assert.equal(honorForRun(run),null);
  for (let i=0; i<20000 && run.distance<GOAL_DISTANCE; i++) {
    run.step(1/60,RANGE,MID+RISE,assert.fail);
  }
  assert.equal(run.distance, GOAL_DISTANCE);
  assert.equal(honorForRun(run),"すり抜け名人");
  for (const item of [{rings:1},{rings:1,rainbows:1},{fish:1},{stars:1}]) {
    assert.equal(honorForRun({...run,...item}),null);
  }
});

test("legend titles no longer require collecting every ring", () => {
  const run = {distance:GOAL_DISTANCE, rings:440, score:4000000, fish:57, stars:15};
  assert.equal(honorForRun({...run,distance:9999}),null);
  assert.deepEqual(honorsForRun(run).filter(h=>h.tier==="legend").map(h=>h.icon),["crown","chest"]);
  assert.equal(honorForRun({...run,score:3999975}),"大海の収集王");
  for (const missing of [{stars:14},{fish:56}]) {
    assert.ok(!honorsForRun({...run,...missing}).some(h=>h.icon==="chest"));
  }
});

test("speed title only requires a displayed time below 01:50.000", () => {
  const run = {distance:GOAL_DISTANCE, rings:399};
  assert.equal(honorForRun({...run,elapsed:109.9996}),null);
  assert.equal(honorForRun({...run,elapsed:109.999}),"音速の海鳥");
});

test("individual pickup and combo thresholds include the boundary", () => {
  for (const [field,n,icon,tier] of [
    ["rings",453,"wing","platinum"], ["rainbows",200,"rainbow","platinum"],
    ["rainbows",100,"compass","gold"], ["stars",15,"stars","gold"],
    ["rings",400,"ring","silver"], ["fish",40,"hook","silver"],
    ["maxCombo",380,"chain","bronze"], ["stars",10,"comet","bronze"], ["fish",30,"fish","bronze"]
  ]) {
    const earned = value => honorsForRun({distance:GOAL_DISTANCE,[field]:value}).find(h=>h.icon===icon);
    assert.equal(earned(n-1),undefined,icon);
    assert.equal(earned(n)?.tier,tier,icon);
  }
});

test("score medals accumulate at 2M, 3M and 4M", () => {
  const icons = score => honorsForRun({distance:GOAL_DISTANCE,score}).map(h=>h.icon);
  assert.deepEqual(icons(1999975),[]);
  assert.deepEqual(icons(2000000),["ace"]);
  assert.deepEqual(icons(2999975),["ace"]);
  assert.deepEqual(icons(3000000),["trident","ace"]);
  assert.deepEqual(icons(3999975),["trident","ace"]);
  assert.deepEqual(icons(4000000),["crown","trident","ace"]);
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
