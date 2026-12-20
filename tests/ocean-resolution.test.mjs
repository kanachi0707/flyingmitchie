import assert from "node:assert/strict";
import test from "node:test";
import { createOceanResolution } from "../ocean-resolution.js";

test("only touch Ocean views use the smaller buffer, including after resize", () => {
  const desktop = createOceanResolution(false);
  const mobile = createOceanResolution(true);
  for (const display of [desktop, mobile]) display.resize(390, 844, 3);
  assert.equal(desktop.ratio(true), 2);
  assert.equal(mobile.ratio(false), 2);
  assert.ok(mobile.ratio(true) ** 2 * 390 * 844 <= 500001);
  mobile.resize(360, 800, 3);
  assert.equal(mobile.ratio(true), 1.25);
  mobile.resize(360, 800, 1);
  assert.equal(mobile.ratio(true), 1);
});

test("sustained load steps down twice without affecting Classic or reacting to a tab gap", () => {
  const display = createOceanResolution(true);
  display.resize(360, 800, 3);
  for (let i = 0; i < 120; i++) display.ratio(true, 1/60);
  assert.equal(display.ratio(true, 5), 1.25);
  display.ratio(false);
  for (let i = 0; i < 40; i++) display.ratio(true, .05);
  assert.equal(display.ratio(true), 1);
  for (let i = 0; i < 160; i++) display.ratio(true, .05);
  assert.equal(display.ratio(true), .8);
  assert.equal(display.ratio(false), 2);
});
