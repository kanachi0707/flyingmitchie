import test from "node:test";
import assert from "node:assert/strict";
import { loadBests, STORAGE_KEY } from "../best-scores.js";

const legacyKey = "flying-micchi-bests-v1";

function mockStorage(t, legacy, current) {
  const data = new Map([[legacyKey, legacy], [STORAGE_KEY, current]]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  return data;
}

test("imports all four Classic records without modifying v1", t => {
  const old = JSON.stringify({sky:80, sea:73, space:44, city:193});
  const data = mockStorage(t,old,null);
  const expected = {...JSON.parse(old), ocean:0, oceanTime:0, oceanCombo:0};
  assert.deepEqual(loadBests(),expected);
  assert.equal(data.get(legacyKey),old);
  assert.deepEqual(JSON.parse(data.get(STORAGE_KEY)),expected);
  assert.deepEqual(loadBests(),expected);
});

test("keeps better Classic scores and Ocean records", t => {
  const current = {sky:93, sea:22, space:187, city:40, ocean:102000, oceanTime:123.45, oceanCombo:42};
  mockStorage(t,'{"sky":20,"sea":35,"city":99}', JSON.stringify(current));
  assert.deepEqual(loadBests(),{...current, sea:35, city:99});
});

test("damaged records do not block the other version", t => {
  const data = mockStorage(t,"{", '{"ocean":3600}');
  assert.equal(loadBests().ocean,3600);
  data.set(legacyKey,'{"space":120}');
  data.set(STORAGE_KEY,"{");
  assert.equal(loadBests().space,120);
});
