/*
 * Web Worker: speech recognition (and, as a fallback, translation) with
 * transformers.js. Runs off the main thread so the page stays responsive.
 *
 * Messages from the page:
 *   {type:'load', model:'tiny'|'base', device:'auto'|'webgpu'|'wasm'}
 *   {type:'transcribe', id, audio:Float32Array, start, end}
 *   {type:'load-translator'}                 (fallback translator only)
 *   {type:'translate', id, text}             (fallback translator only)
 * Messages to the page:
 *   {type:'progress', kind:'asr'|'mt', ...}
 *   {type:'ready', device, model}
 *   {type:'result', id, text, start, end}
 *   {type:'translator-ready'} / {type:'translation', id, text}
 *   {type:'error', scope, message, id?}
 */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

env.allowLocalModels = false;

const MODELS = {
  tiny: 'onnx-community/whisper-tiny.en',
  base: 'onnx-community/whisper-base.en',
};
const MT_MODEL = 'Xenova/opus-mt-en-zh';

let asr = null;
let mt = null;
let loadedKey = null;

// Combine per-file download progress into one overall percentage.
function makeProgress(kind) {
  const files = {};
  return (p) => {
    if (p.status === 'progress' && p.file) {
      files[p.file] = { loaded: p.loaded || 0, total: p.total || 0 };
    } else if (p.status === 'done' && p.file && files[p.file]) {
      files[p.file].loaded = files[p.file].total;
    }
    let loaded = 0, total = 0;
    for (const f of Object.values(files)) { loaded += f.loaded; total += f.total; }
    self.postMessage({
      type: 'progress', kind, status: p.status, file: p.file,
      loaded, total, pct: total ? Math.round((loaded / total) * 100) : 0,
    });
  };
}

async function hasWebGPU() {
  try {
    if (!self.navigator || !navigator.gpu) return false;
    const adapter = await navigator.gpu.requestAdapter();
    return !!adapter;
  } catch {
    return false;
  }
}

async function loadAsr(model, devicePref) {
  const id = MODELS[model] || MODELS.base;
  let device = devicePref;
  if (!device || device === 'auto') device = (await hasWebGPU()) ? 'webgpu' : 'wasm';
  const key = id + '|' + device;
  if (asr && loadedKey === key) {
    self.postMessage({ type: 'ready', device, model });
    return;
  }
  if (asr) { try { await asr.dispose(); } catch {} asr = null; }

  // WebGPU: fp32 encoder + 4-bit decoder (good accuracy, ~140 MB for base.en).
  // WASM: 8-bit everywhere (~77 MB for base.en, ~41 MB for tiny.en).
  const dtype = device === 'webgpu'
    ? { encoder_model: 'fp32', decoder_model_merged: 'q4' }
    : 'q8';

  const tryLoad = async (dev, dt) => pipeline('automatic-speech-recognition', id, {
    device: dev, dtype: dt, progress_callback: makeProgress('asr'),
  });

  try {
    asr = await tryLoad(device, dtype);
  } catch (err) {
    if (device === 'webgpu') {
      // Fall back to WASM if WebGPU fails (unsupported GPU, driver, memory...).
      self.postMessage({ type: 'info', message: 'WebGPU failed, using WASM: ' + err.message });
      device = 'wasm';
      asr = await tryLoad('wasm', 'q8');
    } else {
      throw err;
    }
  }
  loadedKey = id + '|' + device;

  // Warm up once so the first real caption is not slow (compiles shaders etc.).
  try { await asr(new Float32Array(16000)); } catch {}
  self.postMessage({ type: 'ready', device, model });
}

async function transcribe(msg) {
  if (!asr) throw new Error('Speech model not loaded');
  const out = await asr(msg.audio, {
    // Keep some randomness-free, deterministic decoding.
    no_repeat_ngram_size: 3,
  });
  const text = (Array.isArray(out) ? out.map(o => o.text).join(' ') : out.text || '').trim();
  self.postMessage({ type: 'result', id: msg.id, text, start: msg.start, end: msg.end });
}

async function loadTranslator() {
  if (!mt) {
    mt = await pipeline('translation', MT_MODEL, {
      device: 'wasm', dtype: 'q8', progress_callback: makeProgress('mt'),
    });
  }
  self.postMessage({ type: 'translator-ready' });
}

async function translate(msg) {
  if (!mt) await loadTranslator();
  const out = await mt(msg.text);
  const text = (Array.isArray(out) ? out[0].translation_text : out.translation_text) || '';
  self.postMessage({ type: 'translation', id: msg.id, text: text.trim() });
}

// Handle messages one at a time, in order.
let chain = Promise.resolve();
self.onmessage = (e) => {
  const msg = e.data;
  chain = chain.then(async () => {
    try {
      if (msg.type === 'load') await loadAsr(msg.model, msg.device);
      else if (msg.type === 'transcribe') await transcribe(msg);
      else if (msg.type === 'load-translator') await loadTranslator();
      else if (msg.type === 'translate') await translate(msg);
    } catch (err) {
      self.postMessage({ type: 'error', scope: msg.type, id: msg.id, message: String(err && err.message || err) });
    }
  });
};
