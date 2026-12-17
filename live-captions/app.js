/*
 * Live bilingual captions for audio playing in another Chrome tab.
 *
 * Flow:
 *   開始 -> getDisplayMedia (choose a tab + "Share tab audio")
 *        -> AudioWorklet resamples to 16 kHz mono
 *        -> segmenter cuts the audio into phrases (silence detection)
 *        -> Web Worker runs Whisper (transformers.js) -> English text
 *        -> translator (Chrome built-in Translator API, or fallback model) -> 中文
 *        -> caption list (also mirrored to a pop-out / picture-in-picture window)
 */
'use strict';

// ---------------------------------------------------------------------------
// Settings / constants
// ---------------------------------------------------------------------------
const SR = 16000;                 // Whisper expects 16 kHz
const FRAME = 320;                // 20 ms analysis frame
const PREROLL_FRAMES = 12;        // keep 240 ms before speech starts
const END_SILENCE_FRAMES = 30;    // 600 ms of quiet ends a phrase
const MIN_SPEECH_FRAMES = 12;     // ignore blips shorter than 240 ms
const SOFT_MAX_SEC = 7;           // after this, cut at the next short pause
const HARD_MAX_SEC = 12;          // never let one phrase grow past this
const MAX_QUEUE = 3;              // waiting phrases allowed before merging new ones together
const MAX_MERGED_SEC = 25;        // never merge beyond this (Whisper limit is 30 s)

const LS = {
  model: 'live-captions:model',
  device: 'live-captions:device',
  font: 'live-captions:font',
  theme: 'live-captions:theme',
};

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const ui = {
  start: $('startBtn'), hint: $('hint'), status: $('status'),
  progressWrap: $('progressWrap'), progress: $('progress'), progressText: $('progressText'),
  asrBadge: $('asrBadge'), mtBadge: $('mtBadge'),
  model: $('modelSel'), device: $('deviceSel'), skipSilence: $('skipSilence'),
  captions: $('captions'), empty: $('emptyMsg'),
  fontMinus: $('fontMinus'), fontPlus: $('fontPlus'),
  dlTxt: $('dlTxt'), dlSrt: $('dlSrt'), pop: $('popBtn'), clear: $('clearBtn'),
  theme: $('themeBtn'),
};

function setStatus(text, isError = false) {
  ui.status.textContent = text;
  ui.status.classList.toggle('error', isError);
}

function showProgress(label, pct) {
  ui.progressWrap.hidden = false;
  if (typeof pct === 'number' && isFinite(pct)) {
    ui.progress.value = pct;
    ui.progressText.textContent = label + ' ' + pct + '%';
  } else {
    ui.progress.removeAttribute('value');
    ui.progressText.textContent = label;
  }
}
function hideProgress() { ui.progressWrap.hidden = true; }

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let worker = null;
let workerReady = null;          // Promise resolved when the ASR model is loaded
let stream = null;
let audioCtx = null;
let workletNode = null;
let sourceNode = null;
let running = false;
let sessionStart = 0;            // performance.now() when capture began
let samplesSeen = 0;             // 16 kHz samples received since start

let nextId = 1;
const lines = [];                // {id, start, end, en, zh, el}
const lineById = new Map();
const pendingAsr = [];           // segments waiting for the worker (in order)
let asrBusy = false;

// ---------------------------------------------------------------------------
// Worker
// ---------------------------------------------------------------------------
function ensureWorker() {
  if (worker) return;
  worker = new Worker('asr-worker.js', { type: 'module' });
  const w = worker;
  // If the worker dies (e.g. out of memory), don't leave callers waiting forever.
  worker.addEventListener('error', () => {
    if (workerReadyReject) workerReadyReject(new Error('worker error'));
    if (mtLoadReject) { mtLoadReject(new Error('worker error')); mtLoadReject = null; }
  });
  worker.onmessage = onWorkerMessage;
  worker.onerror = (e) => {
    setStatus('語音辨識程式載入失敗：' + (e.message || 'unknown error'), true);
    if (workerReadyReject) workerReadyReject(new Error(e.message));
  };
}
let workerReadyResolve = null, workerReadyReject = null;

