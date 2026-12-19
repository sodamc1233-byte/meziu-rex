const TITLE_MUSIC_URL = './assets/aistudio/tiktok_video.mp4_9e7a66e8.mp3';

function resolveAudioUrl(src: string): string {
  if (typeof window !== 'undefined') {
    const inlineMap = (window as unknown as { __INLINE_ASSETS__?: Record<string, string> }).__INLINE_ASSETS__;
    if (inlineMap) {
      const altKey = src.startsWith('./') ? src.slice(1) : `./${src.replace(/^\//, '')}`;
      if (inlineMap[src]) return inlineMap[src];
      if (inlineMap[altKey]) return inlineMap[altKey];
    }
  }
  return src;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private muted = false;
  private musicPlaying = false;
  private musicMode: 'explore' | 'boss_intro' | 'boss_combat' = 'explore';
  private musicTimer: number | null = null;
  private stepIdx = 0;

  // Outside-game / Title screen music (<audio> using user-provided MP3)
  private titleAudio: HTMLAudioElement | null = null;
  private titleMusicDesired = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return null;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.24;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.78;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureTitleAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.titleAudio) {
      const audio = new Audio(resolveAudioUrl(TITLE_MUSIC_URL));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.muted ? 0 : 0.42;
      audio.onerror = () => {
        // Ignore missing/blocked audio asset gracefully so gameplay continues uninterrupted
      };
      this.titleAudio = audio;
    }
    return this.titleAudio;
  }

  public unlock(): void {
    this.ensureContext();
    if (this.titleMusicDesired && !this.muted) {
      this.tryPlayTitleAudio();
    }
  }

  private tryPlayTitleAudio(): void {
    const audio = this.ensureTitleAudio();
    if (!audio || this.muted || !this.titleMusicDesired) return;
    const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (ua && !ua.hasBeenActive) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  }

  public startTitleMusic(): void {
    this.titleMusicDesired = true;
    const audio = this.ensureTitleAudio();
    if (audio) {
      audio.volume = this.muted ? 0 : 0.42;
    }
    this.tryPlayTitleAudio();
  }

  public stopTitleMusic(): void {
    this.titleMusicDesired = false;
    if (this.titleAudio && !this.titleAudio.paused) {
      this.titleAudio.pause();
      this.titleAudio.currentTime = 0;
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    if (this.titleAudio) {
      this.titleAudio.volume = muted ? 0 : 0.42;
      if (muted && !this.titleAudio.paused) {
        this.titleAudio.pause();
      } else if (!muted && this.titleMusicDesired) {
        this.tryPlayTitleAudio();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startMusic(): void {
    this.stopTitleMusic();
    if (this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicPlaying = true;
    this.scheduleNextBeat();
  }

  public setMusicIntensity(mode: 'explore' | 'boss_intro' | 'boss_combat'): void {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    if (this.musicGain && this.ctx) {
      const targetGain = mode === 'boss_combat' ? 0.3 : mode === 'boss_intro' ? 0.27 : 0.24;
      this.musicGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);
    }
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    this.musicMode = 'explore';
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleNextBeat(): void {
    if (!this.musicPlaying) return;
    const ctx = this.ctx;
    const isBossMode = this.musicMode === 'boss_combat' || this.musicMode === 'boss_intro';
    const intervalMs =
      this.musicMode === 'boss_combat' ? 195 : this.musicMode === 'boss_intro' ? 235 : 340;

    if (ctx && this.musicGain && ctx.state === 'running' && !this.muted) {
      const now = ctx.currentTime;

      if (isBossMode) {
        // Dramatic D Phrygian / Minor Boss Combat Score
        const phrygian = [146.83, 155.56, 174.61, 196.0, 220.0, 233.08, 261.63, 293.66];
        const ostinato = [0, 0, 1, 0, 4, 3, 1, 0, 0, 2, 4, 5, 4, 3, 1, 0];
        const noteFreq = phrygian[ostinato[this.stepIdx % ostinato.length]];

        // 1. Taiko war drum thump on strong beats
        if (this.stepIdx % 2 === 0 || (this.musicMode === 'boss_combat' && this.stepIdx % 4 === 3)) {
          const drum = ctx.createOscillator();
          const dGain = ctx.createGain();
          drum.type = 'sine';
          const isAccent = this.stepIdx % 4 === 0;
          drum.frequency.setValueAtTime(isAccent ? 94 : 74, now);
          drum.frequency.exponentialRampToValueAtTime(28, now + (isAccent ? 0.22 : 0.14));
          dGain.gain.setValueAtTime(isAccent ? 0.34 : 0.2, now);
          dGain.gain.exponentialRampToValueAtTime(0.001, now + (isAccent ? 0.24 : 0.16));
          drum.connect(dGain);
          dGain.connect(this.musicGain);
          drum.start(now);
          drum.stop(now + 0.26);
        }

        // 2. Percussive metallic clash on off-beats during active combat
        if (this.musicMode === 'boss_combat' && this.stepIdx % 4 === 2) {
          const bufLen = Math.floor(ctx.sampleRate * 0.08);
          const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) {
            ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
          }
          const snare = ctx.createBufferSource();
          snare.buffer = buf;
          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.value = 1850;
          const sGain = ctx.createGain();
          sGain.gain.setValueAtTime(0.16, now);
          snare.connect(hp);
          hp.connect(sGain);
          sGain.connect(this.musicGain);
          snare.start(now);
        }

        // 3. Urgent low-brass / string ostinato
        const brass = ctx.createOscillator();
        const bFilter = ctx.createBiquadFilter();
        const bGain = ctx.createGain();
        brass.type = 'sawtooth';
        brass.frequency.setValueAtTime(noteFreq, now);
        bFilter.type = 'lowpass';
        bFilter.frequency.setValueAtTime(this.musicMode === 'boss_combat' ? 1150 : 780, now);
        bFilter.frequency.exponentialRampToValueAtTime(280, now + 0.19);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.exponentialRampToValueAtTime(this.stepIdx % 4 === 0 ? 0.17 : 0.11, now + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        brass.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(this.musicGain);
        brass.start(now);
        brass.stop(now + 0.22);

        // 4. High menacing choir/string pedal every bar
        if (this.stepIdx % 8 === 0) {
          const pad = ctx.createOscillator();
          const pGain = ctx.createGain();
          pad.type = 'triangle';
          pad.frequency.setValueAtTime(this.stepIdx % 16 === 0 ? 440 : 466.16, now);
          pGain.gain.setValueAtTime(0.001, now);
          pGain.gain.linearRampToValueAtTime(0.085, now + 0.12);
          pGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
          pad.connect(pGain);
          pGain.connect(this.musicGain);
          pad.start(now);
          pad.stop(now + 1.2);
        }
      } else {
        // Atmospheric Explore Theme
        const scale = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0];
        const pattern = [0, 2, 3, 5, 3, 2, 1, 4, 0, 3, 5, 7, 6, 5, 3, 2];
        const noteFreq = scale[pattern[this.stepIdx % pattern.length]];

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(noteFreq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.45);

        const echoOsc = ctx.createOscillator();
        const echoGain = ctx.createGain();
        echoOsc.type = 'sine';
        echoOsc.frequency.setValueAtTime(noteFreq * 2, now + 0.19);
        echoGain.gain.setValueAtTime(0.0001, now + 0.19);
        echoGain.gain.exponentialRampToValueAtTime(0.045, now + 0.21);
        echoGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        echoOsc.connect(echoGain);
        echoGain.connect(this.musicGain);
        echoOsc.start(now + 0.19);
        echoOsc.stop(now + 0.56);

        if (this.stepIdx % 8 === 0) {
          const bassFreq = this.stepIdx % 16 === 0 ? 73.42 : 87.31;
          const bass = ctx.createOscillator();
          const bassFilter = ctx.createBiquadFilter();
          const bassGain = ctx.createGain();
          bass.type = 'sawtooth';
          bass.frequency.setValueAtTime(bassFreq, now);
          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(240, now);
          bassGain.gain.setValueAtTime(0.001, now);
          bassGain.gain.linearRampToValueAtTime(0.11, now + 0.35);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
          bass.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(this.musicGain);
          bass.start(now);
          bass.stop(now + 2.55);
        }
      }

      this.stepIdx++;
    }
    this.musicTimer = window.setTimeout(() => this.scheduleNextBeat(), intervalMs);
  }

  private pitchJitter(base: number, pct = 0.08): number {
    return base * (1 + (Math.random() * 2 - 1) * pct);
  }

  /**
   * Multi-layered realistic dinosaur footsteps:
   * - Earth/grass: heavy heel thump + filtered soil/grass crunch burst
   * - Bridge plank: hollow woody plank knock + timber body resonance + subtle creak
   */
  public playFootstep(onBridge: boolean, leftFoot = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const footBias = leftFoot ? 0.94 : 1.06;

    // 1. Sub-bass dino heel impact
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = onBridge ? 'triangle' : 'sine';
    thump.frequency.setValueAtTime(this.pitchJitter((onBridge ? 145 : 92) * footBias, 0.07), now);
    thump.frequency.exponentialRampToValueAtTime(onBridge ? 62 : 34, now + 0.08);
    thumpGain.gain.setValueAtTime(onBridge ? 0.24 : 0.26, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.1);

    // 2. Surface texture layer (wood plank knock vs earthy grass crunch)
    const dur = onBridge ? 0.065 : 0.055;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.exp(-i / (bufSize * (onBridge ? 0.22 : 0.35)));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(this.pitchJitter((onBridge ? 680 : 1150) * footBias, 0.1), now);
    filter.Q.value = onBridge ? 3.2 : 1.2;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(onBridge ? 0.28 : 0.2, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);

    if (onBridge) {
      // Resonant wooden plank cavity tone
      const plank = ctx.createOscillator();
      const plankGain = ctx.createGain();
      plank.type = 'triangle';
      plank.frequency.setValueAtTime(this.pitchJitter(310 * footBias, 0.08), now);
      plank.frequency.exponentialRampToValueAtTime(195, now + 0.065);
      plankGain.gain.setValueAtTime(0.14, now);
      plankGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      plank.connect(plankGain);
      plankGain.connect(this.sfxGain);
      plank.start(now);
      plank.stop(now + 0.08);
    }
  }

  public playEggCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playEggHatchPop(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playEggCrack();
    const notes = [330, 440, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.24, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.pitchJitter(180), now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playWingFlap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(460, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.14);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playLand(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.1);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.pitchJitter(240), now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playKick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    osc.frequency.setValueAtTime(this.pitchJitter(290), now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.12);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playTailWhip(hitTarget = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.24);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.5, now);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);

    if (hitTarget) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
      gain.gain.setValueAtTime(0.45, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + 0.04);
      osc.stop(now + 0.25);
    }
  }

  public playPteroWarning(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.11].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1600;
      filter.Q.value = 2.4;
      osc.frequency.setValueAtTime(idx === 0 ? 780 : 940, now + offset);
      osc.frequency.exponentialRampToValueAtTime(520, now + offset + 0.09);
      gain.gain.setValueAtTime(0.24, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.11);
    });
  }

  public playPteroSwoop(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(460, now + 0.26);
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.26);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.29);
  }

  public playPteroHit(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playPteroVictoryWings(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.26, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playRexBiteHurt(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Comical-cute descending vocal formant "Aww..." played when Meziu Rex is defeated.
   */
  public playAwwDefeat(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(330, now);
    src.frequency.exponentialRampToValueAtTime(270, now + 0.22);
    src.frequency.exponentialRampToValueAtTime(145, now + 0.68);

    // Parallel vocal formant filters shaping an "Aww" vowel
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(700, now);
    f1.frequency.exponentialRampToValueAtTime(490, now + 0.65);
    f1.Q.value = 4.2;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1120, now);
    f2.frequency.exponentialRampToValueAtTime(810, now + 0.65);
    f2.Q.value = 5.0;

    const mix = ctx.createGain();
    mix.gain.setValueAtTime(0.001, now);
    mix.gain.linearRampToValueAtTime(0.55, now + 0.06);
    mix.gain.setValueAtTime(0.5, now + 0.28);
    mix.gain.exponentialRampToValueAtTime(0.001, now + 0.74);

    src.connect(f1);
    src.connect(f2);
    f1.connect(mix);
    f2.connect(mix);
    mix.connect(this.sfxGain);

    src.start(now);
    src.stop(now + 0.76);
  }

  public playItemDrop(kind: 'key' | 'bulb' | 'book' | 'sword'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'key' || kind === 'sword' ? 'triangle' : 'sine';
    const base = kind === 'key' ? 980 : kind === 'sword' ? 680 : kind === 'book' ? 540 : 1320;
    osc.frequency.setValueAtTime(this.pitchJitter(base, 0.06), now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playPickup(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playLockedRattle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.08].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now + delay);
      osc.frequency.exponentialRampToValueAtTime(90, now + delay + 0.05);
      gain.gain.setValueAtTime(0.14, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.07);
    });
  }

  public playGateUnlockVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const rumble = ctx.createOscillator();
    const rGain = ctx.createGain();
    rumble.type = 'sawtooth';
    const rFilter = ctx.createBiquadFilter();
    rFilter.type = 'lowpass';
    rFilter.frequency.value = 180;
    rumble.frequency.setValueAtTime(75, now);
    rumble.frequency.linearRampToValueAtTime(55, now + 0.7);
    rGain.gain.setValueAtTime(0.28, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    rumble.connect(rFilter);
    rFilter.connect(rGain);
    rGain.connect(this.sfxGain);
    rumble.start(now);
    rumble.stop(now + 0.8);

    const chord = [293.66, 369.99, 440, 587.33, 739.99];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.22 + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.78);
    });
  }

  public playFallAbyss(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.65);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  public playBossRoar(cyber = false, heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const dur = heavy ? 1.42 : 0.94;

    // 1. Sub-bass chest rumble
    const chest = ctx.createOscillator();
    const chestGain = ctx.createGain();
    chest.type = 'sine';
    chest.frequency.setValueAtTime(heavy ? 66 : 76, now);
    chest.frequency.exponentialRampToValueAtTime(29, now + dur);
    chestGain.gain.setValueAtTime(0.001, now);
    chestGain.gain.linearRampToValueAtTime(heavy ? 0.48 : 0.38, now + 0.045);
    chestGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    chest.connect(chestGain);
    chestGain.connect(this.sfxGain);
    chest.start(now);
    chest.stop(now + dur + 0.04);

    // 2. Crisp guttural vocal snarl + sharper mid-formant bite (480-950 Hz resonance)
    const growl = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const bite = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const biteFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(cyber ? 148 : 122, now);
    growl.frequency.linearRampToValueAtTime(cyber ? 182 : 144, now + dur * 0.18);
    growl.frequency.exponentialRampToValueAtTime(cyber ? 78 : 50, now + dur);

    sub.type = cyber ? 'square' : 'sawtooth';
    sub.frequency.setValueAtTime(cyber ? 236 : 61, now);
    sub.frequency.exponentialRampToValueAtTime(cyber ? 114 : 36, now + dur);

    bite.type = 'sawtooth';
    bite.frequency.setValueAtTime(cyber ? 420 : 340, now);
    bite.frequency.linearRampToValueAtTime(cyber ? 540 : 410, now + dur * 0.14);
    bite.frequency.exponentialRampToValueAtTime(175, now + dur);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cyber ? 1450 : 760, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + dur);
    filter.Q.value = 1.9;

    biteFilter.type = 'bandpass';
    biteFilter.frequency.setValueAtTime(cyber ? 1620 : 940, now);
    biteFilter.frequency.exponentialRampToValueAtTime(460, now + dur);
    biteFilter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(heavy ? 0.5 : 0.4, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    growl.connect(filter);
    sub.connect(filter);
    filter.connect(gain);

    bite.connect(biteFilter);
    biteFilter.connect(gain);
    gain.connect(this.sfxGain);

    growl.start(now);
    sub.start(now);
    bite.start(now);
    growl.stop(now + dur + 0.04);
    sub.stop(now + dur + 0.04);
    bite.stop(now + dur + 0.04);

    // 3. Textured roaring breath burst with crisp initial snarl attack
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const p = i / bufLen;
      const env = p < 0.08 ? p / 0.08 : Math.exp(-(p - 0.08) * 3.0);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const breath = ctx.createBufferSource();
    breath.buffer = buf;
    const bFilter = ctx.createBiquadFilter();
    bFilter.type = 'bandpass';
    bFilter.frequency.setValueAtTime(1180, now);
    bFilter.frequency.exponentialRampToValueAtTime(360, now + dur);
    bFilter.Q.value = 1.5;
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(heavy ? 0.42 : 0.34, now);
    breath.connect(bFilter);
    bFilter.connect(bGain);
    bGain.connect(this.sfxGain);
    breath.start(now);
  }

  public playMagnetPull(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.1);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playBossFootstep(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.pitchJitter(74, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.14);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playEarthquakeSlam(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(98, now);
    boom.frequency.exponentialRampToValueAtTime(24, now + 0.52);
    bGain.gain.setValueAtTime(0.5, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    boom.connect(bGain);
    bGain.connect(this.sfxGain);
    boom.start(now);
    boom.stop(now + 0.58);

    const bufSize = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
    }
    const rumble = ctx.createBufferSource();
    rumble.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.42, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    rumble.connect(filter);
    filter.connect(rGain);
    rGain.connect(this.sfxGain);
    rumble.start(now);
  }

  public playBoulderCrash(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.pitchJitter(128, 0.12), now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playCyberTransform(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [220, 330, 440, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + idx * 0.16;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.14);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playLaserCharge(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.72);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.77);
  }

  public playLaserBlast(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.42);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.42);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playSwordSlash(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.13);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.34, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playSwordImpact(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.pitchJitter(460, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playSwordThrow(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.22);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playSwordPlant(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playPageFlip(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playKeyTurn(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.14, 0.3].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 2 ? 1120 : 760 + idx * 140, now + delay);
      osc.frequency.exponentialRampToValueAtTime(idx === 2 ? 520 : 420, now + delay + 0.07);
      gain.gain.setValueAtTime(0.24, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.1);
    });
  }

  public playGateDoorOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const creak = ctx.createOscillator();
    const cFilter = ctx.createBiquadFilter();
    const cGain = ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(145, now);
    creak.frequency.linearRampToValueAtTime(210, now + 0.35);
    creak.frequency.exponentialRampToValueAtTime(92, now + 0.85);
    cFilter.type = 'bandpass';
    cFilter.frequency.value = 480;
    cFilter.Q.value = 3.6;
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime(0.22, now + 0.1);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    creak.connect(cFilter);
    cFilter.connect(cGain);
    cGain.connect(this.sfxGain);
    creak.start(now);
    creak.stop(now + 0.9);
  }

  public playTreeCharCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.24);
    filter.Q.value = 1.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playTreeSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.06].forEach((offset, idx) => {
      const bufLen = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 1150 : 720, now + offset);
      bp.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.46, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain!);
      src.start(now + offset);
    });
  }

  public playTreeFallThud(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const gain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(104, now);
    thud.frequency.exponentialRampToValueAtTime(28, now + 0.34);
    gain.gain.setValueAtTime(0.44, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    thud.connect(gain);
    gain.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.38);

    const bufLen = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.4));
    }
    const rustle = ctx.createBufferSource();
    rustle.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 820;
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.28, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    rustle.connect(lp);
    lp.connect(rGain);
    rGain.connect(this.sfxGain);
    rustle.start(now);
  }

  /**
   * Tragic, gravelly Boss dying cry ("grakkkk...") with metallic power-down fizzle.
   */
  public playBossDefeatCry(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const dur = 2.4;

    // 1. Gravelly descending "grakkkk" sawtooth voice
    const v1 = ctx.createOscillator();
    const v2 = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const vGain = ctx.createGain();

    v1.type = 'sawtooth';
    v1.frequency.setValueAtTime(168, now);
    v1.frequency.linearRampToValueAtTime(124, now + 0.35);
    v1.frequency.exponentialRampToValueAtTime(42, now + dur);

    v2.type = 'square';
    v2.frequency.setValueAtTime(84, now);
    v2.frequency.exponentialRampToValueAtTime(24, now + dur);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(780, now);
    formant.frequency.exponentialRampToValueAtTime(185, now + dur);
    formant.Q.value = 2.2;

    vGain.gain.setValueAtTime(0.001, now);
    vGain.gain.linearRampToValueAtTime(0.46, now + 0.12);
    vGain.gain.setValueAtTime(0.36, now + 0.8);
    vGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    v1.connect(formant);
    v2.connect(formant);
    formant.connect(vGain);
    vGain.connect(this.sfxGain);
    v1.start(now);
    v2.start(now);
    v1.stop(now + dur + 0.05);
    v2.stop(now + dur + 0.05);

    // 2. Raspy dying breath & armor shutdown crackle
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const p = i / bufLen;
      const rattle = 0.65 + 0.35 * Math.sin(i * 0.025);
      data[i] = (Math.random() * 2 - 1) * rattle * Math.exp(-p * 1.4);
    }
    const breath = ctx.createBufferSource();
    breath.buffer = buf;
    const bFilt = ctx.createBiquadFilter();
    bFilt.type = 'bandpass';
    bFilt.frequency.setValueAtTime(920, now);
    bFilt.frequency.exponentialRampToValueAtTime(240, now + dur);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.34, now);
    breath.connect(bFilt);
    bFilt.connect(bGain);
    bGain.connect(this.sfxGain);
    breath.start(now);
  }

  public playWaterStep(heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.24 : 0.16;

    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.exp(-i / (bufLen * 0.32));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(heavy ? 1250 : 1650, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);
    bp.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(heavy ? 0.36 : 0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);

    const drop = ctx.createOscillator();
    const dGain = ctx.createGain();
    drop.type = 'sine';
    drop.frequency.setValueAtTime(heavy ? 240 : 320, now);
    drop.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    dGain.gain.setValueAtTime(heavy ? 0.14 : 0.09, now);
    dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    drop.connect(dGain);
    dGain.connect(this.sfxGain);
    drop.start(now);
    drop.stop(now + 0.1);
  }

  public playLv3BossPainRoar(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    // Deep resonant sub growl
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(64, now + 0.9);
    sub.frequency.exponentialRampToValueAtTime(145, now + 1.55);
    sub.frequency.exponentialRampToValueAtTime(48, now + 2.45);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.linearRampToValueAtTime(980, now + 1.1);
    lp.frequency.exponentialRampToValueAtTime(220, now + 2.5);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.46, now + 0.18);
    subGain.gain.setValueAtTime(0.42, now + 1.45);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);

    sub.connect(lp);
    lp.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 2.62);

    // Metallic agonizing screech breath layer
    const bufLen = Math.floor(ctx.sampleRate * 2.1);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      const env = Math.sin(Math.min(1, t * 4.5) * Math.PI * 0.5) * (1 - t);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(760, now);
    bp.frequency.linearRampToValueAtTime(1320, now + 0.9);
    bp.frequency.exponentialRampToValueAtTime(440, now + 2.1);
    bp.Q.value = 2.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);
  }

  public playDaggerThrowWhoosh(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const dur = 0.28;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(620, now + dur);
    bp.Q.value = 3.2;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.4, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);

    // Razor steel ring
    const ring = ctx.createOscillator();
    const rGain = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(2480, now);
    ring.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
    rGain.gain.setValueAtTime(0.14, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    ring.connect(rGain);
    rGain.connect(this.sfxGain);
    ring.start(now);
    ring.stop(now + 0.19);
  }

  public playHeavyLanding(inWater = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(112, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.24);
    tGain.gain.setValueAtTime(0.48, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thud.connect(tGain);
    tGain.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.27);

    if (inWater) {
      this.playWaterStep(true);
    }
  }
}
