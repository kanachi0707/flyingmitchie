// Only the WebGL buffer scales. HUD text and input stay in CSS pixels.
export function createOceanResolution(compact) {
  let standard, ocean;
  let scale = 1;
  let seconds = 0;
  let frames = 0;

  function resize(width, height, dpr) {
    standard = Math.min(dpr, 2);
    ocean = Math.min(dpr, 1.25, Math.sqrt(500000 / (width * height)));
    seconds = frames = 0;
  }

  function ratio(oceanView, frame = 0) {
    if (!compact || !oceanView) {
      seconds = frames = 0;
      return standard;
    }
    // Ignore isolated stalls and background-tab gaps. Only step down after a
    // sustained dip below 35 fps; never oscillate or resize every frame.
    if (scale > .64 && frame > 0 && frame < .5) {
      seconds += frame;
      frames++;
      if (seconds >= 2) {
        if (frames / seconds < 35) scale = scale === 1 ? .8 : .64;
        seconds = frames = 0;
      }
    }
    return ocean * scale;
  }

  return { resize, ratio };
}