function loadModel() {
  ensureWorker();
  const model = ui.model.value, device = ui.device.value;
  workerReady = new Promise((resolve, reject) => {
    workerReadyResolve = resolve; workerReadyReject = reject;
  });
  worker.postMessage({ type: 'load', model, device });
  return workerReady;
}

function onWorkerMessage(e) {
  const m = e.data;
  switch (m.type) {
    case 'progress':
      if (m.kind === 'asr' && m.total > 0 && m.pct < 100) showProgress('下載語音模型 Downloading speech model', m.pct);
      if (m.kind === 'mt' && m.total > 0 && m.pct < 100) showProgress('下載翻譯模型 Downloading translation model', m.pct);
      break;
    case 'ready':
      hideProgress();
      ui.asrBadge.textContent = '語音 Speech: Whisper ' + m.model + '.en (' + m.device + ')';
      if (workerReadyResolve) workerReadyResolve(m);
      break;
    case 'result':
      asrBusy = false;
      handleAsrResult(m);
      pumpAsr();
      break;
    case 'translator-ready':
      hideProgress();
      break;
    case 'translation': {
      const job = mtJobs.get(m.id);
      mtJobs.delete(m.id);
      if (job) job.resolve(m.text);
      break;
    }
    case 'info':
      console.info(m.message);
      break;
    case 'error':
      if (m.scope === 'load') {
        hideProgress();
        setStatus('語音模型載入失敗：' + m.message, true);
        if (workerReadyReject) workerReadyReject(new Error(m.message));
      } else if (m.scope === 'transcribe') {
        asrBusy = false;
        console.warn('transcribe error', m.message);
        pumpAsr();
      } else if (m.scope === 'translate' || m.scope === 'load-translator') {
        const job = mtJobs.get(m.id);
        mtJobs.delete(m.id);
        if (job) job.reject(new Error(m.message));
        else mtLoadReject && mtLoadReject(new Error(m.message));
      }
      break;
  }
}

// After capture stops, let phrases already queued be recognized (and translated),
// then terminate the worker to free memory. A new start cancels this.
let stopTimer = null;
function finishQueueThenStopWorker() {
  clearTimeout(stopTimer);
  const t0 = Date.now();
  const tick = () => {
    if (running) return; // started again
    const busy = asrBusy || pendingAsr.length || mtBusy || mtQueue.length;
    if (!busy || Date.now() - t0 > 60000) {
      stopWorker();
      if (mtWorker) { mtWorker.terminate(); mtWorker = null; translator.kind = 'none'; translator.ready = null; }
      return;
    }
    stopTimer = setTimeout(tick, 300);
  };
  tick();
}

function stopWorker() {
  if (worker) { worker.terminate(); worker = null; }
  workerReady = null;
  asrBusy = false;
  pendingAsr.length = 0;
}

// ---------------------------------------------------------------------------
// Capture
// ---------------------------------------------------------------------------
async function captureTabAudio() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    throw new Error('這個瀏覽器不支援分享分頁（需要電腦版 Chrome）。');
  }
  // Options that make Chrome offer "Chrome tab" first and include tab audio.
  const opts = {
    video: { displaySurface: 'browser' },
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      suppressLocalAudioPlayback: false,
    },
    preferCurrentTab: false,
    selfBrowserSurface: 'exclude',
    surfaceSwitching: 'include',
    systemAudio: 'include',
    windowAudio: 'system',
    monitorTypeSurfaces: 'include',
  };
  let s;
  try {
    s = await navigator.mediaDevices.getDisplayMedia(opts);
  } catch (err) {
    // Older Chrome versions reject unknown keys; retry with the basics.
    if (err && err.name === 'TypeError') {
      s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    } else {
      throw err;
    }
  }
  // We only need the sound.
  s.getVideoTracks().forEach((t) => { t.stop(); s.removeTrack(t); });
  return s;
}

