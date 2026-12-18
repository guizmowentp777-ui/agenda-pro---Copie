// Pure Web Audio API harmonic chime + cozy ambient focus soundscape synthesizer
// (Zero external audio files, ultra-lightweight CPU!)

export type AmbientSoundscape = 'off' | 'rain' | 'forest' | 'hearth';

class ForestAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private ambientMode: AmbientSoundscape = 'off';
  private ambientNodes: AudioNode[] = [];
  private ambientTimers: number[] = [];

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAmbientNodes();
    } else if (this.ambientMode !== 'off') {
      this.startAmbient(this.ambientMode);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getAmbientMode(): AmbientSoundscape {
    return this.ambientMode;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private stopAmbientNodes(): void {
    for (const id of this.ambientTimers) {
      window.clearInterval(id);
    }
    this.ambientTimers = [];
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.ambientNodes = [];
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  public setAmbientMode(mode: AmbientSoundscape): void {
    this.ambientMode = mode;
    this.stopAmbientNodes();
    if (mode !== 'off' && this.enabled) {
      this.startAmbient(mode);
    }
  }

  private startAmbient(mode: Exclude<AmbientSoundscape, 'off'>): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.createPinkNoiseBuffer(ctx, 4);
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    if (mode === 'rain') {
      // Gentle soothing rainfall patter
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.55;
      masterGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.9);
    } else if (mode === 'forest') {
      // Soft undulating woodland breeze + occasional distant warm pentatonic bird/wind-chime notes
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.9;
      masterGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.0);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.ambientNodes.push(lfo, lfoGain);

      // Occasional delicate serene wind-chime / songbird shimmer
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const timerId = window.setInterval(() => {
        if (!this.enabled || this.ambientMode !== 'forest') return;
        const c = this.getContext();
        if (!c || Math.random() > 0.55) return;
        const n = notes[Math.floor(Math.random() * notes.length)];
        this.playTone(c, n, 0, 1.25, 0.016, 'sine');
      }, 3400);
      this.ambientTimers.push(timerId);
    } else {
      // Cozy warm fireplace rumble + gentle hearth crackles
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      filter.Q.value = 1.1;
      masterGain.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.9);

      const timerId = window.setInterval(() => {
        if (!this.enabled || this.ambientMode !== 'hearth') return;
        const c = this.getContext();
        if (!c || Math.random() > 0.65) return;
        const freq = 900 + Math.random() * 1400;
        this.playTone(c, freq, 0, 0.045, 0.018, 'triangle');
      }, 420);
      this.ambientTimers.push(timerId);
    }

    noiseSrc.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    noiseSrc.start();

    this.ambientNodes.push(noiseSrc, filter, masterGain);
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine'
  ): void {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);
    overtone.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
    overtone.start(now);
    overtone.stop(now + duration * 0.65 + 0.05);
  }

  public playPlant(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.playTone(ctx, 392.0, 0, 0.24, 0.08, 'triangle');
    this.playTone(ctx, 523.25, 0.06, 0.32, 0.07, 'sine');
  }

  public playStart(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.playTone(ctx, 440.0, 0, 0.45, 0.07, 'sine');
    this.playTone(ctx, 659.25, 0.09, 0.6, 0.06, 'sine');
  }

  public playLevelUp(reachedMax: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    if (reachedMax) {
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((freq, i) => {
        this.playTone(ctx, freq, i * 0.095, 1.8 - i * 0.1, 0.085, 'sine');
      });
    } else {
      const notes = [523.25, 659.25, 783.99, 987.77];
      notes.forEach((freq, i) => {
        this.playTone(ctx, freq, i * 0.09, 1.35, 0.08, 'sine');
      });
    }
  }

  public playAbandon(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.playTone(ctx, 329.63, 0, 0.35, 0.06, 'triangle');
    this.playTone(ctx, 261.63, 0.12, 0.5, 0.055, 'sine');
  }
}

export const forestAudio = new ForestAudioEngine();
