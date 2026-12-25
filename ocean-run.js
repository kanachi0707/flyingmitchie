import { compileHonors } from "./honor-rules.js";

export const GOAL_DISTANCE = 10000; // metres
export const ZONE_NAMES = ["Sunrise Coast","Tropical Blue","Emerald Islands","Sunset Bay","Starry Ocean"];
const FIRST_RING = 46;
const SPACING = 22;
export const RING_COUNT = Math.floor((GOAL_DISTANCE - FIRST_RING) / SPACING) + 1;

export function rankForRun(run) {
  const rate = run.rings / RING_COUNT;
  return rate >= .9 ? "S" : rate >= .7 ? "A" : rate >= .4 ? "B" : "C";
}

export function isMilestone(combo) {
  return combo === 10 || combo === 30 || combo === 50 || (combo > 0 && combo % 100 === 0);
}
export const COMBO_TIME = 3;
export const BOOST_TIME = 4;
export const STAR_TIME = 6;
export const RANGE = 13;
export const MID = 7.6;
export const RISE = 6.3;
export const RADIUS = 2.25;
export const AURA_RADIUS = RADIUS;
const START_SPEED = 32;
const STAR_COUNT = 15;
const FISH_COUNT = Math.floor((RING_COUNT - 3) / 8) + 1;
const STAR_SECTION = Math.floor(GOAL_DISTANCE / SPACING / STAR_COUNT);
const isRainbowRow = i => i % 8 >= 4;
const ringPoints = (combo, rainbow) => (100 + 25 * (combo - 1)) * (rainbow ? 3 : 1);
let rainbowCount = 0;
let maxScore = 0;
for (let i = 0; i < RING_COUNT; i++) {
  if (isRainbowRow(i)) rainbowCount++;
  maxScore += ringPoints(i + 1, isRainbowRow(i));
}

export const LIMITS = {score:maxScore, rings:RING_COUNT, rainbows:rainbowCount, fish:FISH_COUNT,
  stars:STAR_COUNT, maxCombo:RING_COUNT, elapsed:GOAL_DISTANCE / START_SPEED};

export const DEFAULT_HONORS = [
  ["legend","crown","七つの海の覇者",["score","gte",4000000]],
  ["legend","chest","大海の収集王",["fish","eq",57],["stars","eq",15]],
  ["platinum","trident","伝説の海王",["score","gte",3000000]],
  ["platinum","wing","無欠の飛行士",["rings","eq",453]],
  ["platinum","rainbow","虹の支配者",["rainbows","gte",200]],
  ["gold","compass","虹の航海士",["rainbows","gte",100]],
  ["gold","bolt","音速の海鳥",["elapsed","lt",110]],
  ["silver","ace","蒼海のエース",["score","gte",2000000]],
  ["silver","ring","リングの達人",["rings","gte",400]],
  ["bronze","chain","連鎖の達人",["maxCombo","gte",380]],
  ["gold","stars","星を集めし者",["stars","eq",15]],
  ["bronze","comet","星追いの翼",["stars","gte",10]],
  ["silver","hook","海の釣り名人",["fish","gte",40]],
  ["bronze","fish","大漁みっちー",["fish","gte",30]],
  ["secret","ghost","すり抜け名人",["rings","eq",0],["rainbows","eq",0],["fish","eq",0],["stars","eq",0]]
].map(([tier,icon,name,...rules]) => ({tier,icon,name,mode:"all",rules}));

export const HONORS = compileHonors(DEFAULT_HONORS);
export function honorsForRun(run, honors = HONORS) {
  return run.distance >= GOAL_DISTANCE ? honors.filter(honor => honor.earned(run)) : [];
}

function randomStarRow(section) {
  // Keep stars spaced out across the course.
  const start = section * STAR_SECTION + 7;
  let row;
  do {
    row = start + Math.floor(Math.random() * (STAR_SECTION - 14));
  } while (row % 8 === 2); // Fish occupy these slots.
  return row;
}

// Place pickups by distance, not frame count, so a boost never skips a row.
function route(i, alternate = false) {
  const t = Math.max(0, i - 2);
  const x = 8.6 * Math.sin(t * 0.32) + 2.7 * Math.sin(t * 0.71);
  const y = MID + 3.8 * Math.sin(t * 0.43) - 0.85 * Math.sin(t * 0.94);
  if (!alternate) return { x, y };
  // Keep the fork on the same side for the full four-ring sequence.
  const middle = Math.floor(i / 8) * 8 + 5.5;
  const side = route(middle).x > 0 ? -1 : 1;
  return { x: side * 7.4 + x * .48, y: 2 * MID - y };
}