async function setupAudio(audioTrack) {
  audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  await audioCtx.audioWorklet.addModule('pcm-processor.js');
  sourceNode = audioCtx.createMediaStreamSource(new MediaStream([audioTrack]));
  workletNode = new AudioWorkletNode(audioCtx, 'pcm-processor');
  workletNode.port.onmessage = (e) => onAudioBlock(e.data);
  // The worklet must be connected to the destination to run; keep it silent.
  const mute = audioCtx.createGain();
  mute.gain.value = 0;
  sourceNode.connect(workletNode);
  workletNode.connect(mute);
  mute.connect(audioCtx.destination);
}

// ---------------------------------------------------------------------------
// Segmenter: simple energy-based voice activity detection
// ---------------------------------------------------------------------------
const seg = {
  noise: 0.002,          // estimated background level (RMS)
  inSpeech: false,
  frames: [],            // frames of the current phrase (incl. pre-roll)
  preroll: [],           // recent frames before speech
  voicedCount: 0,
  silenceRun: 0,
  phraseStartSample: 0,  // sample index where current phrase buffer starts
  bufStartSample: 0,
};

function resetSegmenter() {
  seg.noise = 0.002; seg.inSpeech = false; seg.frames = []; seg.preroll = [];
  seg.voicedCount = 0; seg.silenceRun = 0; seg.bufStartSample = 0;
  leftover = new Float32Array(0);
  samplesSeen = 0;
}

let leftover = new Float32Array(0);

function rms(a) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * a[i];
  return Math.sqrt(s / a.length);
}

function onAudioBlock(block) {
  if (!running) return;
  // Join with leftover so frames are exactly FRAME samples.
  let data = block;
  if (leftover.length) {
    data = new Float32Array(leftover.length + block.length);
    data.set(leftover); data.set(block, leftover.length);
  }
  let off = 0;
  while (off + FRAME <= data.length) {
    processFrame(data.subarray(off, off + FRAME));
    off += FRAME;
  }
  leftover = data.slice(off);
}

function processFrame(frame) {
  const level = rms(frame);
  const threshold = Math.max(0.006, seg.noise * 3);
  const voiced = level > threshold;
  const frameStart = samplesSeen;
  samplesSeen += frame.length;

  if (!voiced) {
    // Track background level slowly while quiet.
    seg.noise = seg.noise * 0.95 + level * 0.05;
  }

  if (!seg.inSpeech) {
    if (voiced) {
      seg.inSpeech = true;
      seg.frames = seg.preroll.concat([frame]);
      seg.bufStartSample = frameStart - seg.preroll.length * FRAME;
      seg.preroll = [];
      seg.voicedCount = 1;
      seg.silenceRun = 0;
      setLive('🎙 …');
    } else {
      seg.preroll.push(frame);
      if (seg.preroll.length > PREROLL_FRAMES) seg.preroll.shift();
    }
    return;
  }

  seg.frames.push(frame);
  if (voiced) { seg.voicedCount++; seg.silenceRun = 0; }
  else seg.silenceRun++;

  const durSec = (seg.frames.length * FRAME) / SR;
  const endBySilence = seg.silenceRun >= END_SILENCE_FRAMES;
  const endBySoftMax = durSec >= SOFT_MAX_SEC && seg.silenceRun >= 8;   // short pause after 7 s
  const endByHardMax = durSec >= HARD_MAX_SEC;

  if (endBySilence || endBySoftMax || endByHardMax) {
    finishPhrase(endByHardMax && !endBySilence);
  }
}

function finishPhrase(keepGoing) {
  const frames = seg.frames;
  const startSample = seg.bufStartSample;
  const voiced = seg.voicedCount;
  const hadSpeech = voiced >= MIN_SPEECH_FRAMES;

  // Drop trailing silence beyond ~300 ms to keep chunks tight.
  let end = frames.length;
  if (!keepGoing) end = Math.max(1, frames.length - Math.max(0, seg.silenceRun - 15));

  if (hadSpeech) {
    const audio = concatFrames(frames.slice(0, end));
    segmentLog.push([+(startSample / SR).toFixed(2), +((startSample + end * FRAME) / SR).toFixed(2)]);
    queueSegment({
      audio,
      level: rms(audio), // saved now: the buffer is transferred (detached) later
      start: startSample / SR,
      end: (startSample + end * FRAME) / SR,
    });
  }
  setLive('');

  if (keepGoing) {
    // Hard cut: start a new phrase with a little overlap (last 200 ms).
    const overlap = frames.slice(-10);
    seg.frames = overlap;
    seg.bufStartSample = startSample + (frames.length - overlap.length) * FRAME;
    seg.inSpeech = true;
    seg.voicedCount = MIN_SPEECH_FRAMES; // assume speech continues
    seg.silenceRun = 0;
  } else {
    seg.frames = [];
    seg.inSpeech = false;
    seg.voicedCount = 0;
    seg.silenceRun = 0;
    seg.preroll = [];
  }
}

