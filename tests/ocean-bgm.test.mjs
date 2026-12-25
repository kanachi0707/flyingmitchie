import assert from "node:assert/strict";
import test from "node:test";
import { createClassicBgm, prepareBgm } from "../classic-bgm.js";

test("Ocean clear uses the same Web Audio player, with the full track and no HTML fallback", async () => {
  const track = {key:"clear",src:"data:audio/mpeg;base64,AA=="};
  const buffer = {duration:97.25};
  const source = {
    connect:node=>node, start(){ this.playing=true; }, stop(){ this.playing=false; }, disconnect(){}
  };
  const ctx = {
    state:"running", currentTime:0, decodeAudioData:async()=>buffer,
    createBufferSource:()=>source,
    createGain:()=>({gain:{},connect(){},disconnect(){}})
  };
  const bgm = createClassicBgm();
  await bgm.play(ctx,track,.5,assert.fail);
  assert.equal(source.buffer,buffer);
  assert.equal(source.loopStart,0);
  assert.equal(source.loopEnd,buffer.duration);
  assert.equal(source.playing,true);
  bgm.stop();
  assert.equal(source.playing,false);
});

test("starting a prepared run uses the already decoded loop, without another request", async () => {
  const track = {key:"ocean",src:"data:audio/mpeg;base64,AA=="};
  let decodes = 0;
  const source = {
    connect:node=>node, start(){ this.playing=true; }, stop(){ this.playing=false; }, disconnect(){}
  };
  const ctx = {
    state:"running", currentTime:0,
    async decodeAudioData() {
      decodes++;
      return {length:100, sampleRate:10, numberOfChannels:1, getChannelData:()=>new Float32Array(100)};
    },
    createBufferSource:()=>source,
    createGain:()=>({gain:{},connect(){},disconnect(){}})
  };
  const data = await prepareBgm(ctx,track,new AbortController().signal);
  const bgm = createClassicBgm();
  await bgm.play(ctx,track,.4,assert.fail,null,data);
  assert.equal(decodes,1);
  assert.equal(source.buffer,data.buffer);
  assert.equal(source.loopStart,2);
  assert.equal(source.loopEnd,9);
  assert.equal(source.playing,true);
  bgm.stop();
  assert.equal(source.playing,false);
  let fallback = false;
  await bgm.play(ctx,track,.4,()=>{ fallback=true; },null,null);
  assert.equal(fallback,true);
  assert.equal(decodes,1);
});