export function createOceanRun(touch = false) {
  const response = touch ? 15 : 10;
  const items = [];
  const stars = [];
  let nextItem = 0;
  const run = { items, reset, step };
  function place(item, i) {
    const pickup = item.kind === "fish" || item.kind === "star";
    const row = pickup ? i - 0.5 : i;
    const point = route(row, item.kind === "fork");
    Object.assign(item, point, {
      index: i, distance: FIRST_RING + row * SPACING, taken: false
    });
  }
  function reset() {
    Object.assign(run, {
      elapsed: 0, distance: 0, speed: START_SPEED, x: 0, y: MID,
      score: 0, combo: 0, maxCombo: 0, rings: 0, fish: 0, boost: 0, remaining: 0,
      stars: 0, aura: 0, rainbows: 0
    });
    nextItem = 0;
    for (const item of items) item.taken = false;
    stars.forEach((star,section) => place(star,randomStarRow(section)));
    // Stable sort preserves fork priority when the aura spans both routes.
    items.sort((a,b) => a.distance - b.distance);
  }
  function advanceTimers(dt) {
    run.remaining = Math.max(0, run.remaining - dt);
    run.boost = Math.max(0, run.boost - dt);
    run.aura = Math.max(0, run.aura - dt);
    if (run.remaining < 1e-8) run.combo = 0;
  }
  function step(dt, targetX, targetY, collect, steeringScale = 1) {
    if (dt <= 0 || run.distance >= GOAL_DISTANCE) return;
    const pace = START_SPEED + Math.min(34, run.combo * 1.8)
      + (run.boost > 0 ? 22 : 0) + (run.aura > 0 ? 12 : 0);
    run.speed += (pace - run.speed) * (1 - Math.exp(-dt * 5));
    const start = run.distance;
    // Count only the part of the last step before the finish line.
    run.distance = Math.min(GOAL_DISTANCE, start + run.speed * dt);
    const travel = run.distance - start;
    if (run.distance === GOAL_DISTANCE) dt = travel / run.speed;
    const follow = 1 - Math.exp(-dt * response * steeringScale);
    const dx = (targetX - run.x) * follow;
    const dy = (targetY - run.y) * follow;
    run.elapsed += dt;
    let advanced = 0;
    // Only visit newly crossed planes, even though the entire route is resident.
    while (nextItem < items.length && items[nextItem].distance <= run.distance) {
      const item = items[nextItem++];
      if (item.taken || item.distance <= start) continue;
      const t = (item.distance - start) / travel;
      const fish = item.kind === "fish";
      const star = item.kind === "star";
      const extra = run.aura > dt * t ? AURA_RADIUS : 0;
      const radius = fish ? 1.85 : star ? RADIUS : RADIUS + extra;
      if (Math.hypot(item.x - run.x - dx * t, item.y - run.y - dy * t) > radius) continue;
      advanced = dt * t;
      advanceTimers(advanced);
      item.taken = true;
      let points = 0;
      if (star) {
        run.aura = STAR_TIME;
        run.stars++;
      } else if (fish) {
        run.boost = BOOST_TIME;
        run.fish++;
      } else {
        run.rings++;
        run.combo++;
        run.maxCombo = Math.max(run.maxCombo, run.combo);
        run.remaining = COMBO_TIME;
        const rainbow = item.kind === "fork";
        points = ringPoints(run.combo, rainbow);
        if (rainbow) run.rainbows++;
        run.score += points;
      }
      collect(item, points);
      // A wide aura can overlap both routes, but a row still scores once.
      break;
    }
    advanceTimers(dt - advanced);
    run.x += dx;
    run.y += dy;
  }
  for (let i = 0; i < RING_COUNT; i++) {
    if (i % 8 === 2) items.push({kind:"fish", index:i});
    if (isRainbowRow(i)) items.push({kind:"fork", index:i});
    items.push({kind:"ring", index:i});
  }
  for (const item of items) place(item,item.index);
  for (let i = 0; i < STAR_COUNT; i++) stars.push({kind:"star"});
  items.push(...stars);
  reset();
  return run;
}