function concatFrames(frames) {
  const out = new Float32Array(frames.length * FRAME);
  frames.forEach((f, i) => out.set(f, i * FRAME));
  return out;
}

// Called on stop: emit whatever phrase is in progress.
function flushSegmenter() {
  if (seg.inSpeech) finishPhrase(false);
}

// ---------------------------------------------------------------------------
// Recognition queue
// ---------------------------------------------------------------------------
const segmentLog = []; // [start, end] of each detected phrase (for debugging/tests)

function queueSegment(segment) {
  // If recognition is behind, merge with the last waiting segment to catch up.
  const last = pendingAsr[pendingAsr.length - 1];
  if (pendingAsr.length > MAX_QUEUE && last &&
      (last.audio.length + segment.audio.length) / SR <= MAX_MERGED_SEC) {
    const merged = new Float32Array(last.audio.length + segment.audio.length);
    merged.set(last.audio); merged.set(segment.audio, last.audio.length);
    last.audio = merged; last.end = segment.end;
    last.level = Math.max(last.level, segment.level);
  } else {
    pendingAsr.push(segment);
  }
  pumpAsr();
}

function pumpAsr() {
  if (asrBusy || !worker || pendingAsr.length === 0) return;
  const s = pendingAsr.shift();
  asrBusy = true;
  const id = nextId++;
  pendingIds.set(id, s);
  worker.postMessage({ type: 'transcribe', id, audio: s.audio, start: s.start, end: s.end }, [s.audio.buffer]);
}
const pendingIds = new Map();

// ---------------------------------------------------------------------------
// Hallucination filter
// ---------------------------------------------------------------------------
const HALLUCINATIONS = [
  /^thank you( very much| for watching)?\.?$/i,
  /^thanks( for watching| for listening)?[.!]?$/i,
  /^thank you\. thank you\.?$/i,
  /^you$/i,
  /^bye( bye)?\.?$/i,
  /^please subscribe\.?$/i,
  /^subtitles? by .*/i,
  /^\[.*\]$/,            // [Music], [BLANK_AUDIO], [Applause]
  /^\(.*\)$/,            // (music)
  /^♪.*♪?$/,
  /^\*.*\*$/,            // *music*
  /^[\s.,!?…-]*$/,       // punctuation only
];

function normText(t) {
  return t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// Collapse immediate repeats like "Okay. Okay. Okay." into one "Okay."
function collapseRepeats(text) {
  const parts = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (out.length && normText(out[out.length - 1]) === normText(p)) continue;
    out.push(p);
  }
  return out.join(' ');
}

let lastAccepted = '';
function isHallucination(text, segInfo) {
  const t = text.trim();
  if (!t) return true;
  if (ui.skipSilence.checked) {
    for (const re of HALLUCINATIONS) if (re.test(t)) return true;
    // Exact repeat of the previous caption: usually Whisper repeating itself.
    if (normText(t) === normText(lastAccepted) && normText(t).split(' ').length <= 6) return true;
    // Very quiet audio that still produced text.
    if (segInfo && segInfo.level < 0.003) return true;
  }
  return false;
}

function handleAsrResult(m) {
  const segInfo = pendingIds.get(m.id);
  pendingIds.delete(m.id);
  let text = collapseRepeats((m.text || '').replace(/\s+/g, ' ').trim());
  // Whisper sometimes prefixes with a leading space or dash.
  text = text.replace(/^[-–—]\s*/, '');
  if (isHallucination(text, segInfo)) return;
  lastAccepted = text;
  addLine(m.id, m.start, m.end, text);
}

