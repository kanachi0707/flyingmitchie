const DEAD_ZONE = .18;

// Standard Gamepad mapping: bottom/right face buttons, shoulders and Start.
export function readPad(pad) {
  const down = index => !!pad.buttons[index]?.pressed;
  const trigger = index => pad.buttons[index]?.value ?? Number(down(index));
  const boost = Math.max(trigger(6), trigger(7));
  let x = Number(down(15)) - Number(down(14));
  let y = Number(down(12)) - Number(down(13));
  if (!x && !y) {
    const horizontal = pad.axes[0] || 0;
    const vertical = -(pad.axes[1] || 0);
    const length = Math.hypot(horizontal, vertical);
    if (length > DEAD_ZONE) {
      const gain = (Math.min(1, length) - DEAD_ZONE) / (1 - DEAD_ZONE) / length;
      x = horizontal * gain;
      y = vertical * gain;
    }
  }
  const direction = Math.max(Math.abs(x), Math.abs(y)) < .45 ? ""
    : Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : (y > 0 ? "up" : "down");
  return { x, y, boost, direction, accept: down(0), back: down(1), start: down(9),
    previous: down(4), next: down(5) };
}

export function createPadEvents() {
  let last = {};
  let repeatAt = 0;
  return (input, now) => {
    const action = ["start", "back", "accept", "previous", "next"]
      .find(key => input[key] && !last[key]);
    const changed = input.direction !== last.direction;
    last = input;
    if (action) return action;
    if (!input.direction || (!changed && now < repeatAt)) return "";
    repeatAt = now + (changed ? 380 : 145);
    return input.direction;
  };
}

// Prefer controls in the same row or column, even in a responsive grid.
export function neighbor(current, buttons, direction) {
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "up" || direction === "left" ? -1 : 1;
  const from = current.getBoundingClientRect();
  let best = current;
  let bestScore = Infinity;
  for (const button of buttons) {
    if (button === current) continue;
    const rect = button.getBoundingClientRect();
    const dx = rect.left - from.left + (rect.width - from.width)/2;
    const dy = rect.top - from.top + (rect.height - from.height)/2;
    const forward = sign * (horizontal ? dx : dy);
    const edge = horizontal ? from.width + rect.width : from.height + rect.height;
    if (forward < Math.max(4, edge/2 - 4)) continue;
    const offAxis = Math.abs(horizontal ? dy : dx);
    const span = horizontal ? rect.height + from.height : rect.width + from.width;
    const score = forward + offAxis * .45 + 3 * Math.max(0, offAxis - span/2);
    if (score < bestScore) {
      best = button;
      bestScore = score;
    }
  }
  return best;
}

