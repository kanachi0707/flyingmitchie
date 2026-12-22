const metals = {
  legend:["#ffec99","#ff8ac9","#70edff","#251843"],
  platinum:["#efffff","#68eaff","#538cce","#0a385e"],
  gold:["#fff8c4","#ffdc72","#c77d20","#522907"],
  silver:["#f7feff","#c1dafa","#7293be","#133359"],
  bronze:["#ffe4bc","#ffb18b","#bb6548","#582411"],
  secret:["#ffeaff","#e2a4ff","#9151d8","#270b44"]
};

const symbols = {
  crown:'<path d="M10 17l8 5 6-11 6 11 8-5-4 14H14zm5 16h18v3H15z"/>',
  chest:'<path d="M11 22v-3q0-6 6-6h14q6 0 6 6v3H27v-2h-6v2zm0 3h10v4h6v-4h10v10H11z"/>',
  trident:'<path d="M22 36v-9Q11 27 12 15l-2 1 4-7 4 7-2-1q0 8 6 8v-9h-2l4-7 4 7h-2v9q6 0 6-8l-2 1 4-7 4 7-2-1q1 12-10 12v9z"/>',
  wing:'<path d="M9 31l8-15 22-5-5 7-13 3 11-1-4 5-10 1 8 1-4 4z"/>',
  rainbow:'<path fill="none" stroke="currentColor" stroke-width="3" d="M10 30a14 14 0 0 1 28 0m-23 0a9 9 0 0 1 18 0m-13 0a4 4 0 0 1 8 0"/>',
  compass:'<circle cx="24" cy="23" r="12" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M34 13l-6 14-14 6 6-14Z"/>',
  bolt:'<path d="M24 10h10l-9 11h9L15 38l6-13h-8Z"/>',
  ace:'<path d="M24 9l4.4 9.3 10.2 1.5-7.4 7.2 1.8 10-9-4.8-9 4.8 1.8-10-7.4-7.2 10.2-1.5Z"/>',
  ring:'<ellipse fill="none" stroke="currentColor" stroke-width="3.6" cx="24" cy="24" rx="12" ry="8.5" transform="rotate(-45 24 24)"/><path d="M32 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
  chain:'<g fill="none" stroke="currentColor" stroke-width="3.5" transform="rotate(-45 24 24)"><rect x="8" y="18" width="19" height="12" rx="6"/><rect x="21" y="18" width="19" height="12" rx="6"/></g>',
  stars:'<path d="M19 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3zm12-4 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm0 17 2 4 4 2-4 1-2 5-1-5-4-1 4-2z"/>',
  comet:'<path d="M29 9l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1zM19 19 9 30l12-7zm1 8-7 9 9-6zm6 1-6 10 10-11z"/>',
  hook:'<g fill="none" stroke="currentColor" stroke-width="3.4"><circle cx="30" cy="13" r="3.5"/><path d="M30 16v10a8 8 0 0 1-16 0v-6l5 5"/></g>',
  fish:'<path fill-rule="evenodd" d="M10 16l7 5q10-11 22 2-12 14-22 3l-7 5zm20 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0"/>',
  ghost:'<path fill-rule="evenodd" d="M13 34V21a11 11 0 0 1 22 0v13l-6-4-5 5-5-5zm5-13a2 3 0 1 0 4 0 2 3 0 1 0-4 0zm8 0a2 3 0 1 0 4 0 2 3 0 1 0-4 0"/>'
};

// A self-contained SVG also survives the result image's cloned document.
export function crest({tier,icon}) {
  const [light,mid,dark,ink] = metals[tier];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="100" viewBox="0 0 48 50">
    <defs><linearGradient id="m" x2=".5" y2="1"><stop stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <path fill="url(#m)" stroke="${light}" d="M24 1L45 10V28L39 38L24 48L9 38L3 28V10Z"/>
    <path fill="none" stroke="${ink}" opacity=".55" d="M24 5L41 13V27L36 35L24 43L12 35L7 27V13Z"/>
    <g color="${ink}" fill="${ink}">${symbols[icon]}</g></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export function createHonorBadge(honor) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "honor-badge " + honor.tier;
  button.dataset.honor = honor.name;
  button.setAttribute("aria-label", honor.tier + " " + honor.name + "、獲得条件を表示");
  button.innerHTML = '<img alt=""><span><small></small><b></b></span>';
  button.querySelector("img").src = crest(honor);
  button.querySelector("small").textContent = honor.tier.toUpperCase();
  button.querySelector("b").textContent = honor.name;
  return button;
}

export function setupHonors(root) {
  const row = root.querySelector(".honor-row");
  const prev = root.querySelector(".honor-prev");
  const next = root.querySelector(".honor-next");
  const note = root.querySelector(".honor-note");
  let awards = [], start = 0, touch;

  function showCondition(badge, honor, hover = false) {
    for (const item of row.children) item.setAttribute("aria-expanded", String(item === badge));
    note.classList.toggle("is-hover", hover);
    note.hidden = !badge;
    note.textContent = badge ? honor.name + "：" + honor.condition : "";
  }

  function draw() {
    const pair = awards.slice(start,start+2);
    row.replaceChildren(...pair.map(honor => {
      const badge = createHonorBadge(honor);
      badge.onpointerenter = event => {
        if (event.pointerType === "mouse") showCondition(badge, honor, true);
      };
      badge.onpointerleave = event => {
        if (event.pointerType === "mouse" && note.classList.contains("is-hover")) showCondition();
      };
      badge.onclick = event => {
        // Touch and keyboard activation toggle the note independently of mouse hover.
        if (event.detail && note.classList.contains("is-hover")) return;
        if (badge.getAttribute("aria-expanded") === "true") showCondition();
        else showCondition(badge, honor);
      };
      return badge;
    }));
    showCondition();
    prev.hidden = next.hidden = awards.length <= 2;
    prev.disabled = start === 0;
    next.disabled = start+2 >= awards.length;
    root.querySelector(".honor-count").textContent = awards.length > 2
      ? (start+1) + "–" + (start+2) + " / " + awards.length : "";
  }

  function shift(by) {
    if (start+by < 0 || start+by+2 > awards.length) return;
    start += by;
    draw();
  }
  prev.onclick = () => shift(-1);
  next.onclick = () => shift(1);
  root.addEventListener("keydown",event => {
    if (event.key === "Escape") showCondition();
    if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    shift(event.key === "ArrowLeft" ? -1 : 1);
    row.firstElementChild?.focus({preventScroll:true});
  });
  row.addEventListener("touchstart",e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  row.addEventListener("touchcancel",() => { touch = null; });
  row.addEventListener("touchend",e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      shift(dx < 0 ? 1 : -1);
    }
  },{passive:false});

  return items => {
    awards = items;
    start = 0;
    root.hidden = !items.length;
    draw();
  };
}
