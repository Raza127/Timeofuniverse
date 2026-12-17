export type SpaceSoundMode = 'corona' | 'nebula';

export class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopNodes: Array<() => void> = [];
  private active = false;
  private mode: SpaceSoundMode = 'corona';

  public isPlaying(): boolean {
    return this.active;
  }

  public getMode(): SpaceSoundMode {
    return this.mode;
  }

  public setMode(nextMode: SpaceSoundMode): void {
    this.mode = nextMode;
    if (this.active) {
      this.stop(true);
      this.start(nextMode);
    }
  }

  public start(mode: SpaceSoundMode = this.mode): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.mode = mode;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.active) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 1.0);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Sweeping low-pass filter for warm cosmic pad movement
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(mode === 'corona' ? 320 : 240, now);
    lowpass.Q.setValueAtTime(1.8, now);
    lowpass.connect(master);

    // Slow LFO modulating filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(mode === 'corona' ? 0.08 : 0.05, now);
    lfoGain.gain.setValueAtTime(mode === 'corona' ? 180 : 120, now);
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start(now);

    const freqs =
      mode === 'corona'
        ? [55.0, 82.41, 110.0, 164.81, 246.94] // A1, E2, A2, E3, B3
        : [48.999, 73.42, 98.0, 146.83, 196.0]; // G1, D2, G2, D3, G3

    const oscStops: Array<() => void> = [];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      // Gentle micro-detune for lush choral drift
      osc.detune.setValueAtTime((idx - 2) * 4.5, now);

      const level = idx === 0 ? 0.34 : 0.18 / (idx * 0.65);
      voiceGain.gain.setValueAtTime(level, now);

      osc.connect(voiceGain);
      voiceGain.connect(lowpass);
      osc.start(now);

      oscStops.push(() => {
        try {
          osc.stop();
          osc.disconnect();
          voiceGain.disconnect();
        } catch {
          // ignore already stopped
        }
      });
    });

    // Subtle cosmic solar wind noise texture
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(mode === 'corona' ? 420 : 290, now);
    windFilter.Q.setValueAtTime(2.5, now);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.055, now);

    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noise.start(now);

    this.stopNodes = [
      ...oscStops,
      () => {
        try {
          lfo.stop();
          lfo.disconnect();
          lfoGain.disconnect();
          noise.stop();
          noise.disconnect();
          windFilter.disconnect();
          windGain.disconnect();
          lowpass.disconnect();
          master.disconnect();
        } catch {
          // ignore cleanup errors
        }
      },
    ];

    this.active = true;
  }

  public stop(immediate = false): void {
    if (!this.active || !this.ctx || !this.masterGain) {
      this.active = false;
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const nodes = [...this.stopNodes];
    this.stopNodes = [];
    this.active = false;

    if (immediate) {
      nodes.forEach((fn) => fn());
      this.masterGain = null;
      return;
    }

    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    } catch {
      // ignore ramp failure
    }

    window.setTimeout(() => {
      nodes.forEach((fn) => fn());
    }, 480);
    this.masterGain = null;
  }

  public dispose(): void {
    this.stop(true);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
