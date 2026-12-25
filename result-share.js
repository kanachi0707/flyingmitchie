export function buildPost(title, score, time, rank, url, honors = []) {
  const result = [title, rank, score + "点", time].filter(Boolean).join(" / ");
  const honor = [honors].flat().join("」「");
  const headline = honor ? `フライングみっちーで「${honor}」の称号を獲得！` : "フライングみっちーで遊びました！";
  return `${headline}\n${result}\n#フライングみっちー @kanachi0707\n${url}`;
}

async function captureResult(drawBackground) {
  await import("./vendor/html2canvas.min.js");
  const card = document.querySelector(".result-card");
  const snapshot = await window.html2canvas(card, {
    backgroundColor: null, logging: false,
    scale: Math.min(3, 1080 / card.offsetWidth),
    ignoreElements: el => el.matches("#sceneRoot, #shareDialog, .result-actions, .grain"),
    onclone: doc => {
      // Include the entire card, even if the player scrolled down to share.
      doc.querySelector("#resultScreen").style.overflow = "visible";
    }
  });
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = snapshot.height + 290;
  const ctx = canvas.getContext("2d");
  const sky = ctx.createLinearGradient(0,0,0,canvas.height);
  // Classic's sky and city use CSS behind a transparent WebGL canvas.
  const city = document.body.dataset.stage === "city";
  sky.addColorStop(0,city ? "#ffd9ad" : "#abebff");
  sky.addColorStop(city ? .53 : .46,city ? "#ff9970" : "#64b6fe");
  sky.addColorStop(1,city ? "#87415a" : "#2366c5");
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  drawBackground(frame => {
    const scale = Math.max(canvas.width/frame.width,canvas.height/frame.height);
    const w = frame.width*scale, h = frame.height*scale;
    ctx.drawImage(frame,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
  });
  const left = (canvas.width-snapshot.width)/2;
  ctx.fillStyle = "#08112980";
  ctx.fillRect(left,190,snapshot.width,snapshot.height);
  ctx.drawImage(snapshot,left,190);
  const logo = document.querySelector(".title-logo");
  if (logo.naturalWidth) ctx.drawImage(logo,375,16,450,160);
  ctx.fillStyle = "#06152bdd";
  ctx.fillRect(0,canvas.height-72,canvas.width,72);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = 'bold 27px "Zen Kaku Gothic New", sans-serif';
  ctx.fillText(document.querySelector(".play-credit").textContent + "   /   Created with AI   /   @kanachi0707",600,canvas.height-26);
  return new Promise((resolve,reject) => canvas.toBlob(blob => {
    if (blob) resolve(new File([blob],"flying-mitchie-result.png",{type:"image/png"}));
    else reject(new Error("Could not encode the result"));
  },"image/png"));
}

export function setupResultShare(drawBackground) {
  const dialog = document.querySelector("#shareDialog");
  const preview = document.querySelector("#sharePreview");
  const note = document.querySelector("#shareNote");
  const post = document.querySelector("#shareText");
  const send = document.querySelector("#sendShare");
  const copyImage = document.querySelector("#copyShareImage");
  const save = document.querySelector("#saveShare");
  const open = document.querySelector("#openShare");
  const paste = /Mac/i.test(navigator.platform) ? "⌘+V" : "Ctrl+V";
  const attachHint = "画像を保存してから「Xを開く」で投稿文を開き、画像を添付してください。";
  let file, generation = 0;

  function reset() {
    generation++;
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
    save.removeAttribute("href");
    file = null;
    send.disabled = copyImage.disabled = false;
    copyImage.hidden = send.hidden = save.hidden = preview.hidden = open.hidden = true;
  }
  document.querySelector("#closeShare").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",() => { if (!dialog.open) reset(); });
  document.querySelector("#shareResult").addEventListener("click",async () => {
    reset();
    const id = generation;
    const value = selector => document.querySelector(selector).textContent;
    post.value = buildPost(value("#resultTitle"), value("#resultScore"), value("#resultTime"),
      document.body.dataset.rush === "true" ? value("#rushRank") : "",
      document.querySelector('link[rel="canonical"]').href,
      document.body.dataset.rush === "true"
        ? Array.from(document.querySelectorAll("#rushHonors [data-honor]"), el => el.dataset.honor)
        : []);
    open.href = "https://x.com/intent/tweet?text=" + encodeURIComponent(post.value);
    note.textContent = "スコア画像を作成中…";
    dialog.showModal();
    post.style.height = "auto";
    post.style.height = post.scrollHeight + "px";
    try {
      const image = await captureResult(drawBackground);
      if (generation !== id || !dialog.open) return;
      file = image;
      preview.src = save.href = URL.createObjectURL(file);
      save.download = file.name;
      preview.hidden = save.hidden = open.hidden = false;
      send.hidden = !(navigator.share && navigator.canShare?.({files:[file],text:post.value}));
      const desktop = document.body.dataset.deviceMode === "desktop";
      if (desktop) dialog.querySelector("#shareExtras").append(send);
      else open.before(send);
      send.textContent = desktop ? "他のアプリに共有" : "画像付きで共有";
      copyImage.hidden = !(desktop && navigator.clipboard?.write && window.ClipboardItem);
      if (!copyImage.hidden) {
        note.textContent = `「画像をコピー」→「Xを開く」の順に押し、投稿欄に ${paste} で画像を貼り付けてください。本文は自動で入ります。`;
      } else {
        note.textContent = desktop || send.hidden ? attachHint
          : "「画像付きで共有」でXを選択。Xがない場合は、画像を保存して「Xを開く」から添付できます。";
      }
    } catch (error) {
      if (generation !== id) return;
      console.error(error);
      note.textContent = "画像を作成できませんでした。Xで投稿文のみ開けます。";
      open.hidden = false;
    }
  });

  copyImage.addEventListener("click", async () => {
    const id = generation;
    copyImage.disabled = true;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]);
      if (id === generation) {
        note.textContent = `画像をコピーしました。「Xを開く」を押し、投稿欄に ${paste} で貼り付けてください。`;
      }
    } catch {
      if (id === generation) note.textContent = "画像をコピーできませんでした。" + attachHint;
    } finally {
      if (id === generation) copyImage.disabled = false;
    }
  });
  send.addEventListener("click",async () => {
    const id = generation;
    send.disabled = true;
    try {
      await navigator.share({files:[file],text:post.value});
    } catch (error) {
      if (id === generation && error.name !== "AbortError") {
        note.textContent = attachHint;
      }
    } finally {
      if (id === generation) send.disabled = false;
    }
  });
  document.querySelector("#copyShare").addEventListener("click",async () => {
    try {
      await navigator.clipboard.writeText(post.value);
      note.textContent = "投稿文をコピーしました。";
    } catch {
      post.focus();
      post.select();
      note.textContent = "選択した投稿文をコピーしてください。";
    }
  });
  return dialog;
}
