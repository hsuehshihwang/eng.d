/* 核心單字 PWA：註冊 service worker、安裝按鈕、離線提示。不碰既有 localStorage 鍵。 */
(function () {
  "use strict";

  var CACHE = "engd-core-words-v2";

  function standaloneApp() {
    return window.matchMedia("(display-mode: standalone)").matches
      || window.matchMedia("(display-mode: fullscreen)").matches
      || window.navigator.standalone === true;
  }

  function isIos() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function injectCss() {
    if (document.getElementById("cw-pwa-css")) return;
    var s = document.createElement("style");
    s.id = "cw-pwa-css";
    s.textContent = [
      ".cw-pwa{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;",
      "padding:6px 12px;background:#eef3f1;border-bottom:1px solid #dde3ea;color:#66727f;font-size:13px;line-height:1.4}",
      ".cw-pwa[hidden]{display:none!important}",
      ".cw-pwa button{font:inherit;font-size:13px;font-weight:700;color:#1f6f5c;background:#fff;",
      "border:1px solid #1f6f5c;border-radius:999px;padding:4px 12px;min-height:32px;cursor:pointer}",
      ".cw-pwa button:hover{background:#e7f3ef}",
      ".cw-pwa .cw-offline{color:#1f6f5c;font-weight:600}",
      ".cw-pwa .cw-ios{color:#47535f}"
    ].join("");
    document.head.appendChild(s);
  }

  function ensureBar() {
    var bar = document.getElementById("cwPwaBar");
    if (bar) return bar;
    injectCss();
    bar = document.createElement("div");
    bar.id = "cwPwaBar";
    bar.className = "cw-pwa";
    bar.hidden = true;
    bar.innerHTML = '<button type="button" id="cwInstallBtn" hidden>安裝到主畫面</button>'
      + '<span class="cw-ios" id="cwIosHint" hidden>分享 → 加入主畫面</span>'
      + '<span class="cw-offline" id="cwOfflineNote" hidden>已可離線使用</span>';
    var header = document.querySelector("header.top");
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    return bar;
  }

  function refreshBar() {
    var bar = ensureBar();
    var install = document.getElementById("cwInstallBtn");
    var ios = document.getElementById("cwIosHint");
    var offline = document.getElementById("cwOfflineNote");
    var show = (install && !install.hidden) || (ios && !ios.hidden) || (offline && !offline.hidden);
    bar.hidden = !show;
  }

  function markOfflineReady() {
    var note = document.getElementById("cwOfflineNote");
    if (!note || !window.caches) return;
    function show() {
      note.hidden = false;
      refreshBar();
    }
    var indexUrl = new URL("index.html", location.href).href;
    var rootUrl = new URL("./", location.href).href;
    caches.open(CACHE).then(function (cache) {
      return Promise.all([
        cache.match(indexUrl),
        cache.match(rootUrl),
        cache.match("./index.html"),
        cache.match("./")
      ]);
    }).then(function (hits) {
      if (hits.some(Boolean)) show();
    }).catch(function () {});
  }

  function setupInstall() {
    ensureBar();
    var btn = document.getElementById("cwInstallBtn");
    var hint = document.getElementById("cwIosHint");
    if (standaloneApp()) {
      if (btn) btn.hidden = true;
      if (hint) hint.hidden = true;
      refreshBar();
      return;
    }
    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferred = e;
      if (btn && !standaloneApp() && !isIos()) {
        btn.hidden = false;
        refreshBar();
      }
    });
    window.addEventListener("appinstalled", function () {
      deferred = null;
      if (btn) btn.hidden = true;
      if (hint) hint.hidden = true;
      refreshBar();
    });
    if (btn) {
      btn.addEventListener("click", function () {
        if (!deferred) return;
        var promptEvent = deferred;
        deferred = null;
        promptEvent.prompt();
        promptEvent.userChoice.then(function () {
          if (btn) btn.hidden = true;
          refreshBar();
        }).catch(function () {});
      });
    }
    if (isIos() && hint && !standaloneApp()) {
      hint.hidden = false;
      refreshBar();
    }
  }

  function registerSw() {
    markOfflineReady();
    if (!("serviceWorker" in navigator)) return;
    if (navigator.serviceWorker.controller) markOfflineReady();
    navigator.serviceWorker.register("sw.js", { scope: "./" }).then(function () {
      return navigator.serviceWorker.ready;
    }).then(function () {
      markOfflineReady();
      setTimeout(markOfflineReady, 400);
    }).catch(function () {
      markOfflineReady();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setupInstall();
      registerSw();
    });
  } else {
    setupInstall();
    registerSw();
  }
})();
