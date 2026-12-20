// Seconds to skip at the end of each MP3, including its recorded fade-out.
const TAIL = { sky: 1.1, sea: 1.6, space: 3.5, city: 1.2, ocean: 1 };
const FADE = 2;

export function prepareClassicLoop(buffer, key) {
  const fade = Math.round(FADE * buffer.sampleRate);
  const end = buffer.length - Math.round(TAIL[key] * buffer.sampleRate);
  if (!Number.isFinite(end) || end <= 2 * fade) throw new Error("Invalid loop length");

  // Blend in place once. The first play starts at zero. On subsequent passes
  // the intro has already played under the tail, so resume just past it.
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const samples = buffer.getChannelData(ch);
    for (let i = 0; i < fade; i++) {
      const angle = i / (fade - 1) * Math.PI / 2;
      const dest = end - fade + i;
      samples[dest] = samples[dest] * Math.cos(angle) + samples[i] * Math.sin(angle);
    }
  }
  return { loopStart: fade / buffer.sampleRate, loopEnd: end / buffer.sampleRate };
}

export function createClassicBgm() {
  let active;

  function stop() {
    active?.request.abort();
    active?.source?.stop();
    active?.source?.disconnect();
    active?.gain?.disconnect();
    active = null;
  }

  // Keep the playhead when switching a music preview into or out of repeat-one.
  function position() {
    if (!active?.source) return null;
    const {source, startedAt} = active;
    const elapsed = source.context.currentTime - startedAt;
    if (elapsed < source.loopEnd) return elapsed;
    return source.loopStart + (elapsed - source.loopEnd) % (source.loopEnd - source.loopStart);
  }

  async function play(ctx, track, volume, fallback, preview = null) {
    stop();
    const session = { request: new AbortController() };
    active = session;
    try {
      if (ctx?.state !== "running") throw new Error("Audio context unavailable");
      const response = await fetch(track.src, { signal: session.request.signal });
      if (!response.ok) throw new Error("BGM unavailable");
      const bytes = await response.arrayBuffer();
      if (active !== session) return;
      const buffer = await ctx.decodeAudioData(bytes);
      if (active !== session) return;
      const bounds = prepareClassicLoop(buffer, track.key);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = bounds.loopStart;
      source.loopEnd = bounds.loopEnd;
      source.connect(gain).connect(ctx.destination);
      const offset = preview?.currentTime ?? 0;
      const start = offset < bounds.loopEnd ? offset : 0;
      source.start(0, start);
      session.startedAt = ctx.currentTime - start;
      preview?.pause();
      session.source = source;
      session.gain = gain;
    } catch {
      if (active !== session) return;
      stop();
      fallback();
    }
  }

  return { play, stop, position };
}
