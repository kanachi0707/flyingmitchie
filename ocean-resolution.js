// Only the WebGL buffer scales. HUD text and input stay in CSS pixels.
export function createOceanResolution(compact) {
  let standard, ocean;
  let scale = 1;
  let seconds = 0;
  let frames = 0;

  function resize(width, height, dpr) {
    standard = Math.min(dpr, 2);
    // Leave GPU headroom for the first pickups, before adaptive sizing kicks in.
    ocean = Math.min(dpr, 1, Math.sqrt(300000 / (width * height)));
    seconds = frames = 0;
  }

  function ratio(oceanView, frame = 0) {
    if (!compact || !oceanView) {
      seconds = frames = 0;
      return standard;
    }
    // Ignore isolated stalls and background-tab gaps. Only step down after a
    // sustained dip below 35 fps; never oscillate or resize every frame.
    if (scale > .7 && frame > 0 && frame < .5) {
      seconds += frame;
      frames++;
      if (seconds >= 2) {
        if (frames / seconds < 35) scale = scale === 1 ? .85 : .7;
        seconds = frames = 0;
      }
    }
    return ocean * scale;
  }

  return { resize, ratio };
}
