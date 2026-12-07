(function () {
  "use strict";
  var V = "?v=1";
  var player = document.getElementById("player");
  var nowTitle = document.getElementById("now-title");
  var wordList = document.getElementById("word-list");
  var sentBox = document.getElementById("sentences");
  var stepsBox = document.getElementById("steps");
  var exBox = document.getElementById("examples");
  var mapBox = document.getElementById("map");
  var prevBtn = document.getElementById("prev");
  var nextBtn = document.getElementById("next");
  var speed = document.getElementById("speed");
  var single = document.getElementById("single");
  var repeat = document.getElementById("repeat");
  var autoNext = document.getElementById("auto-next");
  var LEVELS = [["B1", "B1 基礎"], ["B2", "B2 中高級"], ["C1", "C1 高級"]];
  var WORDS = [], cur = 0, active = -1, stopAt = null, segStart = 0, rafId = 0, repeatTimer = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stem(w) { return w.toLowerCase().slice(0, Math.max(4, w.length - 2)); }
  function mark(text, words) {
    return esc(text).split(" ").map(function (t) {
      var low = t.toLowerCase().replace(/[.,?!:;'"]/g, "");
      for (var i = 0; i < words.length; i++) if (low.indexOf(stem(words[i])) === 0) return "<mark>" + t + "</mark>";
      return t;
    }).join(" ");
  }

  function renderList() {
    wordList.textContent = "";
    LEVELS.forEach(function (lv) {
      var items = WORDS.filter(function (w) { return w.cefr === lv[0]; });
      if (!items.length) return;
      var h = document.createElement("h3"); h.className = "level-heading";
      h.innerHTML = '<span class="lv ' + lv[0] + '">' + lv[0] + "</span>" + esc(lv[1]);
      var ul = document.createElement("ul"); ul.className = "word-list";
      items.forEach(function (w) {
        var idx = WORDS.indexOf(w);
        var li = document.createElement("li");
        var b = document.createElement("button"); b.type = "button"; b.className = "word-btn"; b.dataset.i = idx;
        b.innerHTML = '<span class="n">' + w.n + '</span><span class="w">' + esc(w.word) + '</span><span class="z">' + esc(w.zh) + "</span>";
        b.addEventListener("click", function () { load(idx, true); });
        li.appendChild(b); ul.appendChild(li);
      });
      wordList.appendChild(h); wordList.appendChild(ul);
    });
  }

  function renderMap() {
    var n = WORDS.length, cx = 500, cy = 260, rx = 400, ry = 200;
    var col = { B1: "#1f8f7e", B2: "#3d6fd6", C1: "#b8468f" };
    var pts = WORDS.map(function (w, i) {
      var a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
    var s = '<svg viewBox="0 0 1000 520" role="img" aria-label="單字鏈心智圖">';
    s += '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9a8f80"/></marker></defs>';
    for (var i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy), k = 58 / L;
      s += '<line x1="' + (p[0] + dx * k) + '" y1="' + (p[1] + dy * k) + '" x2="' + (q[0] - dx * k) + '" y2="' + (q[1] - dy * k) + '" stroke="#9a8f80" stroke-width="2.5" marker-end="url(#ar)"/>';
    }
    s += '<text x="500" y="245" text-anchor="middle" font-size="26" font-weight="700" fill="#1c1915">面試</text>';
    s += '<text x="500" y="278" text-anchor="middle" font-size="18" fill="#5f584f">Job interview chain · B1 → B2 → C1</text>';
    WORDS.forEach(function (w, i) {
      var p = pts[i], on = i === cur;
      s += '<a data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(w.word) + '"><g>';
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="70" ry="34" fill="' + (on ? col[w.cefr] : "#fff") + '" stroke="' + col[w.cefr] + '" stroke-width="3"/>';
      s += '<text x="' + p[0] + '" y="' + (p[1] - 2) + '" text-anchor="middle" font-size="19" font-weight="700" fill="' + (on ? "#fff" : "#1c1915") + '">' + esc(w.word) + "</text>";
      s += '<text x="' + p[0] + '" y="' + (p[1] + 20) + '" text-anchor="middle" font-size="14" fill="' + (on ? "#fff" : "#5f584f") + '">' + w.cefr + " · " + esc(w.zh.split("；")[0]) + "</text>";
      s += "</g></a>";
    });
    s += "</svg>";
    mapBox.innerHTML = s;
    Array.prototype.forEach.call(mapBox.querySelectorAll("a[data-i]"), function (a) {
      var go = function () { load(Number(a.getAttribute("data-i")), true); };
      a.addEventListener("click", go);
      a.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }

  function cueButton(c, hlWords) {
    var b = document.createElement("button"); b.type = "button"; b.className = "cue";
    b.innerHTML = '<span class="lab">' + esc(c.label) + '</span><span class="en">' + mark(c.en, hlWords) + '</span><span class="zh">' + esc(c.zh) + "</span>";
    b.addEventListener("click", function () { playSentence(c); });
    return b;
  }

  function renderWord() {
    var w = WORDS[cur], nx = WORDS[(cur + 1) % WORDS.length];
    var hl = [w.word, nx.word]; if (cur > 0) hl.push(WORDS[cur - 1].word);
    sentBox.textContent = "";
    w.sentences.forEach(function (c) { var b = cueButton(c, hl); b.dataset.i = c.i; sentBox.appendChild(b); });
    var st = w.steps;
    stepsBox.innerHTML = [["① 它是什麼 What", st.what_is, st.what_is_zh], ["② 簡單說 Short", st.short, st.short_zh], ["③ 怎麼用 How", st.logic, st.logic_zh]]
      .map(function (x) { return '<div class="step"><b>' + x[0] + "</b>" + esc(x[1]) + '<div class="zh">' + esc(x[2]) + "</div></div>"; }).join("");
    exBox.textContent = "";
    w.sentences.filter(function (c) { return c.kind === "ex1" || c.kind === "ex2"; })
      .forEach(function (c) { exBox.appendChild(cueButton(c, hl)); });
  }

  function chrome() {
    var w = WORDS[cur];
    nowTitle.innerHTML = w.n + ". " + esc(w.word) + ' <span class="lv ' + w.cefr + '">' + w.cefr + '</span> <small style="color:var(--muted);font-weight:400">' + esc(w.pos) + " · " + esc(w.zh) + "</small>";
    document.title = w.word + " · 單字鏈 02 · eng.d";
    prevBtn.disabled = cur === 0; nextBtn.disabled = cur === WORDS.length - 1;
    Array.prototype.forEach.call(wordList.querySelectorAll(".word-btn"), function (b) {
      if (Number(b.dataset.i) === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    renderMap();
  }

  function load(i, autoplay) {
    if (i < 0 || i >= WORDS.length) return;
    cur = i; active = -1; stopAt = null; clearTimeout(repeatTimer);
    var w = WORDS[i];
    var old = player.querySelector("track"); if (old) old.remove();
    var tr = document.createElement("track"); tr.kind = "subtitles"; tr.srclang = "en"; tr.label = "English"; tr.src = w.vtt + V; tr.default = true;
    player.appendChild(tr);
    player.src = w.video + V;
    if (history.replaceState) history.replaceState(null, "", "#" + w.id);
    chrome(); renderWord();
    if (autoplay) {
      var onReady = function () { player.removeEventListener("canplay", onReady); player.playbackRate = Number(speed.value); var p = player.play(); if (p && p.catch) p.catch(function () {}); };
      player.addEventListener("canplay", onReady);
    }
  }

  function playSentence(c) {
    clearTimeout(repeatTimer);
    segStart = c.start;
    stopAt = single.checked || repeat.checked ? c.end : null;
    player.currentTime = c.start;
    player.playbackRate = Number(speed.value);
    var p = player.play(); if (p && p.catch) p.catch(function () {});
    highlight(); watch();
  }

  function highlight() {
    var w = WORDS[cur]; if (!w) return;
    var t = player.currentTime || 0, nx = -1;
    for (var i = 0; i < w.sentences.length; i++) {
      var c = w.sentences[i], end = i + 1 < w.sentences.length ? w.sentences[i + 1].start : w.duration + 1;
      if (t >= c.start - 0.05 && t < end) { nx = i; break; }
    }
    if (nx === active) return;
    active = nx;
    Array.prototype.forEach.call(sentBox.querySelectorAll(".cue"), function (b) {
      var on = Number(b.dataset.i) === nx; b.classList.toggle("active", on);
      if (on) { var top = b.offsetTop - sentBox.offsetTop; if (sentBox.scrollHeight > sentBox.clientHeight) sentBox.scrollTop = Math.max(0, top - 40); }
    });
  }

  function tick() {
    highlight();
    if (stopAt !== null && player.currentTime >= stopAt) {
      player.pause();
      if (repeat.checked) {
        var s = segStart, e = stopAt;
        repeatTimer = setTimeout(function () { stopAt = e; player.currentTime = s; var p = player.play(); if (p && p.catch) p.catch(function () {}); watch(); }, 700);
      }
      stopAt = repeat.checked ? stopAt : null;
      return false;
    }
    return true;
  }
  function watch() {
    cancelAnimationFrame(rafId);
    var step = function () { if (player.paused || player.ended) return; if (tick()) rafId = requestAnimationFrame(step); };
    rafId = requestAnimationFrame(step);
  }

  prevBtn.addEventListener("click", function () { load(cur - 1, true); });
  nextBtn.addEventListener("click", function () { load(cur + 1, true); });
  speed.addEventListener("change", function () { player.playbackRate = Number(speed.value); });
  repeat.addEventListener("change", function () { if (!repeat.checked) { clearTimeout(repeatTimer); if (!single.checked) stopAt = null; } });
  player.addEventListener("loadedmetadata", function () { player.playbackRate = Number(speed.value); for (var i = 0; i < player.textTracks.length; i++) player.textTracks[i].mode = "showing"; });
  player.addEventListener("play", watch);
  player.addEventListener("seeked", highlight);
  player.addEventListener("timeupdate", function () { if (stopAt !== null) tick(); else highlight(); });
  player.addEventListener("pause", function () { cancelAnimationFrame(rafId); });
  player.addEventListener("ended", function () { if (autoNext.checked && cur < WORDS.length - 1) load(cur + 1, true); });
  window.addEventListener("hashchange", function () { var i = idxOf(location.hash.slice(1)); if (i >= 0 && i !== cur) load(i, false); });

  function idxOf(id) { for (var i = 0; i < WORDS.length; i++) if (WORDS[i].id === id) return i; return -1; }

  fetch("chain.json" + V).then(function (r) { if (!r.ok) throw new Error("json"); return r.json(); }).then(function (data) {
    WORDS = data.words;
    renderList();
    var i = idxOf(location.hash.slice(1));
    load(i >= 0 ? i : 0, false);
  }).catch(function () { nowTitle.textContent = "無法載入單字資料。"; });
})();
