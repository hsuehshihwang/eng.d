/* eng.d 核心單字 service worker.
   Cache names use the engd-core-words- prefix. Bump CACHE on future changes.
   Activate deletes only old caches with that prefix, never abplayer caches. */
var CACHE_PREFIX = "engd-core-words-";
var CACHE = "engd-core-words-v1";
var PRECACHE = [
  "./",
  "./index.html",
  "./flashcards.html",
  "./describe.html",
  "./wordtree.js",
  "./pwa.js",
  "./layers.json",
  "./describe/groups.json",
  "./sentences/L0.json",
  "./sentences/L1.json",
  "./sentences/L2.json",
  "./sentences/L3.json",
  "./sentences/L4.json",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png"
];

function scopePath() {
  return new URL("./", self.location).pathname;
}
function abs(path) {
  return new URL(path, self.location).href;
}
function inScope(url) {
  return url.origin === self.location.origin && url.pathname.indexOf(scopePath()) === 0;
}
function isSw(url) {
  return url.pathname.slice(-6) === "/sw.js";
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function putIfOk(cache, request, response) {
  if (response && response.ok && response.status === 200 && (response.type === "basic" || response.type === "default")) {
    return cache.put(request, response.clone()).catch(function () {});
  }
  return Promise.resolve();
}

function matchCached(cache, request) {
  return cache.match(request).then(function (hit) {
    if (hit) return hit;
    return cache.match(request, { ignoreSearch: true });
  });
}

function navigationFallback(cache, request) {
  var url;
  try { url = new URL(request.url); } catch (e) { url = null; }
  var tries = [];
  if (url) {
    tries.push(request);
    tries.push(url.origin + url.pathname);
    if (url.pathname.slice(-1) === "/") tries.push(url.origin + url.pathname + "index.html");
    if (url.pathname.slice(-11) === "/index.html" || url.pathname === scopePath()) {
      tries.push(abs("./"));
      tries.push(abs("./index.html"));
    }
  }
  tries.push(abs("./index.html"));
  tries.push(abs("./"));
  function next(i) {
    if (i >= tries.length) {
      return new Response("離線時沒有已存的頁面。", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
    return cache.match(tries[i], { ignoreSearch: true }).then(function (hit) {
      return hit || next(i + 1);
    });
  }
  return next(0);
}

function staleWhileRevalidate(event, request) {
  return caches.open(CACHE).then(function (cache) {
    return matchCached(cache, request).then(function (cached) {
      var networked = fetch(request).then(function (res) {
        return putIfOk(cache, request, res).then(function () { return res; });
      });
      if (cached) {
        event.waitUntil(networked.catch(function () {}));
        return cached;
      }
      return networked.catch(function () {
        if (request.mode === "navigate") return navigationFallback(cache, request);
        return matchCached(cache, request).then(function (hit) {
          return hit || new Response("", { status: 503, statusText: "Offline" });
        });
      });
    });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (!inScope(url)) return;
  if (isSw(url)) return;
  event.respondWith(staleWhileRevalidate(event, req));
});
