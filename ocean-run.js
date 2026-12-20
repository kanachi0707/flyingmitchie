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
const STAR_SECTION = Math.floor(GOAL_DISTANCE / SPACING / STAR_COUNT);

function randomStarRow(section) {
  // Leave enough room between sections to recycle the star beyond the visible range.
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

export function createOceanRun() {
  const items = [];
  for (let i = 0; i < 16; i++) {
    // Prefer the higher-value ring when both paths are in aura range.
    if (i % 8 >= 4) items.push({ offset: i, kind: "fork" });
    items.push({ offset: i, kind: "ring" });
    if (i % 8 === 2) items.push({ offset: i, kind: "fish" });
  }
  const starItem = { kind: "star" };
  items.push(starItem);
  let starRows;
  let starIndex;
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
    starRows = Array.from({length: STAR_COUNT}, (_, section) => randomStarRow(section));
    starIndex = 0;
    items.forEach(item => place(item, item === starItem ? starRows[0] : item.offset));
  }
  function advanceTimers(dt) {
    run.remaining = Math.max(0, run.remaining - dt);
    run.boost = Math.max(0, run.boost - dt);
    run.aura = Math.max(0, run.aura - dt);
    if (run.remaining < 1e-8) run.combo = 0;
  }
  function step(dt, targetX, targetY, collect) {
    if (dt <= 0 || run.distance >= GOAL_DISTANCE) return;
    const pace = START_SPEED + Math.min(34, run.combo * 1.8)
      + (run.boost > 0 ? 22 : 0) + (run.aura > 0 ? 12 : 0);
    run.speed += (pace - run.speed) * (1 - Math.exp(-dt * 5));
    const start = run.distance;
    // Count only the part of the last step before the finish line.
    run.distance = Math.min(GOAL_DISTANCE, start + run.speed * dt);
    const travel = run.distance - start;
    if (run.distance === GOAL_DISTANCE) dt = travel / run.speed;
    const dx = (targetX - run.x) * (1 - Math.exp(-dt * 10));
    const dy = (targetY - run.y) * (1 - Math.exp(-dt * 10));
    run.elapsed += dt;
    let advanced = 0;
    // At 60 Hz or a 0.1 s catch-up step, at most one pickup plane is crossed.
    for (const item of items) {
      if (item.distance < start - 25) {
        if (item === starItem) {
          if (starIndex + 1 >= starRows.length) continue;
          place(item, starRows[++starIndex]);
        } else {
          place(item, item.index + 16);
        }
      }
      if (item.taken || item.distance <= start || item.distance > run.distance) continue;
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
        points = 100 + 25 * (run.combo - 1);
        if (item.kind === "fork") {
          points *= 3;
          run.rainbows++;
        }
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
  reset();
  return run;
}