// ---------------------------------------------------------------------------
// Translation
// ---------------------------------------------------------------------------
const translator = {
  kind: 'none',          // 'chrome-hant' | 'chrome-zh' | 'local' | 'none'
  obj: null,
  ready: null,
};
let opencc = null;
const mtJobs = new Map();
let mtLoadResolve = null, mtLoadReject = null;
let mtWorker = null;

function loadLocalTranslator() {
  if (!mtWorker) {
    mtWorker = new Worker('asr-worker.js', { type: 'module' });
    mtWorker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress' && m.kind === 'mt' && m.total > 0 && m.pct < 100) {
        showProgress('下載翻譯模型 Downloading translation model', m.pct);
      } else if (m.type === 'translator-ready') {
        hideProgress();
        if (mtLoadResolve) mtLoadResolve();
      } else if (m.type === 'translation') {
        const job = mtJobs.get(m.id);
        mtJobs.delete(m.id);
        if (job) job.resolve(m.text);
      } else if (m.type === 'error') {
        const job = mtJobs.get(m.id);
        mtJobs.delete(m.id);
        if (job) job.reject(new Error(m.message));
        else if (mtLoadReject) { mtLoadReject(new Error(m.message)); mtLoadReject = null; }
      }
    };
    mtWorker.onerror = (e) => { if (mtLoadReject) { mtLoadReject(new Error(e.message || 'worker error')); mtLoadReject = null; } };
  }
  return new Promise((resolve, reject) => {
    mtLoadResolve = resolve; mtLoadReject = reject;
    mtWorker.postMessage({ type: 'load-translator' });
  });
}
const mtQueue = [];
let mtBusy = false;

function getOpencc() {
  if (!opencc && window.OpenCC) {
    try { opencc = window.OpenCC.Converter({ from: 'cn', to: 'twp' }); } catch (e) { console.warn(e); }
  }
  return opencc;
}

async function chromeAvailability(target) {
  try {
    return await Translator.availability({ sourceLanguage: 'en', targetLanguage: target });
  } catch {
    return 'unavailable';
  }
}

// Must be called from a user gesture the first time (model download may need it).
async function initTranslator() {
  if (translator.ready) return translator.ready;
  translator.ready = (async () => {
    if ('Translator' in self) {
      for (const target of ['zh-Hant', 'zh']) {
        const avail = await chromeAvailability(target);
        if (avail === 'unavailable') continue;
        try {
          const t = await Translator.create({
            sourceLanguage: 'en',
            targetLanguage: target,
            monitor(mon) {
              mon.addEventListener('downloadprogress', (e) => {
                showProgress('下載 Chrome 翻譯模型 Downloading translator', Math.round(e.loaded * 100));
              });
            },
          });
          hideProgress();
          translator.obj = t;
          translator.kind = target === 'zh-Hant' ? 'chrome-hant' : 'chrome-zh';
          ui.mtBadge.textContent = target === 'zh-Hant'
            ? '翻譯 Translator: Chrome 內建 (zh-Hant)'
            : '翻譯 Translator: Chrome 內建 (zh → 繁體 OpenCC)';
          return;
        } catch (err) {
          console.warn('Translator.create failed for', target, err);
        }
      }
    }
    // Fallback: opus-mt-en-zh in its own worker (outputs Simplified Chinese).
    // A separate worker keeps translation from delaying speech recognition.
    await loadLocalTranslator();
    translator.kind = 'local';
    ui.mtBadge.textContent = '翻譯 Translator: 本機模型 opus-mt-en-zh (→ 繁體 OpenCC)';
  })().catch((err) => {
    translator.kind = 'none';
    translator.ready = null;
    ui.mtBadge.textContent = '翻譯 Translator: 無法使用 unavailable';
    console.warn('No translator available:', err);
  });
  return translator.ready;
}

