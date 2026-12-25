window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-NX9BVP2WS5');

document.querySelector("#titleFonts").media = "all";
document.querySelector("#openingLoading button").addEventListener("click", () => location.reload());

window.__bundleBootError = "";
window.__openingFailed = function () {
  var opening = document.getElementById("openingLoading");
  if (opening.hidden) return;
  opening.querySelector('[role="status"]').textContent = "オープニングを読み込めませんでした。";
  opening.querySelector("progress").hidden = true;
  opening.querySelector("button").hidden = false;
};
window.addEventListener("error", function (event) {
  window.__bundleBootError = event && event.message ? event.message : "unknown error";
});

window.__setMessageFallback = function (text) {
  var message = document.getElementById("messageBar");
  if (message) {
    message.textContent = text || "";
  }
};

window.__setScreenFallback = function (screen) {
  var intro = document.getElementById("introScreen");
  var music = document.getElementById("musicScreen");
  var select = document.getElementById("selectScreen");
  var result = document.getElementById("resultScreen");

  if (intro) intro.hidden = screen !== "intro";
  if (music) music.hidden = screen !== "music";
  if (select) select.hidden = screen !== "select";
  if (result) result.hidden = screen !== "result";
  if (document.body) document.body.dataset.screen = screen;
};

window.__supportsWebGLFallback = function () {
  try {
    var canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2")
      || canvas.getContext("webgl")
      || canvas.getContext("experimental-webgl")
    );
  } catch (error) {
    return false;
  }
};

window.__openGameModeFallback = function () {
  if (window.__openGameMode) {
    window.__setMessageFallback("Loading...");
    Promise.resolve(window.__openGameMode()).then(function (opened) {
      if (opened === false) {
        return;
      }
      window.__setMessageFallback("");
    }).catch(function (error) {
      var detail = error && error.message ? " / " + error.message : "";
      window.__setMessageFallback("ゲーム用アセットの読み込みに失敗しました。" + detail);
    });
  }
};

window.__openMusicModeFallback = function () {
  window.__setScreenFallback("music");
  if (window.__openMusicMode) {
    window.__openMusicMode();
  }
};

window.__startModeFallback = function (modeKey) {
  if (window.__bundleReadyStage !== "ready" || !window.__startMode) {
    var stage = window.__bundleReadyStage || "unknown";
    var detail = window.__bundleBootError ? " / " + window.__bundleBootError : "";
    window.__setMessageFallback("ゲーム本体の初期化が途中で止まっています。stage: " + stage + detail);
    return;
  }

  if (!window.__supportsWebGLFallback()) {
    window.__setMessageFallback("この IAB では WebGL が使えないため、3Dゲームを開始できません。");
    return;
  }

  window.__setMessageFallback("3Dシーンを起動しています...");
  window.__setScreenFallback("running");
  window.setTimeout(function () {
    Promise.resolve(window.__startMode(modeKey)).then(function (started) {
      if (started === false) {
        if (document.body && document.body.dataset.screen !== "select") {
          window.__setScreenFallback("select");
        }
        return;
      }
      window.__setMessageFallback("");
    }).catch(function (error) {
      var detail = error && error.message ? " / " + error.message : "";
      window.__setScreenFallback("select");
      window.__setMessageFallback("3Dシーンの起動に失敗しました。IAB では WebGL 初期化が止まることがあります。" + detail);
    });
  }, 0);
};

document.addEventListener("DOMContentLoaded", function () {
  if (!window.__penguinReady) window.__openingFailed();
});
