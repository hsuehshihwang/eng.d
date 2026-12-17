/*
 * AudioWorklet: converts captured tab audio to 16 kHz mono and sends it to the
 * main thread in small blocks (~100 ms). Runs on the audio thread.
 *
 * Input comes at the AudioContext sample rate (usually 48000 Hz), possibly
 * stereo. We average the channels and resample with linear interpolation,
 * keeping the fractional position between process() calls.
 */
class PcmProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = 16000;
    this.ratio = sampleRate / this.targetRate; // input samples per output sample
    this.blockSize = 1600; // 100 ms at 16 kHz
    this.block = new Float32Array(this.blockSize);
    this.filled = 0;
    this.running = true;
    this.port.onmessage = (e) => {
      if (e.data === 'stop') this.running = false;
      if (e.data === 'flush') this.flush();
    };
  }

  flush() {
    if (this.filled > 0) {
      this.port.postMessage(this.block.slice(0, this.filled));
      this.filled = 0;
    }
  }

  push(sample) {
    this.block[this.filled++] = sample;
    if (this.filled === this.blockSize) this.flush();
  }

  process(inputs) {
    if (!this.running) return false;
    const input = inputs[0];
    if (!input || input.length === 0 || !input[0]) return true;

    // Down-mix all channels to mono.
    const n = input[0].length;
    const mono = new Float32Array(n);
    for (let c = 0; c < input.length; c++) {
      const ch = input[c];
      for (let i = 0; i < n; i++) mono[i] += ch[i];
    }
    if (input.length > 1) {
      for (let i = 0; i < n; i++) mono[i] /= input.length;
    }

    if (this.ratio === 1) {
      for (let i = 0; i < n; i++) this.push(mono[i]);
      return true;
    }

    /*
     * Resample with linear interpolation.
     * Stream positions: the input sample held in `prev` has global index `prevIdx`,
     * and mono[i] has index prevIdx + 1 + i. `nextOut` is the (fractional) global
     * input index of the next output sample.
     */
    if (this.prevIdx === undefined) {
      this.prevIdx = -1;
      this.prev = 0;
      this.nextOut = 0;
    }
    for (let i = 0; i < n; i++) {
      const curIdx = this.prevIdx + 1 + i; // global index of mono[i]
      const a = i === 0 ? this.prev : mono[i - 1]; // sample at curIdx - 1
      const b = mono[i];                          // sample at curIdx
      // Emit every output whose position lies in [curIdx - 1, curIdx).
      while (this.nextOut < curIdx) {
        if (this.nextOut >= curIdx - 1 && curIdx >= 1) {
          const frac = this.nextOut - (curIdx - 1);
          this.push(a + (b - a) * frac);
        } else if (curIdx === 0) {
          this.push(b); // very first sample
        }
        this.nextOut += this.ratio;
      }
    }
    this.prev = mono[n - 1];
    this.prevIdx += n;
    return true;
  }
}

registerProcessor('pcm-processor', PcmProcessor);