async function translateText(text) {
  await translator.ready;
  if (translator.kind === 'chrome-hant') return await translator.obj.translate(text);
  if (translator.kind === 'chrome-zh') {
    const zh = await translator.obj.translate(text);
    const c = getOpencc();
    return c ? c(zh) : zh;
  }
  if (translator.kind === 'local') {
    const zh = await new Promise((resolve, reject) => {
      const id = 'mt' + (nextId++);
      mtJobs.set(id, { resolve, reject });
      mtWorker.postMessage({ type: 'translate', id, text });
    });
    const c = getOpencc();
    return c ? c(zh) : zh;
  }
  return '';
}

function enqueueTranslation(line) {
  mtQueue.push(line);
  pumpTranslation();
}

async function pumpTranslation() {
  if (mtBusy) return;
  mtBusy = true;
  while (mtQueue.length) {
    const line = mtQueue.shift();
    try {
      line.zh = await translateText(line.en);
    } catch (err) {
      console.warn('translation failed', err);
      line.zh = '';
    }
    renderLine(line);
  }
  mtBusy = false;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return m + ':' + s;
}

function createLineEl(doc, line) {
  const div = doc.createElement('div');
  div.className = 'line';
  div.dataset.id = line.id;
  div.innerHTML = '<div class="t"></div><div class="en"></div><div class="zh pending">…</div>';
  return div;
}

function fillLineEl(el, line) {
  el.querySelector('.t').textContent = fmtClock(line.start);
  el.querySelector('.en').textContent = line.en;
  const zh = el.querySelector('.zh');
  if (line.zh === undefined) { zh.textContent = '…'; zh.classList.add('pending'); }
  else { zh.textContent = line.zh || '（無翻譯）'; zh.classList.remove('pending'); }
}

function isNearBottom(box) {
  return box.scrollHeight - box.scrollTop - box.clientHeight < 80;
}

function addLine(id, start, end, en) {
  const line = { id, start, end, en, zh: undefined, el: null };
  lines.push(line);
  lineById.set(id, line);
  if (ui.empty) ui.empty.hidden = true;

  const stick = isNearBottom(ui.captions);
  line.el = createLineEl(document, line);
  fillLineEl(line.el, line);
  ui.captions.appendChild(line.el);
  if (stick) ui.captions.scrollTop = ui.captions.scrollHeight;

  mirrorAdd(line);
  enqueueTranslation(line);
}

function renderLine(line) {
  if (line.el) fillLineEl(line.el, line);
  mirrorUpdate(line);
}

// Temporary "listening" indicator at the bottom.
let liveEl = null;
function setLive(text) {
  if (!text) { if (liveEl) { liveEl.remove(); liveEl = null; } return; }
  if (!liveEl) {
    liveEl = document.createElement('div');
    liveEl.className = 'line live';
    liveEl.innerHTML = '<div class="en"></div>';
    ui.captions.appendChild(liveEl);
  }
  liveEl.querySelector('.en').textContent = text;
  if (isNearBottom(ui.captions)) ui.captions.scrollTop = ui.captions.scrollHeight;
}

function clearAll() {
  lines.length = 0;
  lineById.clear();
  lastAccepted = '';
  ui.captions.querySelectorAll('.line').forEach((e) => e.remove());
  if (ui.empty) ui.empty.hidden = false;
  if (mirror && !mirror.closed) {
    mirror.document.querySelectorAll('.line').forEach((e) => e.remove());
  }
}

// ---------------------------------------------------------------------------
// Pop-out / Document Picture-in-Picture mirror
// ---------------------------------------------------------------------------
let mirror = null;

async function openMirror() {
  if (mirror && !mirror.closed) { mirror.focus(); return; }
  if ('documentPictureInPicture' in window) {
    try {
      mirror = await documentPictureInPicture.requestWindow({ width: 420, height: 520 });
    } catch (e) { mirror = null; }
  }
  if (!mirror) {
    mirror = window.open('', 'live-captions-popout', 'width=420,height=560,popup=yes');
    if (!mirror) { setStatus('小視窗被瀏覽器擋住了，請允許彈出式視窗。', true); return; }
  }
  const doc = mirror.document;
  doc.title = '字幕 Captions';
  doc.head.innerHTML = '';
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('style.css', location.href).href;
  doc.head.appendChild(link);
  doc.body.className = document.body.className + ' popout';
  doc.body.style.setProperty('--fs', getComputedStyle(document.body).getPropertyValue('--fs'));
  doc.body.innerHTML = '<main><section class="captions" id="m"></section></main>';
  const box = doc.getElementById('m');
  for (const line of lines) {
    const el = createLineEl(doc, line);
    fillLineEl(el, line);
    box.appendChild(el);
  }
  box.scrollTop = box.scrollHeight;
  mirror.addEventListener('pagehide', () => { mirror = null; });
}

