export const STORAGE_KEY = "flying-micchi-bests-v2";
const LEGACY_KEY = "flying-micchi-bests-v1";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function score(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function loadBests() {
  const legacy = read(LEGACY_KEY);
  const current = read(STORAGE_KEY);
  const bests = {
    ocean: score(current.ocean),
    oceanCombo: score(current.oceanCombo),
    oceanTime: score(current.oceanTime)
  };
  let imported = false;
  for (const mode of ["sky", "sea", "space", "city"]) {
    const existing = score(current[mode]);
    bests[mode] = Math.max(existing, score(legacy[mode]));
    if (bests[mode] > existing) imported = true;
  }
  // Keep v1 untouched so its records still work after a rollback.
  if (imported) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bests));
    } catch {
      // Storage may be read-only; the imported records still work this session.
    }
  }
  return bests;
}
