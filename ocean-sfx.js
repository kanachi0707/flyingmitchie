// Decode the two short pickup sounds once. Restarting a media element for
// every ring can otherwise seek and refill its audio pipeline during flight.
export function createOceanSfx() {
  const buffers = new Map();
  const active = new Map();

  async function prepare(ctx, tracks, signal) {
    await Promise.all(["clear","bonus"].map(async type => {
      if (buffers.has(type)) return;
      try {
        const response = await fetch(tracks[type].src,{signal});
        if (!response.ok) return;
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        if (!signal.aborted) buffers.set(type,buffer);
      } catch {
        // The original HTML audio element is still available as a fallback.
      }
    }));
  }

  function stop() {
    for (const source of active.values()) source.stop();
    active.clear();
  }

  function play(ctx,type,rate) {
    if (ctx?.state !== "running" || !buffers.has(type)) return false;
    try {
      const source = ctx.createBufferSource();
      source.buffer = buffers.get(type);
      source.playbackRate.value = rate;
      source.connect(ctx.destination);
      source.onended = () => {
        source.disconnect();
        if (active.get(type) === source) active.delete(type);
      };
      active.get(type)?.stop();
      source.start();
      active.set(type,source);
      return true;
    } catch {
      return false;
    }
  }

  return {prepare,play,stop};
}