function mirrorAdd(line) {
  if (!mirror || mirror.closed) return;
  const box = mirror.document.getElementById('m');
  if (!box) return;
  const stick = isNearBottom(box);
  const el = createLineEl(mirror.document, line);
  fillLineEl(el, line);
  box.appendChild(el);
  if (stick) box.scrollTop = box.scrollHeight;
}

function mirrorUpdate(line) {
  if (!mirror || mirror.closed) return;
  const el = mirror.document.querySelector('.line[data-id="' + line.id + '"]');
  if (el) fillLineEl(el, line);
}

// ---------------------------------------------------------------------------
// Start / stop
// ---------------------------------------------------------------------------
async function start() {
  clearTimeout(stopTimer);
  ui.start.disabled = true;
  setStatus('請選擇要分享的 Chrome 分頁，並勾選「分享分頁音訊」…');

  let captured;
  try {
    captured = await captureTabAudio();
  } catch (err) {
    ui.start.disabled = false;
    if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
      setStatus('已取消分享。請再按「開始」，選擇分頁並勾選「分享分頁音訊」。', true);
    } else {
      setStatus('無法開始分享：' + (err && err.message || err), true);
    }
    return;
  }

  const audioTracks = captured.getAudioTracks();
  if (audioTracks.length === 0) {
    captured.getTracks().forEach((t) => t.stop());
    ui.start.disabled = false;
    setStatus('沒有收到聲音！請按「開始」重來，選「Chrome 分頁」，並勾選「分享分頁音訊 / Share tab audio」。', true);
    return;
  }

  // Start loading models (translator creation may need the user gesture).
  const trPromise = initTranslator();
  const modelPromise = loadModel().catch(() => null);
  showProgress('準備語音模型 Preparing speech model');

  try {
    stream = captured;
    await setupAudio(audioTracks[0]);
  } catch (err) {
    setStatus('音訊處理啟動失敗：' + err.message, true);
    stop();
    return;
  }

  resetSegmenter();
  sessionStart = performance.now();
  setStatus('已取得分頁聲音，正在準備模型… Got tab audio, preparing models…');
  running = true;
  ui.start.textContent = '停止 Stop';
  ui.start.classList.add('stop');
  ui.start.disabled = false;

  // If the user presses Chrome's "Stop sharing" bar.
  audioTracks[0].addEventListener('ended', () => { if (running) stop('分享已結束。'); });

  const loaded = await modelPromise;
  await trPromise;
  if (!running) return;
  if (!loaded) {
    setStatus('語音模型載入失敗，請檢查網路後再試一次。', true);
    return;
  }
  hideProgress();
  setStatus('聆聽中… 字幕會在每一句說完後出現（大約晚幾秒）。Listening…');
}

function stop(msg) {
  running = false;
  flushSegmenter();
  if (workletNode) { try { workletNode.port.postMessage('stop'); } catch {} workletNode.disconnect(); }
  if (sourceNode) sourceNode.disconnect();
  workletNode = null; sourceNode = null;
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; }
  setLive('');

  finishQueueThenStopWorker();

  ui.start.textContent = '開始 Start';
  ui.start.classList.remove('stop');
  ui.start.disabled = false;
  hideProgress();
  setStatus((msg ? msg + ' ' : '已停止。') + '字幕保留在畫面上。Stopped.');
}

ui.start.addEventListener('click', () => {
  if (running) stop();
  else start();
});

