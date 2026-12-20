import assert from "node:assert/strict";
import test from "node:test";
import { createOceanSfx } from "../ocean-sfx.js";

test("Ocean decodes pickups once and replaces only the matching effect", async () => {
  const sfx = createOceanSfx();
  const tracks = { clear:{src:"data:audio/mpeg,ring"}, bonus:{src:"data:audio/mpeg,bonus"} };
  const sources = [];
  let decodes = 0;
  const ctx = {
    state:"running",
    async decodeAudioData() { return {id:++decodes}; },
    createBufferSource() {
      const node = {
        playbackRate:{}, connect(){}, disconnect(){},
        start(){ this.playing = true; },
        stop(){ this.playing = false; }
      };
      sources.push(node);
      return node;
    }
  };
  assert.equal(sfx.play(ctx,"clear",1),false);
  for (let i=0; i<2; i++) await sfx.prepare(ctx,tracks,new AbortController().signal);
  assert.equal(decodes,2);
  assert.ok(sfx.play(ctx,"clear",1));
  assert.ok(sfx.play(ctx,"bonus",1));
  assert.ok(sfx.play(ctx,"clear",1.2));
  sources[0].onended();
  assert.equal(sources[2].playbackRate.value,1.2);
  assert.equal(sources[0].buffer,sources[2].buffer);
  assert.deepEqual(sources.map(node=>node.playing),[false,true,true]);
  sfx.stop();
  assert.ok(sources.every(node=>!node.playing));
});
