import test from "node:test";
import assert from "node:assert/strict";
import { createPadEvents, readPad, neighbor } from "../gamepad.js";

function pad(x, y, ...buttons) {
  return readPad({ axes:[x,y], buttons:Array.from({length:17}, (_,i) => ({pressed:buttons.includes(i)})) });
}

test("stick drift is ignored; analog movement scales and inverts vertical input", () => {
  assert.deepEqual(pad(.1,.1), pad(0,0));
  assert.equal(pad(-1,0).x, -1);
  assert.ok(Math.abs(pad(0,-.59).y - .5) < .001);
  assert.equal(pad(0,-.59).direction, "up");
  assert.ok(Math.hypot(pad(1,1).x,pad(1,1).y) <= 1);
});

test("D-pad overrides the stick and matches keyboard directions", () => {
  assert.deepEqual(pad(-1,1,12,15), pad(0,0,12,15));
  assert.equal(pad(-1,1,12,15).x, 1);
  assert.equal(pad(-1,1,12,15).y, 1);
  assert.equal(pad(0,0,13).direction, "down");
  assert.equal(pad(0,0,14).direction, "left");
});

test("L2 and R2 use the deeper trigger without stacking or acting as menu buttons", () => {
  const buttons = [];
  buttons[6] = { value: .3 };
  buttons[7] = { value: .7 };
  assert.equal(readPad({ axes: [], buttons }).boost, .7);
  assert.equal(pad(0,0).boost, 0);
  for (const inputs of [[6], [7], [6,7]]) {
    const input = pad(0,0,...inputs);
    assert.equal(input.boost, 1);
    assert.equal(createPadEvents()(input,0), "");
  }
});

test("actions fire once until released and only navigation repeats", () => {
  const events = createPadEvents();
  for (const [index,action] of [[0,"accept"],[1,"back"],[4,"previous"],[5,"next"],[9,"start"]]) {
    assert.equal(events(pad(0,0,index),0),action);
    assert.equal(events(pad(0,0,index),900),"");
    events(pad(0,0),1000);
  }
  assert.equal(events(pad(0,1),1100),"down");
  assert.equal(events(pad(0,1),1250),"");
  assert.equal(events(pad(0,1),1500),"down");
  assert.equal(events(pad(0,-1),1510),"up");
});

test("stage navigation follows the on-screen grid", () => {
  const controls = [[0,0],[150,0],[0,90],[150,90]].map(([left,top]) => ({
    getBoundingClientRect: () => ({left,top,width:140,height:80})
  }));
  assert.equal(neighbor(controls[0], controls,"right"),controls[1]);
  assert.equal(neighbor(controls[1], controls,"down"),controls[3]);
  assert.equal(neighbor(controls[2], controls,"left"),controls[2]);
});