// ---------------------------------------------------------------------------
// Download .txt / .srt
// ---------------------------------------------------------------------------
function srtTime(sec) {
  const ms = Math.round(Math.max(0, sec) * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  return h + ':' + m + ':' + s + ',' + String(ms % 1000).padStart(3, '0');
}

function download(name, text, type) {
  const blob = new Blob([text], { type: type + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
}

ui.dlTxt.addEventListener('click', () => {
  if (!lines.length) { setStatus('還沒有字幕可以下載。'); return; }
  const txt = lines.map((l) => '[' + fmtClock(l.start) + ']\n' + l.en + '\n' + (l.zh || '')).join('\n\n') + '\n';
  download('captions-' + stamp() + '.txt', txt, 'text/plain');
});

ui.dlSrt.addEventListener('click', () => {
  if (!lines.length) { setStatus('還沒有字幕可以下載。'); return; }
  const srt = lines.map((l, i) => {
    const end = Math.max(l.end, l.start + 1);
    return (i + 1) + '\n' + srtTime(l.start) + ' --> ' + srtTime(end) + '\n' + l.en + '\n' + (l.zh || '') + '\n';
  }).join('\n');
  download('captions-' + stamp() + '.srt', srt, 'application/x-subrip');
});

ui.clear.addEventListener('click', () => {
  if (lines.length && !confirm('清除所有字幕？')) return;
  clearAll();
});
ui.pop.addEventListener('click', openMirror);

// ---------------------------------------------------------------------------
// Font size and theme
// ---------------------------------------------------------------------------
let fontSize = parseInt(localStorage.getItem(LS.font) || '26', 10);
function applyFont() {
  fontSize = Math.min(60, Math.max(14, fontSize));
  document.body.style.setProperty('--fs', fontSize + 'px');
  if (mirror && !mirror.closed) mirror.document.body.style.setProperty('--fs', fontSize + 'px');
  localStorage.setItem(LS.font, String(fontSize));
}
ui.fontMinus.addEventListener('click', () => { fontSize -= 2; applyFont(); });
ui.fontPlus.addEventListener('click', () => { fontSize += 2; applyFont(); });

function applyTheme(theme) {
  document.body.classList.toggle('light', theme === 'light');
  document.body.classList.toggle('dark', theme !== 'light');
  ui.theme.textContent = theme === 'light' ? '🌙' : '☀️';
  if (mirror && !mirror.closed) {
    mirror.document.body.classList.toggle('light', theme === 'light');
    mirror.document.body.classList.toggle('dark', theme !== 'light');
  }
  localStorage.setItem(LS.theme, theme);
}
ui.theme.addEventListener('click', () => {
  applyTheme(document.body.classList.contains('light') ? 'dark' : 'light');
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
(function init() {
  ui.model.value = localStorage.getItem(LS.model) || 'base';
  ui.device.value = localStorage.getItem(LS.device) || 'auto';
  ui.model.addEventListener('change', () => localStorage.setItem(LS.model, ui.model.value));
  ui.device.addEventListener('change', () => localStorage.setItem(LS.device, ui.device.value));
  applyFont();
  applyTheme(localStorage.getItem(LS.theme) || 'dark');
  if ('documentPictureInPicture' in window) ui.pop.title = '開啟置頂小視窗（永遠在最上層）';

  // Show what this browser supports (useful for troubleshooting).
  const feats = [];
  feats.push('Translator' in self ? 'Chrome 翻譯 ✓' : 'Chrome 翻譯 ✗');
  feats.push(navigator.gpu ? 'WebGPU ✓' : 'WebGPU ✗');
  feats.push(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia ? '分頁分享 ✓' : '分頁分享 ✗');
  ui.asrBadge.textContent = '支援 Support: ' + feats.join(' · ');
  if (!window.isSecureContext) setStatus('這個頁面必須用 https 開啟才能分享分頁音訊。', true);
})();

// Expose internals for automated tests (harmless in normal use).
window.__lc = {
  seg, processFrame, onAudioBlock, collapseRepeats, isHallucination, srtTime,
  addLine, lines, initTranslator, translateText, translator, queueSegment, segmentLog,
  get pendingAsr() { return pendingAsr; },
};
