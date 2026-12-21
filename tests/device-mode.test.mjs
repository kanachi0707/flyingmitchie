import assert from "node:assert/strict";
import test from "node:test";
import { usesMobileLayout } from "../device-mode.js";

test("Windows PCs stay in desktop mode even with touch as the primary input", () => {
  for (const nav of [
    {userAgentData:{platform:"Windows"}},
    {platform:"Win32"},
    {userAgent:"Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
  ]) {
    for (const coarse of [true,false]) {
      assert.equal(usesMobileLayout({...nav,maxTouchPoints:10},coarse),false);
    }
  }
});

test("phones and tablets keep mobile mode with a connected mouse", () => {
  for (const nav of [
    {userAgent:"Mozilla/5.0 (Linux; Android 14)"},
    {userAgentData:{platform:"Android",mobile:false}},
    {userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"},
    {platform:"MacIntel",maxTouchPoints:5}
  ]) {
    assert.equal(usesMobileLayout(nav,false),true);
  }
});

test("unknown platforms use the primary pointer, not touch support alone", () => {
  assert.equal(usesMobileLayout({maxTouchPoints:10},false),false);
  assert.equal(usesMobileLayout({maxTouchPoints:10},true),true);
  assert.equal(usesMobileLayout({platform:"MacIntel",maxTouchPoints:0},false),false);
});