export function setupGamepad({ screen, pause, back }) {
  const notice = document.querySelector("#padNotice");
  const initial = {
    intro: "#oceanButton", select: ".stage-option.is-preview", music: ".music-track-button.is-selected",
    result: "#retryButton", help: "#howToPlayCloseButton", share: "#closeShare",
    pause: "#resumeButton", confirm: "#cancelPauseAction", install: "#installClose"
  };
  const titleOrder = ["soundButton", "oceanButton", "gameModeButton", "musicModeButton", "howToPlayButton", "installButton"];
  let pad, timer, lastScreen, active = false, waitForRelease = false;
  let events = createPadEvents();
  const movement = { x: 0, y: 0, boost: 0 };
  let supported = typeof navigator.getGamepads === "function";

  function notify(message) {
    clearTimeout(timer);
    const parent = document.querySelector("dialog[open]") || document.querySelector("#viewportFrame");
    parent.append(notice);
    notice.textContent = message;
    notice.hidden = false;
    timer = setTimeout(() => { notice.hidden = true; }, 2600);
  }

  function release() {
    if (!active) return;
    active = false;
    movement.x = movement.y = movement.boost = 0;
  }
  window.addEventListener("pointerdown", () => {
    release();
    delete document.body.dataset.menuInput;
  }, true);
  window.addEventListener("pointermove", event => {
    if (screen() === "running" && (event.movementX || event.movementY)) release();
  }, true);
  window.addEventListener("keydown", release, true);
  window.addEventListener("blur", () => {
    if (active && screen() === "running") pause();
    waitForRelease = true;
  });

  function navigate(view, action, entering) {
    if (action === "back" || (action === "start" && view === "pause")) {
      back(view);
      return;
    }
    if (view === "result" && (action === "previous" || action === "next")) {
      const arrow = document.querySelector(action === "next" ? ".honor-next" : ".honor-prev");
      if (arrow.getClientRects().length && !arrow.disabled) {
        arrow.click();
        document.querySelector(".honor-badge")?.focus();
      }
      return;
    }
    const scope = document.querySelector("dialog[open]") ||
      document.querySelector(view === "help" ? ".title-howto-panel" : ".ui-shell");
    const buttons = [...scope.querySelectorAll("button:enabled, a[href]")]
      .filter(button => button.getClientRects().length && !button.classList.contains("title-howto-backdrop"));
    let current = document.activeElement;
    if (!buttons.includes(current) || (entering && view !== "pause")) {
      current = buttons.find(button => button.matches(initial[view])) || buttons[0];
    }
    if (!current) return;
    if (view === "intro") {
      if (action === "up" || action === "down") {
        const index = titleOrder.indexOf(current.id) + (action === "down" ? 1 : -1);
        current = buttons.find(button => button.id === titleOrder[index]) || current;
      }
    } else if (action === "down" && current.dataset.mode === "city") {
      // The soundtrack controls overlap the bottom of the City stage button.
      current = scope.querySelector(".track-option.is-selected") || current;
    } else if (action === "up" && current.hasAttribute("data-city-track")) {
      current = scope.querySelector('[data-mode="city"]');
    } else if (["left","right","up","down"].includes(action)) {
      current = neighbor(current, buttons, action);
    }
    current.focus({preventScroll:true});
    current.scrollIntoView({block:"nearest",inline:"nearest"});
    if (action === "accept") current.click();
  }

  function handleMenuKey(event) {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const view = screen();
    if (!view || view === "running") return;
    if (["Tab", "Enter", " ", "Escape"].includes(event.key)) {
      document.body.dataset.menuInput = "keyboard";
      return;
    }
    if (!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)) return;
    if (event.target.closest?.("input, textarea, select")) return;
    event.preventDefault();
    document.body.dataset.menuInput = "keyboard";
    navigate(view, event.key.slice(5).toLowerCase(), false);
  }

  function poll(now) {
    const view = screen();
    const entering = view !== lastScreen;
    lastScreen = view;
    if (entering && view && view !== "running" && !active && document.body.dataset.menuInput) {
      navigate(view, "", true);
    }
    if (!supported) return;
    let pads;
    try {
      pads = navigator.getGamepads();
    } catch {
      // Embedded browsers can deny Gamepad access via Permissions Policy.
      supported = false;
      release();
      return;
    }
    if (pad && (!pads[pad.index]?.connected || pads[pad.index].id !== pad.id)) {
      if (active && screen() === "running") pause();
      notify("コントローラーの接続が切れました");
      release();
      pad = null;
      events = createPadEvents();
    }
    if (!pad) {
      pad = pads.find(item => item?.connected && item.mapping === "standard");
      if (!pad) return;
      notify("GAMEPAD CONNECTED");
    }
    pad = pads[pad.index];
    const input = readPad(pad);
    const action = events(input, now);
    movement.x = movement.y = movement.boost = 0;
    if (!view || document.hidden || !document.hasFocus()) {
      waitForRelease = true;
      return;
    }
    if (waitForRelease) {
      if (!input.direction && !input.accept && !input.back && !input.start) waitForRelease = false;
      return;
    }
    const firstInput = !active && (action || input.x || input.y || (view === "running" && input.boost));
    if (firstInput) {
      active = true;
      document.body.dataset.menuInput = "gamepad";
    }
    if (!active) return;
    if (view === "running") {
      if (action === "start") pause();
      else {
        movement.x = input.x;
        movement.y = input.y;
        movement.boost = input.boost;
      }
    } else if (action || entering || firstInput) {
      navigate(view, action, entering);
    }
  }

  function vibrate(type) {
    if (!active || !pad?.vibrationActuator?.playEffect) return;
    const hit = type === "hit";
    if (!hit && type !== "clear" && type !== "bonus") return;
    try {
      pad.vibrationActuator.playEffect("dual-rumble", {
        duration: hit ? 160 : 45, strongMagnitude: hit ? .55 : 0,
        weakMagnitude: type === "bonus" ? .55 : .25
      }).catch(() => {});
    } catch { /* Optional hardware capability. */ }
  }
  return { poll, movement, vibrate, handleMenuKey };
}
